import { getShopType } from '@/lib/shopTheme'
import { DefaultLayout, StorefrontLayoutProps } from './layouts/DefaultLayout'
import CoachingLayout from './layouts/CoachingLayout'
import { StorefrontEditFAB } from './[slug]/StorefrontEditFAB'

export { getHeroImage, getGalleryImages } from './layouts/DefaultLayout'

export function StorefrontLayout(props: StorefrontLayoutProps) {
  const shopType = getShopType(props.shop.shop_name, props.shop.shop_category || '')

  return (
    <>
      {shopType === 'coaching' ? (
        <CoachingLayout {...props} />
      ) : (
        <DefaultLayout {...props} />
      )}
      {!props.isPreview && <StorefrontEditFAB slug={props.shop.slug} />}
    </>
  )
}
