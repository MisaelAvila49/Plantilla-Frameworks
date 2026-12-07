// formas/arbol-grosor.js
// ¿Cómo se reparte un total entre las ramas de una clasificación (familias,
// grupos, variantes) y cuáles ramas pesan más? Un árbol horizontal que crece
// de izquierda a derecha: del tronco salen las ramas de cada nivel como
// cintas curvas cuyo GROSOR es proporcional a su valor (un conteo), con la
// misma escala en todo el árbol, así que las ramas hijas suman el grosor de
// su madre al separarse. Cada rama lleva su cifra escrita y las hojas, su
// nombre a la derecha. Solo una rama se abre hasta el último nivel; las demás
// quedan como hojas en su nivel, en gris. Las hojas chicas pueden juntarse
// en una rama «k más chicas», más clara.
// La escala de grosor es FIJA (`tope` = grosor máximo) y lineal: una rama de
// 100 mil es la décima parte de una de un millón. Por legibilidad, ninguna
// rama baja de 1 px; su cifra exacta va escrita (R74).
// Técnica de Fernando G. Baptista, «Octopus Superpowers» (National
// Geographic): el árbol de los octópodos cuyo grosor de rama es el número de
// especies (45 cirrados, 255 incirrados); aquí, hablantes por familia,
// agrupación y variante, sin su estética.
// No: para valores que no se suman al subir de nivel (tasas, promedios),
// para más de unas 40 hojas a la vista (se usa el umbral o se abre otra
// rama), ni para comparar ramas parecidas (barras: 1.1 y 1.2 px no se
// distinguen; para eso está la cifra).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero, SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {anchoTexto, partir} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

// Cinta de grosor t de (x0, y0) a (x1, y1), curva como d3.linkHorizontal.
const cinta = (x0, y0, x1, y1, t) => {
  const xm = (x0 + x1) / 2, h = t / 2;
  return `M${x0},${y0 - h}C${xm},${y0 - h} ${xm},${y1 - h} ${x1},${y1 - h}L${x1},${y1 + h}C${xm},${y1 + h} ${xm},${y0 + h} ${x0},${y0 + h}Z`;
};

