import type { Ctx, ToolLogic } from '../types'
import { BENCH } from '../rates'
import { bad, band, div, l, r1, r2, say, signed } from './helpers'

const marginInput = (def: number, hint?: { tr: string; en: string }) => ({ id: 'gross_margin', label: l('Reklam öncesi kâr marjı', 'Margin before ads'), type: 'percent' as const, defaultValue: def, hint: hint ?? l('Ciro içinden ürün, kargo, komisyon ve KDV çıkınca kalan pay.', 'What is left of revenue after product, shipping, commission and VAT.') })

// ─── ROAS ───────────────────────────────────────────────

function roas(c: Ctx) {
    const value = div(c.n.revenue, c.n.ad_spend)
    const m = c.n.gross_margin / 100
    return { value, be: m > 0 ? 1 / m : null, profit: c.n.revenue * m - c.n.ad_spend }
}
const roasTool: ToolLogic = {
    slug: 'roas-calculator', currency: 'TRY',
    inputs: [
        { id: 'ad_spend', label: l('Reklam harcaması', 'Ad spend'), type: 'currency', defaultValue: 20000 },
        { id: 'revenue', label: l('Reklamdan gelen ciro', 'Revenue from ads'), type: 'currency', defaultValue: 80000 },
        marginInput(30),
    ],
    results: [
        { id: 'roas', primary: true, label: l('ROAS', 'ROAS'), type: 'multiple', formula: (c) => { const v = roas(c).value; return v === null ? null : r2(v) }, description: l('Harcanan 1 ₺ başına gelen ciro', 'Revenue for each ₺1 spent') },
        { id: 'net_profit', label: l('Reklam sonrası kâr', 'Profit after ads'), type: 'currency', formula: (c) => r2(roas(c).profit), sentiment: signed },
        { id: 'break_even_roas', label: l('Sizin başa baş ROAS değeriniz', 'Your break-even ROAS'), type: 'multiple', formula: (c) => { const v = roas(c).be; return v === null ? null : r2(v) }, description: l('1 ÷ kâr marjı', '1 ÷ margin') },
        { id: 'cost_per_revenue', label: l('Reklamın ciroya oranı (ACOS)', 'Ad cost of sales (ACOS)'), type: 'percent', formula: (c) => { const v = div(c.n.ad_spend * 100, c.n.revenue); return v === null ? null : r1(v) } },
        { id: 'roi', label: l('Reklam yatırımının getirisi (ROI)', 'Return on ad investment (ROI)'), type: 'percent', formula: (c) => { const v = div(roas(c).profit * 100, c.n.ad_spend); return v === null ? null : r1(v) }, sentiment: signed },
        { id: 'max_ad_spend', isLocked: true, label: l('Bu ciroda zarar etmeden harcanabilecek azami reklam', 'Max ad spend at this revenue without a loss'), type: 'currency', formula: (c) => r2(c.n.revenue * c.n.gross_margin / 100) },
        { id: 'revenue_needed', isLocked: true, label: l('Bu bütçede başa baş cirosu', 'Break-even revenue for this budget'), type: 'currency', formula: (c) => { const v = roas(c).be; return v === null ? null : r2(c.n.ad_spend * v) } },
    ],
    insight: (c) => {
        const { t, m, n } = say(c)
        const r = roas(c)
        if (r.value === null || r.be === null) return { value: '—', level: 'warning', title: t('Eksik veri', 'Missing data'), message: t('ROAS yorumu için reklam harcaması ve kâr marjı sıfırdan büyük olmalı.', 'Ad spend and margin must be above zero.'), recommendation: t('Marjınızı bilmiyorsanız önce Break-Even ROAS aracını kullanın.', 'If you do not know your margin, use the Break-Even ROAS tool first.') }
        const ratio = r.value / r.be
        const level = ratio < 1 ? 'danger' : ratio < 1.25 ? 'warning' : 'success'
        return {
            value: `${n(r.value)}x`, level,
            title: level === 'danger' ? t('ROAS başa başın altında', 'ROAS is below break-even') : level === 'warning' ? t('Başa başın hemen üstündesiniz', 'Just above break-even') : t('Reklam kâr üretiyor', 'Your ads make money'),
            message: t(`Bu marjla sıfır noktanız ${n(r.be)}x. Şu an ${n(r.value)}x ile reklamdan ${m(r.profit)} ${r.profit < 0 ? 'zarar' : 'kâr'} ediyorsunuz.`, `At this margin your zero point is ${n(r.be)}x. At ${n(r.value)}x your ads produce ${m(r.profit)}.`),
            recommendation: level === 'danger' ? t(`Aynı bütçeyle ciro en az ${m(c.n.ad_spend * r.be)} olmalı. Önce en düşük ROAS'lı reklam setlerini kapatın.`, `The same budget must bring at least ${m(c.n.ad_spend * r.be)}. Turn off the ad sets with the lowest ROAS first.`) : level === 'warning' ? t('İade ve iptaller paneldeki cirodan düşülmez; küçük bir iade artışı sizi zarara geçirir. Bütçe artırmadan önce marjı veya sepet tutarını büyütün.', 'Ad panels do not subtract returns, so a small rise in returns puts you in the red. Improve margin or basket size before scaling.') : t('Bütçeyi kademeli artırın (her adımda %20 civarı) ve ROAS düştükçe başa baş değerinizle karşılaştırın.', 'Raise the budget in steps of about 20% and keep comparing ROAS with your break-even value.'),
        }
    },
}

