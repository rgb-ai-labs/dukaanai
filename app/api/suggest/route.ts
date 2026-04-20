import type { NextRequest } from 'next/server'
import { suggestFields } from '@/lib/openai/suggestFields'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'
import { getShopType } from '@/lib/shopTheme'
import type { Shop } from '@/types/shop'

// 8 suggestion requests per IP per hour — generous but not abusable
const SUGGEST_RATE_LIMIT = 8

export async function POST(req: NextRequest): Promise<Response> {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`suggest:${ip}`, SUGGEST_RATE_LIMIT)

  if (!rl.allowed) {
    const retryMins = Math.ceil(rl.retryAfterMs / 60000)
    return Response.json(
      { error: `Too many requests. Please wait ${retryMins} minute(s).` },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) } }
    )
  }

  let body: { shop?: Partial<Shop> }

  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { shop } = body

  if (!shop || typeof shop !== 'object') {
    return Response.json({ error: 'shop object is required' }, { status: 400 })
  }

  const shopType = getShopType(shop.shop_name || '', shop.shop_category || '')

  try {
    const result = await suggestFields(shop, shopType)
    return Response.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Suggestion failed'
    console.error('[api/suggest] Error:', message)
    return Response.json({ error: message }, { status: 502 })
  }
}
