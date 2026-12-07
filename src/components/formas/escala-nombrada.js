// formas/escala-nombrada.js
// ¿Dónde cae cada elemento con nombre sobre una sola escala, y cuáles pesan
// más? Cada elemento se coloca a la ALTURA de su valor sobre un eje vertical
// continuo, como una banda horizontal cuyo ANCHO codifica una segunda
// magnitud (lineal, con dominio fijo). Las bandas se reparten a lo ancho para
// no encimarse; los N elementos de mayor magnitud llevan su nombre en una
// columna a la derecha, unido con una línea guía, y los rótulos se desplazan
// para no taparse. El resto queda como bandas o puntos con globo. Lo que no
// tiene valor va en un renglón «Sin dato» debajo del eje, nunca en cero.
// Técnica de la página 3 del «Atlante geopolitico dell'acqua»: la
// clasificación de las nubes por altitud, cada una con su nombre y su propio
// dibujo a la altura en que se forma.
// No: comparar valores muy próximos con precisión (lollipop o ranking con
// eje), elementos sin nombre propio (histograma, enjambre), una segunda
// magnitud con ceros o negativos, ni más de unos cien elementos.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero, pctMarca, SIN_DATO} from "../formato.js";
import {TIPO, azarEstable, vacio} from "./comun.js";

