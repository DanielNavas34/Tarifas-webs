import { projectTypeName } from '../data/catalog'
import { formatEuros, formatRate } from '../domain/money'
import type { QuoteBreakdown, Selection } from '../domain/types'
import type { RequestDraft } from '../validation/request-form'

export interface PdfLine {
  label: string
  meta: string
  amount: string
}

export interface PdfModel {
  quoteId: string
  dateLabel: string
  clientName: string
  clientEmail: string
  projectLabel: string
  serviceLabel: string
  notes: string
  oneTimeLines: PdfLine[]
  monthlyLines: PdfLine[]
  consult: string[]
  pending: string[]
  oneTimeBase: string
  oneTimeVat: string
  oneTimeTotal: string
  oneTimeQuantified: boolean
  monthlyBase: string
  monthlyVat: string
  monthlyTotal: string
  monthlyQuantified: boolean
  showMonthly: boolean
}

export function toPdfModel(input: {
  quoteId: string
  draft: RequestDraft
  selection: Selection
  breakdown: QuoteBreakdown
  serviceLabel: string
  dateLabel: string
}): PdfModel {
  const { breakdown } = input
  const showMonthly = breakdown.monthly.lines.length > 0 || breakdown.consultLines.some((line) => line.billing === 'monthly')
  return {
    quoteId: input.quoteId,
    dateLabel: input.dateLabel,
    clientName: input.draft.name.trim(),
    clientEmail: input.draft.email.trim(),
    projectLabel: projectTypeName(input.selection.projectType),
    serviceLabel: input.serviceLabel,
    notes: input.draft.notes.trim(),
    oneTimeLines: breakdown.oneTime.lines.map(toLine),
    monthlyLines: breakdown.monthly.lines.map(toLine),
    consult: breakdown.consultLines.map((line) => line.label),
    pending: breakdown.pendingTaxLines.map((line) => line.label),
    oneTimeBase: formatEuros(breakdown.oneTime.baseCents),
    oneTimeVat: vatLabel(breakdown.oneTime),
    oneTimeTotal: breakdown.oneTime.hasQuantifiedTotal ? formatEuros(breakdown.oneTime.totalCents) : 'A consultar',
    oneTimeQuantified: breakdown.oneTime.hasQuantifiedTotal,
    monthlyBase: formatEuros(breakdown.monthly.baseCents),
    monthlyVat: vatLabel(breakdown.monthly),
    monthlyTotal: breakdown.monthly.hasQuantifiedTotal ? formatEuros(breakdown.monthly.totalCents) : 'A consultar',
    monthlyQuantified: breakdown.monthly.hasQuantifiedTotal,
    showMonthly,
  }
}

function toLine(line: QuoteBreakdown['oneTime']['lines'][number]): PdfLine {
  let amount = 'A consultar'
  if (line.status === 'included') amount = 'Incluido'
  else if (line.status === 'pending_tax' && line.amountCents !== null) amount = `${formatEuros(line.amountCents)} · fiscal pendiente`
  else if (line.amountCents !== null) amount = formatEuros(line.amountCents)
  return { label: line.label, meta: line.taxLabel, amount }
}

function vatLabel(bucket: QuoteBreakdown['oneTime']): string {
  if (bucket.vatGroups.length === 0) return 'No aplicado'
  return bucket.vatGroups.map((group) => `${group.label} ${formatRate(group.rateBps)}: ${formatEuros(group.vatCents)}`).join(' · ')
}
