import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

const handleI18nRouting = createMiddleware(routing)

const SITE_HOST = 'prificient.com'
const TOOLS_HOST = 'tools.prificient.com'

// [locale] klasörünün dışında duran adresler. next-intl bunları /tr/... yapıp 404 verdiriyordu.
const isRootRoute = (path: string) =>
  path === '/robots.txt' || path === '/sitemap.xml' || path === '/api/waitlist'

// Oturum istemeyen teşhis uçları: yalnızca yerel geliştirmede açık
const isDebugRoute = (path: string) => /^\/((tr|en)\/)?api\/(debug-user|debug\/db-inspect|test-email)\/?$/.test(path)

/** Her sayfanın tek adresi olsun: yanlış alan adındaki veya eski yoldaki istek doğru yere gider */
function canonicalRedirect(hostname: string, url: URL): string | null {
  const onTools = hostname === TOOLS_HOST
  const onSite = hostname === SITE_HOST || hostname === `www.${SITE_HOST}`
  if (!onTools && !onSite) return null // app alt alanı, önizleme ve yerel geliştirme

  const [, language = '', rest = '/'] = url.pathname.match(/^(\/(?:en|tr)(?=\/|$))?(\/.*)?$/) ?? []
  const prefix = language === '/en' ? '/en' : '' // Türkçe adreslerde önek yok
  const starts = (...paths: string[]) => paths.some((p) => rest === p || rest.startsWith(`${p}/`))
  const to = (host: string, path: string) => `https://${host}${prefix}${path === '/' && prefix ? '' : path}${url.search}`

  if (onTools) {
    if (rest === '/tools-home') return to(TOOLS_HOST, '/')
    if (rest === '/lobby') return to(TOOLS_HOST, '/my-vault')
    if (rest === '/marketing-home') return to(SITE_HOST, '/')
    if (starts('/blog', '/help', '/contact')) return to(SITE_HOST, rest)
    return language === '/tr' ? to(TOOLS_HOST, rest) : null
  }
  if (rest === '/tools-home' || rest === '/tools') return to(TOOLS_HOST, '/')
  if (starts('/tools', '/my-vault', '/tools-profile')) return to(TOOLS_HOST, rest)
  if (rest === '/marketing-home') return to(SITE_HOST, '/')
  return language === '/tr' ? to(SITE_HOST, rest) : null
}

export async function middleware(request: NextRequest) {
  let hostname = request.headers.get('host') || ''
  hostname = hostname.split(':')[0]

  if (isRootRoute(request.nextUrl.pathname)) return NextResponse.next()

  if (process.env.NODE_ENV === 'production' && isDebugRoute(request.nextUrl.pathname)) {
    return new NextResponse('Not found', { status: 404 })
  }

  const target = canonicalRedirect(hostname, request.nextUrl)
  if (target) return NextResponse.redirect(target, 308)

  const isApp = hostname.startsWith('app')
  const isTools = hostname.startsWith('tools')
  const isMarketing = !isApp && !isTools

  const path = request.nextUrl.pathname

  // 1. Run next-intl middleware for locale handling
  let response = handleI18nRouting(request)

  if (response.status >= 300 && response.status < 400) {
    // If next-intl is redirecting (e.g. from / to /en), do not interfere
  } else {
    // 2. Intercept and adjust rewrites for Subdomains
    const rewriteUrl = response.headers.get('x-middleware-rewrite')
    const currentPath = rewriteUrl ? new URL(rewriteUrl).pathname : path

    if (isTools && (currentPath === '/tr' || currentPath === '/en' || currentPath === '/')) {
      const base = currentPath === '/' ? '' : currentPath;
      const targetPath = `${base}/tools-home`;

      if (rewriteUrl) {
        const parsed = new URL(rewriteUrl)
        parsed.pathname = targetPath
        response.headers.set('x-middleware-rewrite', parsed.toString())
      } else {
        const parsed = new URL(request.url)
        parsed.pathname = targetPath
        response.headers.delete('x-middleware-next')
        response.headers.set('x-middleware-rewrite', parsed.toString())
      }
    } else if (isMarketing && (currentPath === '/tr' || currentPath === '/en' || currentPath === '/')) {
      const base = currentPath === '/' ? '' : currentPath;
      const targetPath = `${base}/marketing-home`;

      if (rewriteUrl) {
        const parsed = new URL(rewriteUrl)
        parsed.pathname = targetPath
        response.headers.set('x-middleware-rewrite', parsed.toString())
      } else {
        const parsed = new URL(request.url)
        parsed.pathname = targetPath
        response.headers.delete('x-middleware-next')
        response.headers.set('x-middleware-rewrite', parsed.toString())
      }
    }
  }

  // 3. Subdomain / Auth Protections
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const isPublicRoute =
    path.startsWith('/login') ||
    path.startsWith('/signup') ||
    path.startsWith('/auth') ||
    path.startsWith('/forgot-password') ||
    path.startsWith('/new-password') ||
    path.startsWith('/update-password') ||
    path.startsWith('/api') ||
    path.startsWith('/_next') ||
    path.includes('.')

  if (!isTools && !isMarketing) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user && !isPublicRoute && path !== '/') {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirectedFrom', path)
      return NextResponse.redirect(loginUrl)
    }

    if (path === '/') {
      if (user) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|fonts/|og/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
