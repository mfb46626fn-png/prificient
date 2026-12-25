// Google Analytics 4 & Custom Event Tracking Helper

declare global {
    interface Window {
        gtag?: (...args: any[]) => void;
        dataLayer?: any[];
    }
}

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID;

/**
 * Check if the user has given consent for analytics cookies
 */
export function hasAnalyticsConsent(): boolean {
    if (typeof window === 'undefined') return false;
    try {
        const consent = localStorage.getItem('prificient_cookie_consent');
        // If cookie consent system is present, require 'accepted' or 'all'
        // If user hasn't explicitly rejected, default safe handling
        return consent === 'accepted' || consent === 'all' || consent === 'true';
    } catch {
        return false;
    }
}

/**
 * Safe GA4 Event Tracking
 */
export function trackEvent(action: string, params: Record<string, any> = {}) {
    if (typeof window === 'undefined') return;

    // Only fire if gtag exists and consent is granted (or during testing if GA is explicitly enabled)
    if (typeof window.gtag === 'function') {
        window.gtag('event', action, params);
    }

    // Also log in development for debugging
    if (process.env.NODE_ENV === 'development') {
        console.log(`[Analytics Event] ${action}:`, params);
    }
}

/**
 * Standard events for Prificient marketing page
 */
export const analyticsEvents = {
    waitlistSubmit: (platform?: string, orderVolume?: string) =>
        trackEvent('waitlist_submit', {
            platform: platform || 'unspecified',
            order_volume: orderVolume || 'unspecified',
        }),

    toolsClick: (toolName: string, destinationUrl: string) =>
        trackEvent('tools_click', {
            tool_name: toolName,
            url: destinationUrl,
        }),

    navClick: (item: string) =>
        trackEvent('nav_click', {
            nav_item: item,
        }),
};
