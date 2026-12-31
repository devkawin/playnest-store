import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendOrderNotification } from '@/lib/order-email';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  const { customerName, phone, address, city, pincode, paymentMethod, promoCode, items } = body;
  if (!customerName?.trim() || !/^[6-9]\d{9}$/.test(String(phone || '')) || !address?.trim() || !city?.trim() || !/^\d{6}$/.test(String(pincode || '')))
    return NextResponse.json({ error: 'Please fill name, a valid 10-digit phone, address, city and 6-digit pincode.' }, { status: 400 });
  if (!Array.isArray(items) || items.length === 0)
    return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });
  const method = ['COD', 'UPI', 'CARD'].includes(paymentMethod) ? paymentMethod : 'COD';

  try {
    const order = await prisma.$transaction(async (tx: any) => {
      let subtotal = 0;
      const lines: { productId: number; name: string; price: number; quantity: number }[] = [];
      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: Number(item.productId) } });
        const qty = Math.max(1, Math.floor(Number(item.quantity) || 0));
        if (!product || product.hidden) throw new Error('A toy in your cart is no longer available.');
        if (product.stock < qty) throw new Error(`Only ${product.stock} left of ${product.name}.`);
        await tx.product.update({ where: { id: product.id }, data: { stock: { decrement: qty } } });
        subtotal += product.price * qty;
        lines.push({ productId: product.id, name: product.name, price: product.price, quantity: qty });
      }
      const discount = String(promoCode || '').toUpperCase() === 'PLAY10' ? Math.round(subtotal * 0.1) : 0;
      const shipping = subtotal - discount >= 999 ? 0 : 79;
      const total = subtotal - discount + shipping;
      const count = await tx.order.count();
      const razorpayConfigured = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
      return tx.order.create({
        data: {
          orderNumber: `PN${100001 + count}`,
          customerName: customerName.trim(), phone: String(phone), address: address.trim(),
          city: city.trim(), pincode: String(pincode), paymentMethod: method,
          paymentStatus: method === 'COD' ? 'PENDING' : razorpayConfigured ? 'PENDING' : 'LINK_TO_FOLLOW',
          subtotal, discount, shipping, total,
          items: { create: lines },
        },
        include: { items: true },
      });
    });
    // Notify the owner by email. Never let an email problem fail the order:
    // sendOrderNotification swallows its own errors, and we guard anyway.
    try {
      await sendOrderNotification(order);
    } catch (e) {
      console.error('[order-email] Unexpected notification error:', e);
    }
    return NextResponse.json({ order });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Could not place order.' }, { status: 400 });
  }
}
