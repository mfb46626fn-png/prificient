'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'
import { GA_TRACKING_ID, hasAnalyticsConsent } from '@/lib/analytics'

export default function GoogleAnalytics() {
    const [canTrack, setCanTrack] = useState(false)

    useEffect(() => {
        // Check initial consent
        if (hasAnalyticsConsent() || !localStorage.getItem('prificient_cookie_consent')) {
            // Default check or user preference
            setCanTrack(Boolean(GA_TRACKING_ID))
        }

        const handleStorage = () => {
            setCanTrack(hasAnalyticsConsent() && Boolean(GA_TRACKING_ID))
        }

        window.addEventListener('storage', handleStorage)
        return () => window.removeEventListener('storage', handleStorage)
    }, [])

    if (!GA_TRACKING_ID || !canTrack) {
        return null
    }

    return (
        <>
            <Script
                strategy="afterInteractive"
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
            />
            <Script
                id="google-analytics-init"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', '${GA_TRACKING_ID}', {
                            page_path: window.location.pathname,
                            anonymize_ip: true
                        });
                    `,
                }}
            />
        </>
    )
}
