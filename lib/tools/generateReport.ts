import type { jsPDF } from 'jspdf'
import { formatInput, formatResult, type Values } from './format'
import type { Lang, ToolInsight, ToolLogic } from './types'

interface ReportData {
    logic: ToolLogic
    title: string
    values: Values
    results: Record<string, number | string | null>
    insight: ToolInsight | null
    lang: Lang
}

const TEXT = {
    tr: { inputs: 'Girilen değerler', results: 'Sonuçlar', analysis: 'Prificient analizi', action: 'Ne yapmalı?', page: 'Sayfa', note: 'Sonuçlar girdiğiniz değerlere dayanır; mali veya hukuki danışmanlık yerine geçmez.' },
    en: { inputs: 'Your inputs', results: 'Results', analysis: 'Prificient analysis', action: 'What to do', page: 'Page', note: 'Results are based on the values you entered and are not financial or legal advice.' },
}
const LEVEL: Record<string, [number, number, number]> = { danger: [185, 28, 28], warning: [180, 83, 9], success: [4, 120, 87] }

/** jsPDF'in yerleşik yazı tipleri ğ, ş, ı ve ₺ basamaz; bu yüzden Inter gömülür. */
async function loadFont(doc: jsPDF, file: string, style: 'normal' | 'bold') {
    const res = await fetch(`/fonts/${file}`)
    if (!res.ok) throw new Error(`font ${res.status}`)
    const bytes = new Uint8Array(await res.arrayBuffer())
    let bin = ''
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192))
    doc.addFileToVFS(file, btoa(bin))
    doc.addFont(file, 'Inter', style)
}

export async function generateReport({ logic, title, values, results, insight, lang }: ReportData): Promise<void> {
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    await Promise.all([loadFont(doc, 'inter-regular.ttf', 'normal'), loadFont(doc, 'inter-semibold.ttf', 'bold')])
    draw(doc, { logic, title, values, results, insight, lang })
    doc.save(`Prificient_${logic.slug}_${new Date().toISOString().slice(0, 10)}.pdf`)
}

export function draw(doc: jsPDF, { logic, title, values, results, insight, lang }: ReportData) {
    const t = TEXT[lang]
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight()
    const M = 20, inner = W - M * 2, bottom = H - 26
    let y = 0

    const font = (size: number, style: 'normal' | 'bold' = 'normal', color: [number, number, number] = [23, 23, 23]) => {
        doc.setFont('Inter', style); doc.setFontSize(size); doc.setTextColor(...color)
    }
    const room = (h: number) => { if (y + h > bottom) { doc.addPage(); y = 24 } }
    const heading = (text: string) => { room(18); y += 6; font(12, 'bold'); doc.text(text, M, y); y += 3; doc.setDrawColor(212); doc.setLineWidth(0.2); doc.line(M, y, W - M, y); y += 6 }
    const row = (label: string, value: string) => {
        font(9.5, 'bold')
        const right = doc.splitTextToSize(value, inner * 0.55) as string[]
        const rightWidth = Math.max(...right.map((s) => doc.getTextWidth(s)))
        font(9.5, 'normal', [82, 82, 82])
        const left = doc.splitTextToSize(label, inner - rightWidth - 6) as string[]
        const h = Math.max(left.length, right.length) * 4.6 + 2
        room(h)
        doc.text(left, M, y)
        font(9.5, 'bold'); doc.text(right, W - M, y, { align: 'right' })
        y += h
    }
    const paragraph = (text: string) => {
        font(10, 'normal', [64, 64, 64])
        const lines = doc.splitTextToSize(text, inner) as string[]
        room(lines.length * 5); doc.text(lines, M, y); y += lines.length * 5 + 2
    }

    doc.setFillColor(10, 10, 10); doc.rect(0, 0, W, 26, 'F')
    font(14, 'bold', [255, 255, 255]); doc.text('Prificient Tools', M, 16)
    font(9, 'normal', [190, 190, 190])
    doc.text(new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' }), W - M, 16, { align: 'right' })
    y = 42
    font(18, 'bold')
    const titleLines = doc.splitTextToSize(title, inner) as string[]
    doc.text(titleLines, M, y); y += titleLines.length * 7.5

    heading(t.results)
    for (const r of logic.results) row(r.label[lang], formatResult(results[r.id], r, lang, logic.currency))

    if (insight) {
        heading(t.analysis)
        const color = LEVEL[insight.level]
        font(12, 'bold', color)
        const lines = doc.splitTextToSize(insight.title, inner) as string[]
        room(lines.length * 6); doc.text(lines, M, y); y += lines.length * 6
        paragraph(insight.message)
        room(12); font(10, 'bold'); doc.text(t.action, M, y); y += 5
        paragraph(insight.recommendation)
    }

    heading(t.inputs)
    for (const i of logic.inputs) row(i.label[lang], formatInput(i, values, lang, logic.currency))

    const pages = doc.getNumberOfPages()
    for (let p = 1; p <= pages; p++) {
        doc.setPage(p)
        font(8, 'normal', [115, 115, 115])
        doc.text(t.note, M, H - 15)
        doc.text('tools.prificient.com', M, H - 10.5)
        doc.text(`${t.page} ${p}/${pages}`, W - M, H - 10.5, { align: 'right' })
    }
}
