import { useEffect, useState } from 'react'
import { useQuote } from '../../state/use-quote'
import { ProvisionalNote } from '../ui/ProvisionalNote'
import { Button } from '../ui/Button'
import { LiveTotal } from './LiveTotal'
import { StepFeatures } from './StepFeatures'
import { StepOptionals } from './StepOptionals'
import { StepService } from './StepService'
import { StepSummary } from './StepSummary'
import { StepType } from './StepType'

const steps = ['Tipo', 'Servicio', 'Funcionalidades', 'Opcionales', 'Resumen']

export function Configurator() {
  const { selection, notice } = useQuote()
  const [step, setStep] = useState(() => (selection.serviceId ? 4 : selection.projectType ? 1 : 0))
  const [docked, setDocked] = useState(false)

  useEffect(() => {
    const node = document.getElementById('presupuesto')
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setDocked(entry?.isIntersecting ?? false), {
      threshold: 0.12,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const canOpen = (index: number) => {
    if (index <= 0) return true
    if (!selection.projectType) return false
    if (index >= 2 && !selection.serviceId) return false
    return true
  }

  const go = (index: number) => {
    if (canOpen(index)) setStep(index)
  }

  return (
    <section id="presupuesto" className={docked ? 'section cfg is-docked' : 'section cfg'} aria-labelledby="presupuesto-title">
      <div className="section-head">
        <p className="section-index">04</p>
        <div>
          <h2 id="presupuesto-title">Diseña tu presupuesto</h2>
          <p className="section-lede">
            Cinco pasos. El total se actualiza al momento y el mantenimiento solo entra si lo eliges.
          </p>
        </div>
      </div>
      <ProvisionalNote />
      <div className="cfg-layout">
        <div className="cfg-main">
          <ol className="steps" aria-label="Pasos del presupuesto">
            {steps.map((label, index) => (
              <li key={label}>
                <button
                  type="button"
                  aria-current={step === index ? 'step' : undefined}
                  disabled={!canOpen(index)}
                  onClick={() => go(index)}
                >
                  {index + 1}. {label}
                </button>
              </li>
            ))}
          </ol>
          <div className="cfg-panel">
            <p className="notice" role="status">
              {notice ?? ''}
            </p>
            {step === 0 ? <StepType /> : null}
            {step === 1 ? <StepService /> : null}
            {step === 2 ? <StepFeatures /> : null}
            {step === 3 ? <StepOptionals /> : null}
            {step === 4 ? <StepSummary onEdit={go} /> : null}
            <div className="cfg-nav">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => go(step - 1)}>
                  Atrás
                </Button>
              ) : null}
              {step < 4 ? (
                <Button onClick={() => go(step + 1)} disabled={!canOpen(step + 1)}>
                  Continuar
                </Button>
              ) : null}
            </div>
          </div>
        </div>
        <LiveTotal docked={docked} />
      </div>
    </section>
  )
}
