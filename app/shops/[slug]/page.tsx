import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import styles from './storefront.module.css'
import type { Shop } from '@/types/shop'
import { NavShareButton, StoreStatusIndicator, StoreBottomNav } from './StorefrontActions'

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

type ShopType = 'beauty' | 'medical' | 'kirana' | 'vegetable' | 'dairy' | 'bakery' | 'gym' | 'tailor' | 'hardware' | 'electronics' | 'food' | 'barber' | 'default'

function getShopType(shopName: string, category: string | null | undefined): ShopType {
  const text = `${shopName} ${category ?? ''}`.toLowerCase()
  
  if (text.includes('salon') || text.includes('beauty') || text.includes('parlour') || text.includes('parlor') || text.includes('spa') || text.includes('mehendi')) return 'beauty'
  if (text.includes('medical') || text.includes('medicine') || text.includes('pharma') || text.includes('dawa') || text.includes('drug') || text.includes('clinic')) return 'medical'
  if (text.includes('kirana') || text.includes('grocery') || text.includes('general store') || text.includes('ration')) return 'kirana'
  if (text.includes('vegetable') || text.includes('sabzi') || text.includes('sabji') || text.includes('fruit')) return 'vegetable'
  if (text.includes('dairy') || text.includes('milk') || text.includes('doodh') || text.includes('paneer')) return 'dairy'
  if (text.includes('bakery') || text.includes('bread') || text.includes('cake') || text.includes('sweet') || text.includes('mithai')) return 'bakery'
  if (text.includes('gym') || text.includes('fitness') || text.includes('workout')) return 'gym'
  if (text.includes('tailor') || text.includes('silai') || text.includes('stitch')) return 'tailor'
  if (text.includes('hardware') || text.includes('paint') || text.includes('cement') || text.includes('iron')) return 'hardware'
  if (text.includes('electronics') || text.includes('mobile') || text.includes('phone') || text.includes('laptop')) return 'electronics'
  if (text.includes('restaurant') || text.includes('dhaba') || text.includes('khana') || text.includes('food') || text.includes('tiffin') || text.includes('hotel') || text.includes('dining')) return 'food'
  if (text.includes('barber') || text.includes('haircut') || text.includes('nai') || text.includes('hajaam')) return 'barber'
  
  return 'default'
}

function getCategoryTheme(shopName: string, category: string | null | undefined): { headerColor: string; stripColor: string; label: string } {
  const type = getShopType(shopName, category)
  let label = category || 'Store'
  switch(type) {
    case 'beauty': return { headerColor: '#993556', stripColor: '#72243E', label: 'Salon & Beauty' }
    case 'medical': return { headerColor: '#185FA5', stripColor: '#0C447C', label: 'Medical / Pharmacy' }
    case 'kirana': return { headerColor: '#0F6E56', stripColor: '#085041', label: 'Kirana / Grocery' }
    case 'vegetable': return { headerColor: '#3B6D11', stripColor: '#27500A', label: 'Fruits / Vegetables' }
    case 'dairy': return { headerColor: '#854F0B', stripColor: '#633806', label: 'Dairy' }
    case 'bakery': return { headerColor: '#993C1D', stripColor: '#712B13', label: 'Bakery / Sweets' }
    case 'gym': return { headerColor: '#3C3489', stripColor: '#26215C', label: 'Gym / Fitness' }
    case 'tailor': return { headerColor: '#534AB7', stripColor: '#3C3489', label: 'Tailor' }
    case 'hardware': return { headerColor: '#5F5E5A', stripColor: '#444441', label: 'Hardware Store' }
    case 'electronics': return { headerColor: '#3C3489', stripColor: '#26215C', label: 'Electronics / Mobile' }
    case 'food': return { headerColor: '#993C1D', stripColor: '#712B13', label: 'Restaurant / Food' }
    case 'barber': return { headerColor: '#534AB7', stripColor: '#3C3489', label: 'Barber' }
    default: return { headerColor: '#0F6E56', stripColor: '#085041', label }
  }
}

function getProductEmoji(productName: string): string {
  const name = productName.toLowerCase()
  if (name.includes('aloo') || name.includes('potato')) return '🥔'
  if (name.includes('pyaaz') || name.includes('onion')) return '🧅'
  if (name.includes('tamatar') || name.includes('tomato')) return '🍅'
  if (name.includes('doodh') || name.includes('milk')) return '🥛'
  if (name.includes('paneer')) return '🧀'
  if (name.includes('dhaniya')) return '🌿'
  if (name.includes('chai') || name.includes('tea')) return '🍵'
  if (name.includes('bread')) return '🍞'
  if (name.includes('egg') || name.includes('anda')) return '🥚'
  if (name.includes('rice') || name.includes('chawal')) return '🌾'
  
  if (name.includes('crocin') || name.includes('paracetamol') || name.includes('dolo') || name.includes('medicine') || name.includes('dawa')) return '💊'
  if (name.includes('bandage')) return '🩹'
  if (name.includes('dettol') || name.includes('sanitizer')) return '🧴'
  if (name.includes('syrup')) return '🍶'
  
  if (name.includes('haircut') || name.includes('baal')) return '💇'
  if (name.includes('facial')) return '✨'
  if (name.includes('mehendi')) return '🎨'
  if (name.includes('massage')) return '💆'
  if (name.includes('nail')) return '💅'
  
  if (name.includes('mobile') || name.includes('phone')) return '📱'
  if (name.includes('laptop')) return '💻'
  if (name.includes('charger')) return '🔌'
  
  if (name.includes('paint') || name.includes('colour')) return '🎨'
  if (name.includes('cement')) return '🏗️'
  if (name.includes('hardware')) return '🔧'
  
  return '🛍️'
}

