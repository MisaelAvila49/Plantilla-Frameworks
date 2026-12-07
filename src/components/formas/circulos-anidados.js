// formas/circulos-anidados.js
// Dos preguntas con la misma figura, un círculo dentro de otro en el centro
// de cada lugar:
//   modo «parte»  ¿Cuántos hay en cada lugar y qué parte de ellos tiene una
//                 característica? El círculo exterior es el total del lugar y
//                 el interior, la parte (en el mismo centro o apoyado en la
//                 base del exterior). Los lugares mayores llevan escrito el
//                 porcentaje.
//   modo «saldo»  ¿Dónde un total supera al otro, y por cuánto? Dos totales
//                 comparables del mismo lugar (nacidas en la entidad frente a
//                 residentes, llegadas frente a salidas) como círculos
//                 concéntricos: el mayor va afuera y el anillo que sobresale
//                 es el saldo, pintado en el color del signo que declara la
//                 página con `significado()` (rojo lo desfavorable, azul lo
//                 favorable). Los saldos mayores llevan la cifra escrita.
// Las ÁREAS son proporcionales al valor (el radio, a su raíz cuadrada), con
// una escala FIJA y un tope declarado en la página: el mismo número mide lo
// mismo con cualquier filtro o encuadre, y lo que pasa del tope se dibuja del
// tamaño del tope («o más» en la leyenda). Se pintan de mayor a menor para
// que los chicos queden encima. La región encuadra: al elegirla, el mapa se
// acerca y un minimapa en una esquina dice qué parte del país se ve.
// Técnica de las páginas 73, 72 (capacidad hidroeléctrica total y añadida,
// leyenda de círculos anidados sobre una base) y 65 (producción frente a
// consumo de energía, el anillo que sobresale dice cuál gana) del Atlante
// geopolitico dell'acqua.
// No: para comparar porcentajes entre lugares (coropleta o lollipop: el
// círculo interior chico de un lugar grande se ve más que el de uno chico),
// ni para saldos de lugares cuyos dos totales son casi iguales (el anillo no
// se distingue: saldo en barras divergentes).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {entero, pct} from "../formato.js";
import {globoEn} from "../globo.js";
import {ISO_A_CVE, POR_CVE} from "../geografia.js";
import {vacio, TIPO} from "./comun.js";
import {mapaBase} from "./mapa-base.js";
import {rotulo, colocar, anchoTexto} from "./anotaciones.js";
import {minimapa, esquinaLibre} from "./minimapa.js";

