/** cart-service.js: Gestiona persistencia, cantidades y totales de la selección */

import { claveCarrito, leerJsonLocal, guardarJsonLocal } from "../core/storage.js";

function validarCarrito(carrito) {
  if (!Array.isArray(carrito)) throw new Error("El carrito guardado tiene un formato inválido.");
  return carrito.map(articulo => {
    if (!articulo || typeof articulo.id !== "string" || !Number.isInteger(articulo.quantity) || articulo.quantity < 1 || articulo.quantity > 99) {
      throw new Error("El carrito contiene un elemento inválido. Elimínalo antes de continuar.");
    }
    return { id: articulo.id, quantity: articulo.quantity };
  });
}

/**
 * Lee y valida el carrito almacenado en el navegador.
 * @returns {Array<{id:string, quantity:number}>} Selección válida.
 * @throws {Error} Informa datos locales inválidos.
 */
export function leerCarrito() {
  return validarCarrito(leerJsonLocal(claveCarrito, []));
}

function guardarCarrito(carrito) {
  guardarJsonLocal(claveCarrito, validarCarrito(carrito));
  document.dispatchEvent(new CustomEvent("portfolio-cart-change"));
  return carrito;
}

/**
 * Agrega un producto o incrementa su cantidad hasta el máximo permitido.
 * @param {string} idProducto - Identificador del servicio.
 * @returns {Array<{id:string, quantity:number}>} Carrito actualizado.
 */
export function agregarAlCarrito(idProducto) {
  const carrito = leerCarrito();
  const existente = carrito.find(articulo => articulo.id === idProducto);
  if (existente) {
    existente.quantity = Math.min(existente.quantity + 1, 99);
  } else {
    carrito.push({ id: idProducto, quantity: 1 });
  }
  return guardarCarrito(carrito);
}

/**
 * Cambia la cantidad solicitada de un servicio existente.
 * @param {string} idProducto - Identificador del servicio.
 * @param {number} cantidad - Nueva cantidad entre 1 y 99.
 * @returns {Array<{id:string, quantity:number}>} Carrito actualizado.
 * @throws {Error} Informa cantidades fuera de rango o elementos inexistentes.
 */
export function actualizarCantidadCarrito(idProducto, cantidad) {
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 99) {
    throw new Error("La cantidad debe estar entre 1 y 99.");
  }
  const carrito = leerCarrito();
  const articulo = carrito.find(elemento => elemento.id === idProducto);
  if (!articulo) throw new Error("El servicio ya no está en la selección.");
  articulo.quantity = cantidad;
  return guardarCarrito(carrito);
}

/**
 * Elimina un servicio de la selección persistida.
 * @param {string} idProducto - Identificador del servicio.
 * @returns {Array<{id:string, quantity:number}>} Carrito actualizado.
 */
export function eliminarDelCarrito(idProducto) {
  return guardarCarrito(leerCarrito().filter(articulo => articulo.id !== idProducto));
}

/**
 * Vacía completamente la selección persistida.
 * @returns {Array<{id:string, quantity:number}>} Carrito vacío.
 */
export function vaciarCarrito() {
  return guardarCarrito([]);
}

/**
 * Cuenta la suma de cantidades solicitadas en el carrito.
 * @returns {number} Total de unidades seleccionadas.
 */
export function contarArticulosCarrito() {
  return leerCarrito().reduce((total, articulo) => total + articulo.quantity, 0);
}

/**
 * Calcula disponibilidad y subtotal de una selección conocida.
 * @param {Array<Object>} productos - Catálogo completo cargado.
 * @param {Array<{id:string, quantity:number}>} carrito - Selección a calcular.
 * @returns {{subtotalConfigurado:number, tieneElementosSinPrecio:boolean, cantidadArticulos:number, idsDesconocidos:string[]}} Resumen de la selección.
 */
export function calcularCarrito(productos, carrito) {
  const porId = new Map(productos.map(producto => [producto.id, producto]));
  return carrito.reduce((resumen, articulo) => {
    const producto = porId.get(articulo.id);
    if (!producto) {
      resumen.idsDesconocidos.push(articulo.id);
      return resumen;
    }
    if (typeof producto.price === "number" && Number.isFinite(producto.price) && producto.price >= 0) {
      resumen.subtotalConfigurado += producto.price * articulo.quantity;
    } else {
      resumen.tieneElementosSinPrecio = true;
    }
    resumen.cantidadArticulos += articulo.quantity;
    return resumen;
  }, { subtotalConfigurado: 0, tieneElementosSinPrecio: false, cantidadArticulos: 0, idsDesconocidos: [] });
}
