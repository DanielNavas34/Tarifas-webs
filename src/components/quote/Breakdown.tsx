import { brand } from '../../config/brand'
import { formatEuros, formatRate } from '../../domain/money'
import type { BucketSummary, QuoteBreakdown } from '../../domain/types'
import { LineAmount } from '../ui/Price'

export function Breakdown({
  breakdown,
  compact = false,
}: {
  breakdown: QuoteBreakdown
  compact?: boolean
}) {
  return (
    <div className="breakdown">
      {!compact ? <BucketLines title="Pagos únicos" bucket={breakdown.oneTime} /> : null}
      <Totals label="Estimación inicial" bucket={breakdown.oneTime} />
      {!compact && breakdown.monthly.lines.length + countBilling(breakdown, 'monthly') > 0 ? (
        <BucketLines title="Cuota recurrente" bucket={breakdown.monthly} />
      ) : null}
      {countBilling(breakdown, 'monthly') > 0 || breakdown.monthly.lines.length > 0 ? (
        <Totals label="Cuota estimada" bucket={breakdown.monthly} recurring />
      ) : (
        <p className="fine">Sin cuota recurrente. El mantenimiento sigue sin contratarse.</p>
      )}
      {!compact && breakdown.consultLines.length > 0 ? (
        <div>
          <h3>A consultar</h3>
          <ul className="plain-list">
            {breakdown.consultLines.map((line) => (
              <li key={line.id} className="summary-line">
                <strong>{line.label}</strong>
                <span className="money-quiet">A consultar</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {!compact && breakdown.pendingTaxLines.length > 0 ? (
        <p className="fine">Hay conceptos con el tratamiento fiscal pendiente. No entran en el IVA ni en el total.</p>
      ) : null}
      <p className="fine">{brand.nonBindingNotice}</p>
    </div>
  )
}

function BucketLines({ title, bucket }: { title: string; bucket: BucketSummary }) {
  if (bucket.lines.length === 0) return null
  return (
    <div>
      <h3>{title}</h3>
      <ul className="plain-list">
        {bucket.lines.map((line) => (
          <li key={line.id} className="summary-line">
            <div>
              <strong>{line.label}</strong>
              {line.status === 'pending_tax' ? <span className="fine">Tratamiento fiscal pendiente</span> : null}
            </div>
            <LineAmount status={line.status} cents={line.amountCents} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Totals({
  label,
  bucket,
  recurring = false,
}: {
  label: string
  bucket: BucketSummary
  recurring?: boolean
}) {
  if (!bucket.hasQuantifiedTotal) {
    return <p className="fine">{recurring ? 'Cuota mensual a consultar.' : 'Todavía no hay un importe cuantificado.'}</p>
  }
  return (
    <div className="totals" aria-live="polite">
      <p className="summary-line">
        <span>Subtotal sin IVA</span>
        <span className="money">{formatEuros(bucket.subtotalCents)}</span>
      </p>
      {bucket.discountCents > 0 ? (
        <p className="summary-line">
          <span>Descuento</span>
          <span className="money">-{formatEuros(bucket.discountCents)}</span>
        </p>
      ) : null}
      <p className="summary-line">
        <span>Base imponible</span>
        <span className="money">{formatEuros(bucket.baseCents)}</span>
      </p>
      {bucket.vatGroups.length > 0 ? (
        bucket.vatGroups.map((group) => (
          <p key={group.treatmentId} className="summary-line">
            <span>
              {group.label} {formatRate(group.rateBps)}
            </span>
            <span className="money">{formatEuros(group.vatCents)}</span>
          </p>
        ))
      ) : (
        <p className="summary-line">
          <span>IVA</span>
          <span className="money-quiet">No aplicado</span>
        </p>
      )}
      {bucket.notSubjectCents > 0 ? (
        <p className="summary-line">
          <span>No sujeto</span>
          <span className="money">{formatEuros(bucket.notSubjectCents)}</span>
        </p>
      ) : null}
      <p className="summary-line">
        <strong>{label}</strong>
        <strong className="money">{formatEuros(bucket.totalCents)}</strong>
      </p>
    </div>
  )
}

function countBilling(breakdown: QuoteBreakdown, billing: 'one_time' | 'monthly'): number {
  return breakdown.consultLines.filter((line) => line.billing === billing).length
}
