export type ProjectTypeId = 'web' | 'app' | 'automation' | 'custom'

export type FeatureCategory = 'web' | 'app' | 'automation'

export type Billing = 'one_time' | 'monthly'

export type TaxTreatmentId = 'iva_general' | 'exento' | 'no_sujeto' | 'sin_definir'

export type TaxKind = 'iva' | 'exempt' | 'not_subject' | 'undefined'

export type LineKind = 'service' | 'feature' | 'optional' | 'maintenance'

export type LineStatus = 'priced' | 'included' | 'consult' | 'pending_tax'

export interface TaxTreatment {
  id: string
  label: string
  /** Puntos básicos: 2100 = 21,00 %. Null si no hay tipo aplicable. */
  rateBps: number | null
  kind: TaxKind
}

export interface ServiceItem {
  id: string
  name: string
  summary: string
  projectType: ProjectTypeId
  amountCents: number | null
  billing: Billing
  taxTreatmentId: TaxTreatmentId
}

export interface FeatureItem {
  id: string
  name: string
  summary: string
  category: FeatureCategory
  amountCents: number | null
  billing: Billing
  taxTreatmentId: TaxTreatmentId
}

export interface OptionalItem {
  id: string
  name: string
  summary: string
  amountCents: number | null
  billing: Billing
  taxTreatmentId: TaxTreatmentId
}

export interface MaintenanceModality {
  id: string
  name: string
  summary: string
  amountCents: number | null
  billing: 'monthly'
  taxTreatmentId: TaxTreatmentId
}

export interface FeatureRule {
  requires: readonly string[]
  incompatibleWith: readonly string[]
}

export interface CatalogData {
  services: readonly ServiceItem[]
  features: readonly FeatureItem[]
  optionals: readonly OptionalItem[]
  maintenance: readonly MaintenanceModality[]
  includes: Readonly<Record<string, readonly string[]>>
  rules: Readonly<Record<string, FeatureRule>>
}

export interface Selection {
  projectType: ProjectTypeId | null
  serviceId: string | null
  featureIds: string[]
  optionalIds: string[]
  maintenanceModalityId: string | null
}

export interface QuoteLineInput {
  id: string
  label: string
  kind: LineKind
  amountCents: number | null
  billing: Billing
  taxTreatmentId: string
  included: boolean
}

export interface DiscountInput {
  id: string
  label: string
  type: 'fixed' | 'percent'
  /** Fijo: céntimos. Porcentaje: puntos básicos (1000 = 10 %). */
  value: number
  appliesTo: Billing
}

export interface ResolvedLine {
  id: string
  label: string
  kind: LineKind
  billing: Billing
  amountCents: number | null
  included: boolean
  status: LineStatus
  taxTreatmentId: string
  taxLabel: string
}

export interface VatGroup {
  treatmentId: string
  label: string
  rateBps: number
  baseCents: number
  vatCents: number
}

export interface BucketSummary {
  lines: ResolvedLine[]
  subtotalCents: number
  discountCents: number
  baseCents: number
  vatGroups: VatGroup[]
  vatCents: number
  notSubjectCents: number
  totalCents: number
  hasQuantifiedTotal: boolean
}

export interface QuoteBreakdown {
  oneTime: BucketSummary
  monthly: BucketSummary
  consultLines: ResolvedLine[]
  pendingTaxLines: ResolvedLine[]
  nonBinding: true
}
