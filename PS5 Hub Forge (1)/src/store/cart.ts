import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Currency, Price, WarrantyCategory } from "@/data/catalog";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: Price;
  quantity: number;
  variant?: string;
  category: WarrantyCategory;
  format?: "Disc" | "Digital";
}

interface CartState {
  items: CartItem[];
  currency: Currency;
  coupon: string | null;
  setCurrency: (c: Currency) => void;
  add: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
  remove: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  applyCoupon: (code: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      currency: "NGN",
      coupon: null,
      setCurrency: (c) => set({ currency: c }),
      add: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.id === item.id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === item.id ? { ...i, quantity: i.quantity + (item.quantity ?? 1) } : i,
              ),
            };
          }
          return { items: [...state.items, { ...item, quantity: item.quantity ?? 1 }] };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQty: (id, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.id === id ? { ...i, quantity: Math.max(1, qty) } : i))
            .filter((i) => i.quantity > 0),
        })),
      applyCoupon: (code) => set({ coupon: code.trim() || null }),
      clear: () => set({ items: [], coupon: null }),
    }),
    { name: "ps5hub-cart" },
  ),
);
