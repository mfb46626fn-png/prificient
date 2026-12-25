import { SERVICE_VAT, TRENDYOL, trendyolShipping } from './rates'

/** Ana sayfadaki örnek siparişin sabit varsayımları (Trendyol aracının örnek değerleriyle aynı) */
export const SAMPLE = { price: 499, cost: 160, commission: 18, vat: 20, desi: 2, packaging: 10 } as const

export type BreakdownKey = 'vat' | 'cost' | 'commission' | 'shipping' | 'service' | 'packaging'

/** Satış fiyatını parçalarına ayırır. Tutarlar KDV hariçtir; KDV ayrı satırdır. */
export function orderBreakdown(price: number): { deductions: { key: BreakdownKey; amount: number }[]; kept: number } {
    const net = price / (1 + SAMPLE.vat / 100)
    const deductions: { key: BreakdownKey; amount: number }[] = [
        { key: 'vat', amount: price - net },
        { key: 'cost', amount: SAMPLE.cost },
        { key: 'commission', amount: price * SAMPLE.commission / 100 / (1 + SERVICE_VAT) },
        { key: 'shipping', amount: trendyolShipping(price, SAMPLE.desi, 'tex', true) },
        { key: 'service', amount: TRENDYOL.serviceFee },
        { key: 'packaging', amount: SAMPLE.packaging },
    ]
    return { deductions, kept: price - deductions.reduce((sum, d) => sum + d.amount, 0) }
}
