// formas/casas-mosaico.js
// ¿Qué servicios tienen las viviendas de cada entidad, todos a la vez, y
// cómo cambiaron de un censo a otro? Una CASA esquemática por entidad sobre
// el mosaico del país (REJILLA de geografia.js). Cada parte de la casa es un
// porcentaje de viviendas y se LLENA desde abajo en esa proporción, con la
// misma escala fija en todas las casas (vacía = 0 %, llena = 100 %):
//   techo     drenaje (el área pintada del triángulo es el porcentaje),
//   ventanas  internet,
//   puerta    agua entubada,
//   piso      piso de tierra: se llena de izquierda a derecha en gris oscuro
//             (lo que falta en el techo es carencia; aquí, lo pintado),
//   fondo     hacinamiento, en cuatro tonos de gris por rangos fijos.
// Con `etapas`, la misma casa se redibuja en fila para cada censo de una
// entidad, con sus cifras escritas debajo (lectura por etapas).
//
// Técnica de Lázaro Gamio, «The Emoji States of America» (Axios, 2017): un
// glifo compuesto por entidad sobre un mosaico del país, cada rasgo una
// variable. Las caras se cambiaron por una casa: con temas como
// discapacidad o lengua, un rostro triste se leería como estigma sobre las
// personas, y la casa habla de la vivienda, que es lo que se mide. El modo
// por etapas viene de Fernando Baptista, «Streams of Life» (National
// Geographic): el mismo esquema redibujado en cada etapa, de izquierda a
// derecha, para ver qué cambia.
// El valor se lee en el globo de cada parte, en la tabla y, por etapas, en
// las cifras escritas (R74): el llenado es posición dentro de la parte.
// No: comparar con precisión una sola variable entre entidades (lollipop o
// tabla con barras), variables que no son porcentajes de 0 a 100, ni más
// de cinco rasgos (la casa deja de aprenderse con una leyenda).
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct} from "../formato.js";
import {ENTIDADES, REGIONES, REJILLA, REJILLA_COLUMNAS, REJILLA_FILAS} from "../geografia.js";
import {TIPO, vacio} from "./comun.js";
import {recorrido} from "./recorrido.js";

const hay = (v) => v != null && v !== "" && Number.isFinite(+v);
const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const PARTES = ["techo", "ventanas", "puerta", "piso"];

// Tono del fondo por rangos fijos: cuatro grises de la paleta, del más
// cercano al fondo de la página (poco) al más marcado (mucho).
const grises = () => [P.fondo2, P.rejilla, P.apagado, P.contexto];
export const claseFondo = (cortes, v) => (hay(v) ? cortes.filter((c) => +v >= c).length : -1);
const tonoFondo = (cortes, v) => { const k = claseFondo(cortes, v); return k < 0 ? P.sinDato : grises()[k]; };

// Geometría de la casa dentro de una caja de lado s con esquina en (x, y).
function geometria(x, y, s) {
  const X = (u) => x + u * s, Y = (u) => y + u * s;
  return {
    techo: {x0: X(0.02), x1: X(0.98), base: Y(0.42), cima: Y(0.04), cx: X(0.5)},
    muro: {x: X(0.1), y: Y(0.42), w: s * 0.8, h: s * 0.46},
    ventanas: [{x: X(0.17), y: Y(0.5), w: s * 0.2, h: s * 0.18}, {x: X(0.63), y: Y(0.5), w: s * 0.2, h: s * 0.18}],
    puerta: {x: X(0.41), y: Y(0.58), w: s * 0.18, h: s * 0.3},
    piso: {x: X(0.02), y: Y(0.9), w: s * 0.96, h: s * 0.1},
  };
}

// Trapecio del techo con el ÁREA pintada igual al porcentaje: la altura
// pintada es 1 − √(1 − p) de la del triángulo.
function techoLleno(t, p) {
  const f = 1 - Math.sqrt(1 - acotar(p, 0, 100) / 100);
  const yc = t.base - f * (t.base - t.cima), medio = ((t.x1 - t.x0) / 2) * (1 - f);
  return `M${t.x0},${t.base}L${t.x1},${t.base}L${t.cx + medio},${yc}L${t.cx - medio},${yc}Z`;
}
const techoD = (t) => `M${t.x0},${t.base}L${t.cx},${t.cima}L${t.x1},${t.base}Z`;

