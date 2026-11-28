import { serviceGroups } from '../../data/catalog'
import { Section } from '../layout/Section'

export function ServiceIndex() {
  return (
    <Section
      id="servicios"
      index="02"
      title="Servicios"
      lede="Tres líneas de trabajo. Lo que no esté en esta lista no se ofrece como un compromiso cerrado."
    >
      <div className="catalog-list">
        {serviceGroups.map((group) => (
          <article key={group.id} className="catalog-row">
            <div>
              <p className="catalog-kicker">{group.index}</p>
              <h3>{group.title}</h3>
              <p className="rate-note">{group.lede}</p>
            </div>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  )
}
