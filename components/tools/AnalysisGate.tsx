'use client'

import { useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { useTranslations } from 'next-intl'
import { Loader2, Lock } from 'lucide-react'

interface Props {
    supabase: SupabaseClient
    slug: string
    lockedLabels: string[]
}

const CODE_LENGTH = 8

/** Giriş yapmamış ziyaretçiye analiz kartının yerine gösterilir */
export default function AnalysisGate({ supabase, slug, lockedLabels }: Props) {
    const t = useTranslations('Calculator')
    const [mode, setMode] = useState<'idle' | 'google' | 'email' | 'code'>('idle')
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')

    const google = async () => {
        setBusy(true); setError('')
        const next = window.location.pathname + window.location.search
        const { data, error: err } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`, skipBrowserRedirect: true },
        })
        setBusy(false)
        if (err || !data?.url) return
        // Açılır pencere engellenirse aynı sekmede devam et
        if (window.open(data.url, '_blank')) setMode('google')
        else window.location.href = data.url
    }

    const sendCode = async (e: React.FormEvent) => {
        e.preventDefault()
        setBusy(true); setError('')
        const { error: err } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true, data: { source: 'tools', tool_used: slug } } })
        setBusy(false)
        if (err) setError(t('sendError'))
        else setMode('code')
    }

    const verify = async (e: React.FormEvent) => {
        e.preventDefault()
        if (code.length < CODE_LENGTH) return
        setBusy(true); setError('')
        // Başarılı olunca oturum dinleyicisi kartı açar
        const { error: err } = await supabase.auth.verifyOtp({ email: email.trim(), token: code, type: 'email' })
        setBusy(false)
        if (err) setError(t('invalidCode'))
    }

    const field = 'min-w-0 flex-1 px-4 py-3 rounded-xl border border-white/15 bg-black/40 text-white placeholder:text-neutral-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-white/40'
    const submit = 'px-5 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 disabled:opacity-50 transition-colors'

    return (
        <section className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-6 sm:p-8">
            <h2 className="text-lg font-semibold text-white">{t('lockedTitle')}</h2>
            <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{t('lockedText')}</p>
            <ul className="mt-5 space-y-2.5">
                {[t('lockedItem'), ...lockedLabels].map((label) => (
                    <li key={label} className="flex items-start gap-3 text-sm text-neutral-300">
                        <Lock className="w-4 h-4 mt-0.5 shrink-0 text-neutral-500" aria-hidden="true" />
                        {label}
                    </li>
                ))}
            </ul>

            <div className="mt-6 max-w-md space-y-3">
                {mode !== 'code' && (
                    <button type="button" onClick={google} disabled={busy} className="w-full flex items-center justify-center gap-3 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 disabled:opacity-50 transition-colors">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                        {t('googleLogin')}
                    </button>
                )}
                {mode === 'google' && <p className="text-sm text-neutral-300" role="status">{t('waitingTab')}</p>}
                {(mode === 'idle' || mode === 'google') && (
                    <button type="button" onClick={() => setMode('email')} className="w-full py-3 rounded-xl border border-white/15 text-white text-sm font-semibold hover:bg-white/5 transition-colors">{t('emailLogin')}</button>
                )}
                {mode === 'email' && (
                    <form onSubmit={sendCode} className="flex gap-2">
                        <input type="email" required autoFocus autoComplete="email" aria-label={t('emailLabel')} placeholder={t('emailPlaceholder')} value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
                        <button type="submit" disabled={busy || !email} className={submit}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t('send')}</button>
                    </form>
                )}
                {mode === 'code' && (
                    <>
                        <p className="text-sm text-neutral-300" role="status">{t('otpSent', { email })}</p>
                        <form onSubmit={verify} className="flex gap-2">
                            <input inputMode="numeric" autoFocus autoComplete="one-time-code" maxLength={CODE_LENGTH} aria-label={t('codeLabel')} placeholder="00000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className={`${field} tracking-[0.25em] tabular-nums`} />
                            <button type="submit" disabled={busy || code.length < CODE_LENGTH} className={submit}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : t('verify')}</button>
                        </form>
                        <button type="button" onClick={() => { setMode('email'); setCode(''); setError('') }} className="text-sm text-neutral-400 underline underline-offset-4 hover:text-white">{t('useOtherEmail')}</button>
                    </>
                )}
                {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
                <p className="text-xs text-neutral-500">{t('freeNote')}</p>
            </div>
        </section>
    )
}
