// formas/cuencos.js
// ¿Qué parte de cada grupo cumple algo, o en qué partes se reparte un total?
// Cada categoría es un cuenco: medio círculo colgado de una línea común,
// dibujado con arcos finos concéntricos (como líneas de nivel) y con un
// pictograma sencillo encima. El TAMAÑO del cuenco es el valor: su ÁREA es
// proporcional a la cifra, así que el radio crece con la RAÍZ del valor (un
// cuenco del doble de área es el doble del porcentaje). Se elige la raíz
// porque el cuenco se lee como una superficie llena: con el radio lineal, un
// valor del doble se vería cuatro veces mayor. La escala es FIJA: el mismo
// porcentaje tiene el mismo cuenco con cualquier filtro. Debajo de cada
// cuenco van su nombre y su cifra escrita, que es el canal exacto.
//
// Dos modos:
//   "independiente"  porcentajes que no suman 100 (cada uno sobre su propio
//                    total o categorías que se traslapan): un cuenco por
//                    categoría, en una rejilla de casillas iguales que baja a
//                    dos o tres columnas en pantalla angosta.
//   "partes"         partes de un total que suman 100: cuencos de tamaño
//                    decreciente, uno junto a otro en una sola fila, con el
//                    más pequeño al final.
// Lo que no tiene valor se dibuja como un cuenco punteado gris, chico, con
// el rótulo «Sin dato»; nunca se omite ni se pinta como cero.
//
// Técnica de las páginas 8 (agua en los órganos del cuerpo, arriba; agua
// dulce por tipo, abajo) y 7 (distribución del agua en la Tierra) del
// «Atlante geopolitico dell'acqua».
//
// No: comparar valores muy parecidos (el área engaña por menos de un 20 %:
// usar barras o lollipop), más de unas ocho categorías, valores negativos o
// cambios, ni series en el tiempo.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct, pctMarca, SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";

// Pictogramas propios, trazados en una caja de 24 × 24 (sin librerías de
// íconos). La página elige uno por categoría con `icono(d)`; los nombres son
// de la figura, no del tema.
export const PICTOGRAMAS = {
  ojo: `<path d="M2 12Q12 3 22 12Q12 21 2 12Z"/><circle cx="12" cy="12" r="3.2"/>`,
  oido: `<path d="M7.5 9.5a5 5 0 1 1 9.5 2.2c-1.2 1.8-3 2.4-3 4.6a3 3 0 0 1-5.6 1.4"/><path d="M10.6 10.2a1.8 1.8 0 1 1 3 1.4"/>`,
  caminar: `<circle cx="13" cy="4" r="2"/><path d="M12.4 7.2L10.8 13.5L13.4 16.8L12.6 21.5M10.8 13.5L8.6 17L6.2 21M12.2 8.4L8.6 11M12.2 8.4L15.6 11.6"/>`,
  memoria: `<path d="M8 21.5v-3.8a7.3 7.3 0 1 1 9-1.6l2 2.6h-2.6v2.8"/><path d="M11.6 9.6a1.4 1.4 0 1 1 1.4 1.6a2.9 2.9 0 1 1-3.1-3.2"/>`,
  cuidado: `<path d="M8.4 3.5L3.5 7.2L5.4 10.2L7.2 9.2V20.5H16.8V9.2L18.6 10.2L20.5 7.2L15.6 3.5Q12 6.4 8.4 3.5Z"/>`,
  habla: `<path d="M3.5 4.5H20.5V15H10.5L6.4 19V15H3.5Z"/><path d="M7.5 8.4H16.5M7.5 11.4H13.5"/>`,
  mente: `<path d="M12 5.2c-3.6-2.2-7.8.6-6.8 4.4c-2.2 1.8-1.2 6 1.8 6c.8 2.8 4.4 3 5 .4c.6 2.6 4.2 2.4 5-.4c3 0 4-4.2 1.8-6c1-3.8-3.2-6.6-6.8-4.4Z"/><path d="M12 5.2V16"/>`,
  persona: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 7.6V14.6M12 9.4L8 12.6M12 9.4L16 12.6M12 14.6L9 21M12 14.6L15 21"/>`,
  silla: `<circle cx="9" cy="3.8" r="2"/><path d="M9 7V13.2H14.6L17 19.4H19.4M9 10H13"/><path d="M6.4 11.6a5 5 0 1 0 7.4 5.2"/>`,
  baston: `<circle cx="10" cy="4.2" r="2.2"/><path d="M10 7.6V14.6M10 9.4L6.4 12.6M10 9.4L14 11.6L16.6 11.6M10 14.6L7.4 21M10 14.6L13 21M16.6 11.6V21.2"/>`,
  interrogacion: `<path d="M8.6 8.2a3.4 3.4 0 1 1 5 3c-1.4.8-1.6 1.6-1.6 3.2"/><circle cx="12" cy="18.6" r="0.6"/>`,
};

