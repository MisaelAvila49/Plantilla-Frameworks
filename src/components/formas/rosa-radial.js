// formas/rosa-radial.js
// ¿Qué unidad tiene el valor más alto y cómo se escalonan las demás, de un
// vistazo? Barras radiales: cada unidad es un pétalo de ancho angular fijo que
// sale de un círculo interior. El LARGO del pétalo es el valor, lineal desde
// el círculo interior (que vale cero) sobre una escala FIJA con anillos
// punteados y rotulados. Los pétalos van de mayor a menor en sentido horario
// desde las 12; arriba queda un hueco donde se rotulan los anillos. Cada
// pétalo rotulado lleva su cifra y su nombre en el borde exterior, girados en
// la dirección del radio (en la mitad izquierda se giran 180° para leerse sin
// voltear la cabeza) y unidos a la punta con una línea punteada. Un anillo de
// referencia opcional (un promedio) va en otro trazo. Lo que no tiene valor
// se dibuja como un punto gris al pie de su lugar y se rotula «Sin dato».
//
// Dos modos:
//   "ranking"      una barra por unidad (las 32 entidades), de mayor a menor.
//   "composicion"  partes de un total que suman 100 %, una barra por parte
//                  (máximo 12), de la mayor a la menor.
// El ángulo solo reparte los pétalos alrededor del círculo y NO mide nada.
//
// Técnica de las páginas 4 («I 40 Paesi più piovosi»), 51 (agua por sector
// manufacturero) y 47 (composición de la huella hídrica) del «Atlante
// geopolitico dell'acqua». Excepción a R75 con las condiciones de P8 de
// REGLAS.md: cifra escrita, escala fija con anillos, largo lineal desde un
// radio interior fijo, orden por valor y sin animación continua.
//
// No: comparar dos valores muy parecidos con precisión (lollipop o ranking
// con eje), valores negativos o cambios con signo (divergente), series en el
// tiempo, más de unas 40 unidades, ni partes que no suman un total.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct, pctMarca, SIN_DATO} from "../formato.js";
import {TIPO, leyendaItems, vacio} from "./comun.js";

