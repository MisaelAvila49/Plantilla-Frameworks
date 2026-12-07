// formas/cuadrados-intervalo.js
// ¿Qué tan precisa es la cifra de cada entidad? Mosaico del país (REJILLA de
// geografia.js) en el que cada entidad es una casilla cuadrada que vale 100 %.
// Dentro, tres cuadrados concéntricos: el macizo tiene el LADO proporcional a
// la estimación; el contorno exterior, el límite superior de su intervalo de
// 95 %, y el contorno punteado interior, el límite inferior. Un intervalo
// angosto deja los tres cuadrados casi pegados; uno ancho se ve como un marco
// grueso alrededor del macizo. El lado (no el área) es proporcional, para que
// la distancia entre bordes se lea en puntos: a cada lado del macizo queda la
// mitad del margen de error.
// Técnica del Atlante geopolitico dell'acqua, pág. 35 («Fiumi di plastica»:
// cuadrado macizo = estimación mínima dentro del cuadrado de contorno =
// máxima, sobre una coropleta), llevada aquí a la incertidumbre de una
// estimación por encuesta; la entidad sin dato lleva un círculo punteado
// rotulado, como en la pág. 56 («L'acqua imbottigliata»).
// El valor se lee siempre escrito bajo la casilla; la casilla puede pintarse
// con la rampa del tono de tema por la estimación (`fondo`). La estimación
// poco precisa (coeficiente de variación mayor a 30 % o menos de 30 casos,
// `pocoPrecisa` de formato.js) lleva trama y asterisco. Debajo de cierto
// ancho el mosaico no cabe con cifras legibles y las casillas se ordenan de
// mayor a menor en una rejilla.
// No: comparar la cifra entre entidades con exactitud (puntos con intervalo o
// lollipop), valores negativos o sin tope natural (la casilla es el 100 %),
// ni cuando el error no se conoce (sin error no hay marco que dibujar).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P, tintaSobre} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct, pctEje, pocoPrecisa, SIN_DATO} from "../formato.js";
import {ENTIDADES, REJILLA, REJILLA_COLUMNAS, REJILLA_FILAS} from "../geografia.js";
import {leyendaContinua, TIPO, vacio} from "./comun.js";

// Parte de la rampa que se usa en el fondo de la casilla: la mitad clara, para
// que el cuadrado macizo en tinta conserve contraste encima (3:1 o más).
const TOPE_RAMPA = 0.45;
// Límites del intervalo de 95 %, acotados a la casilla (0 a 100).
export const limites = (v, ee) => (v == null || ee == null ? {inf: null, sup: null} : {inf: Math.max(0, v - 1.96 * ee), sup: Math.min(100, v + 1.96 * ee)});

let serie = 0;

