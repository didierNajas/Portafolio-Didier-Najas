import { obtenerTemaGuardado, guardarTema } from "./storage.js";
import { traducirTexto } from "./language.js";

/** Aplica colores y mantiene accesible el botón que alterna el tema. */
export function aplicarTema(tema) {
  const siguienteTema = tema === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = siguienteTema;
  document.querySelectorAll("[data-theme-toggle]").forEach(boton => {
    const icono = boton.querySelector("[data-theme-icon]");
    const temaDestino = siguienteTema === "dark" ? "claro" : "oscuro";
    const etiqueta = traducirTexto(`Cambiar a tema ${temaDestino}`);
    boton.setAttribute("aria-label", etiqueta);
    boton.title = etiqueta;
    if (icono) icono.textContent = siguienteTema === "dark" ? "☼" : "◐";
  });
  document.dispatchEvent(new CustomEvent("portfolio-theme-change", { detail: { theme: siguienteTema } }));
}

export function inicializarTema() {
  aplicarTema(document.documentElement.dataset.theme || obtenerTemaGuardado());
  document.addEventListener("click", event => {
    const boton = event.target.closest("[data-theme-toggle]");
    if (!boton) return;
    const siguienteTema = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    aplicarTema(siguienteTema);
    guardarTema(siguienteTema);
  });
}
