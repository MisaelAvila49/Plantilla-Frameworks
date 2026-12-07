// formas/campanas.js
// ¿Cuánto pesa cada categoría frente a las demás, y cómo cambia eso entre dos
// grupos? Una fila de campanas suaves que nacen de la misma línea base, una
// por categoría: la ALTURA de cada campana es su valor sobre un eje común
// (con rejilla y marcas), la cifra va escrita encima de la punta, el nombre
// debajo de la base y, si se pide, un renglón de equivalencia («≈ $5,600 al
// mes»). Con dos grupos, cada categoría lleva dos campanas juntas si caben
// sus dos cifras o, si no, cada grupo va en su propia fila de campanas,
// alineada con la otra y sobre el mismo eje; el color es de identidad.
// Técnica de las páginas 46 y 51 del «Atlante geopolitico dell'acqua»
// (pétalos en campana por alimento o sector, altura = litros, cifra y
// equivalencia escritas), puesta EN LÍNEA y no en círculo: las barras y
// áreas radiales están prohibidas (REGLAS R75) porque el ángulo deforma la
// comparación. El valor se lee por la cifra y por la altura sobre el eje
// (R74); el ancho de la campana no codifica nada.
// En pantallas angostas las campanas se acuestan: un renglón por categoría,
// con la base a la izquierda y la cifra en la punta.
// No: con más de diez categorías (se vuelven peine), con valores negativos o
// cambios (cascada, flechas), cuando importa la parte del total con
// precisión de décimas (barras apiladas) ni con más de dos grupos.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {TIPO, vacio, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

// Parte un texto en renglones que caben en `ancho` px; tope de `max`
// renglones (el último se recorta con «…»).
function partir(texto, ancho, tam, peso = 400, max = 3) {
  const palabras = String(texto ?? "").split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = "";
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (!actual || anchoTexto(prueba, tam, peso) <= ancho) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  if (actual) lineas.push(actual);
  if (lineas.length > max) {
    const resto = lineas.slice(max - 1).join(" ");
    let corto = resto;
    while (corto.length > 3 && anchoTexto(corto + "…", tam, peso) > ancho) corto = corto.slice(0, -1);
    return [...lineas.slice(0, max - 1), corto.trimEnd() + "…"];
  }
  return lineas;
}

// Contorno de una campana en coordenadas propias: `u` corre a lo largo de la
// base y `v` es la altura. La punta cae EXACTAMENTE en v = h (es el extremo
// de las dos curvas), así que la altura se lee contra el eje sin error.
const contornoCampana = (cu, hw, h, punto) => {
  const p = (u, v) => punto(u, v).map((x) => Math.round(x * 10) / 10).join(",");
  return `M${p(cu - hw, 0)}C${p(cu - hw * 0.42, 0)} ${p(cu - hw * 0.3, h)} ${p(cu, h)}C${p(cu + hw * 0.3, h)} ${p(cu + hw * 0.42, 0)} ${p(cu + hw, 0)}Z`;
};

