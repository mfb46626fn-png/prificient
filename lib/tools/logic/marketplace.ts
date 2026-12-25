import type { Ctx, ToolLogic } from '../types'
import {
    AMAZON, ETSY, HEPSIBURADA, MACRO, SERVICE_VAT, TRENDYOL, WITHHOLDING_RATE,
    amazonReferral, trendyolShipping, type TrendyolCarrier,
} from '../rates'
import { bad, band, l, r1, r2, say, signed, vatInput } from './helpers'

// ─── Trendyol ───────────────────────────────────────────

function trendyolAt(c: Ctx, price: number) {
    const v = (Number(c.t.vat_rate) || 0) / 100
    const shipping = trendyolShipping(price, c.n.shipping_desi, c.t.carrier as TrendyolCarrier, c.t.delivery === 'fast')
    const commission = price * (c.n.category_commission_percent / 100) // KDV dahil
    const service = c.n.service_fee
    const net = price / (1 + v)
    const withholding = net * WITHHOLDING_RATE
    const payout = price - commission - (shipping + service) * (1 + SERVICE_VAT) - withholding
    const profit = net - commission / (1 + SERVICE_VAT) - shipping - service - c.n.cogs - c.n.other_costs
    return { shipping, commission, service, net, withholding, payout, profit, margin: net > 0 ? (profit / net) * 100 : 0 }
}

/** Kargo kademesi fiyata bağlı olduğu için her kademe ayrı çözülür */
function trendyolPriceFor(c: Ctx, targetMargin: number): number | null {
    const v = (Number(c.t.vat_rate) || 0) / 100
    const k = (1 - targetMargin) / (1 + v) - c.n.category_commission_percent / 100 / (1 + SERVICE_VAT)
    if (k <= 0) return null
    const ranges: [number, number][] = [[0, 199.99], [200, 349.99], [350, Infinity]]
    for (const [lo, hi] of ranges) {
        const ship = trendyolShipping(Math.max(lo, 1), c.n.shipping_desi, c.t.carrier as TrendyolCarrier, c.t.delivery === 'fast')
        const p = Math.max(lo, (c.n.cogs + c.n.other_costs + ship + c.n.service_fee) / k)
        if (p <= hi) return Math.ceil(p * 100) / 100
    }
    return null
}

