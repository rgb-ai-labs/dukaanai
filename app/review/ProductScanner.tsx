'use client'

import { useRef, useState, useCallback } from 'react'
import styles from './ProductScanner.module.css'
import type { Product } from '@/types/shop'

type ScanState = 'idle' | 'scanning' | 'success' | 'error'

interface ScannedResult {
  name: string
  price: number | null
  unit: string | null
}

interface Props {
  onProductScanned: (product: Product) => void
}

export default function ProductScanner({ onProductScanned }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [result, setResult] = useState<ScannedResult | null>(null)
  const [errorMsg, setErrorMsg] = useState('')

  const resetOverlay = useCallback(() => {
    setScanState('idle')
    setPreviewUrl(null)
    setResult(null)
    setErrorMsg('')
  }, [])

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      // Clear previous value so the same file can be re-selected
      e.target.value = ''

      // Show preview immediately
      const objectUrl = URL.createObjectURL(file)
      setPreviewUrl(objectUrl)
      setScanState('scanning')

      try {
        // Convert to base64
        const base64 = await fileToBase64(file)
        const mimeType = file.type || 'image/jpeg'

        const res = await fetch('/api/scan-product', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: base64, mimeType }),
        })

        if (!res.ok) throw new Error('Scan failed')

        const data: ScannedResult = await res.json()

        if (!data.name?.trim()) {
          throw new Error('Could not identify a product in this image')
        }

        setResult(data)
        setScanState('success')

        // Auto-dismiss and add to list after 1.5s
        setTimeout(() => {
          onProductScanned({
            name: data.name,
            price: data.price ?? undefined,
            unit: data.unit ?? undefined,
          })
          resetOverlay()
          URL.revokeObjectURL(objectUrl)
        }, 1500)
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Could not scan image')
        setScanState('error')
        URL.revokeObjectURL(objectUrl)
      }
    },
    [onProductScanned, resetOverlay]
  )

  return (
    <>
      {/* Hidden file input — accept images from camera or gallery */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className={styles.hiddenInput}
        onChange={handleFileChange}
        aria-label="Scan product image"
      />

      {/* Camera trigger button */}
      <button
        type="button"
        className={styles.scanBtn}
        onClick={() => fileInputRef.current?.click()}
        disabled={scanState === 'scanning'}
        title="Scan product with camera"
      >
        <span className={styles.cameraIcon}>📷</span>
        Scan image
      </button>

      {/* Overlay — only visible while scanning / done */}
      {scanState !== 'idle' && (
        <div
          className={styles.scanOverlay}
          onClick={scanState === 'error' ? resetOverlay : undefined}
          role="dialog"
          aria-label="Scanning product"
        >
          <div className={styles.scanCard} onClick={e => e.stopPropagation()}>
            {/* Image preview thumbnail */}
            {previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Product preview"
                className={styles.previewThumb}
              />
            )}

            {/* Scanning state */}
            {scanState === 'scanning' && (
              <>
                <div className={styles.spinner} />
                <div className={styles.scanningText}>Reading product…</div>
                <div className={styles.scanningSubtext}>
                  AI is identifying the name, price &amp; unit
                </div>
              </>
            )}

            {/* Success state */}
            {scanState === 'success' && result && (
              <>
                <div className={styles.successIcon}>✅</div>
                <div className={styles.resultText}>{result.name}</div>
                <div className={styles.resultDetail}>
                  {result.price !== null ? `₹${result.price}` : '—'}
                  {result.unit ? ` · ${result.unit}` : ''}
                </div>
                <div className={styles.scanningSubtext}>Adding to your list…</div>
              </>
            )}

            {/* Error state */}
            {scanState === 'error' && (
              <>
                <div className={styles.errorIcon}>🙁</div>
                <div className={styles.errorText}>{errorMsg}</div>
                <div className={styles.scanningSubtext}>
                  Try a clearer photo or better lighting
                </div>
                <button
                  type="button"
                  className={styles.retryBtn}
                  onClick={() => {
                    resetOverlay()
                    setTimeout(() => fileInputRef.current?.click(), 100)
                  }}
                >
                  Try again
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}

// ── Utility ──────────────────────────────────────────────────────────────────
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Strip the data URL prefix — API only wants raw base64
      const base64 = result.split(',')[1]
      if (!base64) reject(new Error('Failed to encode image'))
      else resolve(base64)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
