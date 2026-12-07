// formas/arbol-abanicos.js
// ¿De qué partes se compone un total, y de qué se compone una de esas
// partes? Un total dibujado como un abanico de líneas finas (una línea es
// una unidad fija: 1 % del total, por omisión) que se abre en ramas: cada
// parte es su propio abanico con su número de líneas, colgado de un tronco
// que baja del total, y una de ellas se abre a su vez en subpartes, unidas a
// su rama por una línea punteada. Las líneas de las partes suman las del
// total. Junto a cada abanico van su nombre y su cifra escrita.
// Lo que mide es el NÚMERO de líneas, que se cuentan (una de cada diez va más
// gruesa). Todas las líneas tienen el mismo largo y la misma separación, así
// que la apertura del abanico crece con el número de líneas, siempre con la
// misma escala; el largo y la curva no significan nada.
// Técnica de las páginas 68 (el agua que usa cada sector de la energía, con
// la producción primaria abierta en gas, petróleo, carbón y biocombustibles)
// y 2 (el ciclo del agua, el 100 % de la lluvia que se reparte en abanicos)
// del Atlante geopolitico dell'acqua.
// No: para comparar partes parecidas entre sí (barras: dos abanicos de 9 y 11
// líneas se ven iguales), para partes que no suman un total, para más de
// ocho partes por nivel, ni para más de dos niveles.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct, pctMarca, SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {anchoTexto, partir} from "./anotaciones.js";

const R = Math.PI / 180;

// Un abanico: n líneas desde la raíz (x, y), repartidas alrededor de la
// dirección `dir` (grados, 0 = derecha, 90 = arriba) con separación fija
// `paso` (radianes). Cada línea es una curva que se tuerce hacia el mismo
// lado, como las plumas del atlas. Devuelve las curvas y la caja.
function geometria(x, y, n, {dir, paso, largo, giro = 0.42}) {
  const abre = n * paso, c = dir * R;
  const lineas = d3.range(n).map((i) => {
    const a = c - abre / 2 + (i + 0.5) * paso;
    const fx = x + largo * Math.cos(a), fy = y - largo * Math.sin(a);
    const cx = x + 0.55 * largo * Math.cos(a + giro), cy = y - 0.55 * largo * Math.sin(a + giro);
    return {d: `M${x},${y}Q${cx},${cy} ${fx},${fy}`, fx, fy, cx, cy, decena: (i + 1) % 10 === 0};
  });
  const xs = [x, ...lineas.flatMap((l) => [l.fx, l.cx])], ys = [y, ...lineas.flatMap((l) => [l.fy, l.cy])];
  // Silueta del abanico (para el puntero y el realce): raíz y puntas.
  const silueta = lineas.length ? `M${x},${y}` + lineas.map((l) => `L${l.fx},${l.fy}`).join("") + "Z" : "";
  return {lineas, silueta, arriba: y - Math.min(...ys), abajo: Math.max(...ys) - y, izquierda: x - Math.min(...xs), derecha: Math.max(...xs) - x};
}

