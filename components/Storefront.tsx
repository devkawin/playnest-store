'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Product } from '@/lib/types';
import { inr, parseHighlights } from '@/lib/types';

type Cart = Record<number, number>;
type PlacedOrder = { orderNumber: string; total: number; paymentStatus: string; items?: { name: string; quantity: number; price: number }[] };

const CATEGORIES = ['All', 'Building', 'Plush & Soft', 'STEM', 'Puzzles & Games', 'Vehicles & Outdoor', 'Art & Craft', 'Baby & Toddler'];
const AGES = [
  { id: 'all', label: 'All ages' },
  { id: '1-3', label: '1–3 yrs' },
  { id: '3-5', label: '3–5 yrs' },
  { id: '6-8', label: '6–8 yrs' },
  { id: '9+', label: '9+ yrs' },
];
const TRUST = [
  { icon: '🚚', title: 'Free shipping', text: 'On all orders over ₹999' },
  { icon: '🛡️', title: 'Safe materials', text: 'Non-toxic, kid-tested quality' },
  { icon: '↩️', title: '7-day returns', text: 'Easy, no-questions returns' },
  { icon: '💵', title: 'COD available', text: 'Pay when your toys arrive' },
];
const FAQS = [
  { q: 'How long does delivery take?', a: 'Orders are dispatched within 24 hours and usually arrive in 3–5 working days anywhere in India. Shipping is free on orders over ₹999, otherwise a flat ₹79.' },
  { q: 'Can I pay cash on delivery?', a: 'Yes — choose Cash on delivery at checkout and pay when your toys arrive. UPI and card orders receive a secure payment link to complete payment.' },
  { q: 'What if a toy arrives damaged?', a: 'Tell us within 7 days and we will replace it or refund you in full — no questions asked. Just keep the packaging handy for pickup.' },
  { q: 'Are the toys safe for toddlers?', a: 'Every toy lists its recommended age on the card. Toys for ages 1–3 have no small detachable parts and use non-toxic, water-based paints and hypoallergenic fillings.' },
];

