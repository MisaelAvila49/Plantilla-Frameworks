// formas/columna-rombos.js
// ¿Cuánto vale cada lugar en cada corte y en qué cortes subió o bajó? Una
// columna por unidad (entidad, grupo) con una pila vertical de rombos, uno
// por corte: el más reciente arriba y el más antiguo abajo. El ANCHO de cada
// rombo es el valor sobre una escala FIJA (`dominio`, igual con cualquier
// filtro), así que una columna que se angosta hacia arriba es un valor que
// cae con el tiempo. Los rombos se enciman un poco, como escamas, y cada uno
// deja ver sus dos puntas laterales, que son las que miden. El color dice el
// sentido del cambio frente al corte anterior con el `significado()` de la
// página (rojo lo desfavorable, azul lo favorable, gris sin cambio claro), y
// un tono claro con borde el corte que no tiene uno anterior con dato.
// Arriba de cada columna va la cifra del último corte; abajo, la del
// primero. Una línea vertical fina marca el eje de cada columna, para que un
// valor casi nulo se siga viendo.
// Técnica de Federica Fragapane, «Energia primaria da fonti rinnovabili
// 1980-2021» (Share of primary energy from renewable sources in Europe from
// 1980 to 2021), exposición «The Circle», Gallerie d'Italia, Turín, 2024.
// No: para leer diferencias chicas entre unidades parecidas (lollipop o
// puntos), para series largas (más de unos diez cortes la pila se vuelve
// una espiga: líneas o mosaico de series) ni para valores con signo.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P, sentido} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio, TIPO, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

const r1 = (v) => Math.round(v * 10) / 10;
const rombo = (cx, top, w, h) => `M${r1(cx)},${r1(top)}L${r1(cx + w / 2)},${r1(top + h / 2)}L${r1(cx)},${r1(top + h)}L${r1(cx - w / 2)},${r1(top + h / 2)}Z`;

