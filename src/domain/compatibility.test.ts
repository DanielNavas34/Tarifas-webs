import { describe, expect, it } from 'vitest'
import { catalog } from '../data/catalog'
import {
  changeProjectType,
  changeService,
  emptySelection,
  resolveQuoteLines,
  setMaintenance,
  toggleFeature,
} from './compatibility'
import { calculateQuote } from './quote-engine'
import type { CatalogData, Selection } from './types'

const landing = (): Selection =>
  changeService({ ...emptySelection(), projectType: 'web' }, 'web-landing').selection

describe('compatibilidades', () => {
  it('limpia servicio y funcionalidades al cambiar de categoría y no impone mantenimiento', () => {
    const start = setMaintenance(landing(), 'mant-consultar').selection
    const next = changeProjectType({ ...start, optionalIds: ['opt-formacion'] }, 'app')
    expect(next.selection.projectType).toBe('app')
    expect(next.selection.serviceId).toBeNull()
    expect(next.selection.featureIds).toEqual([])
    expect(next.selection.optionalIds).toEqual(['opt-formacion'])
    expect(next.selection.maintenanceModalityId).toBe('mant-consultar')
    expect(next.notice).toMatch(/reiniciado/i)

    const fresh = changeProjectType(emptySelection(), 'web')
    expect(fresh.selection.maintenanceModalityId).toBeNull()
  })

  it('no cobra dos veces lo que el servicio ya incluye', () => {
    const lines = resolveQuoteLines(landing())
    const store = lines.find((line) => line.id === 'feat-responsive')
    expect(store?.included).toBe(true)
    const quote = calculateQuote(lines)
    expect(quote.oneTime.baseCents).toBe(65_000)
    expect(quote.oneTime.vatCents).toBe(13_650)
    expect(quote.oneTime.totalCents).toBe(78_650)
    expect(lines.some((line) => line.kind === 'maintenance')).toBe(false)
  })

  it('añade la tienda al elegir pagos y la quita junto con sus dependientes', () => {
    const added = toggleFeature(landing(), 'feat-pagos')
    expect(added.selection.featureIds).toContain('feat-tienda')
    expect(added.selection.featureIds).toContain('feat-pagos')
    expect(added.notice).toMatch(/Tienda online/)

    const quote = calculateQuote(resolveQuoteLines(added.selection))
    expect(quote.oneTime.baseCents).toBe(65_000 + 70_000 + 28_000)

    const removed = toggleFeature(added.selection, 'feat-tienda')
    expect(removed.selection.featureIds).not.toContain('feat-tienda')
    expect(removed.selection.featureIds).not.toContain('feat-pagos')
    expect(removed.notice).toMatch(/Pagos/)
  })

  it('al quitar usuarios también quita roles', () => {
    const custom: Selection = { ...emptySelection(), projectType: 'app', serviceId: 'app-personalizado' }
    const withUsers = toggleFeature(changeService(custom, 'app-personalizado').selection, 'feat-usuarios')
    const withRoles = toggleFeature(withUsers.selection, 'feat-roles')
    expect(withRoles.selection.featureIds).toEqual(
      expect.arrayContaining(['feat-registro', 'feat-acceso', 'feat-usuarios', 'feat-roles']),
    )

    const removed = toggleFeature(withRoles.selection, 'feat-usuarios')
    expect(removed.selection.featureIds).not.toContain('feat-usuarios')
    expect(removed.selection.featureIds).not.toContain('feat-roles')
    expect(removed.selection.featureIds).toEqual(expect.arrayContaining(['feat-registro', 'feat-acceso']))
  })

  it('impide quitar una funcionalidad incluida en el servicio', () => {
    const selected = changeService({ ...emptySelection(), projectType: 'app' }, 'app-gestion').selection
    const blocked = toggleFeature(selected, 'feat-usuarios')
    expect(blocked.selection.featureIds).toContain('feat-usuarios')
    expect(blocked.notice).toMatch(/incluida/i)
  })

  it('rechaza una funcionalidad incompatible sin modificar la selección', () => {
    const fixture: CatalogData = {
      ...catalog,
      features: [
        { id: 'a', name: 'Alfa', summary: '', category: 'web', amountCents: 100, billing: 'one_time', taxTreatmentId: 'iva_general' },
        { id: 'b', name: 'Beta', summary: '', category: 'web', amountCents: 100, billing: 'one_time', taxTreatmentId: 'iva_general' },
      ],
      services: [
        { id: 'srv', name: 'Servicio', summary: '', projectType: 'web', amountCents: 100, billing: 'one_time', taxTreatmentId: 'iva_general' },
      ],
      includes: { srv: [] },
      rules: { b: { requires: [], incompatibleWith: ['a'] } },
    }
    const current: Selection = { ...emptySelection(), projectType: 'web', serviceId: 'srv', featureIds: ['a'] }
    const rejected = toggleFeature(current, 'b', fixture)
    expect(rejected.selection).toEqual(current)
    expect(rejected.notice).toMatch(/Alfa/)
  })
})
