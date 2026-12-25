import type { Ctx, ToolLogic } from '../types'
import { EX_VAT_HINT, bad, band, div, exVat, l, r1, r2, say, signed, vatInput } from './helpers'

const orNull = (v: number | null, f = r2) => (v === null ? null : f(v))

// ─── BFCM kâr planlayıcı ────────────────────────────────

function plan(c: Ctx, discount = c.n.discount_percent) {
    const listNet = exVat(c.n.avg_order_value, c)
    const saleNet = listNet * (1 - discount / 100)
    const r = c.n.return_rate / 100
    // Ürün maliyeti indirimle düşmez: normal fiyat üzerinden sabittir
    const cost = listNet * c.n.product_cost_percent / 100
    const kept = saleNet * (1 - c.n.commission_percent / 100) - cost
    const perOrder = (1 - r) * kept - c.n.shipping_per_order * (1 + r)
    const orders = c.n.expected_orders
    return { listNet, saleNet, perOrder, orders, profit: perOrder * orders - c.n.ad_budget, revenue: saleNet * (1 - r) * orders, giveaway: listNet * discount / 100 * orders, gross: c.n.avg_order_value * (1 - discount / 100) * orders }
}
/** Kampanyanın sıfıra geldiği indirim oranı */
function maxDiscount(c: Ctx): number {
    let lo = 0, hi = 100
    if (plan(c, 0).profit <= 0) return 0
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (plan(c, mid).profit > 0) lo = mid; else hi = mid }
    return lo
}

