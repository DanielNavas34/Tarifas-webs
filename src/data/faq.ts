import { contactEmail } from '../config/contact'

export const faqItems = [
  {
    id: 'orientativos',
    question: '¿Los precios son cerrados?',
    answer:
      'No. Son importes orientativos, expresados como «desde» y sin IVA. Sirven para situar el proyecto. La propuesta personalizada confirma el alcance y la cifra.',
  },
  {
    id: 'iva',
    question: '¿El IVA está incluido?',
    answer:
      'No. Verás la base sin IVA, el IVA aplicado y el total estimado. El 21 % es el tipo de referencia de los conceptos que lo tienen definido, no un impuesto automático sobre cualquier línea.',
  },
  {
    id: 'mantenimiento',
    question: '¿El mantenimiento es obligatorio?',
    answer:
      'No. Nunca se añade solo. Puedes no contratarlo. Si lo marcas, queda como cuota aparte del precio inicial del proyecto. Hoy su coste mensual está a consultar.',
  },
  {
    id: 'solicitud',
    question: '¿Cómo envío la solicitud?',
    answer:
      `Desde tu propio correo, dirigido a ${contactEmail}. La web prepara el mensaje y el PDF, pero no lo envía ni lo guarda. Tienes que revisarlo, adjuntar el PDF si quieres y pulsar enviar en tu aplicación de correo.`,
  },
  {
    id: 'datos',
    question: '¿Guardáis lo que escribo?',
    answer:
      'No hay servidor ni base de datos. El nombre y el email solo viven en tu navegador mientras preparas el mensaje. La configuración anónima del presupuesto puede quedar en la sesión para que un refresco no la borre.',
  },
  {
    id: 'plazos',
    question: '¿Hay plazos o soporte garantizados?',
    answer:
      'No en esta estimación. Los plazos se acuerdan en la propuesta. No se publica un tiempo de respuesta ni un nivel de soporte.',
  },
] as const
