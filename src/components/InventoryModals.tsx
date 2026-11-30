import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, PackagePlus, Trash2, X } from 'lucide-react';
import { InventoryCategory, InventoryItem, Language } from '../types';
import { getProductDisplayName, pickLang } from '../i18n/translations';

const COMMON_UNITS = ['kg', 'g', 'L', 'ml', 'packets', 'bags', 'tins', 'bottles', 'pieces'];

interface ProductModalProps {
  isOpen: boolean;
  mode: 'add' | 'edit';
  initialItem?: InventoryItem | null;
  defaultThreshold: number;
  existingItems: InventoryItem[];
  lang: Language;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: InventoryCategory;
    qty: number;
    unit: string;
    price: number;
    lowStockThreshold: number;
  }) => void;
  t: (key: string) => string;
}

export const ProductFormModal: React.FC<ProductModalProps> = ({
  isOpen,
  mode,
  initialItem,
  defaultThreshold,
  existingItems,
  lang,
  onClose,
  onSave,
  t,
}) => {
  const submittingRef = useRef(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryCategory>('daily');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState('kg');
  const [customUnit, setCustomUnit] = useState('');
  const [price, setPrice] = useState('');
  const [threshold, setThreshold] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    submittingRef.current = false;
    setError('');
    if (mode === 'edit' && initialItem) {
      setName(getProductDisplayName(initialItem, lang));
      setCategory(initialItem.category);
      setQty(String(initialItem.qty));
      if (COMMON_UNITS.includes(initialItem.unit)) {
        setUnit(initialItem.unit);
        setCustomUnit('');
      } else {
        setUnit('__custom__');
        setCustomUnit(initialItem.unit);
      }
      setPrice(String(initialItem.price));
      setThreshold(String(initialItem.lowStockThreshold));
    } else {
      setName('');
      setCategory('daily');
      setQty('');
      setUnit('kg');
      setCustomUnit('');
      setPrice('');
      setThreshold(String(defaultThreshold));
    }
  }, [isOpen, mode, initialItem, defaultThreshold, lang]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const cleanName = name.trim();
    const finalUnit = (unit === '__custom__' ? customUnit : unit).trim();
    const parsedQty = Number(qty);
    const parsedPrice = Number(price);
    const parsedThreshold = threshold === '' ? defaultThreshold : Number(threshold);

    if (cleanName.length < 2) {
      setError(
        pickLang(
          lang,
          'సరుకు పేరు కనీసం 2 అక్షరాలు ఉండాలి.',
          'सामान का नाम कम से कम 2 अक्षरों का होना चाहिए।',
          'Product name must be at least 2 characters.'
        )
      );
      return;
    }

    const lowerClean = cleanName.toLowerCase();
    const duplicate = existingItems.some((item) => {
      if (mode === 'edit' && initialItem && item.id === initialItem.id) return false;
      return [item.name, item.nameTe || '', item.nameHi || '', item.nameEn || '']
        .filter(Boolean)
        .some((n) => n.toLowerCase() === lowerClean);
    });
    if (duplicate) {
      setError(
        pickLang(
          lang,
          'ఈ పేరుతో సరుకు ఇప్పటికే ఉంది. స్టాక్ పెంచడానికి "స్టాక్ చేర్చు" వాడండి.',
          'इस नाम का सामान पहले से मौजूद है। स्टॉक बढ़ाने के लिए "स्टॉक जोड़ें" का उपयोग करें।',
          'A product with this name already exists. Use Restock to add stock.'
        )
      );
      return;
    }

    if (!finalUnit) {
      setError(
        pickLang(
          lang,
          'దయచేసి యూనిట్ నమోదు చేయండి.',
          'कृपया इकाई दर्ज करें।',
          'Please specify a unit.'
        )
      );
      return;
    }

    if (qty === '' || !Number.isFinite(parsedQty) || parsedQty < 0) {
      setError(
        pickLang(
          lang,
          'పరిమాణం 0 లేదా అంతకంటే ఎక్కువ సంఖ్య అయి ఉండాలి.',
          'मात्रा 0 या उससे अधिक होनी चाहिए।',
          'Quantity must be 0 or greater.'
        )
      );
      return;
    }

    if (price === '' || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError(
        pickLang(
          lang,
          'ధర 0 కంటే ఎక్కువగా ఉండాలి.',
          'मूल्य 0 से अधिक होना चाहिए।',
          'Price must be greater than 0.'
        )
      );
      return;
    }

    if (!Number.isFinite(parsedThreshold) || parsedThreshold < 0) {
      setError(
        pickLang(
          lang,
          'కనిష్ట పరిమితి 0 లేదా అంతకంటే ఎక్కువ ఉండాలి.',
          'न्यूनतम स्टॉक सीमा 0 या उससे अधिक होनी चाहिए।',
          'Low-stock threshold must be 0 or greater.'
        )
      );
      return;
    }

    submittingRef.current = true;
    onSave({
      name: cleanName,
      category,
      qty: Math.round(parsedQty * 100) / 100,
      unit: finalUnit,
      price: Math.round(parsedPrice * 100) / 100,
      lowStockThreshold: Math.round(parsedThreshold * 100) / 100,
    });
    submittingRef.current = false;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 id="product-modal-title" className="text-lg font-bold text-slate-900">
            {mode === 'edit' ? t('modal_edit_product') : t('modal_add_product')}
          </h3>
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
            <label htmlFor="prod-name" className="block text-xs font-bold text-slate-700 mb-1">
              {t('field_product_name')} *
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('field_product_name_ph')}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="prod-cat" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_category')} *
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as InventoryCategory)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600 min-h-[44px]"
              >
                <option value="daily">{t('filter_daily')}</option>
                <option value="pulses">{t('filter_pulses')}</option>
                <option value="oils">{t('filter_oils')}</option>
                <option value="spices">{t('filter_spices')}</option>
                <option value="beverages">{t('filter_beverages')}</option>
                <option value="other">{t('filter_other')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="prod-unit" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_unit')} *
              </label>
              <select
                id="prod-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-blue-600 min-h-[44px]"
              >
                {COMMON_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
                <option value="__custom__">
                  {pickLang(lang, 'ఇతర యూనిట్...', 'अन्य इकाई...', 'Custom unit...')}
                </option>
              </select>
            </div>
          </div>

          {unit === '__custom__' && (
            <div>
              <label htmlFor="prod-custom-unit" className="block text-xs font-bold text-slate-700 mb-1">
                {pickLang(lang, 'కస్టమ్ యూనిట్ పేరు', 'कस्टम इकाई का नाम', 'Custom Unit Name')} *
              </label>
              <input
                id="prod-custom-unit"
                type="text"
                value={customUnit}
                onChange={(e) => setCustomUnit(e.target.value)}
                placeholder={pickLang(lang, 'ఉదా: డజన్, బాక్స్', 'जैसे: दर्जन, डिब्बा', 'e.g. dozen, box')}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="prod-qty" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_quantity')} *
              </label>
              <input
                id="prod-qty"
                type="number"
                min={0}
                step="any"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="0"
                className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
            </div>

            <div>
              <label htmlFor="prod-price" className="block text-xs font-bold text-slate-700 mb-1">
                {t('field_price')} *
              </label>
              <input
                id="prod-price"
                type="number"
                min={0.01}
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="100"
                className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-threshold" className="block text-xs font-bold text-slate-700 mb-1">
              {t('field_threshold')}
            </label>
            <input
              id="prod-threshold"
              type="number"
              min={0}
              step="any"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
            />
            <p className="text-xs text-slate-500 mt-1">{t('field_threshold_hint')}</p>
          </div>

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
              className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[44px]"
            >
              {mode === 'edit' ? t('btn_update_product') : t('btn_save_product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface RestockModalProps {
  item: InventoryItem | null;
  lang: Language;
  onClose: () => void;
  onConfirmRestock: (itemId: string, addedQty: number, newPrice?: number) => void;
  t: (key: string) => string;
}

export const RestockModal: React.FC<RestockModalProps> = ({
  item,
  lang,
  onClose,
  onConfirmRestock,
  t,
}) => {
  const submittingRef = useRef(false);
  const [addedQty, setAddedQty] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (item) {
      submittingRef.current = false;
      setAddedQty('');
      setNewPrice(String(item.price));
      setError('');
    }
  }, [item]);

  if (!item) return null;

  const displayName = getProductDisplayName(item, lang);
  const parsedAdd = Number(addedQty);
  const validAdd = Number.isFinite(parsedAdd) && parsedAdd > 0 ? parsedAdd : 0;
  const previewTotal = Math.round((item.qty + validAdd) * 100) / 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    if (!Number.isFinite(parsedAdd) || parsedAdd <= 0) {
      setError(
        pickLang(
          lang,
          'దయచేసి 0 కంటే ఎక్కువ కొత్త స్టాక్ పరిమాణం నమోదు చేయండి.',
          'कृपया 0 से अधिक नई स्टॉक मात्रा दर्ज करें।',
          'Please enter an incoming quantity greater than 0.'
        )
      );
      return;
    }

    const parsedPrice = newPrice.trim() === '' ? undefined : Number(newPrice);
    if (parsedPrice !== undefined && (!Number.isFinite(parsedPrice) || parsedPrice <= 0)) {
      setError(
        pickLang(
          lang,
          'ధర 0 కంటే ఎక్కువగా ఉండాలి.',
          'इकाई मूल्य 0 से अधिक होना चाहिए।',
          'Unit price must be greater than 0.'
        )
      );
      return;
    }

    submittingRef.current = true;
    onConfirmRestock(
      item.id,
      Math.round(parsedAdd * 100) / 100,
      parsedPrice !== undefined ? Math.round(parsedPrice * 100) / 100 : undefined
    );
    submittingRef.current = false;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restock-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <PackagePlus className="w-5 h-5 text-emerald-700" />
            <h3 id="restock-modal-title" className="text-base font-bold text-slate-900">
              {t('modal_restock_title')}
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
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-bold text-slate-900 truncate">{displayName}</p>
              <p className="text-xs text-slate-500 mt-0.5">{t('restock_current_label')}</p>
            </div>
            <div className="text-right shrink-0">
              <strong className="text-lg font-bold text-slate-900 tabular-nums">
                {item.qty} {item.unit}
              </strong>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="restock-qty" className="block text-xs font-bold text-slate-700 mb-1">
              {t('restock_add_qty_label')} ({item.unit}) *
            </label>
            <input
              id="restock-qty"
              type="number"
              min={0.01}
              step="any"
              value={addedQty}
              onChange={(e) => {
                setAddedQty(e.target.value);
                setError('');
              }}
              placeholder="e.g. 10"
              className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 min-h-[44px]"
              autoFocus
            />
            <div className="flex items-center gap-1.5 mt-1.5">
              {['5', '10', '25', '50'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAddedQty(preset);
                    setError('');
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded border tabular-nums ${
                    addedQty === preset
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  +{preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="restock-price" className="block text-xs font-bold text-slate-700 mb-1">
              {t('restock_new_price_label')}
            </label>
            <input
              id="restock-price"
              type="number"
              min={0.01}
              step="any"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-emerald-600 min-h-[44px]"
            />
          </div>

          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-sm">
            <span className="font-semibold text-emerald-900">{t('restock_preview_label')}:</span>
            <strong className="font-bold text-emerald-800 tabular-nums">
              {previewTotal} {item.unit}
            </strong>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[44px]"
            >
              {t('btn_cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg min-h-[44px]"
            >
              {t('btn_confirm_restock')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DeleteConfirmModalProps {
  item: InventoryItem | null;
  lang: Language;
  onClose: () => void;
  onConfirmDelete: (itemId: string) => void;
  t: (key: string) => string;
}

export const DeleteProductModal: React.FC<DeleteConfirmModalProps> = ({
  item,
  lang,
  onClose,
  onConfirmDelete,
  t,
}) => {
  if (!item) return null;
  const displayName = getProductDisplayName(item, lang);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-xl overflow-hidden">
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 id="delete-modal-title" className="text-base font-bold text-slate-900">
                {t('modal_delete_title')}
              </h3>
              <p className="text-sm text-slate-600 mt-1">{t('modal_delete_desc')}</p>
              <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <strong className="text-sm text-slate-900 block">{displayName}</strong>
                <span className="text-slate-600 tabular-nums">
                  {t('th_available_qty')}: {item.qty} {item.unit} · ₹{item.price}/{item.unit}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[44px]"
            >
              {t('btn_cancel')}
            </button>
            <button
              type="button"
              onClick={() => onConfirmDelete(item.id)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg min-h-[44px]"
            >
              <Trash2 className="w-4 h-4" />
              <span>{t('btn_confirm_delete')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
