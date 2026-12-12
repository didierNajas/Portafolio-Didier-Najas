/** dashboard.js: Muestra datos demostrativos y gráficos locales del panel */

import { cargarProductos } from "../services/catalog-service.js";
import { escaparHtml, formatearPrecio } from "../core/dom.js";
import { obtenerCampoBilingue, obtenerIdioma, traducirTexto } from "../core/language.js";

const ACTIVIDAD_DEMO = {
  month: [3, 5, 4, 8, 6, 9, 7],
  previous: [2, 4, 3, 6, 5, 7, 4]
};

function opcionesDeGráfico() {
  const estilos = getComputedStyle(document.documentElement);
  const colorTexto = estilos.getPropertyValue("--text-secondary").trim();
  const colorCuadrícula = estilos.getPropertyValue("--border").trim();
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: colorTexto, boxWidth: 9, usePointStyle: true, font: { family: "Verdana", size: 10 } } } },
    scales: {
      x: { ticks: { color: colorTexto, font: { family: "Verdana", size: 9 } }, grid: { color: colorCuadrícula } },
      y: { beginAtZero: true, ticks: { color: colorTexto, precision: 0, font: { family: "Verdana", size: 9 } }, grid: { color: colorCuadrícula } }
    }
  };
}

/**
 * Presenta cifras de ejemplo y gráficos sin tratarlos como ventas reales.
 * @returns {Promise<void>} Finaliza después de cargar o mostrar errores del panel.
 * @throws {Error} Los errores de datos se muestran dentro de los marcos gráficos.
 */
export async function iniciarPanelDemostrativo() {
  if (document.body.dataset.page !== "dashboard") return;
  try {
    const productos = await cargarProductos();
    const cantidadProductos = document.querySelector("[data-dashboard-product-count]");
    const cantidadDestacados = document.querySelector("[data-dashboard-featured-count]");
    const filas = document.querySelector("[data-dashboard-products]");
    const categorías = document.querySelector("[data-dashboard-categories]");

    cantidadProductos.textContent = String(productos.length);
    cantidadDestacados.textContent = String(productos.filter(producto => producto.featured).length);

    const dibujarResumen = () => {
      filas.innerHTML = productos.map(producto => {
        const precio = producto.price === null
          ? traducirTexto("Consultar precio")
          : formatearPrecio(producto.price);
        return `<tr><td>${escaparHtml(obtenerCampoBilingue(producto, "name"))}</td><td>${escaparHtml(obtenerCampoBilingue(producto, "category"))}</td><td>${escaparHtml(precio)}</td><td><span class="table-badge">${escaparHtml(traducirTexto("Publicado · catálogo"))}</span></td></tr>`;
      }).join("");

      const conteoPorCategoría = productos.reduce((conteo, producto) => {
        conteo.set(producto.category, (conteo.get(producto.category) || 0) + 1);
        return conteo;
      }, new Map());
      categorías.innerHTML = [...conteoPorCategoría].map(([categoría, cantidad]) => {
        const producto = productos.find(elemento => elemento.category === categoría);
        return `<div class="dashboard-category"><span>${escaparHtml(obtenerCampoBilingue(producto, "category"))}</span><strong>${cantidad}</strong></div>`;
      }).join("");
    };

    const dibujarGráficos = () => {
      window.dashboardCharts?.forEach(gráfico => gráfico.destroy());
      crearGráficos(productos);
    };

    dibujarResumen();
    dibujarGráficos();
    document.querySelector("[data-dashboard-period]").addEventListener("change", evento => dibujarActividad(evento.target.value));
    document.addEventListener("portfolio-theme-change", dibujarGráficos);
    document.addEventListener("portfolio-language-change", () => {
      dibujarResumen();
      dibujarGráficos();
    });
  } catch (error) {
    console.error("No se pudieron cargar los datos demostrativos del dashboard.", error);
    document.querySelectorAll(".chart-frame").forEach(marco => {
      marco.innerHTML = `<p class="chart-error">${escaparHtml(traducirTexto("No se pudieron cargar los datos del gráfico."))}</p>`;
    });
  }
}

