'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import type { ExtractionResult, Shop, Product } from '@/types/shop'
import { getShopType } from '@/lib/shopTheme'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import styles from './review.module.css'
import AISuggestionsPanel, { type AppliedFields } from './AISuggestionsPanel'
import ProductScanner from './ProductScanner'

function ReviewPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editSlug = searchParams.get('edit')
  
  const { t } = useLanguage()

  const [isLoaded, setIsLoaded] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPreviewing, setIsPreviewing] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editToken, setEditToken] = useState<string | null>(null)

  const [shop, setShop] = useState<Partial<Shop>>({
    shop_name: '',
    phone_number: '',
    shop_category: '',
    opening_hours: '',
    address: '',
    tagline: '',
    products: [],
    about_us: '',
    features: [],
    testimonials: [],
  })

  const [needs, setNeeds] = useState<string[]>([])
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (editSlug) {
      try {
        const ownedStr = localStorage.getItem('dukaan_owned_shops')
        if (ownedStr) {
          const owned = JSON.parse(ownedStr) as Record<string, string>
          if (owned[editSlug]) {
            setEditToken(owned[editSlug])
            setEditMode(true)
          } else {
            router.replace('/')
            return
          }
        } else {
          router.replace('/')
          return
        }
      } catch {
        router.replace('/')
        return
      }

      fetch(`/api/shop?slug=${editSlug}`)
        .then(r => r.json())
        .then(data => {
          if (data.shop) {
            setShop(data.shop)
            setIsLoaded(true)
          } else {
            router.replace('/')
          }
        })
        .catch(() => router.replace('/'))
      return
    }

    const rawData = sessionStorage.getItem('dukan_extraction')
    if (!rawData) {
      router.replace('/')
      return
    }

    try {
      const data = JSON.parse(rawData) as ExtractionResult
      setShop(data.shop || {})
      setNeeds(data.needs || [])
      setIsLoaded(true)
    } catch {
      router.replace('/')
    }
  }, [router, editSlug])

  // ── AI Suggestion Callback ──────────────────────────────────────────────
  const handleApplySuggestion = (applied: AppliedFields) => {
    setShop(prev => {
      const next = { ...prev }

      if (applied.tagline !== undefined) next.tagline = applied.tagline
      if (applied.about_us !== undefined) next.about_us = applied.about_us
      if (applied.opening_hours !== undefined) next.opening_hours = applied.opening_hours
      if (applied.address !== undefined) next.address = applied.address

      if (applied.products !== undefined) {
        const existing = prev.products || []
        next.products = [...existing, ...applied.products]
      }

      if (applied.features !== undefined) {
        // Merge with existing features, dedup
        const existing = prev.features || []
        const merged = [...new Set([...existing, ...applied.features])]
        next.features = merged
      }

      if (applied.metadataKey && applied.metadataValues) {
        const meta = { ...(prev.metadata || {}) }
        if (!meta[applied.metadataKey]) meta[applied.metadataKey] = []
        meta[applied.metadataKey] = [
          ...meta[applied.metadataKey],
          ...applied.metadataValues,
        ]
        next.metadata = meta
      }

      if (applied.structuredMetadata) {
        next.metadata = {
          ...(prev.metadata || {}),
          ...applied.structuredMetadata
        }
      }

      // For raw fields — write them into known shop fields if possible
      if (applied.raw) {
        Object.entries(applied.raw).forEach(([key, value]) => {
          if (key in next) {
            ;(next as any)[key] = value
          } else {
            // Store in metadata under a 'custom' bucket
            const meta = { ...(next.metadata || {}) }
            if (!meta.custom) meta.custom = {}
            meta.custom[key] = value
            next.metadata = meta
          }
        })
      }

      // Persist updated shop to sessionStorage so preview picks it up
      try {
        const existing = sessionStorage.getItem('dukan_extraction')
        if (existing) {
          const parsed = JSON.parse(existing) as ExtractionResult
          parsed.shop = next
          sessionStorage.setItem('dukan_extraction', JSON.stringify(parsed))
        }
      } catch {
        // non-critical
      }

      return next
    })
  }

  // ── Preview / Publish handlers ──────────────────────────────────────────
  const handlePreview = async () => {
    if (!shop.shop_name?.trim()) {
      setErrorMsg(t.review.errShopNameReq)
      return
    }
    setErrorMsg('')
    setIsPreviewing(true)

    try {
      const res = await fetch('/api/drafts/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shop),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || t.review.errGeneral)

      window.open(`/preview/${data.id}`, '_blank')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.review.errGeneral)
    } finally {
      setIsPreviewing(false)
    }
  }

  const handlePublish = async () => {
    if (!shop.shop_name?.trim() || !shop.phone_number?.trim()) {
      setErrorMsg(`${t.review.errShopNameReq} & ${t.review.errPhoneReq}`)
      return
    }

    const phoneDigits = shop.phone_number.replace(/\D/g, '')
    if (phoneDigits.length !== 10) {
      setErrorMsg(t.review.errPhoneLength)
      return
    }

    setErrorMsg('')
    setIsSubmitting(true)

    try {
      const method = editMode ? 'PUT' : 'POST'
      const payload = editMode 
        ? { ...shop, slug: editSlug, editToken, phone_number: phoneDigits }
        : { ...shop, phone_number: phoneDigits }

      const res = await fetch('/api/publish', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to publish.')

      if (!editMode && data.editToken && data.slug) {
        try {
          const owned = JSON.parse(localStorage.getItem('dukaan_owned_shops') || '{}')
          owned[data.slug] = data.editToken
          localStorage.setItem('dukaan_owned_shops', JSON.stringify(owned))
        } catch {
          // ignore
        }
      }

      router.push(data.url)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error publishing shop.')
      setIsSubmitting(false)
    }
  }

  // ── Product helpers ─────────────────────────────────────────────────────
  const handleProductChange = (index: number, field: keyof Product, value: string) => {
    const newProducts = [...(shop.products || [])]
    if (field === 'price') {
      newProducts[index].price = value ? parseFloat(value) : undefined
    } else {
      newProducts[index] = { ...newProducts[index], [field]: value }
    }
    setShop({ ...shop, products: newProducts })
  }

  const removeProduct = (index: number) => {
    const newProducts = [...(shop.products || [])]
    newProducts.splice(index, 1)
    setShop({ ...shop, products: newProducts })
  }

  const addProduct = () => {
    const newProducts = [...(shop.products || []), { name: '', price: undefined, unit: undefined }]
    setShop({ ...shop, products: newProducts })
  }

  // ── Metadata helpers ────────────────────────────────────────────────────
  const addMetadataItem = (key: string, template: Record<string, string>) => {
    const meta = { ...(shop.metadata || {}) }
    if (!meta[key]) meta[key] = []
    meta[key].push(template)
    setShop({ ...shop, metadata: meta })
  }

  const updateMetadataItem = (key: string, index: number, field: string, value: string) => {
    const meta = { ...(shop.metadata || {}) }
    if (!meta[key]) return
    meta[key][index][field] = value
    setShop({ ...shop, metadata: meta })
  }

  const removeMetadataItem = (key: string, index: number) => {
    const meta = { ...(shop.metadata || {}) }
    if (!meta[key]) return
    meta[key].splice(index, 1)
    setShop({ ...shop, metadata: meta })
  }

  // ── Loading gate ────────────────────────────────────────────────────────
  if (!isLoaded) {
    return <div className={styles.pageLoader}>{t.review.msgLoadingShop}</div>
  }

  const isNameMissing = needs.includes('shop_name') || !shop.shop_name?.trim()
  const isPhoneMissing = needs.includes('phone_number') || !shop.phone_number?.trim()
  const shopType = getShopType(shop.shop_name || '', shop.shop_category || '')

  return (
    <main className={styles.container}>
      {/* ── Branded gradient top bar ── */}
      <div className={styles.topBar}>
        <Link href="/" className="brandLogo brandLogo--light" style={{ textDecoration: 'none' }}>
          <div className="brandLogoIcon">D</div>
          <div className="brandLogoText">
            <span className="brandLogoName">DukaanAI</span>
            <span className="brandLogoPowered">{t.home.poweredBy}</span>
          </div>
        </Link>
        <div className={styles.stepBadge}>{t.review.heading}</div>
      </div>

      <div className={styles.header}>
        <h1 className={styles.title}>{t.review.heading}</h1>
        <p className={styles.subtitle}>{t.review.msgCheckExtraction}</p>
      </div>

      {/* ── Two-column body ── */}
      <div className={styles.pageBody}>

        {/* LEFT: form column */}
        <div className={styles.formColumn}>
          <div className={styles.form}>
            {errorMsg && (
              <div className={styles.errorMessage} style={{ marginBottom: 12, fontSize: 14 }}>
                {errorMsg}
              </div>
            )}

            {/* Shop Name */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblShopName} *</label>
              <input
                type="text"
                className={`${styles.input} ${isNameMissing ? styles.inputError : ''}`}
                value={shop.shop_name || ''}
                onChange={e => setShop({ ...shop, shop_name: e.target.value })}
              />
              {isNameMissing && <span className={styles.errorMessage}>{t.review.errShopNameReq}</span>}
            </div>

            {/* Phone */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblPhone} *</label>
              <input
                type="tel"
                className={`${styles.input} ${isPhoneMissing ? styles.inputError : ''}`}
                value={shop.phone_number || ''}
                onChange={e => setShop({ ...shop, phone_number: e.target.value })}
                maxLength={13}
              />
              {isPhoneMissing && <span className={styles.errorMessage}>{t.review.errPhoneReq}</span>}
            </div>

            {/* Category */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblCategory}</label>
              <input
                type="text"
                className={styles.input}
                value={shop.shop_category || ''}
                onChange={e => setShop({ ...shop, shop_category: e.target.value })}
              />
            </div>

            {/* Timings */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblTimings}</label>
              <input
                type="text"
                className={styles.input}
                value={shop.opening_hours || ''}
                onChange={e => setShop({ ...shop, opening_hours: e.target.value })}
              />
            </div>

            {/* Address */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblAddress}</label>
              <textarea
                className={styles.textarea}
                value={shop.address || ''}
                onChange={e => setShop({ ...shop, address: e.target.value })}
              />
            </div>

            {/* Google Maps */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblGoogleMaps}</label>
              <input
                type="url"
                className={styles.input}
                value={shop.google_maps_url || ''}
                onChange={e => setShop({ ...shop, google_maps_url: e.target.value })}
              />
            </div>

            {/* Tagline */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblTagline}</label>
              <input
                type="text"
                className={styles.input}
                value={shop.tagline || ''}
                onChange={e => setShop({ ...shop, tagline: e.target.value })}
              />
            </div>

            {/* Visual Theme Selection */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblVisualTheme}</label>
              <div className={styles.themeSelector}>
                {[
                  { id: 'default', color: '#10b981', emoji: '✨' },
                  { id: 'luxury_dark', color: '#0f172a', emoji: '🌑' },
                  { id: 'glass_classic', color: '#7dd3fc', emoji: '💠' },
                  { id: 'minimalist', color: '#ffffff', emoji: '🏢' },
                ].map(theme => (
                  <div
                    key={theme.id}
                    className={`${styles.themeOption} ${
                      (shop.metadata?.visual_theme || 'default') === theme.id ? styles.themeOptionActive : ''
                    }`}
                    onClick={() => {
                      setShop(prev => ({
                        ...prev,
                        metadata: { ...(prev.metadata || {}), visual_theme: theme.id as any }
                      }))
                    }}
                  >
                    <div className={styles.themePreview} style={{ backgroundColor: theme.color }}>
                      {theme.emoji}
                    </div>
                    <span className={styles.themeLabel}>
                      {(t.review as any)[`theme_${theme.id}`]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* About Us */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblAboutUs}</label>
              <textarea
                className={styles.textarea}
                value={shop.about_us || ''}
                onChange={e => setShop({ ...shop, about_us: e.target.value })}
                rows={4}
              />
            </div>

            {/* Features */}
            <div className={styles.formGroup}>
              <label className={styles.label}>{t.review.lblFeatures}</label>
              <input
                type="text"
                className={styles.input}
                value={(shop.features || []).join(', ')}
                onChange={e =>
                  setShop({
                    ...shop,
                    features: e.target.value
                      .split(',')
                      .map(s => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            {/* Products */}
            <div className={styles.productsSection}>
              <div className={styles.productsHeader}>
                <label className={styles.label}>{t.review.lblProductsHeaders}</label>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <ProductScanner
                    onProductScanned={product => {
                      setShop(prev => ({
                        ...prev,
                        products: [...(prev.products || []), product],
                      }))
                    }}
                  />
                  <button className={styles.addProductBtn} onClick={addProduct}>
                    {t.review.btnAddItem}
                  </button>
                </div>
              </div>

              {(shop.products || []).map((prod, index) => (
                <div key={`${prod.name}-${index}`} className={styles.productRow}>
                  <input
                    type="text"
                    className={`${styles.input} ${styles.productName}`}
                    value={prod.name}
                    onChange={e => handleProductChange(index, 'name', e.target.value)}
                    placeholder={t.review.lblProductName}
                  />
                  <input
                    type="number"
                    className={`${styles.input} ${styles.productPrice}`}
                    value={prod.price || ''}
                    onChange={e => handleProductChange(index, 'price', e.target.value)}
                    placeholder="₹"
                  />
                  <input
                    type="text"
                    className={`${styles.input} ${styles.productUnit}`}
                    value={prod.unit || ''}
                    onChange={e => handleProductChange(index, 'unit', e.target.value)}
                    placeholder={t.review.lblUnit}
                  />
                  <button className={styles.removeProductBtn} onClick={() => removeProduct(index)}>
                    ×
                  </button>
                </div>
              ))}

              {(!shop.products || shop.products.length === 0) && (
                <p style={{ fontSize: 14, color: '#666' }}>{t.review.lblNoProducts}</p>
              )}
            </div>

            {/* Dynamic Coaching Sections */}
            {shopType === 'coaching' && (
              <>
                {/* Faculty */}
                <div className={styles.productsSection}>
                  <div className={styles.productsHeader}>
                    <label className={styles.label}>{t.review.lblFaculty}</label>
                    <button
                      className={styles.addProductBtn}
                      onClick={() =>
                        addMetadataItem('faculty', { name: '', subject: '', experience: '' })
                      }
                    >
                      {t.review.btnAddFaculty}
                    </button>
                  </div>
                  {(shop.metadata?.faculty || []).map((fac: Record<string, string>, index: number) => (
                    <div key={`fac-${index}`} className={styles.productRow}>
                      <input
                        type="text"
                        className={styles.input}
                        value={fac.name || ''}
                        onChange={e => updateMetadataItem('faculty', index, 'name', e.target.value)}
                        placeholder="Name"
                      />
                      <input
                        type="text"
                        className={styles.input}
                        value={fac.subject || ''}
                        onChange={e => updateMetadataItem('faculty', index, 'subject', e.target.value)}
                        placeholder="Subject"
                      />
                      <input
                        type="text"
                        className={styles.input}
                        value={fac.experience || ''}
                        onChange={e => updateMetadataItem('faculty', index, 'experience', e.target.value)}
                        placeholder="Experience"
                      />
                      <button
                        className={styles.removeProductBtn}
                        onClick={() => removeMetadataItem('faculty', index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Results */}
                <div className={styles.productsSection}>
                  <div className={styles.productsHeader}>
                    <label className={styles.label}>{t.review.lblResults}</label>
                    <button
                      className={styles.addProductBtn}
                      onClick={() =>
                        addMetadataItem('results', { name: '', exam: '', score_or_rank: '' })
                      }
                    >
                      {t.review.btnAddResult}
                    </button>
                  </div>
                  {(shop.metadata?.results || []).map((res: Record<string, string>, index: number) => (
                    <div key={`res-${index}`} className={styles.productRow}>
                      <input
                        type="text"
                        className={styles.input}
                        value={res.name || ''}
                        onChange={e => updateMetadataItem('results', index, 'name', e.target.value)}
                        placeholder="Student Name"
                      />
                      <input
                        type="text"
                        className={styles.input}
                        value={res.exam || ''}
                        onChange={e => updateMetadataItem('results', index, 'exam', e.target.value)}
                        placeholder="Exam"
                      />
                      <input
                        type="text"
                        className={styles.input}
                        value={res.score_or_rank || ''}
                        onChange={e =>
                          updateMetadataItem('results', index, 'score_or_rank', e.target.value)
                        }
                        placeholder="Rank/Score"
                      />
                      <button
                        className={styles.removeProductBtn}
                        onClick={() => removeMetadataItem('results', index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                {/* Batches */}
                <div className={styles.productsSection}>
                  <div className={styles.productsHeader}>
                    <label className={styles.label}>{t.review.lblBatches}</label>
                    <button
                      className={styles.addProductBtn}
                      onClick={() =>
                        addMetadataItem('batches', { name: '', timing: '', duration: '' })
                      }
                    >
                      {t.review.btnAddBatch}
                    </button>
                  </div>
                  {(shop.metadata?.batches || []).map((batch: Record<string, string>, index: number) => (
                    <div key={`bat-${index}`} className={styles.productRow}>
                      <input
                        type="text"
                        className={styles.input}
                        value={batch.name || ''}
                        onChange={e => updateMetadataItem('batches', index, 'name', e.target.value)}
                        placeholder="Batch Name"
                      />
                      <input
                        type="text"
                        className={styles.input}
                        value={batch.timing || ''}
                        onChange={e => updateMetadataItem('batches', index, 'timing', e.target.value)}
                        placeholder="Timing"
                      />
                      <input
                        type="text"
                        className={styles.input}
                        value={batch.duration || ''}
                        onChange={e => updateMetadataItem('batches', index, 'duration', e.target.value)}
                        placeholder="Duration"
                      />
                      <button
                        className={styles.removeProductBtn}
                        onClick={() => removeMetadataItem('batches', index)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ── Mobile: AI panel below form ── */}
            <div className={styles.panelMobile}>
              <AISuggestionsPanel shop={shop} onApplySuggestion={handleApplySuggestion} />
            </div>
          </div>
        </div>

        {/* RIGHT: AI Suggestions panel (desktop only) */}
        <div className={styles.panelColumn}>
          <AISuggestionsPanel shop={shop} onApplySuggestion={handleApplySuggestion} />
        </div>

      </div>

      {/* ── Sticky publish footer ── */}
      <div className={styles.footer}>
        <div className={styles.footerInner} style={{ display: 'flex', gap: '12px' }}>
          <button
            className={styles.previewBtn}
            onClick={handlePreview}
            disabled={isPreviewing || isSubmitting}
          >
            {isPreviewing ? t.review.msgLoadingPreview : t.review.btnPreview}
          </button>
          <button
            className={`${styles.publishBtn} ${isSubmitting ? styles.submitting : ''}`}
            onClick={handlePublish}
            disabled={isPreviewing || isSubmitting}
            style={{ flex: 2 }}
          >
            {isSubmitting ? t.review.btnPublishing : t.review.btnPublish}
          </button>
        </div>
      </div>
    </main>
  )
}

export default function ReviewPage() {
  return (
    <Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>}>
      <ReviewPageContent />
    </Suspense>
  )
}
