// formas/circulo-barra.js
// ¿Dónde hay más y dónde pesa más, a la vez? En cada lugar, un círculo cuya
// ÁREA es una magnitud (personas) y una barra vertical que sale de su centro
// con la ALTURA de una tasa (el porcentaje que esas personas son de la
// población del lugar). Una zona sombreada opcional marca un conjunto de
// lugares (una región). Para no saturar el mapa, solo los N lugares con mayor
// magnitud llevan círculo y barra; los demás van como un punto que también
// se enfoca y tiene globo. Las barras con espacio llevan su cifra escrita.
// Las dos escalas son FIJAS (tope del círculo y dominio de la barra
// declarados en la página): el mismo número mide lo mismo con cualquier
// filtro. La leyenda pone la escala de cada símbolo junto a él.
// Técnica de las páginas 76 y 75 del Atlante geopolitico dell'acqua
// (centrales de carbón: círculo de potencia, barra de consumo de agua, zona
// con déficit hídrico sombreada; leyenda compuesta), sin el relieve.
// No: con muchos lugares pegados y de tamaño parecido (las barras se tapan:
// mosaico de burbujas), ni cuando la tasa sola es la pregunta (coropleta o
// lollipop, que se comparan mejor que barras sueltas sobre un mapa).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {entero, pct, pctEje} from "../formato.js";
import {globoEn} from "../globo.js";
import {ISO_A_CVE, POR_CVE} from "../geografia.js";
import {vacio, TIPO} from "./comun.js";
import {mapaBase} from "./mapa-base.js";
import {anchoTexto} from "./anotaciones.js";
import {minimapa, esquinaLibre} from "./minimapa.js";
import {leyendaAnidada} from "./circulos-anidados.js";

const r1 = (v) => Math.round(v * 10) / 10;

