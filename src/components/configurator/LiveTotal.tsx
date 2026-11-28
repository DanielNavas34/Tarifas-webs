import { useEffect, useState } from 'react'
import { Breakdown } from '../quote/Breakdown'
import { useQuote } from '../../state/use-quote'
import { formatEuros } from '../../domain/money'

export function LiveTotal({ docked }: { docked: boolean }) {
  const { breakdown } = useQuote()
  const [narrow, setNarrow] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 959px)')
    const update = () => setNarrow(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  const quantified = breakdown.oneTime.hasQuantifiedTotal
  return (
    <aside className={docked && narrow ? 'live-total is-docked' : 'live-total'} aria-label="Total en vivo">
      <p className="eyebrow">Presupuesto</p>
      <p className="display live-figure">
        {quantified ? formatEuros(breakdown.oneTime.totalCents) : 'A consultar'}
      </p>
      <p className="fine">Total estimado con impuestos, solo de lo cuantificado.</p>
      <div className="live-detail">
        <Breakdown breakdown={breakdown} />
      </div>
    </aside>
  )
}
