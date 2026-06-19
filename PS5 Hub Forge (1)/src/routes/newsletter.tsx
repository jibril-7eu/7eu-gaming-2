import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Sparkles, CheckCircle2, Gamepad2, Tag, Zap, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

export const Route = createFileRoute("/newsletter")({
  head: () => ({
    meta: [
      { title: "Stay In The Game — PS5 Hub Newsletter" },
      { name: "description", content: "Get exclusive PS5 deals, game releases and accessory discounts straight to your inbox." },
      { property: "og:title", content: "Join the PS5 Hub Newsletter" },
      { property: "og:description", content: "Exclusive deals, releases and tournament news." },
    ],
  }),
  component: NewsletterPage,
});

const OPTIONS = [
  { id: "releases", label: "New Game Releases", icon: Gamepad2, desc: "Be first to know when new PS5 titles drop." },
  { id: "deals", label: "PS5 Accessory Deals", icon: Tag, desc: "Discounts on controllers, docks and more." },
  { id: "flash", label: "Flash Sales", icon: Zap, desc: "Limited-time offers, members only." },
  { id: "tournaments", label: "Tournament Announcements", icon: Trophy, desc: "Compete in PS5 community events." },
] as const;

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(200),
});

function NewsletterPage() {
  const [selected, setSelected] = useState<string[]>(["releases", "deals"]);
  const [done, setDone] = useState(false);

  const form = useForm<{ email: string }>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const onSubmit = () => {
    if (selected.length === 0) return;
    setDone(true);
  };

  if (done) {
    return (
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto max-w-2xl py-24 text-center"
      >
        <motion.div
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", duration: 0.8 }}
          className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-primary/15 glow-blue"
        >
          <CheckCircle2 className="h-12 w-12 text-primary" />
        </motion.div>
        <h1 className="mt-8 font-display text-4xl sm:text-5xl">
          You're Successfully <span className="text-primary text-glow">Subscribed</span>
        </h1>
        <p className="mt-4 text-muted-foreground">
          Welcome to the PS5 Hub crew. Your first deal drop is on the way.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground glow-blue hover:opacity-90 transition">
            Continue Shopping
          </Link>
        </div>
      </motion.section>
    );
  }

  return (
    <section className="mx-auto max-w-3xl py-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs uppercase tracking-widest text-primary">
          <Sparkles className="h-3.5 w-3.5" /> Order confirmed
        </span>
        <h1 className="mt-6 font-display text-4xl sm:text-6xl leading-tight">
          Stay In <span className="text-primary text-glow">The Game</span>
        </h1>
        <p className="mt-4 text-muted-foreground sm:text-lg">
          Get exclusive PS5 deals, game releases and accessory discounts.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ id, label, icon: Icon, desc }) => {
          const active = selected.includes(id);
          return (
            <motion.button
              key={id}
              whileHover={{ y: -2 }}
              type="button"
              onClick={() => toggle(id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                active ? "border-primary bg-primary/10 glow-blue" : "border-border glass hover:border-primary/50"
              }`}
            >
              <Checkbox checked={active} className="mt-1 pointer-events-none" />
              <Icon className={`h-5 w-5 mt-0.5 ${active ? "text-primary" : "text-muted-foreground"}`} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {selected.length > 0 && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-8 rounded-2xl glass p-6"
          >
            <label className="text-sm font-medium" htmlFor="newsletter-email">Email Address</label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="newsletter-email" type="email" placeholder="you@example.com" className="pl-10" {...form.register("email")} />
              </div>
              <Button type="submit" className="bg-primary hover:bg-primary/90 glow-blue">Subscribe</Button>
              <Link to="/" className="inline-flex items-center justify-center rounded-md px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
                Skip
              </Link>
            </div>
            {form.formState.errors.email && (
              <p className="mt-2 text-xs text-destructive">{form.formState.errors.email.message}</p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
