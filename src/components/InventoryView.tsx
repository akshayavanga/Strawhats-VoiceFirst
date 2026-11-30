import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  LayoutGrid,
  Package,
  PackagePlus,
  Plus,
  Search,
  Settings2,
  ShoppingBag,
  Table as TableIcon,
  Trash2,
  XCircle,
} from 'lucide-react';
import { InventoryCategory, InventoryItem, Language } from '../types';
import { getProductDisplayName, pickLang } from '../i18n/translations';

interface InventoryViewProps {
  lang: Language;
  inventory: InventoryItem[];
  defaultThreshold: number;
  onChangeDefaultThreshold: (val: number, applyToAll?: boolean) => void;
  onOpenAddProduct: () => void;
  onOpenEditProduct: (item: InventoryItem) => void;
  onOpenRestock: (item: InventoryItem) => void;
  onOpenDeleteProduct: (item: InventoryItem) => void;
  onQuickSellProduct: (item: InventoryItem) => void;
  t: (key: string) => string;
}

type CategoryFilter = 'all' | 'low' | InventoryCategory;

export const InventoryView: React.FC<InventoryViewProps> = ({
  lang,
  inventory,
  defaultThreshold,
  onChangeDefaultThreshold,
  onOpenAddProduct,
  onOpenEditProduct,
  onOpenRestock,
  onOpenDeleteProduct,
  onQuickSellProduct,
  t,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [showThresholdConfig, setShowThresholdConfig] = useState(false);
  const [thresholdDraft, setThresholdDraft] = useState(String(defaultThreshold));

  const getProductName = (item: InventoryItem) => getProductDisplayName(item, lang);

  const getCategoryLabel = (cat: InventoryCategory) => {
    const map: Record<InventoryCategory, string> = {
      pulses: t('filter_pulses'),
      oils: t('filter_oils'),
      daily: t('filter_daily'),
      spices: t('filter_spices'),
      beverages: t('filter_beverages'),
      other: t('filter_other'),
    };
    return map[cat] || cat;
  };

  const stats = useMemo(() => {
    const totalProducts = inventory.length;
    const totalValue = inventory.reduce((sum, item) => sum + item.qty * item.price, 0);
    const lowStockList = inventory.filter((item) => item.qty <= item.lowStockThreshold);
    const outOfStockCount = inventory.filter((item) => item.qty <= 0).length;
    return {
      totalProducts,
      totalValue,
      lowStockCount: lowStockList.length,
      lowStockList,
      outOfStockCount,
    };
  }, [inventory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      if (categoryFilter === 'low' && item.qty > item.lowStockThreshold) {
        return false;
      }
      if (
        categoryFilter !== 'all' &&
        categoryFilter !== 'low' &&
        item.category !== categoryFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.nameTe && item.nameTe.toLowerCase().includes(q)) ||
        (item.nameHi && item.nameHi.toLowerCase().includes(q)) ||
        (item.nameEn && item.nameEn.toLowerCase().includes(q)) ||
        item.unit.toLowerCase().includes(q) ||
        getCategoryLabel(item.category).toLowerCase().includes(q)
      );
    });
  }, [inventory, categoryFilter, searchQuery, lang]);

  const handleSaveGlobalThreshold = (applyAll: boolean) => {
    const parsed = Number(thresholdDraft);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    onChangeDefaultThreshold(Math.round(parsed * 100) / 100, applyAll);
    setShowThresholdConfig(false);
  };

  const renderStatusBadge = (item: InventoryItem) => {
    if (item.qty <= 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200 whitespace-nowrap">
          <XCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{t('inv_status_out_of_stock')}</span>
        </span>
      );
    }
    if (item.qty <= item.lowStockThreshold) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{t('inv_status_low_stock')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{t('inv_status_in_stock')}</span>
      </span>
    );
  };

  const filterChips: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: t('filter_all_items') },
    { id: 'daily', label: t('filter_daily') },
    { id: 'pulses', label: t('filter_pulses') },
    { id: 'oils', label: t('filter_oils') },
    { id: 'spices', label: t('filter_spices') },
    { id: 'beverages', label: t('filter_beverages') },
    { id: 'other', label: t('filter_other') },
    {
      id: 'low',
      label: `${t('filter_low_only')} (${stats.lowStockCount})`,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t('inventory_view_title')}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">{t('inventory_view_desc')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setThresholdDraft(String(defaultThreshold));
              setShowThresholdConfig((prev) => !prev);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors min-h-[44px]"
          >
            <Settings2 className="w-4 h-4" />
            <span>
              {t('inv_default_threshold')}: <strong className="tabular-nums">{defaultThreshold}</strong>
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAddProduct}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btn_add_stock_item')}</span>
          </button>
        </div>
      </div>

      {/* Configurable Default Low-Stock Threshold Panel */}
      {showThresholdConfig && (
        <div className="bg-white border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <label
              htmlFor="global-threshold-input"
              className="block text-sm font-bold text-slate-900"
            >
              {pickLang(
                lang,
                'డిఫాల్ట్ కనిష్ట స్టాక్ హెచ్చరిక పరిమితి (Default Low-Stock Threshold)',
                'डिफ़ॉल्ट कम-स्टॉक चेतावनी सीमा (Default Low-Stock Threshold)',
                'Default Low-Stock Alert Threshold'
              )}
            </label>
            <p className="text-xs text-slate-500">
              {pickLang(
                lang,
                'కొత్త సరుకులకు డిఫాల్ట్ పరిమితి సెట్ చేయండి లేదా అన్నింటికీ ఒకేసారి వర్తింపజేయండి.',
                'नए सामान के लिए डिफ़ॉल्ट सीमा सेट करें, या सभी मौजूदा सामान पर लागू करें।',
                'Set default alert limit for new products, or apply this threshold across all existing products.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              id="global-threshold-input"
              type="number"
              min={0}
              step="any"
              value={thresholdDraft}
              onChange={(e) => setThresholdDraft(e.target.value)}
              className="w-24 px-3 py-2 text-sm font-semibold tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[40px]"
            />
            <button
              type="button"
              onClick={() => handleSaveGlobalThreshold(false)}
              className="px-3.5 py-2 text-xs font-semibold bg-blue-700 hover:bg-blue-800 text-white rounded-lg min-h-[40px]"
            >
              {pickLang(lang, 'డిఫాల్ట్‌గా సేవ్ చేయి', 'डिफ़ॉल्ट सहेजें', 'Save Default')}
            </button>
            <button
              type="button"
              onClick={() => handleSaveGlobalThreshold(true)}
              className="px-3.5 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-lg min-h-[40px]"
            >
              {pickLang(
                lang,
                'అన్ని సరుకులకు వర్తింపజేయి',
                'सभी सामान पर लागू करें',
                'Apply to All Products'
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowThresholdConfig(false)}
              className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 min-h-[40px]"
            >
              {t('btn_cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">{t('inv_total_products')}</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {stats.totalProducts}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">{t('inv_stock_value')}</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            ₹{Math.round(stats.totalValue).toLocaleString('en-IN')}
          </p>
        </div>

        <div
          onClick={() => setCategoryFilter(categoryFilter === 'low' ? 'all' : 'low')}
          className={`border rounded-xl p-4 cursor-pointer transition-colors ${
            stats.lowStockCount > 0
              ? 'bg-amber-50 border-amber-200 hover:border-amber-400'
              : 'bg-white border-slate-200'
          }`}
        >
          <p className="text-xs font-semibold text-slate-600">{t('inv_low_stock_count')}</p>
          <p
            className={`text-2xl font-bold tabular-nums mt-1 ${
              stats.lowStockCount > 0 ? 'text-amber-800' : 'text-emerald-700'
            }`}
          >
            {stats.lowStockCount}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs font-semibold text-slate-500">{t('inv_out_of_stock')}</p>
          <p
            className={`text-2xl font-bold tabular-nums mt-1 ${
              stats.outOfStockCount > 0 ? 'text-rose-700' : 'text-slate-900'
            }`}
          >
            {stats.outOfStockCount}
          </p>
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {stats.lowStockCount > 0 && categoryFilter !== 'low' && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-950">
                {pickLang(
                  lang,
                  `${stats.lowStockCount} సరుకులు కనిష్ట స్టాక్ పరిమితికి చేరాయి`,
                  `${stats.lowStockCount} सामान कम-स्टॉक सीमा तक पहुंच गए हैं`,
                  `${stats.lowStockCount} product(s) have reached low-stock threshold`
                )}
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                {stats.lowStockList
                  .slice(0, 4)
                  .map((i) => `${getProductName(i)} (${i.qty} ${i.unit})`)
                  .join(' · ')}
                {stats.lowStockList.length > 4 ? ` +${stats.lowStockList.length - 4}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCategoryFilter('low')}
            className="px-3.5 py-2 text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white rounded-lg whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {t('filter_low_only')}
          </button>
        </div>
      )}

      {/* Search, Filters & View Toggle */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('inventory_search_ph')}
              aria-label={t('inventory_search_ph')}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
            />
          </div>

          {/* Desktop View Mode Toggle */}
          <div className="hidden md:inline-flex bg-slate-100 border border-slate-200 rounded-lg p-1 self-start">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md min-h-[34px] ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>{t('inv_view_table')}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md min-h-[34px] ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t('inv_view_cards')}</span>
            </button>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterChips.map((chip) => {
            const active = categoryFilter === chip.id;
            const isLowChip = chip.id === 'low';
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setCategoryFilter(chip.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors min-h-[36px] ${
                  active
                    ? isLowChip
                      ? 'bg-amber-700 border-amber-700 text-white'
                      : 'bg-blue-700 border-blue-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <Package className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900">{t('inv_empty_title')}</h3>
          <p className="text-sm text-slate-500 mt-1 mb-4">{t('inv_empty_desc')}</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {inventory.length > 0 && (searchQuery || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[44px]"
              >
                <span>{t('btn_clear')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenAddProduct}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[44px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t('btn_add_stock_item')}</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Table View (Desktop when viewMode === 'table') */}
          {viewMode === 'table' && (
            <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">{t('th_item_name')}</th>
                      <th className="py-3 px-4">{t('th_category')}</th>
                      <th className="py-3 px-4 text-right">{t('th_available_qty')}</th>
                      <th className="py-3 px-4 text-right">{t('th_unit_price')}</th>
                      <th className="py-3 px-4 text-right">{t('th_threshold')}</th>
                      <th className="py-3 px-4">{t('th_stock_status')}</th>
                      <th className="py-3 px-4 text-right">{t('th_action')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredItems.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{getProductName(item)}</div>
                          {item.nameEn && getProductName(item) !== item.nameEn && (
                            <div className="text-xs text-slate-500">{item.nameEn}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                          {getCategoryLabel(item.category)}
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900 tabular-nums whitespace-nowrap">
                          {item.qty} <span className="font-medium text-slate-500">{item.unit}</span>
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                          ₹{item.price.toLocaleString('en-IN')} / {item.unit}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-600 tabular-nums whitespace-nowrap">
                          {item.lowStockThreshold} {item.unit}
                        </td>
                        <td className="py-3 px-4">{renderStatusBadge(item)}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenRestock(item)}
                              title={t('inv_btn_restock')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md whitespace-nowrap"
                            >
                              <PackagePlus className="w-3.5 h-3.5" />
                              <span>{t('inv_btn_restock')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onQuickSellProduct(item)}
                              disabled={item.qty <= 0}
                              title={t('inv_btn_sell')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>{t('inv_btn_sell')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenEditProduct(item)}
                              aria-label={`${t('inv_btn_edit')} ${getProductName(item)}`}
                              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDeleteProduct(item)}
                              aria-label={`${t('inv_btn_delete')} ${getProductName(item)}`}
                              className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-md"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Mobile Card Layout (Always visible on mobile <md, and on desktop when viewMode === 'cards') */}
          <div
            className={`${
              viewMode === 'cards'
                ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4'
                : 'grid grid-cols-1 gap-3 md:hidden'
            }`}
          >
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      {getCategoryLabel(item.category)}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5 truncate">
                      {getProductName(item)}
                    </h3>
                  </div>
                  {renderStatusBadge(item)}
                </div>

                <div className="grid grid-cols-3 gap-2 py-2.5 border-y border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-500 block">{t('th_available_qty')}</span>
                    <strong className="text-sm font-bold text-slate-900 tabular-nums">
                      {item.qty} {item.unit}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{t('th_unit_price')}</span>
                    <strong className="text-sm font-bold text-slate-900 tabular-nums">
                      ₹{item.price.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">{t('th_threshold')}</span>
                    <strong className="text-sm font-bold text-slate-700 tabular-nums">
                      {item.lowStockThreshold} {item.unit}
                    </strong>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRestock(item)}
                    className="col-span-2 inline-flex items-center justify-center gap-1.5 py-2 px-2.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg min-h-[40px]"
                  >
                    <PackagePlus className="w-4 h-4" />
                    <span>{t('inv_btn_restock')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickSellProduct(item)}
                    disabled={item.qty <= 0}
                    className="inline-flex items-center justify-center gap-1 py-2 px-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg disabled:opacity-40 min-h-[40px]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{t('inv_btn_sell')}</span>
                  </button>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenEditProduct(item)}
                      aria-label={`${t('inv_btn_edit')} ${getProductName(item)}`}
                      className="flex-1 inline-flex items-center justify-center py-2 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[40px]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDeleteProduct(item)}
                      aria-label={`${t('inv_btn_delete')} ${getProductName(item)}`}
                      className="flex-1 inline-flex items-center justify-center py-2 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg min-h-[40px]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
