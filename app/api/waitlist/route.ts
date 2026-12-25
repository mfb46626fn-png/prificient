import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'
import { createClient as createServerSupabaseClient } from '@/utils/supabase/server'

// In-memory rate limiting map: ip -> { count: number, resetTime: number }
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 5

function checkRateLimit(ip: string): boolean {
    const now = Date.now()
    const entry = rateLimitMap.get(ip)

    if (!entry || now > entry.resetTime) {
        rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS })
        return true
    }

    if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
        return false
    }

    entry.count += 1
    return true
}

export async function POST(request: NextRequest) {
    try {
        // 1. Get client IP for rate limiting
        const forwardedFor = request.headers.get('x-forwarded-for')
        const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : 'anonymous'

        if (!checkRateLimit(clientIp)) {
            return NextResponse.json(
                { error: 'Çok fazla istek yapıldı. Lütfen daha sonra tekrar deneyin.' },
                { status: 429 }
            )
        }

        const body = await request.json()
        const { email, platform, orderVolume, consent, source = 'landing', hp } = body

        // 2. Honeypot bot protection: if hp field is filled, silently return success without saving
        if (hp && String(hp).trim().length > 0) {
            return NextResponse.json({
                success: true,
                alreadyRegistered: false,
                message: 'Teşekkürler, listeye eklendiniz.'
            })
        }

        // 3. Email validation
        if (!email || typeof email !== 'string') {
            return NextResponse.json(
                { error: 'Geçerli bir e-posta adresi gereklidir.' },
                { status: 400 }
            )
        }

        const normalizedEmail = email.trim().toLowerCase()
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(normalizedEmail)) {
            return NextResponse.json(
                { error: 'Lütfen geçerli bir e-posta adresi girin.' },
                { status: 400 }
            )
        }

        // 4. KVKK Consent validation
        if (consent !== true) {
            return NextResponse.json(
                { error: 'Devam etmek için Gizlilik Politikası ve KVKK aydınlatmasını onaylamalısınız.' },
                { status: 400 }
            )
        }

        // 5. Connect to Supabase (prefer admin client with service_role)
        let supabaseClient: any
        if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
            supabaseClient = createAdminClient()
        } else {
            supabaseClient = await createServerSupabaseClient()
        }

        // 6. Check if email already exists
        const { data: existingEntry, error: checkError } = await supabaseClient
            .from('waitlist')
            .select('id')
            .ilike('email', normalizedEmail)
            .maybeSingle()

        if (existingEntry) {
            return NextResponse.json({
                success: true,
                alreadyRegistered: true,
                message: 'Zaten listedesiniz.'
            })
        }

        // 7. Insert into waitlist
        const { error: insertError } = await supabaseClient
            .from('waitlist')
            .insert({
                email: normalizedEmail,
                platform: platform ? String(platform).trim() : null,
                order_volume: orderVolume ? String(orderVolume).trim() : null,
                consent: true,
                source: source || 'landing',
                created_at: new Date().toISOString()
            })

        if (insertError) {
            // Check for Postgres unique violation code 23505
            if (insertError.code === '23505' || insertError.message?.toLowerCase().includes('unique')) {
                return NextResponse.json({
                    success: true,
                    alreadyRegistered: true,
                    message: 'Zaten listedesiniz.'
                })
            }

            console.error('[Waitlist Supabase Insert Error]:', insertError)
            return NextResponse.json(
                { error: 'Kayıt sırasında bir hata oluştu. Lütfen tekrar deneyin.' },
                { status: 500 }
            )
        }

        return NextResponse.json({
            success: true,
            alreadyRegistered: false,
            message: 'Teşekkürler, listeye eklendiniz.'
        }, { status: 201 })

    } catch (err: any) {
        console.error('[Waitlist API Error]:', err)
        return NextResponse.json(
            { error: 'Sunucu hatası oluştu. Lütfen daha sonra tekrar deneyin.' },
            { status: 500 }
        )
    }
}
