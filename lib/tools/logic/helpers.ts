import type { Ctx, Currency, L, Lang, Sentiment, ToolInput } from '../types'

export const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100
export const r1 = (v: number) => Math.round(v * 10) / 10
/** Bölen 0 veya negatifse null döner */
export const div = (a: number, b: number): number | null => (b > 0 ? a / b : null)

export const locale = (lang: Lang) => (lang === 'en' ? 'en-US' : 'tr-TR')

export function money(v: number, lang: Lang, currency: Currency = 'TRY'): string {
    const abs = Math.abs(v)
    const s = abs.toLocaleString(locale(lang), {
        minimumFractionDigits: abs < 1000 && !Number.isInteger(r2(abs)) ? 2 : 0,
        maximumFractionDigits: abs < 1000 ? 2 : 0,
    })
    return `${v < 0 ? '-' : ''}${currency === 'USD' ? '$' : '₺'}${s}`
}
export function num(v: number, lang: Lang, digits = 2): string {
    return v.toLocaleString(locale(lang), { maximumFractionDigits: digits })
}
export function percent(v: number, lang: Lang, digits = 1): string {
    const s = num(Math.abs(v), lang, digits)
    return `${v < 0 ? '-' : ''}${lang === 'en' ? `${s}%` : `%${s}`}`
}

/** İçgörü metinlerinde kısa yazım: say(c).t('tr','en'), .m(tutar), .p(oran) */
export function say(c: Ctx, currency: Currency = 'TRY') {
    return {
        t: (tr: string, en: string) => (c.lang === 'en' ? en : tr),
        m: (v: number) => money(v, c.lang, currency),
        p: (v: number, d = 1) => percent(v, c.lang, d),
        n: (v: number, d = 2) => num(v, c.lang, d),
    }
}

export const signed = (v: number): Sentiment => (v > 0 ? 'positive' : v < 0 ? 'negative' : 'neutral')
export const band = (good: number, ok: number) => (v: number): Sentiment => (v >= good ? 'positive' : v >= ok ? 'neutral' : 'negative')
export const bad = (): Sentiment => 'negative'

const l = (tr: string, en: string): L => ({ tr, en })
export { l }

export const vatInput = (def = '20'): ToolInput => ({
    id: 'vat_rate',
    label: l('Satış fiyatına dahil KDV', 'VAT included in the price'),
    type: 'select',
    defaultValue: def,
    options: [
        { value: '20', label: l('%20 (genel)', '20% (standard)') },
        { value: '10', label: l('%10 (indirimli)', '10% (reduced)') },
        { value: '1', label: l('%1', '1%') },
        { value: '0', label: l('KDV yok / fiyat KDV hariç', 'No VAT / price excludes VAT') },
    ],
    hint: l('KDV sizin geliriniz değildir; fiyattan ayrılarak hesaplanır.', 'VAT is not your income, so it is separated from the price.'),
})
/** KDV dahil tutarı KDV hariç yapar */
export const exVat = (gross: number, c: Ctx) => gross / (1 + (Number(c.t.vat_rate) || 0) / 100)
export const EX_VAT_HINT = l('KDV hariç tutarı yazın.', 'Enter the amount excluding VAT.')
