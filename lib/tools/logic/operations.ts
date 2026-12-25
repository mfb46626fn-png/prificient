import type { Ctx, ToolLogic } from '../types'
import { MACRO, PAYMENTS } from '../rates'
import { EX_VAT_HINT, bad, band, div, exVat, l, r1, r2, say, signed, vatInput } from './helpers'

const orNull = (v: number | null, f = r2) => (v === null ? null : f(v))

// ─── İade maliyeti ──────────────────────────────────────

function ret(c: Ctx) {
    const returns = c.n.monthly_orders * c.n.return_rate / 100
    const productCost = c.n.avg_order_value * (1 - c.n.gross_margin / 100)
    const perReturn = c.n.shipping_cost_one_way + c.n.return_shipping_cost + c.n.handling_cost + productCost * c.n.unsellable_percent / 100
    const lostMargin = returns * c.n.avg_order_value * c.n.gross_margin / 100
    const kept = c.n.monthly_orders - returns
    return { returns, perReturn, direct: returns * perReturn, lostMargin, kept, keptProfit: kept * c.n.avg_order_value * c.n.gross_margin / 100 }
}
const returnCost: ToolLogic = {
    slug: 'return-cost-calculator', currency: 'TRY',
    inputs: [
        { id: 'monthly_orders', label: l('Aylık sipariş', 'Monthly orders'), type: 'number', defaultValue: 400 },
        { id: 'avg_order_value', label: l('Ortalama sipariş tutarı (KDV hariç)', 'Average order value (excl. VAT)'), type: 'currency', defaultValue: 500 },
        { id: 'return_rate', label: l('İade oranı', 'Return rate'), type: 'percent', defaultValue: 12, hint: l('İade edilen sipariş ÷ toplam sipariş.', 'Returned orders ÷ total orders.') },
        { id: 'shipping_cost_one_way', label: l('Gidiş kargosu', 'Outbound shipping'), type: 'currency', defaultValue: 82 },
        { id: 'return_shipping_cost', label: l('Dönüş kargosu', 'Return shipping'), type: 'currency', defaultValue: 82, hint: l('Cayma hakkı iadelerinde bu bedel satıcıya aittir.', 'In Türkiye the seller pays this for right-of-withdrawal returns.') },
        { id: 'handling_cost', label: l('İade başına işçilik ve paketleme', 'Handling and repacking per return'), type: 'currency', defaultValue: 25 },
        { id: 'unsellable_percent', label: l('Yeniden satılamayan iade payı', 'Share of returns that cannot be resold'), type: 'percent', defaultValue: 10 },
        { id: 'gross_margin', label: l('Ürün kâr marjı', 'Product margin'), type: 'percent', defaultValue: 50, hint: l('Yalnızca ürün maliyeti düşülmüş marj.', 'Margin after product cost only.') },
    ],
    results: [
        { id: 'monthly_return_cost', primary: true, label: l('İadelerin aylık doğrudan maliyeti', 'Direct monthly cost of returns'), type: 'currency', formula: (c) => r2(ret(c).direct), sentiment: bad },
        { id: 'cost_per_return', label: l('Bir iadenin maliyeti', 'Cost of one return'), type: 'currency', formula: (c) => r2(ret(c).perReturn), description: l('Kargo, işçilik ve değer kaybı', 'Shipping, handling and lost value') },
        { id: 'monthly_returns', label: l('Aylık iade adedi', 'Returns per month'), type: 'number', formula: (c) => Math.round(ret(c).returns) },
        { id: 'revenue_lost', label: l('Geri ödenen ciro', 'Refunded sales'), type: 'currency', formula: (c) => r2(ret(c).returns * c.n.avg_order_value), sentiment: bad },
        { id: 'cost_per_kept_order', label: l('Kalan her siparişe düşen iade yükü', 'Return cost per kept order'), type: 'currency', formula: (c) => orNull(div(ret(c).direct, ret(c).kept)), description: l('Fiyatınıza eklemeniz gereken tutar', 'What your price needs to cover') },
        { id: 'total_impact', isLocked: true, label: l('Kaybedilen kârla birlikte toplam etki', 'Total impact including lost profit'), type: 'currency', formula: (c) => r2(ret(c).direct + ret(c).lostMargin), sentiment: bad },
        {
            id: 'savings_5pct', isLocked: true, label: l('İade oranı 3 puan düşerse aylık kazanç', 'Monthly gain if returns fall by 3 points'), type: 'currency', sentiment: signed, formula: (c) => {
                const cut = Math.min(3, c.n.return_rate) / 100 * c.n.monthly_orders
                return r2(cut * (ret(c).perReturn + c.n.avg_order_value * c.n.gross_margin / 100))
            },
        },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const x = ret(c)
        const share = x.keptProfit > 0 ? x.direct / x.keptProfit * 100 : 100
        const level = share > 20 ? 'danger' : share > 8 ? 'warning' : 'success'
        return {
            value: m(x.direct), level,
            title: level === 'danger' ? t('İadeler kârın önemli bölümünü yiyor', 'Returns eat a large part of your profit') : level === 'warning' ? t('İade yükü hissedilir düzeyde', 'Returns have a noticeable cost') : t('İade maliyeti kontrol altında', 'Return cost is under control'),
            message: t(`İadeler, kalan siparişlerin ürün kârının ${p(share)} kadarını götürüyor. Bir iadenin faturası ${m(x.perReturn)}; bu, ${Math.max(1, Math.ceil(x.perReturn / Math.max(1, c.n.avg_order_value * c.n.gross_margin / 100)))} satışın ürün kârına denk.`, `Returns take ${p(share)} of the product profit from kept orders. One return costs ${m(x.perReturn)}, the product profit of ${Math.max(1, Math.ceil(x.perReturn / Math.max(1, c.n.avg_order_value * c.n.gross_margin / 100)))} sale(s).`),
            recommendation: t('İade nedenlerini ürün bazında ayırın. En çok iade edilen beş ürünün beden tablosu, ölçü bilgisi ve fotoğraflarını düzeltmek genellikle en ucuz iyileştirmedir.', 'Split return reasons by product. Fixing size charts, dimensions and photos of the five most returned items is usually the cheapest improvement.'),
        }
    },
}

