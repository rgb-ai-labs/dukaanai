import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType = 'image/jpeg' } = await req.json()

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json({ error: 'imageBase64 is required' }, { status: 400 })
    }

    const dataUrl = `data:${mimeType};base64,${imageBase64}`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 200,
      messages: [
        {
          role: 'system',
          content: `You are a product scanner for Indian shop owners. 
Given a photo, identify the product and return ONLY a valid JSON object with these fields:
- name: product name in the language visible, or in English if mixed (string, required)
- price: numeric price in INR if visible, else null (number | null)
- unit: unit like "kg", "piece", "litre", "dozen", "pack" if visible or inferable, else null (string | null)

Example output: {"name":"Amul Butter","price":55,"unit":"100g"}
If you cannot identify a product at all, return: {"name":"","price":null,"unit":null}
Return ONLY the JSON object. No explanation, no markdown.`,
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: dataUrl, detail: 'low' },
            },
            {
              type: 'text',
              text: 'What product is this? Extract the name, price (INR), and unit if visible.',
            },
          ],
        },
      ],
    })

    const raw = response.choices[0]?.message?.content?.trim() ?? ''

    // Strip any markdown fences if the model adds them
    const jsonStr = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()

    let parsed: { name: string; price: number | null; unit: string | null }
    try {
      parsed = JSON.parse(jsonStr)
    } catch {
      // Fallback: if JSON is malformed, return empty
      parsed = { name: '', price: null, unit: null }
    }

    return NextResponse.json({
      name: parsed.name ?? '',
      price: typeof parsed.price === 'number' ? parsed.price : null,
      unit: parsed.unit ?? null,
    })
  } catch (err) {
    console.error('[scan-product]', err)
    return NextResponse.json({ error: 'Failed to scan product' }, { status: 500 })
  }
}
