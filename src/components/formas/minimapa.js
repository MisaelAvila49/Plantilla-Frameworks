// formas/minimapa.js
// ¿Qué parte del país está mirando el mapa grande? Mapa de ubicación: un
// México pequeño en gris tenue, con la parte que muestra el mapa grande en
// un gris más firme y un recuadro (o su contorno) en tinta. Va en una
// esquina del mapa grande cuando el filtro lo acerca a una región, para que
// quien lee no pierda dónde está.
// Técnica de la página 39 del Atlante geopolitico dell'acqua (el globo
// pequeño con un recuadro sobre la región de los Grandes Lagos), con el país
// en lugar del globo y sin el rojo: aquí el rojo dice «desfavorable», así que
// el recuadro va en la tinta del texto.
// No es una gráfica de datos: no lleva globo ni marcas enfocables, solo un
// nombre accesible que dice qué ubica. No: cuando el mapa grande ya muestra
// todo el país (no hay nada que ubicar) ni como sustituto de un rótulo.
import * as d3 from "npm:d3";
import {svg} from "npm:htl";
import {P} from "../paleta.js";
import {proyeccionMx} from "../geografia.js";
import {proyectar} from "./mapa-base.js";
import {rebobinar} from "./mapa-plano.js";

// geo: FeatureCollection del país. resaltar(f): true para las unidades que
// muestra el mapa grande. modo: "recuadro" (rectángulo que encierra lo
// resaltado) o "contorno" (borde de las unidades resaltadas). ancho: del
// minimapa en px (el alto sale de la forma del país). x, y: esquina superior
// izquierda dentro del SVG que lo recibe. etiqueta: nombre accesible.
// Devuelve un <svg> anidable dentro de otro SVG (o suelto en HTML), con
// `.ancho` y `.alto` para colocarlo.
export function minimapa(geo0, {ancho = 120, resaltar = () => false, modo = "recuadro", x = 0, y = 0, etiqueta = null, proyeccion = proyeccionMx} = {}) {
  const geo = rebobinar(geo0);
  const relleno = 4;
  const w = Math.round(ancho), h = Math.round(ancho * 0.68);
  const p = proyectar(proyeccion(geo), w, h, relleno);
  const camino = d3.geoPath(p);
  const dentro = geo.features.filter(resaltar);
  const caja = dentro.length ? camino.bounds({type: "FeatureCollection", features: dentro}) : null;
  const holgura = 2.5;
  const marco = caja && svg`<rect x=${Math.max(1, caja[0][0] - holgura)} y=${Math.max(1, caja[0][1] - holgura)}
    width=${Math.min(w - 2, caja[1][0] - caja[0][0] + 2 * holgura)} height=${Math.min(h - 2, caja[1][1] - caja[0][1] + 2 * holgura)}
    fill="none" stroke=${P.tinta} stroke-width="1.5" rx="1.5" />`;
  const nombre = etiqueta ?? "Ubicación de lo que muestra el mapa dentro del país";
  const nodo = svg`<svg class="minimapa" x=${x} y=${y} width=${w} height=${h} viewBox="0 0 ${w} ${h}" role="img" aria-label=${nombre}>
    <rect x="0.5" y="0.5" width=${w - 1} height=${h - 1} rx="4" fill=${P.fondo} fill-opacity="0.94" stroke=${P.borde} />
    <g>${geo.features.map((f) => svg`<path d=${camino(f)} fill=${resaltar(f) ? P.contexto : P.apagado} stroke=${P.fondo} stroke-width="0.3" />`)}</g>
    ${modo === "contorno" ? svg`<g>${dentro.map((f) => svg`<path d=${camino(f)} fill="none" stroke=${P.tinta} stroke-width="1.1" stroke-linejoin="round" />`)}</g>` : marco ?? ""}
  </svg>`;
  nodo.ancho = w;
  nodo.alto = h;
  return nodo;
}

// Esquina del lienzo [W × H] donde un recuadro de w × h tapa menos: se mide
// el área que comparte con los obstáculos (cajas [x0, y0, x1, y1] de las
// marcas). A igual área, el orden de preferencia es abajo a la izquierda (el
// Pacífico en el mapa del país), arriba a la derecha, abajo a la derecha y
// arriba a la izquierda. Devuelve [x, y] de su esquina superior izquierda.
export function esquinaLibre(obstaculos, W, H, w, h, margen = 6) {
  const esquinas = [[margen, H - h - margen], [W - w - margen, margen], [W - w - margen, H - h - margen], [margen, margen]];
  const tapa = ([x, y]) => d3.sum(obstaculos, ([a, b, c, d]) => Math.max(0, Math.min(c, x + w) - Math.max(a, x)) * Math.max(0, Math.min(d, y + h) - Math.max(b, y)));
  const costo = esquinas.map((e, i) => tapa(e) + i * 0.01);
  return esquinas[d3.minIndex(costo)];
}
