import React from 'react';
import { Mic } from 'lucide-react';
import { Language } from '../types';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenVoice: () => void;
  t: (key: string) => string;
}

export const Header: React.FC<HeaderProps> = ({ lang, onChangeLang, onOpenVoice, t }) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
          <Mic className="w-4 h-4 sm:w-5 sm:h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-tight whitespace-nowrap">
            VoiceFirst
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 truncate">
            {t('shop_name')} · {t('shop_location')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <div
          className="inline-flex bg-slate-100 border border-slate-200 rounded-lg p-0.5"
          role="group"
          aria-label="Language Selector"
        >
          {(
            [
              { code: 'te', label: 'తెలుగు' },
              { code: 'hi', label: 'हिन्दी' },
              { code: 'en', label: 'English' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => onChangeLang(opt.code)}
              aria-pressed={lang === opt.code}
              className={`px-2 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap min-h-[36px] ${
                lang === opt.code
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenVoice}
          aria-label={t('header_mic_label')}
          className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-2.5 sm:px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap min-h-[40px]"
        >
          <Mic className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{t('header_mic_label')}</span>
        </button>
      </div>
    </header>
  );
};
