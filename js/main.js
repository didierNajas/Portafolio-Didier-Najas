/** main.js: Orquesta la carga compartida, el idioma, el tema y la página activa */

import { montarEstructura } from "./core/layout.js";
import { inicializarTema } from "./core/theme.js";
import { iniciarPaginaInicio } from "./pages/home.js";
import { iniciarPaginaProyectos } from "./pages/projects.js";
import { iniciarPaginaCatalogo } from "./pages/catalog.js";
import { iniciarDetalleProducto } from "./pages/product-detail.js";
import { iniciarPaginaCarrito } from "./pages/cart.js";
import { iniciarPanelDemostrativo } from "./pages/dashboard.js";
import { inicializarIdioma, traducirTexto } from "./core/language.js";
import { iniciarInteracciones } from "./core/interactions.js";
import { iniciarCarritoLateral } from "./components/cart-drawer.js";

/**
 * Inicializa la aplicación y selecciona el iniciador correspondiente a la página activa.
 * @returns {Promise<void>} Finaliza después de montar estructura y contenido.
 * @throws {Error} Propaga errores no controlados para que el manejador global los muestre.
 */
async function iniciarAplicacion() {
  await montarEstructura();
  inicializarIdioma();
  inicializarTema();
  iniciarCarritoLateral();
  const pagina = document.body.dataset.page;
  const iniciadores = {
    home: iniciarPaginaInicio,
    projects: iniciarPaginaProyectos,
    catalog: iniciarPaginaCatalogo,
    "product-detail": iniciarDetalleProducto,
    cart: iniciarPaginaCarrito,
    dashboard: iniciarPanelDemostrativo
  };
  const iniciarPagina = iniciadores[pagina];
  if (!iniciarPagina) {
    console.error(`No hay un módulo de página configurado para "${pagina}".`);
    return;
  }
  await iniciarPagina();
  iniciarInteracciones();
}

iniciarAplicacion().catch(error => {
  console.error("Error al inicializar la aplicación.", error);
  const main = document.querySelector("main");
  if (main) {
    const notice = document.createElement("p");
    notice.className = "load-message message-error";
    notice.textContent = traducirTexto("No se pudo iniciar la página. Revisa la conexión con los recursos del sitio y vuelve a cargar.");
    main.prepend(notice);
  }
});
