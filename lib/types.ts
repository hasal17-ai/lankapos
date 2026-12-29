export type ProductCategory = 'Espresso' | 'Cold Bar' | 'Bakery' | 'Beans';

export type PaymentMethod = 'Cash' | 'Card' | 'QR Pay';

export type OrderType = 'Dine-In' | 'Takeaway';

export type DrinkSize = 'Regular' | 'Large';

export type MilkOption = 'Dairy' | 'Oat';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export type ProductFallbackKind = 'espresso' | 'cold' | 'bakery' | 'beans' | 'default';

export interface BaristaProfile {
  id: string;
  name: string;
  role: string;
  initials: string;
  email: string;
  pin: string;
  register: string;
}

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  sku: string;
  category: ProductCategory;
  costPrice: number;
  price: number;
  stock: number;
  image?: string;
  isDrink?: boolean;
  fallbackKind?: ProductFallbackKind;
}

export interface CartItem {
  lineId: string;
  productId: string;
  name: string;
  basePrice: number;
  price: number;
  costPrice: number;
  qty: number;
  isDrink?: boolean;
  size?: DrinkSize;
  milk?: MilkOption;
}

export interface SaleReceiptItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
  costPrice: number;
  lineTotal: number;
  modifierLabel?: string;
}

export interface SaleReceipt {
  id: string;
  billNumber: string; // e.g. #CAF-2042
  date: string; // YYYY-MM-DD
  time: string; // e.g. 10:42 AM
  orderType: OrderType;
  tableOrGuest: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  items: SaleReceiptItem[];
  subtotal: number;
  discount: number;
  total: number;
  amountReceived: number;
  change: number;
  totalCost: number;
}

export interface DailyTrendPoint {
  day: string;
  revenue: number;
  isToday?: boolean;
}

export interface TopItemBaseline {
  productId: string;
  name: string;
  units: number;
  revenue: number;
}

export const LARGE_UPCHARGE = 180;
export const OAT_MILK_UPCHARGE = 220;

export function computeDrinkUnitPrice(
  basePrice: number,
  isDrink?: boolean,
  size: DrinkSize = 'Regular',
  milk: MilkOption = 'Dairy'
): number {
  if (!isDrink) return basePrice;
  let total = basePrice;
  if (size === 'Large') total += LARGE_UPCHARGE;
  if (milk === 'Oat') total += OAT_MILK_UPCHARGE;
  return total;
}

export function formatModifierLabel(size?: DrinkSize, milk?: MilkOption): string {
  const parts: string[] = [];
  if (size === 'Large') parts.push('Large');
  if (milk === 'Oat') parts.push('Oat Milk');
  return parts.join(' · ');
}

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return 'Out of Stock';
  if (stock <= 10) return 'Low Stock';
  return 'In Stock';
}

export function formatLKR(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString('en-LK')}`;
}

export function formatPlainLKR(value: number): string {
  return value.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return phone;
}
