---
phase: 1
plan: 2
status: complete
---

# Summary: Plan 1.2 — Page Routes, API Stubs & Supabase Schema

## What Was Done
- Read Next.js 16 docs — confirmed `params` is now a `Promise`, `cookies()` is async
- Created 4 skeleton page routes with correct v16 API conventions
- Created 2 API route stubs with proper input validation and typed responses
- Created shared `types/shop.ts` with `Shop`, `Product`, `ExtractionResult` interfaces
- Created browser + server Supabase clients (with async `cookies()`)
- Added `createServiceClient()` for Phase 4 RLS-bypassing inserts
- Created Supabase SQL migration with all 10 SPEC fields, RLS, slug index, auto-updated_at trigger
- Created seed SQL with 2 realistic Indian shop rows for dev testing

## Key Decisions Made
- `params: Promise<{ slug: string }>` in storefront page — breaking change from v14
- `createServiceClient()` added to server.ts now — needed in Phase 4, cleaner to define upfront
- RLS policies block direct client inserts at DB level — API routes use service role key to bypass
- `ExtractionResult.needs[]` is the re-prompt signal — empty array means all fields found

## Files Created/Modified
- `app/layout.tsx` — metadata, `lang="hi"`
- `app/page.tsx` — landing skeleton
- `app/create/page.tsx` — input page skeleton
- `app/review/page.tsx` — review page skeleton
- `app/shops/[slug]/page.tsx` — storefront (async params)
- `app/api/extract/route.ts` — POST stub, validates transcript
- `app/api/publish/route.ts` — POST stub, validates shop_name + phone_number
- `lib/supabase/client.ts` — browser client
- `lib/supabase/server.ts` — server + service role clients
- `types/shop.ts` — Shop, Product, ExtractionResult
- `supabase/migrations/001_create_shops_table.sql` — full schema
- `supabase/seed.sql` — 2 sample shops

## Verification
- ✅ All 11 files exist (storefront `[slug]` dir verified with `-LiteralPath`)
- ✅ `npx tsc --noEmit` — 0 errors
- ✅ types/shop.ts exports Shop, Product, ExtractionResult
- ✅ SQL migration has all 10 columns matching SPEC data model
