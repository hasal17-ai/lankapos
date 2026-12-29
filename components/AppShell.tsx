'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Coffee,
  LogOut,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptText,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { usePOS } from '@/lib/pos-store';
import { STORE_INFO } from '@/lib/seed-data';
import { cn } from '@/lib/utils';
import { LoginView } from './LoginView';

const NAV_ITEMS = [
  { href: '/', label: 'Espresso Bar', shortLabel: 'Bar', icon: Coffee },
  {
    href: '/inventory',
    label: 'Menu & Stock',
    shortLabel: 'Menu',
    icon: Package,
  },
  {
    href: '/history',
    label: 'Orders',
    shortLabel: 'Orders',
    icon: ReceiptText,
  },
  {
    href: '/dashboard',
    label: 'Reports',
    shortLabel: 'Reports',
    icon: BarChart3,
  },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast, dismissToast, products, isAuthenticated, activeBarista, logout } =
    usePOS();
  const [collapsed, setCollapsed] = useState(false);

  const lowStockCount = products.filter((p) => p.stock <= 10).length;
  const isLoginRoute = pathname === '/login';

  const handleLockRegister = () => {
    logout();
    router.push('/login');
  };

  if (isLoginRoute || !isAuthenticated) {
    return (
      <>
        {isLoginRoute ? children : <LoginView />}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'fixed top-4 right-4 z-[80] max-w-[360px] velvet-card rounded-full pl-3.5 pr-2.5 py-2.5 flex items-center gap-2.5 text-[12.5px] font-medium text-cream shadow-[0_20px_48px_-14px_rgba(0,0,0,0.88)]',
                toast.tone === 'success' && 'border-status-ok-border',
                toast.tone === 'warning' && 'border-status-warn-border',
                toast.tone === 'error' && 'border-status-err-border'
              )}
            >
              {toast.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-status-ok shrink-0" />
              ) : (
                <AlertCircle
                  className={cn(
                    'w-4 h-4 shrink-0',
                    toast.tone === 'warning'
                      ? 'text-status-warn'
                      : 'text-status-err'
                  )}
                />
              )}
              <span className="flex-1 leading-snug pr-1">{toast.message}</span>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="w-6 h-6 rounded-full flex items-center justify-center text-text-dim hover:text-cream hover:bg-stage-mid/60 shrink-0 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row text-text-light">
      {/* Desktop Velvet Burgundy Navigation Rail */}
      <aside
        className={cn(
          'hidden lg:flex flex-col shrink-0 velvet-panel border-r border-border-velvet sticky top-0 h-screen z-30 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          collapsed ? 'w-[76px]' : 'w-[244px]'
        )}
      >
        <div
          className={cn(
            'h-[76px] border-b border-border-velvet flex items-center shrink-0',
            collapsed ? 'justify-center px-2' : 'justify-between px-5'
          )}
        >
          {!collapsed && (
            <Link href="/" className="flex items-center gap-3 min-w-0 group">
              <div className="w-9 h-9 rounded-full border border-accent/60 bg-gradient-to-br from-stage via-stage-mid to-stage-deep flex items-center justify-center shrink-0 shadow-[0_8px_20px_-8px_rgba(210,138,106,0.55)] group-hover:border-cream transition-colors">
                <Coffee className="w-4 h-4 text-cream" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 leading-none">
                <div className="font-editorial text-[16px] tracking-[0.14em] text-cream font-medium truncate">
                  {STORE_INFO.name}
                </div>
                <div className="text-[10.5px] uppercase tracking-[0.18em] text-accent mt-1 truncate">
                  {STORE_INFO.branch}
                </div>
              </div>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-cream hover:bg-stage-mid/60 border border-transparent hover:border-border-velvet transition-colors shrink-0"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex-1 py-6 px-3 flex flex-col gap-1.5 overflow-y-auto">
          {!collapsed && (
            <div className="px-3 mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-text-dim">
              Service Rail
            </div>
          )}
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={cn(
                    'flex items-center rounded-full text-[13px] font-medium transition-all min-h-[44px] border border-transparent',
                    collapsed
                      ? 'justify-center w-11 h-11 mx-auto'
                      : 'gap-3 px-4 py-2.5',
                    isActive
                      ? 'rubelle-nav-active'
                      : 'text-text-muted hover:text-cream hover:bg-stage-deep/55 hover:border-border-velvet/70'
                  )}
                >
                  <Icon
                    className={cn(
                      'w-[17px] h-[17px] shrink-0 transition-colors',
                      isActive ? 'text-accent-soft' : 'text-text-dim'
                    )}
                    strokeWidth={isActive ? 2.1 : 1.75}
                  />
                  {!collapsed && (
                    <>
                      <span className="whitespace-nowrap flex-1 tracking-[0.02em]">
                        {item.label}
                      </span>
                      {item.href === '/inventory' && lowStockCount > 0 && (
                        <span className="font-mono text-[10.5px] font-medium tabular-nums text-accent-soft">
                          {lowStockCount}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-border-velvet shrink-0">
          {!collapsed ? (
            <div className="rounded-xl velvet-well p-3 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-fruit to-stage-deep border border-accent/45 flex items-center justify-center text-[11px] font-semibold tracking-wider text-cream shrink-0">
                {activeBarista.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-medium text-cream truncate leading-tight">
                  {activeBarista.name}
                </div>
                <div className="text-[11px] text-text-dim truncate mt-0.5 flex items-center gap-1.5">
                  <span>{activeBarista.role}</span>
                  <span aria-hidden="true" className="text-border-velvet-strong">
                    ·
                  </span>
                  <span className="text-status-ok font-medium">Open</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLockRegister}
                title="Lock register & switch shift"
                aria-label="Lock register and sign out"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text-dim hover:text-cream hover:bg-stage-mid/70 border border-transparent hover:border-border-velvet shrink-0 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleLockRegister}
              title={`Lock register (${activeBarista.name})`}
              aria-label="Lock register and sign out"
              className="w-9 h-9 mx-auto rounded-full bg-gradient-to-br from-fruit to-stage-deep border border-accent/45 hover:border-cream flex items-center justify-center text-[11px] font-semibold text-cream transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <main className="flex-1 min-w-0 pb-[72px] lg:pb-0">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[66px] bg-[#170707]/95 backdrop-blur-xl border-t border-border-velvet grid grid-cols-5 px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium tracking-[0.04em] transition-colors relative',
                isActive ? 'text-cream' : 'text-text-dim'
              )}
            >
              {isActive && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[2px] rounded-full bg-accent" />
              )}
              <Icon
                className={cn(
                  'w-[19px] h-[19px]',
                  isActive ? 'text-accent-soft' : 'text-text-dim'
                )}
                strokeWidth={isActive ? 2.1 : 1.75}
              />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={handleLockRegister}
          className="flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium tracking-[0.04em] text-text-dim hover:text-cream transition-colors"
        >
          <LogOut className="w-[18px] h-[18px]" strokeWidth={1.75} />
          <span>Lock</span>
        </button>
      </nav>

      {/* Global Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'fixed top-4 right-4 z-[80] max-w-[360px] velvet-card rounded-full pl-3.5 pr-2.5 py-2.5 flex items-center gap-2.5 text-[12.5px] font-medium text-cream shadow-[0_20px_48px_-14px_rgba(0,0,0,0.88)]',
              toast.tone === 'success' && 'border-status-ok-border',
              toast.tone === 'warning' && 'border-status-warn-border',
              toast.tone === 'error' && 'border-status-err-border'
            )}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-status-ok shrink-0" />
            ) : (
              <AlertCircle
                className={cn(
                  'w-4 h-4 shrink-0',
                  toast.tone === 'warning'
                    ? 'text-status-warn'
                    : 'text-status-err'
                )}
              />
            )}
            <span className="flex-1 leading-snug pr-1">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="w-6 h-6 rounded-full flex items-center justify-center text-text-dim hover:text-cream hover:bg-stage-mid/60 shrink-0 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
