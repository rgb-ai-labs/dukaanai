import Link from 'next/link'
import { getShopType, getCategoryTheme } from '@/lib/shopTheme'
import type { ShopType } from '@/lib/shopTheme'
import type { Shop } from '@/types/shop'
import { parseGoogleMapsUrl } from '@/lib/parseGoogleMaps'
import { NavShareButton, StoreBottomNav } from '../[slug]/StorefrontActions'
import PosterButton from '../[slug]/PosterButton'
import styles from '../[slug]/storefront.module.css'

export function getProductEmoji(productName: string): string {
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
  if (name.includes('facial') || name.includes('makeup')) return '✨'
  if (name.includes('mehendi')) return '🎨'
  if (name.includes('massage')) return '💆'
  if (name.includes('nail')) return '💅'

  if (name.includes('class') || name.includes('course') || name.includes('math') || name.includes('science')) return '📚'
  if (name.includes('tution') || name.includes('tuition')) return '📝'

  if (name.includes('mobile') || name.includes('phone')) return '📱'
  if (name.includes('laptop')) return '💻'
  if (name.includes('charger')) return '🔌'

  if (name.includes('paint') || name.includes('colour')) return '🎨'
  if (name.includes('cement')) return '🏗️'
  if (name.includes('hardware')) return '🔧'

  return '🛍️'
}

export function getWhatsAppLabel(shopType: ShopType): string {
  if (['beauty', 'barber', 'gym', 'tailor'].includes(shopType)) return 'Book on WhatsApp'
  if (shopType === 'coaching') return 'Enquire on WhatsApp'
  if (shopType === 'food') return 'Order on WhatsApp'
  return 'Contact on WhatsApp'
}

export function getSectionLabel(shopType: ShopType): string {
  if (['beauty', 'barber'].includes(shopType)) return 'Services & Pricing'
  if (shopType === 'gym') return 'Membership Plans'
  if (shopType === 'tailor') return 'Stitching Rates'
  if (shopType === 'coaching') return 'Courses & Fees'
  if (shopType === 'food') return 'Our Menu'
  if (shopType === 'medical') return 'Medicines & Essentials'
  return 'Products & Prices'
}

export const UN_KEYWORDS: Record<string, string> = {
  beauty: 'beauty salon spa makeup interior',
  medical: 'pharmacy medical clinic health',
  kirana: 'grocery store supermarket food',
  vegetable: 'fresh vegetables market fruit',
  dairy: 'dairy milk farm fresh',
  bakery: 'bakery bread cake pastry',
  gym: 'gym fitness workout weights',
  tailor: 'tailor sewing fabric boutique',
  hardware: 'hardware tools construction',
  electronics: 'electronics store gadgets mobile',
  food: 'restaurant food dining cafe',
  barber: 'barber hair cut salon',
  coaching: 'education classroom students learning',
  default: 'small business shop retail',
}

export async function getHeroImage(shopType: string): Promise<string> {
  const fallbacks: Record<string, string> = {
    beauty: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
    medical: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=900&q=80',
    kirana: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80',
    vegetable: 'https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=900&q=80',
    dairy: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=900&q=80',
    bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    gym: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80',
    tailor: 'https://images.unsplash.com/photo-1556228578-8d89b6acd8d3?auto=format&fit=crop&w=900&q=80',
    hardware: 'https://images.unsplash.com/photo-1416879598555-22004ba2e4e8?auto=format&fit=crop&w=900&q=80',
    electronics: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=900&q=80',
    food: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=900&q=80',
    barber: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80',
    coaching: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
    default: 'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=900&q=80',
  }

  const query = UN_KEYWORDS[shopType] || UN_KEYWORDS.default
  const fallbackUrl = fallbacks[shopType] || fallbacks.default

  if (!process.env.UNSPLASH_ACCESS_KEY) {
    return fallbackUrl
  }

  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&client_id=${process.env.UNSPLASH_ACCESS_KEY}`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) return fallbackUrl
    const data = await res.json()
    return data?.urls?.regular || fallbackUrl
  } catch (err) {
    return fallbackUrl
  }
}

export async function getGalleryImages(shopType: string): Promise<string[]> {
  const query = UN_KEYWORDS[shopType] || UN_KEYWORDS.default
  
  if (!process.env.UNSPLASH_ACCESS_KEY) {
    return []
  }

  try {
    const res = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&count=4&client_id=${process.env.UNSPLASH_ACCESS_KEY}`,
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data) ? data.map((d: any) => d.urls.small) : []
  } catch (err) {
    return []
  }
}

export type StorefrontLayoutProps = {
  shop: Shop
  heroImage: string
  galleryImages: string[]
  isPreview?: boolean
}

