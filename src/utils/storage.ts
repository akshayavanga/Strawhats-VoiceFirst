import { Customer, InventoryItem, Language, SaleRecord } from '../types';
import { INITIAL_CUSTOMERS, INITIAL_INVENTORY, INITIAL_SALES } from '../data/initialData';

export const STORAGE_KEYS = {
  LANG: 'voicefirst_lang',
  INVENTORY: 'voicefirst_inventory_data',
  SALES: 'voicefirst_sales_records',
  CUSTOMERS: 'voicefirst_customers_data',
  DEFAULT_THRESHOLD: 'voicefirst_default_low_threshold',
} as const;

export function loadLanguage(): Language {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.LANG);
    if (val === 'hi') return 'hi';
    if (val === 'en') return 'en';
    return 'te';
  } catch {
    return 'te';
  }
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  } catch {
    // Ignore storage quota issues
  }
}

export function loadDefaultThreshold(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DEFAULT_THRESHOLD);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) return parsed;
    }
  } catch {
    // fallback
  }
  return 5;
}

export function saveDefaultThreshold(val: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DEFAULT_THRESHOLD, String(val));
  } catch {
    // Ignore
  }
}

function claimUniqueId(rawId: unknown, fallbackPrefix: string, index: number, seen: Set<string>): string {
  const base =
    typeof rawId === 'string' && rawId.trim().length > 0
      ? rawId.trim()
      : `${fallbackPrefix}-${index + 1}`;
  if (!seen.has(base)) {
    seen.add(base);
    return base;
  }
  let suffix = 2;
  while (seen.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  const unique = `${base}-${suffix}`;
  seen.add(unique);
  return unique;
}

function normalizeIsoDate(rawDate: unknown, fallbackTimestamp?: unknown): string {
  if (typeof rawDate === 'string') {
    const trimmed = rawDate.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    if (/^\d{4}-\d{2}-\d{2}[T\s]/.test(trimmed)) {
      return trimmed.slice(0, 10);
    }
  }
  const ts = Number(fallbackTimestamp);
  if (Number.isFinite(ts) && ts > 0) {
    const dt = new Date(ts);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toISOString().split('T')[0];
    }
  }
  return '';
}

export function loadInventory(): InventoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const seedHiById = new Map(
          INITIAL_INVENTORY.map((seed) => [seed.id, seed.nameHi])
        );
        const seenIds = new Set<string>();
        return parsed
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, idx) => {
            const id = claimUniqueId(item.id, 'INV-LEGACY', idx, seenIds);
            return {
              id,
              name: String(item.name || item.nameEn || item.nameTe || item.nameHi || 'Unnamed Product'),
              nameTe: item.nameTe ? String(item.nameTe) : undefined,
              nameHi: item.nameHi ? String(item.nameHi) : seedHiById.get(id),
              nameEn: item.nameEn ? String(item.nameEn) : undefined,
              category: (item.category || item.cat || 'daily') as InventoryItem['category'],
              qty: Math.max(0, Number(item.qty) || 0),
              unit: String(item.unit || 'units'),
              price: Math.max(0, Number(item.price) || 0),
              lowStockThreshold:
                Number.isFinite(Number(item.lowStockThreshold)) && Number(item.lowStockThreshold) >= 0
                  ? Number(item.lowStockThreshold)
                  : 5,
              updatedAt: String(item.updatedAt || new Date().toISOString()),
            };
          });
      }
    }
  } catch {
    // fallback
  }
  return INITIAL_INVENTORY;
}

export function saveInventory(items: InventoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(items));
  } catch {
    // Ignore
  }
}

