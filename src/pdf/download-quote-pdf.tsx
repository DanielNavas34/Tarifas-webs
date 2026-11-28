import { pdf } from '@react-pdf/renderer'
import { QuoteDocument } from './quote-document'
import type { PdfModel } from './model'

export async function downloadQuotePdf(model: PdfModel): Promise<void> {
  const blob = await pdf(<QuoteDocument model={model} />).toBlob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `${model.quoteId}.pdf`
  anchor.rel = 'noopener'
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
