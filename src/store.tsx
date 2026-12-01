import type { CheckoutSession } from '@qasimha/react-sdk';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export interface Product {
  id: string;
  sku: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  price: number;
  image: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface Customer {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  city: string;
  line1: string;
}

export interface ConfirmedOrder {
  id: string;
  orderReferenceId: string | null;
  status: string;
  paid: boolean;
  totalAmount: number | null;
  instalments: number | null;
}

export const SHIPPING = 25;
const CART_KEY = 'demo-store-cart';

function loadCart(): CartLine[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
    return Array.isArray(raw)
      ? raw.filter((l) => typeof l?.productId === 'string' && Number.isInteger(l?.quantity))
      : [];
  } catch {
    return [];
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.message ?? `${init?.method ?? 'GET'} ${path} failed: ${response.status}`);
  return body as T;
}

interface Store {
  products: Product[];
  mode: 'mock' | 'live' | undefined;
  cart: CartLine[];
  count: number;
  lines: Array<CartLine & { product: Product }>;
  subtotal: number;
  total: number;
  add: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  /** Asks the store backend to create the Qasimha session. The browser sends ids, never prices. */
  createSession: (customer: Customer, language: string) => Promise<CheckoutSession & { orderReferenceId: string }>;
  /** The store backend reads the order with the secret key (orders.get) — the only proof of payment. */
  confirm: (orderId: string) => Promise<ConfirmedOrder>;
}

const StoreContext = createContext<Store | null>(null);

/** Demo store state. The cart survives the redirect to the hosted checkout through localStorage. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [mode, setMode] = useState<'mock' | 'live'>();
  const [cart, setCart] = useState<CartLine[]>(loadCart);

  useEffect(() => {
    api<{ products: Product[] }>('/api/products').then((r) => setProducts(r.products), () => undefined);
    api<{ mode: 'mock' | 'live' }>('/api/demo/info').then((r) => setMode(r.mode), () => undefined);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Private mode: the cart lasts for this page only.
    }
  }, [cart]);

  const add = useCallback((productId: string) => {
    setCart((lines) => {
      const existing = lines.find((l) => l.productId === productId);
      return existing
        ? lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, l.quantity + 1) } : l))
        : [...lines, { productId, quantity: 1 }];
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number) => {
    setCart((lines) =>
      quantity <= 0
        ? lines.filter((l) => l.productId !== productId)
        : lines.map((l) => (l.productId === productId ? { ...l, quantity: Math.min(10, quantity) } : l)),
    );
  }, []);

  const clear = useCallback(() => setCart([]), []);

  const createSession = useCallback(
    (customer: Customer, language: string) =>
      api<CheckoutSession & { orderReferenceId: string }>('/api/checkout', {
        method: 'POST',
        body: JSON.stringify({ items: cart, customer, language }),
      }),
    [cart],
  );

  const confirm = useCallback(
    (orderId: string) => api<ConfirmedOrder>(`/api/orders/${encodeURIComponent(orderId)}`),
    [],
  );

  const value = useMemo<Store>(() => {
    const lines = cart
      .map((line) => ({ ...line, product: products.find((p) => p.id === line.productId) }))
      .filter((line): line is CartLine & { product: Product } => !!line.product);
    const subtotal = lines.reduce((sum, l) => sum + Math.round(l.product.price * 100) * l.quantity, 0) / 100;
    const total = lines.length ? (Math.round(subtotal * 100) + SHIPPING * 100) / 100 : 0;
    const count = cart.reduce((sum, line) => sum + line.quantity, 0);
    return { products, mode, cart, count, lines, subtotal, total, add, setQuantity, clear, createSession, confirm };
  }, [products, mode, cart, add, setQuantity, clear, createSession, confirm]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore outside <StoreProvider>');
  return store;
}