// geo: entidades. valores: Map de clave al dato. magnitud(d): área del
// círculo. tasa(d): altura de la barra (0-100 si es porcentaje). tope:
// magnitud FIJA del círculo mayor. dominioTasa: [0, máximo] FIJO de la barra.
// n: cuántos lugares llevan círculo y barra (los de mayor magnitud). zona(f):
// true para las unidades sombreadas; textoZona: su rótulo en la leyenda.
// encuadre: claves a las que se acerca el mapa (con minimapa) o null.
// nombres: {magnitud, tasa} para la leyenda. formatoTasa: cifra de la barra.
// globo: de cada lugar (recibe el dato de la página).
export function circuloBarra(geo, valores, {
  ancho, magnitud, tasa, tope, dominioTasa, n = 10, zona = null, textoZona = "Zona sombreada", encuadre = null, textoRegion = null,
  nombres = {}, anclas = null, marcasTasa = null, formatoTasa = pct, unidad = "personas", clave = (f) => ISO_A_CVE.get(f.properties.id), globo: g = null,
}) {
  const dentro = (k) => !encuadre || encuadre.includes(k);
  const medir = (d) => (d == null || magnitud(d) == null || tasa(d) == null ? null : {m: magnitud(d), t: tasa(d)});
  const lugares = geo.features.filter((f) => dentro(clave(f)));
  if (!lugares.some((f) => medir(valores.get(clave(f))))) return vacio();
  const W0 = Math.min(ancho, 980), angosto = W0 < 560;
  // Alto de la barra más alta (el máximo del dominio).
  const altoBarra = Math.round(Math.max(56, Math.min(110, W0 * 0.11)));
  const mapa = mapaBase(geo, {
    ancho, encuadre: encuadre ? (f) => dentro(clave(f)) : null,
    relleno: (f) => (!dentro(clave(f)) ? P.fondo3 : medir(valores.get(clave(f))) == null ? P.sinDato : zona?.(f) ? P.rampa[0] : P.fondo2),
    borde: (f) => (dentro(clave(f)) ? P.bordeFuerte : P.borde), grosor: () => 0.5,
  });
  const W = mapa.W;
  const rMax = Math.max(14, Math.min(40, W * 0.045));
  const radio = (v) => Math.sqrt(Math.max(0, Math.min(v, tope)) / tope) * rMax;
  const [t0, t1] = dominioTasa;
  const alto = (t) => (Math.max(t0, Math.min(t1, t)) - t0) / (t1 - t0) * altoBarra;
  const grosor = angosto ? 3 : 4;
  const puntos = lugares.map((f) => {
    const k = clave(f), d = valores.get(k) ?? null, v = medir(d), [x, y] = mapa.centro(f);
    return {f, k, d, v, x, y};
  });
  const mayores = new Set(d3.sort(puntos.filter((p) => p.v), (p) => -p.v.m).slice(0, n).map((p) => p.k));
  for (const p of puntos) { p.grande = mayores.has(p.k); p.R = p.grande ? radio(p.v.m) : 0; p.h = p.grande ? alto(p.v.t) : 0; }
  // Las barras que se saldrían por arriba bajan todo el dibujo lo justo, y el
  // lienzo crece eso mismo: no se reserva espacio que ninguna barra usa.
  const tam = angosto ? 10.5 : TIPO.valor - 1;
  const dy = Math.ceil(Math.max(0, ...puntos.filter((p) => p.grande).map((p) => p.h + tam + 10 - p.y)));
  for (const p of puntos) p.y += dy;
  const H = mapa.H + dy;
  // Orden de pintado: puntos y sin dato abajo; círculos de mayor a menor.
  const orden = [...puntos.filter((p) => !p.grande), ...d3.sort(puntos.filter((p) => p.grande), (p) => -p.v.m)];
  const marcas = orden.map((p, i) => {
    let nodo;
    if (!p.v) {
      nodo = svg`<g class="marca-viva cb-marca cb-sin-dato" tabindex="0" style=${`--i:${i}`}><circle cx=${r1(p.x)} cy=${r1(p.y)} r="4.5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="2 1.5" /></g>`;
    } else if (!p.grande) {
      nodo = svg`<g class="marca-viva cb-marca cb-punto" tabindex="0" style=${`--i:${i}`}><circle cx=${r1(p.x)} cy=${r1(p.y)} r="3" fill=${P.tinta3} stroke=${P.fondo} stroke-width="0.8" /></g>`;
    } else {
      nodo = svg`<g class="marca-viva cb-marca" tabindex="0" style=${`--i:${i}`}>
        <circle cx=${r1(p.x)} cy=${r1(p.y)} r=${r1(Math.max(2, p.R))} fill=${P.contexto} fill-opacity="0.72" stroke=${P.regla} stroke-width="0.8" />
        <rect x=${r1(p.x - 3)} y=${r1(p.y - 3)} width="6" height="6" fill=${P.tinta} /></g>`;
    }
    if (g) globoEn(nodo, g, p.d ?? {cve: p.k, _sinDato: true});
    return nodo;
  });
  // Barras en su propia capa, encima de TODOS los círculos: una barra que
  // cruza el círculo de una vecina se sigue viendo entera. El globo y el
  // contorno son del grupo del círculo, que comparte centro con la barra.
  const barras = puntos.filter((p) => p.grande).map((p) => svg`<rect x=${r1(p.x - grosor / 2)} y=${r1(p.y - p.h)} width=${grosor} height=${r1(Math.max(0.5, p.h))} fill=${P.serie} stroke=${P.fondo} stroke-width="0.6" />`);
  // Cifra de la tasa en la punta de cada barra, si cabe sin encimarse.
  const ocupadas = [];
  const cifras = d3.sort(puntos.filter((p) => p.grande), (p) => -p.v.t).map((p) => {
    const texto = formatoTasa(p.v.t), w = anchoTexto(texto, tam, 700) + 2;
    const caja = [p.x - w / 2, p.y - p.h - tam - 4, p.x + w / 2, p.y - p.h - 2];
    if (caja[0] < 2 || caja[2] > W - 2 || caja[1] < 2 || ocupadas.some((b) => caja[0] < b[2] + 2 && caja[2] > b[0] - 2 && caja[1] < b[3] + 1 && caja[3] > b[1] - 1)) return null;
    ocupadas.push(caja);
    return svg`<text x=${r1(p.x)} y=${r1(p.y - p.h - 5)} text-anchor="middle" font-size=${tam} font-weight="700" fill=${P.tonoTexto} stroke=${P.fondo} stroke-width="3" stroke-linejoin="round" paint-order="stroke">${texto}</text>`;
  }).filter(Boolean);
  let ubicacion = "";
  if (encuadre) {
    const wMini = Math.round(Math.max(84, Math.min(150, W * 0.2)));
    const obst = [...puntos.map((p) => [p.x - Math.max(p.R, 4), p.y - Math.max(p.R, 4) - p.h - (p.grande ? tam + 6 : 0), p.x + Math.max(p.R, 4), p.y + Math.max(p.R, 4)])];
    const [mx, my] = esquinaLibre(obst, W, H, wMini, Math.round(wMini * 0.68));
    ubicacion = minimapa(geo, {ancho: wMini, x: mx, y: my, resaltar: (f) => dentro(clave(f)), etiqueta: `Ubicación: ${textoRegion ?? "la región elegida"} dentro del país`});
  }
  const grandes = puntos.filter((p) => p.grande), mayor = d3.greatest(grandes, (p) => p.v.m), masAlta = d3.greatest(grandes, (p) => p.v.t);
  const nombre = (k) => POR_CVE.get(k)?.nombre ?? k;
  const etiqueta = `Mapa de ${puntos.length} entidades. Las ${grandes.length} con más ${nombres.magnitud ?? unidad} llevan un círculo (su número) y una barra (${nombres.tasa ?? "su tasa"}); las demás, un punto. Más ${nombres.magnitud ?? unidad}: ${nombre(mayor.k)}, ${entero(mayor.v.m)}. Barra más alta: ${nombre(masAlta.k)}, ${formatoTasa(masAlta.v.t)}.`;
  const dibujo = svg`<svg class="cb-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${etiqueta} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <g transform=${`translate(0,${dy})`}>${mapa.capa}</g><g>${marcas}</g><g class="cb-barras" aria-hidden="true" pointer-events="none">${barras}</g><g aria-hidden="true" pointer-events="none">${cifras}</g>${ubicacion}
  </svg>`;
  // Leyenda compuesta: la escala de cada símbolo junto a él.
  const refs = anclas ?? [tope, tope / 4, tope / 20];
  const tamanos = leyendaAnidada(refs, radio, {titulo: `Círculo: ${nombres.magnitud ?? unidad}`, tope});
  const ticks = marcasTasa ?? d3.ticks(t0, t1, 4);
  const hEje = altoBarra, xEje = 34;
  const escalaBarra = html`<span class="ca-tamanos"><span class="ca-leyenda-titulo">Barra: ${nombres.tasa ?? "tasa"}</span>
    <svg width=${xEje + 46} height=${hEje + 10} aria-hidden="true" style="overflow:visible">
      ${ticks.map((t) => { const y = 5 + hEje - alto(t); return svg`<g><line x1=${xEje - 4} x2=${xEje + 30} y1=${y} y2=${y} stroke=${P.rejilla} stroke-width="0.8" /><text x=${xEje - 7} y=${y} dy="0.35em" text-anchor="end" font-size="11" fill=${P.tinta2}>${pctEje(t)}${t === ticks.at(-1) ? " %" : ""}</text></g>`; })}
      <rect x=${xEje + 12} y=${5 + hEje - alto(ticks.at(-2) ?? t1)} width=${grosor + 1} height=${alto(ticks.at(-2) ?? t1)} fill=${P.serie} />
      <rect x=${xEje + 12 + (grosor + 1) / 2 - 3} y=${5 + hEje - 3} width="6" height="6" fill=${P.tinta} />
    </svg></span>`;
  const item = (muestra, texto) => html`<span class="leyenda-item">${muestra}<span>${texto}</span></span>`;
  const otros = puntos.filter((p) => p.v && !p.grande).length;
  const items = html`<div class="leyenda-items cb-items">
    ${otros ? item(svg`<svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="3" fill=${P.tinta3} /></svg>`, `Punto: entidad fuera de las ${grandes.length} con más ${nombres.magnitud ?? unidad}`) : ""}
    ${zona && lugares.some(zona) ? item(svg`<svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" fill=${P.rampa[0]} stroke=${P.bordeFuerte} stroke-width="0.6" /></svg>`, textoZona) : ""}
    ${puntos.some((p) => !p.v) ? item(svg`<svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="2 1.5" /></svg>`, "Sin dato") : ""}
  </div>`;
  const leyenda = html`<div class="forma-leyendas ca-leyendas">${tamanos}${escalaBarra}${items}</div>`;
  const nodo = html`<div class="forma cb-forma">${leyenda}${dibujo}</div>`;
  nodo.puntos = puntos;
  return nodo;
}
