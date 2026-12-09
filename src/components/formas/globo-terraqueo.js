// formas/globo-terraqueo.js
// ¿Cómo se ve una magnitud en el mundo entero, mirando una cara del planeta a
// la vez? Globo ortográfico: la Tierra vista desde lejos, recortada en el
// horizonte, con el contorno de la esfera y una retícula tenue de meridianos
// y paralelos. Los países con dato se pintan con el color que decide la
// página (una rampa de una tinta con dominio fijo, o los colores de baja, sube y
// sin cambio de `significado()` para un cambio), y sobre ellos pueden ir CONTORNOS
// comparados: el borde de un conjunto de países en un momento contra el del
// mismo conjunto en otro (punteado y continuo), como la extensión del hielo
// de un año contra el promedio. Los países de interés llevan su rótulo en
// tinta, con la cifra, y los demás, si caben, el nombre en gris tenue.
// La cara que se mira la elige un FILTRO (América, Europa y África, Asia y
// Oceanía); el globo no gira solo ni con el puntero. Solo los países a la
// vista se dibujan y se enfocan con el teclado; los de la otra cara van en la
// tabla. Los países que no tienen polígono a la escala del mapa (ciudades
// estado e islas chicas) se dibujan como punto, para que no desaparezcan.
// Técnica de las páginas 24 (el Ártico en un globo, con dos contornos de un
// año contra otro), 37 y 38 (los lagos del mundo en dos hemisferios, con los
// nombres de interés en tinta y el resto tenue) del Atlante geopolitico
// dell'acqua.
// No: para comparar valores exactos entre países (lollipop o ranking: el
// borde del globo encoge los países y su área no se compara), para ver el
// mundo entero a la vez (mapa plano) ni para países chicos que se pierden en
// la escala de 110m.
import * as d3 from "npm:d3";
import * as topojson from "npm:topojson-client";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {colocar, anchoTexto, rotulo} from "./anotaciones.js";

let serie = 0;

// El polígono más grande de un país (Francia sin la Guayana, Estados Unidos
// sin Alaska): de ahí sale el punto del rótulo.
function principal(f) {
  if (f.geometry?.type !== "MultiPolygon") return f;
  const partes = f.geometry.coordinates.map((c) => ({type: "Feature", geometry: {type: "Polygon", coordinates: c}}));
  return d3.greatest(partes, (p) => d3.geoArea(p));
}

