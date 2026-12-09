// formas/ficha-glifo.js
// ¿Cómo es cada unidad en cuatro medidas a la vez, y cuál destaca en cuál?
// Una ficha por unidad (entidad, municipio, programa) con el MISMO glifo de
// cuatro canales, cada uno con su escala FIJA, la misma en todas las fichas:
//   1. campana arriba: su ALTO es la medida 1, con la cifra a la derecha; las
//      curvas punteadas de dentro son niveles de referencia (cada `paso`);
//   2. círculo de fondo: su ÁREA es la medida 2 (una población), con la
//      cifra dentro;
//   3. barra horizontal dentro del círculo: su LARGO es la medida 3, con la
//      cifra al final y una regla con marcas cada `paso` debajo;
//   4. rayos en abanico hacia abajo desde el centro: el NÚMERO de rayos es
//      la medida 4 en unidades redondas (cada rayo = `cada`), con la cifra
//      debajo.
// Técnica de las fichas de las grandes presas del *Atlante geopolitico
// dell'acqua* (págs. 77, 78, 81 y 82 del escaneo) y de los conflictos de la
// pág. 93: un glifo repetido que se aprende una vez con su leyenda dibujada.
// Lo que el atlas hace con Bratsk se conserva: una medida sin dato NO se
// dibuja como cero, se escribe «Dato no disponible» en su lugar. Y lo que
// hace con las Tres Gargantas (pág. 78), también: una medida que rebasa el
// tope se dibuja HASTA el tope con una marca de corte y la nota
// «↑ fuera de escala», con la cifra escrita; nunca se agranda la escala.
// Cada canal lleva su cifra escrita (R74): la figura se lee sin adivinar
// áreas.
// Colores: la campana en el tono de tema, los rayos en el primer tono del
// trío de identidad (la medida 4 suele ser lo que falta o lo que se pierde,
// pero no es un cambio y no lleva el color del signo), la barra en tinta y el
// círculo en gris de contexto.
// No: comparar una sola medida entre muchas unidades (lollipop o tabla con
// barras), más de cuatro medidas, unidades sin nombre que el lector busque,
// ni medidas sin tope razonable (el corte deja de ser excepción).
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {TIPO, vacio} from "./comun.js";

let serie = 0;
const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const hay = (v) => v != null && v !== "" && Number.isFinite(+v);
// Ancho aproximado de un texto en píxeles (sans a ese tamaño).
const anchoTexto = (t, tam) => String(t).length * tam * 0.56;

// Medidas del glifo para una ficha de ancho L. Las proporciones (k) son las
// mismas en todas las fichas de una figura: la escala es común.
function medidas(L) {
  const k = acotar(L / 240, 0.7, 1.1);
  const pad = 8, banda = 16;
  const Hc = 54 * k, Wb = 66 * k;
  const yb = banda + Hc;                  // base de la campana
  const yNombre = yb + 17;
  const cy = yNombre + 44;                // centro del círculo y del abanico
  const Rmax = 76 * k;
  const barY = cy - 29, barH = 7, x0 = pad, Bmax = L - 2 * pad - 70;
  const Lr = 52 * k, oy = cy + 7;         // largo y origen de los rayos
  const yRayos = oy + Lr + 15;
  const H = yRayos + 18;
  return {k, pad, banda, Hc, Wb, yb, yNombre, cx: L / 2, cy, Rmax, barY, barH, x0, Bmax, Lr, oy, yRayos, H, L};
}

// Campana gaussiana de base w y alto h sobre la línea y = base.
const campanaD = (cx, base, w, h) => {
  const x0 = cx - w / 2, x1 = cx + w / 2;
  return `M${x0},${base}C${x0 + w * 0.3},${base} ${cx - w * 0.13},${base - h} ${cx},${base - h}C${cx + w * 0.13},${base - h} ${x1 - w * 0.3},${base} ${x1},${base}`;
};

