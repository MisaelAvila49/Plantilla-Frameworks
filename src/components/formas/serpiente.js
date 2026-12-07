// formas/serpiente.js
// ¿Hacia dónde se movió cada lugar en cada corte, y cuánto en el último?
// Pequeños múltiplos, uno por unidad. Cada corte es un tramo horizontal, el
// más antiguo abajo y el más reciente arriba; cada tramo TERMINA en su valor
// sobre un eje x que comparte toda la celda (con sus marcas rotuladas
// abajo). Los tramos se unen con curvas en U cuando el sentido se invierte y
// con un escalón cuando se repite, así que la figura se lee como una cinta que
// va y viene: a la derecha sube el valor y a la izquierda baja. El último
// tramo acaba en flecha, con la cifra del último corte y el cambio frente al
// anterior escritos encima. El color de cada tramo es el sentido de SU cambio
// con el `significado()` de la página (rojo lo desfavorable, azul lo
// favorable, gris sin cambio claro); el primer tramo, sin corte anterior, va
// en gris de contexto. Todas las celdas usan la MISMA escala (`ventana`: los
// puntos que caben a lo ancho, fija con cualquier filtro), cada una centrada
// en sus propios valores, así que un tramo del mismo largo es el mismo cambio
// en cualquier celda.
// Técnica de Marco Hernández, «See the Voting Groups That Swung to the Right
// in the 2024 Vote» (serpientes del cambio de margen 2016, 2020 y 2024 por
// estado), The New York Times, noviembre de 2024.
// No: para comparar niveles entre unidades (cada celda tiene su eje: mosaico
// de series o lollipop), para más de cinco cortes (la cinta se enreda:
// pendiente o líneas) ni para cortes desiguales sin rotularlos.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P, sentido} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio, TIPO, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

const r1 = (v) => Math.round(v * 10) / 10;

// Curva de enlace desde el punto (xP, yP), que venía en dirección `dPrev`,
// hasta la altura yJ del tramo siguiente, que va en dirección `d` hacia xJ.
// Devuelve el trazo de la curva y la x donde termina (ahí empieza la recta).
function enlace(xP, yP, dPrev, xJ, yJ, d, G) {
  const H = yP - yJ;
  if (d === -dPrev) {
    // Vuelta en U hacia el lado por donde venía: media elipse.
    const rx = Math.min(G / 2, H / 2);
    return {d: `M${r1(xP)},${r1(yP)}A${r1(rx)},${r1(H / 2)} 0 0 ${dPrev > 0 ? 0 : 1} ${r1(xP)},${r1(yJ)}`, x: xP};
  }
  // Mismo sentido: escalón en S que avanza poco y sube.
  const s = Math.min(G * 0.8, Math.abs(xJ - xP));
  const x1 = xP + d * s;
  return {d: `M${r1(xP)},${r1(yP)}C${r1(xP + d * s * 0.6)},${r1(yP)} ${r1(xP + d * s * 0.4)},${r1(yJ)} ${r1(x1)},${r1(yJ)}`, x: x1};
}