// valores: Map de clave de entidad (dos dígitos) al dato. valor(d) en 0-100,
// ee(d) error estándar en puntos, casos(d) casos de muestra (para el aviso).
// referencia: dato de todo el país (opcional), va en una casilla aparte.
// fondo: null o la rampa (rampaTema) con que se pinta la casilla por la
// estimación. rotuloFondo: título de su leyenda.
export function cuadradosIntervalo(valores, {ancho, valor, ee, casos = () => null, referencia = null, fondo = null, rotuloFondo = "Estimación", globo: g}) {
  if (!valores.size) return vacio();
  const id = `ci-${++serie}`;
  const datos = ENTIDADES.map((e) => {
    const d = valores.get(e.cve) ?? null;
    const v = d == null ? null : valor(d), err = d == null ? null : ee(d);
    const hay = v != null && !Number.isNaN(+v);
    return {e, d, v: hay ? +v : null, ee: hay ? err : null, ...limites(hay ? +v : null, hay ? err : null),
      debil: hay && pocoPrecisa({valor: v, ee: err, casos: d == null ? null : casos(d)})};
  });
  const ref = referencia == null ? null : (() => {
    const v = valor(referencia), err = ee(referencia);
    return {e: {cve: "00", nombre: "Todo el país", corto: "PAÍS"}, d: referencia, v, ee: err, ...limites(v, err), debil: pocoPrecisa({valor: v, ee: err, casos: casos(referencia)}), ref: true};
  })();

  // Acomodo: el mosaico del país si cada casilla cabe con su cifra (40 px o
  // más); si no, una rejilla ordenada de mayor a menor.
  const hueco = 5;
  const mosaico = Math.floor(ancho / REJILLA_COLUMNAS) - hueco >= 40;
  const columnas = mosaico ? REJILLA_COLUMNAS : Math.max(4, Math.min(8, Math.floor(ancho / 60)));
  const t = Math.floor(Math.min(84, ancho / columnas));
  const q = t - hueco;                         // lado de la casilla = 100 %
  const arriba = q >= 56 ? 14 : 12, abajo = q >= 56 ? 17 : 15;
  const alto = arriba + q + abajo + 4;         // alto de una celda
  const letraValor = q >= 60 ? TIPO.valor : q >= 48 ? 11 : 10;
  const letraNombre = q >= 56 ? 10.5 : 9.5;
  // Posición de cada casilla: la de la rejilla publicada, o el orden por valor
  // (la referencia primero y las entidades sin dato al final).
  let celdas;
  if (mosaico) {
    celdas = datos.map((x) => ({...x, c: REJILLA[x.e.cve][0], f: REJILLA[x.e.cve][1]}));
    // La casilla del país va en el hueco del noreste del mosaico, lejos de las entidades.
    if (ref) celdas.push({...ref, c: REJILLA_COLUMNAS - 2, f: 0});
  } else {
    const orden = [...(ref ? [ref] : []), ...d3.sort(datos.filter((x) => x.v != null), (x) => -x.v), ...datos.filter((x) => x.v == null)];
    celdas = orden.map((x, k) => ({...x, c: k % columnas, f: Math.floor(k / columnas)}));
  }
  const filas = mosaico ? REJILLA_FILAS : Math.ceil(celdas.length / columnas);
  const W = columnas * t, H = filas * alto;
  const k = q / 100;
  const tonoFondo = (v) => (fondo && v != null ? fondo.interpolar(TOPE_RAMPA * Math.max(0, Math.min(1, (v - fondo.dominio[0]) / (fondo.dominio[1] - fondo.dominio[0])))) : P.rejilla);

  // Los tres cuadrados de una casilla de lado `q`, centrados en (cx, cy).
  const cuadrados = (x, cx, cy, escala = k) => {
    const lado = (v) => Math.max(0, v * escala);
    const sup = lado(x.sup ?? x.v), est = lado(x.v), inf = lado(x.inf ?? 0);
    return svg`<rect x=${cx - sup / 2} y=${cy - sup / 2} width=${sup} height=${sup} fill="none" stroke=${P.tinta} stroke-width="1.25" />
      <rect x=${cx - est / 2} y=${cy - est / 2} width=${est} height=${est} fill=${P.tinta} />
      ${inf >= 3 ? svg`<rect x=${cx - inf / 2} y=${cy - inf / 2} width=${inf} height=${inf} fill="none" stroke=${P.fondo} stroke-width="1.1" stroke-dasharray="2.5 2" />` : ""}`;
  };

  const casilla = (x) => {
    const x0 = x.c * t + hueco / 2, y0 = x.f * alto + arriba;
    const cx = q / 2, cy = q / 2;
    const fondoCasilla = x.v == null ? P.sinDato : tonoFondo(x.v);
    const cifra = x.v == null ? SIN_DATO : `${pct(x.v)}${x.debil ? "*" : ""}`;
    const nodo = svg`<g class="marca-viva" tabindex="0" transform=${`translate(${x0},${y0})`}>
      <rect width=${q} height=${q} rx="2" fill=${fondoCasilla} stroke=${x.ref ? P.bordeFuerte : "none"} stroke-width="1" />
      ${x.debil ? svg`<rect width=${q} height=${q} rx="2" fill=${`url(#${id}-trama)`} />` : ""}
      ${x.v == null
        ? svg`<circle cx=${cx} cy=${cy} r=${q * 0.3} fill="none" stroke=${P.tinta3} stroke-width="1.3" stroke-dasharray="3 2.5" />`
        : cuadrados(x, cx, cy)}
      <text x="0" y="-3.5" font-size=${letraNombre} font-weight="700" fill=${x.ref ? P.tinta : P.tinta2}>${x.ref ? (mosaico && q >= 56 ? "Todo el país" : "PAÍS") : x.e.corto}</text>
      <text x=${q / 2} y=${q + abajo - 4} text-anchor="middle" font-size=${x.v == null ? letraValor - 1 : letraValor} font-weight=${x.v == null ? 400 : 700} fill=${x.v == null ? P.tinta3 : P.tinta}>${cifra}</text>
    </g>`;
    if (g) globoEn(nodo, g, {...(x.d ?? {}), cve: x.e.cve, nombre: x.e.nombre, _inf: x.inf, _sup: x.sup, _debil: x.debil, _sinDato: x.v == null});
    return nodo;
  };

  const conDato = datos.filter((x) => x.v != null);
  const debiles = datos.filter((x) => x.debil), sinDato = datos.filter((x) => x.v == null);
  const mayor = d3.greatest(conDato, (x) => x.v), menor = d3.least(conDato, (x) => x.v);
  const anchoMax = d3.greatest(conDato, (x) => x.sup - x.inf), angosto = d3.least(conDato, (x) => x.sup - x.inf);
  const resumen = conDato.length
    ? `${mosaico ? "Mosaico del país" : "Rejilla ordenada de mayor a menor"} con ${datos.length} entidades: cuadrado macizo con la estimación y contornos con su intervalo de 95 %. ` +
      `Mayor: ${mayor.e.nombre}, ${pct(mayor.v)}; menor: ${menor.e.nombre}, ${pct(menor.v)}. ` +
      `Intervalo más ancho: ${anchoMax.e.nombre}, de ${pct(anchoMax.inf)} a ${pct(anchoMax.sup)}; más angosto: ${angosto.e.nombre}, de ${pct(angosto.inf)} a ${pct(angosto.sup)}.` +
      (debiles.length ? ` ${debiles.length} con estimación poco precisa.` : "") + (sinDato.length ? ` ${sinDato.length} sin dato: ${sinDato.map((x) => x.e.nombre).join(", ")}.` : "")
    : "Ninguna entidad tiene dato para esta selección.";
  const grafica = svg`<svg class="cuadrados-intervalo" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <defs><pattern id=${`${id}-trama`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke=${P.tinta3} stroke-width="1" /></pattern></defs>
    ${celdas.map(casilla)}
  </svg>`;

  // Leyenda: un ejemplo dibujado con los tres cuadrados y sus rótulos, la
  // trama y el círculo de «sin dato» (solo si aparecen) y la rampa del fondo.
  const qe = 78, ej = {v: 50, inf: 34, sup: 66};
  const ejemplo = html`<div class="ci-ejemplo">
    <svg width="372" height=${qe + 24} viewBox=${`0 0 372 ${qe + 24}`} role="img" aria-label="Ejemplo de casilla: la casilla entera vale 100 %. El cuadrado macizo es la estimación, 50 %; el contorno exterior es el límite superior del intervalo de 95 %, 66 %, y el contorno punteado interior, el límite inferior, 34 %." style="max-width:100%;height:auto;overflow:visible">
      <g transform="translate(1,4)">
        <rect width=${qe} height=${qe} rx="2" fill=${tonoFondo(ej.v)} />
        ${cuadrados(ej, qe / 2, qe / 2, qe / 100)}
        <text x=${qe / 2} y=${qe + 16} text-anchor="middle" font-size="11.5" fill=${P.tinta2}>Casilla = 100 %</text>
      </g>
      ${[
        {y: 4 + qe / 2 - (ej.sup * qe / 100) / 2, x: 1 + qe / 2 + (ej.sup * qe / 100) / 2, texto: `Límite superior del intervalo de 95 % (${pctEje(ej.sup)} %)`, ty: 14},
        {y: 4 + qe / 2, x: 1 + qe / 2 + (ej.v * qe / 100) / 2, texto: `Estimación (${pctEje(ej.v)} %)`, ty: 4 + qe / 2 + 4},
        {y: 4 + qe / 2 + (ej.inf * qe / 100) / 2, x: 1 + qe / 2 + (ej.inf * qe / 100) / 2 - 2, texto: `Límite inferior, punteado (${pctEje(ej.inf)} %)`, ty: qe - 2},
      ].map((r) => svg`<g>
        <polyline points=${`${r.x},${r.y} ${qe + 12},${r.ty - 4} ${qe + 18},${r.ty - 4}`} fill="none" stroke=${P.regla} stroke-width="0.9" />
        <circle cx=${r.x} cy=${r.y} r="1.8" fill=${P.regla} />
        <text x=${qe + 21} y=${r.ty} font-size="11.5" fill=${P.tinta}>${r.texto}</text>
      </g>`)}
    </svg>
    <p class="ci-nota">El lado de cada cuadrado, no su área, es proporcional a la cifra: a cada lado del macizo queda la mitad del margen.</p>
  </div>`;
  const marcas = [
    debiles.length ? html`<span class="leyenda-item"><svg width="16" height="16" aria-hidden="true"><defs><pattern id=${`${id}-trama-ley`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke=${P.tinta3} stroke-width="1" /></pattern></defs><rect x="0.5" y="0.5" width="15" height="15" rx="2" fill=${P.rejilla} stroke=${P.bordeFuerte} stroke-width="0.8" /><rect x="0.5" y="0.5" width="15" height="15" rx="2" fill=${`url(#${id}-trama-ley)`} /></svg><span>Trama y *: estimación poco precisa (error mayor a 30 % de la cifra o menos de 30 casos)</span></span>` : "",
    sinDato.length ? html`<span class="leyenda-item"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke=${P.tinta3} stroke-width="1.3" stroke-dasharray="3 2.5" /></svg><span>${SIN_DATO}: la muestra no alcanza para publicar la cifra</span></span>` : "",
  ].filter(Boolean);
  const rampa = fondo ? leyendaContinua({dominio: fondo.dominio, interpolar: (u) => fondo.interpolar(TOPE_RAMPA * u)}, {titulo: rotuloFondo, ancho: 220, sinDato: false}) : "";
  const nodo = html`<div class="forma ci-forma">
    <div class="ci-leyendas">${ejemplo}<div class="ci-claves">${rampa}${marcas.length ? html`<div class="leyenda-items ci-marcas">${marcas}</div>` : ""}</div></div>
    ${mosaico ? "" : html`<p class="ci-nota">Entidades ordenadas de la estimación mayor a la menor; las que no tienen dato van al final.</p>`}
    <div class="ci-lienzo">${grafica}</div>
  </div>`;
  nodo.filas = datos;
  return nodo;
}
