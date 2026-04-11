import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createServiceClient } from '@/lib/supabase/server'
import type { Shop } from '@/types/shop'
import { getShopType } from '@/lib/shopTheme'
import { getHeroImage, getGalleryImages, StorefrontLayout } from '@/app/shops/StorefrontLayout'

type Props = {
  params: Promise<{ id: string }>
}

export default async function PreviewPage({ params }: Props) {
  const { id } = await params
  
  // Use service client to bypass RLS since drafts are locked down
  const supabase = await createServiceClient()

  const { data: draft, error } = await supabase
    .from('drafts')
    .select('shop_data')
    .eq('id', id)
    .maybeSingle()

  if (error || !draft || !draft.shop_data) {
    notFound()
  }

  const shop = draft.shop_data as Shop
  const shopType = getShopType(shop.shop_name || 'shop', shop.shop_category || '')
  
  const heroImage = await getHeroImage(shopType)
  const galleryImages = await getGalleryImages(shopType)

  return (
    <div>
      <div style={{
        background: '#10b981',
        color: 'white',
        padding: '12px 20px',
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: '14px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span>Preview Mode: This is how your site will look.</span>
        <button 
          data-close-btn="true"
          style={{ 
            background: 'rgba(255,255,255,0.2)', 
            border: 'none', 
            color: 'white', 
            padding: '4px 12px', 
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 600
          }}>
            Close X
        </button>
      </div>

      <StorefrontLayout 
        shop={shop} 
        heroImage={heroImage} 
        galleryImages={galleryImages} 
        isPreview={true}
      />
      
      {/* Script injected to make the back button work simply without requiring 'use client' wrapper just for it */}
      <script dangerouslySetInnerHTML={{
        __html: `
          const btn = document.querySelector('button[data-close-btn="true"]');
          if (btn) {
            btn.addEventListener('click', () => {
              if (window.history.length > 1) {
                window.history.back();
              } else {
                window.close();
              }
            });
          }
        `
      }} />
    </div>
  )
}

