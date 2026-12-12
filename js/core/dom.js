/** dom.js: Utilidades comunes de HTML seguro, rutas y presentación */

import { traducirTexto } from "./language.js";

/**
 * Convierte texto a una representación segura para interpolación HTML.
 * @param {*} value - Valor que se convertirá a texto.
 * @returns {string} Texto con caracteres especiales codificados.
 */
export function escaparHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

/**
 * Construye una URL absoluta a partir de una ruta relativa del sitio.
 * @param {string} path - Ruta dentro del portafolio.
 * @returns {string} URL resuelta con document.baseURI.
 */
export function crearRutaLocal(path) {
  return new URL(path, document.baseURI).href;
}

/**
 * Formatea un precio en COP según el idioma activo.
 * @param {number|null|undefined} price - Precio que debe presentarse.
 * @returns {string} Moneda localizada o texto de consulta.
 */
export function formatearPrecio(price) {
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) return "Consultar precio";
  const locale = document.documentElement.lang === "en" ? "en-CO" : "es-CO";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(price);
}

/**
 * Muestra un mensaje localizado en un elemento y aplica su estado visual.
 * @param {HTMLElement|null} element - Contenedor donde se escribirá el mensaje.
 * @param {string} message - Texto o clave localizada a mostrar.
 * @param {boolean} [isError=false] - Indica si el mensaje representa un error.
 * @returns {void} No devuelve datos; actualiza el elemento.
 */
export function mostrarMensaje(element, message, isError = false) {
  if (!element) return;
  element.textContent = traducirTexto(message);
  element.hidden = false;
  element.classList.toggle("message-error", isError);
}
