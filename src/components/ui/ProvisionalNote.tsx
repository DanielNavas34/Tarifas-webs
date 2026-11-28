import { pricingStatus } from '../../data/catalog'

export function ProvisionalNote() {
  if (pricingStatus !== 'provisional') return null
  return (
    <p className="banner" role="note">
      Importes provisionales y orientativos, preparados para sustituirse. No son una oferta cerrada.
    </p>
  )
}
