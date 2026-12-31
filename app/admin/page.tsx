'use client';
import { useCallback, useEffect, useState } from 'react';
import type { Product } from '@/lib/types';
import { inr } from '@/lib/types';

type Order = {
  id: number; orderNumber: string; customerName: string; phone: string; address: string;
  city: string; pincode: string; paymentMethod: string; paymentStatus: string;
  status: string; total: number; createdAt: string;
  items: { id: number; name: string; price: number; quantity: number }[];
};
const STATUSES = ['Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
const blank = { name: '', description: '', price: 0, mrp: 0, category: 'Toys', ageBand: '3-5 years', stock: 0, imageUrl: '', hidden: false };

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tab, setTab] = useState<'inventory' | 'orders'>('inventory');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<(typeof blank & { id?: number }) | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/products');
    if (!res.ok) { setAuthed(false); return; }
    const data = await res.json();
    setProducts(data.products); setOrders(data.orders); setAuthed(true);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function login() {
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    if (!res.ok) { setError('Wrong password.'); return; }
    setError(''); load();
  }
  async function saveProduct() {
    if (!editing) return;
    const res = await fetch('/api/admin/products', {
      method: editing.id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editing),
    });
    if (!res.ok) { setError((await res.json()).error || 'Save failed'); return; }
    setEditing(null); load();
  }
  async function setStock(p: Product, stock: number) {
    await fetch('/api/admin/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id, stockOnly: true, stock: Math.max(0, stock) }) });
    load();
  }
  async function remove(p: Product) {
    if (!confirm(`Delete ${p.name}?`)) return;
    await fetch(`/api/admin/products?id=${p.id}`, { method: 'DELETE' }); load();
  }
  async function setOrderStatus(id: number, status: string) {
    await fetch('/api/admin/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
    load();
  }

  if (authed === null) return <main className="wrap"><p>Loading…</p></main>;
  if (!authed) return (
    <main className="wrap" style={{ maxWidth: 420 }}>
      <h1>PlayNest Admin</h1>
      <div className="field"><label>Admin password</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && login()} /></div>
      {error && <p style={{ color: '#b91c1c' }}>{error}</p>}
      <button className="btn" onClick={login}>Log in</button>
    </main>
  );

  const revenue = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0);
  const units = products.reduce((s, p) => s + p.stock, 0);
  const alerts = products.filter((p) => p.stock <= 5);
  const visible = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'all' || (filter === 'low' && p.stock > 0 && p.stock <= 5) ||
     (filter === 'out' && p.stock === 0) || (filter === 'hidden' && p.hidden) ||
     (filter === 'attention' && p.stock <= 5)));

  return (
    <main className="wrap">
      <div className="row"><h1 style={{ flex: 1 }}>PlayNest Admin</h1>
        <a href="/">View store</a>
        <button className="btn ghost" onClick={async () => { await fetch('/api/admin/logout', { method: 'POST' }); setAuthed(false); }}>Log out</button></div>
      <div className="row">
        <div className="stat">Revenue<b>{inr(revenue)}</b></div>
        <div className="stat">Orders<b>{orders.length}</b></div>
        <div className="stat">Units in stock<b>{units}</b></div>
        <div className="stat">Low / out of stock<b>{alerts.length}</b></div>
      </div>
      {alerts.length > 0 && <p>Needs attention: {alerts.map((p) => `${p.name} (${p.stock})`).join(', ')}</p>}
      <div className="row" style={{ margin: '16px 0' }}>
        <button className={tab === 'inventory' ? 'btn' : 'btn ghost'} onClick={() => setTab('inventory')}>Inventory</button>
        <button className={tab === 'orders' ? 'btn' : 'btn ghost'} onClick={() => setTab('orders')}>Orders</button>
      </div>

      {tab === 'inventory' && (<>
        <div className="controls">
          <input placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All</option><option value="attention">Needs attention</option>
            <option value="low">Low stock</option><option value="out">Out of stock</option><option value="hidden">Hidden</option>
          </select>
          <button className="btn" onClick={() => setEditing({ ...blank })}>+ Add product</button>
        </div>
        <table><thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Visible</th><th>Actions</th></tr></thead>
          <tbody>{visible.map((p) => (
            <tr key={p.id}><td><b>{p.name}</b><br />{p.category} · {p.ageBand}</td>
              <td>{inr(p.price)}<br /><span className="mrp">{inr(p.mrp)}</span></td>
              <td><div className="row"><button onClick={() => setStock(p, p.stock - 1)}>−</button>
                <input style={{ width: 60 }} type="number" defaultValue={p.stock} key={p.stock}
                  onBlur={(e) => setStock(p, Number(e.target.value))} />
                <button onClick={() => setStock(p, p.stock + 1)}>+</button></div></td>
              <td>{p.hidden ? 'Hidden' : 'Live'}</td>
              <td><div className="row">
                <button className="btn ghost" onClick={() => setEditing({ ...p })}>Edit</button>
                <button className="btn ghost" onClick={async () => {
                  await fetch('/api/admin/products', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...p, hidden: !p.hidden }) }); load();
                }}>{p.hidden ? 'Show' : 'Hide'}</button>
                <button className="btn ghost" onClick={() => remove(p)}>Delete</button>
              </div></td></tr>
          ))}</tbody></table>
      </>)}

      {tab === 'orders' && (
        <table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>{orders.map((o) => (
            <tr key={o.id}><td><b>{o.orderNumber}</b><br />{new Date(o.createdAt).toLocaleString('en-IN')}<br />{o.paymentMethod} · {o.paymentStatus}</td>
              <td>{o.customerName}<br />{o.phone}<br />{o.address}, {o.city} {o.pincode}</td>
              <td>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td>
              <td>{inr(o.total)}</td>
              <td><select value={o.status} onChange={(e) => setOrderStatus(o.id, e.target.value)}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}</select></td></tr>
          ))}</tbody></table>
      )}

      {editing && (<>
        <div className="overlay" onClick={() => setEditing(null)} />
        <div className="modal"><div className="box">
          <h2>{editing.id ? 'Edit product' : 'Add product'}</h2>
          {(['name', 'description', 'category', 'ageBand', 'imageUrl'] as const).map((f) => (
            <div className="field" key={f}><label>{f === 'imageUrl' ? 'Image URL (or /products/… path)' : f}</label>
              <input value={String(editing[f])} onChange={(e) => setEditing({ ...editing, [f]: e.target.value })} /></div>
          ))}
          {(['price', 'mrp', 'stock'] as const).map((f) => (
            <div className="field" key={f}><label>{f === 'mrp' ? 'MRP (₹)' : f === 'price' ? 'Price (₹)' : 'Stock'}</label>
              <input type="number" value={editing[f]} onChange={(e) => setEditing({ ...editing, [f]: Number(e.target.value) })} /></div>
          ))}
          {error && <p style={{ color: '#b91c1c' }}>{error}</p>}
          <div className="row"><button className="btn" onClick={saveProduct}>Save</button>
            <button className="btn ghost" onClick={() => setEditing(null)}>Cancel</button></div>
        </div></div>
      </>)}
    </main>
  );
}
