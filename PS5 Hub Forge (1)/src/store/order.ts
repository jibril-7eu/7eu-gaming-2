import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/store/cart";
import type { Currency, Price } from "@/data/catalog";

export type PaymentMethod = "bank" | "card" | "ussd";
export type PaymentStatus = "success" | "pending" | "failed";

export interface OrderRecord {
  orderId: string;
  transactionRef: string;
  status: PaymentStatus;
  method: PaymentMethod;
  paidAt: string;
  currency: Currency;
  total: Price;
  items: CartItem[];
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    state: string;
    country: string;
  };
}

interface OrderState {
  last: OrderRecord | null;
  setOrder: (o: OrderRecord) => void;
  updateStatus: (status: PaymentStatus) => void;
  clear: () => void;
}

export const useOrder = create<OrderState>()(
  persist(
    (set) => ({
      last: null,
      setOrder: (o) => set({ last: o }),
      updateStatus: (status) =>
        set((s) => (s.last ? { last: { ...s.last, status } } : s)),
      clear: () => set({ last: null }),
    }),
    { name: "ps5hub-order" },
  ),
);
