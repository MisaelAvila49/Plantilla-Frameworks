// formas/area-radial-promedio.js
// ¿En qué meses (o días) del ciclo hay más que el promedio y en cuáles
// menos, y por cuánto? El ángulo es el tiempo cíclico: los doce meses
// alrededor, enero arriba a la derecha y en el sentido del reloj. El círculo
// base es el PROMEDIO: el área que sale hacia afuera es cuánto está un mes
// por encima del promedio y la que entra hacia el centro, cuánto está por
// debajo. La distancia al círculo base es lineal con la diferencia en %,
// sobre una escala FIJA (`dominio`: la diferencia que llena el máximo, igual
// con cualquier filtro) con anillos de referencia punteados y rotulados
// (+10 %, −10 %). El color dice solo el lado: uno arriba del promedio y otro
// abajo (dos tonos de identidad validados, sin degradados). Un punto marca el
// valor de cada mes y los meses grandes llevan su cifra escrita. La curva se
// suaviza entre los centros de los meses; el valor exacto es el del punto.
// Variante de dos anillos: dos grupos, cada uno con su propio círculo base
// (el de adentro y el de afuera), en la misma escala.
// Técnica de Nadieh Bremer y Zan Armstrong, «The Baby Spike: Why Are So Many
// Babies Born at 8 A.M.?», Scientific American, 2017.
// No: para comparar niveles entre grupos (el círculo base de cada anillo es
// su propio promedio), para ciclos con pocos periodos (menos de seis: barras
// divergentes) ni para series que no se repiten (líneas). El ángulo solo
// reparte los meses: no mide nada.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio, leyendaItems} from "./comun.js";
import {recorrido} from "./recorrido.js";

const r1 = (v) => Math.round(v * 10) / 10;
const TAU = 2 * Math.PI;

// Interpolación periódica de Catmull-Rom entre los valores de los periodos.
function suave(vals, muestras) {
  const n = vals.length, v = (i) => vals[((i % n) + n) % n];
  return d3.range(muestras).map((s) => {
    const t = (s / muestras) * n, i = Math.floor(t), f = t - i;
    const p0 = v(i - 1), p1 = v(i), p2 = v(i + 1), p3 = v(i + 2);
    return {t, v: 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f)};
  });
}

