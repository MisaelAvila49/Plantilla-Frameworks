// src/components/ancla.js
// Ancla firme: al abrir una página con `#seccion` (por ejemplo desde «Ver
// implementada» del catálogo), el navegador salta al ancla de inmediato,
// pero las secciones se dibujan después (diferido.js) y su alto real no es
// el reservado: las de arriba crecen o encogen y empujan el destino fuera de
// la vista. Aquí se vigila la posición del destino y se corrige el scroll
// cada vez que algo cambia de tamaño, hasta que la página se queda quieta
// (1.5 s sin cambios) o hasta que la persona se mueve por su cuenta (rueda,
// tecla, toque o clic): nunca se le pelea el scroll a quien lee.
// Una sola vez por página (se puede importar desde varios módulos).

const QUIETO_MS = 1500, TOPE_MS = 12000;

export function anclaFirme() {
  if (typeof window === "undefined" || window.__anclaFirme) return;
  window.__anclaFirme = true;
  let detener = null;
  const vigilar = () => {
    detener?.();
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const destino = () => document.getElementById(id);
    let ultimo = 0, quieto = null, rafPendiente = false;
    const fijar = () => {
      rafPendiente = false;
      const el = destino();
      if (!el) return;
      // scrollIntoView respeta scroll-margin-top (la cabecera fija).
      const antes = el.getBoundingClientRect().top;
      if (Math.abs(antes - ultimo) > 1 || ultimo === 0) el.scrollIntoView({block: "start"});
      ultimo = el.getBoundingClientRect().top;
    };
    const alCambiar = () => {
      if (!rafPendiente) { rafPendiente = true; requestAnimationFrame(fijar); }
      clearTimeout(quieto);
      quieto = setTimeout(() => detener?.(), QUIETO_MS);
    };
    const obs = new ResizeObserver(alCambiar);
    obs.observe(document.body);
    const main = document.getElementById("observablehq-main");
    if (main) obs.observe(main);
    // También al aparecer el destino o nodos nuevos (secciones que se
    // dibujan): el cuerpo no siempre cambia de alto si una reserva se suelta.
    const mut = new MutationObserver(alCambiar);
    mut.observe(main ?? document.body, {childList: true, subtree: true});
    const soltar = () => detener?.();
    const eventos = ["wheel", "touchstart", "keydown", "pointerdown"];
    for (const e of eventos) addEventListener(e, soltar, {passive: true, capture: true});
    const tope = setTimeout(soltar, TOPE_MS);
    detener = () => {
      obs.disconnect(); mut.disconnect();
      clearTimeout(quieto); clearTimeout(tope);
      for (const e of eventos) removeEventListener(e, soltar, {capture: true});
      detener = null;
    };
    alCambiar();
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", vigilar, {once: true});
  else vigilar();
  addEventListener("hashchange", vigilar);
}
