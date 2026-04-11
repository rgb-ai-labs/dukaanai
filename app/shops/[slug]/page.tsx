import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import type { Shop } from '@/types/shop'
import { getHeroImage, getGalleryImages, StorefrontLayout } from '../StorefrontLayout'
import { getShopType } from '@/lib/shopTheme'

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()

  const { data: dbShop } = await supabase
    .from('shops')
    .select('shop_name, tagline, phone_number')
    .eq('slug', slug)
    .maybeSingle()

  if (!dbShop) {
    return {
      title: 'Shop Not Found | DukaanAI',
    }
  }

  const shop = dbShop as Shop
  return {
    title: `${shop.shop_name} | Official Website`,
    description: `Welcome to ${shop.shop_name}. ${shop.tagline || ''} Contact us at ${shop.phone_number}.`,
  }
}

export default async function StorefrontPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: dbShop, error } = await supabase
    .from('shops')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error || !dbShop) {
    notFound()
  }

  const shop = dbShop as Shop
  const shopType = getShopType(shop.shop_name, shop.shop_category || '')
  
  const heroImage = await getHeroImage(shopType)
  const galleryImages = await getGalleryImages(shopType)

  return (
    <StorefrontLayout 
      shop={shop} 
      heroImage={heroImage} 
      galleryImages={galleryImages} 
      isPreview={false}
    />
  )
}
