import { useState } from 'react'
import { useQuote } from '../../state/use-quote'
import { toPdfModel } from '../../pdf/model'
import { Button } from '../ui/Button'

export function DownloadPdfButton() {
  const quote = useQuote()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const service = quote.lines.find((line) => line.kind === 'service')

  async function onClick() {
    setPending(true)
    setError(null)
    try {
      const { downloadQuotePdf } = await import('../../pdf/download-quote-pdf')
      await downloadQuotePdf(
        toPdfModel({
          quoteId: quote.quoteId,
          draft: quote.draft,
          selection: quote.selection,
          breakdown: quote.breakdown,
          serviceLabel: service?.label ?? 'Sin servicio',
          dateLabel: new Intl.DateTimeFormat('es-ES', { dateStyle: 'long' }).format(new Date()),
        }),
      )
      quote.beginNextQuote()
    } catch {
      setError('No se ha podido generar el PDF en este navegador.')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Button onClick={() => void onClick()} disabled={pending}>
        {pending ? 'Preparando PDF…' : 'Descargar PDF'}
      </Button>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </>
  )
}