function crearGráficos(productos) {
  if (!window.Chart) {
    document.querySelectorAll(".chart-frame").forEach(marco => {
      marco.innerHTML = `<p class="chart-error">${escaparHtml(traducirTexto("Chart.js no está disponible. Comprueba la conexión e inténtalo otra vez."))}</p>`;
    });
    return;
  }

  const idioma = obtenerIdioma();
  const colores = ["#2563eb", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#64748b"];
  const opcionesCompartidas = opcionesDeGráfico();
  window.dashboardCharts = [];

  const crear = (lienzo, configuración) => {
    const gráfico = new window.Chart(lienzo, configuración);
    window.dashboardCharts.push(gráfico);
    return gráfico;
  };

  window.activityChart = crear(document.querySelector("[data-chart-activity]"), {
    type: "line",
    data: {
      labels: idioma === "en" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] : ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
      datasets: [{
        label: idioma === "en" ? "Sample requests" : "Solicitudes ficticias",
        data: ACTIVIDAD_DEMO.month,
        borderColor: "#60a5fa",
        backgroundColor: "rgba(37,99,235,.16)",
        fill: true,
        tension: .35
      }]
    },
    options: { ...opcionesCompartidas, scales: { ...opcionesCompartidas.scales, y: { ...opcionesCompartidas.scales.y, suggestedMax: 10 } } }
  });

  const nombresCategorías = [...new Set(productos.map(producto => producto.category))];
  crear(document.querySelector("[data-chart-categories]"), {
    type: "doughnut",
    data: {
      labels: nombresCategorías.map(categoría => obtenerCampoBilingue(productos.find(producto => producto.category === categoría), "category")),
      datasets: [{
        data: nombresCategorías.map(categoría => productos.filter(producto => producto.category === categoría).length),
        backgroundColor: colores,
        borderColor: getComputedStyle(document.documentElement).getPropertyValue("--surface").trim(),
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom", labels: { color: opcionesCompartidas.plugins.legend.labels.color, boxWidth: 8, padding: 10, font: { family: "Verdana", size: 9 } } } }
    }
  });

  const destacados = productos.filter(producto => producto.featured);
  crear(document.querySelector("[data-chart-featured]"), {
    type: "bar",
    data: {
      labels: destacados.map(producto => obtenerCampoBilingue(producto, "name")),
      datasets: [{
        label: idioma === "en" ? "Featured (not sales)" : "Marcado destacado (no ventas)",
        data: destacados.map(() => 1),
        backgroundColor: colores.slice(0, destacados.length),
        borderRadius: 5
      }]
    },
    options: { ...opcionesCompartidas, indexAxis: "y", plugins: { ...opcionesCompartidas.plugins, legend: { display: false } }, scales: { x: { ...opcionesCompartidas.scales.x, ticks: { ...opcionesCompartidas.scales.x.ticks, stepSize: 1 } }, y: opcionesCompartidas.scales.y } }
  });

  crear(document.querySelector("[data-chart-periods]"), {
    type: "bar",
    data: {
      labels: idioma === "en" ? ["Sample requests", "Real income"] : ["Solicitudes de muestra", "Ingresos reales"],
      datasets: [
        { label: idioma === "en" ? "Current period (demo)" : "Período actual (demo)", data: [12, 0], backgroundColor: "#2563eb" },
        { label: idioma === "en" ? "Previous period (demo)" : "Período anterior (demo)", data: [8, 0], backgroundColor: "#8b5cf6" }
      ]
    },
    options: { ...opcionesCompartidas, plugins: { ...opcionesCompartidas.plugins, legend: { ...opcionesCompartidas.plugins.legend, display: true } } }
  });
}

function dibujarActividad(periodo) {
  if (!window.activityChart) return;
  window.activityChart.data.datasets[0].data = ACTIVIDAD_DEMO[periodo] || ACTIVIDAD_DEMO.month;
  window.activityChart.update();
}
