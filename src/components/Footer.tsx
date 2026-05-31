import { Link } from "@tanstack/react-router";
import { Instagram, Mail, Shield, Truck, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-32 bg-gradient-navy text-primary-foreground">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="font-display text-3xl tracking-[0.3em]">NIRAVÉ</div>
          <p className="mt-4 text-sm text-primary-foreground/70 leading-relaxed">
            Doctor-formulated luxury skincare for radiant, healthy skin. Made in India with clinically proven ingredients.
          </p>
          <div className="mt-5 flex gap-3">
            <a href="#" className="w-9 h-9 rounded-full bg-primary-foreground/10 inline-flex items-center justify-center hover:bg-primary-foreground/20 transition"><Instagram className="w-4 h-4" /></a>
            <a href="mailto:hello@nirave.in" className="w-9 h-9 rounded-full bg-primary-foreground/10 inline-flex items-center justify-center hover:bg-primary-foreground/20 transition"><Mail className="w-4 h-4" /></a>
          </div>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4">Shop</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><Link to="/shop" className="hover:text-primary-foreground">All Products</Link></li>
            <li><Link to="/product/$slug" params={{ slug: "glowbright-face-serum" }} className="hover:text-primary-foreground">Glowbright Serum</Link></li>
            <li><Link to="/cart" className="hover:text-primary-foreground">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-primary-foreground/70">
            <li><a href="/#story" className="hover:text-primary-foreground">Our Story</a></li>
            <li><a href="/#science" className="hover:text-primary-foreground">The Science</a></li>
            <li><a href="/#faq" className="hover:text-primary-foreground">FAQ</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg mb-4">Promise</h4>
          <ul className="space-y-3 text-sm text-primary-foreground/70">
            <li className="flex items-center gap-2"><Shield className="w-4 h-4" /> 100% Authentic</li>
            <li className="flex items-center gap-2"><Truck className="w-4 h-4" /> Free Shipping ₹499+</li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> COD Available</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-primary-foreground/60">
          <p>© {new Date().getFullYear()} NIRAVÉ Skincare. All rights reserved.</p>
          <p>Crafted with care · Dermatologically tested</p>
        </div>
      </div>
    </footer>
  );
}
