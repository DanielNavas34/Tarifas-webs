export const site: {
  title: string
  description: string
  locale: string
  repoName: string
  /** Origen público, sin barra final. Vacío hasta conocer la cuenta de GitHub. */
  origin: string
} = {
  title: 'Daniel Navas — Páginas web, aplicaciones y automatización',
  description:
    'Diseño y desarrollo de páginas web, aplicaciones y soluciones digitales. Consulta tarifas orientativas y diseña un presupuesto a medida con Daniel Navas.',
  locale: 'es_ES',
  repoName: 'Tarifas-webs',
  origin: '',
}

export function canonicalUrl(): string | null {
  if (!site.origin) return null
  const path = import.meta.env.BASE_URL
  return new URL(path, site.origin.endsWith('/') ? site.origin : `${site.origin}/`).href
}