// filas: una fila por unidad y corte.
//   unidad(d) clave, nombre(d) nombre completo, corto(d) rótulo corto
//   corte(d), valor(d), ee(d) (opcional, para decidir «sin cambio claro»)
//   cortes: los cortes en orden ascendente; orden: claves en el orden de
//   las columnas (la página ordena); dominio: [0, máximo] FIJO
//   sig: significado() de la página; formato(v): la cifra escrita;
//   formatoEscala(v): la cifra de la escala en la leyenda («50 %»)
//   aparte: claves que van separadas de las demás por una raya (el país)
export function columnaRombos(filas, {
  ancho, unidad, nombre, corto = nombre, corte, valor, ee = () => null, cortes, orden, dominio, sig, formato, formatoEscala = formato, umbral = 0.05,
  aparte = [], textoPrimero = "Primer corte o anterior sin dato", globo: g,
}) {
  if (!filas.length || !orden.length) return vacio();
  const porUnidad = d3.group(filas, unidad);
  const unidades = orden.filter((u) => porUnidad.has(u));
  if (!unidades.length) return vacio();
  const K = cortes.length;

  // Rejilla: columnas de 50 px o más (rótulo corto) y como máximo 20 por
  // renglón; a la izquierda, un margen con los cortes.
  const margen = ancho < 520 ? 32 : 40;
  const util = ancho - margen;
  const porRenglon = Math.max(3, Math.min(20, unidades.length, Math.floor(util / 50)));
  const colW = util / porRenglon;
  const largos = colW >= 78;
  const maxW = colW - 6;
  const h = Math.round(Math.max(16, Math.min(32, colW * 0.46)));
  const paso = Math.round(h * 0.56);
  const pila = (K - 1) * paso + h;
  const arriba = largos ? 44 : 34, abajo = 20, hueco = 14;
  const altoRenglon = arriba + pila + abajo;
  const renglones = Math.ceil(unidades.length / porRenglon);
  const W = Math.round(ancho), H = renglones * altoRenglon + (renglones - 1) * hueco;
  const ancho01 = (v) => Math.max(1.2, (Math.min(Math.max(v, 0), dominio[1]) / dominio[1]) * maxW);
  const tamNombre = TIPO.valor - (largos ? 0 : 1.5), tamChico = 10.5;
  const halo = {stroke: P.fondo, "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round"};

  // Del corte más reciente (arriba) al más antiguo (abajo); el más antiguo se
  // dibuja al final y tapa la mitad baja del de arriba, como escamas.
  const yCorte = (k) => (K - 1 - k) * paso; // k: índice en `cortes` (0 el más antiguo)

  const guias = [], columnas = [];
  for (let rr = 0; rr < renglones; rr++) {
    const y0 = rr * (altoRenglon + hueco) + arriba;
    // Líneas punteadas de cada corte y su rótulo en el margen.
    cortes.forEach((c, k) => {
      const y = y0 + yCorte(k) + h / 2;
      const marca = k === K - 1 || k === 0 || ancho >= 520 || k % 2 === 0;
      guias.push(svg`<line x1=${margen - 4} x2=${W} y1=${r1(y)} y2=${r1(y)} stroke=${P.rejilla} stroke-width="0.8" stroke-dasharray="1.5 3" />`);
      if (marca) guias.push(svg`<text x=${margen - 7} y=${r1(y + 3.5)} text-anchor="end" font-size=${tamChico} fill=${P.tinta2}>${c}</text>`);
    });
  }
  const resumenes = [];
  unidades.forEach((u, i) => {
    const rr = Math.floor(i / porRenglon), cc = i % porRenglon;
    const cx = margen + (cc + 0.5) * colW;
    const y0 = rr * (altoRenglon + hueco) + arriba;
    const propias = porUnidad.get(u);
    const serie = new Map(propias.map((d) => [corte(d), d]));
    const nom = nombre(propias[0]), cor = corto(propias[0]);
    // Cambio frente al corte anterior con dato contiguo; sin anterior, null.
    const datos = cortes.map((c, k) => {
      const d = serie.get(c) ?? null, v = d == null ? null : valor(d);
      const dPrev = k > 0 ? serie.get(cortes[k - 1]) ?? null : null, vPrev = dPrev == null ? null : valor(dPrev);
      const s = v == null || vPrev == null ? null : sentido(vPrev, v, {eeA: ee(dPrev), eeB: ee(d), umbral});
      return {k, c, d, v, vPrev, previo: k > 0 ? cortes[k - 1] : null, s, cambio: v == null || vPrev == null ? null : v - vPrev};
    });
    const marcas = [];
    // Eje de la columna: se ve aunque el valor sea casi nulo.
    const eje = svg`<line x1=${r1(cx)} x2=${r1(cx)} y1=${y0 - 4} y2=${r1(y0 + pila + 4)} stroke=${P.regla} stroke-width="0.8" aria-hidden="true" />`;
    // Dibujo: del más reciente al más antiguo.
    for (const x of [...datos].reverse()) {
      const top = y0 + yCorte(x.k);
      let forma;
      if (x.v == null) {
        // Sin dato: un rombo hueco punteado de ancho fijo, nunca uno de cero.
        forma = svg`<path d=${rombo(cx, top + 2, Math.min(maxW, h * 0.9), h - 4)} fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1.1" stroke-dasharray="2 1.6" />`;
      } else {
        const color = x.s == null ? P.sinDato : sig.color(x.s);
        // Sin contorno cuando el rombo es casi una raya: el contorno del fondo lo borraría.
        const wr = ancho01(x.v);
        forma = svg`<path d=${rombo(cx, top, wr, h)} fill=${color} stroke=${wr < 6 ? "none" : x.s == null ? P.bordeFuerte : P.fondo} stroke-width=${x.s == null ? 0.9 : 1} stroke-linejoin="round" />`;
      }
      // Zona de captura: la franja del corte en toda la columna.
      // (lo que el rombo de abajo no tapa: `paso`, o el rombo entero si es el último).
      const zona = svg`<rect x=${r1(cx - colW / 2 + 1)} y=${r1(top)} width=${r1(colW - 2)} height=${x.k === 0 ? h : paso} fill=${P.fondo} fill-opacity="0" />`;
      const nodo = svg`<g class="marca-viva cr-rombo" tabindex="-1">${zona}${forma}</g>`;
      nodo.style.setProperty("--k", K - 1 - x.k);
      nodo.style.setProperty("--c", i);
      if (g) globoEn(nodo, g, {...(x.d ?? {}), _unidad: u, _nombre: nom, _corte: x.c, _previo: x.previo, _valor: x.v, _cambio: x.cambio, _signo: x.s, _sinDato: x.v == null});
      marcas.push(nodo);
    }
    // Recorrido con las flechas: de arriba (reciente) hacia abajo.
    recorrido(marcas, {inicial: 0});
    const ultimo = datos.at(-1), primero = datos[0];
    const tNombre = largos ? nom : cor;
    // Nombre en uno o dos renglones si no cabe; la cifra del último corte debajo.
    const partes = anchoTexto(tNombre, tamNombre, 700) > colW - 4 && tNombre.includes(" ") ? partir(tNombre) : [tNombre];
    const yCifra = y0 - 9;
    const yNom = yCifra - 13 - (partes.length - 1) * 12;
    const rotulos = svg`<g aria-hidden="true">
      <text x=${r1(cx)} y=${yNom} text-anchor="middle" font-size=${tamNombre} font-weight="700" fill=${P.tinta} ${halo}>${partes.map((t, k) => svg`<tspan x=${r1(cx)} dy=${k ? 12 : 0}>${t}</tspan>`)}</text>
      <text x=${r1(cx)} y=${yCifra} text-anchor="middle" font-size=${tamChico} font-weight="700" fill=${P.tinta} ${halo}>${ultimo.v == null ? SIN_DATO : formato(ultimo.v)}</text>
      <text x=${r1(cx)} y=${r1(y0 + pila + 15)} text-anchor="middle" font-size=${tamChico} fill=${P.tinta2} ${halo}>${primero.v == null ? SIN_DATO : formato(primero.v)}</text>
    </g>`;
    const divisor = aparte.includes(u) && cc < porRenglon - 1 && i < unidades.length - 1
      ? svg`<line x1=${r1(cx + colW / 2)} x2=${r1(cx + colW / 2)} y1=${y0 - arriba + 6} y2=${r1(y0 + pila + abajo - 2)} stroke=${P.bordeFuerte} stroke-width="1" aria-hidden="true" />` : "";
    const sube = datos.filter((x) => x.s === sig.favorable).length, baja = datos.filter((x) => x.s === sig.desfavorable).length;
    const faltan = datos.filter((x) => x.v == null).map((x) => x.c);
    const resumen = `${nom}: ${primero.c} ${primero.v == null ? SIN_DATO.toLowerCase() : formato(primero.v)}, ${ultimo.c} ${ultimo.v == null ? SIN_DATO.toLowerCase() : formato(ultimo.v)}; ` +
      `${baja} ${baja === 1 ? "corte" : "cortes"} hacia ${sig.rojo} y ${sube} hacia ${sig.azul}${faltan.length ? `; ${SIN_DATO.toLowerCase()} en ${faltan.join(", ")}` : ""}.`;
    resumenes.push(resumen);
    columnas.push(svg`<g class="cr-columna" role="group" aria-label=${resumen}>${eje}${marcas}${rotulos}${divisor}</g>`);
  });

  const nodo = svg`<svg class="columna-rombos" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`${unidades.length} columnas, una por unidad, con un rombo por corte de ${cortes[0]} a ${cortes.at(-1)}; el ancho del rombo es el valor.`} style="max-width:100%;height:auto;overflow:visible;font-family:var(--sans-serif)">
    <g aria-hidden="true">${guias}</g>${columnas}
  </svg>`;

  // Leyenda: cómo se lee una columna (tres rombos de ejemplo con su escala)
  // y qué dice el color.
  const llave = (() => {
    const lh = 22, lp = 12, lx = 44, ancho0 = 78;
    const ejemplos = [{v: 0.5, t: cortes.at(-1)}, {v: 0.75, t: cortes.at(-2)}, {v: 1, t: cortes.at(-3)}];
    const yMid = (k) => 6 + k * lp + lh / 2;
    return svg`<svg class="cr-llave" width="250" height="68" viewBox="0 0 250 68" role="img" aria-label=${`Cómo se lee: cada rombo es un corte, el más reciente arriba; su ancho es el valor; un rombo que ocupa toda la columna vale ${formatoEscala(dominio[1])}.`} style="overflow:visible;font-family:var(--sans-serif)">
      ${ejemplos.map((e, k) => svg`<text x=${lx - 18} y=${r1(yMid(k) + 3.5)} text-anchor="end" font-size="10.5" fill=${P.tinta2}>${e.t}</text>`)}
      ${ejemplos.map((e, k) => svg`<path d=${rombo(lx + ancho0 / 2, 6 + k * lp, e.v * ancho0, lh)} fill=${P.contexto} stroke=${P.fondo} stroke-width="1" />`)}
      <line x1=${lx} x2=${lx + ancho0} y1=${yMid(2)} y2=${yMid(2)} stroke=${P.tinta2} stroke-width="0.8" />
      <line x1=${lx} x2=${lx} y1=${yMid(2) - 3} y2=${yMid(2) + 3} stroke=${P.tinta2} stroke-width="0.8" />
      <line x1=${lx + ancho0} x2=${lx + ancho0} y1=${yMid(2) - 3} y2=${yMid(2) + 3} stroke=${P.tinta2} stroke-width="0.8" />
      <text x=${lx + ancho0 + 8} y=${r1(yMid(0) + 3.5)} font-size="10.5" fill=${P.tinta2}>Un rombo por corte</text>
      <text x=${lx + ancho0 + 8} y=${r1(yMid(1) + 3.5)} font-size="10.5" fill=${P.tinta2}>Ancho: el valor</text>
      <text x=${lx + ancho0 + 8} y=${r1(yMid(2) + 3.5)} font-size="10.5" fill=${P.tinta2}>Columna llena: ${formatoEscala(dominio[1])}</text>
    </svg>`;
  })();
  const items = [
    {color: sig.color(sig.desfavorable), texto: mayus(sig.rojo)}, {color: sig.color(sig.favorable), texto: mayus(sig.azul)}, {color: sig.color("igual"), texto: mayus(sig.gris)},
  ];
  const extra = html`<div class="leyenda-items">
    <span class="leyenda-item"><svg width="14" height="14" aria-hidden="true"><path d=${rombo(7, 1, 12, 12)} fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="0.9" /></svg><span>${textoPrimero}</span></span>
    <span class="leyenda-item"><svg width="14" height="14" aria-hidden="true"><path d=${rombo(7, 2, 10, 10)} fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1.1" stroke-dasharray="2 1.6" /></svg><span>${SIN_DATO}</span></span>
  </div>`;
  const forma = html`<div class="forma cr-forma"><div class="cr-leyendas">${llave}<div class="cr-leyenda-texto">${leyendaItems(items.map((x) => ({...x, tipo: "cuadro"})))}${extra}</div></div>${nodo}</div>`;
  forma.resumenes = resumenes;
  return forma;
}

const mayus = (t) => String(t ?? "").replace(/^./, (c) => c.toUpperCase());
// Parte un nombre en dos renglones por el espacio más cercano a la mitad.
function partir(t) {
  const espacios = [...t.matchAll(/ /g)].map((m) => m.index);
  const k = d3.least(espacios, (i) => Math.abs(i - t.length / 2));
  return [t.slice(0, k), t.slice(k + 1)];
}