// Parte un texto en renglones de a lo más `max` caracteres (hasta tres).
function partir(texto, max) {
  const renglones = [];
  for (const palabra of String(texto).split(/\s+/)) {
    const ultimo = renglones[renglones.length - 1];
    if (ultimo != null && (ultimo + " " + palabra).length <= max) renglones[renglones.length - 1] = ultimo + " " + palabra;
    else renglones.push(palabra);
  }
  return renglones.length > 3 ? [...renglones.slice(0, 2), renglones.slice(2).join(" ")] : renglones;
}

// Arcos de nivel dentro de un cuenco de radio r (centro en 0, borde en y = 0):
// medias elipses anidadas que se juntan hacia el borde izquierdo, como las
// curvas de nivel del atlas. Solo dibujan textura: la medida es el contorno.
function nivel(r) {
  const k = Math.max(2, Math.floor(r / 4.2));
  return d3.range(1, k + 1).map((i) => {
    const t = i / (k + 1);
    const a = 0.08 * r * t, b = 0.8 * r * t;
    const x1 = -r + a, x2 = r - b, rx = (x2 - x1) / 2, ry = r * (1 - 0.92 * t);
    return `M${x1.toFixed(1)},0A${rx.toFixed(1)},${ry.toFixed(1)} 0 0 0 ${x2.toFixed(1)},0`;
  }).join("");
}

