---
phase: 1
plan: 2
wave: 2
depends_on: "1.1"
---

# Plan 1.2: Page Routes, API Stubs & Supabase Schema

## Objective
Create the full routing skeleton of the Dukan AI app — all page routes and API routes stubbed with correct structure — and write the Supabase SQL migration for the `shops` table. After this plan, every route in the app returns a valid response (even if just a placeholder), and the DB schema is documented and ready to apply.

## Context
- `.gsd/SPEC.md` — Data model (all fields), user flow, route structure
- `.gsd/ROADMAP.md` — Phase 1 deliverables
- `.gsd/phases/1/1-PLAN.md` — Previous plan (scaffold complete)

## Tasks

<task type="auto">
  <name>Create all page routes as skeleton components</name>
  <files>
    app/page.tsx,
    app/create/page.tsx,
    app/review/page.tsx,
    app/shops/[slug]/page.tsx,
    app/globals.css,
    app/layout.tsx
  </files>
  <action>
    Create skeleton page components for all 4 routes. Each page must:
    - Be a valid React Server Component (no "use client" unless needed later)
    - Render a visible placeholder `<h1>` identifying the page
    - Use semantic HTML structure

    **`app/page.tsx`** — Landing page
    ```tsx
    export default function HomePage() {
      return (
        <main>
          <h1>Dukan AI</h1>
          <p>Create your shop storefront in minutes.</p>
          <a href="/create">Get Started</a>
        </main>
      );
    }
    ```

    **`app/create/page.tsx`** — Input page (voice/text)
    ```tsx
    export default function CreatePage() {
      return (
        <main>
          <h1>Describe Your Shop</h1>
          <p>Input page — Phase 2</p>
        </main>
      );
    }
    ```

    **`app/review/page.tsx`** — Review & edit before publish
    ```tsx
    export default function ReviewPage() {
      return (
        <main>
          <h1>Review Your Storefront</h1>
          <p>Review screen — Phase 4</p>
        </main>
      );
    }
    ```

    **`app/shops/[slug]/page.tsx`** — Public storefront
    ```tsx
    interface Props {
      params: { slug: string };
    }
    export default function StorefrontPage({ params }: Props) {
      return (
        <main>
          <h1>Shop: {params.slug}</h1>
          <p>Storefront — Phase 4</p>
        </main>
      );
    }
    ```

    Update `app/layout.tsx` to set a sensible document title and charset:
    ```tsx
    import type { Metadata } from 'next';
    export const metadata: Metadata = {
      title: 'Dukan AI — Your shop online in 2 minutes',
      description: 'Create a free mobile storefront for your shop in Hindi, Hinglish, or English.',
    };
    export default function RootLayout({ children }: { children: React.ReactNode }) {
      return (
        <html lang="hi">
          <body>{children}</body>
        </html>
      );
    }
    ```
  </action>
  <verify>
    $routes = @("app/page.tsx","app/create/page.tsx","app/review/page.tsx","app/shops/[slug]/page.tsx")
    foreach ($r in $routes) { if (-not (Test-Path $r)) { Write-Error "Missing: $r"; exit 1 } }
    Write-Output "All routes present"
  </verify>
  <done>
    - All 4 page files exist and contain valid TSX
    - Each renders an `<h1>` identifying the page
    - `app/layout.tsx` has `metadata` export with title and description
    - `npm run dev` shows all 4 routes accessible (no 404s on skeleton pages)
  </done>
</task>

<task type="auto">
  <name>Create API route stubs</name>
  <files>
    app/api/extract/route.ts,
    app/api/publish/route.ts,
    lib/supabase/client.ts,
    lib/supabase/server.ts,
    types/shop.ts
  </files>
  <action>
    Create the two API routes as stubs that return proper JSON structure, plus Supabase client helpers and shared TypeScript types.

    **`types/shop.ts`** — Shared type definitions
    ```ts
    export interface Product {
      name: string;
      price?: number;
      unit?: string; // e.g. "per kg", "per piece"
    }

    export interface Shop {
      id?: string;
      slug: string;
      shop_name: string;
      shop_category?: string;
      phone_number: string;
      opening_hours?: string;
      products: Product[];
      address?: string;
      tagline?: string;
      created_at?: string;
    }

    export interface ExtractionResult {
      shop: Partial<Shop>;
      needs?: string[]; // missing critical fields that need re-prompt
      confidence?: number;
    }
    ```

    **`lib/supabase/client.ts`** — Browser-side Supabase client
    ```ts
    import { createBrowserClient } from '@supabase/ssr';
    export function createClient() {
      return createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
    }
    ```

    **`lib/supabase/server.ts`** — Server-side Supabase client
    ```ts
    import { createServerClient } from '@supabase/ssr';
    import { cookies } from 'next/headers';
    export async function createClient() {
      const cookieStore = await cookies();
      return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        { cookies: { getAll() { return cookieStore.getAll(); } } }
      );
    }
    ```

    **`app/api/extract/route.ts`** — Stub: accepts transcript, returns placeholder
    ```ts
    import { NextRequest, NextResponse } from 'next/server';
    export async function POST(req: NextRequest) {
      const { transcript } = await req.json();
      if (!transcript) {
        return NextResponse.json({ error: 'transcript is required' }, { status: 400 });
      }
      // TODO Phase 3: Replace with Claude extraction
      return NextResponse.json({
        shop: { shop_name: 'STUB', phone_number: 'STUB', products: [] },
        needs: [],
      });
    }
    ```

    **`app/api/publish/route.ts`** — Stub: accepts shop JSON, returns slug
    ```ts
    import { NextRequest, NextResponse } from 'next/server';
    export async function POST(req: NextRequest) {
      const shop = await req.json();
      if (!shop.shop_name || !shop.phone_number) {
        return NextResponse.json({ error: 'shop_name and phone_number are required' }, { status: 400 });
      }
      // TODO Phase 4: Replace with Supabase insert
      return NextResponse.json({ slug: 'stub-shop', url: '/shops/stub-shop' });
    }
    ```
  </action>
  <verify>
    $files = @("app/api/extract/route.ts","app/api/publish/route.ts","lib/supabase/client.ts","lib/supabase/server.ts","types/shop.ts")
    foreach ($f in $files) { if (-not (Test-Path $f)) { Write-Error "Missing: $f"; exit 1 } }
    Write-Output "All API files present"
  </verify>
  <done>
    - All 5 files exist
    - `types/shop.ts` exports `Shop`, `Product`, `ExtractionResult` interfaces
    - `/api/extract` returns 400 when transcript missing, 200 with stub on valid input
    - `/api/publish` returns 400 when shop_name/phone missing, 200 with stub slug otherwise
  </done>
