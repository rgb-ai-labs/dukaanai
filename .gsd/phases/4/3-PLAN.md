---
phase: 4
plan: 3
wave: 3
depends_on: "4.2"
---

# Plan 4.3: Storefront UI Page

## Objective
Build the dynamic `/shops/[slug]` Server Component that renders the shop details publicly.

## Context
- `app/shops/[slug]/page.tsx`
- `lib/supabase/server.ts`

## Tasks

<task type="auto">
  <name>Build /shops/[slug] Server Component</name>
  <files>
    app/shops/[slug]/page.tsx,
    app/shops/[slug]/storefront.module.css
  </files>
  <action>
    Replace the stub `app/shops/[slug]/page.tsx`.

    1. Use `await params` (Next.js 16 requirements).
    2. Fetch shop from Supabase by matching `slug` to `(await params).slug`.
       Note: You can use `createClient()` (anon access) because RLS allows public `SELECT`.
    3. If not found, call Next.js `notFound()`.
    4. Render the UI:
       - Header: Shop name (h1), tagline
       - Metadata: Category badge, opening hours, address
       - Contact: "Call Now" button linking to `tel:+91...`
       - Share: "Share on WhatsApp" button linking to `https://api.whatsapp.com/send?text=Checkout%20...`
       - Products Grid: Map over `shop.products`, showing Name, Price, Unit nicely.
    5. Styling should be highly premium and mobile-first, vibrant colors but neat layout.
  </action>
  <verify>
    Test-Path "app/shops/[slug]/page.tsx"
    npx tsc --noEmit
  </verify>
  <done>
    - Next.js `notFound()` handled.
    - Premium layout using CSS module.
    - Successfully displays DB shop products and contact details.
  </done>
</task>

## Success Criteria
- [ ] Users visiting `localhost:3000/shops/[slug]` see their successfully extracted and verified data styled cleanly.
