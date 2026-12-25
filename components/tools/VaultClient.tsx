'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { useLocale, useTranslations } from 'next-intl'
import { AlertTriangle, CheckCircle2, ChevronRight, Info, Vault } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { createClient } from '@/utils/supabase/client'
import { getAuditHistory, type FinancialAuditRecord } from '@/lib/tools/lobby'
import { getToolMeta } from '@/lib/tools/catalog'
import { asLang, pageUrl, SITE_URL } from '@/lib/seo'

const LEVEL = {
    danger: { icon: AlertTriangle, color: 'text-red-400' },
    warning: { icon: Info, color: 'text-amber-400' },
    success: { icon: CheckCircle2, color: 'text-emerald-400' },
    info: { icon: Info, color: 'text-neutral-400' },
}
type Level = keyof typeof LEVEL

export default function VaultClient() {
    const t = useTranslations('Vault')
    const lang = asLang(useLocale())
    const [supabase] = useState(() => createClient())
    const [user, setUser] = useState<User | null>(null)
    const [history, setHistory] = useState<FinancialAuditRecord[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true
        const load = async () => {
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user) {
                const records = await getAuditHistory(supabase, session.user.id, 50)
                if (active) { setUser(session.user); setHistory(records) }
            }
            if (active) setLoading(false)
        }
        load().catch(() => { if (active) setLoading(false) })
        return () => { active = false }
    }, [supabase])

    if (loading) {
        return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-4 border-white/10 border-t-white rounded-full animate-spin" /></div>
    }

    const button = 'inline-block px-6 py-3 bg-white text-black text-sm font-semibold rounded-xl hover:bg-neutral-200 transition-colors'

    if (!user) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
                <Vault className="w-12 h-12 text-neutral-500 mb-5" aria-hidden="true" />
                <h1 className="text-2xl font-bold text-white mb-2">{t('lockedTitle')}</h1>
                <p className="text-neutral-400 mb-6 max-w-sm">{t('lockedText')}</p>
                <Link href="/" className={button}>{t('backToTools')}</Link>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto px-5 sm:px-6 pt-10 pb-24">
            <h1 className="text-3xl font-bold tracking-tight text-white">{t('title')}</h1>
            <p className="mt-2 text-sm text-neutral-400">{user.email}</p>

            <section className="mt-10">
                <h2 className="text-lg font-semibold text-white mb-4">{t('history')}</h2>
                {history.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 p-10 text-center">
                        <p className="font-semibold text-white">{t('emptyTitle')}</p>
                        <p className="mt-1 mb-6 text-sm text-neutral-400">{t('emptyText')}</p>
                        <Link href="/" className={button}>{t('discover')}</Link>
                    </div>
                ) : (
                    <ul className="divide-y divide-white/10 border-y border-white/10">
                        {history.map((audit) => {
                            const level: Level = audit.severity_level in LEVEL ? (audit.severity_level as Level) : 'info'
                            const Icon = LEVEL[level].icon
                            const query = new URLSearchParams(audit.inputs ?? {}).toString()
                            return (
                                <li key={audit.id}>
                                    <Link href={`/tools/${audit.tool_slug}${query ? `?${query}` : ''}`} className="group flex items-center gap-4 py-4 hover:bg-white/[0.03] transition-colors">
                                        <Icon className={`w-5 h-5 shrink-0 ${LEVEL[level].color}`} aria-hidden="true" />
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-medium text-white">{getToolMeta(audit.tool_slug)?.title[lang] ?? audit.tool_slug}</span>
                                            <span className="block text-sm text-neutral-400 truncate">
                                                <span className={LEVEL[level].color}>{t(level)}</span>{audit.insight_title ? `: ${audit.insight_title}` : ''}
                                            </span>
                                        </span>
                                        <span className="hidden sm:block text-sm text-neutral-500">{new Date(audit.created_at).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                        <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-white" aria-hidden="true" />
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>

            <section className="mt-14 rounded-2xl border border-white/10 bg-[#0A0A0A] p-7">
                <p className="text-xs text-amber-400">{t('devBadge')}</p>
                <h2 className="mt-1 text-lg font-semibold text-white">{t('devTitle')}</h2>
                <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{t('devText')}</p>
                <a href={`${pageUrl(SITE_URL, lang)}#waitlist`} className="mt-4 inline-block text-sm font-semibold text-white underline underline-offset-4">{t('devCta')}</a>
            </section>
        </div>
    )
}