// raiz: {nombre, valor, hijos: [{nombre, valor, hijos?, agrupado?}]}; valor
// es el conteo (null = sin dato). tope: valor FIJO que corresponde al grosor
// máximo (normalmente el total del universo completo, no el de la vista).
// color(n): color de la rama (por omisión, el tono de tema). formato(v): la
// cifra escrita. referencias: valores para la leyenda de grosor.
export function arbolGrosor(raiz, {ancho, tope, color = () => P.serie, formato = entero, referencias = null, textoReferencia = "", globo: g}) {
  if (!raiz?.hijos?.length) return vacio();
  const W = Math.max(300, ancho);
  const angosto = W < 640;
  const T = angosto ? 44 : 64;
  const grosor = (v) => (v == null ? 1 : Math.max(1, (T * v) / tope));
  const real = (v) => (v == null ? 0 : (T * v) / tope);
  const raizH = d3.hierarchy(raiz, (n) => n.hijos);
  const prof = raizH.height;
  const hojas = raizH.leaves();
  const tamN = angosto ? 12 : TIPO.ejes, tamV = TIPO.valor;
  // Rótulo de hoja: en una línea en pantalla ancha; en angosta, el nombre
  // partido en renglones (hasta un 42 % del ancho) y la cifra debajo.
  const maxRot = angosto ? Math.round(W * 0.42) : 300;
  const rotHoja = (n) => ({
    nombre: n.data.nombre, cifra: n.data.valor == null ? SIN_DATO : formato(n.data.valor),
    lineas: angosto ? partir(n.data.nombre, Math.max(8, Math.floor((maxRot - 8) / (tamN * 0.6)))) : [n.data.nombre],
  });
  const anchoRot = Math.min(maxRot, 8 + Math.max(...hojas.map((h) => {
    const r = rotHoja(h);
    return angosto ? Math.max(...r.lineas.map((t) => anchoTexto(t, tamN, 700)), anchoTexto(r.cifra, tamV)) : anchoTexto(r.nombre, tamN, 700) + 10 + anchoTexto(r.cifra, tamV);
  })));
  const x0 = angosto ? 26 : 48, tallo = 10;
  const col = (W - x0 - tallo - 6 - anchoRot) / prof;
  const xDe = (n) => x0 + n.depth * col;
  // Renglón de cada hoja: lo que pide su grosor o su rótulo. Cada rama que se
  // abre reserva, arriba de su primera hija, un renglón para su rótulo (su
  // nombre y su cifra), unido a la rama por una guía punteada: ahí no lo
  // cruza ninguna cinta.
  const renglonMin = angosto ? 32 : 21, renglonRot = 19;
  const mT = 30;
  let y = mT;
  const abiertas = raizH.descendants().filter((n) => n.children && n.parent);
  for (const h of hojas) {
    for (const n of abiertas) if (n.leaves()[0] === h) { n.yRot = y + 13; y += renglonRot; }
    const alto = Math.max(renglonMin, grosor(h.data.valor) + 8, angosto ? (rotHoja(h).lineas.length + 1) * 14 + 4 : 0);
    h.y = y + alto / 2;
    y += alto;
  }
  raizH.eachAfter((n) => { if (n.children) n.y = (n.children[0].y + n.children.at(-1).y) / 2; });
  const H = Math.ceil(y + 6);

  // ------------------------------------------------------------ dibujo
  const nodos = raizH.descendants();
  const cintas = [];
  for (const n of nodos) {
    if (!n.children) continue;
    // Las hijas salen apiladas dentro del grosor de la madre.
    let acum = n.y - real(n.data.valor) / 2;
    for (const h of n.children) {
      const t = grosor(h.data.valor);
      const s = acum + real(h.data.valor) / 2;
      acum += real(h.data.valor);
      h._cinta = cinta(xDe(n), s, xDe(h), h.y, t);
    }
  }
  const marcas = nodos.map((n, i) => {
    const d = n.data, c = d.valor == null ? P.bordeFuerte : color(d);
    const t = grosor(d.valor);
    const opacidad = d.agrupado ? 0.45 : 1;
    let cuerpo, rot, caja;
    const x = xDe(n);
    if (!n.parent) {
      // Tronco: barra horizontal desde el borde izquierdo; su rótulo va
      // arriba a la izquierda, unido por una guía punteada.
      cuerpo = svg`<rect x="0" y=${n.y - t / 2} width=${x} height=${t} fill=${c} /><line x1="1" x2="1" y1="20" y2=${n.y - t / 2} stroke=${P.regla} stroke-dasharray="2 2" />`;
      const texto = `${d.nombre} · ${d.valor == null ? SIN_DATO : formato(d.valor)}`;
      rot = svg`<text x="0" y="13" font-size=${tamV} font-weight="700" fill=${P.tinta}>${texto}</text>`;
      caja = [0, 0, Math.max(x, anchoTexto(texto, tamV, 700)), n.y + t / 2];
    } else {
      const sinDato = d.valor == null;
      const rama = sinDato
        ? svg`<path d=${n._cinta} fill="none" stroke=${P.bordeFuerte} stroke-dasharray="3 3" />`
        : svg`<path d=${n._cinta} fill=${c} fill-opacity=${opacidad} />`;
      if (!n.children) {
        const r = rotHoja(n);
        const xr = x + tallo + 6;
        const tallito = svg`<rect x=${x - 0.5} y=${n.y - t / 2} width=${tallo + 0.5} height=${t} fill=${sinDato ? P.bordeFuerte : c} fill-opacity=${opacidad} />`;
        cuerpo = svg`${rama}${tallito}`;
        rot = angosto
          ? svg`<text x=${xr} y=${n.y - (r.lineas.length + 1) * 7 + 11} font-size=${tamN} font-weight="700" fill=${P.tinta} font-style=${d.agrupado ? "italic" : "normal"}>${r.lineas.map((l, j) => svg`<tspan x=${xr} dy=${j ? 14 : 0}>${l}</tspan>`)}<tspan x=${xr} dy="14" font-size=${tamV} font-weight="400" font-style="normal" fill=${P.tinta2}>${r.cifra}</tspan></text>`
          : svg`<text x=${xr} y=${n.y + 4.5} font-size=${tamN} fill=${P.tinta}><tspan font-weight="700" font-style=${d.agrupado ? "italic" : "normal"}>${r.nombre}</tspan><tspan dx="8" font-size=${tamV} fill=${P.tinta2}>${r.cifra}</tspan></text>`;
        caja = [x - col * 0.35, n.y - Math.max(t, renglonMin) / 2, xr + anchoRot, n.y + Math.max(t, renglonMin) / 2];
      } else {
        // Rama que se abre: nombre y cifra en su renglón propio, arriba de
        // sus hijas, con una guía punteada hasta la rama.
        cuerpo = svg`${rama}<line x1=${x + 3} x2=${x + 3} y1=${n.yRot + 4} y2=${n.y - t / 2} stroke=${P.regla} stroke-dasharray="2 2" />`;
        const nombre = d.nombre, cifra = sinDato ? SIN_DATO : formato(d.valor);
        rot = svg`<text x=${x + tallo + 6} y=${n.yRot} font-size=${tamN} fill=${P.tinta}><tspan font-weight="700">${nombre}</tspan><tspan dx="8" font-size=${tamV} fill=${P.tinta2}>${cifra}</tspan></text>`;
        caja = [x - col * 0.35, n.yRot - 14, x + tallo + 6 + anchoTexto(nombre, tamN, 700) + 10 + anchoTexto(cifra, tamV), n.y + t / 2 + 2];
      }
    }
    const hueco = svg`<rect class="ag-hueco" x=${caja[0]} y=${caja[1]} width=${caja[2] - caja[0]} height=${caja[3] - caja[1]} fill="transparent" />`;
    const nodo = svg`<g class="ag-rama marca-viva" tabindex="0" style=${`--i:${i}`}>${hueco}${cuerpo}${rot}</g>`;
    if (g) globoEn(nodo, g, {...d, _color: d.valor == null ? null : c, _nivel: n.depth, _sinDato: d.valor == null});
    return {n, nodo};
  });
  // Pintar de atrás adelante: primero las cintas de los niveles altos, al final los rótulos.
  const ordenados = d3.sort(marcas, (m) => -m.n.depth).map((m) => m.nodo);
  recorrido(marcas.map((m) => m.nodo));
  const resumen = `${raiz.nombre}, ${formato(raiz.valor)}, en ${raiz.hijos.length} ramas: ${raiz.hijos.map((h) => `${h.nombre} ${h.valor == null ? SIN_DATO : formato(h.valor)}`).join("; ")}.` +
    abiertas.map((n) => ` ${n.data.nombre} se abre en: ${n.children.map((h) => `${h.data.nombre} ${h.data.valor == null ? SIN_DATO : formato(h.data.valor)}`).join("; ")}.`).join("");
  const lienzo = svg`<svg class="arbol-grosor" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif)">${ordenados}</svg>`;

  // Leyenda: grosor de referencia con su cifra, y la clave del color.
  const refs = (referencias ?? [tope / 10, tope / 4]).map((v) => ({v, t: grosor(v)}));
  const tReg = Math.max(...refs.map((r) => r.t));
  const regla = svg`<svg width=${refs.length * 112} height=${tReg + 18} aria-hidden="true">${refs.map((r, k) => svg`<g transform=${`translate(${k * 112},0)`}><rect x="0" y=${(tReg - r.t) / 2} width="40" height=${r.t} fill=${P.tinta3} /><text x="46" y=${tReg / 2 + 4} font-size="11.5" fill=${P.tinta2}>${formato(r.v)}</text></g>`)}</svg>`;
  const leyenda = html`<div class="ag-leyendas">
    <span class="ag-clave">${regla}<span>${textoReferencia || "Grosor de la rama, con la misma escala en todo el árbol"}</span></span>
  </div>`;
  return html`<div class="forma arbol-grosor-forma">${leyenda}${lienzo}</div>`;
}
