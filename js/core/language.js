/** language.js: Gestiona traducciones, preferencias de idioma y actualización bilingüe del DOM */

import { TRADUCCIONES } from "./translations.js";

const CLAVE_IDIOMA = "didier.language";

const TRADUCCIONES_EN_A_ES = new Map(
  Object.entries(TRADUCCIONES).map(([espanol, ingles]) => [ingles, espanol])
);

/**
 * Recupera el idioma guardado o usa español cuando no hay una preferencia válida.
 * @returns {"es"|"en"} Idioma disponible para la aplicación.
 */
function leerIdiomaGuardado() {
  try {
    const idioma = localStorage.getItem(CLAVE_IDIOMA);
    return idioma === "en" ? "en" : "es";
  } catch (error) {
    console.error("No se pudo leer el idioma guardado.", error);
    return "es";
  }
}

/**
 * Obtiene el valor bilingüe correspondiente al idioma activo.
 * @param {Record<string, *>} registro - Objeto que contiene los campos en español e inglés.
 * @param {string} campo - Nombre base del campo a leer.
 * @returns {string|Array<*>} Valor localizado o una cadena vacía.
 */
export function obtenerCampoBilingue(registro, campo) {
  if (obtenerIdioma() === "en" && registro[`${campo}En`]) {
    return registro[`${campo}En`];
  }
  return registro[campo] ?? "";
}

/**
 * Consulta el idioma establecido en el documento.
 * @returns {"es"|"en"} Idioma activo normalizado.
 */
export function obtenerIdioma() {
  return document.documentElement.lang === "en" ? "en" : "es";
}

/**
 * Traduce una cadena conocida según el idioma solicitado.
 * @param {string} texto - Texto que debe localizarse.
 * @param {"es"|"en"} [idioma=obtenerIdioma()] - Idioma de destino.
 * @returns {string} Texto traducido o el original si no existe traducción.
 */
export function traducirTexto(texto, idioma = obtenerIdioma()) {
  const normalizado = String(texto);
  if (idioma === "en") return TRADUCCIONES[normalizado] || normalizado;
  return TRADUCCIONES_EN_A_ES.get(normalizado) || normalizado;
}

function traducirAtributos(raiz, idioma) {
  raiz.querySelectorAll("[aria-label], [title], [placeholder], [alt]").forEach(elemento => {
    for (const atributo of ["aria-label", "title", "placeholder", "alt"]) {
      if (elemento.hasAttribute(atributo)) {
        elemento.setAttribute(atributo, traducirTexto(elemento.getAttribute(atributo), idioma));
      }
    }
  });
}
/**
 * Aplica un idioma a textos, atributos, metadatos y controles del documento.
 * @param {"es"|"en"} idioma - Idioma que debe activarse.
 * @returns {void} No devuelve datos; actualiza el DOM y emite un evento.
 */
export function aplicarIdioma(idioma) {
  const idiomaActivo = idioma === "en" ? "en" : "es";
  document.documentElement.lang = idiomaActivo;

  const textos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let nodo;
  while ((nodo = textos.nextNode())) {
    const contenido = nodo.nodeValue;
    const recortado = contenido.trim();
    if (!recortado) continue;
    const inicio = contenido.indexOf(recortado);
    const final = contenido.length - inicio - recortado.length;
    nodo.nodeValue = `${contenido.slice(0, inicio)}${traducirTexto(recortado, idiomaActivo)}${final ? contenido.slice(-final) : ""}`;
  }

  traducirAtributos(document, idiomaActivo);
  if (document.title) document.title = traducirTexto(document.title, idiomaActivo);
  document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[property="og:title"]').forEach(meta => {
    meta.content = traducirTexto(meta.content, idiomaActivo);
  });

  document.querySelectorAll("[data-language-toggle]").forEach(boton => {
    const destino = idiomaActivo === "es" ? "en" : "es";
    const etiqueta = idiomaActivo === "es" ? "Cambiar idioma a inglés" : "Switch language to Spanish";
    boton.textContent = destino.toUpperCase();
    boton.setAttribute("aria-label", etiqueta);
    boton.title = etiqueta;
    boton.setAttribute("aria-pressed", String(idiomaActivo === "en"));
  });

  document.dispatchEvent(new CustomEvent("portfolio-language-change", {
    detail: { language: idiomaActivo }
  }));
}

/**
 * Inicializa el idioma guardado y registra el manejador del selector bilingüe.
 * @returns {void} Configura el DOM y escucha cambios de idioma.
 */
export function inicializarIdioma() {
  aplicarIdioma(leerIdiomaGuardado());
  document.addEventListener("click", event => {
    const boton = event.target.closest("[data-language-toggle]");
    if (!boton) return;
    const idioma = obtenerIdioma() === "es" ? "en" : "es";
    try {
      localStorage.setItem(CLAVE_IDIOMA, idioma);
    } catch (error) {
      console.error("No se pudo guardar la preferencia de idioma.", error);
    }
    aplicarIdioma(idioma);
  });
}