const trendyol: ToolLogic = {
    slug: 'trendyol-profit-calculator',
    currency: 'TRY',
    inputs: [
        { id: 'selling_price', label: l('Satış fiyatı (KDV dahil)', 'Selling price (incl. VAT)'), type: 'currency', defaultValue: 499, hint: l('Siparişte tek ürün olduğu varsayılır; barem sipariş toplamına bakar.', 'Assumes one item per order; the shipping tier depends on the order total.') },
        { id: 'cogs', label: l('Ürün maliyeti (KDV hariç)', 'Product cost (excl. VAT)'), type: 'currency', defaultValue: 160 },
        { id: 'category_commission_percent', label: l('Komisyon oranı', 'Commission rate'), type: 'percent', defaultValue: 18, hint: l('Satıcı panelindeki oranı yazın. Trendyol oranları KDV dahildir.', 'Use the rate in your seller panel. Trendyol rates already include VAT.') },
        vatInput(),
        { id: 'shipping_desi', label: l('Kargo desisi', 'Volumetric weight (desi)'), type: 'number', defaultValue: 2, max: 30, hint: l('En × boy × yükseklik (cm) ÷ 3000. 30 desiye kadar hesaplar.', 'Width × length × height (cm) ÷ 3000. Supports up to 30 desi.') },
        {
            id: 'carrier', label: l('Kargo firması', 'Carrier'), type: 'select', defaultValue: 'tex', options: [
                { value: 'tex', label: l('Trendyol Express', 'Trendyol Express') },
                { value: 'ptt', label: l('PTT Kargo', 'PTT Kargo') },
                { value: 'aras', label: l('Aras Kargo', 'Aras Kargo') },
                { value: 'surat', label: l('Sürat Kargo', 'Sürat Kargo') },
                { value: 'kolay', label: l('Kolay Gelsin', 'Kolay Gelsin') },
                { value: 'dhl', label: l('DHL eCommerce', 'DHL eCommerce') },
                { value: 'yurtici', label: l('Yurtiçi Kargo', 'Yurtiçi Kargo') },
            ],
        },
        {
            id: 'delivery', label: l('Teslim süresi', 'Handling time'), type: 'select', defaultValue: 'fast', options: [
                { value: 'fast', label: l('1 gün termin, zamanında kargo', '1-day handling, shipped on time') },
                { value: 'standard', label: l('1 günden uzun veya geciken', 'Longer than 1 day, or late') },
            ], hint: l('350 TL altındaki siparişlerde barem kargo ücretini belirler.', 'Sets the reduced shipping tier for orders under ₺350.'),
        },
        { id: 'service_fee', label: l('Platform hizmet bedeli (KDV hariç)', 'Platform service fee (excl. VAT)'), type: 'currency', defaultValue: TRENDYOL.serviceFee, hint: l('Gönderi başına. "Bugün Kargoda" siparişlerinde daha düşüktür.', 'Per shipment. Lower for "Bugün Kargoda" orders.') },
        { id: 'other_costs', label: l('Paketleme, reklam vb. (KDV hariç)', 'Packaging, ads etc. (excl. VAT)'), type: 'currency', defaultValue: 10 },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Sipariş başına net kâr', 'Net profit per order'), type: 'currency', formula: (c) => r2(trendyolAt(c, c.n.selling_price).profit), sentiment: signed, description: l('KDV ayrıldıktan ve tüm kesintilerden sonra', 'After VAT and all deductions') },
        { id: 'profit_margin', label: l('Net kâr marjı', 'Net margin'), type: 'percent', formula: (c) => c.n.selling_price > 0 ? r1(trendyolAt(c, c.n.selling_price).margin) : null, sentiment: band(15, 5), description: l('KDV hariç satışa oranı', 'Relative to sales excl. VAT') },
        { id: 'payout', label: l('Hesabınıza yatacak hakediş', 'Payout to your account'), type: 'currency', formula: (c) => r2(trendyolAt(c, c.n.selling_price).payout), description: l('Ürün maliyeti ve ödenecek KDV düşülmeden', 'Before product cost and VAT due') },
        { id: 'commission', label: l('Komisyon (KDV dahil)', 'Commission (incl. VAT)'), type: 'currency', formula: (c) => r2(trendyolAt(c, c.n.selling_price).commission), sentiment: bad },
        { id: 'shipping_cost', label: l('Kargo (KDV hariç)', 'Shipping (excl. VAT)'), type: 'currency', formula: (c) => r2(trendyolAt(c, c.n.selling_price).shipping), sentiment: bad },
        { id: 'withholding', label: l('%1 e-ticaret stopajı', '1% e-commerce withholding'), type: 'currency', formula: (c) => r2(trendyolAt(c, c.n.selling_price).withholding), description: l('Gider değil, vergiden mahsup edilir', 'Not a cost: credited against your tax') },
        { id: 'breakeven_price', isLocked: true, label: l('Zarar etmeyeceğiniz en düşük fiyat', 'Lowest price without a loss'), type: 'currency', formula: (c) => trendyolPriceFor(c, 0) },
        { id: 'price_for_15', isLocked: true, label: l('%15 net marj için fiyat', 'Price for a 15% net margin'), type: 'currency', formula: (c) => trendyolPriceFor(c, 0.15) },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const price = c.n.selling_price
        const now = trendyolAt(c, price)
        const target = trendyolPriceFor(c, 0.15)
        const alt = [199.99, 349.99].map((x) => ({ price: x, ...trendyolAt(c, x) })).filter((x) => x.price < price && x.profit > now.profit).sort((a, b) => b.profit - a.profit)[0]
        const goal = target ? t(`%15 net marj için fiyatın ${m(target)} olması gerekir.`, `A 15% net margin needs a price of ${m(target)}.`) : t('Bu komisyon ve KDV oranında %15 marja fiyat artırarak ulaşılamıyor; maliyeti veya kategoriyi gözden geçirin.', 'At this commission and VAT rate a 15% margin cannot be reached by raising the price; review cost or category.')
        if (alt) return {
            value: m(alt.price), level: 'warning',
            title: t('Kargo baremi tuzağındasınız', 'You are in the shipping-tier trap'),
            message: t(`${m(price)} yerine ${m(alt.price)} fiyatla satarsanız kargo ${m(now.shipping)} yerine ${m(alt.shipping)} olur ve sipariş başına kârınız ${m(now.profit)} yerine ${m(alt.profit)} çıkar.`, `Selling at ${m(alt.price)} instead of ${m(price)} cuts shipping from ${m(now.shipping)} to ${m(alt.shipping)} and lifts profit per order from ${m(now.profit)} to ${m(alt.profit)}.`),
            recommendation: t(`Fiyatı barem sınırının altına çekin ya da belirgin şekilde yukarı taşıyın. ${goal}`, `Either drop below the tier limit or move clearly above it. ${goal}`),
        }
        if (now.profit <= 0) return {
            value: m(now.profit), level: 'danger',
            title: t('Bu üründe her satış zarar yazıyor', 'Every sale of this product loses money'),
            message: t(`Komisyon, kargo ve hizmet bedeli KDV hariç satışın ${p(((now.net - now.profit - c.n.cogs - c.n.other_costs) / now.net) * 100)} kadarını alıyor.`, `Commission, shipping and the service fee take ${p(((now.net - now.profit - c.n.cogs - c.n.other_costs) / now.net) * 100)} of the sale excluding VAT.`),
            recommendation: goal,
        }
        return {
            value: p(now.margin), level: now.margin < 10 ? 'warning' : 'success',
            title: now.margin < 10 ? t('Kârlı ama iadeye karşı kırılgan', 'Profitable but fragile against returns') : t('Marj sağlıklı görünüyor', 'The margin looks healthy'),
            message: t(`Sipariş başına ${m(now.profit)} kalıyor. İade edilen bir sipariş yalnızca gidiş ve dönüş kargosuyla yaklaşık ${m(now.shipping * 2)} götürebilir; bu, ${Math.max(1, Math.ceil((now.shipping * 2) / now.profit))} satışın kârına denk gelir.`, `You keep ${m(now.profit)} per order. One return can cost about ${m(now.shipping * 2)} in two-way shipping alone, the profit of ${Math.max(1, Math.ceil((now.shipping * 2) / now.profit))} sales.`),
            recommendation: now.margin < 10 ? goal : t('İade oranınızı da ekleyerek İade Maliyeti Hesaplama aracında kontrol edin; reklama ayırabileceğiniz pay bu kârdan çıkar.', 'Check your return rate in the Return Cost Calculator too; your ad budget has to come out of this profit.'),
        }
    },
}