// datos: una fila por categoría y grupo. categoria(d), valor(d) (null = sin
// dato) y serie(d) (el grupo; se omite con un solo grupo).
// categorias: orden fijo de las categorías. series: uno o dos grupos, en
// orden. color(serie): color de identidad de cada grupo.
// maximo: tope FIJO del eje (no depende del filtro; si algún valor lo pasa,
// el eje crece hasta él). orden: "fijo" | "mayor" (de mayor a menor según el
// primer grupo; «Sin dato» al final). formato(v) y formatoEje(v): cifra y
// marcas. equivalencia(d): texto corto bajo el nombre, solo con un grupo.
// rotulo(categoria): nombre corto para el dibujo (el completo va en el globo
// y en la tabla). rotuloAltura: qué mide la altura, para la leyenda.
export function campanas(datos, {ancho, categoria, valor, rotulo = (c) => c, serie = () => null, categorias = null, series = [null], color = () => P.serie,
  maximo = null, orden = "fijo", formato = (v) => String(v), formatoEje = formato, equivalencia = null, rotuloAltura = "", globo: g}) {
  if (!datos.length) return vacio();
  const lista = categorias ?? [...new Set(datos.map(categoria))];
  const dos = series.length > 1;
  const celda = (c, s) => datos.find((d) => categoria(d) === c && (s == null || serie(d) === s)) ?? null;
  const val = (d) => { const v = d == null ? null : valor(d); return v == null || Number.isNaN(+v) ? null : +v; };
  let cats = lista.filter((c) => series.some((s) => celda(c, s)));
  if (orden === "mayor") cats = [...cats].sort((a, b) => (val(celda(b, series[0])) ?? -Infinity) - (val(celda(a, series[0])) ?? -Infinity));
  if (!cats.length) return vacio();
  const tope = Math.max(maximo ?? 0, d3.max(datos, val) ?? 0) || 1;
  const marcas = d3.ticks(0, tope, 4).filter((t) => t <= tope);

  // Tres acomodos, según el lugar que tiene cada categoría:
  //   juntas     dos campanas lado a lado por categoría (caben las dos cifras);
  //   filas      una fila de campanas por grupo, alineadas y con el mismo eje
  //              (con un grupo, la única fila);
  //   acostadas  un renglón por categoría, con la base a la izquierda (móvil).
  // Además, la palabra más larga de los nombres tiene que caber en su columna.
  const margenEje = Math.ceil(Math.max(...marcas.map((t) => anchoTexto(formatoEje(t), TIPO.ejes)))) + 10;
  const cifraMax = (tam) => Math.max(...datos.map((d) => anchoTexto(val(d) == null ? SIN_DATO : formato(val(d)), tam, 700)));
  const hueco = (ancho - margenEje) / cats.length;
  const tamNombre = 12;
  const palabraMax = Math.max(...cats.flatMap((c) => String(rotulo(c)).split(/\s+/).map((p) => anchoTexto(p, tamNombre, 600))));
  const cabeNombre = hueco >= palabraMax + 8;
  const modo = cabeNombre && dos && hueco >= 2 * cifraMax(11.5) + 14 ? "juntas"
    : cabeNombre && hueco >= Math.max(cifraMax(TIPO.valor) + 12, 64) ? "filas" : "acostadas";
  const vertical = modo !== "acostadas";
  const tamCifra = modo === "juntas" ? 11.5 : TIPO.valor;

  const piezas = [];
  const marcasVivas = [];
  // Una campana (o su casilla «Sin dato») con su globo. `punto(u, v)` lleva
  // las coordenadas propias a las del SVG; `escala(v)` la altura en px.
  const campana = (d, s, cu, hw, escala, punto, i) => {
    const v = val(d);
    const tono = color(s);
    const dato = {...(d ?? {}), _categoria: d ? categoria(d) : null, _serie: s, _sinDato: v == null, _color: tono};
    let nodo;
    if (v == null) {
      const [x0, y0] = punto(cu - hw * 0.55, 0), [x1, y1] = punto(cu + hw * 0.55, 7);
      nodo = svg`<g class="marca-viva cp-campana cp-sin-dato" tabindex="0">
        <rect class="cp-forma" x=${Math.min(x0, x1)} y=${Math.min(y0, y1)} width=${Math.abs(x1 - x0)} height=${Math.abs(y1 - y0)} rx="2" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="3 2" />
      </g>`;
    } else {
      const h = escala(v);
      const capas = [0.78, 0.56, 0.34].map((k) => contornoCampana(cu, hw * (0.3 + 0.7 * k), h * k, punto));
      nodo = svg`<g class="marca-viva cp-campana" tabindex="0">
        <path class="cp-forma" d=${contornoCampana(cu, hw, h, punto)} fill=${tono} />
        <g aria-hidden="true" fill="none" stroke=${P.fondo} stroke-opacity="0.5" stroke-width="0.9">${capas.map((c) => svg`<path d=${c} />`)}</g>
      </g>`;
    }
    nodo.style.setProperty("--i", i);
    if (g) globoEn(nodo, g, dato);
    marcasVivas.push(dato);
    return nodo;
  };

  let H, cuerpo;
  if (vertical) {
    // ---------------------------------------------------- campanas de pie
    const filas = modo === "juntas" || !dos ? [series] : series.map((x) => [x]);
    const conTitulo = filas.length > 1;
    const altoFila = conTitulo ? Math.round(Math.max(150, Math.min(240, ancho * 0.2))) : Math.round(Math.max(190, Math.min(320, ancho * 0.26)));
    const y = d3.scaleLinear([0, tope], [0, altoFila]);
    const anchoNombre = hueco - 6;
    const nombres = cats.map((c) => partir(rotulo(c), anchoNombre, tamNombre, 600, 3));
    const renglonesNombre = Math.max(...nombres.map((n) => n.length));
    // La equivalencia va en cursiva chica, en hasta dos renglones, y solo con un grupo.
    const equivalencias = !dos && equivalencia ? cats.map((c) => { const e = equivalencia(celda(c, series[0])); return e ? partir(e, hueco - 4, 11.5, 400, 2) : []; }) : [];
    const renglonesEq = Math.max(0, ...equivalencias.map((e) => e.length));
    const hw = modo === "juntas" ? hueco * 0.27 : hueco * 0.47;
    let arriba = 0, base = 0;
    filas.forEach((fila, f) => {
      if (conTitulo) {
        // Rótulo de la fila: el grupo con la muestra de su color.
        piezas.push(svg`<g aria-hidden="true"><rect x="0" y=${arriba + 2} width="12" height="12" rx="2" fill=${color(fila[0])} />
          <text x="18" y=${arriba + 12} font-size=${TIPO.ejes} font-weight="700" fill=${P.tinta}>${fila[0]}</text></g>`);
        arriba += 18;
      }
      base = arriba + 24 + altoFila;
      const b0 = base;
      const punto = (u, v) => [u, b0 - v];
      piezas.push(svg`<g aria-hidden="true">${marcas.map((t) => svg`<g>
        <line x1=${margenEje - 4} x2=${ancho} y1=${b0 - y(t)} y2=${b0 - y(t)} stroke=${t === 0 ? P.regla : P.rejilla} stroke-width=${t === 0 ? 1.2 : 1} />
        <text x=${margenEje - 8} y=${b0 - y(t) + 4} text-anchor="end" font-size=${TIPO.ejes} fill=${P.tinta2}>${formatoEje(t)}</text>
      </g>`)}</g>`);
      cats.forEach((c, k) => {
        const cx = margenEje + hueco * (k + 0.5);
        fila.forEach((s, j) => {
          const d = celda(c, s), v = val(d);
          const cu = fila.length > 1 ? cx + (j === 0 ? -1 : 1) * hueco * 0.235 : cx;
          piezas.push(campana(d, s, cu, hw, y, punto, (f * cats.length + k) * fila.length + j));
          const yCifra = v == null ? b0 - 13 : b0 - y(v) - 7;
          piezas.push(svg`<text aria-hidden="true" x=${cu} y=${yCifra} text-anchor="middle" font-size=${tamCifra} font-weight=${v == null ? 400 : 700} fill=${v == null ? P.tinta2 : P.tinta}>${v == null ? SIN_DATO : formato(v)}</text>`);
        });
      });
      arriba = base + 16;
    });
    // Nombres (y equivalencias) una sola vez, bajo la última fila.
    cats.forEach((c, k) => {
      const cx = margenEje + hueco * (k + 0.5);
      piezas.push(svg`<text aria-hidden="true" x=${cx} y=${base + 19} text-anchor="middle" font-size=${tamNombre} font-weight="600" fill=${P.tinta}>${nombres[k].map((l, i) => svg`<tspan x=${cx} dy=${i ? 15 : 0}>${l}</tspan>`)}</text>`);
      if (equivalencias[k]?.length) piezas.push(svg`<text aria-hidden="true" x=${cx} y=${base + 19 + renglonesNombre * 15 + 3} text-anchor="middle" font-size="11.5" font-style="italic" fill=${P.tinta2}>${equivalencias[k].map((l, i) => svg`<tspan x=${cx} dy=${i ? 14 : 0}>${l}</tspan>`)}</text>`);
    });
    H = base + 10 + renglonesNombre * 15 + (renglonesEq ? 4 + renglonesEq * 14 : 0) + 4;
    cuerpo = piezas;
  } else {
    // ------------------------------------------- campanas acostadas (móvil)
    const grosor = dos ? 22 : 30, entre = dos ? 4 : 0;
    const espacioCifra = cifraMax(tamCifra) + 10;
    const x0 = 2, largo = ancho - x0 - espacioCifra;
    const x = d3.scaleLinear([0, tope], [0, largo]);
    const conEquivalencia = !dos && equivalencia;
    let yy = 26;
    piezas.push(svg`<g aria-hidden="true">${marcas.map((t, i) => svg`<text x=${x0 + x(t)} y="14" text-anchor=${i === 0 ? "start" : "middle"} font-size="12" fill=${P.tinta2}>${formatoEje(t)}</text>`)}</g>`);
    const rejilla = [];
    cats.forEach((c, k) => {
      const nombre = partir(rotulo(c), ancho - 4, TIPO.ejes, 600, 2);
      piezas.push(svg`<text aria-hidden="true" x=${x0} y=${yy + 12} font-size=${TIPO.ejes} font-weight="600" fill=${P.tinta}>${nombre.map((l, i) => svg`<tspan x=${x0} dy=${i ? 16 : 0}>${l}</tspan>`)}</text>`);
      yy += nombre.length * 16 + 2;
      const inicio = yy;
      series.forEach((s, j) => {
        const d = celda(c, s), v = val(d);
        const centro = yy + grosor / 2;
        const punto = (u, w) => [x0 + w, u];
        piezas.push(campana(d, s, centro, grosor / 2, x, punto, k * series.length + j));
        const xCifra = v == null ? x0 + grosor * 0.6 + 8 : x0 + x(v) + 6;
        piezas.push(svg`<text aria-hidden="true" x=${xCifra} y=${centro + 4.5} font-size=${tamCifra} font-weight=${v == null ? 400 : 700} fill=${v == null ? P.tinta2 : P.tinta}>${v == null ? SIN_DATO : formato(v)}</text>`);
        yy += grosor + entre;
      });
      rejilla.push([inicio, yy - entre]);
      piezas.push(svg`<line aria-hidden="true" x1=${x0} x2=${x0} y1=${inicio - 2} y2=${yy - entre + 2} stroke=${P.regla} stroke-width="1.2" />`);
      if (conEquivalencia) {
        const e = equivalencia(celda(c, series[0]));
        if (e) { piezas.push(svg`<text aria-hidden="true" x=${x0} y=${yy + 12} font-size="12" font-style="italic" fill=${P.tinta2}>${e}</text>`); yy += 16; }
      }
      yy += 14;
    });
    H = yy;
    // Rejilla vertical tenue, solo detrás de las campanas.
    cuerpo = [svg`<g aria-hidden="true">${marcas.filter((t) => t > 0).flatMap((t) => rejilla.map(([a, b]) => svg`<line x1=${x0 + x(t)} x2=${x0 + x(t)} y1=${a - 2} y2=${b + 2} stroke=${P.rejilla} />`))}</g>`, ...piezas];
  }

  const resumen = cats.map((c) => `${rotulo(c)}: ${series.map((s) => { const v = val(celda(c, s)); return `${s ? s + " " : ""}${v == null ? SIN_DATO : formato(v)}`; }).join(", ")}`).join("; ");
  const dibujo = svg`<svg class="campanas" role="group" width=${ancho} height=${H} viewBox="0 0 ${ancho} ${H}"
    aria-label=${`${cats.length} campanas${dos ? " por grupo" : ""}; la altura es ${rotuloAltura || "el valor"}. ${resumen}.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">${cuerpo}</svg>`;
  // Leyenda: qué mide la altura (como en el atlas) y, con dos grupos, sus
  // colores (en «filas» cada fila ya lleva su grupo rotulado).
  const muestra = svg`<svg width="26" height="20" aria-hidden="true"><path d="M1,19C8,19 9,2 13,2C17,2 18,19 25,19Z" fill=${dos ? P.contexto : color(series[0])} /><line x1="0" x2="26" y1="19.5" y2="19.5" stroke=${P.regla} /></svg>`;
  const leyenda = html`<div class="cp-leyendas">
    ${rotuloAltura ? html`<span class="leyenda-item cp-clave">${muestra}<span>Altura: ${rotuloAltura}</span></span>` : ""}
    ${dos && modo !== "filas" ? leyendaItems(series.map((s) => ({tipo: "cuadro", color: color(s), texto: s}))) : ""}
  </div>`;
  const nodo = html`<div class="forma">${leyenda}${dibujo}</div>`;
  nodo.filas = marcasVivas;
  nodo.modo = modo;
  return nodo;
}
