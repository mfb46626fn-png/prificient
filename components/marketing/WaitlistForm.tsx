'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle2, Info, Loader2, AlertCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { LegalSheet } from '@/components/legal/LegalSheet'
import { analyticsEvents } from '@/lib/analytics'

interface WaitlistFormProps {
    id?: string
    initialEmail?: string
}

export default function WaitlistForm({ id = 'waitlist-form', initialEmail = '' }: WaitlistFormProps) {
    const t = useTranslations('MarketingHome.waitlist')

    const [email, setEmail] = useState(initialEmail)
    const [platform, setPlatform] = useState('')
    const [orderVolume, setOrderVolume] = useState('')
    const [consent, setConsent] = useState(false)
    const [honeypot, setHoneypot] = useState('')

    const [loading, setLoading] = useState(false)
    const [status, setStatus] = useState<'idle' | 'success' | 'already_registered' | 'error'>('idle')
    const [errorMessage, setErrorMessage] = useState('')

    // Üstteki kısa formda yazılan adres buraya taşınır
    useEffect(() => {
        if (initialEmail) setEmail(initialEmail)
    }, [initialEmail])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrorMessage('')

        if (!consent) {
            setErrorMessage(t('consentText'))
            return
        }

        setLoading(true)

        try {
            const response = await fetch('/api/waitlist', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    platform,
                    orderVolume,
                    consent,
                    source: 'landing',
                    hp: honeypot,
                }),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || t('genericError'))
            }

            // Track analytics event
            analyticsEvents.waitlistSubmit(platform, orderVolume)

            if (data.alreadyRegistered) {
                setStatus('already_registered')
            } else {
                setStatus('success')
            }
        } catch (err: any) {
            console.error('Waitlist submission error:', err)
            setStatus('error')
            setErrorMessage(err.message || t('genericError'))
        } finally {
            setLoading(false)
        }
    }

    if (status === 'success') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 sm:p-12 rounded-3xl border border-white/10 bg-[#0a0a0a] text-center"
            >
                <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-400">
                    <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                    {t('successTitle')}
                </h3>
                <p className="text-white/60 leading-relaxed max-w-lg mx-auto text-sm sm:text-base">
                    {t('successDescription')}
                </p>
                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-white/40">
                    <span>{t('tryTools')}</span>
                    <a
                        href="https://tools.prificient.com"
                        className="text-white hover:text-white/80 font-medium underline underline-offset-4"
                    >
                        {t('toolsLink')} &rarr;
                    </a>
                </div>
            </motion.div>
        )
    }

    if (status === 'already_registered') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 sm:p-12 rounded-3xl border border-white/10 bg-[#0a0a0a] text-center"
            >
                <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-400">
                    <Info className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                    {t('alreadyRegisteredTitle')}
                </h3>
                <p className="text-white/60 leading-relaxed max-w-lg mx-auto text-sm sm:text-base">
                    {t('alreadyRegisteredDescription')}
                </p>
                <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-4 text-xs text-white/40">
                    <span>{t('tryTools')}</span>
                    <a
                        href="https://tools.prificient.com"
                        className="text-white hover:text-white/80 font-medium underline underline-offset-4"
                    >
                        {t('toolsLink')} &rarr;
                    </a>
                </div>
            </motion.div>
        )
    }

    return (
        <form id={id} onSubmit={handleSubmit} className="space-y-6 text-left scroll-mt-32">
            {/* Honeypot field for bot protection */}
            <div className="hidden" aria-hidden="true" style={{ display: 'none' }}>
                <label htmlFor="hp_company_website">Lütfen bu alanı boş bırakın</label>
                <input
                    type="text"
                    id="hp_company_website"
                    name="hp_company_website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                />
            </div>

            {status === 'error' && (
                <div
                    role="alert"
                    className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium flex items-center gap-3"
                >
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{errorMessage}</span>
                </div>
            )}

            {/* Email (Mandatory) */}
            <div className="space-y-2">
                <label htmlFor="waitlist-email" className="block text-sm font-semibold text-white/90">
                    {t('emailLabel')} <span className="text-red-400">*</span>
                </label>
                <input
                    id="waitlist-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('emailPlaceholder')}
                    className="w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 focus:bg-white/[0.07] transition-all text-sm sm:text-base"
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Platform (Optional) */}
                <div className="space-y-2">
                    <label htmlFor="waitlist-platform" className="block text-sm font-semibold text-white/90">
                        {t('platformLabel')}
                    </label>
                    <select
                        id="waitlist-platform"
                        value={platform}
                        onChange={(e) => setPlatform(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl bg-[#111111] border border-white/10 text-white focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all text-sm sm:text-base appearance-none cursor-pointer"
                    >
                        <option value="" className="text-white/40">{t('platformPlaceholder')}</option>
                        <option value="Trendyol">{t('platformOptions.trendyol')}</option>
                        <option value="Hepsiburada">{t('platformOptions.hepsiburada')}</option>
                        <option value="Shopify">{t('platformOptions.shopify')}</option>
                        <option value="Amazon">{t('platformOptions.amazon')}</option>
                        <option value="Etsy">{t('platformOptions.etsy')}</option>
                        <option value="Diğer">{t('platformOptions.other')}</option>
                    </select>
                </div>

                {/* Order Volume (Optional) */}
                <div className="space-y-2">
                    <label htmlFor="waitlist-volume" className="block text-sm font-semibold text-white/90">
                        {t('orderVolumeLabel')}
                    </label>
                    <select
                        id="waitlist-volume"
                        value={orderVolume}
                        onChange={(e) => setOrderVolume(e.target.value)}
                        className="w-full px-4 py-3.5 rounded-xl bg-[#111111] border border-white/10 text-white focus:outline-none focus:border-white/30 focus:ring-1 focus:ring-white/30 transition-all text-sm sm:text-base appearance-none cursor-pointer"
                    >
                        <option value="" className="text-white/40">{t('orderVolumePlaceholder')}</option>
                        <option value="0-100">0 - 100 {t('ordersPerMonth')}</option>
                        <option value="100-1000">100 - 1.000 {t('ordersPerMonth')}</option>
                        <option value="1000+">1.000+ {t('ordersPerMonth')}</option>
                    </select>
                </div>
            </div>

            {/* KVKK / Privacy Consent (Mandatory) */}
            <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                        type="checkbox"
                        required
                        checked={consent}
                        onChange={(e) => setConsent(e.target.checked)}
                        className="mt-1 w-4 h-4 rounded border-white/20 bg-white/5 text-white focus:ring-white/30 cursor-pointer accent-white"
                    />
                    <span className="text-xs sm:text-sm text-white/60 leading-relaxed select-none">
                        {t('consentBefore')}{' '}
                        <LegalSheet
                            type="privacy"
                            triggerText={t('consentLink')}
                            triggerClassName="text-white underline underline-offset-2 hover:text-white/80 inline font-medium"
                        />{' '}
                        {t('consentAfter')}
                    </span>
                </label>
            </div>

            {/* Submit Button */}
            <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 rounded-xl bg-white text-black font-bold text-base hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-white/10"
            >
                {loading ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{t('submitting')}</span>
                    </>
                ) : (
                    <span>{t('submitButton')}</span>
                )}
            </button>
        </form>
    )
}
