/** interactions.js: Coordina movimiento, gradientes, revelado y navegación interactiva */

const SELECTORES_ANIMABLES = [
  ".hero-copy", ".visual-frame", ".proof-grid span", ".about-lead", ".education-panel",
  ".experience-note", ".credential-card", ".tech-card", ".solutions-inner > div",
  ".contact-card", ".detail-layout", ".cart-line",
  ".metric-card", ".chart-card"
].join(",");

const elementosObservados = new WeakSet();

/**
 * Cambia entre póster y animación según interacción y preferencias de movimiento.
 * @param {HTMLElement} control - Control multimedia que activa la animación.
 * @param {MediaQueryList} movimientoReducido - Estado actual de preferencia de movimiento.
 * @returns {void} Actualiza la imagen del control.
 */
function actualizarImagenAnimada(control, movimientoReducido) {
  if (control.disabled) return;
  const imagen = control.querySelector("img");
  if (!imagen) return;

  const reproducir = control.dataset.motionSuppressed !== "true"
    && (control.getAttribute("aria-pressed") === "true"
      || (!movimientoReducido.matches
        && (control.dataset.motionHovered === "true" || control.dataset.motionFocused === "true")));
  const ruta = reproducir ? control.dataset.motionSource : control.dataset.motionPoster;
  if (ruta && imagen.getAttribute("src") !== ruta) imagen.src = ruta;
}

/**
 * Registra eventos de puntero y foco para las animaciones de tarjetas.
 * @returns {void} Instala manejadores globales de interacción.
 */
function iniciarMovimientoTarjetas() {
  const punteroConHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

  document.addEventListener("error", evento => {
    const imagen = evento.target;
    if (!(imagen instanceof HTMLImageElement)) return;
    const control = imagen.closest("[data-motion-control]");
    if (!control || imagen.getAttribute("src") !== control.dataset.motionSource) return;

    console.error("No se pudo cargar la animación de una tarjeta.", control.dataset.motionSource);
    control.disabled = true;
    control.setAttribute("aria-label", "Animación no disponible");
    control.setAttribute("aria-pressed", "false");
    imagen.src = control.dataset.motionPoster;
  }, true);

  document.addEventListener("pointermove", evento => {
    if (!punteroConHover.matches || evento.pointerType !== "mouse" || !(evento.target instanceof Element)) return;
    const medio = evento.target.closest(".project-media, .product-art");
    if (!medio) return;
    const límites = medio.getBoundingClientRect();
    medio.style.setProperty("--media-pointer-x", `${evento.clientX - límites.left}px`);
    medio.style.setProperty("--media-pointer-y", `${evento.clientY - límites.top}px`);
  }, { passive: true });

  document.addEventListener("pointerover", evento => {
    if (!punteroConHover.matches || evento.pointerType !== "mouse" || !(evento.target instanceof Element)) return;
    const control = evento.target.closest("[data-motion-control]");
    if (!control || control.contains(evento.relatedTarget)) return;
    control.dataset.motionHovered = "true";
    actualizarImagenAnimada(control, movimientoReducido);
  });

  document.addEventListener("pointerout", evento => {
    if (!(evento.target instanceof Element)) return;
    const control = evento.target.closest("[data-motion-control]");
    if (control && !control.contains(evento.relatedTarget)) {
      control.dataset.motionHovered = "false";
      if (control.getAttribute("aria-pressed") !== "true") delete control.dataset.motionSuppressed;
      actualizarImagenAnimada(control, movimientoReducido);
    }

    const medio = evento.target.closest(".project-media, .product-art");
    if (medio && !medio.contains(evento.relatedTarget)) {
      medio.style.removeProperty("--media-pointer-x");
      medio.style.removeProperty("--media-pointer-y");
    }
  });

  document.addEventListener("focusin", evento => {
    if (!(evento.target instanceof Element)) return;
    const control = evento.target.closest("[data-motion-control]");
    if (!control) return;
    control.dataset.motionFocused = "true";
    actualizarImagenAnimada(control, movimientoReducido);
  });

  document.addEventListener("focusout", evento => {
    if (!(evento.target instanceof Element)) return;
    const control = evento.target.closest("[data-motion-control]");
    if (!control || control.contains(evento.relatedTarget)) return;
    control.dataset.motionFocused = "false";
    if (control.getAttribute("aria-pressed") !== "true") delete control.dataset.motionSuppressed;
    actualizarImagenAnimada(control, movimientoReducido);
  });

  document.addEventListener("click", evento => {
    if (!(evento.target instanceof Element)) return;
    const control = evento.target.closest("[data-motion-control]");
    if (!control) return;
    const fijarAnimación = control.getAttribute("aria-pressed") !== "true";
    control.setAttribute("aria-pressed", String(fijarAnimación));
    if (fijarAnimación) {
      delete control.dataset.motionSuppressed;
    } else {
      control.dataset.motionSuppressed = "true";
    }
    actualizarImagenAnimada(control, movimientoReducido);
  });

  movimientoReducido.addEventListener("change", () => {
    document.querySelectorAll("[data-motion-control]").forEach(control => {
      actualizarImagenAnimada(control, movimientoReducido);
    });
  });
}

