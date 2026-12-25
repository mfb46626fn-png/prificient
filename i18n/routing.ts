import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
    locales: ['tr', 'en'],
    defaultLocale: 'tr',
    localePrefix: 'as-needed', // URL'de tr görünmez, sadece en görünür
    localeDetection: false, // Adres neyse o dil açılır; arama motoru ve paylaşılan bağlantılar için şart
    alternateLinks: false // hreflang etiketleri sayfaların kendi metadata'sında (lib/seo.ts)
});

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
