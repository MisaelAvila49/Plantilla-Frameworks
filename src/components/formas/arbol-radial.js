// formas/arbol-radial.js
// ¿Cuánto vale cada parte de cada grupo, en dos escenarios a la vez? Un
// árbol radial: del centro sale un tronco recto por grupo; a un radio fijo
// cada tronco se abre en un abanico de curvas que llegan a sus hojas,
// repartidas a la misma distancia en el borde. En la punta de cada hoja hay
// dos círculos centrados en el mismo punto: el RELLENO es un escenario (un
// grupo de población) y el CONTORNO, el otro (la referencia). El ÁREA de
// cada círculo es el valor, con una escala fija (`maximo`) que no cambia con
// el filtro, y la leyenda trae círculos de referencia rotulados. Las hojas
// mayores llevan su nombre y las dos cifras; el resto, globo.
// Lo que NO mide: el largo del tronco, el ángulo y las curvas solo reparten.
// El ángulo de cada grupo es proporcional a su número de hojas, no a su
// valor. Las hojas van en el orden que se pide (por omisión, de mayor a
// menor valor de referencia dentro de su grupo).
// Técnica de Federica Fragapane, «Progetto Drawdown: soluzioni per la
// riduzione dei gas serra» y «Componenti della riconversione del suolo per
// Paese», exposición The Circle, Gallerie d'Italia, Turín, 2024: sectores que
// se abren en ramas con un círculo de área proporcional en cada punta, y dos
// escenarios superpuestos (relleno y solo contorno).
// No: para comparar valores parecidos con precisión (dumbbell o barras
// agrupadas), para más de unas 40 hojas (las curvas se vuelven mancha), ni
// para más de dos escenarios.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pesos} from "../formato.js";
import {vacio} from "./comun.js";
import {anchoTexto, partir} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

