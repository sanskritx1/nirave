import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useCart, formatINR } from "@/lib/cart";
import { getProductImages } from "@/lib/product-assets";
import { FloatingParticles } from "@/components/FloatingParticles";
import { Droplet, Sparkles, Shield, Leaf, Check, Star, ArrowRight, Truck, Award, HeartHandshake } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NIRAVÉ Glowbright — Doctor-Formulated Luxury Face Serum" },
      { name: "description", content: "Glowing, hydrated, healthy skin. Niacinamide 10% + Hyaluronic Acid 1%. Formulated by Dr. Sandip Kava." },
    ],
  }),
  component: HomePage,
});

function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

function HomePage() {
  const { data: product } = useProduct("glowbright-face-serum");
  const cart = useCart();
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = heroRef.current; if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", `${x * 20}px`);
      el.style.setProperty("--my", `${y * 20}px`);
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  const images = getProductImages("glowbright-face-serum");

  const addToCart = () => {
    if (!product) return;
    cart.add({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: Number(product.price),
      image: images[0],
    });
  };

  return (
    <div>
      {/* HERO */}
      <section ref={heroRef} className="relative overflow-hidden bg-gradient-hero">
        <FloatingParticles />
        <div className="max-w-7xl mx-auto px-6 md:px-10 pt-12 pb-24 grid lg:grid-cols-2 gap-12 items-center relative">
          <div className="space-y-7 animate-fade-up">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs uppercase tracking-[0.25em] text-navy">
              <Sparkles className="w-3 h-3" /> New · Doctor Formulated
            </span>
            <h1 className="font-display text-5xl md:text-7xl text-navy text-balance leading-[0.95]">
              Glowbright<br /><span className="italic">Face Serum</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-md leading-relaxed">
              Get glowing, hydrated & healthy skin. Scientifically formulated by{" "}
              <span className="text-navy font-medium">Dr. Sandip Kava</span> with 10+ years of clinical experience.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={addToCart} className="group inline-flex items-center gap-2 px-7 py-4 rounded-full bg-gradient-navy text-primary-foreground text-sm font-semibold btn-shine shadow-luxe">
                Add to Bag · {product ? formatINR(Number(product.price)) : "₹899"}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </button>
              <Link to="/product/$slug" params={{ slug: "glowbright-face-serum" }} className="px-7 py-4 rounded-full border border-navy/30 text-navy text-sm font-medium hover:bg-navy hover:text-primary-foreground transition">
                Discover the Science
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-4 pt-6 max-w-md">
              {[
                { icon: Droplet, label: "Deep Hydration" },
                { icon: Sparkles, label: "Brightens Skin" },
                { icon: Shield, label: "Skin Barrier" },
                { icon: Leaf, label: "Derm Tested" },
              ].map((b, i) => (
                <div key={i} className="text-center space-y-2">
                  <div className="w-12 h-12 mx-auto rounded-full glass inline-flex items-center justify-center">
                    <b.icon className="w-5 h-5 text-navy" />
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-navy/70 leading-tight">{b.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative h-[520px] md:h-[640px]" style={{ perspective: "1200px" }}>
            <div
              className="absolute inset-0 flex items-center justify-center float-slow"
              style={{ transform: "translate3d(var(--mx,0), var(--my,0), 0)" }}
            >
              <div className="absolute w-[420px] h-[420px] rounded-full bg-gradient-to-br from-accent to-glow blur-3xl opacity-60" />
              <img src={images[0]} alt="NIRAVÉ Glowbright Face Serum" className="relative w-[80%] max-w-[460px] object-contain drop-shadow-2xl" />
            </div>
            <div className="absolute top-10 right-6 glass rounded-2xl px-4 py-3 float-med shadow-soft">
              <p className="text-[10px] uppercase tracking-widest text-navy/60">Niacinamide</p>
              <p className="font-display text-2xl text-navy">10%</p>
            </div>
            <div className="absolute bottom-14 left-2 glass rounded-2xl px-4 py-3 float-slow shadow-soft">
              <p className="text-[10px] uppercase tracking-widest text-navy/60">Hyaluronic Acid</p>
              <p className="font-display text-2xl text-navy">1%</p>
            </div>
          </div>
        </div>

        {/* trust marquee */}
        <div className="border-y border-navy/10 bg-navy/[0.02] overflow-hidden">
          <div className="flex marquee gap-16 py-4 whitespace-nowrap text-[11px] uppercase tracking-[0.3em] text-navy/60">
            {Array(2).fill(0).map((_, k) => (
              <div key={k} className="flex gap-16 shrink-0">
                <span>✦ Clinically Proven Formula</span>
                <span>✦ Made with Premium Ingredients</span>
                <span>✦ Safe for All Skin Types</span>
                <span>✦ Trusted by Thousands</span>
                <span>✦ Dermatologically Tested</span>
                <span>✦ 100% Satisfaction Guaranteed</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="bg-gradient-navy text-primary-foreground" id="story">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 grid md:grid-cols-3 gap-10 text-center">
          {[
            { v: "10+", l: "Years of Clinical Experience" },
            { v: "1000s", l: "Patients Treated" },
            { v: "100%", l: "Visible Transformation" },
          ].map((s, i) => (
            <div key={i} className="space-y-2">
              <p className="font-display text-6xl md:text-7xl">{s.v}</p>
              <p className="text-xs uppercase tracking-[0.3em] opacity-80">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SCIENCE */}
      <section id="science" className="max-w-7xl mx-auto px-6 md:px-10 py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.3em] text-navy/60 mb-3">The Formula</p>
          <h2 className="font-display text-4xl md:text-5xl text-navy">The Science Behind Glowbright</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          {(product?.ingredients as Array<{ name: string; desc: string }> | undefined ?? [
            { name: "Niacinamide 10%", desc: "Brightens skin, reduces dark spots & strengthens the skin barrier." },
            { name: "Hyaluronic Acid 1%", desc: "Deeply hydrates, plumps and locks in moisture." },
          ]).map((ing, i) => (
            <div key={i} className="glass rounded-3xl p-8 shadow-soft hover:shadow-luxe transition-all hover:-translate-y-1 group">
              <div className={`h-56 rounded-2xl mb-6 ${i === 0 ? "bg-gradient-to-br from-accent to-glow" : "bg-gradient-to-br from-amber-100 to-amber-300"} relative overflow-hidden`}>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-full bg-white/30 backdrop-blur-md group-hover:scale-110 transition duration-700" />
                </div>
              </div>
              <h3 className="font-display text-2xl text-navy">{ing.name}</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{ing.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 grid md:grid-cols-2 gap-4">
          {[
            "Intensely Hydrates", "Improves Skin Barrier",
            "Reduces Dullness & Dark Spots", "Evens Skin Tone",
            "Lightweight & Fast Absorbing", "Suitable for All Skin Types",
          ].map((b, i) => (
            <div key={i} className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50">
              <span className="w-8 h-8 rounded-full bg-navy text-primary-foreground inline-flex items-center justify-center"><Check className="w-4 h-4" /></span>
              <span className="text-sm text-navy">{b}</span>
            </div>
          ))}
        </div>
      </section>

      {/* DOCTOR */}
      <section className="bg-gradient-hero">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-24 grid md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="aspect-[4/5] rounded-3xl bg-gradient-to-br from-accent to-silver overflow-hidden glass shadow-luxe relative">
              <div className="absolute inset-0 flex items-center justify-center font-display text-9xl text-navy/15">DR</div>
            </div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 rounded-full bg-navy text-primary-foreground inline-flex flex-col items-center justify-center text-center shadow-luxe">
              <span className="font-display text-3xl">10+</span>
              <span className="text-[9px] uppercase tracking-widest opacity-80">Years</span>
            </div>
          </div>
          <div className="space-y-5">
            <span className="inline-block px-4 py-1.5 rounded-full glass text-xs uppercase tracking-[0.25em] text-navy">Formulated By</span>
            <h2 className="font-display text-5xl text-navy">Dr. Sandip Kava</h2>
            <div className="luxe-divider w-32" />
            <p className="text-muted-foreground leading-relaxed">
              With 10+ years of clinical experience treating thousands of real skin concerns,
              Dr. Sandip Kava has personally developed <span className="text-navy font-medium">Glowbright Face Serum</span> to deliver visible, safe and lasting results.
            </p>
            <blockquote className="glass rounded-2xl p-6 italic font-display text-xl text-navy/90 border-l-4 border-glow">
              "Every ingredient in Glowbright is chosen with a purpose — to give your skin the care it truly deserves."
              <footer className="not-italic text-xs uppercase tracking-widest text-navy/60 mt-3 font-sans">— Dr. Sandip Kava</footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 md:px-10 py-24">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.3em] text-navy/60 mb-3">Loved By Thousands</p>
          <h2 className="font-display text-4xl md:text-5xl text-navy">Real People. Real Results.</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { n: "Priya S.", c: "Mumbai", q: "My skin feels visibly brighter in just 3 weeks. The texture is unreal — silky and never greasy." },
            { n: "Aanya R.", c: "Bengaluru", q: "Best serum I've tried. The pigmentation around my cheeks has faded dramatically." },
            { n: "Kavya M.", c: "Delhi", q: "Lightweight, hydrating and the glow is real. It's now a permanent step in my routine." },
          ].map((t, i) => (
            <div key={i} className="glass rounded-3xl p-7 shadow-soft hover:shadow-luxe transition hover:-translate-y-1">
              <div className="flex text-amber-400 mb-3">{Array(5).fill(0).map((_,k)=><Star key={k} className="w-4 h-4 fill-current" />)}</div>
              <p className="text-sm text-navy/80 leading-relaxed">"{t.q}"</p>
              <div className="mt-5 pt-5 border-t border-navy/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-navy text-primary-foreground inline-flex items-center justify-center font-display">{t.n[0]}</div>
                <div>
                  <p className="text-sm font-medium text-navy">{t.n}</p>
                  <p className="text-xs text-muted-foreground">{t.c}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-secondary/40">
        <div className="max-w-3xl mx-auto px-6 md:px-10 py-24">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl md:text-5xl text-navy">Questions, Answered</h2>
          </div>
          <div className="space-y-3">
            {[
              { q: "Is Glowbright suitable for sensitive skin?", a: "Yes. The formula is dermatologically tested, free from parabens & sulfates, and safe for all skin types." },
              { q: "How long until I see results?", a: "Most customers see visible brightness in 2–3 weeks. For best results, use morning & night consistently." },
              { q: "Can I use it with other actives?", a: "Glowbright pairs beautifully with sunscreen and moisturizer. Avoid layering with strong AHAs/BHAs at the same time." },
              { q: "Is Cash on Delivery available?", a: "Yes — COD is available across India, with free shipping on prepaid orders." },
            ].map((f, i) => (
              <details key={i} className="glass rounded-2xl p-5 group">
                <summary className="cursor-pointer flex items-center justify-between font-medium text-navy">
                  {f.q}
                  <span className="text-glow group-open:rotate-45 transition">+</span>
                </summary>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <section className="bg-gradient-navy text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-xs uppercase tracking-widest">
          {[
            { icon: Truck, t: "Free Shipping ₹499+" },
            { icon: Shield, t: "100% Authentic" },
            { icon: Award, t: "Dermatologist Tested" },
            { icon: HeartHandshake, t: "COD Available" },
          ].map((x, i) => (
            <div key={i} className="flex flex-col items-center gap-2 opacity-90">
              <x.icon className="w-5 h-5" />
              <span>{x.t}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 py-24 text-center">
        <h2 className="font-display text-5xl md:text-6xl text-navy">Get Your Glow Today</h2>
        <p className="mt-4 text-muted-foreground">Healthy, glowing skin is just a click away.</p>
        <button onClick={addToCart} className="mt-8 inline-flex items-center gap-2 px-10 py-5 rounded-full bg-gradient-navy text-primary-foreground font-semibold btn-shine shadow-luxe pulse-glow">
          Order Now <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
