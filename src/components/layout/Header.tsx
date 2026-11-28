import { useEffect, useState } from 'react'
import { ButtonLink } from '../ui/Button'

const links = [
  ['#servicios', 'Servicios'],
  ['#tarifas', 'Tarifas'],
  ['#presupuesto', 'Presupuesto'],
  ['#proceso', 'Proceso'],
  ['#faq', 'Preguntas'],
  ['#contacto', 'Contacto'],
] as const

export function Header() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="site-header">
      <a className="wordmark" href="#inicio">
        Daniel Navas
      </a>
      <button
        type="button"
        className="btn btn-ghost nav-toggle"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Cerrar' : 'Menú'}
      </button>
      <nav id="site-nav" className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Secciones">
        {links.map(([href, label]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
      </nav>
      <ButtonLink href="#presupuesto" className="header-cta">
        Diseñar presupuesto
      </ButtonLink>
    </header>
  )
}
