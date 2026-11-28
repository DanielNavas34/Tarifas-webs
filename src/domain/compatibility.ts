import { catalog as defaultCatalog } from '../data/catalog'
import type {
  CatalogData,
  FeatureCategory,
  ProjectTypeId,
  QuoteLineInput,
  Selection,
} from './types'

export interface SelectionResult {
  selection: Selection
  notice: string | null
}

export const emptySelection = (): Selection => ({
  projectType: null,
  serviceId: null,
  featureIds: [],
  optionalIds: [],
  maintenanceModalityId: null,
})

export function changeProjectType(
  current: Selection,
  next: ProjectTypeId,
  catalog: CatalogData = defaultCatalog,
): SelectionResult {
  if (current.projectType === next) return { selection: current, notice: null }
  const hadWork = current.serviceId !== null || current.featureIds.length > 0
  const selection: Selection = {
    ...current,
    projectType: next,
    serviceId: null,
    featureIds: [],
    optionalIds: current.optionalIds.filter((id) => catalog.optionals.some((item) => item.id === id)),
    maintenanceModalityId: catalog.maintenance.some((item) => item.id === current.maintenanceModalityId)
      ? current.maintenanceModalityId
      : null,
  }
  return {
    selection,
    notice: hadWork ? 'Al cambiar el tipo de proyecto se ha reiniciado el servicio y las funcionalidades.' : null,
  }
}

export function changeService(
  current: Selection,
  serviceId: string,
  catalog: CatalogData = defaultCatalog,
): SelectionResult {
  const service = catalog.services.find((item) => item.id === serviceId)
  if (!service || service.projectType !== current.projectType) {
    return { selection: current, notice: 'Ese servicio no corresponde al tipo de proyecto.' }
  }

  const locked = new Set(catalog.includes[serviceId] ?? [])
  const allowed = new Set(availableFeatures(current.projectType, catalog).map((item) => item.id))
  const kept = current.featureIds.filter((id) => allowed.has(id))
  const closed = closeRequires([...locked, ...kept], catalog)
  const { ids, removed } = dropConflicts(closed, locked, catalog)
  const removedNames = removed.map((id) => labelOf(id, catalog)).filter(Boolean)

  return {
    selection: { ...current, serviceId, featureIds: orderFeatures(ids, catalog) },
    notice: removedNames.length > 0 ? `Se han quitado por incompatibilidad: ${removedNames.join(', ')}.` : null,
  }
}

export function toggleFeature(
  current: Selection,
  featureId: string,
  catalog: CatalogData = defaultCatalog,
): SelectionResult {
  const feature = catalog.features.find((item) => item.id === featureId)
  if (!feature) return { selection: current, notice: 'Esa funcionalidad no existe.' }
  if (!availableFeatures(current.projectType, catalog).some((item) => item.id === featureId)) {
    return { selection: current, notice: 'Esta funcionalidad no está disponible para el tipo elegido.' }
  }

  const locked = lockedFeatures(current, catalog)
  const selected = new Set(current.featureIds)

  if (selected.has(featureId)) {
    if (locked.has(featureId)) {
      return {
        selection: current,
        notice: 'Esta funcionalidad va incluida en el servicio principal y no se puede quitar.',
      }
    }
    const remove = dependents(featureId, selected, catalog)
    const blocking = [...remove].filter((id) => id !== featureId && locked.has(id))
    if (blocking.length > 0) {
      return {
        selection: current,
        notice: 'No se puede quitar porque el servicio principal incluye algo que depende de ello.',
      }
    }
    for (const id of remove) selected.delete(id)
    const extra = [...remove].filter((id) => id !== featureId).map((id) => labelOf(id, catalog))
    return {
      selection: { ...current, featureIds: orderFeatures([...selected], catalog) },
      notice: extra.length > 0 ? `También se ha quitado: ${extra.join(', ')}.` : null,
    }
  }

  const closure = closeRequires([featureId], catalog)
  const available = new Set(availableFeatures(current.projectType, catalog).map((item) => item.id))
  if (closure.some((id) => !available.has(id))) {
    return {
      selection: current,
      notice: 'Falta una dependencia que no está disponible en este tipo de proyecto.',
    }
  }
  const addition = closure
  const next = new Set([...selected, ...addition])
  if (hasConflict(next, catalog)) {
    const clash = clashNames(featureId, selected, catalog)
    return {
      selection: current,
      notice: clash
        ? `No se puede añadir porque no es compatible con ${clash}.`
        : 'No se puede añadir por una incompatibilidad.',
    }
  }

  const added = addition.filter((id) => id !== featureId && !selected.has(id)).map((id) => labelOf(id, catalog))
  return {
    selection: { ...current, featureIds: orderFeatures([...next], catalog) },
    notice: added.length > 0 ? `También se ha añadido por dependencia: ${added.join(', ')}.` : null,
  }
}

