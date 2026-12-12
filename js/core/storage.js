/** storage.js: Abstrae persistencia local y preferencias de tema o carrito */

const CLAVE_TEMA = "portfolio-theme";
const CLAVE_TEMA_ANTERIOR = "didier.theme";
const CLAVE_CARRITO = "didier.cart.v1";

function obtenerAlmacenamiento() {
  try {
    return window.localStorage;
  } catch (error) {
    console.error("El almacenamiento local no está disponible.", error);
    return null;
  }
}

/**
 * Lee JSON del navegador y entrega un valor inicial si la clave aún no existe.
 * @param {string} clave - Identificador de la entrada persistida.
 * @param {*} valorInicial - Valor usado cuando la clave no existe.
 * @returns {*} Datos almacenados o el valor inicial.
 * @throws {Error} Informa errores de lectura o JSON inválido.
 */
export function leerJsonLocal(clave, valorInicial) {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) return valorInicial;
  try {
    const valor = almacenamiento.getItem(clave);
    if (valor === null) return valorInicial;
    return JSON.parse(valor);
  } catch (error) {
    throw new Error(`No se pudo leer el dato local "${clave}".`, { cause: error });
  }
}

/**
 * Guarda datos no sensibles como JSON en LocalStorage.
 * @param {string} clave - Identificador de la entrada persistida.
 * @param {*} valor - Valor serializable que se guardará.
 * @returns {void} No devuelve datos.
 * @throws {Error} Informa cuando el almacenamiento está bloqueado o falla.
 */
export function guardarJsonLocal(clave, valor) {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) throw new Error("No se pudo guardar: el almacenamiento local está bloqueado.");
  try {
    almacenamiento.setItem(clave, JSON.stringify(valor));
  } catch (error) {
    throw new Error("No se pudo guardar en el almacenamiento local.", { cause: error });
  }
}

/**
 * Obtiene el tema persistido, migra la clave anterior o usa la preferencia del sistema.
 * @returns {"dark"|"light"} Tema que debe mostrarse inicialmente.
 */
export function obtenerTemaGuardado() {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) return obtenerTemaDelSistema();
  try {
    const tema = almacenamiento.getItem(CLAVE_TEMA);
    if (tema === "light" || tema === "dark") return tema;
    const temaAnterior = almacenamiento.getItem(CLAVE_TEMA_ANTERIOR);
    if (temaAnterior === "light" || temaAnterior === "dark") {
      try {
        almacenamiento.setItem(CLAVE_TEMA, temaAnterior);
      } catch (error) {
        console.error("No se pudo migrar la preferencia del tema.", error);
      }
      return temaAnterior;
    }
    return obtenerTemaDelSistema();
  } catch (error) {
    console.error("No se pudo leer la preferencia de tema.", error);
    return obtenerTemaDelSistema();
  }
}

function obtenerTemaDelSistema() {
  return typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

/**
 * Persiste una preferencia de tema visual.
 * @param {"dark"|"light"} tema - Tema seleccionado por el usuario.
 * @returns {void} No devuelve datos.
 */
export function guardarTema(tema) {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) return;
  try {
    almacenamiento.setItem(CLAVE_TEMA, tema);
  } catch (error) {
    console.error("No se pudo guardar la preferencia de tema.", error);
  }
}

export const claveCarrito = CLAVE_CARRITO;
