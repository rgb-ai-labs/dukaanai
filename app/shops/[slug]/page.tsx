import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import styles from './storefront.module.css'
import type { Shop } from '@/types/shop'

import type { Metadata } from 'next'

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
      title: 'Shop Not Found | Dukan AI',
    }
  }

  const shop = dbShop as Shop
  return {
    title: `${shop.shop_name} Storefront | Dukan AI`,
    description: `Visit ${shop.shop_name}. ${shop.tagline || ''} Call ${shop.phone_number}.`,
  }
}

function getCategoryTheme(category: string | null | undefined): { headerColor: string; stripColor: string; label: string } {
  const cat = category?.toLowerCase().trim() || ''

  if (cat.includes('kirana') || cat.includes('grocery')) return { headerColor: '#0F6E56', stripColor: '#085041', label: 'Kirana Store' }
  if (cat.includes('medical') || cat.includes('pharmacy') || cat.includes('dawa')) return { headerColor: '#185FA5', stripColor: '#0C447C', label: 'Medical Store' }
  if (cat.includes('salon') || cat.includes('beauty') || cat.includes('hair')) return { headerColor: '#993556', stripColor: '#72243E', label: 'Salon / Beauty' }
  if (cat.includes('vegetable') || cat.includes('sabzi')) return { headerColor: '#3B6D11', stripColor: '#27500A', label: 'Vegetable Shop' }
  if (cat.includes('dairy') || cat.includes('doodh')) return { headerColor: '#854F0B', stripColor: '#633806', label: 'Dairy' }
  if (cat.includes('bakery') || cat.includes('cake')) return { headerColor: '#993C1D', stripColor: '#712B13', label: 'Bakery' }
  if (cat.includes('electronics') || cat.includes('mobile')) return { headerColor: '#3C3489', stripColor: '#26215C', label: 'Electronics' }
  if (cat.includes('clothing') || cat.includes('kapda') || cat.includes('fashion') || cat.includes('garments')) return { headerColor: '#534AB7', stripColor: '#3C3489', label: 'Clothing Store' }
  
  return { headerColor: '#0F6E56', stripColor: '#085041', label: category || 'Store' } // Default
}

// Next.js 16: params is a Promise — must await it
export default async function StorefrontPage({
  params,
}: Props) {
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
  const theme = getCategoryTheme(shop.shop_category)

  // Encode text for WhatsApp sharing
  const shareText = encodeURIComponent(`Checkout ${shop.shop_name} on Dukan AI!`)
  const whatsappUrl = `https://api.whatsapp.com/send?text=${shareText}%20https://dukan.ai/shops/${slug}`

  return (
    <div className={styles.container}>
      <div className={styles.hero} style={{ backgroundColor: theme.headerColor }}>
        <div className={styles.badge}>{theme.label}</div>
        <h1 className={styles.shopName}>{shop.shop_name}</h1>
        {shop.tagline && <p className={styles.tagline}>"{shop.tagline}"</p>}
      </div>

      <div className={styles.infoStrip} style={{ backgroundColor: theme.stripColor }}>
        <div className={styles.infoStripInner}>
          <div className={styles.stripItem}>
            <span>📞</span> {shop.phone_number}
          </div>
          {shop.opening_hours && (
            <div className={styles.stripItem}>
              <span>🕒</span> {shop.opening_hours}
            </div>
          )}
        </div>
      </div>

      <div className={styles.mainContent}>
        {shop.address && (
          <div className={styles.addressCard}>
            <div className={styles.addressIcon}>📍</div>
            <div className={styles.addressText}>{shop.address}</div>
          </div>
        )}

        {shop.products && shop.products.length > 0 && (
          <div className={styles.productsSection}>
            <h2 className={styles.sectionTitle}>Products & Prices</h2>
            <div className={styles.productsGrid}>
              {shop.products.map((product, i) => (
                <div key={i} className={styles.productCard}>
                  <div className={styles.productInfo}>
                    <div className={styles.productName}>{product.name}</div>
                    {product.unit && <div className={styles.unitVal}>{product.unit}</div>}
                  </div>
                  <div className={styles.productPrice}>
                    {product.price !== null && product.price !== undefined ? (
                      <span className={styles.priceVal}>₹{product.price}</span>
                    ) : (
                      <span className={styles.priceVal}>-</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        Powered by DukaanAI
      </footer>

      <div className={styles.bottomNav}>
        <div className={styles.navInner}>
          <a href={`tel:${shop.phone_number}`} className={styles.callBtn}>
            📞 Call Now
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.whatsappBtn}>
            💬 Share on WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
