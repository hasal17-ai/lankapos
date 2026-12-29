'use client';

import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Coffee,
  MessageCircle,
  Printer,
  QrCode,
  Search,
  X,
} from 'lucide-react';
import { STORE_INFO } from '@/lib/seed-data';
import {
  formatPhoneDisplay,
  formatPlainLKR,
  type Product,
  type SaleReceipt,
} from '@/lib/types';
import { cn } from '@/lib/utils';

export function buildWhatsAppMessage(receipt: SaleReceipt): string {
  const lines = [
    `*${STORE_INFO.receiptTitle}*`,
    STORE_INFO.address,
    `Tel: ${STORE_INFO.phone}`,
    '-------------------------',
    `Order: ${receipt.billNumber}`,
    `Service: ${receipt.orderType} (${receipt.tableOrGuest})`,
    `Date: ${receipt.date} ${receipt.time}`,
    `Payment: ${receipt.paymentMethod}`,
    '-------------------------',
    ...receipt.items.map((item) => {
      const mod = item.modifierLabel ? ` [${item.modifierLabel}]` : '';
      return `${item.qty}x ${item.name}${mod} — Rs. ${formatPlainLKR(item.lineTotal)}`;
    }),
    '-------------------------',
    `Subtotal: Rs. ${formatPlainLKR(receipt.subtotal)}`,
  ];

  if (receipt.discount > 0) {
    lines.push(`Discount: -Rs. ${formatPlainLKR(receipt.discount)}`);
  }

  lines.push(`*TOTAL: Rs. ${formatPlainLKR(receipt.total)}*`);
  lines.push('-------------------------');
  lines.push('Thank you for savouring Velvet Roast.');

  return lines.join('\n');
}

