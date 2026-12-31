import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdmin } from '@/lib/auth';
export const dynamic = 'force-dynamic';
const STATUSES = ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export async function PATCH(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Not authorised.' }, { status: 401 });
  const { id, status } = await req.json();
  if (!STATUSES.includes(status)) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  const order = await prisma.order.findUnique({ where: { id: Number(id) }, include: { items: true } });
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  await prisma.$transaction(async (tx: any) => {
    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      for (const item of order.items) {
        if (item.productId)
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } }).catch(() => null);
      }
    }
    await tx.order.update({ where: { id: order.id }, data: { status } });
  });
  return NextResponse.json({ ok: true });
}
