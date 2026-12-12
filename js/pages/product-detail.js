/** product-detail.js: Presenta el detalle y los servicios relacionados */

import { cargarProductos } from "../services/catalog-service.js";
import { agregarAlCarrito } from "../services/cart-service.js";
import { actualizarInsigniaCarrito } from "../core/layout.js";
import { escaparHtml, formatearPrecio, crearRutaLocal, mostrarMensaje } from "../core/dom.js";
import { crearTarjetaProducto } from "../components/product-card.js";
import { obtenerCampoBilingue, traducirTexto } from "../core/language.js";

/**
 * Carga el servicio indicado por la URL y registra sus acciones.
 * @returns {Promise<void>} Finaliza después de dibujar el detalle o mostrar un error.
 * @throws {Error} Los errores de carga se muestran en la interfaz.
 */
export async function iniciarDetalleProducto() {
  const detalle = document.querySelector("[data-product-detail]");
  if (!detalle) return;
  const relacionados = document.querySelector("[data-related-products]");

  try {
    const productos = await cargarProductos();
    const idProducto = new URLSearchParams(location.search).get("id");
    const producto = productos.find(elemento => elemento.id === idProducto);
    if (!producto) {
      mostrarMensaje(detalle, "No encontramos ese servicio. Regresa al catálogo para explorar las opciones disponibles.", true);
      return;
    }

    const dibujarDetalle = () => {
      const caracteristicas = obtenerCampoBilingue(producto, "features");
      const funcionalidades = obtenerCampoBilingue(producto, "functionalities");
      const tecnologias = producto.technologies.map(tecnologia => `<span>${escaparHtml(tecnologia)}</span>`).join("");
      const listaCaracteristicas = caracteristicas.length
        ? `<ul>${caracteristicas.map(caracteristica => `<li>${escaparHtml(caracteristica)}</li>`).join("")}</ul>`
        : `<p>${escaparHtml(traducirTexto("El alcance y las funcionalidades se definen contigo durante la cotización."))}</p>`;
      const listaFuncionalidades = funcionalidades.length
        ? `<ul>${funcionalidades.map(funcionalidad => `<li>${escaparHtml(funcionalidad)}</li>`).join("")}</ul>`
        : `<p>${escaparHtml(traducirTexto("Se acuerdan según las necesidades del negocio; no hay una lista de funcionalidades predefinida."))}</p>`;
      const precio = producto.price === null
        ? traducirTexto("Consultar precio")
        : formatearPrecio(producto.price);
      const tiempo = producto.developmentTime || (document.documentElement.lang === "en"
        ? "To be defined in the quote"
        : "Por definir en cotización");

      detalle.innerHTML = `
        <div class="detail-layout">
          <div class="detail-art"><img src="${escaparHtml(crearRutaLocal(producto.image))}" alt="${escaparHtml(`${traducirTexto("Ilustración:")} ${obtenerCampoBilingue(producto, "name")}`)}" decoding="async"></div>
          <div class="detail-copy">
            <p class="eyebrow">${escaparHtml(obtenerCampoBilingue(producto, "category"))}</p>
            <h1>${escaparHtml(obtenerCampoBilingue(producto, "name"))}<span class="heading-period">.</span></h1>
            <p>${escaparHtml(obtenerCampoBilingue(producto, "description"))}</p>
            <div class="detail-price"><span>${escaparHtml(traducirTexto("Precio del servicio"))}</span><strong>${escaparHtml(precio)}</strong></div>
            <div class="detail-facts">
              <div class="detail-fact"><span>${escaparHtml(traducirTexto("Tipo"))}</span><strong>${escaparHtml(obtenerCampoBilingue(producto, "type"))}</strong></div>
              <div class="detail-fact"><span>${escaparHtml(traducirTexto("Disponibilidad"))}</span><strong>${escaparHtml(obtenerCampoBilingue(producto, "availability"))}</strong></div>
              <div class="detail-fact"><span>${escaparHtml(traducirTexto("Tiempo estimado"))}</span><strong>${escaparHtml(tiempo)}</strong></div>
              <div class="detail-fact"><span>${escaparHtml(traducirTexto("Pago"))}</span><strong>${escaparHtml(traducirTexto("No disponible en este sitio"))}</strong></div>
            </div>
            <h2>${escaparHtml(traducirTexto("Características"))}</h2>${listaCaracteristicas}
            <h2>${escaparHtml(traducirTexto("Funcionalidades"))}</h2>${listaFuncionalidades}
            <h2>${escaparHtml(traducirTexto("Tecnologías de referencia"))}</h2>
            <div class="detail-tech">${tecnologias}</div>
            <p class="detail-disclaimer">${escaparHtml(traducirTexto("La lista tecnológica es orientativa; el alcance concreto se define antes de cotizar."))}</p>
            <div class="detail-actions">
              <button class="button button-primary" type="button" data-add-product="${escaparHtml(producto.id)}">${escaparHtml(traducirTexto("Agregar a solicitud"))}</button>
              ${producto.demo ? `<a class="button button-secondary" href="${escaparHtml(producto.demo)}" target="_blank" rel="noopener noreferrer" aria-label="${escaparHtml(`${traducirTexto("Ver referencia")}: ${obtenerCampoBilingue(producto, "name")}; ${traducirTexto("abre en una pestaña nueva")}`)}">${escaparHtml(traducirTexto("Ver referencia"))} ↗</a>` : ""}
            </div>
            <p class="form-feedback" data-detail-feedback role="status" aria-live="polite"></p>
          </div>
        </div>`;
      if (relacionados) {
        relacionados.innerHTML = productos
          .filter(elemento => elemento.id !== producto.id)
          .slice(0, 3)
          .map(crearTarjetaProducto)
          .join("");
      }
    };

    detalle.addEventListener("click", event => {
      const boton = event.target.closest("[data-add-product]");
      if (!boton) return;
      try {
        agregarAlCarrito(producto.id);
        actualizarInsigniaCarrito();
        document.querySelector("[data-detail-feedback]").textContent = traducirTexto("Añadido a tu solicitud. No se realizará ningún pago.");
      } catch (error) {
        console.error("No se pudo agregar el servicio.", error);
        document.querySelector("[data-detail-feedback]").textContent = traducirTexto("No se pudo agregar el servicio. Inténtalo de nuevo.");
      }
    });
    relacionados?.addEventListener("click", event => {
      const boton = event.target.closest("[data-add-product]");
      if (!boton) return;
      try {
        agregarAlCarrito(boton.dataset.addProduct);
        actualizarInsigniaCarrito();
        boton.textContent = traducirTexto("Agregado ✓");
      } catch (error) {
        console.error("No se pudo agregar el servicio relacionado.", error);
        boton.textContent = traducirTexto("Error al agregar");
      }
    });
    document.addEventListener("portfolio-language-change", dibujarDetalle);
    dibujarDetalle();
  } catch (error) {
    console.error("No se pudo cargar el detalle del servicio.", error);
    mostrarMensaje(detalle, "No se pudo cargar el detalle del servicio. Vuelve al catálogo e inténtalo de nuevo.", true);
  }
}
