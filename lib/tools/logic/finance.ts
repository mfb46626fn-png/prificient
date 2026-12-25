import type { Ctx, ToolLogic } from '../types'
import { EX_VAT_HINT, bad, band, div, exVat, l, r1, r2, say, signed, vatInput } from './helpers'

// ─── Gerçek kâr simülatörü ──────────────────────────────

function sim(c: Ctx) {
    const kept = exVat(c.n.revenue, c) * (1 - c.n.return_rate / 100)
    const cogs = kept * (c.n.cogs_percent / 100)
    const commission = kept * (c.n.commission_percent / 100)
    const expenses = cogs + commission + c.n.ad_spend + c.n.shipping_total + c.n.misc_fees
    const net = kept - expenses
    return { kept, cogs, commission, expenses, net, margin: kept > 0 ? (net / kept) * 100 : null }
}

const profitSimulator: ToolLogic = {
    slug: 'profit-simulator',
    currency: 'TRY',
    inputs: [
        { id: 'revenue', label: l('Aylık ciro (KDV dahil)', 'Monthly sales (incl. VAT)'), type: 'currency', defaultValue: 300000 },
        vatInput(),
        { id: 'return_rate', label: l('İade ve iptal oranı', 'Return and cancellation rate'), type: 'percent', defaultValue: 8 },
        { id: 'cogs_percent', label: l('Ürün maliyeti oranı', 'Product cost ratio'), type: 'percent', defaultValue: 40, hint: l('KDV hariç alış maliyeti ÷ KDV hariç satış.', 'Cost excl. VAT ÷ sales excl. VAT.') },
        { id: 'commission_percent', label: l('Pazaryeri / ödeme komisyonu', 'Marketplace / payment commission'), type: 'percent', defaultValue: 12, hint: l('KDV hariç satışa oranı.', 'As a share of sales excluding VAT.') },
        { id: 'ad_spend', label: l('Reklam harcaması', 'Ad spend'), type: 'currency', defaultValue: 30000 },
        { id: 'shipping_total', label: l('Toplam kargo gideri', 'Total shipping cost'), type: 'currency', defaultValue: 35000, hint: l('İade kargoları dahil, KDV hariç.', 'Including return shipping, excluding VAT.') },
        { id: 'misc_fees', label: l('Sabit ve diğer giderler', 'Fixed and other costs'), type: 'currency', defaultValue: 20000, hint: l('Kira, personel, yazılım, muhasebe, paketleme.', 'Rent, staff, software, accounting, packaging.') },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Aylık net kâr', 'Monthly net profit'), type: 'currency', formula: (c) => r2(sim(c).net), sentiment: signed, description: l('Gelir/kurumlar vergisinden önce', 'Before income tax') },
        { id: 'profit_margin', label: l('Net kâr marjı', 'Net margin'), type: 'percent', formula: (c) => { const v = sim(c).margin; return v === null ? null : r1(v) }, sentiment: band(15, 5) },
        { id: 'net_revenue', label: l('Gerçek net satış', 'True net sales'), type: 'currency', formula: (c) => r2(sim(c).kept), description: l('KDV ve iadeler çıktıktan sonra', 'After VAT and returns') },
        { id: 'gross_profit', label: l('Brüt kâr', 'Gross profit'), type: 'currency', formula: (c) => { const s = sim(c); return r2(s.kept - s.cogs) }, sentiment: signed },
        { id: 'total_expenses', label: l('Toplam gider', 'Total costs'), type: 'currency', formula: (c) => r2(sim(c).expenses), sentiment: bad },
        { id: 'kept_per_100', label: l('Her 100 ₺ cirodan kalan', 'Kept from every ₺100 of sales'), type: 'currency', formula: (c) => { const v = div(sim(c).net * 100, c.n.revenue); return v === null ? null : r2(v) }, sentiment: signed },
        { id: 'annual_projection', isLocked: true, label: l('Aynı tempoda 12 aylık kâr', '12-month profit at this pace'), type: 'currency', formula: (c) => r2(sim(c).net * 12), sentiment: signed },
        { id: 'roi', isLocked: true, label: l('Harcanan paraya göre getiri (ROI)', 'Return on money spent (ROI)'), type: 'percent', formula: (c) => { const s = sim(c); const v = div(s.net * 100, s.expenses); return v === null ? null : r1(v) }, sentiment: band(20, 5) },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const s = sim(c)
        const margin = s.margin ?? 0
        const items: [string, number][] = [
            [t('ürün maliyeti', 'product cost'), s.cogs], [t('komisyon', 'commission'), s.commission],
            [t('reklam', 'ads'), c.n.ad_spend], [t('kargo', 'shipping'), c.n.shipping_total], [t('sabit giderler', 'fixed costs'), c.n.misc_fees],
        ]
        const top = [...items].sort((a, b) => b[1] - a[1])[0]
        const level = margin < 5 ? 'danger' : margin < 15 ? 'warning' : 'success'
        return {
            value: p(margin), level,
            title: s.net <= 0 ? t('İşletme bu tabloda para kaybediyor', 'The business is losing money here') : level === 'danger' ? t('Kâr var ama hata payı yok', 'Profit, but no room for error') : level === 'warning' ? t('Kârlısınız, büyüme payınız sınırlı', 'Profitable, with limited room to grow') : t('Kârlılık güçlü', 'Strong profitability'),
            message: t(`Panelde ${m(c.n.revenue)} görünen ciro, KDV ve iadeler çıkınca ${m(s.kept)} oluyor. En çok ${top[0]} için harcıyorsunuz: ${m(top[1])}.`, `Sales of ${m(c.n.revenue)} on your dashboard become ${m(s.kept)} after VAT and returns. Your largest cost is ${top[0]}: ${m(top[1])}.`),
            recommendation: s.net <= 0
                ? t(`Başa baş için aylık ${m(-s.net)} gider azaltmanız gerekir. Önce ${top[0]} kalemini ele alın.`, `You need to cut ${m(-s.net)} a month to break even. Start with ${top[0]}.`)
                : t(`En büyük gideriniz olan ${top[0]} kaleminde %10 iyileşme aylık kârı ${m(s.net + top[1] * 0.1)} yapar.`, `A 10% improvement in ${top[0]} would bring monthly profit to ${m(s.net + top[1] * 0.1)}.`),
        }
    },
}

