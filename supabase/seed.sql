-- Seed data for local development and testing
-- Run after migration: paste in Supabase Dashboard > SQL Editor

INSERT INTO public.shops (slug, shop_name, shop_category, phone_number, opening_hours, products, address, tagline)
VALUES
  (
    'sharma-medicals',
    'Sharma Medicals',
    'Medical Store',
    '9876543210',
    '9 AM – 10 PM, Mon–Sat',
    '[
      {"name": "Crocin 500mg", "price": 20},
      {"name": "Dolo 650", "price": 30},
      {"name": "Bandage Roll", "price": 15},
      {"name": "Savlon Antiseptic", "price": 85}
    ]',
    'Near SBI Bank, Sector 14, Gurugram',
    'Aapki neighbourhood ki bharosemand dawa ki dukaan'
  ),
  (
    'rahi-kirana',
    'Rahi General Store',
    'Kirana Store',
    '9123456780',
    'Subah 7 baje se raat 11 baje tak',
    '[
      {"name": "Amul Butter 500g", "price": 260},
      {"name": "Tata Salt 1kg", "price": 24},
      {"name": "Surf Excel 1kg", "price": 195},
      {"name": "Maggi 12-pack", "price": 144}
    ]',
    'Main Market, Lajpat Nagar, Delhi',
    'Har cheez ek hi jagah'
  );
