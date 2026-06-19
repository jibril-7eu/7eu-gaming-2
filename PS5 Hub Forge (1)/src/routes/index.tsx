import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Zap, ShieldCheck, Truck, ChevronRight, Disc3, Download } from "lucide-react";
import { accessories, games, type Currency, type Product, type Game } from "@/data/catalog";
import { formatPrice } from "@/lib/currency";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PS5 Accessories & Games — PS5 Hub" },
      { name: "description", content: "Official and compatible PlayStation 5 accessories, controllers, charging docks, HDMI cables, stands and games." },
      { property: "og:title", content: "Shop PlayStation 5 Accessories — PS5 Hub" },
      { property: "og:description", content: "Level up your PlayStation 5 experience." },
    ],
  }),
  component: AccessoriesPage,
});

function CurrencyPills() {
  const currency = useCart((s) => s.currency);
  const setCurrency = useCart((s) => s.setCurrency);
  const list: Currency[] = ["NGN", "USD", "GBP"];
  return (
    <div className="inline-flex rounded-full glass p-1 text-xs">
      {list.map((c) => (
        <button
          key={c}
          onClick={() => setCurrency(c)}
          className={`rounded-full px-3 py-1.5 font-semibold transition ${
            currency === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl glass mt-8 px-6 py-16 sm:px-12 sm:py-24">
      <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
      <div className="absolute -left-10 bottom-0 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
      <div className="relative max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs uppercase tracking-widest text-primary"
        >
          <Zap className="h-3.5 w-3.5" /> Next-gen gaming gear
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-6 font-display text-4xl leading-tight sm:text-6xl"
        >
          Level Up Your <span className="text-primary text-glow">PlayStation 5</span> Experience
        </motion.h1>
        <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
          Official and compatible PS5 accessories, games and essentials. Fast delivery, full warranty,
          unbeatable prices.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#accessories" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground glow-blue transition hover:opacity-90">
            Shop Accessories <ChevronRight className="h-4 w-4" />
          </a>
          <a href="#games" className="inline-flex items-center gap-2 rounded-full glass px-6 py-3 text-sm font-semibold hover:bg-white/10 transition">
            Browse Games
          </a>
          <div className="ml-auto"><CurrencyPills /></div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 max-w-xl">
          {[
            { icon: ShieldCheck, label: "Warranty included" },
            { icon: Truck, label: "Fast delivery" },
            { icon: Zap, label: "Secure checkout" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
              <Icon className="h-4 w-4 text-primary" /> {label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AccessoryCard({ product }: { product: Product }) {
  const currency = useCart((s) => s.currency);
  const add = useCart((s) => s.add);
  const [variant, setVariant] = useState<string | undefined>(product.options?.[0]?.values[0]);

  const handleAdd = (buyNow = false) => {
    add({
      id: `${product.id}-${variant ?? "default"}`,
      productId: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      variant,
      category: product.category,
    });
    toast.success(`${product.name} added to cart`);
    if (buyNow) window.location.href = "/checkout";
  };

  return (
    <motion.article
      whileHover={{ y: -4 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl glass transition hover:glow-blue"
    >
      <div className="aspect-square overflow-hidden bg-black/40">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-display text-lg leading-snug">{product.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        {product.features && (
          <ul className="flex flex-wrap gap-1.5">
            {product.features.map((f) => (
              <li key={f} className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">{f}</li>
            ))}
          </ul>
        )}
        {product.options?.map((opt) => (
          <div key={opt.label} className="flex flex-wrap gap-1.5">
            {opt.values.map((v) => (
              <button
                key={v}
                onClick={() => setVariant(v)}
                className={`rounded-full px-2.5 py-1 text-xs border transition ${
                  variant === v ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground hover:border-primary/50"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        ))}
        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="font-display text-2xl text-primary">{formatPrice(product.price, currency)}</span>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleAdd(false)} variant="secondary" className="flex-1">
            <Plus className="h-4 w-4" /> Add
          </Button>
          <Button onClick={() => handleAdd(true)} className="flex-1 bg-primary hover:bg-primary/90">
            Buy Now
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

function GameCard({ game }: { game: Game }) {
  const currency = useCart((s) => s.currency);
  const add = useCart((s) => s.add);
  const [format, setFormat] = useState<"Disc" | "Digital">("Disc");
  const price = format === "Disc" ? game.disc : game.digital;

  const handleAdd = () => {
    add({
      id: `${game.id}-${format}`,
      productId: game.id,
      name: `${game.name} (${format})`,
      image: game.image,
      price,
      format,
      category: "game",
    });
    toast.success(`${game.name} (${format}) added to cart`);
  };

  return (
    <motion.article whileHover={{ y: -4 }} className="group flex flex-col overflow-hidden rounded-2xl glass hover:glow-blue transition">
      <div className="relative aspect-[3/4] overflow-hidden bg-black/40">
        <img src={game.image} alt={game.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-[10px] uppercase tracking-wider backdrop-blur">
          {game.genre}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-display text-lg leading-snug">{game.name}</h3>
        <div className="grid grid-cols-2 gap-2">
          {(["Disc", "Digital"] as const).map((f) => {
            const p = f === "Disc" ? game.disc : game.digital;
            const Icon = f === "Disc" ? Disc3 : Download;
            return (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`flex flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition ${
                  format === f ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"
                }`}
              >
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5" /> {f}
                </span>
                <span className="font-semibold">{formatPrice(p, currency)}</span>
              </button>
            );
          })}
        </div>
        <Button onClick={handleAdd} className="mt-auto bg-primary hover:bg-primary/90">
          Add to Cart
        </Button>
      </div>
    </motion.article>
  );
}

function SectionHeader({ id, eyebrow, title, subtitle }: { id: string; eyebrow: string; title: string; subtitle: string }) {
  return (
    <div id={id} className="flex flex-wrap items-end justify-between gap-4 pt-20 pb-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-primary">{eyebrow}</p>
        <h2 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <CurrencyPills />
    </div>
  );
}

function AccessoriesPage() {
  return (
    <>
      <Hero />

      <SectionHeader
        id="accessories"
        eyebrow="Accessories"
        title="Gear Up for Battle"
        subtitle="Controllers, charging docks, cables, stands and more — engineered for PlayStation 5."
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {accessories.map((p) => <AccessoryCard key={p.id} product={p} />)}
      </div>

      <SectionHeader
        id="games"
        eyebrow="Games"
        title="PlayStation 5 Games"
        subtitle="Pick disc or digital. Same legendary titles, your choice of format."
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {games.map((g) => <GameCard key={g.id} game={g} />)}
      </div>

      <div className="mt-16 text-center">
        <Link to="/checkout" className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 font-semibold text-primary-foreground glow-blue hover:opacity-90 transition">
          Proceed to Checkout <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </>
  );
}