// Texto con halo del color de fondo, para leerse sobre el círculo y los rayos.
const halo = {"paint-order": "stroke", "stroke-linejoin": "round"};
const texto = (x, y, contenido, {tam = TIPO.valor, peso = 400, color = P.tinta2, ancla = "middle", fondo = P.fondo, estilo = null, clase = null} = {}) =>
  svg`<text class=${clase} x=${x} y=${y} font-size=${tam} font-weight=${peso} font-style=${estilo} text-anchor=${ancla} fill=${color} stroke=${fondo} stroke-width="3" paint-order=${halo["paint-order"]} stroke-linejoin="round">${contenido}</text>`;

// Un glifo. `d` es el dato (o null en la leyenda); `ejemplo` pinta la leyenda
// con valores de muestra y los rótulos de los canales en lugar de cifras.
function glifo(m, d, canales, {nombre, ejemplo = null, globo: g = null}) {
  const id = `fg-${++serie}`;
  const {campana, circulo, barra, rayos} = canales;
  const val = (c) => (ejemplo ? ejemplo[c] : d == null ? null : canales[c].valor(d));
  const cifra = (c, v) => (ejemplo ? canales[c].corto : canales[c].texto(v));
  const sinDato = (c) => (m.L >= 200 ? `${canales[c].corto}: dato no disponible` : "Dato no disponible");
  const textoSinDato = (x, y, c) => svg`<text x=${x} y=${y} font-size="10.5" font-style="italic" text-anchor="middle" fill=${P.tinta2}>${sinDato(c)}</text>`;
  const nota = (x, y, ancla = "middle") => texto(x, y, "↑ fuera de escala", {tam: 10.5, peso: 600, color: P.tinta2, ancla, clase: "fg-nota"});
  const viva = (nodo, c) => {
    const gc = canales[c].globo ?? g;
    if (!ejemplo && gc && d) globoEn(nodo, gc, d);
    return nodo;
  };
  const piezas = {};

  // 2. Círculo de fondo (va primero: todo lo demás se dibuja encima).
  const vC = val("circulo");
  if (hay(vC)) {
    const fuera = +vC > circulo.tope;
    const r = m.Rmax * Math.sqrt(Math.min(+vC, circulo.tope) / circulo.tope);
    piezas.circulo = viva(svg`<g class=${ejemplo ? "fg-canal" : "fg-canal marca-viva"} tabindex=${ejemplo ? null : 0} data-canal="circulo">
      <circle class="fg-fondo" cx=${m.cx} cy=${m.cy} r=${r} fill=${P.rejilla} stroke=${P.bordeFuerte} stroke-width="0.8" />
      ${fuera ? svg`<circle cx=${m.cx} cy=${m.cy} r=${r + 4} fill="none" stroke=${P.bordeFuerte} stroke-width="1" stroke-dasharray="3 3" />` : ""}
      <circle cx=${m.cx} cy=${m.cy - 5} r="1.6" fill=${P.tinta2} />
      ${texto(m.cx, m.cy + 1, `${cifra("circulo", vC)}${fuera ? " ↑" : ""}`, {peso: 600, color: P.tinta2, fondo: P.rejilla})}
    </g>`, "circulo");
  } else {
    piezas.circulo = svg`<g class="fg-sin-dato"><circle cx=${m.cx} cy=${m.cy} r=${m.Rmax * 0.35} fill="none" stroke=${P.bordeFuerte} stroke-dasharray="3 3" />
      ${textoSinDato(m.cx, m.cy + 1, "circulo")}</g>`;
  }

  // 1. Campana: alto = medida 1, con curvas de referencia cada `paso`.
  const vA = val("campana");
  if (hay(vA)) {
    const fuera = +vA > campana.tope;
    const h = (v) => (m.Hc * v) / campana.tope;
    const alto = fuera ? m.Hc * 1.22 : h(+vA);
    const niveles = [];
    for (let n = campana.paso; n < Math.min(+vA, campana.tope + 1e-9); n += campana.paso) niveles.push(n);
    const recorte = fuera ? `url(#${id}-corte)` : null;
    piezas.campana = viva(svg`<g class=${ejemplo ? "fg-canal" : "fg-canal marca-viva"} tabindex=${ejemplo ? null : 0} data-canal="campana">
      ${fuera ? svg`<clipPath id=${`${id}-corte`}><rect x=${m.cx - m.Wb} y=${m.yb - m.Hc} width=${m.Wb * 2} height=${m.Hc + 2} /></clipPath>` : ""}
      <g clip-path=${recorte}>
        <path class="fg-fondo" d=${campanaD(m.cx, m.yb, m.Wb, alto)} fill=${P.tonoSuave} stroke=${P.serie} stroke-width="1.5" />
        ${niveles.map((n) => svg`<path d=${campanaD(m.cx, m.yb, m.Wb, h(n))} fill="none" stroke=${P.serie} stroke-width="0.8" stroke-dasharray="1.5 2" />`)}
      </g>
      ${fuera ? svg`<line x1=${m.cx - 14} x2=${m.cx + 14} y1=${m.yb - m.Hc} y2=${m.yb - m.Hc} stroke=${P.serie} stroke-width="1.2" stroke-dasharray="3 2" />` : ""}
      <line x1=${m.cx - m.Wb / 2 - 4} x2=${m.cx + m.Wb / 2 + 4} y1=${m.yb} y2=${m.yb} stroke=${P.serie} stroke-width="1" />
      ${texto(m.cx + m.Wb / 2 + 6, m.yb - 3, cifra("campana", vA), {peso: 700, color: P.tonoTexto, ancla: "start"})}
      ${fuera ? nota(m.cx, m.yb - m.Hc - 4) : ""}
    </g>`, "campana");
  } else {
    piezas.campana = svg`<g class="fg-sin-dato"><line x1=${m.cx - m.Wb / 2} x2=${m.cx + m.Wb / 2} y1=${m.yb} y2=${m.yb} stroke=${P.bordeFuerte} stroke-dasharray="3 3" />
      ${textoSinDato(m.cx, m.yb - 6, "campana")}</g>`;
  }

  // Nombre de la unidad, entre la campana y la barra.
  const tamNombre = anchoTexto(nombre, TIPO.ejes) * 1.05 > m.L - 8 ? 11.5 : TIPO.ejes;
  piezas.nombre = texto(m.cx, m.yNombre, nombre, {tam: tamNombre, peso: 700, color: P.tinta, fondo: hay(vC) ? P.rejilla : P.fondo});

  // 3. Barra: largo = medida 3, con su regla (marcas cada `paso`).
  const vB = val("barra");
  const regla = svg`<g aria-hidden="true">
    <line x1=${m.x0} x2=${m.x0 + m.Bmax} y1=${m.barY + m.barH + 2.5} y2=${m.barY + m.barH + 2.5} stroke=${P.regla} stroke-width="0.7" />
    ${Array.from({length: Math.floor(barra.tope / barra.paso) + 1}, (_, i) => m.x0 + (m.Bmax * i * barra.paso) / barra.tope).map((x) => svg`<line x1=${x} x2=${x} y1=${m.barY + m.barH + 2.5} y2=${m.barY + m.barH + 5.5} stroke=${P.regla} stroke-width="0.7" />`)}
  </g>`;
  if (hay(vB)) {
    const fuera = +vB > barra.tope;
    const largo = (m.Bmax * Math.min(+vB, barra.tope)) / barra.tope;
    const xc = m.x0 + m.Bmax - 9;
    piezas.barra = viva(svg`<g class=${ejemplo ? "fg-canal" : "fg-canal marca-viva"} tabindex=${ejemplo ? null : 0} data-canal="barra">
      ${regla}
      <rect class="fg-fondo" x=${m.x0} y=${m.barY} width=${Math.max(1.5, largo)} height=${m.barH} rx="1" fill=${P.tinta2} />
      ${fuera ? svg`<path d=${`M${xc - 3},${m.barY + m.barH + 2}L${xc + 1},${m.barY - 2}M${xc + 2},${m.barY + m.barH + 2}L${xc + 6},${m.barY - 2}`} stroke=${P.fondo} stroke-width="2" />` : ""}
      ${texto(m.x0 + largo + 4, m.barY + m.barH - 0.5, `${cifra("barra", vB)}${fuera ? " ↑" : ""}`, {peso: 600, color: P.tinta, ancla: "start", fondo: hay(vC) ? P.rejilla : P.fondo})}
    </g>`, "barra");
  } else {
    piezas.barra = svg`<g class="fg-sin-dato">${textoSinDato(m.cx, m.barY + m.barH - 0.5, "barra")}</g>`;
  }

  // 4. Rayos: número = medida 4 / `cada`, en abanico hacia abajo.
  const vR = val("rayos");
  if (hay(vR)) {
    const tope = Math.round(rayos.tope / rayos.cada);
    const n = +vR > 0 ? Math.max(1, Math.round(+vR / rayos.cada)) : 0;
    const fuera = n > tope;
    const visibles = Math.min(n, tope), paso = 120 / tope;
    const angulo = (i, total) => ((90 + (i - (total - 1) / 2) * paso) * Math.PI) / 180;
    const rayo = (a, extra = false) => svg`<line x1=${m.cx + Math.cos(a) * 3} y1=${m.oy + Math.sin(a) * 3} x2=${m.cx + Math.cos(a) * m.Lr} y2=${m.oy + Math.sin(a) * m.Lr}
      stroke=${P.categorias[0]} stroke-width=${extra ? 1 : 1.2} stroke-dasharray=${extra ? "2 3" : null} stroke-linecap="round" />`;
    const lados = fuera ? [-2, -1, visibles, visibles + 1] : [];
    piezas.rayos = viva(svg`<g class=${ejemplo ? "fg-canal" : "fg-canal marca-viva"} tabindex=${ejemplo ? null : 0} data-canal="rayos">
      <path class="fg-fondo" d=${`M${m.cx},${m.oy}L${m.cx + Math.cos(angulo(-0.5, visibles)) * m.Lr},${m.oy + Math.sin(angulo(-0.5, visibles)) * m.Lr}A${m.Lr},${m.Lr} 0 0 1 ${m.cx + Math.cos(angulo(visibles - 0.5, visibles)) * m.Lr},${m.oy + Math.sin(angulo(visibles - 0.5, visibles)) * m.Lr}Z`} fill=${P.fondo} fill-opacity="0.01" stroke="none" />
      ${Array.from({length: visibles}, (_, i) => rayo(angulo(i, visibles)))}
      ${lados.map((i) => rayo(angulo(i, visibles), true))}
      <circle cx=${m.cx} cy=${m.oy} r="2.6" fill=${P.categorias[0]} />
      ${texto(m.cx, m.yRayos, cifra("rayos", vR), {peso: 600, color: P.tinta})}
      ${fuera ? nota(m.cx, m.yRayos + 12) : ""}
    </g>`, "rayos");
  } else {
    piezas.rayos = svg`<g class="fg-sin-dato"><circle cx=${m.cx} cy=${m.oy} r="2.4" fill="none" stroke=${P.bordeFuerte} />
      ${textoSinDato(m.cx, m.oy + m.Lr * 0.55, "rayos")}</g>`;
  }
  return piezas;
}

