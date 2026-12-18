# Zinora Fits — Affordable Luxury African Fashion

Next.js 16 (App Router) + TypeScript e-commerce storefront for **Zinora Fits** (Lagos, Nigeria).

## Features

- **Brand & Editorial Design**: Espresso, gold, and warm cream palette with `Playfair Display` + `Inter` typography.
- **Multi-Currency Storefront**: Defaults to **NGN (`₦`)** with a live currency switcher for **USD (`$`)** and **GBP (`£`)**.
- **Catalog & Product Pages**: Filterable `/shop` (Men, Women, Children, search, price sort) and dynamic `/products/[slug]` pages with color swatches, size selectors, and care/delivery accordions.
- **Persistent Bag & Wishlist**: Slide-over MiniCart drawer with free Lagos delivery progress (`₦100,000` threshold), full `/cart` page, and promo code support (`ZINORA10`).
- **Admin Studio (`/admin`)**: Upload and replace every image across Collections, Atelier Story, Products/Creations, and Lookbook Gallery, plus publish new creations directly to the storefront.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` for the storefront and `http://localhost:3000/admin` for Admin Studio.

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Build optimized production bundle
- `npm run start` — Serve production build
- `npm run lint` — Run ESLint
