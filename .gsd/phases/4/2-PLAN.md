---
phase: 4
plan: 2
wave: 2
depends_on: "4.1"
---

# Plan 4.2: /review Page UI

## Objective
Build the `/review` page UI where the user previews extracted data, edits any missing or incorrect fields inline, and clicks "Publish".

## Context
- `app/create/page.tsx` (hands off via `sessionStorage`)
- `types/shop.ts`

## Tasks

<task type="auto">
  <name>Build /review page Client Component</name>
  <files>
    app/review/page.tsx,
    app/review/review.module.css
  </files>
  <action>
    Replace the skeleton `app/review/page.tsx` with a full Client Component.

    1. Initialize from `sessionStorage.getItem('dukan_extraction')` (`ExtractionResult` JSON).
    2. If no data exists in state/storage, redirect back to `/` so we don't have blank pages.
    3. Render an edit form containing fields for: `shop_name`, `phone_number`, `shop_category`, `opening_hours`, `address`, `tagline`.
    4. For `shop_name` and `phone_number` — highlight them in red if they were marked in the `needs` array or are blank.
    5. Render a section to manage `products` (add/remove row). (Minimal logic is fine: just display the name, price, unit inputs).
    6. "Publish" button: Gather form values, validate that at least `shop_name` and `phone_number` exist.
    7. POST to `/api/publish`.
    8. On success, `router.push('/shops/' + data.slug)`.
  </action>
  <verify>
    Test-Path "app/review/page.tsx"
    npx tsc --noEmit
  </verify>
  <done>
    - Retrieves extraction via sessionStorage
    - Highlights required fields if missing
    - Makes POST request to `/api/publish`
    - Redirects to `/shops/[slug]` on success
  </done>
</task>

## Success Criteria
- [ ] Loads extracted data from sessionStorage.
- [ ] Allows inline editing of all required fields.
- [ ] Successfully calls `/api/publish` and redirects to generated storefront.
