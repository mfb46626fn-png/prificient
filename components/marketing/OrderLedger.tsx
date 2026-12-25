'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { orderBreakdown, SAMPLE } from '@/lib/tools/orderBreakdown'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'
import { percent } from '@/lib/tools/logic/helpers'
import TrackedLink from './TrackedLink'

const MIN = 180, MAX = 900
const ROW = 'grid grid-cols-[6.5rem_1fr_4.5rem] sm:grid-cols-[8rem_1fr_5rem] items-center gap-3'

/**
 * Bir siparişin parasının nereye gittiği. Her kesinti, bir öncekinin bıraktığı yerden başlar;
 * beyaz kalan parça satıcınındır. Kargo gerçek Trendyol baremini kullanır.
 */
export default function OrderLedger() {
    const t = useTranslations('MarketingHome.ledger')
    const lang = asLang(useLocale())
    const [price, setPrice] = useState<number>(SAMPLE.price)
    const { deductions, kept } = orderBreakdown(price)

    const money = (n: number) => {
        const s = Math.abs(n).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        return `${n < 0 ? '−' : ''}₺${s}`
    }
    const pct = (n: number) => `${Math.max(0, Math.min(100, (n / price) * 100))}%`
    const loss = kept < 0

    const rows = deductions.map((d, i) => {
        const end = price - deductions.slice(0, i).reduce((sum, x) => sum + x.amount, 0)
        const start = Math.max(0, end - d.amount)
        return { ...d, start, width: Math.max(0, end) - start }
    })

    return (
        <div>
            <h2 className="text-base font-medium text-neutral-300">{t('title')}</h2>

            <div className="mt-5 flex items-end justify-between gap-6">
                <label htmlFor="ledger-price" className="text-sm text-neutral-400">{t('price')}</label>
                <output htmlFor="ledger-price" className="text-2xl font-semibold tabular-nums">{money(price)}</output>
            </div>
            <input
                id="ledger-price" type="range" min={MIN} max={MAX} step={1} value={price} aria-valuetext={money(price)}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="mt-2 block w-full h-8 cursor-ew-resize accent-white rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            />

            <dl className="mt-3">
                {rows.map((row) => (
                    <div key={row.key} className={`${ROW} border-t border-neutral-800 py-2`}>
                        <dt className="text-sm text-neutral-300">{t(`rows.${row.key}`)}</dt>
                        <dd aria-hidden="true" className="relative h-5">
                            <span className="absolute inset-y-0 bg-neutral-500 motion-safe:transition-[left,width] motion-safe:duration-150" style={{ left: pct(row.start), width: pct(row.width) }} />
                        </dd>
                        <dd className="text-right text-sm tabular-nums text-neutral-300">{money(-row.amount)}</dd>
                    </div>
                ))}
                {/* Beyaz çubuk aynı sütunda durur: son kesintinin bıraktığı yer satıcınındır */}
                <div className="border-t border-white pt-4">
                    <div className={ROW}>
                        <dt className="font-semibold">{loss ? t('loss') : t('kept')}</dt>
                        <dd aria-hidden="true" className="relative h-8 col-span-2 mr-[5.25rem] sm:mr-[5.75rem]">
                            <span className={`absolute inset-y-0 left-0 motion-safe:transition-[width] motion-safe:duration-150 ${loss ? 'bg-red-400' : 'bg-white'}`} style={{ width: pct(Math.abs(kept)) }} />
                        </dd>
                    </div>
                    <dd className="mt-3 flex flex-wrap items-end justify-between gap-x-4">
                        <span className="text-sm text-neutral-400">{!loss && t('share', { share: percent((kept / price) * 100, lang, 1) })}</span>
                        <span className={`text-4xl sm:text-5xl font-semibold tabular-nums tracking-tight ${loss ? 'text-red-400' : ''}`}>{money(kept)}</span>
                    </dd>
                </div>
            </dl>

            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                {t('assumptions')}{' '}
                <TrackedLink href={`${pageUrl(TOOLS_URL, lang, '/tools/trendyol-profit-calculator')}?selling_price=${price}`} name="ledger_trendyol" className="text-white underline underline-offset-4 decoration-neutral-500 hover:decoration-white">
                    {t('link')}
                </TrackedLink>
            </p>
        </div>
    )
}
