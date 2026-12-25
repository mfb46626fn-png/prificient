import type { Metadata } from 'next'
import type { Lang } from '@/lib/tools/types'

export const SITE_URL = 'https://prificient.com'
export const TOOLS_URL = 'https://tools.prificient.com'

export type SiteLang = Lang
export const asLang = (locale: string): Lang => (locale === 'en' ? 'en' : 'tr')

/** Türkçe adres öneksiz, İngilizce adres /en ile başlar */
export function pageUrl(base: string, lang: Lang, path = ''): string {
    const p = path === '/' ? '' : path
    return `${base}${lang === 'en' ? '/en' : ''}${p}` || base
}

export function languageUrls(base: string, path = '') {
    return { tr: pageUrl(base, 'tr', path), en: pageUrl(base, 'en', path), 'x-default': pageUrl(base, 'en', path) }
}

export const ogImage = (lang: Lang, slug: string) => `${TOOLS_URL}/og/${lang}/${slug}.png`

interface PageMeta {
    base: string
    lang: Lang
    path?: string
    title: string
    description: string
    ogSlug: string
    siteName: string
    /** Sayfanın yalnızca Türkçesi varsa hreflang yazılmaz */
    singleLanguage?: boolean
}

export function pageMetadata({ base, lang, path = '', title, description, ogSlug, siteName, singleLanguage }: PageMeta): Metadata {
    const url = pageUrl(base, singleLanguage ? 'tr' : lang, path)
    const image = ogImage(lang, ogSlug)
    return {
        title: { absolute: title },
        description,
        alternates: { canonical: url, ...(singleLanguage ? {} : { languages: languageUrls(base, path) }) },
        robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
        openGraph: {
            type: 'website', url, title, description, siteName,
            locale: lang === 'en' ? 'en_US' : 'tr_TR',
            ...(singleLanguage ? {} : { alternateLocale: lang === 'en' ? 'tr_TR' : 'en_US' }),
            images: [{ url: image, width: 1200, height: 630, alt: title }],
        },
        twitter: { card: 'summary_large_image', title, description, images: [image] },
    }
}

export const NOINDEX: Metadata['robots'] = { index: false, follow: false }

export const organizationLd = {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Prificient',
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    email: 'destek@prificient.com',
}

/** JSON-LD içine gömülen metinde </script> kaçağını engeller */
export const ldJson = (graph: object[]) =>
    JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
