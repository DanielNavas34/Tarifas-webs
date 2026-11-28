import type { TaxTreatment, TaxTreatmentId } from '../domain/types'

/**
 * Tratamientos fiscales editables.
 * 21 % es el valor de referencia de `iva_general`, no una regla que el motor aplique por su cuenta.
 */
export const taxTreatments: Record<TaxTreatmentId, TaxTreatment> = {
  iva_general: {
    id: 'iva_general',
    label: 'IVA general',
    rateBps: 2100,
    kind: 'iva',
  },
  exento: {
    id: 'exento',
    label: 'Exento',
    rateBps: 0,
    kind: 'exempt',
  },
  no_sujeto: {
    id: 'no_sujeto',
    label: 'No sujeto',
    rateBps: null,
    kind: 'not_subject',
  },
  sin_definir: {
    id: 'sin_definir',
    label: 'Tratamiento fiscal pendiente',
    rateBps: null,
    kind: 'undefined',
  },
}

export function getTaxTreatment(
  id: string,
  treatments: Record<string, TaxTreatment> = taxTreatments,
): TaxTreatment | undefined {
  return treatments[id]
}
