export type Product = {
  id: number; name: string; description: string; tagline?: string; badge?: string;
  ageLabel?: string; highlights?: string; price: number; mrp: number;
  category: string; ageBand: string; stock: number; imageUrl: string; hidden: boolean;
};
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export function parseHighlights(p: Product): string[] {
  try {
    const v = JSON.parse(p.highlights || '[]');
    if (Array.isArray(v)) return v.filter((x) => typeof x === 'string');
  } catch { /* fall through */ }
  return (p.highlights || '').split('|').map((s) => s.trim()).filter(Boolean);
}
