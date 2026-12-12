/** project-card.js: Renderiza tarjetas bilingües de proyectos del portafolio */

import { escaparHtml } from "../core/dom.js";
import { obtenerCampoBilingue, traducirTexto } from "../core/language.js";
import { crearImagenTarjeta } from "./card-media.js";

/**
 * Construye una tarjeta HTML con texto en el idioma seleccionado.
 * @param {Object} proyecto - Registro completo de proyecto.
 * @returns {string} Marcado HTML de la tarjeta.
 */
export function crearTarjetaProyecto(proyecto) {
  const nombre = obtenerCampoBilingue(proyecto, "name");
  const imagen = crearImagenTarjeta({
    imagen: proyecto.image,
    animacion: proyecto.animatedImage,
    textoAlternativo: obtenerCampoBilingue(proyecto, "alt"),
    nombre
  });
  const tecnologias = proyecto.technologies.map(tecnologia => `<span>${escaparHtml(tecnologia)}</span>`).join("");
  const caracteristicas = obtenerCampoBilingue(proyecto, "features").map(caracteristica => `<li>${escaparHtml(caracteristica)}</li>`).join("");
  const enlaces = proyecto.links.map(enlace => `<a href="${escaparHtml(enlace.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escaparHtml(`${traducirTexto(enlace.label)}: ${nombre}; ${traducirTexto("abre en una pestaña nueva")}`)}">${escaparHtml(traducirTexto(enlace.label))} ↗</a>`).join("");
  return `
    <article class="project-card">
      <div class="project-media">${imagen}</div>
      <div class="project-body">
        <p class="project-kicker">${escaparHtml(obtenerCampoBilingue(proyecto, "subtitle"))}</p>
        <h3>${escaparHtml(obtenerCampoBilingue(proyecto, "name"))}</h3>
        <p>${escaparHtml(obtenerCampoBilingue(proyecto, "description"))}</p>
        <div class="tag-list" aria-label="${escaparHtml(traducirTexto("Tecnologías"))}">${tecnologias}</div>
        <details class="project-details">
          <summary>${escaparHtml(traducirTexto("Contribución y funcionalidades"))}</summary>
          <p>${escaparHtml(obtenerCampoBilingue(proyecto, "contribution"))}</p>
          <ul>${caracteristicas}</ul>
        </details>
        <div class="project-links">${enlaces}</div>
      </div>
    </article>`;
}
