import { getTaxTreatment, taxTreatments } from '../config/tax'
import { allocateDiscount, divRoundHalfUp, vatFromBase } from './money'
import type {
  BucketSummary,
  DiscountInput,
  QuoteBreakdown,
  QuoteLineInput,
  ResolvedLine,
  TaxTreatment,
  VatGroup,
} from './types'

const emptyBucket = (): BucketSummary => ({
  lines: [],
  subtotalCents: 0,
  discountCents: 0,
  baseCents: 0,
  vatGroups: [],
  vatCents: 0,
  notSubjectCents: 0,
  totalCents: 0,
  hasQuantifiedTotal: false,
})

interface Pool {
  treatment: TaxTreatment
  baseCents: number
}

/**
 * Calcula el desglose sin leer la interfaz.
 * Si un concepto no tiene tratamiento, o el tratamiento no define tipo, no se le aplica IVA.
 */
export function calculateQuote(
  lines: readonly QuoteLineInput[],
  discounts: readonly DiscountInput[] = [],
  treatments: Record<string, TaxTreatment> = taxTreatments,
): QuoteBreakdown {
  const consultLines: ResolvedLine[] = []
  const pendingTaxLines: ResolvedLine[] = []
  const oneTime = emptyBucket()
  const monthly = emptyBucket()

  for (const line of lines) {
    const bucket = line.billing === 'monthly' ? monthly : oneTime
    const treatment = getTaxTreatment(line.taxTreatmentId, treatments)
    const resolved = classify(line, treatment)
    if (resolved.status === 'consult') {
      consultLines.push(resolved)
      continue
    }
    if (resolved.status === 'pending_tax') {
      pendingTaxLines.push(resolved)
    }
    bucket.lines.push(resolved)
  }

  closeBucket(oneTime, discounts, 'one_time', treatments)
  closeBucket(monthly, discounts, 'monthly', treatments)

  return {
    oneTime,
    monthly,
    consultLines,
    pendingTaxLines,
    nonBinding: true,
  }
}

function classify(line: QuoteLineInput, treatment: TaxTreatment | undefined): ResolvedLine {
  const taxLabel = treatment?.label ?? 'Tratamiento fiscal pendiente'
  const base = {
    id: line.id,
    label: line.label,
    kind: line.kind,
    billing: line.billing,
    included: line.included,
    taxTreatmentId: line.taxTreatmentId,
    taxLabel,
  }

  if (line.included || line.amountCents === 0) {
    return { ...base, amountCents: 0, included: true, status: 'included' }
  }
  if (line.amountCents === null) {
    return { ...base, amountCents: null, status: 'consult' }
  }
  const missingRate = !treatment || treatment.kind === 'undefined' || (treatment.kind !== 'not_subject' && treatment.rateBps === null)
  if (missingRate) {
    return { ...base, amountCents: line.amountCents, status: 'pending_tax' }
  }
  return { ...base, amountCents: line.amountCents, status: 'priced' }
}

function closeBucket(
  bucket: BucketSummary,
  discounts: readonly DiscountInput[],
  billing: QuoteLineInput['billing'],
  treatments: Record<string, TaxTreatment>,
): void {
  const pools = new Map<string, Pool>()
  let notSubject = 0

  for (const line of bucket.lines) {
    if (line.status !== 'priced' || line.amountCents === null) continue
    const treatment = getTaxTreatment(line.taxTreatmentId, treatments)
    if (!treatment) continue
    if (treatment.kind === 'not_subject') {
      notSubject += line.amountCents
      continue
    }
    const current = pools.get(treatment.id)
    if (current) current.baseCents += line.amountCents
    else pools.set(treatment.id, { treatment, baseCents: line.amountCents })
  }

  const poolList = [...pools.values()]
  const subtotal = poolList.reduce((sum, pool) => sum + pool.baseCents, 0) + notSubject
  const requested = discounts
    .filter((discount) => discount.appliesTo === billing)
    .reduce((sum, discount) => sum + requestedDiscount(discount, subtotal), 0)
  const discountCents = Math.min(Math.max(0, requested), Math.max(0, subtotal))
  const shares = allocateDiscount(
    [...poolList.map((pool) => pool.baseCents), notSubject],
    discountCents,
  )
  const netNotSubject = notSubject - (shares[shares.length - 1] ?? 0)

  const vatGroups: VatGroup[] = poolList.map((pool, index) => {
    const net = pool.baseCents - (shares[index] ?? 0)
    const rate = pool.treatment.rateBps ?? 0
    return {
      treatmentId: pool.treatment.id,
      label: pool.treatment.label,
      rateBps: rate,
      baseCents: net,
      vatCents: vatFromBase(net, rate),
    }
  })

  const baseCents = vatGroups.reduce((sum, group) => sum + group.baseCents, 0)
  const vatCents = vatGroups.reduce((sum, group) => sum + group.vatCents, 0)

  bucket.subtotalCents = subtotal
  bucket.discountCents = discountCents
  bucket.baseCents = baseCents
  bucket.vatGroups = vatGroups
  bucket.vatCents = vatCents
  bucket.notSubjectCents = netNotSubject
  bucket.totalCents = baseCents + netNotSubject + vatCents
  bucket.hasQuantifiedTotal = bucket.lines.some((line) => line.status === 'priced')
}

function requestedDiscount(discount: DiscountInput, subtotal: number): number {
  if (discount.value <= 0 || subtotal <= 0) return 0
  if (discount.type === 'fixed') return discount.value
  return divRoundHalfUp(subtotal * discount.value, 10_000)
}
