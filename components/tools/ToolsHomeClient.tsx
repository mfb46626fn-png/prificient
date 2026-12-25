'use client'

import { useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowRight, Search } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { CATEGORIES, TOOLS } from '@/lib/tools/catalog'
import type { Lang, PlatformType } from '@/lib/tools/types'
import ToolIcon from './ToolIcon'

const FILTERS = ['all', 'trendyol', 'hepsiburada', 'amazon', 'etsy', 'shopify'] as const
type Filter = (typeof FILTERS)[number]

/** Türkçe karakter ve büyük-küçük harf farkını yok sayar: "kar" → "kâr" */
const fold = (s: string) => s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')

export default function ToolsHomeClient() {
    const t = useTranslations('ToolsHome')
    const lang = useLocale() as Lang
    const [filter, setFilter] = useState<Filter>('all')
    const [query, setQuery] = useState('')

    const matches = useMemo(() => {
        const words = fold(query).split(/\s+/).filter(Boolean)
        return TOOLS.filter((tool) => {
            if (filter !== 'all' && !tool.platforms.includes(filter as PlatformType)) return false
            const text = fold(`${tool.title.tr} ${tool.title.en} ${tool.description[lang]} ${tool.slug}`)
            return words.every((w) => text.includes(w))
        })
    }, [filter, query, lang])

    return (
        <div>
            <div className="sm:flex sm:items-center sm:gap-4">
                <div className="relative sm:w-80 shrink-0">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" aria-hidden="true" />
                    <input
                        type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label={t('searchLabel')} placeholder={t('searchPlaceholder')}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-white/15 bg-[#0A0A0A] text-white placeholder:text-neutral-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-white/30"
                    />
                </div>
                <div role="group" aria-label={t('platformLabel')} className="mt-4 sm:mt-0 flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                        <button
                            key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
                            className={`px-3.5 py-2 rounded-full text-sm transition-colors ${filter === f ? 'bg-white text-black font-medium' : 'border border-white/15 text-neutral-300 hover:text-white hover:bg-white/5'}`}
                        >{t(`filters.${f}`)}</button>
                    ))}
                </div>
            </div>

            <p className="mt-6 text-sm text-neutral-400" role="status">{t('count', { count: matches.length })}</p>

            {matches.length === 0 && (
                <div className="mt-10 rounded-2xl border border-white/10 p-10 text-center">
                    <p className="text-neutral-300">{t('empty')}</p>
                    <button type="button" onClick={() => { setQuery(''); setFilter('all') }} className="mt-4 text-sm font-semibold text-white underline underline-offset-4">{t('clear')}</button>
                </div>
            )}

            {CATEGORIES.map((cat) => {
                const tools = matches.filter((x) => x.category === cat.id)
                if (!tools.length) return null
                return (
                    <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="mt-12 first-of-type:mt-8">
                        <h2 id={`cat-${cat.id}`} className="text-xl font-semibold text-white">{cat.title[lang]}</h2>
                        <p className="mt-1 text-sm text-neutral-400">{cat.description[lang]}</p>
                        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {tools.map((tool) => (
                                <li key={tool.slug}>
                                    <Link href={`/tools/${tool.slug}`} className="group flex h-full gap-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-5 hover:border-white/25 hover:bg-white/[0.04] transition-colors">
                                        <ToolIcon d={tool.icon} className="w-6 h-6 shrink-0 mt-0.5 text-neutral-300" />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-start justify-between gap-2">
                                                <span className="font-semibold text-white leading-snug">{tool.title[lang]}</span>
                                                <ArrowRight className="w-4 h-4 mt-1 shrink-0 text-neutral-600 group-hover:text-white group-hover:translate-x-0.5 transition-all" aria-hidden="true" />
                                            </span>
                                            <span className="mt-1.5 block text-sm text-neutral-400 leading-relaxed">{tool.description[lang]}</span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                )
            })}
        </div>
    )
}
