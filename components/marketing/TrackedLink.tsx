'use client'

import type { ReactNode } from 'react'
import { analyticsEvents } from '@/lib/analytics'

/** Araçlara giden bağlantı: tıklamayı ölçer */
export default function TrackedLink({ href, name, className, children }: { href: string; name: string; className?: string; children: ReactNode }) {
    return <a href={href} className={className} onClick={() => analyticsEvents.toolsClick(name, href)}>{children}</a>
}