// datos: un dato por elemento. nombre(d); valor(d) en la unidad del eje (null
// si no hay dato); magnitud(d) > 0, la del ancho. dominio: [min, max] FIJO del
// eje vertical; dominioMagnitud: el máximo FIJO de la magnitud (el ancho
// completo de la banda más ancha posible). rotular: cuántos elementos (los de
// mayor magnitud) llevan nombre. textoMagnitud(m): el renglón bajo cada
// nombre. marcasMagnitud: valores de la leyenda del ancho. motivoSinDato: por
// qué un elemento no tiene valor. color: el de las bandas (tono de tema).
export function escalaNombrada(datos, {
  ancho, nombre = (d) => d.nombre, valor, magnitud, dominio, dominioMagnitud,
  rotular = 10, formatoEje = pctMarca, textoMagnitud = (m) => entero(m), nombreMagnitud = "",
  marcasMagnitud = null, motivoSinDato = "", unidad = "elementos", color = null, globo: g,
}) {
  if (!datos.length) return vacio();
  const tono = color ?? P.serie;
  const conValor = datos.filter((d) => valor(d) != null);
  const sinValor = datos.filter((d) => valor(d) == null).sort((p, q) => nombre(p).localeCompare(nombre(q), "es"));
  const angosto = ancho < 640;
  // Columna de rótulos a la derecha y eje a la izquierda.
  const colW = Math.round(Math.max(128, Math.min(220, ancho * 0.3)));
  const mL = 46, mT = 14, x0 = mL + 10, x1 = ancho - colW - 36;
  const hb = angosto ? 7 : 8, altoRotulo = 25;
  const n = Math.min(rotular, conValor.length);
  const altoPlot = Math.round(Math.max(Math.min(600, Math.max(380, ancho * 0.48)), n * altoRotulo + 12));
  const y = d3.scaleLinear(dominio, [mT + altoPlot, mT]);
  const anchoMax = (x1 - x0) * 0.62;
  const anchoDe = (m) => Math.max(hb, Math.min(1, m / dominioMagnitud) * anchoMax);

  // Reparto a lo ancho: cada banda queda a la altura de su valor y se busca la
  // posición libre más cercana a la que prefiere. Las rotuladas prefieren el
  // borde derecho (su línea guía es corta y no cruza otras bandas); el resto,
  // un lugar estable que sale de su nombre. El pasillo entre una banda
  // rotulada y la columna de rótulos queda reservado para su línea guía.
  const orden = [...conValor].sort((p, q) => magnitud(q) - magnitud(p));
  const rotuladas = new Set(orden.slice(0, n));
  const ocupado = [];
  const choca = (x, xe, yy, grueso = hb) => ocupado.some((o) => Math.abs(yy - o.y) < (grueso + o.grueso) / 2 + 1.5 && x < o.xe + 3 && xe > o.x - 3);
  const colocar = (d, preferida) => {
    const w = anchoDe(magnitud(d)), yy = y(valor(d));
    const xMax = x1 - w, xMin = x0;
    let x = Math.max(xMin, Math.min(xMax, preferida(w)));
    for (let paso = 0; paso <= (xMax - xMin) / 2 + 2; paso++) {
      const candidatos = [x + 2 * paso, x - 2 * paso].filter((c) => c >= xMin && c <= xMax);
      const libre = candidatos.find((c) => !choca(c, c + w, yy));
      if (libre != null) { x = libre; break; }
    }
    ocupado.push({x, xe: x + w, y: yy, grueso: hb});
    return {d, x, w, y: yy, rotulo: rotuladas.has(d)};
  };
  const bandas = [];
  for (const d of orden.filter((d) => rotuladas.has(d))) {
    const b = colocar(d, (w) => x1 - w);
    ocupado.push({x: b.x + b.w, xe: x1 + 6, y: b.y, grueso: 2});
    bandas.push(b);
  }
  for (const d of orden.filter((d) => !rotuladas.has(d))) bandas.push(colocar(d, (w) => x0 + azarEstable(nombre(d)) * (x1 - x0 - w)));

  // Rótulos: se ordenan por altura y se separan (de arriba abajo y de vuelta)
  // para que ninguno tape a otro y todos queden dentro del área. Las líneas
  // guía bajan en diagonal por un canal de 22 px: como bandas y rótulos van
  // en el mismo orden vertical, las diagonales se abren en abanico sin cruzarse.
  const rot = bandas.filter((b) => b.rotulo).sort((p, q) => p.y - q.y).map((b) => ({b, yl: b.y}));
  const arriba = mT + 6, abajo = mT + altoPlot - altoRotulo + 14;
  for (let i = 0; i < rot.length; i++) rot[i].yl = Math.max(rot[i].yl, i ? rot[i - 1].yl + altoRotulo : arriba);
  for (let i = rot.length - 1; i >= 0; i--) rot[i].yl = Math.min(rot[i].yl, i < rot.length - 1 ? rot[i + 1].yl - altoRotulo : abajo);
  for (let i = 0; i < rot.length; i++) rot[i].yl = Math.max(rot[i].yl, i ? rot[i - 1].yl + altoRotulo : arriba);

  // Renglón «Sin dato»: puntos grises en fila, debajo del eje.
  const paso = hb + 7;
  const porFila = Math.max(1, Math.floor((x1 - x0) / paso));
  const filasSin = Math.ceil(sinValor.length / porFila);
  const ySin = mT + altoPlot + 30;
  const alto = mT + altoPlot + 14 + (sinValor.length ? 24 + filasSin * paso : 0);

  const marcas = d3.ticks(dominio[0], dominio[1], angosto ? 5 : 8);
  const eje = svg`<g aria-hidden="true">
    ${marcas.map((t) => svg`<g><line x1=${mL} x2=${x1} y1=${y(t)} y2=${y(t)} stroke=${P.rejilla} stroke-dasharray="1 3" />
      <text x=${mL - 6} y=${y(t) + 4} text-anchor="end" font-size=${TIPO.ejes - 1} fill=${P.tinta2}>${formatoEje(t)}</text></g>`)}
    <line x1=${mL} x2=${mL} y1=${mT} y2=${mT + altoPlot} stroke=${P.regla} />
  </g>`;
  const guias = svg`<g aria-hidden="true" fill="none" stroke=${P.regla} stroke-width="0.8">
    ${rot.map(({b, yl}) => svg`<path d=${`M${b.x + b.w + 2},${b.y}H${x1 + 4}L${x1 + 26},${yl}H${x1 + 31}`} />`)}
  </g>`;
  const marca = (b) => {
    const nodo = svg`<rect class="marca-viva en-banda" tabindex="0" x=${b.x} y=${b.y - hb / 2} width=${b.w} height=${hb} rx=${hb / 2} fill=${tono} stroke=${b.rotulo ? "none" : P.fondo} stroke-width="0.6" />`;
    if (g) globoEn(nodo, g, {...b.d, _sinDato: false});
    return nodo;
  };
  // Las bandas anchas van primero para que las angostas queden encima.
  const dibujoBandas = [...bandas].sort((p, q) => q.w - p.w).map(marca);
  const rotulos = svg`<g aria-hidden="true">${rot.map(({b, yl}) => svg`<text x=${x1 + 34} y=${yl + 1} font-size=${TIPO.valor} fill=${P.tinta}>
      <tspan font-weight="700">${nombre(b.d)}</tspan><tspan x=${x1 + 34} dy="12" font-size=${TIPO.valor - 1.5} fill=${P.tinta2}>${textoMagnitud(magnitud(b.d))}</tspan></text>`)}</g>`;
  const sinDato = sinValor.length ? svg`<g>
    <text x=${mL} y=${ySin - 10} font-size=${TIPO.valor - 0.5} fill=${P.tinta2} aria-hidden="true">${SIN_DATO}${motivoSinDato ? ` (${motivoSinDato})` : ""}: ${sinValor.length} ${unidad}</text>
    ${sinValor.map((d, i) => {
      const nodo = svg`<circle class="marca-viva en-sin-dato" tabindex="0" cx=${x0 + (i % porFila) * paso + hb / 2} cy=${ySin + Math.floor(i / porFila) * paso + hb / 2} r=${hb / 2} fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="0.8" />`;
      if (g) globoEn(nodo, g, {...d, _sinDato: true});
      return nodo;
    })}
  </g>` : "";

  const [vMin, vMax] = d3.extent(conValor, valor);
  const resumen = `${conValor.length} ${unidad} colocadas por su valor, de ${formatoEje(vMin)} a ${formatoEje(vMax)}; el ancho es ${nombreMagnitud || "la segunda magnitud"}. Rotuladas: ${rot.map(({b}) => nombre(b.d)).join(", ")}.${sinValor.length ? ` ${SIN_DATO}: ${sinValor.map(nombre).join(", ")}.` : ""}`;
  const grafica = svg`<svg class="escala-nombrada" width=${ancho} height=${alto} viewBox="0 0 ${ancho} ${alto}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    ${eje}${guias}${dibujoBandas}${rotulos}${sinDato}
  </svg>`;

  // Leyenda del ancho: bandas de referencia con su magnitud escrita.
  const ref = (marcasMagnitud ?? d3.ticks(0, dominioMagnitud, 3).filter((m) => m > 0)).filter((m) => m <= dominioMagnitud);
  const leyenda = html`<div class="en-leyenda">
    <span class="en-leyenda-titulo">Ancho de la banda: ${nombreMagnitud}</span>
    <span class="en-leyenda-bandas">${ref.map((m) => html`<span class="leyenda-item"><svg width=${anchoDe(m) + 2} height=${hb + 2} aria-hidden="true"><rect x="1" y="1" width=${anchoDe(m)} height=${hb} rx=${hb / 2} fill=${tono} /></svg><span>${textoMagnitud(m)}</span></span>`)}</span>
    ${sinValor.length ? html`<span class="leyenda-item"><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="0.8" /></svg><span>${SIN_DATO}</span></span>` : ""}
  </div>`;
  const nodo = html`<div class="forma escala-nombrada-forma">${leyenda}${grafica}</div>`;
  nodo.filas = datos;
  return nodo;
}
