'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Banknote,
  Coffee,
  CreditCard,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  QrCode,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { usePOS } from '@/lib/pos-store';
import { STORE_INFO } from '@/lib/seed-data';
import {
  LARGE_UPCHARGE,
  OAT_MILK_UPCHARGE,
  formatLKR,
  type CartItem,
  type DrinkSize,
  type MilkOption,
  type OrderType,
  type PaymentMethod,
  type ProductCategory,
  type SaleReceipt,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { ProductVisual } from './ProductVisual';
import {
  QuickSkuModal,
  ReceiptPrintModal,
  WhatsAppShareModal,
} from './ReceiptModal';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Espresso',
  'Cold Bar',
  'Bakery',
  'Beans',
];

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  icon: typeof Banknote;
}> = [
  { id: 'Card', label: 'Card', icon: CreditCard },
  { id: 'Cash', label: 'Cash', icon: Banknote },
  { id: 'QR Pay', label: 'QR Pay', icon: QrCode },
];

const ORDER_TYPES: Array<{
  id: OrderType;
  label: string;
  icon: typeof UtensilsCrossed;
}> = [
  { id: 'Dine-In', label: 'Dine-In', icon: UtensilsCrossed },
  { id: 'Takeaway', label: 'Takeaway', icon: ShoppingBag },
];

