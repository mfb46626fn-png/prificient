import type { Viewport } from 'next'
import { setRequestLocale } from 'next-intl/server'
import ToolsHeader from '@/components/tools/ToolsHeader'
import ToastContainer from '@/components/tools/Toast'
import ToolsFooter from '@/components/tools/ToolsFooter'

export const viewport: Viewport = { themeColor: '#050505' }

export default async function ToolsLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
    setRequestLocale((await params).locale)
    return (
        <div className="min-h-screen bg-[#050505] text-white [color-scheme:dark] flex flex-col font-sans antialiased">
            <ToolsHeader />
            <main className="flex-1 pt-20">{children}</main>
            <ToastContainer />
            <ToolsFooter />
        </div>
    )
}
