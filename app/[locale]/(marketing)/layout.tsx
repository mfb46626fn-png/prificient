import type { Viewport } from 'next'
import { setRequestLocale } from 'next-intl/server'
import GlobalHeader from '@/components/marketing/GlobalHeader'
import GlobalFooter from '@/components/marketing/GlobalFooter'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'

export const viewport: Viewport = { themeColor: '#000000' }

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  setRequestLocale((await params).locale)
  return (
    <div className="marketing min-h-screen bg-black text-white [color-scheme:dark] antialiased flex flex-col selection:bg-white selection:text-black">
      <link rel="preload" href="/fonts/archivo-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <GoogleAnalytics />
      <GlobalHeader />
      <main className="flex-1">
        {children}
      </main>
      <GlobalFooter />
    </div>
  )
}
