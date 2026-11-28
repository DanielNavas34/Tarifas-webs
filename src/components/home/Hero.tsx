import { brand } from '../../config/brand'
import { ButtonLink } from '../ui/Button'

export function Hero() {
  return (
    <section id="inicio" className="hero" aria-labelledby="inicio-title">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span>01</span> Daniel Navas
          </p>
          <h1 id="inicio-title">
            {brand.headlineLead}
            <span className="mark">{brand.headlineMark}</span>
          </h1>
          <p className="lede">{brand.subheadline}</p>
          <div className="hero-actions">
            <ButtonLink href="#servicios">Explorar servicios</ButtonLink>
            <ButtonLink href="#presupuesto" variant="ghost">
              Diseñar presupuesto
            </ButtonLink>
          </div>
        </div>
        <aside className="hero-aside" aria-label="Disciplinas">
          <ol>
            {brand.disciplines.map((item) => (
              <li key={item.index}>
                <span>{item.index}</span>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
          <p className="hero-note">Presupuestos orientativos, sin IVA. El mantenimiento no va incluido.</p>
        </aside>
      </div>
    </section>
  )
}
