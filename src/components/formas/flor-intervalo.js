// formas/flor-intervalo.js
// ¿Cómo le va a cada unidad en cinco medidas a la vez, y qué tan precisa es
// cada cifra? Una flor por unidad (entidad, municipio, grupo): cinco círculos
// a 72° uno del otro, a la misma distancia del centro, uno por medida y
// siempre en el mismo lugar (la primera arriba y las demás en el sentido de
// las manecillas del reloj). En cada círculo:
//   - el círculo gris de atrás es el máximo posible (100 %);
//   - el círculo macizo es el límite INFERIOR del intervalo de 95 %;
//   - el anillo claro que lo rodea llega al límite SUPERIOR.
// Un anillo delgado dice que la cifra se conoce bien; uno grueso, que el
// valor real puede estar bastante más arriba o más abajo. Un radio fino une
// cada círculo con el centro de la flor. Las flores van en rejilla, en el
// orden que da la página (por omisión, el promedio simple de las medidas, de
// mayor a menor).
// Escala: el valor es una PROPORCIÓN y el ojo compara círculos por su área,
// así que el ÁREA es proporcional al valor (el radio, a su raíz cuadrada) y
// el 100 % es el círculo gris completo. La escala es fija (0 a `maximo`) y
// no cambia con el filtro. El ángulo solo reparte las medidas: no mide.
// El color repite el valor (más oscuro en claro, más luminoso en oscuro,
// cuanto más alto) con la rampa del tono de tema y dominio fijo.
// El valor exacto se lee en la flor de la leyenda (cifras escritas), en el
// globo de cada círculo y en la tabla.
// Técnica de Nadieh Bremer, «The Expression Agenda» (Article 19, 2017):
// cinco pilares por país en flores con el intervalo como círculo interior y
// anillo exterior (visualcinnamon.com/portfolio/the-freedom-of-expression).
// No: con más de seis medidas (los círculos se tapan), con medidas que no
// están en la misma escala de 0 a 100, cuando importa la diferencia exacta
// entre dos unidades (puntos con intervalo) ni con más de unas 40 unidades
// (la rejilla se vuelve una textura).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P, rampaTema} from "../paleta.js";
import {globoEn} from "../globo.js";
import {pct as fPct, SIN_DATO} from "../formato.js";
import {vacio, TIPO, leyendaContinua} from "./comun.js";
import {recorrido} from "./recorrido.js";
import {anchoTexto} from "./anotaciones.js";

const r2 = (v) => Math.round(v * 100) / 100;
const RAD = Math.PI / 180;
// Distancia del centro a cada círculo (d) y radio del 100 % (R = 0.56 d): al
// 100 % los círculos vecinos casi se tocan, como pétalos, sin encimarse.
const PROPORCION_R = 0.56;
// Color por valor (como en la obra original, y redundante con el tamaño):
// la rampa del tono de tema desde su 30 %, para que un valor bajo no se
// pierda sobre el gris del 100 %.
const tonoDe = (v, maximo) => rampaTema().interpolar(0.3 + 0.7 * Math.max(0, Math.min(1, v / maximo)));

// Límites del intervalo de 95 %, acotados a la escala.
export function limites(v, ee, maximo = 100) {
  if (v == null) return {inf: null, sup: null};
  const m = ee == null ? 0 : 1.96 * ee;
  return {inf: Math.max(0, v - m), sup: Math.min(maximo, v + m)};
}

// Parte un nombre en dos renglones si no cabe en `ancho`.
function renglones(texto, ancho, tam) {
  const t = String(texto ?? "");
  if (anchoTexto(t, tam, 600) <= ancho) return [t];
  const palabras = t.split(/\s+/);
  let mejor = [t], peor = Infinity;
  for (let k = 1; k < palabras.length; k++) {
    const a = palabras.slice(0, k).join(" "), b = palabras.slice(k).join(" ");
    const largo = Math.max(anchoTexto(a, tam, 600), anchoTexto(b, tam, 600));
    if (largo < peor) { peor = largo; mejor = [a, b]; }
  }
  return mejor;
}

