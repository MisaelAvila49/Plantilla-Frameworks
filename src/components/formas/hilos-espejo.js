// formas/hilos-espejo.js
// ¿Cuántas personas llegan a cada lugar y cuántas se van, y qué saldo le
// queda? Un glifo por unidad (entidad, municipio) en una rejilla. Cada glifo
// tiene un eje horizontal con el nombre de la unidad en una lente; arriba,
// tantos hilos anidados como unidades fijas de lo que llega (un hilo = 10 mil
// personas, por ejemplo), y abajo, en espejo y en otro color, los hilos de lo
// que se va. Cada hilo es una curva que nace en el extremo izquierdo del eje,
// sube hasta su altura (todas con el pico cerca de un tercio del ancho) y
// muere en el extremo derecho; uno de cada diez va punteado para contarlos
// de diez en diez. Al final del eje, un círculo cuya ÁREA es el saldo
// (llegan menos se van), en el color que el capítulo declara para su signo.
// Lo que mide es el NÚMERO de hilos, que se cuentan, con la misma separación
// y la misma unidad en todos los glifos: un glifo más alto tiene más hilos.
// La cifra exacta va escrita junto a cada haz y bajo cada círculo (R74).
// Técnica de Federica Fragapane, «The Epistolary Relationship Between Marx
// and Engels» (cartas de uno y otro en espejo, una línea por carta, círculo
// por obras) y de sus piezas de geotermia para The Circle (2024): adaptada a
// llegadas y salidas por unidad territorial, sin su estética.
// No: para cantidades que no se dejan contar en unidades enteras (tasas,
// promedios), para más de unos 40 hilos por lado (se vuelve textura), para
// comparar valores muy parecidos (barras divergentes: 12 y 13 hilos se ven
// iguales) ni para más de unas 40 unidades (la rejilla se vuelve muro).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero} from "../formato.js";
import {leyendaItems, vacio} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

// Un hilo: Bézier cúbica de (0, 0) a (w, 0) cuyo punto más alto (t = 0.5)
// queda a la altura `alto` y cerca de un tercio del ancho. `signo` -1 sube.
const PICO_X1 = 0.1, PICO_X2 = 0.46; // x(0.5) = 0.375·(x1 + x2) + 0.125 ≈ 0.335
const hilo = (w, alto, signo) => {
  const h = (signo * alto) / 0.75;
  return `M0,0C${PICO_X1 * w},${h} ${PICO_X2 * w},${h} ${w},0`;
};

