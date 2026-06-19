import jsPDF from "jspdf";
import type { OrderRecord, PaymentMethod, PaymentStatus } from "@/store/order";
import type { Currency, Price } from "@/data/catalog";
import { formatPrice } from "@/lib/currency";

// ============================================================================
// DEMO PAYMENT SERVICE
// This is a fully simulated payment system. No real banking, card networks,
// or payment processors are contacted. All responses are generated locally.
// ============================================================================

export const DEMO_BANK = {
  bankName: "Demo Bank",
  accountName: "PS5 Hub Demo Account",
  accountNumber: "0000000000",
} as const;

export const DEMO_CARDS = {
  success: "4242424242424242",
  failed: "4000000000000002",
  insufficient: "4000000000009995",
} as const;

export interface PaymentResult {
  status: PaymentStatus;
  transactionRef: string;
  message: string;
}

const year = new Date().getFullYear();
const pad = (n: number, w = 6) => String(n).padStart(w, "0");
const rand = (w = 6) => Math.floor(Math.random() * 10 ** w);

export function generateTransactionRef(): string {
  return `TXN-${year}-${pad(rand(6))}`;
}

export function generateOrderNumber(): string {
  return `ORD-${year}-${pad(rand(4), 4)}`;
}

export function generateUssdCode(): string {
  return `*999*${pad(rand(5), 5)}#`;
}

function delay(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

const normalizeCard = (n: string) => n.replace(/\s+/g, "");

export async function simulateBankTransfer(): Promise<PaymentResult> {
  await delay(3000);
  return {
    status: "success",
    transactionRef: generateTransactionRef(),
    message: "Bank transfer verified successfully.",
  };
}

export async function simulateCardPayment(cardNumber: string): Promise<PaymentResult> {
  await delay(2500);
  const card = normalizeCard(cardNumber);
  if (card === DEMO_CARDS.failed) {
    return { status: "failed", transactionRef: generateTransactionRef(), message: "Card declined by issuer." };
  }
  if (card === DEMO_CARDS.insufficient) {
    return { status: "failed", transactionRef: generateTransactionRef(), message: "Insufficient funds." };
  }
  if (card === DEMO_CARDS.success) {
    return { status: "success", transactionRef: generateTransactionRef(), message: "Payment authorized." };
  }
  // Unknown card → pending (awaiting demo confirmation)
  return { status: "pending", transactionRef: generateTransactionRef(), message: "Awaiting issuer confirmation." };
}

export async function simulateUssdPayment(): Promise<PaymentResult> {
  await delay(2000);
  return {
    status: "success",
    transactionRef: generateTransactionRef(),
    message: "USSD payment confirmed.",
  };
}

export async function refreshPaymentStatus(method: PaymentMethod): Promise<PaymentResult> {
  await delay(1500);
  // Demo: pending always resolves to success after manual refresh
  return {
    status: "success",
    transactionRef: generateTransactionRef(),
    message: `${method.toUpperCase()} payment confirmed.`,
  };
}

// ============================================================================
// DEMO RECEIPT PDF
// ============================================================================
export function downloadReceiptPdf(order: OrderRecord) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();

  // Watermark (diagonal)
  doc.saveGraphicsState();
  // @ts-expect-error jsPDF GState typings are loose
  doc.setGState(new doc.GState({ opacity: 0.08 }));
  doc.setFont("helvetica", "bold");
  doc.setFontSize(54);
  doc.setTextColor(0, 102, 255);
  doc.text("DEMO RECEIPT - NOT A REAL PAYMENT", W / 2, H / 2, {
    align: "center",
    angle: 30,
  });
  doc.restoreGraphicsState();

  // Header
  doc.setTextColor(10, 10, 10);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("PS5 HUB", 40, 60);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(110, 110, 110);
  doc.text("Demo Payment Receipt", 40, 78);

  doc.setDrawColor(0, 102, 255);
  doc.setLineWidth(1.5);
  doc.line(40, 92, W - 40, 92);

  // Meta block
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  const metaY = 120;
  const meta: [string, string][] = [
    ["Order Number", order.orderId],
    ["Transaction Reference", order.transactionRef],
    ["Date", new Date(order.paidAt).toLocaleString()],
    ["Payment Method", methodLabel(order.method)],
    ["Status", order.status.toUpperCase()],
    ["Customer", order.customer.fullName],
    ["Email", order.customer.email],
  ];
  meta.forEach(([k, v], i) => {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(120, 120, 120);
    doc.text(k, 40, metaY + i * 18);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 20, 20);
    doc.text(v, 200, metaY + i * 18);
  });

  // Items table
  let y = metaY + meta.length * 18 + 24;
  doc.setDrawColor(220, 220, 220);
  doc.line(40, y, W - 40, y);
  y += 18;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text("ITEM", 40, y);
  doc.text("QTY", W - 200, y, { align: "right" });
  doc.text("AMOUNT", W - 40, y, { align: "right" });
  y += 14;
  doc.line(40, y, W - 40, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setTextColor(20, 20, 20);
  order.items.forEach((it) => {
    const lineTotal: Price = {
      NGN: it.price.NGN * it.quantity,
      USD: it.price.USD * it.quantity,
      GBP: it.price.GBP * it.quantity,
    };
    doc.text(truncate(it.name, 50), 40, y);
    doc.text(String(it.quantity), W - 200, y, { align: "right" });
    doc.text(formatPrice(lineTotal, order.currency), W - 40, y, { align: "right" });
    y += 18;
  });

  y += 8;
  doc.line(40, y, W - 40, y);
  y += 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Amount Paid", 40, y);
  doc.setTextColor(0, 102, 255);
  doc.text(formatPrice(order.total, order.currency), W - 40, y, { align: "right" });

  // Footer
  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.setTextColor(150, 150, 150);
  doc.text(
    "This receipt is generated for demonstration purposes only. No funds were transferred.",
    W / 2,
    H - 40,
    { align: "center" },
  );

  doc.save(`PS5Hub-Receipt-${order.orderId}.pdf`);
}

function truncate(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

export function methodLabel(m: PaymentMethod): string {
  return m === "bank" ? "Demo Bank Transfer" : m === "card" ? "Demo Card Payment" : "Demo USSD";
}

export function formatCurrency(price: Price, currency: Currency) {
  return formatPrice(price, currency);
}