// ─── CLTV ───────────────────────────────────────────────

function ltv(c: Ctx) {
    const revenue = c.n.avg_order_value * c.n.purchase_frequency * c.n.customer_lifespan
    const profit = revenue * c.n.profit_margin / 100
    const maxCac = c.n.ltv_cac_ratio > 0 ? profit / c.n.ltv_cac_ratio : null
    const firstOrder = c.n.avg_order_value * c.n.profit_margin / 100
    return { revenue, profit, maxCac, firstOrder }
}
const cltv: ToolLogic = {
    slug: 'cltv-calculator', currency: 'TRY',
    inputs: [
        { id: 'avg_order_value', label: l('Ortalama sipariş tutarı', 'Average order value'), type: 'currency', defaultValue: 600, hint: l('KDV hariç yazarsanız sonuç daha gerçekçi olur.', 'Exclude VAT for a more realistic result.') },
        { id: 'purchase_frequency', label: l('Yılda sipariş sayısı', 'Orders per year'), type: 'number', defaultValue: 2.5, hint: l('Son 12 ay: sipariş ÷ tekil müşteri.', 'Last 12 months: orders ÷ unique customers.') },
        { id: 'customer_lifespan', label: l('Müşteri ömrü (yıl)', 'Customer lifespan (years)'), type: 'number', defaultValue: 2 },
        { id: 'profit_margin', label: l('Reklam öncesi kâr marjı', 'Margin before ads'), type: 'percent', defaultValue: 30 },
        { id: 'ltv_cac_ratio', label: l('Hedef LTV:CAC oranı', 'Target LTV:CAC ratio'), type: 'number', defaultValue: 3, hint: l('Yaygın kural 3:1. Hızlı büyümek için düşürebilirsiniz.', 'The common rule is 3:1. Lower it to grow faster.') },
    ],
    results: [
        { id: 'ltv_profit', primary: true, label: l('Müşteri başına ömür boyu kâr (CLTV)', 'Lifetime profit per customer (CLTV)'), type: 'currency', formula: (c) => r2(ltv(c).profit), sentiment: signed },
        { id: 'cltv', label: l('Ömür boyu ciro', 'Lifetime revenue'), type: 'currency', formula: (c) => r2(ltv(c).revenue) },
        { id: 'annual_value', label: l('Yıllık müşteri cirosu', 'Yearly revenue per customer'), type: 'currency', formula: (c) => r2(c.n.avg_order_value * c.n.purchase_frequency) },
        { id: 'first_order_profit', label: l('İlk siparişteki kâr', 'Profit on the first order'), type: 'currency', formula: (c) => r2(ltv(c).firstOrder) },
        { id: 'max_cac', isLocked: true, label: l('Yeni müşteri için azami maliyet (CAC)', 'Maximum cost per new customer (CAC)'), type: 'currency', formula: (c) => { const v = ltv(c).maxCac; return v === null ? null : r2(v) } },
        { id: 'payback_orders', isLocked: true, label: l('Bu maliyeti çıkaran sipariş sayısı', 'Orders needed to pay it back'), type: 'number', formula: (c) => { const x = ltv(c); const v = x.maxCac === null ? null : div(x.maxCac, x.firstOrder); return v === null ? null : r1(v) } },
    ],
    insight: (c) => {
        const { t, m, n } = say(c)
        const x = ltv(c)
        const cac = x.maxCac ?? 0
        const over = cac > x.firstOrder
        return {
            value: m(cac), level: x.profit <= 0 ? 'danger' : over ? 'success' : 'warning',
            title: x.profit <= 0 ? t('Müşteri değer üretmiyor', 'Customers create no value') : over ? t('Tekrar alışveriş size alan açıyor', 'Repeat orders give you room') : t('İlk siparişte kâr etmeniz gerekiyor', 'You must profit on the first order'),
            message: t(`Bir müşteri ömrü boyunca ${m(x.profit)} kâr bırakıyor. ${n(c.n.ltv_cac_ratio, 1)}:1 hedefiyle yeni müşteriye en fazla ${m(cac)} harcayabilirsiniz; ilk siparişte kazandığınız ${m(x.firstOrder)}.`, `A customer leaves ${m(x.profit)} in lifetime profit. With a ${n(c.n.ltv_cac_ratio, 1)}:1 goal you can spend up to ${m(cac)} per new customer; the first order earns ${m(x.firstOrder)}.`),
            recommendation: over ? t('İlk siparişte küçük bir zarar kabul edilebilir, ancak bu parayı geri kazanana kadar nakit ihtiyacınız olur. Geri dönüş süresini takip edin.', 'A small loss on the first order can be acceptable, but you need cash until it is paid back. Track the payback time.') : t('Yılda bir ek sipariş, reklam bütçenizi artırmadan bu sınırı yükseltir. Satış sonrası e-posta ve tamamlayıcı ürün önerisiyle başlayın.', 'One more order a year raises this limit without more ad budget. Start with post-purchase email and add-on offers.'),
        }
    },
}

