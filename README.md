# Daylight Cafe Kharian — online ordering

Next.js 15 (App Router) + React 19 + TypeScript + Tailwind v4 storefront for
**Daylight Cafe Kharian**, with a scroll-driven 3D waiter mascot, a 3D flip menu
book, cart, checkout and a Supabase-backed admin panel.

**Good Food, Great Mood** · Noor Plaza, Main GT Road, Kharian · 0302 7517521 ·
Open daily, closes 3:30 AM.

## Run locally

```bash
npm install
cp .env.example .env.local     # optional: add Supabase keys
npm run dev                    # http://localhost:3000
npm run build                  # production build
```

Without Supabase credentials the site runs in **demo mode** on the bundled sample
menu: everything renders and the cart/checkout work, but orders are not persisted
and the admin panel is read-only. Order numbers in demo mode are placeholders and
the customer can always send the order to WhatsApp.

## Supabase setup

1. Create a project (region closest to Pakistan: Mumbai / Singapore).
2. SQL Editor → paste `supabase/migrations/0001_init.sql` → Run.
3. Storage → the public bucket `media` is created by the SQL.
4. Project Settings → API → copy the Project URL and the `service_role` key.
5. Add these to `.env.local` (and to Vercel):

```
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=...        # server only, never NEXT_PUBLIC_
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
SESSION_SECRET=<openssl rand -base64 48>
ADMIN_SETUP_KEY=<one-time random string>
NEXT_PUBLIC_SITE_URL=https://your-domain
```

On the first storefront request the sample catalogue is seeded automatically into
Supabase (guarded by the existing rows, so it only happens once). Edit everything
afterwards from `/admin`.

The `SUPABASE_SERVICE_ROLE_KEY` is only imported by `src/lib/supabase/server.ts`
(`import "server-only"`). Row Level Security is enabled on every table: anonymous
visitors can only read active catalogue rows, never customers, orders or admins.

## Admin panel

Open `/admin`. With Supabase connected and an empty `admins` table, use **Create
admin account** with the `ADMIN_SETUP_KEY`. Passwords are hashed with scrypt and
sessions are signed HMAC cookies (7 days, HttpOnly, SameSite=Lax).

Pages: dashboard, orders (status flow, WhatsApp reply, printable receipt), products
(price, sizes, add-ons, photos, stock), settings (open/closed, delivery fee, phone,
wallets, logo). New orders are polled every 8 s with a toast and a chime.

Without Supabase, admin sign-in falls back to the `ADMIN_EMAIL` / `ADMIN_PASSWORD`
environment variables and every write API returns "Supabase not configured".

## Deploy to Vercel

1. Push this repository to GitHub, import it in Vercel (preset: Next.js).
2. Add the environment variables above to Production and Preview.
3. Deploy, then visit `/admin/login` to create the first admin.
4. Settings → Domains, then set `NEXT_PUBLIC_SITE_URL` and redeploy.

All API routes use only serverless-safe Supabase calls (no filesystem writes, no
long-lived database pools). `vercel.json` pins the functions to `bom1`.

## The mascot

`src/components/Mascot.tsx` renders one persistent waiter. A section observer
determines which section is on screen; when it changes, the mascot exits to the
left edge, swaps pose while off-screen, and slides back in from the left. He hides
in the footer, leaves while drawers are open, cheers after an order, hops when an
item is added, and can be hidden/shown (stored in `localStorage`).

Poses live in `public/mascot/pose-*.webp` (transparent cut-outs, 3:4, cream
background removed). Replace any file with a same-named image to change a pose.
The set covers thumbs-up, pointing, cloche, order notepad, cheer, coffee mug,
thinking, sign and sunglasses.

## Project map

- `src/app/page.tsx` — server-rendered storefront (force-dynamic)
- `src/components/*` — storefront sections, cart/checkout, mascot
- `src/app/api/orders` — validates, re-prices from the database, calls `create_order`
- `src/app/api/admin/*` — session-guarded admin APIs
- `src/lib/data.ts` — Supabase reads + one-time seed + demo fallback
- `src/lib/seed.ts` — sample menu/settings/offers/reviews
- `supabase/migrations/0001_init.sql` — schema, RLS, rate limiter, order function

## Sample / placeholder content

Prices, menu items, reviews, gallery photos and the mascot are **sample data**
created for this build. The verified facts are the business details, the Thursday
Deal (1 Large Pizza + 1L Drink, was Rs 1,800 → Rs 1,600) and the menu sections.
Replace prices and photos from `/admin`.
