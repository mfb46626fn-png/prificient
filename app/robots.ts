import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'
import { SITE_URL, TOOLS_URL } from '@/lib/seo'

// Üç alan adı aynı uygulamadan yayınlanır; her biri kendi robots.txt dosyasını görür
export default async function robots(): Promise<MetadataRoute.Robots> {
    const host = (await headers()).get('host') ?? ''
    if (host.startsWith('app.')) return { rules: { userAgent: '*', disallow: '/' } }

    const base = host.startsWith('tools.') ? TOOLS_URL : SITE_URL
    // noindex sayfalar burada engellenmez: Google etiketi okuyabilmeli
    return {
        rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/auth/', '/admin', '/dashboard'] },
        sitemap: `${base}/sitemap.xml`,
    }
}
