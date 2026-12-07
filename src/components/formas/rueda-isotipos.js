// formas/rueda-isotipos.js
// ¿De cada 100, cuántos caen en cada categoría? Cien figuras (una figura =
// 1 %) en cuatro anillos concéntricos alrededor de un centro, cada una
// orientada hacia afuera. Las figuras de una misma categoría van juntas,
// empezando por el anillo de adentro y en el sentido de las manecillas del
// reloj desde arriba: la primera categoría ocupa el centro y el resto
// (sin dato, no especificado) queda en el borde, en gris. Los anillos tienen
// 10, 20, 30 y 40 figuras, para que la separación entre figuras sea la misma
// en todos. La cifra de cada categoría va escrita en la leyenda (figuras de
// cada 100 y el porcentaje exacto) y en la tabla.
// El conteo de figuras redondea con el método del mayor residuo, así que
// siempre son 100. El anillo y el ángulo solo acomodan: lo que mide es
// cuántas figuras hay de cada color.
// Técnica de la página 43 (pesca industrial: peces aprovechados y
// descartados, uno por cada 1 %) del Atlante geopolitico dell'acqua.
// No: para más de tres categorías con color (las demás irían en gris y no se
// distinguen), para comparar muchas unidades (una rueda por unidad no cabe:
// waffle o barras apiladas) ni para proporciones menores a 1 % (no llegan a
// una figura).
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct, SIN_DATO} from "../formato.js";
import {vacio, TIPO} from "./comun.js";
import {recorrido} from "./recorrido.js";

const r2 = (v) => Math.round(v * 100) / 100;
const ANILLOS = [10, 20, 30, 40];

// Pictogramas propios, dibujados hacia arriba en una caja de 1 × 1 centrada
// en el origen (la cabeza o el techo hacia −y, es decir, hacia afuera).
export const FIGURAS = {
  persona: (c) => svg`<circle cx="0" cy="-0.31" r="0.115" fill=${c} /><path d="M-0.17,-0.1Q-0.17,-0.17 -0.1,-0.17L0.1,-0.17Q0.17,-0.17 0.17,-0.1L0.13,0.4L-0.13,0.4Z" fill=${c} />`,
  casa: (c) => svg`<path d="M0,-0.4L0.24,-0.14L0.2,-0.14L0.2,0.36L-0.2,0.36L-0.2,-0.14L-0.24,-0.14ZM-0.065,0.36L-0.065,0.12L0.065,0.12L0.065,0.36Z" fill=${c} fill-rule="evenodd" />`,
};

// Reparte 100 figuras entre las categorías por el mayor residuo.
export function repartir(valores) {
  const total = valores.reduce((a, v) => a + (v ?? 0), 0);
  if (!total) return valores.map(() => 0);
  const exactos = valores.map((v) => (100 * (v ?? 0)) / total);
  const base = exactos.map(Math.floor);
  let falta = 100 - base.reduce((a, b) => a + b, 0);
  const orden = exactos.map((x, i) => ({i, r: x - Math.floor(x)})).sort((a, b) => b.r - a.r);
  for (const {i} of orden) { if (falta <= 0) break; base[i]++; falta--; }
  return base;
}

// filas: una por categoría, en el orden en que se llenan los anillos (la de
// interés primero, el resto en gris al final).
//   categoria(d), valor(d) en porcentaje; color(categoria)
//   figura: "persona" | "casa" (o una función (color) => svg)
export function ruedaIsotipos(filas, {ancho, categoria, valor, color, figura = "persona", textoFigura = "1 %", globo: g}) {
  const conDato = filas.filter((d) => valor(d) != null);
  if (!conDato.length) return vacio();
  const dibujar = typeof figura === "function" ? figura : FIGURAS[figura];
  const cuantas = repartir(filas.map((d) => valor(d)));
  // Una lista de 100 casillas: la categoría de cada figura, por orden.
  const casillas = filas.flatMap((d, k) => Array.from({length: cuantas[k]}, () => k));

  // Tamaño: la rueda cabe en el ancho (tope 540 px) y, en pantalla ancha,
  // deja a su lado lugar para la leyenda; el paso entre anillos es el alto
  // de una figura.
  const D = Math.max(260, ancho >= 760 ? Math.min(540, ancho - 290) : Math.min(540, ancho));
  const s = D / 2 / 4.62, c0 = D / 2;
  const nodos = [];
  let n = 0;
  ANILLOS.forEach((cuantasAnillo, a) => {
    const radio = s * (a + 1);
    const desfase = a % 2 ? 0.5 : 0;
    for (let j = 0; j < cuantasAnillo; j++, n++) {
      const k = casillas[n];
      const d = filas[k];
      const fi = -Math.PI / 2 + ((j + desfase) / cuantasAnillo) * 2 * Math.PI;
      const x = c0 + radio * Math.cos(fi), y = c0 + radio * Math.sin(fi);
      const giro = (fi * 180) / Math.PI + 90;
      const tono = color(categoria(d));
      const nodo = svg`<g class="marca-viva ri-figura" tabindex="-1" transform=${`translate(${r2(x)},${r2(y)}) rotate(${r2(giro)}) scale(${r2(s)})`}>
        <circle r="0.36" fill=${P.fondo} fill-opacity="0" stroke="none" />
        ${dibujar(tono)}
      </g>`;
      nodo.style.setProperty("--i", n);
      if (g) globoEn(nodo, g, {...d, _categoria: categoria(d), _figuras: cuantas[k], _color: tono});
      nodos.push(nodo);
    }
  });
  recorrido(nodos);
  const resumen = filas.map((d, k) => `${categoria(d)}: ${cuantas[k]} de cada 100 (${pct(valor(d))})`).join("; ");
  const rueda = svg`<svg class="rueda-isotipos" width=${D} height=${D} viewBox="0 0 ${D} ${D}" role="group" aria-label=${`Cien figuras, una por cada 1 %. ${resumen}.`} style="max-width:100%;height:auto;overflow:visible">
    <circle cx=${c0} cy=${c0} r=${r2(s * 0.5)} fill="none" stroke=${P.borde} stroke-width="1" aria-hidden="true" />
    ${nodos}
  </svg>`;
  // Leyenda: una figura de muestra por categoría con su cifra escrita.
  const muestra = (tono) => svg`<svg width="18" height="22" viewBox="-0.5 -0.5 1 1" aria-hidden="true">${dibujar(tono)}</svg>`;
  const leyenda = html`<div class="ri-leyenda" role="list">
    <p class="ri-clave">${muestra(P.tinta2)} Cada figura es ${textoFigura}</p>
    ${filas.map((d, k) => html`<p class="ri-item" role="listitem">${muestra(color(categoria(d)))}
      <span class="ri-cat">${categoria(d)}</span>
      <strong class="ri-cifra">${valor(d) == null ? SIN_DATO : cuantas[k] ? `${cuantas[k]} de cada 100` : "menos de 1 de cada 100"}</strong>
      <span class="ri-pct">${pct(valor(d))}</span></p>`)}
  </div>`;
  return html`<div class="forma ri-forma"><div class="ri-cuerpo">${rueda}${leyenda}</div></div>`;
}
