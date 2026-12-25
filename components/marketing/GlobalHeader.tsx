'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'
import LanguageSwitcher from '@/components/marketing/LanguageSwitcher'
import { analyticsEvents } from '@/lib/analytics'

export default function GlobalHeader() {
    const t = useTranslations('GlobalHeader')
    const toolsHome = pageUrl(TOOLS_URL, asLang(useLocale()))
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const item = 'text-sm text-neutral-300 hover:text-white transition-colors'

    return (
        <header className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${scrolled ? 'border-neutral-800 bg-black/90 backdrop-blur' : 'border-transparent'}`}>
            <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
                <Link href="/" className="flex items-center gap-3">
                    <span className="w-9 h-9 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                        <Image src="/logo.png" alt="" width={28} height={28} className="object-contain" priority />
                    </span>
                    <span className="text-xl font-bold tracking-tight">Prificient</span>
                </Link>
                <nav className="hidden md:flex items-center gap-8" aria-label={t('navLabel')}>
                    <a href="#why" onClick={() => analyticsEvents.navClick('why_needed')} className={item}>{t('why')}</a>
                    <a href="#roadmap" onClick={() => analyticsEvents.navClick('roadmap')} className={item}>{t('roadmap')}</a>
                    <a href={toolsHome} onClick={() => analyticsEvents.toolsClick('header_tools', toolsHome)} className={item}>{t('tools')}</a>
                </nav>
                <div className="flex items-center gap-3">
                    <LanguageSwitcher />
                    <a href="#waitlist" onClick={() => analyticsEvents.navClick('header_waitlist_cta')} className="text-sm font-semibold text-black bg-white hover:bg-neutral-200 px-4 py-2 rounded-lg transition-colors whitespace-nowrap">{t('cta')}</a>
                </div>
            </div>
        </header>
    )
}