// Una casa. `d` es el dato (null en la leyenda, que usa `ejemplo`).
// Devuelve {nodo, marcas} con las partes enfocables.
function casa(x, y, s, d, rasgos, {ejemplo = null, cortes, globos = null, conFondo = true}) {
  const g = geometria(x, y, s);
  const val = (r) => (ejemplo ? ejemplo[r] : rasgos[r].valor(d));
  const grosor = s >= 90 ? 1.3 : s >= 50 ? 1 : 0.8;
  const contorno = {stroke: P.tinta2, "stroke-width": grosor};
  const punteado = s >= 50 ? "3 2" : "2 1.5";
  const marcas = [];
  const parte = (r, cuerpo) => {
    const vivo = !ejemplo && globos?.[r] && d;
    const nodo = svg`<g class=${vivo ? "cm-parte marca-viva" : "cm-parte"} data-parte=${r} tabindex=${vivo ? 0 : null}>${cuerpo}</g>`;
    if (vivo) { globoEn(nodo, globos[r], d); marcas.push(nodo); }
    return nodo;
  };
  const rect = (b, attrs) => svg`<rect x=${b.x} y=${b.y} width=${b.w} height=${b.h} fill=${attrs.fill} stroke=${attrs.stroke ?? "none"} stroke-width=${attrs["stroke-width"] ?? 0} stroke-dasharray=${attrs.dash ?? null} />`;
  // Rectángulo que se llena desde abajo con p (0 a 100).
  const lleno = (b, p) => { const h = (b.h * acotar(p, 0, 100)) / 100; return {...b, y: b.y + b.h - h, h}; };

  const vF = val("fondo");
  const fondo = conFondo ? parte("fondo", svg`<rect class="cm-fondo" x=${x - s * 0.1} y=${y - s * 0.08} width=${s * 1.2} height=${s * 1.2} rx=${Math.max(3, s * 0.06)}
    fill=${tonoFondo(cortes, vF)} stroke=${hay(vF) ? P.borde : P.bordeFuerte} stroke-width="0.8" stroke-dasharray=${hay(vF) ? null : punteado} />`) : "";

  // Muro (contexto: no mide nada). No toma el puntero: sobre el muro se lee
  // el fondo, que es el hacinamiento de la casa.
  const muro = svg`<rect x=${g.muro.x} y=${g.muro.y} width=${g.muro.w} height=${g.muro.h} fill=${P.fondo} stroke=${P.tinta2} stroke-width=${grosor} aria-hidden="true" pointer-events="none" />`;

  const vT = val("techo");
  const techo = parte("techo", hay(vT)
    ? svg`<path d=${techoD(g.techo)} fill=${P.fondo} stroke="none" /><path class="cm-lleno" d=${techoLleno(g.techo, +vT)} fill=${P.serie} /><path class="cm-borde" d=${techoD(g.techo)} fill="none" stroke=${P.tinta2} stroke-width=${grosor} stroke-linejoin="round" />`
    : svg`<path class="cm-borde" d=${techoD(g.techo)} fill=${P.fondo} stroke=${P.tinta3} stroke-width=${grosor} stroke-dasharray=${punteado} stroke-linejoin="round" />`);

  const vV = val("ventanas");
  const ventanas = parte("ventanas", g.ventanas.map((b) => (hay(vV)
    ? svg`${rect(b, {fill: P.fondo})}${rect(lleno(b, +vV), {fill: P.serie})}${svg`<rect class="cm-borde" x=${b.x} y=${b.y} width=${b.w} height=${b.h} fill="none" stroke=${P.tinta2} stroke-width=${grosor} />`}`
    : svg`<rect class="cm-borde" x=${b.x} y=${b.y} width=${b.w} height=${b.h} fill=${P.fondo} stroke=${P.tinta3} stroke-width=${grosor} stroke-dasharray=${punteado} />`)));

  const vP = val("puerta");
  const b = g.puerta;
  const puerta = parte("puerta", hay(vP)
    ? svg`${rect(b, {fill: P.fondo})}${rect(lleno(b, +vP), {fill: P.serie})}<rect class="cm-borde" x=${b.x} y=${b.y} width=${b.w} height=${b.h} fill="none" stroke=${P.tinta2} stroke-width=${grosor} />`
    : svg`<rect class="cm-borde" x=${b.x} y=${b.y} width=${b.w} height=${b.h} fill=${P.fondo} stroke=${P.tinta3} stroke-width=${grosor} stroke-dasharray=${punteado} />`);

  // Piso: se llena de izquierda a derecha con el porcentaje (gris oscuro).
  const vS = val("piso"), f = g.piso;
  const piso = parte("piso", hay(vS)
    ? svg`<rect x=${f.x} y=${f.y} width=${f.w} height=${f.h} fill=${P.fondo} /><rect class="cm-lleno" x=${f.x} y=${f.y} width=${(f.w * acotar(+vS, 0, 100)) / 100} height=${f.h} fill=${P.tinta2} /><rect class="cm-borde" x=${f.x} y=${f.y} width=${f.w} height=${f.h} fill="none" stroke=${P.tinta2} stroke-width=${grosor} />`
    : svg`<rect class="cm-borde" x=${f.x} y=${f.y} width=${f.w} height=${f.h} fill=${P.fondo} stroke=${P.tinta3} stroke-width=${grosor} stroke-dasharray=${punteado} />`);

  return {nodo: svg`<g class="cm-casa">${fondo}${muro}${techo}${ventanas}${puerta}${piso}</g>`, marcas, g};
}