// raiz: {nombre, valor, hijos: [{nombre, valor, hijos?}]}. `valor` en la
// unidad de las líneas (por omisión, porcentaje del total); null = sin dato.
// Solo los hijos que traen `hijos` se abren (normalmente uno).
// porLinea: cuánto vale una línea (1 = 1 %). textoLinea: cómo se lee en la
// leyenda («1 % del gasto total»). formato(v): la cifra junto a cada abanico.
// detalle(n): segundo dato del rótulo (pesos, personas), opcional.
export function arbolAbanicos(raiz, {ancho, porLinea = 1, textoLinea = "1 % del total", formato = pct, detalle = () => null, globo: g}) {
  if (!raiz?.hijos?.length) return vacio();
  const W = Math.max(280, ancho);
  const angosto = W < 640;
  const paso = (Math.PI * porLinea) / 100; // 100 líneas de 1 % abren media vuelta
  const L0 = Math.round(Math.max(52, Math.min(84, W * 0.13)));
  const L1 = Math.round(Math.max(42, Math.min(66, W * 0.1)));
  const L2 = Math.round(L1 * 0.82);
  const lineas = (v) => (v == null ? 0 : v > 0 ? Math.max(1, Math.round(v / porLinea)) : 0);
  const tamN = TIPO.ejes, tamV = TIPO.valor, renglon = 15;
  const xT = Math.max(L0, L1) + 8;

  // Rótulo de un abanico: nombre (partido si no cabe) y cifra con detalle.
  const rotulo = (n, x, disponible) => {
    const cifra = n.valor == null ? SIN_DATO : formato(n.valor);
    const extra = n.valor == null ? null : detalle(n);
    const nombre = partir(n.nombre, Math.max(10, Math.floor(disponible / (tamN * 0.58))));
    const segundo = extra && anchoTexto(`${cifra} · ${extra}`, tamV) <= disponible ? `${cifra} · ${extra}` : cifra;
    const renglones = [...nombre.map((t) => ({t, peso: 700, tam: tamN, color: P.tinta})), {t: segundo, peso: 400, tam: tamV, color: P.tinta2, cifra: true}];
    if (extra && segundo === cifra) renglones.push({t: extra, peso: 400, tam: tamV, color: P.tinta2});
    const alto = renglones.length * renglon;
    const w = Math.max(...renglones.map((r) => anchoTexto(r.t, r.tam, r.peso)));
    return {renglones, alto, w, x};
  };

  // ------------------------------------------------------------ el total
  const total = geometria(xT, 0, lineas(raiz.valor), {dir: 90, paso, largo: L0, giro: 0.3});
  // Arriba del total queda lugar para las marcas de referencia (25, 50 y 75).
  const yR = Math.max(total.arriba, L0 + 16) + 4;
  const rotR = rotulo(raiz, xT + L0 + 12, W - (xT + L0 + 12) - 4);
  let y = yR + Math.max(rotR.alto / 2, 8) + 14;

  // --------------------------------------------- partes y la que se abre
  const abierta = raiz.hijos.find((h) => h.hijos?.length) ?? null;
  const xEtiq = xT + 12;
  const anchoEtiq = angosto ? W - xEtiq - 4 : Math.min(250, Math.round(W * 0.34));
  const xS = angosto ? xT + 14 + L2 : xEtiq + anchoEtiq + 40 + L2;
  const anchoSub = W - (xS + 12) - 4;
  const nodos = [];
  const colocar = (n, x, largo, nivel, disponible) => {
    const k = lineas(n.valor);
    const geo = geometria(x, 0, k, {dir: 180, paso, largo});
    const rot = rotulo(n, x + 12, disponible);
    const arriba = Math.max(geo.arriba, rot.alto / 2 + 2, 9), abajo = Math.max(geo.abajo, rot.alto / 2 + 2, 9);
    const yy = y + arriba;
    y = yy + abajo + (nivel === 1 ? 14 : 10);
    const nodo = {n, x, y: yy, k, largo, nivel, rot, geo: geometria(x, yy, k, {dir: 180, paso, largo}), arriba, abajo};
    nodos.push(nodo);
    return nodo;
  };
  let subs = [];
  for (const h of raiz.hijos) {
    const nodo = colocar(h, xT, L1, 1, angosto ? W - (xT + 12) - 4 : anchoEtiq);
    if (h === abierta && angosto) {
      y += 2;
      subs = h.hijos.map((s) => colocar(s, xS, L2, 2, anchoSub));
      y += 6;
    }
    if (h === abierta) nodo.abierta = true;
  }
  let H = y;
  const nodoAbierto = nodos.find((x) => x.abierta);
  if (abierta && !angosto) {
    // Columna de subpartes a la derecha, centrada en la rama que se abre y sin
    // subir del primer abanico de las partes.
    const yMain = y;
    const tope = nodos[0].y - nodos[0].arriba;
    y = 0;
    subs = abierta.hijos.map((s) => colocar(s, xS, L2, 2, anchoSub));
    const altoSub = y - 10;
    const desde = Math.max(tope, Math.min(nodoAbierto.y - altoSub / 2, yMain - altoSub));
    for (const s of subs) { s.y += desde; s.geo = geometria(s.x, s.y, s.k, {dir: 180, paso, largo: s.largo}); }
    H = Math.max(yMain, desde + altoSub + 10);
  }
  H = Math.ceil(H + 4);

  // -------------------------------------------------------------- dibujo
  const enColor = new Set([raiz, abierta, ...(abierta?.hijos ?? [])]);
  const tono = (n) => (n.valor == null ? P.bordeFuerte : enColor.has(n) ? P.serie : P.tinta3);
  const textoRot = (rot, x, yc) => {
    const y0 = yc - rot.alto / 2 + tamN * 0.82;
    return svg`<text x=${x} y=${y0} font-family="var(--sans-serif)" pointer-events="none">${rot.renglones.map((r, i) => svg`<tspan x=${x} dy=${i ? renglon : 0} font-size=${r.tam} font-weight=${r.peso} fill=${r.color}>${r.t}</tspan>`)}</text>`;
  };
  const abanico = (n, geo, x, yc, rot, i, xRot = x + 12, caja = null) => {
    const color = tono(n);
    const cuerpo = n.valor == null
      ? svg`<line x1=${x} y1=${yc} x2=${x - 0.8 * (n === raiz ? L0 : L1)} y2=${yc} stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="3 3" />`
      : geo.lineas.map((l) => svg`<path d=${l.d} fill="none" stroke=${color} stroke-width=${l.decena ? 1.5 : 0.75} stroke-linecap="round" />`);
    // Zona del puntero: el abanico y su rótulo enteros, para que el globo abra
    // también sobre el nombre. La silueta solo dibuja el realce.
    const [x0, y0, x1, y1] = caja ?? [x - L1, yc - 10, xRot + rot.w, yc + 10];
    const hueco = svg`<rect class="aa-hueco" x=${x0} y=${y0} width=${x1 - x0} height=${y1 - y0} fill="transparent" stroke="none" />`;
    const silueta = n.valor == null ? "" : svg`<path class="aa-silueta" d=${geo.silueta} fill="none" stroke="none" />`;
    const nodo = svg`<g class="aa-abanico marca-viva" tabindex="0" style=${`--i:${i}`}>${hueco}${silueta}${cuerpo}<circle cx=${x} cy=${yc} r="2.2" fill=${n.valor == null ? P.bordeFuerte : color} />${textoRot(rot, xRot, yc)}</g>`;
    if (g) globoEn(nodo, g, {...n, _sinDato: n.valor == null, _color: n.valor == null ? null : color});
    return nodo;
  };
  const raizGeo = geometria(xT, yR, lineas(raiz.valor), {dir: 90, paso, largo: L0, giro: 0.3});
  // Escala explícita: en el abanico del total, marcas en 25, 50 y 75 líneas
  // (la línea k termina en el ángulo 180° − (k − 0.5) · paso). Con la misma
  // separación en todos los abanicos, la marca sirve para cualquiera.
  const referencias = (raiz.valor ?? 0) >= 75 * porLinea ? [25, 50, 75].map((k) => {
    const a = Math.PI - (k - 0.5) * paso, c = Math.cos(a), s = Math.sin(a);
    return svg`<g aria-hidden="true"><line x1=${xT + (L0 + 2) * c} y1=${yR - (L0 + 2) * s} x2=${xT + (L0 + 7) * c} y2=${yR - (L0 + 7) * s} stroke=${P.regla} stroke-width="1" />
      <text x=${xT + (L0 + 13) * c} y=${yR - (L0 + 13) * s + 3.5} text-anchor="middle" font-size="10.5" font-family="var(--sans-serif)" fill=${P.tinta3}>${pctMarca(k * porLinea)}</text></g>`;
  }) : [];
  const tronco = svg`<line x1=${xT} y1=${yR} x2=${xT} y2=${nodos.filter((x) => x.nivel === 1).at(-1).y} stroke=${P.regla} stroke-width="1" />`;
  // Unión punteada de la rama que se abre con sus subpartes.
  let union = null;
  if (nodoAbierto && subs.length) {
    const s0 = subs[0], s1 = subs.at(-1);
    const xBr = s0.x - s0.largo - 10;
    const a = s0.y - s0.arriba + 4, b = s1.y;
    union = angosto
      ? svg`<path d=${`M${xT},${nodoAbierto.y + 6}L${xBr},${a}L${xBr},${b}`} fill="none" stroke=${P.serie} stroke-width="1.1" stroke-dasharray="2 3" />`
      : svg`<path d=${`M${xEtiq + nodoAbierto.rot.w + 8},${nodoAbierto.y}L${xBr - 8},${nodoAbierto.y}M${xBr},${a}L${xBr},${b}M${xBr - 8},${Math.min(Math.max(nodoAbierto.y, a), b)}L${xBr},${Math.min(Math.max(nodoAbierto.y, a), b)}`} fill="none" stroke=${P.serie} stroke-width="1.1" stroke-dasharray="2 3" />`;
  }
  let i = 0;
  const marcas = [
    abanico(raiz, raizGeo, xT, yR, rotR, i++, xT + L0 + 12, [xT - L0 - 2, yR - total.arriba - 2, xT + L0 + 12 + rotR.w, yR + Math.max(rotR.alto / 2, 6)]),
    ...nodos.map((x) => abanico(x.n, x.geo, x.x, x.y, x.rot, i++, x.x + 12, [x.x - x.largo - 2, x.y - x.arriba, x.x + 12 + x.rot.w, x.y + x.abajo])),
  ];
  const resumen = `${raiz.nombre}, ${formato(raiz.valor)}, en ${raiz.hijos.length} partes: ${raiz.hijos.map((h) => `${h.nombre} ${h.valor == null ? SIN_DATO : formato(h.valor)}`).join("; ")}.` +
    (abierta ? ` ${abierta.nombre} se abre en: ${abierta.hijos.map((h) => `${h.nombre} ${h.valor == null ? SIN_DATO : formato(h.valor)}`).join("; ")}.` : "");
  const lienzo = svg`<svg class="arbol-abanicos" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto">
    ${tronco}${union ?? ""}${referencias}${marcas}
  </svg>`;

  // Leyenda: un abanico de diez líneas con la décima gruesa, y la clave del color.
  const muestra = geometria(26, 30, 10, {dir: 135, paso: paso * 1.6, largo: 26});
  const hayVacio = [raiz, ...raiz.hijos, ...(abierta?.hijos ?? [])].some((n) => n.valor == null);
  const leyenda = html`<div class="aa-leyendas">
    <span class="aa-clave"><svg width="34" height="34" aria-hidden="true">${muestra.lineas.map((l) => svg`<path d=${l.d} fill="none" stroke=${P.tinta3} stroke-width=${l.decena ? 1.5 : 0.75} />`)}</svg>
      <span>Cada línea es ${textoLinea}; una de cada diez va más gruesa.</span></span>
    ${abierta ? html`<span class="aa-clave"><svg width="34" height="12" aria-hidden="true"><line x1="1" y1="6" x2="33" y2="6" stroke=${P.serie} stroke-width="2" /></svg><span>En color, el total y la rama que se abre</span></span>` : ""}
    ${hayVacio ? html`<span class="aa-clave"><svg width="34" height="12" aria-hidden="true"><line x1="1" y1="6" x2="33" y2="6" stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="3 3" /></svg><span>${SIN_DATO}</span></span>` : ""}
  </div>`;
  return html`<div class="forma arbol-abanicos-forma">${leyenda}${lienzo}</div>`;
}
