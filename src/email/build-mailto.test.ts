import { describe, expect, it } from 'vitest'
import { EMAIL_NOT_SENT_NOTICE } from '../config/contact'
import { buildMailto, buildRequestBody, buildRequestMail } from './build-mailto'
import type { QuoteBreakdown } from '../domain/types'

const breakdown = (): QuoteBreakdown => ({
  oneTime: {
    lines: [
      {
        id: 'web-landing',
        label: 'Landing page',
        kind: 'service',
        billing: 'one_time',
        amountCents: 65_000,
        included: false,
        status: 'priced',
        taxTreatmentId: 'iva_general',
        taxLabel: 'IVA general',
      },
    ],
    subtotalCents: 65_000,
    discountCents: 0,
    baseCents: 65_000,
    vatGroups: [{ treatmentId: 'iva_general', label: 'IVA general', rateBps: 2100, baseCents: 65_000, vatCents: 13_650 }],
    vatCents: 13_650,
    notSubjectCents: 0,
    totalCents: 78_650,
    hasQuantifiedTotal: true,
  },
  monthly: {
    lines: [],
    subtotalCents: 0,
    discountCents: 0,
    baseCents: 0,
    vatGroups: [],
    vatCents: 0,
    notSubjectCents: 0,
    totalCents: 0,
    hasQuantifiedTotal: false,
  },
  consultLines: [],
  pendingTaxLines: [],
  nonBinding: true,
})

describe('mailto', () => {
  it('no fabrica un enlace si no hay destinatario', () => {
    expect(buildMailto('', 'Asunto', 'Cuerpo')).toBeNull()
    expect(buildMailto('   ', 'Asunto', 'Cuerpo')).toBeNull()
  })

  it('codifica asunto y cuerpo con la referencia', () => {
    const mail = buildRequestMail(
      {
        quoteId: 'DN-20261128-ABCD',
        projectLabel: 'Página web',
        serviceLabel: 'Landing page',
        clientName: 'Ana',
        clientEmail: 'ana@example.com',
        notes: 'Línea uno',
        breakdown: breakdown(),
      },
      'hola@example.com',
    )
    expect(mail?.href.startsWith('mailto:hola%40example.com?')).toBe(true)
    expect(mail?.href).toContain(encodeURIComponent('Solicitud de presupuesto DN-20261128-ABCD'))
    expect(decodeURIComponent(mail?.href ?? '')).toContain('650,00 €')
    expect(mail?.truncated).toBe(false)
  })

  it('acorta un cuerpo demasiado largo y lo dice', () => {
    const mail = buildMailto('hola@example.com', 'Asunto', 'x'.repeat(4000))
    expect(mail?.truncated).toBe(true)
    expect(mail?.href.length).toBeLessThanOrEqual(1800)
    expect(decodeURIComponent(mail?.href ?? '')).toContain('PDF')
  })

  it('no afirma que el correo se haya enviado', () => {
    expect(EMAIL_NOT_SENT_NOTICE.toLowerCase()).toContain('todavía no hay ningún envío')
    expect(EMAIL_NOT_SENT_NOTICE.toLowerCase()).not.toContain('hemos enviado')
    expect(EMAIL_NOT_SENT_NOTICE.toLowerCase()).not.toContain('se ha enviado')
    expect(buildRequestBody({
      quoteId: 'DN-1',
      projectLabel: 'Página web',
      serviceLabel: 'Landing',
      clientName: 'Ana',
      clientEmail: 'ana@example.com',
      notes: '',
      breakdown: breakdown(),
    })).toContain('no vinculante')
  })
})
