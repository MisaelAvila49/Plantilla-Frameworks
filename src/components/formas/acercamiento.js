// formas/acercamiento.js
// ¿Qué parte del total es un grupo, y cómo se reparte ese grupo por dentro?
// Dos bandas al 100 %: arriba el total partido en sus partes y abajo UNA de
// esas partes partida en sus subpartes, unidas por un trapecio punteado y
// tenue que sale de los bordes del tramo elegido y se abre hasta el ancho
// completo de la banda de abajo: un acercamiento. Cada tramo lleva su nombre
// y su cifra escritos dentro o, si no caben, al lado con una guía.
// Técnica de las páginas 7 y 2 del «Atlante geopolitico dell'acqua» (el
// agua del planeta, el foco en el agua dulce con su recuadro punteado, y el
// ciclo que abre una parte en sus destinos), sin la estética del agua.
// El valor se lee por la cifra escrita y por el ancho del tramo (R74). Las
// subpartes TIENEN que excluirse entre sí y sumar la parte: si en la fuente
// se traslapan (una persona con dos dificultades), la página las vuelve
// excluyentes («solo esta» y «dos o más») y deja las menciones en la tabla.
// No: para comparar la misma parte entre lugares o años (barras apiladas,
// fracciones), con partes que se traslapan sin volverlas excluyentes, con más
// de nueve subpartes ni para abrir más de un nivel (icicle).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P, tintaSobre} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct} from "../formato.js";
import {TIPO, vacio, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

const TAM = 12;          // letra de los rótulos de tramo
const RENGLON = 14;      // alto de un renglón de rótulo
const BANDA = 50;        // alto de cada banda (cabe nombre en dos renglones y cifra)
const NIVEL = 2 * RENGLON + 6; // alto de un nivel de rótulos de fuera

// Parte un nombre en hasta dos renglones que quepan en `w`; null si no caben.
function enRenglones(texto, w, max = 2) {
  const palabras = String(texto).split(/\s+/);
  const lineas = [];
  let actual = "";
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (!actual || anchoTexto(prueba, TAM, 700) <= w) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  lineas.push(actual);
  return lineas.length <= max && lineas.every((l) => anchoTexto(l, TAM, 700) <= w) ? lineas : null;
}

// Rótulos de fuera, en escalera: cada rótulo empieza en la guía de su tramo
// y se pone en el primer nivel (de cerca de la banda hacia fuera) donde no
// choca con otro rótulo ni lo cruza la guía de un rótulo más lejano. Se
// acomodan de derecha a izquierda, así la guía de un rótulo lejano queda a la
// izquierda de los rótulos cercanos y no los atraviesa.
function niveles(rotulos, ancho) {
  const puestos = [];
  for (const r of [...rotulos].sort((a, b) => b.cx - a.cx)) {
    const x0 = Math.max(0, Math.min(ancho - r.w, r.cx - 2));
    const x1 = x0 + r.w;
    let n = 0;
    const choca = (k) => puestos.some((p) => (p.nivel === k && p.x0 < x1 + 10 && x0 < p.x0 + p.w + 10) || (p.nivel > k && p.cx >= x0 - 4 && p.cx <= x1 + 4));
    while (choca(n)) n++;
    Object.assign(r, {x0, nivel: n});
    puestos.push(r);
  }
  return puestos.length ? Math.max(...puestos.map((p) => p.nivel)) + 1 : 0;
}

// partes: [{nombre, valor, ...}] del total, en orden. valor(d) en la unidad
// que sea (personas, pesos): la forma calcula las proporciones.
// abierta: nombre de la parte que se abre. subpartes: [{nombre, valor}] de
// esa parte, excluyentes, en orden. rotulo(d): texto corto para el dibujo
// (por omisión, d.nombre). sinDato(d): la parte cuyo dato falta («Sin dato»)
// va en gris de sin dato y se rotula. titulos: {arriba, abajo}. alElegir(nombre):
// un clic en una parte abrible la abre; abribles: nombres que tienen subpartes.
// El dato del globo lleva _banda ("arriba" | "abajo"), _parte (% de su banda)
// y _total (el total de su banda).
export function acercamiento(partes, {ancho, abierta, subpartes = [], valor = (d) => d.valor, rotulo = (d) => d.nombre, sinDato = () => false,
  formato = pct, titulos = {}, alElegir = null, abribles = [], globo: g}) {
  const arriba = partes.filter((d) => valor(d) > 0);
  if (!arriba.length) return vacio();
  const totalA = d3.sum(arriba, valor);
  const abajo = subpartes.filter((d) => valor(d) > 0);
  const totalB = d3.sum(abajo, valor);
  const W = ancho;

  // Tonos: la parte abierta en el tono de tema, las demás en gris de
  // contexto y la que no tiene dato en el gris de sin dato. Las subpartes,
  // pasos alternos de la rampa del tono (vecinas siempre distintas).
  const PASOS = [0.78, 0.4, 0.62, 0.26, 0.52, 0.88, 0.33, 0.7, 0.46];
  const rampa = d3.scaleLinear().domain(d3.range(P.rampa.length).map((i) => i / (P.rampa.length - 1))).range(P.rampa).interpolate(d3.interpolateLab);
  const colorArriba = (d) => (sinDato(d) ? P.sinDato : d.nombre === abierta ? P.serie : P.contexto);
  const colorAbajo = (d, i) => d3.color(rampa(PASOS[i % PASOS.length])).formatHex();

  // Tramos con su posición y su rótulo (dentro si cabe, fuera si no).
  const tramos = (filas, total, banda, colorDe) => {
    let x = 0;
    return filas.map((d, i) => {
      const w = (valor(d) / total) * W, parte = (100 * valor(d)) / total;
      const t = {d, i, x, w, cx: x + w / 2, banda, parte, color: colorDe(d, i), cifra: formato(parte), nombre: rotulo(d)};
      x += w;
      const lineas = w - 10 >= anchoTexto(t.cifra, TAM, 400) ? enRenglones(t.nombre, w - 10) : null;
      t.dentro = lineas;
      if (!lineas) {
        t.w = Math.max(anchoTexto(t.nombre, TAM, 700), anchoTexto(t.cifra, TAM, 400)) + 4;
        t.wTramo = w;
      }
      return t;
    });
  };
  const A = tramos(arriba, totalA, "arriba", colorArriba);
  const B = abajo.length ? tramos(abajo, totalB, "abajo", colorAbajo) : [];
  // Los rótulos de fuera necesitan el ancho del tramo aparte del suyo.
  for (const t of [...A, ...B]) if (t.wTramo == null) t.wTramo = t.w;
  const fueraA = A.filter((t) => !t.dentro), fueraB = B.filter((t) => !t.dentro);
  const nA = niveles(fueraA, W), nB = niveles(fueraB, W);

  // Alturas.
  const yTitulo = 14;
  const yA = 24 + nA * NIVEL + (nA ? 6 : 0);
  const abierto = A.find((t) => t.d.nombre === abierta);
  const hueco = B.length && abierto ? 84 : 0;
  const yB = yA + BANDA + hueco;
  const H = B.length && abierto ? yB + BANDA + (nB ? 8 + nB * NIVEL : 0) + 4 : yA + BANDA + 4;

  const halo = {stroke: P.fondo, "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round"};
  const textoTramo = (t, y) => {
    const tinta = tintaSobre(t.color);
    const lineas = t.dentro;
    const alto = (lineas.length + 1) * RENGLON;
    const y0 = y + (BANDA - alto) / 2 + 11;
    return svg`<g aria-hidden="true" class="ac-texto" fill=${tinta} font-size=${TAM}>
      ${lineas.map((l, k) => svg`<text x=${t.x + 5} y=${y0 + k * RENGLON} font-weight="700">${l}</text>`)}
      <text x=${t.x + 5} y=${y0 + lineas.length * RENGLON}>${t.cifra}</text>
    </g>`;
  };
  // Rótulo de fuera con su guía. `lado`: -1 arriba de la banda, +1 abajo.
  const textoFuera = (t, yBorde, lado) => {
    const yN = lado < 0 ? yBorde - 6 - t.nivel * NIVEL : yBorde + 6 + t.nivel * NIVEL;
    const yNombre = lado < 0 ? yN - RENGLON - 4 : yN + 11;
    const yGuia = lado < 0 ? yN - 2 : yN;
    const xt = t.x0 + 2;
    return svg`<g aria-hidden="true" class="ac-fuera" font-size=${TAM}>
      <line x1=${t.cx} x2=${t.cx} y1=${yBorde} y2=${yGuia} stroke=${P.regla} stroke-width="1" />
      <text x=${xt} y=${yNombre} font-weight="700" fill=${P.tinta} ${halo}>${t.nombre}</text>
      <text x=${xt} y=${yNombre + RENGLON} fill=${P.tinta2} ${halo}>${t.cifra}</text>
    </g>`;
  };
  const marca = (t, y, k) => {
    const sd = t.banda === "arriba" && sinDato(t.d);
    const puedeAbrir = alElegir && t.banda === "arriba" && abribles.includes(t.d.nombre) && t.d.nombre !== abierta;
    const nodo = svg`<g class=${`marca-viva ac-tramo${puedeAbrir ? " ac-abrible" : ""}`} tabindex="0">
      <rect x=${t.x} y=${y} width=${Math.max(0.8, t.wTramo)} height=${BANDA} fill=${t.color} stroke=${sd ? P.bordeFuerte : P.fondo} stroke-width=${sd ? 1 : 1.2} ${sd ? {"stroke-dasharray": "3 2"} : {}} />
    </g>`;
    nodo.style.setProperty("--i", k);
    const total = t.banda === "arriba" ? totalA : totalB;
    if (g) globoEn(nodo, g, {...t.d, _banda: t.banda, _parte: t.parte, _valor: valor(t.d), _total: total, _color: t.color, _sinDato: sd, _abierta: abierta});
    if (puedeAbrir) nodo.addEventListener("click", (e) => { e.stopPropagation(); alElegir(t.d.nombre); });
    return nodo;
  };

  const piezas = [];
  piezas.push(svg`<text x="0" y=${yTitulo} font-size=${TIPO.ejes} font-weight="700" fill=${P.tinta2}>${titulos.arriba ?? ""}</text>`);
  if (B.length && abierto) {
    // Acercamiento: trapecio tenue entre los bordes del tramo abierto y el
    // ancho completo de abajo, con sus dos lados punteados, y un recuadro
    // punteado alrededor del tramo.
    const x0 = abierto.x, x1 = abierto.x + abierto.wTramo, yA1 = yA + BANDA;
    piezas.push(svg`<g aria-hidden="true">
      <path d=${`M${x0},${yA1}L${x1},${yA1}L${W},${yB}L0,${yB}Z`} fill=${P.tonoSuave} fill-opacity="0.7" />
      <line x1=${x0} y1=${yA1} x2="0" y2=${yB} stroke=${P.regla} stroke-dasharray="4 3" />
      <line x1=${x1} y1=${yA1} x2=${W} y2=${yB} stroke=${P.regla} stroke-dasharray="4 3" />
    </g>`);
    // Título de la banda de abajo, dentro del trapecio, donde ya es ancho.
    const yT = yA1 + hueco * 0.66;
    const izq = x0 * (1 - 0.66), der = x1 + (W - x1) * 0.66;
    const lineas = [titulos.abajo ?? ""].flatMap((t) => (anchoTexto(t, TIPO.ejes, 700) <= der - izq - 16 ? [t] : enRenglonesLargos(t, der - izq - 16)));
    piezas.push(svg`<text aria-hidden="true" x=${(izq + der) / 2} y=${yT - (lineas.length - 1) * 15 + 4} text-anchor="middle" font-size=${TIPO.ejes} font-weight="700" fill=${P.tinta2} stroke=${P.tonoSuave} stroke-width="4" paint-order="stroke" stroke-linejoin="round">${lineas.map((l, k) => svg`<tspan x=${(izq + der) / 2} dy=${k ? 15 : 0}>${l}</tspan>`)}</text>`);
  }
  A.forEach((t, k) => piezas.push(marca(t, yA, k)));
  if (abierto && B.length) piezas.push(svg`<rect aria-hidden="true" x=${abierto.x - 2} y=${yA - 3} width=${abierto.wTramo + 4} height=${BANDA + 6} fill="none" stroke=${P.tinta} stroke-width="1.2" stroke-dasharray="4 3" rx="2" />`);
  A.forEach((t) => piezas.push(t.dentro ? textoTramo(t, yA) : textoFuera(t, yA, -1)));
  if (abierto) B.forEach((t, k) => piezas.push(marca(t, yB, A.length + k)));
  if (abierto) B.forEach((t) => piezas.push(t.dentro ? textoTramo(t, yB) : textoFuera(t, yB + BANDA, 1)));

  const resumen = (lista) => lista.map((t) => `${t.nombre} ${t.cifra}`).join(", ");
  const dibujo = svg`<svg class="acercamiento" role="group" width=${W} height=${H} viewBox="0 0 ${W} ${H}"
    aria-label=${`${titulos.arriba ?? "Total"}: ${resumen(A)}.${abierto && B.length ? ` Acercamiento a ${abierto.nombre}: ${resumen(B)}.` : ""}`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">${piezas}</svg>`;
  const items = [
    abierto ? {tipo: "cuadro", color: P.serie, texto: `La parte que se abre: ${abierto.nombre}`} : null,
    A.some((t) => t.d.nombre !== abierta && !sinDato(t.d)) ? {tipo: "cuadro", color: P.contexto, texto: "Las demás partes"} : null,
    A.some((t) => sinDato(t.d)) ? {tipo: "cuadro", color: P.sinDato, texto: "Sin dato"} : null,
  ].filter(Boolean);
  const nodo = html`<div class="forma">${leyendaItems(items)}${dibujo}</div>`;
  nodo.tramos = [...A, ...(abierto ? B : [])].map((t) => ({banda: t.banda, nombre: t.nombre, parte: t.parte}));
  return nodo;
}

// Un título largo en renglones de a lo más `w` px.
function enRenglonesLargos(texto, w) {
  const lineas = [];
  let actual = "";
  for (const p of String(texto).split(/\s+/)) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (!actual || anchoTexto(prueba, TIPO.ejes, 700) <= w) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  if (actual) lineas.push(actual);
  return lineas;
}
