import Storefront from '@/components/Storefront';
import { prisma } from '@/lib/prisma';
export const dynamic = 'force-dynamic';
export default async function Home() {
  let products: Awaited<ReturnType<typeof prisma.product.findMany>> = [];
  try { products = await prisma.product.findMany({ where: { hidden: false }, orderBy: { id: 'asc' } }); } catch { products = []; }
  return <Storefront initialProducts={products} />;
}