const polar = (cx, cy, r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const f1 = (x) => x.toFixed(1);

// datos: una fila por hoja. grupo(d), hoja(d), valor(d) (el relleno) y
// referencia(d) (el contorno), en la misma unidad; null = sin dato.
// grupos: orden de los grupos alrededor del círculo, desde arriba y en el
// sentido del reloj. maximo: valor FIJO que corresponde al círculo mayor.
// rotuloGrupo(g): nombre corto del grupo sobre su abanico. rotularDesde: las
// hojas con un valor (relleno o contorno) igual o mayor llevan nombre y
// cifras, si caben. textoValor / textoReferencia: qué es el relleno y qué el
// contorno, para la leyenda. marcasLeyenda: valores de los círculos de
// referencia. globo, globoReferencia y globoGrupo: globos del relleno, del
// contorno y del abanico (recibe {_grupo, _valor, _referencia}).
export function arbolRadial(datos, {ancho, grupo, hoja, valor, referencia, grupos = null, maximo, formato = pesos,
  ordenHojas = (a, b) => (referencia(b) ?? -1) - (referencia(a) ?? -1), rotuloGrupo = (x) => x, rotularDesde = Infinity,
  textoValor = "Relleno", textoReferencia = "Contorno", marcasLeyenda = null,
  globo: g = null, globoReferencia: gR = null, globoGrupo: gG = null}) {
  if (!datos.length) return vacio();
  const orden = grupos ?? [...new Set(datos.map(grupo))];
  const ramas = orden.map((nombre) => ({nombre, hojas: datos.filter((d) => grupo(d) === nombre).sort(ordenHojas)})).filter((r) => r.hojas.length);
  const n = d3.sum(ramas, (r) => r.hojas.length);
  const W = Math.max(300, Math.round(ancho));
  const lado = Math.min(W, 760);
  const angosto = lado < 560;
  const margen = Math.round(Math.max(70, Math.min(160, lado * 0.2)));
  const cx = lado / 2, cy = lado / 2;
  const R = lado / 2 - margen;
  const Rt = R * 0.4;
  // Hojas a la misma distancia; entre grupos, un hueco de 0.8 hojas.
  const hueco = 0.8;
  const paso = (2 * Math.PI) / (n + hueco * ramas.length);
  const rMax = Math.min(paso * R * 0.62, R * 0.17, 42);
  const radio = (v) => (v == null ? 0 : rMax * Math.sqrt(Math.max(0, v) / maximo));
  let cursor = -Math.PI / 2 + (hueco / 2) * paso;
  for (const r of ramas) {
    r.hojas = r.hojas.map((d) => { const a = cursor + paso / 2; cursor += paso; return {d, a, v: valor(d), ref: referencia(d)}; });
    cursor += hueco * paso;
    r.a = d3.mean(r.hojas, (h) => h.a);
    r.tronco = polar(cx, cy, Rt, r.a);
    r.suma = r.hojas.some((h) => h.v == null) ? null : d3.sum(r.hojas, (h) => h.v);
    r.sumaRef = r.hojas.some((h) => h.ref == null) ? null : d3.sum(r.hojas, (h) => h.ref);
  }
  const ctrl = (r, h) => ({c1: polar(cx, cy, Rt + (R - Rt) * 0.5, r.a), c2: polar(cx, cy, R - (R - Rt) * 0.42, h.a), p: polar(cx, cy, R, h.a)});
  const curva = (r, h) => { const {c1, c2, p} = ctrl(r, h); return `M${f1(r.tronco[0])},${f1(r.tronco[1])}C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p[0])},${f1(p[1])}`; };
  // Silueta del abanico: primera curva, arco por las hojas y la última de regreso.
  const abanico = (r) => {
    const a = ctrl(r, r.hojas[0]), b = ctrl(r, r.hojas.at(-1));
    const grande = r.hojas.at(-1).a - r.hojas[0].a > Math.PI ? 1 : 0;
    return `M${f1(r.tronco[0])},${f1(r.tronco[1])}C${f1(a.c1[0])},${f1(a.c1[1])} ${f1(a.c2[0])},${f1(a.c2[1])} ${f1(a.p[0])},${f1(a.p[1])}` +
      `A${f1(R)},${f1(R)} 0 ${grande} 1 ${f1(b.p[0])},${f1(b.p[1])}` +
      `C${f1(b.c2[0])},${f1(b.c2[1])} ${f1(b.c1[0])},${f1(b.c1[1])} ${f1(r.tronco[0])},${f1(r.tronco[1])}Z`;
  };

  // Rótulos de hoja: hacia afuera, siguiendo el radio; de mayor a menor
  // valor, y solo si no se enciman con uno ya puesto ni se salen del lienzo.
  const tam = angosto ? 10.5 : 11.5, renglon = tam * 1.2;
  const puestos = [];
  const candidatas = ramas.flatMap((r) => r.hojas).filter((h) => Math.max(h.v ?? -1, h.ref ?? -1) >= rotularDesde)
    .sort((a, b) => Math.max(b.v ?? 0, b.ref ?? 0) - Math.max(a.v ?? 0, a.ref ?? 0));
  for (const h of candidatas) {
    const rl = R + Math.max(radio(h.v), radio(h.ref)) + 5;
    // Lo que queda hasta el borde del lienzo siguiendo el radio (en las
    // diagonales cabe más).
    const libre = Math.min((lado / 2 - 3) / Math.max(1e-6, Math.abs(Math.cos(h.a))), (lado / 2 - 3) / Math.max(1e-6, Math.abs(Math.sin(h.a)))) - rl;
    // Las dos cifras en un renglón; si no caben, una por renglón.
    const cifras1 = [`● ${formato(h.v)}  ○ ${formato(h.ref)}`];
    const cifras2 = [`● ${formato(h.v)}`, `○ ${formato(h.ref)}`];
    const cifras = anchoTexto(cifras1[0], tam - 1) <= libre ? cifras1 : cifras2;
    const anchoCifras = Math.max(...cifras.map((t) => anchoTexto(t, tam - 1)));
    let lineas = [hoja(h.d)];
    if (anchoTexto(lineas[0], tam, 600) > libre) lineas = partir(hoja(h.d), Math.max(6, Math.floor(libre / (tam * 0.6))));
    const largo = Math.max(...lineas.map((t) => anchoTexto(t, tam, 600)), anchoCifras);
    if (lineas.length > 2 || largo > libre) continue;
    const alto = (lineas.length + cifras.length) * renglon;
    if (puestos.some((p) => Math.abs(p.a - h.a) * Math.min(p.rl, rl) < (alto + p.alto) / 2 + 2)) continue;
    puestos.push({h, a: h.a, rl, lineas, cifras: cifras.length, alto, largo});
  }

  // Marcas.
  const marcas = [];
  const nodosAbanico = new Map(ramas.map((r, k) => {
    const nodo = svg`<path class="ar-abanico marca-viva" tabindex="-1" d=${abanico(r)} fill=${P.tonoSuave} style=${`--i:${k}`} />`;
    if (gG) globoEn(nodo, gG, {_grupo: r.nombre, _valor: r.suma, _referencia: r.sumaRef});
    return [r.nombre, nodo];
  }));
  const rellenos = [], contornos = [];
  for (const r of ramas) {
    marcas.push(nodosAbanico.get(r.nombre));
    for (const h of r.hojas) {
      const [x, y] = polar(cx, cy, R, h.a);
      const relleno = h.v == null
        ? svg`<circle class="ar-relleno marca-viva" tabindex="-1" cx=${f1(x)} cy=${f1(y)} r="3.5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="1" stroke-dasharray="2 1.5" />`
        : svg`<circle class="ar-relleno marca-viva" tabindex="-1" cx=${f1(x)} cy=${f1(y)} r=${f1(Math.max(1.5, radio(h.v)))} fill=${P.serie} stroke=${P.fondo} stroke-width="0.8" />`;
      if (g) globoEn(relleno, g, h.d);
      const rc = h.ref == null ? 3.5 : Math.max(1.5, radio(h.ref));
      const contorno = svg`<g class="ar-contorno marca-viva" tabindex="-1">
        <circle cx=${f1(x)} cy=${f1(y)} r=${f1(rc)} fill="none" stroke=${P.fondo} stroke-opacity="0" stroke-width="7" />
        <circle cx=${f1(x)} cy=${f1(y)} r=${f1(rc)} fill="none" stroke=${h.ref == null ? P.bordeFuerte : P.tinta} stroke-width="1.5" stroke-dasharray=${h.ref == null ? "2 1.5" : "none"} />
      </g>`;
      if (gR) globoEn(contorno, gR, h.d);
      rellenos.push({nodo: relleno, r: radio(h.v)});
      contornos.push(contorno);
      marcas.push(relleno, contorno);
    }
  }
  recorrido(marcas);

  // Rótulo del grupo: horizontal, dentro de su abanico.
  const rotulosGrupo = ramas.map((r) => {
    const t = angosto ? 11.5 : 13;
    const base = Rt + (R - Rt) * 0.55;
    const disponible = Math.max(50, (r.hojas.length * paso) * base * 0.85);
    const lineas = partir(rotuloGrupo(r.nombre), Math.max(6, Math.floor(disponible / (t * 0.6))));
    // Que la caja del rótulo no llegue a los círculos de las hojas.
    const media = Math.hypot(Math.max(...lineas.map((x) => anchoTexto(x, t, 700))) / 2, (lineas.length * t * 1.15) / 2);
    const [x, y] = polar(cx, cy, Math.max(Rt + 4, Math.min(base, R - rMax - 6 - media)), r.a);
    return {x, y: y - ((lineas.length - 1) * t * 1.15) / 2 + t * 0.35, lineas, t};
  });

  const textoHoja = (p) => {
    const grados = (p.a * 180) / Math.PI;
    const derecha = Math.cos(p.a) >= 0;
    const [x, y] = polar(cx, cy, p.rl, p.a);
    const todas = p.lineas.length + p.cifras;
    const y0 = -((todas - 1) * renglon) / 2 + tam * 0.35;
    const yc = y0 + p.lineas.length * renglon;
    return svg`<text transform=${`translate(${f1(x)},${f1(y)}) rotate(${f1(derecha ? grados : grados + 180)})`} text-anchor=${derecha ? "start" : "end"} font-size=${tam} fill=${P.tinta}>
      ${p.lineas.map((t, i) => svg`<tspan x="0" y=${f1(y0 + i * renglon)} font-weight="600">${t}</tspan>`)}
      ${p.cifras === 1
        ? svg`<tspan x="0" y=${f1(yc)} font-size=${tam - 1}><tspan fill=${P.tonoTexto} font-weight="700">● ${formato(p.h.v)}</tspan><tspan fill=${P.tinta2}>  ○ ${formato(p.h.ref)}</tspan></tspan>`
        : [svg`<tspan x="0" y=${f1(yc)} font-size=${tam - 1} fill=${P.tonoTexto} font-weight="700">● ${formato(p.h.v)}</tspan>`, svg`<tspan x="0" y=${f1(yc + renglon)} font-size=${tam - 1} fill=${P.tinta2}>○ ${formato(p.h.ref)}</tspan>`]}
    </text>`;
  };

  // Leyenda: relleno, contorno y círculos de referencia de la escala fija.
  const refs = (marcasLeyenda ?? d3.ticks(0, maximo, 3).filter((v) => v > 0)).filter((v) => v <= maximo);
  const rRef = refs.map(radio);
  let xr = 2;
  const posRef = rRef.map((r) => { const x = xr + r; xr += 2 * r + 30; return x; });
  const altoRef = 2 * (rRef.at(-1) ?? 10) + 18;
  const leyenda = html`<div class="ar-leyendas">
    <span class="ar-clave"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill=${P.serie} /></svg><span>${textoValor}</span></span>
    <span class="ar-clave"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke=${P.tinta} stroke-width="1.5" /></svg><span>${textoReferencia}</span></span>
    <span class="ar-clave ar-escala"><span>Área del círculo:</span><svg width=${xr} height=${altoRef} role="img" aria-label=${`Círculos de referencia: ${refs.map((v) => formato(v)).join(", ")}`}>
      ${refs.map((v, k) => svg`<g><circle cx=${f1(posRef[k])} cy=${f1(altoRef - 14 - rRef[k])} r=${f1(rRef[k])} fill="none" stroke=${P.tinta2} stroke-width="1" />
        <text x=${f1(posRef[k])} y=${altoRef - 2} text-anchor="middle" font-size="11" fill=${P.tinta2}>${formato(v)}</text></g>`)}
    </svg></span>
  </div>`;

  // Alto ceñido a lo dibujado: círculos y rótulos (el lienzo cuadrado dejaba
  // franjas vacías arriba y abajo).
  const ys = [cy - R - rMax - 4, cy + R + rMax + 4];
  for (const p of puestos) {
    const [, y1] = polar(cx, cy, p.rl + p.largo, p.a), [, y0] = polar(cx, cy, p.rl, p.a);
    ys.push(y1 - p.alto / 2, y1 + p.alto / 2, y0 - p.alto / 2, y0 + p.alto / 2);
  }
  const arriba = Math.max(0, Math.floor(d3.min(ys)) - 4), abajo = Math.min(lado, Math.ceil(d3.max(ys)) + 4);
  const alto = abajo - arriba;
  const mayores = ramas.flatMap((r) => r.hojas).filter((h) => h.v != null).sort((a, b) => b.v - a.v).slice(0, 4);
  const etiqueta = `Árbol radial de ${ramas.length} grupos y ${n} hojas. El área de cada círculo es el valor; relleno: ${textoValor}; contorno: ${textoReferencia}. ` +
    `Mayores del relleno: ${mayores.map((h) => `${hoja(h.d)}, ${formato(h.v)}`).join("; ")}.`;
  const dibujo = svg`<svg class="arbol-radial" width=${lado} height=${alto} viewBox="0 ${arriba} ${lado} ${alto}" role="group" aria-label=${etiqueta} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <g>${ramas.map((r) => nodosAbanico.get(r.nombre))}</g>
    <g aria-hidden="true" pointer-events="none">
      ${ramas.flatMap((r) => r.hojas.map((h) => svg`<path d=${curva(r, h)} fill="none" stroke=${P.tinta3} stroke-width=${angosto ? 0.8 : 1} />`))}
      ${ramas.map((r) => svg`<line x1=${cx} y1=${cy} x2=${f1(r.tronco[0])} y2=${f1(r.tronco[1])} stroke=${P.tinta2} stroke-width=${angosto ? 2 : 2.6} stroke-linecap="round" />`)}
      <circle cx=${cx} cy=${cy} r=${angosto ? 3 : 4} fill=${P.tinta2} />
    </g>
    <g>${[...rellenos].sort((a, b) => b.r - a.r).map((x) => x.nodo)}</g>
    <g>${contornos}</g>
    <g aria-hidden="true" pointer-events="none">
      ${rotulosGrupo.map((r) => svg`<text x=${f1(r.x)} y=${f1(r.y)} text-anchor="middle" font-size=${r.t} font-weight="700" fill=${P.tinta} stroke=${P.fondo} stroke-width="3.2" stroke-linejoin="round" paint-order="stroke">${r.lineas.map((t, i) => svg`<tspan x=${f1(r.x)} dy=${i ? r.t * 1.15 : 0}>${t}</tspan>`)}</text>`)}
      ${puestos.map(textoHoja)}
    </g>
  </svg>`;
  const nodo = html`<div class="forma">${leyenda}${dibujo}</div>`;
  nodo.filas = ramas.flatMap((r) => r.hojas.map((h) => ({grupo: r.nombre, hoja: hoja(h.d), valor: h.v, referencia: h.ref})));
  return nodo;
}

