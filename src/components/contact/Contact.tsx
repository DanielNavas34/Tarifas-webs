import { useState } from 'react'
import { contactEmail, EMAIL_NOT_SENT_NOTICE } from '../../config/contact'
import { buildRequestMail } from '../../email/build-mailto'
import { projectTypeName } from '../../data/catalog'
import { useQuote } from '../../state/use-quote'
import { validateRequest, type RequestErrors } from '../../validation/request-form'
import { Section } from '../layout/Section'
import { DownloadPdfButton } from '../quote/DownloadPdfButton'
import { Button } from '../ui/Button'

export function Contact() {
  const quote = useQuote()
  const [errors, setErrors] = useState<RequestErrors>({})
  const [href, setHref] = useState<string | null>(null)
  const [truncated, setTruncated] = useState(false)
  const ready = contactEmail.trim().length > 0
  const service = quote.lines.find((line) => line.kind === 'service')

  function prepare() {
    const result = validateRequest(quote.draft)
    if (!result.ok) {
      setErrors(result.errors)
      setHref(null)
      return
    }
    const mail = buildRequestMail({
      quoteId: quote.quoteId,
      projectLabel: projectTypeName(quote.selection.projectType),
      serviceLabel: service?.label ?? 'Sin servicio',
      clientName: quote.draft.name,
      clientEmail: quote.draft.email,
      notes: quote.draft.notes,
      breakdown: quote.breakdown,
    })
    if (!mail) {
      setHref(null)
      return
    }
    setErrors({})
    setHref(mail.href)
    setTruncated(mail.truncated)
    window.location.href = mail.href
    quote.beginNextQuote()
  }

  return (
    <Section
      id="contacto"
      index="07"
      title="Contacto"
      lede="El canal es el correo. Esta página prepara el mensaje; no lo envía."
    >
      <div className="contact-grid">
        <div>
          <p>
            {ready ? (
              <>
                Las solicitudes se preparan para <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </>
            ) : (
              'La dirección de contacto todavía no está configurada. El correo se activará cuando se indique en la configuración del sitio.'
            )}
          </p>
          <p className="rate-note">
            Referencia {quote.quoteId}. Proyecto: {projectTypeName(quote.selection.projectType)}. Servicio:{' '}
            {service?.label ?? 'sin elegir'}.
          </p>
          {quote.closedQuoteId ? (
            <p className="fine">
              El documento anterior quedó con {quote.closedQuoteId}. {quote.quoteId} es la referencia del siguiente
              presupuesto.
            </p>
          ) : null}
          <p className="fine">{EMAIL_NOT_SENT_NOTICE}</p>
        </div>
        <form
          className="sheet"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            prepare()
          }}
        >
          <label className="field">
            <span>Nombre</span>
            <input
              name="name"
              autoComplete="name"
              value={quote.draft.name}
              onChange={(event) => quote.setDraft({ name: event.target.value })}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'error-name' : undefined}
            />
            {errors.name ? (
              <span id="error-name" className="field-error">
                {errors.name}
              </span>
            ) : null}
          </label>
          <label className="field">
            <span>Email</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              value={quote.draft.email}
              onChange={(event) => quote.setDraft({ email: event.target.value })}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'error-email' : undefined}
            />
            {errors.email ? (
              <span id="error-email" className="field-error">
                {errors.email}
              </span>
            ) : null}
          </label>
          {errors.projectType ? (
            <p className="field-error" role="alert">
              {errors.projectType}{' '}
              <a href="#presupuesto">Ir al configurador</a>
            </p>
          ) : null}
          <label className="checkbox">
            <input
              type="checkbox"
              checked={quote.draft.privacyAccepted}
              onChange={(event) => quote.setDraft({ privacyAccepted: event.target.checked })}
            />
            <span>
              Acepto que mis datos se usen solo para preparar este correo en mi dispositivo.{' '}
              <a href="#privacidad">Nota de privacidad</a>.
            </span>
          </label>
          {errors.privacyAccepted ? <p className="field-error">{errors.privacyAccepted}</p> : null}
          <div className="stack-actions">
            <Button type="submit" disabled={!ready}>
              Preparar correo
            </Button>
            <DownloadPdfButton />
          </div>
          {!ready ? <p className="fine">El botón permanece desactivado hasta configurar el correo de destino.</p> : null}
          {href ? (
            <div className="status" role="status">
              <p>{EMAIL_NOT_SENT_NOTICE}</p>
              {truncated ? <p>El mensaje se ha acortado. El detalle va en el PDF, que debes adjuntar tú.</p> : null}
              <p>
                <a href={href}>Volver a abrir el correo</a>
              </p>
            </div>
          ) : null}
        </form>
      </div>
    </Section>
  )
}
