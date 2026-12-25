import type { Viewport } from 'next'
import { setRequestLocale } from 'next-intl/server'
import GlobalHeader from '@/components/marketing/GlobalHeader'
import GlobalFooter from '@/components/marketing/GlobalFooter'
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics'

export const viewport: Viewport = { themeColor: '#050505' }

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  setRequestLocale((await params).locale)
  return (
    <div className="min-h-screen bg-[#050505] text-white antialiased flex flex-col selection:bg-neutral-800 selection:text-white">
      <GoogleAnalytics />
      <GlobalHeader />
      <main className="flex-1">
        {children}
      </main>
      <GlobalFooter />
    </div>
  )
}
