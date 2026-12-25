import type { L, ToolCategory, ToolMeta } from './types'

// Araçların hafif listesi: menü, ana sayfa, kasa ve site haritası bunu kullanır.
// Hesaplama mantığı logic/, sayfa metinleri content/ klasöründedir.

export const CATEGORIES: { id: ToolCategory; title: L; description: L }[] = [
    { id: 'marketplace', title: { tr: "Pazaryeri ve e-ihracat", en: "Marketplaces and export" }, description: { tr: "Trendyol, Hepsiburada, Amazon ve Etsy satışından elinize ne geçtiğini hesaplayın.", en: "Work out what you really keep from Trendyol, Hepsiburada, Amazon and Etsy sales." } },
    { id: 'finance', title: { tr: "Kârlılık ve fiyat", en: "Profit and pricing" }, description: { tr: "Aylık net kâr, doğru fiyat ve kâra geçiş noktası.", en: "Monthly net profit, the right price and your break-even point." } },
    { id: 'marketing', title: { tr: "Reklam ve pazarlama", en: "Ads and marketing" }, description: { tr: "Reklamın ciroya değil kâra etkisini ölçün.", en: "Measure what ads do to profit, not just revenue." } },
    { id: 'campaign', title: { tr: "İndirim ve kampanya", en: "Discounts and campaigns" }, description: { tr: "Kampanyayı başlatmadan önce sonucunu görün.", en: "See the outcome before the campaign starts." } },
    { id: 'operations', title: { tr: "Operasyon", en: "Operations" }, description: { tr: "İade, stok, tedarik ve ödeme komisyonlarının gizli maliyeti.", en: "The hidden cost of returns, stock, sourcing and payment fees." } },
    { id: 'utility', title: { tr: "Pratik araçlar", en: "Utilities" }, description: { tr: "Günlük işleri hızlandıran küçük yardımcılar.", en: "Small helpers for daily work." } },
]

