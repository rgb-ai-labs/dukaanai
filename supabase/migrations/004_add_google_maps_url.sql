-- Add Google Maps URL column to shops table
ALTER TABLE public.shops
ADD COLUMN google_maps_url TEXT;
