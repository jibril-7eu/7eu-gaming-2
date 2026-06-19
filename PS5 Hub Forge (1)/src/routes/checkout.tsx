import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import {
  Minus, Plus, Trash2, CreditCard, Building2, Hash, ShieldCheck,
  CheckCircle2, XCircle, Clock, Loader2, Copy, RefreshCw, AlertTriangle,
} from "lucide-react";
import { useCart, type CartItem } from "@/store/cart";
import { useOrder, type PaymentMethod, type PaymentStatus } from "@/store/order";
import {
  DEMO_BANK, DEMO_CARDS,
  generateOrderNumber, generateUssdCode,
  simulateBankTransfer, simulateCardPayment, simulateUssdPayment,
  refreshPaymentStatus, methodLabel,
} from "@/lib/payment";
import { formatPrice, multiplyPrice, sumPrice, scalePrice } from "@/lib/currency";
import type { Currency } from "@/data/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Secure Checkout — PS5 Hub" },
      { name: "description", content: "Complete your PS5 Hub purchase with our demo payment system. Bank transfer, card or USSD." },
      { property: "og:title", content: "Checkout — PS5 Hub" },
      { property: "og:description", content: "Demo payment environment — bank, card or USSD." },
    ],
  }),
  component: CheckoutPage,
});

// ---------- schemas ----------
const customerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name required").max(80),
  email: z.string().trim().email("Valid email required").max(200),
  phone: z.string().trim().min(7, "Phone required").max(20),
  address: z.string().trim().min(5, "Address required").max(200),
  state: z.string().trim().min(2, "State required").max(60),
  country: z.string().trim().min(2, "Country required").max(60),
});
type Customer = z.infer<typeof customerSchema>;

const cardSchema = z.object({
  cardholder: z.string().trim().min(2, "Name required").max(80),
  cardNumber: z.string().trim()
    .regex(/^[\d\s]+$/, "Digits only")
    .refine((v) => v.replace(/\s/g, "").length >= 13 && v.replace(/\s/g, "").length <= 19, "Invalid card length"),
  expiry: z.string().trim().regex(/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/, "MM/YY"),
  cvv: z.string().trim().regex(/^\d{3,4}$/, "3-4 digits"),
});
type CardForm = z.infer<typeof cardSchema>;

