// ─── Oranlar ve tarifeler ───────────────────────────────
// Bütün dış oranlar burada durur. Bir tarife değiştiğinde yalnızca bu dosyayı
// ve RATES_UPDATED tarihini güncelleyin; hesaplama, metin ve site haritası buradan beslenir.

export const RATES_UPDATED = '2026-12-25'

/** Pazaryeri kesintilerine ve kargoya uygulanan genel KDV */
export const SERVICE_VAT = 0.20
/** 1 Ocak 2025'ten beri: KDV hariç satış tutarı üzerinden */
export const WITHHOLDING_RATE = 0.01

// ─── Trendyol ───────────────────────────────────────────
// Barem: Trendyol "Güncel barem altı kargo fiyatları" belgesi, 10.08.2026 (KDV hariç)
// Desi: 05.10.2026 tarifesi (KDV hariç)
export type TrendyolCarrier = 'tex' | 'ptt' | 'aras' | 'surat' | 'kolay' | 'dhl' | 'yurtici'

export const TRENDYOL = {
    serviceFee: 10.99,
    baremLimits: [200, 350] as const,
    baremMaxDesi: 10,
    /** [hızlı 0-199,99 | hızlı 200-349,99 | standart 0-199,99 | standart 200-349,99] */
    barem: {
        tex: [38.74, 70.41, 73.33, 78.74],
        ptt: [40.41, 72.08, 74.99, 80.41],
        aras: [48.33, 79.16, 80.83, 86.24],
        surat: [54.58, 85.41, 87.08, 92.49],
        kolay: [55.83, 86.66, 88.33, 93.74],
        dhl: [57.08, 87.91, 89.58, 94.99],
        yurtici: [83.33, 113.33, 114.16, 119.16],
    } as Record<TrendyolCarrier, [number, number, number, number]>,
    /** Dizin = desi (0-30) */
    desi: {
        tex: [81.95, 81.95, 81.95, 100.20, 107.20, 114.10, 125.60, 133.41, 142.32, 150.64, 164.18, 173.42, 182.20, 190.46, 198.10, 206.03, 213.82, 224.32, 233.82, 243.28, 252.77, 263.34, 272.61, 283.24, 293.35, 303.36, 315.98, 327.76, 338.64, 350.65, 360.55],
        ptt: [81.95, 81.95, 81.95, 100.00, 105.60, 110.61, 120.83, 129.17, 138.30, 150.00, 169.84, 178.21, 187.17, 196.16, 205.14, 214.08, 223.04, 232.02, 240.98, 249.97, 258.94, 267.90, 276.87, 285.83, 294.79, 303.77, 312.75, 321.71, 330.67, 339.64, 348.60],
        aras: [88.96, 88.96, 88.96, 100.84, 109.90, 117.85, 128.39, 136.17, 145.27, 153.60, 164.23, 173.09, 179.47, 187.61, 194.84, 202.03, 213.36, 224.62, 235.95, 247.24, 252.09, 264.80, 276.40, 287.97, 298.26, 308.50, 322.85, 335.94, 347.66, 361.09, 371.34],
        surat: [95.54, 95.54, 95.54, 106.45, 116.40, 122.41, 134.48, 143.61, 152.60, 161.73, 170.86, 182.99, 193.34, 201.11, 206.02, 213.51, 220.73, 232.45, 244.17, 255.75, 267.46, 279.46, 290.36, 300.98, 311.75, 322.37, 332.73, 343.09, 353.45, 363.79, 374.15],
        kolay: [96.59, 96.59, 96.59, 107.09, 118.64, 128.09, 138.59, 148.04, 158.54, 167.99, 179.54, 190.04, 201.59, 212.09, 223.64, 235.19, 246.74, 258.29, 269.84, 281.39, 292.94, 304.49, 316.04, 327.59, 339.14, 350.69, 362.24, 373.79, 385.34, 396.89, 408.44],
        dhl: [97.99, 97.99, 97.99, 110.99, 124.99, 137.99, 150.99, 159.99, 169.99, 179.99, 189.99, 199.99, 209.99, 219.99, 229.99, 244.98, 264.99, 280.99, 299.99, 315.99, 334.99, 361.99, 383.99, 410.99, 437.99, 464.99, 491.99, 518.99, 545.99, 572.99, 599.99],
        yurtici: [121.75, 121.75, 121.75, 132.56, 135.41, 157.16, 164.75, 186.34, 193.50, 205.50, 214.59, 228.48, 242.84, 250.52, 270.13, 284.54, 292.69, 308.96, 324.29, 331.02, 338.15, 357.33, 368.35, 382.26, 389.91, 416.23, 455.06, 476.59, 498.16, 515.42, 520.70],
    } as Record<TrendyolCarrier, number[]>,
}

