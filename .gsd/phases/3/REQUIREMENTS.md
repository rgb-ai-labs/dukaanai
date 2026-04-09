# Phase 3 Requirements: Claude AI Extraction Layer

**Source**: User-specified requirements, 2026-04-09
**Phase Objective**: Replace the stub `/api/extract` with a real Claude API call that handles real-world Hinglish shop descriptions.

---

## 5 Hinglish Patterns Claude Must Handle

### 1. Implicit / Missing Shop Name
- Input: `"meri dukaan hai, surgical items bechta hoon"`
- Expected: `shop_name` missing → add `"shop_name"` to `needs[]`
- Rule: "meri dukaan", "humaari dukaan", "yahan", or no shop name at all → flag as missing

### 2. Hindi Number Words → Arabic Numerals
- `"bees rupaye"` → `20`
- `"pachees"` → `25`
- `"sau rupaye"` → `100`
- `"paanch sau"` → `500`
- `"ek hazaar"` → `1000`
- Must handle compound forms: `"teen sau pachaas"` → `350`

### 3. Hindi Time Expressions → Normalized Opening Hours
- `"subah 9 se raat 10"` → `"9 AM – 10 PM"`
- `"subah 8 baje se shaam 8 baje tak"` → `"8 AM – 8 PM"`
- `"raat 11 baje band hota hai"` → extract closing time
- Time keywords: subah/savere = AM, shaam/dopahar = PM context-dependent, raat = PM
- `"24 ghante"` or `"hamesha khula"` → `"Open 24/7"`

### 4. Products with Units
- `"aloo 30 rupaye kilo"` → `{ name: "Aloo", price: 30, unit: "per kg" }`
- `"doodh 60 rupaye litre"` → `{ name: "Doodh", price: 60, unit: "per litre" }`
- `"chai 10 rupaye cup"` → `{ name: "Chai", price: 10, unit: "per cup" }`
- `"anda ek rupaya piece"` → `{ name: "Anda", price: 1, unit: "per piece" }`
- Unit normalization: kilo/kg → "per kg", litre/liter/lt → "per litre", piece/pcs/nag → "per piece"

### 5. Digit-by-Digit Phone Numbers
- `"nine eight seven six five four three two one zero"` → `"9876543210"`
- `"nau aath saat chhe paanch chaar teen do ek"` → `"9876543210"` (Hindi digits)
- Mix: `"nine eight saat chhe..."`
- Must assemble into a 10-digit string, strip spaces/dashes

---

## Output Schema (must match `types/shop.ts` exactly)

```json
{
  "shop": {
    "shop_name": "string | undefined",
    "shop_category": "string | undefined",
    "phone_number": "string | undefined",
    "opening_hours": "string | undefined",
    "products": [
      { "name": "string", "price": "number | undefined", "unit": "string | undefined" }
    ],
    "address": "string | undefined",
    "tagline": "string | undefined"
  },
  "needs": ["shop_name", "phone_number"],
  "confidence": 0.85
}
```

### Critical Fields (missing → goes in `needs[]`)
- `shop_name` — can't publish without a name
- `phone_number` — can't publish without a contact

### Optional Fields (missing is fine for MVP)
- `shop_category`, `opening_hours`, `products`, `address`, `tagline`

### Confidence Score Rules
- `1.0` — all critical + most optional fields present
- `0.7–0.9` — critical fields present, some optional missing
- `0.4–0.6` — only one critical field found
- `< 0.4` — both critical fields missing (both in `needs[]`)

---

## Implementation Notes

- Use Claude 3.5 Haiku (fast, cheap for structured extraction)
- Use `tool_use` (function calling) — NOT `messages` text parsing — for guaranteed JSON
- Alternatively: system prompt + `json` in user prompt + JSON.parse — simpler, still reliable
- Model: `claude-3-5-haiku-20241022`
- Max tokens: 1024 (response is small JSON)
- Temperature: 0 (deterministic extraction)
