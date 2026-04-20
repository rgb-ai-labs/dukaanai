export interface Product {
  name: string
  price?: number
  unit?: string // e.g. "per kg", "per piece", "per bottle"
}

export interface ShopMetadata extends Record<string, any> {
  // Delivery & Fulfillment
  home_delivery?: { available: boolean; radius_km?: number; minimum_order?: number; delivery_fee?: number }
  
  // Payments
  payment_methods?: string[] // e.g., ["UPI", "Cash", "Card", "Wallet"]
  
  // Marketing & Engagement
  special_events?: { title: string; description?: string; date?: string; discount_code?: string }[]
  whatsapp_ordering?: { enabled: boolean; custom_message?: string }
  
  // Policies & Trust
  returns_policy?: { allowed: boolean; days?: number; condition?: string }
  
  // Socials / Web Links
  social_links?: { platform: string; url: string }[]

  // UI Customization
  visual_theme?: 'default' | 'luxury_dark' | 'glass_classic' | 'minimalist'
  
  // Legacy fallback for any arbitrary structured JSON inserted dynamically
  custom?: Record<string, any>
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
  google_maps_url?: string
  tagline?: string
  about_us?: string
  features?: string[]
  testimonials?: { name: string; text: string; rating?: number }[]
  metadata?: ShopMetadata
  created_at?: string
  updated_at?: string
}

export interface ExtractionResult {
  shop: Partial<Shop>
  needs?: string[] // missing critical fields requiring re-prompt e.g. ['shop_name', 'phone_number']
  confidence?: number // 0-1 extraction confidence score
}
