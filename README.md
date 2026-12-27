# Zinora Fits — Affordable Luxury African Fashion

Next.js 16 (App Router, Turbopack) + React 19 + TypeScript e-commerce storefront and protected Admin Studio for **Zinora Fits** (Lagos, Nigeria), configured for **Vercel** deployment.

## Key Features

- **Mobile-First & Desktop Kaira Purple Storefront**: Auto-playing 3-slide hero CMS (keyboard, swipe, and drag enabled), continuous-scroll `/shop` catalog synced with URL filters & search, 4-column lookbook gallery, dynamic `/products/[slug]` pages, `/track` order tracker, `/policies` legal hub, and floating WhatsApp Atelier Concierge.
- **Geo-Aware Multi-Currency**: Automatically detects visitor location via Vercel's `x-vercel-ip-country` header (Nigeria → **NGN `₦`**, UK & British territories → **GBP `£`**, international → **USD `$`**), with a live manual currency switcher.
- **Offline-Capable PWA (`zinora-pwa-v3`)**: Service worker caches lookbook/catalog assets (including Supabase Storage public images) and handles offline navigation & RSC fallbacks while bypassing `/api/` and `/admin`.
- **Protected Admin Studio (`/admin`)**: Signed HTTP-only cookie auth (`sameSite: "strict"`, logout token revocation), live KPI telemetry, order & payment status controls, catalog editor (color swatches, stock counts, copy accordions), editable 3-slide hero/collections/story/lookbook CMS, image library (`4 MB` max per upload on Vercel), inbox & subscribers, business profile/socials, integration health badges, and demo-only reset control.
- **Production Stack**: **Supabase** (Postgres + RLS + Storage), **Paystack** (hosted checkout, amount/currency verification, HMAC-SHA512 webhook), and **Resend** (HTML-escaped transactional emails dispatched via Next.js 16 `after()`).

## Local Development

```bash
npm install
npm run dev
```

When Supabase environment variables are omitted locally, content/orders fall back to `/data/*.json` and uploaded images save to `/public/uploads/`.

## Deploy on Vercel

1. **Provision Supabase (required on Vercel)**:
   - Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor. This creates the tables with **Row Level Security enabled** (locking out direct public `anon` PostgREST access), adds payment reconciliation columns, and configures the public `zinora-media` Storage bucket.
2. **Import into Vercel**:
   - Connect this GitHub repository to Vercel (`vercel.json` specifies Next.js automatically).
   - Under **Project Settings → Environment Variables**, add the variables from [`.env.example`](.env.example):
     - **Required**: `NEXT_PUBLIC_SITE_URL`, `ADMIN_PASSCODE`, `ADMIN_SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET=zinora-media`.
     - **Payments**: `PAYSTACK_SECRET_KEY`, `PAYSTACK_CURRENCY_MODE` (`ngn` or `multi`).
     - **Emails**: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `ADMIN_NOTIFICATION_EMAIL`.
3. **Configure Paystack & Resend**:
   - Point your Paystack Webhook URL to `https://<your-domain>/api/webhooks/paystack`.
   - Verify your sending domain in Resend so `RESEND_FROM_EMAIL` delivers reliably.
4. **Go Live Checklist**:
   - Sign in at `https://<your-domain>/admin` and confirm all badges under **Settings → Production Integrations Status** are active.
   - Click **Clear Demo Orders & Inquiries** (removes only built-in sample IDs, keeping real customer records intact).

> **Note on Serverless Plans & Rate Limiting**: Real commercial stores on Vercel require **Vercel Pro** (Hobby is non-commercial). Built-in IP rate limiting and logout token revocation are stored per-instance in memory; for distributed multi-region enforcement, back them with a shared store such as Upstash Redis.

## Scripts

- `npm run dev` — Start local development server
- `npm run lint` — Run ESLint
- `npm run build` — Build optimized production bundle
- `npm run start` — Serve production build
