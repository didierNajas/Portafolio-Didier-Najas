/** contact-service.js: Construye solicitudes bilingües y enlaces de WhatsApp */

import { obtenerCampoBilingue, obtenerIdioma } from "../core/language.js";

const WHATSAPP_PHONE = "573164516626";

/**
 * Arma un resumen bilingüe para que la persona lo revise antes de enviarlo.
 * @param {{customer:{name:string,email:string,phone:string},cartLines:Array<{product:Object,quantity:number}>,need:string,notes:string,language?:string}} datos - Datos de contacto y servicios seleccionados.
 * @returns {string} Mensaje listo para compartir.
 */
export function crearMensajeCotizacion({ customer, cartLines, need, notes, language = obtenerIdioma() }) {
  const resumenProductos = cartLines.map(({ product, quantity }) => {
    const suffix = quantity > 1
      ? (language === "en" ? ` (requested quantity: ${quantity})` : ` (cantidad solicitada: ${quantity})`)
      : "";
    const precio = language === "en" ? "Ask for a quote" : "Consultar precio";
    return `- ${obtenerCampoBilingue(product, "name")}${suffix} — ${precio}`;
  }).join("\n");
  return [
    language === "en"
      ? "Hello, I would like to request a quote for digital services."
      : "Hola, quiero consultar una cotización de servicios digitales.",
    "",
    language === "en" ? `Name: ${customer.name}` : `Nombre: ${customer.name}`,
    language === "en" ? `Email: ${customer.email}` : `Correo: ${customer.email}`,
    customer.phone ? (language === "en" ? `Phone: ${customer.phone}` : `Teléfono: ${customer.phone}`) : "",
    "",
    language === "en" ? "Selected services:" : "Servicios seleccionados:",
    resumenProductos,
    "",
    language === "en" ? `Need: ${need}` : `Necesidad: ${need}`,
    notes ? (language === "en" ? `Notes: ${notes}` : `Observaciones: ${notes}`) : ""
  ].filter(Boolean).join("\n");
}

/**
 * Construye un enlace de WhatsApp con el mensaje codificado.
 * @param {string} mensaje - Texto de la solicitud de cotización.
 * @returns {string} URL completa de WhatsApp.
 */
export function crearUrlWhatsApp(mensaje) {
  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(mensaje)}`;
}
