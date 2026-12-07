// formas/poligono-bultos.js
// ¿Cómo es cada unidad en varias variables a la vez, cuánto vale cada una y
// qué tan extendida está? Una FICHA por unidad: un polígono regular con un
// lado por variable, siempre en el mismo orden y agrupadas por familia.
// Cada lado lleva dos lecturas de la misma variable:
//   - hacia AFUERA, una campana simétrica: su ALTURA es la magnitud (pesos,
//     horas), en escala lineal FIJA desde el lado, la misma en todas las
//     fichas, con la cifra escrita en la punta;
//   - hacia ADENTRO, curvas anidadas: su NÚMERO es el porcentaje, una curva
//     por cada 10 % (redondeado), de modo que diez curvas son el 100 %.
// El color dice la familia de la variable (tres tonos de identidad). Un lado
// punteado, con «sin dato» escrito, es una variable sin cifra publicable:
// nunca se dibuja como cero.
//
// Técnica de Federica Fragapane, «A World of Drugs» (2018; detalles en
// dribbble.com/shots/4507841): una ficha por país con un octágono, el precio
// de cada droga como un bulto hacia afuera y su pureza como líneas hacia
// adentro, y el lado punteado cuando no hay dato.
// Es una forma radial con las condiciones de P8 de REGLAS: cifra escrita en
// cada bulto, escala fija con referencias rotuladas en la leyenda, altura
// lineal desde el lado (que es fijo), orden por familia y sin animación
// continua. El ángulo de cada lado solo reparte las variables: no mide nada.
// No: más de ocho o nueve variables (los lados se acortan y las curvas se
// funden), magnitudes de órdenes muy distintos en la misma escala (los
// bultos chicos desaparecen), ni para comparar con precisión una sola
// variable entre unidades (lollipop o tabla con barras).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {TIPO, vacio} from "./comun.js";
import {recorrido} from "./recorrido.js";

const hay = (v) => v != null && v !== "" && Number.isFinite(+v);
const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
// Número de curvas: una por cada 10 %, redondeado (0 a 10).
export const curvasDe = (p) => (hay(p) ? Math.round(acotar(+p, 0, 100) / 10) : null);

// Medidas de una ficha de ancho L con n lados.
function medidas(L, n) {
  const margen = 30;                         // cifra en la punta del bulto
  const R = Math.max(30, (L / 2 - margen) / 1.7);
  const a = R * Math.cos(Math.PI / n);       // apotema
  // Alto: lo que piden el bulto mayor y su cifra arriba y abajo.
  const H = Math.round(2 * (R + 0.7 * R + 18));
  return {L, H, n, R, a, lado: 2 * R * Math.sin(Math.PI / n), Hb: 0.7 * R, D: 0.55 * a, cx: L / 2, cy: H / 2};
}

// Lado i: punto medio, tangente y normal hacia afuera. El lado 0 va arriba
// y los demás siguen en el sentido del reloj.
function lado(m, i) {
  const phi = -Math.PI / 2 + (i * 2 * Math.PI) / m.n;
  const nx = Math.cos(phi), ny = Math.sin(phi);
  const A = [m.cx + m.R * Math.cos(phi - Math.PI / m.n), m.cy + m.R * Math.sin(phi - Math.PI / m.n)];
  const B = [m.cx + m.R * Math.cos(phi + Math.PI / m.n), m.cy + m.R * Math.sin(phi + Math.PI / m.n)];
  const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  return {A, B, M, t: [-ny, nx], nrm: [nx, ny], phi};
}
// Campana sobre el lado (base w centrada, altura h hacia la normal; h
// negativa va hacia adentro), escrita con coordenadas locales (u, v).
function campana(s, w, h) {
  const P0 = (u, v) => `${s.M[0] + u * s.t[0] + v * s.nrm[0]},${s.M[1] + u * s.t[1] + v * s.nrm[1]}`;
  return `M${P0(-w / 2, 0)}C${P0(-w / 2 + 0.3 * w, 0)} ${P0(-0.12 * w, h)} ${P0(0, h)}C${P0(0.12 * w, h)} ${P0(w / 2 - 0.3 * w, 0)} ${P0(w / 2, 0)}`;
}
const punto = (s, v) => [s.M[0] + v * s.nrm[0], s.M[1] + v * s.nrm[1]];
// Ancla del texto según hacia dónde mira el lado.
const ancla = (s) => (Math.abs(s.nrm[0]) < 0.35 ? "middle" : s.nrm[0] > 0 ? "start" : "end");