const bfcm: ToolLogic = {
    slug: 'bfcm-planner', currency: 'TRY',
    inputs: [
        { id: 'avg_order_value', label: l('Normal sepet tutarı (KDV dahil)', 'Regular basket (incl. VAT)'), type: 'currency', defaultValue: 800, hint: l('İndirimden önceki tutar.', 'Before the discount.') },
        vatInput(),
        { id: 'discount_percent', label: l('İndirim oranı', 'Discount'), type: 'percent', defaultValue: 20 },
        { id: 'expected_orders', label: l('Beklenen sipariş', 'Expected orders'), type: 'number', defaultValue: 500 },
        { id: 'product_cost_percent', label: l('Ürün maliyeti oranı', 'Product cost ratio'), type: 'percent', defaultValue: 35, hint: l('Normal fiyata göre (KDV hariç). İndirim bu maliyeti düşürmez.', 'Relative to the regular price (excl. VAT). A discount does not lower it.') },
        { id: 'commission_percent', label: l('Komisyon oranı', 'Commission rate'), type: 'percent', defaultValue: 5 },
        { id: 'shipping_per_order', label: l('Sipariş başına kargo ve paketleme', 'Shipping and packaging per order'), type: 'currency', defaultValue: 90, hint: EX_VAT_HINT },
        { id: 'return_rate', label: l('Tahmini iade oranı', 'Expected return rate'), type: 'percent', defaultValue: 12 },
        { id: 'ad_budget', label: l('Kampanya reklam bütçesi', 'Campaign ad budget'), type: 'currency', defaultValue: 40000 },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Kampanyanın net kârı', 'Net profit of the campaign'), type: 'currency', formula: (c) => r2(plan(c).profit), sentiment: signed },
        { id: 'profit_margin', label: l('Kampanya kâr marjı', 'Campaign margin'), type: 'percent', formula: (c) => orNull(div(plan(c).profit * 100, plan(c).revenue), r1), sentiment: band(15, 5) },
        { id: 'net_revenue', label: l('Net satış (KDV ve iade sonrası)', 'Net sales (after VAT and returns)'), type: 'currency', formula: (c) => r2(plan(c).revenue) },
        { id: 'discount_loss', label: l('Verilen indirimin tutarı', 'Value of the discount given'), type: 'currency', formula: (c) => r2(plan(c).giveaway), sentiment: bad, description: l('KDV hariç', 'Excl. VAT') },
        { id: 'profit_per_order', label: l('Sipariş başına kâr (reklam öncesi)', 'Profit per order (before ads)'), type: 'currency', formula: (c) => r2(plan(c).perOrder), sentiment: signed },
        { id: 'breakeven_orders', label: l('Reklamı çıkaran sipariş sayısı', 'Orders needed to cover ads'), type: 'number', formula: (c) => { const v = div(c.n.ad_budget, plan(c).perOrder); return v === null ? null : Math.ceil(v) } },
        { id: 'roas_needed', isLocked: true, label: l('Zarar etmemek için gereken ROAS', 'ROAS needed to avoid a loss'), type: 'multiple', formula: (c) => { const x = plan(c); return orNull(div(c.n.avg_order_value * (1 - c.n.discount_percent / 100), x.perOrder)) } },
        { id: 'max_discount', isLocked: true, label: l('Bu plan için azami indirim', 'Largest discount this plan allows'), type: 'percent', formula: (c) => r1(maxDiscount(c)) },
    ],
    insight: (c) => {
        const { t, m, p, n } = say(c)
        const x = plan(c)
        const margin = x.revenue > 0 ? x.profit / x.revenue * 100 : 0
        const limit = maxDiscount(c)
        const level = x.profit <= 0 ? 'danger' : margin < 8 ? 'warning' : 'success'
        const need = x.perOrder > 0 ? Math.ceil(c.n.ad_budget / x.perOrder) : null
        return {
            value: m(x.profit), level,
            title: level === 'danger' ? t('Bu plan zarar yazıyor', 'This plan loses money') : level === 'warning' ? t('Kârlı ama hata payı az', 'Profitable, with little room for error') : t('Plan sağlam', 'A solid plan'),
            message: need ? t(`Reklam bütçesi ancak ${n(need, 0)} siparişten sonra çıkıyor; siz ${n(x.orders, 0)} sipariş bekliyorsunuz.`, `The ad budget is covered only after ${n(need, 0)} orders; you expect ${n(x.orders, 0)}.`) : t('Reklam harcamadan önce bile her siparişte zarar var; sipariş arttıkça kayıp büyür.', 'Each order loses money even before ads, so more orders mean a bigger loss.'),
            recommendation: limit > 0 ? t(`Aynı sipariş sayısında zarar etmeden çıkabileceğiniz en yüksek indirim ${p(limit)}. İndirimi sepet alt limitine bağlamak kargo payını da düşürür.`, `With the same number of orders the largest loss-free discount is ${p(limit)}. Tying the discount to a minimum basket also dilutes shipping.`) : t('İndirim olmadan da plan kâr etmiyor. Reklam bütçesini, kargoyu veya ürün seçimini değiştirin.', 'The plan is not profitable even without a discount. Change the ad budget, shipping or product mix.'),
        }
    },
}

// ─── İndirim hacim planlayıcı ───────────────────────────

