import { describe, expect, it } from 'vitest'
import { taxTreatments } from '../config/tax'
import { calculateQuote } from './quote-engine'
import type { DiscountInput, QuoteLineInput, TaxTreatment } from './types'

const line = (overrides: Partial<QuoteLineInput> = {}): QuoteLineInput => ({
  id: 'base',
  label: 'Base',
  kind: 'service',
  amountCents: 10_000,
  billing: 'one_time',
  taxTreatmentId: 'iva_general',
  included: false,
  ...overrides,
})

describe('motor fiscal', () => {
  it('separa base, IVA y total en pagos únicos', () => {
    const quote = calculateQuote([line()])
    expect(quote.oneTime.baseCents).toBe(10_000)
    expect(quote.oneTime.vatCents).toBe(2100)
    expect(quote.oneTime.totalCents).toBe(12_100)
    expect(quote.oneTime.vatGroups[0]?.rateBps).toBe(2100)
    expect(quote.nonBinding).toBe(true)
  })

  it('redondea el IVA del grupo, no línea a línea con flotantes', () => {
    const quote = calculateQuote([line({ amountCents: 50 }), line({ id: 'otra', amountCents: 50 })])
    expect(quote.oneTime.baseCents).toBe(100)
    expect(quote.oneTime.vatCents).toBe(21)
  })

  it('no aplica el 21 % si el tratamiento no está definido', () => {
    const quote = calculateQuote([
      line({ id: 'pendiente', taxTreatmentId: 'sin_definir' }),
      line({ id: 'desconocido', taxTreatmentId: 'inventado' }),
    ])
    expect(quote.oneTime.totalCents).toBe(0)
    expect(quote.oneTime.vatCents).toBe(0)
    expect(quote.pendingTaxLines).toHaveLength(2)
    expect(quote.oneTime.hasQuantifiedTotal).toBe(false)
  })

  it('deja fuera del total los importes a consultar', () => {
    const quote = calculateQuote([line({ amountCents: null }), line({ id: 'extra', amountCents: 1000 })])
    expect(quote.consultLines).toHaveLength(1)
    expect(quote.oneTime.baseCents).toBe(1000)
    expect(quote.oneTime.totalCents).toBe(1210)
  })

  it('separa la cuota mensual del pago inicial', () => {
    const quote = calculateQuote([
      line({ amountCents: 10_000 }),
      line({ id: 'cuota', kind: 'maintenance', billing: 'monthly', amountCents: 2000 }),
    ])
    expect(quote.oneTime.totalCents).toBe(12_100)
    expect(quote.monthly.baseCents).toBe(2000)
    expect(quote.monthly.vatCents).toBe(420)
    expect(quote.monthly.totalCents).toBe(2420)
  })

  it('aplica un descuento con tope y recalcula el IVA', () => {
    const percent: DiscountInput = {
      id: 'dto',
      label: 'Diez por ciento',
      type: 'percent',
      value: 1000,
      appliesTo: 'one_time',
    }
    const ten = calculateQuote([line()], [percent])
    expect(ten.oneTime.discountCents).toBe(1000)
    expect(ten.oneTime.baseCents).toBe(9000)
    expect(ten.oneTime.vatCents).toBe(1890)
    expect(ten.oneTime.totalCents).toBe(10_890)

    const absurd: DiscountInput = { ...percent, type: 'fixed', value: 999_999 }
    const clamped = calculateQuote([line()], [absurd])
    expect(clamped.oneTime.discountCents).toBe(10_000)
    expect(clamped.oneTime.totalCents).toBe(0)
  })

  it('trata exento y no sujeto sin inventar un IVA', () => {
    const treatments: Record<string, TaxTreatment> = {
      ...taxTreatments,
    }
    const exempt = calculateQuote([line({ amountCents: 5000, taxTreatmentId: 'exento' })], [], treatments)
    expect(exempt.oneTime.baseCents).toBe(5000)
    expect(exempt.oneTime.vatCents).toBe(0)
    expect(exempt.oneTime.totalCents).toBe(5000)

    const outside = calculateQuote([line({ amountCents: 4000, taxTreatmentId: 'no_sujeto' })], [], treatments)
    expect(outside.oneTime.baseCents).toBe(0)
    expect(outside.oneTime.notSubjectCents).toBe(4000)
    expect(outside.oneTime.vatCents).toBe(0)
    expect(outside.oneTime.totalCents).toBe(4000)
  })

  it('marca como incluido un importe a cero y no lo suma', () => {
    const quote = calculateQuote([line({ amountCents: 0, included: true }), line({ id: 'pago', amountCents: 1000 })])
    expect(quote.oneTime.lines[0]?.status).toBe('included')
    expect(quote.oneTime.baseCents).toBe(1000)
  })
})
