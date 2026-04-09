import type { NextRequest } from 'next/server'
import type { Shop } from '@/types/shop'

export async function POST(req: NextRequest): Promise<Response> {
  let shop: Partial<Shop>

  try {
    shop = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!shop.shop_name || !shop.phone_number) {
    return Response.json(
      { error: 'shop_name and phone_number are required' },
      { status: 400 }
    )
  }

  // TODO Phase 4: Replace this stub with Supabase insert
  // The real implementation will:
  // 1. Generate a conflict-safe slug from shop_name
  // 2. Insert shop row via service-role Supabase client (bypasses RLS)
  // 3. Return the final slug and public URL
  const stubSlug = 'stub-shop'

  return Response.json({
    slug: stubSlug,
    url: `/shops/${stubSlug}`,
  })
}
