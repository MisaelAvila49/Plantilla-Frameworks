// formas/torres.js
// ¿Cuánto suma cada unidad y en qué se reparte? Por unidad (un decil, una
// región, un grupo), un círculo de fondo tenue cuya ÁREA es el total, con el
// nombre y el total escritos arriba, y colgando hacia abajo desde su centro
// una columna de gotas apiladas, una por componente: el ALTO de cada gota es
// el monto del componente con el mismo factor en todas las unidades, así que
// la columna entera mide el total y dos gotas del mismo color se comparan
// de una unidad a otra. El ancho de la gota acompaña al alto (con tope) y no
// se lee. La cifra va escrita junto a cada gota (R74). Color por componente
// (identidad, tres tonos validados y «Otros» en gris). Las unidades van en
// fila, en su orden natural, y bajan de renglón cuando no caben.
// Con `fondo: false` (las partes de un total, cada columna suma 100 %) el
// círculo se omite y la leyenda lo dice.
// Técnica de las páginas 11 y 61 del «Atlante geopolitico dell'acqua»
// (círculos de extracción de agua por país con gotas por sector colgando).
// No: con más de cuatro componentes (la columna se vuelve un collar
// ilegible), con valores negativos, cuando hay que comparar componentes
// que no están arriba de la columna con precisión (barras agrupadas o
// apiladas sobre una base común), ni con más de veinte unidades.
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

const r1 = (x) => Math.round(x * 10) / 10;

// Gota: lente con punta arriba y abajo y una leve torsión (los dos costados
// abultan a distinta altura), como las del atlas. Ocupa de y0 a y0 + h.
function gota(cx, y0, h, w) {
  const b = w * 0.68, y1 = y0 + h;
  const p = (x, y) => `${r1(x)},${r1(y)}`;
  return `M${p(cx, y0)}C${p(cx + b, y0 + h * 0.16)} ${p(cx + b, y0 + h * 0.66)} ${p(cx, y1)}C${p(cx - b, y0 + h * 0.84)} ${p(cx - b, y0 + h * 0.34)} ${p(cx, y0)}Z`;
}
// Vena central de la gota (textura; no codifica nada).
const vena = (cx, y0, h, w) => `M${r1(cx)},${r1(y0 + h * 0.08)}C${r1(cx + w * 0.18)},${r1(y0 + h * 0.4)} ${r1(cx - w * 0.18)},${r1(y0 + h * 0.6)} ${r1(cx)},${r1(y0 + h * 0.92)}`;