function disc(c: Ctx) {
    const m = c.n.original_margin / 100, d = c.n.discount_offered / 100
    const oldProfit = c.n.unit_price * m
    const newProfit = c.n.unit_price * (m - d)
    const mult = m - d > 0 ? m / (m - d) : null
    return { oldProfit, newProfit, mult, newMargin: d < 1 ? (m - d) / (1 - d) * 100 : null, units: mult === null ? null : Math.ceil(c.n.current_monthly_units * mult) }
}
const discount: ToolLogic = {
    slug: 'bfcm-discount-planner', currency: 'TRY',
    inputs: [
        { id: 'unit_price', label: l('Normal fiyat (KDV hariç)', 'Regular price (excl. VAT)'), type: 'currency', defaultValue: 500 },
        { id: 'original_margin', label: l('Normal fiyattaki kâr marjı', 'Margin at the regular price'), type: 'percent', defaultValue: 40, hint: l('Ürün, kargo ve komisyon çıktıktan sonra kalan pay.', 'What is left after product, shipping and commission.') },
        { id: 'discount_offered', label: l('Planlanan indirim', 'Planned discount'), type: 'percent', defaultValue: 15 },
        { id: 'current_monthly_units', label: l('Mevcut aylık satış adedi', 'Current monthly units'), type: 'number', defaultValue: 200 },
    ],
    results: [
        { id: 'extra_percent', primary: true, label: l('Aynı kâr için satış artışı', 'Sales increase needed for the same profit'), type: 'percent', formula: (c) => { const v = disc(c).mult; return v === null ? null : r1((v - 1) * 100) }, sentiment: (v) => (v <= 40 ? 'positive' : v <= 100 ? 'neutral' : 'negative') },
        { id: 'units_needed', label: l('Gereken toplam satış', 'Total units needed'), type: 'number', formula: (c) => disc(c).units },
        { id: 'extra_units_needed', label: l('Ek satış adedi', 'Extra units'), type: 'number', formula: (c) => { const u = disc(c).units; return u === null ? null : Math.max(0, u - c.n.current_monthly_units) } },
        { id: 'new_margin', label: l('İndirim sonrası kâr marjı', 'Margin after the discount'), type: 'percent', formula: (c) => orNull(disc(c).newMargin, r1), sentiment: band(20, 8), description: l('İndirimli fiyata oranı', 'Relative to the discounted price') },
        { id: 'unit_profit_after', label: l('Birim kâr: indirimden sonra', 'Unit profit after the discount'), type: 'currency', formula: (c) => r2(disc(c).newProfit), sentiment: signed },
        { id: 'half_discount', isLocked: true, label: l('İndirim yarıya inerse gereken artış', 'Increase needed with half the discount'), type: 'percent', formula: (c) => { const m = c.n.original_margin / 100, d = c.n.discount_offered / 200; return m - d > 0 ? r1((m / (m - d) - 1) * 100) : null } },
        { id: 'price_increase_room', isLocked: true, label: l('Aynı oranda zam yapsanız kaybetmeyi göze alabileceğiniz satış', 'Sales you could lose if you raised prices instead'), type: 'percent', formula: (c) => { const m = c.n.original_margin / 100, d = c.n.discount_offered / 100; return m + d > 0 ? r1(d / (m + d) * 100) : null } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const x = disc(c)
        if (x.mult === null) return { value: p(c.n.discount_offered, 0), level: 'danger', title: t('İndirim marjın tamamını yiyor', 'The discount consumes the whole margin'), message: t(`Birim kâr ${m(x.oldProfit)} iken ${m(x.newProfit)} olur. Hiçbir satış adedi bunu telafi etmez.`, `Unit profit goes from ${m(x.oldProfit)} to ${m(x.newProfit)}. No sales volume can make up for that.`), recommendation: t(`İndirimi ${p(c.n.original_margin / 2, 0)} altında tutun ya da indirim yerine hediye ürün ve ücretsiz kargo deneyin.`, `Keep the discount under ${p(c.n.original_margin / 2, 0)}, or try a gift or free shipping instead.`) }
        const extra = (x.mult - 1) * 100
        const level = extra > 100 ? 'danger' : extra > 40 ? 'warning' : 'success'
        return {
            value: `+${p(extra, 0)}`, level,
            title: level === 'danger' ? t('Satışlar iki kattan fazla artmalı', 'Sales must more than double') : level === 'warning' ? t('Ciddi bir artış gerekiyor', 'You need a serious lift') : t('Ulaşılabilir bir artış', 'A reachable lift'),
            message: t(`${p(c.n.discount_offered, 0)} indirim birim kârı ${m(x.oldProfit)} tutarından ${m(x.newProfit)} tutarına indiriyor. Aynı toplam kâr için satışların ${p(extra, 0)} artması gerekir.`, `A ${p(c.n.discount_offered, 0)} discount cuts unit profit from ${m(x.oldProfit)} to ${m(x.newProfit)}. Sales must rise ${p(extra, 0)} for the same total profit.`),
            recommendation: level === 'success' ? t('Geçmiş kampanyalarınızda bu artışı yakaladıysanız devam edin; kampanya sonrası düşüşü de hesaba katın.', 'Go ahead if past campaigns reached this lift, and allow for the dip after the campaign.') : t('Daha düşük indirimi yalnızca belirli ürünlere veya sepet limitine bağlayın; gereken artış hızla azalır.', 'Offer a smaller discount on selected products or above a basket limit; the required lift falls quickly.'),
        }
    },
}

// ─── UTM ────────────────────────────────────────────────

const slugify = (s: string) => s.trim().toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/\s+/g, '_')

