'use client'

import Image from 'next/image'
import Link from 'next/link'
import { LegalSheet } from '@/components/legal/LegalSheet'
import { useLocale, useTranslations } from 'next-intl'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'
import { analyticsEvents } from '@/lib/analytics'

export default function GlobalFooter() {
    const t = useTranslations('GlobalFooter')

    const lang = asLang(useLocale())
    const toolsUrl = (path = '') => pageUrl(TOOLS_URL, lang, path)

    const handleToolClick = (toolName: string, url: string) => {
        analyticsEvents.toolsClick(`footer_${toolName}`, url)
    }

    return (
        <footer className="py-20 px-6 border-t border-white/5 bg-[#050505]">
            <div className="max-w-7xl mx-auto flex flex-col items-center sm:items-start text-center sm:text-left">
                <div className="mb-14">
                    <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2 tracking-tight">
                        {t('headline')}
                    </h3>
                    <p className="text-white/40 text-sm max-w-xl">
                        {t('subline')}
                    </p>
                </div>

                <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-12 sm:gap-8 mb-20 border-b border-white/5 pb-16">
                    {/* Column 1: Tools */}
                    <div className="flex flex-col gap-3">
                        <span className="text-white/80 font-semibold mb-2">{t('categories.tools')}</span>
                        <a
                            href={toolsUrl('/tools/trendyol-profit-calculator')}
                            onClick={() => handleToolClick('trendyol', 'https://tools.prificient.com/tools/trendyol-profit-calculator')}
                            className="text-white/50 hover:text-white transition-colors text-sm"
                        >
                            {t('links.trendyol')}
                        </a>
                        <a
                            href={toolsUrl('/tools/profit-simulator')}
                            onClick={() => handleToolClick('profit_simulator', 'https://tools.prificient.com/tools/profit-simulator')}
                            className="text-white/50 hover:text-white transition-colors text-sm"
                        >
                            {t('links.profit')}
                        </a>
                        <a
                            href={toolsUrl('/tools/roas-calculator')}
                            onClick={() => handleToolClick('roas', 'https://tools.prificient.com/tools/roas-calculator')}
                            className="text-white/50 hover:text-white transition-colors text-sm"
                        >
                            {t('links.roas')}
                        </a>
                        <a
                            href={toolsUrl('/tools/break-even-roas')}
                            onClick={() => handleToolClick('break_even_roas', 'https://tools.prificient.com/tools/break-even-roas')}
                            className="text-white/50 hover:text-white transition-colors text-sm"
                        >
                            {t('links.breakEven')}
                        </a>
                        <a
                            href={toolsUrl()}
                            onClick={() => handleToolClick('all_tools', 'https://tools.prificient.com')}
                            className="text-white hover:text-neutral-300 font-semibold transition-colors mt-2 text-sm inline-flex items-center gap-1"
                        >
                            <span>{t('links.allTools')}</span>
                        </a>
                    </div>

                    {/* Column 2: Prificient */}
                    <div className="flex flex-col gap-3">
                        <span className="text-white/80 font-semibold mb-2">{t('categories.prificient')}</span>
                        <a href="#why" className="text-white/50 hover:text-white transition-colors text-sm">{t('links.why')}</a>
                        <a href="#roadmap" className="text-white/50 hover:text-white transition-colors text-sm">{t('links.roadmap')}</a>
                        <a href="#waitlist-form" className="text-white/50 hover:text-white transition-colors text-sm">{t('links.waitlist')}</a>
                        <a href="mailto:destek@prificient.com" className="text-white/50 hover:text-white transition-colors text-sm">
                            {t('links.contact')}
                        </a>
                    </div>

                    {/* Column 3: Legal */}
                    <div className="flex flex-col gap-3">
                        <span className="text-white/80 font-semibold mb-2">{t('categories.legal')}</span>
                        <LegalSheet type="privacy" triggerText={t('links.privacy')} triggerClassName="text-white/50 hover:text-white transition-colors text-left text-sm" />
                        <LegalSheet type="terms" triggerText={t('links.terms')} triggerClassName="text-white/50 hover:text-white transition-colors text-left text-sm" />
                        <LegalSheet type="cookie" triggerText={t('links.cookie')} triggerClassName="text-white/50 hover:text-white transition-colors text-left text-sm" />
                    </div>
                </div>

                <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                            <Image
                                src="/logo.png"
                                alt="Prificient"
                                width={20}
                                height={20}
                                className="object-contain"
                            />
                        </div>
                        <span className="text-sm text-white/30 font-medium">
                            © {new Date().getFullYear()} Prificient. {t('rights')}
                        </span>
                    </div>

                    {/* We Cahan Signature */}
                    <div className="flex items-center">
                        <span className="text-sm font-medium tracking-[0.2em] uppercase text-white/50">
                            A <strong className="text-white">We Cahan</strong> Company
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    )
}
