import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  IndianRupee,
  MessageSquare,
  Mic,
  Package,
  Plus,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { Customer, InventoryItem, Language, SaleRecord, TabId } from '../types';
import { getProductDisplayName, getSaleItemsDisplay, pickLang } from '../i18n/translations';

interface DashboardViewProps {
  lang: Language;
  sales: SaleRecord[];
  customers: Customer[];
  inventory: InventoryItem[];
  onNavigateTab: (tab: TabId) => void;
  onOpenVoice: (autoStart?: boolean) => void;
  onOpenManualSale: () => void;
  onOpenAddUdhaar: () => void;
  onOpenRestock: (item: InventoryItem) => void;
  t: (key: string) => string;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  lang,
  sales,
  customers,
  inventory,
  onNavigateTab,
  onOpenVoice,
  onOpenManualSale,
  onOpenAddUdhaar,
  onOpenRestock,
  t,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Today's sales metrics strictly from real confirmed sales today
  const todaySales = sales.filter((s) => s.date === todayStr);
  const totalSalesAmount = todaySales.reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const upiTotal = todaySales
    .filter((s) => s.mode === 'UPI')
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const cashSalesToday = todaySales
    .filter((s) => s.mode === 'Cash')
    .reduce((sum, s) => sum + (Number(s.amount) || 0), 0);
  const totalBills = todaySales.length;

  // Cash repayments collected today from Udhaar customers
  const cashCollectionsToday = customers.reduce((sum, c) => {
    const history = Array.isArray(c.history) ? c.history : [];
    const dayCash = history
      .filter((h) => h.type === 'payment' && h.date === todayStr && (h.mode || 'Cash') === 'Cash')
      .reduce((s, h) => s + (Number(h.amount) || 0), 0);
    return sum + dayCash;
  }, 0);
  const cashTotal = cashSalesToday + cashCollectionsToday;

  // Udhaar metrics from customer ledger
  const activeDebtors = customers.filter((c) => c.due > 0);
  const totalUdhaar = activeDebtors.reduce((sum, c) => sum + c.due, 0);
  const urgentCount = activeDebtors.filter((c) => c.daysOverdue > 15).length;

  // Inventory metrics automatically computed from live inventory state
  const totalProductCount = inventory.length;
  const lowStockItems = inventory.filter((item) => item.qty <= item.lowStockThreshold);
  const lowStockCount = lowStockItems.length;

  const lowStockSummaryNames = lowStockItems
    .slice(0, 3)
    .map((item) => getProductDisplayName(item, lang))
    .join(', ');

