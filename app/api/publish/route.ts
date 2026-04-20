import type { NextRequest } from 'next/server'
import type { Shop } from '@/types/shop'
import { createServiceClient } from '@/lib/supabase/server'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'

// Allow 5 publish requests per IP per hour.
// One legitimate user creates one shop per session. 5 is generous for retries.
const PUBLISH_RATE_LIMIT = 5

export async function POST(req: NextRequest): Promise<Response> {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`publish:${ip}`, PUBLISH_RATE_LIMIT)
  if (!rl.allowed) {
    const retryMins = Math.ceil(rl.retryAfterMs / 60000)
    return Response.json(
      { error: `Too many requests. Please wait ${retryMins} minute(s) before trying again.` },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) } }
    )
  }

  let body: Partial<Shop> & { draftId?: string }

  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { draftId, ...shop } = body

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
    google_maps_url: shop.google_maps_url || null,
    tagline: shop.tagline || null,
    about_us: shop.about_us || null,
    features: shop.features || [],
    testimonials: shop.testimonials || [],
    metadata: shop.metadata || {},
  }

  const { data: insertedData, error: insertError } = await supabase
    .from('shops')
    .insert(insertPayload)
    .select('edit_token')
    .single()

  if (insertError) {
    console.error('Supabase insert failed:', insertError)
    return Response.json(
      { error: `Failed to save shop: ${insertError.message}` }, 
      { status: 500 }
    )
  }

  // 4. Mark draft as published (best-effort — failure does not block the user)
  if (draftId) {
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (UUID_RE.test(draftId)) {
      const { error: draftError } = await supabase
        .from('drafts')
        .update({ status: 'published' })
        .eq('id', draftId)
      
      if (draftError) {
        console.warn('[api/publish] Draft status update failed:', draftError.message)
      }
    }
  }

  // 5. Return success
  return Response.json({
    slug: finalSlug,
    url: `/shops/${finalSlug}`,
    editToken: insertedData?.edit_token
  })
}

export async function PUT(req: NextRequest): Promise<Response> {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`publish_update:${ip}`, PUBLISH_RATE_LIMIT)
  if (!rl.allowed) {
    const retryMins = Math.ceil(rl.retryAfterMs / 60000)
    return Response.json({ error: `Too many requests. Please wait ${retryMins} min.` }, { status: 429 })
  }

  let body: Partial<Shop> & { editToken?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { editToken, ...shopUpdate } = body

  if (!shopUpdate.slug || !editToken) {
    return Response.json({ error: 'slug and editToken are required' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  // 1. Verify token & existence
  const { data: existingShop } = await supabase
    .from('shops')
    .select('id, edit_token')
    .eq('slug', shopUpdate.slug)
    .maybeSingle()

  if (!existingShop) return Response.json({ error: 'Shop not found' }, { status: 404 })
  if (existingShop.edit_token !== editToken) return Response.json({ error: 'Unauthorized to edit this shop' }, { status: 403 })

  // 2. Update database (do not update slug or edit_token)
  const updatePayload = {
    shop_name: shopUpdate.shop_name,
    shop_category: shopUpdate.shop_category,
    phone_number: shopUpdate.phone_number,
    opening_hours: shopUpdate.opening_hours,
    products: shopUpdate.products || [],
    address: shopUpdate.address,
    google_maps_url: shopUpdate.google_maps_url,
    tagline: shopUpdate.tagline,
    about_us: shopUpdate.about_us,
    features: shopUpdate.features,
    testimonials: shopUpdate.testimonials,
    metadata: shopUpdate.metadata,
  }

  const { error: updateError } = await supabase
    .from('shops')
    .update(updatePayload)
    .eq('slug', shopUpdate.slug)

  if (updateError) {
    console.error('Supabase update failed:', updateError)
    return Response.json(
      { error: `Failed to update shop: ${updateError.message}` }, 
      { status: 500 }
    )
  }

  return Response.json({
    slug: shopUpdate.slug,
    url: `/shops/${shopUpdate.slug}`,
  })
}
