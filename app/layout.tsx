import type { Metadata, Viewport } from 'next'
import { LanguageProvider } from '@/lib/i18n/LanguageContext'
import './globals.css'

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
}

export const metadata: Metadata = {
  title: 'Dukan AI - Your shop online in 2 minutes',
  description:
    'Create a free mobile storefront for your shop. Speak or type in Hindi, Hinglish, or English - your storefront is ready in under 2 minutes.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="hi">
      <body suppressHydrationWarning>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
