import LandingHeader from '@/components/LandingHeader'
import LandingFooter from '@/components/LandingFooter'
import { getAllPosts } from '@/lib/mdx'
import { ArrowRight, Calendar, Clock } from 'lucide-react'
import Link from 'next/link'
import { Metadata } from 'next'
import { SITE_URL, TOOLS_URL } from '@/lib/seo'

export const metadata: Metadata = {
    title: 'Blog | Prificient - E-Ticaret Finans Rehberleri',
    description: 'E-ticaret finansını yönetmek, kârlılığı artırmak ve gizli maliyetleri keşfetmek için stratejik rehberler.',
    alternates: { canonical: `${SITE_URL}/blog` },
    robots: { index: true, follow: true },
    openGraph: {
        url: `${SITE_URL}/blog`,
        images: [`${TOOLS_URL}/og/tr/marketing.png`],
        title: 'E-Ticaret Finans Blogu | Prificient',
        description: 'ROAS yanılsamaları, gizli giderler ve gerçek kâr analizleri.',
        type: 'website',
    }
}

// Gradient renkleri için yardımcı
const gradientClasses: Record<string, string> = {
    'from-rose-600': 'from-rose-600 to-orange-900',
    'from-blue-600': 'from-blue-600 to-indigo-900',
    'from-purple-600': 'from-purple-600 to-pink-900',
    'from-emerald-500': 'from-emerald-500 to-teal-900',
}

export default function BlogPage() {
    const posts = getAllPosts()

    return (
        <div className="min-h-screen bg-white font-sans text-gray-900">
            <LandingHeader />

            <main className="py-24 lg:py-32">
                <div className="container mx-auto px-6">

                    {/* HERO */}
                    <div className="text-center max-w-3xl mx-auto mb-20">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4 border border-blue-100">
                            Prificient Blog
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">
                            Finansal Okuryazarlık & Strateji
                        </h1>
                        <p className="text-xl text-gray-500 font-medium leading-relaxed">
                            E-ticaret finansını yönetmek, kârlılığı artırmak ve gizli maliyetleri keşfetmek için rehberler.
                        </p>
                    </div>

                    {/* BLOG GRID */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map((post) => (
                            <Link
                                key={post.slug}
                                href={`/blog/${post.slug}`}
                                className="group flex flex-col bg-white rounded-[2rem] border border-gray-100 overflow-hidden hover:shadow-2xl hover:shadow-blue-900/5 hover:-translate-y-1 transition-all duration-300 h-full"
                            >

                                {/* Gradient Alanı */}
                                <div className={`h-56 bg-gradient-to-br ${gradientClasses[post.frontmatter.gradientFrom || 'from-blue-600'] || 'from-blue-600 to-indigo-900'} relative overflow-hidden p-6 flex flex-col justify-end`}>
                                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                                    <div className="relative z-10">
                                        <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider rounded-lg mb-2 border border-white/20">
                                            {post.frontmatter.category}
                                        </span>
                                        <h2 className="text-xl font-black text-white leading-tight drop-shadow-md">
                                            {post.frontmatter.title}
                                        </h2>
                                    </div>
                                </div>

                                <div className="p-8 flex-1 flex flex-col">
                                    <div className="flex items-center gap-4 text-xs font-bold text-gray-400 mb-4 border-b border-gray-50 pb-4">
                                        <span className="flex items-center gap-1.5"><Calendar size={14} /> {post.frontmatter.date}</span>
                                        <span className="flex items-center gap-1.5"><Clock size={14} /> {post.readingTime}</span>
                                    </div>

                                    <p className="text-sm text-gray-600 font-medium leading-relaxed mb-6 flex-1 line-clamp-3">
                                        {post.frontmatter.excerpt}
                                    </p>

                                    <div className="flex items-center justify-between mt-auto pt-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 text-xs font-bold">
                                                {post.frontmatter.author?.[0] || 'P'}
                                            </div>
                                            <div className="text-xs">
                                                <p className="font-bold text-gray-900">{post.frontmatter.author}</p>
                                                <p className="text-gray-400">{post.frontmatter.role}</p>
                                            </div>
                                        </div>
                                        <span className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 group-hover:gap-3 transition-all">
                                            Oku <ArrowRight size={16} />
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {posts.length === 0 && (
                        <div className="text-center py-20">
                            <p className="text-gray-500">Henüz blog yazısı yok.</p>
                        </div>
                    )}

                </div>
            </main>

            <LandingFooter />
        </div>
    )
}