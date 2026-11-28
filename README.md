# Daniel Navas — tarifas y presupuestos

Web estática para consultar servicios, tarifas orientativas y preparar un presupuesto. No hay backend, base de datos ni pasarela de pago. El visitante descarga un PDF en su navegador y, si el correo está configurado, abre el mensaje en su propia aplicación de correo.

Los importes iniciales son provisionales. Mientras `pricingStatus` valga `provisional`, la web lo dice de forma visible.

## Instalación

Requiere Node 24.

```bash
npm install
npm run dev
```

Otros comandos:

```bash
npm test
npm run lint
npm run build
npm run preview
```

## Cambiar las tarifas

Todo el catálogo comercial está en [`src/data/catalog.ts`](src/data/catalog.ts).

- `amountCents` es el importe sin IVA, en céntimos. 650 € se escribe `65_000`. `null` significa «a consultar».
- Cada partida lleva su `taxTreatmentId`. El motor no aplica un 21 % por su cuenta si el tratamiento no está definido.
- Lo que cada servicio incluye sin coste extra está en [`src/data/dependencies.ts`](src/data/dependencies.ts), en `serviceIncludes`.
- Los requisitos (por ejemplo, pagos exige tienda) están en `featureRules` de ese mismo archivo.
- El mantenimiento es una lista en `maintenance`. Añade una modalidad con nombre e importe cuando la definas. Ninguna se selecciona sola.
- Cuando las cifras dejen de ser provisionales, cambia `pricingStatus` a `'published'`.

No hace falta modificar los componentes del configurador para cambiar un precio.

## Impuestos

Los tratamientos están en [`src/config/tax.ts`](src/config/tax.ts). `iva_general` usa 2100 puntos básicos (21,00 %) como referencia, no como regla universal. `sin_definir` deja el concepto fuera del IVA y del total.

## Correo de contacto

El destinatario actual es `danielnavas711900@gmail.com`, en `contactEmail` de [`src/config/contact.ts`](src/config/contact.ts). Si ese valor se deja vacío, el botón de preparar el correo permanece desactivado.

La web no envía el mensaje. Abre un `mailto` para que la persona lo revise, adjunte el PDF y lo envíe desde su correo. La interfaz lo dice con claridad.

### Integración futura

Hoy la solicitud no sale del navegador. Una versión posterior puede sustituir [`src/email/build-mailto.ts`](src/email/build-mailto.ts) por un envío a un backend o a un servicio de formularios, reutilizando el mismo resumen (`QuoteBreakdown`) y la misma validación de [`src/validation/request-form.ts`](src/validation/request-form.ts). Esa integración no está hecha y esta web no simula un envío.

## Publicar en GitHub Pages

1. Crea un repositorio público llamado `Tarifas-webs` (o cambia la ruta base).
2. En [`vite.config.ts`](vite.config.ts), la base de producción es `/Tarifas-webs/`. Si el repositorio tiene otro nombre, actualízala.
3. El origen público ya es `https://danielnavas34.github.io`, en [`src/config/site.ts`](src/config/site.ts). El mapa del sitio y `robots.txt` apuntan a `https://danielnavas34.github.io/Tarifas-webs/`.
4. Sube la rama `main`. El workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) ejecuta tests, construye con `GITHUB_PAGES=true` y publica la carpeta `dist` en la rama `gh-pages`.
5. En el repositorio: Settings → Pages → rama `gh-pages`, carpeta `/ (root)`.

En local, `npm run dev` y `npm run build` usan la base `/`.

## Límites de GitHub Pages

- No hay servidor: no se pueden enviar formularios, guardar solicitudes ni firmar nada en secreto.
- No se pueden configurar cabeceras HTTP. La política de seguridad va en una etiqueta `meta` de `index.html`.
- El repositorio público deja a la vista el código y las tarifas. No pongas credenciales.
- El PDF se genera en el navegador de quien visita la página.
- El correo depende del programa de correo de esa persona. Un `mailto` muy largo se acorta y el detalle queda en el PDF.
- El sitio de proyecto vive en una subruta (`/Tarifas-webs/`), no en la raíz del dominio, salvo que más adelante uses un dominio propio.

## Seguridad de esta versión

- Los textos del formulario se pintan como texto, sin HTML insertado.
- El nombre y el email no se guardan. La configuración anónima del presupuesto puede quedar en `sessionStorage` para sobrevivir a una recarga.
- No hay secretos ni variables de entorno de producción.
- Los enlaces que salgan del sitio deben llevar `rel="noopener noreferrer"`.