// ─── Hepsiburada ────────────────────────────────────────

function hepsiAt(c: Ctx, price: number) {
    const v = (Number(c.t.vat_rate) || 0) / 100
    const net = price / (1 + v)
    const inBarem = c.t.barem === 'yes' && price < HEPSIBURADA.baremLimits[1]
    const shipping = inBarem ? HEPSIBURADA.barem[price < HEPSIBURADA.baremLimits[0] ? 0 : 1] : c.n.shipping_fee
    const commission = price * (c.n.category_commission_percent / 100) // KDV hariç
    const collection = net * (c.n.collection_fee_percent / 100)
    const fees = commission + collection + shipping + c.n.service_fee
    const withholding = net * WITHHOLDING_RATE
    const profit = net - fees - c.n.cogs - c.n.other_costs
    return { net, shipping, commission, collection, withholding, profit, payout: price - fees * (1 + SERVICE_VAT) - withholding, margin: net > 0 ? (profit / net) * 100 : 0 }
}

function hepsiPriceFor(c: Ctx, targetMargin: number): number | null {
    const v = (Number(c.t.vat_rate) || 0) / 100
    const k = (1 - targetMargin - c.n.collection_fee_percent / 100) / (1 + v) - c.n.category_commission_percent / 100
    if (k <= 0) return null
    for (const [lo, hi] of [[0, 199.99], [200, 399.99], [400, Infinity]]) {
        const ship = hepsiAt(c, Math.max(lo, 1)).shipping
        const p = Math.max(lo, (c.n.cogs + c.n.other_costs + ship + c.n.service_fee) / k)
        if (p <= hi) return Math.ceil(p * 100) / 100
    }
    return null
}