// filas: una fila por unidad y corte.
//   unidad(d), nombre(d), corte(d), valor(d), ee(d) (opcional)
//   cortes: en orden ascendente (de 2 a 5); orden: claves en el orden de las celdas
//   ventana: unidades del valor que caben a lo ancho de una celda (fija)
//   pasoMarca: cada cuánto va una marca del eje; minimo: piso del eje (0 en %)
//   sig: significado() de la página; formato(v): la cifra; formatoCambio(c);
//   formatoMarca(v): rótulo corto del eje
export function serpiente(filas, {
  ancho, unidad, nombre, corte, valor, ee = () => null, cortes, orden, ventana, pasoMarca, minimo = null, maximo = null,
  sig, formato, formatoCambio, formatoMarca = formato, umbral = 0.05, globo: g,
}) {
  if (!filas.length || !orden.length) return vacio();
  const porUnidad = d3.group(filas, unidad);
  const unidades = orden.filter((u) => porUnidad.has(u));
  if (!unidades.length) return vacio();
  const K = cortes.length;

  const columnas = Math.max(2, Math.min(6, Math.floor(ancho / 170)));
  const w = Math.floor(ancho / columnas);
  const G = w < 190 ? 22 : 26, T = w < 190 ? 10 : 12, aL = T * 0.8;
  const pad = G / 2 + T / 2 + 4;
  const yTop = 58;
  const yLane = (k) => yTop + (K - 1 - k) * G;
  const yEje = yLane(0) + T / 2 + 8;
  const alto = yEje + 20;
  const tamNombre = TIPO.valor - 0.5, tamChico = 10.5;
  const halo = {stroke: P.fondo, "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round"};
  const colorTexto = (s) => (s === sig.desfavorable ? P.rojoTexto : s === sig.favorable ? P.azul : P.tinta2);

  const celda = (u, iCelda) => {
    const propias = porUnidad.get(u);
    const serie = new Map(propias.map((d) => [corte(d), d]));
    const nom = nombre(propias[0]);
    const puntos = cortes.map((c, k) => { const d = serie.get(c) ?? null; const v = d == null ? null : valor(d); return {k, c, d, v: v == null || Number.isNaN(+v) ? null : +v}; });
    const con = puntos.filter((p) => p.v != null);
    // Eje propio con la escala común: centrado en los valores de la unidad.
    const vals = con.map((p) => p.v);
    let lo = vals.length ? (d3.min(vals) + d3.max(vals)) / 2 - ventana / 2 : 0;
    if (minimo != null) lo = Math.max(minimo, lo);
    if (maximo != null) lo = Math.min(maximo - ventana, lo);
    const hi = lo + ventana;
    const x = (v) => pad + ((Math.max(lo, Math.min(hi, v)) - lo) / ventana) * (w - 2 * pad);
    const marcasEje = d3.range(Math.ceil(lo / pasoMarca) * pasoMarca, hi + 1e-9, pasoMarca);

    const tramos = [], separadores = [], textos = [];
    let resumen = "";
    if (con.length) {
      // Dirección de cada tramo: la del cambio; el primero (sin anterior),
      // la contraria a la del segundo, para que entre con una vuelta en U.
      const pasos = con.map((p, j) => {
        const prev = j ? con[j - 1] : null;
        const cambio = prev ? p.v - prev.v : null;
        const s = prev ? sentido(prev.v, p.v, {eeA: ee(prev.d), eeB: ee(p.d), umbral}) : null;
        return {...p, prev, cambio, s};
      });
      let dirs = pasos.map((p) => (p.cambio == null ? 0 : p.cambio > 0 ? 1 : p.cambio < 0 ? -1 : 0));
      for (let j = 1; j < dirs.length; j++) if (dirs[j] === 0) dirs[j] = -(dirs[j - 1] || 1);
      dirs[0] = dirs.length > 1 ? -dirs[1] : 1;
      const largoPrimero = Math.max(14, G * 0.75);
      pasos.forEach((p, j) => {
        const ultimo = j === pasos.length - 1;
        const xJ = x(p.v), yJ = yLane(p.k), d = dirs[j];
        // La recta llega al valor; en el último tramo, a la base de la flecha,
        // y nunca retrocede: si el tramo es más corto que la flecha, la flecha
        // se apoya sobre la curva (su punta sigue en el valor).
        let trazo, desde;
        if (j === 0) { desde = xJ - d * largoPrimero; trazo = `M${r1(desde)},${r1(yJ)}`; }
        else { const q = pasos[j - 1]; const e = enlace(x(q.v), yLane(q.k), dirs[j - 1], xJ, yJ, d, G); trazo = e.d; desde = e.x; }
        // La flecha se acorta si el tramo es más corto que ella (mínimo 5 px).
        const aJ = ultimo ? Math.max(5, Math.min(aL, (xJ - desde) * d)) : 0;
        const hasta = ultimo ? ((xJ - d * aJ - desde) * d > 0 ? xJ - d * aJ : desde) : xJ;
        trazo += `L${r1(hasta)},${r1(yJ)}`;
        const color = j === 0 ? P.contexto : sig.color(p.s);
        const punta = ultimo ? svg`<path d=${`M${r1(xJ - d * aJ)},${r1(yJ - T * 0.85)}L${r1(xJ)},${r1(yJ)}L${r1(xJ - d * aJ)},${r1(yJ + T * 0.85)}Z`} fill=${color} stroke="none" />` : "";
        const nodo = svg`<g class="marca-viva sp-tramo" tabindex="-1">
          <path d=${trazo} fill="none" stroke=${P.fondo} stroke-opacity="0" stroke-width=${T + 8} />
          <path class="sp-cinta" d=${trazo} fill="none" stroke=${color} stroke-width=${T} stroke-linecap="butt" stroke-linejoin="round" />${punta}
        </g>`;
        nodo.style.setProperty("--j", j);
        nodo.style.setProperty("--c", iCelda);
        if (g) globoEn(nodo, g, {...(p.d ?? {}), _unidad: u, _nombre: nom, _corte: p.c, _previo: p.prev?.c ?? null, _valor: p.v, _cambio: p.cambio, _signo: p.s, _primero: j === 0});
        tramos.push(nodo);
        // Muesca en el valor de cada tramo intermedio (donde termina).
        if (!ultimo) separadores.push(svg`<line x1=${r1(xJ)} x2=${r1(xJ)} y1=${r1(yJ - T / 2 - 1)} y2=${r1(yJ + T / 2 + 1)} stroke=${P.fondo} stroke-width="1.6" />`);
      });
      // Cifra del último corte y cambio frente al anterior, sobre la flecha.
      const fin = pasos.at(-1);
      const t1 = `${fin.c}: ${formato(fin.v)}`, t2 = fin.cambio == null ? "" : formatoCambio(fin.cambio);
      const anchoT = Math.max(anchoTexto(t1, tamChico, 700), anchoTexto(t2, tamChico, 700));
      const xt = Math.max(2 + anchoT / 2, Math.min(w - 2 - anchoT / 2, x(fin.v)));
      const yt = yLane(fin.k) - T - 4;
      textos.push(svg`<text x=${r1(xt)} y=${r1(yt - 13)} text-anchor="middle" font-size=${tamChico} font-weight="700" fill=${P.tinta} ${halo}>${t1}</text>`);
      if (t2) textos.push(svg`<text x=${r1(xt)} y=${r1(yt)} text-anchor="middle" font-size=${tamChico} font-weight="700" fill=${colorTexto(fin.s)} ${halo}>${t2}</text>`);
      recorrido(tramos, {inicial: tramos.length - 1});
      resumen = `${nom}: ${pasos.map((p) => `${p.c} ${formato(p.v)}`).join(", ")}` +
        `${pasos.slice(1).map((p) => `; de ${p.prev.c} a ${p.c}, ${formatoCambio(p.cambio)}, ${sig.etiqueta(p.s)}`).join("")}`;
    } else resumen = `${nom}: ${SIN_DATO.toLowerCase()}`;
    const faltan = puntos.filter((p) => p.v == null);
    for (const p of faltan) textos.push(svg`<text x=${r1(w / 2)} y=${r1(yLane(p.k) + 3.5)} text-anchor="middle" font-size=${tamChico} fill=${P.tinta2} ${halo}>${p.c}: ${SIN_DATO.toLowerCase()}</text>`);
    if (faltan.length) resumen += `; ${SIN_DATO.toLowerCase()} en ${faltan.map((p) => p.c).join(", ")}`;

    const guias = svg`<g aria-hidden="true">
      ${marcasEje.map((v) => svg`<line x1=${r1(x(v))} x2=${r1(x(v))} y1=${yTop - T / 2 - 2} y2=${yEje} stroke=${P.rejilla} stroke-width="0.8" />`)}
      <line x1=${r1(pad - 4)} x2=${r1(w - pad + 4)} y1=${yEje} y2=${yEje} stroke=${P.regla} stroke-width="0.8" />
      ${marcasEje.map((v) => svg`<text x=${r1(x(v))} y=${yEje + 13} text-anchor="middle" font-size=${tamChico} fill=${P.tinta2}>${formatoMarca(v)}</text>`)}
    </g>`;
    const nodo = html`<div class="sp-celda"><svg width=${w} height=${alto} viewBox="0 0 ${w} ${alto}" role="group" aria-label=${resumen + "."} style="max-width:100%;height:auto;overflow:visible;font-family:var(--sans-serif)">
      ${guias}
      <text x=${r1(w / 2)} y="14" text-anchor="middle" font-size=${tamNombre} font-weight="700" fill=${P.tinta} aria-hidden="true">${nom}</text>
      <g class="sp-cintas">${tramos}</g><g aria-hidden="true">${separadores}</g><g aria-hidden="true">${textos}</g>
    </svg></div>`;
    nodo.style.setProperty("--c", iCelda);
    return nodo;
  };

  // Leyenda: una serpiente de muestra con los cortes rotulados.
  const llave = (() => {
    const LG = 22, LT = 10, ys = [74, 52, 30], xs = [60, 40, 100];
    const cBaja = sig.color("baja"), cSube = sig.color("sube");
    const t = (yy, a, b) => svg`<text x="150" y=${yy + 3.5} font-size="10.5" fill=${P.tinta2}><tspan font-weight="700" fill=${P.tinta}>${a}</tspan> ${b}</text>`;
    return svg`<svg class="sp-llave" width="330" height="92" viewBox="0 0 330 92" role="img" aria-label=${`Cómo se lee: un tramo por corte, ${cortes[0]} abajo y ${cortes.at(-1)} arriba; cada tramo termina en su valor; a la derecha sube y a la izquierda baja.`} style="overflow:visible;font-family:var(--sans-serif)">
      <path d=${`M${xs[0] - 16},${ys[0]}L${xs[0]},${ys[0]}`} fill="none" stroke=${P.contexto} stroke-width=${LT} />
      <path d=${`M${xs[0]},${ys[0]}A${LG / 2},${LG / 2} 0 0 0 ${xs[0]},${ys[1]}L${xs[1]},${ys[1]}`} fill="none" stroke=${cBaja} stroke-width=${LT} />
      <path d=${`M${xs[1]},${ys[1]}A${LG / 2},${LG / 2} 0 0 1 ${xs[1]},${ys[2]}L${xs[2] - LT},${ys[2]}`} fill="none" stroke=${cSube} stroke-width=${LT} />
      <path d=${`M${xs[2] - LT},${ys[2] - LT}L${xs[2]},${ys[2]}L${xs[2] - LT},${ys[2] + LT}Z`} fill=${cSube} />
      <line x1=${xs[0]} x2=${xs[0]} y1=${ys[0] - 6} y2=${ys[0] + 6} stroke=${P.fondo} stroke-width="1.6" />
      <line x1=${xs[1]} x2=${xs[1]} y1=${ys[1] - 6} y2=${ys[1] + 6} stroke=${P.fondo} stroke-width="1.6" />
      ${t(ys[2], cortes.at(-1), "arriba: termina en la flecha")}
      ${K > 2 ? t(ys[1], cortes.slice(1, -1).join(", "), "en medio") : ""}
      ${t(ys[0], cortes[0], "abajo, en gris")}
      <text x="70" y="90" text-anchor="middle" font-size="10.5" fill=${P.tinta2}>← baja · sube →</text>
    </svg>`;
  })();
  const mayus = (t) => String(t ?? "").replace(/^./, (c) => c.toUpperCase());
  const items = [
    {tipo: "linea", color: sig.color(sig.desfavorable), texto: mayus(sig.rojo)}, {tipo: "linea", color: sig.color(sig.favorable), texto: mayus(sig.azul)},
    {tipo: "linea", color: sig.color("igual"), texto: mayus(sig.gris)}, {tipo: "linea", color: P.contexto, texto: `${cortes[0]}, sin corte anterior`},
  ];
  const leyenda = html`<div class="sp-leyendas">${llave}<div class="sp-leyenda-texto">${leyendaItems(items)}</div></div>`;
  const rejilla = html`<div class="sp-rejilla" style=${`--sp-columnas:${columnas}`}>${unidades.map(celda)}</div>`;
  return html`<div class="forma sp-forma">${leyenda}${rejilla}</div>`;
}