const GRADO = Math.PI / 180;
// Punto a radio `r` y ángulo `a` (radianes, en sentido horario desde las 12).
const polar = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
const xy = ([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`;

// datos: un dato por unidad (o por parte). nombre(d) y, opcional, corto(d)
// para los rótulos en pantallas angostas; valor(d) en la unidad de la escala
// (null si no hay dato). dominio: [0, máximo] FIJO por medida, nunca
// calculado sobre la vista; anillos: valores rotulados (por omisión, los
// ticks del dominio). formato: la cifra de cada rótulo; formatoAnillo: la de
// los anillos. referencia: {valor, texto} o null. rotular: cuántos pétalos
// (los mayores) llevan rótulo; por omisión todos en pantalla ancha y 10 por
// debajo de 640 px. textoLargo: qué mide el largo, para la leyenda.
export function rosaRadial(datos, {
  ancho, nombre = (d) => d.nombre, corto = null, valor, dominio, anillos = null,
  formato = pct, formatoAnillo = pctMarca, modo = "ranking", orden = "valor",
  referencia = null, rotular = null, unidad = "unidades", textoLargo = "el valor", color = null, globo: g,
}) {
  if (!datos.length) return vacio();
  if (modo === "composicion" && datos.length > 12) return vacio("Con más de 12 partes la rosa no se lee: usar barras apiladas.");
  const tono = color ?? P.serie;
  const angosto = ancho < 640;
  const conValor = datos.filter((d) => valor(d) != null);
  const sinValor = datos.filter((d) => valor(d) == null);
  const ordenados = orden === "valor" ? [...conValor].sort((a, b) => valor(b) - valor(a)) : conValor;
  const lista = [...ordenados, ...sinValor];
  const n = lista.length;
  const nRot = Math.min(conValor.length, rotular ?? (angosto ? 10 : n));
  const rotulado = new Set([...ordenados.slice(0, nRot), ...sinValor]);

  // Reparto del ángulo: hueco de 24° centrado en las 12 para la escala; cada
  // pétalo tiene el mismo ancho angular (con tope, para que pocos pétalos no
  // se vuelvan cuñas).
  const hueco = 24 * GRADO;
  const paso = (2 * Math.PI - hueco) / n;
  const alfa = Math.min(paso * 0.36, 6 * GRADO);
  const angulo = (i) => hueco / 2 + paso * (i + 0.5);

  // Rótulos: cifra y nombre (corto en pantalla angosta), de largo estimado.
  const tam = angosto ? TIPO.valor - 1.5 : TIPO.valor;
  const texto = (d) => (angosto && corto ? corto(d) : nombre(d));
  const cifra = (d) => (valor(d) == null ? SIN_DATO : formato(valor(d)));
  const largoDe = (d) => texto(d).length * 0.56 * tam + cifra(d).length * 0.6 * tam + 0.6 * tam;
  const conRotulo = lista.map((d, i) => ({a: angulo(i), largo: largoDe(d)})).filter((_, i) => rotulado.has(lista[i]));
  // Caja del dibujo para un radio R: el círculo y la punta de cada rótulo.
  // Se busca el radio mayor cuya caja cabe a lo ancho; así, cuando solo se
  // rotulan los mayores (todos a la derecha), el círculo crece y se recorre.
  const caja = (R) => {
    let [x0, x1, y0, y1] = [-R - 6, R + 6, -R - 6, R + 6];
    for (const {a, largo} of conRotulo) {
      const [x, y] = polar(R + 8 + largo + 4, a);
      x0 = Math.min(x0, x - tam * 0.5); x1 = Math.max(x1, x + tam * 0.5); y0 = Math.min(y0, y - tam * 0.5); y1 = Math.max(y1, y + tam * 0.5);
    }
    return {x0, y0, w: x1 - x0, h: y1 - y0};
  };
  let R = angosto ? 175 : 250;
  while (R > 60 && caja(R).w > ancho) R -= 2;
  const marco = caja(R);
  const r0 = Math.max(16, Math.round(R * 0.17));
  const radio = d3.scaleLinear(dominio, [r0, R]).clamp(true);
  // Anillos rotulados; el exterior (el máximo del dominio) siempre se dibuja.
  const marcas = [...new Set([...(anillos ?? d3.ticks(dominio[0], dominio[1], 4)), dominio[1]])].filter((t) => t > dominio[0] && t <= dominio[1]).sort((a, b) => a - b);

  // Pétalo: lados en el ancho angular fijo hasta el 70 % del largo y punta en
  // el valor exacto, sobre el eje del pétalo.
  const petalo = (a, rv) => {
    const rs = r0 + (rv - r0) * 0.7;
    return `M${xy(polar(r0, a - alfa))}L${xy(polar(rs, a - alfa))}Q${xy(polar(rv, a - alfa))} ${xy(polar(rv, a))}` +
      `Q${xy(polar(rv, a + alfa))} ${xy(polar(rs, a + alfa))}L${xy(polar(r0, a + alfa))}A${r0},${r0} 0 0 0 ${xy(polar(r0, a - alfa))}Z`;
  };

  const anillosSvg = svg`<g aria-hidden="true">
    <circle r=${r0} fill=${P.fondo2} stroke=${P.borde} />
    ${marcas.map((t) => svg`<circle r=${radio(t)} fill="none" stroke=${P.regla} stroke-width="0.9" stroke-dasharray="1 3" />`)}
  </g>`;
  const escala = svg`<g aria-hidden="true" font-size=${TIPO.valor - 1.5} text-anchor="middle" fill=${P.tinta2}>
    ${marcas.map((t) => svg`<text y=${-radio(t) + 4} paint-order="stroke" stroke=${P.fondo} stroke-width="3" stroke-linejoin="round">${formatoAnillo(t)}</text>`)}
  </g>`;

  const piezas = lista.map((d, i) => ({d, i, a: angulo(i), v: valor(d)}));
  const petalos = piezas.map((p) => {
    let nodo;
    if (p.v == null) {
      const [x, y] = polar(r0 + 8, p.a);
      nodo = svg`<circle class="marca-viva rr-sin-dato" tabindex="0" cx=${x} cy=${y} r="4.5" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="0.8" />`;
    } else {
      nodo = svg`<path class="marca-viva rr-petalo" tabindex="0" d=${petalo(p.a, Math.max(r0 + 1.5, radio(p.v)))} fill=${tono} stroke=${P.fondo} stroke-width="0.7" />`;
    }
    if (g) globoEn(nodo, g, {...p.d, _sinDato: p.v == null});
    return nodo;
  });

  // Rótulos en el borde exterior, en la dirección del radio. Mitad derecha:
  // cifra y nombre hacia afuera; mitad izquierda: girados 180°, nombre y
  // cifra terminando en el borde, de modo que la cifra queda junto al círculo.
  const rotulos = piezas.filter((p) => rotulado.has(p.d)).map((p) => {
    const grados = p.a / GRADO, derecha = p.a <= Math.PI;
    const [x, y] = polar(R + 8, p.a);
    const giro = derecha ? grados - 90 : grados + 90;
    const desde = p.v == null ? r0 + 14 : radio(p.v) + 3;
    const guia = desde < R + 4 ? svg`<line x1=${polar(desde, p.a)[0]} y1=${polar(desde, p.a)[1]} x2=${polar(R + 4, p.a)[0]} y2=${polar(R + 4, p.a)[1]} stroke=${P.regla} stroke-width="0.8" stroke-dasharray="1 2.5" />` : "";
    const num = svg`<tspan font-weight="700" fill=${P.tinta}>${cifra(p.d)}</tspan>`;
    const nom = svg`<tspan fill=${P.tinta2}>${texto(p.d)}</tspan>`;
    return svg`<g>${guia}<text transform=${`translate(${xy([x, y])}) rotate(${giro.toFixed(2)})`} dy="0.35em" text-anchor=${derecha ? "start" : "end"} font-size=${tam}>${derecha ? [num, " ", nom] : [nom, " ", num]}</text></g>`;
  });

  const ref = referencia?.valor != null
    ? svg`<circle r=${radio(referencia.valor)} fill="none" stroke=${P.tinta} stroke-width="1.5" stroke-dasharray="6 4" pointer-events="none" aria-hidden="true" />`
    : "";

  const [mayor, menor] = [ordenados[0], ordenados[ordenados.length - 1]];
  const resumen = (modo === "composicion"
    ? `${conValor.length} partes que suman el total, alrededor de un círculo, de la mayor a la menor`
    : `${conValor.length} ${unidad} alrededor de un círculo, de mayor a menor en sentido horario`) +
    (mayor ? `; el largo de cada pétalo es ${textoLargo}, de ${cifra(mayor)} (${nombre(mayor)}) a ${cifra(menor)} (${nombre(menor)})` : "") +
    `. Escala fija de ${formatoAnillo(dominio[0])} a ${formatoAnillo(dominio[1])}.` +
    (ref ? ` Anillo de referencia: ${referencia.texto}, ${formato(referencia.valor)}.` : "") +
    (sinValor.length ? ` ${SIN_DATO}: ${sinValor.map(nombre).join(", ")}.` : "");
  const grafica = svg`<svg class="rosa-radial" width=${Math.ceil(marco.w)} height=${Math.ceil(marco.h)} viewBox="${marco.x0.toFixed(1)} ${marco.y0.toFixed(1)} ${Math.ceil(marco.w)} ${Math.ceil(marco.h)}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    ${anillosSvg}<g class="rr-petalos">${petalos}</g>${ref}${escala}<g aria-hidden="true">${rotulos}</g>
  </svg>`;

  const items = [
    ...(ref ? [{tipo: "punteada", color: P.tinta, texto: `${referencia.texto}: ${formato(referencia.valor)}`}] : []),
    ...(sinValor.length ? [{tipo: "punto", color: P.sinDato, texto: SIN_DATO}] : []),
  ];
  const leyenda = html`<div class="rr-leyenda">
    <span class="rr-leyenda-titulo">Largo del pétalo: ${textoLargo}, de ${formatoAnillo(dominio[0])} en el círculo interior a ${formatoAnillo(dominio[1])} en el anillo exterior${modo === "composicion" ? "; las partes suman 100 %" : ""}</span>
    ${items.length ? leyendaItems(items) : ""}
  </div>`;
  const nodo = html`<div class="forma rosa-radial-forma">${leyenda}${grafica}</div>`;
  nodo.filas = lista;
  return nodo;
}
