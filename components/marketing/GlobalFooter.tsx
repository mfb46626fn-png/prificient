import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { LegalSheet } from '@/components/legal/LegalSheet'
import TrackedLink from '@/components/marketing/TrackedLink'
import { asLang, pageUrl, TOOLS_URL } from '@/lib/seo'

export default function GlobalFooter() {
    const t = useTranslations('GlobalFooter')
    const lang = asLang(useLocale())
    const link = 'text-sm text-neutral-400 hover:text-white transition-colors text-left'
    const tools = [
        ['trendyol', '/tools/trendyol-profit-calculator'],
        ['profit', '/tools/profit-simulator'],
        ['roas', '/tools/roas-calculator'],
        ['breakEven', '/tools/break-even-roas'],
        ['allTools', ''],
    ] as const

    return (
        <footer className="border-t border-neutral-800">
            <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-14 pb-10">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-10">
                    <div className="flex flex-col items-start gap-3">
                        <p className="font-semibold mb-1">{t('categories.tools')}</p>
                        {tools.map(([key, path]) => <TrackedLink key={key} href={pageUrl(TOOLS_URL, lang, path)} name={`footer_${key}`} className={link}>{t(`links.${key}`)}</TrackedLink>)}
                    </div>
                    <div className="flex flex-col items-start gap-3">
                        <p className="font-semibold mb-1">{t('categories.prificient')}</p>
                        <a href="#why" className={link}>{t('links.why')}</a>
                        <a href="#roadmap" className={link}>{t('links.roadmap')}</a>
                        <a href="#waitlist" className={link}>{t('links.waitlist')}</a>
                        <a href="mailto:destek@prificient.com" className={link}>{t('links.contact')}</a>
                    </div>
                    <div className="flex flex-col items-start gap-3">
                        <p className="font-semibold mb-1">{t('categories.legal')}</p>
                        <LegalSheet type="privacy" triggerText={t('links.privacy')} triggerClassName={link} />
                        <LegalSheet type="terms" triggerText={t('links.terms')} triggerClassName={link} />
                        <LegalSheet type="cookie" triggerText={t('links.cookie')} triggerClassName={link} />
                    </div>
                </div>
                <div className="mt-14 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-5 text-sm text-neutral-400">
                    <div className="flex items-center gap-3">
                        <span className="w-8 h-8 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                            <Image src="/logo.png" alt="" width={22} height={22} className="object-contain" />
                        </span>
                        © {new Date().getFullYear()} Prificient. {t('rights')}
                    </div>
                    <p>A <strong className="font-semibold text-white">We Cahan</strong> Company</p>
                </div>
            </div>
        </footer>
    )
}
