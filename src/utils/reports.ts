import { Customer, InventoryItem, Language, SaleRecord } from '../types';
import {
  getProductDisplayName,
  getSaleItemsDisplay,
  getSpeechLocale,
  pickLang,
} from '../i18n/translations';

export type ReportPeriod = 'today' | 'week' | 'month' | 'all' | 'custom';

export interface ChartBucket {
  key: string;
  label: string;
  amount: number;
  count: number;
}

export interface BestSellingProduct {
  key: string;
  name: string;
  totalQty: number;
  unit: string;
  revenue: number;
  billCount: number;
  sharePct: number;
}

export interface ReportMetrics {
  todayStr: string;
  rangeLabel: string;
  dailySummary: { amount: number; count: number };
  weeklySummary: { amount: number; count: number };
  monthlySummary: { amount: number; count: number };
  scopedSales: SaleRecord[];
  totalRevenue: number;
  upiAmount: number;
  cashAmount: number;
  udhaarAmount: number;
  upiPct: number;
  cashPct: number;
  udhaarPct: number;
  udhaarCollectedInScope: number;
  chartBuckets: ChartBucket[];
  maxChartAmount: number;
  topProducts: BestSellingProduct[];
  pendingCustomers: Customer[];
  totalPendingUdhaar: number;
  lowStockItems: InventoryItem[];
  totalStockValue: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function isValidIsoDate(dateStr: unknown): dateStr is string {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return !Number.isNaN(dt.getTime()) && dt.toISOString().split('T')[0] === dateStr;
}

function shiftDate(dateStr: string, deltaDays: number): string {
  if (!isValidIsoDate(dateStr)) {
    return new Date().toISOString().split('T')[0];
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().split('T')[0];
}

function formatChartDate(
  isoKey: string,
  locale: string,
  options: Intl.DateTimeFormatOptions
): string {
  try {
    const [yy, mm, dd] = isoKey.split('-').map(Number);
    const dt = new Date(Date.UTC(yy, mm - 1, dd));
    if (Number.isNaN(dt.getTime())) return isoKey.slice(5);
    return dt.toLocaleDateString(locale, { ...options, timeZone: 'UTC' });
  } catch {
    return isoKey.slice(5);
  }
}

export function computeReportMetrics(params: {
  sales: SaleRecord[];
  customers: Customer[];
  inventory: InventoryItem[];
  period: ReportPeriod;
  customFrom: string;
  customTo: string;
  lang: Language;
  todayStr?: string;
}): ReportMetrics {
  const {
    sales,
    customers,
    inventory,
    period,
    customFrom,
    customTo,
    lang,
    todayStr,
  } = params;
  const safeTodayStr = isValidIsoDate(todayStr)
    ? todayStr
    : new Date().toISOString().split('T')[0];
  const dateLocale = getSpeechLocale(lang);

  const weekCutoffStr = shiftDate(safeTodayStr, -6);
  const monthPrefix = safeTodayStr.slice(0, 7);

  // Normalize custom date bounds
  const safeFrom = isValidIsoDate(customFrom) ? customFrom : safeTodayStr;
  const safeTo = isValidIsoDate(customTo) ? customTo : safeTodayStr;
  const normalizedFrom = safeFrom > safeTo ? safeTo : safeFrom;
  const normalizedTo = safeFrom > safeTo ? safeFrom : safeTo;

  const isDateInScope = (dateStr?: string): boolean => {
    const safeDate = typeof dateStr === 'string' ? dateStr : '';
    if (period === 'today') return safeDate === safeTodayStr;
    if (period === 'week') return safeDate >= weekCutoffStr && safeDate <= safeTodayStr;
    if (period === 'month') return safeDate.startsWith(monthPrefix);
    if (period === 'custom') return safeDate >= normalizedFrom && safeDate <= normalizedTo;
    return true;
  };

  // Fixed period comparisons from actual saved sales
  const dailyRows = sales.filter((s) => (s?.date || '') === safeTodayStr);
  const weeklyRows = sales.filter((s) => {
    const d = typeof s?.date === 'string' ? s.date : '';
    return d >= weekCutoffStr && d <= safeTodayStr;
  });
  const monthlyRows = sales.filter(
    (s) => typeof s?.date === 'string' && s.date.startsWith(monthPrefix)
  );

  const dailySummary = {
    amount: round2(dailyRows.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
    count: dailyRows.length,
  };
  const weeklySummary = {
    amount: round2(weeklyRows.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
    count: weeklyRows.length,
  };
  const monthlySummary = {
    amount: round2(monthlyRows.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
    count: monthlyRows.length,
  };

  const scopedSales = sales.filter((s) => isDateInScope(s?.date));
  const totalRevenue = round2(
    scopedSales.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
  );
  const upiAmount = round2(
    scopedSales.filter((s) => s.mode === 'UPI').reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
  );
  const cashAmount = round2(
    scopedSales
      .filter((s) => s.mode === 'Cash')
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
  );
  const udhaarAmount = round2(
    scopedSales
      .filter((s) => s.mode === 'Udhaar')
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0)
  );

  const pct = (val: number) => (totalRevenue > 0 ? Math.round((val / totalRevenue) * 100) : 0);

  // Actual Udhaar repayments collected in scope
  const udhaarCollectedInScope = round2(
    customers.reduce((sum, c) => {
      const history = Array.isArray(c?.history) ? c.history : [];
      const custSum = history
        .filter((h) => h && h.type === 'payment' && isDateInScope(h.date))
        .reduce((acc, h) => acc + (Number(h.amount) || 0), 0);
      return sum + custSum;
    }, 0)
  );

  // Build period-appropriate visual chart buckets
  const chartBuckets: ChartBucket[] = [];
  if (period === 'month') {
    const [y, m] = monthPrefix.split('-').map(Number);
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const ranges = [
      { key: 'W1', start: 1, end: 7, label: pickLang(lang, 'వార 1', 'सप्ताह 1', 'Days 1–7') },
      { key: 'W2', start: 8, end: 14, label: pickLang(lang, 'వార 2', 'सप्ताह 2', 'Days 8–14') },
      { key: 'W3', start: 15, end: 21, label: pickLang(lang, 'వార 3', 'सप्ताह 3', 'Days 15–21') },
      {
        key: 'W4',
        start: 22,
        end: daysInMonth,
        label: pickLang(lang, 'వార 4+', 'सप्ताह 4+', `Days 22–${daysInMonth}`),
      },
    ];
    for (const r of ranges) {
      const startStr = `${monthPrefix}-${String(r.start).padStart(2, '0')}`;
      const endStr = `${monthPrefix}-${String(r.end).padStart(2, '0')}`;
      const matches = monthlyRows.filter((s) => s.date >= startStr && s.date <= endStr);
      chartBuckets.push({
        key: r.key,
        label: r.label,
        amount: round2(matches.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
        count: matches.length,
      });
    }
  } else if (period === 'custom') {
    const startMs = Date.parse(`${normalizedFrom}T00:00:00Z`);
    const endMs = Date.parse(`${normalizedTo}T00:00:00Z`);
    const daySpan = Math.max(1, Math.round((endMs - startMs) / 86400000) + 1);
    if (daySpan <= 10) {
      for (let i = 0; i < daySpan; i++) {
        const key = shiftDate(normalizedFrom, i);
        const label = formatChartDate(key, dateLocale, {
          day: 'numeric',
          month: 'short',
        });
        const matches = scopedSales.filter((s) => s.date === key);
        chartBuckets.push({
          key,
          label,
          amount: round2(matches.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
          count: matches.length,
        });
      }
    } else {
      const bucketCount = 6;
      const chunkDays = Math.ceil(daySpan / bucketCount);
      for (let i = 0; i < bucketCount; i++) {
        const bStartOffset = i * chunkDays;
        if (bStartOffset >= daySpan) break;
        const bEndOffset = Math.min(daySpan - 1, (i + 1) * chunkDays - 1);
        const startKey = shiftDate(normalizedFrom, bStartOffset);
        const endKey = shiftDate(normalizedFrom, bEndOffset);
        const matches = scopedSales.filter((s) => s.date >= startKey && s.date <= endKey);
        chartBuckets.push({
          key: `${startKey}_${endKey}`,
          label: `${startKey.slice(5)}–${endKey.slice(5)}`,
          amount: round2(matches.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
          count: matches.length,
        });
      }
    }
  } else {
    // 7-day daily trend ending safeTodayStr (today, week, all)
    for (let i = 6; i >= 0; i--) {
      const key = shiftDate(safeTodayStr, -i);
      const label = formatChartDate(key, dateLocale, {
        weekday: 'short',
      });
      const source = period === 'today' ? dailyRows : sales;
      const matches = source.filter((s) => (s?.date || '') === key);
      chartBuckets.push({
        key,
        label,
        amount: round2(matches.reduce((sum, s) => sum + (Number(s.amount) || 0), 0)),
        count: matches.length,
      });
    }
  }

  const maxChartAmount = Math.max(...chartBuckets.map((b) => b.amount), 1);

  // Best-selling products aggregated consistently across languages
  const invMap = new Map(inventory.map((i) => [i.id, i]));
  const productMap = new Map<
    string,
    { key: string; name: string; totalQty: number; unit: string; revenue: number; billCount: number }
  >();

  scopedSales.forEach((s) => {
    const linked = s.inventoryItemId ? invMap.get(s.inventoryItemId) : undefined;
    const fallbackLabel = String(
      s.productName || s.itemsEn || s.itemsTe || s.itemsHi || 'Kirana Item'
    ).trim();
    const key =
      s.inventoryItemId || (fallbackLabel ? fallbackLabel.toLowerCase() : `item-${s.id}`);
    const displayName = linked
      ? getProductDisplayName(linked, lang)
      : s.productName || getSaleItemsDisplay(s, lang) || fallbackLabel;

    const existing = productMap.get(key);
    if (existing) {
      existing.totalQty = round2(existing.totalQty + (Number(s.quantitySold) || 1));
      existing.revenue = round2(existing.revenue + (Number(s.amount) || 0));
      existing.billCount += 1;
    } else {
      productMap.set(key, {
        key,
        name: displayName,
        totalQty: round2(Number(s.quantitySold) || 1),
        unit: linked ? linked.unit : s.unit || 'units',
        revenue: round2(Number(s.amount) || 0),
        billCount: 1,
      });
    }
  });

  const topProducts: BestSellingProduct[] = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue || b.totalQty - a.totalQty)
    .slice(0, 6)
    .map((p) => ({
      ...p,
      sharePct: totalRevenue > 0 ? Math.round((p.revenue / totalRevenue) * 100) : 0,
    }));

  // Pending Udhaar & Low-Stock matching CustomersView / InventoryView / DashboardView
  const pendingCustomers = customers
    .filter((c) => (Number(c?.due) || 0) > 0)
    .sort((a, b) => (Number(b.due) || 0) - (Number(a.due) || 0));
  const totalPendingUdhaar = round2(
    pendingCustomers.reduce((sum, c) => sum + (Number(c.due) || 0), 0)
  );

  const lowStockItems = inventory
    .filter((item) => (Number(item?.qty) || 0) <= (Number(item?.lowStockThreshold) || 0))
    .sort((a, b) => (Number(a.qty) || 0) - (Number(b.qty) || 0));
  const totalStockValue = round2(
    inventory.reduce((sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0), 0)
  );

  const rangeLabel =
    period === 'today'
      ? safeTodayStr
      : period === 'week'
      ? `${weekCutoffStr} → ${safeTodayStr}`
      : period === 'month'
      ? monthPrefix
      : period === 'custom'
      ? `${normalizedFrom} → ${normalizedTo}`
      : pickLang(lang, 'అన్ని తేదీలు', 'सभी तिथियां', 'All Time');

  return {
    todayStr: safeTodayStr,
    rangeLabel,
    dailySummary,
    weeklySummary,
    monthlySummary,
    scopedSales,
    totalRevenue,
    upiAmount,
    cashAmount,
    udhaarAmount,
    upiPct: pct(upiAmount),
    cashPct: pct(cashAmount),
    udhaarPct: pct(udhaarAmount),
    udhaarCollectedInScope,
    chartBuckets,
    maxChartAmount,
    topProducts,
    pendingCustomers,
    totalPendingUdhaar,
    lowStockItems,
    totalStockValue,
  };
}