export function ThermalReceiptPaper({
  receipt,
  id,
  className,
}: {
  receipt: SaleReceipt;
  id?: string;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        'rubelle-cream-paper rounded-xl p-5 font-mono text-[11.5px] leading-[1.6] text-text-dark w-full max-w-[310px] mx-auto',
        className
      )}
    >
      <div className="text-center pb-3 border-b border-dashed border-cream-head/35">
        <div className="font-editorial text-[16px] tracking-[0.14em] font-semibold text-text-dark">
          {STORE_INFO.receiptTitle}
        </div>
        <div className="text-[10px] text-cream-head/80 mt-0.5">
          {STORE_INFO.address}
        </div>
        <div className="text-[10px] text-cream-head/80">
          Tel: {STORE_INFO.phone}
        </div>
      </div>

      <div className="py-2.5 border-b border-dashed border-cream-head/35 text-[10.5px] space-y-1">
        <div className="flex justify-between">
          <span className="text-cream-head/75">Order</span>
          <span className="font-semibold tabular-nums">
            {receipt.billNumber}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-cream-head/75">Service</span>
          <span className="font-semibold">
            {receipt.orderType} · {receipt.tableOrGuest}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-cream-head/75">Date</span>
          <span className="tabular-nums">
            {receipt.date} {receipt.time}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-cream-head/75">Barista</span>
          <span>{STORE_INFO.cashier}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-cream-head/75">Payment</span>
          <span className="font-semibold">{receipt.paymentMethod}</span>
        </div>
      </div>

      <div className="py-3 border-b border-dashed border-cream-head/35 space-y-2">
        {receipt.items.map((item, idx) => (
          <div key={`${item.productId}-${idx}`} className="text-[11px]">
            <div className="flex justify-between gap-2 font-medium text-text-dark">
              <span className="truncate">{item.name}</span>
              <span className="tabular-nums shrink-0 font-semibold">
                {formatPlainLKR(item.lineTotal)}
              </span>
            </div>
            <div className="text-[10px] text-cream-head/75 flex justify-between gap-2 tabular-nums">
              <span>
                {item.qty} × {formatPlainLKR(item.unitPrice)}
                {item.modifierLabel ? ` · ${item.modifierLabel}` : ''}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="py-2.5 border-b border-dashed border-cream-head/35 space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span className="text-cream-head/80">Subtotal</span>
          <span className="tabular-nums">
            {formatPlainLKR(receipt.subtotal)}
          </span>
        </div>
        {receipt.discount > 0 && (
          <div className="flex justify-between text-fruit font-medium">
            <span>Discount</span>
            <span className="tabular-nums">
              -{formatPlainLKR(receipt.discount)}
            </span>
          </div>
        )}
        <div className="flex justify-between items-baseline pt-1.5 border-t border-cream-head/25 text-text-dark">
          <span className="font-semibold text-[11.5px] tracking-[0.08em]">
            TOTAL
          </span>
          <span className="font-editorial text-[19px] font-semibold tabular-nums leading-none">
            Rs. {formatPlainLKR(receipt.total)}
          </span>
        </div>
        <div className="flex justify-between pt-1 text-[10.5px] text-cream-head/80">
          <span>
            {receipt.paymentMethod === 'Cash'
              ? 'Cash Tendered'
              : `Paid (${receipt.paymentMethod})`}
          </span>
          <span className="tabular-nums">
            {formatPlainLKR(receipt.amountReceived)}
          </span>
        </div>
        {receipt.paymentMethod === 'Cash' && (
          <div className="flex justify-between text-[10.5px] text-cream-head/85 font-semibold">
            <span>Change</span>
            <span className="tabular-nums">
              {formatPlainLKR(receipt.change)}
            </span>
          </div>
        )}
      </div>

      <div className="pt-3 text-center text-[10px] text-cream-head/80 space-y-0.5">
        <div className="font-semibold text-text-dark tracking-[0.04em]">
          Crafted Slowly, Served Warm
        </div>
        <div>Follow @velvetroast.cmb</div>
      </div>
    </div>
  );
}

function ModalFrame({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = 'max-w-[440px]',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  widthClass?: string;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0D0303]/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative z-10 w-full velvet-card rounded-2xl overflow-hidden max-h-[92vh] flex flex-col',
              widthClass
            )}
          >
            <div className="px-6 py-4 border-b border-border-velvet flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="font-editorial text-[22px] text-cream leading-tight truncate">
                  {title}
                </h3>
                {subtitle && (
                  <p className="text-[11.5px] text-text-muted mt-0.5 truncate">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-cream hover:bg-stage-mid/60 border border-transparent hover:border-border-velvet transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ReceiptPrintModal({
  receipt,
  onClose,
  onOpenWhatsApp,
}: {
  receipt: SaleReceipt | null;
  onClose: () => void;
  onOpenWhatsApp?: (receipt: SaleReceipt) => void;
}) {
  return (
    <ModalFrame
      open={Boolean(receipt)}
      onClose={onClose}
      title={receipt ? `Receipt ${receipt.billNumber}` : 'Receipt'}
      subtitle="58mm cream thermal ticket ready for bar printer"
      widthClass="max-w-[420px]"
    >
      {receipt && (
        <div className="p-6 space-y-5">
          <div className="velvet-well rounded-2xl p-5 flex justify-center">
            <ThermalReceiptPaper receipt={receipt} id="thermal-print-target" />
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            {onOpenWhatsApp && (
              <button
                type="button"
                onClick={() => onOpenWhatsApp(receipt)}
                className="flex-1 h-11 rounded-full rubelle-pill-outline text-[12.5px] font-medium tracking-[0.04em] flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 h-11 rounded-full rubelle-pill-primary text-[12.5px] font-semibold tracking-[0.04em] flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Ticket
            </button>
          </div>
        </div>
      )}
    </ModalFrame>
  );
}

export function WhatsAppShareModal({
  receipt,
  onClose,
  onSent,
}: {
  receipt: SaleReceipt | null;
  onClose: () => void;
  onSent: (phone: string) => void;
}) {
  const [phone, setPhone] = useState<string>(
    receipt?.customerPhone && receipt.customerPhone !== '0770000000'
      ? receipt.customerPhone
      : '0774128901'
  );
  const [copied, setCopied] = useState(false);

  const message = receipt ? buildWhatsAppMessage(receipt) : '';

  const handleCopyAndSend = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      // Clipboard may be unavailable inside restricted frames
    }
    const cleanPhone = phone.trim() || '0774128901';
    window.setTimeout(() => {
      onSent(cleanPhone);
      onClose();
    }, 320);
  };

  return (
    <ModalFrame
      open={Boolean(receipt)}
      onClose={onClose}
      title="WhatsApp E-Receipt"
      subtitle={receipt ? `${receipt.billNumber} · ${receipt.tableOrGuest}` : undefined}
      widthClass="max-w-[440px]"
    >
      {receipt && (
        <div className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="wa-phone"
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted block"
            >
              Guest WhatsApp Number
            </label>
            <input
              id="wa-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="077 412 8901"
              className="w-full h-11 rounded-full velvet-field px-4 font-mono text-[13.5px] tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-text-muted">
              Message Preview
            </div>
            <pre className="velvet-well rounded-xl p-4 font-mono text-[11px] leading-[1.6] text-cream/90 whitespace-pre-wrap max-h-[220px] overflow-y-auto">
              {message}
            </pre>
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-5 rounded-full rubelle-pill-outline text-[12.5px] font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCopyAndSend}
              className="flex-1 h-11 rounded-full rubelle-pill-primary text-[12.5px] font-semibold tracking-[0.04em] flex items-center justify-center gap-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Sent to {formatPhoneDisplay(phone)}
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4" />
                  Copy &amp; Send Receipt
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </ModalFrame>
  );
}

export function QuickSkuModal({
  open,
  onClose,
  products,
  onSelectSku,
}: {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onSelectSku: (sku: string) => void;
}) {
  const [query, setQuery] = useState('');

  const filtered = products
    .filter((p) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    })
    .slice(0, 8);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    onSelectSku(query.trim());
    setQuery('');
    onClose();
  };

  return (
    <ModalFrame
      open={open}
      onClose={onClose}
      title="Quick SKU Lookup"
      subtitle="Enter a menu code like VR-101 or tap an item below"
      widthClass="max-w-[460px]"
    >
      <div className="p-6 space-y-4">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-text-dim absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. VR-101 or Mocha..."
              className="w-full h-11 rounded-full velvet-field pl-10 pr-4 font-mono text-[13px]"
            />
          </div>
          <button
            type="submit"
            className="h-11 px-5 rounded-full rubelle-pill-primary text-[12.5px] font-semibold flex items-center gap-1.5 shrink-0"
          >
            <QrCode className="w-4 h-4" />
            Add
          </button>
        </form>

        <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={item.stock <= 0}
              onClick={() => {
                onSelectSku(item.sku);
                setQuery('');
                onClose();
              }}
              className={cn(
                'w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl velvet-card-interactive text-left',
                item.stock <= 0 && 'opacity-45 cursor-not-allowed'
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-full border border-border-velvet bg-stage-deep flex items-center justify-center shrink-0">
                  <Coffee className="w-3.5 h-3.5 text-accent-soft" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-cream truncate">
                    {item.name}
                  </div>
                  <div className="font-mono text-[10.5px] text-text-dim">
                    {item.sku} · {item.category}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[12.5px] font-semibold text-cream tabular-nums">
                  Rs. {item.price.toLocaleString('en-LK')}
                </div>
                <div
                  className={cn(
                    'text-[10.5px] tabular-nums',
                    item.stock <= 0
                      ? 'text-status-err'
                      : item.stock <= 10
                        ? 'text-status-warn'
                        : 'text-text-dim'
                  )}
                >
                  {item.stock <= 0 ? 'Sold out' : `${item.stock} left`}
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-[12.5px] text-text-dim">
              No matching menu codes found.
            </div>
          )}
        </div>
      </div>
    </ModalFrame>
  );
}
