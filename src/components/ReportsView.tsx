import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle2,
  Download,
  Printer,
  Users,
} from 'lucide-react';
import { Customer, InventoryItem, Language, SaleRecord } from '../types';
import { computeReportMetrics, ReportPeriod } from '../utils/reports';
import { getProductDisplayName, getSaleItemsDisplay, pickLang } from '../i18n/translations';

interface ReportsViewProps {
  lang: Language;
  sales: SaleRecord[];
  customers: Customer[];
  inventory: InventoryItem[];
  onShowToast: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  t: (key: string) => string;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  lang,
  sales,
  customers,
  inventory,
  onShowToast,
  t,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [period, setPeriod] = useState<ReportPeriod>('week');
  const [customFrom, setCustomFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().split('T')[0];
  });
  const [customTo, setCustomTo] = useState(todayStr);

  const summary = useMemo(
    () =>
      computeReportMetrics({
        sales,
        customers,
        inventory,
        period,
        customFrom,
        customTo,
        lang,
        todayStr,
      }),
    [sales, customers, inventory, period, customFrom, customTo, lang, todayStr]
  );

  const handleExportCsv = () => {
    const headers = [
      'Bill ID',
      'Date',
      'Time',
      'Product',
      'Quantity',
      'Unit',
      'Unit Price (INR)',
      'Payment Mode',
      'Amount (INR)',
      'Stock Deducted',
    ];
    const rows = summary.scopedSales.map((s) => [
      s.id,
      s.date,
      s.time,
      `"${getSaleItemsDisplay(s, lang).replace(/"/g, '""')}"`,
      s.quantitySold,
      s.unit,
      s.unitPrice,
      s.mode,
      s.amount,
      s.stockDeducted ? 'Yes' : 'No',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `voicefirst-sales-${period}-${todayStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onShowToast(
      pickLang(
        lang,
        'నివేదిక CSV డౌన్‌లోడ్ చేయబడింది',
        'रिपोर्ट CSV डाउनलोड हो गई',
        'Sales report exported as CSV'
      ),
      'success'
    );
  };

  const handlePrintReport = () => {
    window.print();
  };

  const periodOptions: { id: ReportPeriod; label: string }[] = [
    { id: 'today', label: t('reports_period_today') },
    { id: 'week', label: t('reports_period_week') },
    { id: 'month', label: t('reports_period_month') },
    { id: 'all', label: t('reports_period_all') },
    { id: 'custom', label: t('reports_period_custom') },
  ];

  const chartTotal = summary.chartBuckets.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="space-y-5">
      {/* Print-Only Formal Header */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-3 mb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t('shop_name')}</h1>
            <p className="text-xs text-slate-600">{t('shop_location')}</p>
          </div>
          <div className="text-right text-xs text-slate-700">
            <p className="font-bold text-slate-900">{t('reports_view_title')}</p>
            <p className="tabular-nums">
              {t('today_label')} {summary.rangeLabel}
            </p>
            <p className="tabular-nums">
              {t('reports_generated_on')}: {todayStr}
            </p>
          </div>
        </div>
      </div>

      {/* Screen Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t('reports_view_title')}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            {t('reports_view_desc')} ·{' '}
            <span className="font-semibold text-slate-800 tabular-nums">{summary.rangeLabel}</span>
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap bg-slate-100 border border-slate-200 rounded-lg p-0.5">
            {periodOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md min-h-[34px] whitespace-nowrap ${
                  period === opt.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handlePrintReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg min-h-[38px]"
          >
            <Printer className="w-4 h-4" />
            <span>{t('btn_print_report')}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={summary.scopedSales.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg disabled:opacity-40 min-h-[38px]"
          >
            <Download className="w-4 h-4" />
            <span>{t('btn_export_csv')}</span>
          </button>
        </div>
      </div>

      {/* Custom Date Range Picker */}
      {period === 'custom' && (
        <div className="no-print bg-white border border-blue-200 rounded-xl p-4 flex flex-wrap items-end gap-3.5">
          <div>
            <label
              htmlFor="report-from-date"
              className="flex items-center gap-1 text-xs font-bold text-slate-700 mb-1"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-700" />
              <span>{t('reports_from_date')}</span>
            </label>
            <input
              id="report-from-date"
              type="date"
              value={customFrom}
              max={todayStr}
              onChange={(e) => setCustomFrom(e.target.value)}
              className="px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[40px]"
            />
          </div>
          <div>
            <label
              htmlFor="report-to-date"
              className="flex items-center gap-1 text-xs font-bold text-slate-700 mb-1"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-700" />
              <span>{t('reports_to_date')}</span>
            </label>
            <input
              id="report-to-date"
              type="date"
              value={customTo}
              max={todayStr}
              onChange={(e) => setCustomTo(e.target.value)}
              className="px-3 py-2 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[40px]"
            />
          </div>
          {customFrom > customTo && (
            <p className="text-xs font-semibold text-amber-700">
              {pickLang(
                lang,
                'తేదీల క్రమం ఆటోమేటిక్‌గా సర్దుబాటు చేయబడింది.',
                'तिथि सीमा अपने-आप क्रम में ठीक कर दी गई है।',
                'Date range automatically ordered chronologically.'
              )}
            </p>
          )}
        </div>
      )}

      {/* Daily, Weekly & Monthly Sales Comparison */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print-avoid-break">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-semibold text-slate-500 block">
            {t('reports_daily_sales')}
          </span>
          <strong className="text-xl font-bold text-slate-900 tabular-nums mt-0.5 block">
            ₹{summary.dailySummary.amount.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {summary.dailySummary.count} {pickLang(lang, 'బిల్లులు', 'बिल', 'bills')}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-semibold text-slate-500 block">
            {t('reports_weekly_sales')}
          </span>
          <strong className="text-xl font-bold text-blue-700 tabular-nums mt-0.5 block">
            ₹{summary.weeklySummary.amount.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {summary.weeklySummary.count} {pickLang(lang, 'బిల్లులు', 'बिल', 'bills')}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-semibold text-slate-500 block">
            {t('reports_monthly_sales')}
          </span>
          <strong className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5 block">
            ₹{summary.monthlySummary.amount.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {summary.monthlySummary.count} {pickLang(lang, 'బిల్లులు', 'बिल', 'bills')}
          </span>
        </div>
      </div>

      {/* Live Business Snapshot Row (Filtered Revenue, Stock Value, Pending Udhaar) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print-avoid-break">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-semibold text-slate-500 block">
            {pickLang(
              lang,
              'ఎంచుకున్న కాలం ఆదాయం',
              'चुनी गई अवधि की आय',
              'Selected Period Revenue'
            )}
          </span>
          <strong className="text-xl font-bold text-slate-900 tabular-nums mt-0.5 block">
            ₹{summary.totalRevenue.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {summary.scopedSales.length} {pickLang(lang, 'బిల్లులు', 'बिल', 'bills')} ·{' '}
            {t('reports_udhaar_collected')}: ₹
            {summary.udhaarCollectedInScope.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-semibold text-slate-500 block">
            {t('inv_stock_value')}
          </span>
          <strong className="text-xl font-bold text-slate-900 tabular-nums mt-0.5 block">
            ₹{Math.round(summary.totalStockValue).toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {inventory.length} {t('card_stock_unit')} · {summary.lowStockItems.length}{' '}
            {pickLang(lang, 'తక్కువ స్టాక్', 'कम स्टॉक', 'low stock')}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <span className="text-xs font-semibold text-slate-500 block">
            {t('summary_total_pending')}
          </span>
          <strong className="text-xl font-bold text-amber-700 tabular-nums mt-0.5 block">
            ₹{summary.totalPendingUdhaar.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {summary.pendingCustomers.length}{' '}
            {pickLang(lang, 'బాకీ కస్టమర్లు', 'बकाया ग्राहक', 'pending customers')}
          </span>
        </div>
      </div>

      {/* Visual Charts Section */}
      {summary.scopedSales.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center print-avoid-break">
          <BarChart3 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">{t('no_sales_yet')}</p>
          <p className="text-xs text-slate-500 mt-1">{t('reports_view_desc')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Visual Bar Chart */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 print-avoid-break">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">
                {period === 'month'
                  ? pickLang(
                      lang,
                      'నెలవారీ అమ్మకాల చార్ట్',
                      'मासिक बिक्री चार्ट',
                      'Monthly Sales Breakdown'
                    )
                  : period === 'custom'
                  ? pickLang(
                      lang,
                      'ఎంచుకున్న తేదీల అమ్మకాలు',
                      'चुनी गई तिथियों की बिक्री',
                      'Sales in Selected Date Range'
                    )
                  : t('weekly_sales_overview')}
              </h3>
              <span className="text-sm font-bold text-blue-700 tabular-nums">
                ₹{chartTotal.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex items-end justify-between gap-2 h-44 pt-4 border-b border-slate-200">
              {summary.chartBuckets.map((b, idx) => {
                const heightPct =
                  b.amount > 0
                    ? Math.max(10, Math.round((b.amount / summary.maxChartAmount) * 100))
                    : 4;
                const isLatest = idx === summary.chartBuckets.length - 1;
                return (
                  <div
                    key={b.key}
                    className="flex-1 flex flex-col items-center justify-end h-full gap-1.5 min-w-0"
                  >
                    <span className="text-[11px] font-bold text-slate-700 tabular-nums truncate max-w-full">
                      {b.amount > 0 ? `₹${b.amount.toLocaleString('en-IN')}` : '₹0'}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      title={`${b.label}: ₹${b.amount.toLocaleString('en-IN')} (${b.count} bills)`}
                      className={`w-full max-w-[38px] rounded-t transition-all ${
                        isLatest ? 'bg-blue-700' : b.amount > 0 ? 'bg-blue-400' : 'bg-slate-200'
                      }`}
                    />
                    <span className="text-[11px] font-semibold text-slate-500 pb-1 truncate max-w-full">
                      {b.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Modes Distribution */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 print-avoid-break">
            <h3 className="text-base font-bold text-slate-900">{t('payment_mode_dist')}</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700">UPI (PhonePe, GPay, Paytm)</span>
                  <strong className="tabular-nums text-slate-900">
                    {summary.upiPct}% (₹{summary.upiAmount.toLocaleString('en-IN')})
                  </strong>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${summary.upiPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700">{t('filter_cash')}</span>
                  <strong className="tabular-nums text-slate-900">
                    {summary.cashPct}% (₹{summary.cashAmount.toLocaleString('en-IN')})
                  </strong>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${summary.cashPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700">{t('filter_udhaar')}</span>
                  <strong className="tabular-nums text-slate-900">
                    {summary.udhaarPct}% (₹{summary.udhaarAmount.toLocaleString('en-IN')})
                  </strong>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-600 rounded-full"
                    style={{ width: `${summary.udhaarPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Best-Selling Products Visual Ranking */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4 print-avoid-break">
            <h3 className="text-base font-bold text-slate-900">{t('top_selling_title')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {summary.topProducts.map((prod, idx) => (
                <div
                  key={prod.key}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-white border border-slate-200 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{prod.name}</p>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {prod.totalQty} {prod.unit} · {prod.billCount}{' '}
                          {pickLang(lang, 'బిల్లులు', 'बिल', 'bills')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <strong className="text-sm font-bold text-slate-900 tabular-nums block">
                        ₹{prod.revenue.toLocaleString('en-IN')}
                      </strong>
                      <span className="text-[11px] font-semibold text-blue-700 tabular-nums">
                        {prod.sharePct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full"
                      style={{ width: `${Math.max(4, prod.sharePct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pending Customer Udhaar & Low-Stock Products Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Pending Customer Udhaar Breakdown */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 print-avoid-break">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-700 shrink-0" />
              <span>{t('reports_pending_udhaar_list')}</span>
            </h3>
            <strong className="text-sm font-bold text-rose-700 tabular-nums">
              ₹{summary.totalPendingUdhaar.toLocaleString('en-IN')}
            </strong>
          </div>

          {summary.pendingCustomers.length === 0 ? (
            <div className="py-6 text-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/50 text-xs font-semibold text-emerald-800">
              {pickLang(
                lang,
                'రావలసిన బాకీలు ఏవీ లేవు',
                'कोई बकाया उधार नहीं है',
                'No pending customer Udhaar balances'
              )}
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <th className="py-2.5 px-3">{t('form_label_cust_name').replace(' *', '')}</th>
                    <th className="py-2.5 px-3 text-right">{t('label_current_due')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const seenCust = new Map<string, number>();
                    return summary.pendingCustomers.map((c) => {
                      const count = (seenCust.get(c.id) || 0) + 1;
                      seenCust.set(c.id, count);
                      const rowKey = count === 1 ? c.id : `${c.id}__${count}`;
                      return (
                        <tr key={rowKey}>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900">{c.name}</div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              {c.phone}
                              {(Number(c.daysOverdue) || 0) > 0
                                ? ` · ${c.daysOverdue} ${pickLang(lang, 'రోజులు', 'दिन', 'days')}`
                                : ''}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-rose-700 tabular-nums whitespace-nowrap">
                            ₹{(Number(c.due) || 0).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Low-Stock Products Report */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 print-avoid-break">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
              <span>{t('reports_low_stock_list')}</span>
            </h3>
            <span className="text-xs font-bold text-rose-700 tabular-nums">
              {summary.lowStockItems.length} {t('card_stock_unit')}
            </span>
          </div>

          {summary.lowStockItems.length === 0 ? (
            <div className="py-6 text-center rounded-lg border border-dashed border-emerald-200 bg-emerald-50/50 text-xs font-semibold text-emerald-800 flex flex-col items-center gap-1.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{t('no_low_stock_desc')}</span>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <th className="py-2.5 px-3">{t('th_item_name')}</th>
                    <th className="py-2.5 px-3 text-right">{t('th_available_qty')}</th>
                    <th className="py-2.5 px-3 text-right">{t('th_threshold')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const seenInv = new Map<string, number>();
                    return summary.lowStockItems.map((item) => {
                      const count = (seenInv.get(item.id) || 0) + 1;
                      seenInv.set(item.id, count);
                      const rowKey = count === 1 ? item.id : `${item.id}__${count}`;
                      return (
                        <tr key={rowKey}>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900">
                              {getProductDisplayName(item, lang)}
                            </div>
                            <div className="text-xs text-slate-500 tabular-nums">
                              ₹{(Number(item.price) || 0).toLocaleString('en-IN')} / {item.unit}
                            </div>
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-bold tabular-nums whitespace-nowrap ${
                              (Number(item.qty) || 0) <= 0 ? 'text-rose-700' : 'text-amber-700'
                            }`}
                          >
                            {Number(item.qty) || 0} {item.unit}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                            {Number(item.lowStockThreshold) || 0} {item.unit}
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