export function toggleOptional(
  current: Selection,
  optionalId: string,
  catalog: CatalogData = defaultCatalog,
): SelectionResult {
  if (!catalog.optionals.some((item) => item.id === optionalId)) {
    return { selection: current, notice: 'Ese servicio opcional no existe.' }
  }
  const selected = new Set(current.optionalIds)
  if (selected.has(optionalId)) selected.delete(optionalId)
  else selected.add(optionalId)
  return {
    selection: { ...current, optionalIds: catalog.optionals.map((item) => item.id).filter((id) => selected.has(id)) },
    notice: null,
  }
}

export function setMaintenance(
  current: Selection,
  modalityId: string | null,
  catalog: CatalogData = defaultCatalog,
): SelectionResult {
  if (modalityId === null) {
    return { selection: { ...current, maintenanceModalityId: null }, notice: null }
  }
  if (!catalog.maintenance.some((item) => item.id === modalityId)) {
    return { selection: current, notice: 'Esa modalidad de mantenimiento no está definida.' }
  }
  return { selection: { ...current, maintenanceModalityId: modalityId }, notice: null }
}

export function resolveQuoteLines(selection: Selection, catalog: CatalogData = defaultCatalog): QuoteLineInput[] {
  const lines: QuoteLineInput[] = []
  const service = catalog.services.find((item) => item.id === selection.serviceId)
  if (service) {
    lines.push({
      id: service.id,
      label: service.name,
      kind: 'service',
      amountCents: service.amountCents,
      billing: service.billing,
      taxTreatmentId: service.taxTreatmentId,
      included: false,
    })
  }

  const locked = lockedFeatures(selection, catalog)
  for (const feature of catalog.features) {
    if (!selection.featureIds.includes(feature.id)) continue
    const included = locked.has(feature.id)
    lines.push({
      id: feature.id,
      label: feature.name,
      kind: 'feature',
      amountCents: included ? 0 : feature.amountCents,
      billing: feature.billing,
      taxTreatmentId: feature.taxTreatmentId,
      included,
    })
  }

  for (const optional of catalog.optionals) {
    if (!selection.optionalIds.includes(optional.id)) continue
    lines.push({
      id: optional.id,
      label: optional.name,
      kind: 'optional',
      amountCents: optional.amountCents,
      billing: optional.billing,
      taxTreatmentId: optional.taxTreatmentId,
      included: false,
    })
  }

  const modality = catalog.maintenance.find((item) => item.id === selection.maintenanceModalityId)
  if (modality) {
    lines.push({
      id: modality.id,
      label: modality.name,
      kind: 'maintenance',
      amountCents: modality.amountCents,
      billing: modality.billing,
      taxTreatmentId: modality.taxTreatmentId,
      included: false,
    })
  }

  return lines
}

export function availableFeatures(type: ProjectTypeId | null, catalog: CatalogData = defaultCatalog) {
  if (!type) return []
  if (type === 'custom') return [...catalog.features]
  return catalog.features.filter((feature) => feature.category === (type as FeatureCategory))
}

export function servicesForType(type: ProjectTypeId | null, catalog: CatalogData = defaultCatalog) {
  if (!type) return []
  return catalog.services.filter((service) => service.projectType === type)
}

