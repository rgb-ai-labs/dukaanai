import Link from 'next/link'
import type { StorefrontLayoutProps } from './DefaultLayout'
import { parseGoogleMapsUrl } from '@/lib/parseGoogleMaps'
import { NavShareButton, StoreBottomNav } from '../[slug]/StorefrontActions'
import PosterButton from '../[slug]/PosterButton'
import styles from './coaching.module.css'

export default function CoachingLayout({ shop, heroImage, galleryImages, isPreview = false }: StorefrontLayoutProps) {
  const avatarLetter = (shop.shop_name || 'I').charAt(0).toUpperCase()
  const shareText = encodeURIComponent(`Hi, I'm interested in joining ${shop.shop_name}. I wanted to enquire about admissions.`)
  const whatsappUrl = `https://api.whatsapp.com/send?phone=91${shop.phone_number}&text=${shareText}`

  // Standard fields
  const features = Array.isArray(shop.features) ? shop.features : []
  const testimonials = Array.isArray(shop.testimonials) ? shop.testimonials : []
  const hasFeatures = features.length > 0
  const hasTestimonials = testimonials.length > 0
  
  // Custom Coaching Fields
  const metadata = shop.metadata || {}
  const faculty = Array.isArray(metadata.faculty) ? metadata.faculty : []
  const results = Array.isArray(metadata.results) ? metadata.results : []
  const batches = Array.isArray(metadata.batches) ? metadata.batches : []
  // Fallback: If AI extracted courses into generic 'products', show them
  const products = Array.isArray(shop.products) ? shop.products : []
  const hasCourses = batches.length > 0 || products.length > 0

  // SEO & AEO Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: shop.shop_name,
    description: shop.tagline || shop.about_us || `Premium Coaching & Tuition by ${shop.shop_name}`,
    url: typeof window !== 'undefined' ? window.location.href : '',
    telephone: shop.phone_number,
    address: shop.address,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Courses & Batches',
      itemListElement: batches.map((b: any, iter: number) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Course',
          name: b.name,
          description: `Duration: ${b.duration}, Timing: ${b.timing}`
        },
        position: iter + 1
      }))
    }
  }

  const visualTheme = metadata.visual_theme || 'default'
  const themeClass = styles[`theme_${visualTheme}`] || ''

  return (
    <div className={`${styles.container} ${themeClass}`}>
      {/* AEO / SEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <header
        className={styles.hero}
        style={{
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
          <div className={`${styles.badge} ${styles.floatingElement}`}>Admissions Open</div>
          <h1 className={styles.shopName} itemProp="name">{shop.shop_name}</h1>
          {shop.tagline && <p className={styles.tagline}>"{shop.tagline}"</p>}
        </div>
      </header>

      {/* Trust Badges */}
      {hasFeatures && (
        <div className={styles.featuresStrip}>
          {features.map((feat, idx) => (
            <span key={idx} className={`${styles.featureBadge} ${styles.pop3d}`}>
              <span className={styles.featureIcon}>✦</span> {feat}
            </span>
          ))}
        </div>
      )}

      <main className={styles.mainContent} itemScope itemType="https://schema.org/EducationalOrganization">

        {/* Hall of Fame / Results - 3D Carousel */}
        {results.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Hall of Fame 🏆</h2>
            </div>
            <div className={styles.resultsGrid}>
              {results.map((res: any, i) => (
                <div key={i} className={`${styles.resultCard} ${styles.tilt3d}`}>
                  <div className={styles.resultDetails3d}>
                    <div className={styles.resultExam}>{res.exam}</div>
                    <div className={styles.resultRank}>{res.score_or_rank}</div>
                    <div className={styles.resultName}>{res.name}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Expert Faculty */}
        {faculty.length > 0 && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Meet Our Experts 🎓</h2>
            </div>
            <div className={styles.facultyGrid}>
              {faculty.map((fac: any, i) => (
                <div key={i} className={`${styles.facultyCard} ${styles.pop3d}`}>
                  <div className={styles.facultyAvatar}>
                    {fac.name ? fac.name.charAt(0).toUpperCase() : '👨‍🏫'}
                  </div>
                  <div className={styles.facultyInfo}>
                    <div className={styles.facultyName}>{fac.name}</div>
                    <div className={styles.facultySubject}>{fac.subject}</div>
                    <div className={styles.facultyExp}>Exp: {fac.experience}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Upcoming Batches & Courses */}
        {hasCourses && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Courses & Batches 📚</h2>
            </div>
            <div className={styles.coursesList}>
              {batches.map((batch: any, i) => (
                <article key={`batch-${i}`} className={`${styles.courseCard} ${styles.glowingBorder}`}>
                  <div className={styles.courseCardInner}>
                    <div className={styles.courseHeader}>
                      <h3 className={styles.courseTitle}>{batch.name}</h3>
                    </div>
                    <div className={styles.courseDetails}>
                      <div className={styles.courseDetailRow}>
                        <span>🕒</span> <time>{batch.timing || 'Flexible Timings'}</time>
                      </div>
                      <div className={styles.courseDetailRow}>
                        <span>📅</span> <span>{batch.duration || 'Full Term'}</span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
              
              {products.map((prod, i) => (
                <article key={`prod-${i}`} className={`${styles.courseCard} ${styles.glowingBorder}`}>
                  <div className={styles.courseCardInner}>
                    <div className={styles.courseHeader}>
                      <h3 className={styles.courseTitle}>{prod.name}</h3>
                      <div className={styles.coursePrice}>
                        {prod.price ? `₹${prod.price}` : '-'}
                      </div>
                    </div>
                    {prod.unit && (
                      <div className={styles.courseDetails}>
                        <div className={styles.courseDetailRow}>
                          <span>🏷️</span> {prod.unit}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* About Us */}
        {shop.about_us && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>About the Institute</h2>
            </div>
            <div className={`${styles.aboutCard} ${styles.glassCard}`}>
              {shop.about_us}
            </div>
          </section>
        )}

        {/* Contact & Location */}
        {(() => {
          const mapsData = shop.google_maps_url ? parseGoogleMapsUrl(shop.google_maps_url) : null
          const hasContactInfo = !!shop.phone_number || !!shop.opening_hours || !!shop.address

          if (!hasContactInfo) return null

          return (
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Contact & Location</h2>
              </div>
              <div className={`${styles.contactCard} ${styles.glassCard}`}>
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
                        <span className={styles.mapHint}>Tap to open 3D Map ↗</span>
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

              {mapsData?.embedUrl && (
                <div className={`${styles.mapEmbed} ${styles.pop3d}`}>
                  <iframe
                    src={mapsData.embedUrl}
                    width="100%"
                    height="220"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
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
            </div>
            <div className={`${styles.contactCard} ${styles.glassCard}`}>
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
        <div className={styles.socialProof}>Professional 3D Optimized Website by DukaanAI</div>
        <div>Built for Next Generation Indian Businesses</div>
      </footer>

      <StoreBottomNav
        phoneNumber={shop.phone_number || ''}
        whatsappUrl={whatsappUrl}
        whatsappLabel="Enquire for Admission"
        navContainerClass={styles.bottomNav}
        navInnerClass={styles.navInner}
        callBtnClass={styles.callBtn}
        whatsappBtnClass={styles.whatsappBtn}
      />
    </div>
  )
}
