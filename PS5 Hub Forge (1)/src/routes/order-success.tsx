import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CheckCircle2, Download, ShoppingBag, ShieldCheck } from "lucide-react";
import { useOrder } from "@/store/order";
import { downloadReceiptPdf, methodLabel } from "@/lib/payment";
import { formatPrice } from "@/lib/currency";
import { warrantyByCategory } from "@/data/catalog";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/order-success")({
  head: () => ({
    meta: [
      { title: "Order Successful — PS5 Hub" },
      { name: "description", content: "Thank you for your demo purchase at PS5 Hub." },
    ],
  }),
  component: OrderSuccessPage,
});

function OrderSuccessPage() {
  const order = useOrder((s) => s.last);

  if (!order) {
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl">No recent order</h1>
        <p className="mt-2 text-muted-foreground">Place an order to see it here.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Browse Accessories
        </Link>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl py-16">
      <div className="text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", duration: 0.6 }}
          className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-500/15">
          <CheckCircle2 className="h-10 w-10 text-emerald-400" />
        </motion.div>
        <h1 className="mt-6 font-display text-4xl">Thank you for your purchase</h1>
        <p className="mt-3 text-muted-foreground">
          A demo confirmation has been recorded for {order.customer.email}
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.3em] text-amber-400/80">
          Demo environment — no real payment was made
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Card label="Order Number" value={order.orderId} />
        <Card label="Transaction Reference" value={order.transactionRef} />
        <Card label="Payment Method" value={methodLabel(order.method)} />
        <Card label="Amount Paid" value={formatPrice(order.total, order.currency)} highlight />
      </div>

      <section className="mt-8 rounded-2xl glass p-6">
        <h2 className="font-display text-xl mb-4">Order Summary</h2>
        <div className="space-y-2 text-sm">
          {order.items.map((i) => (
            <div key={i.id} className="flex justify-between gap-3">
              <span className="truncate">{i.name} × {i.quantity}</span>
              <span className="text-primary font-medium">
                {formatPrice({
                  NGN: i.price.NGN * i.quantity,
                  USD: i.price.USD * i.quantity,
                  GBP: i.price.GBP * i.quantity,
                }, order.currency)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl glass p-6">
        <h2 className="font-display text-xl mb-4 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" /> Warranty Coverage
        </h2>
        <div className="space-y-2 text-sm">
          {order.items.map((i) => {
            const w = warrantyByCategory[i.category];
            const exp = new Date(); exp.setMonth(exp.getMonth() + w.months);
            return (
              <div key={i.id} className="flex flex-wrap justify-between gap-2 border-b border-border/40 pb-2 last:border-0">
                <span className="truncate">{i.name}</span>
                <span className="text-muted-foreground">
                  {w.months} months · expires {exp.toLocaleDateString()}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={() => downloadReceiptPdf(order)} variant="secondary">
          <Download className="h-4 w-4" /> Download Receipt (PDF)
        </Button>
        <Link to="/">
          <Button className="bg-primary hover:bg-primary/90">
            <ShoppingBag className="h-4 w-4" /> Continue Shopping
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}

function Card({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-2xl glass p-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-1 font-display text-lg ${highlight ? "text-primary text-glow" : ""}`}>{value}</p>
    </div>
  );
}
