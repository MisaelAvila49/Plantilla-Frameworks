// formas/frondas.js
// ¿En qué reparte su tiempo (o su gasto) cada grupo, y cuál carga más en
// total? Un abanico de frondas por grupo, en pequeños múltiplos. Las frondas
// salen de un centro común a ángulos FIJOS (de −80° a +80°, una por
// categoría, en el mismo lugar en todos los grupos): el LARGO del nervio es
// el valor sobre una escala lineal fija, con arcos de referencia rotulados,
// y la cifra va escrita en la punta. Las pinnas (los folíolos cortos en
// peine a los lados del nervio) son de adorno: pocas, gruesas y separadas,
// para que la fronda se reconozca como hoja y no se vuelva una mancha.
// Bajo el centro, un tallo punteado cuya ALTURA es el lugar del grupo en el
// total (el primero, el más alto) y, al final del tallo, un círculo cuya
// ÁREA es ese total, con su cifra.
// Técnica de Federica Fragapane, «Map of Tourism and Costs» (La Lettura,
// Corriere della Sera, 2018; https://www.behance.net/gallery/62953479/
// Map-of-Tourism-and-Costs): seis frondas por país con un índice cada una,
// un tallo con la posición en un ranking y un círculo con el índice. Se
// adapta la técnica: pinnas en peine en vez de la textura fina del
// original, color por grupo de paleta.js y la cifra escrita en cada punta.
// Es una excepción a R75 (formas radiales) con las condiciones de REGLAS
// P8: cifra escrita en cada fronda, escala fija con arcos rotulados, largo
// lineal desde un radio interior fijo, ángulos fijos que solo reparten y
// sin animación continua.
// No: con más de seis u ocho categorías (las frondas se enciman), cuando
// las categorías no comparten unidad, para comparar valores cercanos entre
// grupos (barras agrupadas), ni con más de unos seis grupos.
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = (x) => Math.round(x * 10) / 10;
const rad = (g) => (g * Math.PI) / 180;

