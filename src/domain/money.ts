/** División entera con redondeo half-up. El signo sigue al numerador. */
export function divRoundHalfUp(numerator: number, denominator: number): number {
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator)) {
    throw new Error('divRoundHalfUp solo admite enteros')
  }
  if (denominator === 0) {
    throw new Error('División por cero')
  }
  const negative = numerator < 0 !== denominator < 0
  const quotient = Math.floor(
    (Math.abs(numerator) + Math.floor(Math.abs(denominator) / 2)) / Math.abs(denominator),
  )
  return negative ? -quotient : quotient
}

/** IVA en céntimos a partir de una base en céntimos y un tipo en puntos básicos. */
export function vatFromBase(baseCents: number, rateBps: number): number {
  return divRoundHalfUp(baseCents * rateBps, 10_000)
}

/**
 * Reparte un descuento entero entre importes enteros.
 * Las partes suman el descuento aplicado y ninguna supera su importe.
 */
export function allocateDiscount(amounts: readonly number[], discount: number): number[] {
  const base = amounts.reduce((sum, amount) => sum + amount, 0)
  if (discount <= 0 || base <= 0) return amounts.map(() => 0)

  const capped = Math.min(discount, base)
  const shares = amounts.map((amount) => divRoundHalfUp(amount * capped, base))
  let drift = capped - shares.reduce((sum, amount) => sum + amount, 0)
  const order = amounts
    .map((amount, index) => ({ amount, index }))
    .sort((a, b) => b.amount - a.amount || a.index - b.index)

  let guard = 0
  while (drift !== 0 && guard < 10_000) {
    let moved = false
    for (const { index } of order) {
      if (drift === 0) break
      if (drift > 0 && shares[index] < amounts[index]) {
        shares[index] += 1
        drift -= 1
        moved = true
      } else if (drift < 0 && shares[index] > 0) {
        shares[index] -= 1
        drift += 1
        moved = true
      }
    }
    if (!moved) break
    guard += 1
  }

  return shares
}

export function formatEuros(cents: number): string {
  const sign = cents < 0 ? '-' : ''
  const absolute = Math.abs(cents)
  const euros = Math.trunc(absolute / 100)
  const remainder = absolute % 100
  const grouped = new Intl.NumberFormat('es-ES', { useGrouping: true }).format(euros)
  return `${sign}${grouped},${String(remainder).padStart(2, '0')} €`
}

export function formatRate(rateBps: number): string {
  const whole = Math.trunc(rateBps / 100)
  const fraction = Math.abs(rateBps % 100)
  if (fraction === 0) return `${whole} %`
  return `${whole},${String(fraction).padStart(2, '0')} %`
}
