-- Dukan AI: shops table
-- Apply via Supabase Dashboard > SQL Editor, or: supabase db push
--
-- Matches types/shop.ts exactly. Any changes here must be reflected there.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.shops (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug          TEXT        NOT NULL UNIQUE,
  shop_name     TEXT        NOT NULL,
  shop_category TEXT,
  phone_number  TEXT        NOT NULL,
  opening_hours TEXT,
  products      JSONB       NOT NULL DEFAULT '[]',
  address       TEXT,
  tagline       TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast slug lookups for storefront page (/shops/[slug])
CREATE INDEX IF NOT EXISTS idx_shops_slug ON public.shops (slug);

-- Auto-update updated_at on every row change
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

-- RLS: storefronts are publicly readable, writes restricted to service role
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;

-- Anyone can read a storefront (public link sharing)
CREATE POLICY "Storefronts are publicly readable"
  ON public.shops
  FOR SELECT
  USING (true);

-- INSERT/UPDATE blocked at policy level — API routes use SUPABASE_SERVICE_ROLE_KEY
-- which bypasses RLS entirely. This ensures no direct client-side writes.
CREATE POLICY "Block direct client inserts"
  ON public.shops
  FOR INSERT
  WITH CHECK (false);

CREATE POLICY "Block direct client updates"
  ON public.shops
  FOR UPDATE
  USING (false);
