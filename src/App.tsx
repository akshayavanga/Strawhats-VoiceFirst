import { Component, ErrorInfo, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, XCircle } from 'lucide-react';
import { getProductDisplayName, pickLang, translations } from './i18n/translations';
import {
  Customer,
  InventoryCategory,
  InventoryItem,
  Language,
  PaymentMode,
  SaleRecord,
  TabId,
  ToastMessage,
} from './types';
import {
  calculateCustomerDue,
  loadCustomers,
  loadDefaultThreshold,
  loadInventory,
  loadLanguage,
  loadSales,
  saveCustomers,
  saveDefaultThreshold,
  saveInventory,
  saveLanguage,
  saveSales,
} from './utils/storage';
import { Header } from './components/Header';
import { MobileBottomNav, SidebarNav } from './components/Navigation';
import { DashboardView } from './components/DashboardView';
import { SalesView } from './components/SalesView';
import { ManualSaleModal, SaleSubmissionPayload } from './components/ManualSaleModal';
import { CustomersView } from './components/CustomersView';
import {
  CustomerHistoryModal,
  CustomerManagementModal,
  EditCustomerModal,
  RepaymentModal,
} from './components/CustomerModals';
import { InventoryView } from './components/InventoryView';
import {
  DeleteProductModal,
  ProductFormModal,
  RestockModal,
} from './components/InventoryModals';
import { ReportsView } from './components/ReportsView';
import { VoiceModal } from './components/VoiceModal';

