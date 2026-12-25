'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { useLocale, useTranslations } from 'next-intl'
import { AlertTriangle, Check, CheckCircle2, ChevronDown, Copy, Download, Info, Loader2, RotateCcw, Vault } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { saveCalculation } from '@/lib/tools/calculations'
import { saveFinancialAudit } from '@/lib/tools/lobby'
import { getToolLogic } from '@/lib/tools/logic'
import { clamp, defaultValues, displayNumber, formatResult, parseNumber, toCtx, type Values } from '@/lib/tools/format'
import type { InsightLevel, Lang, ToolInput, ToolResult } from '@/lib/tools/types'
import AnalysisGate from './AnalysisGate'
import CalculationHistory from './CalculationHistory'

const LEVEL: Record<InsightLevel, { icon: typeof Info; text: string; box: string }> = {
    danger: { icon: AlertTriangle, text: 'text-red-400', box: 'border-red-500/30' },
    warning: { icon: Info, text: 'text-amber-400', box: 'border-amber-500/30' },
    success: { icon: CheckCircle2, text: 'text-emerald-400', box: 'border-emerald-500/30' },
}

const isNumeric = (i: ToolInput) => i.type !== 'text' && i.type !== 'select'

export default function CalculatorEngine({ slug, title }: { slug: string; title: string }) {
    const logic = getToolLogic(slug)!
    const lang = useLocale() as Lang
    const t = useTranslations('Calculator')
    const [supabase] = useState(() => createClient())
    const [user, setUser] = useState<User | null>(null)

    const defaults = useMemo(() => defaultValues(logic), [logic])
    const toDrafts = (v: Values): Values =>
        Object.fromEntries(logic.inputs.map((i) => [i.id, isNumeric(i) ? displayNumber(Number(v[i.id]) || 0, lang) : v[i.id] ?? '']))

    // values: hesaba giden ham değerler. drafts: kutuda kullanıcının yazdığı hali.
    const [values, setValues] = useState<Values>(defaults)
    const [drafts, setDrafts] = useState<Values>(() => toDrafts(defaults))
    const [save, setSave] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
    const [pdf, setPdf] = useState<'idle' | 'busy' | 'error'>('idle')
    const [copied, setCopied] = useState(false)
    const [historyKey, setHistoryKey] = useState(0)
    const resultsRef = useRef<HTMLDivElement>(null)

    const apply = (partial: Values) => {
        const next = { ...defaults }
        for (const i of logic.inputs) {
            const raw = partial[i.id]
            // Eski kayıtlarda boş alan "varsayılanı kullan" demekti
            if (raw === undefined || raw === '') continue
            next[i.id] = isNumeric(i) ? String(clamp(Number(raw) || 0, i)) : String(raw)
        }
        setValues(next); setDrafts(toDrafts(next)); setSave('idle')
    }

    useEffect(() => {
        const q = new URLSearchParams(window.location.search)
        const fromUrl = Object.fromEntries(logic.inputs.filter((i) => q.has(i.id)).map((i) => [i.id, q.get(i.id)!]))
        if (Object.keys(fromUrl).length) apply(fromUrl)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug])

    useEffect(() => {
        const check = () => supabase.auth.getUser().then(({ data }) => { if (data.user) setUser(data.user) })
        check()
        // Google girişi başka sekmede tamamlanır
        const onVisible = () => { if (document.visibilityState === 'visible') check() }
        document.addEventListener('visibilitychange', onVisible)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
        return () => { document.removeEventListener('visibilitychange', onVisible); subscription.unsubscribe() }
    }, [supabase])

    const change = (input: ToolInput, text: string) => {
        setDrafts((d) => ({ ...d, [input.id]: text }))
        setValues((v) => ({ ...v, [input.id]: isNumeric(input) ? String(clamp(parseNumber(text, lang), input)) : text }))
        setSave('idle')
    }
    const tidy = (input: ToolInput) => {
        if (isNumeric(input)) setDrafts((d) => ({ ...d, [input.id]: displayNumber(Number(values[input.id]) || 0, lang) }))
    }

    const { results, insight } = useMemo(() => {
        const ctx = toCtx(logic, values, lang)
        return { results: Object.fromEntries(logic.results.map((r) => [r.id, r.formula(ctx)])), insight: logic.insight?.(ctx) ?? null }
    }, [logic, values, lang])

    const show = (r: ToolResult) => formatResult(results[r.id], r, lang, logic.currency)
    const tone = (r: ToolResult) => {
        const v = results[r.id]
        if (!r.sentiment || typeof v !== 'number') return 'text-white'
        return { positive: 'text-emerald-400', negative: 'text-red-400', neutral: 'text-amber-400' }[r.sentiment(v)]
    }

    const primary = logic.results.find((r) => r.primary) ?? logic.results[0]
    const visible = logic.results.filter((r) => !r.isLocked && r !== primary)
    const locked = logic.results.filter((r) => r.isLocked)
    const gated = Boolean(insight) || locked.length > 0

    const saveResult = async () => {
        if (!user || save === 'busy' || save === 'done') return
        setSave('busy')
        try {
            if (insight) await saveFinancialAudit(supabase, user.id, slug, values, insight.level, insight.title)
            // Araç geçmişi yardımcı bir kayıttır; yazılamazsa kasa kaydı yine geçerli
            await saveCalculation(supabase, slug, values, results as Record<string, number>).catch(() => { })
            setSave('done'); setHistoryKey((k) => k + 1)
        } catch { setSave('error') }
    }

    const downloadPdf = async () => {
        setPdf('busy')
        try {
            const { generateReport } = await import('@/lib/tools/generateReport')
            await generateReport({ logic, title, values, results, insight, lang })
            setPdf('idle')
        } catch { setPdf('error') }
    }

    const copy = async () => {
        await navigator.clipboard.writeText(String(results[primary.id] ?? ''))
        setCopied(true); setTimeout(() => setCopied(false), 2000)
    }

    const level = insight ? LEVEL[insight.level] : null
    const symbol = (i: ToolInput) => ((i.currency ?? logic.currency) === 'USD' ? '$' : '₺')
    const field = 'w-full py-2.5 rounded-xl border border-white/15 bg-black/30 text-white text-base sm:text-sm tabular-nums focus:outline-none focus:border-white/40 focus:ring-2 focus:ring-white/20 transition-colors'

    return (
        <div className="grid gap-6 lg:gap-8 lg:grid-cols-5 items-start">
            {/* ─── Girdiler ─── */}
            <form className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#0A0A0A] p-5 sm:p-7" onSubmit={(e) => { e.preventDefault(); resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold text-white">{t('enterData')}</h2>
                    <button type="button" onClick={() => apply({})} className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors">
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />{t('reset')}
                    </button>
                </div>
                <p className="mt-1.5 mb-6 text-xs text-neutral-400 leading-relaxed">{t('exampleNote')}</p>
                <div className="space-y-5">
                    {logic.inputs.map((input) => {
                        const id = `f-${input.id}`
                        const hint = input.hint ? `${id}-hint` : undefined
                        return (
                            <div key={input.id}>
                                <label htmlFor={id} className="block text-sm text-neutral-200 mb-1.5">{input.label[lang]}</label>
                                <div className="relative">
                                    {input.type === 'select' ? (
                                        <>
                                            <select id={id} aria-describedby={hint} value={values[input.id]} onChange={(e) => change(input, e.target.value)} className={`${field} appearance-none pl-3.5 pr-10 truncate`}>
                                                {input.options!.map((o) => <option key={o.value} value={o.value} className="bg-neutral-900">{o.label[lang]}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 pointer-events-none" aria-hidden="true" />
                                        </>
                                    ) : (
                                        <>
                                            {input.type === 'currency' && <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500 pointer-events-none" aria-hidden="true">{symbol(input)}</span>}
                                            <input
                                                id={id} type="text" inputMode={input.type === 'text' ? undefined : 'decimal'} autoComplete="off" spellCheck={false} aria-describedby={hint}
                                                value={drafts[input.id]} onChange={(e) => change(input, e.target.value)} onFocus={(e) => { if (isNumeric(input)) e.target.select() }} onBlur={() => tidy(input)}
                                                className={`${field} ${input.type === 'currency' ? 'pl-8 pr-3.5' : input.type === 'percent' ? 'pl-3.5 pr-9' : 'px-3.5'}`}
                                            />
                                            {input.type === 'percent' && <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500 pointer-events-none" aria-hidden="true">%</span>}
                                        </>
                                    )}
                                </div>
                                {input.hint && <p id={hint} className="mt-1.5 text-xs text-neutral-500 leading-relaxed">{input.hint[lang]}</p>}
                            </div>
                        )
                    })}
                </div>
                <button type="submit" className="lg:hidden mt-7 w-full py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 transition-colors">{t('seeResults')}</button>
            </form>

            {/* ─── Sonuçlar ─── */}
            <div ref={resultsRef} className="lg:col-span-3 space-y-6 scroll-mt-24 min-w-0">
                <section className="rounded-2xl border border-white/10 bg-[#0A0A0A] p-5 sm:p-7">
                    <h2 className="sr-only">{t('results')}</h2>
                    <div aria-live="polite">
                        <p className="text-sm text-neutral-300">{primary.label[lang]}</p>
                        <p className={`mt-1 font-semibold tracking-tight break-words ${primary.copyable ? 'text-lg sm:text-xl break-all' : primary.type === 'text' ? 'text-2xl sm:text-3xl' : 'text-4xl sm:text-5xl tabular-nums'} ${tone(primary)}`}>{show(primary)}</p>
                        {primary.description && <p className="mt-2 text-sm text-neutral-400">{primary.description[lang]}</p>}
                    </div>
                    {primary.copyable && (
                        <button type="button" onClick={copy} disabled={!results[primary.id]} className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 disabled:opacity-50 transition-colors">
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}{copied ? t('copied') : t('copy')}
                        </button>
                    )}
                    <dl className="mt-6 divide-y divide-white/10 border-t border-white/10">
                        {visible.map((r) => <Row key={r.id} label={r.label[lang]} note={r.description?.[lang]} value={show(r)} tone={tone(r)} text={r.type === 'text'} />)}
                    </dl>
                </section>

                {gated && !user && <AnalysisGate supabase={supabase} slug={slug} lockedLabels={locked.map((r) => r.label[lang])} />}

                {gated && user && (
                    <section className={`rounded-2xl border bg-[#0A0A0A] p-5 sm:p-7 ${level?.box ?? 'border-white/10'}`}>
                        {insight && level && (
                            <>
                                <div className="flex items-start gap-3">
                                    <level.icon className={`w-6 h-6 shrink-0 mt-0.5 ${level.text}`} aria-hidden="true" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-neutral-400">{t('analysisLabel')}</p>
                                        <h2 className="text-xl font-semibold text-white">{insight.title}</h2>
                                    </div>
                                </div>
                                <p className={`mt-4 text-3xl font-semibold tabular-nums ${level.text}`}>{insight.value}</p>
                                <p className="mt-3 text-sm text-neutral-300 leading-relaxed">{insight.message}</p>
                                <h3 className="mt-5 text-sm font-semibold text-white">{t('recommendation')}</h3>
                                <p className="mt-1 text-sm text-neutral-300 leading-relaxed">{insight.recommendation}</p>
                            </>
                        )}
                        {locked.length > 0 && (
                            <dl className="mt-6 divide-y divide-white/10 border-t border-white/10">
                                {locked.map((r) => <Row key={r.id} label={r.label[lang]} note={r.description?.[lang]} value={show(r)} tone={tone(r)} text={r.type === 'text'} />)}
                            </dl>
                        )}
                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <button type="button" onClick={saveResult} disabled={save === 'busy' || save === 'done'} className="flex items-center justify-center gap-2 py-3 rounded-xl bg-white text-black text-sm font-semibold hover:bg-neutral-200 disabled:opacity-60 transition-colors">
                                {save === 'busy' ? <Loader2 className="w-4 h-4 animate-spin" /> : save === 'done' ? <Check className="w-4 h-4" /> : <Vault className="w-4 h-4" />}
                                {save === 'busy' ? t('saving') : save === 'done' ? t('savedToVault') : t('saveToVault')}
                            </button>
                            <button type="button" onClick={downloadPdf} disabled={pdf === 'busy'} className="flex items-center justify-center gap-2 py-3 rounded-xl border border-white/15 text-white text-sm font-semibold hover:bg-white/5 disabled:opacity-60 transition-colors">
                                {pdf === 'busy' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                                {pdf === 'busy' ? t('preparing') : t('downloadPdf')}
                            </button>
                        </div>
                        {save === 'error' && <p className="mt-3 text-sm text-red-400" role="alert">{t('saveError')}</p>}
                        {pdf === 'error' && <p className="mt-3 text-sm text-red-400" role="alert">{t('pdfError')}</p>}
                    </section>
                )}

                {user && (
                    <CalculationHistory
                        supabase={supabase} toolName={slug} refreshKey={historyKey}
                        onLoad={(inputs) => apply(inputs)}
                        formatSummary={(r) => `${primary.label[lang]}: ${formatResult(r?.[primary.id], primary, lang, logic.currency)}`}
                    />
                )}
            </div>
        </div>
    )
}

function Row({ label, note, value, tone, text }: { label: string; note?: string; value: string; tone: string; text?: boolean }) {
    return (
        <div className={`py-3.5 ${text ? '' : 'flex items-baseline justify-between gap-4'}`}>
            <dt className="text-sm text-neutral-300">
                {label}
                {note && <span className="block mt-0.5 text-xs text-neutral-500">{note}</span>}
            </dt>
            <dd className={text ? 'mt-1 text-sm text-white' : `text-lg font-semibold tabular-nums whitespace-nowrap ${tone}`}>{value}</dd>
        </div>
    )
}
