/** catalog-service.js: Carga proyectos y productos desde los datos JSON locales */

import { fetchConTiempoLimite } from "../core/fetch.js";

/**
 * Solicita y valida una colección JSON.
 * @param {string} ruta - Ruta del archivo JSON que debe cargarse.
 * @returns {Promise<Array<*>>} Lista contenida en el archivo.
 * @throws {Error} Informa respuestas HTTP fallidas o datos con formato inválido.
 */
async function cargarListaJson(ruta) {
  const respuesta = await fetchConTiempoLimite(new URL(ruta, document.baseURI));
  if (!respuesta.ok) throw new Error(`No se pudo cargar ${ruta} (${respuesta.status}).`);
  const datos = await respuesta.json();
  if (!Array.isArray(datos)) throw new Error(`El archivo ${ruta} no contiene una lista válida.`);
  return datos;
}

/**
 * Carga los servicios publicados desde el catálogo JSON.
 * @returns {Promise<Array<Object>>} Productos disponibles.
 */
export function cargarProductos() {
  return cargarListaJson("data/products.json");
}

/**
 * Carga los proyectos publicados desde el JSON del portafolio.
 * @returns {Promise<Array<Object>>} Proyectos disponibles.
 */
export function cargarProyectos() {
  return cargarListaJson("data/projects.json");
}