/**
 * Activa gradientes que siguen al puntero en superficies compatibles.
 * @returns {void} Instala manejadores según capacidades de entrada.
 */
function iniciarGradientesInteractivos() {
  const superficies = document.querySelectorAll(".solutions-band, .site-header, .site-footer");
  const punteroFino = window.matchMedia("(hover: hover) and (pointer: fine)");
  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  superficies.forEach(superficie => {
    if (!(superficie instanceof HTMLElement)) return;
    const limpiarPuntero = () => {
      superficie.classList.remove("is-gradient-pointer-active");
      superficie.style.removeProperty("--gradient-pointer-x");
      superficie.style.removeProperty("--gradient-pointer-y");
    };

    superficie.addEventListener("pointermove", evento => {
      if (!punteroFino.matches || movimientoReducido.matches || evento.pointerType === "touch") {
        limpiarPuntero();
        return;
      }
      const límites = superficie.getBoundingClientRect();
      superficie.style.setProperty("--gradient-pointer-x", `${evento.clientX - límites.left}px`);
      superficie.style.setProperty("--gradient-pointer-y", `${evento.clientY - límites.top}px`);
      superficie.classList.add("is-gradient-pointer-active");
    }, { passive: true });

    superficie.addEventListener("pointerleave", limpiarPuntero);
    movimientoReducido.addEventListener("change", () => {
      if (movimientoReducido.matches) limpiarPuntero();
    });
    punteroFino.addEventListener("change", () => {
      if (!punteroFino.matches) limpiarPuntero();
    });
  });
}

/**
 * Marca elementos nuevos para su revelado progresivo y los observa.
 * @param {Node} raiz - Nodo donde buscar elementos animables.
 * @param {IntersectionObserver} observador - Observador que controlará la visibilidad.
 * @returns {void} Actualiza clases y registra elementos.
 */
function observarElementos(raiz, observador) {
  const candidatos = [];
  if (raiz instanceof Element && raiz.matches(SELECTORES_ANIMABLES)) candidatos.push(raiz);
  if (raiz.querySelectorAll) candidatos.push(...raiz.querySelectorAll(SELECTORES_ANIMABLES));

  candidatos.forEach((elemento, indice) => {
    if (elementosObservados.has(elemento)) return;
    elementosObservados.add(elemento);
    elemento.classList.add("revelar");
    elemento.classList.add(`revelar-demora-${(indice % 3) + 1}`);
    observador.observe(elemento);
  });
}

/**
 * Inicializa animaciones, revelado al desplazarse y navegación móvil.
 * @returns {void} Configura interacciones globales sin devolver datos.
 */
export function iniciarInteracciones() {
  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  iniciarMovimientoTarjetas();
  iniciarGradientesInteractivos();

  if (!movimientoReducido && "IntersectionObserver" in window) {
    const observador = new IntersectionObserver((entradas, instancia) => {
      entradas.forEach(entrada => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visible");
        instancia.unobserve(entrada.target);
      });
    }, { threshold: 0.12 });

    observarElementos(document.body, observador);
    const cambios = new MutationObserver(registros => {
      registros.forEach(registro => registro.addedNodes.forEach(nodo => {
        if (nodo.nodeType === Node.ELEMENT_NODE) observarElementos(nodo, observador);
      }));
    });
    cambios.observe(document.body, { childList: true, subtree: true });
  }

  document.querySelectorAll(".site-header .navbar-nav a").forEach(enlace => {
    enlace.addEventListener("click", () => {
      if (window.innerWidth > 991 || !window.bootstrap?.Collapse) return;
      const menu = document.querySelector("#mainNavigation");
      const instancia = menu && window.bootstrap.Collapse.getInstance(menu);
      instancia?.hide();
    });
  });

  const secciones = [...document.querySelectorAll("#sobre-mi, #tecnologias, #proyectos, #contacto")];
  if ("IntersectionObserver" in window && secciones.length) {
    const observadorSecciones = new IntersectionObserver(entradas => {
      const visible = entradas.filter(entrada => entrada.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      document.querySelectorAll('.site-header a[href^="index.html#"]').forEach(enlace => {
        const activo = enlace.getAttribute("href").endsWith(`#${visible.target.id}`);
        if (activo) enlace.setAttribute("aria-current", "location");
        else enlace.removeAttribute("aria-current");
      });
    }, { rootMargin: "-25% 0px -60% 0px", threshold: [0.1, 0.35, 0.6] });
    secciones.forEach(seccion => observadorSecciones.observe(seccion));
  }
}
