'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  BARISTA_PROFILES,
  INITIAL_CART,
  INITIAL_PRODUCTS,
  INITIAL_SALES,
  STORE_INFO,
} from './seed-data';
import {
  computeDrinkUnitPrice,
  formatModifierLabel,
  type BaristaProfile,
  type CartItem,
  type DrinkSize,
  type MilkOption,
  type OrderType,
  type PaymentMethod,
  type Product,
  type SaleReceipt,
} from './types';

const STORAGE_KEY = 'velvet_roast_pos_v1';
const SESSION_KEY = 'velvet_roast_session_v1';

interface PersistedState {
  products: Product[];
  sales: SaleReceipt[];
  nextInvoiceNumber: number;
  sessionNewSales: SaleReceipt[];
}

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'warning' | 'error';
}

interface CompleteSaleOptions {
  customerPhone?: string;
}

interface POSContextValue {
  products: Product[];
  sales: SaleReceipt[];
  sessionNewSales: SaleReceipt[];
  cart: CartItem[];
  discount: number;
  received: number;
  paymentMethod: PaymentMethod;
  orderType: OrderType;
  tableOrGuest: string;
  nextInvoiceNumber: number;
  toast: ToastState | null;
  hydrated: boolean;
  addToCart: (product: Product) => boolean;
  addBySku: (sku: string) => Product | null;
  updateCartQty: (lineId: string, delta: number) => void;
  updateCartModifier: (
    lineId: string,
    patch: { size?: DrinkSize; milk?: MilkOption }
  ) => void;
  removeFromCart: (lineId: string) => void;
  clearCart: () => void;
  setDiscount: (value: number) => void;
  setReceived: (value: number) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setOrderType: (type: OrderType) => void;
  setTableOrGuest: (value: string) => void;
  completeSale: (options?: CompleteSaleOptions) => SaleReceipt | null;
  addProduct: (input: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id'>>) => void;
  restockProduct: (id: string, addQty: number) => void;
  deleteProduct: (id: string) => void;
  showToast: (message: string, tone?: ToastState['tone']) => void;
  dismissToast: () => void;
  isAuthenticated: boolean;
  activeBarista: BaristaProfile;
  loginByPin: (pin: string, baristaId?: string) => BaristaProfile | null;
  loginByCredentials: (email: string, password: string) => BaristaProfile | null;
  loginAsBarista: (barista: BaristaProfile) => void;
  logout: () => void;
}

const POSContext = createContext<POSContextValue | null>(null);

export function POSProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [sales, setSales] = useState<SaleReceipt[]>(INITIAL_SALES);
  const [sessionNewSales, setSessionNewSales] = useState<SaleReceipt[]>([]);
  const [cart, setCart] = useState<CartItem[]>(INITIAL_CART);
  const [discount, setDiscountState] = useState<number>(0);
  const [received, setReceivedState] = useState<number>(4000);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Card');
  const [orderType, setOrderType] = useState<OrderType>('Dine-In');
  const [tableOrGuest, setTableOrGuest] = useState<string>('Table 05');
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState<number>(2043);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeBarista, setActiveBarista] = useState<BaristaProfile>(
    BARISTA_PROFILES[0]
  );
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          if (Array.isArray(parsed.products) && parsed.products.length > 0) {
            setProducts(parsed.products);
          }
          if (Array.isArray(parsed.sales) && parsed.sales.length > 0) {
            setSales(parsed.sales);
          }
          if (Array.isArray(parsed.sessionNewSales)) {
            setSessionNewSales(parsed.sessionNewSales);
          }
          if (
            typeof parsed.nextInvoiceNumber === 'number' &&
            parsed.nextInvoiceNumber >= 2043
          ) {
            setNextInvoiceNumber(parsed.nextInvoiceNumber);
          }
        }
        const savedSession = window.localStorage.getItem(SESSION_KEY);
        if (savedSession) {
          const parsedSession = JSON.parse(savedSession) as {
            authenticated?: boolean;
            baristaId?: string;
          };
          const matched = BARISTA_PROFILES.find(
            (b) => b.id === parsedSession.baristaId
          );
          if (matched) setActiveBarista(matched);
          if (parsedSession.authenticated) setIsAuthenticated(true);
        }
      } catch {
        // Ignore corrupt local storage entries and stick with seed state
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: PersistedState = {
        products,
        sales,
        nextInvoiceNumber,
        sessionNewSales,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [products, sales, nextInvoiceNumber, sessionNewSales, hydrated]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string, tone: ToastState['tone'] = 'success') => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      const id = Date.now();
      setToast({ id, message, tone });
      toastTimerRef.current = setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 2800);
    },
    []
  );

  const addToCart = useCallback(
    (product: Product): boolean => {
      if (product.stock <= 0) {
        showToast(`${product.name} is sold out`, 'warning');
        return false;
      }
      let added = true;
      setCart((prev) => {
        const currentTotalForProduct = prev
          .filter((i) => i.productId === product.id)
          .reduce((sum, i) => sum + i.qty, 0);

        if (currentTotalForProduct >= product.stock) {
          added = false;
          return prev;
        }

        const existing = prev.find((item) => item.lineId === product.id);
        if (existing) {
          return prev.map((item) =>
            item.lineId === product.id
              ? {
                  ...item,
                  qty: item.qty + 1,
                  basePrice: product.price,
                  price: computeDrinkUnitPrice(
                    product.price,
                    product.isDrink,
                    item.size,
                    item.milk
                  ),
                  costPrice: product.costPrice,
                }
              : item
          );
        }
        return [
          ...prev,
          {
            lineId: product.id,
            productId: product.id,
            name: product.name,
            basePrice: product.price,
            price: product.price,
            costPrice: product.costPrice,
            qty: 1,
            isDrink: product.isDrink,
            size: product.isDrink ? 'Regular' : undefined,
            milk: product.isDrink ? 'Dairy' : undefined,
          },
        ];
      });
      if (!added) {
        showToast(`Only ${product.stock} left for ${product.name}`, 'warning');
      }
      return added;
    },
    [showToast]
  );

  const addBySku = useCallback(
    (sku: string): Product | null => {
      const normalized = sku.trim().toLowerCase();
      if (!normalized) return null;
      const match = products.find(
        (p) =>
          p.sku.toLowerCase() === normalized ||
          p.name.toLowerCase().includes(normalized)
      );
      if (!match) {
        showToast(`No menu item found for "${sku.trim()}"`, 'error');
        return null;
      }
      const ok = addToCart(match);
      if (ok) {
        showToast(`Added ${match.name}`);
      }
      return match;
    },
    [products, addToCart, showToast]
  );

  const updateCartQty = useCallback(
    (lineId: string, delta: number) => {
      setCart((prev) => {
        const target = prev.find((i) => i.lineId === lineId);
        if (!target) return prev;
        const product = products.find((p) => p.id === target.productId);
        if (product && delta > 0) {
          const totalQty = prev
            .filter((i) => i.productId === target.productId)
            .reduce((sum, i) => sum + i.qty, 0);
          if (totalQty >= product.stock) {
            showToast(`Only ${product.stock} left in stock`, 'warning');
            return prev;
          }
        }
        return prev
          .map((item) =>
            item.lineId === lineId ? { ...item, qty: item.qty + delta } : item
          )
          .filter((item) => item.qty > 0);
      });
    },
    [products, showToast]
  );

  const updateCartModifier = useCallback(
    (lineId: string, patch: { size?: DrinkSize; milk?: MilkOption }) => {
      setCart((prev) =>
        prev.map((item) => {
          if (item.lineId !== lineId || !item.isDrink) return item;
          const nextSize = patch.size ?? item.size ?? 'Regular';
          const nextMilk = patch.milk ?? item.milk ?? 'Dairy';
          return {
            ...item,
            size: nextSize,
            milk: nextMilk,
            price: computeDrinkUnitPrice(item.basePrice, true, nextSize, nextMilk),
          };
        })
      );
    },
    []
  );

  const removeFromCart = useCallback((lineId: string) => {
    setCart((prev) => prev.filter((item) => item.lineId !== lineId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setDiscountState(0);
    setReceivedState(0);
  }, []);

  const setDiscount = useCallback((value: number) => {
    setDiscountState(Number.isFinite(value) && value >= 0 ? value : 0);
  }, []);

  const setReceived = useCallback((value: number) => {
    setReceivedState(Number.isFinite(value) && value >= 0 ? value : 0);
  }, []);

  const completeSale = useCallback(
    (options?: CompleteSaleOptions): SaleReceipt | null => {
      if (cart.length === 0) {
        showToast('Add at least one drink or pastry to bill', 'warning');
        return null;
      }

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const safeDiscount = Math.min(Math.max(0, discount), subtotal);
      const total = Math.max(0, subtotal - safeDiscount);
      const amountReceived =
        paymentMethod === 'Cash'
          ? received > 0
            ? Math.max(received, total)
            : total
          : total;
      const change = Math.max(0, amountReceived - total);
      const totalCost = cart.reduce((sum, item) => sum + item.costPrice * item.qty, 0);

      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      const billNumber = `#CAF-${nextInvoiceNumber}`;
      const newReceipt: SaleReceipt = {
        id: `caf-${nextInvoiceNumber}-${now.getTime()}`,
        billNumber,
        date: STORE_INFO.isoDate,
        time: timeStr,
        orderType,
        tableOrGuest:
          tableOrGuest.trim() || (orderType === 'Dine-In' ? 'Bar Seat' : 'Walk-in'),
        customerPhone: options?.customerPhone?.trim() || '0770000000',
        paymentMethod,
        items: cart.map((item) => {
          const modifierLabel = item.isDrink
            ? formatModifierLabel(item.size, item.milk)
            : '';
          return {
            productId: item.productId,
            name: item.name,
            qty: item.qty,
            unitPrice: item.price,
            costPrice: item.costPrice,
            lineTotal: item.price * item.qty,
            modifierLabel: modifierLabel || undefined,
          };
        }),
        subtotal,
        discount: safeDiscount,
        total,
        amountReceived,
        change,
        totalCost,
      };

      setProducts((prev) =>
        prev.map((prod) => {
          const soldQty = cart
            .filter((c) => c.productId === prod.id)
            .reduce((sum, c) => sum + c.qty, 0);
          if (soldQty === 0) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - soldQty) };
        })
      );

      setSales((prev) => [newReceipt, ...prev]);
      setSessionNewSales((prev) => [newReceipt, ...prev]);
      setNextInvoiceNumber((prev) => prev + 1);
      setCart([]);
      setDiscountState(0);
      setReceivedState(0);
      showToast(`Order ${billNumber} sent to bar`);
      return newReceipt;
    },
    [
      cart,
      discount,
      received,
      paymentMethod,
      orderType,
      tableOrGuest,
      nextInvoiceNumber,
      showToast,
    ]
  );

  const addProduct = useCallback(
    (input: Omit<Product, 'id'>): Product => {
      const created: Product = {
        ...input,
        id: `item-${Date.now()}`,
        isDrink:
          input.isDrink ??
          (input.category === 'Espresso' || input.category === 'Cold Bar'),
        fallbackKind: input.fallbackKind ?? 'default',
      };
      setProducts((prev) => [created, ...prev]);
      showToast(`Added ${created.name} to menu`);
      return created;
    },
    [showToast]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<Product, 'id'>>) => {
      setProducts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      setCart((prev) =>
        prev.map((item) => {
          if (item.productId !== id) return item;
          const nextBase = updates.price ?? item.basePrice;
          return {
            ...item,
            name: updates.name ?? item.name,
            basePrice: nextBase,
            price: computeDrinkUnitPrice(
              nextBase,
              item.isDrink,
              item.size,
              item.milk
            ),
            costPrice: updates.costPrice ?? item.costPrice,
          };
        })
      );
      showToast('Menu item updated');
    },
    [showToast]
  );

  const restockProduct = useCallback(
    (id: string, addQty: number) => {
      if (addQty <= 0) return;
      let targetName = '';
      setProducts((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          targetName = item.name;
          return { ...item, stock: item.stock + addQty };
        })
      );
      if (targetName) {
        showToast(`Restocked ${targetName} (+${addQty})`);
      }
    },
    [showToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setProducts((prev) => prev.filter((item) => item.id !== id));
      setCart((prev) => prev.filter((item) => item.productId !== id));
      showToast('Item removed from menu');
    },
    [showToast]
  );

  const persistSession = useCallback(
    (authenticated: boolean, barista: BaristaProfile) => {
      try {
        window.localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ authenticated, baristaId: barista.id })
        );
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const loginAsBarista = useCallback(
    (barista: BaristaProfile) => {
      setActiveBarista(barista);
      setIsAuthenticated(true);
      persistSession(true, barista);
      showToast(`Signed in as ${barista.name}`);
    },
    [persistSession, showToast]
  );

  const loginByPin = useCallback(
    (pin: string, baristaId?: string): BaristaProfile | null => {
      const cleanPin = pin.trim();
      const target = baristaId
        ? BARISTA_PROFILES.find(
            (b) => b.id === baristaId && b.pin === cleanPin
          )
        : BARISTA_PROFILES.find((b) => b.pin === cleanPin);
      if (!target) return null;
      loginAsBarista(target);
      return target;
    },
    [loginAsBarista]
  );

  const loginByCredentials = useCallback(
    (email: string, password: string): BaristaProfile | null => {
      const normEmail = email.trim().toLowerCase();
      const cleanPass = password.trim();
      if (!normEmail || !cleanPass) return null;
      const match = BARISTA_PROFILES.find(
        (b) => b.email.toLowerCase() === normEmail
      );
      if (match && (cleanPass === match.pin || cleanPass.length >= 4)) {
        loginAsBarista(match);
        return match;
      }
      if (normEmail.includes('@') && cleanPass.length >= 4) {
        const fallbackBarista = BARISTA_PROFILES[0];
        loginAsBarista(fallbackBarista);
        return fallbackBarista;
      }
      return null;
    },
    [loginAsBarista]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    persistSession(false, activeBarista);
    showToast('Register locked');
  }, [activeBarista, persistSession, showToast]);

  return (
    <POSContext.Provider
      value={{
        products,
        sales,
        sessionNewSales,
        cart,
        discount,
        received,
        paymentMethod,
        orderType,
        tableOrGuest,
        nextInvoiceNumber,
        toast,
        hydrated,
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
        addProduct,
        updateProduct,
        restockProduct,
        deleteProduct,
        showToast,
        dismissToast,
        isAuthenticated,
        activeBarista,
        loginByPin,
        loginByCredentials,
        loginAsBarista,
        logout,
      }}
    >
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const ctx = useContext(POSContext);
  if (!ctx) {
    throw new Error('usePOS must be used inside POSProvider');
  }
  return ctx;
}