// Nombre en uno o dos renglones, partido por la palabra más cercana al medio.
function renglones(t, max) {
  if (t.length <= max) return [t];
  const p = t.split(" ");
  let mejor = [t], dif = Infinity;
  for (let i = 1; i < p.length; i++) {
    const a = p.slice(0, i).join(" "), b = p.slice(i).join(" "), d = Math.max(a.length, b.length);
    if (d < dif) { dif = d; mejor = [a, b]; }
  }
  return mejor;
}

// Una ficha. `valores(v)` da el dato de la variable v (o null). En la
// leyenda, `ejemplo` trae {magnitud, porcentaje} por variable.
function ficha(m, {nombre, variables, color, magnitud, porcentaje, tope, formato, globoMagnitud, globoPorcentaje, valores, rotular = false}) {
  const w = m.lado * 0.86;
  const marcas = [], piezas = [];
  const h = (v) => (m.Hb * acotar(+v, 0, tope)) / tope;
  variables.forEach((vr, i) => {
    const s = lado(m, i), x = valores(vr), c = color(vr.familia);
    const mg = x == null ? null : magnitud(x), pc = x == null ? null : porcentaje(x);
    const sinDato = !hay(mg) && !hay(pc);
    // Lado del polígono: continuo, o punteado sin dato.
    piezas.push(svg`<line x1=${s.A[0]} y1=${s.A[1]} x2=${s.B[0]} y2=${s.B[1]} stroke=${sinDato ? P.tinta3 : P.bordeFuerte} stroke-width=${sinDato ? 1.2 : 0.9} stroke-dasharray=${sinDato ? "2 3" : null} stroke-linecap="round" aria-hidden="true" />`);
    const vivo = (nodo, gl) => { if (gl && !rotular) { globoEn(nodo, gl, {...x, _unidad: nombre, _variable: vr.texto, _familia: vr.familia}); marcas.push(nodo); } return nodo; };
    if (sinDato) {
      const [tx, ty] = punto(s, 13);
      const nodo = svg`<g class=${rotular ? "pb-sd" : "pb-sd marca-viva"} tabindex=${rotular ? null : 0}>
        <path d=${campana(s, w, Math.min(m.Hb, 14))} fill="transparent" stroke="none" />
        <text x=${tx} y=${ty + 4} text-anchor=${ancla(s)} font-size="10.5" font-style="italic" fill=${P.tinta2}>sin dato</text></g>`;
      piezas.push(rotular ? nodo : vivo(nodo, globoMagnitud));
      return;
    }
    // Curvas hacia adentro: k curvas, la k-ésima a k décimos de la hondura.
    const k = curvasDe(pc);
    if (k != null) {
      const curvas = d3.range(1, k + 1).map((j) => svg`<path d=${campana(s, w, (-m.D * j) / 10)} fill="none" stroke=${c} stroke-width="0.9" />`);
      const area = `${campana(s, w, (-m.D * Math.max(k, 1)) / 10)}Z`;
      piezas.push(vivo(svg`<g class=${rotular ? "pb-curvas" : "pb-curvas marca-viva"} tabindex=${rotular ? null : 0}><path class="pb-zona" d=${area} fill="transparent" stroke="none" />${curvas}</g>`, globoPorcentaje));
    }
    // Bulto hacia afuera, con su cifra en la punta.
    if (hay(mg)) {
      const alto = Math.max(1.5, h(mg)), fuera = +mg > tope;
      const [tx, ty] = punto(s, alto + 8);
      const dy = Math.abs(s.nrm[0]) < 0.35 ? (s.nrm[1] < 0 ? -1 : 9) : 4;
      piezas.push(vivo(svg`<g class=${rotular ? "pb-bulto" : "pb-bulto marca-viva"} tabindex=${rotular ? null : 0}>
        <path class="pb-forma" d=${`${campana(s, w, alto)}Z`} fill=${c} stroke=${c} stroke-width="0.8" stroke-linejoin="round" />
        ${rotular ? "" : svg`<text x=${tx} y=${ty + dy} text-anchor=${ancla(s)} font-size="11" font-weight="600" fill=${P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${formato(mg)}${fuera ? " ↑" : ""}</text>`}
      </g>`, globoMagnitud));
    }
  });
  // Nombre al centro, en uno o dos renglones.
  const lineas = renglones(nombre, Math.max(6, Math.floor((m.a - m.D) * 2.1 / 6.4)));
  const tam = m.R >= 50 ? 11.5 : 10.5;
  const nombreSvg = svg`<text x=${m.cx} y=${m.cy - (lineas.length - 1) * 6.5 + 4} text-anchor="middle" font-size=${tam} font-weight="700" fill=${P.tinta} stroke=${P.fondo} stroke-width="3.2" paint-order="stroke" stroke-linejoin="round" aria-hidden="true">${lineas.map((t, i) => svg`<tspan x=${m.cx} dy=${i ? 13 : 0}>${t}</tspan>`)}</text>`;
  return {piezas, nombreSvg, marcas};
}

// poligonoBultos(unidades, {ancho, variables, valores, magnitud, porcentaje,
//   tope, formato, nombre, globoMagnitud, globoPorcentaje, ...})
//   unidades: lista de unidades (entidades) ya ordenada.
//   variables: [{id, texto, corto, familia}] en el orden de los lados.
//   familias: lista de familias en el orden de sus colores.
//   valores(u, v): el dato de la unidad u en la variable v (o null).
//   magnitud(x), porcentaje(x): las dos lecturas de un dato.
//   tope: valor que llena la altura del bulto (fijo en todas las fichas).
//   formato(v): cifra corta de la punta («17.2»); textoUnidad: «miles de
//   pesos de 2024»; referencias: valores de los bultos de la leyenda.
export function poligonoBultos(unidades, {ancho, variables, familias, color, valores, magnitud, porcentaje, tope, formato, textoMagnitud, textoPorcentaje, textoUnidad = "", referencias = null, nombre = (u) => u.nombre, globoMagnitud = null, globoPorcentaje = null, unidad = "fichas"}) {
  if (!unidades.length) return vacio();
  const n = variables.length, hueco = 14;
  // Fichas de 240 px o más: con menos, las curvas de adentro se funden.
  const columnas = Math.max(1, Math.floor((ancho + hueco) / (240 + hueco)));
  const L = Math.floor(Math.min(290, (ancho - hueco * (columnas - 1)) / columnas));
  const m = medidas(L, n);

  const resumen = (u) => variables.map((vr) => {
    const x = valores(u, vr);
    const mg = x == null ? null : magnitud(x), pc = x == null ? null : porcentaje(x);
    return !hay(mg) && !hay(pc) ? `${vr.corto}: sin dato` : `${vr.corto}: ${formato(mg)} (${textoUnidad}), ${Math.round(+pc)} %`;
  }).join("; ");
  const fichas = unidades.map((u) => {
    const f = ficha(m, {nombre: nombre(u), variables, color, magnitud, porcentaje, tope, formato, globoMagnitud, globoPorcentaje, valores: (vr) => valores(u, vr)});
    recorrido(f.marcas);
    return html`<div class="pb-celda">${svg`<svg class="pb-ficha" width=${L} height=${m.H} viewBox="0 0 ${L} ${m.H}" role="group" aria-label=${`${nombre(u)}. ${resumen(u)}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">${f.piezas}${f.nombreSvg}</svg>`}</div>`;
  });

  // Leyenda: una ficha de ejemplo con el nombre de cada lado, las campanas
  // de referencia rotuladas (escala fija) y las curvas de 30, 60 y 90 %.
  const Le = 400, me = medidas(250, n);
  Object.assign(me, {cx: Le / 2, cy: Math.round(me.R + me.Hb * 0.48 + 26), L: Le});
  const ejemplo = ficha(me, {nombre: "Entidad", variables, color, magnitud: (x) => x.m, porcentaje: (x) => x.p, tope, formato, rotular: true,
    valores: (vr) => ({m: tope * (0.15 + 0.3 * ((variables.indexOf(vr) * 37) % 8) / 8), p: 40 + ((variables.indexOf(vr) * 23) % 60)})});
  const nombresLados = variables.map((vr, i) => {
    const s = lado(me, i), [x, y] = punto(s, me.Hb * 0.48 + 10);
    const dy = Math.abs(s.nrm[0]) < 0.35 ? (s.nrm[1] < 0 ? -2 : 10) : 4;
    return svg`<text x=${x} y=${y + dy} text-anchor=${ancla(s)} font-size="11.5" fill=${P.tinta}>${vr.corto}</text>`;
  });
  const He = me.cy * 2;
  const fichaLeyenda = svg`<svg class="pb-leyenda-ficha" width=${Le} height=${He} viewBox="0 0 ${Le} ${He}" role="img" aria-label=${`Lados de la ficha, desde arriba y en el sentido del reloj: ${variables.map((v) => v.corto).join(", ")}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible"><g aria-hidden="true">${ejemplo.piezas}${ejemplo.nombreSvg}${nombresLados}</g></svg>`;
  // Escala del bulto: campanas de referencia sobre una base, con su valor.
  const refs = referencias ?? [tope / 4, tope / 2, tope];
  const anchoRef = 50, Hs = m.Hb + 30;
  const escala = svg`<svg width=${refs.length * anchoRef + 10} height=${Hs} viewBox="0 0 ${refs.length * anchoRef + 10} ${Hs}" role="img" aria-label=${`Altura del bulto: ${refs.map(formato).join(", ")} ${textoUnidad}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif)"><g aria-hidden="true">
    <line x1="2" x2=${refs.length * anchoRef + 6} y1=${Hs - 16} y2=${Hs - 16} stroke=${P.bordeFuerte} />
    ${refs.map((r, i) => { const s = {M: [6 + anchoRef * (i + 0.5), Hs - 16], t: [1, 0], nrm: [0, -1]}; const alto = (m.Hb * r) / tope; return svg`<path d=${`${campana(s, anchoRef * 0.8, alto)}Z`} fill=${P.contexto} /><text x=${s.M[0]} y=${Hs - 16 - alto - 4} text-anchor="middle" font-size="11" fill=${P.tinta2}>${formato(r)}</text>`; })}
    <text x="4" y=${Hs - 3} font-size="11" fill=${P.tinta2}>${textoUnidad}</text></g></svg>`;
  // Curvas: 3, 6 y 9 curvas.
  const muestrasCurvas = [30, 60, 90];
  const curvasSvg = svg`<svg width=${muestrasCurvas.length * anchoRef + 10} height="62" viewBox="0 0 ${muestrasCurvas.length * anchoRef + 10} 62" role="img" aria-label="Curvas hacia adentro: una por cada 10 %; 3 curvas son 30 %, 6 son 60 %, 9 son 90 %." style="max-width:100%;height:auto;font-family:var(--sans-serif)"><g aria-hidden="true">
    <line x1="2" x2=${muestrasCurvas.length * anchoRef + 6} y1="6" y2="6" stroke=${P.bordeFuerte} />
    ${muestrasCurvas.map((p, i) => { const s = {M: [6 + anchoRef * (i + 0.5), 6], t: [1, 0], nrm: [0, -1]}; return svg`${d3.range(1, p / 10 + 1).map((j) => svg`<path d=${campana(s, anchoRef * 0.8, (-m.D * j) / 10)} fill="none" stroke=${P.tinta2} stroke-width="0.9" />`)}<text x=${s.M[0]} y=${6 + m.D + 14} text-anchor="middle" font-size="11" fill=${P.tinta2}>${p} %</text>`; })}
  </g></svg>`;
  const leyenda = html`<div class="pb-leyenda">
    ${fichaLeyenda}
    <div class="pb-claves">
      <p><strong>Bulto hacia afuera:</strong> ${textoMagnitud}. Su altura crece en línea recta desde el lado y la escala es la misma en todas las fichas; la cifra va en la punta.</p>
      ${escala}
      <p><strong>Curvas hacia adentro:</strong> ${textoPorcentaje}. Una curva por cada 10 %, redondeado: diez curvas son el 100 %.</p>
      ${curvasSvg}
      <div class="leyenda-items">${familias.map((f) => html`<span class="leyenda-item"><svg width="14" height="12" aria-hidden="true"><rect x="1" y="0" width="12" height="12" rx="2" fill=${color(f)} /></svg><span>${f}</span></span>`)}
        <span class="leyenda-item"><svg width="24" height="12" aria-hidden="true"><line x1="1" y1="6" x2="23" y2="6" stroke=${P.tinta3} stroke-width="1.2" stroke-dasharray="2 3" /></svg><span>Lado punteado: sin dato</span></span></div>
    </div>
  </div>`;
  const nodo = html`<div class="forma pb-forma">${leyenda}<div class="pb-rejilla" role="group" aria-label=${`${unidades.length} ${unidad}, una ficha cada una.`} style=${`--pb-columnas:${columnas};--pb-ancho:${L}px`}>${fichas}</div></div>`;
  nodo.medidas = m;
  return nodo;
}
