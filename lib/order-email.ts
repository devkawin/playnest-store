// Order notification email via Resend (https://resend.com).
// Fire-and-forget from the caller's perspective: this never throws, so an
// email problem can never fail an order that has already been placed.

type OrderItemLike = { name: string; price: number; quantity: number };

export type OrderLike = {
  orderNumber: string;
  customerName: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: OrderItemLike[];
};

const ADMIN_URL = 'https://playnest-store.netlify.app/admin';

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendOrderNotification(order: OrderLike): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[order-email] RESEND_API_KEY not set — skipping notification for ${order.orderNumber}`);
    return;
  }
  const to = process.env.ORDER_NOTIFY_EMAIL || 'yes.kawin@gmail.com';
  const from = process.env.RESEND_FROM || 'PlayNest Orders <onboarding@resend.dev>';
  const subject = `New PlayNest order ${order.orderNumber} — ₹${order.total}`;

  const itemLines = order.items.map(
    (i) => `- ${i.name} × ${i.quantity} = ₹${i.price * i.quantity}`,
  );
  const text = [
    `New PlayNest order ${order.orderNumber}`,
    '',
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}, ${order.city} — ${order.pincode}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    '',
    'Items:',
    ...itemLines,
    '',
    `Subtotal: ₹${order.subtotal}`,
    `Discount: -₹${order.discount}`,
    `Shipping: ₹${order.shipping}`,
    `Total: ₹${order.total}`,
    '',
    `Manage this order: ${ADMIN_URL}`,
  ].join('\n');

  const itemRows = order.items
    .map(
      (i) =>
        `<tr><td>${esc(i.name)}</td><td style="text-align:center">${i.quantity}</td><td style="text-align:right">₹${i.price * i.quantity}</td></tr>`,
    )
    .join('');
  const html = `
<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#222">
  <h2 style="color:#e8442e">New PlayNest order ${esc(order.orderNumber)}</h2>
  <p><strong>Customer:</strong> ${esc(order.customerName)}<br>
  <strong>Phone:</strong> ${esc(order.phone)}<br>
  <strong>Address:</strong> ${esc(order.address)}, ${esc(order.city)} — ${esc(order.pincode)}<br>
  <strong>Payment:</strong> ${esc(order.paymentMethod)} (${esc(order.paymentStatus)})</p>
  <table style="width:100%;border-collapse:collapse" cellpadding="6">
    <tr style="background:#fdf1e0"><th align="left">Item</th><th>Qty</th><th align="right">Amount</th></tr>
    ${itemRows}
    <tr><td colspan="2">Subtotal</td><td style="text-align:right">₹${order.subtotal}</td></tr>
    <tr><td colspan="2">Discount</td><td style="text-align:right">-₹${order.discount}</td></tr>
    <tr><td colspan="2">Shipping</td><td style="text-align:right">₹${order.shipping}</td></tr>
    <tr style="font-weight:bold"><td colspan="2">Total</td><td style="text-align:right">₹${order.total}</td></tr>
  </table>
  <p><a href="${ADMIN_URL}" style="color:#0e9594">Manage this order in PlayNest Admin</a></p>
</div>`.trim();

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text, html }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error(`[order-email] Resend failed (${res.status}) for ${order.orderNumber}: ${detail}`);
    } else {
      console.log(`[order-email] Notification sent for ${order.orderNumber} to ${to}`);
    }
  } catch (e) {
    console.error(`[order-email] Failed to send notification for ${order.orderNumber}:`, e);
  }
}
