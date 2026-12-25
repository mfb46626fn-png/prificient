import 'server-only'
import type { ToolContent } from '../types'

const l = (tr: string, en: string) => ({ tr, en })

export const marketplaceContent: Record<string, ToolContent> = {
    'trendyol-profit-calculator': {
        seoTitle: l('Trendyol Kâr Hesaplama 2026: Komisyon, Kargo, Stopaj', 'Trendyol Profit Calculator 2026: Fees, Shipping, VAT'),
        seoDescription: l('Trendyol kâr hesaplama aracı: komisyon, güncel kargo baremi, hizmet bedeli, %1 stopaj ve KDV sonrası net kârı ve hakedişi ücretsiz hesaplayın.', 'Free Trendyol profit calculator with 2026 shipping tiers, service fee, 1% withholding tax and VAT. See net profit and payout per order.'),
        intro: l('Trendyol’da bir satıştan sonra cebinizde kalan tutarı hesaplayın. Araç güncel barem ve desi tarifesini kullanır, KDV’yi ayırır ve barem sınırında kâr kaybediyorsanız sizi uyarır.', 'Work out what you keep from a Trendyol sale. The tool uses the current shipping tiers, separates VAT and warns you when a price just above a tier limit costs you profit.'),
        formula: {
            tr: ['Net kâr = KDV hariç satış − komisyon (KDV’siz) − kargo − hizmet bedeli − ürün maliyeti − diğer giderler', 'Hakediş = KDV dahil satış − komisyon − (kargo + hizmet bedeli) × 1,20 − %1 stopaj', 'Stopaj = KDV hariç satış × %1'],
            en: ['Net profit = sale excl. VAT − commission (excl. VAT) − shipping − service fee − product cost − other costs', 'Payout = sale incl. VAT − commission − (shipping + service fee) × 1.20 − 1% withholding', 'Withholding = sale excl. VAT × 1%'],
        },
        sections: [
            { heading: l('Trendyol bir siparişten neleri keser?', 'What does Trendyol deduct from an order?'), body: l('Dört kalem vardır: kategori komisyonu, kargo, gönderi başına platform hizmet bedeli ve %1 e-ticaret stopajı. Komisyon oranları KDV dahil ilan edilir ve KDV dahil satış fiyatına uygulanır. Kargo ve hizmet bedeline ise ayrıca %20 KDV eklenir. Stopaj bir gider değildir; yıl sonunda gelir veya kurumlar verginizden mahsup edilir, ama paranız o güne kadar bağlı kalır.', 'There are four items: category commission, shipping, a platform service fee per shipment and a 1% e-commerce withholding tax. Commission rates are published including VAT and apply to the VAT-inclusive price, while 20% VAT is added to shipping and the service fee. Withholding is not a cost: it is credited against your annual tax, but the cash is tied up until then.') },
            { heading: l('Kargo baremi nasıl çalışır?', 'How do the shipping tiers work?'), body: l('Sipariş toplamı 350 TL’nin altında ve paket en fazla 10 desi ise desi tarifesi yerine sabit barem ücreti uygulanır. İki basamak vardır: 0-199,99 TL ve 200-349,99 TL. 1 gün terminle ve zamanında kargolanan siparişler daha düşük tablodan ücretlendirilir. Bu yüzden 199,99 TL’lik bir ürün, 209,99 TL’lik aynı üründen daha çok kazandırabilir.', 'If the order total is under ₺350 and the parcel is 10 desi or less, a flat tier price replaces the volumetric tariff. There are two steps: ₺0-199.99 and ₺200-349.99. Orders with one-day handling that ship on time use a cheaper table. That is why the same product can earn more at ₺199.99 than at ₺209.99.') },
            { heading: l('Hesaba katılmayanlar', 'What is not included'), body: l('İade kargosu, kampanya katkı payı, cezalar ve gelir vergisi bu hesapta yoktur. İade oranınız yüksekse sonucu İade Maliyeti Hesaplama aracıyla birlikte değerlendirin.', 'Return shipping, campaign contributions, penalties and income tax are not part of this calculation. If your return rate is high, read the result together with the Return Cost Calculator.') },
        ],
        faq: [
            { q: l('Trendyol komisyonuna ayrıca KDV eklenir mi?', 'Is VAT added on top of the Trendyol commission?'), a: l('Hayır. Trendyol’un ilan ettiği oranlar KDV dahildir. KDV mükellefiyseniz komisyon faturasındaki KDV’yi indirim konusu yaparsınız; araç bu yüzden kârı KDV’siz komisyonla hesaplar.', 'No. The published rates already include VAT. If you are VAT-registered you deduct the VAT on the commission invoice, so the tool uses the VAT-free commission for profit.') },
            { q: l('Trendyol hizmet bedeli ne kadar?', 'How much is the Trendyol service fee?'), a: l('Aralık 2026 itibarıyla standart gönderilerde 10,99 TL + KDV’dir. "Bugün Kargoda" siparişlerinde daha düşük bir tutar uygulanır; satıcı panelinizdeki tutarı alana yazabilirsiniz.', 'As of December 2026 it is ₺10.99 + VAT for standard shipments. "Bugün Kargoda" orders pay less; you can type the amount from your seller panel.') },
            { q: l('Desi nasıl hesaplanır?', 'How is desi calculated?'), a: l('Paketin santimetre cinsinden en, boy ve yüksekliğini çarpıp 3000’e bölün. Küsurat bir üst tam sayıya yuvarlanır; 3,2 desi 4 desi olarak ücretlendirilir.', 'Multiply width, length and height in centimetres and divide by 3000. Fractions round up, so 3.2 desi is billed as 4.') },
            { q: l('Hakediş ile kâr neden farklı?', 'Why is payout different from profit?'), a: l('Hakediş hesabınıza yatan paradır; içinde ürünün maliyeti ve devlete ödeyeceğiniz KDV de bulunur. Kâr, bunlar çıktıktan sonra kalandır.', 'Payout is the money that reaches your account. It still contains your product cost and the VAT you owe. Profit is what remains after both.') },
        ],
        sources: [
            { label: 'Trendyol: Güncel barem altı kargo fiyatları (10.08.2026)', url: 'https://9be604a381897de8.mncdn.com/tymp/prod/documents/Trendyol_guncel_barem_alti_Kargo_Fiyatlari.pdf' },
            { label: 'Trendyol: Güncel kargo fiyatları (PDF)', url: 'https://9be604a381897de8.mncdn.com/tymp/prod/documents/trendyol_guncel_kargo_fiyatlari.pdf' },
            { label: 'EZV: Trendyol desi tarifesi derlemesi (05.10.2026)', url: 'https://ezv.com.tr/kargo-ucretleri/trendyol' },
        ],
    },

    'hepsiburada-profit-calculator': {
        seoTitle: l('Hepsiburada Kâr Hesaplama 2026: Komisyon ve Kargo', 'Hepsiburada Profit Calculator 2026: Fees and Shipping'),
        seoDescription: l('Hepsiburada komisyon ve kâr hesaplama: komisyon + KDV, barem kargo, hizmet ve tahsilat bedeli, %1 stopaj sonrası net kâr ve hakediş.', 'Free Hepsiburada calculator: commission plus VAT, reduced shipping tier, service and collection fees and 1% withholding. See profit and payout.'),
        intro: l('Hepsiburada satışınızdan ne kazandığınızı görün. Trendyol’dan farklı olarak komisyon oranına %20 KDV eklenir; araç bunu ve barem kargo desteğini ayrı ayrı hesaba katar.', 'See what you earn on a Hepsiburada sale. Unlike Trendyol, 20% VAT is added on top of the commission rate; the tool handles that and the reduced shipping tier separately.'),
        formula: {
            tr: ['Net kâr = KDV hariç satış − komisyon − tahsilat bedeli − kargo − hizmet bedeli − ürün maliyeti − diğer giderler', 'Hakediş = KDV dahil satış − (komisyon + tahsilat + kargo + hizmet bedeli) × 1,20 − %1 stopaj'],
            en: ['Net profit = sale excl. VAT − commission − collection fee − shipping − service fee − product cost − other costs', 'Payout = sale incl. VAT − (commission + collection + shipping + service fee) × 1.20 − 1% withholding'],
        },
        sections: [
            { heading: l('Hepsiburada kargo barem desteği', 'Hepsiburada reduced shipping tier'), body: l('400 TL altındaki siparişlerde, HepsiJET veya Sürat Kargo ile 0-1 gün içinde kargoya verilen gönderilere sabit ücret uygulanır: 0-199,99 TL için 43,99 TL, 200-399,99 TL için 75,99 TL (KDV hariç). Ayrıca son 7 günde zamanında kargolama oranınızın en az %90 olması gerekir. Şartı kaçıran gönderi desi tarifesine geçer.', 'Orders under ₺400 shipped with HepsiJET or Sürat Kargo within 0-1 day pay a flat price: ₺43.99 for ₺0-199.99 and ₺75.99 for ₺200-399.99 (excl. VAT). You also need at least 90% on-time dispatch over the past 7 days. Shipments that miss a condition move to the volumetric tariff.') },
            { heading: l('Oranları panelinizle karşılaştırın', 'Check the rates against your panel'), body: l('Hizmet ve tahsilat bedeli dönemsel değişebildiği için bu alanlar açık bırakıldı. Muhasebe ekranınızdaki son siparişin kesintilerini girerek hesabı kendi mağazanıza göre ayarlayın.', 'Service and collection fees change from time to time, so those fields are editable. Enter the deductions from a recent order in your statement to match your own store.') },
        ],
        faq: [
            { q: l('Hepsiburada komisyonuna KDV dahil mi?', 'Does the Hepsiburada commission include VAT?'), a: l('Hayır. Oranın üzerine %20 KDV eklenir. %15 komisyon, hakedişinizden %18 olarak düşer; KDV mükellefiyseniz bu KDV’yi indirirsiniz.', 'No. 20% VAT is added on top. A 15% commission reduces your payout by 18%; if you are VAT-registered you deduct that VAT.') },
            { q: l('Hepsiburada hizmet bedeli ne kadar?', 'How much is the Hepsiburada service fee?'), a: l('21 Eylül 2026’dan beri teslimat başına 10,99 TL + KDV olarak duyuruldu. Barem desteğinden yararlanan siparişlerde de alınır; araç bu yüzden her siparişe ekler.', 'It was announced as ₺10.99 + VAT per delivery from September 21, 2026. It also applies to orders in the reduced shipping tier, so the tool adds it to every order.') },
            { q: l('Aynı ürün Trendyol’da mı Hepsiburada’da mı daha kârlı?', 'Is the same product more profitable on Trendyol or Hepsiburada?'), a: l('Komisyon oranı, KDV’nin dahil olup olmaması ve barem sınırları farklı olduğu için tek cevap yoktur. İki aracı aynı fiyatla doldurup net kâr satırlarını karşılaştırın.', 'There is no single answer, because commission rates, VAT treatment and shipping tiers differ. Fill in both calculators with the same price and compare the net profit lines.') },
        ],
        sources: [
            { label: 'EZV: Hepsiburada kargo, barem ve hizmet bedeli (21.09.2026)', url: 'https://ezv.com.tr/blog/hepsiburada-kargo-ucretleri-guncellendi-barem-destegine-10-99-tl-hizmet-bedeli-eklendi' },
            { label: 'Kargonomi: Hepsiburada barem ve desi tarifesi', url: 'https://www.kargonomi.com.tr/blog/hepsiburada-kargo-ucretleri-ve-barem-destek-sistemi/' },
        ],
    },

    'amazon-fba-profit-calculator': {
        seoTitle: l('Amazon FBA Kâr Hesaplama 2026: Komisyon ve Ücretler', 'Amazon FBA Profit Calculator 2026: Fees and TACOS'),
        seoDescription: l('Amazon FBA kâr hesaplama: 2026 kategori komisyonları, FBA ücreti, %3,5 yakıt ek ücreti ve depolama sonrası birim kâr, ROI ve TACOS sınırı.', 'Free Amazon FBA calculator with 2026 referral fees by category, the 3.5% fuel surcharge and storage. See unit profit, ROI and break-even TACOS.'),
        intro: l('Amazon ABD’de FBA ile sattığınız bir ürünün birim kârını hesaplayın. Kategori komisyonları kademeleriyle birlikte tanımlıdır; FBA ücretini Amazon’un kendi hesaplayıcısından alıp girmeniz yeterlidir.', 'Calculate unit profit for a product sold through FBA on Amazon US. Referral fees are built in with their price tiers; just enter the FBA fee from Amazon’s own calculator.'),
        formula: {
            tr: ['Net kâr = satış fiyatı − komisyon − FBA ücreti × (1 + ek ücret) − depolama − ürün maliyeti − nakliye', 'ROI = net kâr ÷ (ürün maliyeti + nakliye)', 'Başa baş TACOS = net kâr ÷ satış fiyatı'],
            en: ['Net profit = price − referral fee − FBA fee × (1 + surcharge) − storage − product cost − inbound freight', 'ROI = net profit ÷ (product cost + inbound freight)', 'Break-even TACOS = net profit ÷ price'],
        },
        sections: [
            { heading: l('2026’da ne değişti?', 'What changed in 2026?'), body: l('Komisyon oranları aynı kaldı. FBA gönderim ücretleri 15 Ocak’ta birim başına ortalama 0,08 $ arttı ve artık 10 $ altı, 10-50 $ ve 50 $ üstü olmak üzere fiyat bandına göre değişiyor. 17 Nisan’dan beri FBA ücretine %3,5 yakıt ve lojistik ek ücreti ekleniyor. 15 Ekim-14 Ocak arasında yüksek sezon tarifesi geçerli.', 'Referral rates stayed the same. FBA fulfillment fees rose by about $0.08 per unit on January 15 and now depend on price bands: under $10, $10-50 and over $50. Since April 17 a 3.5% fuel and logistics surcharge is added to the FBA fee. Peak-season rates apply from October 15 to January 14.') },
            { heading: l('TACOS neden ACOS’tan daha önemli?', 'Why does TACOS matter more than ACOS?'), body: l('ACOS yalnızca reklamdan gelen satışa bakar. TACOS reklam harcamasını organik satışlar dahil toplam ciroya böler; bu yüzden ürünün gerçekten kârlı olup olmadığını gösterir. TACOS, birim kâr marjınızı aştığı anda zarar başlar.', 'ACOS looks only at ad-driven sales. TACOS divides ad spend by total sales, organic included, so it shows whether the product really makes money. Once TACOS passes your unit margin you lose money.') },
        ],
        faq: [
            { q: l('Amazon komisyonu yüzde kaç?', 'How much is the Amazon referral fee?'), a: l('Çoğu kategoride %15’tir. Elektronik ve bilgisayarda %8, giyimde fiyata göre %5, %10 veya %17 uygulanır. Kategorilerin çoğunda ürün başına en az 0,30 $ alınır.', '15% in most categories. Electronics and computers pay 8%, clothing 5%, 10% or 17% depending on price. Most categories have a $0.30 minimum per item.') },
            { q: l('FBA ücretimi nereden öğrenirim?', 'Where do I find my FBA fee?'), a: l('Amazon’un Revenue Calculator aracına ürünün ASIN’ini veya ölçülerini girin. Çıkan gönderim ücretini buraya yazın; ek ücreti ayrı alandan hesaplıyoruz.', 'Enter the ASIN or dimensions in Amazon’s Revenue Calculator and copy the fulfillment fee here. The surcharge is calculated from its own field.') },
            { q: l('Aylık Professional üyelik hesaba dahil mi?', 'Is the Professional plan included?'), a: l('Hayır. Aylık 39,99 $ üyelik ürün başına değil mağaza başına ödenir. Aylık satış adedinize bölerek ürün maliyetine ekleyebilirsiniz.', 'No. The $39.99 monthly plan is paid per account, not per product. Divide it by your monthly units and add it to product cost if you wish.') },
        ],
        sources: [
            { label: 'Amazon: Selling fees and referral fees', url: 'https://sell.amazon.com/pricing' },
            { label: 'Cart.com: Amazon FBA fees in 2026', url: 'https://cart.com/blog/amazon-fba-fees-explained-what-brands-pay-in-2026amazon-fba-fees-2026' },
        ],
    },

    'etsy-fee-calculator': {
        seoTitle: l('Etsy Komisyon Hesaplama 2026: Türkiye Kesintileri', 'Etsy Fee Calculator 2026: Türkiye, US, UK and Germany'),
        seoDescription: l('Etsy komisyon hesaplama: Türkiye için %6,5 + 14 TL ödeme ücreti, %1,67 düzenleyici ücret, işlem, dönüşüm ve Offsite Ads sonrası net kâr.', 'Free Etsy fee calculator by seller country: listing, 6.5% transaction, payment processing, regulatory, currency conversion and Offsite Ads fees.'),
        intro: l('Etsy’nin üst üste binen kesintilerini tek ekranda görün. Çoğu hesaplayıcı ABD oranlarını kullanır; Türkiye’deki satıcı için ödeme işleme ücreti bunun iki katından fazladır ve düzenleyici ücret eklenir.', 'See all of Etsy’s stacked fees in one place. Most calculators use US rates; a seller in Türkiye pays more than double the processing rate plus a regulatory fee.'),
        formula: {
            tr: ['Net kâr = (ürün fiyatı + kargo geliri) − Etsy kesintileri − ürün maliyeti − ödediğiniz kargo', 'Kesintiler = 0,20 $ + %6,5 işlem + ödeme işleme + düzenleyici ücret + %2,5 dönüşüm'],
            en: ['Net profit = (item price + shipping income) − Etsy fees − product cost − shipping you pay', 'Fees = $0.20 + 6.5% transaction + payment processing + regulatory fee + 2.5% conversion'],
        },
        sections: [
            { heading: l('Türkiye’den satışta Etsy kesintileri', 'Etsy fees when selling from Türkiye'), body: l('İşlem ücreti %6,5, ödeme işleme %6,5 + 14 TL, düzenleyici işletim ücreti %1,67’dir (22 Haziran 2026’da %2,27’den düştü). İlanlarınız dolar, hesabınız TL ise %2,5 dönüşüm ücreti eklenir. Hepsi kargo dahil tutar üzerinden hesaplanır; kargoyu ayrı yazmak kesintiyi azaltmaz.', 'The transaction fee is 6.5%, payment processing 6.5% + ₺14, and the regulatory operating fee 1.67% (down from 2.27% on June 22, 2026). If you list in dollars and get paid in lira, a 2.5% conversion fee is added. All of them apply to the amount including shipping, so charging shipping separately does not reduce fees.') },
            { heading: l('Offsite Ads ne zaman kesilir?', 'When is the Offsite Ads fee charged?'), body: l('Alıcı Etsy’nin Google veya sosyal medyada verdiği reklama tıklayıp 30 gün içinde sipariş verirse kesilir. Oran %15’tir; son 365 günde 10.000 $ satışa ulaşan mağazalarda %12’ye düşer ama zorunlu olur. Sipariş başına üst sınır 100 $’dır.', 'It is charged when a buyer clicks an ad Etsy runs on Google or social media and orders within 30 days. The rate is 15%; shops with $10,000 in sales over the past 365 days pay 12% but cannot opt out. The cap is $100 per order.') },
        ],
        faq: [
            { q: l('Etsy Türkiye’den yüzde kaç kesiyor?', 'What percentage does Etsy take from sellers in Türkiye?'), a: l('Dolar ilan ve TL hesapla oranlar toplam %17,2 civarındadır; buna 0,20 $ ilan ücreti ve 14 TL sabit ücret eklenir. Düşük fiyatlı ürünlerde sabit ücretler yüzünden pay daha da yükselir.', 'With USD listings and a TRY account the percentages add up to about 17.2%, plus the $0.20 listing fee and a fixed ₺14. On cheap items the fixed fees push the share higher.') },
            { q: l('Etsy ücretlerine KDV ekleniyor mu?', 'Is VAT added to Etsy fees?'), a: l('Vergi numaranızı Etsy hesabınıza girmediyseniz Etsy ücretlerin üzerine KDV tahsil edebilir. Bu durumda ilgili alana 20 yazın.', 'If you have not saved a VAT ID in your Etsy account, Etsy may collect VAT on its fees. In that case enter 20 in the VAT field.') },
            { q: l('Offsite Ads kapatılabilir mi?', 'Can I turn off Offsite Ads?'), a: l('Son 365 günlük satışınız 10.000 $’ın altındaysa mağaza ayarlarından kapatabilirsiniz. Eşiği geçtikten sonra kapatılamaz.', 'Yes, in shop settings, if your sales over the past 365 days are below $10,000. Once you pass the threshold you cannot opt out.') },
            { q: l('Türkiye’den Etsy’de PayPal kullanabilir miyim?', 'Can I use PayPal on Etsy from Türkiye?'), a: l('Hayır. PayPal Türkiye’de hizmet vermediği için ödemeler Etsy Payments üzerinden Türkiye’deki banka hesabınıza yatar.', 'No. PayPal does not operate in Türkiye, so payouts go through Etsy Payments to your Turkish bank account.') },
        ],
        sources: [
            { label: 'Etsy: Fees & Payments Policy', url: 'https://www.etsy.com/legal/fees/' },
            { label: 'Etsy Help: Payment processing fees by country', url: 'https://help.etsy.com/hc/articles/115015628847' },
            { label: 'Etsy: Regulatory Operating Fee updates (22.06.2026)', url: 'https://community.etsy.com/forum/announcements-290/topic/regulatory-operating-fee-updates-for-some-markets-181930/' },
        ],
    },

    'cross-border-currency-impact': {
        seoTitle: l('E-İhracat Kur Etkisi Hesaplama: Dolar ve TL Gider', 'Currency Impact Calculator: USD Income, TRY Costs'),
        seoDescription: l('Dolar kazanıp TL harcayan e-ihracatçılar için kur etkisi hesaplama: kur artışı, TL gider enflasyonu, beklenen kâr ve başa baş kuru.', 'For exporters who earn in dollars and spend in lira: model the exchange rate, local cost inflation, expected profit and break-even rate.'),
        intro: l('Kur artışı her zaman kazandırmaz. TL giderleriniz kurdan hızlı artıyorsa dolar yükselirken kârınız düşer. Bu araç iki etkiyi birlikte hesaplar.', 'A weaker lira does not always help. If your local costs rise faster than the exchange rate, your profit falls even as the dollar climbs. This tool calculates both effects together.'),
        formula: {
            tr: ['Beklenen kâr = (dolar ciro − dolar gider) × beklenen kur − TL gider × (1 + artış)', 'Başa baş kuru = TL gider ÷ (dolar ciro − dolar gider)'],
            en: ['Expected profit = (USD revenue − USD costs) × expected rate − TRY costs × (1 + increase)', 'Break-even rate = TRY costs ÷ (USD revenue − USD costs)'],
        },
        sections: [
            { heading: l('Dolar giderlerini ayırın', 'Separate your dollar costs'), body: l('Pazaryeri kesintileri, reklam, yurt dışı kargo ve yazılım dolarla ödenir ve kurla birlikte artar. Kurdan yalnızca bu giderler çıktıktan sonra kalan net dolar geliriniz etkilenir. Tüm ciroyu kurla çarpmak kazancı olduğundan büyük gösterir.', 'Marketplace fees, ads, international shipping and software are paid in dollars and rise with the rate. Only the net dollar income left after them benefits. Multiplying your whole revenue by the rate overstates the gain.') },
            { heading: l('Varsayılan kurlar', 'Default rates'), body: l('Bugünkü kur TCMB’nin 25 Aralık 2026 gösterge kuruna, beklenen kur ise TCMB Piyasa Katılımcıları Anketi’nin 12 ay sonrası beklentisine dayanır. Bunlar tahmindir; kendi iyimser ve kötümser senaryolarınızı da deneyin.', 'Today’s rate comes from the Central Bank of Türkiye’s indicative rate of December 25, 2026, and the expected rate from the 12-month forecast in its survey of market participants. These are estimates, so test your own optimistic and pessimistic cases.') },
        ],
        faq: [
            { q: l('Başa baş kuru ne demek?', 'What is the break-even rate?'), a: l('Net dolar gelirinizin TL giderlerinizi tam karşıladığı kurdur. Kur bunun altına inerse zarar edersiniz.', 'The rate at which your net dollar income exactly covers your lira costs. Below it you lose money.') },
            { q: l('Kur riskinden nasıl korunurum?', 'How can I reduce currency risk?'), a: l('En basit yol dolar gelirinizle dolar giderlerinizi eşleştirmektir. Bankalar forward sözleşmesiyle ileri tarihli kur sabitleme sunar; maliyetini ve koşullarını bankanızla görüşün. Bu sayfa yatırım tavsiyesi değildir.', 'The simplest way is to match dollar costs with dollar income. Banks also offer forward contracts that fix a future rate; discuss cost and terms with your bank. This page is not investment advice.') },
            { q: l('Fiyatımı ne zaman artırmalıyım?', 'When should I raise prices?'), a: l('Beklenen kâr bugünkü kârın altına düşüyorsa gider artışı kur kazancını aşıyor demektir. Analiz kartı, aynı kârı korumak için gereken dolar fiyat artışını gösterir.', 'If expected profit falls below today’s, cost inflation is outpacing the currency gain. The analysis card shows the dollar price increase needed to keep the same profit.') },
        ],
        sources: [
            { label: 'TCMB: Gösterge niteliğindeki döviz kurları', url: 'https://www.tcmb.gov.tr/kurlar/today.xml' },
        ],
    },
}
