-- Dukan AI: drafts table
-- Stores extracted shop data between /create and /review.
-- Replaces the fragile sessionStorage handoff.
-- Drafts are ephemeral — there is no auth, no user ownership, no edit history.
-- UUIDs are unguessable so security-through-obscurity is acceptable here.

CREATE TABLE IF NOT EXISTS public.drafts (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  shop_data  JSONB       NOT NULL DEFAULT '{}',
  needs      JSONB       NOT NULL DEFAULT '[]',
  status     TEXT        NOT NULL DEFAULT 'draft', -- 'draft' | 'published'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- All access goes through service-role API routes — block direct client writes/reads.
ALTER TABLE public.drafts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "No direct client access to drafts"
  ON public.drafts
  FOR ALL
  USING (false)
  WITH CHECK (false);
