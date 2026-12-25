import 'server-only'
import type { ToolContent } from '../types'

const l = (tr: string, en: string) => ({ tr, en })

export const operationsContent: Record<string, ToolContent> = {
    'return-cost-calculator': {
        seoTitle: l('İade Maliyeti Hesaplama: Kargo, İşçilik, Değer Kaybı', 'Return Cost Calculator for E-Commerce Sellers'),
        seoDescription: l('E-ticarette iade maliyeti hesaplama: gidiş-dönüş kargo, işçilik ve satılamayan ürünle bir iadenin size kaça mal olduğunu ve aylık etkisini görün.', 'Calculate what each return costs in two-way shipping, handling and unsellable stock, and see the monthly impact on your e-commerce profit.'),
        intro: l('İade yalnızca kaybedilen bir satış değildir; iki kargo, işçilik ve bazen değerini yitiren bir ürün demektir. Bu araç bir iadenin gerçek faturasını ve kalan siparişlere düşen payını hesaplar.', 'A return is more than a lost sale: it is two shipments, handling and sometimes a product that lost its value. This tool works out the true bill and how much of it each kept order has to carry.'),
        formula: {
            tr: ['Bir iadenin maliyeti = gidiş kargosu + dönüş kargosu + işçilik + ürün maliyeti × satılamama oranı', 'Aylık maliyet = sipariş × iade oranı × bir iadenin maliyeti', 'Sipariş başına yük = aylık maliyet ÷ iade edilmeyen sipariş'],
            en: ['Cost per return = outbound + return shipping + handling + product cost × unsellable share', 'Monthly cost = orders × return rate × cost per return', 'Cost per kept order = monthly cost ÷ kept orders'],
        },
        sections: [
            { heading: l('İade kargosunu kim öder?', 'Who pays for return shipping?'), body: l('Türkiye’de tüketici 14 gün içinde gerekçe göstermeden cayabilir. Satıcının ön bilgilendirmede belirttiği kargo firmasıyla yapılan cayma iadelerinde dönüş ücreti satıcıya aittir. Tüketici başka bir firmayla gönderirse ücret ona kalabilir. Ayıplı ürünlerde masraf her durumda satıcınındır.', 'In Türkiye consumers can withdraw within 14 days without giving a reason. When they use the carrier named by the seller in the pre-contract information, the seller pays the return shipping. If they choose another carrier, the cost may stay with them. For defective items the seller always pays.') },
            { heading: l('İade yükünü fiyata nasıl yansıtırım?', 'How do I reflect returns in the price?'), body: l('"Kalan her siparişe düşen iade yükü" satırı, fiyatınızın içinde bulunması gereken tutarı verir. Bunu ürün fiyatlandırma aracında kargo maliyetine ekleyin; böylece iadeler ay sonunda sürpriz olmaz.', 'The "return cost per kept order" line gives the amount your price must contain. Add it to shipping cost in the selling price tool so returns no longer surprise you at month end.') },
        ],
        faq: [
            { q: l('İade oranı nasıl hesaplanır?', 'How is the return rate calculated?'), a: l('İade edilen sipariş sayısını aynı dönemde teslim edilen sipariş sayısına bölün. İadeler geç geldiği için en az bir ay önceki dönemi kullanın.', 'Divide returned orders by delivered orders from the same period. Because returns arrive late, use a period at least a month old.') },
            { q: l('Komisyon iadede geri alınır mı?', 'Is the commission refunded on returns?'), a: l('Pazaryerleri iade edilen siparişin satış komisyonunu genellikle geri öder, ancak kargo ve hizmet bedelleri çoğu zaman size kalır. Kesinti kalemlerini panelinizden kontrol edin.', 'Marketplaces usually refund the sales commission, but shipping and service fees often stay with you. Check the deduction lines in your panel.') },
            { q: l('Satılamayan iade payını nasıl bulurum?', 'How do I find the unsellable share?'), a: l('Son 50 iadeyi inceleyin: kaçı hasarlı, eksik veya hijyen nedeniyle yeniden satılamadı? Bu sayıyı 50’ye bölün.', 'Review your last 50 returns: how many could not be resold due to damage, missing parts or hygiene? Divide that number by 50.') },
            { q: l('İade oranını düşürmek için ilk adım ne olmalı?', 'What is the first step to reduce returns?'), a: l('İade nedenlerini ürün bazında listeleyin. Genellikle birkaç ürün iadelerin büyük bölümünü oluşturur; onların ölçü tablosu, fotoğraf ve açıklamasını düzeltmek en hızlı sonucu verir.', 'List return reasons by product. A few items usually cause most returns, and fixing their size chart, photos and description gives the fastest result.') },
        ],
    },
    'inventory-holding-cost': {
        seoTitle: l('Stok Maliyeti Hesaplama: Devir Hızı ve Stok Günü', 'Inventory Holding Cost Calculator with Turnover'),
        seoDescription: l('Stok tutma maliyeti hesaplama: bağlanan paranın faizi, depo, fire ve sigorta ile aylık yük, stok devir hızı ve stok gün sayısını bulun.', 'Calculate inventory holding cost: cost of tied-up money, storage, shrinkage and insurance, plus stock turnover and days of stock on hand.'),
        intro: l('Rafta bekleyen ürün, faiz kazandırmayan paradır. Bu araç stoğunuzun her ay size kaça mal olduğunu, kaç gün yettiğini ve yarıya indirirseniz ne kazanacağınızı hesaplar.', 'Stock on the shelf is money that earns nothing. This tool calculates what your inventory costs each month, how many days it lasts and what you gain by halving it.'),
        formula: {
            tr: ['Aylık sermaye maliyeti = stok değeri × yıllık faiz ÷ 12', 'Stok tutma maliyeti = sermaye maliyeti + depo + fire ve sigorta', 'Stok gün sayısı = stok değeri ÷ aylık satılan malın maliyeti × 30', 'Devir hızı = yıllık satılan malın maliyeti ÷ ortalama stok'],
            en: ['Monthly capital cost = inventory value × yearly rate ÷ 12', 'Holding cost = capital cost + storage + shrinkage and insurance', 'Days of stock = inventory value ÷ monthly cost of goods sold × 30', 'Turnover = yearly cost of goods sold ÷ average inventory'],
        },
        sections: [
            { heading: l('Hangi faiz oranını yazmalıyım?', 'Which interest rate should I use?'), body: l('Stoğu krediyle alıyorsanız kredinizin faizini, kendi paranızla alıyorsanız o parayı mevduatta tutsanız kazanacağınız net getiriyi yazın. Varsayılan değer, TCMB’nin Aralık 2026 politika faizidir (%36) ve yalnızca başlangıç noktasıdır.', 'If you finance stock with a loan, use the loan rate. If you use your own money, use the net return it would earn on deposit. The default is the Central Bank of Türkiye’s December 2026 policy rate (36%) and is only a starting point.') },
            { heading: l('Enflasyon varken stok yapmak mantıklı mı?', 'Does stocking up make sense with inflation?'), body: l('Alış fiyatının artış hızı, stoğun toplam tutma maliyetinden yüksekse kazandırabilir. Karşılaştırmayı aylık yapın: tedarikçi zammı aylık %2, tutma maliyeti aylık %4 ise beklemek stok yapmaktan ucuzdur. Satılmama riski bu hesabın dışındadır.', 'It can pay off if purchase prices rise faster than your total holding cost. Compare monthly: if the supplier raises prices 2% a month and holding costs 4%, waiting is cheaper than stocking up. The risk of not selling comes on top.') },
        ],
        faq: [
            { q: l('Stok devir hızı kaç olmalı?', 'What is a good inventory turnover?'), a: l('Yılda 6 devir, stoğun iki ayda bir yenilendiği anlamına gelir ve çoğu küçük e-ticaret işletmesi için makul bir hedeftir. Hızlı tüketim ürünlerinde daha yüksek, mobilyada daha düşük olması normaldir.', 'Six turns a year means stock renews every two months, a reasonable goal for most small online stores. Fast-moving goods should be higher, furniture lower.') },
            { q: l('Stok değerini satış fiyatıyla mı hesaplamalıyım?', 'Should I value stock at the selling price?'), a: l('Hayır, KDV hariç alış maliyetiyle. Bağladığınız para, ürüne ödediğiniz tutardır.', 'No, use purchase cost excluding VAT. The money tied up is what you paid.') },
            { q: l('Ölü stok ne zaman eritilmeli?', 'When should I clear dead stock?'), a: l('Tutma maliyetinin birkaç ayı, vereceğiniz indirimi aştığında. Aylık %4 maliyetle altı ay bekleyen ürün, %24 indirimle bugün satılandan daha az para bırakır.', 'When a few more months of holding would cost more than the discount. At 4% a month, an item that waits six months leaves you less than one sold today at 24% off.') },
        ],
    },
    'dropshipping-profit-calc': {
        seoTitle: l('Dropshipping Kâr Hesaplama: Başa Baş CPA ve ROAS', 'Dropshipping Profit Calculator: Break-Even CPA, ROAS'),
        seoDescription: l('Dropshipping kâr hesaplama: tedarik, kargo, reklam, ödeme komisyonu ve iade dahil sipariş başına kârı, başa baş CPA’yı ve nakit ihtiyacını görün.', 'Calculate dropshipping profit per order after supplier cost, shipping, ads, payment fees and refunds, with break-even CPA, ROAS and cash needs.'),
        intro: l('Dropshipping’te ürün maliyeti düşük, reklam maliyeti yüksektir. Bu araç iadeyi ve ödeme komisyonunu da hesaba katarak reklama en fazla ne kadar ödeyebileceğinizi gösterir.', 'In dropshipping the product is cheap and the advertising is not. This tool includes refunds and payment fees and shows the most you can pay for ads per order.'),
        formula: {
            tr: ['Reklam öncesi kâr = net satış × (1 − iade) − ödeme komisyonu − tedarik − kargo', 'Net kâr = reklam öncesi kâr − sipariş başına reklam', 'Başa baş ROAS = satış fiyatı ÷ reklam öncesi kâr'],
            en: ['Profit before ads = net sale × (1 − refunds) − payment fee − supplier cost − shipping', 'Net profit = profit before ads − ad cost per order', 'Break-even ROAS = selling price ÷ profit before ads'],
        },
        sections: [
            { heading: l('Nakit akışı kârdan önce gelir', 'Cash flow comes before profit'), body: l('Tedarikçiye ve reklama bugün ödersiniz, müşterinin parası ise günler sonra yatar. Günde 10 siparişle bile iki haftalık açık ciddi bir tutara ulaşır. Kârlı ama nakitsiz kalan mağazalar siparişleri gönderemez; ölçeklemeden önce bu tutarı ayırın.', 'You pay the supplier and the ad platform today, while customer money arrives days later. Even at 10 orders a day, a two-week gap adds up. Stores that are profitable but out of cash cannot ship; set this amount aside before scaling.') },
            { heading: l('Türkiye’de satıyorsanız', 'If you sell in Türkiye'), body: l('Dropshipping vergi muafiyeti sağlamaz: şirket kurmanız, fatura kesmeniz ve KDV hesaplamanız gerekir. Ürün stokta olmasa da cayma hakkı, teslim süresi ve iade yükümlülüğü size aittir. Kurulum için mali müşavirinize danışın.', 'Dropshipping is not tax-free: you need a registered business, invoices and VAT. Even though you hold no stock, withdrawal rights, delivery times and refunds are your responsibility. Ask an accountant about the setup.') },
        ],
        faq: [
            { q: l('Dropshipping’te kâr marjı kaç olmalı?', 'What margin should I aim for?'), a: l('Reklam dahil en az %10-15 net marj hedefleyin. Altında kalırsanız reklam maliyetindeki küçük bir artış kârı siler.', 'Aim for at least a 10-15% net margin including ads. Below that, a small rise in ad cost wipes out profit.') },
            { q: l('Ürünü maliyetinin kaç katına satmalıyım?', 'What markup should I use?'), a: l('Reklamla satılan ürünlerde 3-4 kat yaygındır, çünkü satış fiyatının büyük bölümü reklama gider. Kesin cevabı başa baş CPA satırı verir: ulaşabildiğiniz CPA’dan yüksek olmalı.', 'Three to four times is common for ad-driven products because much of the price goes to ads. The break-even CPA line gives the real answer: it must be higher than the CPA you can achieve.') },
            { q: l('İadeler hesaba nasıl katılıyor?', 'How are refunds handled?'), a: l('İade edilen siparişte paranın müşteriye döndüğü, ama tedarik, kargo, reklam ve ödeme ücretinin size kaldığı varsayılır. Ürünü geri alıp satabiliyorsanız gerçek sonuç biraz daha iyidir.', 'The money goes back to the customer while supplier cost, shipping, ads and payment fees stay with you. If you can recover and resell the item, the real result is slightly better.') },
        ],
    },
    'stripe-paypal-fee-calculator': {
        seoTitle: l('Stripe ve PayPal Komisyon Hesaplama 2026', 'Stripe vs. PayPal Fee Calculator 2026'),
        seoDescription: l('Stripe ve PayPal komisyonlarını aynı satışta karşılaştırın: uluslararası kart, kur dönüşümü ve sabit ücret dahil. Kendi sanal POS oranınızı da ekleyin.', 'Compare Stripe and PayPal fees on the same sale, including international cards, currency conversion and fixed fees. Add your own provider too.'),
        intro: l('Küçük bir sepette sabit ücret, büyük sepette oran belirleyicidir. ABD hesabı için Stripe ve PayPal kesintisini yan yana görün, isterseniz kendi sanal POS teklifinizi de ekleyin.', 'On a small basket the fixed fee matters most, on a large one the percentage does. See Stripe and PayPal fees for a US account side by side, and add your own provider if you like.'),
        formula: {
            tr: ['Stripe = tutar × (%2,9 + %1,5 uluslararası + %1 dönüşüm) + 0,30 $', 'PayPal Checkout = tutar × (%3,49 + %1,5 uluslararası + %3 dönüşüm) + 0,49 $', 'Efektif oran = kesinti ÷ tutar'],
            en: ['Stripe = amount × (2.9% + 1.5% international + 1% conversion) + $0.30', 'PayPal Checkout = amount × (3.49% + 1.5% international + 3% conversion) + $0.49', 'Effective rate = fee ÷ amount'],
        },
        sections: [
            { heading: l('Türkiye’den kullanılabilir mi?', 'Can you use them from Türkiye?'), body: l('PayPal Türkiye’de hizmet vermiyor. Stripe hesabı için desteklenen bir ülkede kayıtlı şirket gerekir; Türkiye’deki satıcılar bunu genellikle ABD veya İngiltere şirketiyle yapar ve o ülkenin vergi yükümlülüklerini üstlenir. Türkiye’de kurulu işletmeler için seçenek, yerli sanal POS ve ödeme kuruluşlarıdır.', 'PayPal does not operate in Türkiye. Stripe requires a company registered in a supported country; sellers in Türkiye usually do this through a US or UK company and take on tax duties there. Businesses set up in Türkiye use local virtual POS and payment providers.') },
            { heading: l('Yerli oran için tavan', 'The cap on local rates'), body: l('TCMB, tek çekim ve ertesi gün ödeme için işyerinden alınabilecek azami oranı belirler; Aralık 2026’da bu oran %3,56’dır. Varsayılan değer bu tavandır, teklifiniz büyük olasılıkla daha düşüktür. Taksitli satış ve vade farkı ayrı hesaplanır.', 'The Central Bank of Türkiye sets the maximum merchant fee for single payments settled the next day; in December 2026 it is 3.56%. The default value is this cap, and your offer is probably lower. Installments and longer settlement are priced separately.') },
        ],
        faq: [
            { q: l('Stripe mi PayPal mı daha ucuz?', 'Is Stripe or PayPal cheaper?'), a: l('Standart ABD tarifelerinde Stripe, her sepet tutarında PayPal Checkout’tan ucuzdur. PayPal’ın avantajı, tanınan ödeme düğmesinin bazı müşterilerde dönüşümü artırabilmesidir.', 'At standard US rates Stripe is cheaper than PayPal Checkout at any basket size. PayPal’s advantage is a familiar button that can raise conversion with some customers.') },
            { q: l('İade yaparsam komisyon geri gelir mi?', 'Are fees returned on refunds?'), a: l('İki sağlayıcı da standart hesaplarda ilk işlem ücretini genellikle iade etmez. İade oranınız yüksekse bu tutarı maliyete ekleyin.', 'On standard accounts neither provider usually returns the original processing fee. If your refund rate is high, count this as a cost.') },
            { q: l('Efektif oran neden tarifeden yüksek?', 'Why is the effective rate higher than the listed rate?'), a: l('Sabit ücret yüzünden. 10 $’lık satışta Stripe’ın 0,30 $ sabit ücreti tek başına %3 eder ve toplam kesinti %5,9’a çıkar.', 'Because of the fixed fee. On a $10 sale Stripe’s $0.30 alone equals 3%, bringing the total to 5.9%.') },
        ],
        sources: [
            { label: 'Stripe: Payments pricing', url: 'https://stripe.com/payments/pricing' },
            { label: 'PayPal: US business fees', url: 'https://www.paypal.com/us/business/paypal-business-fees' },
        ],
    },
}
