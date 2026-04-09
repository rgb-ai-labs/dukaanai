import type { NextRequest } from 'next/server'
import { extractShop } from '@/lib/gemini/extractShop'

export async function POST(req: NextRequest): Promise<Response> {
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

  try {
    const result = await extractShop(transcript.trim())
    return Response.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Extraction failed'
    console.error('[api/extract] Error:', message)
    return Response.json({ error: message }, { status: 502 })
  }
}
