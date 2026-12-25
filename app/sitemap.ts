import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { getAllPosts, getHelpCategories, isoDate } from '@/lib/mdx'
import { languageUrls, pageUrl, SITE_URL, TOOLS_URL, type SiteLang } from '@/lib/seo'
import { ALL_SLUGS } from '@/lib/tools/catalog'
import { RATES_UPDATED } from '@/lib/tools/rates'

const LANGS: SiteLang[] = ['tr', 'en']

const bilingual = (base: string, path: string, lastModified?: string): MetadataRoute.Sitemap =>
    LANGS.map((lang) => ({ url: pageUrl(base, lang, path), lastModified, alternates: { languages: languageUrls(base, path) } }))

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const host = (await headers()).get('host') ?? ''
    if (host.startsWith('app.')) return []

    if (host.startsWith('tools.')) {
        return [
            ...bilingual(TOOLS_URL, '', RATES_UPDATED),
            ...ALL_SLUGS.flatMap((slug) => bilingual(TOOLS_URL, `/tools/${slug}`, RATES_UPDATED)),
        ]
    }

    // Blog ve yardım yalnızca Türkçe
    const posts = getAllPosts()
    const help = getHelpCategories()
    return [
        ...bilingual(SITE_URL, ''),
        { url: `${SITE_URL}/blog`, lastModified: isoDate(posts[0]?.frontmatter.date) },
        ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: isoDate(p.frontmatter.date) })),
        { url: `${SITE_URL}/help` },
        ...help.flatMap((c) => [
            { url: `${SITE_URL}/help/${c.id}` },
            ...c.articles.map((a) => ({ url: `${SITE_URL}/help/${c.id}/${a.slug}`, lastModified: isoDate(a.frontmatter.lastUpdated) })),
        ]),
    ]
}
