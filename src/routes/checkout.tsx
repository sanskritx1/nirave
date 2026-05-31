import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useCart, formatINR } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";
import { createRazorpayOrder, verifyRazorpayPayment } from "@/lib/razorpay.functions";
import { toast } from "sonner";
import { Lock, Shield } from "lucide-react";

declare global {
  interface Window { Razorpay: any }
}

export const Route = createFileRoute("/checkout")({
  validateSearch: (s: Record<string, unknown>) => ({
    coupon: typeof s.coupon === "string" ? s.coupon : undefined,
    discount: typeof s.discount === "number" ? s.discount : 0,
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login", search: { redirect: "/checkout" } });
  },
  component: CheckoutPage,
});

function CheckoutPage() {
  const cart = useCart();
  const nav = useNavigate();
  const { coupon, discount } = Route.useSearch();
  const createOrder = useServerFn(createRazorpayOrder);
  const verifyPayment = useServerFn(verifyRazorpayPayment);

  const [form, setForm] = useState({
    customer_name: "", customer_email: "", customer_phone: "",
    address_line1: "", address_line2: "", city: "", state: "", pincode: "",
    notes: "",
  });
  const [method, setMethod] = useState<"cod" | "razorpay">("cod");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user;
      if (u?.email) setForm((f) => ({ ...f, customer_email: u.email!, customer_name: u.user_metadata?.display_name ?? f.customer_name }));
    });
  }, []);

  const shipping = cart.subtotal >= 499 ? 0 : 49;
  const total = Math.max(0, cart.subtotal - (discount ?? 0) + shipping);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.items.length === 0) { toast.error("Cart is empty"); return; }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in");

      // Insert order
      const { data: order, error } = await supabase.from("orders").insert({
        user_id: user.id,
        ...form,
        subtotal: cart.subtotal,
        discount: discount ?? 0,
        shipping,
        total,
        coupon_code: coupon ?? null,
        payment_method: method,
        payment_status: method === "cod" ? "pending" : "pending",
      }).select().single();
      if (error || !order) throw error ?? new Error("Could not create order");

      // Insert items
      const items = cart.items.map((it) => ({
        order_id: order.id,
        product_id: it.productId,
        product_title: it.title,
        product_image: it.image,
        unit_price: it.price,
        quantity: it.quantity,
        line_total: it.price * it.quantity,
      }));
      const { error: iErr } = await supabase.from("order_items").insert(items);
      if (iErr) throw iErr;

      if (method === "cod") {
        cart.clear();
        toast.success("Order placed! We'll contact you shortly.");
        nav({ to: "/account" });
        return;
      }

      // Razorpay flow
      const rzpRes = await createOrder({ data: { amount: Math.round(total * 100), receipt: order.order_number } });
      if (!rzpRes.ok) { toast.error(rzpRes.error); return; }

      const rzp = new window.Razorpay({
        key: rzpRes.keyId,
        amount: rzpRes.amount,
        currency: rzpRes.currency,
        order_id: rzpRes.orderId,
        name: "NIRAVÉ",
        description: "Glowbright Face Serum",
        prefill: { name: form.customer_name, email: form.customer_email, contact: form.customer_phone },
        theme: { color: "#1c2752" },
        handler: async (resp: any) => {
          const v = await verifyPayment({ data: {
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
            razorpay_signature: resp.razorpay_signature,
          }});
          if (!v.ok) { toast.error("Payment verification failed"); return; }
          await supabase.from("orders").update({
            payment_status: "paid",
            razorpay_order_id: resp.razorpay_order_id,
            razorpay_payment_id: resp.razorpay_payment_id,
          }).eq("id", order.id);
          cart.clear();
          toast.success("Payment successful!");
          nav({ to: "/account" });
        },
      });
      rzp.open();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message ?? "Checkout failed");
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full px-4 py-3 rounded-xl border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-12 grid lg:grid-cols-[1fr_400px] gap-10">
      <form onSubmit={handleSubmit} className="space-y-8">
        <h1 className="font-display text-4xl text-navy">Checkout</h1>

        <section className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl text-navy">Contact</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <input required placeholder="Full Name" className={input} value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} />
            <input required type="email" placeholder="Email" className={input} value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} />
            <input required placeholder="Phone (10 digits)" pattern="[0-9]{10}" className={input + " sm:col-span-2"} value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} />
          </div>
        </section>

        <section className="glass rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl text-navy">Shipping Address</h2>
          <input required placeholder="Address Line 1" className={input} value={form.address_line1} onChange={(e) => setForm({ ...form, address_line1: e.target.value })} />
          <input placeholder="Address Line 2 (optional)" className={input} value={form.address_line2} onChange={(e) => setForm({ ...form, address_line2: e.target.value })} />
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="City" className={input} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input required placeholder="State" className={input} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
            <input required placeholder="Pincode" pattern="[0-9]{6}" className={input} value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          </div>
          <textarea placeholder="Order notes (optional)" rows={3} className={input} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </section>

        <section className="glass rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-xl text-navy">Payment</h2>
          <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${method === "razorpay" ? "border-navy bg-secondary" : "border-border"}`}>
            <input type="radio" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} className="accent-navy" />
            <div className="flex-1">
              <p className="font-medium text-navy">Pay Online — Razorpay</p>
              <p className="text-xs text-muted-foreground">Cards · UPI · Wallets · Net Banking</p>
            </div>
            <Lock className="w-4 h-4 text-muted-foreground" />
          </label>
          <label className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${method === "cod" ? "border-navy bg-secondary" : "border-border"}`}>
            <input type="radio" checked={method === "cod"} onChange={() => setMethod("cod")} className="accent-navy" />
            <div className="flex-1">
              <p className="font-medium text-navy">Cash on Delivery</p>
              <p className="text-xs text-muted-foreground">Pay when your order arrives</p>
            </div>
          </label>
        </section>

        <button disabled={loading} type="submit" className="w-full py-4 rounded-full bg-gradient-navy text-primary-foreground font-semibold btn-shine shadow-luxe disabled:opacity-60">
          {loading ? "Placing order…" : `Place Order · ${formatINR(total)}`}
        </button>
      </form>

      <aside>
        <div className="glass rounded-2xl p-6 space-y-4 sticky top-28">
          <h3 className="font-display text-2xl text-navy">Summary</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {cart.items.map((it) => (
              <div key={it.productId} className="flex gap-3">
                <img src={it.image} alt={it.title} className="w-14 h-14 bg-ice rounded-lg object-contain" />
                <div className="flex-1 text-sm">
                  <p className="text-navy line-clamp-1">{it.title}</p>
                  <p className="text-xs text-muted-foreground">Qty {it.quantity}</p>
                </div>
                <span className="text-sm">{formatINR(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="luxe-divider" />
          <div className="text-sm space-y-1">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(cart.subtotal)}</span></div>
            {(discount ?? 0) > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>− {formatINR(discount ?? 0)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "FREE" : formatINR(shipping)}</span></div>
            <div className="flex justify-between font-display text-xl text-navy pt-2"><span>Total</span><span>{formatINR(total)}</span></div>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2"><Shield className="w-3.5 h-3.5" /> Secured by 256-bit SSL encryption</div>
        </div>
      </aside>
    </div>
  );
}
