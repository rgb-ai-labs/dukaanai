/**
 * lib/shopTheme.ts
 *
 * Shared pure functions for inferring shop type and category theme.
 * Used by:
 *   - app/shops/[slug]/page.tsx  (storefront rendering)
 *   - app/api/poster/[slug]/route.tsx  (poster generation)
 *
 * Keep this file framework-agnostic — no React, no Next.js imports.
 */

export type ShopType =
  | 'beauty'
  | 'medical'
  | 'kirana'
  | 'vegetable'
  | 'dairy'
  | 'bakery'
  | 'gym'
  | 'tailor'
  | 'hardware'
  | 'electronics'
  | 'food'
  | 'barber'
  | 'coaching'
  | 'default'

export interface CategoryTheme {
  headerColor: string
  stripColor: string
  label: string
}

/**
 * Infers a ShopType by keyword-matching against the combined shop name + category string.
 * Priority order is top-to-bottom — first match wins.
 */
export function getShopType(
  shopName: string,
  category: string | null | undefined
): ShopType {
  const text = `${shopName} ${category ?? ''}`.toLowerCase()

  if (
    text.includes('salon') ||
    text.includes('beauty') ||
    text.includes('parlour') ||
    text.includes('parlor') ||
    text.includes('spa') ||
    text.includes('mehendi')
  )
    return 'beauty'

  if (
    text.includes('medical') ||
    text.includes('medicine') ||
    text.includes('pharma') ||
    text.includes('dawa') ||
    text.includes('drug') ||
    text.includes('clinic')
  )
    return 'medical'

  if (
    text.includes('kirana') ||
    text.includes('grocery') ||
    text.includes('general store') ||
    text.includes('ration')
  )
    return 'kirana'

  if (
    text.includes('vegetable') ||
    text.includes('sabzi') ||
    text.includes('sabji') ||
    text.includes('fruit')
  )
    return 'vegetable'

  if (
    text.includes('dairy') ||
    text.includes('milk') ||
    text.includes('doodh') ||
    text.includes('paneer')
  )
    return 'dairy'

  if (
    text.includes('bakery') ||
    text.includes('bread') ||
    text.includes('cake') ||
    text.includes('sweet') ||
    text.includes('mithai')
  )
    return 'bakery'

  if (
    text.includes('gym') ||
    text.includes('fitness') ||
    text.includes('workout')
  )
    return 'gym'

  if (
    text.includes('tailor') ||
    text.includes('silai') ||
    text.includes('stitch')
  )
    return 'tailor'

  if (
    text.includes('hardware') ||
    text.includes('paint') ||
    text.includes('cement') ||
    text.includes('iron')
  )
    return 'hardware'

  if (
    text.includes('electronics') ||
    text.includes('mobile') ||
    text.includes('phone') ||
    text.includes('laptop')
  )
    return 'electronics'

  if (
    text.includes('restaurant') ||
    text.includes('dhaba') ||
    text.includes('khana') ||
    text.includes('food') ||
    text.includes('tiffin') ||
    text.includes('hotel') ||
    text.includes('dining')
  )
    return 'food'

  if (
    text.includes('barber') ||
    text.includes('haircut') ||
    text.includes('nai') ||
    text.includes('hajaam')
  )
    return 'barber'

  if (
    text.includes('coaching') ||
    text.includes('tuition') ||
    text.includes('classes') ||
    text.includes('academy') ||
    text.includes('institute')
  )
    return 'coaching'

  return 'default'
}

/**
 * Returns the color theme and display label for a given shop.
 * Falls back to `category` string as label for the 'default' case,
 * or 'Store' if category is also absent.
 */
export function getCategoryTheme(
  shopName: string,
  category: string | null | undefined
): CategoryTheme {
  const type = getShopType(shopName, category)
  const fallbackLabel = category || 'Store'

  switch (type) {
    case 'beauty':
      return { headerColor: '#993556', stripColor: '#72243E', label: 'Salon & Beauty' }
    case 'medical':
      return { headerColor: '#185FA5', stripColor: '#0C447C', label: 'Medical / Pharmacy' }
    case 'kirana':
      return { headerColor: '#0F6E56', stripColor: '#085041', label: 'Kirana / Grocery' }
    case 'vegetable':
      return { headerColor: '#3B6D11', stripColor: '#27500A', label: 'Fruits / Vegetables' }
    case 'dairy':
      return { headerColor: '#854F0B', stripColor: '#633806', label: 'Dairy' }
    case 'bakery':
      return { headerColor: '#993C1D', stripColor: '#712B13', label: 'Bakery / Sweets' }
    case 'gym':
      return { headerColor: '#3C3489', stripColor: '#26215C', label: 'Gym / Fitness' }
    case 'tailor':
      return { headerColor: '#534AB7', stripColor: '#3C3489', label: 'Tailor' }
    case 'hardware':
      return { headerColor: '#5F5E5A', stripColor: '#444441', label: 'Hardware Store' }
    case 'electronics':
      return { headerColor: '#3C3489', stripColor: '#26215C', label: 'Electronics / Mobile' }
    case 'food':
      return { headerColor: '#993C1D', stripColor: '#712B13', label: 'Restaurant / Food' }
    case 'barber':
      return { headerColor: '#534AB7', stripColor: '#3C3489', label: 'Barber' }
    case 'coaching':
      return { headerColor: '#185FA5', stripColor: '#0C447C', label: 'Education / Coaching' }
    default:
      return { headerColor: '#0F6E56', stripColor: '#085041', label: fallbackLabel }
  }
}
