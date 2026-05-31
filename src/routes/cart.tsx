import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useCart, formatINR } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Trash2, Minus, Plus, Tag } from "lucide-react";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your Bag — NIRAVÉ" }] }),
  component: CartPage,
});

function CartPage() {
  const cart = useCart();
  const nav = useNavigate();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);

  const applyCoupon = async () => {
    if (!coupon.trim()) return;
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", coupon.trim().toUpperCase())
      .eq("is_active", true)
      .maybeSingle();
    if (error || !data) { toast.error("Invalid coupon"); return; }
    if (cart.subtotal < Number(data.min_order)) {
      toast.error(`Minimum order ${formatINR(Number(data.min_order))} required`);
      return;
    }
    const disc = data.discount_type === "percent"
      ? Math.round((cart.subtotal * Number(data.discount_value)) / 100)
      : Number(data.discount_value);
    setApplied({ code: data.code, discount: disc });
    toast.success(`${data.code} applied — you saved ${formatINR(disc)}`);
  };

  const shipping = cart.subtotal >= 499 ? 0 : 49;
  const discount = applied?.discount ?? 0;
  const total = Math.max(0, cart.subtotal - discount + shipping);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-4xl text-navy">Your bag is empty</h1>
        <p className="mt-3 text-muted-foreground">Discover the glow your skin deserves.</p>
        <Link to="/shop" className="inline-block mt-6 px-7 py-3 rounded-full bg-gradient-navy text-primary-foreground text-sm btn-shine">Shop the Serum</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 grid lg:grid-cols-[1fr_400px] gap-10">
      <div>
        <h1 className="font-display text-4xl text-navy mb-8">Your Bag ({cart.count})</h1>
        <div className="space-y-4">
          {cart.items.map((it) => (
            <div key={it.productId} className="glass rounded-2xl p-4 flex gap-4">
              <img src={it.image} alt={it.title} className="w-24 h-24 object-contain bg-ice rounded-xl" />
              <div className="flex-1">
                <p className="font-medium text-navy">{it.title}</p>
                <p className="text-sm text-muted-foreground">{formatINR(it.price)}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="inline-flex items-center border rounded-full bg-background">
                    <button onClick={() => cart.update(it.productId, it.quantity - 1)} className="w-8 h-8 inline-flex items-center justify-center"><Minus className="w-3 h-3" /></button>
                    <span className="w-8 text-center text-sm">{it.quantity}</span>
                    <button onClick={() => cart.update(it.productId, it.quantity + 1)} className="w-8 h-8 inline-flex items-center justify-center"><Plus className="w-3 h-3" /></button>
                  </div>
                  <button onClick={() => cart.remove(it.productId)} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="font-display text-xl text-navy">{formatINR(it.price * it.quantity)}</div>
            </div>
          ))}
        </div>
      </div>

      <aside className="space-y-4">
        <div className="glass rounded-2xl p-6 space-y-4 sticky top-28">
          <h3 className="font-display text-2xl text-navy">Order Summary</h3>

          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Tag className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon (try GLOW10)" className="w-full pl-9 pr-3 py-3 rounded-full border bg-background text-sm" />
            </div>
            <button onClick={applyCoupon} className="px-5 rounded-full border border-navy text-navy text-sm hover:bg-navy hover:text-primary-foreground transition">Apply</button>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(cart.subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount ({applied?.code})</span><span>− {formatINR(discount)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span></div>
            <div className="luxe-divider my-2" />
            <div className="flex justify-between font-display text-2xl text-navy"><span>Total</span><span>{formatINR(total)}</span></div>
          </div>

          <button onClick={() => nav({ to: "/checkout", search: { coupon: applied?.code, discount } as any })} className="w-full py-4 rounded-full bg-gradient-navy text-primary-foreground font-semibold btn-shine">
            Secure Checkout
          </button>
          <p className="text-[11px] text-center text-muted-foreground">100% secure payments · Free shipping ₹499+</p>
        </div>
      </aside>
    </div>
  );
}
