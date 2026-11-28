import { useState } from 'react'
import { faqItems } from '../../data/faq'
import { Section } from '../layout/Section'

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null)

  return (
    <Section id="faq" index="06" title="Preguntas frecuentes">
      <div className="faq-list">
        {faqItems.map((item) => {
          const open = openId === item.id
          const panelId = `${item.id}-panel`
          return (
            <div key={item.id} className="faq-item">
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  {item.question}
                  <span aria-hidden="true">{open ? '–' : '+'}</span>
                </button>
              </h3>
              <div id={panelId} hidden={!open}>
                <p className="rate-note">{item.answer}</p>
              </div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}
