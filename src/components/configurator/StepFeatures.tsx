import { catalog } from '../../data/catalog'
import { availableFeatures } from '../../domain/compatibility'
import { useQuote } from '../../state/use-quote'
import { CatalogAmount } from '../ui/Price'

export function StepFeatures() {
  const { selection, toggleFeature } = useQuote()
  const features = availableFeatures(selection.projectType)
  const locked = new Set(selection.serviceId ? (catalog.includes[selection.serviceId] ?? []) : [])

  if (!selection.serviceId) {
    return <p className="step-copy">Elige antes el servicio principal.</p>
  }

  return (
    <div className="choice-list">
      {features.map((item) => {
        const selected = selection.featureIds.includes(item.id)
        const included = locked.has(item.id)
        const requires = (catalog.rules[item.id]?.requires ?? [])
          .map((id) => features.find((feature) => feature.id === id)?.name ?? id)
          .join(', ')
        return (
          <button
            key={item.id}
            type="button"
            className={selected ? 'choice is-selected' : 'choice'}
            aria-pressed={selected}
            disabled={included}
            onClick={() => toggleFeature(item.id)}
          >
            <span className="choice-name">{item.name}</span>
            <span className="choice-summary">
              {item.summary}
              {included ? ' Incluida en el servicio.' : ''}
              {!included && requires ? ` Requiere: ${requires}.` : ''}
            </span>
            {included ? <span className="money-quiet">Incluido</span> : <CatalogAmount cents={item.amountCents} />}
          </button>
        )
      })}
    </div>
  )
}
