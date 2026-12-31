export type Product = {
  id: number; name: string; description: string; price: number; mrp: number;
  category: string; ageBand: string; stock: number; imageUrl: string; hidden: boolean;
};
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
