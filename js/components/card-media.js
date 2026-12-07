import { crearRutaLocal, escaparHtml } from "../core/dom.js";
import { traducirTexto } from "../core/language.js";

/** Presenta una imagen estática o un GIF que se reproduce por interacción. */
export function crearImagenTarjeta({ imagen, animacion, textoAlternativo, nombre }) {
  const rutaImagen = escaparHtml(crearRutaLocal(imagen));
  if (!animacion) {
    return `<img src="${rutaImagen}" alt="${escaparHtml(textoAlternativo)}" loading="lazy">`;
  }

  return `
    <button class="media-motion-control" type="button" data-motion-control
      data-motion-poster="${rutaImagen}"
      data-motion-source="${escaparHtml(crearRutaLocal(animacion))}"
      aria-label="${escaparHtml(`${traducirTexto("Alternar animación de")} ${nombre}`)}"
      aria-pressed="false">
      <img src="${rutaImagen}" alt="" loading="lazy">
      <span class="media-motion-indicator" aria-hidden="true">▶</span>
    </button>`;
}