// ─── Stripe / PayPal ────────────────────────────────────

function pay(c: Ctx) {
    const a = c.n.transaction_amount
    const intl = c.t.is_international === '1', conv = c.t.conversion === '1'
    const fee = (k: typeof PAYMENTS.stripe) => a > 0 ? a * (k.rate + (intl ? k.international : 0) + (conv ? k.conversion : 0)) + k.fixed : 0
    return { a, stripe: fee(PAYMENTS.stripe), paypal: fee(PAYMENTS.paypal), own: a > 0 ? a * c.n.custom_rate / 100 + c.n.custom_fixed : 0 }
}
const stripePaypal: ToolLogic = {
    slug: 'stripe-paypal-fee-calculator', currency: 'USD',
    inputs: [
        { id: 'transaction_amount', label: l('Ortalama satış tutarı', 'Average sale amount'), type: 'currency', defaultValue: 50 },
        { id: 'monthly_orders', label: l('Aylık sipariş', 'Monthly orders'), type: 'number', defaultValue: 200 },
        { id: 'is_international', label: l('Müşterinin kartı', "Customer's card"), type: 'select', defaultValue: '0', options: [{ value: '0', label: l('ABD kartı (yurt içi)', 'US card (domestic)') }, { value: '1', label: l('Uluslararası kart (+%1,5)', 'International card (+1.5%)') }] },
        { id: 'conversion', label: l('Para birimi dönüşümü', 'Currency conversion'), type: 'select', defaultValue: '0', options: [{ value: '0', label: l('Yok', 'No') }, { value: '1', label: l('Var (Stripe %1, PayPal %3)', 'Yes (Stripe 1%, PayPal 3%)') }] },
        { id: 'custom_rate', label: l('Kendi sağlayıcınızın oranı', "Your own provider's rate"), type: 'percent', defaultValue: PAYMENTS.trMaxCardRate, hint: l("Varsayılan: TCMB'nin tek çekim ve ertesi gün ödeme için azami oranı.", "Default: the Central Bank of Türkiye's cap for single payments settled next day.") },
        { id: 'custom_fixed', label: l('Kendi sağlayıcınızın sabit ücreti', "Your own provider's fixed fee"), type: 'currency', defaultValue: 0 },
    ],
    results: [
        {
            id: 'cheapest', primary: true, label: l('En ucuz seçenek', 'Cheapest option'), type: 'text', formula: (c) => {
                const x = pay(c); if (x.a <= 0) return null
                const { t, m } = say(c, 'USD')
                const [name, fee] = ([['Stripe', x.stripe], ['PayPal', x.paypal], [t('Kendi sağlayıcınız', 'Your provider'), x.own]] as [string, number][]).sort((p, q) => p[1] - q[1])[0]
                return t(`${name}: işlem başına ${m(fee)}`, `${name}: ${m(fee)} per sale`)
            },
        },
        { id: 'stripe_fee', label: l('Stripe kesintisi', 'Stripe fee'), type: 'currency', formula: (c) => r2(pay(c).stripe) },
        { id: 'paypal_fee', label: l('PayPal kesintisi', 'PayPal fee'), type: 'currency', formula: (c) => r2(pay(c).paypal), description: l('PayPal Checkout tarifesi', 'PayPal Checkout rate') },
        { id: 'custom_fee', label: l('Kendi sağlayıcınızın kesintisi', "Your provider's fee"), type: 'currency', formula: (c) => r2(pay(c).own) },
        { id: 'fee_percent', label: l('Stripe efektif oranı', 'Stripe effective rate'), type: 'percent', formula: (c) => orNull(div(pay(c).stripe * 100, pay(c).a)) },
        { id: 'paypal_percent', label: l('PayPal efektif oranı', 'PayPal effective rate'), type: 'percent', formula: (c) => orNull(div(pay(c).paypal * 100, pay(c).a)) },
        { id: 'monthly_diff', isLocked: true, label: l('Stripe ile PayPal arasındaki yıllık fark', 'Yearly gap between Stripe and PayPal'), type: 'currency', formula: (c) => r2(Math.abs(pay(c).paypal - pay(c).stripe) * c.n.monthly_orders * 12) },
        { id: 'yearly_fee', isLocked: true, label: l('En ucuz seçenekle yıllık komisyon', 'Yearly fees with the cheapest option'), type: 'currency', formula: (c) => { const x = pay(c); return r2(Math.min(x.stripe, x.paypal, x.own) * c.n.monthly_orders * 12) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c, 'USD')
        const x = pay(c)
        const eff = x.a > 0 ? x.stripe / x.a * 100 : 0
        const gap = (x.paypal - x.stripe) * c.n.monthly_orders * 12
        return {
            value: t(`${m(Math.abs(gap))}/yıl`, `${m(Math.abs(gap))}/yr`), level: eff > 6 ? 'danger' : eff > 4 ? 'warning' : 'success',
            title: eff > 4 ? t('Sabit ücret ve ek oranlar sizi zorluyor', 'Fixed fee and surcharges weigh on you') : t('Komisyon normal düzeyde', 'Fees are at a normal level'),
            message: t(`${m(x.a)} satışta Stripe ${m(x.stripe)} (${p(eff, 2)}), PayPal ${m(x.paypal)} (${p(x.a > 0 ? x.paypal / x.a * 100 : 0, 2)}) keser. Bu hacimde yıllık fark ${m(Math.abs(gap))}.`, `On a ${m(x.a)} sale Stripe takes ${m(x.stripe)} (${p(eff, 2)}) and PayPal ${m(x.paypal)} (${p(x.a > 0 ? x.paypal / x.a * 100 : 0, 2)}). At this volume the yearly gap is ${m(Math.abs(gap))}.`),
            recommendation: t('PayPal Türkiye’de hizmet vermez, Stripe için de desteklenen bir ülkede şirket gerekir. Türkiye’de kurulu bir işletmeyseniz kendi sanal POS teklifinizi son iki alana yazıp karşılaştırın.', 'PayPal does not operate in Türkiye, and Stripe requires a company in a supported country. If your business is based in Türkiye, enter your virtual POS offer in the last two fields to compare.'),
        }
    },
}

// ─── Paket kârlılığı ────────────────────────────────────

function bundle(c: Ctx) {
    const q = Math.max(1, Math.round(c.n.bundle_quantity))
    const k = 1 - c.n.commission_percent / 100
    const unitNet = exVat(c.n.single_unit_price, c)
    const single = unitNet * k - c.n.single_unit_cost - c.n.shipping_per_order
    const price = c.n.single_unit_price * q * (1 - c.n.discount_percent / 100)
    const net = exVat(price, c)
    const profit = net * k - c.n.single_unit_cost * q - c.n.shipping_per_order
    const be = unitNet * q * k > 0 ? (1 - (c.n.single_unit_cost * q + c.n.shipping_per_order + Math.max(0, single)) / (unitNet * q * k)) * 100 : 0
    return { q, single, price, net, profit, margin: div(profit * 100, net), singleMargin: div(single * 100, unitNet), maxDiscount: Math.max(0, be) }
}
const bundleTool: ToolLogic = {
    slug: 'bundle-profit-calculator', currency: 'TRY',
    inputs: [
        { id: 'single_unit_price', label: l('Tekli satış fiyatı (KDV dahil)', 'Single price (incl. VAT)'), type: 'currency', defaultValue: 400 },
        vatInput(),
        { id: 'single_unit_cost', label: l('Birim ürün maliyeti', 'Product cost per unit'), type: 'currency', defaultValue: 120, hint: EX_VAT_HINT },
        { id: 'shipping_per_order', label: l('Sipariş başına kargo ve paketleme', 'Shipping and packaging per order'), type: 'currency', defaultValue: 90, hint: l('Paket tek kargoyla gider; avantaj buradan doğar.', 'A bundle ships once, which is where the gain comes from.') },
        { id: 'commission_percent', label: l('Komisyon oranı', 'Commission rate'), type: 'percent', defaultValue: 12 },
        { id: 'bundle_quantity', label: l('Paketteki adet', 'Units in the bundle'), type: 'number', defaultValue: 3, min: 1 },
        { id: 'discount_percent', label: l('Paket indirimi', 'Bundle discount'), type: 'percent', defaultValue: 20, hint: l('3 al 2 öde = %33,3 · 2 al 1 öde = %50 · 4 al 3 öde = %25', '3 for 2 = 33.3% · 2 for 1 = 50% · 4 for 3 = 25%') },
    ],
    results: [
        { id: 'bundle_profit', primary: true, label: l('Paket başına net kâr', 'Net profit per bundle'), type: 'currency', formula: (c) => r2(bundle(c).profit), sentiment: signed },
        { id: 'bundle_price', label: l('Paket fiyatı (KDV dahil)', 'Bundle price (incl. VAT)'), type: 'currency', formula: (c) => r2(bundle(c).price) },
        { id: 'single_profit', label: l('Tek ürün siparişinde kâr', 'Profit on a single-item order'), type: 'currency', formula: (c) => r2(bundle(c).single), sentiment: signed },
        { id: 'gain_vs_single', label: l('Tek siparişe göre ek kâr', 'Extra profit vs. a single order'), type: 'currency', formula: (c) => r2(bundle(c).profit - bundle(c).single), sentiment: signed, description: l('Aynı müşteriden, tek siparişte', 'From the same customer, in one order') },
        { id: 'bundle_margin', label: l('Paket kâr marjı', 'Bundle margin'), type: 'percent', formula: (c) => orNull(bundle(c).margin, r1), sentiment: band(15, 5) },
        { id: 'max_discount', isLocked: true, label: l('Tekli siparişten az kazandırmayan azami indirim', 'Largest discount that still beats a single order'), type: 'percent', formula: (c) => r1(bundle(c).maxDiscount) },
        { id: 'margin_delta', isLocked: true, label: l('Marj değişimi (puan)', 'Margin change (points)'), type: 'number', formula: (c) => { const b = bundle(c); return b.margin === null || b.singleMargin === null ? null : r1(b.margin - b.singleMargin) }, sentiment: signed },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const b = bundle(c)
        const level = b.profit <= 0 ? 'danger' : b.profit < b.single ? 'warning' : 'success'
        return {
            value: m(b.profit), level,
            title: level === 'danger' ? t('Paket zarar ettiriyor', 'The bundle loses money') : level === 'warning' ? t('Paket, tek siparişten az kazandırıyor', 'The bundle earns less than a single order') : t('Paket sipariş başına kârı artırıyor', 'The bundle raises profit per order'),
            message: t(`Tek ürünlü siparişte ${m(b.single)}, pakette ${m(b.profit)} kazanıyorsunuz. Daha çok ürün satıyor ama kargoyu bir kez ödüyorsunuz.`, `You earn ${m(b.single)} on a single-item order and ${m(b.profit)} on the bundle. You sell more units but pay shipping once.`),
            recommendation: t(`Paket indirimi ${p(b.maxDiscount)} sınırını aşmadıkça tek siparişten geri kalmazsınız.`, `As long as the discount stays under ${p(b.maxDiscount)} the bundle is no worse than a single order.`),
        }
    },
}

// ─── Dropshipping ───────────────────────────────────────

function drop(c: Ctx) {
    const net = exVat(c.n.selling_price, c)
    const r = c.n.refund_rate / 100
    // İade edilen siparişte satış geri gider, tedarik, kargo, reklam ve ödeme ücreti kalır
    const beforeAds = net * (1 - r) - net * c.n.payment_fee_percent / 100 - c.n.supplier_cost - c.n.shipping_cost
    return { net, beforeAds, profit: beforeAds - c.n.ad_cpa }
}
const dropship: ToolLogic = {
    slug: 'dropshipping-profit-calc', currency: 'TRY',
    inputs: [
        { id: 'selling_price', label: l('Satış fiyatı', 'Selling price'), type: 'currency', defaultValue: 900 },
        vatInput(),
        { id: 'supplier_cost', label: l('Tedarikçi maliyeti', 'Supplier cost'), type: 'currency', defaultValue: 220 },
        { id: 'shipping_cost', label: l('Kargo ve gümrük', 'Shipping and duties'), type: 'currency', defaultValue: 90 },
        { id: 'ad_cpa', label: l('Sipariş başına reklam (CPA)', 'Ad cost per order (CPA)'), type: 'currency', defaultValue: 200 },
        { id: 'payment_fee_percent', label: l('Ödeme ve platform komisyonu', 'Payment and platform fees'), type: 'percent', defaultValue: 5 },
        { id: 'refund_rate', label: l('İade ve iptal oranı', 'Refund rate'), type: 'percent', defaultValue: 8, hint: l('Ürünün geri gelmediği, paranın iade edildiği varsayılır.', 'Assumes the money is refunded and the item is not recovered.') },
        { id: 'daily_orders', label: l('Günlük sipariş', 'Orders per day'), type: 'number', defaultValue: 10 },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Sipariş başına net kâr', 'Net profit per order'), type: 'currency', formula: (c) => r2(drop(c).profit), sentiment: signed, description: l('İadeler ortalamaya dağıtılmış', 'With refunds averaged in') },
        { id: 'profit_margin', label: l('Net kâr marjı', 'Net margin'), type: 'percent', formula: (c) => orNull(div(drop(c).profit * 100, drop(c).net), r1), sentiment: band(15, 7) },
        { id: 'break_even_cpa', label: l('Başa baş CPA', 'Break-even CPA'), type: 'currency', formula: (c) => Math.max(0, r2(drop(c).beforeAds)), description: l('Reklam bunu aşarsa zarar başlar', 'Above this ad cost you lose money') },
        { id: 'break_even_roas', label: l('Başa baş ROAS', 'Break-even ROAS'), type: 'multiple', formula: (c) => orNull(div(c.n.selling_price, drop(c).beforeAds)) },
        { id: 'monthly_10_orders', isLocked: true, label: l('Bu tempoda aylık kâr', 'Monthly profit at this pace'), type: 'currency', formula: (c) => r2(drop(c).profit * c.n.daily_orders * 30), sentiment: signed },
        { id: 'cash_needed', isLocked: true, label: l('14 günlük nakit ihtiyacı', 'Cash needed for 14 days'), type: 'currency', formula: (c) => r2((c.n.supplier_cost + c.n.shipping_cost + c.n.ad_cpa) * c.n.daily_orders * 14), description: l('Ödeme 14 gün sonra yatarsa cepten çıkacak para', 'What you must fund if payouts arrive after 14 days') },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const d = drop(c)
        const margin = d.net > 0 ? d.profit / d.net * 100 : 0
        const level = d.profit <= 0 ? 'danger' : margin < 10 ? 'warning' : 'success'
        const cushion = c.n.ad_cpa > 0 ? (d.beforeAds / c.n.ad_cpa - 1) * 100 : 0
        return {
            value: m(d.profit), level,
            title: level === 'danger' ? t('Sattıkça zarar ediyorsunuz', 'You lose money on each sale') : level === 'warning' ? t('Reklam biraz pahalanırsa kâr biter', 'A small rise in ad cost ends the profit') : t('Ürün reklam maliyetini taşıyor', 'The product can carry its ad cost'),
            message: level === 'danger' ? t(`Reklam için en fazla ${m(Math.max(0, d.beforeAds))} ayırabilirsiniz, siz ${m(c.n.ad_cpa)} harcıyorsunuz.`, `You can afford ${m(Math.max(0, d.beforeAds))} in ads per order but spend ${m(c.n.ad_cpa)}.`) : t(`Sipariş başına reklam maliyeti ${p(cushion, 0)} artana kadar kârdasınız; sınır ${m(d.beforeAds)}.`, `You stay profitable until ad cost per order rises ${p(cushion, 0)}; the limit is ${m(d.beforeAds)}.`),
            recommendation: t(`Günde ${c.n.daily_orders} siparişte iki haftalık tedarik ve reklam için yaklaşık ${m((c.n.supplier_cost + c.n.shipping_cost + c.n.ad_cpa) * c.n.daily_orders * 14)} nakde ihtiyacınız olur. Ölçeklemeden önce ödeme sağlayıcınızın vadesini kontrol edin.`, `At ${c.n.daily_orders} orders a day you need about ${m((c.n.supplier_cost + c.n.shipping_cost + c.n.ad_cpa) * c.n.daily_orders * 14)} in cash for two weeks of stock and ads. Check your payout delay before scaling.`),
        }
    },
}

// ─── Stok tutma maliyeti ────────────────────────────────

function stock(c: Ctx) {
    const capital = c.n.inventory_value * c.n.capital_interest / 100 / 12
    const other = c.n.inventory_value * c.n.other_cost_percent / 100 / 12
    const total = capital + other + c.n.storage_monthly
    const days = div(c.n.inventory_value * 30, c.n.monthly_cogs)
    return { capital, other, total, days, share: div(total * 100, c.n.monthly_cogs) }
}
const inventory: ToolLogic = {
    slug: 'inventory-holding-cost', currency: 'TRY',
    inputs: [
        { id: 'inventory_value', label: l('Ortalama stok değeri', 'Average inventory value'), type: 'currency', defaultValue: 300000, hint: l('Satış fiyatıyla değil, alış maliyetiyle.', 'At purchase cost, not selling price.') },
        { id: 'monthly_cogs', label: l('Ayda satılan malın maliyeti', 'Cost of goods sold per month'), type: 'currency', defaultValue: 100000 },
        { id: 'capital_interest', label: l('Paranın yıllık maliyeti', 'Yearly cost of money'), type: 'percent', defaultValue: MACRO.policyRate, max: 300, hint: l('Mevduat getiriniz veya kredi faiziniz. Varsayılan: TCMB politika faizi, Aralık 2026.', 'Your deposit yield or loan rate. Default: Central Bank of Türkiye policy rate, December 2026.') },
        { id: 'storage_monthly', label: l('Aylık depo gideri', 'Monthly storage cost'), type: 'currency', defaultValue: 8000 },
        { id: 'other_cost_percent', label: l('Yıllık fire, sigorta ve değer kaybı', 'Yearly shrinkage, insurance, obsolescence'), type: 'percent', defaultValue: 6 },
    ],
    results: [
        { id: 'total_monthly_cost', primary: true, label: l('Stoğun aylık maliyeti', 'Monthly cost of holding stock'), type: 'currency', formula: (c) => r2(stock(c).total), sentiment: bad },
        { id: 'days_of_stock', label: l('Stok kaç gün yeter?', 'Days of stock'), type: 'number', formula: (c) => orNull(stock(c).days, Math.round), sentiment: (v) => (v <= 60 ? 'positive' : v <= 120 ? 'neutral' : 'negative') },
        { id: 'turnover', label: l('Yıllık stok devir hızı', 'Stock turns per year'), type: 'multiple', formula: (c) => orNull(div(c.n.monthly_cogs * 12, c.n.inventory_value), r1) },
        { id: 'monthly_capital_cost', label: l('Bağlanan paranın aylık maliyeti', 'Monthly cost of tied-up money'), type: 'currency', formula: (c) => r2(stock(c).capital) },
        { id: 'yearly_cost', label: l('Yıllık maliyet', 'Yearly cost'), type: 'currency', formula: (c) => r2(stock(c).total * 12), sentiment: bad },
        { id: 'cost_share', isLocked: true, label: l('Satılan malın maliyetine eklenen yük', 'Added on top of cost of goods sold'), type: 'percent', formula: (c) => orNull(stock(c).share, r1) },
        { id: 'turnover_savings', isLocked: true, label: l('Stok yarıya inerse yıllık kazanç', 'Yearly gain if stock is halved'), type: 'currency', formula: (c) => r2((stock(c).capital + stock(c).other) * 12 / 2), description: l('Depo gideri aynı kalırsa', 'If storage cost stays the same'), sentiment: signed },
        { id: 'cash_released', isLocked: true, label: l('Serbest kalacak nakit', 'Cash released'), type: 'currency', formula: (c) => r2(c.n.inventory_value / 2) },
    ],
    insight: (c) => {
        const { t, m, p, n } = say(c)
        const s = stock(c)
        const days = s.days ?? 999
        const level = days > 120 ? 'danger' : days > 60 ? 'warning' : 'success'
        return {
            value: s.days === null ? '—' : t(`${n(days, 0)} gün`, `${n(days, 0)} days`), level,
            title: level === 'danger' ? t('Para rafta bekliyor', 'Your money is sitting on the shelf') : level === 'warning' ? t('Stok biraz ağır', 'Stock is somewhat heavy') : t('Stok hızlı dönüyor', 'Stock turns quickly'),
            message: t(`Eldeki stok ${s.days === null ? '—' : n(days, 0)} günlük satışa yetiyor ve her ay ${m(s.total)} maliyet yazıyor. Bu yük sattığınız malın maliyetini ${p(s.share ?? 0)} artırıyor.`, `Your stock covers ${s.days === null ? '—' : n(days, 0)} days of sales and costs ${m(s.total)} a month. That adds ${p(s.share ?? 0)} to the cost of what you sell.`),
            recommendation: level === 'success' ? t('Stok tükenme riskini izleyin; tedarik süreniz bu güne yakınsa sipariş noktasını öne çekin.', 'Watch for stockouts; if your lead time is close to this number, reorder earlier.') : t(`90 gündür satılmayan ürünleri paketleyerek veya indirimle eritin. Stoğu yarıya indirmek ${m(c.n.inventory_value / 2)} nakit açar.`, `Clear items unsold for 90 days with bundles or discounts. Halving stock frees ${m(c.n.inventory_value / 2)} in cash.`),
        }
    },
}

export const operationsLogic: ToolLogic[] = [returnCost, stripePaypal, bundleTool, dropship, inventory]
