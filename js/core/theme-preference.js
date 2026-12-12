/** theme-preference.js: Resuelve el tema inicial antes de cargar las hojas de estilo */

function prefersLightTheme() {
  return typeof window.matchMedia === "function"
    && window.matchMedia("(prefers-color-scheme: light)").matches;
}

try {
  const savedTheme = window.localStorage.getItem("portfolio-theme")
    || window.localStorage.getItem("didier.theme");
  document.documentElement.dataset.theme = savedTheme === "light" || savedTheme === "dark"
    ? savedTheme
    : (prefersLightTheme() ? "light" : "dark");
} catch (error) {
  console.error("No se pudo leer la preferencia del tema.", error);
  document.documentElement.dataset.theme = prefersLightTheme() ? "light" : "dark";
}
