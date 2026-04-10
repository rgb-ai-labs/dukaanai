'use client'

import { useEffect, useState } from 'react'

export function NavShareButton({ className }: { className: string }) {
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: document.title,
        url: window.location.href,
      }).catch(console.error)
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard')
    }
  }

  return (
    <button className={className} onClick={handleShare}>
      <span role="img" aria-label="share">🔗</span> Share
    </button>
  )
}

export function StoreStatusIndicator({ 
  openingHours, 
  itemClassName, 
  dotClassName 
}: { 
  openingHours: string;
  itemClassName: string;
  dotClassName: string;
}) {
  const [isCurrentlyOpen, setIsCurrentlyOpen] = useState(true)

  useEffect(() => {
    // Check local time (India Standard Time)
    const currentHourIST = new Date().getUTCHours() + 5.5
    const normalizedHour = currentHourIST >= 24 ? currentHourIST - 24 : currentHourIST
    setIsCurrentlyOpen(normalizedHour >= 9 && normalizedHour < 21)
    
    // Periodically update the status every minute
    const interval = setInterval(() => {
      const h = new Date().getUTCHours() + 5.5
      const n = h >= 24 ? h - 24 : h
      setIsCurrentlyOpen(n >= 9 && n < 21)
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])

  const statusColor = isCurrentlyOpen ? '#10b981' : '#ef4444'

  return (
    <div className={itemClassName}>
      <span>🕒</span> {openingHours}
      <div 
        className={dotClassName} 
        style={{ backgroundColor: statusColor }}
        title={isCurrentlyOpen ? 'Currently Open' : 'Currently Closed'}
      />
    </div>
  )
}

export function StoreBottomNav({ 
  phoneNumber, 
  whatsappUrl, 
  whatsappLabel,
  navContainerClass,
  navInnerClass,
  callBtnClass,
  whatsappBtnClass
}: { 
  phoneNumber: string, 
  whatsappUrl: string, 
  whatsappLabel: string,
  navContainerClass: string,
  navInnerClass: string,
  callBtnClass: string,
  whatsappBtnClass: string
}) {
  return (
    <div className={navContainerClass}>
      <div className={navInnerClass}>
        <a href={`tel:${phoneNumber}`} className={callBtnClass}>
          📞 Call Now
        </a>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={whatsappBtnClass}>
          💬 {whatsappLabel}
        </a>
      </div>
    </div>
  )
}