class ReportsErrorBoundary extends Component<
  { children: ReactNode; resetKey: string },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: ReactNode; resetKey: string }) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ReportsView render error:', error, info);
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, errorMsg: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white border border-rose-200 rounded-xl p-6 space-y-3">
          <h2 className="text-base font-bold text-rose-800">Reports & Analytics Error</h2>
          <p className="text-sm text-slate-700">{this.state.errorMsg}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMsg: '' })}
            className="px-4 py-2 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg"
          >
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [currentTab, setCurrentTab] = useState<TabId>('dashboard');

  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadInventory());
  const [sales, setSales] = useState<SaleRecord[]>(() => loadSales());
  const [customers, setCustomers] = useState<Customer[]>(() => loadCustomers());
  const [defaultThreshold, setDefaultThreshold] = useState<number>(() => loadDefaultThreshold());

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Voice Modal State
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceAutoStart, setVoiceAutoStart] = useState(false);
  const [isListening, setIsListening] = useState(false);

  // Sales Modal State
  const [manualSaleOpen, setManualSaleOpen] = useState(false);
  const [salePreselectedItem, setSalePreselectedItem] = useState<InventoryItem | null>(null);
  const [editingSale, setEditingSale] = useState<SaleRecord | null>(null);

  // Inventory Modals State
  const [productModalState, setProductModalState] = useState<{
    isOpen: boolean;
    mode: 'add' | 'edit';
    item: InventoryItem | null;
  }>({ isOpen: false, mode: 'add', item: null });
  const [restockTarget, setRestockTarget] = useState<InventoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);

  // Customer Modals State
  const [custModalState, setCustModalState] = useState<{
    isOpen: boolean;
    tab: 'new-cust' | 'new-udhaar';
    customerId?: string;
  }>({ isOpen: false, tab: 'new-cust' });
  const [repaymentTarget, setRepaymentTarget] = useState<Customer | null>(null);
  const [historyTarget, setHistoryTarget] = useState<Customer | null>(null);
  const [editCustomerTarget, setEditCustomerTarget] = useState<Customer | null>(null);

  // Localized helper aliases use pickLang(lang, ...) and getProductDisplayName(item, lang)

  const t = useCallback(
    (key: string) => {
      return translations[lang]?.[key] || translations.en[key] || key;
    },
    [lang]
  );

  useEffect(() => {
    document.documentElement.lang = lang;
    saveLanguage(lang);
  }, [lang]);

  const showToast = useCallback(
    (message: string, type: ToastMessage['type'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    []
  );

  const lowStockCount = useMemo(
    () => inventory.filter((item) => item.qty <= item.lowStockThreshold).length,
    [inventory]
  );

  // ---------------------------------------------------------------------------
  // INVENTORY CRUD + RESTOCK + THRESHOLD HANDLERS
  // ---------------------------------------------------------------------------
  const handleSaveProduct = (data: {
    name: string;
    category: InventoryCategory;
    qty: number;
    unit: string;
    price: number;
    lowStockThreshold: number;
  }) => {
    if (
      !data.name.trim() ||
      !data.unit.trim() ||
      !Number.isFinite(data.qty) ||
      data.qty < 0 ||
      !Number.isFinite(data.price) ||
      data.price <= 0 ||
      !Number.isFinite(data.lowStockThreshold) ||
      data.lowStockThreshold < 0
    ) {
      return;
    }

    const safeQty = Math.max(0, Math.round(data.qty * 100) / 100);
    const safePrice = Math.round(data.price * 100) / 100;
    const safeThreshold = Math.max(0, Math.round(data.lowStockThreshold * 100) / 100);
    const now = new Date().toISOString();

    if (productModalState.mode === 'add') {
      let itemId = `INV-${now.slice(0, 10).replace(/-/g, '')}-${Date.now().toString().slice(-5)}`;
      while (inventory.some((i) => i.id === itemId)) {
        itemId = `INV-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
      }
      const newItem: InventoryItem = {
        id: itemId,
        name: data.name.trim(),
        nameTe: lang === 'te' ? data.name.trim() : undefined,
        nameHi: lang === 'hi' ? data.name.trim() : undefined,
        nameEn: lang === 'en' ? data.name.trim() : undefined,
        category: data.category,
        qty: safeQty,
        unit: data.unit.trim(),
        price: safePrice,
        lowStockThreshold: safeThreshold,
        updatedAt: now,
      };
      const next = [newItem, ...inventory];
      setInventory(next);
      saveInventory(next);
      setProductModalState({ isOpen: false, mode: 'add', item: null });
      showToast(
        pickLang(
          lang,
          `${newItem.name} ఇన్వెంటరీకి చేర్చబడింది`,
          `${newItem.name} स्टॉक में जोड़ा गया`,
          `${newItem.name} added to inventory`
        ),
        'success'
      );
    } else if (productModalState.item) {
      const targetId = productModalState.item.id;
      const next = inventory.map((item) => {
        if (item.id !== targetId) return item;
        return {
          ...item,
          name: data.name.trim(),
          nameTe: lang === 'te' ? data.name.trim() : item.nameTe,
          nameHi: lang === 'hi' ? data.name.trim() : item.nameHi,
          nameEn: lang === 'en' ? data.name.trim() : item.nameEn,
          category: data.category,
          qty: safeQty,
          unit: data.unit.trim(),
          price: safePrice,
          lowStockThreshold: safeThreshold,
          updatedAt: now,
        };
      });
      setInventory(next);
      saveInventory(next);
      setProductModalState({ isOpen: false, mode: 'add', item: null });
      showToast(
        pickLang(
          lang,
          `${data.name.trim()} వివరాలు అప్‌డేట్ చేయబడ్డాయి`,
          `${data.name.trim()} अपडेट किया गया`,
          `${data.name.trim()} updated`
        ),
        'success'
      );
    }
  };

  const handleConfirmRestock = (itemId: string, addedQty: number, newPrice?: number) => {
    if (!Number.isFinite(addedQty) || addedQty <= 0) return;
    const target = inventory.find((i) => i.id === itemId);
    if (!target) return;

    const next = inventory.map((item) => {
      if (item.id !== itemId) return item;
      return {
        ...item,
        qty: Math.round((item.qty + addedQty) * 100) / 100,
        price: newPrice !== undefined && newPrice > 0 ? newPrice : item.price,
        updatedAt: new Date().toISOString(),
      };
    });

    setInventory(next);
    saveInventory(next);
    setRestockTarget(null);

    const displayName = getProductDisplayName(target, lang);
    showToast(
      pickLang(
        lang,
        `${displayName}: +${addedQty} ${target.unit} స్టాక్ జోడించబడింది`,
        `स्टॉक जोड़ा गया — ${displayName}: +${addedQty} ${target.unit}`,
        `Restocked ${displayName}: +${addedQty} ${target.unit}`
      ),
      'success'
    );
  };

  const handleConfirmDeleteProduct = (itemId: string) => {
    const target = inventory.find((i) => i.id === itemId);
    const next = inventory.filter((i) => i.id !== itemId);
    setInventory(next);
    saveInventory(next);
    setDeleteTarget(null);
    if (target) {
      const displayName = getProductDisplayName(target, lang);
      showToast(
        pickLang(
          lang,
          `${displayName} తొలగించబడింది`,
          `${displayName} हटाया गया`,
          `${displayName} deleted`
        ),
        'info'
      );
    }
  };

  const handleChangeDefaultThreshold = (val: number, applyToAll = false) => {
    setDefaultThreshold(val);
    saveDefaultThreshold(val);
    if (applyToAll) {
      const next = inventory.map((item) => ({
        ...item,
        lowStockThreshold: val,
        updatedAt: new Date().toISOString(),
      }));
      setInventory(next);
      saveInventory(next);
      showToast(
        pickLang(
          lang,
          `అన్ని సరుకుల కనిష్ట పరిమితి ${val} కు మార్చబడింది`,
          `सभी सामान की कम स्टॉक सीमा ${val} पर सेट की गई`,
          `Low-stock threshold updated to ${val} for all products`
        ),
        'success'
      );
    } else {
      showToast(
        pickLang(
          lang,
          `డిఫాల్ట్ కనిష్ట పరిమితి ${val} సేవ్ చేయబడింది`,
          `डिफ़ॉल्ट कम स्टॉक सीमा ${val} सहेजी गई`,
          `Default low-stock threshold saved as ${val}`
        ),
        'success'
      );
    }
  };

  // ---------------------------------------------------------------------------
  // CONFIRMED SALE HANDLER (ATOMIC SINGLE-EXECUTION STOCK DEDUCTION)
  // ---------------------------------------------------------------------------
  const handleConfirmSale = (payload: SaleSubmissionPayload): { ok: boolean; error?: string } => {
    if (!Number.isFinite(payload.quantitySold) || payload.quantitySold <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'పరిమాణం 0 కంటే ఎక్కువగా ఉండాలి.',
          'मात्रा 0 से अधिक होनी चाहिए।',
          'Quantity must be greater than 0.'
        ),
      };
    }

    if (!Number.isFinite(payload.unitPrice) || payload.unitPrice <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'యూనిట్ ధర 0 కంటే ఎక్కువగా ఉండాలి.',
          'इकाई मूल्य 0 से अधिक होना चाहिए।',
          'Unit price must be greater than 0.'
        ),
      };
    }

    if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'మొత్తం 0 కంటే ఎక్కువగా ఉండాలి.',
          'बिक्री राशि 0 से अधिक होनी चाहिए।',
          'Sale amount must be greater than 0.'
        ),
      };
    }

    const now = new Date();
    const saleDateStr =
      payload.date && /^\d{4}-\d{2}-\d{2}$/.test(payload.date)
        ? payload.date
        : now.toISOString().split('T')[0];

    let linkedItem: InventoryItem | undefined;
    if (payload.inventoryItemId) {
      linkedItem = inventory.find((i) => i.id === payload.inventoryItemId);
      if (!linkedItem) {
        return {
          ok: false,
          error: pickLang(
            lang,
            'సరుకు ఇన్వెంటరీలో కనుగొనబడలేదు.',
            'सामान स्टॉक सूची में नहीं मिला।',
            'Product not found in inventory.'
          ),
        };
      }
      if (payload.quantitySold > linkedItem.qty) {
        return {
          ok: false,
          error: pickLang(
            lang,
            `స్టాక్ సరిపోదు! అందుబాటులో ఉన్నది: ${linkedItem.qty} ${linkedItem.unit}`,
            `स्टॉक पर्याप्त नहीं है! केवल ${linkedItem.qty} ${linkedItem.unit} उपलब्ध है।`,
            `Insufficient stock! Only ${linkedItem.qty} ${linkedItem.unit} available.`
          ),
        };
      }
    }

    const resolvedProductName = linkedItem
      ? getProductDisplayName(linkedItem, lang)
      : payload.productName.trim();

    // Prevent rapid duplicate sale submission within 5 seconds
    const duplicateRecent = sales.find(
      (s) =>
        now.getTime() - s.timestamp < 5000 &&
        s.inventoryItemId === linkedItem?.id &&
        s.productName === resolvedProductName &&
        s.quantitySold === payload.quantitySold &&
        s.amount === payload.amount &&
        s.mode === payload.mode &&
        s.date === saleDateStr
    );
    if (duplicateRecent) {
      return {
        ok: false,
        error: t('duplicate_sale_error'),
      };
    }

    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const baseSaleId = `TXN-${now.getTime().toString().slice(-5)}`;
    let saleId = baseSaleId;
    while (sales.some((s) => s.id === saleId)) {
      saleId = `${baseSaleId}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    }

    const linkedCustomer =
      payload.mode === 'Udhaar' && payload.customerId
        ? customers.find((c) => c.id === payload.customerId)
        : undefined;

    const resolvedUnit = linkedItem ? linkedItem.unit : payload.unit;
    const labelTe = linkedItem
      ? `${linkedItem.nameTe || linkedItem.name} (${payload.quantitySold} ${resolvedUnit})`
      : `${resolvedProductName} (${payload.quantitySold} ${resolvedUnit})`;
    const labelHi = linkedItem
      ? `${linkedItem.nameHi || linkedItem.nameEn || linkedItem.name} (${payload.quantitySold} ${resolvedUnit})`
      : `${resolvedProductName} (${payload.quantitySold} ${resolvedUnit})`;
    const labelEn = linkedItem
      ? `${linkedItem.nameEn || linkedItem.name} (${payload.quantitySold} ${resolvedUnit})`
      : `${resolvedProductName} (${payload.quantitySold} ${resolvedUnit})`;

    const newSale: SaleRecord = {
      id: saleId,
      time: timeStr,
      date: saleDateStr,
      timestamp: now.getTime(),
      itemsTe: labelTe,
      itemsHi: labelHi,
      itemsEn: labelEn,
      inventoryItemId: linkedItem?.id,
      productName: resolvedProductName,
      quantitySold: payload.quantitySold,
      unit: resolvedUnit,
      unitPrice: payload.unitPrice,
      stockDeducted: Boolean(linkedItem),
      mode: payload.mode,
      amount: payload.amount,
      customerId: linkedCustomer?.id,
      customerName: linkedCustomer?.name,
    };

    // 1. Deduct stock ONCE if linked to an inventory item
    let lowStockTriggeredItem: InventoryItem | null = null;
    if (linkedItem) {
      const nextInventory = inventory.map((item) => {
        if (item.id !== linkedItem!.id) return item;
        const nextQty = Math.max(
          0,
          Math.round((item.qty - payload.quantitySold) * 100) / 100
        );
        const updated: InventoryItem = {
          ...item,
          qty: nextQty,
          updatedAt: now.toISOString(),
        };
        if (nextQty <= item.lowStockThreshold) {
          lowStockTriggeredItem = updated;
        }
        return updated;
      });
      setInventory(nextInventory);
      saveInventory(nextInventory);
    }

    // 2. Save confirmed sale
    const nextSales = [newSale, ...sales];
    setSales(nextSales);
    saveSales(nextSales);

    // 3. If Udhaar linked to customer, append linked debt entry to customer khata
    if (linkedCustomer) {
      const nextCustomers = customers.map((c) => {
        if (c.id !== linkedCustomer.id) return c;
        const updatedHistory = [
          ...c.history,
          {
            id: `SALE-${saleId}`,
            date: saleDateStr,
            type: 'debt' as const,
            amount: payload.amount,
            desc: pickLang(lang, labelTe, labelHi, labelEn),
          },
        ];
        const updatedCustomer = {
          ...c,
          history: updatedHistory,
          daysOverdue: c.daysOverdue || 1,
        };
        return { ...updatedCustomer, due: calculateCustomerDue(updatedCustomer) };
      });
      setCustomers(nextCustomers);
      saveCustomers(nextCustomers);
    }

    showToast(
      pickLang(
        lang,
        `అమ్మకం నమోదైంది: ₹${payload.amount} (${payload.mode})`,
        `बिक्री दर्ज हुई: ₹${payload.amount} (${payload.mode})`,
        `Sale confirmed: ₹${payload.amount} (${payload.mode})`
      ),
      'success'
    );

    if (lowStockTriggeredItem) {
      const item = lowStockTriggeredItem as InventoryItem;
      const itemName = getProductDisplayName(item, lang);
      setTimeout(() => {
        showToast(
          pickLang(
            lang,
            `హెచ్చరిక: ${itemName} స్టాక్ తగ్గింది (${item.qty} ${item.unit})`,
            `कम स्टॉक अलर्ट: ${itemName} अब केवल ${item.qty} ${item.unit} बचा है`,
            `Low-stock alert: ${itemName} now at ${item.qty} ${item.unit}`
          ),
          'warning'
        );
      }, 450);
    }

    return { ok: true };
  };

  const handleEditSale = (
    saleId: string,
    payload: SaleSubmissionPayload
  ): { ok: boolean; error?: string } => {
    const oldSale = sales.find((s) => s.id === saleId);
    if (!oldSale) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'అమ్మకం రికార్డు కనుగొనబడలేదు.',
          'बिक्री रिकॉर्ड नहीं मिला।',
          'Sale record not found.'
        ),
      };
    }

    if (!Number.isFinite(payload.quantitySold) || payload.quantitySold <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'పరిమాణం 0 కంటే ఎక్కువగా ఉండాలి.',
          'मात्रा 0 से अधिक होनी चाहिए।',
          'Quantity must be greater than 0.'
        ),
      };
    }

    if (!Number.isFinite(payload.unitPrice) || payload.unitPrice <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'యూనిట్ ధర 0 కంటే ఎక్కువగా ఉండాలి.',
          'इकाई मूल्य 0 से अधिक होना चाहिए।',
          'Unit price must be greater than 0.'
        ),
      };
    }

    if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'మొత్తం 0 కంటే ఎక్కువగా ఉండాలి.',
          'बिक्री राशि 0 से अधिक होनी चाहिए।',
          'Sale amount must be greater than 0.'
        ),
      };
    }

    const saleDateStr =
      payload.date && /^\d{4}-\d{2}-\d{2}$/.test(payload.date) ? payload.date : oldSale.date;
    const nowIso = new Date().toISOString();

    // 1. Compute atomic inventory reconciliation on a working copy
    let workingInventory = inventory.map((item) => ({ ...item }));
    if (oldSale.stockDeducted && oldSale.inventoryItemId && oldSale.quantitySold > 0) {
      workingInventory = workingInventory.map((item) =>
        item.id === oldSale.inventoryItemId
          ? {
              ...item,
              qty: Math.round((item.qty + oldSale.quantitySold) * 100) / 100,
              updatedAt: nowIso,
            }
          : item
      );
    }

    let linkedItem: InventoryItem | undefined;
    let lowStockTriggeredItem: InventoryItem | null = null;
    if (payload.inventoryItemId) {
      linkedItem = workingInventory.find((i) => i.id === payload.inventoryItemId);
      if (!linkedItem) {
        return {
          ok: false,
          error: pickLang(
            lang,
            'సరుకు ఇన్వెంటరీలో కనుగొనబడలేదు.',
            'सामान स्टॉक सूची में नहीं मिला।',
            'Product not found in inventory.'
          ),
        };
      }
      if (payload.quantitySold > linkedItem.qty) {
        return {
          ok: false,
          error: pickLang(
            lang,
            `స్టాక్ సరిపోదు! అందుబాటులో ఉన్నది: ${linkedItem.qty} ${linkedItem.unit}`,
            `स्टॉक पर्याप्त नहीं है! केवल ${linkedItem.qty} ${linkedItem.unit} उपलब्ध है।`,
            `Insufficient stock! Only ${linkedItem.qty} ${linkedItem.unit} available.`
          ),
        };
      }
      workingInventory = workingInventory.map((item) => {
        if (item.id !== linkedItem!.id) return item;
        const nextQty = Math.max(
          0,
          Math.round((item.qty - payload.quantitySold) * 100) / 100
        );
        const updated = { ...item, qty: nextQty, updatedAt: nowIso };
        if (nextQty <= item.lowStockThreshold) {
          lowStockTriggeredItem = updated;
        }
        return updated;
      });
    }

    if (oldSale.stockDeducted || linkedItem) {
      setInventory(workingInventory);
      saveInventory(workingInventory);
    }

    const linkedCustomer =
      payload.mode === 'Udhaar' && payload.customerId
        ? customers.find((c) => c.id === payload.customerId)
        : undefined;

    const resolvedProductName = linkedItem
      ? getProductDisplayName(linkedItem, lang)
      : payload.productName.trim();
    const resolvedUnit = linkedItem ? linkedItem.unit : payload.unit;
    const labelTe = linkedItem
      ? `${linkedItem.nameTe || linkedItem.name} (${payload.quantitySold} ${resolvedUnit})`
      : `${resolvedProductName} (${payload.quantitySold} ${resolvedUnit})`;
    const labelHi = linkedItem
      ? `${linkedItem.nameHi || linkedItem.nameEn || linkedItem.name} (${payload.quantitySold} ${resolvedUnit})`
      : `${resolvedProductName} (${payload.quantitySold} ${resolvedUnit})`;
    const labelEn = linkedItem
      ? `${linkedItem.nameEn || linkedItem.name} (${payload.quantitySold} ${resolvedUnit})`
      : `${resolvedProductName} (${payload.quantitySold} ${resolvedUnit})`;

    // 2. Update sales record
    const nextSales = sales.map((s) =>
      s.id !== saleId
        ? s
        : {
            ...s,
            date: saleDateStr,
            itemsTe: labelTe,
            itemsHi: labelHi,
            itemsEn: labelEn,
            inventoryItemId: linkedItem?.id,
            productName: resolvedProductName,
            quantitySold: payload.quantitySold,
            unit: resolvedUnit,
            unitPrice: payload.unitPrice,
            stockDeducted: Boolean(linkedItem),
            mode: payload.mode,
            amount: payload.amount,
            customerId: linkedCustomer?.id,
            customerName: linkedCustomer?.name,
          }
    );
    setSales(nextSales);
    saveSales(nextSales);

    // 3. Reconcile linked customer Udhaar entry if applicable
    const historyEntryId = `SALE-${saleId}`;
    const hadLinkedEntry = customers.some((c) =>
      c.history.some((h) => h.id === historyEntryId)
    );
    if (hadLinkedEntry || linkedCustomer) {
      const nextCustomers = customers.map((c) => {
        const withoutOld = c.history.filter((h) => h.id !== historyEntryId);
        const updatedHistory =
          linkedCustomer && c.id === linkedCustomer.id
            ? [
                ...withoutOld,
                {
                  id: historyEntryId,
                  date: saleDateStr,
                  type: 'debt' as const,
                  amount: payload.amount,
                  desc: pickLang(lang, labelTe, labelHi, labelEn),
                },
              ]
            : withoutOld;
        const updatedCustomer = { ...c, history: updatedHistory };
        return { ...updatedCustomer, due: calculateCustomerDue(updatedCustomer) };
      });
      setCustomers(nextCustomers);
      saveCustomers(nextCustomers);
    }

    showToast(
      pickLang(
        lang,
        `బిల్లు ${saleId} అప్‌డేట్ చేయబడింది`,
        `बिल ${saleId} अपडेट किया गया`,
        `Sale ${saleId} updated`
      ),
      'success'
    );

    if (lowStockTriggeredItem) {
      const item = lowStockTriggeredItem as InventoryItem;
      const itemName = getProductDisplayName(item, lang);
      setTimeout(() => {
        showToast(
          pickLang(
            lang,
            `హెచ్చరిక: ${itemName} స్టాక్ తగ్గింది (${item.qty} ${item.unit})`,
            `कम स्टॉक अलर्ट: ${itemName} अब केवल ${item.qty} ${item.unit} बचा है`,
            `Low-stock alert: ${itemName} now at ${item.qty} ${item.unit}`
          ),
          'warning'
        );
      }, 450);
    }

    return { ok: true };
  };

  const handleVoidSale = (saleId: string) => {
    const target = sales.find((s) => s.id === saleId);
    if (!target) return;

    // Restore stock once if this sale had deducted inventory
    if (target.stockDeducted && target.inventoryItemId && target.quantitySold > 0) {
      const nextInventory = inventory.map((item) => {
        if (item.id !== target.inventoryItemId) return item;
        return {
          ...item,
          qty: Math.round((item.qty + target.quantitySold) * 100) / 100,
          updatedAt: new Date().toISOString(),
        };
      });
      setInventory(nextInventory);
      saveInventory(nextInventory);
    }

    // Remove linked Udhaar entry from customer khata if present
    const historyEntryId = `SALE-${saleId}`;
    if (customers.some((c) => c.history.some((h) => h.id === historyEntryId))) {
      const nextCustomers = customers.map((c) => {
        if (!c.history.some((h) => h.id === historyEntryId)) return c;
        const updatedCustomer = {
          ...c,
          history: c.history.filter((h) => h.id !== historyEntryId),
        };
        return { ...updatedCustomer, due: calculateCustomerDue(updatedCustomer) };
      });
      setCustomers(nextCustomers);
      saveCustomers(nextCustomers);
    }

    const nextSales = sales.filter((s) => s.id !== saleId);
    setSales(nextSales);
    saveSales(nextSales);
    showToast(
      pickLang(
        lang,
        `బిల్లు ${saleId} రద్దు చేయబడింది`,
        `बिल ${saleId} रद्द किया गया${target.stockDeducted ? ' और स्टॉक वापस जोड़ा गया' : ''}`,
        `Sale ${saleId} voided${target.stockDeducted ? ' and stock restored' : ''}`
      ),
      'info'
    );
  };

  // ---------------------------------------------------------------------------
  // CUSTOMER & UDHAAR HANDLERS
  // ---------------------------------------------------------------------------
  const handleRegisterCustomer = (data: {
    name: string;
    phone: string;
    initialDue: number;
  }): { ok: boolean; error?: string } => {
    const cleanDigits = data.phone.replace(/\D/g, '');
    if (data.name.trim().length < 2) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'దయచేసి కస్టమర్ పేరు నమోదు చేయండి.',
          'कृपया ग्राहक का नाम दर्ज करें।',
          'Please enter customer name.'
        ),
      };
    }
    if (cleanDigits.length !== 10) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'సరైన 10 అంకెల ఫోన్ నెంబర్ నమోదు చేయండి.',
          'मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।',
          'Enter a valid 10-digit mobile number.'
        ),
      };
    }
    if (!Number.isFinite(data.initialDue) || data.initialDue < 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'పాత బాకీ 0 లేదా అంతకంటే ఎక్కువ ఉండాలి.',
          'शुरुआती बाकी 0 या उससे अधिक होनी चाहिए।',
          'Initial balance must be 0 or greater.'
        ),
      };
    }

    const duplicate = customers.find((c) => c.phone.replace(/\D/g, '') === cleanDigits);
    if (duplicate) {
      return {
        ok: false,
        error: pickLang(
          lang,
          `ఈ ఫోన్ నెంబర్‌తో (${duplicate.name}) ఇప్పటికే నమోదై ఉన్నారు.`,
          `इस मोबाइल नंबर से (${duplicate.name}) पहले से पंजीकृत है।`,
          `Customer already registered with this phone (${duplicate.name}).`
        ),
      };
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const cleanInitialDue = Math.round(data.initialDue * 100) / 100;
    const history =
      cleanInitialDue > 0
        ? [
            {
              id: `TXN-INIT-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
              date: todayStr,
              type: 'debt' as const,
              amount: cleanInitialDue,
              desc: pickLang(lang, 'ప్రారంభ పాత బాకీ', 'शुरुआती बकाया राशि', 'Initial Pending Balance'),
            },
          ]
        : [];

    let newCustId = `CUST-${Date.now()}`;
    while (customers.some((c) => c.id === newCustId)) {
      newCustId = `CUST-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    }
    const newCustomer: Customer = {
      id: newCustId,
      name: data.name.trim(),
      phone: data.phone,
      due: cleanInitialDue,
      daysOverdue: cleanInitialDue > 0 ? 1 : 0,
      history,
    };

    const next = [newCustomer, ...customers];
    setCustomers(next);
    saveCustomers(next);
    showToast(
      pickLang(
        lang,
        `కొత్త కస్టమర్ '${newCustomer.name}' చేర్చబడ్డారు`,
        `नया ग्राहक '${newCustomer.name}' जोड़ा गया`,
        `Customer '${newCustomer.name}' registered`
      ),
      'success'
    );
    return { ok: true };
  };

  const handleAddUdhaar = (data: {
    customerId: string;
    amount: number;
    date: string;
    desc: string;
  }): { ok: boolean; error?: string } => {
    const target = customers.find((c) => c.id === data.customerId);
    if (!target) {
      return {
        ok: false,
        error: pickLang(lang, 'కస్టమర్ కనుగొనబడలేదు', 'ग्राहक नहीं मिला', 'Customer not found'),
      };
    }
    if (!Number.isFinite(data.amount) || data.amount <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'ఉధార్ మొత్తం 0 కంటే ఎక్కువ ఉండాలి.',
          'उधार राशि 0 से अधिक होनी चाहिए।',
          'Credit amount must be greater than 0.'
        ),
      };
    }

    const cleanAmt = Math.round(data.amount * 100) / 100;
    const next = customers.map((c) => {
      if (c.id !== data.customerId) return c;
      const updated = {
        ...c,
        daysOverdue: c.daysOverdue > 0 ? c.daysOverdue : 1,
        history: [
          ...c.history,
          {
            id: `TXN-D-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
            date: data.date,
            type: 'debt' as const,
            amount: cleanAmt,
            desc: data.desc,
          },
        ],
      };
      return { ...updated, due: calculateCustomerDue(updated) };
    });

    setCustomers(next);
    saveCustomers(next);
    showToast(
      pickLang(
        lang,
        `${target.name} ఖాతాలో ₹${cleanAmt} ఉధార్ నమోదైంది`,
        `${target.name} के खाते में ₹${cleanAmt} उधार दर्ज किया गया`,
        `Recorded ₹${cleanAmt} credit for ${target.name}`
      ),
      'success'
    );
    return { ok: true };
  };

  const handleRecordRepayment = (data: {
    customerId: string;
    amount: number;
    mode: PaymentMode;
    date: string;
    note: string;
  }): { ok: boolean; error?: string } => {
    const target = customers.find((c) => c.id === data.customerId);
    if (!target) {
      return {
        ok: false,
        error: pickLang(lang, 'కస్టమర్ కనుగొనబడలేదు', 'ग्राहक नहीं मिला', 'Customer not found'),
      };
    }
    if (!Number.isFinite(data.amount) || data.amount <= 0) {
      return {
        ok: false,
        error: pickLang(
          lang,
          'చెల్లింపు మొత్తం 0 కంటే ఎక్కువ ఉండాలి.',
          'भुगतान राशि 0 से अधिक होनी चाहिए।',
          'Repayment amount must be greater than 0.'
        ),
      };
    }
    const cleanAmt = Math.round(data.amount * 100) / 100;
    if (cleanAmt > target.due) {
      return {
        ok: false,
        error: pickLang(
          lang,
          `చెల్లింపు మొత్తం మిగిలిన బాకీ (₹${target.due}) కంటే ఎక్కువగా ఉండకూడదు.`,
          `भुगतान राशि शेष बकाया (₹${target.due}) से अधिक नहीं हो सकती।`,
          `Amount cannot exceed pending due (₹${target.due}).`
        ),
      };
    }

    const next = customers.map((c) => {
      if (c.id !== data.customerId) return c;
      const updated = {
        ...c,
        history: [
          ...c.history,
          {
            id: `TXN-P-${Date.now()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
            date: data.date,
            type: 'payment' as const,
            amount: cleanAmt,
            desc:
              data.note ||
              pickLang(
                lang,
                `${data.mode} ద్వారా బాకీ చెల్లింపు`,
                `${data.mode} द्वारा बकाया भुगतान`,
                `Repayment via ${data.mode}`
              ),
            mode: data.mode,
          },
        ],
      };
      const due = calculateCustomerDue(updated);
      return { ...updated, due, daysOverdue: due === 0 ? 0 : updated.daysOverdue };
    });

    setCustomers(next);
    saveCustomers(next);
    showToast(
      pickLang(
        lang,
        `${target.name} నుండి ₹${cleanAmt} వసూలైంది`,
        `${target.name} से ₹${cleanAmt} जमा हुए`,
        `Collected ₹${cleanAmt} from ${target.name}`
      ),
      'success'
    );
    return { ok: true };
  };

  const handleEditCustomer = (data: {
    id: string;
    name: string;
    phone: string;
  }): { ok: boolean; error?: string } => {
    const cleanDigits = data.phone.replace(/\D/g, '');
    const duplicate = customers.find(
      (c) => c.id !== data.id && c.phone.replace(/\D/g, '') === cleanDigits
    );
    if (duplicate) {
      return {
        ok: false,
        error: pickLang(
          lang,
          `ఈ ఫోన్ నెంబర్‌తో (${duplicate.name}) ఇప్పటికే మరొక కస్టమర్ ఉన్నారు.`,
          `यह मोबाइल नंबर पहले से (${duplicate.name}) के पास दर्ज है।`,
          `Another customer already uses this phone (${duplicate.name}).`
        ),
      };
    }
    const next = customers.map((c) =>
      c.id === data.id ? { ...c, name: data.name, phone: data.phone } : c
    );
    setCustomers(next);
    saveCustomers(next);

    if (sales.some((s) => s.customerId === data.id && s.customerName !== data.name)) {
      const nextSales = sales.map((s) =>
        s.customerId === data.id ? { ...s, customerName: data.name } : s
      );
      setSales(nextSales);
      saveSales(nextSales);
    }

    showToast(
      pickLang(
        lang,
        `${data.name} వివరాలు అప్‌డేట్ అయ్యాయి`,
        `${data.name} की जानकारी अपडेट की गई`,
        `Updated ${data.name}`
      ),
      'success'
    );
    return { ok: true };
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        lang={lang}
        onChangeLang={setLang}
        onOpenVoice={() => {
          setVoiceAutoStart(false);
          setVoiceOpen(true);
        }}
        t={t}
      />

      <div className="flex flex-1 max-w-[1600px] w-full mx-auto">
        <SidebarNav
          currentTab={currentTab}
          onSelectTab={setCurrentTab}
          onOpenVoice={() => {
            setVoiceAutoStart(false);
            setVoiceOpen(true);
          }}
          isListening={isListening}
          lowStockCount={lowStockCount}
          t={t}
        />

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-8 min-w-0">
          {currentTab === 'dashboard' && (
            <DashboardView
              lang={lang}
              sales={sales}
              customers={customers}
              inventory={inventory}
              onNavigateTab={setCurrentTab}
              onOpenVoice={(autoStart) => {
                setVoiceAutoStart(Boolean(autoStart));
                setVoiceOpen(true);
              }}
              onOpenManualSale={() => {
                setEditingSale(null);
                setSalePreselectedItem(null);
                setManualSaleOpen(true);
              }}
              onOpenAddUdhaar={() => setCustModalState({ isOpen: true, tab: 'new-udhaar' })}
              onOpenRestock={(item) => setRestockTarget(item)}
              t={t}
            />
          )}

          {currentTab === 'sales' && (
            <SalesView
              lang={lang}
              sales={sales}
              onOpenManualSale={() => {
                setEditingSale(null);
                setSalePreselectedItem(null);
                setManualSaleOpen(true);
              }}
              onEditSale={(sale) => {
                setEditingSale(sale);
                setSalePreselectedItem(null);
                setManualSaleOpen(true);
              }}
              onVoidSale={handleVoidSale}
              onShowToast={showToast}
              t={t}
            />
          )}

          {currentTab === 'customers' && (
            <CustomersView
              lang={lang}
              customers={customers}
              onOpenRegisterCustomer={() => setCustModalState({ isOpen: true, tab: 'new-cust' })}
              onOpenEditCustomer={(c) => setEditCustomerTarget(c)}
              onOpenAddUdhaar={(customerId) =>
                setCustModalState({ isOpen: true, tab: 'new-udhaar', customerId })
              }
              onOpenRepayment={(c) => setRepaymentTarget(c)}
              onOpenHistory={(c) => setHistoryTarget(c)}
              onShowToast={showToast}
              t={t}
            />
          )}

          {currentTab === 'inventory' && (
            <InventoryView
              lang={lang}
              inventory={inventory}
              defaultThreshold={defaultThreshold}
              onChangeDefaultThreshold={handleChangeDefaultThreshold}
              onOpenAddProduct={() =>
                setProductModalState({ isOpen: true, mode: 'add', item: null })
              }
              onOpenEditProduct={(item) =>
                setProductModalState({ isOpen: true, mode: 'edit', item })
              }
              onOpenRestock={(item) => setRestockTarget(item)}
              onOpenDeleteProduct={(item) => setDeleteTarget(item)}
              onQuickSellProduct={(item) => {
                setEditingSale(null);
                setSalePreselectedItem(item);
                setManualSaleOpen(true);
              }}
              t={t}
            />
          )}

          {currentTab === 'reports' && (
            <ReportsErrorBoundary resetKey={`${lang}-${sales.length}-${customers.length}-${inventory.length}`}>
              <ReportsView
                lang={lang}
                sales={sales}
                customers={customers}
                inventory={inventory}
                onShowToast={showToast}
                t={t}
              />
            </ReportsErrorBoundary>
          )}
        </main>
      </div>

      <MobileBottomNav
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenVoice={() => {
          setVoiceAutoStart(false);
          setVoiceOpen(true);
        }}
        isListening={isListening}
        lowStockCount={lowStockCount}
        t={t}
      />

      {/* Voice Assistant Modal */}
      <VoiceModal
        isOpen={voiceOpen}
        autoStart={voiceAutoStart}
        lang={lang}
        inventory={inventory}
        customers={customers}
        isListening={isListening}
        onListeningChange={setIsListening}
        onClose={() => {
          setVoiceOpen(false);
          setVoiceAutoStart(false);
        }}
        onConfirmSale={handleConfirmSale}
        onRecordRepayment={handleRecordRepayment}
        onOpenCustomerHistory={(c) => setHistoryTarget(c)}
        onOpenRepaymentModal={(c) => setRepaymentTarget(c)}
        onOpenRestockModal={(item) => setRestockTarget(item)}
        onShowToast={showToast}
        t={t}
      />

      {/* Manual / Edit Sale Modal */}
      <ManualSaleModal
        isOpen={manualSaleOpen}
        modalMode={editingSale ? 'edit' : 'add'}
        initialSale={editingSale}
        preselectedItem={salePreselectedItem}
        inventory={inventory}
        customers={customers}
        lang={lang}
        onClose={() => {
          setManualSaleOpen(false);
          setSalePreselectedItem(null);
          setEditingSale(null);
        }}
        onConfirmSale={handleConfirmSale}
        onUpdateSale={handleEditSale}
        t={t}
      />

      {/* Inventory Modals */}
      <ProductFormModal
        isOpen={productModalState.isOpen}
        mode={productModalState.mode}
        initialItem={productModalState.item}
        defaultThreshold={defaultThreshold}
        existingItems={inventory}
        lang={lang}
        onClose={() => setProductModalState({ isOpen: false, mode: 'add', item: null })}
        onSave={handleSaveProduct}
        t={t}
      />

      <RestockModal
        item={restockTarget}
        lang={lang}
        onClose={() => setRestockTarget(null)}
        onConfirmRestock={handleConfirmRestock}
        t={t}
      />

      <DeleteProductModal
        item={deleteTarget}
        lang={lang}
        onClose={() => setDeleteTarget(null)}
        onConfirmDelete={handleConfirmDeleteProduct}
        t={t}
      />

      {/* Customer & Udhaar Modals */}
      <CustomerManagementModal
        isOpen={custModalState.isOpen}
        initialTab={custModalState.tab}
        preselectedCustomerId={custModalState.customerId}
        customers={customers}
        lang={lang}
        onClose={() => setCustModalState({ isOpen: false, tab: 'new-cust' })}
        onRegisterCustomer={handleRegisterCustomer}
        onAddUdhaar={handleAddUdhaar}
        t={t}
      />

      <RepaymentModal
        customer={
          repaymentTarget
            ? customers.find((c) => c.id === repaymentTarget.id) || repaymentTarget
            : null
        }
        lang={lang}
        onClose={() => setRepaymentTarget(null)}
        onRecordRepayment={handleRecordRepayment}
        t={t}
      />

      <CustomerHistoryModal
        customer={
          historyTarget
            ? customers.find((c) => c.id === historyTarget.id) || historyTarget
            : null
        }
        lang={lang}
        onClose={() => setHistoryTarget(null)}
        onAddUdhaarForCustomer={(customerId) =>
          setCustModalState({ isOpen: true, tab: 'new-udhaar', customerId })
        }
        onCollectForCustomer={(c) => setRepaymentTarget(c)}
        t={t}
      />

      <EditCustomerModal
        customer={
          editCustomerTarget
            ? customers.find((c) => c.id === editCustomerTarget.id) || editCustomerTarget
            : null
        }
        lang={lang}
        onClose={() => setEditCustomerTarget(null)}
        onSaveCustomer={handleEditCustomer}
        t={t}
      />

      {/* Toast Notifications */}
      <div
        className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none max-w-sm"
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto bg-slate-900 text-white px-4 py-3 rounded-lg shadow-lg text-xs sm:text-sm font-semibold flex items-center gap-2.5 border border-slate-700"
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
            {toast.type === 'error' && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
