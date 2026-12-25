// ─── Araç altyapısı: tip tanımları ──────────────────────

export type Lang = 'tr' | 'en'
export type L = { tr: string; en: string }

export type ToolCategory = 'marketplace' | 'finance' | 'marketing' | 'campaign' | 'operations' | 'utility'
export type PlatformType = 'global' | 'shopify' | 'amazon' | 'trendyol' | 'hepsiburada' | 'etsy'
export type Currency = 'TRY' | 'USD'

export type InputType = 'number' | 'currency' | 'percent' | 'text' | 'select'
export type ResultType = 'currency' | 'percent' | 'number' | 'text' | 'multiple'
export type Sentiment = 'positive' | 'negative' | 'neutral'
export type InsightLevel = 'success' | 'warning' | 'danger'

export interface ToolInsight {
    value: string
    level: InsightLevel
    title: string
    message: string
    recommendation: string
}

export interface ToolInput {
    id: string
    label: L
    type: InputType
    defaultValue: number | string
    hint?: L
    options?: { value: string; label: L }[]
    /** Para birimi aracın genelinden farklıysa */
    currency?: Currency
    min?: number
    max?: number
}

/** Formüllere giden bağlam: sayılar, metinler/seçimler ve dil */
export interface Ctx {
    n: Record<string, number>
    t: Record<string, string>
    lang: Lang
}

export interface ToolResult {
    id: string
    label: L
    type: ResultType
    /** null: bu girdilerle anlamlı bir sonuç yok (ekranda "—" görünür) */
    formula: (c: Ctx) => number | string | null
    currency?: Currency
    description?: L
    sentiment?: (value: number) => Sentiment
    /** Kartın en üstünde büyük gösterilir */
    primary?: boolean
    /** Yalnızca giriş yapan kullanıcıya, analiz kartının içinde gösterilir */
    isLocked?: boolean
    /** Metin sonuçlarda kopyala düğmesi */
    copyable?: boolean
}

/** İstemciye giden hesaplama tanımı */
export interface ToolLogic {
    slug: string
    currency: Currency
    inputs: ToolInput[]
    results: ToolResult[]
    insight?: (c: Ctx) => ToolInsight
}

/** Liste, menü ve site haritasında kullanılan hafif kayıt */
export interface ToolMeta {
    slug: string
    title: L
    description: L
    category: ToolCategory
    platforms: PlatformType[]
    icon: string
    related: string[]
}

export interface ToolSource {
    label: string
    url: string
}

/** Yalnızca sunucuda işlenen sayfa metni */
export interface ToolContent {
    seoTitle: L
    seoDescription: L
    intro: L
    formula: { tr: string[]; en: string[] }
    sections: { heading: L; body: L }[]
    faq: { q: L; a: L }[]
    sources?: ToolSource[]
}
