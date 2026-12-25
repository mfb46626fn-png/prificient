import 'server-only'
import type { ToolContent } from '../types'

const l = (tr: string, en: string) => ({ tr, en })

export const campaignContent: Record<string, ToolContent> = {
    'bfcm-planner': {
        seoTitle: l('Black Friday Kampanya Kâr Hesaplama Aracı', 'Black Friday Profit Planner for E-Commerce'),
        seoDescription: l('Efsane Cuma, 11.11 ve sezon kampanyaları için kâr hesaplama: indirim, iade, kargo ve reklamla net kârı, gereken ROAS’ı ve azami indirimi görün.', 'Plan Black Friday profit before you launch: discount, returns, shipping and ads in one model, with required ROAS and maximum safe discount.'),
        intro: l('Kampanya günü rekor ciro yapıp ay sonunda zarar etmek mümkündür. İndirim oranını, beklenen siparişi ve reklam bütçesini girin; kampanyanın net kârını başlamadan görün.', 'You can hit record revenue on campaign day and still end the month at a loss. Enter discount, expected orders and ad budget to see net profit before you start.'),
        formula: {
            tr: ['İndirimli net satış = normal fiyat ÷ (1 + KDV) × (1 − indirim)', 'Sipariş kârı = (1 − iade) × (net satış − komisyon − ürün maliyeti) − kargo × (1 + iade)', 'Net kâr = sipariş kârı × sipariş sayısı − reklam bütçesi'],
            en: ['Discounted net sale = regular price ÷ (1 + VAT) × (1 − discount)', 'Profit per order = (1 − returns) × (net sale − commission − product cost) − shipping × (1 + returns)', 'Net profit = profit per order × orders − ad budget'],
        },
        sections: [
            { heading: l('İndirim neden kârı katlanarak azaltır?', 'Why does a discount cut profit so sharply?'), body: l('Fiyatı düşürdüğünüzde ürün maliyeti ve kargo aynı kalır; indirimin tamamı kârdan çıkar. Marjı %30 olan bir üründe %20 indirim, birim kârın üçte ikisini götürür.', 'When you lower the price, product cost and shipping stay the same, so the entire discount comes out of profit. On a product with a 30% margin, a 20% discount removes two thirds of unit profit.') },
            { heading: l('Kampanya döneminde iade payı bırakın', 'Allow for returns'), body: l('İndirimle gelen siparişlerde iade genellikle normal döneme göre daha yüksektir ve faturası kampanyadan haftalar sonra gelir. Planı normal oranınızın birkaç puan üstüyle de deneyin; hâlâ kârlıysa güvendesiniz.', 'Returns tend to run higher on discounted orders, and the bill arrives weeks after the campaign. Test the plan with a rate a few points above normal; if it is still profitable you are safe.') },
        ],
        faq: [
            { q: l('Black Friday’de yüzde kaç indirim yapmalıyım?', 'How much should I discount on Black Friday?'), a: l('Önce "azami indirim" sonucuna bakın; bu, beklediğiniz sipariş sayısında zarar etmediğiniz sınırdır. Kampanya oranınızı bunun belirgin şekilde altında tutun.', 'Start from the "largest discount" result, which is the loss-free limit at your expected order count. Keep the campaign clearly below it.') },
            { q: l('İndirimli fiyatla ilgili yasal kural var mı?', 'Are there legal rules on discounted prices?'), a: l('Evet. 1 Ağustos 2026’dan beri Türkiye’de üstü çizili fiyat, indirim başlamadan önceki son 10 günde uyguladığınız en düşük fiyat olmak zorundadır (önceki kural 30 gündü). "2 al 1 öde" gibi şartlı kampanyalar da aynı kurallara tabidir.', 'Yes. Since August 1, 2026 the crossed-out price in Türkiye must be the lowest price you charged in the 10 days before the discount starts (it used to be 30 days). Conditional offers such as "2 for 1" follow the same rules.') },
            { q: l('Beklenen sipariş sayısını nasıl tahmin ederim?', 'How do I estimate orders?'), a: l('Reklam bütçesini hedeflediğiniz CPA’ya bölün, üzerine e-posta ve organik satış beklentinizi ekleyin. Kötümser senaryo için sonucun %60’ıyla tekrar hesaplayın.', 'Divide the ad budget by your target CPA and add expected email and organic sales. For a pessimistic case, run it again with 60% of that number.') },
        ],
        sources: [{ label: 'Alomaliye: İndirimli satışlarda yeni dönem (02.09.2026)', url: 'https://www.alomaliye.com/2026/09/02/indirimli-satislarda-yeni-donem/' }],
    },
    'bfcm-discount-planner': {
        seoTitle: l('İndirim Hesaplama: Kaç Satış Daha Yapmalısınız?', 'Discount Impact Calculator: Extra Sales Needed'),
        seoDescription: l('İndirim yapınca aynı kârı korumak için satışların yüzde kaç artması gerekir? Marj ve indirimi girin, gereken ek adedi ve yeni marjı görün.', 'How much must sales rise to keep the same profit after a discount? Enter margin and discount to see extra units and your new margin.'),
        intro: l('"%15 indirim yapsak ne olur?" sorusunun net cevabı. Marjınıza göre aynı toplam kârı korumak için kaç adet daha satmanız gerektiğini hesaplar.', 'A clear answer to "what if we discount by 15%?" It calculates how many more units you must sell to keep the same total profit at your margin.'),
        formula: {
            tr: ['Gereken artış = indirim ÷ (marj − indirim)', 'Yeni marj = (marj − indirim) ÷ (1 − indirim)'],
            en: ['Required increase = discount ÷ (margin − discount)', 'New margin = (margin − discount) ÷ (1 − discount)'],
        },
        sections: [
            { heading: l('Hızlı bakış tablosu yerine mantık', 'The logic behind the number'), body: l('Marj %40 iken %10 indirim satışların %33, %20 indirim %100, %30 indirim ise %300 artmasını gerektirir. İndirim marja yaklaştıkça gereken hacim patlar; marja eşitlendiğinde ise hiçbir hacim yetmez.', 'At a 40% margin a 10% discount needs 33% more sales, 20% needs 100% more and 30% needs 300% more. The closer the discount gets to your margin, the faster the required volume explodes; once they are equal, no volume is enough.') },
            { heading: l('İndirim yerine ne yapılabilir?', 'Alternatives to a discount'), body: l('Sepet alt limitli kargo bedava, hediye ürün veya paket fiyatı aynı değeri müşteriye daha düşük maliyetle sunabilir. 50 TL’ye aldığınız bir hediye müşterinin gözünde 120 TL eder, size ise 50 TL’ye mal olur.', 'Free shipping above a threshold, a gift or a bundle price can give the customer the same value at a lower cost. A gift you buy for ₺50 may be worth ₺120 to the customer but costs you ₺50.') },
        ],
        faq: [
            { q: l('Marjı nasıl girmeliyim?', 'Which margin should I enter?'), a: l('Ürün, kargo ve komisyon düşüldükten sonra kalan katkı payını girin. Kira gibi sabit giderleri katmayın, çünkü satış arttıkça değişmezler.', 'Enter the contribution left after product, shipping and commission. Leave out fixed costs such as rent, since they do not change with volume.') },
            { q: l('Bazen zararına indirim mantıklı mı?', 'Can a loss-making discount make sense?'), a: l('Ölü stoku nakde çevirmek veya tekrar alışverişi yüksek bir üründe yeni müşteri kazanmak için olabilir. Bu durumda kaybı reklam maliyeti gibi düşünün ve bir üst sınır koyun.', 'It can, to turn dead stock into cash or win customers for a product with strong repeat purchases. Treat the loss as an acquisition cost and set a cap.') },
            { q: l('İndirim bitince satışlar düşer mi?', 'Do sales drop after the discount ends?'), a: l('Çoğu zaman evet; bir kısım müşteri alımını öne çeker. Kampanya sonucunu kampanya günleriyle değil, sonraki iki haftayı da içeren dönemle değerlendirin.', 'Often yes, because some customers buy earlier than planned. Judge the campaign over a period that includes the two weeks after it.') },
        ],
    },
    'bundle-profit-calculator': {
        seoTitle: l('3 Al 2 Öde Kâr Hesaplama ve Paket Fiyat Aracı', 'Bundle Pricing Calculator: 3 for 2 and 2 for 1 Profit'),
        seoDescription: l('3 al 2 öde, 2 al 1 öde ve paket kampanyalarında kâr hesaplama: kargo, komisyon ve KDV dahil, tekli siparişe göre farkı görün.', 'Calculate profit on 3-for-2, 2-for-1 and custom bundles with shipping, commission and VAT, and compare it with a single-item order.'),
        intro: l('Paket kampanyasında indirim verirsiniz ama kargoyu bir kez ödersiniz. Bu araç iki etkiyi birlikte hesaplayıp paketin tek ürünlü siparişten daha çok kazandırıp kazandırmadığını gösterir.', 'With a bundle you give a discount but pay shipping only once. This tool combines both effects and shows whether the bundle earns more than a single-item order.'),
        formula: {
            tr: ['Paket fiyatı = tekli fiyat × adet × (1 − indirim)', 'Paket kârı = KDV hariç paket fiyatı × (1 − komisyon) − ürün maliyeti × adet − tek kargo'],
            en: ['Bundle price = single price × quantity × (1 − discount)', 'Bundle profit = bundle price excl. VAT × (1 − commission) − product cost × quantity − one shipment'],
        },
        sections: [
            { heading: l('"X al Y öde" kaç indirim eder?', 'What discount is "buy X, pay Y"?'), body: l('İndirim oranı 1 − (ödenen adet ÷ alınan adet) ile bulunur. 3 al 2 öde %33,3, 4 al 3 öde %25, 2 al 1 öde %50 indirimdir. Bu oranı ve paketteki adedi girmeniz yeterlidir.', 'The discount is 1 − (paid units ÷ received units). 3 for 2 is 33.3%, 4 for 3 is 25% and 2 for 1 is 50%. Enter that rate and the number of units.') },
            { heading: l('Paket ne zaman işe yarar?', 'When does a bundle work?'), body: l('Birim fiyatı düşük, kargosu fiyata göre pahalı ürünlerde en çok işe yarar; çünkü kargo payı ürün başına bölünür. Ağır ve hacimli ürünlerde paketin desisini kontrol edin, kargo tasarrufu kaybolabilir.', 'It works best on low-priced items where shipping is large relative to price, because shipping is spread over more units. For heavy or bulky items check the volumetric weight; the shipping gain may disappear.') },
        ],
        faq: [
            { q: l('Paket kârını neyle karşılaştırmalıyım?', 'What should I compare bundle profit with?'), a: l('Müşteri paket olmasaydı bir adet alacaktıysa tekli sipariş kârıyla. Zaten üç ayrı sipariş verecektiyse üç siparişin toplam kârıyla karşılaştırın; tüketim ürünlerinde bu fark önemlidir.', 'With single-order profit if the customer would otherwise have bought one. If they would have placed three separate orders anyway, compare with the profit of three orders; this matters for consumables.') },
            { q: l('Farklı ürünlerden oluşan paketi nasıl hesaplarım?', 'How do I handle mixed bundles?'), a: l('Adedi 1 yapın; fiyat ve maliyet alanlarına paketteki ürünlerin toplamını yazın. İndirim alanı paket indirimini uygular.', 'Set the quantity to 1 and enter the combined price and cost of the items. The discount field then applies the bundle discount.') },
            { q: l('Trendyol’da paket fiyatı barem sınırını etkiler mi?', 'Does a bundle price affect Trendyol shipping tiers?'), a: l('Evet. Sipariş toplamı 350 TL’yi geçerse barem yerine desi tarifesi uygulanır. Kargo alanına bu yeni tutarı yazın.', 'Yes. Once the order total passes ₺350, the volumetric tariff replaces the flat tier. Enter that new amount as shipping.') },
        ],
    },
    'utm-builder': {
        seoTitle: l('UTM Link Oluşturucu: GA4 Uyumlu, Ücretsiz', 'UTM Link Builder: Free and GA4-Ready'),
        seoDescription: l('Ücretsiz UTM link oluşturucu: utm_source, utm_medium ve utm_campaign ekleyin; Türkçe karakter ve büyük harf hataları otomatik düzelsin.', 'Free UTM link builder. Add utm_source, utm_medium and utm_campaign; spaces, capitals and special characters are cleaned up automatically.'),
        intro: l('Hangi paylaşımın, e-postanın veya reklamın satış getirdiğini Google Analytics’te görmek için bağlantılarınızı etiketleyin. Araç bağlantıyı siz yazarken oluşturur ve tutarsız yazımı düzeltir.', 'Tag your links to see in Google Analytics which post, email or ad brought the sale. The tool builds the link as you type and fixes inconsistent spelling.'),
        formula: {
            tr: ['sayfa adresi ? utm_source=kaynak & utm_medium=ortam & utm_campaign=kampanya'],
            en: ['page URL ? utm_source=source & utm_medium=medium & utm_campaign=campaign'],
        },
        sections: [
            { heading: l('Tutarlı yazım neden önemli?', 'Why does consistent naming matter?'), body: l('GA4 büyük-küçük harfe duyarlıdır: "Instagram" ile "instagram" iki ayrı kaynak olarak raporlanır. Araç tüm değerleri küçük harfe çevirir, boşlukları alt çizgi yapar ve Türkçe karakterleri sadeleştirir.', 'GA4 is case-sensitive: "Instagram" and "instagram" show up as two sources. The tool lowercases values, turns spaces into underscores and simplifies Turkish characters.') },
            { heading: l('GA4’ün tanıdığı utm_medium değerleri', 'Medium values GA4 recognizes'), body: l('Ücretli arama için cpc, ücretli sosyal medya için paid_social, e-posta için email, ortaklık için affiliate kullanın. Rastgele bir değer yazarsanız trafik "Unassigned" (atanmamış) kanalında toplanabilir.', 'Use cpc for paid search, paid_social for paid social, email for email and affiliate for partners. With an arbitrary value, traffic may land in the "Unassigned" channel.') },
        ],
        faq: [
            { q: l('Kendi sitemdeki iç bağlantılara UTM ekleyebilir miyim?', 'Should I add UTM tags to internal links?'), a: l('Eklemeyin. İç bağlantıdaki UTM, ziyaretçinin gerçek geliş kaynağının üzerine yazar ve raporunuzu bozar.', 'No. A UTM on an internal link overwrites the real source of the visit and breaks your reports.') },
            { q: l('UTM etiketleri SEO’ya zarar verir mi?', 'Do UTM tags hurt SEO?'), a: l('Sayfalarınızda doğru canonical etiketi varsa hayır. UTM’li adresler yine de site haritasına veya kalıcı bağlantılara konmamalıdır.', 'Not if your pages have a correct canonical tag. Still, do not put tagged URLs in your sitemap or permanent links.') },
            { q: l('Google Ads bağlantılarına UTM gerekir mi?', 'Do Google Ads links need UTM tags?'), a: l('Otomatik etiketleme açıksa ve hesap GA4’e bağlıysa gerekmez; Google kendi gclid parametresini ekler. Meta, TikTok, e-posta ve influencer bağlantılarında kullanın.', 'Not when auto-tagging is on and the account is linked to GA4; Google adds its own gclid. Use UTM tags for Meta, TikTok, email and influencer links.') },
        ],
    },
}
