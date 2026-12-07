# Portafolio de Didier Najas

Portafolio web estático con perfil profesional, proyectos, catálogo de soluciones digitales, carrito de cotización y panel demostrativo. Está construido con HTML, CSS y módulos JavaScript; no necesita Node.js ni un backend para publicarse en GitHub Pages.

## Probarlo en el equipo

Abre PowerShell en la carpeta del proyecto e inicia un servidor HTTP local:

```powershell
python -m http.server 8000
```

Visita `http://localhost:8000/`. No abras `index.html` con `file://`: el navegador necesita HTTP para cargar los módulos, fragmentos compartidos y archivos JSON.

## Publicación en GitHub Pages

Configura GitHub Pages para publicar la raíz del repositorio desde la rama aprobada. Las rutas usan el elemento `<base>` de cada página para funcionar tanto en local como bajo una ruta de proyecto de GitHub Pages. Antes de publicar, confirma el repositorio y la rama de despliegue.

## Mapa del proyecto

- `index.html`: portada, perfil, formación, tecnologías, proyectos y contacto.
- `pages/`: catálogo, detalle de servicio, proyectos, carrito y dashboard demostrativo.
- `components/`: navegación, pie de página y panel lateral del carrito compartidos.
- `css/main.css`: estilos, temas, diseño adaptable, fondo decorativo y movimiento localizado en tarjetas.
- `js/main.js`: punto de entrada y selección del módulo de cada página.
- `js/core/`: almacenamiento local, diseño compartido, tema, idioma, DOM e interacciones por tarjeta.
- `js/services/`: carga de datos, carrito y preparación de solicitudes.
- `js/components/`: tarjetas reutilizables, controles de imágenes animadas y panel lateral del carrito.
- `js/pages/`: comportamiento específico de cada página.
- `data/products.json`: servicios y precios configurables.
- `data/projects.json`: proyectos, tecnologías, capturas y enlaces.
- `assets/images/solutions/`: ilustraciones del catálogo.

El código nuevo y sus ayudas de lectura usan nombres y comentarios en español. Se conservan las claves actuales de los archivos JSON para no romper el formato de datos ya utilizado.

## Idioma, tema y almacenamiento

- El botón `EN`/`ES` cambia entre español e inglés y conserva la selección en LocalStorage (`didier.language`).
- El botón de tema claro/oscuro conserva la selección en `didier.theme`.
- El botón con icono de menú abre el carrito lateral en todas las páginas excepto el dashboard. Desde el panel se pueden ajustar cantidades, quitar servicios o ir a la solicitud completa.
- El carrito conserva identificadores y cantidades en `didier.cart.v1`; no guarda datos del formulario.
- Si el navegador bloquea LocalStorage, las funciones que dependen de él muestran un error en lugar de simular que los datos se guardaron.

## Editar el catálogo y los proyectos

En `data/products.json`, cada servicio tiene un `id`, nombre, categoría, descripción, tipo, disponibilidad, tecnologías e ilustración. Para animar una imagen en las tarjetas, conserva en `image` su póster estático y agrega la ruta del GIF en `animatedImage`; se reproduce al pasar el puntero o enfocar la tarjeta, y un clic permite mantener o detener la animación. Para mostrarlo en inglés agrega también `nameEn`, `categoryEn`, `descriptionEn`, `typeEn` y `availabilityEn`. Los precios sin definir deben seguir como `null`; el sitio mostrará “Consultar precio” o “Ask for a quote”. No agregues plazos, funciones ni enlaces de demostración sin confirmarlos.

En `data/projects.json`, conserva los datos en español y agrega los campos equivalentes terminados en `En` para el texto en inglés: `nameEn`, `subtitleEn`, `descriptionEn`, `contributionEn`, `featuresEn` y `altEn`. Para animar la imagen de una tarjeta, usa `image` como póster estático y agrega la ruta del GIF en `animatedImage`. Los nombres de tecnologías y las marcas de los proyectos se mantienen sin traducir.

## Carrito y solicitudes

El carrito permite agregar servicios, cambiar cantidades, quitar elementos y preparar un resumen de cotización en WhatsApp. El formulario requiere que la persona revise y envíe el mensaje; el sitio no lo envía por sí mismo, no procesa pagos y no confirma compras. El canal de contacto se configura en `js/services/contact-service.js`.

## Dashboard

El dashboard usa Chart.js desde CDN y carga los mismos servicios públicos del catálogo. Sus solicitudes, cifras y gráficos son demostrativos: no representan clientes, pedidos, ingresos o ventas reales. No existe autenticación ni edición de datos compartidos.

## Accesibilidad y movimiento

La interfaz puede recorrerse con teclado. Las animaciones de entrada y el fondo interactivo respetan `prefers-reduced-motion`; los efectos visuales no son necesarios para acceder al contenido.

## Privacidad antes de publicar

Las imágenes originales de certificados no se muestran en las páginas rediseñadas, pero permanecen en la carpeta pública del repositorio. Una publicación puede permitir abrirlas con su URL directa. Antes de desplegar, reemplázalas por copias redactadas o exclúyelas de la fuente publicada.