const hepsiburada: ToolLogic = {
    slug: 'hepsiburada-profit-calculator',
    currency: 'TRY',
    inputs: [
        { id: 'selling_price', label: l('Satış fiyatı (KDV dahil)', 'Selling price (incl. VAT)'), type: 'currency', defaultValue: 599 },
        { id: 'cogs', label: l('Ürün maliyeti (KDV hariç)', 'Product cost (excl. VAT)'), type: 'currency', defaultValue: 190 },
        { id: 'category_commission_percent', label: l('Komisyon oranı (KDV hariç)', 'Commission rate (excl. VAT)'), type: 'percent', defaultValue: 15, hint: l('Hepsiburada komisyonun üzerine %20 KDV ekler; oranı satıcı panelinden alın.', 'Hepsiburada adds 20% VAT on top; take the rate from your merchant panel.') },
        vatInput(),
        {
            id: 'barem', label: l('Kargo barem desteği', 'Reduced shipping tier'), type: 'select', defaultValue: 'yes', options: [
                { value: 'yes', label: l('Var: HepsiJET/Sürat, 0-1 gün', 'Yes: HepsiJET/Sürat, 0-1 day') },
                { value: 'no', label: l('Yok', 'No') },
            ], hint: l('400 TL altındaki siparişlerde sabit kargo bedeli uygular.', 'Applies a flat shipping price to orders under ₺400.'),
        },
        { id: 'shipping_fee', label: l('Barem dışı kargo (KDV hariç)', 'Shipping outside the tier (excl. VAT)'), type: 'currency', defaultValue: HEPSIBURADA.baseShipping, hint: l('Varsayılan: HepsiJET 0-2 desi. Kendi desinizin tutarını yazın.', 'Default: HepsiJET 0-2 desi. Enter the price for your parcel size.') },
        { id: 'service_fee', label: l('Hizmet bedeli (KDV hariç)', 'Service fee (excl. VAT)'), type: 'currency', defaultValue: HEPSIBURADA.serviceFee, hint: l('Teslimat başına, barem siparişlerinde de alınır.', 'Per delivery, including orders in the reduced tier.') },
        { id: 'collection_fee_percent', label: l('Tahsilat bedeli', 'Payment collection fee'), type: 'percent', defaultValue: HEPSIBURADA.collectionFeePercent, hint: l('KDV hariç satış üzerinden. Muhasebe ekranınızdaki oranla değiştirin.', 'On sales excluding VAT. Replace with the rate in your statement.') },
        { id: 'other_costs', label: l('Paketleme, reklam vb. (KDV hariç)', 'Packaging, ads etc. (excl. VAT)'), type: 'currency', defaultValue: 10 },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Sipariş başına net kâr', 'Net profit per order'), type: 'currency', formula: (c) => r2(hepsiAt(c, c.n.selling_price).profit), sentiment: signed, description: l('KDV ayrıldıktan ve tüm kesintilerden sonra', 'After VAT and all deductions') },
        { id: 'profit_margin', label: l('Net kâr marjı', 'Net margin'), type: 'percent', formula: (c) => c.n.selling_price > 0 ? r1(hepsiAt(c, c.n.selling_price).margin) : null, sentiment: band(15, 5) },
        { id: 'payout', label: l('Hesabınıza yatacak hakediş', 'Payout to your account'), type: 'currency', formula: (c) => r2(hepsiAt(c, c.n.selling_price).payout), description: l('Ürün maliyeti ve ödenecek KDV düşülmeden', 'Before product cost and VAT due') },
        { id: 'commission', label: l('Komisyon + KDV', 'Commission + VAT'), type: 'currency', formula: (c) => r2(hepsiAt(c, c.n.selling_price).commission * (1 + SERVICE_VAT)), sentiment: bad },
        { id: 'shipping_cost', label: l('Kargo (KDV hariç)', 'Shipping (excl. VAT)'), type: 'currency', formula: (c) => r2(hepsiAt(c, c.n.selling_price).shipping), sentiment: bad },
        { id: 'withholding', label: l('%1 e-ticaret stopajı', '1% e-commerce withholding'), type: 'currency', formula: (c) => r2(hepsiAt(c, c.n.selling_price).withholding), description: l('Gider değil, vergiden mahsup edilir', 'Not a cost: credited against your tax') },
        { id: 'breakeven_price', isLocked: true, label: l('Zarar etmeyeceğiniz en düşük fiyat', 'Lowest price without a loss'), type: 'currency', formula: (c) => hepsiPriceFor(c, 0) },
        { id: 'price_for_15', isLocked: true, label: l('%15 net marj için fiyat', 'Price for a 15% net margin'), type: 'currency', formula: (c) => hepsiPriceFor(c, 0.15) },
    ],
    insight: (c) => {
        const { t, m, p } = say(c)
        const now = hepsiAt(c, c.n.selling_price)
        const target = hepsiPriceFor(c, 0.15)
        const alt = c.t.barem === 'yes' ? [199.99, 399.99].map((x) => ({ price: x, ...hepsiAt(c, x) })).filter((x) => x.price < c.n.selling_price && x.profit > now.profit).sort((a, b) => b.profit - a.profit)[0] : undefined
        const goal = target ? t(`%15 net marj için fiyat: ${m(target)}.`, `Price for a 15% net margin: ${m(target)}.`) : t('Bu oranlarda %15 marja yalnızca fiyatla ulaşılamıyor.', 'A 15% margin is out of reach through price alone at these rates.')
        if (alt) return {
            value: m(alt.price), level: 'warning', title: t('Barem sınırının hemen üstündesiniz', 'You sit just above the tier limit'),
            message: t(`${m(alt.price)} fiyatla kargo ${m(alt.shipping)} olur ve sipariş başına kâr ${m(now.profit)} yerine ${m(alt.profit)} çıkar.`, `At ${m(alt.price)} shipping drops to ${m(alt.shipping)} and profit per order becomes ${m(alt.profit)} instead of ${m(now.profit)}.`),
            recommendation: goal,
        }
        const level = now.profit <= 0 ? 'danger' : now.margin < 10 ? 'warning' : 'success'
        return {
            value: level === 'danger' ? m(now.profit) : p(now.margin), level,
            title: level === 'danger' ? t('Bu fiyatla zarar ediyorsunuz', 'You lose money at this price') : level === 'warning' ? t('Marj dar, iadeye dikkat', 'Thin margin, watch returns') : t('Marj sağlıklı görünüyor', 'The margin looks healthy'),
            message: t(`KDV hariç ${m(now.net)} satıştan ${m(now.profit)} kalıyor. Komisyonun üzerine KDV eklendiği için panelde gördüğünüz oranın kesinti karşılığı ${p(c.n.category_commission_percent * 1.2)}.`, `Of ${m(now.net)} in sales excluding VAT you keep ${m(now.profit)}. Because VAT is added on top, the commission deducted is effectively ${p(c.n.category_commission_percent * 1.2)}.`),
            recommendation: goal,
        }
    },
}

// ─── Amazon FBA ─────────────────────────────────────────

function fba(c: Ctx) {
    const price = c.n.selling_price
    const referral = c.t.category === 'custom' ? Math.max(price > 0 ? AMAZON.minReferral : 0, price * c.n.referral_fee_percent / 100) : amazonReferral(price, c.t.category)
    const surcharge = c.n.fba_fee * c.n.fuel_surcharge_percent / 100
    const fees = referral + c.n.fba_fee + surcharge + c.n.monthly_storage_estimate
    const profit = price - c.n.cogs - c.n.inbound_shipping - fees
    return { price, referral, surcharge, fees, profit, margin: price > 0 ? (profit / price) * 100 : 0, roi: c.n.cogs + c.n.inbound_shipping > 0 ? (profit / (c.n.cogs + c.n.inbound_shipping)) * 100 : null }
}

