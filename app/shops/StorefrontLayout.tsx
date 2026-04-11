import { getShopType } from '@/lib/shopTheme'
import { DefaultLayout, StorefrontLayoutProps } from './layouts/DefaultLayout'
import CoachingLayout from './layouts/CoachingLayout'

export { getHeroImage, getGalleryImages } from './layouts/DefaultLayout'

export function StorefrontLayout(props: StorefrontLayoutProps) {
  const shopType = getShopType(props.shop.shop_name, props.shop.shop_category || '')

  if (shopType === 'coaching') {
    return <CoachingLayout {...props} />
  }

  return <DefaultLayout {...props} />
}
