import React from 'react';
import { BarChart3, IndianRupee, LayoutGrid, Mic, Package, Users } from 'lucide-react';
import { TabId } from '../types';

interface NavigationProps {
  currentTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenVoice: () => void;
  isListening: boolean;
  lowStockCount: number;
  t: (key: string) => string;
}

export const SidebarNav: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  lowStockCount,
  t,
}) => {
  const navItems: { id: TabId; labelKey: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', labelKey: 'nav_dashboard', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'sales', labelKey: 'nav_sales', icon: <IndianRupee className="w-5 h-5" /> },
    { id: 'customers', labelKey: 'nav_customers', icon: <Users className="w-5 h-5" /> },
    {
      id: 'inventory',
      labelKey: 'nav_inventory',
      icon: <Package className="w-5 h-5" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    { id: 'reports', labelKey: 'nav_reports', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  return (
    <aside
      className="hidden lg:flex w-64 shrink-0 bg-white border-r border-slate-200 p-4 flex-col justify-between"
      aria-label="Primary Navigation"
    >
      <nav className="flex flex-col gap-1.5">
        {navItems.map((item) => {
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex items-center justify-between gap-3 w-full px-3.5 py-2.5 rounded-lg text-sm font-semibold text-left transition-colors min-h-[44px] ${
                active
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{t(item.labelKey)}</span>
              </span>
              {item.badge !== undefined && (
                <span className="tabular-nums text-xs font-bold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-slate-200 text-xs text-slate-500">
        <p className="font-medium text-slate-700">{t('shop_name')}</p>
        <p className="mt-0.5">{t('app_tagline')}</p>
      </div>
    </aside>
  );
};

export const MobileBottomNav: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  onOpenVoice,
  isListening,
  lowStockCount,
  t,
}) => {
  const mobileItems: { id: TabId; labelKey: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', labelKey: 'nav_dashboard_short', icon: <LayoutGrid className="w-5 h-5" /> },
    { id: 'sales', labelKey: 'nav_sales_short', icon: <IndianRupee className="w-5 h-5" /> },
    { id: 'customers', labelKey: 'nav_customers_short', icon: <Users className="w-5 h-5" /> },
    {
      id: 'inventory',
      labelKey: 'nav_inventory_short',
      icon: <Package className="w-5 h-5" />,
      badge: lowStockCount > 0 ? lowStockCount : undefined,
    },
    { id: 'reports', labelKey: 'nav_reports_short', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  return (
    <>
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 z-40 flex items-center justify-around px-1"
        aria-label="Mobile Navigation"
      >
        {mobileItems.map((item) => {
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[11px] font-semibold min-h-[44px] ${
                active ? 'text-blue-700' : 'text-slate-500'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-[64px]">{t(item.labelKey)}</span>
              {item.badge !== undefined && (
                <span className="absolute top-1.5 right-2 tabular-nums text-[10px] font-bold px-1.5 rounded bg-rose-600 text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Floating Voice Button */}
      <div className="no-print fixed bottom-20 right-4 lg:right-6 lg:bottom-6 z-50 flex flex-col items-center">
        <button
          type="button"
          onClick={onOpenVoice}
          aria-label={t('floating_mic_label')}
          className={`w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
            isListening ? 'ring-4 ring-rose-300' : ''
          }`}
        >
          <Mic className="w-6 h-6 lg:w-7 lg:h-7" />
        </button>
      </div>
    </>
  );
};
