// formas/recorrido.js
// Recorrido con el teclado dentro de un grupo de marcas (los pétalos de un
// abanico, las figuras de una rueda): una sola parada de Tab por grupo y las
// flechas, Inicio y Fin para moverse entre sus marcas. Cada marca conserva su
// globo y su nombre accesible (globoEn); aquí solo se reparte el tabindex.
// Lo usan las formas radiales del atlas (abanico-serie.js, rueda-isotipos.js),
// que dibujan decenas de marcas por grupo: con una parada por marca, cruzar
// una figura con el teclado pedía cientos de Tab.

export function recorrido(nodos, {inicial = 0} = {}) {
  if (!nodos.length) return;
  const k0 = Math.max(0, Math.min(nodos.length - 1, inicial));
  nodos.forEach((n, k) => n.setAttribute("tabindex", k === k0 ? "0" : "-1"));
  const mover = (de, a) => { de.setAttribute("tabindex", "-1"); a.setAttribute("tabindex", "0"); a.focus(); };
  nodos.forEach((n, i) => n.addEventListener("keydown", (e) => {
    const k = e.key;
    const salto = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? -1 : 0;
    if (salto) { e.preventDefault(); mover(n, nodos[(i + salto + nodos.length) % nodos.length]); }
    else if (k === "Home") { e.preventDefault(); mover(n, nodos[0]); }
    else if (k === "End") { e.preventDefault(); mover(n, nodos.at(-1)); }
  }));
}
