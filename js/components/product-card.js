/** product-card.js: Renderiza tarjetas bilingües de servicios del catálogo */

import { escaparHtml, formatearPrecio } from "../core/dom.js";
import { obtenerCampoBilingue, traducirTexto } from "../core/language.js";
import { crearImagenTarjeta } from "./card-media.js";

/**
 * Crea una ficha de catálogo para el idioma activo.
 * @param {Object} producto - Registro completo del servicio.
 * @returns {string} Marcado HTML de la tarjeta.
 */
export function crearTarjetaProducto(producto) {
  const enlaceDetalle = `pages/product-detail.html?id=${encodeURIComponent(producto.id)}`;
  const nombre = obtenerCampoBilingue(producto, "name");
  const imagen = crearImagenTarjeta({
    imagen: producto.image,
    animacion: producto.animatedImage,
    textoAlternativo: `${traducirTexto("Ilustración:")} ${nombre}`,
    nombre
  });
  const tecnologias = producto.technologies.slice(0, 3).map(tecnologia => `<span>${escaparHtml(tecnologia)}</span>`).join("");
  return `
    <article class="product-card">
      <div class="product-art">
        ${imagen}
        ${producto.featured ? `<span class="product-featured">${escaparHtml(traducirTexto("Destacado"))}</span>` : ""}
      </div>
      <div class="product-info">
        <p class="product-category">${escaparHtml(obtenerCampoBilingue(producto, "category"))}</p>
        <h2><a href="${enlaceDetalle}">${escaparHtml(obtenerCampoBilingue(producto, "name"))}</a></h2>
        <p>${escaparHtml(obtenerCampoBilingue(producto, "description"))}</p>
        <div class="product-meta">${tecnologias}</div>
        <div class="product-price"><span>${escaparHtml(traducirTexto("Precio"))}</span><strong>${escaparHtml(producto.price === null ? traducirTexto("Consultar precio") : formatearPrecio(producto.price))}</strong></div>
        <div class="product-card-actions">
          <a class="button button-secondary" href="${enlaceDetalle}">${escaparHtml(traducirTexto("Ver detalle"))}</a>
          <button class="button button-primary" type="button" data-add-product="${escaparHtml(producto.id)}">${escaparHtml(traducirTexto("Agregar"))}</button>
        </div>
      </div>
    </article>`;
}
