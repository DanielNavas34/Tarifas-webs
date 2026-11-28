import type { ProjectTypeId } from '../domain/types'

export interface RequestDraft {
  name: string
  email: string
  projectType: ProjectTypeId | null
  notes: string
  privacyAccepted: boolean
}

export type RequestErrors = Partial<Record<'name' | 'email' | 'projectType' | 'notes' | 'privacyAccepted', string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const emptyDraft = (): RequestDraft => ({
  name: '',
  email: '',
  projectType: null,
  notes: '',
  privacyAccepted: false,
})

export function sanitizeText(value: string, max: number): string {
  let clean = ''
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0
    const isControl = code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31)
    if (!isControl) clean += char
  }
  return clean.slice(0, max)
}

export function validateRequest(draft: RequestDraft): { ok: true } | { ok: false; errors: RequestErrors } {
  const errors: RequestErrors = {}
  const name = draft.name.trim()
  const email = draft.email.trim()

  if (name.length < 2) errors.name = 'Escribe tu nombre.'
  else if (name.length > 80) errors.name = 'El nombre es demasiado largo.'

  if (!EMAIL_PATTERN.test(email) || email.length > 120) errors.email = 'Escribe un email válido.'
  if (!draft.projectType) errors.projectType = 'Elige un tipo de proyecto en el configurador.'
  if (draft.notes.length > 1000) errors.notes = 'La descripción admite hasta 1000 caracteres.'
  if (!draft.privacyAccepted) errors.privacyAccepted = 'Hace falta tu consentimiento para preparar el correo.'

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true }
}