// series: [{clave, nombre, corto, filas}] (uno o dos anillos; el primero va
//   adentro; `corto` rotula su promedio en el dibujo).
//   periodo(d): índice 0 a n−1; valor(d): % de diferencia con el promedio
//   periodos: rótulos cortos (["Ene", …]); dominio: la diferencia que llena
//   el máximo (fija); referencias: anillos rotulados ([−10, 10])
//   colorArriba(), colorAbajo(): tonos de cada lado; textoArriba, textoAbajo
//   formato(v): la cifra escrita («+8.1 %»); formatoReferencia(v): rótulo
//   de los anillos («+10 %»)
export function areaRadialPromedio(series, {
  ancho, periodo, valor, periodos, dominio = 20, referencias = [-10, 10], colorArriba, colorAbajo,
  textoArriba = "Más que el promedio", textoAbajo = "Menos que el promedio", textoBase = "Promedio", formato, formatoReferencia = formato, globo: g,
}) {
  const conDatos = series.filter((s) => s.filas?.length);
  if (!conDatos.length) return vacio();
  const n = periodos.length, dos = conDatos.length > 1;
  const S = Math.round(Math.max(280, Math.min(ancho, 600)));
  const margen = S < 360 ? 26 : 34;
  const R = S / 2 - margen, c = S / 2;
  const bases = dos ? [0.37 * R, 0.78 * R] : [0.56 * R];
  const A = (dos ? 0.19 : 0.36) * R;
  const rad = (base, v) => base + (Math.max(-dominio, Math.min(dominio, v)) / dominio) * A;
  // Ángulo del centro de cada periodo: 0 arriba, en el sentido del reloj; el
  // primer periodo empieza en las 12 y su centro queda a medio sector.
  const ang = (t) => ((t + 0.5) / n) * TAU;
  const pto = (a, r) => [c + r * Math.sin(a), c - r * Math.cos(a)];
  const circulo = (r) => `M${r1(c)},${r1(c - r)}A${r1(r)},${r1(r)} 0 1 1 ${r1(c)},${r1(c + r)}A${r1(r)},${r1(r)} 0 1 1 ${r1(c)},${r1(c - r)}Z`;
  const arriba = colorArriba(), abajo = colorAbajo();
  const halo = {stroke: P.fondo, "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round"};
  const tamChico = S < 400 ? 10 : 10.5;

  const capas = [], marcasTodas = [], textos = [], resumenes = [];
  let fuera = 0;
  conDatos.forEach((serie, k) => {
    const base = bases[dos ? k : 0];
    const porPeriodo = new Map(serie.filas.map((d) => [periodo(d), d]));
    const vals = d3.range(n).map((i) => { const d = porPeriodo.get(i); const v = d == null ? null : valor(d); return v == null || Number.isNaN(+v) ? null : +v; });
    fuera += vals.filter((v) => v != null && Math.abs(v) > dominio).length;
    const curva = suave(vals.map((v) => v ?? 0), n * 30);
    const polilinea = (f) => curva.map(({t, v}, s) => { const [x, y] = pto(ang(t), rad(base, f(v))); return `${s ? "L" : "M"}${r1(x)},${r1(y)}`; }).join("") + "Z";
    // Afuera: entre el círculo base y la curva donde está arriba; adentro, al revés.
    capas.push(svg`<path class="ar-area" d=${polilinea((v) => Math.max(v, 0)) + circulo(base)} fill=${arriba} fill-rule="evenodd" stroke="none" />`);
    capas.push(svg`<path class="ar-area" d=${polilinea((v) => Math.min(v, 0)) + circulo(base)} fill=${abajo} fill-rule="evenodd" stroke="none" />`);
    // Anillos de referencia y círculo base (el promedio).
    capas.push(svg`<g aria-hidden="true">
      ${referencias.map((rv) => svg`<path d=${circulo(rad(base, rv))} fill="none" stroke=${P.bordeFuerte} stroke-width="0.8" stroke-dasharray="2 3" />`)}
      <path d=${circulo(base)} fill="none" stroke=${P.tinta} stroke-width="1.8" />
    </g>`);
    // Marcas: un punto por periodo con su zona de captura (el sector entre
    // los dos extremos de la escala).
    const marcas = [];
    const maximo = d3.greatest(vals.map((v, i) => ({v, i})).filter((x) => x.v != null), (x) => x.v);
    const minimo = d3.least(vals.map((v, i) => ({v, i})).filter((x) => x.v != null), (x) => x.v);
    vals.forEach((v, i) => {
      const a = ang(i), a0 = (i / n) * TAU, a1 = ((i + 1) / n) * TAU;
      const rIn = base - A - 2, rOut = base + A + 2;
      const [x0, y0] = pto(a0, rIn), [x1, y1] = pto(a0, rOut), [x2, y2] = pto(a1, rOut), [x3, y3] = pto(a1, rIn);
      const zona = svg`<path d=${`M${r1(x0)},${r1(y0)}L${r1(x1)},${r1(y1)}A${r1(rOut)},${r1(rOut)} 0 0 1 ${r1(x2)},${r1(y2)}L${r1(x3)},${r1(y3)}A${r1(rIn)},${r1(rIn)} 0 0 0 ${r1(x0)},${r1(y0)}Z`} fill=${P.fondo} fill-opacity="0" stroke="none" />`;
      let punto;
      if (v == null) {
        const [px, py] = pto(a, base);
        punto = svg`<circle cx=${r1(px)} cy=${r1(py)} r="3.4" fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="1.6 1.2" />`;
      } else {
        const [px, py] = pto(a, rad(base, v));
        punto = svg`<circle cx=${r1(px)} cy=${r1(py)} r=${S < 400 ? 2.6 : 3.2} fill=${P.tinta} stroke=${P.fondo} stroke-width="1.2" />`;
      }
      const nodo = svg`<g class="marca-viva ar-marca" tabindex="-1">${zona}${punto}</g>`;
      nodo.style.setProperty("--i", i);
      const d = porPeriodo.get(i) ?? {};
      if (g) globoEn(nodo, g, {...d, _serie: serie.nombre, _clave: serie.clave, _periodo: i, _valor: v, _sinDato: v == null, _color: v == null ? P.tinta2 : v >= 0 ? arriba : abajo});
      marcas.push(nodo);
      // Cifra escrita: en los meses grandes (a la mitad de la escala o más) y
      // siempre en el mayor y el menor; con dos anillos, solo esos dos.
      const grande = v != null && (i === maximo?.i || i === minimo?.i || (!dos && S >= 420 && Math.abs(v) >= dominio / 4));
      if (grande) {
        const afuera = v >= 0;
        const rr = rad(base, v) + (afuera ? 11 : -11);
        const [tx, ty] = pto(a, rr);
        const t = formato(v), sx = Math.sin(a);
        const lado = Math.abs(sx) < 0.3 ? "middle" : (sx > 0) === afuera ? "start" : "end";
        textos.push(svg`<text x=${r1(tx)} y=${r1(ty + 3.5)} text-anchor=${lado} font-size=${tamChico} font-weight="700" fill=${P.tinta} ${halo} aria-hidden="true">${t}</text>`);
      }
    });
    recorrido(marcas, {inicial: maximo?.i ?? 0});
    marcasTodas.push(svg`<g class="ar-anillo" role="group" aria-label=${serie.nombre}>${marcas}</g>`);
    const faltan = vals.map((v, i) => (v == null ? periodos[i] : null)).filter(Boolean);
    resumenes.push(`${serie.nombre}: el mayor, ${maximo ? `${periodos[maximo.i]}, ${formato(maximo.v)}` : SIN_DATO}; el menor, ${minimo ? `${periodos[minimo.i]}, ${formato(minimo.v)}` : SIN_DATO}${faltan.length ? `; ${SIN_DATO.toLowerCase()} en ${faltan.join(", ")}` : ""}`);
    // Rótulos de los anillos de referencia y del promedio, junto al eje de
    // las 12 (a la izquierda, donde empieza el ciclo).
    // Con dos anillos, el promedio de cada uno lleva el nombre corto del
    // grupo y solo el de afuera rotula sus anillos de referencia (la escala
    // es la misma).
    const ys = [{v: 0, t: dos ? serie.corto ?? serie.nombre : textoBase}, ...(dos && k === 0 ? [] : referencias.map((rv) => ({v: rv, t: formatoReferencia(rv)})))];
    for (const {v, t} of ys) {
      const y = c - rad(base, v);
      textos.push(svg`<text x=${r1(c - 4)} y=${r1(y + 3.5)} text-anchor="end" font-size=${tamChico - 0.5} font-weight=${v === 0 ? 700 : 400} fill=${P.tinta2} ${halo} aria-hidden="true">${t}</text>`);
    }
    // Nombre del anillo: con dos, abajo y sobre su círculo base; con uno, al centro.
    if (!dos) textos.push(svg`<text x=${r1(c)} y=${r1(c + 4)} text-anchor="middle" font-size=${tamChico + 1.5} font-weight="700" fill=${P.tinta} ${halo} aria-hidden="true">${serie.nombre}</text>`);
  });
  // Raya de las 12: donde empieza y termina el ciclo.
  const raya = svg`<line x1=${c} x2=${c} y1=${r1(c - R - 6)} y2=${r1(c - (bases[0] - A) + 4)} stroke=${P.borde} stroke-width="0.8" aria-hidden="true" />`;
  // Periodos alrededor, por fuera de todo.
  const rotulos = periodos.map((t, i) => {
    const a = ang(i), [x, y] = pto(a, R + 14), sx = Math.sin(a);
    return svg`<text x=${r1(x)} y=${r1(y + 4)} text-anchor=${Math.abs(sx) < 0.3 ? "middle" : sx > 0 ? "start" : "end"} font-size=${tamChico + 0.5} fill=${P.tinta2} aria-hidden="true">${t}</text>`;
  });
  const ticks = d3.range(n).map((i) => { const [x0, y0] = pto((i / n) * TAU, R + 2), [x1, y1] = pto((i / n) * TAU, R + 7); return svg`<line x1=${r1(x0)} y1=${r1(y0)} x2=${r1(x1)} y2=${r1(y1)} stroke=${P.bordeFuerte} stroke-width="0.8" />`; });
  const aro = svg`<path d=${circulo(R + 2)} fill="none" stroke=${P.borde} stroke-width="0.8" />`;
  const nodo = svg`<svg class="area-radial-promedio" width=${S} height=${S} viewBox="0 0 ${S} ${S}" role="group" aria-label=${`Diferencia de cada periodo con el promedio. ${resumenes.join(". ")}.`} style="max-width:100%;height:auto;overflow:visible;font-family:var(--sans-serif)">
    <g aria-hidden="true">${aro}${ticks}</g>${capas}${raya}<g aria-hidden="true">${rotulos}</g>${textos}${marcasTodas}
  </svg>`;
  const items = [{color: arriba, texto: textoArriba}, {color: abajo, texto: textoAbajo}];
  const extra = html`<div class="leyenda-items">
    <span class="leyenda-item"><svg width="22" height="12" aria-hidden="true"><line x1="1" y1="6" x2="21" y2="6" stroke=${P.tinta} stroke-width="1.8" /></svg><span>Círculo: ${textoBase.toLowerCase()}</span></span>
    <span class="leyenda-item"><svg width="22" height="12" aria-hidden="true"><line x1="1" y1="6" x2="21" y2="6" stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="2 3" /></svg><span>Anillos: ${referencias.map(formatoReferencia).join(" y ")}</span></span>
    <span class="leyenda-item"><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="3.4" fill=${P.tinta} /></svg><span>Valor de cada mes</span></span>
  </div>`;
  const anillos = dos ? html`<p class="ar-anillos">Anillo de adentro: <strong>${conDatos[0].nombre}</strong> · anillo de afuera: <strong>${conDatos[1].nombre}</strong>. Cada uno tiene su propio promedio.</p>` : "";
  const forma = html`<div class="forma ar-forma"><div class="ar-leyendas">${leyendaItems(items)}${extra}${anillos}</div>${nodo}</div>`;
  forma.fuera = fuera;
  return forma;
}

