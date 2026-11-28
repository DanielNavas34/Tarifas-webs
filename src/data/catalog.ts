import type {
  CatalogData,
  FeatureItem,
  MaintenanceModality,
  OptionalItem,
  ProjectTypeId,
  ServiceItem,
} from '../domain/types'
import { featureRules, serviceIncludes } from './dependencies'

/**
 * Catálogo comercial.
 * Importes en céntimos, sin IVA. `null` significa «a consultar».
 * Para cambiar una tarifa, edita `amountCents` (euros × 100). No hace falta tocar el configurador.
 * Cuando los importes dejen de ser provisionales, cambia `pricingStatus` a `published`.
 */
export const pricingStatus = 'provisional' as 'provisional' | 'published'

const IVA = 'iva_general' as const

export const projectTypes: readonly {
  id: ProjectTypeId
  name: string
  summary: string
}[] = [
  {
    id: 'web',
    name: 'Página web',
    summary: 'Un sitio público: landing, corporativa, negocio local, catálogo o tienda.',
  },
  {
    id: 'app',
    name: 'Aplicación web',
    summary: 'Una herramienta con acceso, datos y operaciones del día a día.',
  },
  {
    id: 'automation',
    name: 'Automatización',
    summary: 'Flujos, integraciones, informes o una solución con Power Platform.',
  },
  {
    id: 'custom',
    name: 'Proyecto personalizado',
    summary: 'Un alcance que no encaja en un paquete. La base se valora en una propuesta.',
  },
]

export const services: readonly ServiceItem[] = [
  service('web-landing', 'Landing page', 'Una página centrada en una oferta o campaña.', 'web', 65_000),
  service('web-corporativa', 'Web corporativa', 'Presentación de la empresa, servicios y contacto.', 'web', 120_000),
  service('web-local', 'Negocio local', 'Sitio para un negocio de proximidad, con información práctica.', 'web', 90_000),
  service('web-restaurante', 'Restaurante', 'Carta, horarios y contacto para un local de hostelería.', 'web', 110_000),
  service('web-portfolio', 'Portfolio', 'Selección de trabajos y una vía clara de contacto.', 'web', 75_000),
  service('web-catalogo', 'Catálogo', 'Muestra de productos o servicios sin pago en línea.', 'web', 140_000),
  service('web-tienda', 'Tienda online', 'Catálogo con carrito y preparación para cobrar en línea.', 'web', 220_000),
  service('web-personalizado', 'Web a medida', 'Un sitio cuyo alcance se define en la propuesta.', 'web', null),
  service('app-gestion', 'Sistema de gestión', 'Operativa interna sobre datos del negocio.', 'app', 250_000),
  service('app-panel', 'Panel administrativo', 'Un panel para consultar y actualizar la actividad.', 'app', 180_000),
  service('app-empresarial', 'Aplicación empresarial', 'Varios perfiles, informes y una operativa más amplia.', 'app', 320_000),
  service('app-reservas', 'Reservas', 'Agenda de citas o reservas con acceso de usuarios.', 'app', 160_000),
  service('app-personalizado', 'Aplicación a medida', 'Una aplicación cuyo alcance se define en la propuesta.', 'app', null),
  service('auto-tareas', 'Automatización de tareas', 'Encadenar pasos repetitivos de un proceso.', 'automation', 80_000),
  service('auto-aprobaciones', 'Flujos de aprobación', 'Pasos de revisión antes de cerrar una acción.', 'automation', 110_000),
  service('auto-integraciones', 'Integraciones', 'Conectar herramientas que ya usas.', 'automation', 90_000),
  service('auto-dashboards', 'Dashboards e informes', 'Lectura periódica de la actividad en un panel.', 'automation', 120_000),
  service('auto-power', 'Solución Power Platform', 'Automatización apoyada en Power Platform.', 'automation', 140_000),
  service('auto-personalizado', 'Automatización a medida', 'Un proceso cuyo alcance se define en la propuesta.', 'automation', null),
  service('custom-proyecto', 'Proyecto a medida', 'Combinación libre de piezas. La base queda a consultar.', 'custom', null),
]

