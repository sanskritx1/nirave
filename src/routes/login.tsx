import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: typeof s.redirect === "string" ? s.redirect : "/account",
  }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const { redirect } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: name },
          },
        });
        if (error) throw error;
        toast.success("Account created! Check your inbox to verify.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back");
        nav({ to: redirect as any });
      }
    } catch (err: any) {
      toast.error(err.message ?? "Auth failed");
    } finally { setLoading(false); }
  };

  const input = "w-full px-4 py-3 rounded-xl border bg-background focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="min-h-[80vh] grid place-items-center px-6 py-12">
      <div className="glass rounded-3xl p-8 w-full max-w-md shadow-luxe">
        <h1 className="font-display text-3xl text-navy text-center">{mode === "signin" ? "Welcome Back" : "Create Account"}</h1>
        <p className="text-sm text-muted-foreground text-center mt-1">Glow with NIRAVÉ</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          {mode === "signup" && (
            <input required placeholder="Full name" className={input} value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <input required type="email" placeholder="Email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} />
          <input required type="password" placeholder="Password (min 6 chars)" minLength={6} className={input} value={password} onChange={(e) => setPassword(e.target.value)} />
          <button disabled={loading} className="w-full py-3 rounded-full bg-gradient-navy text-primary-foreground font-semibold btn-shine">
            {loading ? "Please wait…" : mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-4 w-full text-sm text-muted-foreground hover:text-navy">
          {mode === "signin" ? "New to NIRAVÉ? Create account" : "Have an account? Sign in"}
        </button>

        <Link to="/" className="block mt-2 text-center text-xs text-muted-foreground hover:text-navy">← Back to home</Link>
      </div>
    </div>
  );
}
