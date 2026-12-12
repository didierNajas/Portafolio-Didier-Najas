/** theme-toggle.js: Aplica el tema visual y sincroniza su control accesible */

import { obtenerTemaGuardado, guardarTema } from "./storage.js";
import { traducirTexto } from "./language.js";

/**
 * Aplica un tema y sincroniza etiquetas e iconos del control correspondiente.
 * @param {"dark"|"light"} tema - Tema que debe activarse.
 * @returns {void} Actualiza el DOM y emite un evento de cambio.
 */
export function aplicarTema(tema) {
  const siguienteTema = tema === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = siguienteTema;
  document.querySelectorAll("[data-theme-toggle]").forEach(boton => {
    const temaDestino = siguienteTema === "dark" ? "claro" : "oscuro";
    const etiqueta = traducirTexto(`Cambiar a tema ${temaDestino}`);
    const icono = boton.querySelector("[data-theme-icon]");

    boton.setAttribute("aria-label", etiqueta);
    boton.setAttribute("aria-pressed", String(siguienteTema === "light"));
    boton.title = etiqueta;
    if (icono) icono.textContent = siguienteTema === "dark" ? "☾" : "☀";
  });

  const colorTema = siguienteTema === "dark" ? "#0B0B0D" : "#F8F8FA";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colorTema);
  document.dispatchEvent(new CustomEvent("portfolio-theme-change", {
    detail: { theme: siguienteTema }
  }));
}

/**
 * Inicializa el tema activo y registra el manejador del selector.
 * @returns {void} Configura el tema y escucha clics del usuario.
 */
export function inicializarTema() {
  const temaInicial = document.documentElement.dataset.theme;
  aplicarTema(temaInicial === "light" || temaInicial === "dark" ? temaInicial : obtenerTemaGuardado());

  document.addEventListener("click", event => {
    if (!(event.target instanceof Element)) return;
    const boton = event.target.closest("[data-theme-toggle]");
    if (!boton) return;

    const siguienteTema = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    aplicarTema(siguienteTema);
    guardarTema(siguienteTema);
  });
}
