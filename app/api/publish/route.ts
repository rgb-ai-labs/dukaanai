import type { NextRequest } from 'next/server'
import type { Shop } from '@/types/shop'
import { createServiceClient } from '@/lib/supabase/server'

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

  const supabase = await createServiceClient()

  // 1. Generate base slug
  let baseSlug = shop.shop_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  if (!baseSlug) {
    baseSlug = `shop-${Date.now()}`
  }

  let finalSlug = baseSlug

  // 2. Check for collision
  const { data: existingShop, error: checkError } = await supabase
    .from('shops')
    .select('id')
    .eq('slug', finalSlug)
    .maybeSingle()

  if (checkError) {
    return Response.json({ error: 'Database check failed' }, { status: 500 })
  }

  if (existingShop) {
    // Collision -> Generate a 4-char random alphanumeric suffix
    const suffix = Math.random().toString(36).substring(2, 6)
    finalSlug = `${baseSlug}-${suffix}`
  }

  // 3. Insert into database
  const insertPayload = {
    slug: finalSlug,
    shop_name: shop.shop_name,
    shop_category: shop.shop_category || null,
    phone_number: shop.phone_number,
    opening_hours: shop.opening_hours || null,
    products: shop.products || [],
    address: shop.address || null,
    tagline: shop.tagline || null,
  }

  const { error: insertError } = await supabase
    .from('shops')
    .insert(insertPayload)

  if (insertError) {
    console.error('Supabase insert failed:', insertError)
    return Response.json({ error: 'Failed to save shop' }, { status: 500 })
  }

  // 4. Return success
  return Response.json({
    slug: finalSlug,
    url: `/shops/${finalSlug}`,
  })
}
