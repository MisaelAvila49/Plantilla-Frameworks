// formas/carriles.js
// ¿En qué estado está la mayoría de un grupo en cada punto de un recorrido
// (edad, año, semana), cuándo cambia de estado y en qué se distingue de otro
// grupo? El eje horizontal es continuo; los estados son franjas horizontales
// (carriles) rotuladas a la izquierda. Cada grupo es una línea gruesa con
// esquinas redondeadas que corre por el carril de su estado más común y
// cambia de carril justo donde cambia ese estado; los grupos llevan su color
// de identidad y un ligero desplazamiento vertical para no encimarse. Cada
// cambio de carril se anota con su valor del eje (la edad). Dentro de cada
// carril, una línea tenue del mismo color dice qué parte del grupo está en
// ese estado en cada punto (abajo del carril 0 %, arriba 100 %), así que se
// ve también lo que la línea gruesa resume. Los puntos de la línea gruesa
// llevan su globo con el porcentaje exacto.
// Técnica de Marco Hernández, «How major clusters of infection caused
// coronavirus cases to surge in South Korea» (Reuters, marzo de 2020): el
// recorrido del caso 31 por franjas de lugares; aquí los lugares son estados
// y el recorrido es el de la mayoría de un grupo.
// No: para estados sin orden que se repiten sin parar (la línea zigzaguea),
// para más de tres grupos (las líneas se enciman), ni cuando ningún estado
// junta a la mayoría (la línea gruesa resume mal: dilo en el pie y apóyate en
// las líneas tenues o en barras apiladas).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {TIPO, leyendaItems, vacio} from "./comun.js";
import {anchoTexto, partir} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

// Línea quebrada con esquinas redondeadas (radio r, recortado si el tramo es corto).
function redondear(puntos, r) {
  if (puntos.length < 3) return "M" + puntos.map((p) => p.join(",")).join("L");
  let d = `M${puntos[0][0]},${puntos[0][1]}`;
  for (let i = 1; i < puntos.length - 1; i++) {
    const [x0, y0] = puntos[i - 1], [x1, y1] = puntos[i], [x2, y2] = puntos[i + 1];
    const l1 = Math.hypot(x1 - x0, y1 - y0), l2 = Math.hypot(x2 - x1, y2 - y1);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    if (!l1 || !l2 || !rr) { d += `L${x1},${y1}`; continue; }
    const ax = x1 - ((x1 - x0) / l1) * rr, ay = y1 - ((y1 - y0) / l1) * rr;
    const bx = x1 + ((x2 - x1) / l2) * rr, by = y1 + ((y2 - y1) / l2) * rr;
    d += `L${ax},${ay}Q${x1},${y1} ${bx},${by}`;
  }
  const u = puntos.at(-1);
  return d + `L${u[0]},${u[1]}`;
}