export function loadSales(): SaleRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SALES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const seenIds = new Set<string>();
        return parsed
          .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
          .map((s, idx) => {
            const id = claimUniqueId(s.id, 'TXN-LEGACY', idx, seenIds);
            const qty = Math.max(0.01, Number(s.quantitySold) || 1);
            const amt = Math.max(0, Number(s.amount) || 0);
            const unitPrice =
              Number.isFinite(Number(s.unitPrice)) && Number(s.unitPrice) > 0
                ? Number(s.unitPrice)
                : Math.round((amt / qty) * 100) / 100;
            const fallbackLabel = String(
              s.productName || s.itemsEn || s.itemsTe || s.itemsHi || 'Kirana Item'
            );
            const rawMode = s.mode;
            const mode: SaleRecord['mode'] =
              rawMode === 'UPI' || rawMode === 'Udhaar' || rawMode === 'Cash' ? rawMode : 'Cash';
            const timestamp = Number.isFinite(Number(s.timestamp)) ? Number(s.timestamp) : 0;
            const date = normalizeIsoDate(s.date, timestamp);

            return {
              ...(s as unknown as SaleRecord),
              id,
              time: String(s.time || ''),
              date,
              timestamp,
              itemsTe: String(s.itemsTe || fallbackLabel),
              itemsHi: s.itemsHi ? String(s.itemsHi) : undefined,
              itemsEn: String(s.itemsEn || fallbackLabel),
              inventoryItemId: s.inventoryItemId ? String(s.inventoryItemId) : undefined,
              productName: String(s.productName || fallbackLabel),
              quantitySold: qty,
              unit: String(s.unit || 'units'),
              unitPrice,
              stockDeducted: Boolean(s.stockDeducted),
              mode,
              amount: amt,
              customerId: s.customerId ? String(s.customerId) : undefined,
              customerName: s.customerName ? String(s.customerName) : undefined,
            };
          });
      }
    }
  } catch {
    // fallback
  }
  return INITIAL_SALES;
}

export function saveSales(sales: SaleRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  } catch {
    // Ignore
  }
}

export function calculateCustomerDue(customer: Customer): number {
  const history = Array.isArray(customer.history) ? customer.history : [];
  const calculated = history.reduce((sum, entry) => {
    const amt = Number(entry?.amount) || 0;
    return entry?.type === 'debt' ? sum + amt : sum - amt;
  }, 0);
  return Math.max(0, Math.round(calculated * 100) / 100);
}

export function loadCustomers(): Customer[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const seenCustomerIds = new Set<string>();
        return parsed
          .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
          .map((c, idx) => {
            const custId = claimUniqueId(c.id, 'CUST-LEGACY', idx, seenCustomerIds);
            const rawHistory = Array.isArray(c.history) ? c.history : [];
            const seenHistoryIds = new Set<string>();
            const history: Customer['history'] = rawHistory
              .filter((h): h is Record<string, unknown> => Boolean(h && typeof h === 'object'))
              .map((h, hIdx) => ({
                id: claimUniqueId(h.id, `TXN-${custId}`, hIdx, seenHistoryIds),
                date: typeof h.date === 'string' ? h.date : '',
                type: h.type === 'payment' ? 'payment' : 'debt',
                amount: Math.max(0, Number(h.amount) || 0),
                desc: String(h.desc || ''),
                mode:
                  h.mode === 'Cash' || h.mode === 'UPI' || h.mode === 'Udhaar'
                    ? h.mode
                    : undefined,
              }));
            const normalizedCustomer: Customer = {
              id: custId,
              name: String(c.name || 'Customer'),
              phone: String(c.phone || ''),
              due: 0,
              daysOverdue: Math.max(0, Number(c.daysOverdue) || 0),
              history,
            };
            return {
              ...normalizedCustomer,
              due: calculateCustomerDue(normalizedCustomer),
            };
          });
      }
    }
  } catch {
    // fallback
  }
  return INITIAL_CUSTOMERS.map((c) => ({ ...c, due: calculateCustomerDue(c) }));
}

export function saveCustomers(customers: Customer[]): void {
  try {
    const normalized = customers.map((c) => ({
      ...c,
      due: calculateCustomerDue(c),
    }));
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(normalized));
  } catch {
    // Ignore
  }
}
