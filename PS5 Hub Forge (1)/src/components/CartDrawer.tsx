import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShoppingCart, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart";
import { formatPrice, multiplyPrice, sumPrice } from "@/lib/currency";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const items = useCart((s) => s.items);
  const currency = useCart((s) => s.currency);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const count = items.reduce((a, i) => a + i.quantity, 0);
  const subtotal = sumPrice(items.map((i) => multiplyPrice(i.price, i.quantity)));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          aria-label="Open cart"
          className="relative inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm hover:glow-blue transition"
        >
          <ShoppingCart className="h-4 w-4" />
          <span className="hidden sm:inline">Cart</span>
          {count > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
              {count}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="font-display text-xl">
            Your Cart {count > 0 && <span className="text-primary">({count})</span>}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10">
              <ShoppingBag className="h-7 w-7 text-primary" />
            </div>
            <p className="text-muted-foreground">Your cart is empty</p>
            <Button onClick={() => setOpen(false)} className="bg-primary hover:bg-primary/90">
              Start shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex gap-3 rounded-xl glass p-3">
                  <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-lg object-cover" />
                  <div className="flex flex-1 flex-col gap-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-medium leading-tight line-clamp-2">{item.name}</h4>
                      <button
                        onClick={() => remove(item.id)}
                        aria-label="Remove item"
                        className="shrink-0 text-muted-foreground hover:text-destructive transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {item.variant && <p className="text-xs text-muted-foreground">{item.variant}</p>}
                    <div className="mt-auto flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full glass">
                        <button onClick={() => setQty(item.id, item.quantity - 1)} className="p-1.5 text-muted-foreground hover:text-foreground">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => setQty(item.id, item.quantity + 1)} className="p-1.5 text-muted-foreground hover:text-foreground">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-primary">
                        {formatPrice(multiplyPrice(item.price, item.quantity), currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              <button
                onClick={clear}
                className="w-full text-center text-xs text-muted-foreground hover:text-destructive transition py-2"
              >
                Clear cart
              </button>
            </div>

            <SheetFooter className="border-t border-border bg-background/50 p-4 flex-col gap-3 sm:flex-col sm:space-x-0">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Subtotal</span>
                <span className="font-display text-xl text-primary text-glow">{formatPrice(subtotal, currency)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">Shipping, VAT & warranty calculated at checkout.</p>
              <Button asChild className="w-full bg-primary hover:bg-primary/90 glow-blue">
                <Link to="/checkout" onClick={() => setOpen(false)}>
                  Proceed to Checkout
                </Link>
              </Button>
              <Button variant="secondary" onClick={() => setOpen(false)} className="w-full">
                Continue Shopping
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
