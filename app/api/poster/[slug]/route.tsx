import { ImageResponse } from 'next/og'
import { createClient } from '@/lib/supabase/server'
import { getCategoryTheme } from '@/lib/shopTheme'
import type { Shop } from '@/types/shop'

export const dynamic = 'force-dynamic'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: dbShop } = await supabase
    .from('shops')
    .select('shop_name, shop_category, phone_number, opening_hours, address, products')
    .eq('slug', slug)
    .maybeSingle()

  if (!dbShop) {
    return new Response('Shop not found', { status: 404 })
  }

  const shop = dbShop as Shop
  const theme = getCategoryTheme(shop.shop_name, shop.shop_category)
  const avatarLetter = shop.shop_name.charAt(0).toUpperCase()
  const topProducts = shop.products ? shop.products.slice(0, 4) : []

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.headerColor,
          backgroundImage: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15), ${theme.headerColor} 70%)`,
          fontFamily: 'sans-serif',
          color: 'white',
          padding: '60px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', height: '20%', justifyContent: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '60px',
                height: '60px',
                backgroundColor: 'white',
                color: theme.headerColor,
                borderRadius: '30px',
                fontSize: '36px',
                fontWeight: 800,
                marginRight: '20px',
              }}
            >
              {avatarLetter}
            </div>
            <div style={{ fontSize: '72px', fontWeight: 800, color: 'white', letterSpacing: '-1px' }}>
              {shop.shop_name}
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              backgroundColor: 'white',
              color: theme.headerColor,
              borderRadius: '50px',
              padding: '6px 20px',
              fontSize: '24px',
              fontWeight: 700,
              alignSelf: 'flex-start',
              marginLeft: '80px',
              textTransform: 'uppercase',
            }}
          >
            {theme.label}
          </div>
        </div>

        <div style={{ width: '100%', height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.2)', margin: '20px 0 10px 0' }} />

        <div style={{ display: 'flex', flexDirection: 'column', height: '45%', justifyContent: 'center', gap: '12px' }}>
          {topProducts.length > 0 && topProducts.map((product, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                borderLeft: '4px solid rgba(255, 255, 255, 0.6)',
                borderRadius: '16px',
                padding: '24px 32px',
                width: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ fontSize: '32px', fontWeight: 600 }}>{product.name}</span>
                {product.unit ? <span style={{ opacity: 0.5, marginLeft: '12px', fontSize: '24px' }}>({product.unit})</span> : ''}
              </div>
              <div style={{ display: 'flex', fontSize: '36px', fontWeight: 'bold' }}>
                {product.price ? `₹${product.price}` : '-'}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', height: '25%', justifyContent: 'flex-start', paddingTop: '20px', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                fontSize: '28px',
                fontWeight: 600,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                padding: '12px 24px',
                borderRadius: '50px',
              }}
            >
              {shop.phone_number}
            </div>
            {shop.opening_hours && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '28px',
                  fontWeight: 600,
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  padding: '12px 24px',
                  borderRadius: '50px',
                }}
              >
                Open: {shop.opening_hours}
              </div>
            )}
          </div>
          {shop.address && (
            <div style={{ display: 'flex', fontSize: '22px', opacity: 0.6, marginLeft: '8px' }}>
              {shop.address}
            </div>
          )}
        </div>

        <div
          style={{
            position: 'absolute',
            bottom: '30px',
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            left: 0,
            fontSize: '20px',
            opacity: 0.4,
            fontWeight: 600,
            letterSpacing: '1px',
          }}
        >
          Powered by DukaanAI · dukaanai-coral.vercel.app
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1080,
    }
  )
}