export const TOOLS: ToolMeta[] = [
    {
        slug: 'trendyol-profit-calculator', category: 'marketplace', platforms: ["trendyol"],
        title: { tr: "Trendyol Kâr Hesaplama", en: "Trendyol Profit Calculator" },
        description: { tr: "Komisyon, kargo baremi, hizmet bedeli, stopaj ve KDV sonrası sipariş başına net kâr.", en: "Net profit per order after commission, shipping tier, service fee, withholding and VAT." },
        related: ["return-cost-calculator", "hepsiburada-profit-calculator", "product-pricing-calculator"],
        icon: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z',
    },
    {
        slug: 'hepsiburada-profit-calculator', category: 'marketplace', platforms: ["hepsiburada"],
        title: { tr: "Hepsiburada Kâr Hesaplama", en: "Hepsiburada Profit Calculator" },
        description: { tr: "Komisyon + KDV, barem kargo, hizmet ve tahsilat bedeli sonrası net kâr ve hakediş.", en: "Net profit and payout after commission plus VAT, shipping tier, service and collection fees." },
        related: ["trendyol-profit-calculator", "return-cost-calculator", "product-pricing-calculator"],
        icon: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z',
    },
    {
        slug: 'amazon-fba-profit-calculator', category: 'marketplace', platforms: ["amazon"],
        title: { tr: "Amazon FBA Kâr Hesaplama", en: "Amazon FBA Profit Calculator" },
        description: { tr: "Kategori komisyonu, FBA ücreti, yakıt ek ücreti ve depolama sonrası birim kâr.", en: "Unit profit after referral fee, FBA fee, fuel surcharge and storage." },
        related: ["cross-border-currency-impact", "inventory-holding-cost", "break-even-roas"],
        icon: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z',
    },
    {
        slug: 'etsy-fee-calculator', category: 'marketplace', platforms: ["etsy"],
        title: { tr: "Etsy Komisyon Hesaplama", en: "Etsy Fee Calculator" },
        description: { tr: "Türkiye dahil ülkeye göre tüm Etsy kesintileri ve Offsite Ads sonrası net kâr.", en: "Every Etsy fee by seller country, including Türkiye, and net profit after Offsite Ads." },
        related: ["cross-border-currency-impact", "product-pricing-calculator", "stripe-paypal-fee-calculator"],
        icon: 'M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42',
    },
    {
        slug: 'cross-border-currency-impact', category: 'marketplace', platforms: ["global", "shopify", "etsy", "amazon"],
        title: { tr: "E-İhracat Kur Etkisi Hesaplama", en: "Currency Impact Calculator for Exporters" },
        description: { tr: "Dolar kuru ve TL gider artışının aylık kârınıza birlikte etkisi.", en: "How the USD/TRY rate and rising local costs change your monthly profit together." },
        related: ["etsy-fee-calculator", "amazon-fba-profit-calculator", "profit-simulator"],
        icon: 'M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418',
    },
    {
        slug: 'profit-simulator', category: 'finance', platforms: ["global", "shopify"],
        title: { tr: "E-Ticaret Net Kâr Hesaplama", en: "E-Commerce Net Profit Calculator" },
        description: { tr: "KDV, iade, komisyon, reklam ve kargo düştükten sonra ayda ne kaldığını görün.", en: "See what is left each month after VAT, returns, commission, ads and shipping." },
        related: ["breakeven-calculator", "return-cost-calculator", "break-even-roas"],
        icon: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z',
    },
    {
        slug: 'product-pricing-calculator', category: 'finance', platforms: ["global", "shopify"],
        title: { tr: "Satış Fiyatı Hesaplama", en: "Selling Price Calculator" },
        description: { tr: "Maliyet, komisyon, KDV ve hedef marja göre etiket fiyatını bulun.", en: "Find the shelf price from cost, commission, VAT and target margin." },
        related: ["breakeven-calculator", "bfcm-discount-planner", "bundle-profit-calculator"],
        icon: 'M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z M6 6h.008v.008H6V6z',
    },
    {
        slug: 'breakeven-calculator', category: 'finance', platforms: ["global", "shopify"],
        title: { tr: "Başa Baş Noktası Hesaplama", en: "Break-Even Point Calculator" },
        description: { tr: "Kâra geçmek ve hedef kâra ulaşmak için ayda kaç adet satmalısınız?", en: "How many units a month you need to break even and to reach a target profit." },
        related: ["product-pricing-calculator", "profit-simulator", "break-even-roas"],
        icon: 'M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5',
    },
    {
        slug: 'roas-calculator', category: 'marketing', platforms: ["global", "shopify"],
        title: { tr: "ROAS Hesaplama", en: "ROAS Calculator" },
        description: { tr: "ROAS, ACOS ve reklam sonrası kâr; kendi başa baş değerinizle karşılaştırmalı.", en: "ROAS, ACOS and profit after ads, compared with your own break-even value." },
        related: ["break-even-roas", "cpm-cpc-calculator", "cltv-calculator"],
        icon: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z',
    },
    {
        slug: 'break-even-roas', category: 'marketing', platforms: ["global", "shopify"],
        title: { tr: "Başa Baş ROAS Hesaplama", en: "Break-Even ROAS Calculator" },
        description: { tr: "KDV, kargo, komisyon ve iade dahil reklamda zarar etmeyeceğiniz en düşük ROAS.", en: "The lowest ROAS without a loss, including VAT, shipping, commission and returns." },
        related: ["roas-calculator", "product-pricing-calculator", "cpm-cpc-calculator"],
        icon: 'M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z',
    },
    {
        slug: 'cpm-cpc-calculator', category: 'marketing', platforms: ["global"],
        title: { tr: "CPM, CPC ve CTR Hesaplama", en: "CPM, CPC and CTR Calculator" },
        description: { tr: "Harcama, gösterim, tıklama ve satıştan CPM, CPC, CTR, CVR ve CPA.", en: "CPM, CPC, CTR, CVR and CPA from spend, impressions, clicks and sales." },
        related: ["tiktok-vs-meta-cost", "conversion-rate-impact", "break-even-roas"],
        icon: 'M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z',
    },
    {
        slug: 'tiktok-vs-meta-cost', category: 'marketing', platforms: ["global"],
        title: { tr: "TikTok ve Meta Reklam Maliyeti Karşılaştırma", en: "TikTok vs. Meta Ad Cost Comparison" },
        description: { tr: "İki platformu tıklama değil satış başına maliyetle karşılaştırın.", en: "Compare the two platforms by cost per sale, not cost per click." },
        related: ["cpm-cpc-calculator", "roas-calculator", "break-even-roas"],
        icon: 'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
    },
    {
        slug: 'conversion-rate-impact', category: 'marketing', platforms: ["global", "shopify"],
        title: { tr: "Dönüşüm Oranı Etkisi Hesaplama", en: "Conversion Rate Impact Calculator" },
        description: { tr: "Dönüşüm oranındaki küçük bir artışın ciroya ve kâra etkisi.", en: "What a small rise in conversion rate does to revenue and profit." },
        related: ["cpm-cpc-calculator", "cltv-calculator", "profit-simulator"],
        icon: 'M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941',
    },
    {
        slug: 'cltv-calculator', category: 'marketing', platforms: ["global", "shopify"],
        title: { tr: "Müşteri Yaşam Boyu Değeri (CLTV) Hesaplama", en: "Customer Lifetime Value (CLTV) Calculator" },
        description: { tr: "Bir müşterinin ömür boyu kârı ve onu kazanmak için ödeyebileceğiniz azami tutar.", en: "Lifetime profit per customer and the most you can pay to acquire one." },
        related: ["email-marketing-roi", "roas-calculator", "conversion-rate-impact"],
        icon: 'M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z',
    },
    {
        slug: 'influencer-roi-calculator', category: 'marketing', platforms: ["global"],
        title: { tr: "Influencer ROI Hesaplama", en: "Influencer ROI Calculator" },
        description: { tr: "İş birliğinin gerçek kârı: ücret, ürün, komisyon ve satılan malın maliyeti dahil.", en: "True profit of a collaboration, including fee, products, commission and cost of goods." },
        related: ["roas-calculator", "cltv-calculator", "utm-builder"],
        icon: 'M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z',
    },
    {
        slug: 'email-marketing-roi', category: 'marketing', platforms: ["global", "shopify"],
        title: { tr: "E-posta Pazarlama ROI Hesaplama", en: "Email Marketing ROI Calculator" },
        description: { tr: "E-posta başına ciro, sipariş oranı ve kampanyanın net kazancı.", en: "Revenue per email, order rate and the net gain of a campaign." },
        related: ["cltv-calculator", "conversion-rate-impact", "utm-builder"],
        icon: 'M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75',
    },
    {
        slug: 'bfcm-planner', category: 'campaign', platforms: ["global", "shopify"],
        title: { tr: "Kampanya Kâr Hesaplama (Black Friday)", en: "Black Friday Profit Planner" },
        description: { tr: "İndirim, iade, kargo ve reklam bütçesiyle kampanyanın net kârını önceden görün.", en: "See campaign profit in advance with discount, returns, shipping and ad budget." },
        related: ["bfcm-discount-planner", "bundle-profit-calculator", "break-even-roas"],
        icon: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
    },
    {
        slug: 'bfcm-discount-planner', category: 'campaign', platforms: ["global", "shopify"],
        title: { tr: "İndirim Etkisi Hesaplama", en: "Discount Impact Calculator" },
        description: { tr: "Bir indirimden sonra aynı kârı korumak için ne kadar fazla satmalısınız?", en: "How much more you must sell to keep the same profit after a discount." },
        related: ["bfcm-planner", "bundle-profit-calculator", "product-pricing-calculator"],
        icon: 'M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z',
    },
    {
        slug: 'bundle-profit-calculator', category: 'campaign', platforms: ["global", "shopify", "trendyol"],
        title: { tr: "3 Al 2 Öde ve Paket Kâr Hesaplama", en: "Bundle and 3-for-2 Profit Calculator" },
        description: { tr: "Paket kampanyasının tek ürünlü siparişe göre kârını karşılaştırın.", en: "Compare bundle profit with a single-item order." },
        related: ["bfcm-discount-planner", "product-pricing-calculator", "bfcm-planner"],
        icon: 'M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z',
    },
    {
        slug: 'return-cost-calculator', category: 'operations', platforms: ["global", "shopify", "trendyol", "hepsiburada"],
        title: { tr: "İade Maliyeti Hesaplama", en: "Return Cost Calculator" },
        description: { tr: "İadelerin kargo, işçilik ve değer kaybıyla aylık gerçek maliyeti.", en: "The real monthly cost of returns: shipping, handling and lost value." },
        related: ["profit-simulator", "trendyol-profit-calculator", "cltv-calculator"],
        icon: 'M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3',
    },
    {
        slug: 'inventory-holding-cost', category: 'operations', platforms: ["global", "shopify"],
        title: { tr: "Stok Maliyeti ve Devir Hızı Hesaplama", en: "Inventory Holding Cost Calculator" },
        description: { tr: "Bağlanan para, depo ve fire dahil stok tutma maliyeti; stok gün sayısı.", en: "Cost of holding stock including tied-up money, storage and shrinkage, plus days of stock." },
        related: ["breakeven-calculator", "bundle-profit-calculator", "profit-simulator"],
        icon: 'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125',
    },
    {
        slug: 'dropshipping-profit-calc', category: 'operations', platforms: ["global", "shopify"],
        title: { tr: "Dropshipping Kâr Hesaplama", en: "Dropshipping Profit Calculator" },
        description: { tr: "Reklam, iade ve ödeme komisyonu dahil sipariş başına kâr ve nakit ihtiyacı.", en: "Profit per order and cash needs, including ads, refunds and payment fees." },
        related: ["break-even-roas", "stripe-paypal-fee-calculator", "product-pricing-calculator"],
        icon: 'M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.136-.504 1.136-1.125v-2.625M2.25 14.25V5.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.625m3.375-4.5h3c.621 0 1.125.504 1.125 1.125v3.375',
    },
    {
        slug: 'stripe-paypal-fee-calculator', category: 'operations', platforms: ["global", "shopify"],
        title: { tr: "Stripe ve PayPal Komisyon Hesaplama", en: "Stripe vs. PayPal Fee Calculator" },
        description: { tr: "Stripe, PayPal ve kendi sanal POS teklifinizi aynı satışta karşılaştırın.", en: "Compare Stripe, PayPal and your own provider on the same sale." },
        related: ["dropshipping-profit-calc", "cross-border-currency-impact", "product-pricing-calculator"],
        icon: 'M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z',
    },
    {
        slug: 'utm-builder', category: 'utility', platforms: ["global"],
        title: { tr: "UTM Link Oluşturucu", en: "UTM Link Builder" },
        description: { tr: "GA4 ile uyumlu, hatasız kampanya bağlantısı oluşturup kopyalayın.", en: "Build and copy clean, GA4-ready campaign links." },
        related: ["cpm-cpc-calculator", "influencer-roi-calculator", "email-marketing-roi"],
        icon: 'M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244',
    },
]

const bySlug = new Map(TOOLS.map((t) => [t.slug, t]))
export const getToolMeta = (slug: string) => bySlug.get(slug)
export const ALL_SLUGS = TOOLS.map((t) => t.slug)
