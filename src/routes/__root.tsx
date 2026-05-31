import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext, useRouter, HeadContent, Scripts } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl text-navy">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">This page doesn't exist.</p>
        <a href="/" className="inline-block mt-6 px-6 py-3 rounded-full bg-gradient-navy text-primary-foreground text-sm">Go home</a>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => { reportLovableError(error, { boundary: "tanstack_root_error_component" }); }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center space-y-4">
        <h1 className="font-display text-2xl text-navy">Something went wrong</h1>
        <button onClick={() => { router.invalidate(); reset(); }} className="px-6 py-3 rounded-full bg-gradient-navy text-primary-foreground text-sm">Try again</button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "NIRAVÉ Glowbright — Doctor-Formulated Luxury Face Serum" },
      { name: "description", content: "NIRAVÉ Glowbright Face Serum — scientifically formulated by Dr. Sandip Kava. Niacinamide 10% + Hyaluronic Acid 1% for glowing, hydrated, healthy skin." },
      { property: "og:title", content: "NIRAVÉ Glowbright — Doctor-Formulated Luxury Face Serum" },
      { property: "og:description", content: "NIRAVÉ Glowbright Face Serum — scientifically formulated by Dr. Sandip Kava. Niacinamide 10% + Hyaluronic Acid 1% for glowing, hydrated, healthy skin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "NIRAVÉ Glowbright — Doctor-Formulated Luxury Face Serum" },
      { name: "twitter:description", content: "NIRAVÉ Glowbright Face Serum — scientifically formulated by Dr. Sandip Kava. Niacinamide 10% + Hyaluronic Acid 1% for glowing, hydrated, healthy skin." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/75f5d712-5152-4819-8d3a-c503b1b6e2d3/id-preview-83ec1b12--6840ad53-1365-4aaf-a247-0674b4a3231b.lovable.app-1780245513264.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/75f5d712-5152-4819-8d3a-c503b1b6e2d3/id-preview-83ec1b12--6840ad53-1365-4aaf-a247-0674b4a3231b.lovable.app-1780245513264.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
    ],
    scripts: [
      { src: "https://checkout.razorpay.com/v1/checkout.js", defer: true },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <Header />
        <main className="pt-20 min-h-screen">
          <Outlet />
        </main>
        <Footer />
        <Toaster position="top-center" richColors />
      </CartProvider>
    </QueryClientProvider>
  );
}