const r1 = (v) => Math.round(v * 10) / 10;
const conSigno = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${entero(Math.abs(v))}`;

// Leyenda de círculos anidados apoyados en una base común, con una guía de
// la cima de cada círculo a su cifra (como la de la página 72). `anclas` de
// mayor a menor; el primero es el tope.
export function leyendaAnidada(anclas, radio, {titulo, formato = entero, tope = null}) {
  const R = radio(anclas[0]), alto = 2 * R + 8, x0 = R + 2;
  const largo = Math.max(...anclas.map((v) => anchoTexto(`${formato(v)}${tope != null && v >= tope ? " o más" : ""}`, 11)));
  // Con círculos chicos (teléfono) las cimas quedan juntas: la cifra baja lo
  // necesario para no encimarse y la guía la alcanza con un quiebre.
  let previa = -Infinity;
  const filas = anclas.map((v) => {
    const r = radio(v), cima = alto - 2 * r, y = Math.max(cima, previa + 13);
    previa = y;
    return {v, r, cima, y};
  });
  const altoTotal = Math.max(alto, previa + 7);
  return html`<span class="ca-tamanos"><span class="ca-leyenda-titulo">${titulo}</span>
    <svg width=${2 * R + 24 + largo} height=${altoTotal + 2} aria-hidden="true" style="overflow:visible">
      ${filas.map(({v, r, cima, y}) => svg`<g><circle cx=${x0} cy=${alto - r} r=${r} fill="none" stroke=${P.tinta2} stroke-width="0.9" />
          <polyline points=${`${x0},${cima} ${2 * R + 10},${cima} ${2 * R + 16},${y}`} fill="none" stroke=${P.regla} stroke-width="0.7" />
          <text x=${2 * R + 19} y=${y} dy="0.35em" font-size="11" fill=${P.tinta2}>${formato(v)}${tope != null && v >= tope ? " o más" : ""}</text></g>`)}
      <line x1="0" x2=${2 * R + 4} y1=${alto} y2=${alto} stroke=${P.regla} stroke-width="0.7" />
    </svg></span>`;
}

// Muestra de la leyenda de colores: un círculo dentro de otro.
const muestraAnidada = (exterior, interior, {anillo = false} = {}) => svg`<svg width="20" height="20" aria-hidden="true">
  <circle cx="10" cy="10" r="9" fill=${exterior} fill-opacity=${anillo ? 0.9 : 0.55} stroke=${anillo ? exterior : P.regla} stroke-width="0.8" />
  <circle cx="10" cy=${anillo ? 10 : 13} r=${anillo ? 5.5 : 4.5} fill=${interior} stroke=${P.fondo} stroke-width="0.6" /></svg>`;

// geo: entidades. valores: Map de clave al dato. modo: "parte" | "saldo".
//   parte: total(d) y parte(d), en la misma unidad. nombres: {total, parte}.
//          apoyo: "centro" | "base".
//   saldo: a(d) y b(d), dos totales comparables; el saldo es b − a.
//          nombres: {a, b}. colorSigno(s) y textoSigno(s), con s = "sube"
//          (b mayor), "baja" (a mayor) o "igual": salen del significado()
//          que declara la página.
// tope: valor FIJO del círculo mayor. anclas: valores de la leyenda (de
// mayor a menor). rotular: cuántos lugares llevan la cifra escrita.
// encuadre: claves de la región o null. unidad: de los totales ("personas").
// globo: de cada lugar (recibe el dato de la página).
export function circulosAnidados(geo, valores, {
  ancho, modo = "parte", total, parte, a, b, nombres = {}, apoyo = "centro", colorSigno = null, textoSigno = null,
  tope, anclas = null, rotular = 5, encuadre = null, unidad = "personas", clave = (f) => ISO_A_CVE.get(f.properties.id),
  textoRegion = null, globo: g = null,
}) {
  const esSaldo = modo === "saldo";
  const dentro = (k) => !encuadre || encuadre.includes(k);
  const medir = (d) => {
    if (d == null) return null;
    if (esSaldo) {
      const va = a(d), vb = b(d);
      if (va == null || vb == null) return null;
      return {exterior: Math.max(va, vb), interior: Math.min(va, vb), saldo: vb - va, s: vb > va ? "sube" : vb < va ? "baja" : "igual"};
    }
    const t = total(d), p = parte(d);
    if (t == null || p == null || !(t > 0)) return null;
    return {exterior: t, interior: p, pct: 100 * p / t};
  };
  const lugares = geo.features.filter((f) => dentro(clave(f)));
  const conDato = lugares.filter((f) => medir(valores.get(clave(f))) != null);
  if (!conDato.length) return vacio();
  const mapa = mapaBase(geo, {
    ancho, encuadre: encuadre ? (f) => dentro(clave(f)) : null,
    relleno: (f) => (!dentro(clave(f)) ? P.fondo3 : medir(valores.get(clave(f))) == null ? P.sinDato : P.fondo2),
    borde: (f) => (dentro(clave(f)) ? P.bordeFuerte : P.borde), grosor: () => 0.5,
  });
  const W = mapa.W, H = mapa.H, angosto = W < 560;
  // El radio máximo depende del ancho del lienzo y NO del encuadre.
  const rMax = Math.max(18, Math.min(54, W * 0.06));
  const radio = (v) => Math.sqrt(Math.max(0, Math.min(v, tope)) / tope) * rMax;
  const puntos = d3.sort(lugares.map((f) => {
    const k = clave(f), d = valores.get(k) ?? null, m = medir(d), [x, y] = mapa.centro(f);
    return {f, k, d, m, x, y, R: m ? radio(m.exterior) : 5, r: m ? radio(m.interior) : 0};
  }), (p) => (p.m ? -p.m.exterior : 1));
  const color = (p) => (esSaldo ? (colorSigno?.(p.m.s) ?? P.gris) : P.serie);
  const marcas = puntos.map((p, i) => {
    let nodo;
    if (!p.m) {
      // Sin dato: un círculo hueco punteado en su lugar, enfocable, con su globo.
      nodo = svg`<g class="marca-viva ca-marca ca-sin-dato" tabindex="0" style=${`--i:${i}`}>
        <circle cx=${r1(p.x)} cy=${r1(p.y)} r="5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="1" stroke-dasharray="2 1.5" /></g>`;
    } else if (esSaldo) {
      const c = color(p);
      nodo = svg`<g class="marca-viva ca-marca" tabindex="0" style=${`--i:${i}`}>
        <circle cx=${r1(p.x)} cy=${r1(p.y)} r=${r1(Math.max(1.5, p.R))} fill=${c} fill-opacity="0.88" stroke=${c} stroke-width="0.8" />
        <circle cx=${r1(p.x)} cy=${r1(p.y)} r=${r1(Math.max(0.8, p.r))} fill=${P.apagado} stroke=${P.fondo} stroke-width="0.8" /></g>`;
    } else {
      const cy = apoyo === "base" ? p.y + p.R - p.r : p.y;
      nodo = svg`<g class="marca-viva ca-marca" tabindex="0" style=${`--i:${i}`}>
        <circle cx=${r1(p.x)} cy=${r1(p.y)} r=${r1(Math.max(1.5, p.R))} fill=${P.contexto} fill-opacity="0.5" stroke=${P.regla} stroke-width="0.8" />
        <circle cx=${r1(p.x)} cy=${r1(cy)} r=${r1(Math.max(0.8, p.r))} fill=${P.serie} stroke=${P.fondo} stroke-width="0.6" /></g>`;
    }
    if (g) globoEn(nodo, g, p.d ?? {cve: p.k, _sinDato: true});
    return nodo;
  });
  // Cifra escrita de los mayores: el porcentaje (parte) o el saldo (saldo).
  const tam = angosto ? 11 : TIPO.valor;
  const candidatos = d3.sort(puntos.filter((p) => p.m), (p) => -(esSaldo ? Math.abs(p.m.saldo) : p.m.exterior)).slice(0, angosto ? Math.min(3, rotular) : rotular);
  const etiquetas = candidatos.map((p) => {
    const cifra = esSaldo ? conSigno(p.m.saldo) : pct(p.m.pct);
    const renglones = [{texto: POR_CVE.get(p.k)?.[angosto ? "corto" : "nombre"] ?? p.k, peso: 700}, {texto: cifra, color: esSaldo ? P.tinta : P.tonoTexto, peso: 700}];
    const w = Math.max(...renglones.map((r) => anchoTexto(r.texto, tam, 700))), h = 2 * tam * 1.22 + 2;
    return {x: p.x, y: p.y, w, h, renglones, separacion: p.R + 4};
  });
  const colocadas = colocar(etiquetas, {ancho: W, alto: H}).filter((e) => e.cabe);
  const textos = colocadas.map((e) => rotulo(e.tx, e.caja[1] + tam, e.renglones, {ancla: e.ancla, tam}));
  // Minimapa de ubicación cuando el mapa se acerca a una región.
  let ubicacion = "";
  if (encuadre) {
    const wMini = Math.round(Math.max(84, Math.min(150, W * 0.2)));
    const obst = [...puntos.map((p) => [p.x - p.R, p.y - p.R, p.x + p.R, p.y + p.R]), ...colocadas.map((e) => e.caja)];
    const [mx, my] = esquinaLibre(obst, W, H, wMini, Math.round(wMini * 0.68));
    ubicacion = minimapa(geo, {ancho: wMini, x: mx, y: my, resaltar: (f) => dentro(clave(f)), etiqueta: `Ubicación: ${textoRegion ?? "la región elegida"} dentro del país`});
  }
  const validos = puntos.filter((p) => p.m), mayor = d3.greatest(validos, (p) => p.m.exterior);
  const nombre = (k) => POR_CVE.get(k)?.nombre ?? k;
  const etiqueta = esSaldo
    ? `Círculos concéntricos de ${validos.length} entidades: ${nombres.a ?? "un total"} frente a ${nombres.b ?? "otro"}; el anillo que sobresale es el saldo. ${validos.filter((p) => p.m.s === "sube").length} con más ${nombres.b ?? "del segundo"} y ${validos.filter((p) => p.m.s === "baja").length} con más ${nombres.a ?? "del primero"}.`
    : `Círculos anidados de ${validos.length} entidades: el exterior es ${nombres.total ?? "el total"} y el interior, ${nombres.parte ?? "la parte"}. La mayor, ${nombre(mayor.k)}, con ${entero(mayor.m.exterior)} ${unidad}.`;
  const dibujo = svg`<svg class="ca-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${etiqueta} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    ${mapa.capa}<g>${marcas}</g><g aria-hidden="true" pointer-events="none">${textos}</g>${ubicacion}
  </svg>`;
  // Leyenda: tamaños anidados sobre una base y qué es cada círculo.
  const refs = anclas ?? [tope, tope / 4, tope / 20];
  const tamanos = leyendaAnidada(refs, radio, {titulo: `Área del círculo: ${unidad}`, tope});
  const item = (muestra, texto) => html`<span class="leyenda-item">${muestra}<span>${texto}</span></span>`;
  const haySin = puntos.some((p) => !p.m);
  const sinDato = haySin ? item(svg`<svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="2 1.5" /></svg>`, "Sin dato") : "";
  const colores = esSaldo
    ? html`<div class="leyenda-items ca-colores">
        ${item(muestraAnidada(colorSigno?.("sube") ?? P.azul, P.apagado, {anillo: true}), textoSigno?.("sube") ?? "Sube")}
        ${item(muestraAnidada(colorSigno?.("baja") ?? P.rojo, P.apagado, {anillo: true}), textoSigno?.("baja") ?? "Baja")}
        ${item(svg`<svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="6" fill=${P.apagado} stroke=${P.bordeFuerte} stroke-width="0.8" /></svg>`, "Círculo gris: el menor de los dos totales")}
        ${sinDato}</div>`
    : html`<div class="leyenda-items ca-colores">
        ${item(muestraAnidada(P.contexto, P.contexto), `Círculo exterior: ${nombres.total ?? "total"}`)}
        ${item(svg`<svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="6" fill=${P.serie} /></svg>`, `Círculo interior: ${nombres.parte ?? "parte"}`)}
        ${sinDato}</div>`;
  const leyenda = html`<div class="forma-leyendas ca-leyendas">${tamanos}${colores}</div>`;
  const nodo = html`<div class="forma ca-forma">${leyenda}${dibujo}</div>`;
  nodo.puntos = puntos;
  return nodo;
}
