/** projects.js: Inicializa búsqueda y filtros del listado de proyectos */

import { cargarProyectos } from "../services/catalog-service.js";
import { crearTarjetaProyecto } from "../components/project-card.js";
import { escaparHtml, mostrarMensaje } from "../core/dom.js";
import { obtenerCampoBilingue, obtenerIdioma, traducirTexto } from "../core/language.js";

/**
 * Inicia el listado, filtra proyectos y controla el cambio de idioma.
 * @returns {Promise<void>} Finaliza después de cargar o mostrar un error.
 * @throws {Error} Los errores de carga se muestran sin detener el resto de la aplicación.
 */
export async function iniciarPaginaProyectos() {
  const cuadrícula = document.querySelector("[data-project-list]");
  const mensaje = document.querySelector("[data-project-list-message]");
  if (!cuadrícula) return;

  try {
    const proyectos = await cargarProyectos();
    const búsqueda = document.querySelector("[data-project-search]");
    const filtro = document.querySelector("[data-project-filter]");
    const contador = document.querySelector("[data-project-count]");
    const tecnologías = [...new Set(proyectos.flatMap(proyecto => proyecto.technologies))].sort();
    filtro.insertAdjacentHTML("beforeend", tecnologías.map(tecnología =>
      `<option value="${escaparHtml(tecnología)}">${escaparHtml(tecnología)}</option>`
    ).join(""));

    const dibujarProyectos = () => {
      const consulta = búsqueda.value.trim().toLocaleLowerCase(obtenerIdioma());
      const tecnologíaElegida = filtro.value;
      const resultados = proyectos.filter(proyecto => {
        const textoBuscable = [
          proyecto.name, proyecto.nameEn, proyecto.description, proyecto.descriptionEn,
          ...proyecto.technologies
        ].filter(Boolean).join(" ").toLocaleLowerCase(obtenerIdioma());
        return textoBuscable.includes(consulta)
          && (tecnologíaElegida === "all" || proyecto.technologies.includes(tecnologíaElegida));
      });

      cuadrícula.innerHTML = resultados.length
        ? resultados.map(crearTarjetaProyecto).join("")
        : `<p class="project-empty">${escaparHtml(traducirTexto("No encontramos proyectos para esos filtros."))}</p>`;
      const etiqueta = resultados.length === 1
        ? (obtenerIdioma() === "en" ? "project" : "proyecto")
        : (obtenerIdioma() === "en" ? "projects" : "proyectos");
      contador.textContent = `${resultados.length} ${etiqueta}`;
    };

    búsqueda.addEventListener("input", dibujarProyectos);
    filtro.addEventListener("change", dibujarProyectos);
    document.addEventListener("portfolio-language-change", dibujarProyectos);
    dibujarProyectos();
    if (mensaje) mensaje.hidden = true;
  } catch (error) {
    console.error("No se pudo cargar la lista de proyectos.", error);
    mostrarMensaje(mensaje, "Error al cargar proyectos. Comprueba los datos del portafolio.", true);
  }
}
