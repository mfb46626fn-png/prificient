import type { Metadata } from 'next'
import { setRequestLocale } from 'next-intl/server'
import VaultClient from '@/components/tools/VaultClient'
import { NOINDEX } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return { title: { absolute: (await params).locale === 'en' ? 'My vault | Prificient Tools' : 'Kasam | Prificient Tools' }, robots: NOINDEX }
}

export default async function MyVaultPage({ params }: Props) {
    setRequestLocale((await params).locale)
    return <VaultClient />
}
