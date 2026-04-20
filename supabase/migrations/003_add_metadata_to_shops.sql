-- Dukan AI: Add metadata column to shops
-- Supports specialized industry templates (EdTech, Restaurant, Salon)

ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}';

-- Do the same for drafts if we want to ensure drafts can persist full arbitrary JSONB 
-- (Wait, drafts already use JSONB for `shop_data` which can hold anything, so we don't need to alter drafts!)

NOTIFY pgrst, 'reload schema';
