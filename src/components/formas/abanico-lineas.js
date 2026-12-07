// formas/abanico-lineas.js
// ¿Cuántos de cada 100 cumplen algo en cada lugar, y cómo se ordenan los
// lugares? Pequeños múltiplos, uno por unidad y ordenados por valor: un
// abanico de líneas finas que salen de un mismo vértice, UNA LÍNEA POR CADA `paso`
// (5 puntos porcentuales en la galería), con el mismo ángulo entre
// líneas en todas las unidades, así que el ángulo total del abanico también
// crece con el valor. El total de la escala (`tope`, 100 % por omisión)
// llena un cuarto de círculo, dibujado en gris como referencia con marcas en
// 25, 50 y 75 % (rotuladas en la leyenda). La cifra va escrita junto a la
// última línea y el nombre, debajo del vértice. El largo de las líneas no
// mide nada: todas son iguales; lo que mide es cuántas hay.
// Variante `espejo` (pág. 87 del atlas): dos abanicos que comparten el
// vértice, el grupo A hacia arriba y a la izquierda y el grupo B hacia arriba
// y a la derecha, cada uno con su color de identidad y su cifra.
// Técnica de las páginas 62 (agua para riego como parte del uso total), 53
// (consumo de agua embotellada), 87 (participación de las mujeres en la
// gestión del agua), 68 y 70 del Atlante geopolitico dell'acqua.
// No: para diferencias de uno o dos puntos entre lugares (se leen en la
// cifra, no en el abanico: lollipop o puntos), para proporciones muy chicas
// sin cambiar el `paso` (cinco líneas no se ven) ni para más de 40 unidades.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio, TIPO, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

const r1 = (v) => Math.round(v * 10) / 10;
const GRADO = Math.PI / 180;
// Las líneas salen de este radio y no del vértice: juntas en el vértice se
// funden en una mancha (con 100 líneas curvas de 0.45 px la figura ya no se
// reconocía como abanico; revisión del usuario, 7 de diciembre de 2026).
const DENTRO = 0.16;

// Las líneas de un abanico en UN solo trazo, rectas. `sentido` 1 barre del
// vertical hacia la derecha; −1, hacia la izquierda. Líneas k = 0…n, una en
// cada múltiplo de `delta` radianes (la k = 0 es el borde vertical).
function trazo(vx, vy, R, n, delta, sentido) {
  let d = "";
  for (let k = 0; k <= n; k++) {
    const t = Math.PI / 2 - sentido * k * delta;
    d += `M${r1(vx + DENTRO * R * Math.cos(t))},${r1(vy - DENTRO * R * Math.sin(t))}L${r1(vx + R * Math.cos(t))},${r1(vy - R * Math.sin(t))}`;
  }
  return d;
}
// Sector del vertical hasta el ángulo `a` (el valor exacto): fondo tenue.
function cuña(vx, vy, R, a, sentido) {
  const t = Math.PI / 2 - sentido * a;
  return `M${r1(vx)},${r1(vy)}L${r1(vx)},${r1(vy - R)}A${R},${R} 0 0 ${sentido > 0 ? 1 : 0} ${r1(vx + R * Math.cos(t))},${r1(vy - R * Math.sin(t))}Z`;
}
// Cuarto de círculo de referencia: los dos radios y el arco.
function cuarto(vx, vy, R, sentido) {
  const x1 = vx + sentido * R;
  return `M${r1(vx)},${r1(vy - R)}A${R},${R} 0 0 ${sentido > 0 ? 1 : 0} ${r1(x1)},${r1(vy)}`;
}
// Sector completo (zona de captura del puntero).
const sector = (vx, vy, R, sentido) => `M${r1(vx)},${r1(vy)}L${r1(vx)},${r1(vy - R)}A${R},${R} 0 0 ${sentido > 0 ? 1 : 0} ${r1(vx + sentido * R)},${r1(vy)}Z`;

