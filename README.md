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
- `css/variables.css`: tokens de color, tipografía y temas.
- `css/base.css`: estilos globales y elementos base.
- `css/layout.css`: navegación, pie de página y panel lateral del carrito.
- `css/components.css`: componentes y secciones de las páginas.
- `css/responsive.css`: mejoras progresivas para tabletas y escritorio; los estilos base priorizan móvil.
- `css/main.css`: agregador de compatibilidad; las páginas cargan los módulos CSS directamente.
- `js/main.js`: punto de entrada y selección del módulo de cada página.
- `js/core/`: almacenamiento local, diseño compartido, tema, idioma, DOM, límite de tiempo para solicitudes e interacciones.
- `js/services/`: carga de datos, carrito y preparación de solicitudes.
- `js/components/`: tarjetas reutilizables, controles de imágenes animadas y panel lateral del carrito.
- `js/pages/`: comportamiento específico de cada página.
- `data/products.json`: servicios y precios configurables.
- `data/projects.json`: proyectos, tecnologías, capturas y enlaces; las imágenes están bajo `assets/img/projects/`.
- `assets/img/`: identidad visual, retrato, certificados, proyectos e ilustraciones de soluciones.
- `assets/docs/`: CV y currículum PDF enlazados desde la navegación.
- `_unused_backup/`: respaldo local ignorado por Git; no forma parte del sitio publicado.

El código nuevo y sus ayudas de lectura usan nombres y comentarios en español. Se conservan las claves actuales de los archivos JSON para no romper el formato de datos ya utilizado.

## Recursos y carga de datos

- Las soluciones usan pósteres WebP estáticos; las animaciones WebP se solicitan solo al interactuar con una tarjeta. El detalle del servicio usa el póster estático.
- El retrato del Hero prioriza la descarga y las imágenes fuera de la vista inicial se cargan de forma diferida.
- Las solicitudes de datos y fragmentos compartidos tienen un límite de 10 segundos. Si se agota, la página muestra su estado de error en vez de dejar el indicador de carga indefinidamente.
- Los originales PNG/GIF y los archivos sin referencias confirmadas se conservan localmente en `_unused_backup/`, excluidos del repositorio mediante `.gitignore`.

## Idioma, tema y almacenamiento

- El botón `EN`/`ES` cambia entre español e inglés y conserva la selección en LocalStorage (`didier.language`).
- El botón de tema claro/oscuro conserva la selección en `didier.theme`.
- El botón con icono de menú abre el carrito lateral en todas las páginas excepto el dashboard. Desde el panel se pueden ajustar cantidades, quitar servicios o ir a la solicitud completa.
- El carrito conserva identificadores y cantidades en `didier.cart.v1`; no guarda datos del formulario.
- Si el navegador bloquea LocalStorage, las funciones que dependen de él muestran un error en lugar de simular que los datos se guardaron.

## Editar el catálogo y los proyectos

En `data/products.json`, cada servicio tiene un `id`, nombre, categoría, descripción, tipo, disponibilidad, tecnologías e ilustración. Para animar una imagen en las tarjetas, conserva en `image` su póster estático y agrega la ruta del GIF en `animatedImage`; se reproduce al pasar el puntero o enfocar la tarjeta, y un clic permite mantener o detener la animación. Para mostrarlo en inglés agrega también `nameEn`, `categoryEn`, `descriptionEn`, `typeEn` y `availabilityEn`. Los precios sin definir deben seguir como `null`; el sitio mostrará “Consultar precio” o “Ask for a quote”. No agregues plazos, funciones ni enlaces de demostración sin confirmarlos.

En `data/projects.json`, conserva los datos en español y agrega los campos equivalentes terminados en `En` para el texto en inglés: `nameEn`, `subtitleEn`, `descriptionEn`, `contributionEn`, `featuresEn` y `altEn`. Para animar la imagen de una tarjeta, usa `image` como póster estático y agrega la ruta del WebP animado en `animatedImage`. Los nombres de tecnologías y las marcas de los proyectos se mantienen sin traducir.

## Carrito y solicitudes

El carrito permite agregar servicios, cambiar cantidades, quitar elementos y preparar un resumen de cotización en WhatsApp. El formulario requiere que la persona revise y envíe el mensaje; el sitio no lo envía por sí mismo, no procesa pagos y no confirma compras. El canal de contacto se configura en `js/services/contact-service.js`.

## Dashboard

El dashboard usa Chart.js desde CDN y carga los mismos servicios públicos del catálogo. Sus solicitudes, cifras y gráficos son demostrativos: no representan clientes, pedidos, ingresos o ventas reales. No existe autenticación ni edición de datos compartidos.

## Accesibilidad y movimiento

La interfaz puede recorrerse con teclado. Las animaciones de entrada y el fondo interactivo respetan `prefers-reduced-motion`; los efectos visuales no son necesarios para acceder al contenido.

## Privacidad antes de publicar

Las vistas WebP de los certificados y los documentos PDF enlazados son recursos públicos del sitio y pueden abrirse directamente por URL. Los PNG/GIF originales y recursos sin uso se conservan solo en `_unused_backup/`, que está ignorado por Git. Ignorar o retirar un archivo del índice no elimina sus versiones de commits anteriores; si esos binarios ya se publicaron y necesitas retirarlos del historial remoto, debe evaluarse por separado.
