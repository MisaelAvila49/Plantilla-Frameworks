// formas/capas-translucidas.js
// ¿Dónde se enciman los territorios de muchos elementos a la vez? Cada
// elemento (una lengua, una especie, un programa) ocupa un territorio: un
// conjunto de entidades. Cada territorio se pinta como una CAPA del tono de
// tema con opacidad muy baja y con su contorno exterior apenas marcado; las
// capas se suman, así que donde coinciden muchas el mapa se oscurece. La
// leyenda apila de verdad 1, 5, 10… capas con la misma opacidad, hasta el
// máximo medido en la vista, para leer cuántas hay en cada tono. Encima va,
// si se pide, el contorno de otra condición (línea punteada gruesa).
// Cada entidad lleva escrito cuántas capas la cubren cuando cabe (R74), y
// al pasar o enfocar una entidad se resaltan los contornos completos de sus
// capas, su globo dice cuántas son y el renglón bajo el mapa dice cuáles.
//
// Técnica de Marco Hernández, «Assessing Australia's 'ecological
// disaster'» (Reuters, enero de 2020): los hábitats de cientos de especies
// superpuestos con opacidad baja, para que la acumulación dibuje dónde
// coinciden, y el perímetro de los incendios encima.
// El tono NO mide personas ni tamaño: cuenta cuántos territorios se
// enciman. Por eso no es una coropleta de conteos de población (R75).
// No: elementos con territorios casi iguales (todo queda del mismo tono),
// más de unas cien capas (la acumulación se satura), ni cuando importa
// cuánta gente hay de cada elemento en cada lugar (proporciones o
// burbujas).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero} from "../formato.js";
import {ISO_A_CVE} from "../geografia.js";
import {rebobinar} from "./mapa-plano.js";
import {TIPO, vacio} from "./comun.js";
import {recorrido} from "./recorrido.js";