export function buildUtm(t: Record<string, string>): string | null {
    const raw = (t.website_url || '').trim()
    if (!raw) return null
    let url: URL
    try { url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`) } catch { return null }
    if (!url.hostname.includes('.')) return null
    for (const [key, id] of [['utm_source', 'source'], ['utm_medium', 'medium'], ['utm_campaign', 'campaign_name'], ['utm_term', 'term'], ['utm_content', 'content']]) {
        const v = slugify(t[id] || '')
        if (v) url.searchParams.set(key, v)
    }
    return url.toString()
}

const utm: ToolLogic = {
    slug: 'utm-builder', currency: 'TRY',
    inputs: [
        { id: 'website_url', label: l('Sayfa adresi', 'Page URL'), type: 'text', defaultValue: 'https://ornek.com/urun' },
        { id: 'source', label: l('Kaynak (utm_source)', 'Source (utm_source)'), type: 'text', defaultValue: 'instagram', hint: l('Trafik nereden geliyor: google, instagram, bulten.', 'Where traffic comes from: google, instagram, newsletter.') },
        { id: 'medium', label: l('Ortam (utm_medium)', 'Medium (utm_medium)'), type: 'text', defaultValue: 'paid_social', hint: l('GA4 kanalları için: cpc, paid_social, email, affiliate, referral.', 'For GA4 channels: cpc, paid_social, email, affiliate, referral.') },
        { id: 'campaign_name', label: l('Kampanya (utm_campaign)', 'Campaign (utm_campaign)'), type: 'text', defaultValue: 'yaz_indirimi_2027' },
        { id: 'content', label: l('İçerik (utm_content), isteğe bağlı', 'Content (utm_content), optional'), type: 'text', defaultValue: '', hint: l('Aynı kampanyadaki reklamları ayırır: video_a, gorsel_b.', 'Separates ads in one campaign: video_a, image_b.') },
        { id: 'term', label: l('Anahtar kelime (utm_term), isteğe bağlı', 'Keyword (utm_term), optional'), type: 'text', defaultValue: '' },
    ],
    results: [
        { id: 'utm_url', primary: true, copyable: true, label: l('Etiketli bağlantınız', 'Your tagged link'), type: 'text', formula: (c) => buildUtm(c.t) },
        {
            id: 'utm_check', label: l('Kontrol', 'Check'), type: 'text', formula: (c) => {
                const { t } = say(c)
                if (!buildUtm(c.t)) return t('Geçerli bir sayfa adresi yazın.', 'Enter a valid page URL.')
                const missing = [['source', 'utm_source'], ['medium', 'utm_medium'], ['campaign_name', 'utm_campaign']].filter(([id]) => !(c.t[id] || '').trim()).map(([, k]) => k)
                if (missing.length) return t(`Eksik: ${missing.join(', ')}`, `Missing: ${missing.join(', ')}`)
                return t('Bağlantı kullanıma hazır. Büyük harf, boşluk ve Türkçe karakterler düzeltildi.', 'The link is ready. Capitals, spaces and Turkish characters were normalized.')
            },
        },
    ],
}

export const campaignLogic: ToolLogic[] = [bfcm, discount, utm]
