import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/cart";
import { LogOut } from "lucide-react";

export const Route = createFileRoute("/account")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login", search: { redirect: "/account" } });
  },
  component: AccountPage,
});

function AccountPage() {
  const nav = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);
  const [email, setEmail] = useState("");

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setEmail(user?.email ?? "");
      const { data } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
      setOrders(data ?? []);
    })();
  }, []);

  const signOut = async () => { await supabase.auth.signOut(); nav({ to: "/" }); };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-4xl text-navy">My Account</h1>
          <p className="text-sm text-muted-foreground">{email}</p>
        </div>
        <button onClick={signOut} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm hover:bg-navy hover:text-primary-foreground transition">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      <h2 className="font-display text-2xl text-navy mb-4">Your Orders</h2>
      {orders.length === 0 && <p className="text-sm text-muted-foreground glass rounded-2xl p-6">No orders yet.</p>}
      <div className="space-y-4">
        {orders.map((o) => (
          <div key={o.id} className="glass rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <p className="font-medium text-navy">{o.order_number}</p>
                <p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <span className="px-3 py-1 rounded-full bg-secondary text-xs uppercase">{o.payment_method}</span>
                <span className="px-3 py-1 rounded-full bg-navy text-primary-foreground text-xs uppercase">{o.status}</span>
              </div>
            </div>
            <div className="space-y-1 text-sm">
              {o.order_items?.map((it: any) => (
                <div key={it.id} className="flex justify-between">
                  <span>{it.product_title} × {it.quantity}</span>
                  <span>{formatINR(Number(it.line_total))}</span>
                </div>
              ))}
            </div>
            <div className="luxe-divider my-3" />
            <div className="flex justify-between font-display text-lg text-navy">
              <span>Total</span><span>{formatINR(Number(o.total))}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