export const features: readonly FeatureItem[] = [
  feature('feat-diseno', 'Diseño personalizado', 'Composición propia, no una plantilla genérica.', 'web', 0),
  feature('feat-responsive', 'Responsive', 'Lectura cómoda desde el móvil.', 'web', 0),
  feature('feat-seo-tecnico', 'SEO técnico', 'Base técnica para que el sitio se indexe con orden.', 'web', 0),
  feature('feat-seo-avanzado', 'SEO avanzado', 'Estructura, contenidos y marcado más trabajados.', 'web', 25_000),
  feature('feat-animaciones', 'Animaciones', 'Movimiento medido en la interfaz.', 'web', 18_000),
  feature('feat-formularios', 'Formularios', 'Un formulario de contacto en el sitio.', 'web', 0),
  feature('feat-whatsapp', 'WhatsApp', 'Acceso directo a una conversación de WhatsApp.', 'web', 6_000),
  feature('feat-multiidioma', 'Multiidioma', 'El sitio preparado para más de un idioma.', 'web', 30_000),
  feature('feat-blog', 'Blog', 'Una sección para publicar textos.', 'web', 25_000),
  feature('feat-catalogo', 'Catálogo', 'Listado de productos o servicios.', 'web', 40_000),
  feature('feat-tienda', 'Tienda online', 'Carrito y ficha de producto.', 'web', 70_000),
  feature('feat-pagos', 'Pagos', 'Cobro en línea. Requiere tienda.', 'web', 28_000),
  feature('feat-registro', 'Registro', 'Alta de cuentas.', 'app', 15_000),
  feature('feat-acceso', 'Inicio de sesión', 'Acceso con usuario y contraseña.', 'app', 15_000),
  feature('feat-db', 'Base de datos', 'Persistencia de la información del proyecto.', 'app', 40_000),
  feature('feat-panel', 'Panel administrativo', 'Vista de gestión para quien administra.', 'app', 50_000),
  feature('feat-usuarios', 'Usuarios', 'Gestión de cuentas. Requiere registro y acceso.', 'app', 20_000),
  feature('feat-roles', 'Roles y permisos', 'Permisos distintos por perfil. Requiere usuarios.', 'app', 18_000),
  feature('feat-reservas', 'Reservas', 'Calendario de citas o reservas.', 'app', 35_000),
  feature('feat-productos', 'Gestión de productos', 'Alta y edición del catálogo interno.', 'app', 30_000),
  feature('feat-informes', 'Informes', 'Listados y resúmenes exportables.', 'app', 25_000),
  feature('feat-api', 'API', 'Un punto de integración con otros sistemas.', 'app', 40_000),
  feature('feat-notificaciones', 'Notificaciones', 'Avisos dentro de la aplicación.', 'app', 15_000),
  feature('feat-automatizaciones', 'Automatizaciones', 'Tareas encadenadas dentro de la aplicación.', 'app', 30_000),
  feature('feat-auto-flujos', 'Flujos de trabajo', 'Secuencia de pasos de un proceso.', 'automation', 20_000),
  feature('feat-auto-aprobaciones', 'Aprobaciones', 'Revisión antes de continuar el flujo.', 'automation', 20_000),
  feature('feat-auto-integraciones', 'Integraciones', 'Conexión con otras herramientas.', 'automation', 20_000),
  feature('feat-auto-dashboards', 'Dashboards', 'Panel de seguimiento.', 'automation', 20_000),
  feature('feat-auto-procesamiento', 'Procesamiento de datos', 'Transformar o clasificar información.', 'automation', 20_000),
  feature('feat-auto-notificaciones', 'Notificaciones', 'Avisos cuando ocurre un paso del flujo.', 'automation', 20_000),
]

export const optionals: readonly OptionalItem[] = [
  optional(
    'opt-soporte',
    'Soporte técnico',
    'Consulta puntual. Esta estimación no fija disponibilidad ni tiempo de respuesta.',
    null,
    'one_time',
  ),
  optional(
    'opt-actualizaciones',
    'Actualizaciones',
    'Cambios posteriores a la entrega. El alcance se valora aparte.',
    null,
    'one_time',
  ),
  optional('opt-formacion', 'Formación', 'Una sesión para aprender a usar lo entregado.', 18_000, 'one_time'),
  optional('opt-optimizacion', 'Optimización', 'Revisión de rendimiento o de conversión sobre lo ya construido.', 25_000, 'one_time'),
  optional(
    'opt-auditoria',
    'Auditoría de seguridad',
    'Revisión puntual de la superficie entregada. No es un contrato de vigilancia.',
    35_000,
    'one_time',
  ),
  optional('opt-ampliaciones', 'Ampliaciones', 'Nuevas piezas después del alcance inicial.', null, 'one_time'),
]

export const maintenance: readonly MaintenanceModality[] = [
  {
    id: 'mant-consultar',
    name: 'Mantenimiento',
    summary:
      'Contratación independiente del precio inicial. El coste mensual se confirma cuando se defina la modalidad. No incluye un plazo de respuesta.',
    amountCents: null,
    billing: 'monthly',
    taxTreatmentId: IVA,
  },
]

export function projectTypeName(id: ProjectTypeId | null): string {
  return projectTypes.find((item) => item.id === id)?.name ?? 'Sin elegir'
}

export const catalog: CatalogData = {
  services,
  features,
  optionals,
  maintenance,
  includes: serviceIncludes,
  rules: featureRules,
}

export const serviceGroups = [
  {
    id: 'web',
    index: '01',
    title: 'Páginas web',
    lede: 'Sitios públicos, con un alcance cerrado o a medida.',
    items: [
      'Landing pages',
      'Webs corporativas',
      'Negocios locales',
      'Restaurantes',
      'Portfolios',
      'Catálogos',
      'Tiendas online',
      'Proyectos personalizados',
    ],
  },
  {
    id: 'app',
    index: '02',
    title: 'Aplicaciones web',
    lede: 'Herramientas de trabajo. Roles, datos e integraciones se eligen en el configurador.',
    items: [
      'Sistemas de gestión',
      'Paneles administrativos',
      'Aplicaciones empresariales',
      'Reservas',
      'Gestión de usuarios',
      'Bases de datos',
      'Roles y permisos',
      'Integraciones API',
    ],
  },
  {
    id: 'automation',
    index: '03',
    title: 'Automatización',
    lede: 'Menos tareas repetidas, con el proceso que ya tienes.',
    items: [
      'Automatización de tareas',
      'Flujos de aprobación',
      'Integraciones',
      'Dashboards',
      'Informes',
      'Soluciones Power Platform',
    ],
  },
] as const

function service(
  id: string,
  name: string,
  summary: string,
  projectType: ProjectTypeId,
  amountCents: number | null,
): ServiceItem {
  return { id, name, summary, projectType, amountCents, billing: 'one_time', taxTreatmentId: IVA }
}

function feature(
  id: string,
  name: string,
  summary: string,
  category: FeatureItem['category'],
  amountCents: number | null,
): FeatureItem {
  return { id, name, summary, category, amountCents, billing: 'one_time', taxTreatmentId: IVA }
}

function optional(
  id: string,
  name: string,
  summary: string,
  amountCents: number | null,
  billing: OptionalItem['billing'],
): OptionalItem {
  return { id, name, summary, amountCents, billing, taxTreatmentId: IVA }
}
