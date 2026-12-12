/** cart-drawer.js: Controla el panel lateral de selección y sus acciones */

import {
  actualizarCantidadCarrito,
  calcularCarrito,
  eliminarDelCarrito,
  leerCarrito,
  vaciarCarrito
} from "../services/cart-service.js";
import { cargarProductos } from "../services/catalog-service.js";
import { crearRutaLocal, escaparHtml, formatearPrecio } from "../core/dom.js";
import { obtenerCampoBilingue, traducirTexto } from "../core/language.js";

/**
 * Construye la fila visual de un servicio disponible.
 * @param {Object} producto - Servicio publicado.
 * @param {number} cantidad - Cantidad seleccionada.
 * @returns {string} Marcado HTML de la fila.
 */
function crearFilaServicio(producto, cantidad) {
  const nombre = obtenerCampoBilingue(producto, "name");
  const precio = producto.price === null
    ? traducirTexto("Consultar precio")
    : formatearPrecio(producto.price);
  const id = escaparHtml(producto.id);

  return `
    <article class="cart-drawer-item">
      <img src="${escaparHtml(crearRutaLocal(producto.image))}" alt="" loading="lazy" decoding="async">
      <div class="cart-drawer-item-info">
        <h3>${escaparHtml(nombre)}</h3>
        <p>${escaparHtml(obtenerCampoBilingue(producto, "category"))}</p>
        <strong>${escaparHtml(precio)}</strong>
      </div>
      <div class="cart-drawer-item-actions">
        <div class="cart-drawer-quantity" aria-label="${escaparHtml(traducirTexto("Cantidad"))}">
          <button type="button" data-cart-decrease="${id}" aria-label="${escaparHtml(traducirTexto("Reducir cantidad"))} ${escaparHtml(nombre)}" ${cantidad <= 1 ? "disabled" : ""}>−</button>
          <output>${cantidad}</output>
          <button type="button" data-cart-increase="${id}" aria-label="${escaparHtml(traducirTexto("Aumentar cantidad"))} ${escaparHtml(nombre)}">+</button>
        </div>
        <button class="remove-item" type="button" data-cart-remove="${id}" aria-label="${escaparHtml(traducirTexto("Eliminar"))} ${escaparHtml(nombre)}">${escaparHtml(traducirTexto("Eliminar"))}</button>
      </div>
    </article>`;
}

function crearFilaNoDisponible(id) {
  const idSeguro = escaparHtml(id);
  return `
    <article class="cart-drawer-item cart-drawer-item-unavailable">
      <span class="cart-drawer-unavailable-icon" aria-hidden="true">!</span>
      <div class="cart-drawer-item-info">
        <h3>${escaparHtml(traducirTexto("Servicio no disponible"))}</h3>
        <p>${escaparHtml(traducirTexto("Este servicio ya no está disponible."))}</p>
      </div>
      <button class="remove-item" type="button" data-cart-remove="${idSeguro}" aria-label="${escaparHtml(traducirTexto("Eliminar servicio no disponible"))}">${escaparHtml(traducirTexto("Eliminar"))}</button>
    </article>`;
}

/**
 * Actualiza filas, subtotal, estado y contador del panel lateral.
 * @param {Array<Object>} productos - Catálogo completo.
 * @param {HTMLElement} elementos - Contenedor de líneas.
 * @param {HTMLElement} resumen - Contenedor de totales.
 * @param {HTMLElement} contador - Elemento de cantidad.
 * @param {HTMLElement} estado - Elemento de mensajes.
 * @returns {void} Modifica el DOM del carrito.
 */
function dibujarCarrito(productos, elementos, resumen, contador, estado) {
  let carrito;
  try {
    carrito = leerCarrito();
  } catch (error) {
    console.error("No se pudo leer el carrito guardado.", error);
    estado.textContent = traducirTexto("No se pudo leer el carrito guardado.");
    estado.classList.add("message-error");
    elementos.replaceChildren();
    resumen.hidden = true;
    contador.textContent = "0";
    return;
  }

  estado.textContent = "";
  estado.classList.remove("message-error");
  const totalArticulos = carrito.reduce((total, articulo) => total + articulo.quantity, 0);
  const etiquetaCantidad = totalArticulos === 1
    ? traducirTexto("servicio seleccionado")
    : traducirTexto("servicios seleccionados");
  contador.textContent = `${totalArticulos} ${etiquetaCantidad}`;

  if (!carrito.length) {
    elementos.innerHTML = `
      <div class="cart-drawer-empty-state">
        <span aria-hidden="true">▱</span>
        <h3>${escaparHtml(traducirTexto("No hay servicios seleccionados."))}</h3>
        <p>${escaparHtml(traducirTexto("Explora el catálogo para añadir soluciones."))}</p>
        <a class="button button-secondary" href="pages/catalog.html">${escaparHtml(traducirTexto("Explorar catálogo"))}</a>
      </div>`;
    resumen.hidden = true;
    return;
  }

  const productoPorId = new Map(productos.map(producto => [producto.id, producto]));
  const disponibles = carrito.filter(articulo => productoPorId.has(articulo.id));
  const noDisponibles = carrito.filter(articulo => !productoPorId.has(articulo.id));
  const htmlDisponibles = disponibles.map(articulo =>
    crearFilaServicio(productoPorId.get(articulo.id), articulo.quantity)
  );
  const htmlNoDisponibles = noDisponibles.map(articulo => crearFilaNoDisponible(articulo.id));

  elementos.innerHTML = [...htmlDisponibles, ...htmlNoDisponibles].join("");
  const totales = calcularCarrito(productos, disponibles);
  const faltaCotizar = noDisponibles.length > 0 || totales.tieneElementosSinPrecio;
  resumen.querySelector("[data-cart-drawer-total]").textContent = faltaCotizar
    ? traducirTexto("Consultar precio")
    : formatearPrecio(totales.subtotalConfigurado);
  resumen.hidden = false;
}

