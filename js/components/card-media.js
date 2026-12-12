/** card-media.js: Construye medios estáticos o animados para tarjetas */

import { crearRutaLocal, escaparHtml } from "../core/dom.js";
import { traducirTexto } from "../core/language.js";

/**
 * Presenta una imagen estática o un control para alternar una animación.
 * @param {{imagen:string,animacion?:string,textoAlternativo:string,nombre:string}} datos - Recursos y descripción del medio.
 * @returns {string} Marcado HTML de la imagen o del control multimedia.
 */
export function crearImagenTarjeta({ imagen, animacion, textoAlternativo, nombre }) {
  const rutaImagen = escaparHtml(crearRutaLocal(imagen));
  if (!animacion) {
    return `<img src="${rutaImagen}" alt="${escaparHtml(textoAlternativo)}" loading="lazy" decoding="async">`;
  }

  return `
    <button class="media-motion-control" type="button" data-motion-control
      data-motion-poster="${rutaImagen}"
      data-motion-source="${escaparHtml(crearRutaLocal(animacion))}"
      aria-label="${escaparHtml(`${traducirTexto("Alternar animación de")} ${nombre}`)}"
      aria-pressed="false">
      <img src="${rutaImagen}" alt="" loading="lazy" decoding="async">
      <span class="media-motion-indicator" aria-hidden="true">▶</span>
    </button>`;
}