</task>

<task type="auto">
  <name>Write Supabase schema migration</name>
  <files>
    supabase/migrations/001_create_shops_table.sql,
    supabase/seed.sql
  </files>
  <action>
    Create the SQL migration file for the `shops` table. This is the source of truth for the DB schema — it will be applied to Supabase manually (or via CLI) before Phase 4.

    **`supabase/migrations/001_create_shops_table.sql`**
    ```sql
    -- Dukan AI: shops table
    -- Apply via Supabase Dashboard > SQL Editor, or: supabase db push

    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    CREATE TABLE IF NOT EXISTS public.shops (
      id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      slug          TEXT NOT NULL UNIQUE,
      shop_name     TEXT NOT NULL,
      shop_category TEXT,
      phone_number  TEXT NOT NULL,
      opening_hours TEXT,
      products      JSONB NOT NULL DEFAULT '[]',
      address       TEXT,
      tagline       TEXT,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Index for fast slug lookups (storefront page)
    CREATE INDEX IF NOT EXISTS idx_shops_slug ON public.shops(slug);

    -- Auto-update updated_at on row changes
    CREATE OR REPLACE FUNCTION update_updated_at()
    RETURNS TRIGGER AS $$
    BEGIN
      NEW.updated_at = NOW();
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;

    CREATE TRIGGER shops_updated_at
      BEFORE UPDATE ON public.shops
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();

    -- RLS: storefronts are public read, restricted write
    ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

    CREATE POLICY "Storefronts are publicly readable"
      ON public.shops FOR SELECT USING (true);

    -- INSERT allowed from service role only (API routes use service role key)
    CREATE POLICY "Only service role can insert"
      ON public.shops FOR INSERT WITH CHECK (false);
    -- Note: API routes bypass RLS using SUPABASE_SERVICE_ROLE_KEY
    ```

    **`supabase/seed.sql`** — Sample data for local dev testing
    ```sql
    INSERT INTO public.shops (slug, shop_name, shop_category, phone_number, opening_hours, products, address, tagline)
    VALUES (
      'sharma-medicals',
      'Sharma Medicals',
      'Medical Store',
      '9876543210',
      '9 AM – 10 PM, Mon–Sat',
      '[{"name": "Crocin", "price": 20}, {"name": "Dolo 650", "price": 30}, {"name": "Bandage", "price": 15}]',
      'Near SBI Bank, Sector 14',
      'Your neighbourhood medical store'
    );
    ```
  </action>
  <verify>
    Test-Path "supabase/migrations/001_create_shops_table.sql"; Test-Path "supabase/seed.sql"
  </verify>
  <done>
    - Migration file exists with correct table definition including all 10 columns from SPEC data model
    - UUID primary key, JSONB for products, UNIQUE constraint on slug
    - RLS policies defined
    - Seed file contains at least 1 sample shop row
    - Schema matches `types/shop.ts` — all fields align
  </done>
</task>

## Success Criteria
- [ ] All 4 page routes (`/`, `/create`, `/review`, `/shops/[slug]`) return 200 with `npm run dev`
- [ ] Both API routes (`/api/extract`, `/api/publish`) return correct status codes on valid/invalid input
- [ ] `types/shop.ts` defines `Shop`, `Product`, `ExtractionResult`
- [ ] `supabase/migrations/001_create_shops_table.sql` contains all 10 columns matching the SPEC data model
- [ ] TypeScript compiles with no errors (`npx tsc --noEmit`)
