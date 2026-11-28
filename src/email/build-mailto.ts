import { contactEmail, EMAIL_NOT_SENT_NOTICE } from '../config/contact'
import type { QuoteBreakdown } from '../domain/types'
import { formatEuros, formatRate } from '../domain/money'

const MAX_MAILTO_LENGTH = 1800

export interface MailDraft {
  quoteId: string
  projectLabel: string
  serviceLabel: string
  clientName: string
  clientEmail: string
  notes: string
  breakdown: QuoteBreakdown
}

export function buildMailto(to: string, subject: string, body: string): { href: string; truncated: boolean } | null {
  const recipient = to.trim()
  if (!recipient || !recipient.includes('@')) return null

  let truncated = false
  let message = body
  let href = compose(recipient, subject, message)
  if (href.length > MAX_MAILTO_LENGTH) {
    truncated = true
    const note = '\r\n\r\nEl detalle completo está en el PDF, que hay que adjuntar a mano.'
    const room = MAX_MAILTO_LENGTH - compose(recipient, subject, note).length
    message = `${message.slice(0, Math.max(0, room - 16)).trimEnd()}${note}`
    href = compose(recipient, subject, message)
  }
  return { href, truncated }
}

export function buildRequestMail(draft: MailDraft, to = contactEmail): { href: string; truncated: boolean } | null {
  return buildMailto(to, `Solicitud de presupuesto ${draft.quoteId}`, buildRequestBody(draft))
}

export function buildRequestBody(draft: MailDraft): string {
  const lines = [
    'Solicitud de presupuesto',
    `Referencia: ${draft.quoteId}`,
    `Nombre: ${oneLine(draft.clientName)}`,
    `Email: ${oneLine(draft.clientEmail)}`,
    `Proyecto: ${oneLine(draft.projectLabel)}`,
    `Servicio: ${oneLine(draft.serviceLabel)}`,
    '',
    'Pagos únicos',
    ...bucketLines(draft.breakdown.oneTime),
    `Base imponible: ${moneyOrDash(draft.breakdown.oneTime)}`,
    ...vatLines(draft.breakdown.oneTime),
    `Total estimado: ${totalLabel(draft.breakdown.oneTime)}`,
    '',
    'Cuotas recurrentes',
    ...bucketLines(draft.breakdown.monthly),
    `Total recurrente estimado: ${totalLabel(draft.breakdown.monthly)}`,
  ]

  if (draft.breakdown.consultLines.length > 0) {
    lines.push('', 'A consultar', ...draft.breakdown.consultLines.map((line) => `- ${line.label}`))
  }
  if (draft.notes.trim()) {
    lines.push('', 'Descripción', clip(draft.notes.trim(), 500))
  }
  lines.push(
    '',
    'Estimación orientativa y no vinculante. El mensaje lo envía el remitente desde su correo.',
  )
  return lines.join('\r\n')
}

export { EMAIL_NOT_SENT_NOTICE }

function compose(to: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

function bucketLines(bucket: QuoteBreakdown['oneTime']): string[] {
  if (bucket.lines.length === 0) return ['- Ninguno']
  return bucket.lines.map((line) => {
    if (line.status === 'included') return `- ${line.label}: incluido`
    if (line.status === 'pending_tax') return `- ${line.label}: pendiente de tratamiento fiscal`
    if (line.amountCents === null) return `- ${line.label}: a consultar`
    return `- ${line.label}: ${formatEuros(line.amountCents)}`
  })
}

function vatLines(bucket: QuoteBreakdown['oneTime']): string[] {
  if (bucket.vatGroups.length === 0) return ['IVA: no aplicado']
  return bucket.vatGroups.map((group) => `${group.label} (${formatRate(group.rateBps)}): ${formatEuros(group.vatCents)}`)
}

function moneyOrDash(bucket: QuoteBreakdown['oneTime']): string {
  return bucket.hasQuantifiedTotal ? formatEuros(bucket.baseCents) : 'a consultar'
}

function totalLabel(bucket: QuoteBreakdown['oneTime']): string {
  return bucket.hasQuantifiedTotal ? formatEuros(bucket.totalCents) : 'a consultar'
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function clip(value: string, max: number): string {
  if (value.length <= max) return value
  return `${value.slice(0, max).trimEnd()}…`
}