// grupos: [{nombre, color, filas: Map(categoría → fila), total, rango}]
// categorias: en el orden de los ángulos, de izquierda a derecha.
// rotulo(c): nombre corto para la punta. valor(fila): número o null.
// dominio: tope FIJO del largo. referencias: valores de los arcos.
// formato(v): cifra de la punta. formatoRef(v): rótulo del arco.
// total: {dominio (FIJO), texto (v)}. nRango: cuántos grupos hay en el
// ranking (aunque se dibujen menos). textoRango(r, n): «1.º de 4».
// leyendas: {largo, tallo, circulo}. claves: [{texto, color}] colores.
export function frondas(grupos, {ancho, categorias, rotulo = (c) => c, valor, dominio, referencias = [], formato = (v) => String(v), formatoRef = formato,
  total, nRango = null, textoRango = (r, n) => `${r}.º de ${n}`, leyendas = {}, claves = [], globo: g = null, globoTotal: gt = null, unidad = "grupos"}) {
  if (!grupos.length) return vacio();
  const m = categorias.length;
  const angulo = (k) => (m === 1 ? 0 : -80 + (160 * k) / (m - 1));
  const N = nRango ?? grupos.length;
  // Columnas: cuatro en pantalla ancha, dos en un teléfono (390 px).
  const hueco = 14;
  const columnas = Math.min(grupos.length, ancho >= 1040 ? 4 : ancho >= 300 ? 2 : 1);
  const celda = Math.min(360, (ancho - hueco * (columnas - 1)) / columnas);
  const conNombres = celda >= 280;
  const tamCifra = celda >= 220 ? 11.5 : 10.5;
  const margen = conNombres ? Math.max(...categorias.map((c) => anchoTexto(rotulo(c), 10.5, 400))) + 8 : anchoTexto("00.0", tamCifra, 700) + 8;
  const Rf = Math.round(acotar(celda / 2 - margen, 40, 130));
  const r0 = 5;
  const largo = (v) => r0 + ((Rf - r0) * Math.min(Math.max(+v, 0), dominio)) / dominio;
  const rcMax = Math.round(acotar(Rf * 0.3, 14, 34));
  const radioTotal = (v) => (v == null ? 0 : Math.max(3, rcMax * Math.sqrt(Math.min(+v, total.dominio) / total.dominio)));
  const Smin = rcMax + 22, Smax = Smin + Math.max(26, Math.round(Rf * 0.4));
  const tallo = (r) => (N <= 1 ? Smax : Smin + ((Smax - Smin) * (N - r)) / (N - 1));
  const arriba = Rf + (conNombres ? 34 : 22);
  const altoCelda = arriba + Smax + rcMax + 44;
  const filas = Math.ceil(grupos.length / columnas);
  const W = Math.round(columnas * celda + (columnas - 1) * hueco), H = Math.round(filas * altoCelda + (filas - 1) * hueco);

  // Una fronda: nervio desde r0 hasta el largo del valor, con pinnas en
  // peine a 50° hacia la punta, más cortas cuanto más cerca de la punta.
  const fronda = (cx, cy, k, v, color, {grosor = 2} = {}) => {
    const a = rad(angulo(k)), dx = Math.sin(a), dy = -Math.cos(a);
    const R = largo(v);
    const paso = acotar(Rf / 8, 6.5, 11), pl = acotar(Rf * 0.13, 5, 13);
    const segs = [];
    for (let p = r0 + 9; p <= R - 3; p += paso) {
      const f = (p - r0) / Math.max(1, R - r0), l = pl * (1 - 0.6 * f);
      const bx = cx + dx * p, by = cy + dy * p;
      for (const lado of [-1, 1]) {
        const b = a + lado * rad(50);
        segs.push(`M${r1(bx)},${r1(by)}L${r1(bx + Math.sin(b) * l)},${r1(by - Math.cos(b) * l)}`);
      }
    }
    return {R, dx, dy, dibujo: svg`<line x1=${r1(cx + dx * r0)} y1=${r1(cy + dy * r0)} x2=${r1(cx + dx * R)} y2=${r1(cy + dy * R)} stroke=${color} stroke-width=${grosor} stroke-linecap="round" />
      <path d=${segs.join("")} stroke=${color} stroke-width="1.6" stroke-linecap="round" fill="none" />`};
  };
  // Arcos de referencia (semicírculo de arriba) con su rótulo bajo la línea
  // base, a la izquierda; se rotulan de afuera hacia adentro los que dejan
  // al menos 24 px con el anterior.
  const refs = referencias.filter((t) => t > 0 && t <= dominio);
  const arcos = (cx, cy) => {
    const rot = [];
    for (const t of [...refs].sort((a, b) => b - a)) if (!rot.length || largo(rot.at(-1)) - largo(t) >= 24) rot.push(t);
    return svg`<g aria-hidden="true">
      ${refs.map((t) => { const r = largo(t); return svg`<path d=${`M${r1(cx - r)},${cy}A${r1(r)},${r1(r)} 0 0 1 ${r1(cx + r)},${cy}`} fill="none" stroke=${P.bordeFuerte} stroke-width="0.8" stroke-dasharray="2 3" />`; })}
      <line x1=${r1(cx - Rf - 4)} x2=${r1(cx + Rf + 4)} y1=${cy} y2=${cy} stroke=${P.borde} stroke-width="0.8" />
      ${rot.map((t) => svg`<text x=${r1(cx - largo(t))} y=${cy + 12} text-anchor="middle" font-size="10" fill=${P.tinta2}>${formatoRef(t)}</text>`)}
    </g>`;
  };

  const multiples = grupos.map((gr, i) => {
    const col = i % columnas, fila = Math.floor(i / columnas);
    const x0 = col * (celda + hueco), y0 = fila * (altoCelda + hueco);
    const cx = r1(x0 + celda / 2), cy = y0 + arriba;
    const partes = categorias.map((c, k) => {
      const d = gr.filas.get(c) ?? null, v = d == null ? null : valor(d);
      const sinDato = v == null;
      const f = fronda(cx, cy, k, sinDato ? 0 : v, sinDato ? P.bordeFuerte : gr.color);
      const cifra = sinDato ? SIN_DATO : formato(v);
      const ancla = angulo(k) < -25 ? "end" : angulo(k) > 25 ? "start" : "middle";
      const w = Math.max(anchoTexto(cifra, tamCifra, 700), conNombres ? anchoTexto(rotulo(c), 10.5) : 0);
      const h = conNombres ? 25 : 13;
      return {c, d, v, sinDato, f, cifra, ancla, w, h, r: f.R + 7};
    });
    // Rótulos de las puntas: arrancan junto a la punta y se alejan por su
    // dirección hasta no pisar otro rótulo ni otra fronda (las frondas
    // cortas del centro se enciman si no).
    const caja = (p) => {
      const lx = cx + p.f.dx * p.r, ly = cy + p.f.dy * p.r;
      const lado = p.ancla !== "middle";
      const yb = ly + (lado ? 4 : -2);
      const x = p.ancla === "end" ? lx - p.w : p.ancla === "start" ? lx : lx - p.w / 2;
      return {lx, ly, yb, x, y: yb - p.h + 3, w: p.w, h: p.h};
    };
    const pisa = (A, B) => A.x < B.x + B.w + 2 && B.x < A.x + A.w + 2 && A.y < B.y + B.h + 1 && B.y < A.y + A.h + 1;
    const toca = (A, q) => {
      for (let t = r0; t <= q.f.R + 2; t += 3) { const x = cx + q.f.dx * t, y = cy + q.f.dy * t; if (x > A.x - 3 && x < A.x + A.w + 3 && y > A.y - 3 && y < A.y + A.h + 3) return true; }
      return false;
    };
    for (let vuelta = 0; vuelta < 90; vuelta++) {
      let movio = false;
      const cajas = partes.map(caja);
      partes.forEach((p, k) => {
        const A = cajas[k];
        const choca = cajas.some((B, j) => j !== k && pisa(A, B) && (p.r < partes[j].r || (p.r === partes[j].r && k > j))) || partes.some((q, j) => j !== k && toca(A, q));
        if (choca) { p.r += 3; movio = true; }
      });
      if (!movio) break;
    }
    const marcas = partes.map((p, k) => {
      const {c, d, sinDato, f, cifra, ancla} = p;
      const {lx, yb} = caja(p);
      const guia = p.r - f.R > 12 ? svg`<line x1=${r1(cx + f.dx * (f.R + 3))} y1=${r1(cy + f.dy * (f.R + 3))} x2=${r1(cx + f.dx * (p.r - 4))} y2=${r1(cy + f.dy * (p.r - 4))} stroke=${P.regla} stroke-width="0.7" stroke-dasharray="1 2.5" />` : "";
      const rotulos = conNombres
        ? svg`<text x=${r1(lx)} y=${r1(yb - 12)} text-anchor=${ancla} font-size="10.5" fill=${P.tinta2}>${rotulo(c)}</text>
          <text x=${r1(lx)} y=${r1(yb + 1)} text-anchor=${ancla} font-size=${tamCifra} font-weight="700" fill=${P.tinta}>${cifra}</text>`
        : svg`<text x=${r1(lx)} y=${r1(yb)} text-anchor=${ancla} font-size=${tamCifra} font-weight="700" fill=${P.tinta}>${cifra}</text>`;
      const nodo = svg`<g class="marca-viva fd-fronda" tabindex="0" style=${`--i:${i * m + k}`}>
        <line x1=${cx} y1=${cy} x2=${r1(cx + f.dx * Math.max(f.R, 18))} y2=${r1(cy + f.dy * Math.max(f.R, 18))} stroke=${P.fondo} stroke-opacity="0" stroke-width="16" pointer-events="stroke" />
        <g class="fd-forma" stroke-dasharray=${sinDato ? "3 2" : null}>${f.dibujo}</g>
        ${guia}${rotulos}
      </g>`;
      if (g) globoEn(nodo, g, {...(d ?? {}), _grupo: gr.nombre, _color: gr.color, _categoria: c, _sinDato: sinDato});
      return nodo;
    });
    // Tallo, círculo del total y nombre del grupo.
    const S = gr.rango == null ? Smin : tallo(gr.rango), ycir = cy + S, rc = radioTotal(gr.total);
    const dentro = rc >= 15;
    const textoTotal = gr.total == null ? SIN_DATO : total.texto(gr.total);
    const circulo = svg`<g class="marca-viva fd-total" tabindex="0">
      <circle cx=${cx} cy=${ycir} r=${Math.max(rc, 3)} fill=${gr.color} fill-opacity="0.16" stroke=${gr.color} stroke-width="1.3" />
      ${dentro
        ? svg`<text x=${cx} y=${ycir + 4} text-anchor="middle" font-size="11.5" font-weight="700" fill=${P.tinta}>${textoTotal}</text>`
        : svg`<text x=${cx + rc + 5} y=${ycir + 4} font-size="11" font-weight="700" fill=${P.tinta}>${textoTotal}</text>`}
    </g>`;
    if (gt) globoEn(circulo, gt, gr);
    let tam = 12;
    while (tam > 9.5 && anchoTexto(gr.nombre, tam, 700) > celda - 4) tam -= 0.5;
    const yNombre = ycir + rcMax + 18;
    return svg`<g class="fd-multiple">
      ${arcos(cx, cy)}
      <line x1=${cx} x2=${cx} y1=${cy + 2} y2=${ycir - rc} stroke=${P.tinta2} stroke-width="1.6" stroke-dasharray="1.5 3" stroke-linecap="round" aria-hidden="true" />
      ${marcas}
      <circle cx=${cx} cy=${cy} r="3" fill=${P.tinta2} aria-hidden="true" />
      ${circulo}
      <text x=${cx} y=${yNombre} text-anchor="middle" font-size=${tam} font-weight="700" fill=${P.tinta}>${gr.nombre}</text>
      <text x=${cx} y=${yNombre + 14} text-anchor="middle" font-size="11" fill=${P.tinta2}>${gr.rango == null ? SIN_DATO : textoRango(gr.rango, N)}</text>
    </g>`;
  });

  // ------------------------------------------------------------- leyenda
  // Una fronda de ejemplo con el nombre de cada categoría en su ángulo, y
  // al lado qué mide el largo, el tallo y el círculo.
  const Rl = Math.min(64, Math.max(48, Rf * 0.7));
  const mrg = Math.max(...categorias.map((c) => anchoTexto(rotulo(c), 11, 600))) + 10;
  const Wl = Math.round(2 * (Rl + mrg)), Hl = Math.round(Rl + 26 + 34);
  const cxl = Wl / 2, cyl = Rl + 22;
  const ejemplo = svg`<svg width=${Wl} height=${Hl} viewBox="0 0 ${Wl} ${Hl}" aria-hidden="true" style="max-width:100%;height:auto">
    ${categorias.map((c, k) => {
      const a = rad(angulo(k)), dx = Math.sin(a), dy = -Math.cos(a), L = Rl * (0.62 + 0.38 * ((k % 2) ? 0.6 : 1));
      const segs = [];
      for (let p = 8; p <= L - 3; p += 7) { const l = 7 * (1 - 0.6 * p / L); for (const s of [-1, 1]) { const b = a + s * rad(50); segs.push(`M${r1(cxl + dx * p)},${r1(cyl + dy * p)}L${r1(cxl + dx * p + Math.sin(b) * l)},${r1(cyl + dy * p - Math.cos(b) * l)}`); } }
      // En la leyenda, los dos del centro se abren a cada lado para no chocar.
      const ancla = angulo(k) < 0 ? "end" : "start";
      return svg`<g><line x1=${cxl} y1=${cyl} x2=${r1(cxl + dx * L)} y2=${r1(cyl + dy * L)} stroke=${P.tinta3} stroke-width="1.8" stroke-linecap="round" />
        <path d=${segs.join("")} stroke=${P.tinta3} stroke-width="1.4" stroke-linecap="round" fill="none" />
        <text x=${r1(cxl + dx * (L + 6))} y=${r1(cyl + dy * (L + 6) + (Math.abs(angulo(k)) < 25 ? -2 : 4))} text-anchor=${ancla} font-size="11" font-weight="600" fill=${P.tinta2}>${rotulo(c)}</text></g>`;
    })}
    <line x1=${cxl} x2=${cxl} y1=${cyl + 2} y2=${cyl + 22} stroke=${P.tinta2} stroke-width="1.6" stroke-dasharray="1.5 3" />
    <circle cx=${cxl} cy=${cyl + 30} r="9" fill=${P.tinta3} fill-opacity="0.16" stroke=${P.tinta3} stroke-width="1.2" />
  </svg>`;
  const leyenda = html`<div class="fd-leyenda">
    <div class="fd-ejemplo">${ejemplo}</div>
    <div class="fd-claves">
      ${leyendas.largo ? html`<p><strong>Largo de cada fronda:</strong> ${leyendas.largo}</p>` : ""}
      ${leyendas.tallo ? html`<p><strong>Altura del tallo:</strong> ${leyendas.tallo}</p>` : ""}
      ${leyendas.circulo ? html`<p><strong>Área del círculo:</strong> ${leyendas.circulo}</p>` : ""}
      ${claves.length ? leyendaItems(claves.map((c) => ({...c, tipo: "linea"}))) : ""}
    </div>
  </div>`;
  const cuerpo = svg`<svg class="fd-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group"
    aria-label=${`${grupos.length} ${unidad}, cada uno con ${m} frondas: el largo de cada fronda es ${leyendas.largo ?? "el valor"}; el tallo, ${leyendas.tallo ?? "el lugar en el total"}; el círculo, ${leyendas.circulo ?? "el total"}. El ángulo solo reparte las categorías.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif)">${multiples}</svg>`;
  const nodo = html`<div class="forma frondas">${leyenda}${cuerpo}</div>`;
  nodo.filas = grupos;
  return nodo;
}
