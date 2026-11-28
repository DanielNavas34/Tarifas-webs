import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  changeProjectType,
  changeService,
  emptySelection,
  resolveQuoteLines,
  sanitizeSelection,
  setMaintenance as applyMaintenance,
  toggleFeature as applyFeature,
  toggleOptional as applyOptional,
} from '../domain/compatibility'
import { createQuoteId } from '../domain/quote-id'
import { calculateQuote } from '../domain/quote-engine'
import type { Selection } from '../domain/types'
import { emptyDraft, sanitizeText, type RequestDraft } from '../validation/request-form'
import { QuoteContext, type QuoteValue } from './quote-store'

const STORAGE_KEY = 'dn-quote-config'

interface Persisted {
  selection: Selection
  quoteId: string
  closedQuoteId: string | null
  notice: string | null
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [persisted, setPersisted] = useState<Persisted>(loadPersisted)
  const [draft, setDraftState] = useState<RequestDraft>(emptyDraft)

  useEffect(() => {
    const anonymous = {
      selection: persisted.selection,
      quoteId: persisted.quoteId,
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(anonymous))
  }, [persisted.selection, persisted.quoteId])

  const lines = useMemo(() => resolveQuoteLines(persisted.selection), [persisted.selection])
  const breakdown = useMemo(() => calculateQuote(lines), [lines])

  function commit(recipe: (selection: Selection) => { selection: Selection; notice: string | null }) {
    setPersisted((current) => {
      const result = recipe(current.selection)
      return { ...current, selection: result.selection, notice: result.notice }
    })
  }

  const value: QuoteValue = {
    selection: persisted.selection,
    quoteId: persisted.quoteId,
    closedQuoteId: persisted.closedQuoteId,
    notice: persisted.notice,
    clearNotice: () => setPersisted((current) => ({ ...current, notice: null })),
    beginNextQuote: () =>
      setPersisted((current) => ({
        ...current,
        closedQuoteId: current.quoteId,
        quoteId: createQuoteId(),
      })),
    lines,
    breakdown,
    draft: { ...draft, projectType: persisted.selection.projectType },
    setDraft: (patch) => {
      setDraftState((current) => ({
        ...current,
        ...patch,
        name: patch.name !== undefined ? sanitizeText(patch.name, 80) : current.name,
        email: patch.email !== undefined ? sanitizeText(patch.email, 120) : current.email,
        notes: patch.notes !== undefined ? sanitizeText(patch.notes, 1000) : current.notes,
      }))
    },
    chooseType: (id) => commit((selection) => changeProjectType(selection, id)),
    chooseService: (id) => commit((selection) => changeService(selection, id)),
    toggleFeature: (id) => commit((selection) => applyFeature(selection, id)),
    toggleOptional: (id) => commit((selection) => applyOptional(selection, id)),
    setMaintenance: (id) => commit((selection) => applyMaintenance(selection, id)),
  }

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>
}

function loadPersisted(): Persisted {
  const fallback = { selection: emptySelection(), quoteId: createQuoteId(), closedQuoteId: null, notice: null }
  if (typeof sessionStorage === 'undefined') return fallback
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<Persisted>
    const quoteId =
      typeof parsed.quoteId === 'string' && /^DN-\d{8}-[A-Z0-9]{4}$/.test(parsed.quoteId)
        ? parsed.quoteId
        : fallback.quoteId
    return { selection: sanitizeSelection(parsed.selection), quoteId, closedQuoteId: null, notice: null }
  } catch {
    return fallback
  }
}