const amazon: ToolLogic = {
    slug: 'amazon-fba-profit-calculator',
    currency: 'USD',
    inputs: [
        { id: 'selling_price', label: l('Satış fiyatı', 'Selling price'), type: 'currency', defaultValue: 29.99 },
        { id: 'cogs', label: l('Ürün maliyeti', 'Product cost'), type: 'currency', defaultValue: 7 },
        { id: 'inbound_shipping', label: l("Amazon deposuna nakliye (birim)", 'Inbound shipping per unit'), type: 'currency', defaultValue: 1.2, hint: l('Üretimden Amazon deposuna kadar navlun, gümrük ve hazırlık.', 'Freight, duty and prep up to the Amazon warehouse.') },
        {
            id: 'category', label: l('Kategori (komisyon)', 'Category (referral fee)'), type: 'select', defaultValue: 'general', options: [
                { value: 'general', label: l('Ev, mutfak, spor, oyuncak ve diğer (%15)', 'Home, kitchen, sports, toys, other (15%)') },
                { value: 'clothing', label: l('Giyim (%5 / %10 / %17)', 'Clothing (5% / 10% / 17%)') },
                { value: 'beauty', label: l('Güzellik, sağlık, bebek (%8 / %15)', 'Beauty, health, baby (8% / 15%)') },
                { value: 'grocery', label: l('Gıda (%8 / %15)', 'Grocery (8% / 15%)') },
                { value: 'electronics', label: l('Elektronik, bilgisayar (%8)', 'Electronics, computers (8%)') },
                { value: 'accessories', label: l('Elektronik aksesuar (%15 / %8)', 'Electronics accessories (15% / 8%)') },
                { value: 'automotive', label: l('Otomotiv (%12)', 'Automotive (12%)') },
                { value: 'furniture', label: l('Mobilya (%15 / %10)', 'Furniture (15% / 10%)') },
                { value: 'jewelry', label: l('Mücevher (%20 / %5)', 'Jewelry (20% / 5%)') },
                { value: 'media', label: l('Kitap, müzik, film (%15 + $1,80)', 'Books, music, video (15% + $1.80)') },
                { value: 'custom', label: l('Oranı kendim gireceğim', 'I will enter the rate') },
            ],
        },
        { id: 'referral_fee_percent', label: l('Özel komisyon oranı', 'Custom referral rate'), type: 'percent', defaultValue: 15, hint: l('Yalnızca "Oranı kendim gireceğim" seçiliyken kullanılır.', 'Used only when "I will enter the rate" is selected.') },
        { id: 'fba_fee', label: l('FBA gönderim ücreti', 'FBA fulfillment fee'), type: 'currency', defaultValue: 4.5, hint: l("Boyut, ağırlık ve fiyat bandına göre değişir. Amazon Revenue Calculator'dan alın.", 'Depends on size, weight and price band. Take it from the Amazon Revenue Calculator.') },
        { id: 'fuel_surcharge_percent', label: l('Yakıt ve lojistik ek ücreti', 'Fuel and logistics surcharge'), type: 'percent', defaultValue: AMAZON.fuelSurchargePercent, hint: l('FBA ücretinin üzerine eklenir (ABD, 17 Nisan 2026).', 'Added on top of the FBA fee (US, since April 17, 2026).') },
        { id: 'monthly_storage_estimate', label: l('Birim depolama payı', 'Storage per unit'), type: 'currency', defaultValue: 0.4 },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Birim net kâr (reklam hariç)', 'Net profit per unit (before ads)'), type: 'currency', formula: (c) => r2(fba(c).profit), sentiment: signed },
        { id: 'profit_margin', label: l('Kâr marjı', 'Profit margin'), type: 'percent', formula: (c) => c.n.selling_price > 0 ? r1(fba(c).margin) : null, sentiment: band(20, 10) },
        { id: 'roi', label: l('Stok yatırımının getirisi (ROI)', 'Return on inventory (ROI)'), type: 'percent', formula: (c) => { const v = fba(c).roi; return v === null ? null : r1(v) }, sentiment: band(80, 30) },
        { id: 'referral_fee', label: l('Amazon komisyonu', 'Referral fee'), type: 'currency', formula: (c) => r2(fba(c).referral), sentiment: bad },
        { id: 'total_fees', label: l('Toplam Amazon kesintisi', 'Total Amazon fees'), type: 'currency', formula: (c) => r2(fba(c).fees), sentiment: bad, description: l('Komisyon + FBA + ek ücret + depolama', 'Referral + FBA + surcharge + storage') },
        { id: 'tacos_limit', isLocked: true, label: l('Başa baş TACOS', 'Break-even TACOS'), type: 'percent', formula: (c) => Math.max(0, r1(fba(c).margin)), description: l('Reklam, toplam cironun bu payını aşarsa zarar başlar', 'Ad spend above this share of total sales means a loss') },
        { id: 'max_ad_per_unit', isLocked: true, label: l('%10 kâr bırakan azami reklam (birim)', 'Max ad cost per unit keeping 10%'), type: 'currency', formula: (c) => { const f = fba(c); return Math.max(0, r2(f.profit - f.price * 0.1)) } },
    ],
    insight: (c) => {
        const { t, m, p } = say(c, 'USD')
        const f = fba(c)
        const level = f.margin <= 5 ? 'danger' : f.margin <= 15 ? 'warning' : 'success'
        return {
            value: p(Math.max(0, f.margin)), level,
            title: level === 'danger' ? t('Reklama yer kalmıyor', 'No room left for ads') : level === 'warning' ? t('Reklam payı dar', 'Little room for ads') : t('Reklamla büyümeye uygun marj', 'Margin can support ads'),
            message: t(`Amazon satışın ${p(f.price > 0 ? f.fees / f.price * 100 : 0)} kadarını kesiyor, birim başına ${m(f.profit)} kalıyor. Reklam harcaması toplam cironun ${p(Math.max(0, f.margin))} oranını aşarsa zarara geçersiniz.`, `Amazon takes ${p(f.price > 0 ? f.fees / f.price * 100 : 0)} of the sale, leaving ${m(f.profit)} per unit. If ad spend passes ${p(Math.max(0, f.margin))} of total sales you lose money.`),
            recommendation: level === 'danger' ? t('Önce ürün ve nakliye maliyetini ya da paket boyutunu düşürün; bir alt boyut kademesi FBA ücretini azaltır.', 'First cut product or freight cost, or the package size: a smaller size tier lowers the FBA fee.') : t(`Birim başına en fazla ${m(Math.max(0, f.profit - f.price * 0.1))} reklam harcayarak %10 kâr bırakabilirsiniz. 15 Ekim-14 Ocak arasında FBA ücretleri daha yüksektir, sezonu ayrıca hesaplayın.`, `Spend at most ${m(Math.max(0, f.profit - f.price * 0.1))} on ads per unit to keep a 10% profit. FBA fees are higher between October 15 and January 14, so model the peak season separately.`),
        }
    },
}

