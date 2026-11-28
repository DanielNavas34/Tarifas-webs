import { servicesForType } from '../../domain/compatibility'
import { useQuote } from '../../state/use-quote'
import { CatalogAmount } from '../ui/Price'

export function StepService() {
  const { selection, chooseService } = useQuote()
  const services = servicesForType(selection.projectType)

  if (!selection.projectType) {
    return <p className="step-copy">Primero elige el tipo de proyecto.</p>
  }

  return (
    <div className="choice-list">
      {services.map((item) => {
        const selected = selection.serviceId === item.id
        return (
          <button
            key={item.id}
            type="button"
            className={selected ? 'choice is-selected' : 'choice'}
            aria-pressed={selected}
            onClick={() => chooseService(item.id)}
          >
            <span className="choice-name">{item.name}</span>
            <span className="choice-summary">{item.summary}</span>
            <CatalogAmount cents={item.amountCents} />
          </button>
        )
      })}
    </div>
  )
}
