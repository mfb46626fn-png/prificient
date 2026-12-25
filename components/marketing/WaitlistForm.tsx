'use client'

import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { CheckCircle2, ChevronDown, Info, Loader2 } from 'lucide-react'
import { LegalSheet } from '@/components/legal/LegalSheet'
import { analyticsEvents } from '@/lib/analytics'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'

type Status = 'idle' | 'busy' | 'success' | 'already'
type ErrorKey = 'invalidEmail' | 'tooMany' | 'genericError'

const PLATFORMS = [['Trendyol', 'trendyol'], ['Hepsiburada', 'hepsiburada'], ['Shopify', 'shopify'], ['Amazon', 'amazon'], ['Etsy', 'etsy'], ['Diğer', 'other']] as const
const VOLUMES = [['0-100', '0-100'], ['100-1000', '100-1.000'], ['1000+', '1.000+']] as const

export default function WaitlistForm() {
    const t = useTranslations('MarketingHome.waitlist')
    const lang = asLang(useLocale())
    const [email, setEmail] = useState('')
    const [platform, setPlatform] = useState('')
    const [orderVolume, setOrderVolume] = useState('')
    const [consent, setConsent] = useState(false)
    const [honeypot, setHoneypot] = useState('')
    const [status, setStatus] = useState<Status>('idle')
    const [error, setError] = useState<ErrorKey | null>(null)

    const submit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null); setStatus('busy')
        try {
            const res = await fetch('/api/waitlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, platform, orderVolume, consent, source: 'landing', hp: honeypot }),
            })
            if (!res.ok) {
                setError(res.status === 429 ? 'tooMany' : res.status === 400 ? 'invalidEmail' : 'genericError')
                setStatus('idle')
                return
            }
            const data = await res.json()
            analyticsEvents.waitlistSubmit(platform, orderVolume)
            setStatus(data.alreadyRegistered ? 'already' : 'success')
        } catch {
            setError('genericError'); setStatus('idle')
        }
    }

    if (status === 'success' || status === 'already') {
        const done = status === 'success'
        const Icon = done ? CheckCircle2 : Info
        return (
            <div role="status" className="border-t border-white pt-6">
                <Icon className={`w-8 h-8 ${done ? 'text-emerald-400' : 'text-neutral-300'}`} aria-hidden="true" />
                <h3 className="mt-4 text-2xl font-semibold">{t(done ? 'successTitle' : 'alreadyRegisteredTitle')}</h3>
                <p className="mt-2 leading-relaxed text-neutral-300">{t(done ? 'successDescription' : 'alreadyRegisteredDescription')}</p>
                <p className="mt-6 text-sm leading-relaxed text-neutral-400">
                    {t('tryTools')}{' '}
                    <a href={pageUrl(TOOLS_URL, lang)} className="text-white underline underline-offset-4 decoration-neutral-500 hover:decoration-white">{t('toolsLink')}</a>
                </p>
            </div>
        )
    }

    const field = 'block w-full h-12 rounded-lg border border-neutral-600 bg-black px-4 text-base text-white placeholder:text-neutral-500 focus:outline-none focus:border-white focus:ring-1 focus:ring-white'
    const label = 'block mb-2 text-sm font-medium text-neutral-200'

    return (
        <form id="waitlist-form" onSubmit={submit} className="space-y-6">
            {/* Botlar için tuzak alan */}
            <div style={{ display: 'none' }} aria-hidden="true">
                <input type="text" name="hp_company_website" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
            </div>

            <div>
                <label htmlFor="waitlist-email" className={label}>{t('emailLabel')}</label>
                <input
                    id="waitlist-email" type="email" required autoComplete="email" placeholder={t('emailPlaceholder')} value={email} onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={error === 'invalidEmail'} aria-describedby={error ? 'waitlist-error' : undefined} className={field}
                />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
                {([
                    ['waitlist-platform', t('platformLabel'), t('platformPlaceholder'), platform, setPlatform, PLATFORMS.map(([v, k]) => [v, t(`platformOptions.${k}`)])],
                    ['waitlist-volume', t('orderVolumeLabel'), t('orderVolumePlaceholder'), orderVolume, setOrderVolume, VOLUMES],
                ] as const).map(([id, text, empty, value, set, options]) => (
                    <div key={id}>
                        <label htmlFor={id} className={label}>{text}</label>
                        <div className="relative">
                            <select id={id} value={value} onChange={(e) => set(e.target.value)} className={`${field} appearance-none pr-10`}>
                                <option value="">{empty}</option>
                                {options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
                            </select>
                            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" aria-hidden="true" />
                        </div>
                    </div>
                ))}
            </div>

            <label className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 w-5 h-5 shrink-0 accent-white" />
                <span className="text-sm leading-relaxed text-neutral-300">
                    {t('consentBefore')}{' '}
                    <LegalSheet type="privacy" triggerText={t('consentLink')} triggerClassName="inline text-white underline underline-offset-2" />
                    {t('consentAfter') && ` ${t('consentAfter')}`}
                </span>
            </label>

            {error && <p id="waitlist-error" role="alert" className="text-sm text-red-400">{t(error)}</p>}

            <button type="submit" disabled={status === 'busy'} className="w-full h-12 rounded-lg bg-white text-black font-semibold hover:bg-neutral-200 disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                {status === 'busy' && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {status === 'busy' ? t('submitting') : t('submitButton')}
            </button>
        </form>
    )
}