// ─── Etsy ───────────────────────────────────────────────

function etsy(c: Ctx) {
    const k = ETSY.countries[c.t.seller_country] ?? ETSY.countries.TR
    const total = c.n.selling_price + c.n.shipping_charged
    const active = total > 0 ? 1 : 0
    const transaction = total * ETSY.transaction
    const processing = active * (total * k.rate + k.fixedUsd + (c.n.usd_try > 0 ? k.fixedTry / c.n.usd_try : 0))
    const regulatory = total * k.regulatory
    const conversion = c.t.conversion === 'yes' ? total * ETSY.currencyConversion : 0
    const beforeVat = active * ETSY.listing + transaction + processing + regulatory + conversion
    const vat = beforeVat * (c.n.fee_vat_percent / 100)
    const fees = beforeVat + vat
    const profit = total - fees - c.n.cogs - c.n.shipping_cost
    const ads = Math.min(ETSY.offsiteCap, total * Number(c.t.offsite_ads_percent) / 100)
    return { total, transaction, processing, regulatory, conversion, fees, profit, ads, profitAds: profit - ads, share: total > 0 ? (fees / total) * 100 : 0, margin: total > 0 ? (profit / total) * 100 : 0 }
}

const etsyTool: ToolLogic = {
    slug: 'etsy-fee-calculator',
    currency: 'USD',
    inputs: [
        { id: 'selling_price', label: l('Ürün fiyatı', 'Item price'), type: 'currency', defaultValue: 45 },
        { id: 'shipping_charged', label: l('Müşteriden alınan kargo', 'Shipping charged to buyer'), type: 'currency', defaultValue: 6 },
        { id: 'shipping_cost', label: l('Sizin ödediğiniz kargo', 'Shipping you pay'), type: 'currency', defaultValue: 9, hint: l('Gümrük vergisini siz ödüyorsanız buraya ekleyin.', 'Add import duties here if you prepay them.') },
        { id: 'cogs', label: l('Ürün ve paketleme maliyeti', 'Product and packaging cost'), type: 'currency', defaultValue: 10 },
        {
            id: 'seller_country', label: l('Banka hesabınızın ülkesi', 'Country of your bank account'), type: 'select', defaultValue: 'TR', options: [
                { value: 'TR', label: l('Türkiye (%6,5 + 14 TL, %1,67)', 'Türkiye (6.5% + ₺14, 1.67%)') },
                { value: 'US', label: l('ABD (%3 + $0,25)', 'United States (3% + $0.25)') },
                { value: 'UK', label: l('Birleşik Krallık (%4 + £0,20, %0,48)', 'United Kingdom (4% + £0.20, 0.48%)') },
                { value: 'DE', label: l('Almanya (%4 + €0,30)', 'Germany (4% + €0.30)') },
            ], hint: l('Ödeme işleme ve düzenleyici ücret ülkeye göre değişir.', 'Processing and regulatory fees depend on the country.'),
        },
        {
            id: 'conversion', label: l('Para birimi dönüşümü', 'Currency conversion'), type: 'select', defaultValue: 'yes', options: [
                { value: 'yes', label: l('Var: ilan ve hesap para birimi farklı (%2,5)', 'Yes: listing and payout currency differ (2.5%)') },
                { value: 'no', label: l('Yok', 'No') },
            ],
        },
        { id: 'usd_try', label: l('Dolar kuru (₺)', 'USD/TRY rate'), type: 'number', defaultValue: MACRO.usdTry, hint: l('Yalnızca 14 TL sabit ücreti dolara çevirmek için.', 'Only used to convert the fixed ₺14 fee.') },
        { id: 'fee_vat_percent', label: l('Etsy ücretlerine eklenen KDV', 'VAT added to Etsy fees'), type: 'percent', defaultValue: 0, hint: l('Etsy hesabınızda vergi numarası yoksa Türkiye için 20 yazın.', 'Enter 20 for Türkiye if no VAT ID is saved in your Etsy account.') },
        {
            id: 'offsite_ads_percent', label: l('Offsite Ads oranı', 'Offsite Ads rate'), type: 'select', defaultValue: '15', options: [
                { value: '15', label: l('%15 (yıllık 10.000 $ altı)', '15% (under $10,000 a year)') },
                { value: '12', label: l('%12 (yıllık 10.000 $ ve üzeri)', '12% ($10,000 a year or more)') },
            ],
        },
    ],
    results: [
        { id: 'net_profit', primary: true, label: l('Sipariş başına net kâr', 'Net profit per order'), type: 'currency', formula: (c) => r2(etsy(c).profit), sentiment: signed, description: l('Reklam kesintisi olmayan sipariş', 'Order without an ads fee') },
        { id: 'profit_margin', label: l('Kâr marjı', 'Profit margin'), type: 'percent', formula: (c) => etsy(c).total > 0 ? r1(etsy(c).margin) : null, sentiment: band(25, 10) },
        { id: 'total_etsy_fees', label: l('Toplam Etsy kesintisi', 'Total Etsy fees'), type: 'currency', formula: (c) => r2(etsy(c).fees), sentiment: bad },
        { id: 'fee_share', label: l('Kesintinin satışa oranı', 'Fees as share of the sale'), type: 'percent', formula: (c) => etsy(c).total > 0 ? r1(etsy(c).share) : null },
        { id: 'transaction_fee', label: l('İşlem ücreti (%6,5)', 'Transaction fee (6.5%)'), type: 'currency', formula: (c) => r2(etsy(c).transaction) },
        { id: 'processing_fee', label: l('Ödeme işleme ücreti', 'Payment processing fee'), type: 'currency', formula: (c) => r2(etsy(c).processing) },
        { id: 'offsite_fee', isLocked: true, label: l('Offsite Ads kesintisi', 'Offsite Ads fee'), type: 'currency', formula: (c) => r2(etsy(c).ads), description: l('Sipariş başına en fazla $100', 'Capped at $100 per order') },
        { id: 'profit_with_ads', isLocked: true, label: l('Offsite Ads siparişinde net kâr', 'Net profit on an Offsite Ads order'), type: 'currency', formula: (c) => r2(etsy(c).profitAds), sentiment: signed },
    ],
    insight: (c) => {
        const { t, m, p } = say(c, 'USD')
        const e = etsy(c)
        const mAds = e.total > 0 ? (e.profitAds / e.total) * 100 : 0
        const level = e.profitAds < 0 ? 'danger' : mAds < 10 ? 'warning' : 'success'
        const variable = e.total > 0 ? (e.fees + e.ads) / e.total : 0
        const need = variable < 0.9 ? (c.n.cogs + c.n.shipping_cost) / (0.9 - variable) - c.n.shipping_charged : null
        return {
            value: m(e.profitAds), level,
            title: level === 'danger' ? t('Dış reklamdan gelen sipariş zarar ettiriyor', 'Offsite Ads orders lose money') : level === 'warning' ? t('Dış reklam marjı eritiyor', 'Offsite Ads squeeze your margin') : t('Dış reklama rağmen kârlısınız', 'Profitable even with Offsite Ads'),
            message: t(`Normal siparişte ${m(e.profit)} kalıyor. Alıcı Etsy'nin dış reklamından gelirse ${m(e.ads)} daha kesilir ve kâr ${m(e.profitAds)} olur (${p(mAds)}).`, `A normal order leaves ${m(e.profit)}. If the buyer came from an Etsy offsite ad, another ${m(e.ads)} is charged and profit becomes ${m(e.profitAds)} (${p(mAds)}).`),
            recommendation: level === 'success' ? t('Offsite Ads açık kalabilir; bu siparişler de para kazandırıyor.', 'You can leave Offsite Ads on; these orders still make money.') : need ? t(`Dış reklamlı siparişte %10 kâr için ürün fiyatı yaklaşık ${m(need)} olmalı. Yıllık satışınız 10.000 $ altındaysa Offsite Ads'i mağaza ayarlarından kapatabilirsiniz.`, `For a 10% profit on ad orders the item price should be about ${m(need)}. Below $10,000 in yearly sales you can switch Offsite Ads off in shop settings.`) : t('Maliyetleri düşürmeden bu siparişler kâra geçmez.', 'These orders cannot turn a profit without lower costs.'),
        }
    },
}

