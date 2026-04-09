import type { NextRequest } from 'next/server'
import type { ExtractionResult } from '@/types/shop'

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

  // TODO Phase 3: Replace this stub with Claude API extraction
  // The real implementation will:
  // 1. Send transcript to Claude with a Hinglish-aware extraction prompt
  // 2. Parse structured JSON response into ExtractionResult
  // 3. Return needs[] for any missing critical fields (shop_name, phone_number)
  const stub: ExtractionResult = {
    shop: {
      shop_name: 'STUB',
      phone_number: 'STUB',
      products: [],
    },
    needs: [],
    confidence: 0,
  }

  return Response.json(stub)
}
