import { describe, expect, it } from 'vitest'
import { allocateDiscount, divRoundHalfUp, formatEuros, formatRate, vatFromBase } from './money'
import { createQuoteId } from './quote-id'

describe('dinero', () => {
  it('redondea half-up y respeta el signo', () => {
    expect(divRoundHalfUp(1, 2)).toBe(1)
    expect(divRoundHalfUp(1, 3)).toBe(0)
    expect(divRoundHalfUp(-1, 2)).toBe(-1)
    expect(divRoundHalfUp(105_000, 10_000)).toBe(11)
  })

  it('calcula el 21 % sin error de coma flotante', () => {
    expect(vatFromBase(10_000, 2100)).toBe(2100)
    expect(vatFromBase(50, 2100)).toBe(11)
    expect(vatFromBase(1001, 2100)).toBe(210)
    expect(vatFromBase(65_000, 2100)).toBe(13_650)
  })

  it('formatea euros desde céntimos', () => {
    expect(formatEuros(65_000)).toBe('650,00 €')
    expect(formatEuros(123_456)).toBe('1.234,56 €')
    expect(formatEuros(-2100)).toBe('-21,00 €')
    expect(formatRate(2100)).toBe('21 %')
    expect(formatRate(1050)).toBe('10,50 %')
  })

  it('reparte un descuento sin pasarse ni perder céntimos', () => {
    expect(allocateDiscount([10_000], 1000)).toEqual([1000])
    expect(allocateDiscount([1, 1, 1], 1).reduce((sum, part) => sum + part, 0)).toBe(1)
    expect(allocateDiscount([100, 100], 500)).toEqual([100, 100])
    expect(allocateDiscount([0, 0], 40)).toEqual([0, 0])
  })
})

describe('identificador', () => {
  it('compone la referencia con la fecha y bytes dados', () => {
    expect(createQuoteId(new Date(2026, 10, 28), Uint8Array.from([0, 1, 2, 3]))).toBe('DN-20261128-ABCD')
  })

  it('genera una referencia con el formato previsto', () => {
    expect(createQuoteId()).toMatch(/^DN-\d{8}-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{4}$/)
  })
})
