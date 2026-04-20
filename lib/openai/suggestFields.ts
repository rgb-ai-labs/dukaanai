import OpenAI from 'openai'
import type { Shop } from '@/types/shop'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export interface SuggestionField {
  key: string          // e.g. "delivery_radius"
  label: string        // e.g. "Delivery Area"
  placeholder: string  // e.g. "e.g. 3 km radius"
  type: 'text' | 'number' | 'textarea' | 'list' | 'boolean'
}

export interface Suggestion {
  id: string           // unique identifier for the suggestion
  icon: string         // emoji icon
  title: string        // short title "Add Delivery Info"
  description: string  // why it matters for this shop type
  section: 'info' | 'products' | 'metadata' // which part of the form
  fields: SuggestionField[]
  prefilledValues?: Record<string, string> // optional pre-filled values
}

export interface SuggestResult {
  suggestions: Suggestion[]
}

function buildSystemPrompt(): string {
  return `You are an expert Indian small-business website consultant.
You analyse a shop owner's current website data and suggest additional sections/fields that would make their website more complete, trustworthy, and attractive to customers.

We support these rich robust metadata features that you should proactively suggest if missing:
- "home_delivery": home delivery availability & radius.
- "payment_methods": list of accepted payments (UPI, Card, Cash).
- "whatsapp_ordering": toggle for ordering via WhatsApp.
- "special_events": festive offers, discounts, or book launches.
- "returns_policy": e.g., 7 days return.
- "social_links": links to Instagram/Facebook.

You MUST respond with ONLY valid raw JSON — no markdown, no explanation, just the JSON object.

## Output Schema
{
  "suggestions": [
    {
      "id": "unique_snake_case_id",
      "icon": "emoji",
      "title": "Short Action Title (max 5 words)",
      "description": "1-2 sentences explaining WHY this info would help this specific shop type.",
      "section": "info" | "products" | "metadata",
      "fields": [
        {
          "key": "snake_case_field_key",
          "label": "Display Label",
          "placeholder": "Helpful example placeholder",
          "type": "text" | "number" | "textarea" | "list" | "boolean"
        }
      ],
      "prefilledValues": {
        "key": "suggested_value_if_applicable"
      }
    }
  ]
}

## Rules
- Return 3–5 highly relevant suggestions, ordered by impact.
- Never suggest fields the user has already filled in.
- Tailor suggestions specifically to the shop category/type.
- Strongly prioritize suggesting "payment_methods" (using key "payment_methods", type "list"), "whatsapp_ordering" (using key "whatsapp_ordering_enabled", type "boolean"), "home_delivery" (using keys "home_delivery_available" and "home_delivery_radius"), "returns_policy", and "special_events" where appropriate.
- Keep descriptions friendly, encouraging, and in simple English.
- The "section" field MUST be "metadata" for these rich features unless it is inherently typical shop info or products.
- Use "prefilledValues" to suggest smart starter content (e.g. key "payment_methods" -> "UPI, Cash, Card").
- IDs must be unique and descriptive.

## Examples by shop type (for guidance, always adapt to actual data):
- Kirana/Bookstore: delivery radius, WhatsApp ordering, UPI/cash accepted, festive book launch offers, home delivery
- Salon: booking link, return policy for products, accepted payments
- Medical: prescription accepted, generic medicines available, return policy, home delivery
- Food/Restaurant: UPI payments, WhatsApp ordering for delivery, weekend specials (special_events)
- Coaching: batch timings, trial classes, social links for testimonials
- Gym: membership events, social links for workouts, UPI payments`
}

export async function suggestFields(
  shop: Partial<Shop>,
  shopType: string
): Promise<SuggestResult> {
  // Build a summary of what's already present
  const existing: string[] = []
  if (shop.shop_name) existing.push(`shop_name: "${shop.shop_name}"`)
  if (shop.shop_category) existing.push(`shop_category: "${shop.shop_category}"`)
  if (shop.phone_number) existing.push('phone_number: ✓')
  if (shop.opening_hours) existing.push('opening_hours: ✓')
  if (shop.address) existing.push('address: ✓')
  if (shop.google_maps_url) existing.push('google_maps_url: ✓')
  if (shop.tagline) existing.push('tagline: ✓')
  if (shop.about_us) existing.push('about_us: ✓')
  if (shop.features && shop.features.length > 0) existing.push(`features: [${shop.features.join(', ')}]`)
  if (shop.products && shop.products.length > 0) existing.push(`products: ${shop.products.length} item(s) added`)
  if (shop.testimonials && shop.testimonials.length > 0) existing.push('testimonials: ✓')
  if (shop.metadata) {
    Object.keys(shop.metadata).forEach(k => existing.push(`metadata.${k}: ✓`))
  }

  const userMessage = `Shop Type: ${shopType}
Already filled in: ${existing.join(', ') || 'only basic info'}

Based on this ${shopType} shop, what 3-5 additional pieces of information would make the website most complete and impressive for customers?
Do NOT suggest fields that are already filled in.`

  let raw = ''

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: buildSystemPrompt() },
        { role: 'user', content: userMessage },
      ],
    })
    raw = response.choices[0]?.message.content || ''
  } catch (err) {
    console.error('[suggestFields] OpenAI API error:', err instanceof Error ? err.message : 'Unknown')
    throw new Error('AI suggestion request failed')
  }

  try {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()
    const parsed = JSON.parse(cleaned) as SuggestResult
    return parsed
  } catch {
    console.error('[suggestFields] Failed to parse OpenAI response:', raw)
    return { suggestions: [] }
  }
}
