import 'server-only'
import type { ToolContent } from '../types'

const l = (tr: string, en: string) => ({ tr, en })

export const marketingContent: Record<string, ToolContent> = {
    'roas-calculator': {
        seoTitle: l('ROAS Hesaplama: ACOS, Başa Baş ve Reklam Kârı', 'ROAS Calculator: ACOS, Break-Even and Ad Profit'),
        seoDescription: l('ROAS nedir, nasıl hesaplanır? Reklam harcaması ve cirodan ROAS, ACOS, başa baş ROAS ve reklam sonrası kârınızı ücretsiz hesaplayın.', 'Calculate ROAS, ACOS, your break-even ROAS and profit after ads from ad spend and revenue. Free, with a worked example and formula.'),
        intro: l('ROAS, reklama harcadığınız her liranın kaç lira ciro getirdiğini söyler. Kâr edip etmediğinizi ise ancak marjınızla birlikte okunduğunda söyler; bu araç ikisini yan yana koyar.', 'ROAS tells you how much revenue each unit of ad spend brings. It only tells you about profit when read next to your margin, so this tool puts the two side by side.'),
        formula: {
            tr: ['ROAS = reklamdan gelen ciro ÷ reklam harcaması', 'ACOS = reklam harcaması ÷ reklamdan gelen ciro', 'Başa baş ROAS = 1 ÷ reklam öncesi kâr marjı', 'Reklam sonrası kâr = ciro × marj − reklam harcaması'],
            en: ['ROAS = revenue from ads ÷ ad spend', 'ACOS = ad spend ÷ revenue from ads', 'Break-even ROAS = 1 ÷ margin before ads', 'Profit after ads = revenue × margin − ad spend'],
        },
        sections: [
            { heading: l('İyi bir ROAS kaçtır?', 'What is a good ROAS?'), body: l('Herkes için geçerli bir sayı yoktur. Marjı %50 olan bir mağaza 2 ROAS’ta sıfırdadır, marjı %20 olan ise 5’e kadar zarar eder. Bu yüzden ROAS’ınızı sektör ortalamasıyla değil kendi başa baş değerinizle karşılaştırın.', 'No single number fits everyone. A store with a 50% margin breaks even at a ROAS of 2, while one with a 20% margin loses money until it reaches 5. Compare your ROAS with your own break-even value, not with an industry average.') },
            { heading: l('ROAS ile ROI arasındaki fark', 'ROAS versus ROI'), body: l('ROAS ciroyu, ROI kârı ölçer. 20.000 TL reklamla 80.000 TL ciro yapan bir kampanyanın ROAS’ı 4’tür. Marj %30 ise kâr 24.000 − 20.000 = 4.000 TL, ROI ise %20’dir.', 'ROAS measures revenue, ROI measures profit. A campaign that turns ₺20,000 of ads into ₺80,000 of revenue has a ROAS of 4. With a 30% margin, profit is 24,000 − 20,000 = ₺4,000 and ROI is 20%.') },
        ],
        faq: [
            { q: l('Panelde görünen ROAS neden gerçekten yüksek?', 'Why is the ROAS in my ad panel higher than reality?'), a: l('Paneller iade ve iptalleri düşmez, ciroyu genellikle KDV dahil gösterir ve aynı satışı birden fazla platform kendine yazabilir. Toplam ciroyu toplam reklam harcamasına bölerek (MER) sonucu doğrulayın.', 'Panels do not subtract returns, usually report revenue including VAT, and several platforms can claim the same sale. Verify by dividing total revenue by total ad spend (MER).') },
            { q: l('ACOS kaç olmalı?', 'What should my ACOS be?'), a: l('Reklam öncesi kâr marjınızın altında olmalı. Marjınız %30 ise ACOS %30’u geçtiği anda reklam zarar yazar.', 'Below your margin before ads. If the margin is 30%, ads lose money as soon as ACOS passes 30%.') },
            { q: l('Kâr marjımı nasıl hesaplarım?', 'How do I work out my margin?'), a: l('Satış fiyatından KDV, ürün maliyeti, kargo, paketleme ve komisyonu çıkarın; kalanı satış fiyatına bölün. Ürün bazında hesap için Başa Baş ROAS aracını kullanabilirsiniz.', 'Subtract VAT, product cost, shipping, packaging and commission from the price and divide the rest by the price. For a product-level calculation use the Break-Even ROAS tool.') },
            { q: l('ROAS düşükken reklamı kapatmalı mıyım?', 'Should I stop ads when ROAS is low?'), a: l('Kampanya yeniyse öğrenme aşamasını ve yeterli satış sayısını bekleyin. Yeterli veriye rağmen başa başın altındaysa önce en zayıf reklam setini kapatın, sonra teklif ve sayfayı inceleyin.', 'If the campaign is new, wait for the learning phase and enough sales. If it is still below break-even with enough data, turn off the weakest ad set first, then review the offer and the page.') },
        ],
    },
    'cpm-cpc-calculator': {
        seoTitle: l('CPM, CPC, CTR ve CPA Hesaplama Aracı (Ücretsiz)', 'CPM, CPC, CTR and CPA Calculator (Free)'),
        seoDescription: l('CPM, CPC, CTR, dönüşüm oranı ve CPA hesaplama: reklam harcaması, gösterim, tıklama ve satışı girin, sorun reklamda mı sayfada mı görün.', 'Calculate CPM, CPC, CTR, conversion rate and CPA from spend, impressions, clicks and sales, and see whether the ad or the page is the problem.'),
        intro: l('Beş temel reklam metriğini tek seferde hesaplayın. Araç CTR ve dönüşüm oranınızı güncel ortalamalarla karşılaştırıp sorunun reklamda mı yoksa sayfada mı olduğunu söyler.', 'Calculate five core ad metrics at once. The tool compares your CTR and conversion rate with current averages and tells you whether the ad or the landing page is holding you back.'),
        formula: {
            tr: ['CPM = harcama ÷ gösterim × 1.000', 'CPC = harcama ÷ tıklama', 'CTR = tıklama ÷ gösterim', 'CVR = satış ÷ tıklama', 'CPA = harcama ÷ satış = CPC ÷ CVR'],
            en: ['CPM = spend ÷ impressions × 1,000', 'CPC = spend ÷ clicks', 'CTR = clicks ÷ impressions', 'CVR = sales ÷ clicks', 'CPA = spend ÷ sales = CPC ÷ CVR'],
        },
        sections: [
            { heading: l('Metrikler birbirine nasıl bağlı?', 'How do the metrics connect?'), body: l('CPM, reklam alanının fiyatıdır ve büyük ölçüde rekabete bağlıdır. CTR reklamınızın ne kadar ilgi çektiğini, dönüşüm oranı sayfanızın ne kadar ikna ettiğini gösterir. CPM’i doğrudan değiştiremezsiniz, ama CTR’yi iki katına çıkarmak CPC’yi yarıya indirir.', 'CPM is the price of ad space and mostly depends on competition. CTR shows how attractive the ad is, and conversion rate shows how convincing the page is. You cannot set CPM directly, but doubling CTR halves CPC.') },
            { heading: l('Karşılaştırma değerleri', 'Benchmarks used'), body: l('CTR için WordStream’in 2026 Facebook trafik kampanyaları ortalaması (%1,93), dönüşüm için Triple Whale’in e-ticaret medyanı (%1,52) kullanılır. Bunlar ağırlıklı olarak ABD verisidir; en iyi karşılaştırma kendi geçmiş dönemlerinizdir.', 'CTR is compared with WordStream’s 2026 average for Facebook traffic campaigns (1.93%) and conversion with Triple Whale’s e-commerce median (1.52%). Both lean on US data; your own past periods are the best comparison.') },
        ],
        faq: [
            { q: l('CPM ile CPC arasındaki fark nedir?', 'What is the difference between CPM and CPC?'), a: l('CPM bin gösterimin, CPC bir tıklamanın maliyetidir. Bilinirlik kampanyasında CPM, trafik ve satış kampanyasında CPC ve CPA daha anlamlıdır.', 'CPM is the cost of a thousand impressions, CPC the cost of one click. CPM matters most for awareness, CPC and CPA for traffic and sales.') },
            { q: l('Düşük CPC iyi midir?', 'Is a low CPC good?'), a: l('Tek başına değil. Satın almayan ucuz ziyaretçi, satın alan pahalı ziyaretçiden daha maliyetlidir. Kararı CPA’ya göre verin.', 'Not on its own. Cheap visitors who do not buy cost more than expensive ones who do. Decide on CPA.') },
            { q: l('Hangi tıklama sayısını girmeliyim?', 'Which click number should I enter?'), a: l('Meta’da "bağlantı tıklamaları" sütununu kullanın. "Tüm tıklamalar" beğeni ve profil ziyaretini de sayar ve CTR’yi olduğundan yüksek gösterir.', 'Use "link clicks" in Meta. "Clicks (all)" also counts likes and profile visits and inflates CTR.') },
            { q: l('CPA kaç olmalı?', 'What should my CPA be?'), a: l('Sipariş başına reklam öncesi kârınızdan düşük olmalı. Bu sınırı Başa Baş ROAS aracında "azami CPA" olarak görebilirsiniz.', 'Lower than your profit per order before ads. The Break-Even ROAS tool shows this limit as "maximum CPA".') },
        ],
        sources: [
            { label: 'WordStream: Facebook ads benchmarks 2026', url: 'https://www.wordstream.com/blog/facebook-ads-benchmarks-2026' },
            { label: 'Triple Whale: Facebook ads benchmarks', url: 'https://www.triplewhale.com/blog/facebook-ads-benchmarks' },
        ],
    },
    'tiktok-vs-meta-cost': {
        seoTitle: l('TikTok mu Meta mı? Reklam Maliyeti Karşılaştırma', 'TikTok vs. Meta Ads: Cost per Sale Comparison'),
        seoDescription: l('TikTok ve Meta (Facebook, Instagram) reklamlarını CPM, CTR ve dönüşüm oranıyla karşılaştırın; satış başına maliyeti ve ROAS’ı görün.', 'Compare TikTok and Meta ads with your own CPM, CTR and conversion rate. See cost per click, cost per sale and ROAS for both platforms.'),
        intro: l('TikTok’ta gösterim ucuz görünür, ama önemli olan satış başına ödediğiniz tutardır. İki platformun rakamlarını girin; araç CPC, CPA ve ROAS’ı yan yana hesaplasın.', 'Impressions look cheap on TikTok, but what matters is what you pay per sale. Enter figures for both platforms and compare CPC, CPA and ROAS side by side.'),
        formula: {
            tr: ['CPC = CPM ÷ (CTR × 10)', 'CPA = CPC ÷ dönüşüm oranı', 'ROAS = ortalama sepet ÷ CPA'],
            en: ['CPC = CPM ÷ (CTR × 10)', 'CPA = CPC ÷ conversion rate', 'ROAS = average order value ÷ CPA'],
        },
        sections: [
            { heading: l('Neden yalnızca CPM’e bakılmaz?', 'Why not compare CPM alone?'), body: l('Hazır örnekte TikTok’un CPM’i Meta’dan yaklaşık üçte bir düşüktür ve tıklaması da daha ucuzdur. Yine de dönüşüm oranı düşük olduğu için satış başına maliyeti daha yüksek çıkar. Kutulardaki değerler örnektir; kendi panellerinizdeki rakamlarla değiştirin.', 'In the preset example TikTok’s CPM is about a third lower than Meta’s and its clicks are cheaper too. Yet its cost per sale is higher because the conversion rate is lower. The preset values are examples; replace them with figures from your own accounts.') },
            { heading: l('Adil bir test nasıl yapılır?', 'How to run a fair test'), body: l('İki platformda aynı ürünü, aynı fiyatı ve aynı ilişkilendirme penceresini kullanın. Her birinde en az 50 satış birikmeden karar vermeyin. Kreatifi platforma uyarlayın: Meta için hazırlanmış bir görsel TikTok’ta genellikle düşük sonuç verir.', 'Use the same product, price and attribution window on both. Do not decide before each has at least 50 sales. Adapt the creative to the platform: an image made for Meta usually underperforms on TikTok.') },
        ],
        faq: [
            { q: l('TikTok reklamı Meta’dan ucuz mu?', 'Are TikTok ads cheaper than Meta ads?'), a: l('Gösterim başına çoğu zaman evet. Satış başına maliyet ise ürüne, kreatife ve dönüşüm oranına göre değişir; bu yüzden iki tarafı kendi verinizle hesaplayın.', 'Per impression, often yes. Cost per sale depends on product, creative and conversion rate, so calculate both sides with your own data.') },
            { q: l('TikTok verim yoksa ne girmeliyim?', 'What if I have no TikTok data?'), a: l('"TikTok’un Meta’yı yakalaması için dönüşüm oranı" satırı size hedefi verir. Küçük bir test bütçesiyle bu oranı yakalayıp yakalamadığınıza bakın.', 'The "conversion rate needed to match Meta" line gives you a target. Run a small test and see whether you reach it.') },
            { q: l('Bütçeyi nasıl bölmeliyim?', 'How should I split the budget?'), a: l('Satış başına maliyeti düşük olana ağırlık verin, diğerinde küçük bir test sürdürün. Tek platforma bağımlı kalmak, hesap kısıtlaması veya maliyet artışı durumunda satışlarınızı durdurabilir.', 'Favor the one with the lower cost per sale and keep a small test on the other. Relying on one platform can stop your sales if an account is restricted or costs jump.') },
        ],
    },
    'conversion-rate-impact': {
        seoTitle: l('Dönüşüm Oranı Hesaplama: Ciro ve Kâra Etkisi', 'Conversion Rate Calculator: Revenue and Profit Impact'),
        seoDescription: l('Dönüşüm oranındaki 0,5 puanlık artış kaç sipariş, ciro ve kâr demek? Ziyaretçi ve sepet tutarını girip aylık ve yıllık etkiyi hesaplayın.', 'How many orders, how much revenue and profit does half a point of conversion add? Enter visitors and basket size to see the yearly effect.'),
        intro: l('Reklam bütçesini artırmadan büyümenin en doğrudan yolu, gelen ziyaretçinin daha büyük bölümüne satış yapmaktır. Bu araç hedefinizin aylık ek kârını ve trafikle aynı sonuca ulaşmanın bedelini gösterir.', 'The most direct way to grow without a bigger ad budget is to sell to more of the visitors you already have. This tool shows the extra monthly profit and what the same result would take in traffic.'),
        formula: {
            tr: ['Dönüşüm oranı = sipariş ÷ ziyaretçi', 'Ek sipariş = ziyaretçi × (hedef oran − mevcut oran)', 'Ek kâr = ek sipariş × ortalama sepet × kâr marjı'],
            en: ['Conversion rate = orders ÷ visitors', 'Extra orders = visitors × (target rate − current rate)', 'Extra profit = extra orders × average order value × margin'],
        },
        sections: [
            { heading: l('Yüzde mi, yüzde puan mı?', 'Percent or percentage points?'), body: l('%1,5’ten %2’ye çıkmak 0,5 puanlık artıştır, ama sipariş sayısını %33 büyütür. Bir ajans "%30 artış" vaat ediyorsa hangisinden söz ettiğini sorun; aradaki fark çok büyüktür.', 'Going from 1.5% to 2% is a rise of 0.5 points but 33% more orders. If an agency promises a "30% increase", ask which one they mean; the difference is huge.') },
            { heading: l('Nereden başlamalı?', 'Where to start'), body: l('Önce mobil ödeme akışını kendi telefonunuzda baştan sona deneyin. Kargo ücretinin son adımda ortaya çıkması, zorunlu üyelik ve yavaş açılan sayfa en sık görülen kayıp nedenleridir. Her seferinde tek bir şeyi değiştirin ki neyin işe yaradığını bilesiniz.', 'First go through your own mobile checkout from start to finish. Shipping cost revealed at the last step, forced registration and slow pages are the most common leaks. Change one thing at a time so you know what worked.') },
        ],
        faq: [
            { q: l('E-ticarette ortalama dönüşüm oranı kaçtır?', 'What is the average e-commerce conversion rate?'), a: l('Triple Whale verisinde e-ticaret medyanı %1,52’dir. Ürün fiyatı, trafik kaynağı ve ülkeye göre çok değiştiği için kendi geçmişinizi temel alın.', 'Triple Whale’s data puts the e-commerce median at 1.52%. It varies a lot with price, traffic source and country, so use your own history as the base.') },
            { q: l('Ziyaretçi mi oturum mu girmeliyim?', 'Should I enter visitors or sessions?'), a: l('İkisi de olur, ancak dönüşüm oranınız hangi paydayla hesaplandıysa onu kullanın. GA4’te oturum bazlı oranla oturum sayısını birlikte girin.', 'Either works, as long as it matches the denominator of your conversion rate. In GA4 combine the session-based rate with the number of sessions.') },
            { q: l('Dönüşüm iyileştirmesine ne kadar harcayabilirim?', 'How much can I spend on improvement?'), a: l('Aylık ek kârın altında kaldığı sürece ilk aydan kazanırsınız. Tek seferlik işlerde tutarı ek kâra bölerek geri dönüş süresini bulun.', 'As long as it costs less than the extra monthly profit you gain from the first month. For one-off work, divide the cost by extra profit to get the payback time.') },
        ],
        sources: [{ label: 'Triple Whale: Facebook ads benchmarks', url: 'https://www.triplewhale.com/blog/facebook-ads-benchmarks' }],
    },
    'cltv-calculator': {
        seoTitle: l('CLTV Hesaplama: Müşteri Yaşam Boyu Değeri ve CAC', 'CLTV Calculator: Customer Lifetime Value and Max CAC'),
        seoDescription: l('Müşteri yaşam boyu değeri (CLTV, LTV) hesaplama: sipariş tutarı, sıklık ve marja göre ömür boyu kârı ve ödeyebileceğiniz azami CAC’ı bulun.', 'Calculate customer lifetime value (CLTV) from order value, frequency and margin, and find the highest acquisition cost (CAC) you can afford.'),
        intro: l('Bir müşteri size yalnızca ilk siparişi kadar değil, geri geldiği her siparişle değer katar. Bu araç ömür boyu kârı hesaplar ve yeni müşteri için ne kadar ödeyebileceğinizi gösterir.', 'A customer is worth more than the first order; each return adds value. This tool calculates lifetime profit and shows how much you can pay for a new customer.'),
        formula: {
            tr: ['Ömür boyu ciro = ortalama sipariş × yıllık sipariş sayısı × müşteri ömrü', 'CLTV = ömür boyu ciro × kâr marjı', 'Azami CAC = CLTV ÷ hedef LTV:CAC oranı'],
            en: ['Lifetime revenue = average order × orders per year × lifespan', 'CLTV = lifetime revenue × margin', 'Maximum CAC = CLTV ÷ target LTV:CAC ratio'],
        },
        sections: [
            { heading: l('CLTV neden kârla hesaplanmalı?', 'Why use profit, not revenue?'), body: l('Ciroyla hesaplanan CLTV, ödeyebileceğiniz müşteri maliyetini olduğundan yüksek gösterir. 3.000 TL ömür boyu ciro, %30 marjla 900 TL kâr eder; reklam bütçenizin sınırı bu 900 TL’nin içindedir.', 'A revenue-based CLTV overstates what you can pay for a customer. ₺3,000 of lifetime revenue at a 30% margin is ₺900 of profit, and your acquisition budget has to fit inside that ₺900.') },
            { heading: l('3:1 kuralı ne kadar katı?', 'How strict is the 3:1 rule?'), body: l('Kural, müşteri değerinin edinme maliyetinin üç katı olmasını önerir; kalan pay sabit giderleri ve kârı karşılar. Nakdi güçlü ve hızlı büyümek isteyen bir marka 2:1’e inebilir, nakdi sınırlı olan için ilk siparişte başa baş kalmak daha güvenlidir.', 'The rule suggests lifetime value should be three times acquisition cost, leaving room for fixed costs and profit. A cash-rich brand chasing growth can go down to 2:1; with limited cash it is safer to break even on the first order.') },
        ],
        faq: [
            { q: l('Müşteri ömrünü nasıl tahmin ederim?', 'How do I estimate customer lifespan?'), a: l('Mağazanız yeniyse 1 yıl yazın ve yalnızca gördüğünüz tekrar siparişlere güvenin. Daha uzun geçmişiniz varsa ilk ve son sipariş arasındaki ortalama süreyi kullanın.', 'If your store is new, enter 1 year and trust only the repeat orders you have actually seen. With more history, use the average time between first and last order.') },
            { q: l('CLTV ile LTV aynı şey mi?', 'Are CLTV and LTV the same?'), a: l('Evet, ikisi de müşterinin ömür boyu değerini ifade eder. Karşılaştırırken ciro mu kâr mı üzerinden hesaplandığına dikkat edin.', 'Yes, both mean the lifetime value of a customer. When comparing figures, check whether they are based on revenue or profit.') },
            { q: l('CAC’a neler dahil edilir?', 'What belongs in CAC?'), a: l('Reklam harcaması, ajans ücreti, kreatif üretimi ve ilk siparişe özel indirim. Toplamı kazandığınız yeni müşteri sayısına bölün.', 'Ad spend, agency fees, creative production and first-order discounts. Divide the total by the number of new customers.') },
        ],
    },
    'influencer-roi-calculator': {
        seoTitle: l('Influencer ROI Hesaplama: İş Birliği Kâr Etti mi?', 'Influencer ROI Calculator: Did the Collab Pay Off?'),
        seoDescription: l('Influencer iş birliğinin ROI’sini hesaplayın: ücret, ürün, komisyon ve kâr marjıyla net kazancı, başa baş ciroyu ve azami ücreti görün.', 'Calculate influencer ROI with fee, products, commission and margin. See net profit, break-even revenue and the highest fee worth paying.'),
        intro: l('60.000 TL ciro getiren bir iş birliği, marjınız düşükse yine de zarar ettirebilir. Bu araç ciroyu değil, size kalan kârı ödediğiniz ücretle karşılaştırır.', 'A collaboration that brings ₺60,000 in revenue can still lose money if your margin is thin. This tool compares the fee with the profit you keep, not with revenue.'),
        formula: {
            tr: ['Net kâr = ciro × kâr marjı − (ücret + ürün maliyeti + ciro × komisyon)', 'ROI = net kâr ÷ toplam maliyet', 'Başa baş ciro = (ücret + ürün) ÷ (marj − komisyon)'],
            en: ['Net profit = revenue × margin − (fee + product cost + revenue × commission)', 'ROI = net profit ÷ total cost', 'Break-even revenue = (fee + products) ÷ (margin − commission)'],
        },
        sections: [
            { heading: l('Satışı doğru ölçmek', 'Measuring sales properly'), body: l('Her influencer’a ayrı indirim kodu ve ayrı UTM bağlantısı verin. Kod, bağlantıya tıklamadan gelen satışları; UTM, kodu kullanmayan ziyaretçileri yakalar. İkisini birlikte kullanırken aynı siparişi iki kez saymayın.', 'Give each influencer a separate discount code and a separate UTM link. The code catches sales that did not come through the link, and the UTM catches visitors who did not use the code. Do not count the same order twice.') },
            { heading: l('Ücret pazarlığında ne isteyebilirsiniz?', 'What to negotiate'), body: l('Düşük sabit ücret + satış komisyonu riski paylaşır. İçeriği kendi reklamınızda kullanma hakkı ise çoğu zaman paylaşımın kendisinden daha değerlidir. Türkiye’de ücretli iş birliklerinin reklam olduğunun açıkça belirtilmesi zorunludur.', 'A lower fixed fee plus commission shares the risk. The right to use the content in your own ads is often worth more than the post itself. In Türkiye, paid collaborations must be clearly labeled as advertising.') },
        ],
        faq: [
            { q: l('Influencer ROI kaç olmalı?', 'What is a good influencer ROI?'), a: l('Sıfırın üzerindeki her değer kendini çıkarmıştır. Tekrar etmek için reklam kanallarınızın aynı dönemdeki ROI’siyle karşılaştırın; para en iyi nerede çalışıyorsa oraya gitmeli.', 'Anything above zero paid for itself. Before repeating, compare it with the ROI of your ad channels in the same period; money should go where it works best.') },
            { q: l('Bilinirlik etkisi hesaba katılıyor mu?', 'Is brand awareness included?'), a: l('Hayır, yalnızca ölçülebilen satış. Etkiyi görmek için paylaşım günlerinde marka adı aramalarınızı ve doğrudan trafiği önceki haftalarla karşılaştırın.', 'No, only measurable sales. To see the effect, compare branded searches and direct traffic on posting days with earlier weeks.') },
            { q: l('Ürün gönderimini hangi fiyattan yazmalıyım?', 'At what price do I count products sent?'), a: l('Satış fiyatından değil, alış maliyeti ve kargosundan. Cebinizden çıkan gerçek tutar budur.', 'At purchase cost plus shipping, not retail price. That is the real amount you spend.') },
        ],
    },
    'email-marketing-roi': {
        seoTitle: l('E-posta Pazarlama ROI Hesaplama ve RPE Aracı', 'Email Marketing ROI and Revenue per Email Calculator'),
        seoDescription: l('E-posta kampanyanızın ROI’sini, e-posta başına cirosunu (RPE), sipariş oranını ve maliyetini çıkaran sipariş sayısını hesaplayın.', 'Calculate email campaign ROI, revenue per email (RPE), order rate and the number of orders needed to cover the cost. Free and instant.'),
        intro: l('Açılma oranı tek başına kâr göstermez. Bu araç gönderdiğiniz her e-postanın kaç lira ciro ve ne kadar net kazanç getirdiğini hesaplar.', 'Open rate alone says nothing about profit. This tool works out the revenue and net gain of each email you send.'),
        formula: {
            tr: ['RPE = e-posta cirosu ÷ teslim edilen e-posta', 'Net kazanç = ciro − satışların maliyeti − kampanya maliyeti', 'ROI = net kazanç ÷ kampanya maliyeti'],
            en: ['RPE = email revenue ÷ delivered emails', 'Net gain = revenue − cost of sales − campaign cost', 'ROI = net gain ÷ campaign cost'],
        },
        sections: [
            { heading: l('Neden açılma oranı yerine RPE?', 'Why RPE instead of open rate?'), body: l('Apple Mail gibi uygulamalar görselleri önceden yüklediği için açılma oranları şişer. RPE doğrudan paraya bakar ve farklı büyüklükteki listeleri karşılaştırmanızı sağlar.', 'Apps such as Apple Mail preload images, which inflates open rates. RPE looks straight at money and lets you compare lists of different sizes.') },
            { heading: l('Türkiye’de ticari e-posta kuralı', 'Commercial email rules in Türkiye'), body: l('Bireysel müşterilere ticari e-posta göndermeden önce onay almanız ve onayları İleti Yönetim Sistemi’ne (İYS) kaydetmeniz gerekir. Her iletide kolay bir ret seçeneği bulunmalıdır.', 'You need consent before sending commercial email to consumers, and consents must be recorded in the national Message Management System (İYS). Every message needs an easy way to opt out.') },
        ],
        faq: [
            { q: l('İyi bir RPE kaçtır?', 'What is a good RPE?'), a: l('Sepet tutarınıza bağlıdır. Kendi son on kampanyanızın ortalamasını alın; hedefiniz bu ortalamayı geçmek olsun.', 'It depends on your basket size. Take the average of your last ten campaigns and aim to beat it.') },
            { q: l('Hangi ciroyu e-postaya yazmalıyım?', 'Which revenue counts as email revenue?'), a: l('E-posta aracınız genellikle tıklamadan sonraki birkaç gün içindeki tüm satışı kendine yazar. Daha temkinli bir sonuç için GA4’teki "email" ortamından gelen ciroyu kullanın.', 'Email tools often claim every sale within several days of a click. For a more cautious result use GA4 revenue from the "email" medium.') },
            { q: l('Otomasyonlar toplu gönderimden daha mı kârlı?', 'Are automations more profitable than bulk sends?'), a: l('Genellikle e-posta başına daha çok kazandırır, çünkü sepetini terk eden veya yeni üye olan kişiye tam zamanında gider. İkisini bu araçta ayrı ayrı hesaplayıp karşılaştırın.', 'They usually earn more per email because they reach someone who has just abandoned a cart or signed up. Calculate the two separately here and compare.') },
        ],
    },
}