export function DefaultLayout({ shop, heroImage, galleryImages, isPreview = false }: StorefrontLayoutProps) {
  const shopType = getShopType(shop.shop_name, shop.shop_category || '')
  const theme = getCategoryTheme(shop.shop_name, shop.shop_category || '')
  
  const whatsappLabel = getWhatsAppLabel(shopType)
  const sectionLabel = getSectionLabel(shopType)
  
  const avatarLetter = (shop.shop_name || 'S').charAt(0).toUpperCase()
  const shareText = encodeURIComponent(`Hi, I found ${shop.shop_name} on DukaanAI. I wanted to enquire.`)
  const whatsappUrl = `https://api.whatsapp.com/send?phone=91${shop.phone_number}&text=${shareText}`

  // Ensure arrays
  const features = Array.isArray(shop.features) ? shop.features : []
  const testimonials = Array.isArray(shop.testimonials) ? shop.testimonials : []
  const hasFeatures = features.length > 0
  const hasProducts = shop.products && shop.products.length > 0
  const hasTestimonials = testimonials.length > 0
  const hasGallery = galleryImages.length > 0

  const metadata = shop.metadata || {}
  const hasHomeDelivery = !!metadata.home_delivery?.available
  const paymentMethods = metadata.payment_methods || []
  const hasReturns = !!metadata.returns_policy?.allowed
  const specialEvents = metadata.special_events || []
  
  const whatsappOrderingEnabled = metadata.whatsapp_ordering?.enabled
  const finalWhatsappLabel = whatsappOrderingEnabled ? 'Order on WhatsApp 🛒' : whatsappLabel

  return (
    <div
      className={`${styles.container} ${styles[`theme_${metadata.visual_theme || 'default'}`]}`}
      style={{
        '--theme-header': theme.headerColor,
        '--theme-strip': theme.stripColor,
      } as React.CSSProperties}
    >
      <header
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
          <Link href="/" className={styles.navLogo}>DukaanAI</Link>
          {!isPreview && <NavShareButton className={styles.navShareBtn} />}
        </nav>

        <div className={styles.heroContentInner}>
          <div className={styles.avatar}>{avatarLetter}</div>
          <div className={styles.badge}>{theme.label}</div>
          <h1 className={styles.shopName}>{shop.shop_name}</h1>
          {shop.tagline && <p className={styles.tagline}>"{shop.tagline}"</p>}
        </div>
      </header>

      {/* Trust Features Strip */}
      {hasFeatures && (
        <div className={styles.featuresStrip}>
          <div className={styles.containerInner}>
            <div className={styles.featuresList}>
              {features.map((feat, idx) => (
                <span key={idx} className={styles.featureBadge}>
                  <span className={styles.featureIcon}>✦</span> {feat}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Robust Meta Strip: Payments, Returns, Delivery */}
      {(paymentMethods.length > 0 || hasReturns || hasHomeDelivery) && (
        <div className={styles.trustBadgesRow}>
          <div className={styles.containerInner}>
            <div className={styles.trustBadgesGrid}>
              {hasHomeDelivery && (
                <div className={styles.trustBadge}>
                  <span className={styles.trustIcon}>🚚</span>
                  <div className={styles.trustText}>
                    <span className={styles.trustLabel}>Home Delivery</span>
                    {metadata.home_delivery?.radius_km && <span className={styles.trustSubtext}>Up to {metadata.home_delivery.radius_km} km</span>}
                  </div>
                </div>
              )}
              {hasReturns && (
                <div className={styles.trustBadge}>
                  <span className={styles.trustIcon}>🔁</span>
                  <div className={styles.trustText}>
                    <span className={styles.trustLabel}>Easy Returns</span>
                    {metadata.returns_policy?.condition && <span className={styles.trustSubtext}>{metadata.returns_policy.condition}</span>}
                  </div>
                </div>
              )}
              {paymentMethods.length > 0 && (
                <div className={styles.trustBadge}>
                  <span className={styles.trustIcon}>💸</span>
                  <div className={styles.trustText}>
                    <span className={styles.trustLabel}>Payments</span>
                    <span className={styles.trustSubtext}>{paymentMethods.slice(0, 2).join(', ')}...</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <main className={styles.mainContent}>

        {/* Special Events / Offers */}
        {specialEvents.length > 0 && (
          <section className={styles.section}>
            <div className={styles.eventsGrid}>
              {specialEvents.map((ev, i) => (
                <div key={i} className={styles.eventCard}>
                  <div className={styles.eventIcon}>🎉</div>
                  <div className={styles.eventInfo}>
                    <h3 className={styles.eventTitle}>{ev.title}</h3>
                    {ev.description && <p className={styles.eventDesc}>{ev.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* About Us */}
        {shop.about_us && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>About Us</h2>
              <div className={styles.sectionDivider} />
            </div>
            <div className={styles.aboutCard}>
              {shop.about_us}
            </div>
          </section>
        )}

        {/* Dynamic Offerings */}
        {hasProducts && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{sectionLabel}</h2>
              <div className={styles.sectionDivider} />
            </div>
            <div className={styles.productsGrid}>
              {shop.products.map((product, i) => {
                const emoji = getProductEmoji(product.name)
                return (
                  <div key={i} className={styles.productCard}>
                    <div className={styles.productCardLeft}>
                      <div className={styles.productEmojiBox}>
                        {emoji}
                      </div>
                      <div className={styles.productInfo}>
                        <div className={styles.productName}>{product.name}</div>
                        {product.unit && <div className={styles.unitVal}>{product.unit}</div>}
                      </div>
                    </div>
                    <div className={styles.productPrice}>
                      {product.price !== null && product.price !== undefined ? (
                        <span className={styles.priceVal}>₹{product.price}</span>
                      ) : (
                        <span className={styles.priceVal}>-</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Dynamic Auto-Gallery */}
        {hasGallery && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Gallery</h2>
              <div className={styles.sectionDivider} />
            </div>
            <div className={styles.galleryGrid}>
              {galleryImages.map((url, idx) => (
                <img key={idx} src={url} alt={`Gallery image ${idx+1}`} className={styles.galleryImage} />
              ))}
            </div>
          </section>
        )}

        {/* Testimonials */}
        {hasTestimonials && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Voices of Trust</h2>
              <div className={styles.sectionDivider} />
            </div>
            <div className={styles.testimonialsGrid}>
              {testimonials.map((testi, idx) => (
                <div key={idx} className={styles.testimonialCard}>
                  <div className={styles.quoteIcon}>"</div>
                  <div className={styles.testimonialText}>"{testi.text}"</div>
                  <div className={styles.testimonialAuthor}>
                    <div className={styles.authorAvatar}>
                      {testi.name ? testi.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                    <div className={styles.authorInfo}>
                      <span className={styles.authorName}>{testi.name}</span>
                      <span className={styles.stars}>{"★".repeat(testi.rating || 5)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Contact & Location */}
        {(() => {
          const mapsData = shop.google_maps_url ? parseGoogleMapsUrl(shop.google_maps_url) : null
          const hasPhoneOrHoursOrAddress = !!shop.phone_number || !!shop.opening_hours || !!shop.address

          if (!hasPhoneOrHoursOrAddress) return null

          return (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Contact & Location</h2>
                <div className={styles.sectionDivider} />
              </div>
              <div className={styles.contactCard}>
                {shop.phone_number && (
                  <div className={styles.contactRow}>
                    <div className={styles.contactIcon}>📞</div>
                    <div className={styles.contactText}>+91 {shop.phone_number}</div>
                  </div>
                )}
                {shop.opening_hours && (
                  <div className={styles.contactRow}>
                    <div className={styles.contactIcon}>⏰</div>
                    <div className={styles.contactText}>{shop.opening_hours}</div>
                  </div>
                )}
                {shop.address && (
                  shop.google_maps_url ? (
                    <a
                      href={shop.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.contactRowLink}
                    >
                      <div className={styles.contactIcon}>📍</div>
                      <div className={styles.contactText}>
                        {shop.address}
                        <span className={styles.mapHint}>Tap to open in Maps ↗</span>
                      </div>
                    </a>
                  ) : (
                    <div className={styles.contactRow}>
                      <div className={styles.contactIcon}>📍</div>
                      <div className={styles.contactText}>{shop.address}</div>
                    </div>
                  )
                )}
              </div>

              {/* Embedded Map */}
              {mapsData?.embedUrl && (
                <div className={styles.mapEmbed}>
                  <iframe
                    src={mapsData.embedUrl}
                    width="100%"
                    height="220"
                    style={{ border: 0, borderRadius: 16 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title={`Map showing ${shop.shop_name} location`}
                  />
                </div>
              )}
            </section>
          )
        })()}

        {/* Custom Metadata Render */}
        {shop.metadata?.custom && Object.keys(shop.metadata.custom).length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Additional Information</h2>
              <div className={styles.sectionDivider} />
            </div>
            <div className={styles.contactCard}>
              {Object.entries(shop.metadata.custom).map(([key, value]) => (
                <div key={key} className={styles.contactRow} style={{ alignItems: 'flex-start' }}>
                  <div className={styles.contactIcon}>✨</div>
                  <div className={styles.contactText}>
                    <strong>{key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}: </strong>
                    {String(value)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>

      {!isPreview && shop.slug && (
        <PosterButton slug={shop.slug} shopName={shop.shop_name} />
      )}

      <footer className={styles.footer}>
        <div className={styles.socialProof}>Professional Websites by DukaanAI</div>
        <div>Built for Next Generation Indian Businesses</div>
      </footer>

      <StoreBottomNav
        phoneNumber={shop.phone_number}
        whatsappUrl={whatsappUrl}
        whatsappLabel={finalWhatsappLabel}
        navContainerClass={styles.bottomNav}
        navInnerClass={styles.navInner}
        callBtnClass={styles.callBtn}
        whatsappBtnClass={whatsappOrderingEnabled ? styles.whatsappOrderingBtn : styles.whatsappBtn}
      />
    </div>
  )
}