export default function Storefront({ initialProducts }: { initialProducts: Product[] }) {
  const [products] = useState(initialProducts);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [age, setAge] = useState('all');
  const [sort, setSort] = useState('featured');
  const [cart, setCart] = useState<Cart>({});
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const [panel, setPanel] = useState<'cart' | 'wishlist' | 'orders' | null>(null);
  const [detail, setDetail] = useState<Product | null>(null);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkout, setCheckout] = useState(false);
  const [form, setForm] = useState({ customerName: '', phone: '', address: '', city: '', pincode: '', paymentMethod: 'COD' });
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('playnest_cart') || '{}'));
      setWishlist(JSON.parse(localStorage.getItem('playnest_wishlist') || '[]'));
      setOrders(JSON.parse(localStorage.getItem('playnest_orders') || '[]'));
    } catch { /* ignore */ }
  }, []);
  useEffect(() => { localStorage.setItem('playnest_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { localStorage.setItem('playnest_wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { localStorage.setItem('playnest_orders', JSON.stringify(orders)); }, [orders]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) =>
      (category === 'All' || p.category === category) &&
      (age === 'all' || p.ageBand === age) &&
      (!q || `${p.name} ${p.category} ${p.tagline || ''}`.toLowerCase().includes(q)));
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'discount') list = [...list].sort((a, b) => (b.mrp - b.price) / b.mrp - (a.mrp - a.price) / a.mrp);
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [products, query, category, age, sort]);

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === Number(id))!, qty }))
    .filter((x) => x.product && x.qty > 0);
  const subtotal = cartItems.reduce((s, x) => s + x.product.price * x.qty, 0);
  const discount = promo === 'PLAY10' ? Math.round(subtotal * 0.1) : 0;
  const shipping = cartItems.length === 0 || subtotal - discount >= 999 ? 0 : 79;
  const total = subtotal - discount + shipping;
  const cartCount = cartItems.reduce((s, x) => s + x.qty, 0);

  const setQty = (p: Product, qty: number) =>
    setCart((c) => ({ ...c, [p.id]: Math.max(0, Math.min(qty, p.stock)) }));
  const toggleWish = (id: number) =>
    setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));
  const shopAge = (id: string) => {
    setAge(id);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };
  function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (code === 'PLAY10') { setPromo(code); setPromoMsg({ ok: true, text: 'PLAY10 applied — 10% off your subtotal.' }); }
    else { setPromo(''); setPromoMsg({ ok: false, text: 'That code isn’t valid. Try PLAY10 for 10% off.' }); }
  }

  async function placeOrder() {
    setError(''); setBusy(true);
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, promoCode: promo, items: cartItems.map((x) => ({ productId: x.product.id, quantity: x.qty })) }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) { setError(data.error || 'Could not place order.'); return; }
    setPlaced(data.order);
    setOrders((o) => [data.order, ...o]);
    setCart({}); setCheckout(false); setPanel(null);
  }

  const priceBlock = (p: Product) => (
    <div><span className="price">{inr(p.price)}</span>
      {p.mrp > p.price && <><span className="mrp">{inr(p.mrp)}</span>
      <span className="off">{Math.round((1 - p.price / p.mrp) * 100)}% off</span></>}
    </div>
  );

  return (
    <>
      <div className="banner">Free shipping on orders over ₹999 · Use code PLAY10 for 10% off</div>
      <header className="top"><div className="topin">
        <a className="brand" href="/">
          <span className="logo-mark" aria-hidden>🧸</span>
          <span className="wordmark">Play<em>Nest</em></span>
        </a>
        <label className="searchpill">
          <span aria-hidden>🔍</span>
          <input placeholder="Search blocks, plush, puzzles..." value={query}
            onChange={(e) => setQuery(e.target.value)} aria-label="Search toys" />
        </label>
        <div className="iconbtns">
          <button className="iconbtn" aria-label="Wishlist" onClick={() => setPanel('wishlist')}>♥
            {wishlist.length > 0 && <span className="count">{wishlist.length}</span>}</button>
          <button className="iconbtn" aria-label="My orders" onClick={() => setPanel('orders')}>📦
            {orders.length > 0 && <span className="count">{orders.length}</span>}</button>
          <button className="iconbtn" aria-label="Cart" onClick={() => setPanel('cart')}>🛒
            {cartCount > 0 && <span className="count">{cartCount}</span>}</button>
          <a className="adminlink" href="/admin">Admin</a>
        </div>
      </div></header>

      <main className="wrap">
        <section className="hero">
          <div>
            <p className="eyebrow">Toys that spark big imaginations</p>
            <h1>Playtime, <span className="red">delivered</span> to your door</h1>
            <p className="lede">Safe, sturdy, joy-tested toys for ages 1 to 9+ — hand-picked for building, cuddling, puzzling and racing, and delivered anywhere in India.</p>
            <p className="shopbyage">Shop by age</p>
            <div className="pills">
              {AGES.slice(1).map((a) => (
                <button key={a.id} className={`pill sun${age === a.id ? ' active' : ''}`} onClick={() => shopAge(a.id)}>{a.label}</button>
              ))}
            </div>
            <div className="hero-cta">
              <button className="btn" onClick={() => { setAge('all'); setCategory('All'); document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' }); }}>
                Shop all toys</button>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/products/hero.jpg" alt="Colourful PlayNest toys flat-lay" />
        </section>

        <section className="trust">
          {TRUST.map((t) => (
            <div className="t" key={t.title}><span className="ic" aria-hidden>{t.icon}</span>
              <div><b>{t.title}</b><span>{t.text}</span></div></div>
          ))}
        </section>

        <section id="shop">
          <div className="shophead">
            <h2>Shop toys</h2>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
              <option value="discount">Biggest discount</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
          <p className="filterlabel">Category</p>
          <div className="pills">
            {CATEGORIES.map((c) => (
              <button key={c} className={`pill${category === c ? ' active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
          <p className="filterlabel">Age</p>
          <div className="pills">
            {AGES.map((a) => (
              <button key={a.id} className={`pill sun${age === a.id ? ' active' : ''}`} onClick={() => setAge(a.id)}>{a.label}</button>
            ))}
          </div>

          {visible.length === 0 && (
            <div className="empty">
              <p><b>No toys match those filters.</b></p>
              <p>{products.length === 0 ? 'The shelves are being stocked — please check back in a moment.' : 'Try a different category or age group.'}</p>
              <button className="btn ghost" onClick={() => { setCategory('All'); setAge('all'); setQuery(''); }}>Clear filters</button>
            </div>
          )}
          <div className="grid">
            {visible.map((p) => (
              <article className="card" key={p.id}>
                <div className="photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="thumb" src={p.imageUrl} alt={p.name} loading="lazy" onClick={() => setDetail(p)} />
                  <div className="badges">
                    {p.badge && <span className="badge">{p.badge}</span>}
                    {p.ageLabel && <span className="badge teal">{p.ageLabel}</span>}
                    {p.stock === 0 && <span className="badge out">Out of stock</span>}
                  </div>
                  <button className={`heart${wishlist.includes(p.id) ? ' on' : ''}`} aria-label="Toggle wishlist"
                    onClick={() => toggleWish(p.id)}>{wishlist.includes(p.id) ? '♥' : '♡'}</button>
                </div>
                <div className="body">
                  <span className="cat">{p.category}</span>
                  <span className="name" onClick={() => setDetail(p)}>{p.name}</span>
                  {p.tagline && <p className="tagline">{p.tagline}</p>}
                  {priceBlock(p)}
                  {p.stock > 0 && p.stock <= 5 && <span className="stocknote">Only {p.stock} left — order soon</span>}
                  <div className="actions">
                    <button className="btn" disabled={p.stock === 0}
                      onClick={() => { setQty(p, (cart[p.id] || 0) + 1); setPanel('cart'); }}>
                      {p.stock === 0 ? 'Out of stock' : 'Add to cart'}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="faq">
          <h2>Good questions</h2>
          {FAQS.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </section>
      </main>

      <footer><div className="footin">
        <span className="wordmark">Play<em>Nest</em></span>
        <span>Safe, sturdy, joy-tested toys · COD available · Free shipping over ₹999</span>
        <span className="spacer" />
        <a href="#shop">Shop toys</a>
        <a href="/admin">Owner admin</a>
      </div></footer>

      {detail && (<>
        <div className="overlay" onClick={() => setDetail(null)} />
        <div className="modal"><div className="box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="detailimg" src={detail.imageUrl} alt={detail.name} />
          <div className="row" style={{ marginTop: 14 }}>
            {detail.badge && <span className="badge">{detail.badge}</span>}
            {detail.ageLabel && <span className="badge teal">{detail.ageLabel}</span>}
            <span className="cat" style={{ color: 'var(--teal)', fontWeight: 900, fontSize: 12, textTransform: 'uppercase', letterSpacing: '.07em' }}>{detail.category}</span>
          </div>
          <h2 style={{ margin: '8px 0 4px', fontSize: 27 }}>{detail.name}</h2>
          {detail.tagline && <p style={{ color: 'var(--muted)', margin: '0 0 10px' }}>{detail.tagline}</p>}
          <p>{detail.description}</p>
          {parseHighlights(detail).length > 0 && (
            <ul className="highlights">{parseHighlights(detail).map((h) => <li key={h}>{h}</li>)}</ul>
          )}
          {priceBlock(detail)}
          <p>{detail.stock > 0 ? `${detail.stock} in stock` : 'Out of stock — check back soon'}</p>
          <div className="row">
            <button className="btn" disabled={detail.stock === 0}
              onClick={() => { setQty(detail, (cart[detail.id] || 0) + 1); setDetail(null); setPanel('cart'); }}>
              {detail.stock === 0 ? 'Out of stock' : 'Add to cart'}</button>
            <button className="btn ghost" onClick={() => toggleWish(detail.id)}>
              {wishlist.includes(detail.id) ? '♥ Saved' : '♡ Wishlist'}</button>
            <button className="btn ghost" onClick={() => setDetail(null)}>Close</button>
          </div>
        </div></div>
      </>)}

      {panel && (<>
        <div className="overlay" onClick={() => setPanel(null)} />
        <aside className="drawer">
          <div className="row">
            <h2 style={{ flex: 1, margin: '4px 0' }}>
              {panel === 'cart' ? 'Your cart' : panel === 'wishlist' ? 'Your wishlist' : 'Your orders'}</h2>
            <button className="btn ghost" onClick={() => setPanel(null)}>Close</button>
          </div>

          {panel === 'wishlist' && (<>
            {wishlist.length === 0 && <p>Nothing saved yet — tap the heart on any toy to save it here.</p>}
            {products.filter((p) => wishlist.includes(p.id)).map((p) => (
              <div key={p.id} className="cartline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imageUrl} alt={p.name} />
                <div className="grow"><b>{p.name}</b><br />{inr(p.price)}</div>
                <button className="btn" disabled={p.stock === 0}
                  onClick={() => { setQty(p, (cart[p.id] || 0) + 1); setPanel('cart'); }}>Add</button>
                <button className="iconbtn" aria-label="Remove from wishlist" onClick={() => toggleWish(p.id)}>✕</button>
              </div>
            ))}
          </>)}

          {panel === 'orders' && (<>
            {orders.length === 0 && <p>No orders yet on this device. Your placed orders will show up here.</p>}
            {orders.map((o) => (
              <div key={o.orderNumber} className="ordercard">
                <b>{o.orderNumber}</b> · {inr(o.total)}<br />
                <span style={{ color: 'var(--muted)', fontSize: 14 }}>
                  {(o.items || []).map((i) => `${i.name} × ${i.quantity}`).join(', ')}
                  {o.paymentStatus === 'LINK_TO_FOLLOW' ? ' · Payment link to follow' : ' · Pay on delivery'}
                </span>
              </div>
            ))}
          </>)}

          {panel === 'cart' && (<>
            {cartItems.length === 0 && <p>Your cart is empty.</p>}
            {cartItems.map(({ product: p, qty }) => (
              <div key={p.id} className="cartline">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.imageUrl} alt={p.name} />
                <div className="grow"><b>{p.name}</b><br />{inr(p.price)} × {qty} = {inr(p.price * qty)}</div>
                <div className="qty">
                  <button aria-label="Decrease quantity" onClick={() => setQty(p, qty - 1)}>−</button>
                  <span className="n">{qty}</span>
                  <button aria-label="Increase quantity" onClick={() => setQty(p, qty + 1)} disabled={qty >= p.stock}>+</button>
                </div>
              </div>
            ))}
            {cartItems.length > 0 && (<>
              <div className="field"><label>Promo code</label>
                <div className="promorow">
                  <input value={promoInput} onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter code (try PLAY10)" autoCapitalize="characters"
                    onKeyDown={(e) => e.key === 'Enter' && applyPromo()} />
                  <button className="btn teal" onClick={applyPromo}>Apply</button>
                </div>
                {promoMsg
                  ? <p className={`promo-msg ${promoMsg.ok ? 'ok' : 'bad'}`}>{promoMsg.text}</p>
                  : <p className="promo-msg">Hint: PLAY10 gives 10% off.</p>}
              </div>
              <p className="totals">Subtotal {inr(subtotal)}<br />
                {discount > 0 && <span className="disc">Discount −{inr(discount)}<br /></span>}
                Shipping {shipping === 0 ? 'FREE' : inr(shipping)}<br /><b>Total {inr(total)}</b></p>
              {!checkout && <button className="btn" style={{ width: '100%' }} onClick={() => setCheckout(true)}>Checkout</button>}
            </>)}
            {checkout && cartItems.length > 0 && (<div>
              <h3>Delivery details</h3>
              {(['customerName', 'phone', 'address', 'city', 'pincode'] as const).map((f) => (
                <div className="field" key={f}>
                  <label>{f === 'customerName' ? 'Full name' : f[0].toUpperCase() + f.slice(1)}</label>
                  <input value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                    inputMode={f === 'phone' || f === 'pincode' ? 'numeric' : undefined} />
                </div>
              ))}
              <div className="field"><label>Payment</label>
                <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                  <option value="COD">Cash on delivery</option>
                  <option value="UPI">UPI</option>
                  <option value="CARD">Card</option>
                </select></div>
              {error && <p style={{ color: '#b91c1c', fontWeight: 700 }}>{error}</p>}
              <button className="btn" style={{ width: '100%' }} disabled={busy} onClick={placeOrder}>
                {busy ? 'Placing order…' : `Place order · ${inr(total)}`}</button>
            </div>)}
          </>)}
        </aside>
      </>)}

      {placed && (<>
        <div className="overlay" onClick={() => setPlaced(null)} />
        <div className="modal"><div className="box" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 46 }} aria-hidden>🎉</div>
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
