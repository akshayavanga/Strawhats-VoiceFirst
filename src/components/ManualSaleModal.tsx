import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Pencil, ShoppingBag, X } from 'lucide-react';
import { Customer, InventoryItem, Language, PaymentMode, SaleRecord } from '../types';
import { getProductDisplayName, pickLang } from '../i18n/translations';

export interface SaleSubmissionPayload {
  inventoryItemId?: string;
  productName: string;
  quantitySold: number;
  unit: string;
  unitPrice: number;
  amount: number;
  date: string;
  mode: PaymentMode;
  customerId?: string;
}

interface ManualSaleModalProps {
  isOpen: boolean;
  modalMode?: 'add' | 'edit';
  initialSale?: SaleRecord | null;
  preselectedItem?: InventoryItem | null;
  inventory: InventoryItem[];
  customers: Customer[];
  lang: Language;
  onClose: () => void;
  onConfirmSale: (payload: SaleSubmissionPayload) => { ok: boolean; error?: string };
  onUpdateSale?: (saleId: string, payload: SaleSubmissionPayload) => { ok: boolean; error?: string };
  t: (key: string) => string;
}

export const ManualSaleModal: React.FC<ManualSaleModalProps> = ({
  isOpen,
  modalMode = 'add',
  initialSale,
  preselectedItem,
  inventory,
  customers,
  lang,
  onClose,
  onConfirmSale,
  onUpdateSale,
  t,
}) => {
  const isEdit = modalMode === 'edit' && Boolean(initialSale);
  const submittingRef = useRef(false);

  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [customProductName, setCustomProductName] = useState('');
  const [qty, setQty] = useState('1');
  const [customUnit, setCustomUnit] = useState('unit');
  const [unitPrice, setUnitPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [saleDate, setSaleDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [mode, setMode] = useState<PaymentMode>('Cash');
  const [customerId, setCustomerId] = useState('');
  const [error, setError] = useState('');

  const getProductName = (item: InventoryItem) => getProductDisplayName(item, lang);

  useEffect(() => {
    if (!isOpen) return;
    submittingRef.current = false;
    setError('');

    const todayStr = new Date().toISOString().split('T')[0];

    if (isEdit && initialSale) {
      const existingInvItem = initialSale.inventoryItemId
        ? inventory.find((i) => i.id === initialSale.inventoryItemId)
        : undefined;

      if (existingInvItem) {
        setSelectedItemId(existingInvItem.id);
        setCustomProductName(getProductName(existingInvItem));
        setCustomUnit(existingInvItem.unit);
      } else {
        setSelectedItemId('__custom__');
        setCustomProductName(initialSale.productName);
        setCustomUnit(initialSale.unit || 'unit');
      }

      const initialQty = initialSale.quantitySold || 1;
      const initialRate =
        initialSale.unitPrice > 0
          ? initialSale.unitPrice
          : Math.round((initialSale.amount / initialQty) * 100) / 100;

      setQty(String(initialQty));
      setUnitPrice(String(initialRate));
      setAmount(String(initialSale.amount));
      setSaleDate(initialSale.date || todayStr);
      setMode(initialSale.mode);
      setCustomerId(initialSale.customerId || '');
      return;
    }

    if (preselectedItem) {
      setSelectedItemId(preselectedItem.id);
      setCustomProductName(getProductName(preselectedItem));
      setQty('1');
      setCustomUnit(preselectedItem.unit);
      setUnitPrice(String(preselectedItem.price));
      setAmount(String(preselectedItem.price));
    } else if (inventory.length > 0) {
      const firstAvailable = inventory.find((i) => i.qty > 0) || inventory[0];
      setSelectedItemId(firstAvailable.id);
      setCustomProductName(getProductName(firstAvailable));
      setQty('1');
      setCustomUnit(firstAvailable.unit);
      setUnitPrice(String(firstAvailable.price));
      setAmount(String(firstAvailable.price));
    } else {
      setSelectedItemId('__custom__');
      setCustomProductName('');
      setQty('1');
      setCustomUnit('unit');
      setUnitPrice('');
      setAmount('');
    }
    setSaleDate(todayStr);
    setMode('Cash');
    setCustomerId(customers[0]?.id || '');
  }, [isOpen, modalMode, initialSale, preselectedItem, inventory, customers]);

  if (!isOpen) return null;

  const selectedItem =
    selectedItemId && selectedItemId !== '__custom__'
      ? inventory.find((i) => i.id === selectedItemId)
      : undefined;

  const effectiveAvailableStock = selectedItem
    ? Math.round(
        (selectedItem.qty +
          (isEdit &&
          initialSale?.stockDeducted &&
          initialSale.inventoryItemId === selectedItem.id
            ? initialSale.quantitySold
            : 0)) *
          100
      ) / 100
    : 0;

  const recalculateTotal = (qtyStr: string, priceStr: string) => {
    const q = Number(qtyStr);
    const p = Number(priceStr);
    if (Number.isFinite(q) && q > 0 && Number.isFinite(p) && p > 0) {
      setAmount(String(Math.round(q * p * 100) / 100));
    }
  };

  const handleProductChange = (newId: string) => {
    setSelectedItemId(newId);
    setError('');
    if (newId === '__custom__') {
      setCustomProductName('');
      setCustomUnit('unit');
      setUnitPrice('');
      setAmount('');
      return;
    }
    const found = inventory.find((i) => i.id === newId);
    if (found) {
      setCustomProductName(getProductName(found));
      setCustomUnit(found.unit);
      const rateStr = String(found.price);
      setUnitPrice(rateStr);
      recalculateTotal(qty, rateStr);
    }
  };

  const handleQtyChange = (val: string) => {
    setQty(val);
    setError('');
    recalculateTotal(val, unitPrice);
  };

  const handleUnitPriceChange = (val: string) => {
    setUnitPrice(val);
    setError('');
    recalculateTotal(qty, val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const numericQty = Number(qty);
    const numericUnitPrice = Number(unitPrice);
    const numericAmount = Number(amount);

    if (!selectedItem && customProductName.trim().length < 2) {
      setError(
        pickLang(
          lang,
          'దయచేసి సరుకు పేరు నమోదు చేయండి.',
          'कृपया सामान का नाम दर्ज करें।',
          'Please enter product name.'
        )
      );
      return;
    }

    if (!Number.isFinite(numericQty) || numericQty <= 0) {
      setError(
        pickLang(
          lang,
          'పరిమాణం 0 కంటే ఎక్కువగా ఉండాలి.',
          'मात्रा 0 से अधिक होनी चाहिए।',
          'Quantity must be greater than 0.'
        )
      );
      return;
    }

    if (selectedItem && numericQty > effectiveAvailableStock) {
      setError(
        pickLang(
          lang,
          `స్టాక్ సరిపోదు! అందుబాటులో ఉన్నది: ${effectiveAvailableStock} ${selectedItem.unit}`,
          `स्टॉक पर्याप्त नहीं है! केवल ${effectiveAvailableStock} ${selectedItem.unit} उपलब्ध है।`,
          `Insufficient stock! Only ${effectiveAvailableStock} ${selectedItem.unit} available.`
        )
      );
      return;
    }

    if (!Number.isFinite(numericUnitPrice) || numericUnitPrice <= 0) {
      setError(
        pickLang(
          lang,
          'యూనిట్ ధర (₹) 0 కంటే ఎక్కువగా ఉండాలి.',
          'इकाई मूल्य (₹) 0 से अधिक होना चाहिए।',
          'Unit price must be greater than 0.'
        )
      );
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError(
        pickLang(
          lang,
          'మొత్తం (₹) 0 కంటే ఎక్కువగా ఉండాలి.',
          'कुल राशि (₹) 0 से अधिक होनी चाहिए।',
          'Total amount must be greater than 0.'
        )
      );
      return;
    }

    if (!saleDate || !/^\d{4}-\d{2}-\d{2}$/.test(saleDate)) {
      setError(
        pickLang(
          lang,
          'దయచేసి సరైన తేదీని ఎంచుకోండి.',
          'कृपया एक मान्य तारीख चुनें।',
          'Please select a valid date.'
        )
      );
      return;
    }

    const payload: SaleSubmissionPayload = {
      inventoryItemId: selectedItem?.id,
      productName: selectedItem ? getProductName(selectedItem) : customProductName.trim(),
      quantitySold: Math.round(numericQty * 100) / 100,
      unit: selectedItem ? selectedItem.unit : customUnit.trim() || 'unit',
      unitPrice: Math.round(numericUnitPrice * 100) / 100,
      amount: Math.round(numericAmount * 100) / 100,
      date: saleDate,
      mode,
      customerId: mode === 'Udhaar' && customerId ? customerId : undefined,
    };

    submittingRef.current = true;
    const result =
      isEdit && initialSale && onUpdateSale
        ? onUpdateSale(initialSale.id, payload)
        : onConfirmSale(payload);

    if (!result.ok) {
      submittingRef.current = false;
      setError(
        result.error ||
          pickLang(lang, 'అమ్మకం సేవ్ కాలేదు.', 'बिक्री सहेजी नहीं जा सकी।', 'Could not save sale.')
      );
      return;
    }

    submittingRef.current = false;
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-sale-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            {isEdit ? (
              <Pencil className="w-5 h-5 text-blue-700" />
            ) : (
              <ShoppingBag className="w-5 h-5 text-blue-700" />
            )}
            <h3 id="manual-sale-title" className="text-base font-bold text-slate-900">
              {isEdit ? t('modal_edit_sale_title') : t('modal_manual_sale_title')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('btn_close')}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="sale-product-select" className="block text-xs font-bold text-slate-700 mb-1">
              {t('field_select_product')} *
            </label>
            <select
              id="sale-product-select"
              value={selectedItemId}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600 min-h-[44px]"
            >
              {inventory.map((item) => (
                <option key={item.id} value={item.id}>
                  {getProductName(item)} ({item.qty} {item.unit} · ₹{item.price}/{item.unit})
                </option>
              ))}
              <option value="__custom__">{t('field_custom_product')}</option>
            </select>
          </div>

          {selectedItem && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{t('stock_deduct_badge')}</span>
              </span>
              <span className="font-bold text-emerald-800 tabular-nums whitespace-nowrap ml-2">
                {t('stock_available_hint')}: {effectiveAvailableStock} {selectedItem.unit}
              </span>
            </div>
          )}

          {selectedItemId === '__custom__' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sale-custom-name" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('field_product_name')} *
                </label>
                <input
                  id="sale-custom-name"
                  type="text"
                  value={customProductName}
                  onChange={(e) => setCustomProductName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="sale-custom-unit" className="block text-xs font-bold text-slate-700 mb-1">
                  {t('field_unit')}
                </label>
                <input
                  id="sale-custom-unit"
                  type="text"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label htmlFor="sale-qty" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_sell_qty')} ({selectedItem ? selectedItem.unit : customUnit}) *
              </label>
              <input
                id="sale-qty"
                type="number"
                min={0.01}
                step="any"
                max={selectedItem ? effectiveAvailableStock : undefined}
                value={qty}
                onChange={(e) => handleQtyChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
              <div className="flex items-center gap-1 mt-1.5">
                {['0.5', '1', '2', '5'].map((qPreset) => (
                  <button
                    key={qPreset}
                    type="button"
                    onClick={() => handleQtyChange(qPreset)}
                    className={`px-2 py-1 text-xs font-semibold rounded border tabular-nums ${
                      qty === qPreset
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {qPreset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="sale-unit-price" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_sale_unit_price')} *
              </label>
              <input
                id="sale-unit-price"
                type="number"
                min={0.01}
                step="any"
                value={unitPrice}
                onChange={(e) => handleUnitPriceChange(e.target.value)}
                className="w-full px-3 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="sale-amount" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_sale_amount')} *
              </label>
              <input
                id="sale-amount"
                type="number"
                min={0.01}
                step="any"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                className="w-full px-3 py-2.5 text-sm font-bold tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="sale-date" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_sale_date')} *
              </label>
              <input
                id="sale-date"
                type="date"
                value={saleDate}
                onChange={(e) => {
                  setSaleDate(e.target.value);
                  setError('');
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="sale-mode" className="block text-xs font-bold text-slate-700 mb-1">
                {t('th_payment_mode')}
              </label>
              <select
                id="sale-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as PaymentMode)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600 min-h-[44px]"
              >
                <option value="Cash">{t('opt_cash')}</option>
                <option value="UPI">UPI / PhonePe</option>
                <option value="Udhaar">{t('opt_udhaar')}</option>
              </select>
            </div>
          </div>

          {mode === 'Udhaar' && (
            <div>
              <label htmlFor="sale-customer" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_select_customer')}
              </label>
              <select
                id="sale-customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600 min-h-[44px]"
              >
                <option value="">
                  {pickLang(
                    lang,
                    '-- సాధారణ ఉధార్ --',
                    '-- सामान्य उधार / बिना नाम --',
                    '-- Walk-in / Unassigned --'
                  )}
                </option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (₹{c.due})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[44px]"
            >
              {t('btn_cancel')}
            </button>
            <button
              type="submit"
              disabled={selectedItem ? effectiveAvailableStock <= 0 : false}
              className="px-5 py-2.5 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-40 min-h-[44px]"
            >
              {isEdit ? t('btn_update_sale') : t('btn_confirm_sale')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
