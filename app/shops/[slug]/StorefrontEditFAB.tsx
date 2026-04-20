'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export function StorefrontEditFAB({ slug }: { slug: string }) {
  const [hasAccess, setHasAccess] = useState(false)
  const router = useRouter()

  useEffect(() => {
    try {
      const ownedShopsStr = localStorage.getItem('dukaan_owned_shops')
      if (ownedShopsStr) {
        const ownedShops = JSON.parse(ownedShopsStr) as Record<string, string>
        if (ownedShops[slug]) {
          setHasAccess(true)
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, [slug])

  if (!hasAccess) return null

  return (
    <button
      onClick={() => router.push(`/review?edit=${slug}`)}
      suppressHydrationWarning
      style={{
        position: 'fixed',
        bottom: '85px', // Above the sticky footer
        right: '20px',
        backgroundColor: '#1e293b',
        color: 'white',
        border: 'none',
        borderRadius: '50px',
        padding: '12px 20px',
        fontSize: '14px',
        fontWeight: '600',
        boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
        cursor: 'pointer',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        transition: 'all 0.2s ease',
        fontFamily: 'inherit'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)'
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(0,0,0,0.25)'
      }}
    >
      <span>✏️</span> Edit Store
    </button>
  )
}
