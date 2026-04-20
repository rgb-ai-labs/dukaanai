import { NextRequest } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'

const FETCH_RATE_LIMIT = 20

export async function GET(req: NextRequest): Promise<Response> {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`fetch_shop:${ip}`, FETCH_RATE_LIMIT)
  if (!rl.allowed) {
    return Response.json(
      { error: 'Too many requests.' },
      { status: 429 }
    )
  }

  const { searchParams } = new URL(req.url)
  const slug = searchParams.get('slug')

  if (!slug) {
    return Response.json({ error: 'Slug is required' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  // We explicitly select everything EXCEPT the secret columns
  const { data: dbShop, error } = await supabase
    .from('shops')
    .select(`
      id,
      slug,
      shop_name,
      shop_category,
      phone_number,
      opening_hours,
      products,
      address,
      google_maps_url,
      tagline,
      about_us,
      features,
      testimonials,
      metadata,
      created_at,
      updated_at
    `)
    .eq('slug', slug)
    .maybeSingle()

  if (error || !dbShop) {
    return Response.json({ error: 'Shop not found' }, { status: 404 })
  }

  return Response.json({ shop: dbShop })
}
