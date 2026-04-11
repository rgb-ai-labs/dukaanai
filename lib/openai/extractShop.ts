import OpenAI from 'openai'
import type { ExtractionResult } from '@/types/shop'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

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
    "tagline": string | null,
    "about_us": string | null,
    "features": string[],
    "testimonials": [{ "name": string, "text": string, "rating": number }],
    "metadata": {
      "faculty": [{ "name": string, "subject": string, "experience": string }] | undefined,
      "results": [{ "name": string, "exam": string, "score_or_rank": string }] | undefined,
      "batches": [{ "name": string, "timing": string, "duration": string }] | undefined
    } | undefined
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
  paint / colour / hardware / iron / cement / building material → "Hardware & Paint Store"
  furniture / sofa / bed / almirah → "Furniture Store"
  stationery / books / copy / pen / notebook → "Stationery Store"
  mobile / phone / recharge / sim → "Mobile & Recharge"
  sweet / mithai / namkeen / halwai → "Sweet Shop"
  restaurant / dhaba / khana / food / tiffin → "Restaurant & Food"
  auto / tyre / puncture / garage / mechanic → "Auto & Garage"
  jewellery / gold / silver / zewarat → "Jewellery Store"
  car wash / car cleaning / auto spa → "Car Wash"
  gym / fitness / workout / exercise → "Gym & Fitness"
  spa / massage / therapy → "Spa & Wellness"
  haircut / hair salon / barber / nai / hajaam → "Barber & Salon"
  beauty parlour / parlour / makeup / mehendi / facial → "Beauty Parlour"
  yoga / meditation / classes → "Yoga & Wellness"
  laundry / dry clean / ironing / kapde → "Laundry Service"
  coaching / tuition / classes / padhai / institute → "Coaching & Tuition"
  tailor / stitching / silai / kapda silna → "Tailor"
  photocopy / printing / lamination / typing → "Print & Photocopy"
  courier / parcel / delivery → "Courier Service"
  repair / mend / fix / electrician / plumber → "Repair Service"
- If unclear → null.

### metadata (Specialized Industry Fields)
- If shop_category is inferred as "Coaching & Tuition":
  Generate the following arrays in \`metadata\` based on the context (invent professional examples if missing from input):
  - \`faculty\`: Expert teachers e.g. [{"name": "Rahul Sir", "subject": "Mathematics", "experience": "10+ Years"}]
  - \`results\`: Past achievements e.g. [{"name": "Neha Sharma", "exam": "JEE Main", "score_or_rank": "AIR 245"}]
  - \`batches\`: Course timings e.g. [{"name": "Class 10 CBSE", "timing": "4:00 PM - 5:30 PM", "duration": "1 Year"}]

### about_us (Professional Copy)
- Generate a highly professional 2-3 sentence "About Us" description for the business based on the transcript.
- If they mention years of experience, quality, or specialisations, weave it in.
- Write it enthusiastically in English.

### features (Trust Elements)
- Extract or infer 3-4 short phrases that act as trust badges or key highlights (e.g., "10+ Years Experience", "Premium Quality", "Home Delivery Available", "A/C Classes").

### testimonials (Social Proof)
- Generate 2 realistic, professional sample customer testimonials that match the business type (e.g. for a Salon: "Amazing haircut and very friendly staff."). 
- Include a random Indian first name for each, and a rating of 5.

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
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Extract shop information from this transcript:\n\n"${transcript}"` },
      ],
    })

    raw = response.choices[0]?.message.content || ''
  } catch (err) {
    console.error('[extractShop] OpenAI API error:', err instanceof Error ? err.message : 'Unknown')
    throw new Error('OpenAI API request failed')
  }

  // Parse JSON — OpenAI is instructed to return ONLY JSON
  try {
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/```\s*$/,'').trim()
    const parsed = JSON.parse(cleaned) as ExtractionResult
    return parsed
  } catch {
    console.error('[extractShop] Failed to parse OpenAI response:', raw)
    // Return safe fallback — UI will re-prompt
    return {
      shop: { products: [] },
      needs: ['shop_name', 'phone_number'],
      confidence: 0,
    }
  }
}
