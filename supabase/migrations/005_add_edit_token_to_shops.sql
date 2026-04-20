-- Add edit token for local ownership verification
ALTER TABLE public.shops ADD COLUMN IF NOT EXISTS edit_token UUID DEFAULT gen_random_uuid();
