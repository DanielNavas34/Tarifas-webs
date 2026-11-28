import type { FeatureRule } from '../domain/types'

/**
 * Qué incluye cada servicio principal, sin coste añadido.
 * Editar aquí no exige tocar el configurador.
 */
export const serviceIncludes: Record<string, readonly string[]> = {
  'web-landing': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios'],
  'web-corporativa': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios'],
  'web-local': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios'],
  'web-restaurante': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios'],
  'web-portfolio': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios'],
  'web-catalogo': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios', 'feat-catalogo'],
  'web-tienda': [
    'feat-diseno',
    'feat-responsive',
    'feat-seo-tecnico',
    'feat-formularios',
    'feat-catalogo',
    'feat-tienda',
  ],
  'web-personalizado': ['feat-diseno', 'feat-responsive', 'feat-seo-tecnico', 'feat-formularios'],
  'app-gestion': ['feat-registro', 'feat-acceso', 'feat-db', 'feat-usuarios'],
  'app-panel': ['feat-registro', 'feat-acceso', 'feat-db', 'feat-panel'],
  'app-empresarial': ['feat-registro', 'feat-acceso', 'feat-db', 'feat-usuarios', 'feat-roles', 'feat-informes'],
  'app-reservas': ['feat-registro', 'feat-acceso', 'feat-reservas'],
  'auto-tareas': ['feat-auto-flujos'],
  'auto-aprobaciones': ['feat-auto-aprobaciones'],
  'auto-integraciones': ['feat-auto-integraciones'],
  'auto-dashboards': ['feat-auto-dashboards'],
  'auto-power': ['feat-auto-flujos'],
}

/** Requisitos e incompatibilidades. El mantenimiento no aparece: nunca es obligatorio. */
export const featureRules: Record<string, FeatureRule> = {
  'feat-pagos': { requires: ['feat-tienda'], incompatibleWith: [] },
  'feat-roles': { requires: ['feat-usuarios'], incompatibleWith: [] },
  'feat-usuarios': { requires: ['feat-registro', 'feat-acceso'], incompatibleWith: [] },
  'feat-panel': { requires: ['feat-acceso', 'feat-db'], incompatibleWith: [] },
}

export function includedByServices(featureId: string): string[] {
  return Object.entries(serviceIncludes)
    .filter(([, features]) => features.includes(featureId))
    .map(([serviceId]) => serviceId)
}