// datos: un dato por categoría, en el orden en que se quieren ver (en
// "partes" se ordenan de mayor a menor salvo `orden: "natural"`). nombre(d);
// valor(d) en 0-100 (null si no hay dato); icono(d): clave de PICTOGRAMAS o
// null. maximo: el valor del cuenco más grande posible (100 por omisión),
// FIJO por medida. referencias: valores de los cuencos de la leyenda.
export function cuencos(datos, {
  ancho, nombre = (d) => d.nombre, valor, icono = () => null, modo = "independiente", orden = "valor",
  maximo = 100, formato = pct, referencias = null, textoTamano = "el porcentaje", unidad = "categorías", color = null, globo: g,
}) {
  if (!datos.length) return vacio();
  const tono = color ?? P.serie;
  const angosto = ancho < 640;
  const partes = modo === "partes";
  const lista = partes && orden === "valor" ? [...datos].sort((a, b) => (valor(b) ?? -1) - (valor(a) ?? -1)) : [...datos];
  const n = lista.length;
  const lado = partes ? 22 : 26, altoIcono = lado + 10, rSinDato = 10;

  // Escala FIJA del radio: r = k · raíz(valor). En "independiente" k sale de
  // la casilla (el cuenco del máximo llena su casilla); en "partes" del peor
  // caso, n partes iguales, para que la fila quepa con cualquier reparto.
  let columnas, casilla, k;
  if (partes) {
    columnas = n;
    k = Math.min(15, (ancho - 8 - n * 4) / (2 * Math.sqrt(maximo * n)));
  } else {
    const maxCol = Math.max(2, Math.floor(ancho / 112));
    const filasN = Math.ceil(n / Math.min(n, maxCol));
    columnas = Math.ceil(n / filasN);
    casilla = ancho / columnas;
    k = Math.min(casilla / 2 - 5, angosto ? 62 : 92) / Math.sqrt(maximo);
  }
  const radio = (v) => k * Math.sqrt(Math.max(0, Math.min(maximo, v)));
  const tam = TIPO.valor - (angosto ? 1 : 0);
  const maxCar = Math.max(10, Math.floor((partes ? Math.max(96, ancho / n) : casilla - 10) / (tam * 0.55)));

  // Posición de cada cuenco: x del centro, fila y radio.
  const piezas = [];
  if (partes) {
    let x = 4;
    for (const d of lista) {
      const v = valor(d), r = v == null ? rSinDato : Math.max(1.5, radio(v));
      const paso = Math.max(2 * r, lado + 12);
      piezas.push({d, v, r, x: x + paso / 2, fila: 0});
      x += paso + 4;
    }
  } else {
    lista.forEach((d, i) => {
      const v = valor(d);
      piezas.push({d, v, r: v == null ? rSinDato : Math.max(1.5, radio(v)), x: (i % columnas + 0.5) * casilla, fila: Math.floor(i / columnas)});
    });
  }

  // Rótulos bajo cada cuenco: nombre (partido) y cifra. En "partes" un rótulo
  // que choca con el anterior baja hasta quedar libre, con una línea guía.
  const alto1 = 15, separacion = 12;
  const cajas = [];
  for (const p of piezas) {
    p.renglones = partir(nombre(p.d), maxCar);
    p.cifra = p.v == null ? SIN_DATO : formato(p.v);
    const w = Math.max(...p.renglones.map((t) => t.length), p.cifra.length) * tam * 0.56 + 6;
    p.y = p.r + separacion;
    if (partes) {
      const h = (p.renglones.length + 1) * alto1;
      while (cajas.some((c) => p.x - w / 2 < c.x1 && p.x + w / 2 > c.x0 && p.y < c.y1 && p.y + h > c.y0)) p.y += 8;
      cajas.push({x0: p.x - w / 2 - 4, x1: p.x + w / 2 + 4, y0: p.y, y1: p.y + h});
    }
    p.fondo = p.y + (p.renglones.length + 1) * alto1;
  }
  const filasN = d3.max(piezas, (p) => p.fila) + 1;
  // Alto de cada fila: el pictograma, el cuenco más hondo de la fila y sus rótulos.
  const altoFila = d3.range(filasN).map((f) => altoIcono + d3.max(piezas.filter((p) => p.fila === f), (p) => p.fondo) + 14);
  const y0Fila = altoFila.map((_, f) => d3.sum(altoFila.slice(0, f)) + altoIcono);
  const W = partes ? Math.min(ancho, Math.ceil(d3.max(piezas, (p) => p.x + Math.max(p.r, lado / 2)) + 4)) : ancho;
  const H = Math.ceil(d3.sum(altoFila));

  const lineasBase = d3.range(filasN).map((f) => {
    const ps = piezas.filter((p) => p.fila === f);
    const a = d3.min(ps, (p) => p.x - Math.max(p.r, lado / 2)) - (partes ? 0 : 10), b = d3.max(ps, (p) => p.x + Math.max(p.r, lado / 2)) + (partes ? 0 : 10);
    return svg`<line x1=${a} x2=${b} y1=${y0Fila[f]} y2=${y0Fila[f]} stroke=${P.regla} stroke-width="1" />`;
  });

  const marcas = piezas.map((p) => {
    const y0 = y0Fila[p.fila];
    const contorno = `M${-p.r},0A${p.r},${p.r} 0 0 0 ${p.r},0Z`;
    const pic = icono(p.d);
    const nodo = p.v == null
      ? svg`<g class="marca-viva cu-cuenco" tabindex="0" transform=${`translate(${p.x},${y0})`}>
          <path class="cu-borde" d=${contorno} fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="1" stroke-dasharray="2 2" />
        </g>`
      : svg`<g class="marca-viva cu-cuenco" tabindex="0" transform=${`translate(${p.x},${y0})`}>
          <path class="cu-borde" d=${contorno} fill=${P.tonoSuave} stroke=${tono} stroke-width="1.4" />
          ${p.r >= 6 ? svg`<path d=${nivel(p.r)} fill="none" stroke=${tono} stroke-width="0.7" stroke-opacity="0.75" pointer-events="none" />` : ""}
        </g>`;
    if (g) globoEn(nodo, g, {...p.d, _sinDato: p.v == null});
    let icon = "";
    if (pic && PICTOGRAMAS[pic]) {
      icon = svg`<g class="cu-icono" aria-hidden="true" transform=${`translate(${p.x - lado / 2},${y0 - lado - 6}) scale(${lado / 24})`} fill="none" stroke=${P.tinta2} stroke-width=${1.6 * 24 / lado} stroke-linecap="round" stroke-linejoin="round"></g>`;
      icon.innerHTML = PICTOGRAMAS[pic];
    }
    const yr = y0 + p.y;
    const guia = partes && p.y > p.r + separacion ? svg`<line x1=${p.x} x2=${p.x} y1=${y0 + p.r + 2} y2=${yr - 1} stroke=${P.regla} stroke-width="0.8" stroke-dasharray="1 2.5" aria-hidden="true" />` : "";
    const rotulo = svg`<text aria-hidden="true" x=${p.x} y=${yr + 11} text-anchor="middle" font-size=${tam} fill=${P.tinta2}>
      ${p.renglones.map((t, i) => svg`<tspan x=${p.x} dy=${i ? alto1 : 0}>${t}</tspan>`)}
      <tspan x=${p.x} dy=${alto1} font-weight="700" fill=${P.tinta}>${p.cifra}</tspan>
    </text>`;
    return svg`<g>${icon}${nodo}${guia}${rotulo}</g>`;
  });

  const conValor = piezas.filter((p) => p.v != null);
  const resumen = (partes
    ? `${conValor.length} partes que suman el total, como cuencos de mayor a menor`
    : `${conValor.length} ${unidad} como cuencos`) +
    `; el área de cada cuenco es ${textoTamano}: ${conValor.map((p) => `${nombre(p.d)}, ${p.cifra}`).join("; ")}.` +
    (piezas.length > conValor.length ? ` ${SIN_DATO}: ${piezas.filter((p) => p.v == null).map((p) => nombre(p.d)).join(", ")}.` : "");
  const grafica = svg`<svg class="cuencos" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <g aria-hidden="true">${lineasBase}</g>${marcas}
  </svg>`;

  // Leyenda: cuencos de referencia a la misma escala, con su cifra.
  const refs = (referencias ?? (partes ? [5, 25] : [10, 25, 50])).filter((v) => v <= maximo);
  const rRef = refs.map(radio);
  const anchoRef = d3.sum(rRef, (r) => 2 * r + 10) + 40 * refs.length;
  const altoRef = Math.ceil(d3.max(rRef)) + 4;
  let xr = 2;
  const leyenda = html`<div class="cu-leyenda">
    <span class="cu-leyenda-titulo">Área del cuenco: ${textoTamano}${partes ? "; las partes suman 100 %" : ""}</span>
    <svg width=${anchoRef} height=${altoRef} viewBox="0 0 ${anchoRef} ${altoRef}" role="img" aria-label=${`Cuencos de referencia: ${refs.map((v) => pctMarca(v)).join(", ")}`}>
      ${refs.map((v, i) => {
        const r = rRef[i], x = xr + r;
        xr += 2 * r + 10 + 40;
        return svg`<g><path d=${`M${x - r},1A${r},${r} 0 0 0 ${x + r},1Z`} fill=${P.tonoSuave} stroke=${tono} stroke-width="1.2" />
          <text x=${x + r + 5} y=${Math.min(altoRef - 3, r * 0.6 + 6)} font-size="11.5" fill=${P.tinta2}>${pctMarca(v)}</text></g>`;
      })}
    </svg>
    ${piezas.length > conValor.length ? html`<span class="leyenda-item"><svg width="22" height="12" aria-hidden="true"><path d="M2 1A9 9 0 0 0 20 1Z" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="2 2" /></svg><span>${SIN_DATO}</span></span>` : ""}
  </div>`;
  const nodo = html`<div class="forma cuencos-forma">${leyenda}${grafica}</div>`;
  nodo.filas = lista;
  return nodo;
}