// ─── Başa baş ROAS ──────────────────────────────────────

function beRoas(c: Ctx) {
    const price = c.n.selling_price
    const net = exVat(price, c)
    const margin = net - c.n.cogs - c.n.shipping - net * (c.n.fees / 100)
    const r = c.n.return_rate / 100
    // İade edilen siparişte satış geri gider, gidiş ve dönüş kargosu kalır
    const contribution = (1 - r) * margin - r * c.n.shipping * 2
    const roas = contribution > 0 ? price / contribution : null
    return { price, net, margin, contribution, roas }
}

const breakEvenRoas: ToolLogic = {
    slug: 'break-even-roas',
    currency: 'TRY',
    inputs: [
        { id: 'selling_price', label: l('Satış fiyatı (KDV dahil)', 'Selling price (incl. VAT)'), type: 'currency', defaultValue: 600, hint: l('Reklam panelindeki ciro genellikle KDV dahil tutardır.', 'Ad platforms usually report revenue including VAT.') },
        vatInput(),
        { id: 'cogs', label: l('Ürün maliyeti', 'Product cost'), type: 'currency', defaultValue: 180, hint: EX_VAT_HINT },
        { id: 'shipping', label: l('Kargo ve paketleme', 'Shipping and packaging'), type: 'currency', defaultValue: 85, hint: EX_VAT_HINT },
        { id: 'fees', label: l('Komisyon oranı', 'Commission rate'), type: 'percent', defaultValue: 4, hint: l('Kendi sitenizde ödeme komisyonu, pazaryerinde kategori komisyonu.', 'Payment fee on your own store, category commission on a marketplace.') },
        { id: 'return_rate', label: l('İade oranı', 'Return rate'), type: 'percent', defaultValue: 8 },
    ],
    results: [
        { id: 'break_even_roas', primary: true, label: l('Başa baş ROAS', 'Break-even ROAS'), type: 'multiple', formula: (c) => { const v = beRoas(c).roas; return v === null ? null : r2(v) }, sentiment: (v) => (v <= 2.5 ? 'positive' : v <= 4 ? 'neutral' : 'negative'), description: l('Panelde bunun altındaki her kampanya zarar yazar', 'Any campaign below this in your ad panel loses money') },
        { id: 'max_cpa', label: l('Sipariş başına azami reklam (CPA)', 'Maximum ad cost per order (CPA)'), type: 'currency', formula: (c) => Math.max(0, r2(beRoas(c).contribution)) },
        { id: 'net_margin_tl', label: l('Reklam öncesi kâr (iadesiz sipariş)', 'Profit before ads (kept order)'), type: 'currency', formula: (c) => r2(beRoas(c).margin), sentiment: signed },
        { id: 'net_margin_pct', label: l('Reklam öncesi marj', 'Margin before ads'), type: 'percent', formula: (c) => { const b = beRoas(c); const v = div(b.margin * 100, b.net); return v === null ? null : r1(v) }, sentiment: band(35, 20) },
        { id: 'safe_roas_target', isLocked: true, label: l('%10 net kâr için hedef ROAS', 'Target ROAS for a 10% net profit'), type: 'multiple', formula: (c) => { const b = beRoas(c); const v = div(b.price, b.contribution - b.net * 0.1); return v === null ? null : r2(v) } },
        { id: 'target_cpa', isLocked: true, label: l('%10 net kâr için hedef CPA', 'Target CPA for a 10% net profit'), type: 'currency', formula: (c) => { const b = beRoas(c); return Math.max(0, r2(b.contribution - b.net * 0.1)) } },
    ],
    insight: (c) => {
        const { t, m, n } = say(c)
        const b = beRoas(c)
        if (b.roas === null) return { value: '—', level: 'danger', title: t('Bu ürün reklamla satılmaya uygun değil', 'This product cannot be sold with ads'), message: t(`Reklama hiç para harcamadan da sipariş başına ${m(b.contribution)} kalıyor. Hiçbir ROAS değeri bunu kâra çevirmez.`, `Even with no ad spend you are left with ${m(b.contribution)} per order. No ROAS can turn that into profit.`), recommendation: t('Fiyatı artırın, paket ürün yapın ya da kargo ve ürün maliyetini düşürün.', 'Raise the price, sell bundles, or cut shipping and product cost.') }
        const target = div(b.price, b.contribution - b.net * 0.1)
        const level = b.roas > 4 ? 'danger' : b.roas > 2.5 ? 'warning' : 'success'
        return {
            value: `${n(b.roas)}x`, level,
            title: level === 'danger' ? t('Reklamla kâr etmek zor', 'Hard to profit with ads') : level === 'warning' ? t('Hedef ulaşılabilir ama dar', 'Reachable, but tight') : t('Reklam için rahat bir marj', 'A comfortable margin for ads'),
            message: t(`Bir sipariş için en fazla ${m(b.contribution)} reklam harcayabilirsiniz. ROAS ${n(b.roas)} iken kâr sıfırdır.`, `You can spend at most ${m(b.contribution)} on ads per order. At a ROAS of ${n(b.roas)} profit is zero.`),
            recommendation: target ? t(`Kampanya hedefini ${n(target)} ROAS veya ${m(b.price / target)} CPA olarak girin; bu, iadelerden sonra %10 net kâr bırakır.`, `Set your campaign target to a ROAS of ${n(target)} or a CPA of ${m(b.price / target)}, which leaves a 10% net profit after returns.`) : t('Bu marjla %10 net kâr hedefi mümkün değil; önce marjı büyütün.', 'A 10% net profit is not possible at this margin; improve the margin first.'),
        }
    },
}

