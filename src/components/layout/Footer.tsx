import { contactEmail } from '../../config/contact'
import { pricingStatus } from '../../data/catalog'

export function Footer() {
  const email = contactEmail.trim()
  return (
    <footer className="site-footer">
      <div className="inner">
        <p>Daniel Navas. Páginas web, aplicaciones y automatización.</p>
        {email ? (
          <p>
            <a href={`mailto:${email}`}>{email}</a>
          </p>
        ) : null}
        <p>
          <a href="#privacidad">Privacidad</a>
          {' · '}
          <a href="#aviso-legal">Aviso legal</a>
        </p>
        {pricingStatus === 'provisional' ? <p>Tarifas provisionales, sin IVA.</p> : <p>Importes sin IVA.</p>}
      </div>
    </footer>
  )
}
