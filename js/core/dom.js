import { traducirTexto } from "./language.js";

export function escaparHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

export function crearRutaLocal(path) {
  return new URL(path, document.baseURI).href;
}

export function formatearPrecio(price) {
  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) return "Consultar precio";
  const locale = document.documentElement.lang === "en" ? "en-CO" : "es-CO";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  }).format(price);
}

export function mostrarMensaje(element, message, isError = false) {
  if (!element) return;
  element.textContent = traducirTexto(message);
  element.hidden = false;
  element.classList.toggle("message-error", isError);
}
