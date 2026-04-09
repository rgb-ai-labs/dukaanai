---
phase: 3
plan: 1
wave: 1
---

# Plan 3.1: Gemini AI Extraction Layer

## Objective
Build the real extraction logic that replaces the stub in `/api/extract`. After this plan, posting a Hinglish shop description transcript returns structured `{ shop, needs[], confidence }` data — with all 5 edge cases from REQUIREMENTS.md handled correctly.

## Context
- `.gsd/phases/3/REQUIREMENTS.md` — All 5 Hinglish patterns, output schema, confidence rules
- `types/shop.ts` — `Shop`, `Product`, `ExtractionResult` interfaces
- `app/api/extract/route.ts` — Current stub to be replaced
- `@google/generative-ai` — Installed instead of Anthropic SDK

## Architecture Decision: Tool Use vs Prompt JSON

Use **system prompt + JSON mode** for simplicity:
- System prompt instructs Gemini to respond ONLY with valid JSON
- User message is the transcript
- `responseMimeType: 'application/json'` guarantees JSON output
- `JSON.parse()` on the response
- If parse fails → log + return `{ shop: {}, needs: ['shop_name', 'phone_number'], confidence: 0 }`

**Model**: `gemini-2.0-flash` — fast, accurate, supports `application/json` natively.

---

## Tasks

<task type="auto">
  <name>Create lib/gemini/extractShop.ts — Gemini extraction function</name>
  <files>lib/gemini/extractShop.ts</files>
  <action>
    Create a standalone async function `extractShop(transcript: string): Promise<ExtractionResult>`.

    ```ts
    // lib/gemini/extractShop.ts
    import { GoogleGenerativeAI } from '@google/generative-ai'
    import type { ExtractionResult } from '@/types/shop'

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const SYSTEM_PROMPT = `You are an expert at extracting structured information from Indian shop owner descriptions.
    The input will be in Hindi, Hinglish (Hindi+English mix), or English.
    You MUST respond with ONLY valid JSON — no explanation, no markdown, just the raw JSON object.

    ## Output Schema
    {
      "shop": {
        "shop_name": string | null,
        "shop_category": string | null,
        "phone_number": string | null,
        "opening_hours": string | null,
        "products": [{ "name": string, "price": number | null, "unit": string | null }],
        "address": string | null,
        "tagline": string | null
      },
      "needs": string[],
      "confidence": number
    }

    ## Rules

    ### shop_name
    - If the speaker says "meri dukaan", "humaari dukaan", "yahan pe", "yeh dukaan", or gives NO shop name:
      set shop_name to null, add "shop_name" to needs[].
    - Otherwise extract the explicit shop name.

    ### phone_number
    - Reassemble digit-by-digit spoken numbers:
      English: "nine eight seven six five four three two one zero" → "9876543210"
      Hindi digits: ek=1 do=2 teen=3 char/chaar=4 paanch=5 chhe/chhah=6 saat=7 aath=8 nau=9 shunya/zero=0
    - Remove all spaces, dashes, +91 prefix.
    - Result must be exactly 10 digits.
    - If no phone number found: set to null, add "phone_number" to needs[].

    ### opening_hours
    - Time keywords:
      subah / savere / morning = AM prefix
      dopahar (12–4 PM) = PM prefix
      shaam / evening (4–8 PM) = PM prefix
      raat / night = PM prefix (if hour <= 12)
    - Format output as: "9 AM – 10 PM"
    - "24 ghante", "hamesha khula", "din raat", "always open" → "Open 24/7"
    - If not mentioned: leave as null (do NOT guess).

    ### products
    - Extract each product with name, price (number), and unit if stated.
    - Hindi price words → Arabic numbers:
      ek=1 do=2 teen=3 char=4 paanch=5 chhe=6 saat=7 aath=8 nau=9 das=10
      gyarah=11 barah=12 terah=13 chaudah=14 pandrah=15 solah=16 satrah=17 atharah=18 unnis=19
      bees=20 tees=30 chaalees=40 pachaas=50 saath=60 sattar=70 assi=80 nabbe=90
      sau=100 do_sau=200 teen_sau=300 paanch_sau=500 ek_hazaar=1000
    - Unit normalization:
      kilo / kg / kilogram → "per kg"
      litre / liter / lt → "per litre"
      piece / pcs / nag / ek → "per piece"
      cup → "per cup"
      packet / pack → "per packet"
      dozen / darjan → "per dozen"
    - No unit mentioned → set unit to null.

    ### shop_category
    - Infer from products/description if not stated:
      dawa / medicine / medical → "Medical Store"
      kirana / grocery / ration → "Kirana Store"
      kapda / cloth / fashion → "Clothing Store"
      sabzi / vegetables → "Vegetable Shop"
      dairy / doodh / milk / paneer → "Dairy"
      bakery / bread / cake → "Bakery"
      electronics / mobile → "Electronics"
    - If unclear → null.

    ### confidence
    - 1.0: shop_name + phone_number both found + 3+ optional fields
    - 0.8–0.9: both critical fields + 1–2 optional fields
    - 0.6–0.7: both critical fields, no optional fields
    - 0.3–0.5: only one critical field found
    - 0.0–0.2: no critical fields found

    ### needs[]
    - Only include "shop_name" and/or "phone_number" — never optional fields.
    - Empty array if both critical fields are present.`

    export async function extractShop(transcript: string): Promise<ExtractionResult> {
      let raw: string = ''

      try {
        const result = await model.generateContent({
          contents: [
            {
              role: 'user',
              parts: [{ text: \`System Instruction:\\n\${SYSTEM_PROMPT}\\n\\nUser Output Request: Extract shop information from this transcript:\\n\\n"\${transcript}"\` }],
            },
          ],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
          },
        })

        raw = result.response.text()
      } catch (err) {
        console.error('[extractShop] Gemini API error:', err instanceof Error ? err.message : 'Unknown')
        throw new Error('Gemini API request failed')
      }

      // Parse JSON
      try {
        const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/,'').trim()
        const parsed = JSON.parse(cleaned) as ExtractionResult
        return parsed
      } catch {
        console.error('[extractShop] Failed to parse Gemini response:', raw)
        // Return safe fallback — UI will re-prompt
        return {
          shop: { products: [] },
          needs: ['shop_name', 'phone_number'],
          confidence: 0,
        }
      }
    }
    ```
  </action>
  <verify>
    Test-Path "lib/gemini/extractShop.ts"
    npx tsc --noEmit
    Select-String -Path "lib/gemini/extractShop.ts" -Pattern "gemini-2.0-flash"
    Select-String -Path "lib/gemini/extractShop.ts" -Pattern "temperature.*0"
    Select-String -Path "lib/gemini/extractShop.ts" -Pattern "needs.*shop_name.*phone_number"
  </verify>
  <done>
    - `lib/gemini/extractShop.ts` exists and exports `extractShop`
    - Uses `GoogleGenerativeAI` and `gemini-2.0-flash` at temperature 0
    - System prompt covers all 5 Hinglish patterns from REQUIREMENTS.md
    - JSON parse fallback returns safe `ExtractionResult` with both fields in `needs[]`
    - `npx tsc --noEmit` clean
  </done>
