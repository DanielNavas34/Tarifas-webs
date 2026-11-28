import { useContext } from 'react'
import { QuoteContext } from './quote-store'

export function useQuote() {
  const value = useContext(QuoteContext)
  if (!value) throw new Error('useQuote debe usarse dentro de QuoteProvider')
  return value
}