export function sanitizeSelection(value: unknown, catalog: CatalogData = defaultCatalog): Selection {
  const empty = emptySelection()
  if (!value || typeof value !== 'object') return empty
  const raw = value as Partial<Selection>
  const projectType = isProjectType(raw.projectType) ? raw.projectType : null
  const serviceOk = servicesForType(projectType, catalog).some((service) => service.id === raw.serviceId)
  const allowed = new Set(availableFeatures(projectType, catalog).map((feature) => feature.id))
  const locked = serviceOk && typeof raw.serviceId === 'string' ? (catalog.includes[raw.serviceId] ?? []) : []
  const featureIds = unique([...(Array.isArray(raw.featureIds) ? raw.featureIds : []), ...locked]).filter(
    (id) => allowed.has(id) || locked.includes(id),
  )
  const optionalIds = unique(raw.optionalIds).filter((id) => catalog.optionals.some((item) => item.id === id))
  const maintenanceModalityId = catalog.maintenance.some((item) => item.id === raw.maintenanceModalityId)
    ? (raw.maintenanceModalityId ?? null)
    : null

  return {
    projectType,
    serviceId: serviceOk ? (raw.serviceId ?? null) : null,
    featureIds: serviceOk ? orderFeatures(closeRequires(featureIds, catalog), catalog) : [],
    optionalIds,
    maintenanceModalityId,
  }
}

function lockedFeatures(selection: Selection, catalog: CatalogData): Set<string> {
  return new Set(selection.serviceId ? (catalog.includes[selection.serviceId] ?? []) : [])
}

function closeRequires(ids: readonly string[], catalog: CatalogData): string[] {
  const set = new Set(ids)
  let grew = true
  while (grew) {
    grew = false
    for (const id of [...set]) {
      for (const required of catalog.rules[id]?.requires ?? []) {
        if (!set.has(required)) {
          set.add(required)
          grew = true
        }
      }
    }
  }
  return [...set]
}

function dependents(root: string, selected: Set<string>, catalog: CatalogData): Set<string> {
  const remove = new Set<string>([root])
  let grew = true
  while (grew) {
    grew = false
    for (const id of selected) {
      if (remove.has(id)) continue
      const requires = catalog.rules[id]?.requires ?? []
      if (requires.some((required) => remove.has(required))) {
        remove.add(id)
        grew = true
      }
    }
  }
  return remove
}

function dropConflicts(
  ids: readonly string[],
  locked: Set<string>,
  catalog: CatalogData,
): { ids: string[]; removed: string[] } {
  const set = new Set(ids)
  const removed: string[] = []
  let changed = true
  while (changed) {
    changed = false
    for (const id of [...set]) {
      if (locked.has(id)) continue
      if (!conflictsWithAny(id, set, catalog)) continue
      set.delete(id)
      removed.push(id)
      changed = true
    }
  }
  return { ids: [...set], removed }
}

function hasConflict(ids: Set<string>, catalog: CatalogData): boolean {
  for (const id of ids) {
    if (conflictsWithAny(id, ids, catalog)) return true
  }
  return false
}

function conflictsWithAny(id: string, ids: Set<string>, catalog: CatalogData): boolean {
  for (const other of ids) {
    if (other !== id && conflicts(id, other, catalog)) return true
  }
  return false
}

function conflicts(a: string, b: string, catalog: CatalogData): boolean {
  const left = catalog.rules[a]?.incompatibleWith ?? []
  const right = catalog.rules[b]?.incompatibleWith ?? []
  return left.includes(b) || right.includes(a)
}

function clashNames(featureId: string, selected: Set<string>, catalog: CatalogData): string {
  const names: string[] = []
  for (const id of selected) {
    if (conflicts(featureId, id, catalog)) names.push(labelOf(id, catalog))
  }
  return names.join(', ')
}

function orderFeatures(ids: readonly string[], catalog: CatalogData): string[] {
  const set = new Set(ids)
  return catalog.features.map((feature) => feature.id).filter((id) => set.has(id))
}

function labelOf(id: string, catalog: CatalogData): string {
  return (
    catalog.features.find((item) => item.id === id)?.name ??
    catalog.services.find((item) => item.id === id)?.name ??
    id
  )
}

function unique(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((item): item is string => typeof item === 'string'))]
}

function isProjectType(value: unknown): value is ProjectTypeId {
  return value === 'web' || value === 'app' || value === 'automation' || value === 'custom'
}
