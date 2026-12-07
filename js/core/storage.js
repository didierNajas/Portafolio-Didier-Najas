const CLAVE_TEMA = "didier.theme";
const CLAVE_CARRITO = "didier.cart.v1";

function obtenerAlmacenamiento() {
  try {
    return window.localStorage;
  } catch (error) {
    console.error("El almacenamiento local no está disponible.", error);
    return null;
  }
}

/** Lee JSON del navegador y entrega un valor inicial si la clave aún no existe. */
export function leerJsonLocal(clave, valorInicial) {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) return valorInicial;
  try {
    const valor = almacenamiento.getItem(clave);
    if (valor === null) return valorInicial;
    return JSON.parse(valor);
  } catch (error) {
    throw new Error(`No se pudo leer el dato local "${clave}".`, { cause: error });
  }
}

/** Guarda datos no sensibles en LocalStorage. */
export function guardarJsonLocal(clave, valor) {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) throw new Error("No se pudo guardar: el almacenamiento local está bloqueado.");
  try {
    almacenamiento.setItem(clave, JSON.stringify(valor));
  } catch (error) {
    throw new Error("No se pudo guardar en el almacenamiento local.", { cause: error });
  }
}

export function obtenerTemaGuardado() {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) return "dark";
  try {
    const tema = almacenamiento.getItem(CLAVE_TEMA);
    return tema === "light" || tema === "dark" ? tema : "dark";
  } catch (error) {
    console.error("No se pudo leer la preferencia de tema.", error);
    return "dark";
  }
}

export function guardarTema(tema) {
  const almacenamiento = obtenerAlmacenamiento();
  if (!almacenamiento) return;
  try {
    almacenamiento.setItem(CLAVE_TEMA, tema);
  } catch (error) {
    console.error("No se pudo guardar la preferencia de tema.", error);
  }
}

export const claveCarrito = CLAVE_CARRITO;
