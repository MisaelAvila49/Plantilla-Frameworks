// formas/flor-parametrica.js
// ¿Cómo es cada lugar en cuatro rasgos a la vez, y cuáles se parecen entre
// sí? Una flor por unidad (entidad, municipio) en una rejilla. Cada rasgo va
// en un canal distinto de la flor, y una leyenda DIBUJADA enseña cada uno:
//   - número de pétalos: un conteo (se cuentan; la cifra va escrita abajo);
//   - forma del pétalo: una categoría ordinal de cuatro niveles, por el
//     número de puntas de la orilla (redonda, una, dos, tres puntas);
//   - tamaño de la flor: un porcentaje; el largo del pétalo crece, desde un
//     largo mínimo fijo, con la RAÍZ del valor sobre un dominio FIJO, y la
//     cifra va escrita abajo;
//   - manchas de color detrás: qué categorías de identidad están presentes
//     (hasta tres tonos de la paleta y gris para «Otras»), cada una en un
//     lugar fijo alrededor del centro;
//   - hoja en el tallo: el sentido de un cambio (P.sube si sube, P.baja si baja,
//     punteada sin dato), con su propio globo.
// Técnica de Shirley Wu, «Film Flowers» (Data Sketches, julio de 2016,
// https://sxywu.github.io/filmflowers/): pétalos por cantidad, forma del
// pétalo por categoría ordinal, escala de la flor por un puntaje, manchas de
// color difuminadas detrás por categoría presente y hojas como booleanos. Se
// adapta la técnica, no la estética: los tonos salen de paleta.js, las
// manchas son degradados radiales (sin filtro de desenfoque, que bajaba el
// contraste del texto cercano) y toda cifra se lee escrita o en el globo.
// Es una forma de nivel experimental: la flor no se lee sin la leyenda, así
// que esta se dibuja siempre arriba, con muestras al tamaño real.
// No: para comparar valores cercanos entre unidades (el tamaño de una flor
// no se lee con precisión: lollipop o puntos), con más de ~16 pétalos
// (se vuelven una mancha), con más de tres categorías de identidad, ni con
// más de unas 40 unidades (la rejilla deja de leerse de un vistazo).
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = (x) => Math.round(x * 10) / 10;

// Formas del pétalo, con la base en (0, 0) y la punta en (0, -100). El nivel
// se cuenta en las puntas de la orilla: 0 redonda, 1, 2 y 3 puntas. Todas
// llegan a 100 de largo, para que el tamaño se compare igual entre formas.
export const FORMAS_PETALO = [
  "M0 0C38 -18 46 -72 22 -94C12 -101.5 -12 -101.5 -22 -94C-46 -72 -38 -18 0 0Z",
  "M0 0C40 -22 42 -62 0 -100C-42 -62 -40 -22 0 0Z",
  "M0 0C40 -20 46 -66 22 -98C14 -90 6 -84 0 -80C-6 -84 -14 -90 -22 -98C-46 -66 -40 -20 0 0Z",
  "M0 0C40 -20 46 -60 27 -90L13 -80L0 -100L-13 -80L-27 -90C-46 -60 -40 -20 0 0Z",
];

// Lleva una forma unitaria a su lugar: ancho `fa` (fracción), largo L,
// girada `ang` grados desde arriba (sentido de las manecillas), centro (cx, cy).
function trazar(forma, L, fa, ang, cx, cy) {
  const a = (ang * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), s = L / 100;
  const t = forma.match(/[MCLZ]|-?\d*\.?\d+/g);
  let out = "", par = [];
  for (const x of t) {
    if (/[MCLZ]/.test(x)) { out += x; continue; }
    par.push(+x);
    if (par.length === 2) {
      const u = par[0] * s * fa, w = par[1] * s;
      out += `${r1(cx + u * co - w * si)},${r1(cy + u * si + w * co)} `;
      par = [];
    }
  }
  return out.trim();
}

// Hoja del tallo: base en (0, 0), punta hacia la derecha y arriba.
const HOJA = "M0 0C5 -7 13 -9 20 -6C16 0 8 3 0 0Z";

let serie = 0;