// filas: una por unidad (y por grupo en el espejo).
//   unidad(d), nombre(d), valor(d) en la unidad de `tope` (porcentaje)
//   orden: claves de unidad en el orden en que se dibujan (la página ordena)
//   paso: cuánto vale cada línea; tope: el valor que llena el cuarto
//   referencias: marcas sobre el arco; formato(v): la cifra escrita
//   color: el de las líneas; destacar(clave): unidades con nombre en negrita
//   espejo: {grupo(d), grupos: [A, B], color(g)}
export function abanicoLineas(filas, {
  ancho, unidad, nombre, valor, orden, paso = 1, tope = 100, referencias = [25, 50, 75], formato, formatoReferencia = (v) => `${v} %`,
  color = P.serie, textoPaso = null, espejo = null, globo: g,
}) {
  if (!filas.length || !orden.length) return vacio();
  const porUnidad = d3.group(filas, unidad);
  const unidades = orden.filter((u) => porUnidad.has(u));
  if (!unidades.length) return vacio();
  const N = Math.round(tope / paso), delta = (Math.PI / 2) / N;
  // Líneas completas: las que caben enteras en el valor (la última, en el
  // múltiplo de `paso` inmediato inferior); el borde marca el valor exacto.
  const lineas = (v) => (v == null ? 0 : Math.max(0, Math.min(N, Math.floor(v / paso + 1e-9))));
  const anguloDe = (v) => Math.max(0, Math.min(1, v / tope)) * (Math.PI / 2);
  const tamCifra = TIPO.valor, tamNombre = TIPO.valor - 0.5;

  // Rejilla. Sencillo: el abanico a la derecha del vértice y la cifra junto a
  // él. Espejo: el vértice al centro y una cifra a cada lado.
  const columnas = espejo ? Math.max(2, Math.min(5, Math.floor(ancho / 230))) : Math.max(2, Math.min(7, Math.floor(ancho / 165)));
  const w = Math.floor(ancho / columnas);
  const margenCifra = 50;
  const R = Math.round(espejo ? Math.max(30, Math.min(88, (w - 2 * margenCifra) / 2)) : Math.max(36, Math.min(90, w - margenCifra - 18)));
  const arriba = 14, vy = arriba + R, alto = vy + 24;
  const vx = espejo ? w / 2 : Math.max(6, (w - R - margenCifra) / 2);

  const celda = (u, i) => {
    const propias = porUnidad.get(u);
    const nom = nombre(propias[0]);
    const lados = espejo ? espejo.grupos.map((gr, k) => ({gr, sentido: k ? 1 : -1, d: propias.find((d) => espejo.grupo(d) === gr), color: espejo.color(gr)}))
      : [{gr: null, sentido: 1, d: propias[0], color}];
    const marcas = lados.map(({gr, sentido, d, color: c}) => {
      const v = d ? valor(d) : null, n = lineas(v);
      const t = Math.PI / 2 - sentido * Math.max(v == null ? 0 : anguloDe(v), delta);
      // La cifra, junto a la punta de la última línea, del lado hacia donde
      // abre el abanico; recortada a la celda.
      const texto = v == null ? SIN_DATO : formato(v);
      const at = anchoTexto(texto, tamCifra, 700);
      const ux = Math.cos(t), uy = Math.sin(t);
      let x = vx + (R + 6) * ux, y = vy - (R + 6) * uy + 4;
      let ancla = sentido > 0 ? "start" : "end";
      if (Math.abs(ux) < 0.3) { ancla = "middle"; y = Math.max(11, y - 4); }
      const izq = ancla === "start" ? x : ancla === "end" ? x - at : x - at / 2;
      x += Math.max(0, 2 - izq) - Math.max(0, izq + at - (w - 2));
      y = Math.min(vy - 4, Math.max(11, y));
      const nodo = svg`<g class="marca-viva al-abanico" tabindex="0">
        <path d=${sector(vx, vy, R, sentido)} fill=${P.fondo} fill-opacity="0" stroke="none" />
        <path class="al-cuarto" d=${cuarto(vx, vy, R, sentido)} fill="none" stroke=${P.contexto} stroke-width="0.9" stroke-dasharray="2 2.5" />
        ${referencias.map((r) => { const a = Math.PI / 2 - sentido * (r / tope) * (Math.PI / 2); return svg`<line x1=${r1(vx + R * Math.cos(a))} y1=${r1(vy - R * Math.sin(a))} x2=${r1(vx + (R + 4) * Math.cos(a))} y2=${r1(vy - (R + 4) * Math.sin(a))} stroke=${P.regla} stroke-width="1" />`; })}
        ${v != null && v > 0 ? svg`<path d=${cuña(vx, vy, R, anguloDe(v), sentido)} fill=${c} fill-opacity="0.13" stroke="none" />
        <path d=${trazo(vx, vy, R, n, delta, sentido)} fill="none" stroke=${c} stroke-width="1.15" stroke-linecap="round" />
        <line x1=${r1(vx)} y1=${r1(vy)} x2=${r1(vx + R * Math.cos(Math.PI / 2 - sentido * anguloDe(v)))} y2=${r1(vy - R * Math.sin(Math.PI / 2 - sentido * anguloDe(v)))} stroke=${c} stroke-width="2.2" stroke-linecap="round" />` : ""}
        <text x=${r1(x)} y=${r1(y)} text-anchor=${ancla} font-size=${tamCifra} font-weight="700" fill=${v == null ? P.tinta2 : P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke">${texto}</text>
      </g>`;
      if (g) globoEn(nodo, g, {...(d ?? {}), _unidad: u, _nombre: nom, _grupo: gr, _valor: v, _lineas: n, _sinDato: v == null});
      return nodo;
    });
    const nodo = html`<div class="al-celda"><svg width=${w} height=${alto} viewBox="0 0 ${w} ${alto}" role="group" aria-label=${nom} style="max-width:100%;height:auto;overflow:visible;font-family:var(--sans-serif)">
      ${marcas}
      <circle cx=${r1(vx)} cy=${vy} r="2.2" fill=${P.tinta2} aria-hidden="true" />
      <text x=${r1(espejo ? vx : vx + R / 2)} y=${vy + 17} text-anchor="middle" font-size=${tamNombre} font-weight="700" fill=${P.tinta} aria-hidden="true">${nom}</text>
    </svg></div>`;
    nodo.querySelector("svg").style.setProperty("--i", i);
    marcas.forEach((m) => m.style.setProperty("--i", i));
    return nodo;
  };

  // Leyenda: un abanico de muestra al 100 % con las marcas rotuladas.
  const llave = (() => {
    const RL = 70, kx = espejo ? 104 : 14, ky = 84, sentidos = espejo ? [-1, 1] : [1];
    const anchoL = espejo ? 208 : 150;
    return svg`<svg class="al-llave" width=${anchoL} height="104" viewBox="0 0 ${anchoL} 104" role="img" aria-label=${`Cómo se lee: cada línea es ${textoPaso ?? `${paso} punto porcentual`}; el cuarto de círculo completo es ${formatoReferencia(tope)}. Marcas en ${referencias.map(formatoReferencia).join(", ")}.`} style="overflow:visible;font-family:var(--sans-serif)">
      ${sentidos.map((s) => svg`<g>
        <path d=${cuña(kx, ky, RL, Math.PI / 2, s)} fill=${P.contexto} fill-opacity="0.18" stroke="none" />
        <path d=${trazo(kx, ky, RL, N, delta, s)} fill="none" stroke=${P.contexto} stroke-width="1" />
        <path d=${cuarto(kx, ky, RL, s)} fill="none" stroke=${P.regla} stroke-width="0.9" stroke-dasharray="2 2.5" />
        ${[...referencias, tope].map((r) => { const a = Math.PI / 2 - s * (r / tope) * (Math.PI / 2); const ex = kx + (RL + 6) * Math.cos(a), ey = ky - (RL + 6) * Math.sin(a);
          return svg`<line x1=${r1(kx + RL * Math.cos(a))} y1=${r1(ky - RL * Math.sin(a))} x2=${r1(kx + (RL + 4) * Math.cos(a))} y2=${r1(ky - (RL + 4) * Math.sin(a))} stroke=${P.regla} stroke-width="1" />
            <text x=${r1(ex)} y=${r1(ey + 3)} text-anchor=${Math.abs(Math.cos(a)) < 0.3 ? "middle" : s > 0 ? "start" : "end"} font-size="10.5" fill=${P.tinta2}>${formatoReferencia(r)}</text>`; })}
      </g>`)}
      <circle cx=${kx} cy=${ky} r="2.2" fill=${P.tinta2} />
    </svg>`;
  })();
  const items = espejo ? espejo.grupos.map((gr, k) => ({tipo: "linea", color: espejo.color(gr), texto: `${gr}, hacia la ${k ? "derecha" : "izquierda"}`})) : [];
  const texto = html`<div class="al-leyenda-texto">
    <span class="leyenda-item">Cada línea suma ${textoPaso ?? `${paso} puntos porcentuales`} y el borde grueso marca la cifra exacta; el cuarto de círculo completo es ${formatoReferencia(tope)}.</span>
    ${items.length ? leyendaItems(items) : ""}
  </div>`;
  return html`<div class="forma al-forma"><div class="al-leyendas">${llave}${texto}</div>
    <div class="al-rejilla" style=${`--al-columnas:${columnas}`}>${unidades.map(celda)}</div></div>`;
}
