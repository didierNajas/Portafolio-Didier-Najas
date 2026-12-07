async function cargarListaJson(ruta) {
  const respuesta = await fetch(new URL(ruta, document.baseURI));
  if (!respuesta.ok) throw new Error(`No se pudo cargar ${ruta} (${respuesta.status}).`);
  const datos = await respuesta.json();
  if (!Array.isArray(datos)) throw new Error(`El archivo ${ruta} no contiene una lista válida.`);
  return datos;
}

/** Los servicios separan los datos JSON de la presentación de las páginas. */
export function cargarProductos() {
  return cargarListaJson("data/products.json");
}

export function cargarProyectos() {
  return cargarListaJson("data/projects.json");
}
