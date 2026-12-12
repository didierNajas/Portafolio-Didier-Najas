/** fetch.js: Centraliza solicitudes HTTP con límite de espera y manejo de cancelación */

const TIEMPO_LIMITE_SOLICITUD_MS = 10000;

/**
 * Ejecuta una solicitud de red con un límite temporal de diez segundos.
 * @param {RequestInfo|URL} recurso - URL o recurso que se solicitará.
 * @returns {Promise<Response>} Respuesta obtenida antes de agotar el tiempo.
 * @throws {Error} Informa timeout o errores de red según corresponda.
 */
export async function fetchConTiempoLimite(recurso) {
  const controlador = new AbortController();
  const temporizador = window.setTimeout(
    () => controlador.abort(),
    TIEMPO_LIMITE_SOLICITUD_MS
  );

  try {
    return await fetch(recurso, { signal: controlador.signal });
  } catch (error) {
    if (controlador.signal.aborted) {
      throw new Error(`La solicitud a ${recurso} superó el límite de tiempo.`, { cause: error });
    }
    throw error;
  } finally {
    window.clearTimeout(temporizador);
  }
}
