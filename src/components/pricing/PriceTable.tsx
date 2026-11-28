import { features, maintenance, optionals, services } from '../../data/catalog'
import { Section } from '../layout/Section'
import { CatalogAmount } from '../ui/Price'
import { ProvisionalNote } from '../ui/ProvisionalNote'

export function PriceTable() {
  const packages = services.filter((item) => item.projectType !== 'custom')
  const paidFeatures = features.filter((item) => item.amountCents !== 0)
  const included = features.filter((item) => item.amountCents === 0)

  return (
    <Section
      id="tarifas"
      index="03"
      title="Tarifas"
      lede="Cifras de partida, sin IVA. El configurador usa exactamente estos importes."
    >
      <ProvisionalNote />
      <div className="rate-groups">
        <div className="rate-group">
          <h3>Pagos únicos</h3>
          <p className="rate-note">El servicio principal del proyecto. El mantenimiento no va dentro.</p>
          <ul className="rate-list">
            {packages.map((item) => (
              <li key={item.id}>
                <div>
                  <span className="rate-name">{item.name}</span>
                  <span className="rate-note">{item.summary} · Orientativo</span>
                </div>
                <CatalogAmount cents={item.amountCents} />
              </li>
            ))}
          </ul>
        </div>
        <div className="rate-group">
          <h3>Funcionalidades</h3>
          <p className="rate-note">Se suman si no van ya incluidas en el servicio elegido.</p>
          <ul className="rate-list">
            {paidFeatures.map((item) => (
              <li key={item.id}>
                <div>
                  <span className="rate-name">{item.name}</span>
                  <span className="rate-note">{item.summary}</span>
                </div>
                <CatalogAmount cents={item.amountCents} />
              </li>
            ))}
          </ul>
          <p className="fine">
            Incluidas cuando el servicio principal ya las cubre:{' '}
            {included.map((item) => item.name).join(', ')}.
          </p>
        </div>
        <div className="rate-group">
          <h3>Opcionales y cuota</h3>
          <p className="rate-note">Nada de esta lista se añade solo. La cuota no se suma al precio inicial.</p>
          <ul className="rate-list">
            {maintenance.map((item) => (
              <li key={item.id}>
                <div>
                  <span className="rate-name">{item.name}</span>
                  <span className="rate-note">Cuota mensual independiente · {item.summary}</span>
                </div>
                <CatalogAmount cents={item.amountCents} billing="monthly" />
              </li>
            ))}
            {optionals.map((item) => (
              <li key={item.id}>
                <div>
                  <span className="rate-name">{item.name}</span>
                  <span className="rate-note">{item.summary}</span>
                </div>
                <CatalogAmount cents={item.amountCents} billing={item.billing} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}