// datos: una fila por unidad y componente. unidad(d), componente(d) y
// valor(d) (null = sin dato). unidades: orden natural de las unidades.
// componentes: orden de arriba abajo en la columna. nombre(u): rótulo de la
// unidad. total(u): total de la unidad (área del círculo); textoTotal(u):
// renglón bajo el nombre (o null). color(c): identidad del componente.
// maximo: valor FIJO que corresponde a `altoMax` px de columna y al radio
// mayor del círculo (no depende del filtro; si un total lo pasa, crece).
// fondo: dibuja el círculo. formato(v): cifra de cada gota. rotuloAlto y
// rotuloCirculo: qué mide cada canal, para la leyenda. globoTotal: globo del
// círculo.
export function torres(datos, {ancho, unidad, componente, valor, unidades = null, componentes = null, nombre = (u) => u, total = null, textoTotal = () => null,
  color = () => P.serie, nombreComponente = (c) => c, maximo = null, fondo = true, formato = (v) => String(v), rotuloAlto = "", rotuloCirculo = "", globo: g, globoTotal = null}) {
  if (!datos.length) return vacio();
  const us = (unidades ?? [...new Set(datos.map(unidad))]).filter((u) => datos.some((d) => unidad(d) === u));
  const cs = componentes ?? [...new Set(datos.map(componente))];
  if (!us.length) return vacio();
  const celda = (u, c) => datos.find((d) => unidad(d) === u && componente(d) === c) ?? null;
  const val = (d) => { const v = d == null ? null : valor(d); return v == null || Number.isNaN(+v) ? null : +v; };
  const suma = (u) => cs.reduce((a, c) => a + (val(celda(u, c)) ?? 0), 0);
  const tot = (u) => (total ? total(u) : suma(u));
  const tope = Math.max(maximo ?? 0, ...us.map(suma), ...(fondo ? us.map(tot) : [])) || 1;

  // Unidades por renglón: tantas como quepan con 104 px cada una, repartidas
  // parejo entre renglones (diez deciles: 10, 5, 4 o 3 por renglón).
  const n = us.length;
  const caben = Math.max(2, Math.min(n, Math.floor(ancho / 104)));
  const renglones = Math.ceil(n / caben);
  const k = Math.ceil(n / renglones);
  const wc = ancho / k;
  const tamCifra = wc < 140 ? 11 : 11.5, tamNombre = wc < 140 ? 12 : 12.5;
  const anchoGotaMax = Math.min(wc * 0.3, 40);
  const altoMax = Math.round(Math.max(150, Math.min(320, wc * 2)));
  const factor = altoMax / tope;
  // El círculo mayor no pasa del borde izquierdo de su columna (centro al 36 %).
  const Rmax = fondo ? Math.min(wc * 0.36 - 1, 70) : 0;
  const radio = (v) => Rmax * Math.sqrt(Math.max(0, v) / tope);
  const entre = 1.5; // aire entre gotas

  const circulos = [], gotas = [], textos = [];
  const marcasVivas = [];
  let y = 0, iMarca = 0;
  for (let f = 0; f < renglones; f++) {
    const fila = us.slice(f * k, f * k + k);
    const arriba = y;
    const conTotal = fila.some((u) => textoTotal(u));
    const yNombre = arriba + tamNombre;
    const cy = arriba + (conTotal ? 34 : 20) + (fondo ? Rmax : 4);
    let fondoFila = cy;
    fila.forEach((u, j) => {
      const x0 = j * wc;
      const cx = x0 + wc * 0.36;
      // Nombre y total, arriba del círculo.
      textos.push(svg`<text aria-hidden="true" x=${r1(cx)} y=${r1(yNombre)} text-anchor="middle" font-size=${tamNombre} font-weight="700" fill=${P.tinta}>${nombre(u)}</text>`);
      const tt = textoTotal(u);
      if (tt) textos.push(svg`<text aria-hidden="true" x=${r1(cx)} y=${r1(yNombre + 15)} text-anchor="middle" font-size=${tamCifra} font-style="italic" fill=${P.tinta2}>${tt}</text>`);
      if (fondo) {
        const t = tot(u);
        const nodo = svg`<g class="marca-viva to-circulo" tabindex="0"><circle class="to-forma" cx=${r1(cx)} cy=${r1(cy)} r=${r1(Math.max(2, radio(t)))} fill=${P.rejilla} fill-opacity="0.75" stroke=${P.bordeFuerte} stroke-width="0.6" /></g>`;
        const dato = {_unidad: u, _nombre: nombre(u), _total: t, _circulo: true};
        if (globoTotal) globoEn(nodo, globoTotal, dato);
        nodo.style.setProperty("--i", iMarca++);
        circulos.push(nodo);
      }
      // Columna de gotas desde el centro hacia abajo.
      let yy = cy;
      const pendientes = [];
      cs.forEach((c) => {
        const d = celda(u, c), v = val(d);
        const h = v == null ? 10 : Math.max(1.5, v * factor);
        const w = v == null ? 10 : Math.min(anchoGotaMax, Math.max(5, h * 0.45));
        const dato = {...(d ?? {}), _unidad: u, _nombre: nombre(u), _componente: c, _sinDato: v == null, _color: color(c)};
        const nodo = v == null
          ? svg`<g class="marca-viva to-gota to-sin-dato" tabindex="0"><path class="to-forma" d=${gota(cx, yy, h, w)} fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="2.5 2" /></g>`
          : svg`<g class="marca-viva to-gota" tabindex="0"><path class="to-forma" d=${gota(cx, yy, h, w)} fill=${color(c)} stroke=${P.fondo} stroke-width="0.7" />
              ${h > 14 ? svg`<path d=${vena(cx, yy, h, w)} fill="none" stroke=${P.fondo} stroke-opacity="0.55" stroke-width="0.8" aria-hidden="true" />` : ""}</g>`;
        nodo.style.setProperty("--i", iMarca++);
        if (g) globoEn(nodo, g, dato);
        marcasVivas.push(dato);
        gotas.push(nodo);
        pendientes.push({centro: yy + h / 2, borde: cx + w * 0.52, texto: v == null ? SIN_DATO : formato(v), sinDato: v == null});
        yy += h + entre;
      });
      // Cifras a la derecha de la columna, alineadas; si dos se enciman, la
      // de abajo baja y una guía la une a su gota.
      const lx = cx + anchoGotaMax / 2 + 6;
      let ultimo = -Infinity;
      for (const p of pendientes) {
        const yl = Math.max(p.centro + tamCifra * 0.35, ultimo + tamCifra + 2);
        ultimo = yl;
        if (yl - (p.centro + tamCifra * 0.35) > 3) textos.push(svg`<path aria-hidden="true" d=${`M${r1(p.borde + 1)},${r1(p.centro)}L${r1(lx - 2)},${r1(yl - tamCifra * 0.35)}`} fill="none" stroke=${P.regla} stroke-width="0.7" />`);
        textos.push(svg`<text aria-hidden="true" x=${r1(lx)} y=${r1(yl)} font-size=${tamCifra} font-weight=${p.sinDato ? 400 : 600} fill=${p.sinDato ? P.tinta2 : P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke">${p.texto}</text>`);
      }
      fondoFila = Math.max(fondoFila, yy, ultimo + 4, fondo ? cy + Rmax : 0);
    });
    y = fondoFila + 22;
  }
  const H = Math.ceil(y - 8);
  const resumen = us.map((u) => `${nombre(u)}${fondo || textoTotal(u) ? ` (${textoTotal(u) ?? formato(tot(u))})` : ""}: ${cs.map((c) => { const v = val(celda(u, c)); return `${nombreComponente(c)} ${v == null ? SIN_DATO : formato(v)}`; }).join(", ")}`).join("; ");
  const dibujo = svg`<svg class="torres" role="group" width=${Math.ceil(ancho)} height=${H} viewBox="0 0 ${Math.ceil(ancho)} ${H}"
    aria-label=${`${n} columnas de gotas${fondo ? " con su círculo de fondo" : ""}; el alto de cada gota es ${rotuloAlto || "el valor"}. ${resumen}.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">${circulos}${gotas}${textos}</svg>`;

  // Leyenda: color de cada componente y qué mide cada canal.
  const muestraGota = (c) => svg`<svg width="12" height="20" aria-hidden="true"><path d=${gota(6, 1, 18, 9)} fill=${c} /></svg>`;
  const muestraCirculo = svg`<svg width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill=${P.rejilla} stroke=${P.bordeFuerte} stroke-width="0.6" /></svg>`;
  const leyenda = html`<div class="to-leyendas">
    <div class="leyenda-items">${cs.map((c) => html`<span class="leyenda-item">${muestraGota(color(c))}<span>${nombreComponente(c)}</span></span>`)}</div>
    <div class="to-claves">
      ${rotuloAlto ? html`<span class="to-clave">Alto de cada gota: ${rotuloAlto}</span>` : ""}
      ${fondo ? html`<span class="leyenda-item to-clave">${muestraCirculo}<span>${rotuloCirculo || "Área del círculo: el total"}</span></span>` : html`<span class="to-clave">${rotuloCirculo || "Sin círculo de fondo: cada columna suma 100 %"}</span>`}
    </div>
  </div>`;
  const nodo = html`<div class="forma">${leyenda}${dibujo}</div>`;
  nodo.filas = marcasVivas;
  nodo.columnas = k;
  return nodo;
}
