import type { Ctx, Currency, Lang, ToolInput, ToolLogic, ToolResult } from './types'
import { money, num, percent } from './logic/helpers'

/** "1.234,56", "1,234.56", "1500", "51,5" yazımlarını sayıya çevirir. Boş veya geçersizse 0. */
export function parseNumber(raw: string, lang: Lang): number {
    let s = raw.replace(/[^\d.,-]/g, '')
    const dot = s.lastIndexOf('.'), comma = s.lastIndexOf(',')
    if (dot >= 0 && comma >= 0) {
        s = dot > comma ? s.replace(/,/g, '') : s.replace(/\./g, '').replace(',', '.')
    } else if (comma >= 0) {
        const thousands = lang === 'en' && /^-?\d{1,3}(,\d{3})+$/.test(s)
        s = thousands || s.split(',').length > 2 ? s.replace(/,/g, '') : s.replace(',', '.')
    } else if (dot >= 0) {
        const thousands = lang === 'tr' && /^-?\d{1,3}(\.\d{3})+$/.test(s)
        if (thousands || s.split('.').length > 2) s = s.replace(/\./g, '')
    }
    const v = parseFloat(s)
    return Number.isFinite(v) ? v : 0
}

/** Girdi kutusunda gösterilecek yazım */
export const displayNumber = (v: number, lang: Lang) => num(v, lang, 4)

export function clamp(v: number, input: ToolInput): number {
    const min = input.min ?? 0
    const max = input.max ?? (input.type === 'percent' ? 100 : Number.MAX_SAFE_INTEGER)
    return Math.min(max, Math.max(min, v))
}

/** Girdi değerleri: sayılar "1234.5" biçiminde, metin ve seçimler olduğu gibi saklanır */
export type Values = Record<string, string>

export const defaultValues = (logic: ToolLogic): Values =>
    Object.fromEntries(logic.inputs.map((i) => [i.id, String(i.defaultValue)]))

export function toCtx(logic: ToolLogic, values: Values, lang: Lang): Ctx {
    const n: Record<string, number> = {}, t: Record<string, string> = {}
    for (const i of logic.inputs) {
        const raw = values[i.id] ?? ''
        if (i.type === 'text') t[i.id] = raw
        else if (i.type === 'select') t[i.id] = i.options!.some((o) => o.value === raw) ? raw : String(i.defaultValue)
        else n[i.id] = clamp(Number(raw) || 0, i)
    }
    return { n, t, lang }
}

export function formatResult(value: number | string | null | undefined, r: ToolResult, lang: Lang, currency: Currency): string {
    if (value === null || value === undefined || (typeof value === 'number' && !Number.isFinite(value))) return '—'
    if (typeof value === 'string') return value
    switch (r.type) {
        case 'currency': return money(value, lang, r.currency ?? currency)
        case 'percent': return percent(value, lang, 2)
        case 'multiple': return `${num(value, lang)}x`
        default: return num(value, lang)
    }
}

export function formatInput(input: ToolInput, values: Values, lang: Lang, currency: Currency): string {
    const raw = values[input.id] ?? ''
    if (input.type === 'text') return raw || '—'
    if (input.type === 'select') return (input.options!.find((o) => o.value === raw) ?? input.options![0]).label[lang]
    const v = clamp(Number(raw) || 0, input)
    if (input.type === 'currency') return money(v, lang, input.currency ?? currency)
    if (input.type === 'percent') return percent(v, lang, 2)
    return num(v, lang, 4)
}
