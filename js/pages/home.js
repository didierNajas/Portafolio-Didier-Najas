/** home.js: Inicializa los proyectos destacados de la portada */

import { cargarProyectos } from "../services/catalog-service.js";
import { crearTarjetaProyecto } from "../components/project-card.js";
import { mostrarMensaje } from "../core/dom.js";

/**
 * Carga y vuelve a dibujar los proyectos destacados al cambiar el idioma.
 * @returns {Promise<void>} Finaliza después de dibujar o mostrar un error.
 * @throws {Error} Los errores de carga se capturan y muestran en la interfaz.
 */
export async function iniciarPaginaInicio() {
  const cuadrícula = document.querySelector("[data-home-projects]");
  const mensaje = document.querySelector("[data-projects-message]");
  if (!cuadrícula) return;
  try {
    const proyectos = await cargarProyectos();
    const seleccionados = ["historias-cafe", "veterinaria", "aerolinea", "historias-cafe-api"]
      .map(id => proyectos.find(proyecto => proyecto.id === id))
      .filter(Boolean);
    const dibujarProyectos = () => {
      cuadrícula.innerHTML = seleccionados.map(crearTarjetaProyecto).join("");
    };
    dibujarProyectos();
    document.addEventListener("portfolio-language-change", dibujarProyectos);
    if (mensaje) mensaje.hidden = true;
  } catch (error) {
    console.error("No se pudieron cargar los proyectos destacados.", error);
    mostrarMensaje(mensaje, "No se pudieron cargar los proyectos. Revisa la conexión y vuelve a intentar.", true);
  }
}