// ─── Başa baş noktası ───────────────────────────────────

function be(c: Ctx) {
    const net = exVat(c.n.selling_price, c)
    const cm = net * (1 - c.n.commission_percent / 100) - c.n.product_cost - c.n.shipping_per_unit
    const fixed = c.n.fixed_costs + c.n.ad_spend_monthly
    const units = cm > 0 ? Math.ceil(fixed / cm) : null
    return { net, cm, fixed, units, targetUnits: cm > 0 ? Math.ceil((fixed + c.n.target_profit) / cm) : null }
}

const breakEven: ToolLogic = {
    slug: 'breakeven-calculator',
    currency: 'TRY',
    inputs: [
        { id: 'selling_price', label: l('Satış fiyatı (KDV dahil)', 'Selling price (incl. VAT)'), type: 'currency', defaultValue: 600 },
        vatInput(),
        { id: 'product_cost', label: l('Ürün maliyeti (birim)', 'Product cost per unit'), type: 'currency', defaultValue: 180, hint: EX_VAT_HINT },
        { id: 'shipping_per_unit', label: l('Kargo ve paketleme (birim)', 'Shipping and packaging per unit'), type: 'currency', defaultValue: 90, hint: EX_VAT_HINT },
        { id: 'commission_percent', label: l('Komisyon oranı', 'Commission rate'), type: 'percent', defaultValue: 12, hint: l('KDV hariç satışa oranı.', 'As a share of sales excluding VAT.') },
        { id: 'fixed_costs', label: l('Aylık sabit giderler', 'Monthly fixed costs'), type: 'currency', defaultValue: 25000, hint: l('Kira, maaş, yazılım, muhasebe.', 'Rent, salaries, software, accounting.') },
        { id: 'ad_spend_monthly', label: l('Aylık reklam bütçesi', 'Monthly ad budget'), type: 'currency', defaultValue: 10000 },
        { id: 'target_profit', label: l('Hedef aylık kâr', 'Target monthly profit'), type: 'currency', defaultValue: 30000 },
    ],
    results: [
        { id: 'breakeven_units', primary: true, label: l('Başa baş noktası (adet / ay)', 'Break-even point (units / month)'), type: 'number', formula: (c) => be(c).units, description: l('Bu adetten sonraki her satış kâra yazar', 'Every sale after this adds profit') },
        { id: 'breakeven_revenue', label: l('Başa baş cirosu (KDV dahil)', 'Break-even sales (incl. VAT)'), type: 'currency', formula: (c) => { const u = be(c).units; return u === null ? null : r2(u * c.n.selling_price) } },
        { id: 'daily_units', label: l('Günde kaç satış?', 'Sales per day'), type: 'number', formula: (c) => { const u = be(c).units; return u === null ? null : r1(u / 30) } },
        { id: 'target_units', label: l('Hedef kâr için adet / ay', 'Units / month for target profit'), type: 'number', formula: (c) => be(c).targetUnits },
        { id: 'contribution_margin', label: l('Birim katkı payı', 'Contribution per unit'), type: 'currency', formula: (c) => r2(be(c).cm), sentiment: signed, description: l('Her satışın sabit giderlere katkısı', 'What each sale adds toward fixed costs') },
        { id: 'contribution_margin_pct', label: l('Katkı payı oranı', 'Contribution margin'), type: 'percent', formula: (c) => { const b = be(c); const v = div(b.cm * 100, b.net); return v === null ? null : r1(v) }, sentiment: band(35, 20) },
        { id: 'profit_at_100', isLocked: true, label: l('Ayda 100 satışta kâr', 'Profit at 100 sales a month'), type: 'currency', formula: (c) => r2(100 * be(c).cm - be(c).fixed), sentiment: signed },
        { id: 'profit_at_500', isLocked: true, label: l('Ayda 500 satışta kâr', 'Profit at 500 sales a month'), type: 'currency', formula: (c) => r2(500 * be(c).cm - be(c).fixed), sentiment: signed },
    ],
    insight: (c) => {
        const { t, m, n } = say(c)
        const b = be(c)
        if (b.units === null) return { value: m(b.cm), level: 'danger', title: t('Başa baş noktası yok', 'There is no break-even point'), message: t(`Her satışta ${m(Math.abs(b.cm))} kaybediyorsunuz. Daha çok satmak zararı büyütür.`, `You lose ${m(Math.abs(b.cm))} on every sale. Selling more only grows the loss.`), recommendation: t('Sabit giderlerden önce birim fiyat, ürün maliyeti ve kargoyu düzeltin.', 'Fix price, product cost and shipping before looking at fixed costs.') }
        const daily = b.units / 30
        const newCm = b.cm + b.net * 0.05 * (1 - c.n.commission_percent / 100)
        const lower = Math.ceil(b.fixed / newCm)
        const level = daily > 15 ? 'danger' : daily > 5 ? 'warning' : 'success'
        return {
            value: t(`${n(b.units, 0)} adet/ay`, `${n(b.units, 0)} units/mo`), level,
            title: level === 'success' ? t('Ulaşılabilir bir eşik', 'A reachable threshold') : level === 'warning' ? t('Düzenli satış şart', 'You need steady sales') : t('Eşik yüksek', 'A high threshold'),
            message: t(`Kâra geçmek için günde yaklaşık ${n(daily, 1)} satış gerekiyor. Her satış ${m(b.fixed)} tutarındaki sabit gidere ${m(b.cm)} katkı veriyor.`, `You need about ${n(daily, 1)} sales a day to turn a profit. Each sale adds ${m(b.cm)} toward ${m(b.fixed)} of fixed costs.`),
            recommendation: t(`Fiyatı %5 artırmak eşiği ${n(lower, 0)} adede indirir. Sabit giderde ${m(b.cm * 10)} tasarruf ise 10 satışa eşdeğerdir.`, `Raising the price 5% lowers the threshold to ${n(lower, 0)} units. Saving ${m(b.cm * 10)} in fixed costs equals 10 sales.`),
        }
    },
}

