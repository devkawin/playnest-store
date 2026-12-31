# PlayNest — Kids' Toy Ecommerce Store

A complete, ready-to-sell kids' toy store: storefront with search, category/age
filters and sorting, product details, wishlist, cart (quantities capped at
stock), promo code **PLAY10** (10% off), free shipping over ₹999 (else ₹79),
checkout with delivery validation, and an owner admin panel with stock and
order management.

**Stack:** Next.js (App Router, TypeScript) · Prisma · Postgres (Neon/Supabase)
· deploys on **Netlify** · optional Razorpay for online payments.

## Features

- 12 seeded toys with ₹ pricing, MRP discounts, categories, age bands, stock
- Cart + wishlist (saved in the shopper's browser)
- Checkout: name, phone, address, city, pincode validation; COD / UPI / Card
  (UPI/card are recorded as *payment-link-to-follow* until Razorpay keys are set)
- Orders deduct stock; cancelling an order restores it; sold-out toys can't
  be added to cart
- Admin at `/admin` (password-protected): revenue/orders/low-stock dashboard,
  inventory (adjust stock, add/edit/hide/delete products), orders
  (Confirmed → Packed → Shipped → Delivered / Cancelled)

## Run locally

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL and ADMIN_PASSWORD
npm run db:push        # create tables
npm run db:seed        # add the 12 toys
npm run dev            # http://localhost:3000  (admin at /admin)
```

You need a Postgres database first — create a free one at
[Neon](https://neon.tech) or [Supabase](https://supabase.com) and copy its
connection string into `DATABASE_URL`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Postgres connection string (Neon/Supabase) |
| `ADMIN_PASSWORD` | Yes | Password for the `/admin` panel |
| `RESEND_API_KEY` | No | Enables new-order email notifications via [Resend](https://resend.com) |
| `ORDER_NOTIFY_EMAIL` | No | Inbox that receives new-order emails (default `yes.kawin@gmail.com`) |
| `RESEND_FROM` | No | Sender address (default `PlayNest Orders <onboarding@resend.dev>`) |
| `RAZORPAY_KEY_ID` | No | Enables Razorpay online payments |
| `RAZORPAY_KEY_SECRET` | No | Razorpay secret key |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | No | Razorpay key ID exposed to the browser |

Never commit real values — `.env` is git-ignored; use `.env.example` as the template.

## Push to GitHub

1. Create a new empty repository on GitHub (e.g. `playnest-store`), no README.
2. In this folder:

```bash
git init
git add .
git commit -m "PlayNest toy store"
git branch -M main
git remote add origin https://github.com/<your-username>/playnest-store.git
git push -u origin main
```

## Deploy on Netlify

1. Go to [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project**.
2. Choose **GitHub** and select the `playnest-store` repository.
3. Build settings are read from `netlify.toml` automatically
   (build command `npm run build`, Next.js runtime plugin). Leave them as detected.
4. Before the first deploy (or under **Site settings → Environment variables**),
   add `DATABASE_URL` and `ADMIN_PASSWORD` (and Razorpay keys if you have them).
5. Click **Deploy**. Netlify builds the site and gives you a public link like
   `https://playnest-store.netlify.app`.
6. Create the tables and seed the toys once, from your computer, pointing at
   the same database:

```bash
DATABASE_URL="<your production connection string>" npm run db:push
DATABASE_URL="<your production connection string>" npm run db:seed
```

7. Open your Netlify link to shop, and `<your-link>/admin` to manage stock
   and orders. Every future `git push` redeploys automatically.

## Order email notifications

When an order is placed, the store can email the owner the order details
(customer, phone, address, payment, items and total, with a link to `/admin`).
It uses [Resend](https://resend.com) — no extra packages, just its HTTP API:

1. Create a free Resend account and an API key.
2. Set `RESEND_API_KEY` (and optionally `ORDER_NOTIFY_EMAIL` / `RESEND_FROM`)
   in `.env` locally, or in Netlify under **Site settings → Environment
   variables**, then redeploy.
3. The default sender `onboarding@resend.dev` can send to the email address
   of your own Resend account, which is enough for owner notifications. To
   send from your own domain, verify it in Resend and set `RESEND_FROM`.

If `RESEND_API_KEY` is missing or sending fails, the order still goes through
— the failure is only logged.

## Custom domain

In Netlify: **Site settings → Domain management → Add a domain**, enter your
domain (e.g. `playnest.in`), then add the DNS records Netlify shows you at
your registrar. HTTPS certificates are issued automatically.

## Enabling Razorpay later

Create a [Razorpay](https://razorpay.com) merchant account, copy the Key ID
and Key Secret into the env vars above (locally in `.env`, on Netlify under
Environment variables), and redeploy. Until then, UPI/card orders are saved as
payment-link-to-follow and cash on delivery works end to end.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Production build (runs `prisma generate` first) |
| `npm start` | Run the production build locally |
| `npm run db:push` | Create/update database tables from the Prisma schema |
| `npm run db:seed` | Seed/update the 12 starter toys |