// ─── CPM / CPC ──────────────────────────────────────────

const ad = (c: Ctx) => ({
    cpc: div(c.n.budget, c.n.clicks), cpm: div(c.n.budget * 1000, c.n.impressions),
    ctr: div(c.n.clicks * 100, c.n.impressions), cvr: div(c.n.conversions * 100, c.n.clicks), cpa: div(c.n.budget, c.n.conversions),
})
const orNull = (v: number | null, f = r2) => (v === null ? null : f(v))
const cpm: ToolLogic = {
    slug: 'cpm-cpc-calculator', currency: 'TRY',
    inputs: [
        { id: 'budget', label: l('Toplam harcama', 'Total spend'), type: 'currency', defaultValue: 15000 },
        { id: 'impressions', label: l('Gösterim', 'Impressions'), type: 'number', defaultValue: 120000 },
        { id: 'clicks', label: l('Tıklama', 'Clicks'), type: 'number', defaultValue: 2000, hint: l('Bağlantı tıklamasını kullanın, "tüm tıklamalar"ı değil.', 'Use link clicks, not "all clicks".') },
        { id: 'conversions', label: l('Satış / dönüşüm', 'Sales / conversions'), type: 'number', defaultValue: 34 },
    ],
    results: [
        { id: 'cpc', primary: true, label: l('Tıklama başına maliyet (CPC)', 'Cost per click (CPC)'), type: 'currency', formula: (c) => orNull(ad(c).cpc) },
        { id: 'cpm', label: l('1.000 gösterim maliyeti (CPM)', 'Cost per 1,000 impressions (CPM)'), type: 'currency', formula: (c) => orNull(ad(c).cpm) },
        { id: 'ctr', label: l('Tıklama oranı (CTR)', 'Click-through rate (CTR)'), type: 'percent', formula: (c) => orNull(ad(c).ctr), sentiment: band(BENCH.metaTrafficCtr, 1) },
        { id: 'cvr', label: l('Dönüşüm oranı (CVR)', 'Conversion rate (CVR)'), type: 'percent', formula: (c) => orNull(ad(c).cvr), sentiment: band(BENCH.ecomCvr, 0.8) },
        { id: 'cpa', label: l('Satış başına maliyet (CPA)', 'Cost per sale (CPA)'), type: 'currency', formula: (c) => orNull(ad(c).cpa) },
        { id: 'cpa_better_ctr', isLocked: true, label: l('CTR %20 artarsa CPA', 'CPA if CTR rises 20%'), type: 'currency', formula: (c) => orNull(ad(c).cpa === null ? null : ad(c).cpa! / 1.2), description: l('CPM ve dönüşüm oranı aynı kalırsa', 'If CPM and conversion rate stay the same') },
        { id: 'cpa_better_cvr', isLocked: true, label: l('Dönüşüm 0,5 puan artarsa CPA', 'CPA if conversion rises 0.5 points'), type: 'currency', formula: (c) => { const a = ad(c); return a.cpc === null || a.cvr === null ? null : orNull(div(a.cpc * 100, a.cvr + 0.5)) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const a = ad(c)
        const ctr = a.ctr ?? 0, cvr = a.cvr ?? 0
        const weakAd = ctr < 1, weakPage = cvr < 1
        const level = weakAd && weakPage ? 'danger' : weakAd || weakPage || ctr < BENCH.metaTrafficCtr ? 'warning' : 'success'
        return {
            value: `CTR ${p(ctr, 2)}`, level,
            title: weakAd && weakPage ? t('Hem reklam hem sayfa zayıf', 'Both the ad and the page are weak') : weakAd ? t('Sorun reklamda: ilgi çekmiyor', 'The ad is the problem: it does not attract') : weakPage ? t('Sorun sayfada: tıklayan almıyor', 'The page is the problem: visitors do not buy') : level === 'warning' ? t('Reklam ortalamanın biraz altında', 'The ad is slightly below average') : t('Reklam ve sayfa birlikte çalışıyor', 'Ad and page work together'),
            message: t(`CTR ${p(ctr, 2)} (Meta trafik kampanyaları ortalaması ${p(BENCH.metaTrafficCtr, 2)}), dönüşüm ${p(cvr, 2)} (e-ticaret medyanı ${p(BENCH.ecomCvr, 2)}).${a.cpa ? ` Bir satış size ${m(a.cpa)} reklama mal oluyor.` : ''}`, `CTR ${p(ctr, 2)} (Meta traffic campaign average ${p(BENCH.metaTrafficCtr, 2)}), conversion ${p(cvr, 2)} (e-commerce median ${p(BENCH.ecomCvr, 2)}).${a.cpa ? ` One sale costs you ${m(a.cpa)} in ads.` : ''}`),
            recommendation: weakAd ? t('Hedeflemeden önce görseli ve ilk üç saniyeyi değiştirin; aynı kitlede en az üç farklı kreatif deneyin.', 'Change the visual and the first three seconds before the targeting; test at least three creatives on the same audience.') : weakPage ? t('Sayfa hızı, kargo ücretinin görünürlüğü, yorumlar ve ödeme adımlarını kontrol edin. Yeni reklam bu sorunu çözmez.', 'Check page speed, visible shipping cost, reviews and checkout steps. New ads will not fix this.') : t('CPA değerinizi başa baş CPA ile karşılaştırın; altında kaldığı sürece bütçeyi kademeli artırın.', 'Compare your CPA with your break-even CPA and scale gradually while it stays below.'),
        }
    },
}

// ─── Influencer ─────────────────────────────────────────

function infl(c: Ctx) {
    const cost = c.n.influencer_fee + c.n.product_cost + c.n.sales_generated * c.n.commission_percent / 100
    const gross = c.n.sales_generated * c.n.gross_margin / 100
    const net = gross - cost
    const k = (c.n.gross_margin - c.n.commission_percent) / 100
    return { cost, gross, net, roi: div(net * 100, cost), be: k > 0 ? (c.n.influencer_fee + c.n.product_cost) / k : null }
}
const influencer: ToolLogic = {
    slug: 'influencer-roi-calculator', currency: 'TRY',
    inputs: [
        { id: 'influencer_fee', label: l('Influencer ücreti', 'Influencer fee'), type: 'currency', defaultValue: 15000 },
        { id: 'product_cost', label: l('Gönderilen ürün ve kargo maliyeti', 'Cost of products sent, incl. shipping'), type: 'currency', defaultValue: 1000 },
        { id: 'commission_percent', label: l('Satış başına komisyon', 'Commission on sales'), type: 'percent', defaultValue: 0, hint: l('Anlaşmada satış komisyonu varsa.', 'If the deal includes a sales commission.') },
        { id: 'sales_generated', label: l('İş birliğinden gelen ciro', 'Revenue from the collaboration'), type: 'currency', defaultValue: 60000, hint: l('İndirim kodu ve UTM ile ölçülen satış.', 'Sales tracked by discount code and UTM link.') },
        marginInput(35),
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('İş birliğinin net kârı', 'Net profit of the collaboration'), type: 'currency', formula: (c) => r2(infl(c).net), sentiment: signed },
        { id: 'roi_percent', label: l('ROI', 'ROI'), type: 'percent', formula: (c) => orNull(infl(c).roi, r1), sentiment: band(50, 0) },
        { id: 'total_cost', label: l('Toplam maliyet', 'Total cost'), type: 'currency', formula: (c) => r2(infl(c).cost), sentiment: bad },
        { id: 'roas', label: l('ROAS', 'ROAS'), type: 'multiple', formula: (c) => orNull(div(c.n.sales_generated, infl(c).cost)) },
        { id: 'breakeven_sales', isLocked: true, label: l('Başa baş için gereken ciro', 'Revenue needed to break even'), type: 'currency', formula: (c) => orNull(infl(c).be) },
        { id: 'max_fee', isLocked: true, label: l('Bu satışla ödenebilecek azami ücret', 'Highest fee these sales can support'), type: 'currency', formula: (c) => { const x = infl(c); return Math.max(0, r2(x.net + c.n.influencer_fee)) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const x = infl(c)
        const roi = x.roi ?? 0
        const level = x.net < 0 ? 'danger' : roi < 50 ? 'warning' : 'success'
        return {
            value: `${p(roi, 0)} ROI`, level,
            title: level === 'danger' ? t('Doğrudan satış maliyeti karşılamadı', 'Direct sales did not cover the cost') : level === 'warning' ? t('Kendini çıkardı, kazancı sınırlı', 'It paid for itself, with little gain') : t('Tekrarlanabilir bir iş birliği', 'A collaboration worth repeating'),
            message: t(`${m(c.n.sales_generated)} cironun ${m(x.gross)} kadarı kâr; ${m(x.cost)} maliyet düşünce ${m(x.net)} kalıyor.${x.be ? ` Başa baş için ${m(x.be)} ciro gerekiyordu.` : ''}`, `Of ${m(c.n.sales_generated)} in revenue ${m(x.gross)} is margin; after ${m(x.cost)} in cost you keep ${m(x.net)}.${x.be ? ` Break-even needed ${m(x.be)} in revenue.` : ''}`),
            recommendation: level === 'danger' ? t(`Bir sonraki anlaşmada sabit ücreti ${m(Math.max(0, x.net + c.n.influencer_fee))} seviyesine çekin veya düşük sabit ücret + satış komisyonu önerin. İçeriği reklam görseli olarak kullanma hakkı da isteyin.`, `Next time bring the fixed fee down to ${m(Math.max(0, x.net + c.n.influencer_fee))}, or offer a low fee plus sales commission. Also ask for the right to use the content in ads.`) : t('Aynı kişiyle ikinci çalışmada sonuç genellikle değişir; kodu ayrı tutup iki dönemi karşılaştırın.', 'Results often change the second time; use a separate code and compare the two periods.'),
        }
    },
}

// ─── E-posta ────────────────────────────────────────────

const mail = (c: Ctx) => { const net = c.n.total_revenue - c.n.cogs - c.n.campaign_cost; return { net, roi: div(net * 100, c.n.campaign_cost), rpe: div(c.n.total_revenue, c.n.emails_sent), order: div(c.n.orders * 100, c.n.emails_sent) } }
const email: ToolLogic = {
    slug: 'email-marketing-roi', currency: 'TRY',
    inputs: [
        { id: 'campaign_cost', label: l('Yazılım, tasarım ve gönderim maliyeti', 'Software, design and sending cost'), type: 'currency', defaultValue: 4000 },
        { id: 'emails_sent', label: l('Teslim edilen e-posta', 'Delivered emails'), type: 'number', defaultValue: 20000 },
        { id: 'orders', label: l('Gelen sipariş', 'Orders'), type: 'number', defaultValue: 60 },
        { id: 'total_revenue', label: l('E-postadan gelen ciro', 'Revenue from email'), type: 'currency', defaultValue: 36000 },
        { id: 'cogs', label: l('Bu satışların maliyeti', 'Cost of these sales'), type: 'currency', defaultValue: 23000, hint: l('Ürün, kargo, komisyon ve KDV.', 'Product, shipping, commission and VAT.') },
    ],
    results: [
        { id: 'net_contribution', primary: true, label: l('Net kazanç', 'Net gain'), type: 'currency', formula: (c) => r2(mail(c).net), sentiment: signed },
        { id: 'roi', label: l('E-posta ROI', 'Email ROI'), type: 'percent', formula: (c) => orNull(mail(c).roi, r1), sentiment: signed },
        { id: 'rpe', label: l('E-posta başına ciro (RPE)', 'Revenue per email (RPE)'), type: 'currency', formula: (c) => orNull(mail(c).rpe) },
        { id: 'order_rate', label: l('Sipariş oranı', 'Order rate'), type: 'percent', formula: (c) => orNull(mail(c).order), description: l('Sipariş ÷ teslim edilen e-posta', 'Orders ÷ delivered emails') },
        { id: 'aov', label: l('Ortalama sepet', 'Average order value'), type: 'currency', formula: (c) => orNull(div(c.n.total_revenue, c.n.orders)) },
        { id: 'profit_per_1000', isLocked: true, label: l('1.000 e-posta başına net kazanç', 'Net gain per 1,000 emails'), type: 'currency', formula: (c) => orNull(div(mail(c).net * 1000, c.n.emails_sent)), sentiment: signed },
        { id: 'breakeven_orders', isLocked: true, label: l('Maliyeti çıkaran sipariş sayısı', 'Orders needed to cover the cost'), type: 'number', formula: (c) => { const v = c.n.orders > 0 ? div(c.n.campaign_cost, (c.n.total_revenue - c.n.cogs) / c.n.orders) : null; return v === null ? null : Math.ceil(v) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const x = mail(c)
        const level = x.net < 0 ? 'danger' : (x.roi ?? 0) < 100 ? 'warning' : 'success'
        return {
            value: m(x.rpe ?? 0), level,
            title: level === 'danger' ? t('Kampanya maliyetini çıkarmadı', 'The campaign did not cover its cost') : level === 'warning' ? t('Kazandırıyor ama zayıf', 'Profitable but weak') : t('E-posta kanalı kârlı', 'Email is a profitable channel'),
            message: t(`Gönderdiğiniz her e-posta ${m(x.rpe ?? 0)} ciro getiriyor ve alıcıların ${p(x.order ?? 0, 2)} kadarı sipariş veriyor.`, `Each email brings ${m(x.rpe ?? 0)} in revenue and ${p(x.order ?? 0, 2)} of recipients place an order.`),
            recommendation: t('Toplu gönderimden önce hoş geldin, terk edilen sepet ve satış sonrası otomasyonlarını kurun; bu e-postalar ilgisi yeni olan kişiye gider. Ticari ileti için İYS kaydı ve onay gerektiğini unutmayın.', 'Set up welcome, abandoned cart and post-purchase flows before more bulk sends; they reach people with fresh interest. In Türkiye commercial email needs consent and İYS registration.'),
        }
    },
}

// ─── Dönüşüm oranı ──────────────────────────────────────

const cr = (c: Ctx) => { const now = c.n.monthly_visitors * c.n.current_cr / 100; const next = c.n.monthly_visitors * c.n.projected_cr / 100; const extra = (next - now) * c.n.aov; return { now, next, extra, profit: extra * c.n.gross_margin / 100 } }
const conversion: ToolLogic = {
    slug: 'conversion-rate-impact', currency: 'TRY',
    inputs: [
        { id: 'monthly_visitors', label: l('Aylık ziyaretçi', 'Monthly visitors'), type: 'number', defaultValue: 30000 },
        { id: 'current_cr', label: l('Mevcut dönüşüm oranı', 'Current conversion rate'), type: 'percent', defaultValue: 1.5 },
        { id: 'projected_cr', label: l('Hedef dönüşüm oranı', 'Target conversion rate'), type: 'percent', defaultValue: 2 },
        { id: 'aov', label: l('Ortalama sepet tutarı', 'Average order value'), type: 'currency', defaultValue: 600 },
        marginInput(30),
    ],
    results: [
        { id: 'monthly_extra_profit', primary: true, label: l('Aylık ek kâr', 'Extra monthly profit'), type: 'currency', formula: (c) => r2(cr(c).profit), sentiment: signed, description: l('Reklam bütçesi artmadan', 'With no extra ad budget') },
        { id: 'monthly_extra', label: l('Aylık ek ciro', 'Extra monthly revenue'), type: 'currency', formula: (c) => r2(cr(c).extra), sentiment: signed },
        { id: 'extra_orders', label: l('Aylık ek sipariş', 'Extra monthly orders'), type: 'number', formula: (c) => Math.round(cr(c).next - cr(c).now) },
        { id: 'current_revenue', label: l('Mevcut aylık ciro', 'Current monthly revenue'), type: 'currency', formula: (c) => r2(cr(c).now * c.n.aov) },
        { id: 'projected_revenue', label: l('Hedef aylık ciro', 'Target monthly revenue'), type: 'currency', formula: (c) => r2(cr(c).next * c.n.aov) },
        { id: 'yearly_extra', isLocked: true, label: l('12 ayda ek kâr', 'Extra profit over 12 months'), type: 'currency', formula: (c) => r2(cr(c).profit * 12), sentiment: signed },
        { id: 'traffic_equivalent', isLocked: true, label: l('Aynı sonuç için gereken ek ziyaretçi', 'Extra visitors needed for the same result'), type: 'number', formula: (c) => { const v = div((cr(c).next - cr(c).now) * 100, c.n.current_cr); return v === null ? null : Math.round(v) } },
    ],
    insight: (c) => {
        const { t, m, p, n } = say(c)
        const x = cr(c)
        if (c.n.projected_cr <= c.n.current_cr) return { value: p(c.n.projected_cr, 2), level: 'warning', title: t('Hedef mevcut oranın altında', 'The target is not above the current rate'), message: t('Hedefi mevcut orandan yüksek girin.', 'Enter a target above the current rate.'), recommendation: t('Küçük başlayın: 0,2-0,5 puanlık artış çoğu mağaza için anlamlı bir ilk hedeftir.', 'Start small: 0.2-0.5 points is a meaningful first goal for most stores.') }
        const lift = c.n.current_cr > 0 ? (c.n.projected_cr / c.n.current_cr - 1) * 100 : 0
        const traffic = c.n.current_cr > 0 ? (x.next - x.now) * 100 / c.n.current_cr : 0
        return {
            value: `${m(x.profit * 12)}`, level: lift > 60 ? 'warning' : 'success',
            title: lift > 60 ? t('Hedef iddialı, adımlara bölün', 'An ambitious goal, split it into steps') : t('Gerçekçi ve değerli bir hedef', 'A realistic and valuable goal'),
            message: t(`${p(c.n.current_cr, 2)} oranından ${p(c.n.projected_cr, 2)} oranına çıkmak dönüşümde ${p(lift, 0)} artış demek. Aynı satışı trafikle yapmak için ayda ${n(traffic, 0)} ek ziyaretçi gerekirdi.`, `Going from ${p(c.n.current_cr, 2)} to ${p(c.n.projected_cr, 2)} is a ${p(lift, 0)} lift. Reaching the same sales with traffic would take ${n(traffic, 0)} more visitors a month.`),
            recommendation: t(`İyileştirmeye ayda ${m(x.profit)} altında harcadığınız sürece ilk aydan kazanırsınız. Ödeme adımı, kargo bilgisinin görünürlüğü ve mobil hızla başlayın.`, `As long as the work costs less than ${m(x.profit)} a month you gain from the first month. Start with checkout, visible shipping info and mobile speed.`),
        }
    },
}

// ─── TikTok / Meta ──────────────────────────────────────

function vs(c: Ctx, k: 'meta' | 'tiktok') {
    const cpc = div(c.n[`${k}_cpm`], c.n[`${k}_ctr`] * 10)
    const cpa = cpc === null ? null : div(cpc * 100, c.n[`${k}_cvr`])
    return { cpc, cpa, roas: cpa === null ? null : div(c.n.aov, cpa) }
}
const tiktokMeta: ToolLogic = {
    slug: 'tiktok-vs-meta-cost', currency: 'TRY',
    inputs: [
        { id: 'meta_cpm', label: l('Meta CPM', 'Meta CPM'), type: 'currency', defaultValue: 110 },
        { id: 'meta_ctr', label: l('Meta CTR', 'Meta CTR'), type: 'percent', defaultValue: 1.6 },
        { id: 'meta_cvr', label: l('Meta trafiğinin dönüşüm oranı', 'Conversion rate of Meta traffic'), type: 'percent', defaultValue: 1.5 },
        { id: 'tiktok_cpm', label: l('TikTok CPM', 'TikTok CPM'), type: 'currency', defaultValue: 75 },
        { id: 'tiktok_ctr', label: l('TikTok CTR', 'TikTok CTR'), type: 'percent', defaultValue: 1.2 },
        { id: 'tiktok_cvr', label: l('TikTok trafiğinin dönüşüm oranı', 'Conversion rate of TikTok traffic'), type: 'percent', defaultValue: 1 },
        { id: 'aov', label: l('Ortalama sepet tutarı', 'Average order value'), type: 'currency', defaultValue: 600 },
    ],
    results: [
        {
            id: 'cheaper_platform', primary: true, label: l('Satış başına daha ucuz platform', 'Cheaper platform per sale'), type: 'text', formula: (c) => {
                const { t, p } = say(c); const a = vs(c, 'meta').cpa, b = vs(c, 'tiktok').cpa
                if (a === null || b === null) return null
                if (Math.abs(a - b) / Math.max(a, b) < 0.03) return t('Fark yok denecek kadar az', 'Practically equal')
                return a < b ? t(`Meta, ${p((1 - a / b) * 100, 0)} daha ucuz`, `Meta, ${p((1 - a / b) * 100, 0)} cheaper`) : t(`TikTok, ${p((1 - b / a) * 100, 0)} daha ucuz`, `TikTok, ${p((1 - b / a) * 100, 0)} cheaper`)
            },
        },
        { id: 'meta_cpa', label: l('Meta: satış başına maliyet', 'Meta: cost per sale'), type: 'currency', formula: (c) => orNull(vs(c, 'meta').cpa) },
        { id: 'tiktok_cpa', label: l('TikTok: satış başına maliyet', 'TikTok: cost per sale'), type: 'currency', formula: (c) => orNull(vs(c, 'tiktok').cpa) },
        { id: 'meta_cpc', label: l('Meta CPC', 'Meta CPC'), type: 'currency', formula: (c) => orNull(vs(c, 'meta').cpc) },
        { id: 'tiktok_cpc', label: l('TikTok CPC', 'TikTok CPC'), type: 'currency', formula: (c) => orNull(vs(c, 'tiktok').cpc) },
        { id: 'meta_roas', label: l('Meta ROAS', 'Meta ROAS'), type: 'multiple', formula: (c) => orNull(vs(c, 'meta').roas) },
        { id: 'tiktok_roas', label: l('TikTok ROAS', 'TikTok ROAS'), type: 'multiple', formula: (c) => orNull(vs(c, 'tiktok').roas) },
        { id: 'needed_cvr', isLocked: true, label: l("TikTok'un Meta'yı yakalaması için dönüşüm oranı", 'TikTok conversion rate needed to match Meta'), type: 'percent', formula: (c) => { const a = vs(c, 'meta').cpa, b = vs(c, 'tiktok').cpc; return a === null || b === null ? null : orNull(div(b * 100, a)) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const a = vs(c, 'meta'), b = vs(c, 'tiktok')
        if (a.cpa === null || b.cpa === null || a.cpc === null || b.cpc === null) return { value: '—', level: 'warning', title: t('Eksik veri', 'Missing data'), message: t('İki platform için de CPM, CTR ve dönüşüm oranı girin.', 'Enter CPM, CTR and conversion rate for both platforms.'), recommendation: t('Henüz TikTok veriniz yoksa küçük bir test bütçesiyle başlayın.', 'If you have no TikTok data yet, start with a small test budget.') }
        const clickWin = a.cpc < b.cpc ? 'Meta' : 'TikTok', saleWin = a.cpa < b.cpa ? 'Meta' : 'TikTok'
        const gap = (1 - Math.min(a.cpa, b.cpa) / Math.max(a.cpa, b.cpa)) * 100
        const twist = clickWin !== saleWin
        return {
            value: `${saleWin}: ${m(Math.min(a.cpa, b.cpa))}`, level: gap < 15 ? 'success' : 'warning',
            title: twist ? t('Ucuz tıklama ucuz satış getirmiyor', 'Cheap clicks are not cheap sales') : gap < 15 ? t('İki platform başa baş', 'The two platforms are close') : t(`${saleWin} belirgin şekilde önde`, `${saleWin} is clearly ahead`),
            message: twist ? t(`${clickWin} tıklamayı daha ucuza getiriyor, ancak satış başına maliyette ${saleWin} ${p(gap, 0)} daha ucuz. Karar için CPC değil CPA'ya bakın.`, `${clickWin} has cheaper clicks, but ${saleWin} is ${p(gap, 0)} cheaper per sale. Decide on CPA, not CPC.`) : t(`Satış başına maliyet Meta'da ${m(a.cpa)}, TikTok'ta ${m(b.cpa)}.`, `Cost per sale is ${m(a.cpa)} on Meta and ${m(b.cpa)} on TikTok.`),
            recommendation: gap < 15 ? t('Bütçeyi bölmek riski azaltır; her platform için en az 50 satışlık veri toplanınca yeniden karşılaştırın.', 'Splitting the budget lowers risk; compare again once each platform has at least 50 sales of data.') : t(`Bütçenin çoğunu ${saleWin} tarafına verin, diğerinde küçük bir test sürdürün. Karardan önce her platformda en az 50 satış biriktirin.`, `Put most of the budget on ${saleWin} and keep a small test on the other. Collect at least 50 sales per platform before deciding.`),
        }
    },
}

export const marketingLogic: ToolLogic[] = [roasTool, cltv, cpm, influencer, email, conversion, tiktokMeta]