</task>

<task type="auto">
  <name>Replace stub in app/api/extract/route.ts with real extractShop call</name>
  <files>app/api/extract/route.ts</files>
  <action>
    Replace the existing stub entirely:

    ```ts
    // app/api/extract/route.ts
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
    ```
  </action>
  <verify>
    npx tsc --noEmit
    Select-String -Path "app/api/extract/route.ts" -Pattern "extractShop"
    Select-String -Path "app/api/extract/route.ts" -Pattern "STUB" -Quiet
  </verify>
  <done>
    - Route imports `extractShop` from `@/lib/gemini/extractShop`
    - No STUB references remain
    - Error wrapped in 502 for Gemini failures
    - Input validation (empty transcript) preserved
    - `npx tsc --noEmit` clean
  </done>
</task>

## Success Criteria
- [ ] `lib/gemini/extractShop.ts` exports `extractShop(transcript): Promise<ExtractionResult>`
- [ ] System prompt covers all 5 Hinglish patterns (number words, digit-by-digit phone, time, units, implicit name)
- [ ] Gemini model is `gemini-2.0-flash`, temperature 0, `responseMimeType: application/json`
- [ ] JSON parse failure returns safe fallback (not a thrown error)
- [ ] `/api/extract` stub replaced — no STUB references
- [ ] `npx tsc --noEmit` — 0 errors