// ---------- helpers ----------
function CurrencyPills() {
  const currency = useCart((s) => s.currency);
  const setCurrency = useCart((s) => s.setCurrency);
  const list: Currency[] = ["NGN", "USD", "GBP"];
  return (
    <div className="inline-flex rounded-full glass p-1 text-xs">
      {list.map((c) => (
        <button key={c} onClick={() => setCurrency(c)}
          className={`rounded-full px-3 py-1.5 font-semibold transition ${currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{c}</button>
      ))}
    </div>
  );
}

function CartLine({ item }: { item: CartItem }) {
  const currency = useCart((s) => s.currency);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  return (
    <div className="flex gap-4 rounded-xl glass p-3">
      <img src={item.image} alt={item.name} className="h-20 w-20 rounded-lg object-cover" />
      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-medium leading-tight truncate">{item.name}</h4>
          <button onClick={() => remove(item.id)} className="text-muted-foreground hover:text-destructive shrink-0">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        {item.variant && <p className="text-xs text-muted-foreground">Variant: {item.variant}</p>}
        <div className="mt-auto flex items-center justify-between">
          <div className="inline-flex items-center rounded-full glass">
            <button onClick={() => setQty(item.id, item.quantity - 1)} className="p-1.5 text-muted-foreground hover:text-foreground"><Minus className="h-3.5 w-3.5" /></button>
            <span className="min-w-8 text-center text-sm font-medium">{item.quantity}</span>
            <button onClick={() => setQty(item.id, item.quantity + 1)} className="p-1.5 text-muted-foreground hover:text-foreground"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          <span className="font-semibold text-primary">{formatPrice(multiplyPrice(item.price, item.quantity), currency)}</span>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={highlight ? "text-primary font-medium" : ""}>{value}</span>
    </div>
  );
}

function CopyField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-white/5 px-3 py-2">
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className={`truncate text-sm ${mono ? "font-mono" : ""} font-semibold`}>{value}</p>
      </div>
      <button
        type="button"
        onClick={() => { navigator.clipboard.writeText(value); toast.success(`${label} copied`); }}
        className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-white/5 hover:text-primary"
        aria-label={`Copy ${label}`}
      >
        <Copy className="h-4 w-4" />
      </button>
    </div>
  );
}

// ---------- page ----------
function CheckoutPage() {
  const items = useCart((s) => s.items);
  const currency = useCart((s) => s.currency);
  const coupon = useCart((s) => s.coupon);
  const applyCoupon = useCart((s) => s.applyCoupon);
  const clearCart = useCart((s) => s.clear);
  const setOrder = useOrder((s) => s.setOrder);
  const navigate = useNavigate();

  const [method, setMethod] = useState<PaymentMethod>("bank");
  const [couponInput, setCouponInput] = useState(coupon ?? "");
  const [status, setStatus] = useState<PaymentStatus | "idle" | "processing">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [ussdCode] = useState(() => generateUssdCode());

  const customerForm = useForm<Customer>({
    resolver: zodResolver(customerSchema),
    defaultValues: { fullName: "", email: "", phone: "", address: "", state: "", country: "Nigeria" },
  });

  const cardForm = useForm<CardForm>({
    resolver: zodResolver(cardSchema),
    defaultValues: { cardholder: "", cardNumber: "", expiry: "", cvv: "" },
  });

  const subtotal = useMemo(
    () => sumPrice(items.map((i) => multiplyPrice(i.price, i.quantity))),
    [items],
  );
  const discount = coupon?.toUpperCase() === "PS5HUB10" ? 0.1 : 0;
  const discountAmount = scalePrice(subtotal, discount);
  const afterDiscount = scalePrice(subtotal, 1 - discount);
  const shipping = items.length ? { NGN: 3500, USD: 5, GBP: 4 } : { NGN: 0, USD: 0, GBP: 0 };
  const vat = scalePrice(afterDiscount, 0.075);
  const total = sumPrice([afterDiscount, shipping, vat]);

  async function finalize(customer: Customer, paidStatus: PaymentStatus, ref: string) {
    const orderId = generateOrderNumber();
    const snapshot = items.slice();
    setOrder({
      orderId,
      transactionRef: ref,
      status: paidStatus,
      method,
      paidAt: new Date().toISOString(),
      currency,
      total,
      items: snapshot,
      customer,
    });
    if (paidStatus === "success") {
      clearCart();
      toast.success("Payment successful");
      navigate({ to: "/order-success" });
    }
  }

  async function handlePay() {
    // 1. Validate customer info
    const ok = await customerForm.trigger();
    if (!ok) {
      toast.error("Please complete your details");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    const customer = customerForm.getValues();

    // 2. Method-specific validation
    if (method === "card") {
      const cardOk = await cardForm.trigger();
      if (!cardOk) {
        toast.error("Check your card details");
        return;
      }
    }

    // 3. Simulate
    setStatus("processing");
    setStatusMessage("");
    try {
      let result;
      if (method === "bank") {
        result = await simulateBankTransfer();
      } else if (method === "card") {
        result = await simulateCardPayment(cardForm.getValues().cardNumber);
      } else {
        result = await simulateUssdPayment();
      }
      setStatus(result.status);
      setStatusMessage(result.message);
      if (result.status === "success") {
        await finalize(customer, "success", result.transactionRef);
      } else if (result.status === "pending") {
        // Store as pending order for refresh action
        const orderId = generateOrderNumber();
        setOrder({
          orderId,
          transactionRef: result.transactionRef,
          status: "pending",
          method,
          paidAt: new Date().toISOString(),
          currency,
          total,
          items: items.slice(),
          customer,
        });
      }
    } catch {
      setStatus("failed");
      setStatusMessage("Unexpected demo error.");
    }
  }

  async function handleRefreshStatus() {
    setStatus("processing");
    const res = await refreshPaymentStatus(method);
    setStatus(res.status);
    setStatusMessage(res.message);
    if (res.status === "success") {
      const customer = customerForm.getValues();
      await finalize(customer, "success", res.transactionRef);
    }
  }

  function resetPayment() {
    setStatus("idle");
    setStatusMessage("");
  }

  return (
    <div className="py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-primary">Checkout</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl">Demo Payment</h1>
          <p className="mt-1 text-xs uppercase tracking-[0.25em] text-amber-400/80 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> Demo environment — no real money is moved
          </p>
        </div>
        <CurrencyPills />
      </div>

      {items.length === 0 && status === "idle" ? (
        <div className="mt-12 rounded-2xl glass p-12 text-center">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link to="/" className="mt-4 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
            Browse Accessories
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_400px]">
          <div className="space-y-8">
            {/* Order summary */}
            <section className="rounded-2xl glass p-6">
              <h2 className="font-display text-xl mb-4">Order Summary</h2>
              <div className="space-y-3">
                {items.map((i) => <CartLine key={i.id} item={i} />)}
              </div>
              <div className="mt-4 flex gap-2">
                <Input placeholder="Coupon code (try PS5HUB10)" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
                <Button variant="secondary" onClick={() => { applyCoupon(couponInput); toast.success("Coupon applied"); }}>Apply</Button>
              </div>
            </section>

            {/* Customer */}
            <section className="rounded-2xl glass p-6">
              <h2 className="font-display text-xl mb-4">Customer Information</h2>
              <form className="grid gap-4 sm:grid-cols-2">
                {([
                  { name: "fullName", label: "Full Name", type: "text", full: true },
                  { name: "email", label: "Email", type: "email", full: false },
                  { name: "phone", label: "Phone Number", type: "tel", full: false },
                  { name: "address", label: "Delivery Address", type: "text", full: true },
                  { name: "state", label: "State", type: "text", full: false },
                  { name: "country", label: "Country", type: "text", full: false },
                ] as const).map((f) => (
                  <div key={f.name} className={f.full ? "sm:col-span-2" : ""}>
                    <Label htmlFor={f.name}>{f.label}</Label>
                    <Input id={f.name} type={f.type} {...customerForm.register(f.name)} className="mt-1.5" />
                    {customerForm.formState.errors[f.name] && (
                      <p className="mt-1 text-xs text-destructive">{customerForm.formState.errors[f.name]?.message}</p>
                    )}
                  </div>
                ))}
              </form>
            </section>

            {/* Payment method */}
            <section className="rounded-2xl glass p-6">
              <h2 className="font-display text-xl mb-4">Payment Method</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { id: "bank" as const, label: "Demo Bank Transfer", icon: Building2 },
                  { id: "card" as const, label: "Demo Card Payment", icon: CreditCard },
                  { id: "ussd" as const, label: "Demo USSD", icon: Hash },
                ].map(({ id, label, icon: Icon }) => (
                  <button key={id} type="button"
                    onClick={() => { setMethod(id); resetPayment(); }}
                    disabled={status === "processing"}
                    className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition disabled:opacity-50 ${method === id ? "border-primary bg-primary/10 glow-blue" : "border-border hover:border-primary/50"}`}>
                    <Icon className={`h-5 w-5 ${method === id ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="text-sm font-medium">{label}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={method} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="mt-5 rounded-xl bg-black/30 p-5 text-sm">

                  {method === "bank" && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground">
                        Transfer to the demo account below, then confirm.
                      </p>
                      <CopyField label="Bank Name" value={DEMO_BANK.bankName} />
                      <CopyField label="Account Name" value={DEMO_BANK.accountName} />
                      <CopyField label="Account Number" value={DEMO_BANK.accountNumber} mono />
                    </div>
                  )}

                  {method === "card" && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        {["Visa", "Mastercard", "Verve"].map((b) => (
                          <span key={b} className="rounded-md bg-white/10 px-3 py-1 text-xs font-semibold">{b}</span>
                        ))}
                        <span className="ml-auto inline-flex items-center gap-1 text-xs text-primary"><ShieldCheck className="h-3.5 w-3.5" /> Demo · sandbox</span>
                      </div>

                      <div>
                        <Label htmlFor="cardholder">Cardholder Name</Label>
                        <Input id="cardholder" className="mt-1.5" {...cardForm.register("cardholder")} />
                        {cardForm.formState.errors.cardholder && <p className="mt-1 text-xs text-destructive">{cardForm.formState.errors.cardholder.message}</p>}
                      </div>
                      <div>
                        <Label htmlFor="cardNumber">Card Number</Label>
                        <Input id="cardNumber" inputMode="numeric" placeholder="4242 4242 4242 4242" className="mt-1.5 font-mono" {...cardForm.register("cardNumber")} />
                        {cardForm.formState.errors.cardNumber && <p className="mt-1 text-xs text-destructive">{cardForm.formState.errors.cardNumber.message}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label htmlFor="expiry">Expiry</Label>
                          <Input id="expiry" placeholder="MM/YY" className="mt-1.5 font-mono" {...cardForm.register("expiry")} />
                          {cardForm.formState.errors.expiry && <p className="mt-1 text-xs text-destructive">{cardForm.formState.errors.expiry.message}</p>}
                        </div>
                        <div>
                          <Label htmlFor="cvv">CVV</Label>
                          <Input id="cvv" inputMode="numeric" placeholder="123" className="mt-1.5 font-mono" {...cardForm.register("cvv")} />
                          {cardForm.formState.errors.cvv && <p className="mt-1 text-xs text-destructive">{cardForm.formState.errors.cvv.message}</p>}
                        </div>
                      </div>

                      <div className="rounded-lg border border-dashed border-border/60 p-3 text-xs text-muted-foreground space-y-1">
                        <p className="font-semibold text-foreground">Demo test cards:</p>
                        <p>✅ Success: <span className="font-mono text-primary">{DEMO_CARDS.success}</span></p>
                        <p>❌ Declined: <span className="font-mono text-destructive">{DEMO_CARDS.failed}</span></p>
                        <p>⚠️ Insufficient funds: <span className="font-mono text-amber-400">{DEMO_CARDS.insufficient}</span></p>
                        <p>Any future expiry & any CVV work.</p>
                      </div>
                    </div>
                  )}

                  {method === "ussd" && (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground">
                        Dial this demo USSD code from your registered phone, then tap below.
                      </p>
                      <div className="rounded-lg bg-primary/15 p-4 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Demo USSD Code</p>
                        <p className="font-mono text-2xl text-primary text-glow">{ussdCode}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </section>

            {/* Payment status panel */}
            <AnimatePresence>
              {status !== "idle" && (
                <motion.section
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="rounded-2xl glass p-6"
                >
                  {status === "processing" && (
                    <div className="flex items-center gap-4">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <div>
                        <p className="font-display text-lg">Processing demo payment…</p>
                        <p className="text-sm text-muted-foreground">Simulating {methodLabel(method)}</p>
                      </div>
                    </div>
                  )}
                  {status === "success" && (
                    <div className="flex items-start gap-4">
                      <CheckCircle2 className="h-10 w-10 text-emerald-400 shrink-0" />
                      <div>
                        <p className="font-display text-lg text-emerald-400">Payment Successful</p>
                        <p className="text-sm text-muted-foreground">{statusMessage}</p>
                      </div>
                    </div>
                  )}
                  {status === "pending" && (
                    <div className="space-y-3">
                      <div className="flex items-start gap-4">
                        <Clock className="h-10 w-10 text-amber-400 shrink-0" />
                        <div>
                          <p className="font-display text-lg text-amber-400">Awaiting Confirmation</p>
                          <p className="text-sm text-muted-foreground">{statusMessage}</p>
                        </div>
                      </div>
                      <Button onClick={handleRefreshStatus} variant="secondary" className="w-full">
                        <RefreshCw className="h-4 w-4" /> Refresh Payment Status
                      </Button>
                    </div>
                  )}
                  {status === "failed" && (
                    <div className="space-y-3">
                      <div className="flex items-start gap-4">
                        <XCircle className="h-10 w-10 text-destructive shrink-0" />
                        <div>
                          <p className="font-display text-lg text-destructive">Payment Failed</p>
                          <p className="text-sm text-muted-foreground">{statusMessage}</p>
                        </div>
                      </div>
                      <Button onClick={resetPayment} className="w-full bg-primary hover:bg-primary/90">
                        Retry Payment
                      </Button>
                    </div>
                  )}
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          {/* Totals + pay */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-2xl glass p-6 space-y-3">
              <h2 className="font-display text-xl">Total</h2>
              <div className="space-y-2 text-sm">
                <Row label="Subtotal" value={formatPrice(subtotal, currency)} />
                {discount > 0 && <Row label={`Discount (${Math.round(discount * 100)}%)`} value={`- ${formatPrice(discountAmount, currency)}`} highlight />}
                <Row label="Shipping" value={formatPrice(shipping, currency)} />
                <Row label="VAT (7.5%)" value={formatPrice(vat, currency)} />
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="font-display text-lg">Total</span>
                  <span className="font-display text-2xl text-primary text-glow">{formatPrice(total, currency)}</span>
                </div>
              </div>
              <Button
                type="button"
                onClick={handlePay}
                disabled={status === "processing" || status === "success" || items.length === 0}
                className="w-full bg-primary hover:bg-primary/90 glow-blue"
              >
                {status === "processing" ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
                ) : method === "bank" ? "Confirm Transfer"
                  : method === "card" ? `Pay ${formatPrice(total, currency)}`
                  : "I Have Completed Payment"}
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">
                Demo payments only — no real funds are charged.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
