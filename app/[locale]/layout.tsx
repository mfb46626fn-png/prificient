import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ogImage } from '@/lib/seo';
import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
    metadataBase: new URL('https://prificient.com'),
    title: 'Prificient',
    description: 'E-ticaret satıcıları için net kâr paneli ve ücretsiz hesaplama araçları',
    applicationName: 'Prificient',
    // Kendi paylaşım bilgisi olmayan sayfalar (yardım makaleleri gibi) bunu kullanır
    openGraph: { type: 'website', siteName: 'Prificient', locale: 'tr_TR', images: [ogImage('tr', 'marketing')] },
    twitter: { card: 'summary_large_image' },
    icons: {
        icon: [
            { url: '/favicon.ico', sizes: '16x16 32x32 48x48' },
            { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        ],
        apple: '/apple-touch-icon.png',
    },
    // Google Search Console "HTML etiketi" doğrulaması: kodu bu ortam değişkenine yazın
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined },
}

export default async function RootLayout({
    children,
    params,
}: {
    children: React.ReactNode
    params: Promise<{ locale: string }>
}) {
    const { locale } = await params;
    if (!routing.locales.includes(locale as any)) {
        notFound();
    }
    // Bu olmadan statik sayfalar yayında 500 verir (DYNAMIC_SERVER_USAGE)
    setRequestLocale(locale);
    const messages = await getMessages();

    return (
        <html lang={locale} suppressHydrationWarning>
            <body suppressHydrationWarning>
                <NextIntlClientProvider messages={messages}>
                    {children}
                </NextIntlClientProvider>
            </body>
        </html>
    )
}
