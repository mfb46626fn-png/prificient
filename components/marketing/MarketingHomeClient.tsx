'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
    ArrowRight,
    ArrowUpRight,
    Clock,
    Calculator,
    BarChart3,
    TrendingDown,
    Layers,
    Shield,
    Sparkles,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'
import WaitlistForm from '@/components/marketing/WaitlistForm'
import { analyticsEvents } from '@/lib/analytics'

export default function MarketingHomeClient() {
    const t = useTranslations('MarketingHome')
    const lang = asLang(useLocale())
    const toolsUrl = (path = '') => pageUrl(TOOLS_URL, lang, path)
    const [heroEmail, setHeroEmail] = useState('')
    const [waitlistEmail, setWaitlistEmail] = useState('')

    const handleHeroSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        analyticsEvents.navClick('hero_email_submit')
        setWaitlistEmail(heroEmail.trim())
        const formElement = document.getElementById('waitlist-form')
        if (formElement) {
            formElement.scrollIntoView({ behavior: 'smooth' })
            setTimeout(() => document.getElementById('waitlist-email')?.focus({ preventScroll: true }), 350)
        }
    }

    const handleToolClick = (toolName: string, url: string) => {
        analyticsEvents.toolsClick(toolName, url)
    }

    return (
        <div className="w-full relative overflow-x-hidden">
            {/* ═══════════════════════════════════════════ */}
            {/* 1. HERO SECTION */}
            {/* ═══════════════════════════════════════════ */}
            <section className="relative min-h-[90svh] flex items-center justify-center px-6 pt-28 pb-20">
                {/* Subtle Ambient Background Gradients */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] sm:w-[750px] h-[550px] sm:h-[750px] bg-gradient-radial from-neutral-800/40 via-transparent to-transparent rounded-full blur-3xl opacity-60" />
                    <div className="absolute top-12 right-10 w-[300px] h-[300px] bg-gradient-radial from-white/[0.04] via-transparent to-transparent rounded-full blur-2xl" />
                </div>

                <div className="relative z-10 max-w-4xl mx-auto text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    >
                        {/* Status Badge */}
                        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/10 bg-white/[0.04] mb-8 backdrop-blur-md">
                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                            <span className="text-xs font-semibold text-neutral-300 tracking-wider uppercase">
                                {t('hero.badge')}
                            </span>
                        </div>

                        {/* Main Headline */}
                        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-7 text-white">
                            {t('hero.headline')}
                        </h1>

                        {/* 2-Sentence Honest Context */}
                        <p className="text-base sm:text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed mb-10 font-normal">
                            {t('hero.description')}
                        </p>

                        {/* Primary & Secondary Action Block */}
                        <div className="max-w-xl mx-auto mb-8">
                            <form
                                onSubmit={handleHeroSubmit}
                                className="flex flex-col sm:flex-row items-stretch justify-center gap-3 bg-[#0d0d0d] p-2 rounded-2xl sm:rounded-full border border-white/10 shadow-2xl focus-within:border-white/25 transition-all"
                            >
                                <label htmlFor="hero-email-input" className="sr-only">
                                    {t('hero.emailPlaceholder')}
                                </label>
                                <input
                                    id="hero-email-input"
                                    type="email"
                                    value={heroEmail}
                                    onChange={(e) => setHeroEmail(e.target.value)}
                                    placeholder={t('hero.emailPlaceholder')}
                                    className="flex-1 px-5 py-3.5 bg-transparent text-white placeholder:text-neutral-500 focus:outline-none text-sm sm:text-base rounded-full"
                                />
                                <button
                                    type="submit"
                                    className="px-7 py-3.5 rounded-xl sm:rounded-full bg-white text-black text-sm sm:text-base font-bold hover:bg-neutral-200 transition-all flex items-center justify-center gap-2 flex-shrink-0 shadow-md"
                                >
                                    <span>{t('hero.ctaPrimary')}</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </form>
                        </div>

                        {/* Secondary Link to Free Tools */}
                        <div className="flex items-center justify-center">
                            <a
                                href={toolsUrl()}
                                onClick={() => handleToolClick('hero_secondary_tools', 'https://tools.prificient.com')}
                                className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors group px-4 py-2 rounded-full border border-white/5 hover:border-white/15 bg-white/[0.02]"
                            >
                                <Calculator className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
                                <span>{t('hero.ctaSecondary')}</span>
                                <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-white transition-colors" />
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════ */}
            {/* 2. "NEDEN GEREKLİ?" BÖLÜMÜ */}
            {/* ═══════════════════════════════════════════ */}
            <section id="why" className="relative py-24 px-6 border-t border-white/5 bg-black">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16 max-w-2xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
                            <Shield className="w-3.5 h-3.5 text-neutral-400" />
                            <span>{t('why.badge')}</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                            {t('why.headline')}
                        </h2>
                        <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                            {t('why.description')}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                        {/* Card 1: Brüt Ciro Tuzağı */}
                        <div className="p-8 rounded-2xl border border-white/10 bg-[#0a0a0a] flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 text-neutral-300">
                                    <TrendingDown className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">
                                    {t('why.card1.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed">
                                    {t('why.card1.description')}
                                </p>
                            </div>
                        </div>

                        {/* Card 2: ROAS Yanılgısı */}
                        <div className="p-8 rounded-2xl border border-white/10 bg-[#0a0a0a] flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 text-neutral-300">
                                    <BarChart3 className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">
                                    {t('why.card2.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed">
                                    {t('why.card2.description')}
                                </p>
                            </div>
                        </div>

                        {/* Card 3: Sessiz Kan Kaybı */}
                        <div className="p-8 rounded-2xl border border-white/10 bg-[#0a0a0a] flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 text-neutral-300">
                                    <Layers className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">
                                    {t('why.card3.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed">
                                    {t('why.card3.description')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════ */}
            {/* 3. YOL HARİTASI (PLANLANAN ÖZELLİKLER) */}
            {/* ═══════════════════════════════════════════ */}
            <section id="roadmap" className="relative py-24 px-6 border-t border-white/5 bg-[#050505]">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-16 max-w-2xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
                            <Clock className="w-3.5 h-3.5 text-neutral-400" />
                            <span>{t('roadmap.badge')}</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                            {t('roadmap.headline')}
                        </h2>
                        <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                            {t('roadmap.description')}
                        </p>
                    </div>

                    {/* Planned Integrations Grid */}
                    <div className="max-w-4xl mx-auto">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                            {[
                                { name: 'Shopify', desc: t('roadmap.platformDesc.store') },
                                { name: 'Trendyol', desc: t('roadmap.platformDesc.marketplace') },
                                { name: 'Hepsiburada', desc: t('roadmap.platformDesc.marketplace') },
                                { name: 'Amazon', desc: t('roadmap.platformDesc.amazon') },
                                { name: 'Etsy', desc: t('roadmap.platformDesc.global') },
                            ].map((platform) => (
                                <div
                                    key={platform.name}
                                    className="p-5 rounded-2xl border border-white/10 bg-[#0a0a0a] flex flex-col justify-between items-center text-center relative group hover:border-white/20 transition-all"
                                >
                                    <div className="w-full flex justify-end mb-3">
                                        <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-white/5 text-neutral-400 border border-white/10">
                                            {t('roadmap.statusPlanned')}
                                        </span>
                                    </div>
                                    <div className="my-2">
                                        <div className="text-base sm:text-lg font-bold text-white mb-1">
                                            {platform.name}
                                        </div>
                                        <div className="text-xs text-neutral-500">
                                            {platform.desc}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-center text-xs text-neutral-500 mt-6">
                            {t('roadmap.note')}
                        </p>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════ */}
            {/* 4. "ŞİMDİ NE KULLANABİLİRSİNİZ?" (TOOLS) */}
            {/* ═══════════════════════════════════════════ */}
            <section id="tools" className="relative py-24 px-6 border-t border-white/5 bg-black">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
                                <Sparkles className="w-3.5 h-3.5 text-neutral-400" />
                                <span>{t('toolsSection.badge')}</span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                                {t('toolsSection.headline')}
                            </h2>
                            <p className="text-sm sm:text-base text-neutral-400 leading-relaxed">
                                {t('toolsSection.description')}
                            </p>
                        </div>
                        <a
                            href={toolsUrl()}
                            onClick={() => handleToolClick('tools_section_all', 'https://tools.prificient.com')}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-neutral-300 transition-colors group flex-shrink-0"
                        >
                            <span>{t('toolsSection.viewAll')}</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </a>
                    </div>

                    {/* 4 Featured Tool Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Tool 1: Trendyol Net Kâr ve Kargo Hesaplayıcı */}
                        <a
                            href={toolsUrl('/tools/trendyol-profit-calculator')}
                            onClick={() => handleToolClick('trendyol_calculator', 'https://tools.prificient.com/tools/trendyol-profit-calculator')}
                            className="p-7 rounded-2xl border border-white/10 bg-[#0a0a0a] hover:bg-white/[0.03] hover:border-white/20 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300">
                                        {t('toolsSection.tags.t1')}
                                    </span>
                                    <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white transition-colors">
                                    {t('toolsSection.tool1.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                                    {t('toolsSection.tool1.description')}
                                </p>
                            </div>
                            <span className="text-xs font-semibold text-neutral-300 group-hover:text-white inline-flex items-center gap-1.5">
                                {t('toolsSection.calculate')} &rarr;
                            </span>
                        </a>

                        {/* Tool 2: Gerçek Kâr Simülatörü */}
                        <a
                            href={toolsUrl('/tools/profit-simulator')}
                            onClick={() => handleToolClick('profit_simulator', 'https://tools.prificient.com/tools/profit-simulator')}
                            className="p-7 rounded-2xl border border-white/10 bg-[#0a0a0a] hover:bg-white/[0.03] hover:border-white/20 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300">
                                        {t('toolsSection.tags.t2')}
                                    </span>
                                    <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white transition-colors">
                                    {t('toolsSection.tool2.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                                    {t('toolsSection.tool2.description')}
                                </p>
                            </div>
                            <span className="text-xs font-semibold text-neutral-300 group-hover:text-white inline-flex items-center gap-1.5">
                                {t('toolsSection.calculate')} &rarr;
                            </span>
                        </a>

                        {/* Tool 3: ROAS Hesaplayıcı */}
                        <a
                            href={toolsUrl('/tools/roas-calculator')}
                            onClick={() => handleToolClick('roas_calculator', 'https://tools.prificient.com/tools/roas-calculator')}
                            className="p-7 rounded-2xl border border-white/10 bg-[#0a0a0a] hover:bg-white/[0.03] hover:border-white/20 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300">
                                        {t('toolsSection.tags.t3')}
                                    </span>
                                    <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white transition-colors">
                                    {t('toolsSection.tool3.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                                    {t('toolsSection.tool3.description')}
                                </p>
                            </div>
                            <span className="text-xs font-semibold text-neutral-300 group-hover:text-white inline-flex items-center gap-1.5">
                                {t('toolsSection.calculate')} &rarr;
                            </span>
                        </a>

                        {/* Tool 4: Break-Even ROAS */}
                        <a
                            href={toolsUrl('/tools/break-even-roas')}
                            onClick={() => handleToolClick('break_even_roas', 'https://tools.prificient.com/tools/break-even-roas')}
                            className="p-7 rounded-2xl border border-white/10 bg-[#0a0a0a] hover:bg-white/[0.03] hover:border-white/20 transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-300">
                                        {t('toolsSection.tags.t4')}
                                    </span>
                                    <ArrowUpRight className="w-4 h-4 text-neutral-500 group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white transition-colors">
                                    {t('toolsSection.tool4.title')}
                                </h3>
                                <p className="text-neutral-400 text-sm leading-relaxed mb-6">
                                    {t('toolsSection.tool4.description')}
                                </p>
                            </div>
                            <span className="text-xs font-semibold text-neutral-300 group-hover:text-white inline-flex items-center gap-1.5">
                                {t('toolsSection.calculate')} &rarr;
                            </span>
                        </a>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════════════════ */}
            {/* 5. BEKLEME LİSTESİ FORMU BÖLÜMÜ */}
            {/* ═══════════════════════════════════════════ */}
            <section id="waitlist" className="relative py-28 px-6 border-t border-white/5 bg-[#050505]">
                {/* Background Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-radial from-neutral-800/20 via-transparent to-transparent rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 max-w-2xl mx-auto">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-4">
                            <span>{t('waitlist.badge')}</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mb-4">
                            {t('waitlist.title')}
                        </h2>
                        <p className="text-sm sm:text-base text-neutral-400 leading-relaxed max-w-lg mx-auto">
                            {t('waitlist.description')}
                        </p>
                    </div>

                    <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl">
                        <WaitlistForm id="waitlist-form" initialEmail={waitlistEmail} />
                    </div>
                </div>
            </section>
        </div>
    )
}