function OrderCartPanel({
  cart,
  billNumber,
  orderType,
  tableOrGuest,
  discount,
  received,
  paymentMethod,
  subtotal,
  total,
  change,
  onOrderType,
  onTableOrGuest,
  onUpdateQty,
  onUpdateModifier,
  onRemove,
  onClear,
  onDiscount,
  onReceived,
  onPaymentMethod,
  onSendAndPrint,
  onWhatsApp,
  onCloseMobile,
}: {
  cart: CartItem[];
  billNumber: string;
  orderType: OrderType;
  tableOrGuest: string;
  discount: number;
  received: number;
  paymentMethod: PaymentMethod;
  subtotal: number;
  total: number;
  change: number;
  onOrderType: (type: OrderType) => void;
  onTableOrGuest: (value: string) => void;
  onUpdateQty: (lineId: string, delta: number) => void;
  onUpdateModifier: (
    lineId: string,
    patch: { size?: DrinkSize; milk?: MilkOption }
  ) => void;
  onRemove: (lineId: string) => void;
  onClear: () => void;
  onDiscount: (val: number) => void;
  onReceived: (val: number) => void;
  onPaymentMethod: (method: PaymentMethod) => void;
  onSendAndPrint: () => void;
  onWhatsApp: () => void;
  onCloseMobile?: () => void;
}) {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="flex flex-col h-full velvet-panel text-text-light">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border-velvet flex items-center justify-between gap-2 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-editorial text-[21px] text-cream leading-none">
              Current Order
            </h2>
            <span className="font-mono text-[11px] text-accent tabular-nums">
              {billNumber}
            </span>
          </div>
          <p className="text-[11px] text-text-dim mt-1 tabular-nums">
            {itemCount} {itemCount === 1 ? 'item' : 'items'} queued for{' '}
            {STORE_INFO.register}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {cart.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="px-3 h-8 rounded-full text-[11px] font-medium text-text-muted hover:text-cream hover:bg-stage-mid/60 border border-transparent hover:border-border-velvet transition-colors"
            >
              Clear
            </button>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close order ticket"
              className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-cream hover:bg-stage-mid/60 lg:hidden"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Order Type + Table / Guest */}
      <div className="px-5 py-3.5 border-b border-border-velvet space-y-2.5 shrink-0">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full velvet-well">
          {ORDER_TYPES.map((opt) => {
            const Icon = opt.icon;
            const active = orderType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onOrderType(opt.id)}
                className={cn(
                  'h-8 rounded-full text-[11.5px] font-medium flex items-center justify-center gap-1.5 transition-all',
                  active
                    ? 'bg-cream text-text-dark shadow-[0_6px_14px_-8px_rgba(247,229,217,0.5)]'
                    : 'text-text-muted hover:text-cream'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={tableOrGuest}
          onChange={(e) => onTableOrGuest(e.target.value)}
          placeholder={
            orderType === 'Dine-In'
              ? 'Table number (e.g. Table 05)'
              : 'Guest name (e.g. Nethmi)'
          }
          aria-label={orderType === 'Dine-In' ? 'Table number' : 'Guest name'}
          className="w-full h-9 rounded-full velvet-field px-4 text-[12.5px]"
        />
      </div>

      {/* Line Items */}
      <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2.5 min-h-[120px]">
        <AnimatePresence initial={false}>
          {cart.length === 0 ? (
            <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center px-4 py-8">
              <div className="w-12 h-12 rounded-full border border-border-velvet bg-stage-deep/60 flex items-center justify-center mb-3 text-accent/80">
                <Coffee className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <p className="font-editorial text-[18px] text-cream/90">
                Empty ticket
              </p>
              <p className="text-[12px] text-text-dim mt-1 max-w-[200px]">
                Select an espresso, cold pour, or pastry from the bar menu.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const lineTotal = item.price * item.qty;
              return (
                <motion.div
                  key={item.lineId}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.18 }}
                  className="velvet-card rounded-xl p-3 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-cream leading-snug truncate">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-text-dim tabular-nums mt-0.5">
                        {formatLKR(item.price)} each
                      </div>
                    </div>
                    <div className="text-[13px] font-semibold text-cream tabular-nums shrink-0">
                      {formatLKR(lineTotal)}
                    </div>
                  </div>

                  {/* Drink Modifiers */}
                  {item.isDrink && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <div className="inline-flex rounded-full border border-border-velvet overflow-hidden bg-night/55">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateModifier(item.lineId, { size: 'Regular' })
                          }
                          className={cn(
                            'px-2.5 py-1 text-[10px] font-medium transition-colors',
                            (item.size ?? 'Regular') === 'Regular'
                              ? 'bg-accent/25 text-cream'
                              : 'text-text-dim hover:text-cream'
                          )}
                        >
                          R
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateModifier(item.lineId, { size: 'Large' })
                          }
                          className={cn(
                            'px-2.5 py-1 text-[10px] font-medium transition-colors tabular-nums',
                            item.size === 'Large'
                              ? 'bg-accent/25 text-cream'
                              : 'text-text-dim hover:text-cream'
                          )}
                        >
                          L +{LARGE_UPCHARGE}
                        </button>
                      </div>

                      <div className="inline-flex rounded-full border border-border-velvet overflow-hidden bg-night/55">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateModifier(item.lineId, { milk: 'Dairy' })
                          }
                          className={cn(
                            'px-2.5 py-1 text-[10px] font-medium transition-colors',
                            (item.milk ?? 'Dairy') === 'Dairy'
                              ? 'bg-accent/25 text-cream'
                              : 'text-text-dim hover:text-cream'
                          )}
                        >
                          Dairy
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateModifier(item.lineId, { milk: 'Oat' })
                          }
                          className={cn(
                            'px-2.5 py-1 text-[10px] font-medium transition-colors tabular-nums',
                            item.milk === 'Oat'
                              ? 'bg-accent/25 text-cream'
                              : 'text-text-dim hover:text-cream'
                          )}
                        >
                          Oat +{OAT_MILK_UPCHARGE}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Qty Controls */}
                  <div className="flex items-center justify-between pt-0.5">
                    <div className="inline-flex items-center gap-1 rounded-full velvet-well p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.lineId, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-cream hover:bg-stage-mid/60 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-[12.5px] font-semibold text-cream tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.lineId, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-cream hover:bg-stage-mid/60 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.lineId)}
                      aria-label={`Remove ${item.name}`}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-text-dim hover:text-status-err hover:bg-status-err-bg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>

      {/* Footer Totals & Payment */}
      <div className="px-5 py-4 border-t border-border-velvet space-y-3.5 shrink-0 bg-[#140506]/90">
        <div
          className={cn(
            'grid gap-2.5',
            paymentMethod === 'Cash' ? 'grid-cols-2' : 'grid-cols-1'
          )}
        >
          <label className="block space-y-1">
            <span className="text-[10px] uppercase tracking-[0.16em] text-text-dim block">
              Discount (Rs.)
            </span>
            <input
              type="number"
              min={0}
              value={discount === 0 ? '' : discount}
              onChange={(e) => onDiscount(Number(e.target.value) || 0)}
              placeholder="0"
              className="w-full h-9 rounded-full velvet-field px-3.5 text-[12.5px] font-mono tabular-nums"
            />
          </label>
          {paymentMethod === 'Cash' && (
            <label className="block space-y-1">
              <span className="text-[10px] uppercase tracking-[0.16em] text-text-dim block">
                Cash Received
              </span>
              <input
                type="number"
                min={0}
                value={received === 0 ? '' : received}
                onChange={(e) => onReceived(Number(e.target.value) || 0)}
                placeholder={String(Math.round(total))}
                className="w-full h-9 rounded-full velvet-field px-3.5 text-[12.5px] font-mono tabular-nums"
              />
            </label>
          )}
        </div>

        {/* Summary Well */}
        <div className="velvet-well rounded-xl p-3.5 space-y-1.5 text-[12px]">
          <div className="flex justify-between text-text-muted">
            <span>Subtotal</span>
            <span className="tabular-nums">{formatLKR(subtotal)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-accent-soft">
              <span>Discount</span>
              <span className="tabular-nums">-{formatLKR(discount)}</span>
            </div>
          )}
          <div className="flex justify-between items-baseline pt-2 border-t border-border-velvet">
            <span className="text-[11px] uppercase tracking-[0.16em] text-text-muted font-medium">
              Grand Total
            </span>
            <span className="font-editorial text-[26px] text-cream leading-none tabular-nums">
              {formatLKR(total)}
            </span>
          </div>
          {paymentMethod === 'Cash' && cart.length > 0 && (
            <div className="flex justify-between text-[11.5px] pt-1">
              <span className="text-text-dim">Change Balance</span>
              <span className="font-mono font-medium text-accent-soft tabular-nums">
                {formatLKR(change)}
              </span>
            </div>
          )}
        </div>

        {/* Payment Method Selector */}
        <div className="grid grid-cols-3 gap-1.5">
          {PAYMENT_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = paymentMethod === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onPaymentMethod(opt.id)}
                className={cn(
                  'h-9 rounded-full text-[11.5px] font-medium flex items-center justify-center gap-1.5 border transition-all',
                  active
                    ? 'border-accent bg-accent/20 text-cream'
                    : 'border-border-velvet bg-night/45 text-text-muted hover:text-cream hover:border-border-velvet-strong'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Action CTAs */}
        <div className="space-y-2 pt-0.5">
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={onSendAndPrint}
            className="w-full h-11 rounded-full rubelle-pill-primary text-[13px] font-semibold tracking-[0.04em] flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Send to Bar &amp; Print
          </button>
          <button
            type="button"
            disabled={cart.length === 0}
            onClick={onWhatsApp}
            className="w-full h-10 rounded-full rubelle-pill-outline text-[12px] font-medium tracking-[0.04em] flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp Receipt
          </button>
        </div>
      </div>
    </div>
  );
}

export function FastBillingView() {
  const {
    products,
    cart,
    discount,
    received,
    paymentMethod,
    orderType,
    tableOrGuest,
    nextInvoiceNumber,
    addToCart,
    addBySku,
    updateCartQty,
    updateCartModifier,
    removeFromCart,
    clearCart,
    setDiscount,
    setReceived,
    setPaymentMethod,
    setOrderType,
    setTableOrGuest,
    completeSale,
    showToast,
  } = usePOS();

  const [category, setCategory] = useState<'All' | ProductCategory>('All');
  const [search, setSearch] = useState('');
  const [skuOpen, setSkuOpen] = useState(false);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [printReceipt, setPrintReceipt] = useState<SaleReceipt | null>(null);
  const [waReceipt, setWaReceipt] = useState<SaleReceipt | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.subtitle?.toLowerCase().includes(q) ?? false) ||
        p.sku.toLowerCase().includes(q)
      );
    });
  }, [products, category, search]);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );
  const safeDiscount = Math.min(Math.max(0, discount), subtotal);
  const total = Math.max(0, subtotal - safeDiscount);
  const change =
    paymentMethod === 'Cash' && received > total ? received - total : 0;
  const totalUnits = cart.reduce((sum, item) => sum + item.qty, 0);
  const billNumber = `#CAF-${nextInvoiceNumber}`;

  const qtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.productId, (map.get(item.productId) ?? 0) + item.qty);
    }
    return map;
  }, [cart]);

  const handleSendAndPrint = () => {
    const receipt = completeSale();
    if (receipt) {
      setMobileCartOpen(false);
      setPrintReceipt(receipt);
    }
  };

  const handleWhatsAppOrder = () => {
    const receipt = completeSale();
    if (receipt) {
      setMobileCartOpen(false);
      setWaReceipt(receipt);
    }
  };

  return (
    <div className="min-h-screen flex flex-col xl:flex-row">
      {/* Main Bar Menu Stage */}
      <div className="flex-1 min-w-0 px-4 sm:px-7 lg:px-9 py-6 lg:py-8 pb-28 xl:pb-10">
        {/* Dramatic Editorial Header */}
        <header className="mb-7 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-accent mb-2">
                {STORE_INFO.register} {STORE_INFO.tagline}
              </div>
              <h1 className="font-editorial text-[36px] sm:text-[44px] leading-[1.02] tracking-[-0.015em] text-cream font-normal">
                <span className="reveal-mask">
                  <span className="reveal-line">Espresso Bar</span>
                </span>
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setSkuOpen(true)}
              className="self-start sm:self-auto h-10 px-5 rounded-full rubelle-pill-outline text-[12px] font-medium tracking-[0.06em] flex items-center gap-2 shrink-0"
            >
              <QrCode className="w-3.5 h-3.5" />
              Quick SKU
            </button>
          </div>

          {/* Search + Category Pills */}
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative flex-1 max-w-[420px]">
              <Search className="w-4 h-4 text-text-dim absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pours, notes, or SKU..."
                className="w-full h-11 rounded-full velvet-field pl-10 pr-9 text-[13px]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full flex items-center justify-center text-text-dim hover:text-cream"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'h-9 px-4 rounded-full text-[12px] font-medium tracking-[0.04em] whitespace-nowrap shrink-0 transition-all',
                      active ? 'rubelle-tab-active' : 'rubelle-tab-idle'
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </header>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="velvet-card rounded-2xl p-12 text-center">
            <p className="font-editorial text-[22px] text-cream">
              Nothing poured here
            </p>
            <p className="text-[13px] text-text-muted mt-1">
              Try clearing your search or selecting another bar section.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-3.5 sm:gap-4">
            {filteredProducts.map((product, index) => {
              const inCartQty = qtyByProductId.get(product.id) ?? 0;
              const isSoldOut = product.stock <= 0;
              const isLow = product.stock > 0 && product.stock <= 10;

              return (
                <motion.button
                  key={product.id}
                  type="button"
                  disabled={isSoldOut}
                  onClick={() => addToCart(product)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index * 0.03, 0.24),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileTap={isSoldOut ? undefined : { scale: 0.98 }}
                  className={cn(
                    'group text-left rounded-2xl overflow-hidden flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                    inCartQty > 0
                      ? 'velvet-card velvet-card-active'
                      : 'velvet-card-interactive',
                    isSoldOut && 'opacity-50 cursor-not-allowed'
                  )}
                >
                  <div className="relative h-32 sm:h-36 w-full overflow-hidden">
                    <ProductVisual
                      src={product.image}
                      alt={product.name}
                      fallbackKind={product.fallbackKind}
                      className="h-full w-full"
                    />
                    {inCartQty > 0 && (
                      <span className="absolute top-2.5 right-2.5 h-6 min-w-[24px] px-2 rounded-full bg-cream text-text-dark text-[11px] font-bold tabular-nums flex items-center justify-center shadow-lg">
                        ×{inCartQty}
                      </span>
                    )}
                    <span className="absolute bottom-2 left-3 font-mono text-[9.5px] tracking-[0.14em] text-cream/85 uppercase drop-shadow">
                      {product.sku}
                    </span>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-[13.5px] font-medium text-cream leading-snug line-clamp-2 group-hover:text-cream-bright transition-colors">
                        {product.name}
                      </div>
                      {product.subtitle && (
                        <div className="text-[11px] text-text-dim mt-0.5 line-clamp-1">
                          {product.subtitle}
                        </div>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-2 pt-1 border-t border-border-velvet/50">
                      <span className="text-[14px] font-semibold text-cream tabular-nums">
                        {formatLKR(product.price)}
                      </span>
                      <span
                        className={cn(
                          'text-[10.5px] font-medium tabular-nums shrink-0',
                          isSoldOut
                            ? 'text-status-err'
                            : isLow
                              ? 'text-accent'
                              : 'text-text-dim'
                        )}
                      >
                        {isSoldOut ? 'Sold out' : `${product.stock} left`}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Sticky Right Order Ticket Rail */}
      <aside className="hidden xl:block w-[372px] shrink-0 border-l border-border-velvet sticky top-0 h-screen">
        <OrderCartPanel
          cart={cart}
          billNumber={billNumber}
          orderType={orderType}
          tableOrGuest={tableOrGuest}
          discount={discount}
          received={received}
          paymentMethod={paymentMethod}
          subtotal={subtotal}
          total={total}
          change={change}
          onOrderType={setOrderType}
          onTableOrGuest={setTableOrGuest}
          onUpdateQty={updateCartQty}
          onUpdateModifier={updateCartModifier}
          onRemove={removeFromCart}
          onClear={clearCart}
          onDiscount={setDiscount}
          onReceived={setReceived}
          onPaymentMethod={setPaymentMethod}
          onSendAndPrint={handleSendAndPrint}
          onWhatsApp={handleWhatsAppOrder}
        />
      </aside>

      {/* Mobile / Tablet Floating Order Summary Pill */}
      <div className="xl:hidden fixed bottom-[76px] lg:bottom-5 left-4 right-4 z-30 flex justify-center pointer-events-none">
        <button
          type="button"
          onClick={() => setMobileCartOpen(true)}
          className="pointer-events-auto w-full max-w-[420px] h-12 rounded-full rubelle-pill-primary px-5 flex items-center justify-between text-[13px] font-semibold shadow-[0_18px_40px_-10px_rgba(0,0,0,0.85)]"
        >
          <span className="flex items-center gap-2 tabular-nums">
            <ShoppingBag className="w-4 h-4" />
            {totalUnits} {totalUnits === 1 ? 'item' : 'items'}
          </span>
          <span className="tabular-nums font-editorial text-[18px]">
            {formatLKR(total)}
          </span>
        </button>
      </div>

      {/* Mobile Slide-Up Order Drawer */}
      <AnimatePresence>
        {mobileCartOpen && (
          <div className="xl:hidden fixed inset-0 z-[60] flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileCartOpen(false)}
              className="absolute inset-0 bg-[#0D0303]/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="relative z-10 w-full max-w-[520px] h-[88vh] rounded-t-3xl overflow-hidden border-t border-x border-border-velvet shadow-2xl"
            >
              <OrderCartPanel
                cart={cart}
                billNumber={billNumber}
                orderType={orderType}
                tableOrGuest={tableOrGuest}
                discount={discount}
                received={received}
                paymentMethod={paymentMethod}
                subtotal={subtotal}
                total={total}
                change={change}
                onOrderType={setOrderType}
                onTableOrGuest={setTableOrGuest}
                onUpdateQty={updateCartQty}
                onUpdateModifier={updateCartModifier}
                onRemove={removeFromCart}
                onClear={clearCart}
                onDiscount={setDiscount}
                onReceived={setReceived}
                onPaymentMethod={setPaymentMethod}
                onSendAndPrint={handleSendAndPrint}
                onWhatsApp={handleWhatsAppOrder}
                onCloseMobile={() => setMobileCartOpen(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <QuickSkuModal
        open={skuOpen}
        onClose={() => setSkuOpen(false)}
        products={products}
        onSelectSku={(sku) => addBySku(sku)}
      />

      <ReceiptPrintModal
        receipt={printReceipt}
        onClose={() => setPrintReceipt(null)}
        onOpenWhatsApp={(receipt) => {
          setPrintReceipt(null);
          setWaReceipt(receipt);
        }}
      />

      <WhatsAppShareModal
        receipt={waReceipt}
        onClose={() => setWaReceipt(null)}
        onSent={(phone) =>
          showToast(`E-receipt sent to ${phone}`, 'success')
        }
      />
    </div>
  );
}
