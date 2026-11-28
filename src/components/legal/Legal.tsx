import { contactEmail } from '../../config/contact'
import { legalParagraphs, privacyParagraphs } from '../../data/legal'

export function Legal() {
  const email = contactEmail.trim()
  return (
    <div className="section legal-grid">
      <article id="privacidad" className="legal-card" aria-labelledby="privacidad-title">
        <h2 id="privacidad-title">Privacidad</h2>
        {privacyParagraphs.map((paragraph) => (
          <p key={paragraph} className="rate-note">
            {paragraph}
          </p>
        ))}
        <p className="rate-note">
          Contacto:{' '}
          {email ? (
            <a href={`mailto:${email}`}>{email}</a>
          ) : (
            'la dirección todavía no está configurada.'
          )}
        </p>
      </article>
      <article id="aviso-legal" className="legal-card" aria-labelledby="aviso-title">
        <h2 id="aviso-title">Aviso legal</h2>
        {legalParagraphs.map((paragraph) => (
          <p key={paragraph} className="rate-note">
            {paragraph}
          </p>
        ))}
      </article>
    </div>
  )
}
