/** catalog.js: Inicializa filtros, orden y acciones del catálogo de servicios */

import { cargarProductos } from "../services/catalog-service.js";
import { crearTarjetaProducto } from "../components/product-card.js";
import { agregarAlCarrito } from "../services/cart-service.js";
import { actualizarInsigniaCarrito } from "../core/layout.js";
import { escaparHtml, mostrarMensaje } from "../core/dom.js";
import { obtenerCampoBilingue, obtenerIdioma, traducirTexto } from "../core/language.js";

/**
 * Inicializa búsqueda, categorías, orden y botones de agregar al carrito.
 * @returns {Promise<void>} Finaliza después de cargar o mostrar un error.
 * @throws {Error} Los errores de carga se muestran en la interfaz.
 */
export async function iniciarPaginaCatalogo() {
  const cuadrícula = document.querySelector("[data-product-grid]");
  const mensaje = document.querySelector("[data-catalog-message]");
  if (!cuadrícula) return;

  try {
    const productos = await cargarProductos();
    const búsqueda = document.querySelector("[data-catalog-search]");
    const categoría = document.querySelector("[data-category-filter]");
    const orden = document.querySelector("[data-sort-order]");
    const contador = document.querySelector("[data-result-count]");
    const limpiar = document.querySelector("[data-clear-filters]");
    const categorías = [...new Set(productos.map(producto => producto.category))]
      .sort((a, b) => a.localeCompare(b, "es"));

    const dibujarCategorías = () => {
      const selección = categoría.value;
      categoría.innerHTML = `<option value="all">${escaparHtml(traducirTexto("Todas las categorías"))}</option>`;
      categoría.insertAdjacentHTML("beforeend", categorías.map(nombre => {
        const producto = productos.find(elemento => elemento.category === nombre);
        return `<option value="${escaparHtml(nombre)}">${escaparHtml(obtenerCampoBilingue(producto, "category"))}</option>`;
      }).join(""));
      categoría.value = selección || "all";
    };

    const dibujarProductos = () => {
      const consulta = búsqueda.value.trim().toLocaleLowerCase(obtenerIdioma());
      let resultados = productos.filter(producto => {
        const textoBuscable = [
          producto.name, producto.nameEn, producto.category, producto.categoryEn,
          producto.description, producto.descriptionEn, ...producto.technologies
        ].filter(Boolean).join(" ").toLocaleLowerCase(obtenerIdioma());
        return textoBuscable.includes(consulta) && (categoría.value === "all" || producto.category === categoría.value);
      });

      if (orden.value === "price") {
        resultados = [...resultados].sort((a, b) => {
          if (a.price === null && b.price !== null) return 1;
          if (b.price === null && a.price !== null) return -1;
          return (a.price ?? 0) - (b.price ?? 0)
            || obtenerCampoBilingue(a, "name").localeCompare(obtenerCampoBilingue(b, "name"), obtenerIdioma());
        });
      } else {
        resultados = [...resultados].sort((a, b) =>
          obtenerCampoBilingue(a, "name").localeCompare(obtenerCampoBilingue(b, "name"), obtenerIdioma()));
      }

      cuadrícula.innerHTML = resultados.length
        ? resultados.map(crearTarjetaProducto).join("")
        : `<p class="no-results">${escaparHtml(traducirTexto("No hay servicios que coincidan. Prueba otra búsqueda o categoría."))}</p>`;
      const etiqueta = resultados.length === 1
        ? (obtenerIdioma() === "en" ? "service" : "servicio")
        : (obtenerIdioma() === "en" ? "services" : "servicios");
      contador.textContent = `${resultados.length} ${etiqueta}`;
    };

    dibujarCategorías();
    dibujarProductos();
    búsqueda.addEventListener("input", dibujarProductos);
    categoría.addEventListener("change", dibujarProductos);
    orden.addEventListener("change", dibujarProductos);
    limpiar.addEventListener("click", () => {
      búsqueda.value = "";
      categoría.value = "all";
      orden.value = "name";
      dibujarProductos();
      búsqueda.focus();
    });

    cuadrícula.addEventListener("click", evento => {
      const botón = evento.target.closest("[data-add-product]");
      if (!botón) return;
      try {
        agregarAlCarrito(botón.dataset.addProduct);
        actualizarInsigniaCarrito();
        const etiquetaOriginal = traducirTexto("Agregar");
        botón.textContent = traducirTexto("Agregado ✓");
        botón.setAttribute("aria-label", `${botón.closest(".product-card").querySelector("h2").textContent} ${obtenerIdioma() === "en" ? "added to request" : "agregado a la solicitud"}`);
        window.setTimeout(() => {
          botón.textContent = etiquetaOriginal;
          botón.removeAttribute("aria-label");
        }, 1400);
      } catch (error) {
        console.error("No se pudo agregar el servicio.", error);
        botón.textContent = traducirTexto("Error al agregar");
      }
    });

    document.addEventListener("portfolio-language-change", () => {
      dibujarCategorías();
      dibujarProductos();
    });
    if (mensaje) mensaje.hidden = true;
  } catch (error) {
    console.error("No se pudo cargar el catálogo.", error);
    mostrarMensaje(mensaje, "No se pudo cargar el catálogo. Vuelve a intentarlo más tarde.", true);
  }
}
