import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const deny = () => NextResponse.json({ error: 'Not authorised.' }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return deny();
  const [products, orders] = await Promise.all([
    prisma.product.findMany({ orderBy: { id: 'asc' } }),
    prisma.order.findMany({ orderBy: { id: 'desc' }, include: { items: true } }),
  ]);
  return NextResponse.json({ products, orders });
}

function clean(body: Record<string, unknown>) {
  return {
    name: String(body.name || '').trim(),
    description: String(body.description || ''),
    tagline: String(body.tagline || ''),
    badge: String(body.badge || ''),
    ageLabel: String(body.ageLabel || ''),
    highlights: typeof body.highlights === 'string' ? body.highlights : JSON.stringify(body.highlights || []),
    price: Math.max(0, Math.floor(Number(body.price) || 0)),
    mrp: Math.max(0, Math.floor(Number(body.mrp) || 0)),
    category: String(body.category || 'Toys'),
    ageBand: String(body.ageBand || '3-5'),
    stock: Math.max(0, Math.floor(Number(body.stock) || 0)),
    imageUrl: String(body.imageUrl || ''),
    hidden: Boolean(body.hidden),
  };
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const data = clean(await req.json());
  if (!data.name || !data.price) return NextResponse.json({ error: 'Name and price are required.' }, { status: 400 });
  return NextResponse.json({ product: await prisma.product.create({ data }) });
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const body = await req.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: 'Missing product id.' }, { status: 400 });
  const data = body.stockOnly
    ? { stock: Math.max(0, Math.floor(Number(body.stock) || 0)) }
    : clean(body);
  return NextResponse.json({ product: await prisma.product.update({ where: { id }, data }) });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdmin())) return deny();
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!id) return NextResponse.json({ error: 'Missing product id.' }, { status: 400 });
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