// mundo: Topology de world-atlas con `properties.iso3` en cada país y una
//        lista `puntos` [{iso3, coord: [lon, lat], dx, dy}] de los países sin
//        polígono.
// valores: Map de iso3 al dato de cada país participante (con `nombre`).
// centro: [lon, lat] de la cara que se mira; textoCentro, su nombre.
// tieneDato(d): si el país tiene cifra en esta vista; sin ella va con trama
//        y «Sin dato».
// color(d): relleno de un país con dato.
// contornos: [{texto, incluye(d), color, punteada}] bordes de conjuntos.
// destacar(d): países con rótulo en tinta y contorno; rotuloDestacado(d), su
//        texto (nombre y cifra). nombre(d): el nombre corto del rótulo tenue.
// leyenda: nodo HTML con la clave del color (rampa o signos).
// etiqueta: resumen para el lector de pantalla (qué se pinta y sus extremos).
export function globoTerraqueo(mundo, valores, {
  ancho, centro = [0, 0], textoCentro = "", tieneDato = (d) => d != null, color, contornos = [],
  destacar = () => false, rotuloDestacado = (d) => d.nombre, nombre = (d) => d.nombre,
  leyenda = null, etiqueta = "", tope = 600, globo: g,
}) {
  if (!valores.size) return vacio();
  const id = `gt-${++serie}`;
  const D = Math.round(Math.max(260, Math.min(ancho, tope)));
  const m = 3;
  const proyeccion = d3.geoOrthographic().rotate([-centro[0], -centro[1]]).fitExtent([[m, m], [D - m, D - m]], {type: "Sphere"}).precision(0.3);
  const camino = d3.geoPath(proyeccion);
  const enCara = (lonlat, holgura = 0) => d3.geoDistance(lonlat, centro) < Math.PI / 2 - holgura;

  const geoms = mundo.objects.countries.geometries;
  const paises = topojson.feature(mundo, mundo.objects.countries).features;
  const participa = (iso) => valores.has(iso);
  const datoDe = (iso) => {
    const d = valores.get(iso);
    return {...d, iso3: iso, _sinDato: !tieneDato(d)};
  };

  // ------------------------------------------------- países con polígono
  const fondo = [], vivos = [];
  for (const f of paises) {
    const iso = f.properties.iso3;
    const d = camino(f);
    if (!d) continue;
    if (!participa(iso)) { fondo.push(d); continue; }
    const dato = datoDe(iso);
    const p = principal(f);
    const c = d3.geoCentroid(p);
    const xy = enCara(c, 0.05) ? proyeccion(c) : camino.centroid(f);
    vivos.push({iso, dato, d, x: xy[0], y: xy[1], area: camino.area(p), cara: enCara(c, 0.22), punto: false});
  }
  // ----------------------------------------------- países como punto
  for (const pt of mundo.puntos ?? []) {
    if (!participa(pt.iso3) || !enCara(pt.coord)) continue;
    const [x, y] = proyeccion(pt.coord);
    vivos.push({iso: pt.iso3, dato: datoDe(pt.iso3), x, y, area: 0, cara: enCara(pt.coord, 0.22), punto: true, dx: pt.dx ?? 0, dy: pt.dy ?? -11});
  }
  if (!vivos.length) return vacio("Ningún país con dato a la vista desde este lado del globo.");
  // Orden del teclado: primero los destacados (de mayor a menor territorio a
  // la vista) y después los demás de oeste a este y de norte a sur, como se
  // lee el mapa.
  const orden = (v) => (destacar(v.dato) ? 0 : 1);
  vivos.sort((a, b) => d3.ascending(orden(a), orden(b)) || (orden(a) === 0 ? d3.descending(a.area, b.area) : 0) ||
    d3.ascending(Math.round(a.x / 40), Math.round(b.x / 40)) || d3.ascending(a.y, b.y));

  const relleno = (v) => (v.dato._sinDato ? `url(#${id}-trama)` : color(v.dato));
  const capaContorno = svg`<g class="gt-realce" aria-hidden="true"></g>`;
  const realzar = (nodo, v) => {
    const poner = () => {
      capaContorno.replaceChildren(v.punto
        ? svg`<circle cx=${v.x} cy=${v.y} r="6.5" fill="none" stroke=${P.tinta} stroke-width="1.8" />`
        : svg`<path d=${v.d} fill="none" stroke=${P.tinta} stroke-width="1.8" stroke-linejoin="round" />`);
    };
    const quitar = () => capaContorno.replaceChildren();
    nodo.addEventListener("pointerenter", poner);
    nodo.addEventListener("focus", poner);
    nodo.addEventListener("pointerleave", quitar);
    nodo.addEventListener("blur", quitar);
  };
  const marca = (v, i) => {
    const nodo = v.punto
      ? svg`<circle class="gt-pais gt-punto marca-viva" tabindex="0" cx=${v.x} cy=${v.y} r="4.2" fill=${relleno(v)} stroke=${P.tinta2} stroke-width="0.9" style=${`--i:${i}`} />`
      : svg`<path class="gt-pais marca-viva" tabindex="0" d=${v.d} fill=${relleno(v)} stroke="none" style=${`--i:${i}`} />`;
    if (g) globoEn(nodo, g, v.dato);
    realzar(nodo, v);
    return nodo;
  };

  // ------------------------------------------------------------ contornos
  // El borde de cada conjunto se dibuja como UNA línea (los países vecinos se
  // funden), igual que la extensión del hielo en la página 24.
  const capasContorno = d3.sort(contornos, (c) => (c.punteada ? 1 : 0)).map((c) => {
    const dentro = new Set([...valores.keys()].filter((iso) => { const d = valores.get(iso); return d != null && c.incluye(d); }));
    const fusion = topojson.merge(mundo, geoms.filter((gm) => dentro.has(gm.properties.iso3)));
    const d = camino(fusion);
    const anillos = vivos.filter((v) => v.punto && dentro.has(v.iso));
    const raya = c.punteada ? "4 3" : null;
    return svg`<g aria-hidden="true">
      ${d ? svg`<path d=${d} fill="none" stroke=${c.color} stroke-width=${c.punteada ? 1.5 : 1.9} stroke-dasharray=${raya} stroke-linejoin="round" />` : ""}
      ${anillos.map((v) => svg`<circle cx=${v.x} cy=${v.y} r=${c.punteada ? 8.5 : 6.8} fill="none" stroke=${c.color} stroke-width="1.4" stroke-dasharray=${raya} />`)}
    </g>`;
  });

  // ------------------------------------------------------- destacados
  const destacados = vivos.filter((v) => destacar(v.dato));
  const bordes = destacados.map((v) => (v.punto
    ? svg`<circle cx=${v.x} cy=${v.y} r="4.2" fill="none" stroke=${P.tinta} stroke-width="1.5" />`
    : svg`<path d=${v.d} fill="none" stroke=${P.tinta} stroke-width="1.3" stroke-linejoin="round" />`));

  // ------------------------------------------------------------ rótulos
  // Primero los destacados (tinta, con cifra, alrededor de su punto); después
  // el nombre tenue de los países grandes a la vista, centrado en su
  // territorio, solo si cabe sin encimarse.
  const tamD = TIPO.valor, tamT = 11;
  const pedidos = [
    ...destacados.filter((v) => v.cara || v.punto).map((v) => {
      const texto = rotuloDestacado(v.dato);
      const w = anchoTexto(texto, tamD, 600), h = tamD * 1.25;
      // Un país grande lleva el rótulo encima de su territorio; un punto, al lado.
      const s = v.punto ? 7 : 4;
      const lados = [[s, -h / 2, "start"], [-s - w, -h / 2, "end"], [-w / 2, -s - h, "middle"], [-w / 2, s, "middle"], [-w / 2, -2.6 * s - h, "middle"], [-w / 2, 2.6 * s, "middle"]];
      return {v, texto, w, h, x: v.x, y: v.y, tam: tamD, peso: 600, tinta: P.tinta,
        candidatas: v.punto || v.area < w * h * 1.5 ? lados : [[-w / 2, -h / 2, "middle"], ...lados]};
    }),
    ...d3.sort(vivos.filter((v) => !destacar(v.dato) && v.cara && !v.punto && v.area > D * D * 0.0035), (v) => -v.area).map((v) => {
      const texto = nombre(v.dato);
      const w = anchoTexto(texto, tamT), h = tamT * 1.2;
      return {v, texto, w, h, x: v.x, y: v.y, tam: tamT, peso: 400, tinta: P.tinta3, candidatas: [[-w / 2, -h / 2, "middle"]]};
    }),
  ];
  const colocados = colocar(pedidos, {ancho: D, alto: D, separacion: 6, margen: 4}).filter((e) => e.cabe);
  const rotulos = colocados.map((e) => rotulo(e.tx, e.caja[1] + e.tam * 0.92, e.texto, {ancla: e.ancla, tam: e.tam, peso: e.peso, color: e.tinta}));

  const reticula = camino(d3.geoGraticule10());
  const esfera = camino({type: "Sphere"});
  const conDato = vivos.filter((v) => !v.dato._sinDato).length;
  const nombreAccesible = `Globo terráqueo visto desde ${textoCentro || "el centro elegido"}: ${vivos.length} países participantes a la vista, ${conDato} con dato. ${etiqueta}`.trim();
  const lienzo = svg`<svg class="globo-terraqueo" width=${D} height=${D} viewBox="0 0 ${D} ${D}" role="group" aria-label=${nombreAccesible} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <defs>
      <pattern id=${`${id}-trama`} patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
        <rect width="5" height="5" fill=${P.sinDato} />
        <line x1="0" y1="0" x2="0" y2="5" stroke=${P.bordeFuerte} stroke-width="1.4" />
      </pattern>
      <clipPath id=${`${id}-esfera`}><path d=${esfera} /></clipPath>
    </defs>
    <path d=${esfera} fill=${P.fondo} stroke="none" />
    <path d=${reticula} fill="none" stroke=${P.rejilla} stroke-width="0.7" />
    <g aria-hidden="true">${fondo.map((d) => svg`<path d=${d} fill=${P.rejilla} stroke="none" />`)}</g>
    <g class="gt-paises">${vivos.filter((v) => !v.punto).map(marca)}</g>
    ${capasContorno}
    <g aria-hidden="true">${bordes.filter((_, k) => !destacados[k].punto)}</g>
    <g class="gt-puntos">${vivos.filter((v) => v.punto).map(marca)}</g>
    <g aria-hidden="true">${bordes.filter((_, k) => destacados[k].punto)}</g>
    ${capaContorno}
    <path d=${esfera} fill="none" stroke=${P.bordeFuerte} stroke-width="1" pointer-events="none" />
    <g aria-hidden="true">${rotulos}</g>
  </svg>`;

  // Clave: la de la página (rampa o signos), los contornos, el borde de los
  // destacados, «Sin dato» con su trama y los países que no participan.
  const muestra = (cuerpo) => svg`<svg width="22" height="14" aria-hidden="true">${cuerpo}</svg>`;
  const item = (cuerpo, texto) => html`<span class="leyenda-item">${muestra(cuerpo)}<span>${texto}</span></span>`;
  const haySinDato = vivos.some((v) => v.dato._sinDato);
  const claves = html`<div class="leyenda-items gt-claves">
    ${contornos.map((c) => item(svg`<line x1="1" y1="7" x2="21" y2="7" stroke=${c.color} stroke-width="2" stroke-dasharray=${c.punteada ? "4 3" : null} />`, c.texto))}
    ${destacados.length ? item(svg`<rect x="4" y="1" width="14" height="12" rx="2" fill="none" stroke=${P.tinta} stroke-width="1.5" />`, "Destacados, con su cifra") : ""}
    ${haySinDato ? item(svg`<rect x="4" y="1" width="14" height="12" rx="2" fill=${`url(#${id}-trama)`} stroke=${P.bordeFuerte} stroke-width="0.8" />`, SIN_DATO) : ""}
    ${item(svg`<rect x="4" y="1" width="14" height="12" rx="2" fill=${P.rejilla} stroke=${P.bordeFuerte} stroke-width="0.5" />`, "No participa")}
  </div>`;
  const nodo = html`<div class="forma globo-terraqueo-forma"><div class="gt-leyendas">${leyenda ?? ""}${claves}</div>${lienzo}</div>`;
  nodo.visibles = new Set(vivos.map((v) => v.iso));
  return nodo;
}
