import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CartLine } from "../types";
import { useCatalog } from "./CatalogContext";

interface CartContextValue {
  lines: CartLine[];
  addItem: (productId: string, variantId: string, quantity?: number) => void;
  removeItem: (productId: string, variantId: string) => void;
  updateQuantity: (productId: string, variantId: string, quantity: number) => void;
  clear: () => void;
  itemCount: number;
  subtotal: number;
}

const STORAGE_KEY = "luccell-cart";

const CartContext = createContext<CartContextValue | null>(null);

function readInitialLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readInitialLines);
  const { products } = useCatalog();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  function addItem(productId: string, variantId: string, quantity = 1) {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === productId && l.variantId === variantId);
      if (existing) {
        return prev.map((l) =>
          l.productId === productId && l.variantId === variantId
            ? { ...l, quantity: l.quantity + quantity }
            : l
        );
      }
      return [...prev, { productId, variantId, quantity }];
    });
  }

  function removeItem(productId: string, variantId: string) {
    setLines((prev) => prev.filter((l) => !(l.productId === productId && l.variantId === variantId)));
  }

  function updateQuantity(productId: string, variantId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId, variantId);
      return;
    }
    setLines((prev) =>
      prev.map((l) => (l.productId === productId && l.variantId === variantId ? { ...l, quantity } : l))
    );
  }

  function clear() {
    setLines([]);
  }

  const itemCount = useMemo(() => lines.reduce((sum, l) => sum + l.quantity, 0), [lines]);

  const subtotal = useMemo(() => {
    return lines.reduce((sum, l) => {
      const product = products.find((p) => p.id === l.productId);
      return product ? sum + product.price * l.quantity : sum;
    }, 0);
  }, [lines, products]);

  const value: CartContextValue = { lines, addItem, removeItem, updateQuantity, clear, itemCount, subtotal };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
