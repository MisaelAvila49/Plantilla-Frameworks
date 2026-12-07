// formas/hoja-espejo.js
// ¿Cómo se comparan dos grupos dentro de cada lugar, y en qué lugares la
// distancia entre ellos es mayor? Una «hoja» por unidad (región o entidad):
// la mitad de arriba es el grupo A y la de abajo el grupo B, sobre un eje
// horizontal común. La ALTURA de cada mitad es proporcional al porcentaje (no
// su área): todas las hojas comparten escala, así que dos mitades de la misma
// altura son el mismo porcentaje en cualquier recuadro. La cifra va escrita en
// la punta de cada mitad y el nombre de la unidad arriba; un contorno punteado
// marca el 100 % para leer qué tan llena está cada mitad. Pequeños múltiplos
// en rejilla, ordenables por el valor de A, por la brecha o por nombre.
// Técnica de las páginas 85 y 86 del «Atlante geopolitico dell'acqua» (con
// antecedentes en las páginas 54 y 69): el uso de servicios sanitarios en
// Estados frágiles y no frágiles, región por región, en dos mitades espejo.
// No: más de dos grupos (barras agrupadas), valores que no son partes de un
// total (la altura deja de tener tope), diferencias de menos de un punto que
// la vista no distingue (dumbbell con eje), ni series en el tiempo.
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct as fPct, SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";

// Contorno de media hoja: arranca redondeado a la izquierda, alcanza su
// altura completa en `pico` (fracción del ancho) y se adelgaza hasta la punta
// derecha. `s` = −1 dibuja hacia arriba y +1 hacia abajo. La altura máxima
// de la curva es exactamente `h` (las dos curvas llegan horizontales al pico).
const PICO = 0.28;
function media(x0, w, yb, h, s, {cerrar = true} = {}) {
  const y = (k) => yb + s * h * k;
  return `M${x0},${yb}C${x0},${y(0.78)} ${x0 + w * 0.07},${y(1)} ${x0 + w * PICO},${y(1)}` +
    `C${x0 + w * 0.52},${y(1)} ${x0 + w * 0.68},${y(0.04)} ${x0 + w},${yb}${cerrar ? "Z" : ""}`;
}
// Vetas de la hoja (decorativas, como el rayado del atlas): copias más bajas
// de la misma curva que salen de la punta.
const vetas = (x0, w, yb, h, s) => [0.3, 0.55, 0.78].map((k) => media(x0 + w * (1 - k) * 0.45, w * (0.55 + 0.45 * k), yb, h * k, s, {cerrar: false}));

// Parte un nombre en renglones que quepan en `ancho` px (letra de 13 px).
function renglones(texto, ancho, porLetra = 7.3) {
  const max = Math.max(6, Math.floor(ancho / porLetra));
  const salida = [];
  let linea = "";
  for (const p of String(texto).split(/\s+/)) {
    if (!linea) linea = p;
    else if ((linea + " " + p).length <= max) linea += " " + p;
    else { salida.push(linea); linea = p; }
  }
  if (linea) salida.push(linea);
  return salida;
}