/** Trendyol kargo bedeli, KDV hariç. Fiyat = KDV dahil sipariş toplamı. */
export function trendyolShipping(price: number, desi: number, carrier: TrendyolCarrier, fast: boolean): number {
    const d = Math.min(30, Math.max(0, Math.ceil(desi)))
    if (d <= TRENDYOL.baremMaxDesi && price < TRENDYOL.baremLimits[1]) {
        const band = price < TRENDYOL.baremLimits[0] ? 0 : 1
        return TRENDYOL.barem[carrier][(fast ? 0 : 2) + band]
    }
    return TRENDYOL.desi[carrier][d]
}

// ─── Hepsiburada ────────────────────────────────────────
// Barem ve hizmet bedeli: 21.09.2026 değişikliği (KDV hariç)
export const HEPSIBURADA = {
    serviceFee: 10.99,
    collectionFeePercent: 0.8,
    baremLimits: [200, 400] as const,
    barem: [43.99, 75.99] as const,
    baseShipping: 81.99,
}

// ─── Etsy ───────────────────────────────────────────────
// etsy.com/legal/fees (05.10.2026) ve Etsy yardım merkezi ülke tabloları
export const ETSY = {
    listing: 0.20,
    transaction: 0.065,
    currencyConversion: 0.025,
    offsiteCap: 100,
    countries: {
        TR: { rate: 0.065, fixedTry: 14, fixedUsd: 0, regulatory: 0.0167 },
        US: { rate: 0.03, fixedTry: 0, fixedUsd: 0.25, regulatory: 0 },
        // Sabit tutarlar 25.12.2026 TCMB çapraz kurlarıyla dolara çevrildi (0,20 £ / 0,30 €)
        UK: { rate: 0.04, fixedTry: 0, fixedUsd: 0.26, regulatory: 0.0048 },
        DE: { rate: 0.04, fixedTry: 0, fixedUsd: 0.32, regulatory: 0 },
    } as Record<string, { rate: number; fixedTry: number; fixedUsd: number; regulatory: number }>,
}

// ─── Amazon ABD ─────────────────────────────────────────
// sell.amazon.com/pricing. "bracket": oran fiyatın tamamına, "portion": dilimlere uygulanır.
export type ReferralRule =
    | { kind: 'flat'; rate: number; min?: number; closing?: number }
    | { kind: 'bracket' | 'portion'; steps: [number, number][]; min?: number }

export const AMAZON = {
    fuelSurchargePercent: 3.5,
    minReferral: 0.30,
    referral: {
        general: { kind: 'flat', rate: 0.15, min: 0.30 },
        electronics: { kind: 'flat', rate: 0.08, min: 0.30 },
        automotive: { kind: 'flat', rate: 0.12, min: 0.30 },
        beauty: { kind: 'bracket', steps: [[10, 0.08], [Infinity, 0.15]], min: 0.30 },
        clothing: { kind: 'bracket', steps: [[15, 0.05], [20, 0.10], [Infinity, 0.17]], min: 0.30 },
        grocery: { kind: 'bracket', steps: [[15, 0.08], [Infinity, 0.15]] },
        furniture: { kind: 'portion', steps: [[200, 0.15], [Infinity, 0.10]], min: 0.30 },
        jewelry: { kind: 'portion', steps: [[250, 0.20], [Infinity, 0.05]], min: 0.30 },
        accessories: { kind: 'portion', steps: [[100, 0.15], [Infinity, 0.08]], min: 0.30 },
        media: { kind: 'flat', rate: 0.15, closing: 1.80 },
    } as Record<string, ReferralRule>,
}

export function amazonReferral(price: number, category: string): number {
    const rule = AMAZON.referral[category] ?? AMAZON.referral.general
    if (price <= 0) return 0
    let fee = 0
    if (rule.kind === 'flat') {
        fee = price * rule.rate
    } else if (rule.kind === 'bracket') {
        fee = price * rule.steps.find(([limit]) => price <= limit)![1]
    } else {
        let prev = 0
        for (const [limit, rate] of rule.steps) {
            fee += Math.max(0, Math.min(price, limit) - prev) * rate
            if (price <= limit) break
            prev = limit
        }
    }
    const closing = rule.kind === 'flat' ? rule.closing ?? 0 : 0
    return Math.max(fee, rule.min ?? 0) + closing
}

// ─── Ödeme altyapıları (ABD hesapları) ──────────────────
export const PAYMENTS = {
    stripe: { rate: 0.029, fixed: 0.30, international: 0.015, conversion: 0.01 },
    paypal: { rate: 0.0349, fixed: 0.49, international: 0.015, conversion: 0.03 },
    /** TCMB: tek çekim, ertesi gün ödemede azami üye işyeri ücreti (%) */
    trMaxCardRate: 3.56,
}

// ─── Makro ve reklam referansları ───────────────────────
export const MACRO = {
    policyRate: 36,        // TCMB, 10.12.2026
    usdTry: 51.5,          // TCMB, 25.12.2026
    usdTry12m: 61.9,       // TCMB Piyasa Katılımcıları Anketi, Aralık 2026
}
export const BENCH = {
    metaTrafficCtr: 1.93,  // WordStream/LocaliQ 2026
    ecomCvr: 1.52,         // Triple Whale 2026
}
