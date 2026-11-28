import { createContext } from 'react'
import type { ProjectTypeId, QuoteBreakdown, QuoteLineInput, Selection } from '../domain/types'
import type { RequestDraft } from '../validation/request-form'

export interface QuoteValue {
  selection: Selection
  quoteId: string
  notice: string | null
  clearNotice: () => void
  lines: QuoteLineInput[]
  breakdown: QuoteBreakdown
  draft: RequestDraft
  setDraft: (patch: Partial<RequestDraft>) => void
  chooseType: (id: ProjectTypeId) => void
  chooseService: (id: string) => void
  toggleFeature: (id: string) => void
  toggleOptional: (id: string) => void
  setMaintenance: (id: string | null) => void
}

export const QuoteContext = createContext<QuoteValue | null>(null)
