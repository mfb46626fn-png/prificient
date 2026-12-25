import { useLocale, useTranslations } from 'next-intl'
import OrderLedger from '@/components/marketing/OrderLedger'
import TrackedLink from '@/components/marketing/TrackedLink'
import WaitlistForm from '@/components/marketing/WaitlistForm'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'
import { getToolMeta, TOOLS } from '@/lib/tools/catalog'
import { defaultValues, formatInput, formatResult, toCtx } from '@/lib/tools/format'
import { getToolLogic } from '@/lib/tools/logic'
import type { Lang } from '@/lib/tools/types'

const CHANNELS = [
    { name: 'Shopify', desc: 'store' },
    { name: 'Trendyol', desc: 'marketplace' },
    { name: 'Hepsiburada', desc: 'marketplace' },
    { name: 'Amazon', desc: 'amazon' },
    { name: 'Etsy', desc: 'global' },
] as const

const FEATURED = ['trendyol-profit-calculator', 'hepsiburada-profit-calculator', 'profit-simulator', 'break-even-roas', 'product-pricing-calculator', 'return-cost-calculator']

// Her satır bir aracın örnek hesabından gelir; oranlar güncellenince sayfa da güncellenir
const SCREENS = [
    { key: 'store', slug: 'profit-simulator', input: 'revenue', result: 'net_profit' },
    { key: 'ads', slug: 'roas-calculator', shown: 'roas', result: 'net_profit' },
    { key: 'payout', slug: 'trendyol-profit-calculator', shown: 'payout', result: 'net_profit' },
] as const

function sampleValues(slug: string, lang: Lang) {
    const logic = getToolLogic(slug)!
    const values = defaultValues(logic), ctx = toCtx(logic, values, lang)
    return {
        input: (id: string) => formatInput(logic.inputs.find((i) => i.id === id)!, values, lang, logic.currency),
        result: (id: string) => { const r = logic.results.find((x) => x.id === id)!; return formatResult(r.formula(ctx), r, lang, logic.currency) },
    }
}

const WRAP = 'max-w-6xl mx-auto px-5 sm:px-6'
const H2 = 'font-wide text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.1] text-balance'
const LEAD = 'mt-4 text-base sm:text-lg leading-relaxed text-neutral-400 max-w-[38rem]'
const SECTION = 'border-t border-neutral-800 py-20 sm:py-24 scroll-mt-16'
const LINK = 'text-white underline underline-offset-4 decoration-neutral-500 hover:decoration-white transition-colors'

export const FAQ_KEYS = ['when', 'cost', 'channels', 'tools'] as const