// ─── Ürün fiyatlandırma ─────────────────────────────────

function pricing(c: Ctx, margin = c.n.desired_margin / 100) {
    const v = (Number(c.t.vat_rate) || 0) / 100
    const cost = c.n.product_cost + c.n.shipping_cost + c.n.ad_cost
    const k = 1 - margin - c.n.commission_percent / 100
    const net = k > 0 ? cost / k : null
    return { cost, net, price: net === null ? null : net * (1 + v), v }
}
const charm = (p: number) => { const x = Math.ceil(p / 10) * 10 - 0.1; return x < p ? x + 10 : x }

const productPricing: ToolLogic = {
    slug: 'product-pricing-calculator',
    currency: 'TRY',
    inputs: [
        { id: 'product_cost', label: l('Ürün maliyeti', 'Product cost'), type: 'currency', defaultValue: 180, hint: EX_VAT_HINT },
        { id: 'shipping_cost', label: l('Kargo ve paketleme', 'Shipping and packaging'), type: 'currency', defaultValue: 90, hint: l('Alıcı ödüyorsa 0 yazın.', 'Enter 0 if the buyer pays.') },
        { id: 'ad_cost', label: l('Sipariş başına reklam', 'Ad cost per order'), type: 'currency', defaultValue: 40 },
        { id: 'commission_percent', label: l('Komisyon oranı', 'Commission rate'), type: 'percent', defaultValue: 12, hint: l('KDV hariç satışa oranı.', 'As a share of sales excluding VAT.') },
        { id: 'desired_margin', label: l('Hedef net kâr marjı', 'Target net margin'), type: 'percent', defaultValue: 20, max: 95 },
        vatInput(),
    ],
    results: [
        { id: 'ideal_price', primary: true, label: l('Etiket fiyatı (KDV dahil)', 'Shelf price (incl. VAT)'), type: 'currency', formula: (c) => { const v = pricing(c).price; return v === null ? null : r2(v) } },
        { id: 'net_price', label: l('KDV hariç fiyat', 'Price excl. VAT'), type: 'currency', formula: (c) => { const v = pricing(c).net; return v === null ? null : r2(v) } },
        { id: 'profit_per_unit', label: l('Birim net kâr', 'Net profit per unit'), type: 'currency', formula: (c) => { const v = pricing(c).net; return v === null ? null : r2(v * c.n.desired_margin / 100) }, sentiment: signed },
        { id: 'markup', label: l('Ürün maliyetine göre çarpan', 'Multiple of product cost'), type: 'multiple', formula: (c) => { const v = pricing(c).net; const d = v === null ? null : div(v, c.n.product_cost); return d === null ? null : r2(d) }, description: l('KDV hariç fiyat ÷ ürün maliyeti', 'Price excl. VAT ÷ product cost') },
        { id: 'min_price', label: l('Zarar etmeyen en düşük fiyat', 'Lowest price without a loss'), type: 'currency', formula: (c) => { const v = pricing(c, 0).price; return v === null ? null : r2(v) }, description: l('KDV dahil', 'Incl. VAT') },
        { id: 'psychological_price', isLocked: true, label: l('Önerilen psikolojik fiyat', 'Suggested charm price'), type: 'currency', formula: (c) => { const v = pricing(c).price; return v === null ? null : r2(charm(v)) } },
        { id: 'max_discount', isLocked: true, label: l('Zarar etmeden yapılabilecek azami indirim', 'Largest discount without a loss'), type: 'percent', formula: (c) => { const a = pricing(c).price, b = pricing(c, 0).price; return a === null || b === null || a <= 0 ? null : Math.max(0, r1((1 - b / a) * 100)) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const x = pricing(c), floor = pricing(c, 0).price
        if (x.price === null || x.net === null || floor === null) return { value: '—', level: 'danger', title: t('Bu marj mümkün değil', 'This margin is not possible'), message: t('Komisyon ile hedef marjın toplamı %100’ü buluyor; hiçbir fiyat bu hedefi karşılamaz.', 'Commission plus target margin reaches 100%, so no price can meet the goal.'), recommendation: t('Hedef marjı veya komisyonu düşürün.', 'Lower the target margin or the commission.') }
        const c9 = charm(x.price)
        const level = c.n.desired_margin >= 20 ? 'success' : c.n.desired_margin >= 10 ? 'warning' : 'danger'
        const maxDisc = x.price > 0 ? (1 - floor / x.price) * 100 : 0
        return {
            value: m(c9), level,
            title: level === 'success' ? t('İndirime ve iadeye yer bırakan fiyat', 'A price with room for discounts and returns') : level === 'warning' ? t('Fiyat çalışır, indirim payı dar', 'Workable price, little room to discount') : t('Hedef marj çok düşük', 'The target margin is very low'),
            message: t(`${m(c9)} etiketi hedefinizi karşılar. Müşterinin ödediği tutarın ${m(x.price - x.net)} kadarı KDV'dir ve size kalmaz.`, `A ${m(c9)} price tag meets your goal. ${m(x.price - x.net)} of what the customer pays is VAT and is not yours to keep.`),
            recommendation: t(`Zarar etmeden en fazla ${p(maxDisc)} indirim yapabilirsiniz. Kampanya planınız bunu aşıyorsa etiketi baştan yüksek belirleyin.`, `You can discount at most ${p(maxDisc)} without a loss. If your campaign plan goes beyond that, start from a higher price.`),
        }
    },
}

export const financeLogic: ToolLogic[] = [profitSimulator, breakEvenRoas, breakEven, productPricing]