// ─── E-ihracat kur etkisi ───────────────────────────────

function fx(c: Ctx) {
    const usd = c.n.revenue_usd - c.n.foreign_costs_usd
    const now = usd * c.n.current_exchange_rate - c.n.local_expenses_try
    const laterCosts = c.n.local_expenses_try * (1 + c.n.local_cost_increase / 100)
    const later = usd * c.n.expected_exchange_rate - laterCosts
    return { usd, now, later, laterCosts, threshold: usd > 0 ? c.n.local_expenses_try / usd : null, laterThreshold: usd > 0 ? laterCosts / usd : null }
}

const crossBorder: ToolLogic = {
    slug: 'cross-border-currency-impact',
    currency: 'TRY',
    inputs: [
        { id: 'revenue_usd', label: l('Aylık ciro', 'Monthly revenue'), type: 'currency', currency: 'USD', defaultValue: 10000 },
        { id: 'foreign_costs_usd', label: l('Aylık döviz giderleri', 'Monthly costs in USD'), type: 'currency', currency: 'USD', defaultValue: 5000, hint: l('Pazaryeri kesintisi, reklam, yurt dışı kargo, yazılım.', 'Marketplace fees, ads, international shipping, software.') },
        { id: 'local_expenses_try', label: l('Aylık TL giderler', 'Monthly costs in TRY'), type: 'currency', defaultValue: 180000, hint: l('Üretim, personel, kira, iç kargo.', 'Production, staff, rent, domestic shipping.') },
        { id: 'current_exchange_rate', label: l('Bugünkü dolar kuru', 'USD/TRY today'), type: 'number', defaultValue: MACRO.usdTry, hint: l('Varsayılan: TCMB, 25 Aralık 2026.', 'Default: Central Bank of Türkiye, December 25, 2026.') },
        { id: 'expected_exchange_rate', label: l('Beklediğiniz kur', 'Expected USD/TRY'), type: 'number', defaultValue: MACRO.usdTry12m, hint: l('Varsayılan: TCMB anketinin 12 ay sonrası beklentisi (Aralık 2026).', 'Default: 12-month expectation in the Central Bank survey (December 2026).') },
        { id: 'local_cost_increase', label: l('TL giderlerde beklenen artış', 'Expected rise in TRY costs'), type: 'percent', defaultValue: 25, max: 500 },
    ],
    results: [
        { id: 'expected_profit_try', primary: true, label: l('Beklenen aylık kâr', 'Expected monthly profit'), type: 'currency', formula: (c) => r2(fx(c).later), sentiment: signed, description: l('Yeni kur ve artan TL giderlerle', 'At the new rate and higher TRY costs') },
        { id: 'current_profit_try', label: l('Bugünkü aylık kâr', 'Monthly profit today'), type: 'currency', formula: (c) => r2(fx(c).now), sentiment: signed },
        { id: 'profit_delta', label: l('Kâr değişimi', 'Change in profit'), type: 'currency', formula: (c) => r2(fx(c).later - fx(c).now), sentiment: signed },
        { id: 'revenue_delta', label: l('Kurun ciroya etkisi', 'Effect of the rate on revenue'), type: 'currency', formula: (c) => r2(c.n.revenue_usd * (c.n.expected_exchange_rate - c.n.current_exchange_rate)), sentiment: signed },
        { id: 'hedge_threshold', isLocked: true, label: l('Bugünkü başa baş kuru', 'Break-even rate today'), type: 'number', formula: (c) => { const v = fx(c).threshold; return v === null ? null : r2(v) }, description: l('Kur bunun altına inerse zarar başlar', 'Below this rate you lose money') },
        { id: 'later_threshold', isLocked: true, label: l('Gider artışından sonraki başa baş kuru', 'Break-even rate after cost increases'), type: 'number', formula: (c) => { const v = fx(c).laterThreshold; return v === null ? null : r2(v) } },
    ],
    insight: (c) => {
        const { t, m, n, p } = say(c)
        const f = fx(c)
        if (f.threshold === null || f.laterThreshold === null) return { value: '—', level: 'danger', title: t('Döviz giderleriniz ciroyu aşıyor', 'USD costs exceed revenue'), message: t('Döviz tarafında net gelir kalmadığı için kur artışı size kazandırmaz, zararı büyütür.', 'With no net USD income, a weaker lira increases your loss instead of helping.'), recommendation: t('Önce pazaryeri kesintisi, reklam ve kargo payını düşürün.', 'Cut marketplace fees, ads or shipping first.') }
        const buffer = c.n.current_exchange_rate > 0 ? (1 - f.threshold / c.n.current_exchange_rate) * 100 : 0
        const level = f.now < 0 || f.later < 0 ? 'danger' : f.later < f.now || buffer < 15 ? 'warning' : 'success'
        return {
            value: `${n(f.laterThreshold)} ₺/$`, level,
            title: level === 'danger' ? t('Kur artsa da kâr yetmiyor', 'Even a higher rate is not enough') : f.later < f.now ? t('Gider artışı kur kazancını yiyor', 'Cost inflation eats the currency gain') : level === 'warning' ? t('Kur tamponunuz dar', 'Thin currency buffer') : t('Kur tamponunuz rahat', 'Comfortable currency buffer'),
            message: t(`Bugün ${n(f.threshold)} ₺ altındaki bir kurda zarar edersiniz; tamponunuz ${p(buffer)}. TL giderler ${p(c.n.local_cost_increase, 0)} artarsa bu sınır ${n(f.laterThreshold)} ₺ olur.`, `Today you lose money below ₺${n(f.threshold)} per dollar, a buffer of ${p(buffer)}. If TRY costs rise ${p(c.n.local_cost_increase, 0)}, the limit moves to ₺${n(f.laterThreshold)}.`),
            recommendation: f.later < f.now ? t(`Aynı kârı korumak için dolar fiyatlarınızı yaklaşık ${p(c.n.revenue_usd > 0 ? ((f.now - f.later) / c.n.expected_exchange_rate / c.n.revenue_usd) * 100 : 0)} artırmanız gerekir.`, `To keep the same profit, raise your USD prices by about ${p(c.n.revenue_usd > 0 ? ((f.now - f.later) / c.n.expected_exchange_rate / c.n.revenue_usd) * 100 : 0)}.`) : t(`Beklentiniz gerçekleşirse aylık kâr ${m(f.now)} yerine ${m(f.later)} olur. Kur beklenti kadar artmazsa ne olacağını da deneyin.`, `If your forecast holds, monthly profit goes from ${m(f.now)} to ${m(f.later)}. Also test a scenario where the rate rises less.`),
        }
    },
}

export const marketplaceLogic: ToolLogic[] = [trendyol, hepsiburada, amazon, etsyTool, crossBorder]
