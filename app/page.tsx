'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import styles from './home.module.css'
import { useLanguage } from '@/lib/i18n/LanguageContext'
import { Language } from '@/lib/i18n/dictionaries'

function CustomLangSelector({ language, setLanguage }: { language: Language, setLanguage: (l: Language) => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [ref])

  const options = [
    { value: 'en', label: 'English' },
    { value: 'hi', label: 'हिंदी' },
    { value: 'hin', label: 'Hinglish' },
  ]

  const currentLabel = options.find(o => o.value === language)?.label || 'Hinglish'

  return (
    <div className={styles.customDropdown} ref={ref}>
      <button
        className={styles.dropdownBtn}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Change language"
      >
        🌐 {currentLabel}
        <span className={styles.dropdownArrow} style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
      </button>

      {isOpen && (
        <div className={styles.dropdownMenu}>
          {options.map(opt => (
            <button
              key={opt.value}
              className={`${styles.dropdownItem} ${language === opt.value ? styles.dropdownItemActive : ''}`}
              onClick={() => {
                setLanguage(opt.value as Language)
                setIsOpen(false)
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function HomePage() {
  const { language, setLanguage, t } = useLanguage()

  return (
    <main className={styles.container}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <header className={styles.heroHeader}>
            {/* ── Premium branded logo ── */}
            <div className="brandLogo brandLogo--light">
              <div className="brandLogoIcon">D</div>
              <div className="brandLogoText">
                <span className="brandLogoName">DukaanAI</span>
                <span className="brandLogoPowered">{t.home.poweredBy}</span>
              </div>
            </div>
            <CustomLangSelector language={language as Language} setLanguage={setLanguage} />
          </header>

          <div className={styles.heroTag}>{t.home.heroTag}</div>
          <h1 className={styles.heroTitle}>{t.home.heroTitle}</h1>
          <p className={styles.heroSubtitle}>
            {t.home.heroSubtitle1}
            <br />
            {t.home.heroSubtitle2}
          </p>

          <Link href="/create" className={styles.primaryCta}>
            {t.home.primaryCta}
          </Link>

          <div className={styles.trustPills}>
            <div className={styles.pill}>
              <strong>{t.home.pill1Top}</strong>
              <span>{t.home.pill1Bot}</span>
            </div>
            <div className={styles.pill}>
              <strong>{t.home.pill2Top}</strong>
              <span>{t.home.pill2Bot}</span>
            </div>
            <div className={styles.pill}>
              <strong>{t.home.pill3Top}</strong>
              <span>{t.home.pill3Bot}</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t.home.howItWorksTitle}</h2>
        <div className={styles.timeline}>
          <div className={styles.timelineItem}>
            <div className={styles.circle}>1</div>
            <div className={styles.timelineContent}>
              <h3>{t.home.step1Title}</h3>
              <p>{t.home.step1Desc}</p>
            </div>
          </div>
          <div className={styles.timelineItem}>
            <div className={styles.circle}>2</div>
            <div className={styles.timelineContent}>
              <h3>{t.home.step2Title}</h3>
              <p>{t.home.step2Desc}</p>
            </div>
          </div>
          <div className={styles.timelineItem}>
            <div className={styles.circle}>3</div>
            <div className={styles.timelineContent}>
              <h3>{t.home.step3Title}</h3>
              <p>{t.home.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t.home.forEveryShopTitle}</h2>
        <div className={styles.grid}>
          <div className={styles.catCard} style={{ backgroundColor: '#ecfdf5' }}>
            <div className={styles.catIcon}>🛒</div>
            <div className={styles.catName}>Kirana Store</div>
            <div className={styles.catSub}>Grocery, ration</div>
          </div>
          <div className={styles.catCard} style={{ backgroundColor: '#eff6ff' }}>
            <div className={styles.catIcon}>💊</div>
            <div className={styles.catName}>Medical Store</div>
            <div className={styles.catSub}>Dawa, pharmacy</div>
          </div>
          <div className={styles.catCard} style={{ backgroundColor: '#fdf2f8' }}>
            <div className={styles.catIcon}>✂️</div>
            <div className={styles.catName}>Salon & Beauty</div>
            <div className={styles.catSub}>Hair, parlour</div>
          </div>
          <div className={styles.catCard} style={{ backgroundColor: '#fef3c7' }}>
            <div className={styles.catIcon}>🥛</div>
            <div className={styles.catName}>Dairy</div>
            <div className={styles.catSub}>Doodh, paneer</div>
          </div>
          <div className={styles.catCard} style={{ backgroundColor: '#faf5ff' }}>
            <div className={styles.catIcon}>👗</div>
            <div className={styles.catName}>Clothing</div>
            <div className={styles.catSub}>Kapda, fashion</div>
          </div>
          <div className={styles.catCard} style={{ backgroundColor: '#ffedd5' }}>
            <div className={styles.catIcon}>🍞</div>
            <div className={styles.catName}>Bakery</div>
            <div className={styles.catSub}>Bread, cake</div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>{t.home.testimonialsTitle}</h2>
        <div className={styles.testiCard}>
          <p className={styles.testiQuote}>
            {t.home.testiQuote}
          </p>
          <div className={styles.testiUser}>
            <div className={styles.avatar}>RS</div>
            <div>
              <span className={styles.userName}>{t.home.testiUserName}</span>
              <span className={styles.userShop}>{t.home.testiUserShop}</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.finalCtaBox}>
          <h2>{t.home.finalCtaTitle}</h2>
          <p>{t.home.finalCtaDesc}</p>
          <Link href="/create" className={styles.finalBtn}>
            {t.home.finalBtn}
          </Link>
        </div>
        <footer className={styles.appFooter}>
          {t.home.footerMadeWithLove} <strong style={{ color: 'var(--primary)' }}>DukaanAI</strong>
        </footer>
      </section>
    </main>
  )
}
