/** cart.js: Gestiona cantidades y prepara solicitudes de cotización */

import { cargarProductos } from "../services/catalog-service.js";
import {
  calcularCarrito, vaciarCarrito, leerCarrito, eliminarDelCarrito, actualizarCantidadCarrito
} from "../services/cart-service.js";
import { crearMensajeCotizacion, crearUrlWhatsApp } from "../services/contact-service.js";
import { actualizarInsigniaCarrito } from "../core/layout.js";
import { escaparHtml, formatearPrecio, crearRutaLocal } from "../core/dom.js";
import { obtenerCampoBilingue, obtenerIdioma, traducirTexto } from "../core/language.js";

/**
 * Inicializa la vista de selección y el formulario de cotización.
 * @returns {Promise<void>} Finaliza después de dibujar o mostrar un error.
 * @throws {Error} Los errores de carga se muestran en la interfaz.
 */
export async function iniciarPaginaCarrito() {
  const vista = document.querySelector("[data-cart-view]");
  if (!vista) return;
  const líneas = document.querySelector("[data-cart-lines]");
  const estadoVacío = document.querySelector("[data-empty-state]");
  const secciónCotización = document.querySelector("[data-quote-section]");
  const formulario = document.querySelector("[data-quote-form]");
  const respuesta = document.querySelector("[data-quote-feedback]");
  let productos;

  const mostrarPrecio = precio => precio === null ? traducirTexto("Consultar precio") : formatearPrecio(precio);
  const dibujarCarrito = () => {
    let carrito;
    try {
      carrito = leerCarrito();
    } catch (error) {
      console.error("No se pudo leer el carrito guardado.", error);
      líneas.innerHTML = `<p class="load-message message-error">${escaparHtml(traducirTexto(error.message))}</p>`;
      return;
    }

    const productoPorId = new Map(productos.map(producto => [producto.id, producto]));
    const resumen = calcularCarrito(productos, carrito);
    const artículosConocidos = carrito.filter(articulo => productoPorId.has(articulo.id));
    const artículosDesconocidos = carrito.filter(articulo => !productoPorId.has(articulo.id));

    líneas.innerHTML = artículosConocidos.map(articulo => {
      const producto = productoPorId.get(articulo.id);
      const nombre = obtenerCampoBilingue(producto, "name");
      const categoría = obtenerCampoBilingue(producto, "category");
      const etiquetaCantidad = obtenerIdioma() === "en" ? `Requested quantity for ${nombre}` : `Cantidad solicitada de ${nombre}`;
      const botónBajar = articulo.quantity <= 1 ? " disabled" : "";
      const botónSubir = articulo.quantity >= 99 ? " disabled" : "";
      return `
        <article class="cart-line" data-cart-item="${escaparHtml(articulo.id)}">
          <img src="${escaparHtml(crearRutaLocal(producto.image))}" alt="" loading="lazy">
          <div><h3>${escaparHtml(nombre)}</h3><p>${escaparHtml(categoría)} · ${escaparHtml(mostrarPrecio(producto.price))}</p></div>
          <div class="cart-line-actions">
            <div class="quantity-control" aria-label="${escaparHtml(etiquetaCantidad)}">
              <button type="button" data-quantity="-1" aria-label="${escaparHtml(traducirTexto("Reducir cantidad"))}"${botónBajar}>−</button>
              <input type="number" min="1" max="99" value="${articulo.quantity}" data-quantity-input aria-label="${escaparHtml(traducirTexto("Cantidad"))}">
              <button type="button" data-quantity="1" aria-label="${escaparHtml(traducirTexto("Aumentar cantidad"))}"${botónSubir}>+</button>
            </div>
            <button class="remove-item" type="button" data-remove-item>${escaparHtml(traducirTexto("Eliminar"))}</button>
          </div>
        </article>`;
    }).join("");

    if (artículosDesconocidos.length) {
      const aviso = document.createElement("p");
      aviso.className = "load-message message-error";
      aviso.textContent = traducirTexto("Hay servicios guardados que ya no están publicados. Elimínalos para continuar.");
      líneas.append(aviso);
      artículosDesconocidos.forEach(articulo => {
        const botónEliminar = document.createElement("button");
        botónEliminar.className = "text-button danger-text";
        botónEliminar.type = "button";
        botónEliminar.textContent = `${traducirTexto("Eliminar servicio no disponible")} (${articulo.id})`;
        botónEliminar.addEventListener("click", () => {
          try {
            eliminarDelCarrito(articulo.id);
            dibujarCarrito();
            actualizarInsigniaCarrito();
          } catch (error) {
            console.error("No se pudo quitar el elemento.", error);
          }
        });
        líneas.append(botónEliminar);
      });
    }

    const estáVacío = artículosConocidos.length === 0;
    estadoVacío.hidden = !estáVacío;
    secciónCotización.hidden = estáVacío || artículosDesconocidos.length > 0;
    document.querySelector("[data-cart-items-count]").textContent = String(resumen.cantidadArticulos);
    document.querySelector("[data-cart-subtotal]").textContent = resumen.subtotalConfigurado > 0
      ? formatearPrecio(resumen.subtotalConfigurado)
      : traducirTexto("Consultar precio");

    let total = formatearPrecio(resumen.subtotalConfigurado);
    if (resumen.cantidadArticulos === 0) {
      total = traducirTexto("Consultar precio");
    } else if (resumen.tieneElementosSinPrecio) {
      total = resumen.subtotalConfigurado > 0
        ? `${formatearPrecio(resumen.subtotalConfigurado)} + ${traducirTexto("cotización")}`
        : traducirTexto("Consultar precio");
    }
    document.querySelector("[data-cart-total]").textContent = total;
    actualizarInsigniaCarrito();
  };

  try {
    productos = await cargarProductos();
    vista.addEventListener("click", event => {
      const fila = event.target.closest("[data-cart-item]");
      if (!fila) return;
      const idProducto = fila.dataset.cartItem;
      try {
        if (event.target.closest("[data-remove-item]")) eliminarDelCarrito(idProducto);
        const botónCantidad = event.target.closest("[data-quantity]");
        if (botónCantidad) {
          const articulo = leerCarrito().find(elemento => elemento.id === idProducto);
          if (!articulo) throw new Error("El servicio ya no está en la selección.");
          actualizarCantidadCarrito(idProducto, articulo.quantity + Number(botónCantidad.dataset.quantity));
        }
        dibujarCarrito();
      } catch (error) {
        console.error("No se pudo actualizar la selección.", error);
        respuesta.textContent = traducirTexto(error.message);
      }
    });

    vista.addEventListener("change", event => {
      const campoCantidad = event.target.closest("[data-quantity-input]");
      if (!campoCantidad) return;
      const fila = campoCantidad.closest("[data-cart-item]");
      try {
        actualizarCantidadCarrito(fila.dataset.cartItem, Number(campoCantidad.value));
        dibujarCarrito();
      } catch (error) {
        console.error("Cantidad inválida.", error);
        respuesta.textContent = traducirTexto(error.message);
        dibujarCarrito();
      }
    });

    document.querySelector("[data-empty-cart]").addEventListener("click", () => {
      try {
        vaciarCarrito();
        respuesta.textContent = "";
        dibujarCarrito();
      } catch (error) {
        console.error("No se pudo vaciar la selección.", error);
        respuesta.textContent = traducirTexto("No se pudo vaciar la selección.");
      }
    });

    formulario.addEventListener("submit", evento => {
      evento.preventDefault();
      if (!formulario.reportValidity()) return;
      try {
        const carrito = leerCarrito();
        const productoPorId = new Map(productos.map(producto => [producto.id, producto]));
        const líneasCotizadas = carrito
          .map(articulo => ({ product: productoPorId.get(articulo.id), quantity: articulo.quantity }))
          .filter(línea => línea.product);
        const datosFormulario = new FormData(formulario);
        const url = crearUrlWhatsApp(crearMensajeCotizacion({
          customer: {
            name: String(datosFormulario.get("name") ?? "").trim(),
            email: String(datosFormulario.get("email") ?? "").trim(),
            phone: String(datosFormulario.get("phone") ?? "").trim()
          },
          cartLines: líneasCotizadas,
          need: String(datosFormulario.get("need") ?? "").trim(),
          notes: String(datosFormulario.get("notes") ?? "").trim(),
          language: obtenerIdioma()
        }));
        respuesta.innerHTML = `${escaparHtml(traducirTexto("Revisa y envía la solicitud desde WhatsApp:"))} <a href="${escaparHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escaparHtml(traducirTexto("Abrir solicitud preparada ↗"))}">${escaparHtml(traducirTexto("Abrir solicitud preparada ↗"))}</a>.`;
      } catch (error) {
        console.error("No se pudo preparar la solicitud.", error);
        respuesta.textContent = traducirTexto("No se pudo preparar la solicitud. Revisa tu selección e inténtalo otra vez.");
      }
    });

    document.addEventListener("portfolio-language-change", dibujarCarrito);
    dibujarCarrito();
  } catch (error) {
    console.error("No se pudo iniciar el carrito.", error);
    líneas.innerHTML = `<p class="load-message message-error">${escaparHtml(traducirTexto("No se pudo iniciar el carrito."))}: ${escaparHtml(traducirTexto(error.message))}</p>`;
  }
}