// filas: una por grupo, punto del eje y estado, con su porcentaje.
// estados: carriles de arriba abajo ({id, texto, aparte}): `aparte` separa
// el carril con un hueco (el estado «fuera», por ejemplo). grupos: [{id,
// texto, color}] (dos o tres). x(d), grupo(d), estado(d), pct(d): campos.
// dominio: [min, max] del eje. rotuloEje, formatoX(v) («15 años»).
// globo: el de los puntos de la línea gruesa; recibe la fila del estado más
// común en ese punto.
export function carriles(filas, {ancho, estados, grupos, x: xDe, grupo: grupoDe, estado: estadoDe, pct: pctDe, dominio, rotuloEje = "", formatoX = (v) => String(v), formatoCambio = formatoX, globo: g}) {
  if (!filas.length || !grupos.length) return vacio();
  const W = Math.max(300, ancho);
  const angosto = W < 560;
  const tamR = angosto ? 12 : TIPO.ejes;
  const rotulos = estados.map((e) => partir(e.texto, angosto ? 9 : 18));
  const mL = Math.ceil(Math.min(angosto ? 92 : 150, 10 + Math.max(...rotulos.flat().map((t) => anchoTexto(t, tamR, 700)))));
  const mR = 12, mT = 34;
  const alto = angosto ? 52 : 58, hueco = 10;
  const xs = d3.scaleLinear().domain(dominio).range([mL + 10, W - mR - 6]);
  // Franjas: posición de cada carril.
  let y = mT;
  const carril = new Map();
  estados.forEach((e, k) => {
    if (e.aparte && k) y += hueco;
    carril.set(e.id, {e, k, y0: y, y1: y + alto, yc: y + alto / 2});
    y += alto + 2;
  });
  const H = Math.ceil(y + 4);
  const desplaza = (k) => (k - (grupos.length - 1) / 2) * 7;

  // Estado más común de cada grupo en cada punto.
  const porGrupo = grupos.map((gr, kg) => {
    const propias = filas.filter((d) => grupoDe(d) === gr.id);
    const puntos = d3.sort(d3.groups(propias, xDe), ([v]) => v).map(([v, fs]) => {
      const conDato = fs.filter((d) => pctDe(d) != null);
      const moda = conDato.length ? d3.greatest(conDato, pctDe) : null;
      return {v, moda, fs};
    });
    return {gr, kg, puntos};
  });

  // Línea gruesa: tramos horizontales en el carril y cambios a medio camino
  // entre dos puntos del eje.
  const linea = ({kg, puntos}) => {
    const dy = desplaza(kg), dx = desplaza(kg) * 0.4;
    const pts = [];
    puntos.forEach((p, i) => {
      if (!p.moda) return;
      const yc = carril.get(estadoDe(p.moda)).yc + dy;
      if (!pts.length) { pts.push([xs(p.v) - 6, yc]); return; }
      const ant = pts.at(-1);
      if (Math.abs(ant[1] - yc) > 0.5) {
        const xm = (xs(puntos[i - 1].v) + xs(p.v)) / 2 + dx;
        pts.push([xm, ant[1]], [xm, yc]);
      }
      pts.push([xs(p.v), yc]);
    });
    const u = pts.at(-1);
    if (u) pts.push([u[0] + 6, u[1]]);
    // Quita puntos colineales para que las esquinas se redondeen bien.
    const limpios = pts.filter((p, i) => i === 0 || i === pts.length - 1 || !(pts[i - 1][1] === p[1] && pts[i + 1][1] === p[1]));
    return redondear(limpios, 9);
  };
  // Cambios de carril: dónde y a qué estado.
  const cambios = porGrupo.flatMap(({gr, kg, puntos}) => puntos.flatMap((p, i) => {
    const a = puntos[i - 1];
    if (!i || !p.moda || !a?.moda || estadoDe(p.moda) === estadoDe(a.moda)) return [];
    return [{gr, kg, v: p.v, desde: estadoDe(a.moda), hacia: estadoDe(p.moda)}];
  }));
  // Una anotación por cambio. Si todos los grupos cambian igual en el mismo
  // punto, una sola en tinta; si no, una por grupo, arriba del primer grupo y
  // abajo del segundo, para que no se enciman.
  const notas = d3.groups(cambios, (c) => `${c.v}|${c.hacia}`).flatMap(([, cs]) => {
    const juntos = cs.length === grupos.length && grupos.length > 1;
    return (juntos ? [cs[0]] : cs).map((c) => {
      const cr = carril.get(c.hacia);
      const arriba = juntos || c.kg === 0;
      const yT = arriba ? cr.y0 + 12 : cr.y1 - 5;
      return {x: xs(c.v) + 4, y: yT, texto: formatoCambio(c.v), color: juntos ? P.tinta2 : c.gr.color, juntos};
    });
  });

  // ---------------------------------------------------------- dibujo
  const bandas = estados.map((e, k) => {
    const c = carril.get(e.id);
    return svg`<g aria-hidden="true">
      <rect x=${mL} y=${c.y0} width=${W - mL - mR} height=${alto} fill=${e.aparte ? P.rejilla : P.fondo2} />
      <line x1=${mL} x2=${W - mR} y1=${c.y1 - 6} y2=${c.y1 - 6} stroke=${P.borde} stroke-width="0.8" />
      <text x=${mL - 8} y=${c.yc - (rotulos[k].length - 1) * 7.5 + 4.5} text-anchor="end" font-size=${tamR} font-weight="700" fill=${P.tinta}>${rotulos[k].map((t, j) => svg`<tspan x=${mL - 8} dy=${j ? 15 : 0}>${t}</tspan>`)}</text>
    </g>`;
  });
  // Escala de las líneas tenues: dentro del carril, de 0 % (abajo) a 100 % (arriba).
  const yPct = (c, v) => c.y1 - 6 - (v / 100) * (alto - 12);
  const tenues = porGrupo.flatMap(({gr, puntos}) => estados.map((e) => {
    const c = carril.get(e.id);
    const serie = puntos.map((p) => ({v: p.v, pct: pctDe(p.fs.find((d) => estadoDe(d) === e.id) ?? {})}))
      .filter((p) => p.pct != null);
    // Solo donde hay alguien en el carril (0.5 % o más): una raya plana en el
    // piso de cada carril se confundía con el borde de la franja.
    if (!serie.some((p) => p.pct >= 0.5)) return "";
    const d = d3.line().defined((p, i) => p.pct >= 0.5 || serie[i - 1]?.pct >= 0.5 || serie[i + 1]?.pct >= 0.5).x((p) => xs(p.v)).y((p) => yPct(c, p.pct)).curve(d3.curveMonotoneX)(serie);
    return svg`<path d=${d} fill="none" stroke=${gr.color} stroke-width="1.3" stroke-opacity="0.6" aria-hidden="true" />`;
  }));
  const ticks = xs.ticks(angosto ? 7 : Math.min(22, dominio[1] - dominio[0])).filter(Number.isInteger);
  const eje = svg`<g aria-hidden="true">
    ${ticks.map((t) => svg`<g><line x1=${xs(t)} x2=${xs(t)} y1=${mT - 6} y2=${H - 4} stroke=${P.rejilla} stroke-width="0.8" /><text x=${xs(t)} y=${mT - 10} text-anchor="middle" font-size=${TIPO.valor} fill=${P.tinta2}>${t}</text></g>`)}
    <text x=${mL} y="12" font-size=${TIPO.valor} font-weight="600" fill=${P.tinta2}>${rotuloEje}</text>
  </g>`;
  const lineas = porGrupo.map((pg) => svg`<path d=${linea(pg)} fill="none" stroke=${P.fondo} stroke-width="7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" /><path d=${linea(pg)} fill="none" stroke=${pg.gr.color} stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" />`);
  const anotaciones = notas.map((n) => svg`<text x=${n.x} y=${n.y} font-size="11.5" font-weight="700" fill=${P.tinta2} aria-hidden="true" class="ca-nota">${n.juntos ? "" : svg`<tspan fill=${n.color}>● </tspan>`}${n.texto}</text>`);
  // Puntos de la línea gruesa: enfocables, uno por punto del eje y grupo, con
  // recorrido de teclado (una parada de Tab por grupo).
  const puntos = porGrupo.map(({gr, kg, puntos: ps}) => {
    const nodos = ps.filter((p) => p.moda).map((p) => {
      const c = carril.get(estadoDe(p.moda));
      const nodo = svg`<g class="ca-punto marca-viva" tabindex="0"><rect x=${xs(p.v) - 8} y=${c.yc + desplaza(kg) - 8} width="16" height="16" fill="transparent" /><circle cx=${xs(p.v)} cy=${c.yc + desplaza(kg)} r="3" fill=${P.fondo} stroke=${gr.color} stroke-width="1.8" /></g>`;
      if (g) globoEn(nodo, g, {...p.moda, _color: gr.color, _grupo: gr.texto});
      return nodo;
    });
    recorrido(nodos);
    return svg`<g class="ca-grupo" role="group" aria-label=${`${gr.texto}: ${ps.filter((p) => p.moda).map((p) => `${formatoX(p.v)}, ${p.moda ? estadoDe(p.moda) : "sin dato"}`).join("; ")}`}>${nodos}</g>`;
  });
  const resumen = `Carriles de ${estados.map((e) => e.texto).join(", ")}. ` + porGrupo.map(({gr}) => {
    const cs = cambios.filter((c) => c.gr === gr);
    return `${gr.texto}: ${cs.length ? cs.map((c) => `${formatoCambio(c.v)} pasa a ${carril.get(c.hacia).e.texto.toLowerCase()}`).join(", ") : "no cambia de carril"}`;
  }).join(". ") + ".";
  const lienzo = svg`<svg class="carriles" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    ${bandas}${eje}${tenues}${lineas}${anotaciones}${puntos}
  </svg>`;
  const leyenda = html`<div class="ca-leyendas">
    ${leyendaItems(grupos.map((gr) => ({tipo: "linea", color: gr.color, texto: gr.texto})))}
    <span class="ca-clave"><svg width="30" height="14" aria-hidden="true"><line x1="1" y1="7" x2="29" y2="7" stroke=${P.tinta2} stroke-width="3.6" stroke-linecap="round" /></svg><span>Línea gruesa: el estado de la mayoría</span></span>
    <span class="ca-clave"><svg width="30" height="14" aria-hidden="true"><path d="M1,12 C9,12 12,3 29,3" fill="none" stroke=${P.tinta2} stroke-width="1.3" stroke-opacity="0.6" /></svg><span>Línea tenue: qué parte del grupo está en ese carril (abajo 0 %, arriba 100 %)</span></span>
  </div>`;
  const nodo = html`<div class="forma carriles-forma">${leyenda}${lienzo}</div>`;
  nodo.cambios = cambios;
  return nodo;
}
