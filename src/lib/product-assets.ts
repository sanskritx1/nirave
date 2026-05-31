import heroImg from "@/assets/serum-hero.png";
import boxImg from "@/assets/serum-box.png";

// Map product slugs to imported assets (DB stores text references; assets ship via Vite)
export const productImages: Record<string, string[]> = {
  "glowbright-face-serum": [heroImg, boxImg],
};

export function getProductImages(slug: string): string[] {
  return productImages[slug] ?? [heroImg];
}
