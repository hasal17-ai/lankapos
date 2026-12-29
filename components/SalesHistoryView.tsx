'use client';

import { useMemo, useState } from 'react';
import {
  Calendar,
  MessageCircle,
  Printer,
  ReceiptText,
  Search,
} from 'lucide-react';
import { usePOS } from '@/lib/pos-store';
import { STORE_INFO } from '@/lib/seed-data';
import { formatLKR, type SaleReceipt } from '@/lib/types';
import { cn } from '@/lib/utils';
import {
  ReceiptPrintModal,
  ThermalReceiptPaper,
  WhatsAppShareModal,
} from './ReceiptModal';

export function SalesHistoryView() {
  const { sales, showToast } = usePOS();

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string>(sales[0]?.id ?? '');
  const [printTarget, setPrintTarget] = useState<SaleReceipt | null>(null);
  const [waTarget, setWaTarget] = useState<SaleReceipt | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter((s) => {
      if (dateFilter && s.date !== dateFilter) return false;
      if (!q) return true;
      return (
        s.billNumber.toLowerCase().includes(q) ||
        s.tableOrGuest.toLowerCase().includes(q) ||
        s.customerPhone.toLowerCase().includes(q) ||
        s.orderType.toLowerCase().includes(q) ||
        s.paymentMethod.toLowerCase().includes(q)
      );
    });
  }, [sales, search, dateFilter]);

  const activeReceipt =
    filtered.find((s) => s.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="px-4 sm:px-7 lg:px-10 py-6 lg:py-9 max-w-[1380px] mx-auto pb-28">
      <header className="mb-7">
        <div className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-accent mb-2">
          {STORE_INFO.name} · Ledger
        </div>
        <h1 className="font-editorial text-[36px] sm:text-[44px] leading-[1.02] tracking-[-0.015em] text-cream font-normal">
          <span className="reveal-mask">
            <span className="reveal-line">Orders &amp; Receipts</span>
          </span>
        </h1>
        <p className="text-[13px] text-text-muted mt-2 tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'order' : 'orders'} archived
          with cream 58mm thermal previews.
        </p>
      </header>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-[420px]">
          <Search className="w-4 h-4 text-text-dim absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, table, guest, or phone..."
            className="w-full h-11 rounded-full velvet-field pl-10 pr-4 text-[13px]"
          />
        </div>

        <div className="relative w-full sm:w-[210px]">
          <Calendar className="w-4 h-4 text-text-dim absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter by date"
            className="w-full h-11 rounded-full velvet-field pl-10 pr-4 text-[12.5px] tabular-nums"
          />
        </div>
        {dateFilter && (
          <button
            type="button"
            onClick={() => setDateFilter('')}
            className="self-start sm:self-auto h-10 px-4 rounded-full rubelle-tab-idle text-[12px]"
          >
            Clear date
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Order List */}
        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 ? (
            <div className="velvet-card rounded-2xl p-12 text-center">
              <div className="w-12 h-12 rounded-full border border-border-velvet bg-stage-deep flex items-center justify-center mx-auto mb-3 text-accent">
                <ReceiptText className="w-5 h-5" />
              </div>
              <p className="font-editorial text-[22px] text-cream">
                No matching receipts
              </p>
              <p className="text-[12.5px] text-text-dim mt-1">
                Adjust your search or date filter to inspect past bar orders.
              </p>
            </div>
          ) : (
            filtered.map((order) => {
              const isSelected = activeReceipt?.id === order.id;
              const cups = order.items.reduce((sum, i) => sum + i.qty, 0);

              return (
                <div
                  key={order.id}
                  onClick={() => setSelectedId(order.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(order.id);
                    }
                  }}
                  className={cn(
                    'rounded-2xl p-4 sm:p-5 cursor-pointer transition-all',
                    isSelected
                      ? 'velvet-card velvet-card-active'
                      : 'velvet-card-interactive'
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono text-[13.5px] font-semibold text-cream tabular-nums">
                          {order.billNumber}
                        </span>
                        <span className="text-[11px] font-medium text-accent-soft">
                          {order.orderType} · {order.tableOrGuest}
                        </span>
                      </div>
                      <div className="text-[11.5px] text-text-dim mt-1 tabular-nums">
                        {order.date} · {order.time} · {cups}{' '}
                        {cups === 1 ? 'item' : 'items'} · {order.paymentMethod}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-editorial text-[22px] text-cream leading-none tabular-nums">
                        {formatLKR(order.total)}
                      </div>
                      <div className="flex items-center justify-end gap-1.5 mt-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPrintTarget(order);
                          }}
                          className="h-8 px-3 rounded-full border border-border-velvet text-[11px] font-medium text-cream hover:bg-cream hover:text-text-dark hover:border-cream transition-colors flex items-center gap-1.5"
                        >
                          <Printer className="w-3 h-3" />
                          Print
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setWaTarget(order);
                          }}
                          className="h-8 px-3 rounded-full border border-border-velvet text-[11px] font-medium text-text-muted hover:text-cream hover:border-accent transition-colors flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3 h-3" />
                          WhatsApp
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Sticky Cream Receipt Preview */}
        <aside className="lg:col-span-5 lg:sticky lg:top-8">
          <div className="velvet-card rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-[22px] text-cream">
                58mm Ticket Preview
              </h2>
              {activeReceipt && (
                <span className="font-mono text-[11.5px] text-accent tabular-nums">
                  {activeReceipt.billNumber}
                </span>
              )}
            </div>

            {activeReceipt ? (
              <>
                <div className="velvet-well rounded-2xl p-5 flex justify-center">
                  <ThermalReceiptPaper receipt={activeReceipt} />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPrintTarget(activeReceipt)}
                    className="flex-1 h-11 rounded-full rubelle-pill-outline text-[12.5px] font-medium flex items-center justify-center gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Reprint Ticket
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaTarget(activeReceipt)}
                    className="flex-1 h-11 rounded-full rubelle-pill-primary text-[12.5px] font-semibold flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Guest
                  </button>
                </div>
              </>
            ) : (
              <div className="velvet-well rounded-2xl p-10 text-center text-[12.5px] text-text-dim">
                Select an order on the left to preview its cream receipt.
              </div>
            )}
          </div>
        </aside>
      </div>

      <ReceiptPrintModal
        receipt={printTarget}
        onClose={() => setPrintTarget(null)}
        onOpenWhatsApp={(r) => {
          setPrintTarget(null);
          setWaTarget(r);
        }}
      />

      <WhatsAppShareModal
        receipt={waTarget}
        onClose={() => setWaTarget(null)}
        onSent={(phone) => showToast(`E-receipt sent to ${phone}`, 'success')}
      />
    </div>
  );
}
