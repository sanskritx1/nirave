import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatINR } from "@/lib/cart";
import { getProductImages } from "@/lib/product-assets";
import { Check, Shield, Truck, Phone, Minus, Plus, Star } from "lucide-react";

export const Route = createFileRoute("/product/$slug")({
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const cart = useCart();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      if (!data) throw notFound();
      return data;
    },
  });

  if (isLoading) return <div className="max-w-7xl mx-auto px-6 py-20 text-center text-muted-foreground">Loading…</div>;
  if (!product) return null;

  const images = getProductImages(product.slug);
  const benefits = (product.benefits as Array<{ title: string; desc: string }>) ?? [];
  const ingredients = (product.ingredients as Array<{ name: string; desc: string }>) ?? [];
  const howTo = (product.how_to_use as string[]) ?? [];
  const savings = product.mrp ? Math.round((1 - Number(product.price) / Number(product.mrp)) * 100) : 0;

  const handleAdd = () => {
    cart.add({ productId: product.id, slug: product.slug, title: product.title, price: Number(product.price), image: images[0] }, qty);
  };

  const wa = `https://wa.me/919999999999?text=${encodeURIComponent(`Hi! I'd like to order ${product.title} (qty ${qty}).`)}`;

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">
      <div className="grid lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <div className="aspect-square rounded-3xl bg-gradient-hero overflow-hidden flex items-center justify-center glass shadow-luxe relative">
            <img src={images[activeImg]} alt={product.title} className="w-[80%] h-[80%] object-contain animate-fade-up" />
            {savings > 0 && (
              <span className="absolute top-5 left-5 px-3 py-1.5 rounded-full bg-navy text-primary-foreground text-xs font-semibold">SAVE {savings}%</span>
            )}
          </div>
          <div className="flex gap-3">
            {images.map((src, i) => (
              <button key={i} onClick={() => setActiveImg(i)} className={`w-20 h-20 rounded-xl overflow-hidden bg-ice border-2 transition ${activeImg === i ? "border-navy" : "border-transparent"}`}>
                <img src={src} alt="" className="w-full h-full object-contain p-2" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="space-y-5">
          <div className="flex text-amber-400">{Array(5).fill(0).map((_,k) => <Star key={k} className="w-4 h-4 fill-current" />)}<span className="ml-2 text-xs text-muted-foreground">2,400+ reviews</span></div>
          <h1 className="font-display text-4xl md:text-5xl text-navy">{product.title}</h1>
          <p className="text-sm text-muted-foreground">{product.subtitle}</p>

          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl text-navy">{formatINR(Number(product.price))}</span>
            {product.mrp && <span className="text-lg text-muted-foreground line-through">{formatINR(Number(product.mrp))}</span>}
            {savings > 0 && <span className="text-sm text-emerald-600 font-medium">Save {savings}%</span>}
          </div>

          <p className="text-base text-foreground/80 leading-relaxed">{product.description}</p>

          <div className="flex flex-wrap gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs"><Phone className="w-3 h-3" /> COD Available</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs"><Truck className="w-3 h-3" /> Free Shipping ₹499+</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-50 text-purple-700 text-xs"><Shield className="w-3 h-3" /> Authentic</span>
          </div>

          <div className="flex items-center gap-4 pt-4">
            <div className="inline-flex items-center border border-navy/20 rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-11 h-11 inline-flex items-center justify-center"><Minus className="w-4 h-4" /></button>
              <span className="w-10 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-11 h-11 inline-flex items-center justify-center"><Plus className="w-4 h-4" /></button>
            </div>
            <button onClick={handleAdd} className="flex-1 py-4 rounded-full bg-gradient-navy text-primary-foreground font-semibold btn-shine shadow-luxe">
              Add to Bag · {formatINR(Number(product.price) * qty)}
            </button>
          </div>

          <a href={wa} target="_blank" rel="noreferrer" className="block w-full py-4 rounded-full border border-emerald-500 text-emerald-700 font-medium text-center hover:bg-emerald-50 transition">
            Order on WhatsApp
          </a>

          <div className="pt-6 grid grid-cols-2 gap-3">
            {benefits.map((b, i) => (
              <div key={i} className="glass rounded-xl p-4">
                <p className="text-sm font-medium text-navy">{b.title}</p>
                <p className="text-xs text-muted-foreground mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-20 grid md:grid-cols-2 gap-8">
        <div className="glass rounded-3xl p-8">
          <h2 className="font-display text-2xl text-navy mb-4">Ingredients</h2>
          <div className="space-y-4">
            {ingredients.map((ing, i) => (
              <div key={i}>
                <p className="font-medium text-navy">{ing.name}</p>
                <p className="text-sm text-muted-foreground">{ing.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-3xl p-8">
          <h2 className="font-display text-2xl text-navy mb-4">How to Use</h2>
          <ol className="space-y-3">
            {howTo.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-7 h-7 shrink-0 rounded-full bg-navy text-primary-foreground inline-flex items-center justify-center text-xs font-semibold">{i + 1}</span>
                <span className="text-sm text-foreground/80 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Sticky mobile buy bar */}
      <div className="fixed md:hidden bottom-0 inset-x-0 z-40 glass border-t border-navy/10 px-4 py-3 flex items-center gap-3">
        <div>
          <p className="text-xs text-muted-foreground line-through">{product.mrp ? formatINR(Number(product.mrp)) : ""}</p>
          <p className="font-display text-xl text-navy leading-none">{formatINR(Number(product.price))}</p>
        </div>
        <button onClick={handleAdd} className="flex-1 py-3 rounded-full bg-gradient-navy text-primary-foreground font-semibold text-sm btn-shine">
          Add to Bag
        </button>
      </div>
    </div>
  );
}
