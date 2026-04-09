---
phase: 4
plan: 1
wave: 1
---

# Plan 4.1: Publish API Route

## Objective
Build `/api/publish` to accept shop data, generate a unique slug, insert the record into Supabase, and return the generated slug.

## Context
- `supabase/migrations/001_create_shops_table.sql`
- `types/shop.ts`
- `lib/supabase/server.ts`

## Tasks

<task type="auto">
  <name>Build /api/publish route</name>
  <files>app/api/publish/route.ts</files>
  <action>
    Replace the stub in `app/api/publish/route.ts` with real database insertion logic.

    1. Parse incoming JSON. It should match the `Shop` interface minus `id`, `created_at`, `updated_at`, `slug`.
    2. Generate a base slug using a regex that replaces non-alphanumeric chars with hyphens, lowercase. E.g. "Sharma Medicals" -> "sharma-medicals".
    3. Use `createServiceClient()` from `lib/supabase/server` to bypass RLS for inserts.
    4. Check for collision: `SELECT id FROM shops WHERE slug = '...slug...'`
       - If exists, append a 4-character random alphanumeric suffix (e.g. `sharma-medicals-k7x2`). Generate it with `Math.random().toString(36).substring(2,6)`.
    5. POST the new shop into the Supabase `shops` table.
    6. Return `{ slug: confirmedUniqueSlug }` on success.
  </action>
  <verify>
    npx tsc --noEmit
    Select-String -Path "app/api/publish/route.ts" -Pattern "createServiceClient"
  </verify>
  <done>
    - Stub completely replaced
    - Unique slug collision handling exists
    - Uses Service client to bypass RLS correctly
    - Typescript compiles clean
  </done>
</task>

## Success Criteria
- [ ] Post to `/api/publish` successfully writes to Supabase and returns a unique slug.
