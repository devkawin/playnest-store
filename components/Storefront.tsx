'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import { inr } from '@/lib/types';

type Cart = Record<number, number>;

export default function Storefront({ initialProducts }: { initialProducts: Product[] }) {
  const [products] = useState(initialProducts);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [age, setAge] = useState('All');
  const [sort, setSort] = useState('featured');
  const [cart, setCart] = useState<Cart>({});
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const [promo, setPromo] = useState('');
  const [checkout, setCheckout] = useState(false);
  const [form, setForm] = useState({ customerName: '', phone: '', address: '', city: '', pincode: '', paymentMethod: 'COD' });
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<{ orderNumber: string; total: number; paymentStatus: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('playnest_cart') || '{}'));
      setWishlist(JSON.parse(localStorage.getItem('playnest_wishlist') || '[]'));
    } catch { /* ignore */ }
  }, []);
  useEffect(() => { localStorage.setItem('playnest_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('playnest_wishlist', JSON.stringify(wishlist)); }, [wishlist]);

  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];
  const ages = ['All', ...Array.from(new Set(products.map((p) => p.ageBand)))];
  const visible = useMemo(() => {
    let list = products.filter((p) =>
      (category === 'All' || p.category === category) &&
      (age === 'All' || p.ageBand === age) &&
      p.name.toLowerCase().includes(query.toLowerCase()));
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'discount') list = [...list].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
    return list;
  }, [products, query, category, age, sort]);

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === Number(id))!, qty }))
    .filter((x) => x.product && x.qty > 0);
  const subtotal = cartItems.reduce((s, x) => s + x.product.price * x.qty, 0);
  const discount = promo.trim().toUpperCase() === 'PLAY10' ? Math.round(subtotal * 0.1) : 0;
  const shipping = cartItems.length === 0 || subtotal - discount >= 999 ? 0 : 79;
  const total = subtotal - discount + shipping;
  const cartCount = cartItems.reduce((s, x) => s + x.qty, 0);

  const setQty = (p: Product, qty: number) =>
    setCart((c) => ({ ...c, [p.id]: Math.max(0, Math.min(qty, p.stock)) }));
  const toggleWish = (id: number) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  async function placeOrder() {
    setError(''); setBusy(true);
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, promoCode: promo, items: cartItems.map((x) => ({ productId: x.product.id, quantity: x.qty })) }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || 'Could not place order.'); return; }
    setPlaced(data.order); setCart({}); setCheckout(false);
  }

  return (
    <>
      <header className="top"><div className="topin">
        <span className="logo">PlayNest</span>
        <span className="badge">Free shipping over ₹999</span>
        <span className="spacer" />
        <button className="btn ghost" onClick={() => setShowCart(true)}>Cart ({cartCount})</button>
        <a className="adminlink" href="/admin">Admin</a>
      </div></header>

      <main className="wrap">
        <section className="hero">
          <h1>Toys that make childhood brighter</h1>
          <p>Safe, fun, learning-friendly toys for every age. Use code <b>PLAY10</b> for 10% off.</p>
        </section>

        <div className="controls">
          <input placeholder="Search toys…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={age} onChange={(e) => setAge(e.target.value)}>{ages.map((a) => <option key={a}>{a}</option>)}</select>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option><option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option><option value="discount">Biggest discount</option>
          </select>
        </div>

        {visible.length === 0 && <p>No toys match. Try clearing the filters{products.length === 0 ? ' — or seed the database (npm run db:seed)' : ''}.</p>}
        <div className="grid">
          {visible.map((p) => (
            <article className="card" key={p.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb" src={p.imageUrl || '/products/soft-ball.svg'} alt={p.name} onClick={() => setDetail(p)} />
              <div className="body">
                <div className="row"><span className="badge">{p.category}</span><span className="badge">{p.ageBand}</span>
                  {p.stock === 0 && <span className="badge out">Out of stock</span>}
                  {p.stock > 0 && p.stock <= 5 && <span className="badge out">Only {p.stock} left</span>}</div>
                <span className="name" onClick={() => setDetail(p)}>{p.name}</span>
                <div><span className="price">{inr(p.price)}</span><span className="mrp">{inr(p.mrp)}</span>
                  <span className="off">{Math.round((1 - p.price / p.mrp) * 100)}% off</span></div>
                <div className="row actions">
                  <button className="btn" disabled={p.stock === 0} onClick={() => { setQty(p, (cart[p.id] || 0) + 1); setShowCart(true); }}>
                    {p.stock === 0 ? 'Out of stock' : 'Add to cart'}</button>
                  <button className="btn ghost" onClick={() => toggleWish(p.id)}>{wishlist.includes(p.id) ? '♥ Saved' : '♡ Wishlist'}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <footer>PlayNest · Cash on delivery available · <a href="/admin">Owner admin</a></footer>

      {detail && (<>
        <div className="overlay" onClick={() => setDetail(null)} />
        <div className="modal"><div className="box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="detailimg" src={detail.imageUrl} alt={detail.name} />
          <h2>{detail.name}</h2><p>{detail.description}</p>
          <p><span className="price">{inr(detail.price)}</span><span className="mrp">{inr(detail.mrp)}</span></p>
          <p>{detail.stock > 0 ? `${detail.stock} in stock` : 'Out of stock — check back soon'}</p>
          <div className="row">
            <button className="btn" disabled={detail.stock === 0} onClick={() => { setQty(detail, (cart[detail.id] || 0) + 1); setDetail(null); setShowCart(true); }}>Buy now</button>
            <button className="btn ghost" onClick={() => setDetail(null)}>Close</button>
          </div>
        </div></div>
      </>)}

      {showCart && (<>
        <div className="overlay" onClick={() => setShowCart(false)} />
        <aside className="drawer">
          <div className="row"><h2 style={{ flex: 1 }}>Your cart</h2><button className="btn ghost" onClick={() => setShowCart(false)}>Close</button></div>
          {cartItems.length === 0 && <p>Your cart is empty.</p>}
          {cartItems.map(({ product: p, qty }) => (
            <div key={p.id} className="row" style={{ justifyContent: 'space-between', borderBottom: '1px solid #eee', padding: '10px 0' }}>
              <div><b>{p.name}</b><br />{inr(p.price)} × {qty} = {inr(p.price * qty)}</div>
              <div className="qty">
                <button aria-label="Decrease quantity" onClick={() => setQty(p, qty - 1)}>−</button><span className="n">{qty}</span>
                <button aria-label="Increase quantity" onClick={() => setQty(p, qty + 1)} disabled={qty >= p.stock}>+</button>
              </div>
            </div>
          ))}
          {cartItems.length > 0 && (<>
            <div className="field"><label>Promo code</label>
              <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Enter promo code" autoCapitalize="characters" />
              {discount > 0
                ? <p className="promo-msg ok">PLAY10 applied — 10% off your subtotal.</p>
                : promo.trim()
                  ? <p className="promo-msg bad">That code isn’t valid. Try PLAY10 for 10% off.</p>
                  : <p className="promo-msg">Hint: PLAY10 gives 10% off.</p>}
            </div>
            <p className="totals">Subtotal {inr(subtotal)}<br />
              {discount > 0 && <span className="disc">Discount −{inr(discount)}<br /></span>}
              Shipping {shipping === 0 ? 'FREE' : inr(shipping)}<br /><b>Total {inr(total)}</b></p>
            {!checkout && <button className="btn" style={{ width: '100%' }} onClick={() => setCheckout(true)}>Checkout</button>}
          </>)}
          {checkout && (<div>
            <h3>Delivery details</h3>
            {(['customerName', 'phone', 'address', 'city', 'pincode'] as const).map((f) => (
              <div className="field" key={f}><label>{f === 'customerName' ? 'Full name' : f[0].toUpperCase() + f.slice(1)}</label>
                <input value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} /></div>
            ))}
            <div className="field"><label>Payment</label>
              <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="COD">Cash on delivery</option><option value="UPI">UPI</option><option value="CARD">Card</option>
              </select></div>
            {error && <p style={{ color: '#b91c1c' }}>{error}</p>}
            <button className="btn" style={{ width: '100%' }} disabled={busy} onClick={placeOrder}>
              {busy ? 'Placing order…' : `Place order · ${inr(total)}`}</button>
          </div>)}
        </aside>
      </>)}

      {placed && (<>
        <div className="overlay" onClick={() => setPlaced(null)} />
        <div className="modal"><div className="box" style={{ textAlign: 'center' }}>
          <h2>Order placed!</h2>
          <p>Order number <b>{placed.orderNumber}</b> · Total <b>{inr(placed.total)}</b></p>
          <p>{placed.paymentStatus === 'LINK_TO_FOLLOW'
            ? 'We will share a payment link shortly to complete your payment.'
            : 'Pay when your toys arrive. Expected delivery in 3–5 days.'}</p>
          <button className="btn" onClick={() => setPlaced(null)}>Continue shopping</button>
        </div></div>
      </>)}
    </>
  );
}