/**
 * Inicializa el diálogo lateral y maneja apertura, cambios y cierre.
 * @returns {void} Instala los manejadores del panel.
 */
export function iniciarCarritoLateral() {
  const activar = document.querySelector("[data-cart-drawer-open]");
  const diálogo = document.querySelector("[data-cart-drawer]");
  if (!activar || !(diálogo instanceof HTMLDialogElement)) return;

  const cerrar = diálogo.querySelector("[data-cart-drawer-close]");
  const elementos = diálogo.querySelector("[data-cart-drawer-items]");
  const resumen = diálogo.querySelector("[data-cart-drawer-summary]");
  const contador = diálogo.querySelector("[data-cart-drawer-count]");
  const estado = diálogo.querySelector("[data-cart-drawer-status]");
  let productosCargados;
  let promesaProductos;

  const actualizar = () => {
    if (!productosCargados) return;
    dibujarCarrito(productosCargados, elementos, resumen, contador, estado);
  };

  const actualizarEtiquetaActivador = () => {
    const etiqueta = traducirTexto(diálogo.open ? "Cerrar carrito" : "Abrir carrito");
    activar.setAttribute("aria-label", etiqueta);
    activar.title = etiqueta;
    activar.setAttribute("aria-expanded", String(diálogo.open));
  };

  const cargarYMostrar = async () => {
    estado.textContent = "";
    estado.classList.remove("message-error");
    elementos.innerHTML = `<p class="load-message">${escaparHtml(traducirTexto("Cargando carrito…"))}</p>`;
    try {
      if (!promesaProductos) {
        promesaProductos = cargarProductos().catch(error => {
          promesaProductos = undefined;
          throw error;
        });
      }
      productosCargados = await promesaProductos;
      actualizar();
    } catch (error) {
      console.error("No se pudo cargar el catálogo para el carrito lateral.", error);
      estado.textContent = traducirTexto("No se pudo cargar el catálogo de servicios.");
      estado.classList.add("message-error");
      elementos.replaceChildren();
      resumen.hidden = true;
    }
  };

  activar.addEventListener("click", async () => {
    if (!diálogo.open) diálogo.showModal();
    actualizarEtiquetaActivador();
    document.body.classList.add("cart-drawer-open");
    cerrar.focus();
    await cargarYMostrar();
  });

  cerrar.addEventListener("click", () => diálogo.close());
  diálogo.addEventListener("keydown", evento => {
    if (evento.key !== "Escape") return;
    evento.preventDefault();
    diálogo.close();
  });
  diálogo.addEventListener("click", evento => {
    if (evento.target === diálogo) diálogo.close();

    const boton = evento.target.closest("[data-cart-increase], [data-cart-decrease], [data-cart-remove], [data-cart-drawer-empty]");
    if (!boton) return;

    try {
      if (boton.matches("[data-cart-drawer-empty]")) {
        vaciarCarrito();
      } else if (boton.matches("[data-cart-remove]")) {
        eliminarDelCarrito(boton.dataset.cartRemove);
      } else {
        const idProducto = boton.dataset.cartIncrease || boton.dataset.cartDecrease;
        const articulo = leerCarrito().find(elemento => elemento.id === idProducto);
        if (!articulo) throw new Error("El servicio ya no está en la selección.");
        const cambio = boton.matches("[data-cart-increase]") ? 1 : -1;
        if (articulo.quantity + cambio >= 1) {
          actualizarCantidadCarrito(idProducto, articulo.quantity + cambio);
        }
      }
    } catch (error) {
      console.error("No se pudo actualizar el carrito lateral.", error);
      estado.textContent = traducirTexto(error.message);
      estado.classList.add("message-error");
    }
  });

  diálogo.addEventListener("close", () => {
    actualizarEtiquetaActivador();
    document.body.classList.remove("cart-drawer-open");
  });
  document.addEventListener("portfolio-cart-change", actualizar);
  document.addEventListener("portfolio-language-change", () => {
    actualizar();
    actualizarEtiquetaActivador();
  });
}
