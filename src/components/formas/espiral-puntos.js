// formas/espiral-puntos.js
// ¿Cómo se reparten muchas unidades (miles de municipios) a lo largo de una
// medida, y de qué tipo son las que quedan arriba? Todas las unidades se
// ordenan de menor a mayor por la medida y se ensartan en una espiral de
// Arquímedes (r = a·θ) que empieza en el centro: cada punto queda a la misma
// distancia del anterior a lo largo del hilo, así que la POSICIÓN EN EL HILO
// es el lugar en el orden. El color es una categoría (tres tonos y gris), el
// área del punto es una segunda medida (población) y un filtro atenúa las
// unidades que no son de la selección. Unas rayas salen de la espiral en los
// hitos de la medida (10 %, 40 %…): el punto marcado con un anillo es la
// primera unidad que llega al hito, y el rótulo de afuera dice cuántas lo
// alcanzan. El inicio y el final llevan su valor escrito.
// Técnica de Shirley Wu, «Data Driven Revolutions» (Data Sketches, diciembre
// de 2016): los pasos de cada canción de Dance Dance Revolution en una
// espiral, con color por flecha y tamaño por dificultad.
// La distancia al centro NO es el valor: crece con el orden. El valor se lee
// en los hitos, en el globo y en la tabla. La espiral es fija: con el filtro
// solo cambia qué se atenúa, nunca el lugar de un punto.
// No: pocas unidades (con menos de unas 200, una tira de puntos o un
// enjambre se leen mejor), comparar valores cercanos, ni medidas donde el
// orden no importe.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero} from "../formato.js";
import {vacio, leyendaItems} from "./comun.js";
import {recorrido} from "./recorrido.js";
import {anchoTexto, separar} from "./anotaciones.js";

// Largo de arco de r = a·θ desde 0, dividido entre a.
const arco = (t) => 0.5 * (t * Math.sqrt(1 + t * t) + Math.asinh(t));
// Ángulo en el que el largo de arco (entre a) llega a `meta`.
function anguloDe(meta, t = 1) {
  for (let k = 0; k < 40; k++) {
    const paso = (arco(t) - meta) / Math.sqrt(1 + t * t);
    t -= paso;
    if (Math.abs(paso) < 1e-9) break;
  }
  return t;
}