  return (
    <div className="space-y-6">
      {/* Voice Hero Banner */}
      <section className="bg-slate-900 text-white rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold text-slate-300">{t('voice_first_badge')}</p>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-balance">
            {t('welcome_heading')}
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">{t('welcome_subheading')}</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenVoice(true)}
          className="inline-flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-3 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Mic className="w-5 h-5" />
          <span>{t('voice_btn_speak')}</span>
        </button>
      </section>

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Confirmed Sales */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <IndianRupee className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-emerald-700">
              {t('card_sales_live')}
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('card_today_sales_title')}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              ₹{totalSalesAmount.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {pickLang(
                lang,
                `మొత్తం ${totalBills} బిల్లులు`,
                `कुल ${totalBills} बिल`,
                `Total ${totalBills} Bills`
              )}{' '}
              · UPI: ₹{upiTotal.toLocaleString('en-IN')} | {pickLang(lang, 'నగదు', 'नकद', 'Cash')}: ₹
              {cashTotal.toLocaleString('en-IN')}
            </p>
          </div>
        </article>

        {/* Card 2: Pending Udhaar */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-amber-700 tabular-nums">
              {pickLang(
                lang,
                `${activeDebtors.length} ఖాతాదారులు`,
                `${activeDebtors.length} ग्राहक`,
                `${activeDebtors.length} Customers`
              )}
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('card_total_udhaar_title')}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              ₹{totalUdhaar.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {pickLang(
                lang,
                `${urgentCount} ఖాతాలు 15 రోజులు దాటాయి`,
                `${urgentCount} खाते 15 दिन से अधिक पुराने`,
                `${urgentCount} accounts > 15 days`
              )}
            </p>
          </div>
        </article>

        {/* Card 3: Live Inventory & Low-Stock Count */}
        <article
          onClick={() => onNavigateTab('inventory')}
          className="bg-white border border-slate-200 hover:border-blue-300 rounded-xl p-4 flex flex-col justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                lowStockCount > 0 ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <Package className="w-5 h-5" />
            </div>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                lowStockCount > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {lowStockCount > 0 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    {pickLang(
                      lang,
                      `${lowStockCount} సరుకులు తక్కువ`,
                      `${lowStockCount} सामान कम`,
                      `${lowStockCount} Low Stock`
                    )}
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t('inv_status_in_stock')}</span>
                </>
              )}
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('card_stock_title')}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              {totalProductCount}{' '}
              <span className="text-sm font-medium text-slate-500">{t('card_stock_unit')}</span>
            </p>
            <p className="text-xs text-slate-500 mt-1 truncate">
              {lowStockCount > 0
                ? `${lowStockSummaryNames}${lowStockCount > 3 ? ` +${lowStockCount - 3}` : ''}`
                : t('card_stock_healthy')}
            </p>
          </div>
        </article>

        {/* Card 4: Cash Drawer */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-slate-600">{t('card_cash_label')}</span>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500">{t('card_cash_drawer_title')}</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
              ₹{cashTotal.toLocaleString('en-IN')}
            </p>
            <p className="text-xs text-slate-500 mt-1">{t('card_cash_reconciled')}</p>
          </div>
        </article>
      </section>

      {/* Quick Actions */}
      <section>
        <h3 className="text-base font-bold text-slate-900 mb-3">{t('quick_actions_title')}</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={onOpenManualSale}
            className="bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 rounded-xl p-4 text-left transition-colors flex flex-col gap-1.5 min-h-[44px]"
          >
            <Zap className="w-5 h-5 text-blue-700" />
            <strong className="text-sm font-bold text-slate-900">{t('action_new_sale')}</strong>
            <span className="text-xs text-slate-500">{t('action_new_sale_desc')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAddUdhaar}
            className="bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 rounded-xl p-4 text-left transition-colors flex flex-col gap-1.5 min-h-[44px]"
          >
            <Plus className="w-5 h-5 text-amber-600" />
            <strong className="text-sm font-bold text-slate-900">{t('action_record_udhaar')}</strong>
            <span className="text-xs text-slate-500">{t('action_record_udhaar_desc')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('inventory')}
            className="bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 rounded-xl p-4 text-left transition-colors flex flex-col gap-1.5 min-h-[44px]"
          >
            <Package className="w-5 h-5 text-emerald-700" />
            <strong className="text-sm font-bold text-slate-900">{t('action_check_stock')}</strong>
            <span className="text-xs text-slate-500">{t('action_check_stock_desc')}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('customers')}
            className="bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 rounded-xl p-4 text-left transition-colors flex flex-col gap-1.5 min-h-[44px]"
          >
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            <strong className="text-sm font-bold text-slate-900">{t('action_send_reminder')}</strong>
            <span className="text-xs text-slate-500">{t('action_send_reminder_desc')}</span>
          </button>
        </div>
      </section>

      {/* Two Column Content: Recent Confirmed Sales & Low-Stock Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Sales */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-bold text-slate-900">{t('recent_sales_title')}</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('sales')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              <span>{t('view_all')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {sales.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-slate-200 rounded-lg bg-slate-50">
              <p className="text-sm text-slate-600 mb-3">{t('no_sales_yet')}</p>
              <button
                type="button"
                onClick={onOpenManualSale}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{t('no_sales_cta')}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2 pr-3 font-semibold">{t('th_time')}</th>
                    <th className="py-2 pr-3 font-semibold">{t('th_items')}</th>
                    <th className="py-2 pr-3 font-semibold">{t('th_type')}</th>
                    <th className="py-2 text-right font-semibold">{t('th_amount')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(() => {
                    const seenRecent = new Map<string, number>();
                    return sales.slice(0, 5).map((sale) => {
                      const count = (seenRecent.get(sale.id) || 0) + 1;
                      seenRecent.set(sale.id, count);
                      const rowKey = count === 1 ? sale.id : `${sale.id}__${count}`;
                      return (
                        <tr key={rowKey} className="hover:bg-slate-50">
                          <td className="py-2.5 pr-3 text-slate-600 whitespace-nowrap tabular-nums">
                            {sale.time}
                          </td>
                          <td className="py-2.5 pr-3 font-medium text-slate-900">
                            {getSaleItemsDisplay(sale, lang)}
                          </td>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                sale.mode === 'UPI'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : sale.mode === 'Cash'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {sale.mode}
                            </span>
                          </td>
                          <td className="py-2.5 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                            ₹{(Number(sale.amount) || 0).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h3 className="text-base font-bold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t('low_stock_title')}</span>
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('inventory')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap"
            >
              <span>{t('view_inventory')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-8 text-center border border-dashed border-emerald-200 rounded-lg bg-emerald-50/50">
              <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto mb-2" />
              <p className="text-sm font-semibold text-emerald-900">{t('no_low_stock_title')}</p>
              <p className="text-xs text-emerald-700 mt-0.5">{t('no_low_stock_desc')}</p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {lowStockItems.map((item) => {
                const isOut = item.qty <= 0;
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg bg-rose-50 border border-rose-200"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {getProductDisplayName(item, lang)}
                      </p>
                      <p className="text-xs font-semibold text-rose-700 tabular-nums mt-0.5">
                        {isOut
                          ? pickLang(
                              lang,
                              `స్టాక్ లేదు (0 ${item.unit}) · పరిమితి: ${item.lowStockThreshold}`,
                              `स्टॉक खत्म (0 ${item.unit}) · सीमा: ${item.lowStockThreshold}`,
                              `Out of stock (0 ${item.unit}) · Min: ${item.lowStockThreshold}`
                            )
                          : pickLang(
                              lang,
                              `${item.qty} ${item.unit} మాత్రమే మిగిలింది · పరిమితి: ${item.lowStockThreshold}`,
                              `केवल ${item.qty} ${item.unit} बचा · सीमा: ${item.lowStockThreshold}`,
                              `${item.qty} ${item.unit} left · Min: ${item.lowStockThreshold}`
                            )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenRestock(item)}
                      className="px-3 py-1.5 text-xs font-bold bg-white border border-rose-300 text-rose-700 hover:bg-rose-600 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
                    >
                      + {t('inv_btn_restock')}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
