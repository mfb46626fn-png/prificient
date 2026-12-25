import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { Link, routing } from '@/i18n/routing'
import ToolsHomeClient from '@/components/tools/ToolsHomeClient'
import { TOOLS, getToolMeta } from '@/lib/tools/catalog'
import { RATES_UPDATED } from '@/lib/tools/rates'
import { asLang, ldJson, organizationLd, pageMetadata, pageUrl, SITE_URL, TOOLS_URL } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const lang = asLang((await params).locale)
    return pageMetadata({
        base: TOOLS_URL, lang, ogSlug: 'home', siteName: 'Prificient Tools',
        title: lang === 'tr' ? 'Ücretsiz E-Ticaret Hesaplama Araçları | Prificient' : 'Free E-Commerce Profit Calculators | Prificient Tools',
        description: lang === 'tr'
            ? `Trendyol, Hepsiburada, Amazon ve Etsy kâr hesaplama, ROAS, iade maliyeti, başa baş noktası ve fiyat: ${TOOLS.length} ücretsiz e-ticaret aracı, kayıt gerekmez.`
            : `${TOOLS.length} free e-commerce calculators: Trendyol, Amazon FBA and Etsy fees, ROAS, break-even, returns, pricing and more. No sign-up needed.`,
    })
}

export default async function ToolsHomePage({ params }: Props) {
    const { locale } = await params
    setRequestLocale(locale)
    const lang = asLang(locale)
    const t = await getTranslations('ToolsHome')
    const url = pageUrl(TOOLS_URL, lang)
    const date = new Date(`${RATES_UPDATED}T12:00:00Z`).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })

    const starts: [string, string][] = [
        [t('start1'), 'trendyol-profit-calculator'],
        [t('start2'), 'break-even-roas'],
        [t('start3'), 'profit-simulator'],
    ]

    const graph = [
        organizationLd,
        { '@type': 'WebSite', '@id': `${TOOLS_URL}/#website`, url: TOOLS_URL, name: 'Prificient Tools', inLanguage: ['tr', 'en'], publisher: { '@id': `${SITE_URL}/#organization` } },
        {
            '@type': 'CollectionPage', '@id': `${url}#page`, url, name: t('title'), inLanguage: lang, isPartOf: { '@id': `${TOOLS_URL}/#website` }, dateModified: RATES_UPDATED,
            mainEntity: {
                '@type': 'ItemList', numberOfItems: TOOLS.length,
                itemListElement: TOOLS.map((tool, i) => ({ '@type': 'ListItem', position: i + 1, name: tool.title[lang], url: pageUrl(TOOLS_URL, lang, `/tools/${tool.slug}`) })),
            },
        },
    ]

    return (
        <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-10 sm:pt-16 pb-20">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(graph) }} />
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-3xl text-balance">{t('title')}</h1>
            <p className="mt-4 mb-10 text-base sm:text-lg text-neutral-400 leading-relaxed max-w-2xl">{t('description', { count: TOOLS.length })}</p>

            <ToolsHomeClient />

            <section className="mt-20 grid gap-10 lg:grid-cols-2 border-t border-white/10 pt-12">
                <div>
                    <h2 className="text-xl font-semibold text-white">{t('startTitle')}</h2>
                    <ul className="mt-4 space-y-4">
                        {starts.map(([text, slug]) => (
                            <li key={slug} className="text-sm text-neutral-400 leading-relaxed">
                                {text}{' '}
                                <Link href={`/tools/${slug}`} className="text-white font-medium underline underline-offset-4 decoration-white/30 hover:decoration-white">{getToolMeta(slug)!.title[lang]}</Link>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-white">{t('aboutTitle')}</h2>
                    <p className="mt-4 text-sm text-neutral-400 leading-relaxed">{t('aboutText', { date })}</p>
                </div>
            </section>

            <section className="mt-16 rounded-2xl border border-white/10 bg-[#0A0A0A] p-7 sm:p-10 sm:flex sm:items-center sm:justify-between sm:gap-10">
                <div className="max-w-xl">
                    <h2 className="text-xl font-semibold text-white">{t('cta.title')}</h2>
                    <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{t('cta.description')}</p>
                </div>
                <a href={`${pageUrl(SITE_URL, lang)}#waitlist`} className="mt-6 sm:mt-0 shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors">
                    {t('cta.button')}<ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
            </section>
        </div>
    )
}