// espiralPuntos(datos, {ancho, ...})
//   valor(d): la medida que ordena; tamano(d): área del punto; tamanoMax fijo.
//   color(d): color de la categoría; categorias: [{texto, color}] para la leyenda.
//   destacado(d): true / false (se atenúa) o null si no hay selección.
//   hitos: valores donde sale una raya ([1, 10, 40]); textoValor(v) => «10 %».
//   referencias: tamaños de la leyenda; textoTamano(v).
//   globo: recibe la fila.
export function espiralPuntos(datos, {ancho, valor, tamano, tamanoMax, color, categorias = [], destacado = () => null, hitos = [],
  textoValor = (v) => `${v}`, textoMarca = textoValor, textoHito = (v) => `${textoMarca(v)} o más`, referencias = [], textoTamano = (v) => entero(v),
  unidad = "municipios", uno = "municipio", textoMedida = "porcentaje", textoDestacado = null, globo: g = null}) {
  const conDato = datos.filter((d) => valor(d) != null && !Number.isNaN(+valor(d))).sort((a, b) => +valor(a) - +valor(b));
  const sinDato = datos.filter((d) => !(valor(d) != null && !Number.isNaN(+valor(d))));
  if (!conDato.length) return vacio();
  const todos = [...conDato, ...sinDato], n = todos.length;
  const angosto = ancho < 600;
  // Hitos, inicio y final: raya radial hacia afuera y rótulo fuera del círculo.
  const etiquetas = [];
  const primero = (h) => conDato.findIndex((x) => +valor(x) >= h);
  for (const h of hitos) {
    const i = primero(h);
    if (i <= 0) continue;
    const cuantas = conDato.length - i;
    etiquetas.push({i, tipo: "hito", renglones: angosto ? [textoMarca(h)] : [textoHito(h), `${entero(cuantas)} ${cuantas === 1 ? uno : unidad}`], h, cuantas});
  }
  etiquetas.push({i: 0, tipo: "extremo", renglones: angosto ? ["Menor", textoValor(+valor(conDato[0]))] : ["Empieza en", textoValor(+valor(conDato[0]))]});
  const iFin = conDato.length - 1;
  etiquetas.push({i: iFin, tipo: "extremo", renglones: angosto ? ["Mayor", textoValor(+valor(conDato[iFin]))] : ["Termina en", textoValor(+valor(conDato[iFin]))]});
  const tam = angosto ? 10.5 : 11;
  // Margen para los rótulos de afuera: el renglón más largo.
  const margen = 22 + Math.max(...etiquetas.flatMap((e) => e.renglones.map((r, j) => anchoTexto(r, tam, j ? 400 : 700))));
  const S = Math.min(ancho, 880);
  const R = S / 2 - margen;
  const W = ancho < 600 ? ancho : S, cx = W / 2, cy = S / 2 - (angosto ? 6 : 0), H = S - (angosto ? 12 : 0);
  const t0 = 1.5 * Math.PI;
  // El paso entre puntos es un poco menor que la distancia entre vueltas: el
  // hilo se lee como hilo y los puntos de vueltas vecinas no se alinean en rayos.
  const PASO = 0.87 * 2 * Math.PI;
  const tE = anguloDe(arco(t0) + PASO * (n - 1), Math.sqrt(t0 * t0 + 2 * PASO * n));
  const a = R / tE, d = 2 * Math.PI * a;
  const xy = (t) => [cx + a * t * Math.cos(t - Math.PI / 2), cy + a * t * Math.sin(t - Math.PI / 2)];
  let t = t0;
  const sitios = todos.map((_, i) => {
    if (i) t = anguloDe(arco(t0) + PASO * i, t);
    return t;
  });
  const rTope = Math.max(2.5, d * 0.95), rMin = Math.max(1.2, d * 0.16);
  const radio = (p) => Math.max(rMin, rTope * Math.sqrt(Math.min(+p || 0, tamanoMax) / tamanoMax));
  const hayFiltro = todos.some((x) => destacado(x) != null);

  // Hilo de la espiral, muestreado.
  const hilo = [];
  for (let s = t0; s <= tE + 0.01; s += 0.06) hilo.push(xy(s).map((v) => v.toFixed(1)).join(","));
  const marcas = [];
  const puntos = todos.map((x, i) => {
    const [px, py] = xy(sitios[i]);
    const sin = i >= conDato.length;
    const dest = destacado(x);
    const tenue = hayFiltro && dest === false;
    const nodo = sin
      ? svg`<circle class="ep-punto marca-viva" tabindex="-1" cx=${px.toFixed(1)} cy=${py.toFixed(1)} r=${Math.max(2, radio(tamano(x)))} fill=${P.fondo} stroke=${P.regla} stroke-width="1" />`
      : svg`<circle class=${`ep-punto marca-viva${tenue ? " ep-tenue" : dest ? " ep-destacado" : ""}`} tabindex="-1" cx=${px.toFixed(1)} cy=${py.toFixed(1)} r=${radio(tamano(x)).toFixed(2)} fill=${color(x)} fill-opacity=${tenue ? 0.14 : 0.88} stroke=${P.fondo} stroke-width=${dest ? 0.7 : 0.4} stroke-opacity=${tenue ? 0.3 : 1} />`;
    if (g) globoEn(nodo, g, x);
    marcas.push({nodo, dest, tenue});
    return nodo;
  });
  // Los destacados, encima de los atenuados.
  const capaTenue = puntos.filter((_, i) => marcas[i].tenue), capaViva = puntos.filter((_, i) => !marcas[i].tenue);

  const Rl = R + rTope + 10;
  // Ángulo de cada rótulo (0 arriba, en el sentido del reloj), separados.
  const angRot = etiquetas.map((e) => {
    const [px, py] = xy(sitios[e.i]);
    return {e, ang: Math.atan2(px - cx, -(py - cy)), px, py};
  });
  const altoRot = (e) => e.renglones.length * tam * 1.2 + 6;
  const separados = separar(angRot.map((x) => ({pos: x.ang * Rl, tam: altoRot(x.e) + 4})), {hueco: 4});
  const rotulos = angRot.map((x, k) => {
    const ang = separados[k].lugar / Rl;
    const lx = cx + Math.sin(ang) * Rl, ly = cy - Math.cos(ang) * Rl;
    const s = Math.sin(ang);
    const ancla = Math.abs(s) < 0.25 ? "middle" : s > 0 ? "start" : "end";
    const r0 = Math.hypot(x.px - cx, x.py - cy);
    const [qx, qy] = [cx + Math.sin(x.ang) * (R + rTope + 2), cy - Math.cos(x.ang) * (R + rTope + 2)];
    const nodo = marcas[x.e.i];
    const rp = +nodo.nodo.getAttribute("r");
    const y0 = ly + (Math.cos(ang) > 0.6 ? -(x.e.renglones.length - 1) * tam * 1.2 - 4 : Math.cos(ang) < -0.6 ? tam + 2 : tam * 0.35 - ((x.e.renglones.length - 1) * tam * 1.2) / 2);
    return svg`<g class="ep-hito" aria-hidden="true">
      <circle cx=${x.px} cy=${x.py} r=${rp + 2.6} fill="none" stroke=${P.tinta} stroke-width="1.5" />
      <path d=${`M${x.px + ((x.px - cx) / Math.max(1, r0)) * (rp + 2.6)},${x.py + ((x.py - cy) / Math.max(1, r0)) * (rp + 2.6)}L${qx},${qy}L${lx},${ly}`} fill="none" stroke=${P.fondo} stroke-width="3" />
      <path d=${`M${x.px + ((x.px - cx) / Math.max(1, r0)) * (rp + 2.6)},${x.py + ((x.py - cy) / Math.max(1, r0)) * (rp + 2.6)}L${qx},${qy}L${lx},${ly}`} fill="none" stroke=${P.tinta} stroke-width="1" />
      <text x=${lx + (ancla === "start" ? 3 : ancla === "end" ? -3 : 0)} y=${y0} font-size=${tam} text-anchor=${ancla} fill=${P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">
        ${x.e.renglones.map((r, j) => svg`<tspan x=${lx + (ancla === "start" ? 3 : ancla === "end" ? -3 : 0)} dy=${j ? tam * 1.2 : 0} font-weight=${j === 0 ? 700 : 400} fill=${j === 0 ? P.tinta : P.tinta2}>${r}</tspan>`)}
      </text>
    </g>`;
  });

  // ------------------------------------------------------------ leyenda
  const refs = referencias.filter((v) => v <= tamanoMax);
  const rR = refs.map(radio), altoRef = 2 * rTope + 16;
  const anchos = refs.map((v, i) => Math.max(2 * rR[i], anchoTexto(textoTamano(v), 11)) + 10);
  const xR = anchos.map((_, i) => d3.sum(anchos.slice(0, i)) + anchos[i] / 2);
  const leyenda = html`<div class="ep-leyenda">
    ${leyendaItems([...categorias.map((c) => ({tipo: "punto", color: c.color, texto: c.texto})), ...(sinDato.length ? [{tipo: "hueco", color: P.regla, texto: "Sin dato"}] : [])])}
    <div class="leyenda-items">
      ${refs.length ? html`<span class="leyenda-item"><svg width=${d3.sum(anchos)} height=${altoRef} role="img" aria-label=${`Tamaño de los puntos: ${refs.map(textoTamano).join(", ")}`}>
        ${refs.map((v, i) => svg`<g><circle cx=${xR[i]} cy=${2 * rTope + 1 - rR[i]} r=${rR[i]} fill=${P.tinta3} fill-opacity="0.6" /><text x=${xR[i]} y=${altoRef - 1} font-size="11" text-anchor="middle" fill=${P.tinta2}>${textoTamano(v)}</text></g>`)}
      </svg><span>Área del punto: población</span></span>` : ""}
      <span class="leyenda-item"><svg width="30" height="16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke=${P.tinta} stroke-width="1.5" /><line x1="13.5" x2="29" y1="8" y2="8" stroke=${P.tinta} /></svg><span>Primer ${uno} que llega a ese ${textoMedida}</span></span>
      ${hayFiltro && textoDestacado ? html`<span class="leyenda-item"><svg width="14" height="12" aria-hidden="true"><circle cx="7" cy="6" r="4.5" fill=${P.tinta3} /></svg><span>${textoDestacado}; los demás, tenues</span></span>` : ""}
    </div>
    ${angosto ? html`<p class="ep-hitos-lista">${etiquetas.filter((e) => e.tipo === "hito").map((e) => `${textoHito(e.h)}: ${entero(e.cuantas)} ${e.cuantas === 1 ? uno : unidad}`).join(" · ")}</p>` : ""}
  </div>`;
  const nDest = hayFiltro ? marcas.filter((m) => m.dest).length : null;
  const resumen = `${entero(n)} ${unidad} en una espiral, de menor ${textoMedida} en el centro a mayor afuera: ${etiquetas.filter((e) => e.tipo === "hito").map((e) => `${entero(e.cuantas)} con ${textoHito(e.h)}`).join(", ")}.${nDest != null ? ` Se destacan ${entero(nDest)}.` : ""}`;
  const cuerpo = svg`<svg class="ep-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <path d=${`M${hilo.join("L")}`} fill="none" stroke=${P.rejilla} stroke-width="0.8" aria-hidden="true" />
    <g class="ep-tenues">${capaTenue}</g>
    <g class="ep-vivos">${capaViva}</g>
    ${rotulos}
  </svg>`;
  // Teclado: una sola parada; las flechas siguen el hilo, del menor al mayor.
  const inicial = hayFiltro ? Math.max(0, marcas.findIndex((m) => m.dest)) : 0;
  recorrido(puntos, {inicial});
  const nodo = html`<div class="forma espiral-puntos">${leyenda}${cuerpo}</div>`;
  nodo.filas = conDato;
  nodo.hitos = etiquetas;
  return nodo;
}
