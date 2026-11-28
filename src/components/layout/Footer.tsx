import { pricingStatus } from '../../data/catalog'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="inner">
        <p>Daniel Navas. Páginas web, aplicaciones y automatización.</p>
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