// Resumen escrito de una casa, para el nombre accesible.
const resumen = (d, rasgos) => ["techo", "ventanas", "puerta", "piso", "fondo"].map((r) => `${rasgos[r].texto}: ${hay(rasgos[r].valor(d)) ? pct(+rasgos[r].valor(d)) : "sin dato"}`).join("; ");

// Leyenda dibujada: una casa grande explicada parte por parte, la escala
// del llenado y los rangos del fondo.
function leyenda(rasgos, cortes, {textoCortes}) {
  const s = 92, x = 14, y = 14;
  const ejemplo = {techo: 70, ventanas: 50, puerta: 85, piso: 30, fondo: cortes[1]};
  const {nodo, g} = casa(x, y, s, null, rasgos, {ejemplo, cortes});
  const xr = x + s * 1.1 + 22;
  // Rótulos a la derecha, uno cada 22 px, con una línea a su parte.
  const rotulos = [
    {r: "techo", desde: [g.techo.cx + s * 0.16, g.techo.cima + s * 0.16]},
    {r: "ventanas", desde: [g.ventanas[1].x + g.ventanas[1].w, g.ventanas[1].y + g.ventanas[1].h / 2]},
    {r: "puerta", desde: [g.puerta.x + g.puerta.w, g.puerta.y + g.puerta.h * 0.6]},
    {r: "piso", desde: [g.piso.x + g.piso.w * 0.66, g.piso.y + g.piso.h / 2]},
    {r: "fondo", desde: [x + s * 1.06, y + s * 1.08]},
  ].map((o, i) => ({...o, y: y + 6 + i * 23}));
  const W = xr + 190, H = Math.max(y + s * 1.12 + 6, rotulos.at(-1).y + 8);
  const dibujo = svg`<svg class="cm-leyenda-casa" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="img" aria-label=${`Cómo se lee la casa: techo, ${rasgos.techo.texto}; ventanas, ${rasgos.ventanas.texto}; puerta, ${rasgos.puerta.texto}; piso, ${rasgos.piso.texto}; fondo, ${rasgos.fondo.texto}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <g aria-hidden="true">${nodo}
    ${rotulos.map((o) => svg`<path d=${`M${o.desde[0]},${o.desde[1]}L${xr - 6},${o.y - 4}`} fill="none" stroke=${P.regla} stroke-width="0.8" />
      <circle cx=${o.desde[0]} cy=${o.desde[1]} r="1.8" fill=${P.tinta} />
      <text x=${xr} y=${o.y} font-size=${TIPO.valor} fill=${P.tinta}><tspan font-weight="700">${{techo: "Techo", ventanas: "Ventanas", puerta: "Puerta", piso: "Piso", fondo: "Fondo"}[o.r]}</tspan><tspan fill=${P.tinta2}>${` · ${rasgos[o.r].texto}`}</tspan></text>`)}
    </g></svg>`;
  // Escala del llenado: cuatro ventanas de muestra (0, 25, 50, 100 %).
  const muestras = [0, 25, 50, 100];
  const escala = svg`<svg width="238" height="38" viewBox="-6 0 238 38" role="img" aria-label="Escala del llenado: vacía es 0 %, a la mitad 50 %, llena 100 %." style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <g aria-hidden="true">${muestras.map((p, i) => { const bx = 4 + i * 58, h = 18 * p / 100; return svg`<rect x=${bx} y="2" width="18" height="18" fill=${P.fondo} stroke=${P.tinta2} /><rect x=${bx} y=${20 - h} width="18" height=${h} fill=${P.serie} /><rect x=${bx} y="2" width="18" height="18" fill="none" stroke=${P.tinta2} /><text x=${bx + 9} y="34" text-anchor="middle" font-size="11.5" fill=${P.tinta2}>${p} %</text>`; })}</g></svg>`;
  const fondos = html`<div class="cm-rangos" role="img" aria-label=${`${rasgos.fondo.texto}, rangos del fondo: ${textoCortes.join(", ")}`}>${textoCortes.map((t, k) => html`<span class="cm-rango"><i style=${`background:${grises()[k]}`}></i>${t}</span>`)}</div>`;
  return html`<div class="cm-leyenda">
    ${dibujo}
    <div class="cm-claves">
      <p><strong>Cada parte se llena desde abajo</strong> con el porcentaje de viviendas que tienen el servicio; el piso se llena de izquierda a derecha con las que tienen piso de tierra. La escala es la misma en todas las casas:</p>
      ${escala}
      <p><strong>Fondo:</strong> ${rasgos.fondo.texto.toLowerCase()}, por rangos.</p>
      ${fondos}
      <p class="cm-nota">Borde punteado: sin dato.</p>
    </div>
  </div>`;
}

// casasMosaico(valores, {ancho, rasgos, cortes, textoCortes, nombre, globos, etapas})
//   valores: Map de clave de entidad (dos dígitos) al dato.
//   rasgos: {techo, ventanas, puerta, piso, fondo}, cada uno {valor: (d) =>
//     porcentaje o null, texto: "Drenaje"}.
//   cortes: límites de los rangos del fondo, p. ej. [10, 20, 30]; textoCortes,
//     sus rótulos (uno más que cortes).
//   globos: {techo: globo(...), ...} uno por rasgo.
//   etapas: [{etiqueta: "2000", dato}] para la fila de una sola entidad; con
//     etapas, `valores` se ignora.
export function casasMosaico(valores, {ancho, rasgos, cortes = [10, 20, 30], textoCortes = null, nombre = (d) => d.entidad, globos = null, etapas = null, unidad = "entidades"}) {
  const rotulosCortes = textoCortes ?? [`menos de ${cortes[0]} %`, ...cortes.slice(1).map((c, i) => `${cortes[i]} a ${c} %`), `${cortes.at(-1)} % o más`];
  const ley = leyenda(rasgos, cortes, {textoCortes: rotulosCortes});
  if (etapas) return conEtapas(etapas, {ancho, rasgos, cortes, globos, nombre, ley});
  if (!valores?.size) return vacio();
  // Mosaico del país mientras cada casilla mida 46 px o más; abajo de eso,
  // rejilla por región (las casas no se leerían a menos de 40 px).
  const tMosaico = Math.floor(Math.min(84, ancho / REJILLA_COLUMNAS));
  const porRegion = tMosaico < 46;
  const casillas = [];
  let W, H;
  if (!porRegion) {
    const t = tMosaico, alto = t * 1.2;
    W = t * REJILLA_COLUMNAS; H = Math.ceil(alto * REJILLA_FILAS);
    for (const e of ENTIDADES) { const [c, f] = REJILLA[e.cve]; casillas.push({e, x: c * t, y: f * alto, t}); }
  } else {
    const cols = Math.max(4, Math.floor(ancho / 62)), t = Math.floor(ancho / cols), alto = t * 1.2;
    let y = 0;
    for (const r of REGIONES) {
      const lista = ENTIDADES.filter((e) => e.region === r);
      casillas.push({titulo: r, y: y + 14});
      y += 22;
      lista.forEach((e, i) => casillas.push({e, x: (i % cols) * t, y: y + Math.floor(i / cols) * alto, t}));
      y += Math.ceil(lista.length / cols) * alto + 6;
    }
    W = cols * t; H = Math.ceil(y);
  }
  const grupos = [];
  const filas = [];
  for (const k of casillas) {
    if (k.titulo) { grupos.push(svg`<text x="2" y=${k.y} font-size="12.5" font-weight="700" fill=${P.tinta2}>${k.titulo}</text>`); continue; }
    const d = valores.get(k.e.cve) ?? null;
    const s = k.t * 0.74, x0 = k.x + k.t * 0.13, y0 = k.y + k.t * 0.1;
    const tam = k.t >= 64 ? 11 : 9.5;
    if (!d) {
      grupos.push(svg`<g aria-hidden="true"><rect x=${x0 - s * 0.1} y=${y0 - s * 0.08} width=${s * 1.2} height=${s * 1.2} rx="4" fill="none" stroke=${P.bordeFuerte} stroke-dasharray="3 2" />
        <text x=${x0 + s / 2} y=${y0 + s * 0.6} text-anchor="middle" font-size="9.5" font-style="italic" fill=${P.tinta2}>Sin dato</text>
        <text x=${x0 + s / 2} y=${k.y + k.t * 1.17} text-anchor="middle" font-size=${tam} font-weight="700" fill=${P.tinta}>${k.e.corto}</text></g>`);
      filas.push({e: k.e, d: null});
      continue;
    }
    const c = casa(x0, y0, s, d, rasgos, {cortes, globos});
    recorrido(c.marcas);
    grupos.push(svg`<g class="cm-celda" role="group" aria-label=${`${nombre(d)}. ${resumen(d, rasgos)}.`}>${c.nodo}
      <text x=${x0 + s / 2} y=${k.y + k.t * 1.17} text-anchor="middle" font-size=${tam} font-weight="700" fill=${P.tinta} aria-hidden="true">${k.e.corto}</text></g>`);
    filas.push({e: k.e, d});
  }
  const con = filas.filter((x) => x.d).length;
  const dibujo = svg`<svg class="cm-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`Una casa por entidad, ${con} ${unidad} con dato, ${porRegion ? "agrupadas por región" : "acomodadas como en el mapa del país"}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif)">${grupos}</svg>`;
  const nodo = html`<div class="forma cm-forma">${ley}${dibujo}</div>`;
  nodo.filas = filas;
  nodo.porRegion = porRegion;
  return nodo;
}

// Fila de etapas (Baptista): la misma casa en cada etapa, de izquierda a
// derecha, unidas por una flecha, con las cifras escritas debajo. En un
// teléfono las etapas se apilan y las cifras van a la derecha de la casa.
function conEtapas(etapas, {ancho, rasgos, cortes, globos, ley}) {
  if (!etapas.length) return vacio();
  const n = etapas.length, hueco = 26;
  const angosto = (ancho - hueco * (n - 1)) / n < 170;
  const orden = ["techo", "ventanas", "puerta", "piso", "fondo"];
  const renglones = (d) => orden.map((r) => ({r, texto: rasgos[r].corto ?? rasgos[r].texto, v: rasgos[r].valor(d)}));
  const piezas = [];
  let W, H;
  const lista = (x, y, d, alinear = "start") => svg`<g class="cm-cifras">${renglones(d).map((o, i) => svg`<text x=${x} y=${y + i * 17} font-size=${TIPO.valor} text-anchor=${alinear} fill=${P.tinta2}>${o.texto} <tspan font-weight="700" fill=${hay(o.v) ? P.tinta : P.tinta2} font-style=${hay(o.v) ? null : "italic"}>${hay(o.v) ? pct(+o.v) : "sin dato"}</tspan></text>`)}</g>`;
  if (!angosto) {
    const col = Math.min(250, (ancho - hueco * (n - 1)) / n), s = Math.min(170, col * 0.72);
    W = col * n + hueco * (n - 1); H = 40 + s * 1.25 + 5 * 17 + 18;
    // Banda de etapas arriba, con la flecha del tiempo.
    piezas.push(svg`<g aria-hidden="true"><line x1=${col / 2} x2=${W - col / 2} y1="22" y2="22" stroke=${P.regla} stroke-width="1.2" />
      <path d=${`M${W - col / 2 + 2},22l-7,-4v8z`} fill=${P.regla} /></g>`);
    etapas.forEach((et, i) => {
      const x = i * (col + hueco), cx = x + col / 2;
      piezas.push(svg`<g aria-hidden="true"><circle cx=${cx} cy="22" r="4.5" fill=${P.fondo} stroke=${P.tinta2} stroke-width="1.4" /><text x=${cx} y="12" text-anchor="middle" font-size=${TIPO.ejes} font-weight="700" fill=${P.tinta}>${et.etiqueta}</text></g>`);
      if (!et.dato) { piezas.push(svg`<text x=${cx} y=${60 + s / 2} text-anchor="middle" font-size="11.5" font-style="italic" fill=${P.tinta2}>Sin dato</text>`); return; }
      const c = casa(cx - s / 2, 40 + s * 0.08, s, et.dato, rasgos, {cortes, globos});
      recorrido(c.marcas);
      piezas.push(svg`<g role="group" aria-label=${`${et.etiqueta}. ${resumen(et.dato, rasgos)}.`}>${c.nodo}</g>`);
      piezas.push(svg`<g aria-hidden="true">${lista(cx - s / 2 - s * 0.1, 40 + s * 1.25 + 12, et.dato)}</g>`);
    });
  } else {
    const s = Math.min(120, ancho * 0.34), fila = s * 1.25 + 26;
    W = ancho; H = n * fila;
    piezas.push(svg`<g aria-hidden="true"><line x1="6" x2="6" y1="14" y2=${H - 10} stroke=${P.regla} stroke-width="1.2" /><path d=${`M6,${H - 4}l-4,-7h8z`} fill=${P.regla} /></g>`);
    etapas.forEach((et, i) => {
      const y = i * fila;
      piezas.push(svg`<g aria-hidden="true"><circle cx="6" cy=${y + 12} r="4.5" fill=${P.fondo} stroke=${P.tinta2} stroke-width="1.4" /><text x="18" y=${y + 16} font-size=${TIPO.ejes} font-weight="700" fill=${P.tinta}>${et.etiqueta}</text></g>`);
      if (!et.dato) { piezas.push(svg`<text x="18" y=${y + 40} font-size="11.5" font-style="italic" fill=${P.tinta2}>Sin dato</text>`); return; }
      const c = casa(18 + s * 0.1, y + 26 + s * 0.08, s, et.dato, rasgos, {cortes, globos});
      recorrido(c.marcas);
      piezas.push(svg`<g role="group" aria-label=${`${et.etiqueta}. ${resumen(et.dato, rasgos)}.`}>${c.nodo}</g>`);
      piezas.push(svg`<g aria-hidden="true">${lista(18 + s * 1.3 + 12, y + 36 + s * 0.08, et.dato)}</g>`);
    });
  }
  const dibujo = svg`<svg class="cm-svg cm-etapas" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`La misma casa en ${n} etapas: ${etapas.map((e) => e.etiqueta).join(", ")}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">${piezas}</svg>`;
  return html`<div class="forma cm-forma">${ley}${dibujo}</div>`;
}
