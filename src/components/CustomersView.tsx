import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Edit3, MessageSquare, Plus, Search, UserPlus } from 'lucide-react';
import { Customer, Language } from '../types';
import { pickLang } from '../i18n/translations';

interface CustomersViewProps {
  lang: Language;
  customers: Customer[];
  onOpenRegisterCustomer: () => void;
  onOpenEditCustomer: (customer: Customer) => void;
  onOpenAddUdhaar: (customerId?: string) => void;
  onOpenRepayment: (customer: Customer) => void;
  onOpenHistory: (customer: Customer) => void;
  onShowToast: (msg: string, type?: 'info' | 'success' | 'warning' | 'error') => void;
  t: (key: string) => string;
}

type CustomerFilter = 'all' | 'due' | 'overdue' | 'settled';

export const CustomersView: React.FC<CustomersViewProps> = ({
  lang,
  customers,
  onOpenRegisterCustomer,
  onOpenEditCustomer,
  onOpenAddUdhaar,
  onOpenRepayment,
  onOpenHistory,
  onShowToast,
  t,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CustomerFilter>('all');

  const summary = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    let totalDue = 0;
    let activeDebtors = 0;
    let collectedToday = 0;

    customers.forEach((c) => {
      if (c.due > 0) {
        totalDue += c.due;
        activeDebtors++;
      }
      c.history.forEach((h) => {
        if (h.type === 'payment' && h.date === todayStr) {
          collectedToday += Number(h.amount) || 0;
        }
      });
    });

    return { totalDue, activeDebtors, collectedToday };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    return customers
      .filter((c) => {
        if (statusFilter === 'due' && c.due <= 0) return false;
        if (statusFilter === 'overdue' && (c.due <= 0 || c.daysOverdue <= 15)) return false;
        if (statusFilter === 'settled' && c.due > 0) return false;
        if (!q) return true;
        const nameMatch = c.name.toLowerCase().includes(q);
        const phoneMatch =
          c.phone.toLowerCase().includes(q) ||
          (qDigits.length > 0 && c.phone.replace(/\D/g, '').includes(qDigits));
        return nameMatch || phoneMatch;
      })
      .sort((a, b) => b.due - a.due);
  }, [customers, searchQuery, statusFilter]);

  const handleWhatsAppReminder = (c: Customer) => {
    const msg = pickLang(
      lang,
      `నమస్కారం ${c.name} గారు, శ్రీ లక్ష్మి కిరాణా స్టోర్ వద్ద మీ పాత బాకీ ₹${c.due} ఉంది. దయచేసి UPI లేదా నగదు ద్వారా చెల్లించగలరు.`,
      `नमस्ते ${c.name} जी, श्री लक्ष्मी किराना स्टोर पर आपका ₹${c.due} उधार बाकी है। कृपया UPI या नकद द्वारा भुगतान करें।`,
      `Hello ${c.name}, your pending balance at Sri Lakshmi Kirana is ₹${c.due}. Please pay via UPI or cash.`
    );

    navigator.clipboard?.writeText(msg).catch(() => {});
    onShowToast(
      pickLang(
        lang,
        `${c.name}కు వాట్సాప్ రిమైండర్ సందేశం కాపీ చేయబడింది.`,
        `${c.name} के लिए व्हाट्सएप रिमाइंडर संदेश कॉपी किया गया।`,
        `WhatsApp reminder message copied for ${c.name}.`
      ),
      'success'
    );
  };

  const filterChips: { id: CustomerFilter; label: string }[] = [
    { id: 'all', label: t('cust_filter_all') },
    { id: 'due', label: t('cust_filter_due') },
    { id: 'overdue', label: t('cust_filter_overdue') },
    { id: 'settled', label: t('cust_filter_settled') },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            {t('customers_view_title')}
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">{t('customers_view_desc')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenRegisterCustomer}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[44px]"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t('btn_register_customer')}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddUdhaar()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btn_new_udhaar_entry')}</span>
          </button>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white border border-slate-200 rounded-xl p-4">
        <div>
          <span className="text-xs font-semibold text-slate-500 block">
            {t('summary_total_pending')}
          </span>
          <strong className="text-xl font-bold text-rose-700 tabular-nums">
            ₹{summary.totalDue.toLocaleString('en-IN')}
          </strong>
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-500 block">
            {t('summary_active_debtors')}
          </span>
          <strong className="text-xl font-bold text-slate-900 tabular-nums">
            {pickLang(
              lang,
              `${summary.activeDebtors} మంది`,
              `${summary.activeDebtors} ग्राहक`,
              `${summary.activeDebtors} customers`
            )}
          </strong>
        </div>
        <div>
          <span className="text-xs font-semibold text-slate-500 block">
            {t('summary_collected_today')}
          </span>
          <strong className="text-xl font-bold text-emerald-700 tabular-nums">
            ₹{summary.collectedToday.toLocaleString('en-IN')}
          </strong>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('customer_search_ph')}
            aria-label={t('customer_search_ph')}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 min-h-[44px]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 min-h-[36px] ${
                statusFilter === chip.id
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Cards Grid */}
      {filteredCustomers.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">
            {pickLang(
              lang,
              'కస్టమర్ వివరాలు కనుగొనబడలేదు',
              'कोई ग्राहक नहीं मिला',
              'No matching customers found'
            )}
          </p>
          <button
            type="button"
            onClick={onOpenRegisterCustomer}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold bg-blue-700 text-white rounded-lg min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btn_register_customer')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCustomers.map((c) => {
            const hasDue = c.due > 0;
            const latest = c.history.length > 0 ? c.history[c.history.length - 1] : null;
            const lastActivity = latest
              ? `${latest.date}: ${latest.desc}`
              : pickLang(lang, 'కొత్త ఖాతా', 'नया खाता', 'New Account');

            return (
              <article
                key={c.id}
                className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-full font-bold text-sm flex items-center justify-center shrink-0 ${
                        hasDue
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-slate-900 truncate">{c.name}</h3>
                        <button
                          type="button"
                          onClick={() => onOpenEditCustomer(c)}
                          aria-label={`${t('btn_edit_customer')} ${c.name}`}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-500 tabular-nums">{c.phone}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] text-slate-500 block">
                      {pickLang(lang, 'బాకీ మొత్తం', 'बाकी राशि', 'Balance Due')}
                    </span>
                    <strong
                      className={`text-lg font-bold tabular-nums ${
                        hasDue ? 'text-rose-700' : 'text-emerald-700'
                      }`}
                    >
                      {hasDue
                        ? `₹${c.due.toLocaleString('en-IN')}`
                        : pickLang(lang, 'బాకీ లేదు', 'कोई बकाया नहीं', 'Nil Due')}
                    </strong>
                  </div>
                </div>

                <div className="py-2 border-y border-slate-100 text-xs text-slate-600">
                  <p className="truncate" title={lastActivity}>
                    {pickLang(lang, 'చివరి లావాదేవీ:', 'अंतिम लेनदेन:', 'Last:')}{' '}
                    <strong>{lastActivity}</strong>
                  </p>
                  {hasDue && c.daysOverdue > 0 && (
                    <p
                      className={`mt-0.5 font-semibold tabular-nums ${
                        c.daysOverdue > 15 ? 'text-rose-700' : 'text-slate-500'
                      }`}
                    >
                      {c.daysOverdue}{' '}
                      {pickLang(
                        lang,
                        'రోజులుగా బాకీ ఉంది',
                        'दिनों से बकाया',
                        'days overdue'
                      )}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {hasDue ? (
                    <button
                      type="button"
                      onClick={() => onOpenRepayment(c)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg min-h-[40px]"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t('btn_collect')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenAddUdhaar(c.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg min-h-[40px]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t('btn_new_udhaar_entry')}</span>
                    </button>
                  )}

                  {hasDue && (
                    <button
                      type="button"
                      onClick={() => onOpenAddUdhaar(c.id)}
                      className="inline-flex items-center justify-center gap-1 py-2 px-2.5 text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg min-h-[40px]"
                    >
                      <span>{t('btn_add_udhaar_short')}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenHistory(c)}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg min-h-[40px]"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{t('btn_history')}</span>
                  </button>

                  {hasDue && (
                    <button
                      type="button"
                      onClick={() => handleWhatsAppReminder(c)}
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg min-h-[40px]"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t('btn_reminder')}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
