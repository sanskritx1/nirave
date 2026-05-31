import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatINR } from "@/lib/cart";
import { getProductImages } from "@/lib/product-assets";
import { ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [{ title: "Shop — NIRAVÉ" }, { name: "description", content: "Discover NIRAVÉ luxury skincare." }] }),
  component: ShopPage,
});

function ShopPage() {
  const cart = useCart();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true).order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-16">
      <div className="text-center mb-12">
        <p className="text-xs uppercase tracking-[0.3em] text-navy/60 mb-3">The Collection</p>
        <h1 className="font-display text-5xl text-navy">Shop NIRAVÉ</h1>
      </div>

      {isLoading && <p className="text-center text-muted-foreground">Loading…</p>}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((p) => {
          const imgs = getProductImages(p.slug);
          return (
            <div key={p.id} className="group glass rounded-3xl p-5 shadow-soft hover:shadow-luxe transition hover:-translate-y-1">
              <Link to="/product/$slug" params={{ slug: p.slug }} className="block aspect-square bg-gradient-to-br from-accent to-ice rounded-2xl overflow-hidden mb-4">
                <img src={imgs[0]} alt={p.title} className="w-full h-full object-contain p-6 group-hover:scale-105 transition duration-700" />
              </Link>
              <h3 className="font-display text-xl text-navy">{p.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">{p.subtitle}</p>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <span className="font-display text-2xl text-navy">{formatINR(Number(p.price))}</span>
                  {p.mrp && <span className="ml-2 text-xs text-muted-foreground line-through">{formatINR(Number(p.mrp))}</span>}
                </div>
                <button
                  onClick={() => cart.add({ productId: p.id, slug: p.slug, title: p.title, price: Number(p.price), image: imgs[0] })}
                  className="w-10 h-10 rounded-full bg-gradient-navy text-primary-foreground inline-flex items-center justify-center btn-shine"
                  aria-label="Add to bag"
                >
                  <ShoppingBag className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