export default function MarketingHome() {
    const t = useTranslations('MarketingHome')
    const lang = asLang(useLocale())
    const toolUrl = (slug: string) => pageUrl(TOOLS_URL, lang, `/tools/${slug}`)
    const toolsHome = pageUrl(TOOLS_URL, lang)

    return (
        <>
            {/* ─── Açılış ─── */}
            <section className={`${WRAP} pt-28 sm:pt-36 pb-20 sm:pb-28 grid gap-14 lg:grid-cols-12 lg:gap-12`}>
                <div className="lg:col-span-6 lg:pt-6">
                    <p className="flex items-center gap-2.5 text-sm text-neutral-300">
                        <span className="w-2 h-2 rounded-full bg-amber-400" aria-hidden="true" />{t('hero.status')}
                    </p>
                    <h1 className="font-wide mt-5 text-[2.5rem] sm:text-6xl font-semibold tracking-[-0.03em] leading-[1.04] text-balance">{t('hero.headline')}</h1>
                    <p className="mt-6 text-lg leading-relaxed text-neutral-300 max-w-[34rem]">{t('hero.description')}</p>
                    <div className="mt-9 flex flex-col sm:flex-row gap-3">
                        <a href="#waitlist" className="inline-flex justify-center px-6 py-3.5 rounded-lg border border-white bg-white text-black font-semibold hover:bg-neutral-200 transition-colors">{t('hero.ctaPrimary')}</a>
                        <TrackedLink href={toolsHome} name="hero_secondary_tools" className="inline-flex justify-center px-6 py-3.5 rounded-lg border border-neutral-600 font-semibold hover:border-white transition-colors">{t('hero.ctaSecondary')}</TrackedLink>
                    </div>
                </div>
                <div className="lg:col-span-6">
                    <OrderLedger />
                </div>
            </section>

            {/* ─── Neden gerekli ─── */}
            <section id="why" className={SECTION}>
                <div className={WRAP}>
                    <h2 className={`${H2} max-w-3xl`}>{t('why.headline')}</h2>
                    <p className={LEAD}>{t('why.description')}</p>
                    <div className="mt-14">
                        <div className="hidden md:grid grid-cols-[1.1fr_1.3fr_1.1fr] gap-8 pb-3 text-sm text-neutral-400" aria-hidden="true">
                            <span>{t('why.colShown')}</span><span>{t('why.colMissing')}</span><span>{t('why.colKept')}</span>
                        </div>
                        <ul>
                            {SCREENS.map((s) => {
                                const v = sampleValues(s.slug, lang)
                                const facts = s.key === 'ads' ? { spend: v.input('ad_spend'), margin: v.input('gross_margin') } : undefined
                                return (
                                    <li key={s.key} className="grid gap-5 md:grid-cols-[1.1fr_1.3fr_1.1fr] md:gap-8 border-t border-neutral-800 py-8">
                                        <div>
                                            <h3 className="text-base font-medium text-neutral-300">{t(`why.${s.key}.title`)}</h3>
                                            <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight text-neutral-400">{'input' in s ? v.input(s.input) : v.result(s.shown)}</p>
                                            <p className="mt-1 text-sm text-neutral-400">{t(`why.${s.key}.shown`)}</p>
                                        </div>
                                        <p className="text-base leading-relaxed text-neutral-300 max-w-[30rem]">{t(`why.${s.key}.missing`, facts)}</p>
                                        <div>
                                            <p className="text-3xl font-semibold tabular-nums tracking-tight md:mt-7">{v.result(s.result)}</p>
                                            <p className="mt-1 text-sm text-neutral-400">{t(`why.${s.key}.kept`, facts)}</p>
                                            <TrackedLink href={toolUrl(s.slug)} name={`why_${s.key}`} className={`mt-3 inline-block text-sm ${LINK}`}>{t('why.try')}</TrackedLink>
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                        <p className="border-t border-neutral-800 pt-4 text-sm text-neutral-400">{t('why.note')}</p>
                    </div>
                </div>
            </section>

            {/* ─── Planlananlar ─── */}
            <section id="roadmap" className={SECTION}>
                <div className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
                    <div className="lg:col-span-6">
                        <h2 className={H2}>{t('roadmap.headline')}</h2>
                        <p className={LEAD}>{t('roadmap.description')}</p>
                    </div>
                    <ul className="lg:col-span-6 border-b border-neutral-800">
                        {CHANNELS.map((c) => (
                            <li key={c.name} className="flex items-baseline justify-between gap-4 border-t border-neutral-800 py-4">
                                <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-4">
                                    <span className="text-xl font-semibold">{c.name}</span>
                                    <span className="text-sm text-neutral-400">{t(`roadmap.platformDesc.${c.desc}`)}</span>
                                </span>
                                <span className="text-sm text-neutral-400">{t('roadmap.statusPlanned')}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* ─── Araçlar ─── */}
            <section id="tools" className={SECTION}>
                <div className={WRAP}>
                    <h2 className={`${H2} max-w-3xl`}>{t('toolsSection.headline', { count: TOOLS.length })}</h2>
                    <p className={LEAD}>{t('toolsSection.description')}</p>
                    <ul className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
                        {FEATURED.map((slug) => {
                            const tool = getToolMeta(slug)!
                            return (
                                <li key={slug} className="border-t border-neutral-800">
                                    <TrackedLink href={toolUrl(slug)} name={slug} className="group block h-full py-6">
                                        <span className="block text-lg font-semibold underline underline-offset-4 decoration-transparent group-hover:decoration-white transition-colors">{tool.title[lang]}</span>
                                        <span className="mt-2 block text-sm leading-relaxed text-neutral-400">{tool.description[lang]}</span>
                                    </TrackedLink>
                                </li>
                            )
                        })}
                    </ul>
                    <TrackedLink href={toolsHome} name="tools_section_all" className="mt-6 inline-flex px-6 py-3.5 rounded-lg border border-neutral-600 font-semibold hover:border-white transition-colors">{t('toolsSection.viewAll')}</TrackedLink>
                </div>
            </section>

            {/* ─── Bekleme listesi ─── */}
            <section id="waitlist" className={SECTION}>
                <div className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
                    <div className="lg:col-span-5">
                        <h2 className={H2}>{t('waitlist.title')}</h2>
                        <p className={LEAD}>{t('waitlist.description')}</p>
                    </div>
                    <div className="lg:col-span-6 lg:col-start-7"><WaitlistForm /></div>
                </div>
            </section>

            {/* ─── Sorular ─── */}
            <section id="faq" className={SECTION}>
                <div className={`${WRAP} grid gap-10 lg:grid-cols-12`}>
                    <h2 className={`${H2} lg:col-span-4`}>{t('faq.headline')}</h2>
                    <dl className="lg:col-span-8 grid sm:grid-cols-2 gap-x-10 gap-y-10">
                        {FAQ_KEYS.map((k) => (
                            <div key={k}>
                                <dt className="font-semibold">{t(`faq.${k}.q`)}</dt>
                                <dd className="mt-2 text-base leading-relaxed text-neutral-400">{t(`faq.${k}.a`)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>
        </>
    )
}
