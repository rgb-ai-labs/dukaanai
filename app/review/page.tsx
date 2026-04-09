'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { ExtractionResult, Shop, Product } from '@/types/shop'
import styles from './review.module.css'

export default function ReviewPage() {
  const router = useRouter()
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [shop, setShop] = useState<Partial<Shop>>({
    shop_name: '',
    phone_number: '',
    shop_category: '',
    opening_hours: '',
    address: '',
    tagline: '',
    products: []
  })
  
  const [needs, setNeeds] = useState<string[]>([])
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const dataStr = sessionStorage.getItem('dukan_extraction')
    if (!dataStr) {
      router.replace('/')
      return
    }

    try {
      const data = JSON.parse(dataStr) as ExtractionResult
      setShop(data.shop)
      setNeeds(data.needs || [])
    } catch {
      router.replace('/')
      return
    }
    
    setIsLoaded(true)
  }, [router])

  const handlePublish = async () => {
    if (!shop.shop_name?.trim() || !shop.phone_number?.trim()) {
      setErrorMsg('Shop Name and Phone Number are required.')
      return
    }

    // Phone number strict validation inline (10 digits)
    const phoneDigits = shop.phone_number.replace(/\D/g, '')
    if (phoneDigits.length !== 10) {
      setErrorMsg('Phone Number must be exactly 10 digits.')
      return
    }

    setErrorMsg('')
    setIsSubmitting(true)

    try {
      const res = await fetch('/api/publish', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...shop,
          phone_number: phoneDigits // Save clean digits
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to publish.')
      }

      sessionStorage.removeItem('dukan_extraction')
      sessionStorage.removeItem('dukan_transcript')
      
      router.push(data.url)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error publishing shop.')
      setIsSubmitting(false)
    }
  }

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

  if (!isLoaded) {
    return <div className={styles.pageLoader}>Loading your shop details...</div>
  }

  const isNameMissing = needs.includes('shop_name') || !shop.shop_name?.trim()
  const isPhoneMissing = needs.includes('phone_number') || !shop.phone_number?.trim()

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Review Your Store</h1>
        <p className={styles.subtitle}>
          Please check the extracted details below. Edit any incorrect information and fill in missing fields to publish.
        </p>
      </div>

      <div className={styles.form}>
        {errorMsg && <div className={styles.errorMessage} style={{ marginBottom: 12, fontSize: 14 }}>{errorMsg}</div>}

        <div className={styles.formGroup}>
          <label className={styles.label}>Shop Name *</label>
          <input 
            type="text" 
            className={`${styles.input} ${isNameMissing ? styles.inputError : ''}`}
            value={shop.shop_name || ''}
            onChange={e => setShop({ ...shop, shop_name: e.target.value })}
            placeholder="e.g. Sharma Kirana Store"
          />
          {isNameMissing && <span className={styles.errorMessage}>Shop Name is required</span>}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Phone Number *</label>
          <input 
            type="tel" 
            className={`${styles.input} ${isPhoneMissing ? styles.inputError : ''}`}
            value={shop.phone_number || ''}
            onChange={e => setShop({ ...shop, phone_number: e.target.value })}
            placeholder="10-digit number"
            maxLength={13}
          />
          {isPhoneMissing && <span className={styles.errorMessage}>Phone Number is required</span>}
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Category</label>
          <input 
            type="text" 
            className={styles.input}
            value={shop.shop_category || ''}
            onChange={e => setShop({ ...shop, shop_category: e.target.value })}
            placeholder="e.g. Grocery, Medical, Electronics"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Opening Hours</label>
          <input 
            type="text" 
            className={styles.input}
            value={shop.opening_hours || ''}
            onChange={e => setShop({ ...shop, opening_hours: e.target.value })}
            placeholder="e.g. 9 AM - 10 PM"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Address</label>
          <textarea 
            className={styles.textarea}
            value={shop.address || ''}
            onChange={e => setShop({ ...shop, address: e.target.value })}
            placeholder="Shop address or landmark"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>AI Tagline</label>
          <input 
            type="text" 
            className={styles.input}
            value={shop.tagline || ''}
            onChange={e => setShop({ ...shop, tagline: e.target.value })}
            placeholder="A catchy phrase for your shop"
          />
        </div>

        <div className={styles.productsSection}>
          <div className={styles.productsHeader}>
            <label className={styles.label}>Products & Prices</label>
            <button className={styles.addProductBtn} onClick={addProduct}>+ Add Item</button>
          </div>
          
          {(shop.products || []).map((prod, index) => (
            <div key={index} className={styles.productRow}>
              <input 
                type="text" 
                className={`${styles.input} ${styles.productName}`}
                value={prod.name}
                onChange={e => handleProductChange(index, 'name', e.target.value)}
                placeholder="Item"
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
                placeholder="e.g. kg"
              />
              <button 
                className={styles.removeProductBtn}
                onClick={() => removeProduct(index)}
              >×</button>
            </div>
          ))}
          {(!shop.products || shop.products.length === 0) && (
            <p style={{ fontSize: 14, color: '#666' }}>No products listed.</p>
          )}
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.footerInner}>
          <button 
            className={`${styles.publishBtn} ${isSubmitting ? styles.submitting : ''}`}
            onClick={handlePublish}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Publishing...' : 'Publish Storefront'}
          </button>
        </div>
      </div>
    </main>
  )
}
