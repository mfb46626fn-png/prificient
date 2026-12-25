'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'
import { Link } from '@/i18n/routing'
import ToolsUserMenu from '@/components/tools/ToolsUserMenu'
import LanguageSwitcher from '@/components/marketing/LanguageSwitcher'

export default function ToolsHeader() {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 50)
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ${scrolled
                ? 'border-white/5 bg-[#050505]/80 backdrop-blur-xl h-16'
                : 'border-transparent bg-transparent h-20'
                }`}
        >
            <div className="max-w-6xl mx-auto px-5 sm:px-6 h-full flex items-center justify-between">
                <Link href="/" className="flex items-center gap-3 group">
                    <span className="w-9 h-9 bg-white rounded-lg flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
                        <Image src="/toolslogo.png" alt="" width={28} height={28} className="object-contain" priority />
                    </span>
                    <span className="text-xl font-bold tracking-tight text-white">
                        Prificient <span className="text-neutral-400">Tools</span>
                    </span>
                </Link>
                <div className="flex items-center gap-4">
                    <LanguageSwitcher />
                    <ToolsUserMenu />
                </div>
            </div>
        </header>
    )
}
