'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { usePOS } from '@/lib/pos-store';
import { STORE_INFO } from '@/lib/seed-data';
import {
  formatLKR,
  getStockStatus,
  type Product,
  type ProductCategory,
  type ProductFallbackKind,
  type StockStatus,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { ProductVisual } from './ProductVisual';

const STATUS_FILTERS: Array<'All' | StockStatus> = [
  'All',
  'Low Stock',
  'Out of Stock',
  'In Stock',
];

const CATEGORIES: ProductCategory[] = [
  'Espresso',
  'Cold Bar',
  'Bakery',
  'Beans',
];

function categoryToFallback(cat: ProductCategory): ProductFallbackKind {
  if (cat === 'Espresso') return 'espresso';
  if (cat === 'Cold Bar') return 'cold';
  if (cat === 'Bakery') return 'bakery';
  return 'beans';
}

function generateSku(category: ProductCategory): string {
  const prefix =
    category === 'Espresso'
      ? 'VR-1'
      : category === 'Cold Bar'
        ? 'VR-2'
        : category === 'Bakery'
          ? 'VR-3'
          : 'VR-4';
  const suffix = String(Math.floor(10 + Math.random() * 89));
  return `${prefix}${suffix}`;
}

export function InventoryView() {
  const { products, addProduct, updateProduct, restockProduct, deleteProduct } =
    usePOS();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | StockStatus>('All');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);
  const [restockQty, setRestockQty] = useState<number>(25);

  const [formName, setFormName] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Espresso');
  const [formCost, setFormCost] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formIsDrink, setFormIsDrink] = useState(true);

  const counts = useMemo(() => {
    let low = 0;
    let out = 0;
    for (const p of products) {
      const s = getStockStatus(p.stock);
      if (s === 'Low Stock') low += 1;
      if (s === 'Out of Stock') out += 1;
    }
    return { total: products.length, low, out };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const s = getStockStatus(p.stock);
      if (statusFilter !== 'All' && s !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.subtitle?.toLowerCase().includes(q) ?? false) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, statusFilter]);

  const openAddModal = () => {
    setEditing(null);
    setFormName('');
    setFormSubtitle('');
    setFormSku(generateSku('Espresso'));
    setFormCategory('Espresso');
    setFormCost('320');
    setFormPrice('950');
    setFormStock('24');
    setFormIsDrink(true);
    setIsAddOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditing(product);
    setFormName(product.name);
    setFormSubtitle(product.subtitle ?? '');
    setFormSku(product.sku);
    setFormCategory(product.category);
    setFormCost(String(product.costPrice));
    setFormPrice(String(product.price));
    setFormStock(String(product.stock));
    setFormIsDrink(Boolean(product.isDrink));
    setIsAddOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const name = formName.trim();
    if (!name) return;

    const costPrice = Math.max(0, Number(formCost) || 0);
    const price = Math.max(0, Number(formPrice) || 0);
    const stock = Math.max(0, Math.round(Number(formStock) || 0));
    const sku = formSku.trim() || generateSku(formCategory);
    const payload = {
      name,
      subtitle: formSubtitle.trim() || undefined,
      sku,
      category: formCategory,
      costPrice,
      price,
      stock,
      isDrink: formIsDrink,
      fallbackKind: categoryToFallback(formCategory),
    };

    if (editing) {
      updateProduct(editing.id, payload);
    } else {
      addProduct(payload);
    }
    setIsAddOpen(false);
  };

  const marginValue = (Number(formPrice) || 0) - (Number(formCost) || 0);
  const marginPct =
    (Number(formPrice) || 0) > 0
      ? Math.round((marginValue / Number(formPrice)) * 100)
      : 0;

  return (
    <div className="px-4 sm:px-7 lg:px-10 py-6 lg:py-9 max-w-[1380px] mx-auto pb-28">
      {/* Editorial Header */}
      <header className="mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-[10.5px] font-medium uppercase tracking-[0.26em] text-accent mb-2">
            {STORE_INFO.name} · {counts.total} Menu Items
          </div>
          <h1 className="font-editorial text-[36px] sm:text-[44px] leading-[1.02] tracking-[-0.015em] text-cream font-normal">
            <span className="reveal-mask">
              <span className="reveal-line">Menu &amp; Stock</span>
            </span>
          </h1>
          <p className="text-[13px] text-text-muted mt-2 tabular-nums">
            {counts.low > 0 ? (
              <>
                <span className="text-accent-soft font-medium">
                  {counts.low} low-stock
                </span>{' '}
                {counts.out > 0 && (
                  <>
                    ·{' '}
                    <span className="text-status-err font-medium">
                      {counts.out} sold out
                    </span>{' '}
                  </>
                )}
                items need bar replenishment.
              </>
            ) : (
              'Every espresso blend, cold pour, and pastry is well stocked.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="self-start sm:self-auto h-11 px-6 rounded-full rubelle-pill-primary text-[12.5px] font-semibold tracking-[0.04em] flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Menu Item
        </button>
      </header>

      {/* Filters */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center gap-3">
        <div className="relative flex-1 max-w-[400px]">
          <Search className="w-4 h-4 text-text-dim absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu, SKU, or category..."
            className="w-full h-11 rounded-full velvet-field pl-10 pr-4 text-[13px]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {STATUS_FILTERS.map((s) => {
            const active = statusFilter === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s)}
                className={cn(
                  'h-9 px-4 rounded-full text-[12px] font-medium tracking-[0.03em] whitespace-nowrap shrink-0',
                  active ? 'rubelle-tab-active' : 'rubelle-tab-idle'
                )}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Data Table */}
      <div className="hidden md:block velvet-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-velvet text-[10.5px] uppercase tracking-[0.18em] text-text-dim">
                <th className="py-3.5 pl-5 pr-3 font-medium">Item</th>
                <th className="py-3.5 px-3 font-medium">SKU</th>
                <th className="py-3.5 px-3 font-medium">Category</th>
                <th className="py-3.5 px-3 font-medium text-right">Cost</th>
                <th className="py-3.5 px-3 font-medium text-right">Price</th>
                <th className="py-3.5 px-3 font-medium">Stock</th>
                <th className="py-3.5 pl-3 pr-5 font-medium text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-velvet/55">
              {filtered.map((item) => {
                const status = getStockStatus(item.stock);
                return (
                  <tr
                    key={item.id}
                    className="group hover:bg-stage-mid/25 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl overflow-hidden border border-border-velvet shrink-0">
                          <ProductVisual
                            src={item.image}
                            alt={item.name}
                            fallbackKind={item.fallbackKind}
                            sizes="44px"
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-cream truncate">
                            {item.name}
                          </div>
                          <div className="text-[11.5px] text-text-dim truncate">
                            {item.subtitle || (item.isDrink ? 'Drink' : 'Food')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono text-[12px] text-text-muted tabular-nums">
                      {item.sku}
                    </td>
                    <td className="py-3.5 px-3 text-[12.5px] text-text-muted">
                      {item.category}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-[12.5px] text-text-dim tabular-nums">
                      {formatLKR(item.costPrice)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-[13px] font-medium text-cream tabular-nums">
                      {formatLKR(item.price)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border tabular-nums',
                          status === 'In Stock' &&
                            'text-status-ok bg-status-ok-bg border-status-ok-border',
                          status === 'Low Stock' &&
                            'text-status-warn bg-status-warn-bg border-status-warn-border',
                          status === 'Out of Stock' &&
                            'text-status-err bg-status-err-bg border-status-err-border'
                        )}
                      >
                        {item.stock} · {status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setRestockTarget(item);
                            setRestockQty(25);
                          }}
                          title="Restock"
                          aria-label={`Restock ${item.name}`}
                          className="h-8 px-3 rounded-full border border-border-velvet text-[11.5px] font-medium text-cream hover:bg-cream hover:text-text-dark hover:border-cream transition-colors flex items-center gap-1.5"
                        >
                          <PackagePlus className="w-3.5 h-3.5" />
                          Restock
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Edit"
                          aria-label={`Edit ${item.name}`}
                          className="w-8 h-8 rounded-full border border-border-velvet text-text-muted hover:text-cream hover:border-accent flex items-center justify-center transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-[13px] text-text-dim"
                  >
                    No menu items match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filtered.map((item) => {
          const status = getStockStatus(item.stock);
          return (
            <div key={item.id} className="velvet-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-border-velvet shrink-0">
                  <ProductVisual
                    src={item.image}
                    alt={item.name}
                    fallbackKind={item.fallbackKind}
                    sizes="48px"
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-medium text-cream truncate">
                    {item.name}
                  </div>
                  <div className="font-mono text-[11px] text-text-dim">
                    {item.sku} · {item.category}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[13.5px] font-semibold text-cream tabular-nums">
                    {formatLKR(item.price)}
                  </div>
                  <div
                    className={cn(
                      'text-[11px] font-medium tabular-nums',
                      status === 'In Stock' && 'text-status-ok',
                      status === 'Low Stock' && 'text-status-warn',
                      status === 'Out of Stock' && 'text-status-err'
                    )}
                  >
                    {item.stock} left
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRestockTarget(item);
                    setRestockQty(25);
                  }}
                  className="flex-1 h-9 rounded-full rubelle-pill-outline text-[12px] font-medium flex items-center justify-center gap-1.5"
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  Restock
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="h-9 px-4 rounded-full border border-border-velvet text-[12px] text-cream hover:border-accent flex items-center justify-center gap-1.5"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddOpen(false)}
              className="absolute inset-0 bg-[#0D0303]/80 backdrop-blur-md"
            />
            <motion.form
              onSubmit={handleSave}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              className="relative z-10 w-full max-w-[480px] velvet-card rounded-2xl overflow-hidden max-h-[92vh] flex flex-col"
            >
              <div className="px-6 py-4 border-b border-border-velvet flex items-center justify-between">
                <h2 className="font-editorial text-[24px] text-cream">
                  {editing ? 'Edit Menu Item' : 'New Menu Item'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  aria-label="Close"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-cream"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-4 overflow-y-auto">
                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-text-muted block">
                    Item Name
                  </span>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Pistachio Cortado"
                    className="w-full h-10 rounded-full velvet-field px-4 text-[13px]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-text-muted block">
                    Tasting Note / Subtitle
                  </span>
                  <input
                    type="text"
                    value={formSubtitle}
                    onChange={(e) => setFormSubtitle(e.target.value)}
                    placeholder="e.g. Roasted pistachio · double ristretto"
                    className="w-full h-10 rounded-full velvet-field px-4 text-[13px]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-text-muted block">
                      Category
                    </span>
                    <select
                      value={formCategory}
                      onChange={(e) => {
                        const cat = e.target.value as ProductCategory;
                        setFormCategory(cat);
                        setFormIsDrink(cat === 'Espresso' || cat === 'Cold Bar');
                      }}
                      className="w-full h-10 rounded-full velvet-field px-4 text-[13px]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-text-muted block">
                      SKU Code
                    </span>
                    <input
                      type="text"
                      value={formSku}
                      onChange={(e) => setFormSku(e.target.value)}
                      className="w-full h-10 rounded-full velvet-field px-4 font-mono text-[13px]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <label className="block space-y-1.5">
                    <span className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted block">
                      Cost (Rs.)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={formCost}
                      onChange={(e) => setFormCost(e.target.value)}
                      className="w-full h-10 rounded-full velvet-field px-3.5 font-mono text-[13px] tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted block">
                      Price (Rs.)
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full h-10 rounded-full velvet-field px-3.5 font-mono text-[13px] tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-[10.5px] uppercase tracking-[0.14em] text-text-muted block">
                      Stock Qty
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={formStock}
                      onChange={(e) => setFormStock(e.target.value)}
                      className="w-full h-10 rounded-full velvet-field px-3.5 font-mono text-[13px] tabular-nums"
                    />
                  </label>
                </div>

                <div className="flex items-center justify-between rounded-xl velvet-well px-4 py-3 text-[12px]">
                  <label className="flex items-center gap-2.5 cursor-pointer text-cream">
                    <input
                      type="checkbox"
                      checked={formIsDrink}
                      onChange={(e) => setFormIsDrink(e.target.checked)}
                      className="accent-[#D28A6A] w-4 h-4 rounded"
                    />
                    <span>Enable Size &amp; Oat Milk modifiers</span>
                  </label>
                  <span className="font-mono text-accent-soft tabular-nums">
                    {marginPct}% margin
                  </span>
                </div>
              </div>

              <div className="px-6 py-4 border-t border-border-velvet flex items-center justify-between gap-2.5">
                {editing ? (
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(editing.id);
                      setIsAddOpen(false);
                    }}
                    className="h-10 px-4 rounded-full border border-status-err-border text-status-err hover:bg-status-err-bg text-[12px] font-medium flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="h-10 px-5 rounded-full rubelle-pill-outline text-[12px] font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-10 px-6 rounded-full rubelle-pill-primary text-[12.5px] font-semibold"
                  >
                    {editing ? 'Save Changes' : 'Add Item'}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Restock Modal */}
      <AnimatePresence>
        {restockTarget && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRestockTarget(null)}
              className="absolute inset-0 bg-[#0D0303]/80 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              className="relative z-10 w-full max-w-[380px] velvet-card rounded-2xl p-6 space-y-5"
            >
              <div>
                <h2 className="font-editorial text-[24px] text-cream leading-tight">
                  Restock Bar Item
                </h2>
                <p className="text-[12.5px] text-text-muted mt-1">
                  {restockTarget.name} · currently{' '}
                  <span className="text-cream font-medium tabular-nums">
                    {restockTarget.stock}
                  </span>{' '}
                  in stock
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[10, 25, 50].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRestockQty(preset)}
                    className={cn(
                      'h-10 rounded-full text-[13px] font-semibold tabular-nums border transition-all',
                      restockQty === preset
                        ? 'bg-cream text-text-dark border-cream'
                        : 'border-border-velvet text-cream hover:border-accent'
                    )}
                  >
                    +{preset}
                  </button>
                ))}
              </div>

              <label className="block space-y-1.5">
                <span className="text-[11px] uppercase tracking-[0.16em] text-text-muted block">
                  Custom Quantity
                </span>
                <input
                  type="number"
                  min={1}
                  value={restockQty}
                  onChange={(e) =>
                    setRestockQty(Math.max(1, Number(e.target.value) || 0))
                  }
                  className="w-full h-11 rounded-full velvet-field px-4 font-mono text-[14px] tabular-nums"
                />
              </label>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setRestockTarget(null)}
                  className="h-11 px-5 rounded-full rubelle-pill-outline text-[12.5px] font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    restockProduct(restockTarget.id, restockQty);
                    setRestockTarget(null);
                  }}
                  className="flex-1 h-11 rounded-full rubelle-pill-primary text-[12.5px] font-semibold"
                >
                  Add +{restockQty} Stock
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
