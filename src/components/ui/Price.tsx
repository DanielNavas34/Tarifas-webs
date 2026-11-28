import type { Billing, LineStatus } from '../../domain/types'
import { formatEuros } from '../../domain/money'

export function Money({ cents }: { cents: number }) {
  return <span className="money">{formatEuros(cents)}</span>
}

export function CatalogAmount({ cents, billing = 'one_time' }: { cents: number | null; billing?: Billing }) {
  if (cents === null) return <span className="money-quiet">A consultar</span>
  if (cents === 0) return <span className="money-quiet">Incluido</span>
  const suffix = billing === 'monthly' ? '/mes' : ''
  return (
    <span className="money">
      Desde {formatEuros(cents)}
      {suffix}
    </span>
  )
}

export function LineAmount({ status, cents }: { status: LineStatus; cents: number | null }) {
  if (status === 'included') return <span className="money-quiet">Incluido</span>
  if (status === 'pending_tax' && cents !== null) {
    return <span className="money">{formatEuros(cents)}</span>
  }
  if (cents === null) return <span className="money-quiet">A consultar</span>
  return <span className="money">{formatEuros(cents)}</span>
}
