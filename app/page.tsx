import Link from 'next/link'
import styles from './home.module.css'

export default function HomePage() {
  return (
    <main className={styles.container}>
      <section className={styles.hero}>
        <header className={styles.heroHeader}>
          <div className={styles.logoContainer}>
            <div className={styles.logo}>DukaanAI</div>
            <div className={styles.poweredBy}>Powered by Agentica AI labs</div>
          </div>
          <div className={styles.langToggle}>हिंदी / EN</div>
        </header>
        
        <div className={styles.heroTag}>Free for Indian shop owners</div>
        <h1 className={styles.heroTitle}>Apni dukaan ko online le aao 2 minute mein</h1>
        <p className={styles.heroSubtitle}>
          Bas bol do ya type karo — naam, products, timings.<br/>
          Hum banate hain aapka online storefront.
        </p>

        <Link href="/create" className={styles.primaryCta}>
          Abhi shuru karo — Free hai
        </Link>

        <div className={styles.trustPills}>
          <div className={styles.pill}>
            <strong>2 min</strong>
            <span>Mein ready</span>
          </div>
          <div className={styles.pill}>
            <strong>Hindi</strong>
            <span>Mein bolo</span>
          </div>
          <div className={styles.pill}>
            <strong>Free</strong>
            <span>Hamesha</span>
          </div>
        </div>
      </section>

      {/* 🟢 “Kaise kaam karta hai” Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Kaise kaam karta hai?</h2>
        <div className={styles.timeline}>
          <div className={styles.timelineItem}>
            <div className={styles.circle}>1</div>
            <div className={styles.timelineContent}>
              <h3>Apni dukaan describe karo</h3>
              <p>Hindi ya Hinglish mein — naam, products, prices, timings</p>
            </div>
          </div>
          <div className={styles.timelineItem}>
            <div className={styles.circle}>2</div>
            <div className={styles.timelineContent}>
              <h3>AI samjhega aur banayega</h3>
              <p>Automatically storefront ready karega</p>
            </div>
          </div>
          <div className={styles.timelineItem}>
            <div className={styles.circle}>3</div>
            <div className={styles.timelineContent}>
              <h3>WhatsApp pe share karo</h3>
              <p>Link + QR code</p>
            </div>
          </div>
        </div>
      </section>

      {/* 🟢 Categories Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Har dukaan ke liye</h2>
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

      {/* 🟢 Testimonial Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Log kya kehte hain</h2>
        <div className={styles.testiCard}>
          <p className={styles.testiQuote}>
            "Mujhe lagta tha website banana mushkil hota hai. DukaanAI se 2 minute mein ho gaya — Hindi mein bola aur page ready!"
          </p>
          <div className={styles.testiUser}>
            <div className={styles.avatar}>RS</div>
            <div>
              <span className={styles.userName}>Ramesh Sharma</span>
              <span className={styles.userShop}>Sharma Kirana, Raipur</span>
            </div>
          </div>
        </div>
      </section>

      {/* 🟢 Final CTA Section */}
      <section className={styles.section}>
        <div className={styles.finalCtaBox}>
          <h2>Aaj hi shuru karo</h2>
          <p>Free hai — koi coding nahi, koi design nahi</p>
          <Link href="/create" className={styles.finalBtn}>
            Apna storefront banao
          </Link>
        </div>
        <footer className={styles.appFooter}>
          Made with love for Indian shop owners by <strong style={{ color: 'var(--primary)' }}>DukaanAI</strong>
        </footer>
      </section>
    </main>
  )
}