// florParametrica(datos, {ancho, nombre, tamano, petalos, forma, niveles,
//   manchas, categoriasMancha, colorMancha, hoja, textoHoja, rotuloPetalos,
//   leyendas, globo, globoHoja, unidad})
//   tamano: {valor, dominio (FIJO), texto (v) => «28.1 %», referencias
//            ([1, 10, 25]), textoReferencia}
//   petalos(d): entero (el conteo). forma(d): índice 0 a 3 del nivel.
//   niveles: nombres de los cuatro niveles, de menor a mayor.
//   manchas(d): lista de categorías presentes (de categoriasMancha).
//   colorMancha(c): color de cada categoría («Otras» en gris).
//   hoja(d): "sube" | "baja" | "igual" | null (sin dato).
//   textoHoja: {sube, baja, igual, sinDato} para la leyenda.
//   rotuloPetalos(n): «14 lenguas». leyendas: {petalos, forma, tamano,
//   manchas, hoja}: el título de cada bloque de la leyenda.
export function florParametrica(datos, {ancho, nombre, tamano, petalos, forma, niveles, manchas = () => [], categoriasMancha = [], colorMancha = () => P.otras,
  hoja = () => null, textoHoja = {}, rotuloPetalos = (n) => String(n), leyendas = {}, globo: g = null, globoHoja: gh = null, unidad = "unidades"}) {
  if (!datos.length) return vacio();
  const id = `fp-${++serie}`;
  // Rejilla: celdas de 150 px o más; dos columnas como mínimo (390 px).
  const hueco = 10;
  // Rejilla: celdas de 130 px o más; en un teléfono, tres columnas angostas
  // (dos dejaban 32 flores en 16 renglones).
  const columnas = ancho < 560 ? 3 : acotar(Math.floor((ancho + hueco) / (130 + hueco)), 4, 8);
  const celda = (ancho - hueco * (columnas - 1)) / columnas;
  const Lmax = Math.round(acotar(celda * 0.3, 26, 60));
  // Largo del pétalo: desde un largo mínimo fijo (para que hasta la flor
  // más chica deje contar sus pétalos) crece con la raíz del valor, así que
  // lo que crece por encima del mínimo es proporcional al valor en área.
  const Lmin = Math.round(Math.max(10, Lmax * 0.22));
  const largo = (v) => (v == null ? null : Lmin + (Lmax - Lmin) * Math.sqrt(Math.min(Math.max(+v, 0), tamano.dominio) / tamano.dominio));
  // Pétalos más angostos cuando son muchos, para que se cuenten.
  const fraccion = (n) => (n <= 5 ? 0.9 : Math.max(0.45, 0.9 - (n - 5) * 0.05));
  const cy0 = 6 + Lmax, piso = cy0 + Lmax + 14;
  // Textos de cada celda: nombre y cifras se encogen hasta caber; si ni así
  // caben, van en dos renglones (y todas las celdas reservan ese renglón).
  const acomodar = (texto, tam0, peso) => {
    let tam = tam0;
    while (tam > 9.5 && anchoTexto(texto, tam, peso) > celda - 4) tam -= 0.5;
    if (anchoTexto(texto, tam, peso) <= celda - 4) return {tam, lineas: [texto]};
    const sep = texto.includes(" · ") ? " · " : " ";
    const partes = texto.split(sep);
    let mejor = null;
    for (let k = 1; k < partes.length; k++) {
      const a = partes.slice(0, k).join(sep), b = partes.slice(k).join(sep);
      const w = Math.max(anchoTexto(a, tam, peso), anchoTexto(b, tam, peso));
      if (!mejor || w < mejor.w) mejor = {w, lineas: [a, b]};
    }
    return {tam, lineas: mejor?.lineas ?? [texto]};
  };
  const textos = datos.map((d) => {
    const v = tamano.valor(d), n = petalos(d) ?? 0;
    return {nombre: acomodar(nombre(d), 12, 700), cifra: acomodar(`${v == null ? SIN_DATO : tamano.texto(v)} · ${rotuloPetalos(n)}`, 11, 400)};
  });
  const renglones = Math.max(...textos.map((t) => t.nombre.lineas.length + t.cifra.lineas.length));
  const altoCelda = piso + 8 + renglones * 13.5;
  const filas = Math.ceil(datos.length / columnas);
  const W = Math.round(ancho), H = Math.round(filas * altoCelda + (filas - 1) * hueco);
  // Lugar fijo de cada mancha alrededor del centro: la misma categoría cae
  // siempre del mismo lado.
  const lugarMancha = (c) => {
    const k = categoriasMancha.indexOf(c);
    return [-135, -45, 90, 180][k < 0 ? 3 : k % 4];
  };
  const gradientes = svg`<defs>${categoriasMancha.map((c, k) => svg`<radialGradient id=${`${id}-m${k}`}>
    <stop offset="0" stop-color=${colorMancha(c)} stop-opacity="0.78" />
    <stop offset="0.55" stop-color=${colorMancha(c)} stop-opacity="0.42" />
    <stop offset="1" stop-color=${colorMancha(c)} stop-opacity="0" />
  </radialGradient>`)}</defs>`;
  const relleno = (c) => `url(#${id}-m${Math.max(0, categoriasMancha.indexOf(c))})`;

  // Una flor (sin tallo) en (cx, cy) con L de largo: manchas y pétalos.
  const flor = (cx, cy, L, n, nivel, presentes, {conManchas = true} = {}) => {
    const fa = fraccion(n);
    const ms = conManchas ? presentes.map((c) => {
      const a = (lugarMancha(c) * Math.PI) / 180, off = L * 0.32;
      return svg`<circle cx=${r1(cx + off * Math.cos(a))} cy=${r1(cy + off * Math.sin(a))} r=${r1(L * 0.85 + 5)} fill=${relleno(c)} />`;
    }) : [];
    const ps = Array.from({length: Math.max(1, n)}, (_, k) => svg`<path d=${trazar(FORMAS_PETALO[nivel] ?? FORMAS_PETALO[0], L, fa, (k * 360) / Math.max(1, n), cx, cy)}
      fill=${P.fondo} fill-opacity="0.45" stroke=${P.tinta2} stroke-width=${L < 14 ? 0.9 : 1.15} stroke-linejoin="round" />`);
    return svg`<g aria-hidden="true">${ms}</g><g class="fp-petalos">${ps}</g>`;
  };
  const colorHoja = (s) => (s === "sube" ? P.sube : s === "baja" ? P.baja : s === "igual" ? P.gris : "none");
  const dibujoHoja = (x, y, s, escala = 1) => svg`<path d=${HOJA} transform=${`translate(${x},${y}) scale(${escala})`} fill=${colorHoja(s)}
    stroke=${s == null ? P.bordeFuerte : P.fondo} stroke-width=${s == null ? 1.1 : 0.8} stroke-dasharray=${s == null ? "2.5 2" : "none"} vector-effect="non-scaling-stroke" />`;

  const nodos = [];
  const celdas = datos.map((d, i) => {
    const col = i % columnas, fila = Math.floor(i / columnas);
    const x0 = col * (celda + hueco), y0 = fila * (altoCelda + hueco);
    const cx = r1(x0 + celda / 2), cy = y0 + cy0;
    const v = tamano.valor(d), L = largo(v), n = petalos(d) ?? 0, nivel = forma(d) ?? 0, s = hoja(d);
    const sinDato = v == null;
    const {nombre: tn, cifra: tc} = textos[i];
    const yNombre = y0 + piso + 15;
    const marcaFlor = svg`<g class="marca-viva fp-flor" tabindex="0" style=${`--i:${i}`}>
      <circle cx=${cx} cy=${cy} r=${Lmax * 0.95} fill=${P.fondo} fill-opacity="0" />
      ${sinDato
        ? svg`<circle cx=${cx} cy=${cy} r=${Lmax * 0.5} fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="3 2" />`
        : flor(cx, cy, L, n, nivel, manchas(d))}
      <circle class="fp-centro" cx=${cx} cy=${cy} r=${L == null ? 2 : Math.max(1.6, Math.min(4, L * 0.09))} fill=${P.tinta2} />
    </g>`;
    if (g) globoEn(marcaFlor, g, d);
    const yHoja = y0 + piso - 7;
    const marcaHoja = svg`<g class="marca-viva fp-hoja" tabindex="0">
      <rect x=${cx - 2} y=${yHoja - 14} width="26" height="20" fill=${P.fondo} fill-opacity="0" />
      ${dibujoHoja(cx + 1, yHoja, s)}
    </g>`;
    if (gh) globoEn(marcaHoja, gh, d);
    nodos.push(marcaFlor, marcaHoja);
    return svg`<g class="fp-celda">
      <line x1=${cx} x2=${cx} y1=${cy} y2=${y0 + piso} stroke=${P.contexto} stroke-width="1.4" aria-hidden="true" />
      ${marcaFlor}${marcaHoja}
      ${tn.lineas.map((t, k) => svg`<text x=${cx} y=${yNombre + k * 13} text-anchor="middle" font-size=${tn.tam} font-weight="700" fill=${P.tinta}>${t}</text>`)}
      ${tc.lineas.map((t, k) => svg`<text x=${cx} y=${yNombre + (tn.lineas.length + k) * 13 + 1} text-anchor="middle" font-size=${tc.tam} fill=${P.tinta2}>${t}</text>`)}
    </g>`;
  });
  recorrido(nodos);

  // ------------------------------------------------------------- leyenda
  // Cada bloque enseña un canal con muestras dibujadas al tamaño real.
  const bloque = (titulo, dibujo) => html`<div class="fp-bloque"><p class="fp-bloque-titulo">${titulo}</p>${dibujo}</div>`;
  const Lref = Math.min(Lmax, 26);
  const muestraPetalos = (() => {
    const ns = [3, 7, 12], w = 62;
    return svg`<svg width=${w * ns.length} height=${2 * Lref + 22} aria-hidden="true">${ns.map((n, k) => svg`<g>${flor(w * k + w / 2, Lref + 2, Lref, n, 0, [], {conManchas: false})}
      <text x=${w * k + w / 2} y=${2 * Lref + 18} text-anchor="middle" font-size="11" fill=${P.tinta2}>${n}</text></g>`)}</svg>`;
  })();
  const muestraForma = (() => {
    const w = 64, Lp = Math.min(30, Lmax * 0.6);
    return svg`<svg width=${w * niveles.length} height=${Lp + 22} aria-hidden="true">${niveles.map((t, k) => svg`<g>
      <path d=${trazar(FORMAS_PETALO[k], Lp, 0.9, 0, w * k + w / 2, Lp + 3)} fill=${P.fondo} fill-opacity="0.45" stroke=${P.tinta2} stroke-width="1.15" stroke-linejoin="round" />
      <text x=${w * k + w / 2} y=${Lp + 18} text-anchor="middle" font-size="11" fill=${P.tinta2}>${t}</text></g>`)}</svg>`;
  })();
  const muestraTamano = (() => {
    const refs = (tamano.referencias ?? []).filter((v) => v <= tamano.dominio);
    const Ls = refs.map(largo), anchos = Ls.map((L, k) => Math.max(2 * L + 10, anchoTexto(tamano.textoReferencia(refs[k]), 11) + 10));
    const xs = anchos.map((_, k) => anchos.slice(0, k).reduce((a, b) => a + b, 0) + anchos[k] / 2);
    const h = 2 * Lmax + 20;
    return svg`<svg width=${anchos.reduce((a, b) => a + b, 0)} height=${h} aria-hidden="true">${refs.map((v, k) => svg`<g>
      ${flor(xs[k], Lmax + 2, Ls[k], 6, 0, [], {conManchas: false})}
      <text x=${xs[k]} y=${h - 3} text-anchor="middle" font-size="11" fill=${P.tinta2}>${tamano.textoReferencia(v)}</text></g>`)}</svg>`;
  })();
  const muestraManchas = html`<div class="fp-claves">${categoriasMancha.map((c) => html`<span class="leyenda-item"><svg width="18" height="18" aria-hidden="true">
    <defs><radialGradient id=${`${id}-l${categoriasMancha.indexOf(c)}`}><stop offset="0" stop-color=${colorMancha(c)} stop-opacity="0.9" /><stop offset="1" stop-color=${colorMancha(c)} stop-opacity="0.15" /></radialGradient></defs>
    <circle cx="9" cy="9" r="8.5" fill=${`url(#${id}-l${categoriasMancha.indexOf(c)})`} /></svg><span>${c}</span></span>`)}</div>`;
  const muestraHoja = html`<div class="fp-claves">${["sube", "baja", "igual", null].filter((s) => (s !== null ? textoHoja[s] : textoHoja.sinDato)).map((s) => html`<span class="leyenda-item"><svg width="24" height="14" aria-hidden="true" style="overflow:visible">${dibujoHoja(2, 11, s, 1)}</svg><span>${s == null ? textoHoja.sinDato : textoHoja[s]}</span></span>`)}</div>`;
  const leyenda = html`<div class="fp-leyenda">
    ${bloque(leyendas.petalos ?? "Pétalos", muestraPetalos)}
    ${bloque(leyendas.forma ?? "Forma del pétalo", muestraForma)}
    ${bloque(leyendas.tamano ?? "Tamaño", muestraTamano)}
    ${bloque(leyendas.manchas ?? "Manchas de color", muestraManchas)}
    ${bloque(leyendas.hoja ?? "Hoja", muestraHoja)}
  </div>`;

  const cuerpo = svg`<svg class="fp-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group"
    aria-label=${`${datos.length} ${unidad}, una flor por cada una: los pétalos cuentan ${leyendas.petalos ?? "un conteo"}, la forma del pétalo es ${leyendas.forma ?? "una categoría"}, el tamaño es ${leyendas.tamano ?? "un valor"}, las manchas son ${leyendas.manchas ?? "categorías presentes"} y la hoja, ${leyendas.hoja ?? "un cambio"}. Use las flechas para recorrer las flores.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif)">${gradientes}${celdas}</svg>`;
  const nodo = html`<div class="forma flor-parametrica">${leyenda}${cuerpo}</div>`;
  nodo.filas = datos;
  return nodo;
}
