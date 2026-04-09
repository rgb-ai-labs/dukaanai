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

  // Encode text for WhatsApp sharing
  const shareText = encodeURIComponent(`Checkout ${shop.shop_name} on Dukan AI!`)
  const whatsappUrl = `https://api.whatsapp.com/send?text=${shareText}%20https://dukan.ai/shops/${slug}`

  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        {shop.shop_category && <div className={styles.badge}>{shop.shop_category}</div>}
        <h1 className={styles.shopName}>{shop.shop_name}</h1>
        {shop.tagline && <p className={styles.tagline}>"{shop.tagline}"</p>}
      </div>

      <div className={styles.cardContainer}>
        <div className={styles.infoCard}>
          <div className={styles.infoItem}>
            <span className={styles.infoIcon}>📞</span>
            <span className={styles.infoText}>{shop.phone_number}</span>
          </div>
          {shop.opening_hours && (
            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>🕒</span>
              <span className={styles.infoText}>{shop.opening_hours}</span>
            </div>
          )}
          {shop.address && (
            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>📍</span>
              <span className={styles.infoText}>{shop.address}</span>
            </div>
          )}
        </div>
      </div>

      {shop.products && shop.products.length > 0 && (
        <div className={styles.productsSection}>
          <h2 className={styles.sectionTitle}>Products & Prices</h2>
          <div className={styles.productsGrid}>
            {shop.products.map((product, i) => (
              <div key={i} className={styles.productCard}>
                <div className={styles.productName}>{product.name}</div>
                <div className={styles.productPrice}>
                  {product.price !== null && product.price !== undefined ? (
                    <span className={styles.priceVal}>₹{product.price}</span>
                  ) : (
                    <span className={styles.priceVal}>-</span>
                  )}
                  {product.unit && <span className={styles.unitVal}>{product.unit}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.bottomNav}>
        <div className={styles.navInner}>
          <a href={`tel:${shop.phone_number}`} className={styles.callBtn}>
            📞 Call
          </a>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={styles.whatsappBtn}>
            💬 Share on WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