// Segmentos de borde de cada entidad, en grados, con una llave que no
// depende del sentido. Dos entidades vecinas comparten los mismos vértices
// en el geojson de la Plantilla, así que un segmento interior a un
// territorio aparece dos veces y uno exterior, una.
const segmentosPorGeo = new WeakMap();
function segmentos(geo) {
  if (segmentosPorGeo.has(geo)) return segmentosPorGeo.get(geo);
  const mapa = new Map();
  for (const f of geo.features) {
    const gm = f.geometry, lista = [];
    const polis = gm.type === "Polygon" ? [gm.coordinates] : gm.type === "MultiPolygon" ? gm.coordinates : [];
    for (const p of polis) for (const anillo of p) for (let i = 0; i < anillo.length - 1; i++) {
      const a = anillo[i], b = anillo[i + 1], ka = a.join(","), kb = b.join(",");
      if (ka === kb) continue;
      lista.push({k: ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`, a, b});
    }
    mapa.set(f, lista);
  }
  segmentosPorGeo.set(geo, mapa);
  return mapa;
}
// Contorno exterior de un conjunto de entidades: los segmentos que no
// comparte con otra entidad del mismo conjunto.
function contornoDe(feats, segs) {
  const cuenta = new Map();
  for (const f of feats) for (const s of segs.get(f)) cuenta.set(s.k, (cuenta.get(s.k) ?? 0) + 1);
  const lineas = [];
  for (const f of feats) for (const s of segs.get(f)) if (cuenta.get(s.k) === 1) lineas.push([s.a, s.b]);
  return {type: "MultiLineString", coordinates: lineas};
}
const unir = (feats) => ({type: "MultiPolygon", coordinates: feats.flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates))});

// Pasos de la leyenda: 1, el máximo y tres intermedios redondos.
export function pasosAcumulacion(max) {
  if (max <= 1) return [1];
  const redondo = (x) => (x >= 10 ? Math.round(x / 5) * 5 : Math.round(x));
  return [...new Set([1, ...[0.25, 0.5, 0.75].map((f) => redondo(max * f)), max])].filter((k) => k >= 1 && k <= max).sort((a, b) => a - b);
}

// capasTranslucidas(geo, capas, {ancho, alfa, unidades, encima, ...})
//   geo: FeatureCollection de entidades (propiedad `id` con clave ISO).
//   capas: [{id, nombre, claves: [cve, ...]}], una por elemento.
//   unidades: Map de clave de entidad al dato que recibe el globo; el globo
//     ve además `_capas` (los nombres) y `_n` (cuántas).
//   encima: Set de claves con la otra condición (o null); textoEncima, su rótulo.
//   uno / varios: «lengua» / «lenguas».
//   alfa: opacidad FIJA de cada capa (la misma en todas las vistas).
export function capasTranslucidas(geo0, capas, {ancho, alfa = 0.12, unidades = new Map(), encima = null, textoEncima = "", uno = "capa", varios = "capas", globo: g = null}) {
  if (!capas.length) return vacio();
  const geo = rebobinar(geo0);
  const cveDe = (f) => ISO_A_CVE.get(f.properties.id);
  const porCve = new Map(geo.features.map((f) => [cveDe(f), f]));
  const segs = segmentos(geo);
  const W = Math.min(ancho, 980), H = Math.round(Math.max(260, Math.min(620, W * 0.64)));
  const proy = d3.geoConicConformal().parallels([17.5, 29.5]).rotate([102, 0]).fitExtent([[6, 6], [W - 6, H - 6]], geo);
  const ruta = d3.geoPath(proy);
  const nombreDe = (k) => (k === 1 ? `1 ${uno}` : `${entero(k)} ${varios}`);

  // Cuántas capas y cuáles cubren cada entidad.
  const enEntidad = new Map(geo.features.map((f) => [cveDe(f), []]));
  for (const c of capas) for (const k of c.claves) enEntidad.get(k)?.push(c.nombre);
  const maximo = d3.max([...enEntidad.values()], (l) => l.length) ?? 0;

  const base = geo.features.map((f) => svg`<path d=${ruta(f)} fill=${P.fondo2} stroke=${P.borde} stroke-width="0.6" />`);
  const nodosCapa = capas.map((c) => {
    const feats = c.claves.map((k) => porCve.get(k)).filter(Boolean);
    if (!feats.length) return null;
    return svg`<g class="ct-capa" data-claves=${c.claves.join(" ")}>
      <path d=${ruta(unir(feats))} fill=${P.serie} fill-opacity=${alfa} stroke="none" />
      <path class="ct-borde" d=${ruta(contornoDe(feats, segs))} fill="none" stroke=${P.serie} stroke-opacity="0.32" stroke-width="0.7" stroke-linejoin="round" />
    </g>`;
  }).filter(Boolean);

  // La otra condición, encima: el contorno exterior de sus entidades.
  const fEncima = encima ? [...encima].map((k) => porCve.get(k)).filter(Boolean) : [];
  const capaEncima = fEncima.length ? svg`<path class="ct-encima" d=${ruta(contornoDe(fEncima, segs))} fill="none" stroke=${P.tinta} stroke-width="2.2" stroke-dasharray="6 3.5" stroke-linejoin="round" pointer-events="none" />` : "";

  // Cifras escritas: cuántas capas, donde la entidad es lo bastante grande.
  const cifras = geo.features.map((f) => {
    const n = enEntidad.get(cveDe(f)).length;
    if (ruta.area(f) < 650) return null;
    const [x, y] = ruta.centroid(f);
    return svg`<text x=${x} y=${y + 4} text-anchor="middle" font-size=${TIPO.valor} font-weight="700" fill=${P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${entero(n)}</text>`;
  }).filter(Boolean);

  // Renglón bajo el mapa: qué capas cubren la entidad señalada.
  const masCubierta = d3.greatest(geo.features, (f) => enEntidad.get(cveDe(f)).length);
  const textoLista = (f, prefijo = "") => {
    const l = enEntidad.get(cveDe(f));
    const nombre = unidades.get(cveDe(f))?.entidad ?? f.properties.name;
    return l.length ? `${prefijo}${nombre}, ${nombreDe(l.length)}: ${l.join(", ")}.` : `${prefijo}${nombre}: ninguna ${uno} con este criterio.`;
  };
  const renglon = html`<p class="ct-lista" aria-live="polite"></p>`;
  const porOmision = masCubierta ? textoLista(masCubierta, "Donde más se enciman. ") : "";
  renglon.textContent = porOmision;

  const capasSvg = svg`<g class="ct-capas" aria-hidden="true">${nodosCapa}</g>`;
  const marcar = (cve) => {
    for (const n of capasSvg.querySelectorAll(".ct-capa")) n.classList.toggle("ct-activa", cve != null && n.dataset.claves.split(" ").includes(cve));
    capasSvg.classList.toggle("ct-con-activa", cve != null);
  };
  const marcas = geo.features.map((f) => {
    const cve = cveDe(f), l = enEntidad.get(cve);
    const nodo = svg`<path class="ct-entidad marca-viva" tabindex="0" d=${ruta(f)} fill="transparent" stroke="none" />`;
    if (g) globoEn(nodo, g, {...(unidades.get(cve) ?? {cve, entidad: f.properties.name}), _capas: l, _n: l.length});
    const entrar = () => { marcar(cve); renglon.textContent = textoLista(f); };
    const salir = () => { marcar(null); renglon.textContent = porOmision; };
    nodo.addEventListener("pointerenter", entrar);
    nodo.addEventListener("focus", entrar);
    nodo.addEventListener("pointerleave", salir);
    nodo.addEventListener("blur", salir);
    return nodo;
  });
  recorrido(marcas);

  const mapa = svg`<svg class="ct-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group"
    aria-label=${`${capas.length} capas translúcidas, una por ${uno}. Donde más se enciman: ${masCubierta ? textoLista(masCubierta) : "ninguna"}${fEncima.length ? ` Contorno punteado: ${textoEncima}.` : ""}`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <g aria-hidden="true">${base}</g>${capasSvg}${capaEncima}<g aria-hidden="true" pointer-events="none">${cifras}</g><g>${marcas}</g>
  </svg>`;

  // Leyenda MEDIDA: cada muestra apila k rectángulos con la misma opacidad
  // que las capas del mapa, para los k que de verdad hay en la vista.
  const pasos = pasosAcumulacion(maximo);
  const hayCero = [...enEntidad.values()].some((l) => !l.length);
  const muestra = (k) => svg`<svg width="34" height="18" aria-hidden="true"><rect x="0.5" y="0.5" width="33" height="17" rx="2" fill=${P.fondo2} stroke=${P.borde} />${d3.range(k).map(() => svg`<rect x="0.5" y="0.5" width="33" height="17" rx="2" fill=${P.serie} fill-opacity=${alfa} />`)}</svg>`;
  const leyenda = html`<div class="ct-leyenda">
    <div class="ct-escala" role="img" aria-label=${`Capas encimadas, de ${hayCero ? "ninguna" : "1"} a ${nombreDe(maximo)}: más oscuro, más ${varios} encimadas.`}>
      <span class="ct-titulo">Capas encimadas</span>
      <span class="ct-pasos">${hayCero ? html`<span class="ct-paso">${muestra(0)}<span>Ninguna</span></span>` : ""}${pasos.map((k) => html`<span class="ct-paso">${muestra(k)}<span>${nombreDe(k)}</span></span>`)}</span>
    </div>
    ${fEncima.length ? html`<span class="leyenda-item ct-item-encima"><svg width="30" height="12" aria-hidden="true"><line x1="1" y1="6" x2="29" y2="6" stroke=${P.tinta} stroke-width="2.2" stroke-dasharray="6 3.5" /></svg><span>${textoEncima}</span></span>` : ""}
  </div>`;
  const nodo = html`<div class="forma ct-forma">${leyenda}${mapa}${renglon}</div>`;
  nodo.porEntidad = enEntidad;
  nodo.maximo = maximo;
  return nodo;
}
