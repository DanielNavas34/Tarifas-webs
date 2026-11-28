import { processSteps } from '../../data/process'
import { Section } from '../layout/Section'

export function Process() {
  return (
    <Section
      id="proceso"
      index="05"
      title="Cómo trabajo"
      lede="Un recorrido claro. Los plazos se acuerdan en la propuesta, no en esta página."
    >
      <ol className="process-list">
        {processSteps.map((step) => (
          <li key={step.index}>
            <span>{step.index}</span>
            <h3>{step.title}</h3>
            <p className="rate-note">{step.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