// datos: una fila por unidad y medida. unidad(d): clave de la unidad;
// nombre(d): su nombre; variable(d): clave de la medida; valor(d) y ee(d) en
// la misma unidad (ee null o valor null = sin dato).
// variables: [{id, texto, corto}] en el orden en que van alrededor de la flor.
// orden: claves de unidad en el orden de la rejilla (por omisión, promedio
// simple de las medidas con dato, de mayor a menor; sin dato al final).
// referencia: filas de la unidad de referencia (el país) para la flor de la
// leyenda, con sus cifras escritas. textoReferencia: su nombre.
// maximo: tope FIJO de la escala (100 en porcentajes).
export function florIntervalo(datos, {ancho, unidad, nombre, variable, valor, ee = () => null, variables, orden = null, referencia = null, textoReferencia = "Referencia",
  maximo = 100, formato = (v) => fPct(v), textoMaximo = "100 %", globo: g}) {
  const conDato = datos.filter((d) => valor(d) != null);
  if (!conDato.length) return vacio();
  const porUnidad = d3.group(datos, unidad);
  const val = (d) => (d == null || valor(d) == null || Number.isNaN(+valor(d)) ? null : +valor(d));
  const promedio = (k) => d3.mean(porUnidad.get(k) ?? [], val);
  const claves = orden ?? d3.sort([...porUnidad.keys()], (k) => (promedio(k) == null ? Infinity : -promedio(k)));
  const nV = variables.length;
  const angulo = (i) => -90 + (360 / nV) * i;

  // ---------------------------------------------------- rejilla de flores
  const columnas = ancho < 480 ? 3 : ancho < 720 ? 5 : ancho < 900 ? 6 : 8;
  const cw = ancho / columnas;
  const d0 = Math.min(40, (cw - 10) / (2 * (1 + PROPORCION_R)));
  const R = d0 * PROPORCION_R;
  const radio = (v) => R * Math.sqrt(Math.max(0, Math.min(maximo, v)) / maximo);
  const tamNombre = cw < 110 ? 11 : 12;
  const flor = 2 * (d0 + R);
  const altoNombre = 2 * (tamNombre + 3);
  const ch = flor + 8 + altoNombre + 10;
  const filas = Math.ceil(claves.length / columnas);
  const H = filas * ch;
  const marcas = [];

  const unaFlor = (k, n) => {
    const filasU = porUnidad.get(k) ?? [];
    const cx = (n % columnas) * cw + cw / 2, cy = Math.floor(n / columnas) * ch + d0 + R + 2;
    const nom = nombre(filasU[0]);
    const celdas = variables.map((v, i) => {
      const d = filasU.find((x) => variable(x) === v.id) ?? null;
      const a = angulo(i) * RAD;
      return {v, i, d, x: d0 * Math.cos(a), y: d0 * Math.sin(a), valor: val(d), lim: limites(val(d), d == null ? null : ee(d), maximo)};
    });
    const vacia = celdas.every((c) => c.valor == null);
    const fondo = celdas.map((c) => svg`<circle cx=${r2(c.x)} cy=${r2(c.y)} r=${r2(R)} fill=${P.rejilla} />`);
    const radios = celdas.map((c) => svg`<line x1="0" y1="0" x2=${r2(c.x)} y2=${r2(c.y)} stroke=${P.regla} stroke-width="0.8" />`);
    const petalos = celdas.map((c) => {
      const sinDato = c.valor == null;
      const nodo = svg`<g class="marca-viva fi-petalo" tabindex="-1" transform=${`translate(${r2(c.x)},${r2(c.y)})`}>
        ${sinDato
          ? svg`<circle class="fi-sup" r=${r2(R * 0.92)} fill="none" stroke=${P.bordeFuerte} stroke-width="1" stroke-dasharray="3 2" />`
          : svg`<circle class="fi-sup" r=${r2(radio(c.lim.sup))} fill=${tonoDe(c.valor, maximo)} fill-opacity="0.38" stroke=${tonoDe(c.valor, maximo)} stroke-width="0.9" /><circle r=${r2(radio(c.lim.inf))} fill=${tonoDe(c.valor, maximo)} />`}
        <circle r=${r2(Math.max(R * 0.55, sinDato ? R : radio(c.lim.sup)))} fill="none" stroke="none" pointer-events="all" />
      </g>`;
      if (g) globoEn(nodo, g, {...(c.d ?? {}), _nombre: nom, _variable: c.v.texto, _sinDato: sinDato, _inf: c.lim.inf, _sup: c.lim.sup});
      marcas.push(nodo);
      return nodo;
    });
    const lineas = renglones(nom, cw - 6, tamNombre);
    const yNombre = d0 + R + 8 + tamNombre;
    return svg`<g class="fi-flor" transform=${`translate(${r2(cx)},${r2(cy)})`} style=${`--i:${n}`}>
      <g aria-hidden="true">${fondo}${radios}</g>
      ${petalos}
      <circle r="1.6" fill=${P.tinta2} aria-hidden="true" />
      <text text-anchor="middle" font-size=${tamNombre} font-weight="600" fill=${P.tinta} aria-hidden="true">${lineas.map((l, j) => svg`<tspan x="0" y=${r2(yNombre + j * (tamNombre + 2))}>${l}</tspan>`)}</text>
      ${vacia ? svg`<text x="0" y=${r2(yNombre + lineas.length * (tamNombre + 2))} text-anchor="middle" font-size="11" fill=${P.tinta3} aria-hidden="true">${SIN_DATO}</text>` : ""}
    </g>`;
  };
  const resumen = claves.map((k) => nombre(porUnidad.get(k)[0])).join(", ");
  const rejilla = svg`<svg class="flor-intervalo" width=${ancho} height=${r2(H)} viewBox="0 0 ${ancho} ${r2(H)}" role="group"
    aria-label=${`${claves.length} flores, una por unidad, en este orden: ${resumen}. Cada flor tiene un círculo por medida (${variables.map((v) => v.texto).join(", ")}). Use las flechas para recorrer los círculos.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">${claves.map(unaFlor)}</svg>`;
  recorrido(marcas);

  // ---------------------------------------------------- leyenda dibujada
  // Una flor grande con la referencia (el país) y sus cifras escritas junto a
  // cada círculo, el nombre de cada medida en su lugar y, al lado, cómo se
  // lee cada capa y la escala de tamaños (25, 50, 75 y 100 %).
  const dL = 40, RL = dL * PROPORCION_R;
  const radioL = (v) => RL * Math.sqrt(Math.max(0, Math.min(maximo, v)) / maximo);
  const refFilas = referencia ?? [];
  const textoCelda = variables.map((v, i) => {
    const d = refFilas.find((x) => variable(x) === v.id) ?? null;
    const a = angulo(i) * RAD, c = Math.cos(a), s = Math.sin(a);
    const v0 = val(d), lim = limites(v0, d == null ? null : ee(d), maximo);
    return {v, i, d, a, c, s, x: dL * c, y: dL * s, valor: v0, lim};
  });
  const anclaDe = (c) => (c > 0.3 ? "start" : c < -0.3 ? "end" : "middle");
  const ext = dL + RL + 8;
  const anchoRotulo = Math.max(...variables.map((v) => anchoTexto(v.corto ?? v.texto, TIPO.valor, 600)), 60);
  const WL = 2 * (ext + anchoRotulo + 6), HL = 2 * (ext + 30);
  const florLeyenda = svg`<svg class="fi-leyenda-flor" width=${r2(WL)} height=${r2(HL)} viewBox=${`${r2(-WL / 2)} ${r2(-HL / 2)} ${r2(WL)} ${r2(HL)}`} role="img"
    aria-label=${`Cómo se lee cada flor, con ${textoReferencia}: ${textoCelda.map((t) => `${t.v.texto} ${t.valor == null ? SIN_DATO : formato(t.valor)}`).join("; ")}.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    ${textoCelda.map((t) => svg`<circle cx=${r2(t.x)} cy=${r2(t.y)} r=${r2(RL)} fill=${P.rejilla} />`)}
    ${textoCelda.map((t) => svg`<line x1="0" y1="0" x2=${r2(t.x)} y2=${r2(t.y)} stroke=${P.regla} stroke-width="0.9" />`)}
    ${textoCelda.map((t) => (t.valor == null
      ? svg`<circle cx=${r2(t.x)} cy=${r2(t.y)} r=${r2(RL * 0.92)} fill="none" stroke=${P.bordeFuerte} stroke-dasharray="3 2" />`
      : svg`<circle cx=${r2(t.x)} cy=${r2(t.y)} r=${r2(radioL(t.lim.sup))} fill=${tonoDe(t.valor, maximo)} fill-opacity="0.38" stroke=${tonoDe(t.valor, maximo)} stroke-width="0.9" /><circle cx=${r2(t.x)} cy=${r2(t.y)} r=${r2(radioL(t.lim.inf))} fill=${tonoDe(t.valor, maximo)} />`))}
    <circle r="2" fill=${P.tinta2} />
    ${textoCelda.map((t) => {
      const ancla = anclaDe(t.c), x = ext * t.c, y = ext * t.s + (t.s > 0.5 ? 10 : t.s < -0.5 ? -14 : -4);
      return svg`<text x=${r2(x)} y=${r2(y)} text-anchor=${ancla} font-size=${TIPO.valor} fill=${P.tinta}>
        <tspan x=${r2(x)} font-weight="700">${t.v.corto ?? t.v.texto}</tspan><tspan x=${r2(x)} dy="15" fill=${P.tinta2}>${t.valor == null ? SIN_DATO : formato(t.valor)}</tspan></text>`;
    })}
  </svg>`;
  // Escala de tamaños: cuatro círculos en fila (25, 50, 75 y 100 %) sobre su
  // gris, con la cifra debajo.
  const pasos = [25, 50, 75, 100].map((p) => (p / 100) * maximo);
  const RE = 16, sep = 2 * RE + 14;
  const escala = svg`<svg class="fi-escala" width=${pasos.length * sep} height=${2 * RE + 20} viewBox=${`0 0 ${pasos.length * sep} ${2 * RE + 20}`} role="img" aria-label=${`Tamaño del círculo: el área crece con el valor; el círculo gris completo es ${textoMaximo}.`}>
    ${pasos.map((p, j) => {
      const cx = j * sep + sep / 2;
      return svg`<g><circle cx=${cx} cy=${RE + 1} r=${RE} fill=${P.rejilla} /><circle cx=${cx} cy=${RE + 1} r=${r2(RE * Math.sqrt(p / maximo))} fill=${tonoDe(p, maximo)} />
        <text x=${cx} y=${2 * RE + 16} text-anchor="middle" font-size="11.5" fill=${P.tinta2}>${formato(p).replace(/\.0 %$/, " %")}</text></g>`;
    })}
  </svg>`;
  // Color: la misma rampa, de 0 a `maximo`.
  const rampa = {dominio: [0, maximo], interpolar: (t) => rampaTema().interpolar(0.3 + 0.7 * t)};
  const leyendaColor = leyendaContinua(rampa, {titulo: "Color: el mismo valor", ancho: 160, sinDato: false, marcas: [0, maximo / 2, maximo]});
  const muestra = (cuerpo) => svg`<svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true">${cuerpo}</svg>`;
  const claves2 = html`<ul class="fi-claves">
    <li>${muestra(svg`<circle r="10" fill=${P.rejilla} />`)}<span>Gris: ${textoMaximo.replace(" ", " ")}, el máximo posible</span></li>
    <li>${muestra(svg`<circle r="9.5" fill=${tonoDe(70, maximo)} fill-opacity="0.38" stroke=${tonoDe(70, maximo)} stroke-width="0.9" /><circle r="6" fill=${tonoDe(70, maximo)} />`)}<span>Círculo macizo: límite inferior del intervalo de 95 %. Anillo claro: límite superior</span></li>
    <li>${muestra(svg`<circle r="9" fill="none" stroke=${P.bordeFuerte} stroke-dasharray="3 2" />`)}<span>${SIN_DATO}: la muestra no alcanza</span></li>
  </ul>`;
  const leyenda = html`<div class="fi-leyenda">
    <div class="fi-leyenda-flor-caja"><p class="fi-leyenda-titulo">Cómo se lee cada flor: ${textoReferencia}</p>${florLeyenda}</div>
    <div class="fi-leyenda-texto">${claves2}<div class="fi-escala-caja"><p class="fi-leyenda-titulo">Tamaño: el área crece con el valor</p>${escala}</div>${leyendaColor}</div>
  </div>`;
  const nodo = html`<div class="forma fi-forma">${leyenda}${rejilla}</div>`;
  nodo.orden = claves;
  return nodo;
}
