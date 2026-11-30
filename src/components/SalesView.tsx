import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react';
import { Language, PaymentMode, SaleRecord } from '../types';
import { getSaleItemsDisplay, pickLang } from '../i18n/translations';

interface SalesViewProps {
  lang: Language;
  sales: SaleRecord[];
  onOpenManualSale: () => void;
  onEditSale: (sale: SaleRecord) => void;
  onVoidSale: (saleId: string) => void;
  onShowToast: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  t: (key: string) => string;
}

export const SalesView: React.FC<SalesViewProps> = ({
  lang,
  sales,
  onOpenManualSale,
  onEditSale,
  onVoidSale,
  onShowToast,
  t,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | PaymentMode>('all');
  const [dateScope, setDateScope] = useState<'today' | 'all'>('all');
  const [voidTarget, setVoidTarget] = useState<SaleRecord | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const todaySummary = useMemo(() => {
    const todayRows = sales.filter((s) => s.date === todayStr);
    const total = todayRows.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    const cash = todayRows
      .filter((s) => s.mode === 'Cash')
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    const upi = todayRows
      .filter((s) => s.mode === 'UPI')
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    const udhaar = todayRows
      .filter((s) => s.mode === 'Udhaar')
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
    return { count: todayRows.length, total, cash, upi, udhaar };
  }, [sales, todayStr]);

  const filteredSales = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sales.filter((s) => {
      if (dateScope === 'today' && s.date !== todayStr) return false;
      if (modeFilter !== 'all' && s.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        (s.id || '').toLowerCase().includes(q) ||
        (s.itemsTe || '').toLowerCase().includes(q) ||
        (s.itemsHi && s.itemsHi.toLowerCase().includes(q)) ||
        (s.itemsEn || '').toLowerCase().includes(q) ||
        (s.productName || '').toLowerCase().includes(q) ||
        (s.customerName && s.customerName.toLowerCase().includes(q))
      );
    });
  }, [sales, modeFilter, dateScope, todayStr, searchQuery]);

  const filteredTotal = useMemo(
    () => filteredSales.reduce((sum, s) => sum + (Number(s.amount) || 0), 0),
    [filteredSales]
  );

  const filterButtons: { id: 'all' | PaymentMode; label: string }[] = [
    { id: 'all', label: t('filter_all') },
    { id: 'UPI', label: 'UPI / PhonePe' },
    { id: 'Cash', label: t('filter_cash') },
    { id: 'Udhaar', label: t('filter_udhaar') },
  ];

  const getModeBadgeClass = (mode: PaymentMode) =>
    mode === 'UPI'
      ? 'bg-indigo-50 text-indigo-700'
      : mode === 'Cash'
      ? 'bg-emerald-50 text-emerald-700'
      : 'bg-amber-50 text-amber-700';

  const copyReceipt = (sale: SaleRecord) => {
    const unitRate =
      sale.unitPrice > 0
        ? sale.unitPrice
        : Math.round((sale.amount / Math.max(sale.quantitySold, 0.01)) * 100) / 100;
    const summary = `${sale.id} | ${sale.date} | ${getSaleItemsDisplay(sale, lang)} | ${sale.quantitySold} ${sale.unit} × ₹${unitRate} = ₹${sale.amount} (${sale.mode})`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    onShowToast(
      pickLang(
        lang,
        'బిల్లు వివరాలు కాపీ చేయబడ్డాయి',
        'बिल विवरण कॉपी हो गया',
        'Receipt details copied'
      ),
      'info'
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{t('sales_view_title')}</h2>
          <p className="text-sm text-slate-600 mt-0.5">{t('sales_view_desc')}</p>
        </div>
        <button
          type="button"
          onClick={onOpenManualSale}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[44px] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('btn_record_sale')}</span>
        </button>
      </div>

      {/* Daily Sales Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{t('daily_sales_summary')}</span>
            <IndianRupee className="w-3.5 h-3.5 text-emerald-700" />
          </div>
          <strong className="text-lg sm:text-xl font-bold text-slate-900 tabular-nums mt-1 block">
            ₹{todaySummary.total.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {todaySummary.count}{' '}
            {pickLang(lang, 'ఈరోజు బిల్లులు', 'आज के बिल', 'bills today')} ({todayStr})
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <span className="text-xs font-semibold text-slate-500 block">
            {pickLang(lang, 'ఈరోజు నగదు & UPI', 'आज नकद और UPI', "Today's Cash & UPI")}
          </span>
          <strong className="text-lg sm:text-xl font-bold text-emerald-700 tabular-nums mt-1 block">
            ₹{(todaySummary.cash + todaySummary.upi).toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {pickLang(lang, 'నగదు', 'नकद', 'Cash')}: ₹{todaySummary.cash.toLocaleString('en-IN')} · UPI: ₹
            {todaySummary.upi.toLocaleString('en-IN')}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <span className="text-xs font-semibold text-slate-500 block">
            {pickLang(lang, 'ఈరోజు ఉధార్ (బాకీ)', 'आज का उधार', "Today's Udhaar")}
          </span>
          <strong className="text-lg sm:text-xl font-bold text-amber-700 tabular-nums mt-1 block">
            ₹{todaySummary.udhaar.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500">
            {pickLang(
              lang,
              'కస్టమర్ ఖాతాకు జత',
              'ग्राहक खाते में जोड़ा गया',
              'Added to customer khata'
            )}
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5">
          <span className="text-xs font-semibold text-slate-500 block">
            {t('filtered_total_label')}
          </span>
          <strong className="text-lg sm:text-xl font-bold text-blue-700 tabular-nums mt-1 block">
            ₹{filteredTotal.toLocaleString('en-IN')}
          </strong>
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredSales.length}{' '}
            {pickLang(lang, 'లావాదేవీలు', 'लेनदेन', 'transactions')}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('sales_search_ph')}
            aria-label={t('sales_search_ph')}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-slate-100 border border-slate-200 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setDateScope('today')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md min-h-[34px] ${
                dateScope === 'today' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t('sales_today_only')}
            </button>
            <button
              type="button"
              onClick={() => setDateScope('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md min-h-[34px] ${
                dateScope === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {t('sales_all_dates')}
            </button>
          </div>

          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setModeFilter(btn.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 min-h-[36px] ${
                modeFilter === btn.id
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sales Table / Mobile Cards / Empty State */}
      {filteredSales.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <Receipt className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700 mb-3">{t('no_sales_yet')}</p>
          <button
            type="button"
            onClick={onOpenManualSale}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold bg-blue-700 hover:bg-blue-800 text-white rounded-lg min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('no_sales_cta')}</span>
          </button>
        </div>
      ) : (
        <>
          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3">
            {(() => {
              const seenMobile = new Map<string, number>();
              return filteredSales.map((sale) => {
                const count = (seenMobile.get(sale.id) || 0) + 1;
                seenMobile.set(sale.id, count);
                const rowKey = count === 1 ? sale.id : `${sale.id}__${count}`;
                const rate =
                  sale.unitPrice > 0
                    ? sale.unitPrice
                    : Math.round((sale.amount / Math.max(sale.quantitySold, 0.01)) * 100) / 100;
                return (
                  <article
                    key={rowKey}
                    className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                  >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                        <span className="font-mono-num">{sale.id}</span>
                        <span>·</span>
                        <span>
                          {sale.date} {sale.time}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">
                        {getSaleItemsDisplay(sale, lang)}
                      </h3>
                      <p className="text-xs text-slate-600 tabular-nums mt-0.5">
                        {sale.quantitySold} {sale.unit} × ₹{rate.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <strong className="text-base font-bold text-slate-900 tabular-nums block">
                        ₹{sale.amount.toLocaleString('en-IN')}
                      </strong>
                      <span
                        className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded ${getModeBadgeClass(
                          sale.mode
                        )}`}
                      >
                        {sale.mode}
                      </span>
                    </div>
                  </div>

                  {(sale.stockDeducted || sale.customerName) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {sale.stockDeducted && (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {pickLang(
                              lang,
                              `స్టాక్ తగ్గించబడింది (-${sale.quantitySold} ${sale.unit})`,
                              `स्टॉक घटाया गया (-${sale.quantitySold} ${sale.unit})`,
                              `Stock deducted (-${sale.quantitySold} ${sale.unit})`
                            )}
                          </span>
                        </span>
                      )}
                      {sale.customerName && (
                        <span className="text-amber-700 font-semibold">{sale.customerName}</span>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => copyReceipt(sale)}
                      className="px-3 py-2 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg min-h-[40px]"
                    >
                      {pickLang(lang, 'రసీదు', 'रसीद', 'Receipt')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditSale(sale)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg min-h-[40px]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>{t('inv_btn_edit')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVoidTarget(sale)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 rounded-lg min-h-[40px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t('btn_void_sale')}</span>
                    </button>
                  </div>
                </article>
                );
              });
            })()}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">{t('th_bill_id')}</th>
                    <th className="py-3 px-4">{t('th_date')}</th>
                    <th className="py-3 px-4">{t('th_items')}</th>
                    <th className="py-3 px-4">{t('th_qty_rate')}</th>
                    <th className="py-3 px-4">{t('th_payment_mode')}</th>
                    <th className="py-3 px-4 text-right">{t('th_amount')}</th>
                    <th className="py-3 px-4 text-right">{t('th_action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const seenDesktop = new Map<string, number>();
                    return filteredSales.map((sale) => {
                      const count = (seenDesktop.get(sale.id) || 0) + 1;
                      seenDesktop.set(sale.id, count);
                      const rowKey = count === 1 ? sale.id : `${sale.id}__${count}`;
                      const rate =
                        sale.unitPrice > 0
                          ? sale.unitPrice
                          : Math.round((sale.amount / Math.max(sale.quantitySold, 0.01)) * 100) / 100;
                      return (
                        <tr key={rowKey} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-mono-num text-xs text-slate-600 whitespace-nowrap">
                          {sale.id}
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap tabular-nums text-xs">
                          <span className="font-semibold text-slate-800 block">{sale.date}</span>
                          <span>{sale.time}</span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">
                            {getSaleItemsDisplay(sale, lang)}
                          </div>
                          {sale.stockDeducted && (
                            <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium mt-0.5">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>
                                {pickLang(
                                  lang,
                                  `స్టాక్ తగ్గించబడింది (-${sale.quantitySold} ${sale.unit})`,
                                  `स्टॉक घटाया गया (-${sale.quantitySold} ${sale.unit})`,
                                  `Stock deducted (-${sale.quantitySold} ${sale.unit})`
                                )}
                              </span>
                            </div>
                          )}
                          {sale.customerName && (
                            <div className="text-xs text-amber-700 font-medium mt-0.5">
                              {sale.customerName}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700 whitespace-nowrap tabular-nums">
                          {sale.quantitySold} {sale.unit} × ₹{rate.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold px-2.5 py-0.5 rounded ${getModeBadgeClass(
                              sale.mode
                            )}`}
                          >
                            {sale.mode}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                          ₹{sale.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => copyReceipt(sale)}
                              className="text-xs font-semibold text-blue-700 hover:underline px-2 py-1"
                            >
                              {pickLang(lang, 'రసీదు', 'रसीद', 'Receipt')}
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditSale(sale)}
                              aria-label={`${t('inv_btn_edit')} ${sale.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 px-2 py-1 rounded"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{t('inv_btn_edit')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setVoidTarget(sale)}
                              aria-label={`${t('btn_void_sale')} ${sale.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 px-2 py-1 rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t('btn_void_sale')}</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Void / Delete Sale Confirmation Modal */}
      {voidTarget && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.target === e.currentTarget && setVoidTarget(null)}
        >
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-xl p-5 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{t('modal_void_sale_title')}</h3>
                <p className="text-sm text-slate-600 mt-1">{t('modal_void_sale_desc')}</p>
                <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                  <strong className="text-sm text-slate-900 block">
                    {getSaleItemsDisplay(voidTarget, lang)}
                  </strong>
                  <span className="text-slate-600 tabular-nums">
                    {voidTarget.id} · {voidTarget.date} · ₹
                    {voidTarget.amount.toLocaleString('en-IN')} ({voidTarget.mode})
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setVoidTarget(null)}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg min-h-[40px]"
              >
                {t('btn_cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onVoidSale(voidTarget.id);
                  setVoidTarget(null);
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg min-h-[40px]"
              >
                {t('btn_void_sale')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
