import { projectTypes } from '../../data/catalog'
import { useQuote } from '../../state/use-quote'

export function StepType() {
  const { selection, chooseType } = useQuote()
  return (
    <div className="choice-list" role="group" aria-label="Tipo de proyecto">
      {projectTypes.map((item, index) => {
        const selected = selection.projectType === item.id
        return (
          <button
            key={item.id}
            type="button"
            className={selected ? 'choice is-selected' : 'choice'}
            aria-pressed={selected}
            onClick={() => chooseType(item.id)}
          >
            <span className="choice-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="choice-name">{item.name}</span>
            <span className="choice-summary">{item.summary}</span>
          </button>
        )
      })}
    </div>
  )
}
