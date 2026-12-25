'use client'

import Image from 'next/image'
import { Link, usePathname, useRouter } from '@/i18n/routing'
import { useScroll, useMotionValueEvent } from 'framer-motion'
import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'
import LanguageSwitcher from '@/components/marketing/LanguageSwitcher'
import { analyticsEvents } from '@/lib/analytics'

export default function GlobalHeader() {
    const t = useTranslations('GlobalHeader')
    const toolsHome = pageUrl(TOOLS_URL, asLang(useLocale()))
    const { scrollY } = useScroll()
    const [scrolled, setScrolled] = useState(false)

    const pathname = usePathname()
    const router = useRouter()

    useMotionValueEvent(scrollY, "change", (latest) => {
        if (latest > 50) setScrolled(true)
        else setScrolled(false)
    })

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string, name: string) => {
        analyticsEvents.navClick(name)
        if (pathname === '/' || pathname === '/marketing-home') {
            e.preventDefault()
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
        }
    }

    const scrollToWaitlist = (e: React.MouseEvent) => {
        e.preventDefault()
        analyticsEvents.navClick('header_waitlist_cta')
        const formElement = document.getElementById('waitlist-form')
        if (formElement) {
            formElement.scrollIntoView({ behavior: 'smooth' })
            const emailInput = document.getElementById('waitlist-email') as HTMLInputElement | null
            if (emailInput) {
                setTimeout(() => emailInput.focus(), 400)
            }
        } else {
            router.push('/#waitlist-form')
        }
    }

    const handleToolsClick = () => {
        analyticsEvents.toolsClick('header_tools', 'https://tools.prificient.com')
    }

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ${scrolled
                ? 'border-white/5 bg-[#050505]/85 backdrop-blur-xl h-16'
                : 'border-transparent bg-transparent h-20'
                }`}
        >
            <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
                        <Image
                            src="/logo.png"
                            alt="Prificient"
                            width={28}
                            height={28}
                            className="object-contain"
                        />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-white">
                        Prificient
                    </span>
                </Link>

                {/* Middle Links (Desktop) */}
                <nav className="hidden md:flex items-center gap-8" aria-label={t('navLabel')}>
                    <a
                        href="#why"
                        onClick={(e) => handleNavClick(e, 'why', 'why_needed')}
                        className="text-sm font-medium text-white/60 hover:text-white transition-colors"
                    >
                        {t('why')}
                    </a>
                    <a
                        href="#roadmap"
                        onClick={(e) => handleNavClick(e, 'roadmap', 'roadmap')}
                        className="text-sm font-medium text-white/60 hover:text-white transition-colors"
                    >
                        {t('roadmap')}
                    </a>
                    <a
                        href={toolsHome}
                        onClick={handleToolsClick}
                        className="text-sm font-medium text-white/60 hover:text-white transition-colors inline-flex items-center gap-1.5"
                    >
                        {t('tools')}
                        <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white/70">
                            {t('free')}
                        </span>
                    </a>
                </nav>

                {/* CTA & Language Switcher */}
                <div className="flex items-center gap-3">
                    <LanguageSwitcher />
                    <button
                        onClick={scrollToWaitlist}
                        className="text-sm font-bold text-black bg-white hover:bg-neutral-200 px-5 py-2.5 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-white/40"
                    >
                        {t('cta')}
                    </button>
                </div>
            </div>
        </header>
    )
}

