import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import MarketingHomeClient from '@/components/marketing/MarketingHomeClient'
import { routing } from '@/i18n/routing'
import { asLang, ldJson, organizationLd, pageMetadata, SITE_URL } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const lang = asLang((await params).locale)
    return pageMetadata({
        base: SITE_URL, lang, ogSlug: 'marketing', siteName: 'Prificient',
        title: lang === 'tr' ? 'Prificient | E-Ticarette Gerçek Net Kâr Paneli (Geliştiriliyor)' : 'Prificient | Net Profit Dashboard for E-Commerce (In Development)',
        description: lang === 'tr'
            ? 'E-ticarette iade, kargo, komisyon ve kur farkı sonrası gerçek net kârı gösteren panel geliştiriliyor. Bekleme listesine katılın, ücretsiz araçları şimdi kullanın.'
            : 'A dashboard that shows real e-commerce profit after returns, shipping, fees and currency is in development. Join the waitlist and use the free tools now.',
    })
}

export default async function MarketingHomePage({ params }: Props) {
    const { locale } = await params
    setRequestLocale(locale)
    const graph = [
        organizationLd,
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: 'Prificient', inLanguage: ['tr', 'en'], publisher: { '@id': `${SITE_URL}/#organization` } },
    ]
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(graph) }} />
            <MarketingHomeClient />
        </>
    )
}
