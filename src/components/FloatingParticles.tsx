import { useEffect, useRef } from "react";

export function FloatingParticles({ count = 18 }: { count?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const s = document.createElement("span");
      const size = 4 + Math.random() * 10;
      s.style.cssText = `
        position:absolute; left:${Math.random() * 100}%; top:${Math.random() * 100}%;
        width:${size}px; height:${size}px; border-radius:9999px;
        background: radial-gradient(circle at 30% 30%, rgba(255,255,255,.9), rgba(160,200,235,.15));
        box-shadow: 0 0 12px rgba(120,180,235,.5);
        animation: float ${5 + Math.random() * 6}s ease-in-out ${Math.random() * 4}s infinite;
        opacity:${0.4 + Math.random() * 0.5};
      `;
      el.appendChild(s);
    }
  }, [count]);
  return <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />;
}
