import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/i18n/routing'
import { LegalSheet } from '@/components/legal/LegalSheet'
import { CATEGORIES, TOOLS } from '@/lib/tools/catalog'
import { asLang, pageUrl, SITE_URL, TOOLS_URL } from '@/lib/seo'

export default function ToolsFooter() {
    const t = useTranslations('ToolsFooter')
    const lang = asLang(useLocale())
    const other = lang === 'tr' ? 'en' : 'tr'

    return (
        <footer className="border-t border-white/10 bg-[#050505] pt-14 pb-10 mt-auto">
            <div className="max-w-6xl mx-auto px-5 sm:px-6">
                <nav className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                    {CATEGORIES.map((cat) => (
                        <div key={cat.id}>
                            <p className="text-sm font-semibold text-white mb-3">{cat.title[lang]}</p>
                            <ul className="space-y-2">
                                {TOOLS.filter((x) => x.category === cat.id).map((tool) => (
                                    <li key={tool.slug}>
                                        <Link href={`/tools/${tool.slug}`} className="text-sm text-neutral-400 hover:text-white transition-colors">{tool.title[lang]}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
                <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center overflow-hidden">
                            <Image src="/toolslogo.png" alt="" width={20} height={20} className="object-contain" />
                        </span>
                        <span className="text-sm text-neutral-400">© {new Date().getFullYear()} Prificient</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-neutral-400">
                        <a href={pageUrl(SITE_URL, lang)} className="hover:text-white transition-colors">{t('home')}</a>
                        <LegalSheet type="privacy" triggerText={t('privacy')} triggerClassName="hover:text-white transition-colors" />
                        <LegalSheet type="terms" triggerText={t('terms')} triggerClassName="hover:text-white transition-colors" />
                        <a href="mailto:destek@prificient.com" className="hover:text-white transition-colors">{t('contact')}</a>
                        <a href={pageUrl(TOOLS_URL, other)} hrefLang={other} lang={other} className="hover:text-white transition-colors">{t('otherLanguage')}</a>
                    </div>
                </div>
            </div>
        </footer>
    )
}
