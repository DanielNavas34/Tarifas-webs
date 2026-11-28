import type { ReactNode } from 'react'

export function Section({
  id,
  index,
  title,
  lede,
  children,
}: {
  id: string
  index: string
  title: string
  lede?: string
  children: ReactNode
}) {
  const titleId = `${id}-title`
  return (
    <section id={id} className="section" aria-labelledby={titleId}>
      <div className="section-head">
        <p className="section-index">{index}</p>
        <div>
          <h2 id={titleId}>{title}</h2>
          {lede ? <p className="section-lede">{lede}</p> : null}
        </div>
      </div>
      {children}
    </section>
  )
}
