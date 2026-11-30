import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { Customer, Language, PaymentMode } from '../types';
import { pickLang } from '../i18n/translations';

function normalizeIndianPhoneDigits(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  if (normalized.length !== 10) return null;
  return normalized;
}

interface CustomerManagementModalProps {
  isOpen: boolean;
  initialTab: 'new-cust' | 'new-udhaar';
  preselectedCustomerId?: string;
  customers: Customer[];
  lang: Language;
  onClose: () => void;
  onRegisterCustomer: (data: {
    name: string;
    phone: string;
    initialDue: number;
  }) => { ok: boolean; error?: string };
  onAddUdhaar: (data: {
    customerId: string;
    amount: number;
    date: string;
    desc: string;
  }) => { ok: boolean; error?: string };
  t: (key: string) => string;
}

export const CustomerManagementModal: React.FC<CustomerManagementModalProps> = ({
  isOpen,
  initialTab,
  preselectedCustomerId,
  customers,
  lang,
  onClose,
  onRegisterCustomer,
  onAddUdhaar,
  t,
}) => {
  const submittingRef = useRef(false);

  const [activeTab, setActiveTab] = useState<'new-cust' | 'new-udhaar'>(initialTab);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [initialDue, setInitialDue] = useState('');

  const [selectedCustId, setSelectedCustId] = useState('');
  const [udhaarAmount, setUdhaarAmount] = useState('');
  const [udhaarDate, setUdhaarDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [udhaarDesc, setUdhaarDesc] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    submittingRef.current = false;
    setError('');
    setActiveTab(initialTab);
    setName('');
    setPhone('');
    setInitialDue('');
    setSelectedCustId(preselectedCustomerId || customers[0]?.id || '');
    setUdhaarAmount('');
    setUdhaarDate(new Date().toISOString().split('T')[0]);
    setUdhaarDesc('');
  }, [isOpen, initialTab, preselectedCustomerId, customers]);

  if (!isOpen) return null;

  const selectedCustomer = customers.find((c) => c.id === selectedCustId);
  const enteredUdhaarAmt = Number(udhaarAmount);
  const projectedBalance =
    selectedCustomer && Number.isFinite(enteredUdhaarAmt) && enteredUdhaarAmt > 0
      ? Math.round((selectedCustomer.due + enteredUdhaarAmt) * 100) / 100
      : selectedCustomer?.due ?? 0;

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError('');

    const normalizedDigits = normalizeIndianPhoneDigits(phone);
    const dueVal = initialDue.trim() === '' ? 0 : Number(initialDue);

    if (name.trim().length < 2) {
      setError(
        pickLang(
          lang,
          'దయచేసి కస్టమర్ పేరు నమోదు చేయండి.',
          'कृपया ग्राहक का नाम दर्ज करें।',
          'Please enter customer name.'
        )
      );
      return;
    }
    if (!normalizedDigits) {
      setError(
        pickLang(
          lang,
          'సరైన 10 అంకెల ఫోన్ నెంబర్ నమోదు చేయండి.',
          'मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।',
          'Enter a valid 10-digit mobile number.'
        )
      );
      return;
    }
    if (!Number.isFinite(dueVal) || dueVal < 0) {
      setError(
        pickLang(
          lang,
          'పాత బాకీ 0 లేదా అంతకంటే ఎక్కువ ఉండాలి.',
          'शुरुआती बाकी 0 या उससे अधिक होनी चाहिए।',
          'Initial balance must be 0 or greater.'
        )
      );
      return;
    }

    submittingRef.current = true;
    const res = onRegisterCustomer({
      name: name.trim(),
      phone: normalizedDigits.replace(/(\d{5})(\d{5})/, '$1 $2'),
      initialDue: Math.round(dueVal * 100) / 100,
    });
    if (!res.ok) {
      submittingRef.current = false;
      setError(
        res.error ||
          pickLang(
            lang,
            'కస్టమర్ నమోదు విఫలమైంది.',
            'ग्राहक पंजीकृत नहीं हो सका।',
            'Error registering customer'
          )
      );
      return;
    }
    submittingRef.current = false;
    onClose();
  };

  const handleUdhaarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError('');

    const amt = Number(udhaarAmount);
    if (!selectedCustId) {
      setError(
        pickLang(lang, 'కస్టమర్‌ను ఎంచుకోండి.', 'कृपया ग्राहक चुनें।', 'Please select a customer.')
      );
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setError(
        pickLang(
          lang,
          'సరైన ఉధార్ మొత్తం నమోదు చేయండి.',
          '0 से अधिक मान्य उधार राशि दर्ज करें।',
          'Enter a valid credit amount > 0.'
        )
      );
      return;
    }
    if (!udhaarDate || !/^\d{4}-\d{2}-\d{2}$/.test(udhaarDate)) {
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

    submittingRef.current = true;
    const res = onAddUdhaar({
      customerId: selectedCustId,
      amount: Math.round(amt * 100) / 100,
      date: udhaarDate,
      desc:
        udhaarDesc.trim() ||
        pickLang(lang, 'ఉధార్ సరుకులు', 'उधार किराना सामान', 'Credit groceries'),
    });
    if (!res.ok) {
      submittingRef.current = false;
      setError(
        res.error ||
          pickLang(
            lang,
            'ఉధార్ నమోదు విఫలమైంది.',
            'उधार दर्ज नहीं हो सका।',
            'Error adding udhaar'
          )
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
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-900">{t('modal_cust_title')}</h3>
            <p className="text-xs text-slate-500">{t('modal_cust_subtitle')}</p>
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

        <div className="flex bg-slate-100 p-1.5 gap-1.5 border-b border-slate-200">
          <button
            type="button"
            onClick={() => {
              setActiveTab('new-cust');
              setError('');
            }}
            className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg min-h-[40px] ${
              activeTab === 'new-cust'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('tab_new_customer')}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('new-udhaar');
              setError('');
            }}
            className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg min-h-[40px] ${
              activeTab === 'new-udhaar'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('tab_add_udhaar')}
          </button>
        </div>

        <div className="p-5">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          {activeTab === 'new-cust' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="cust-reg-name"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('form_label_cust_name')}
                </label>
                <input
                  id="cust-reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                  }}
                  placeholder="Ramesh Naidu"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg min-h-[44px]"
                  autoFocus
                />
              </div>

              <div>
                <label
                  htmlFor="cust-reg-phone"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('form_label_cust_phone')}
                </label>
                <input
                  id="cust-reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError('');
                  }}
                  placeholder="98480 12345"
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="cust-reg-init-due"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('form_label_initial_due')}
                </label>
                <input
                  id="cust-reg-init-due"
                  type="number"
                  min={0}
                  step="any"
                  value={initialDue}
                  onChange={(e) => {
                    setInitialDue(e.target.value);
                    setError('');
                  }}
                  placeholder="0"
                  className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg min-h-[44px]"
                >
                  {t('btn_cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[44px]"
                >
                  {t('btn_save_customer')}
                </button>
              </div>
            </form>
          ) : customers.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-slate-600">
                {pickLang(
                  lang,
                  'ముందుగా కస్టమర్‌ను నమోదు చేయండి.',
                  'उधार लिखने से पहले कृपया ग्राहक को जोड़ें।',
                  'Register a customer first before recording Udhaar.'
                )}
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('new-cust')}
                className="px-4 py-2.5 text-sm font-bold text-white bg-blue-700 rounded-lg min-h-[44px]"
              >
                {t('tab_new_customer')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleUdhaarSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="udhaar-cust-select"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('form_label_select_cust')}
                </label>
                <select
                  id="udhaar-cust-select"
                  value={selectedCustId}
                  onChange={(e) => {
                    setSelectedCustId(e.target.value);
                    setError('');
                  }}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white min-h-[44px]"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone}) - ₹{c.due.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </div>

              {selectedCustomer && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
                  <span className="text-amber-900 font-semibold">
                    {t('label_current_due')}:{' '}
                    <strong className="tabular-nums">
                      ₹{selectedCustomer.due.toLocaleString('en-IN')}
                    </strong>
                  </span>
                  <span className="text-amber-900 font-bold tabular-nums">
                    {pickLang(lang, 'కొత్త బాకీ:', 'प्रविष्टि के बाद:', 'After entry:')} ₹
                    {projectedBalance.toLocaleString('en-IN')}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="udhaar-amount"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {t('form_label_udhaar_amt')}
                  </label>
                  <input
                    id="udhaar-amount"
                    type="number"
                    min={0.01}
                    step="any"
                    value={udhaarAmount}
                    onChange={(e) => {
                      setUdhaarAmount(e.target.value);
                      setError('');
                    }}
                    placeholder="500"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
                    autoFocus
                  />
                </div>
                <div>
                  <label
                    htmlFor="udhaar-date"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    {t('form_label_date')}
                  </label>
                  <input
                    id="udhaar-date"
                    type="date"
                    value={udhaarDate}
                    onChange={(e) => {
                      setUdhaarDate(e.target.value);
                      setError('');
                    }}
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="udhaar-desc"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  {t('form_label_items_desc')}
                </label>
                <input
                  id="udhaar-desc"
                  type="text"
                  value={udhaarDesc}
                  onChange={(e) => setUdhaarDesc(e.target.value)}
                  placeholder="2kg Toor Dal, 1L Oil"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg min-h-[44px]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg min-h-[44px]"
                >
                  {t('btn_cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg min-h-[44px]"
                >
                  {t('btn_save_udhaar')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

interface RepaymentModalProps {
  customer: Customer | null;
  lang: Language;
  onClose: () => void;
  onRecordRepayment: (data: {
    customerId: string;
    amount: number;
    mode: PaymentMode;
    date: string;
    note: string;
  }) => { ok: boolean; error?: string };
  t: (key: string) => string;
}

export const RepaymentModal: React.FC<RepaymentModalProps> = ({
  customer,
  lang,
  onClose,
  onRecordRepayment,
  t,
}) => {
  const submittingRef = useRef(false);
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<PaymentMode>('Cash');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      submittingRef.current = false;
      setAmount('');
      setMode('Cash');
      setDate(new Date().toISOString().split('T')[0]);
      setNote('');
      setError('');
    }
  }, [customer]);

  if (!customer) return null;

  const numericAmt = Number(amount);
  const remainingPreview =
    Number.isFinite(numericAmt) && numericAmt > 0 && numericAmt <= customer.due
      ? Math.max(0, Math.round((customer.due - numericAmt) * 100) / 100)
      : customer.due;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setError('');

    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) {
      setError(
        pickLang(
          lang,
          'సరైన మొత్తం నమోదు చేయండి.',
          '0 से अधिक मान्य राशि दर्ज करें।',
          'Enter a valid amount > 0.'
        )
      );
      return;
    }
    if (val > customer.due) {
      setError(
        pickLang(
          lang,
          `చెల్లింపు మొత్తం మిగిలిన బాకీ (₹${customer.due}) కంటే ఎక్కువగా ఉండకూడదు.`,
          `भुगतान राशि शेष बकाया (₹${customer.due}) से अधिक नहीं हो सकती।`,
          `Amount cannot exceed pending due (₹${customer.due}).`
        )
      );
      return;
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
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

    submittingRef.current = true;
    const res = onRecordRepayment({
      customerId: customer.id,
      amount: Math.round(val * 100) / 100,
      mode,
      date,
      note: note.trim(),
    });
    if (!res.ok) {
      submittingRef.current = false;
      setError(
        res.error ||
          pickLang(
            lang,
            'చెల్లింపు నమోదు కాలేదు.',
            'भुगतान दर्ज नहीं हो सका।',
            'Could not record repayment.'
          )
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
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-base font-bold text-slate-900">{t('modal_repay_title')}</h3>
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
            <div>
              <p className="font-bold text-slate-900">{customer.name}</p>
              <p className="text-xs text-slate-500 tabular-nums">{customer.phone}</p>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-500 block">{t('label_current_due')}</span>
              <strong className="text-lg font-bold text-rose-700 tabular-nums">
                ₹{customer.due.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="repay-amt" className="text-xs font-bold text-slate-700">
                {t('form_label_repay_amt')}
              </label>
              <div className="flex items-center gap-1.5">
                {customer.due >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      setAmount(String(Math.round((customer.due / 2) * 100) / 100));
                      setError('');
                    }}
                    className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 px-2 py-0.5 rounded tabular-nums"
                  >
                    50%
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAmount(String(customer.due));
                    setError('');
                  }}
                  className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded"
                >
                  {t('btn_pay_full')}
                </button>
              </div>
            </div>
            <input
              id="repay-amt"
              type="number"
              min={0.01}
              step="any"
              max={customer.due}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
              placeholder={`Max ₹${customer.due}`}
              className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
              autoFocus
            />
            {Number.isFinite(numericAmt) && numericAmt > 0 && numericAmt <= customer.due && (
              <p className="text-xs font-semibold text-emerald-700 mt-1 tabular-nums">
                {pickLang(
                  lang,
                  'చెల్లింపు తర్వాత మిగిలిన బాకీ:',
                  'भुगतान के बाद शेष बकाया:',
                  'Remaining balance after payment:'
                )}{' '}
                ₹{remainingPreview.toLocaleString('en-IN')}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="repay-mode" className="block text-xs font-bold text-slate-700 mb-1">
                {t('th_payment_mode')}
              </label>
              <select
                id="repay-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as PaymentMode)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white min-h-[44px]"
              >
                <option value="Cash">{t('opt_cash')}</option>
                <option value="UPI">UPI / PhonePe</option>
              </select>
            </div>
            <div>
              <label htmlFor="repay-date" className="block text-xs font-bold text-slate-700 mb-1">
                {t('form_label_date')}
              </label>
              <input
                id="repay-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setError('');
                }}
                className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="repay-note" className="block text-xs font-bold text-slate-700 mb-1">
              {t('form_label_note')}
            </label>
            <input
              id="repay-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg min-h-[44px]"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg min-h-[44px]"
            >
              {t('btn_cancel')}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg min-h-[44px]"
            >
              {t('btn_save_payment')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CustomerHistoryModalProps {
  customer: Customer | null;
  lang: Language;
  onClose: () => void;
  onAddUdhaarForCustomer?: (customerId: string) => void;
  onCollectForCustomer?: (customer: Customer) => void;
  t: (key: string) => string;
}

export const CustomerHistoryModal: React.FC<CustomerHistoryModalProps> = ({
  customer,
  lang,
  onClose,
  onAddUdhaarForCustomer,
  onCollectForCustomer,
  t,
}) => {
  const [entryFilter, setEntryFilter] = useState<'all' | 'debt' | 'payment'>('all');

  useEffect(() => {
    if (customer) {
      setEntryFilter('all');
    }
  }, [customer?.id]);

  const ledgerData = useMemo(() => {
    if (!customer) {
      return { totalCredit: 0, totalRepaid: 0, rows: [] as Array<{ entry: Customer['history'][number]; runningBalance: number }> };
    }
    let totalCredit = 0;
    let totalRepaid = 0;
    let running = 0;

    const chronological = customer.history.map((entry) => {
      const amt = Number(entry.amount) || 0;
      if (entry.type === 'debt') {
        totalCredit += amt;
        running = Math.round((running + amt) * 100) / 100;
      } else {
        totalRepaid += amt;
        running = Math.max(0, Math.round((running - amt) * 100) / 100);
      }
      return { entry, runningBalance: running };
    });

    return {
      totalCredit: Math.round(totalCredit * 100) / 100,
      totalRepaid: Math.round(totalRepaid * 100) / 100,
      rows: chronological.reverse(),
    };
  }, [customer]);

  if (!customer) return null;

  const visibleRows = ledgerData.rows.filter((r) =>
    entryFilter === 'all' ? true : r.entry.type === entryFilter
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h3 className="text-base font-bold text-slate-900">{t('modal_history_title')}</h3>
            <p className="text-xs text-slate-600 tabular-nums">
              {customer.name} · {customer.phone}
            </p>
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

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Customer Khata Summary */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200">
              <span className="text-[11px] font-semibold text-rose-800 block">
                {t('khata_total_credit')}
              </span>
              <strong className="text-base font-bold text-rose-700 tabular-nums">
                ₹{ledgerData.totalCredit.toLocaleString('en-IN')}
              </strong>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
              <span className="text-[11px] font-semibold text-emerald-800 block">
                {t('khata_total_repaid')}
              </span>
              <strong className="text-base font-bold text-emerald-700 tabular-nums">
                ₹{ledgerData.totalRepaid.toLocaleString('en-IN')}
              </strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-[11px] font-semibold text-slate-600 block">
                {t('label_current_due')}
              </span>
              <strong
                className={`text-base font-bold tabular-nums ${
                  customer.due > 0 ? 'text-rose-700' : 'text-emerald-700'
                }`}
              >
                ₹{customer.due.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>

          {/* Entry Type Filter */}
          <div className="flex items-center gap-1.5">
            {(['all', 'debt', 'payment'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setEntryFilter(f)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border min-h-[34px] ${
                  entryFilter === f
                    ? 'bg-blue-700 border-blue-700 text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {f === 'all'
                  ? t('khata_all_entries')
                  : f === 'debt'
                  ? t('khata_credits_only')
                  : t('khata_payments_only')}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <th className="py-2.5 px-3.5">{t('th_date')}</th>
                  <th className="py-2.5 px-3.5">{t('th_type')}</th>
                  <th className="py-2.5 px-3.5">{t('th_items')}</th>
                  <th className="py-2.5 px-3.5 text-right">{t('th_amount')}</th>
                  <th className="py-2.5 px-3.5 text-right">{t('khata_running_bal')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500 text-xs">
                      {pickLang(lang, 'లావాదేవీలు లేవు', 'कोई लेन-देन दर्ज नहीं है', 'No transactions on record')}
                    </td>
                  </tr>
                ) : (
                  (() => {
                    const seenHistory = new Map<string, number>();
                    return visibleRows.map(({ entry: h, runningBalance }) => {
                      const count = (seenHistory.get(h.id) || 0) + 1;
                      seenHistory.set(h.id, count);
                      const rowKey = count === 1 ? h.id : `${h.id}__${count}`;
                      return (
                        <tr key={rowKey}>
                      <td className="py-2.5 px-3.5 whitespace-nowrap tabular-nums text-slate-700 text-xs">
                        {h.date}
                      </td>
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            h.type === 'debt'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {h.type === 'debt'
                            ? pickLang(lang, 'ఉధార్ (+)', 'उधार (+)', 'Credit (+)')
                            : pickLang(lang, 'వసూలు (-)', 'भुगतान (-)', 'Payment (-)')}
                        </span>
                        {h.type === 'payment' && h.mode && (
                          <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                            {h.mode}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-800">{h.desc}</td>
                      <td
                        className={`py-2.5 px-3.5 text-right font-bold tabular-nums whitespace-nowrap ${
                          h.type === 'debt' ? 'text-rose-700' : 'text-emerald-700'
                        }`}
                      >
                        {h.type === 'debt' ? '+' : '-'}₹{h.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-semibold text-slate-700 tabular-nums whitespace-nowrap">
                        ₹{runningBalance.toLocaleString('en-IN')}
                      </td>
                      </tr>
                      );
                    });
                  })()
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onAddUdhaarForCustomer && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddUdhaarForCustomer(customer.id);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t('btn_new_udhaar_entry')}</span>
              </button>
            )}
            {onCollectForCustomer && customer.due > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCollectForCustomer(customer);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg min-h-[40px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t('btn_collect')}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg min-h-[40px]"
          >
            {t('btn_close')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface EditCustomerModalProps {
  customer: Customer | null;
  lang: Language;
  onClose: () => void;
  onSaveCustomer: (data: { id: string; name: string; phone: string }) => { ok: boolean; error?: string };
  t: (key: string) => string;
}

export const EditCustomerModal: React.FC<EditCustomerModalProps> = ({
  customer,
  lang,
  onClose,
  onSaveCustomer,
  t,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (customer) {
      setName(customer.name);
      setPhone(customer.phone);
      setError('');
    }
  }, [customer]);

  if (!customer) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedDigits = normalizeIndianPhoneDigits(phone);
    if (name.trim().length < 2) {
      setError(
        pickLang(
          lang,
          'దయచేసి కస్టమర్ పేరు నమోదు చేయండి.',
          'कृपया ग्राहक का नाम दर्ज करें।',
          'Please enter customer name.'
        )
      );
      return;
    }
    if (!normalizedDigits) {
      setError(
        pickLang(
          lang,
          'సరైన 10 అంకెల ఫోన్ నెంబర్ నమోదు చేయండి.',
          'मान्य 10 अंकों का मोबाइल नंबर दर्ज करें।',
          'Enter a valid 10-digit mobile number.'
        )
      );
      return;
    }
    const res = onSaveCustomer({
      id: customer.id,
      name: name.trim(),
      phone: normalizedDigits.replace(/(\d{5})(\d{5})/, '$1 $2'),
    });
    if (!res.ok) {
      setError(
        res.error ||
          pickLang(
            lang,
            'కస్టమర్ వివరాలు అప్‌డేట్ కాలేదు.',
            'ग्राहक जानकारी अपडेट नहीं हो सकी।',
            'Could not update customer.'
          )
      );
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <h3 className="text-base font-bold text-slate-900">{t('modal_edit_customer')}</h3>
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
            <label
              htmlFor="edit-cust-name"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              {t('form_label_cust_name')}
            </label>
            <input
              id="edit-cust-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg min-h-[44px]"
              autoFocus
            />
          </div>
          <div>
            <label
              htmlFor="edit-cust-phone"
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              {t('form_label_cust_phone')}
            </label>
            <input
              id="edit-cust-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm tabular-nums border border-slate-300 rounded-lg min-h-[44px]"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg min-h-[40px]"
            >
              {t('btn_cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[40px]"
            >
              {t('btn_update_product')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
