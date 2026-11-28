import { maintenance, optionals } from '../../data/catalog'
import { useQuote } from '../../state/use-quote'
import { CatalogAmount } from '../ui/Price'

export function StepOptionals() {
  const { selection, toggleOptional, setMaintenance } = useQuote()

  return (
    <div className="choice-list">
      <fieldset className="sheet">
        <legend className="choice-name">Mantenimiento</legend>
        <p className="choice-summary">
          Servicio independiente. Puedes no contratarlo. No se suma al precio inicial.
        </p>
        <label className="checkbox">
          <input
            type="radio"
            name="mantenimiento"
            checked={selection.maintenanceModalityId === null}
            onChange={() => setMaintenance(null)}
          />
          <span>No contratarlo</span>
        </label>
        {maintenance.map((item) => (
          <label key={item.id} className="checkbox">
            <input
              type="radio"
              name="mantenimiento"
              checked={selection.maintenanceModalityId === item.id}
              onChange={() => setMaintenance(item.id)}
            />
            <span>
              {item.name}. {item.summary}{' '}
              <CatalogAmount cents={item.amountCents} billing="monthly" />
            </span>
          </label>
        ))}
      </fieldset>
      {optionals.map((item) => {
        const selected = selection.optionalIds.includes(item.id)
        return (
          <button
            key={item.id}
            type="button"
            className={selected ? 'choice is-selected' : 'choice'}
            aria-pressed={selected}
            onClick={() => toggleOptional(item.id)}
          >
            <span className="choice-name">{item.name}</span>
            <span className="choice-summary">{item.summary}</span>
            <CatalogAmount cents={item.amountCents} billing={item.billing} />
          </button>
        )
      })}
    </div>
  )
}