function getWhatsAppLabel(shopType: ShopType): string {
  if (['beauty', 'barber', 'gym', 'tailor'].includes(shopType)) return 'Book on WhatsApp'
  return 'Contact on WhatsApp'
}

function getSectionLabel(shopType: ShopType): string {
  if (['beauty', 'barber', 'gym', 'tailor'].includes(shopType)) return 'Services & Prices'
  return 'Products & Prices'
}

async function getHeroImage(shopType: string): Promise<string> {
  const keywords: Record<string, string> = {
    salon: 'beauty salon india',
    medical: 'pharmacy medical store india',
    kirana: 'grocery store india',
    vegetable: 'vegetable market india',
    dairy: 'dairy milk india',
    bakery: 'bakery bread india',
    gym: 'gym fitness workout',
    tailor: 'tailor sewing fabric',
    hardware: 'hardware tools store',
    electronics: 'electronics store gadgets',
    restaurant: 'restaurant food india',
    barber: 'barber salon grooming',
    default: 'small business shop india',
  }
  const query = keywords[shopType] || keywords.default
  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&client_id=${process.env.UNSPLASH_ACCESS_KEY}`,
      { next: { revalidate: 86400 } }
    )
    const data = await res.json()
    return data?.urls?.regular || ''
  } catch {
    return ''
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
  const shopType = getShopType(shop.shop_name, shop.shop_category)
  const theme = getCategoryTheme(shop.shop_name, shop.shop_category)
  const whatsappLabel = getWhatsAppLabel(shopType)
  const sectionLabel = getSectionLabel(shopType)
  const heroImage = await getHeroImage(shopType)
  const avatarLetter = shop.shop_name.charAt(0).toUpperCase()

  // Encode text for WhatsApp sharing
  const shareText = encodeURIComponent(`Hi, I found your shop on DukaanAI. I wanted to enquire.`)
  const whatsappUrl = `https://api.whatsapp.com/send?phone=91${shop.phone_number}&text=${shareText}`

  console.log('key exists:', !!process.env.UNSPLASH_ACCESS_KEY)
  console.log('heroImage:', heroImage)

  return (
    <div 
      className={styles.container} 
      style={{ 
        '--theme-header': theme.headerColor, 
        '--theme-strip': theme.stripColor 
      } as React.CSSProperties}
    >
      <div 
        className={styles.hero} 
        style={{ 
          backgroundColor: theme.headerColor, 
          backgroundImage: heroImage ? `url(${heroImage})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className={styles.heroOverlay} />
        <div className={styles.heroGradient} />
        
        <nav className={styles.navbar}>
          <div className={styles.navLogo}>DukaanAI</div>
          <NavShareButton className={styles.navShareBtn} />
        </nav>

        <div className={styles.heroContentInner}>
          <div className={styles.avatar}>{avatarLetter}</div>
          <div className={styles.heroTitles}>
            <div className={styles.badge}>{theme.label}</div>
            <h1 className={styles.shopName}>{shop.shop_name}</h1>
          </div>
        </div>
      </div>

      <div className={styles.infoStrip} style={{ backgroundColor: theme.stripColor }}>
        <div className={styles.infoStripInner}>
          <a href={`tel:${shop.phone_number}`} className={styles.stripItem} style={{ textDecoration: 'none', color: 'white' }}>
            <span>📞</span> {shop.phone_number}
          </a>
          {shop.opening_hours && (
            <StoreStatusIndicator 
              openingHours={shop.opening_hours} 
              itemClassName={styles.stripItem} 
              dotClassName={styles.statusDot} 
            />
          )}
        </div>
      </div>

      {shop.tagline && (
        <div className={styles.taglineWrapper}>
          <div className={styles.taglineCard} style={{ backgroundColor: theme.stripColor }}>
            "{shop.tagline}"
          </div>
        </div>
      )}

      <div className={styles.mainContent}>
        {shop.address && (
          <div className={styles.addressCard}>
            <div className={styles.addressIcon}>📍</div>
            <div className={styles.addressText}>{shop.address}</div>
          </div>
        )}

        {shop.products && shop.products.length > 0 && (
          <div className={styles.productsSection}>
            <h2 className={styles.sectionTitle}>{sectionLabel}</h2>
            <div className={styles.productsGrid}>
              {shop.products.map((product, i) => {
                const emoji = getProductEmoji(product.name)
                return (
                  <div key={i} className={styles.productCard}>
                    <div className={styles.productCardLeft}>
                      <div 
                        className={styles.productEmojiBox}
                        style={{ backgroundColor: `${theme.headerColor}1A` }} // 1A is ~10% opacity
                      >
                        {emoji}
                      </div>
                      <div className={styles.productInfo}>
                        <div className={styles.productName}>{product.name}</div>
                        {product.unit && <div className={styles.unitVal}>{product.unit}</div>}
                      </div>
                    </div>
                    <div className={styles.productPrice}>
                      {product.price !== null && product.price !== undefined ? (
                        <span className={styles.priceVal}>
                          <span className={styles.currencySymbol}>₹</span>
                          {product.price}
                        </span>
                      ) : (
                        <span className={styles.priceVal}>-</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        <div className={styles.socialProof}>Join 100+ shops already online</div>
        <div>Powered by DukaanAI</div>
      </footer>

      <StoreBottomNav 
        phoneNumber={shop.phone_number}
        whatsappUrl={whatsappUrl}
        whatsappLabel={whatsappLabel}
        navContainerClass={styles.bottomNav}
        navInnerClass={styles.navInner}
        callBtnClass={styles.callBtn}
        whatsappBtnClass={styles.whatsappBtn}
      />
    </div>
  )
}
