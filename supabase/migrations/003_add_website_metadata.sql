-- Dukan AI: shops table rich website update
-- Apply via Supabase Dashboard > SQL Editor
-- Extends the shops model to include dynamic website sections.

ALTER TABLE public.shops
ADD COLUMN IF NOT EXISTS about_us TEXT,
ADD COLUMN IF NOT EXISTS features JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS testimonials JSONB DEFAULT '[]';
