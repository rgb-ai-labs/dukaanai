---
phase: 5
plan: 2
wave: 1
depends_on: "5.1"
---

# Plan 5.2: Storefront SEO & Metadata

## Objective
Automatically inject robust SEO title tags and meta descriptions based on the shop's extracted profile.

## Context
- `app/shops/[slug]/page.tsx`

## Tasks

<task type="auto">
  <name>Implement Next.js Dynamic Metadata generation API</name>
  <files>app/shops/[slug]/page.tsx</files>
  <action>
    1. Export `generateMetadata({ params })` asynchronously.
    2. Lookup the shop details by slug from Supabase, just like the page runner does.
    3. Return dynamic metadata returning `title: "(shop_name) Storefront | Dukan AI"` and `description: "Visit (shop_name). (tagline). Call (phone_number)."`.
  </action>
  <verify>
    npx tsc --noEmit
  </verify>
  <done>
    - Page renders `<title>` dynamically
    - Next.js successfully compiles without blocking
  </done>
</task>

## Success Criteria
- [ ] Storefront previews correctly on WhatsApp when shared.
- [ ] Dynamic `<title>` successfully resolves the extracted shop name.
