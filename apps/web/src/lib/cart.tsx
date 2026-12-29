'use client';
import { priceIn, type Money, type Product } from '@ifyfit/shared';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, ApiError } from './api';
import { usePrefs } from './prefs';

export interface CartLine {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  size: string;
  colour: string;
  image: string;
  price: Money;
  quantity: number;
  stock: number;
}

export const lineFrom = (product: Product, variantId: string, quantity = 1): CartLine => {
  const variant = product.variants.find((v) => v.id === variantId)!;
  return {
    productId: product.id, variantId, slug: product.slug, name: product.name, size: variant.size, colour: variant.colour,
    image: product.images[0] ?? '', price: product.price, quantity, stock: variant.stock,
  };
};

interface Cart {
  lines: CartLine[];
  ready: boolean;
  count: number;
  /** In the shopper's currency. */
  subtotal: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: CartLine) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  clear: () => void;
  /** Refreshes prices and stock from the server so the bag never shows stale totals. */
  sync: () => Promise<void>;
}

const Context = createContext<Cart | null>(null);
const KEY = 'ifyfit.bag.v1';
const clamp = (quantity: number, stock: number) => Math.max(0, Math.min(quantity, stock, 20));

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const { currency } = usePrefs();

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      if (Array.isArray(saved)) setLines(saved);
    } catch {
      // Storage blocked or corrupt: start with an empty bag.
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      // The bag still works for this visit.
    }
  }, [lines, ready]);

  const add = useCallback((line: CartLine) => {
    setLines((current) => {
      const existing = current.find((l) => l.variantId === line.variantId);
      if (!existing) return [...current, { ...line, quantity: clamp(line.quantity, line.stock) }];
      return current.map((l) => (l === existing ? { ...line, quantity: clamp(l.quantity + line.quantity, line.stock) } : l));
    });
    setOpen(true);
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setLines((current) =>
      current
        .map((l) => (l.variantId === variantId ? { ...l, quantity: clamp(quantity, l.stock) } : l))
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const sync = useCallback(async () => {
    const results = await Promise.all(
      lines.map(async (line) => {
        try {
          const product = await api<Product>(`/products/${line.slug}`);
          const variant = product.variants.find((v) => v.id === line.variantId);
          return variant ? lineFrom(product, variant.id, clamp(line.quantity, variant.stock)) : null;
        } catch (error) {
          return error instanceof ApiError && error.status === 404 ? null : line;
        }
      }),
    );
    setLines(results.filter((l): l is CartLine => l !== null && l.quantity > 0));
  }, [lines]);

  const value = useMemo<Cart>(
    () => ({
      lines, ready, open, setOpen, add, setQuantity, clear, sync,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + priceIn(l.price, currency) * l.quantity, 0),
    }),
    [lines, ready, open, add, setQuantity, clear, sync, currency],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useCart() {
  const value = useContext(Context);
  if (!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
