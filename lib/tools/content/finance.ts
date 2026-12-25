import 'server-only'
import type { ToolContent } from '../types'

const l = (tr: string, en: string) => ({ tr, en })

export const financeContent: Record<string, ToolContent> = {
    'profit-simulator': {
        seoTitle: l('E-Ticaret Net Kâr Hesaplama Aracı (KDV ve İade Dahil)', 'E-Commerce Net Profit Calculator (VAT and Returns)'),
        seoDescription: l('Aylık cirodan KDV, iade, ürün maliyeti, komisyon, reklam ve kargoyu düşerek e-ticaret net kârınızı ve kâr marjınızı ücretsiz hesaplayın.', 'Subtract VAT, returns, product cost, commission, ads and shipping from monthly sales to see your true e-commerce net profit and margin.'),
        intro: l('Paneldeki ciro ile bankadaki para neden tutmaz? Çünkü cironun içinde KDV, iadeler ve henüz ödemediğiniz giderler vardır. Bu araç hepsini sırayla düşer.', 'Why does dashboard revenue never match your bank balance? Because it contains VAT, returns and costs you have not paid yet. This tool removes them one by one.'),
        formula: {
            tr: ['Net satış = ciro × (1 − iade oranı) ÷ (1 + KDV)', 'Net kâr = net satış − ürün maliyeti − komisyon − reklam − kargo − sabit giderler', 'Net kâr marjı = net kâr ÷ net satış'],
            en: ['Net sales = revenue × (1 − return rate) ÷ (1 + VAT)', 'Net profit = net sales − product cost − commission − ads − shipping − fixed costs', 'Net margin = net profit ÷ net sales'],
        },
        sections: [
            { heading: l('KDV neden önce çıkarılır?', 'Why is VAT removed first?'), body: l('Müşteriden aldığınız KDV size ait değildir; giderlerinizde ödediğiniz KDV’yi düştükten sonra devlete aktarırsınız. %20 KDV’li 300.000 TL cironun 50.000 TL’si KDV’dir. Kârı ciro üzerinden hesaplamak marjı olduğundan yüksek gösterir.', 'The VAT you collect is not yours; you pass it on after deducting the VAT on your own costs. In ₺300,000 of sales with 20% VAT, ₺50,000 is VAT. Calculating profit on gross revenue makes the margin look better than it is.') },
            { heading: l('Brüt kâr, net kâr ve nakit farklıdır', 'Gross profit, net profit and cash differ'), body: l('Brüt kâr yalnızca ürün maliyetini düşer. Net kâr reklam, kargo, komisyon ve sabit giderleri de düşer. Nakit ise pazaryeri ödeme vadesine ve stoğa bağladığınız paraya göre değişir; kârlı bir ayda bile hesabınız boşalabilir.', 'Gross profit subtracts product cost only. Net profit also subtracts ads, shipping, commission and fixed costs. Cash depends on payout delays and money tied up in stock, so your account can run dry even in a profitable month.') },
        ],
        faq: [
            { q: l('E-ticarette iyi bir net kâr marjı kaçtır?', 'What is a good net margin in e-commerce?'), a: l('Kategoriye göre çok değişir. Pratik bir okuma: %5 altı kırılgandır, %5-15 arası çalışır ama hata payı azdır, %15 üzeri büyüme için alan bırakır.', 'It varies a lot by category. A practical reading: below 5% is fragile, 5-15% works with little room for error, and above 15% leaves space to grow.') },
            { q: l('Ürün maliyeti oranını nasıl bulurum?', 'How do I find my product cost ratio?'), a: l('Bir ayda sattığınız ürünlerin KDV hariç alış tutarını, aynı ürünlerin KDV hariç satış tutarına bölün.', 'Divide the purchase cost of the items you sold in a month (excl. VAT) by their sales value (excl. VAT).') },
            { q: l('Gelir vergisi dahil mi?', 'Is income tax included?'), a: l('Hayır. Sonuç vergiden önceki kârdır. Şahıs ve limited şirkette vergi farklı hesaplandığı için bu kısmı mali müşavirinizle değerlendirin.', 'No. The result is profit before tax. Sole traders and companies are taxed differently, so discuss that part with your accountant.') },
            { q: l('Pazaryeri ve kendi sitemi birlikte girebilir miyim?', 'Can I combine marketplace and own-store sales?'), a: l('Girebilirsiniz, ancak komisyon ve iade oranları çok farklı olduğu için kanalları ayrı ayrı hesaplamak daha doğru sonuç verir.', 'You can, but commission and return rates differ so much that calculating each channel separately is more accurate.') },
        ],
    },
    'break-even-roas': {
        seoTitle: l('Başa Baş ROAS Hesaplama: KDV, Kargo ve İade Dahil', 'Break-Even ROAS Calculator: VAT, Shipping, Returns'),
        seoDescription: l('Başa baş (break-even) ROAS ve azami CPA hesaplama aracı. KDV, kargo, komisyon ve iade dahil, reklamda zarar etmeyeceğiniz sınırı bulun.', 'Find your break-even ROAS and maximum CPA. Includes VAT, shipping, commission and returns, so you know exactly when ads start losing money.'),
        intro: l('Reklam panelindeki ROAS’ın iyi mi kötü mü olduğunu yalnızca kendi marjınız söyler. Bu araç sıfır noktanızı ve %10 kâr için hedefinizi verir.', 'Only your own margin can tell whether the ROAS in your ad panel is good. This tool gives you your zero point and a target for a 10% profit.'),
        formula: {
            tr: ['Sipariş katkısı = (1 − iade) × (KDV hariç fiyat − ürün − kargo − komisyon) − iade × 2 × kargo', 'Başa baş ROAS = KDV dahil satış fiyatı ÷ sipariş katkısı', 'Azami CPA = sipariş katkısı'],
            en: ['Order contribution = (1 − returns) × (price excl. VAT − product − shipping − commission) − returns × 2 × shipping', 'Break-even ROAS = price incl. VAT ÷ order contribution', 'Maximum CPA = order contribution'],
        },
        sections: [
            { heading: l('Neden KDV dahil fiyat bölünüyor?', 'Why divide the VAT-inclusive price?'), body: l('Meta ve Google’a gönderilen satış değeri çoğu mağazada KDV dahil sepet tutarıdır. Paneldeki ROAS bu tutarla hesaplandığı için başa baş değerinin de aynı temele dayanması gerekir. Pikseliniz KDV hariç değer gönderiyorsa KDV’yi "yok" seçip fiyatı KDV hariç yazın.', 'In most stores the purchase value sent to Meta and Google includes VAT. Because the ROAS in the panel uses that amount, the break-even value must use the same basis. If your pixel sends values without VAT, choose "No VAT" and enter the net price.') },
            { heading: l('İade oranı ROAS’ı nasıl değiştirir?', 'How do returns change ROAS?'), body: l('Reklam panelleri iade edilen satışı cirodan düşmez. %8 iade, panelde görünen satışların bir bölümünün hiç gerçekleşmediği ve üstüne iki yönlü kargo ödediğiniz anlamına gelir. Bu yüzden iadeli başa baş ROAS, basit formülden belirgin şekilde yüksektir.', 'Ad panels do not remove returned sales. An 8% return rate means some of the revenue you see never happened, and you paid two-way shipping on top. That is why break-even ROAS with returns is clearly higher than the simple formula suggests.') },
        ],
        faq: [
            { q: l('Başa baş ROAS formülü nedir?', 'What is the break-even ROAS formula?'), a: l('En basit hali 1 ÷ reklam öncesi kâr marjıdır. Marjınız %25 ise başa baş ROAS 4’tür. Bu araç aynı mantığı KDV ve iadeyle genişletir.', 'In its simplest form it is 1 ÷ margin before ads. With a 25% margin, break-even ROAS is 4. This tool extends the same idea with VAT and returns.') },
            { q: l('Hedef ROAS’ı kaça ayarlamalıyım?', 'What target ROAS should I set?'), a: l('Başa baş değerinin üzerinde olmalı. Analiz kartı, iadelerden sonra %10 net kâr bırakan hedefi hesaplar. Yeni kampanyada çok yüksek hedef vermek gösterimi kısabilir; kademeli yükseltin.', 'It should sit above break-even. The analysis card calculates the target that leaves a 10% net profit after returns. A very high target on a new campaign can restrict delivery, so raise it gradually.') },
            { q: l('Başa baş ROAS çok yüksek çıkıyorsa ne yapmalıyım?', 'What if my break-even ROAS is very high?'), a: l('Marjınız reklama yetmiyor demektir. Sepet tutarını büyütmek (paket ürün, ücretsiz kargo limiti) genellikle en hızlı çözümdür, çünkü kargo aynı kalırken katkı artar.', 'Your margin cannot support ads. Growing the basket (bundles, a free-shipping threshold) is usually the fastest fix, because shipping stays the same while contribution rises.') },
            { q: l('Tekrar alışveriş yapan müşteriler hesaba katılıyor mu?', 'Does it account for repeat customers?'), a: l('Hayır, hesap tek siparişe göredir. Müşterileriniz düzenli geri dönüyorsa CLTV aracıyla ilk siparişte ne kadar esneyebileceğinizi görün.', 'No, it is based on a single order. If customers come back regularly, use the CLTV tool to see how flexible you can be on the first order.') },
        ],
    },
    'breakeven-calculator': {
        seoTitle: l('Başa Baş Noktası Hesaplama: Ayda Kaç Satış Gerekir?', 'Break-Even Point Calculator: Units and Revenue'),
        seoDescription: l('Başa baş noktası hesaplama aracı: sabit gider, birim maliyet, komisyon ve KDV ile kâra geçmek ve hedef kâr için gereken satış adedini bulun.', 'Calculate your break-even point: units and revenue needed to cover fixed costs, and how many sales you need to reach a target profit.'),
        intro: l('Kira, maaş ve reklam satış olmasa da ödenir. Bu araç o giderleri çıkarmak için ayda ve günde kaç satış yapmanız gerektiğini, ayrıca hedef kârınızın kaç satışa denk geldiğini gösterir.', 'Rent, salaries and ads are due even with zero sales. This tool shows how many sales a month and a day cover them, and how many you need for your target profit.'),
        formula: {
            tr: ['Birim katkı payı = KDV hariç fiyat × (1 − komisyon) − ürün maliyeti − kargo', 'Başa baş adedi = (sabit giderler + reklam) ÷ birim katkı payı', 'Hedef adet = (sabit giderler + reklam + hedef kâr) ÷ birim katkı payı'],
            en: ['Contribution per unit = price excl. VAT × (1 − commission) − product cost − shipping', 'Break-even units = (fixed costs + ads) ÷ contribution per unit', 'Target units = (fixed costs + ads + target profit) ÷ contribution per unit'],
        },
        sections: [
            { heading: l('Sabit ve değişken gider ayrımı', 'Fixed versus variable costs'), body: l('Satış adedinden bağımsız olanlar sabittir: kira, maaş, yazılım, muhasebe. Her satışla artanlar değişkendir: ürün, kargo, paketleme, komisyon. Reklam bütçesi ikisinin arasındadır; aylık sabit bir tutar ayırıyorsanız burada sabit gider gibi ele alınır.', 'Costs that do not depend on sales are fixed: rent, salaries, software, accounting. Costs that grow with each sale are variable: product, shipping, packaging, commission. Ads sit in between; if you set a monthly budget, treat it as fixed here.') },
            { heading: l('Eşiği düşürmenin üç yolu', 'Three ways to lower the threshold'), body: l('Fiyatı artırmak, değişken maliyeti düşürmek ve sabit gideri kısmak. Katkı payı düşük ürünlerde küçük bir fiyat artışı eşiği orantısız biçimde aşağı çeker; analiz kartında %5’lik artışın etkisini görebilirsiniz.', 'Raise the price, cut variable costs or trim fixed costs. On low-contribution products a small price increase lowers the threshold disproportionately; the analysis card shows the effect of a 5% rise.') },
        ],
        faq: [
            { q: l('Başa baş noktası formülü nedir?', 'What is the break-even formula?'), a: l('Toplam sabit gider ÷ birim katkı payı. Katkı payı, bir satıştan değişken giderler çıktıktan sonra kalan tutardır.', 'Total fixed costs ÷ contribution per unit. Contribution is what remains from one sale after variable costs.') },
            { q: l('Birden fazla ürünüm varsa ne yapmalıyım?', 'What if I sell several products?'), a: l('Satış ağırlıklı ortalama fiyat ve maliyeti girin. Ürünler birbirinden çok farklıysa her grup için ayrı hesap yapıp sabit giderleri satış payına göre bölün.', 'Enter sales-weighted average price and cost. If products differ widely, calculate each group separately and split fixed costs by sales share.') },
            { q: l('Katkı payı negatifse ne olur?', 'What if the contribution is negative?'), a: l('Başa baş noktası oluşmaz; her satış zararı büyütür. Önce fiyatı veya birim maliyeti düzeltmeniz gerekir.', 'There is no break-even point; each sale increases the loss. Fix the price or unit cost first.') },
        ],
    },
    'product-pricing-calculator': {
        seoTitle: l('Satış Fiyatı Hesaplama: KDV, Komisyon ve Kâr Marjı', 'Selling Price Calculator: VAT, Commission and Margin'),
        seoDescription: l('Ürün satış fiyatı hesaplama: maliyet, kargo, reklam, komisyon, KDV ve hedef kâr marjına göre etiket fiyatını ve azami indirimi bulun.', 'Calculate a selling price from cost, shipping, ads, commission, VAT and target margin, and see the largest discount you can afford.'),
        intro: l('Maliyetin üzerine yüzde eklemek, komisyon ve KDV devreye girince hedefi tutturmaz. Bu araç hedef marjdan geriye doğru giderek müşterinin göreceği fiyatı bulur.', 'Adding a percentage on top of cost misses the target once commission and VAT come in. This tool works backwards from your margin to the price the customer sees.'),
        formula: {
            tr: ['KDV hariç fiyat = (ürün + kargo + reklam) ÷ (1 − hedef marj − komisyon)', 'Etiket fiyatı = KDV hariç fiyat × (1 + KDV)'],
            en: ['Price excl. VAT = (product + shipping + ads) ÷ (1 − target margin − commission)', 'Shelf price = price excl. VAT × (1 + VAT)'],
        },
        sections: [
            { heading: l('Marj ile kâr oranı (markup) aynı değildir', 'Margin and markup are not the same'), body: l('100 TL maliyetli ürüne %40 kâr oranı eklerseniz 140 TL’ye satarsınız ve marjınız %28,6 olur. %40 marj istiyorsanız fiyat 166,67 TL olmalıdır. Bu araç her zaman marjla, yani satış fiyatına oranla çalışır.', 'Add a 40% markup to a ₺100 cost and you sell at ₺140 with a 28.6% margin. For a 40% margin the price must be ₺166.67. This tool always works with margin, measured against the selling price.') },
            { heading: l('İndirim payını baştan ekleyin', 'Build discounts in from the start'), body: l('Yılda birkaç kampanya yapacaksanız etiketi, indirimli fiyatta da kâr kalacak şekilde belirleyin. Sonuçlardaki "azami indirim" satırı, zarar etmeden inebileceğiniz sınırı gösterir.', 'If you run several campaigns a year, set a price that still leaves profit when discounted. The "largest discount" line shows how far you can go without a loss.') },
        ],
        faq: [
            { q: l('Satış fiyatı nasıl hesaplanır?', 'How do I calculate a selling price?'), a: l('Toplam birim maliyeti, 1’den hedef marj ve komisyon oranı çıkarılmış değere bölün; sonra KDV ekleyin. Örnek: 310 TL maliyet, %20 marj ve %12 komisyonla 310 ÷ 0,68 = 455,88 TL + KDV.', 'Divide total unit cost by 1 minus target margin and commission, then add VAT. Example: ₺310 cost, 20% margin and 12% commission gives 310 ÷ 0.68 = ₺455.88 + VAT.') },
            { q: l('Psikolojik fiyat nedir?', 'What is charm pricing?'), a: l('Fiyatı yuvarlak sayının hemen altında bitirmektir (549,90 gibi). Araç, hedef marjın altına düşmeyen en yakın ,90’lı fiyatı önerir.', 'Ending a price just below a round number, such as 549.90. The tool suggests the nearest price ending in .90 that keeps your target margin.') },
            { q: l('Rakibim daha ucuza satıyorsa ne yapmalıyım?', 'What if a competitor is cheaper?'), a: l('Önce "zarar etmeyen en düşük fiyat" satırına bakın. Rakip bunun altındaysa fiyatla yarışmak yerine paket, hızlı teslimat veya garanti gibi bir farkla satmayı deneyin.', 'Check the "lowest price without a loss" line first. If the competitor is below it, compete on bundles, faster delivery or a guarantee instead of price.') },
        ],
    },
}
