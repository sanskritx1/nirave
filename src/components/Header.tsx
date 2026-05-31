import { useEffect, useState } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { ShoppingBag, User, Menu, X, Search } from "lucide-react";
import { useCart, formatINR } from "@/lib/cart";
import { supabase } from "@/integrations/supabase/client";

export function Header() {
  const cart = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const { location } = useRouterState();
  const nav = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setUserId(s?.user.id ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled ? "py-3" : "py-5"
      }`}
    >
      <div className={`mx-3 md:mx-6 rounded-2xl transition-all duration-500 ${scrolled ? "glass shadow-soft" : ""}`}>
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-baseline gap-1">
            <span className="font-display text-2xl md:text-3xl tracking-[0.25em] text-navy">NIRAVÉ</span>
          </Link>

          <nav className="hidden md:flex items-center gap-9 text-sm font-medium text-navy/80">
            <Link to="/" className="hover:text-navy transition-colors">Home</Link>
            <Link to="/shop" className="hover:text-navy transition-colors">Shop</Link>
            <Link to="/product/$slug" params={{ slug: "glowbright-face-serum" }} className="hover:text-navy transition-colors">Glowbright</Link>
            <a href="/#science" className="hover:text-navy transition-colors">Science</a>
            <a href="/#story" className="hover:text-navy transition-colors">Our Story</a>
          </nav>

          <div className="flex items-center gap-1 md:gap-2">
            <button aria-label="Search" className="hidden md:inline-flex w-10 h-10 items-center justify-center rounded-full hover:bg-ice transition">
              <Search className="w-4 h-4 text-navy" />
            </button>
            <button
              aria-label="Account"
              onClick={() => nav({ to: userId ? "/account" : "/login" })}
              className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-ice transition"
            >
              <User className="w-4 h-4 text-navy" />
            </button>
            <button
              aria-label="Cart"
              onClick={cart.open}
              className="relative w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-ice transition"
            >
              <ShoppingBag className="w-4 h-4 text-navy" />
              {cart.count > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-navy text-[10px] font-semibold text-primary-foreground inline-flex items-center justify-center">
                  {cart.count}
                </span>
              )}
            </button>
            <button onClick={() => setMobileOpen((v) => !v)} className="md:hidden w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-ice">
              {mobileOpen ? <X className="w-5 h-5 text-navy" /> : <Menu className="w-5 h-5 text-navy" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden px-6 pb-5 space-y-2 text-navy">
            <Link to="/" className="block py-2">Home</Link>
            <Link to="/shop" className="block py-2">Shop</Link>
            <Link to="/product/$slug" params={{ slug: "glowbright-face-serum" }} className="block py-2">Glowbright</Link>
            <a href="/#science" className="block py-2">Science</a>
            <a href="/#story" className="block py-2">Our Story</a>
          </div>
        )}
      </div>

      <CartDrawer />
    </header>
  );
}

function CartDrawer() {
  const cart = useCart();
  const nav = useNavigate();
  if (!cart.isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-navy/30 backdrop-blur-sm animate-fade-up" onClick={cart.close} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-md bg-background shadow-luxe flex flex-col animate-[slide-in-right_.4s_ease-out]">
        <div className="px-6 py-5 flex items-center justify-between border-b">
          <h3 className="font-display text-2xl text-navy">Your Bag</h3>
          <button onClick={cart.close} className="w-9 h-9 inline-flex items-center justify-center rounded-full hover:bg-ice">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {cart.items.length === 0 && (
            <div className="text-center py-20 space-y-3">
              <p className="font-display text-2xl text-navy">Your bag is empty</p>
              <p className="text-sm text-muted-foreground">Discover the glow your skin deserves.</p>
              <button onClick={() => { cart.close(); nav({ to: "/shop" }); }} className="mt-4 px-6 py-3 rounded-full bg-gradient-navy text-primary-foreground text-sm font-medium btn-shine">
                Shop the Serum
              </button>
            </div>
          )}
          {cart.items.map((it) => (
            <div key={it.productId} className="flex gap-4 glass rounded-xl p-3">
              <img src={it.image} alt={it.title} className="w-20 h-20 rounded-lg object-cover bg-ice" />
              <div className="flex-1">
                <p className="text-sm font-medium text-navy line-clamp-2">{it.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{formatINR(it.price)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="inline-flex items-center border rounded-full bg-background">
                    <button className="w-7 h-7" onClick={() => cart.update(it.productId, it.quantity - 1)}>−</button>
                    <span className="w-6 text-center text-sm">{it.quantity}</span>
                    <button className="w-7 h-7" onClick={() => cart.update(it.productId, it.quantity + 1)}>+</button>
                  </div>
                  <button onClick={() => cart.remove(it.productId)} className="text-xs text-muted-foreground hover:text-destructive ml-auto">Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {cart.items.length > 0 && (
          <div className="border-t px-6 py-5 space-y-3 bg-secondary/40">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Subtotal</span>
              <span className="font-display text-xl text-navy">{formatINR(cart.subtotal)}</span>
            </div>
            <button onClick={() => { cart.close(); nav({ to: "/cart" }); }} className="w-full py-3 rounded-full border border-navy text-navy text-sm font-medium hover:bg-navy hover:text-primary-foreground transition">
              View Cart
            </button>
            <button onClick={() => { cart.close(); nav({ to: "/checkout" }); }} className="w-full py-3 rounded-full bg-gradient-navy text-primary-foreground text-sm font-semibold btn-shine pulse-glow">
              Secure Checkout
            </button>
            <p className="text-[11px] text-center text-muted-foreground">Free shipping on prepaid orders · Cash on Delivery available</p>
          </div>
        )}
      </aside>
    </div>
  );
}
