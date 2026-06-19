import type { Currency, Price } from "@/data/catalog";

export const currencySymbols: Record<Currency, string> = {
  NGN: "₦",
  USD: "$",
  GBP: "£",
};

export function formatPrice(price: Price, currency: Currency): string {
  const value = price[currency];
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: currency === "NGN" ? 0 : 2,
    maximumFractionDigits: currency === "NGN" ? 0 : 2,
  }).format(value);
  return `${currencySymbols[currency]}${formatted}`;
}

export function sumPrice(prices: Price[]): Price {
  return prices.reduce(
    (acc, p) => ({ NGN: acc.NGN + p.NGN, USD: acc.USD + p.USD, GBP: acc.GBP + p.GBP }),
    { NGN: 0, USD: 0, GBP: 0 },
  );
}

export function multiplyPrice(price: Price, qty: number): Price {
  return { NGN: price.NGN * qty, USD: price.USD * qty, GBP: price.GBP * qty };
}

export function scalePrice(price: Price, factor: number): Price {
  return {
    NGN: Math.round(price.NGN * factor),
    USD: Math.round(price.USD * factor * 100) / 100,
    GBP: Math.round(price.GBP * factor * 100) / 100,
  };
}
