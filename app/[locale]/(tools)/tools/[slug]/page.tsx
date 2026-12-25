import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Link, routing } from '@/i18n/routing'
import CalculatorEngine from '@/components/tools/CalculatorEngine'
import ToolIcon from '@/components/tools/ToolIcon'
import { ALL_SLUGS, CATEGORIES, getToolMeta } from '@/lib/tools/catalog'
import { getToolContent } from '@/lib/tools/content'
import { getToolLogic } from '@/lib/tools/logic'
import { defaultValues, formatInput, formatResult, toCtx } from '@/lib/tools/format'
import { RATES_UPDATED } from '@/lib/tools/rates'
import { asLang, ldJson, organizationLd, pageMetadata, pageUrl, SITE_URL, TOOLS_URL } from '@/lib/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => routing.locales.flatMap((locale) => ALL_SLUGS.map((slug) => ({ locale, slug })))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale, slug } = await params
    const content = getToolContent(slug)
    if (!content) return {}
    const lang = asLang(locale)
    return pageMetadata({
        base: TOOLS_URL, lang, path: `/tools/${slug}`, ogSlug: slug, siteName: 'Prificient Tools',
        title: content.seoTitle[lang], description: content.seoDescription[lang],
    })
}

export default async function ToolPage({ params }: Props) {
    const { locale, slug } = await params
    setRequestLocale(locale)
    const meta = getToolMeta(slug), content = getToolContent(slug), logic = getToolLogic(slug)
    if (!meta || !content || !logic) notFound()

    const lang = asLang(locale)
    const t = await getTranslations('ToolPage')
    const title = meta.title[lang]
    const url = pageUrl(TOOLS_URL, lang, `/tools/${slug}`)
    const category = CATEGORIES.find((c) => c.id === meta.category)!
    const date = new Date(`${RATES_UPDATED}T12:00:00Z`).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })

    const values = defaultValues(logic)
    const ctx = toCtx(logic, values, lang)
    const exampleIn = logic.inputs.filter((i) => values[i.id] !== '').map((i) => [i.label[lang], formatInput(i, values, lang, logic.currency)])
    const exampleOut = logic.results.filter((r) => !r.isLocked).map((r) => [r.label[lang], formatResult(r.formula(ctx), r, lang, logic.currency)])

    const graph = [
        organizationLd,
        {
            '@type': 'WebApplication', '@id': `${url}#app`, name: title, url, description: content.seoDescription[lang], inLanguage: lang,
            applicationCategory: 'BusinessApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: 0, priceCurrency: lang === 'tr' ? 'TRY' : 'USD' },
            dateModified: RATES_UPDATED, publisher: { '@id': `${SITE_URL}/#organization` },
        },
        {
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: t('home'), item: pageUrl(TOOLS_URL, lang) },
                { '@type': 'ListItem', position: 2, name: title, item: url },
            ],
        },
        {
            '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: lang,
            mainEntity: content.faq.map((f) => ({ '@type': 'Question', name: f.q[lang], acceptedAnswer: { '@type': 'Answer', text: f.a[lang] } })),
        },
    ]

    const h2 = 'text-xl sm:text-2xl font-semibold text-white'
    const body = 'mt-3 text-[15px] text-neutral-300 leading-relaxed'

    return (
        <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-6 sm:pt-10 pb-20">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(graph) }} />

            <nav aria-label={t('breadcrumb')} className="flex items-center gap-1.5 text-sm text-neutral-400">
                <Link href="/" className="hover:text-white transition-colors">{t('home')}</Link>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <Link href={`/#cat-${meta.category}`} className="hover:text-white transition-colors truncate">{category.title[lang]}</Link>
            </nav>

            <header className="mt-5 mb-8 sm:mb-10 max-w-3xl">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">{title}</h1>
                <p className="mt-3 text-base text-neutral-300 leading-relaxed">{content.intro[lang]}</p>
                <p className="mt-3 text-sm text-neutral-500">{t('updated', { date })}</p>
            </header>

            <CalculatorEngine slug={slug} title={title} />

            <div className="mt-20 max-w-3xl space-y-14">
                <section>
                    <h2 className={h2}>{t('formula')}</h2>
                    <ul className="mt-4 space-y-2">
                        {content.formula[lang].map((line) => (
                            <li key={line} className="rounded-xl border border-white/10 bg-[#0A0A0A] px-4 py-3 text-sm text-neutral-200 leading-relaxed">{line}</li>
                        ))}
                    </ul>
                </section>

                {content.sections.map((s) => (
                    <section key={s.heading.tr}>
                        <h2 className={h2}>{s.heading[lang]}</h2>
                        <p className={body}>{s.body[lang]}</p>
                    </section>
                ))}

                <section>
                    <h2 className={h2}>{t('example')}</h2>
                    <p className={body}>{t('exampleText')}</p>
                    <div className="mt-5 grid gap-6 sm:grid-cols-2">
                        {[[t('inputs'), exampleIn], [t('outputs'), exampleOut]].map(([caption, rows]) => (
                            <table key={caption as string} className="w-full text-sm self-start">
                                <caption className="text-left font-semibold text-white pb-2">{caption as string}</caption>
                                <tbody className="divide-y divide-white/10 border-y border-white/10">
                                    {(rows as string[][]).map(([label, value]) => (
                                        <tr key={label}>
                                            <th scope="row" className="py-2.5 pr-4 text-left font-normal text-neutral-400 align-top">{label}</th>
                                            <td className="py-2.5 text-right text-neutral-100 tabular-nums align-top break-words [overflow-wrap:anywhere]">{value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className={h2}>{t('faq')}</h2>
                    <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
                        {content.faq.map((f, i) => (
                            <details key={f.q.tr} className="group py-4" open={i === 0}>
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-white [&::-webkit-details-marker]:hidden">
                                    <h3 className="text-base">{f.q[lang]}</h3>
                                    <ChevronDown className="w-4 h-4 shrink-0 text-neutral-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                                </summary>
                                <p className="mt-2 pr-8 text-[15px] text-neutral-300 leading-relaxed">{f.a[lang]}</p>
                            </details>
                        ))}
                    </div>
                </section>

                <section>
                    {content.sources && (
                        <>
                            <h2 className={h2}>{t('sources')}</h2>
                            <ul className="mt-4 space-y-2 text-sm">
                                {content.sources.map((s) => (
                                    <li key={s.url}><a href={s.url} target="_blank" rel="noopener" className="text-neutral-300 underline underline-offset-4 decoration-white/30 hover:text-white">{s.label}</a></li>
                                ))}
                            </ul>
                        </>
                    )}
                    <p className="mt-4 text-sm text-neutral-500 leading-relaxed">{t('sourcesNote')}</p>
                </section>
            </div>

            <section className="mt-16">
                <h2 className={h2}>{t('related')}</h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-3">
                    {meta.related.map((s) => getToolMeta(s)!).map((tool) => (
                        <li key={tool.slug}>
                            <Link href={`/tools/${tool.slug}`} className="flex h-full gap-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-5 hover:border-white/25 hover:bg-white/[0.04] transition-colors">
                                <ToolIcon d={tool.icon} className="w-6 h-6 shrink-0 mt-0.5 text-neutral-300" />
                                <span>
                                    <span className="block font-semibold text-white leading-snug">{tool.title[lang]}</span>
                                    <span className="mt-1.5 block text-sm text-neutral-400 leading-relaxed">{tool.description[lang]}</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    )
}
