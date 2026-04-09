export interface Product {
  name: string
  price?: number
  unit?: string // e.g. "per kg", "per piece", "per bottle"
}

export interface Shop {
  id?: string
  slug: string
  shop_name: string
  shop_category?: string
  phone_number: string
  opening_hours?: string
  products: Product[]
  address?: string
  tagline?: string
  created_at?: string
  updated_at?: string
}

export interface ExtractionResult {
  shop: Partial<Shop>
  needs?: string[] // missing critical fields requiring re-prompt e.g. ['shop_name', 'phone_number']
  confidence?: number // 0-1 extraction confidence score
}