// unidades: un dato por unidad. nombre(d), a(d), b(d) (en 0-100; null si no
// hay dato). nombreA, nombreB: los dos grupos; colorA, colorB: sus colores de
// identidad (categorias() de paleta.js). orden: "a" (de mayor a menor valor de
// A), "brecha" (de mayor a menor B − A) o "nombre". referencia: un dato que
// va primero y no se ordena (el total del país). formato: el de la cifra
// escrita. globo: recibe el dato con `_lado` ("a" o "b"), `_valor` y
// `_sinDato`.
export function hojaEspejo(unidades, {
  ancho, nombre = (d) => d.nombre, a, b, nombreA = "Grupo A", nombreB = "Grupo B",
  colorA, colorB, orden = "a", referencia = null, formato = fPct, unidad = "unidades", globo: g,
}) {
  if (!unidades.length) return vacio();
  const cA = colorA ?? P.categorias[0], cB = colorB ?? P.categorias[1];
  const desc = (f) => (p, q) => (f(p) == null) - (f(q) == null) || (f(q) ?? 0) - (f(p) ?? 0);
  const brecha = (d) => (a(d) == null || b(d) == null ? null : b(d) - a(d));
  const ordenar = orden === "brecha" ? desc(brecha) : orden === "nombre" ? (p, q) => nombre(p).localeCompare(nombre(q), "es") : desc(a);
  const lista = [...(referencia ? [{d: referencia, ref: true}] : []), ...[...unidades].sort(ordenar).map((d) => ({d, ref: false}))];

  // Rejilla: recuadros de 138 px o más (150 si son pocos, 100 en un
  // teléfono), hasta 9 columnas.
  const n = lista.length;
  // En un teléfono, tres columnas de recuadros chicos: con dos, las 33
  // hojas de las entidades medían más de tres pantallas.
  const minCelda = ancho < 640 && n > 6 ? 100 : n <= 6 ? 150 : 138;
  const columnas = Math.max(1, Math.min(n, 9, Math.floor(ancho / minCelda)));
  const celda = Math.floor(ancho / columnas);
  const pad = Math.max(10, Math.round(celda * 0.08));
  const w = celda - 2 * pad;
  const hMax = Math.round(Math.max(34, Math.min(80, celda * (n <= 6 ? 0.34 : 0.3))));
  const nombres = lista.map(({d}) => renglones(nombre(d), w));
  const lineas = Math.max(...nombres.map((r) => r.length));
  const yNombre = 14, alturaNombre = lineas * 15;
  const yb = alturaNombre + 24 + hMax;
  const alto = yb + hMax + 24;
  const h = (v) => (v == null ? hMax * 0.16 : (Math.max(0, Math.min(100, v)) / 100) * hMax);
  const xPico = pad + w * PICO;

  const mitad = (x, lado, color) => {
    const v = lado === "a" ? a(x.d) : b(x.d);
    const s = lado === "a" ? -1 : 1, alt = h(v), sin = v == null;
    const yCifra = lado === "a" ? yb - alt - 6 : yb + alt + 15;
    const nodo = svg`<g class="marca-viva he-mitad" tabindex="0">
      <path class="he-forma" d=${media(pad, w, yb, alt, s)} fill=${sin ? P.sinDato : color} stroke=${sin ? P.bordeFuerte : "none"} stroke-dasharray=${sin ? "3 2" : "none"} />
      ${sin ? "" : svg`<g aria-hidden="true" fill="none" stroke=${P.fondo} stroke-opacity="0.4" stroke-width="0.8">${vetas(pad, w, yb, alt, s).map((p) => svg`<path d=${p} />`)}</g>`}
      <text x=${xPico} y=${yCifra} text-anchor="middle" font-size=${TIPO.valor} font-weight=${sin ? 400 : 700} fill=${sin ? P.tinta2 : P.tinta}>${sin ? SIN_DATO : formato(v)}</text>
    </g>`;
    if (g) globoEn(nodo, g, {...x.d, _lado: lado, _valor: v, _sinDato: sin});
    return nodo;
  };

  const recuadro = (x, i) => {
    const vA = a(x.d), vB = b(x.d);
    const texto = `${nombre(x.d)}: ${nombreA} ${vA == null ? SIN_DATO : formato(vA)}; ${nombreB} ${vB == null ? SIN_DATO : formato(vB)}.`;
    return html`<div class=${`he-celda${x.ref ? " he-ref" : ""}`}>
      <svg width=${celda} height=${alto} viewBox="0 0 ${celda} ${alto}" role="group" aria-label=${texto} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
        ${i % columnas ? svg`<line x1="0.5" x2="0.5" y1="4" y2=${alto - 4} stroke=${P.bordeFuerte} stroke-dasharray="1 3" aria-hidden="true" />` : ""}
        <text x=${pad} y=${yNombre} font-size=${TIPO.ejes} font-weight="700" fill=${P.tinta}>${nombres[i].map((r, k) => svg`<tspan x=${pad} dy=${k ? 15 : 0}>${r}</tspan>`)}</text>
        <g aria-hidden="true" fill="none" stroke=${P.bordeFuerte} stroke-width="0.8" stroke-dasharray="2 3">
          <path d=${media(pad, w, yb, hMax, -1)} /><path d=${media(pad, w, yb, hMax, 1)} />
        </g>
        ${mitad(x, "a", cA)}${mitad(x, "b", cB)}
        <line x1=${pad - 4} x2=${pad + w + 4} y1=${yb} y2=${yb} stroke=${P.regla} stroke-width="1" aria-hidden="true" />
      </svg>
    </div>`;
  };

  // Leyenda: una hoja chica con sus dos mitades rotuladas, como la del atlas,
  // y el contorno del 100 %.
  const lw = 58, lh = 15, ly = lh + 2;
  const muestra = svg`<svg width=${lw + 4} height=${2 * lh + 4} aria-hidden="true">
    <path d=${media(2, lw, ly, lh, -1)} fill=${cA} /><path d=${media(2, lw, ly, lh, 1)} fill=${cB} />
    <line x1="0" x2=${lw + 4} y1=${ly} y2=${ly} stroke=${P.regla} />
  </svg>`;
  const contorno = svg`<svg width="34" height="14" aria-hidden="true"><path d=${media(2, 30, 13, 11, -1)} fill="none" stroke=${P.bordeFuerte} stroke-dasharray="2 3" /></svg>`;
  const haySin = lista.some(({d}) => a(d) == null || b(d) == null);
  const leyenda = html`<div class="he-leyenda">
    <div class="he-clave">${muestra}<div class="he-clave-textos">
      <span class="leyenda-item"><i class="he-punto" style=${`background:${cA}`}></i><span>Arriba: ${nombreA}</span></span>
      <span class="leyenda-item"><i class="he-punto" style=${`background:${cB}`}></i><span>Abajo: ${nombreB}</span></span>
    </div></div>
    <span class="leyenda-item">${contorno}<span>Altura completa: 100 %</span></span>
    ${haySin ? html`<span class="leyenda-item"><svg width="14" height="12" aria-hidden="true"><rect x="1" y="0" width="12" height="12" rx="2" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="3 2" /></svg><span>${SIN_DATO}</span></span>` : ""}
  </div>`;

  const nodo = html`<div class="forma hoja-espejo">${leyenda}
    <div class="he-rejilla" role="group" aria-label=${`${lista.length} ${unidad}, cada una con ${nombreA.toLowerCase()} arriba y ${nombreB.toLowerCase()} abajo`} style=${`--he-columnas:${columnas};--he-celda:${celda}px`}>
      ${lista.map(recuadro)}
    </div>
  </div>`;
  nodo.filas = lista.map(({d}) => d);
  return nodo;
}
