/** layout.js: Carga estructura compartida y sincroniza el contador del carrito */

import { contarArticulosCarrito } from "../services/cart-service.js";
import { obtenerIdioma, traducirTexto } from "./language.js";
import { fetchConTiempoLimite } from "./fetch.js";

/**
 * Carga un fragmento HTML desde una ruta y lo inserta en el destino indicado.
 * @param {string} ruta - Ruta relativa del componente.
 * @param {HTMLElement} destino - Contenedor que recibirá el fragmento.
 * @returns {Promise<void>} Finaliza después de insertar el contenido.
 * @throws {Error} Informa errores HTTP o de carga.
 */
async function cargarFragmento(ruta, destino) {
  const respuesta = await fetchConTiempoLimite(new URL(ruta, document.baseURI));
  if (!respuesta.ok) throw new Error(`No se pudo cargar ${ruta} (${respuesta.status}).`);
  destino.innerHTML = await respuesta.text();
}

/** Inserta encabezado y pie compartidos, e informa si falla su carga. */
export async function montarEstructura() {
  const encabezado = document.querySelector("[data-site-header]");
  const pie = document.querySelector("[data-site-footer]");
  const resultados = await Promise.allSettled([
    encabezado ? cargarFragmento("components/site-header.html", encabezado) : Promise.resolve(),
    pie ? cargarFragmento("components/site-footer.html", pie) : Promise.resolve()
  ]);
  const fallos = resultados.filter(resultado => resultado.status === "rejected");
  if (fallos.length) {
    fallos.forEach(resultado => console.error("Error al cargar la estructura compartida.", resultado.reason));
    const destinoError = document.querySelector("[data-layout-error]") || document.querySelector("main");
    if (destinoError) {
      const aviso = document.createElement("p");
      aviso.className = "load-message message-error";
      aviso.textContent = traducirTexto("No se pudo cargar parte de la navegación. Recarga la página o revisa que el sitio se esté sirviendo por HTTP.");
      destinoError.prepend(aviso);
    }
  }
  actualizarInsigniaCarrito();
  document.addEventListener("portfolio-language-change", actualizarInsigniaCarrito);
  document.addEventListener("portfolio-cart-change", actualizarInsigniaCarrito);
}

/**
 * Actualiza el contador y su etiqueta accesible en todos los activadores del carrito.
 * @returns {void} No devuelve datos; modifica elementos del DOM.
 */
export function actualizarInsigniaCarrito() {
  let cantidad = 0;
  try {
    cantidad = contarArticulosCarrito();
  } catch (error) {
    console.error("No se pudo actualizar el contador de la selección.", error);
  }
  document.querySelectorAll("[data-cart-count]").forEach(elemento => {
    elemento.textContent = String(cantidad);
    const etiqueta = obtenerIdioma() === "en"
      ? `${cantidad} ${cantidad === 1 ? "service" : "services"} selected`
      : `${cantidad} ${cantidad === 1 ? "servicio seleccionado" : "servicios seleccionados"}`;
    elemento.setAttribute("aria-label", etiqueta);
  });
}