// fichaGlifo(datos, {ancho, nombre, campana, circulo, barra, rayos, globo})
// Cada canal: {valor: (d) => número o null, tope, texto: (v) => cifra
// escrita, corto: "Población" (rótulo de la leyenda y de «dato no
// disponible»), leyenda: "Área del círculo: …" (frase completa con la
// escala), globo (opcional; si falta, el `globo` general)}. La campana y la
// barra llevan `paso` (curvas y marcas de referencia); los rayos, `cada`
// (cuánto vale un rayo). `tope` es el valor que llena el canal: lo que pasa
// de ahí se recorta. `ejemplo`: valores de la ficha de la leyenda.
export function fichaGlifo(datos, {ancho, nombre, campana, circulo, barra, rayos, globo: g = null, ejemplo = null, nombreEjemplo = "Nombre", unidad = "fichas"}) {
  if (!datos.length) return vacio();
  const canales = {campana, circulo, barra, rayos};
  const hueco = 12, minimo = 230;
  const columnas = Math.max(2, Math.floor((ancho + hueco) / (minimo + hueco)));
  const L = Math.floor(Math.min(270, (ancho - hueco * (columnas - 1)) / columnas));
  const m = medidas(L);
  const resumen = (d) => Object.entries(canales).map(([c, k]) => {
    const v = k.valor(d);
    return `${k.corto}: ${hay(v) ? k.texto(v) : "dato no disponible"}${hay(v) && +v > (k.tope ?? Infinity) ? " (fuera de escala)" : ""}`;
  }).join("; ");
  const ficha = (d) => {
    const p = glifo(m, d, canales, {nombre: nombre(d), globo: g});
    return html`<div class="fg-celda">${svg`<svg class="fg-ficha" width=${L} height=${m.H} viewBox="0 0 ${L} ${m.H}" role="group" aria-label=${`${nombre(d)}. ${resumen(d)}.`} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
      ${p.circulo}${p.campana}${p.nombre}${p.barra}${p.rayos}
    </svg>`}</div>`;
  };

  // Leyenda dibujada: la misma ficha con valores de ejemplo, los canales
  // numerados y su escala escrita al lado.
  const mL = medidas(240);
  const ej = ejemplo ?? {campana: campana.tope * 0.62, circulo: circulo.tope * 0.55, barra: barra.tope * 0.6, rayos: rayos.tope * 0.6};
  const pl = glifo(mL, null, canales, {nombre: nombreEjemplo, ejemplo: ej});
  const numero = (n, x, y) => svg`<g aria-hidden="true"><circle cx=${x} cy=${y} r="8" fill=${P.tinta} /><text x=${x} y=${y + 3.8} font-size="10.5" font-weight="700" text-anchor="middle" fill=${P.fondo}>${n}</text></g>`;
  const rCirc = mL.Rmax * Math.sqrt(0.55);
  const marcas = [
    numero(1, mL.cx - mL.Wb / 2 - 12, mL.yb - mL.Hc * 0.4),
    numero(2, mL.cx + rCirc - 2, mL.cy - 4),
    numero(3, mL.x0 + 2, mL.barY - 9),
    numero(4, mL.cx + mL.Lr * 0.62 + 12, mL.oy + mL.Lr * 0.55),
  ];
  const leyenda = html`<div class="fg-leyenda">
    ${svg`<svg class="fg-ficha fg-ejemplo" width="240" height=${mL.H} viewBox="0 0 240 ${mL.H}" role="img" aria-label="Ficha de ejemplo: cómo se lee cada canal del glifo" style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
      ${pl.circulo}${pl.campana}${pl.nombre}${pl.barra}${pl.rayos}${marcas}
    </svg>`}
    <ol class="fg-claves">
      ${["campana", "circulo", "barra", "rayos"].map((c) => html`<li>${canales[c].leyenda}</li>`)}
      <li class="fg-extra"><strong>↑ fuera de escala</strong>: la medida pasa el tope de su canal. Se dibuja hasta el tope, con una marca de corte (curva cortada, barra con dos rayas, círculo con aro punteado, rayos punteados), y la cifra, con su flecha, dice el valor.</li>
      <li class="fg-extra"><strong>Dato no disponible</strong>: no hay cifra publicable; se escribe en lugar de la marca, nunca se dibuja como cero.</li>
    </ol>
  </div>`;

  const nodo = html`<div class="forma ficha-glifo">${leyenda}
    <div class="fg-rejilla" style=${`--fg-columnas:${columnas};--fg-ancho:${L}px`} role="list" aria-label=${`${datos.length} ${unidad}`}>${datos.map((d) => html`<div role="listitem">${ficha(d)}</div>`)}</div>
  </div>`;
  nodo.filas = datos;
  return nodo;
}
