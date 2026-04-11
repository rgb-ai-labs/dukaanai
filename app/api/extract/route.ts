import type { NextRequest } from 'next/server'
import { extractShop } from '@/lib/openai/extractShop'
import { checkRateLimit, getClientIp } from '@/lib/rateLimit'

// ~5 minutes of spoken Hindi at average pace is well under 2000 characters.
// 3000 chars gives generous headroom for text-mode users while capping bot abuse
// and preventing runaway OpenAI token costs on oversized payloads.
const MAX_TRANSCRIPT_LENGTH = 3000

// Allow 10 extraction requests per IP per hour.
// Genuine users submit once or twice per session. This stops bursty abuse.
const EXTRACT_RATE_LIMIT = 10

export async function POST(req: NextRequest): Promise<Response> {
  const ip = getClientIp(req)
  const rl = checkRateLimit(`extract:${ip}`, EXTRACT_RATE_LIMIT)
  if (!rl.allowed) {
    const retryMins = Math.ceil(rl.retryAfterMs / 60000)
    return Response.json(
      { error: `Too many requests. Please wait ${retryMins} minute(s) before trying again.` },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(rl.retryAfterMs / 1000)) } }
    )
  }

  let body: { transcript?: string }

  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { transcript } = body

  if (!transcript || typeof transcript !== 'string' || transcript.trim() === '') {
    return Response.json(
      { error: 'transcript is required and must be a non-empty string' },
      { status: 400 }
    )
  }

  if (transcript.length > MAX_TRANSCRIPT_LENGTH) {
    return Response.json(
      {
        error: `Description is too long (${transcript.length} characters). Please keep it under ${MAX_TRANSCRIPT_LENGTH} characters — a short spoken or typed description is enough.`,
      },
      { status: 400 }
    )
  }

  try {
    const result = await extractShop(transcript.trim())
    return Response.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Extraction failed'
    console.error('[api/extract] Error:', message)
    return Response.json({ error: message }, { status: 502 }
    )
  }
}
