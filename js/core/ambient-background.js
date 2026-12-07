function crearParticula(ancho, alto) {
  const ángulo = Math.random() * Math.PI * 2;
  const velocidad = .08 + Math.random() * .2;
  return {
    x: Math.random() * ancho,
    y: Math.random() * alto,
    vx: Math.cos(ángulo) * velocidad,
    vy: Math.sin(ángulo) * velocidad,
    radio: .8 + Math.random() * 1.4,
    opacidad: .35 + Math.random() * .5
  };
}

/** Dibuja partículas decorativas que reaccionan al puntero y al tema activo. */
export function iniciarFondoInteractivo() {
  if (document.querySelector(".fondo-particulas")) return;

  const lienzo = document.createElement("canvas");
  lienzo.className = "fondo-particulas";
  lienzo.setAttribute("aria-hidden", "true");
  document.body.prepend(lienzo);

  const contexto = lienzo.getContext("2d", { alpha: true });
  if (!contexto) {
    console.error("No se pudo iniciar el fondo de partículas: el navegador no ofrece un contexto 2D.");
    lienzo.remove();
    return;
  }

  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  const punteroPreciso = window.matchMedia("(hover: hover) and (pointer: fine)");
  const puntero = { x: 0, y: 0, activo: false };
  let ancho = window.innerWidth;
  let alto = window.innerHeight;
  let escala = 1;
  let partículas = [];
  let cuadroPendiente = 0;

  function ajustarLienzo() {
    ancho = window.innerWidth;
    alto = window.innerHeight;
    escala = Math.min(window.devicePixelRatio || 1, 1.5);
    lienzo.width = Math.round(ancho * escala);
    lienzo.height = Math.round(alto * escala);
    contexto.setTransform(escala, 0, 0, escala, 0, 0);

    const cantidad = Math.max(24, Math.min(84, Math.round(ancho * alto / 22000)));
    partículas = Array.from({ length: cantidad }, () => crearParticula(ancho, alto));
  }

  function dibujar(mover) {
    contexto.clearRect(0, 0, ancho, alto);
    const temaClaro = document.documentElement.dataset.theme === "light";
    const colorPuntos = temaClaro ? "37, 99, 235" : "147, 197, 253";
    const colorConexiones = temaClaro ? "37, 99, 235" : "96, 165, 250";
    const distanciaMaxima = ancho < 600 ? 112 : 148;
    const radioPuntero = ancho < 600 ? 100 : 138;

    partículas.forEach(partícula => {
      if (!mover) return;

      partícula.x += partícula.vx;
      partícula.y += partícula.vy;

      if (partícula.x < -4) partícula.x = ancho + 4;
      if (partícula.x > ancho + 4) partícula.x = -4;
      if (partícula.y < -4) partícula.y = alto + 4;
      if (partícula.y > alto + 4) partícula.y = -4;

      if (puntero.activo) {
        const diferenciaX = puntero.x - partícula.x;
        const diferenciaY = puntero.y - partícula.y;
        const distancia = Math.hypot(diferenciaX, diferenciaY);
        if (distancia > 0 && distancia < radioPuntero) {
          const fuerza = (1 - distancia / radioPuntero) * .0025;
          partícula.vx += diferenciaX * fuerza;
          partícula.vy += diferenciaY * fuerza;
          const velocidad = Math.hypot(partícula.vx, partícula.vy);
          if (velocidad > .48) {
            partícula.vx = partícula.vx / velocidad * .48;
            partícula.vy = partícula.vy / velocidad * .48;
          }
        }
      }
    });

    contexto.lineWidth = .7;
    for (let índice = 0; índice < partículas.length; índice += 1) {
      const actual = partículas[índice];
      for (let siguiente = índice + 1; siguiente < partículas.length; siguiente += 1) {
        const otra = partículas[siguiente];
        const distancia = Math.hypot(actual.x - otra.x, actual.y - otra.y);
        if (distancia >= distanciaMaxima) continue;
        const opacidad = (1 - distancia / distanciaMaxima) * .19;
        contexto.strokeStyle = `rgba(${colorConexiones}, ${opacidad})`;
        contexto.beginPath();
        contexto.moveTo(actual.x, actual.y);
        contexto.lineTo(otra.x, otra.y);
        contexto.stroke();
      }

      contexto.beginPath();
      contexto.arc(actual.x, actual.y, actual.radio, 0, Math.PI * 2);
      contexto.fillStyle = `rgba(${colorPuntos}, ${actual.opacidad})`;
      contexto.fill();

      if (puntero.activo) {
        const distanciaPuntero = Math.hypot(actual.x - puntero.x, actual.y - puntero.y);
        if (distanciaPuntero < radioPuntero) {
          const opacidad = (1 - distanciaPuntero / radioPuntero) * .32;
          contexto.strokeStyle = `rgba(${colorConexiones}, ${opacidad})`;
          contexto.beginPath();
          contexto.moveTo(actual.x, actual.y);
          contexto.lineTo(puntero.x, puntero.y);
          contexto.stroke();
        }
      }
    }

    if (!movimientoReducido.matches) {
      cuadroPendiente = window.requestAnimationFrame(() => dibujar(true));
    }
  }

  function actualizarAnimación() {
    if (cuadroPendiente) window.cancelAnimationFrame(cuadroPendiente);
    cuadroPendiente = 0;
    dibujar(!movimientoReducido.matches);
  }

  if (punteroPreciso.matches) {
    document.addEventListener("pointermove", evento => {
      if (evento.pointerType !== "mouse") return;
      puntero.x = evento.clientX;
      puntero.y = evento.clientY;
      puntero.activo = true;
      document.documentElement.style.setProperty("--fondo-x", `${puntero.x}px`);
      document.documentElement.style.setProperty("--fondo-y", `${puntero.y}px`);
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      puntero.activo = false;
    });
  }

  ajustarLienzo();
  actualizarAnimación();
  document.addEventListener("portfolio-theme-change", () => {
    if (movimientoReducido.matches) dibujar(false);
  });
  window.addEventListener("resize", () => {
    ajustarLienzo();
    if (movimientoReducido.matches) dibujar(false);
  }, { passive: true });
  movimientoReducido.addEventListener("change", actualizarAnimación);
}