// datos: una fila por unidad. arriba(d), abajo(d): cantidades (null = sin
// dato). saldo(d): por omisión arriba − abajo. nombre(d) y corto(d): rótulo
// de la lente (corto si no cabe). porHilo: cuánto vale un hilo. topeSaldo:
// saldo que corresponde al círculo mayor (FIJO, no depende del filtro).
// colorArriba, colorAbajo: color de cada haz. colorSaldo(s): color del
// círculo según el saldo. textos: {arriba, abajo, saldo, hilo} para la
// leyenda. clavesSaldo: [{tipo, color, texto}] del color del círculo.
// globoArriba, globoAbajo, globoSaldo: un globo por marca.
export function hilosEspejo(datos, {
  ancho, arriba, abajo, saldo = null, nombre, corto = nombre, porHilo = 10000, topeSaldo,
  colorArriba = P.sube, colorAbajo = P.baja, colorSaldo = () => P.gris,
  formato = entero, formatoSaldo = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${entero(Math.abs(v))}`,
  textos = {arriba: "Llegan", abajo: "Se van", saldo: "Saldo", hilo: "10 mil personas"}, clavesSaldo = [],
  globoArriba = null, globoAbajo = null, globoSaldo = null,
}) {
  if (!datos.length) return vacio();
  const W = Math.max(300, ancho);
  const valSaldo = (d) => {
    if (saldo) return saldo(d);
    const a = arriba(d), b = abajo(d);
    return a == null || b == null ? null : a - b;
  };
  const filas = datos.map((d) => {
    const a = arriba(d), b = abajo(d), s = valSaldo(d);
    return {d, a, b, s, na: a == null ? 0 : Math.round(a / porHilo), nb: b == null ? 0 : Math.round(b / porHilo)};
  });
  // Rejilla: celdas de 175 px o más, de 2 a 6 columnas.
  const hueco = 14;
  const columnas = Math.max(2, Math.min(6, Math.floor((W + hueco) / (175 + hueco))));
  const celda = Math.floor((W - hueco * (columnas - 1)) / columnas);
  // Geometría FIJA del glifo: separación entre hilos y media lente.
  const paso = 2.6, lente = 9, R = Math.min(17, Math.max(12, celda * 0.085));
  const wHilos = celda - 2 * R - 8;
  // Alto de cada renglón de la rejilla: el que piden sus glifos (la escala
  // de los hilos es la misma en todos; solo se ahorra el hueco vacío).
  const renglones = d3.range(Math.ceil(filas.length / columnas)).map((k) => {
    const fs = filas.slice(k * columnas, (k + 1) * columnas);
    const arriba = lente + Math.max(0, ...fs.map((f) => f.na)) * paso + 16;
    const abajo = Math.max(lente + Math.max(0, ...fs.map((f) => f.nb)) * paso, R + 16) + 18;
    return {arriba, abajo};
  });
  let acum = 0;
  for (const r of renglones) { r.y = acum + r.arriba; acum += r.arriba + r.abajo + 10; }
  const H = Math.ceil(acum - 10);
  const rS = (v) => (v == null ? 0 : Math.max(1.5, R * Math.sqrt(Math.min(1, Math.abs(v) / topeSaldo))));
  const tamNombre = 11.5, tamCifra = 11;

  const marcas = [];
  const glifos = filas.map((f, i) => {
    const cx = (i % columnas) * (celda + hueco), cy = renglones[Math.floor(i / columnas)].y;
    const haz = (n, signo, color) => d3.range(n).map((k) => {
      const alto = lente + (k + 1) * paso;
      const decena = (k + 1) % 10 === 0;
      return svg`<path d=${hilo(wHilos, alto, signo)} fill="none" stroke=${color} stroke-width=${decena ? 1.1 : 0.95} stroke-dasharray=${decena ? "3 2" : "none"} />`;
    });
    // Zona del puntero de cada haz: el rectángulo de su mitad del glifo.
    const zona = (signo, n) => {
      const alto = lente + Math.max(1, n) * paso + 4;
      return svg`<rect class="he-zona" x="0" y=${signo < 0 ? -alto : 0} width=${wHilos} height=${alto} fill="transparent" />`;
    };
    const cifraHaz = (v, n, signo) => {
      // La cifra va por fuera del haz, a la izquierda: arriba del hilo más
      // alto o debajo del más bajo. El saldo ocupa el lado derecho.
      const yT = signo < 0 ? -(lente + n * paso + 5) : lente + n * paso + 14;
      return svg`<text x="0" y=${yT} font-size=${tamCifra} fill=${P.tinta2} class="he-cifra">${v == null ? "Sin dato" : formato(v)}</text>`;
    };
    const sinDato = (signo) => svg`<line x1="4" y1=${signo * (lente + 3)} x2=${wHilos * 0.6} y2=${signo * (lente + 3)} stroke=${P.bordeFuerte} stroke-width="1.1" stroke-dasharray="3 3" />`;
    const gA = svg`<g class="he-haz marca-viva" tabindex="0">${zona(-1, f.na)}${f.a == null ? sinDato(-1) : haz(f.na, -1, colorArriba)}${cifraHaz(f.a, f.na, -1)}</g>`;
    const gB = svg`<g class="he-haz marca-viva" tabindex="0">${zona(1, f.nb)}${f.b == null ? sinDato(1) : haz(f.nb, 1, colorAbajo)}${cifraHaz(f.b, f.nb, 1)}</g>`;
    const xC = wHilos + 6 + R;
    const colorS = f.s == null ? P.sinDato : colorSaldo(f.s);
    const gS = svg`<g class="he-saldo marca-viva" tabindex="0">
      <circle cx=${xC} cy="0" r=${R} fill="transparent" />
      ${f.s == null ? svg`<circle cx=${xC} cy="0" r="5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="2 2" />` : svg`<circle cx=${xC} cy="0" r=${rS(f.s)} fill=${colorS} stroke=${P.fondo} stroke-width="0.8" />`}
      <text x=${xC + R} y=${R + 15} text-anchor="end" font-size=${tamCifra} font-weight="700" fill=${P.tinta}>${f.s == null ? "Sin dato" : formatoSaldo(f.s)}</text>
    </g>`;
    if (globoArriba) globoEn(gA, globoArriba, {...f.d, _sinDato: f.a == null});
    if (globoAbajo) globoEn(gB, globoAbajo, {...f.d, _sinDato: f.b == null});
    if (globoSaldo) globoEn(gS, globoSaldo, {...f.d, _saldo: f.s, _color: colorS});
    marcas.push(gA, gB, gS);
    // Nombre en la lente: el largo si cabe en el ancho de la lente, si no el corto.
    const cabe = wHilos * 0.5;
    const n = anchoTexto(nombre(f.d), tamNombre, 700) <= cabe ? nombre(f.d) : corto(f.d);
    return svg`<g transform=${`translate(${cx},${cy})`} style=${`--i:${i}`} class="he-glifo">
      <line x1="0" y1="0" x2=${wHilos} y2="0" stroke=${P.regla} stroke-width="0.8" />
      ${gA}${gB}${gS}
      <text x=${wHilos * 0.36} y="4" text-anchor="middle" font-size=${tamNombre} font-weight="700" fill=${P.tinta} class="he-nombre" pointer-events="none">${n}</text>
    </g>`;
  });
  const resumen = `${filas.length} unidades. Arriba, ${textos.arriba.toLowerCase()}; abajo, ${textos.abajo.toLowerCase()}; un hilo es ${textos.hilo}; el círculo es el ${textos.saldo.toLowerCase()}. ` +
    filas.map((f) => `${nombre(f.d)}: ${f.a == null ? "sin dato" : formato(f.a)} y ${f.b == null ? "sin dato" : formato(f.b)}, ${textos.saldo.toLowerCase()} ${f.s == null ? "sin dato" : formatoSaldo(f.s)}`).join("; ") + ".";
  const lienzo = svg`<svg class="hilos-espejo" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif)">${glifos}</svg>`;
  recorrido(marcas);

  // Leyenda: un glifo de muestra con 12 hilos arriba y 8 abajo, y la escala de los círculos.
  const wM = 92;
  const muestra = svg`<svg width=${wM + 4} height="76" viewBox="-2 -42 ${wM + 4} 76" aria-hidden="true">
    <line x1="0" y1="0" x2=${wM} y2="0" stroke=${P.regla} stroke-width="0.8" />
    ${d3.range(12).map((k) => svg`<path d=${hilo(wM, 6 + (k + 1) * paso, -1)} fill="none" stroke=${colorArriba} stroke-width=${(k + 1) % 10 === 0 ? 1.1 : 0.95} stroke-dasharray=${(k + 1) % 10 === 0 ? "3 2" : "none"} />`)}
    ${d3.range(8).map((k) => svg`<path d=${hilo(wM, 6 + (k + 1) * paso, 1)} fill="none" stroke=${colorAbajo} stroke-width="0.95" />`)}
  </svg>`;
  const refs = [topeSaldo / 4, topeSaldo].map((v) => ({v, r: rS(v)}));
  const circulos = svg`<svg width=${refs.reduce((s, x) => s + 2 * x.r + 8, 0)} height=${2 * R + 4} aria-hidden="true">${refs.map((x, k) => {
    const cx = refs.slice(0, k).reduce((s, y) => s + 2 * y.r + 8, 0) + x.r + 1;
    return svg`<circle cx=${cx} cy=${R + 2} r=${x.r} fill="none" stroke=${P.tinta3} stroke-width="1" />`;
  })}</svg>`;
  const leyenda = html`<div class="he-leyendas">
    <span class="he-clave">${muestra}<span><b class="he-arriba" style=${`--c:${colorArriba}`}>Arriba: ${textos.arriba.toLowerCase()}</b><br><b class="he-abajo" style=${`--c:${colorAbajo}`}>Abajo: ${textos.abajo.toLowerCase()}</b><br>Cada hilo es ${textos.hilo}; uno de cada diez va punteado.</span></span>
    <span class="he-clave">${circulos}<span>El área del círculo es el ${textos.saldo.toLowerCase()}:<br>${refs.map((x) => formatoSaldo(x.v).replace(/^\+/, "")).join(" y ")}</span></span>
    ${clavesSaldo.length ? leyendaItems(clavesSaldo) : ""}
  </div>`;
  const nodo = html`<div class="forma hilos-espejo-forma">${leyenda}${lienzo}</div>`;
  nodo.filas = filas;
  return nodo;
}
