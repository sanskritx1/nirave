import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatINR } from "@/lib/cart";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login", search: { redirect: "/admin" } });
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
    if (!roles?.some((r) => r.role === "admin")) {
      throw redirect({ to: "/" });
    }
  },
  component: AdminPage,
});

function AdminPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [tab, setTab] = useState<"orders" | "products">("orders");

  useEffect(() => {
    (async () => {
      const [{ data: o }, { data: p }] = await Promise.all([
        supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }),
        supabase.from("products").select("*"),
      ]);
      setOrders(o ?? []);
      setProducts(p ?? []);
    })();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await supabase.from("orders").update({ status }).eq("id", id);
    setOrders((arr) => arr.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const revenue = orders.filter((o) => o.payment_status === "paid" || o.payment_method === "cod").reduce((s, o) => s + Number(o.total), 0);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="font-display text-4xl text-navy mb-8">Admin Dashboard</h1>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        <Stat label="Total Orders" value={orders.length.toString()} />
        <Stat label="Revenue" value={formatINR(revenue)} />
        <Stat label="Products" value={products.length.toString()} />
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab("orders")} className={`px-5 py-2 rounded-full text-sm ${tab === "orders" ? "bg-navy text-primary-foreground" : "border"}`}>Orders</button>
        <button onClick={() => setTab("products")} className={`px-5 py-2 rounded-full text-sm ${tab === "products" ? "bg-navy text-primary-foreground" : "border"}`}>Products</button>
      </div>

      {tab === "orders" && (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.id} className="glass rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                <div>
                  <p className="font-medium text-navy">{o.order_number} — {o.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{o.customer_phone} · {o.customer_email}</p>
                  <p className="text-xs text-muted-foreground">{o.address_line1}, {o.city}, {o.state} {o.pincode}</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-xl text-navy">{formatINR(Number(o.total))}</p>
                  <p className="text-xs uppercase">{o.payment_method} · {o.payment_status}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-2">
                {["placed","confirmed","shipped","delivered","cancelled"].map((s) => (
                  <button key={s} onClick={() => updateStatus(o.id, s)} className={`px-3 py-1 rounded-full text-xs ${o.status === s ? "bg-navy text-primary-foreground" : "border"}`}>{s}</button>
                ))}
              </div>
            </div>
          ))}
          {orders.length === 0 && <p className="text-muted-foreground">No orders yet.</p>}
        </div>
      )}

      {tab === "products" && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="glass rounded-2xl p-5">
              <p className="font-medium text-navy">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.subtitle}</p>
              <div className="mt-3 flex justify-between text-sm">
                <span>Stock: {p.stock}</span>
                <span className="font-display text-lg text-navy">{formatINR(Number(p.price))}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-10 text-xs text-muted-foreground">Admins are managed via the user_roles table. To promote a user, add a row with role='admin'.</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <p className="text-xs uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="font-display text-3xl text-navy mt-1">{value}</p>
    </div>
  );
}
