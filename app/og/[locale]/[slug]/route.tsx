import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { ALL_SLUGS, CATEGORIES, getToolMeta, TOOLS } from '@/lib/tools/catalog'
import type { Lang } from '@/lib/tools/types'

// Paylaşım görselleri derleme sırasında bir kez üretilir: /og/tr/roas-calculator.png
export const dynamic = 'force-static'
export const dynamicParams = false

const EXTRA: Record<string, { title: Record<Lang, string>; text: Record<Lang, string>; brand: string; host: string }> = {
    home: {
        title: { tr: 'Ücretsiz E-Ticaret Hesaplama Araçları', en: 'Free E-Commerce Calculators' },
        text: { tr: `${TOOLS.length} araç: komisyon, kargo, KDV, iade ve reklam sonrası gerçek kârınız.`, en: `${TOOLS.length} tools to see your real profit after fees, shipping, returns and ads.` },
        brand: 'Prificient Tools', host: 'tools.prificient.com',
    },
    marketing: {
        title: { tr: 'E-ticarette gösterişli ciroyu değil, gerçek kârı görün.', en: 'See real profit in e-commerce, not vanity revenue.' },
        text: { tr: 'Net kâr paneli geliştirme aşamasında. Bekleme listesi açık.', en: 'Net profit dashboard in development. The waitlist is open.' },
        brand: 'Prificient', host: 'prificient.com',
    },
}

export const generateStaticParams = () =>
    (['tr', 'en'] as const).flatMap((locale) => ['home', 'marketing', ...ALL_SLUGS].map((slug) => ({ locale, slug: `${slug}.png` })))

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; slug: string }> }) {
    const { locale, slug: file } = await params
    const lang: Lang = locale === 'en' ? 'en' : 'tr'
    const slug = file.replace(/\.png$/, '')
    const tool = getToolMeta(slug)
    const extra = EXTRA[slug]
    if (!tool && !extra) return new Response('Not found', { status: 404 })

    const title = tool ? tool.title[lang] : extra.title[lang]
    const text = tool ? tool.description[lang] : extra.text[lang]
    const label = tool ? CATEGORIES.find((c) => c.id === tool.category)!.title[lang] : ''
    const font = (name: string) => readFile(path.join(process.cwd(), 'public/fonts', name))

    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#050505', color: '#fff', padding: '72px 80px', fontFamily: 'Inter' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30 }}>
                    <span style={{ fontWeight: 600 }}>{extra?.brand ?? 'Prificient Tools'}</span>
                    <span style={{ color: '#a3a3a3' }}>{label}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        {tool && (
                            <svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 32, flexShrink: 0 }}>
                                <path d={tool.icon} />
                            </svg>
                        )}
                        <div style={{ display: 'flex', flex: 1, fontSize: title.length > 34 ? 62 : 74, fontWeight: 600, lineHeight: 1.12, letterSpacing: -2 }}>{title}</div>
                    </div>
                    <div style={{ display: 'flex', marginTop: 32, fontSize: 33, lineHeight: 1.4, color: '#c4c4c4', maxWidth: 1000 }}>{text}</div>
                </div>
                <div style={{ display: 'flex', borderTop: '1px solid #333', paddingTop: 28, fontSize: 27, color: '#a3a3a3' }}>{extra?.host ?? 'tools.prificient.com'}</div>
            </div>
        ),
        {
            width: 1200, height: 630,
            fonts: [
                { name: 'Inter', data: await font('inter-regular.ttf'), weight: 400 },
                { name: 'Inter', data: await font('inter-semibold.ttf'), weight: 600 },
            ],
        },
    )
}
