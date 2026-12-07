// formas/voronoi-silueta.js
// ¿Cuánto pesa cada parte dentro de su grupo, y cada grupo dentro del total,
// cuando hay decenas de partes de tamaños muy distintos? Un treemap de
// Voronoi ponderado y jerárquico recortado a una silueta (el contorno de
// México): la silueta se parte primero en regiones, una por grupo, y cada
// región en celdas, una por elemento. El ÁREA de cada celda es proporcional a
// su valor, con la misma escala en toda la figura (la leyenda trae un cuadro
// de referencia). El color solo marca los grupos destacados; el resto queda
// neutro. Las celdas grandes llevan su nombre y su cifra; las demás, globo.
// Técnica de Nadieh Bremer, «Searching for Birds» (Google Trends y The Data
// Desk, 2025-2026: las aves en sus familias dentro de un huevo) y «Highly
// Hazardous Pesticides» (Unearthed y Greenpeace, 2020: plaguicidas en sus
// cultivos, con color solo en los peligrosos y gris en el resto).
// Cómo se calcula: un diagrama de potencia (Voronoi con pesos) que se ajusta
// por iteraciones, moviendo cada sitio al centroide de su celda y cambiando
// su peso hasta que el área de la celda coincide con su valor (Nocaj y
// Brandes, 2012). `npm:d3-voronoi-treemap` hace lo mismo, pero solo recorta
// a un polígono CONVEXO y el contorno de México no lo es: aquí cada celda es
// la intersección de semiplanos con el contorno, que admite siluetas
// cóncavas, y se dibuja como celda convexa recortada con clip-path. La
// semilla es fija: el acomodo no cambia entre recargas.
// La posición NO es un mapa: cada grupo arranca cerca de un ancla (el lugar
// donde más se habla, si se da), pero el acomodo final lo decide el tamaño.
// No: para comparar valores parecidos (barras), para menos de diez elementos
// (treemap), cuando la posición geográfica importa (mapa), ni para partes que
// no suman un total.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P, tintaSobre} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero, numero, SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

// ---------------------------------------------------------------- geometría
// Generador con semilla (mulberry32): mismo acomodo en cada recarga.
function azar(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Recorte de Sutherland-Hodgman contra el semiplano a·x + b·y <= c. El
// polígono puede ser cóncavo: el área y el centroide del resultado son
// exactos (los «puentes» que deja sobre la recta tienen área cero), por eso
// sirve para el cálculo; para dibujar se usa la celda convexa con clip-path.
function semiplano(poli, a, b, c) {
  const n = poli.length, salida = [];
  if (!n) return salida;
  for (let i = 0; i < n; i++) {
    const p = poli[i], q = poli[(i + 1) % n];
    const fp = a * p[0] + b * p[1] - c, fq = a * q[0] + b * q[1] - c;
    if (fp <= 0) salida.push(p);
    if ((fp <= 0) !== (fq <= 0)) {
      const t = fp / (fp - fq);
      salida.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  }
  return salida;
}
// Celdas de potencia de los sitios dentro de `dominio`.
function celdas(sitios, pesos, dominio) {
  return sitios.map((s, i) => {
    let poli = dominio;
    for (let j = 0; j < sitios.length && poli.length >= 3; j++) {
      if (j === i) continue;
      const t = sitios[j];
      poli = semiplano(poli, 2 * (t[0] - s[0]), 2 * (t[1] - s[1]), t[0] ** 2 + t[1] ** 2 - s[0] ** 2 - s[1] ** 2 - pesos[j] + pesos[i]);
    }
    return poli.length >= 3 ? poli : [];
  });
}
const area = (poli) => (poli.length >= 3 ? Math.abs(d3.polygonArea(poli)) : 0);
const caja = (poli) => {
  const xs = poli.map((p) => p[0]), ys = poli.map((p) => p[1]);
  return [d3.min(xs), d3.min(ys), d3.max(xs), d3.max(ys)];
};
// Un punto al azar dentro del polígono (con la semilla).
function puntoDentro(poli, rnd) {
  const [x0, y0, x1, y1] = caja(poli);
  for (let k = 0; k < 400; k++) {
    const p = [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0)];
    if (d3.polygonContains(poli, p)) return p;
  }
  const c = d3.polygonCentroid(poli);
  return [c[0] + (rnd() - 0.5), c[1] + (rnd() - 0.5)];
}
// Largo de la parte de un segmento que cae dentro del dominio: el recorte
// cóncavo une piezas separadas con lados que cruzan por fuera («puentes»).
function largoDentro(p, q, dominio) {
  const ts = [0, 1], dx = q[0] - p[0], dy = q[1] - p[1];
  for (let k = 0, n = dominio.length; k < n; k++) {
    const a = dominio[k], b = dominio[(k + 1) % n];
    const ex = b[0] - a[0], ey = b[1] - a[1], den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den, u = ((a[0] - p[0]) * dy - (a[1] - p[1]) * dx) / den;
    if (t > 0 && t < 1 && u >= 0 && u <= 1) ts.push(t);
  }
  ts.sort((x, y) => x - y);
  let total = 0;
  for (let k = 0; k + 1 < ts.length; k++) {
    const tm = (ts[k] + ts[k + 1]) / 2;
    if (ts[k + 1] - ts[k] > 1e-9 && d3.polygonContains(dominio, [p[0] + tm * dx, p[1] + tm * dy])) total += (ts[k + 1] - ts[k]);
  }
  return total * Math.hypot(dx, dy);
}
// Lados de cada celda: cuánto borde comparte con cada vecino (para el paso de
// Newton). Un lado pertenece al vecino j si su punto medio está sobre la
// recta que separa a i de j; cuenta solo la parte que cae dentro del dominio.
function lados(sitios, pesos, cs, dominio) {
  return cs.map((poli, i) => {
    const s = sitios[i], l = new Map();
    for (let k = 0, n = poli.length; k < n; k++) {
      const p = poli[k], q = poli[(k + 1) % n];
      if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9) continue;
      const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      for (let j = 0; j < sitios.length; j++) {
        if (j === i) continue;
        const t = sitios[j], a = 2 * (t[0] - s[0]), b = 2 * (t[1] - s[1]);
        const c = t[0] ** 2 + t[1] ** 2 - s[0] ** 2 - s[1] ** 2 - pesos[j] + pesos[i];
        if (Math.abs(a * mx + b * my - c) / Math.hypot(a, b) < 1e-6) {
          const largo = largoDentro(p, q, dominio);
          if (largo > 0) l.set(j, (l.get(j) ?? 0) + largo);
          break;
        }
      }
    }
    return l;
  });
}
// Sistema lineal pequeño (eliminación con pivote parcial).
function resolver(M, b) {
  const n = b.length, A = M.map((f, i) => [...f, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    if (Math.abs(A[c][c]) < 1e-300) continue;
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      if (f) for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let v = A[r][n];
    for (let k = r + 1; k < n; k++) v -= A[r][k] * x[k];
    x[r] = Math.abs(A[r][r]) < 1e-300 ? 0 : v / A[r][r];
  }
  return x;
}
// Con los sitios fijos, los pesos que dan a cada celda su área objetivo:
// Newton amortiguado (Kitagawa, Mérigot y Thibert, 2019). Parte de pesos
// cero (Voronoi simple: toda celda con su sitio dentro tiene área) y en
// cada paso exige que ninguna celda se vacíe y que el error baje.
function pesosExactos(dominio, sitios, objetivo, {pasos = 40, tolerancia = 2e-3} = {}) {
  const n = sitios.length;
  let pesos = new Array(n).fill(0);
  let cs = celdas(sitios, pesos, dominio), areas = cs.map(area);
  const eps = 0.5 * Math.min(d3.min(areas), d3.min(objetivo));
  // Error relativo: las celdas chicas cuentan igual que las grandes.
  const norma = (as) => Math.hypot(...as.map((a, i) => (a - objetivo[i]) / Math.sqrt(objetivo[i])));
  for (let k = 0; k < pasos; k++) {
    if (areas.every((a, i) => Math.abs(a - objetivo[i]) <= tolerancia * objetivo[i])) break;
    const L = lados(sitios, pesos, cs, dominio);
    const H = sitios.map(() => new Array(n).fill(0));
    L.forEach((l, i) => l.forEach((largo, j) => {
      const d = Math.hypot(sitios[j][0] - sitios[i][0], sitios[j][1] - sitios[i][1]);
      const h = largo / (2 * d);
      H[i][j] -= h; H[i][i] += h;
    }));
    // El sistema es singular (sumar una constante a todos los pesos no cambia
    // nada): una pizca en la diagonal lo fija.
    const traza = d3.max(H.map((f, i) => f[i])) || 1;
    H.forEach((f, i) => { f[i] += traza * 1e-9; });
    // Sin el componente constante (no cambia nada y hace crecer los pesos
    // hasta perder precisión).
    const crudo = resolver(H, objetivo.map((t, i) => t - areas[i]));
    const media = d3.mean(crudo);
    const delta = crudo.map((x) => x - media);
    const antes = norma(areas);
    let alfa = 1, aceptado = false;
    while (alfa > 1 / 512) {
      const p2 = pesos.map((w, i) => w + alfa * delta[i]);
      const c2 = celdas(sitios, p2, dominio), a2 = c2.map(area);
      if (d3.min(a2) >= eps && norma(a2) <= (1 - alfa / 2) * antes) { pesos = p2; cs = c2; areas = a2; aceptado = true; break; }
      alfa /= 2;
    }
    if (!aceptado) break;
  }
  return {pesos, cs, areas};
}
// Mapa de Voronoi con pesos: reparte `dominio` en celdas con área
// proporcional a `fracciones` (suman 1). Alterna dos pasos: con los sitios
// fijos, los pesos exactos; luego cada sitio va al centroide de su celda,
// para que las celdas queden redondeadas y no en tiras. Con `tiron` (0 a 1)
// el sitio vuelve esa fracción hacia su punto de inicio: la región se queda
// cerca de su ancla. Devuelve sitios, pesos y el error (suma de
// |área − objetivo| sobre dos veces el área del dominio).
function mapaPotencia(dominio, fracciones, inicio, rnd, {rondas = 10, tiron = 0} = {}) {
  const n = fracciones.length, A = area(dominio);
  if (n === 1) return {sitios: [d3.polygonCentroid(dominio)], pesos: [0], error: 0};
  const objetivo = fracciones.map((f) => f * A);
  // Todo sitio dentro del dominio y sin repetir.
  const origen = inicio.map((p) => (d3.polygonContains(dominio, p) ? [...p] : puntoDentro(dominio, rnd)));
  let sitios = origen.map((p) => [...p]);
  let r = null;
  for (let k = 0; k <= rondas; k++) {
    r = pesosExactos(dominio, sitios, objetivo, {pasos: k === rondas ? 60 : 12});
    if (k === rondas) break;
    sitios = sitios.map((s, i) => {
      if (r.areas[i] <= 0) return s;
      const m = d3.polygonCentroid(r.cs[i]);
      const c = [m[0] + tiron * (origen[i][0] - m[0]), m[1] + tiron * (origen[i][1] - m[1])];
      if (d3.polygonContains(dominio, c)) return c;
      return polo(r.cs[i]) ? [polo(r.cs[i]).x, polo(r.cs[i]).y] : s;
    });
  }
  const error = d3.sum(r.areas, (a, i) => Math.abs(a - objetivo[i])) / (2 * A);
  return {sitios, pesos: r.pesos, error, relativo: d3.max(r.areas, (a, i) => Math.abs(a / objetivo[i] - 1))};
}
// Polo de inaccesibilidad aproximado: el punto del polígono más alejado de su
// borde (rejilla y dos refinamientos). Ahí cabe el rótulo más grande.
function distanciaBorde(poli, x, y) {
  let d = Infinity;
  for (let i = 0, n = poli.length; i < n; i++) {
    const [ax, ay] = poli[i], [bx, by] = poli[(i + 1) % n];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    const t = l2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2)) : 0;
    d = Math.min(d, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return d;
}
function polo(poli, {evitar = [], alto = 0, anchoT = 0} = {}) {
  if (poli.length < 3) return null;
  const [x0, y0, x1, y1] = caja(poli);
  const choca = (x, y) => evitar.some((b) => Math.abs(x - b.x) < (anchoT + b.w) / 2 + 2 && Math.abs(y - b.y) < (alto + b.h) / 2 + 2);
  let mejor = null, paso = Math.max(x1 - x0, y1 - y0) / 14;
  const probar = (x, y) => {
    if (!d3.polygonContains(poli, [x, y]) || choca(x, y)) return;
    const d = distanciaBorde(poli, x, y);
    if (!mejor || d > mejor.d) mejor = {x, y, d};
  };
  for (let x = x0 + paso / 2; x < x1; x += paso) for (let y = y0 + paso / 2; y < y1; y += paso) probar(x, y);
  for (let r = 0; r < 2 && mejor; r++) {
    const c = mejor; paso /= 3;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) probar(c.x + i * paso, c.y + j * paso);
  }
  return mejor;
}
const ruta = (poli) => (poli.length >= 3 ? "M" + poli.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("L") + "Z" : "");

// Cifra corta para dentro de la celda: «1.6 millones», «589 mil», «702».
export const corto = (v) => (v == null ? SIN_DATO : v >= 1e6 ? `${numero(v / 1e6, 1)} millones` : v >= 1e4 ? `${entero(v / 1e3)} mil` : entero(v));

// Acomodo memorizado: los filtros de color y de rótulos no lo recalculan.
const memoria = new Map();
function acomodo(clave, calcular) {
  if (!memoria.has(clave)) {
    if (memoria.size > 24) memoria.delete(memoria.keys().next().value);
    memoria.set(clave, calcular());
  }
  return memoria.get(clave);
}

let serie = 0;

// datos: una fila por elemento. grupo(d), elemento(d), valor(d) (null o 0 =
// sin dato). silueta: Feature de GeoJSON (Polygon o MultiPolygon; se usa su
// anillo exterior mayor). proyeccion: d3.geoProjection (por omisión, cónica
// conforme de México). anclas: {grupo: [lon, lat]} donde arranca cada grupo;
// anclasElemento: lo mismo para los elementos (opcional).
// color(grupo): color del grupo destacado o null (neutro). rotularDesde: valor
// mínimo para escribir nombre y cifra dentro de la celda (si cabe).
// formatoCorto(v): cifra dentro de la celda. referencia: valor del cuadro de
// la leyenda. nombreGrupo(g): rótulo del grupo. unidad: «hablantes».
// tiron: cuánto se queda cada grupo cerca de su ancla (0 = donde lo lleve el
// tamaño; 1 = en el ancla, con celdas menos redondas).
export function voronoiSilueta(datos, {ancho, grupo, elemento, valor, silueta, proyeccion = null, anclas = {}, anclasElemento = {}, color = () => null,
  rotularDesde = Infinity, formatoCorto = corto, referencia = 100000, textoReferencia = null, nombreGrupo = (g) => g,
  unidad = "personas", textoNeutro = "Resto de los grupos", semilla = 20261207, tiron = 0.85, globo: g}) {
  const conValor = datos.filter((d) => valor(d) != null && +valor(d) > 0);
  const sinValor = datos.filter((d) => !(valor(d) != null && +valor(d) > 0));
  if (!conValor.length || !silueta) return vacio();
  // Tope de 980 px, como los mapas: la silueta cabe en una pantalla.
  const W = Math.max(300, Math.min(980, Math.round(ancho)));
  // En pantalla angosta, más mar arriba y abajo para los rótulos de fuera.
  const H = Math.round(W * (W < 560 ? 0.74 : 0.64));
  const pad = Math.round(Math.max(10, W * 0.02));
  const proy = (proyeccion ?? d3.geoConicConformal().parallels([17.5, 29.5]).rotate([102, 0])).fitExtent([[pad, pad], [W - pad, H - pad]], silueta);
  const total = d3.sum(conValor, (d) => +valor(d));
  const grupos = d3.rollups(conValor, (f) => d3.sum(f, (d) => +valor(d)), grupo).sort((a, b) => b[1] - a[1]);
  const clave = `${W}|${semilla}|${tiron}|${JSON.stringify(anclas)}|${JSON.stringify(anclasElemento)}|${conValor.map((d) => `${grupo(d)}:${elemento(d)}:${valor(d)}`).join(";")}`;

  const L = acomodo(clave, () => {
    const rnd = azar(semilla);
    // Anillo exterior mayor, proyectado. Las islas no entran en el reparto.
    const anillos = silueta.geometry.type === "Polygon" ? [silueta.geometry.coordinates[0]] : silueta.geometry.coordinates.map((p) => p[0]);
    const contorno = anillos.map((a) => a.map((c) => proy(c))).sort((a, b) => area(b) - area(a))[0];
    const A = area(contorno);
    // Nivel 1: los grupos en la silueta.
    const anclasDadas = grupos.some(([nombre]) => anclas[nombre]);
    const inicio1 = grupos.map(([nombre]) => (anclas[nombre] ? proy(anclas[nombre]) : puntoDentro(contorno, rnd)).map((v) => v + (rnd() - 0.5) * 2));
    const m1 = mapaPotencia(contorno, grupos.map(([, v]) => v / total), inicio1, rnd, {tiron: anclasDadas ? tiron : 0});
    const regiones = celdas(m1.sitios, m1.pesos, contorno);
    const marco = [[-W, -H], [2 * W, -H], [2 * W, 2 * H], [-W, 2 * H]];
    const convexas = celdas(m1.sitios, m1.pesos, marco);
    // Nivel 2: los elementos de cada grupo en su región.
    const niveles = grupos.map(([nombre, suma], k) => {
      const filas = conValor.filter((d) => grupo(d) === nombre).sort((a, b) => valor(b) - valor(a));
      const region = regiones[k];
      if (region.length < 3) return {nombre, suma, region, convexa: convexas[k], hojas: filas.map((d) => ({d, poli: [], convexa: []})), error: 1};
      // Un elemento con ancla arranca en ella si cae dentro de la región de
      // su grupo; los demás, en un punto al azar (con la semilla).
      const inicio2 = filas.map((d) => {
        const a = anclasElemento[elemento(d)], p = a ? proy(a) : null;
        return p && d3.polygonContains(region, p) ? p.map((v) => v + (rnd() - 0.5)) : puntoDentro(region, rnd);
      });
      const conAncla = filas.some((d) => anclasElemento[elemento(d)]);
      const m2 = mapaPotencia(region, filas.map((d) => valor(d) / suma), inicio2, rnd, {tiron: conAncla ? tiron : 0});
      const polis = celdas(m2.sitios, m2.pesos, region);
      const cajaR = caja(region);
      const marcoR = [[cajaR[0] - 4, cajaR[1] - 4], [cajaR[2] + 4, cajaR[1] - 4], [cajaR[2] + 4, cajaR[3] + 4], [cajaR[0] - 4, cajaR[3] + 4]];
      // La celda convexa se ciñe a la caja de su parte visible: así su caja
      // (la que usan el puntero de las pruebas y el foco) es la de lo que se ve.
      const conv = celdas(m2.sitios, m2.pesos, marcoR).map((c, i) => {
        if (c.length < 3 || polis[i].length < 3) return c;
        const [a, b, e, f] = caja(polis[i]);
        return semiplano(semiplano(semiplano(semiplano(c, -1, 0, -(a - 1)), 1, 0, e + 1), 0, -1, -(b - 1)), 0, 1, f + 1);
      });
      return {nombre, suma, region, convexa: convexas[k], hojas: filas.map((d, i) => ({d, poli: polis[i], convexa: conv[i]})), error: m2.error};
    });
    return {contorno, A, error: m1.error, niveles};
  });

  const id = `vs-${++serie}`;
  const escala = L.A / total; // px² por unidad de valor
  const fondoDe = (nombre) => color(nombre) ?? P.apagado;
  const tintaDe = (nombre) => (color(nombre) ? tintaSobre(color(nombre)) : P.tinta);

  // Rótulos de elemento: nombre y cifra en el polo de la celda, si caben.
  const cajas = [];
  const rotulos = [];
  for (const nv of L.niveles) for (const h of nv.hojas) {
    const v = +valor(h.d);
    if (v < rotularDesde || h.poli.length < 3) continue;
    const p = polo(h.poli);
    if (!p) continue;
    const nombre = elemento(h.d), cifra = formatoCorto(v);
    // Del tamaño mayor al menor: el primero que cabe en el círculo libre.
    const tam = [14, 13, TIPO.valor, 11.5, 10.5].find((t) => {
      const w = Math.max(anchoTexto(nombre, t, 700), anchoTexto(cifra, t - 1.5));
      const alto = t * 2.35;
      return Math.hypot(w / 2, alto / 2) <= p.d * 1.04;
    });
    if (!tam) continue;
    const w = Math.max(anchoTexto(nombre, tam, 700), anchoTexto(cifra, tam - 1.5)), alto = tam * 2.35;
    cajas.push({x: p.x, y: p.y, w, h: alto});
    rotulos.push({x: p.x, y: p.y, nombre, cifra, tam, tinta: tintaDe(grupo(h.d)), regla: Math.min(26, w * 0.6)});
  }
  // Rótulos de grupo: dentro de la región, donde no tapen a los de elemento;
  // si no caben, fuera de la silueta con una guía.
  const rotulosGrupo = [], guias = [];
  // Caja fuera de la silueta: se prueba una rejilla de puntos de la caja
  // (con un margen), no solo las esquinas.
  const fuera = (b) => {
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) {
      const q = [b.x - b.w / 2 - 3 + (i / 6) * (b.w + 6), b.y - b.h / 2 - 3 + (j / 3) * (b.h + 6)];
      if (d3.polygonContains(L.contorno, q)) return false;
    }
    return true;
  };
  const libre = (b) => b.x - b.w / 2 >= 2 && b.x + b.w / 2 <= W - 2 && b.y - b.h / 2 >= 2 && b.y + b.h / 2 <= H - 2 &&
    cajas.every((o) => Math.abs(b.x - o.x) > (b.w + o.w) / 2 + 3 || Math.abs(b.y - o.y) > (b.h + o.h) / 2 + 3);
  for (const nv of L.niveles) {
    const texto = nombreGrupo(nv.nombre).toUpperCase();
    const tam = W < 560 ? 9.5 : 12;
    // Mayúsculas en negrita con espaciado: más anchas que el promedio.
    const w = texto.length * tam * 0.78, alto = tam * 1.3;
    const p = nv.region.length >= 3 ? polo(nv.region, {evitar: cajas, alto, anchoT: w}) : null;
    if (p && Math.hypot(w / 2, alto / 2) <= p.d * 1.15) {
      const b = {x: p.x, y: p.y, w, h: alto};
      cajas.push(b);
      rotulosGrupo.push({...b, texto, tam, dentro: true});
      continue;
    }
    // Fuera: se busca alrededor del centro de la región, de cerca a lejos.
    const c = nv.region.length >= 3 ? d3.polygonCentroid(nv.region) : null;
    if (!c) continue;
    const cifra = formatoCorto(nv.suma);
    const wf = Math.max(w, anchoTexto(cifra, tam - 1)) + 4, hf = tam * 2.4;
    let puesto = null;
    for (let r = 18; r < Math.max(W, H) * 0.5 && !puesto; r += 6) {
      for (let k = 0; k < 24 && !puesto; k++) {
        const a = (k / 24) * 2 * Math.PI;
        const b = {x: c[0] + r * Math.cos(a), y: c[1] + r * Math.sin(a), w: wf, h: hf};
        if (libre(b) && fuera(b)) puesto = b;
      }
    }
    if (!puesto) continue;
    cajas.push(puesto);
    rotulosGrupo.push({...puesto, texto, cifra, tam, dentro: false});
    // La guía llega al borde de la caja del rótulo más cercano al centro.
    const ex = Math.max(puesto.x - wf / 2, Math.min(c[0], puesto.x + wf / 2)), ey = Math.max(puesto.y - hf / 2, Math.min(c[1], puesto.y + hf / 2));
    // Un respiro de 3 px entre la guía y el texto.
    const lg = Math.hypot(ex - c[0], ey - c[1]) || 1;
    guias.push({x1: c[0], y1: c[1], x2: ex - (3 * (ex - c[0])) / lg, y2: ey - (3 * (ey - c[1])) / lg});
  }

  // Marcas.
  const realce = svg`<path class="vs-realce" fill="none" stroke=${P.tinta} stroke-width="2" pointer-events="none" d="" />`;
  const realceRecorte = svg`<g>${realce}</g>`;
  const marcas = [];
  // Una celda cuyo centro de caja cae dentro de ella (no en una bahía de una
  // celda cóncava) va primero en el DOM: el puntero que apunta al centro de
  // la primera marca la encuentra. El teclado recorre en el orden lógico
  // (grupo por grupo, de mayor a menor), que no depende del DOM.
  const centroDentro = (h) => { if (h.poli.length < 3) return false; const [a, b, e, f] = caja(h.poli); return d3.polygonContains(h.poli, [(a + e) / 2, (b + f) / 2]); };
  const primera = d3.greatest(L.niveles.flatMap((nv) => nv.hojas.filter(centroDentro)), (h) => +valor(h.d));
  const nodos = new Map();
  const capas = L.niveles.map((nv, k) => {
    const recorte = `${id}-g${k}`;
    const hojas = nv.hojas.map((h) => {
      if (h.convexa.length < 3) return "";
      const nodo = svg`<path class="vs-celda marca-viva" tabindex="-1" d=${ruta(h.convexa)} fill=${fondoDe(nv.nombre)} stroke=${P.fondo} stroke-width=${W < 560 ? 0.6 : 0.9} />`;
      const poner = () => { realce.setAttribute("d", ruta(h.convexa)); realceRecorte.setAttribute("clip-path", `url(#${recorte})`); };
      const quitar = () => realce.setAttribute("d", "");
      nodo.addEventListener("pointerenter", poner); nodo.addEventListener("focus", poner);
      nodo.addEventListener("pointerleave", quitar); nodo.addEventListener("blur", quitar);
      if (g) globoEn(nodo, g, {...h.d, _grupo: nv.nombre, _sumaGrupo: nv.suma, _total: total, _color: color(nv.nombre)});
      marcas.push(nodo);
      nodos.set(h, nodo);
      return nodo;
    });
    const orden = primera && nv.hojas.includes(primera) ? [nodos.get(primera), ...hojas.filter((x) => x !== nodos.get(primera))] : hojas;
    return {k, capa: svg`<g clip-path=${`url(#${recorte})`}>${orden}</g>`, tienePrimera: Boolean(primera && nv.hojas.includes(primera))};
  }).sort((a, b) => b.tienePrimera - a.tienePrimera).map((c) => c.capa);
  recorrido(marcas);

  const cuadro = Math.sqrt(referencia * escala);
  const destacados = L.niveles.filter((nv) => color(nv.nombre));
  const leyenda = html`<div class="vs-leyendas">
    <div class="leyenda-items">
      ${destacados.map((nv) => html`<span class="leyenda-item"><svg width="14" height="12" aria-hidden="true"><rect x="1" y="0" width="12" height="12" rx="2" fill=${color(nv.nombre)} /></svg><span>${nombreGrupo(nv.nombre)}</span></span>`)}
      ${destacados.length < L.niveles.length ? html`<span class="leyenda-item"><svg width="14" height="12" aria-hidden="true"><rect x="1" y="0" width="12" height="12" rx="2" fill=${P.apagado} /></svg><span>${textoNeutro}</span></span>` : ""}
    </div>
    <span class="vs-clave"><svg width=${Math.ceil(cuadro) + 2} height=${Math.ceil(cuadro) + 2} aria-hidden="true"><rect x="1" y="1" width=${cuadro} height=${cuadro} fill="none" stroke=${P.tinta2} stroke-width="1.2" stroke-dasharray="3 2" /></svg>
      <span>${textoReferencia ?? `Un cuadro de este tamaño = ${entero(referencia)} ${unidad}`}</span></span>
  </div>`;

  const grandes = [...conValor].sort((a, b) => valor(b) - valor(a)).slice(0, 5);
  const etiqueta = `Silueta partida en ${L.niveles.length} grupos y ${conValor.length} elementos; el área de cada celda es su número de ${unidad}. ` +
    `Destacados: ${destacados.map((nv) => nombreGrupo(nv.nombre)).join(", ") || "ninguno"}. Los mayores: ${grandes.map((d) => `${elemento(d)}, ${entero(valor(d))}`).join("; ")}.`;
  const dibujo = svg`<svg class="voronoi-silueta" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${etiqueta} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    <defs>
      <clipPath id=${`${id}-sil`}><path d=${ruta(L.contorno)} /></clipPath>
      ${L.niveles.map((nv, k) => svg`<clipPath id=${`${id}-g${k}`}><path d=${ruta(nv.region.length >= 3 ? nv.convexa : [])} /></clipPath>`)}
    </defs>
    <path class="vs-borde" d=${ruta(L.contorno)} fill=${P.fondo} stroke=${P.borde} stroke-width=${W < 560 ? 5 : 8} stroke-linejoin="round" aria-hidden="true" />
    <g clip-path=${`url(#${id}-sil)`}>
      ${capas}
      <g aria-hidden="true">${L.niveles.map((nv) => svg`<path d=${ruta(nv.region.length >= 3 ? nv.convexa : [])} fill="none" stroke=${P.fondo} stroke-width=${W < 560 ? 2.2 : 3.2} pointer-events="none" />`)}</g>
      ${realceRecorte}
    </g>
    <g aria-hidden="true" pointer-events="none">
      ${guias.map((l) => svg`<line x1=${l.x1} y1=${l.y1} x2=${l.x2} y2=${l.y2} stroke=${P.tinta2} stroke-width="0.9" />`)}
      ${guias.map((l) => svg`<circle cx=${l.x1} cy=${l.y1} r="2.2" fill=${P.tinta} stroke=${P.fondo} stroke-width="1" />`)}
      ${rotulos.map((r) => svg`<g>
        <text x=${r.x} y=${r.y - r.tam * 0.25} text-anchor="middle" font-size=${r.tam} font-weight="700" fill=${r.tinta}>${r.nombre}</text>
        <line x1=${r.x - r.regla / 2} x2=${r.x + r.regla / 2} y1=${r.y + r.tam * 0.12} y2=${r.y + r.tam * 0.12} stroke=${r.tinta} stroke-width="0.8" />
        <text x=${r.x} y=${r.y + r.tam * 1.05} text-anchor="middle" font-size=${r.tam - 1.5} fill=${r.tinta}>${r.cifra}</text>
      </g>`)}
      ${rotulosGrupo.map((r) => svg`<text x=${r.x} y=${r.dentro ? r.y + r.tam * 0.36 : r.y - r.tam * 0.2} text-anchor="middle" font-size=${r.tam} font-weight="800" letter-spacing="0.06em" fill=${P.tinta} stroke=${P.fondo} stroke-width="3" stroke-linejoin="round" paint-order="stroke">${r.texto}${r.dentro ? "" : svg`<tspan x=${r.x} dy=${r.tam * 1.15} font-weight="400" letter-spacing="0" font-size=${r.tam - 1}>${r.cifra}</tspan>`}</text>`)}
    </g>
  </svg>`;
  const notaSinDato = sinValor.length ? html`<p class="vs-sin-dato"><svg width="14" height="12" aria-hidden="true"><rect x="1" y="0" width="12" height="12" rx="2" fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-width="0.8" /></svg> ${SIN_DATO}: ${sinValor.map((d) => elemento(d)).join(", ")}.</p>` : "";
  const nodo = html`<div class="forma">${leyenda}${dibujo}${notaSinDato}</div>`;
  // Para pruebas: error de área de cada nivel (0.01 = 1 % del área mal repartida).
  nodo.ajuste = {grupos: L.error, elementos: d3.max(L.niveles, (nv) => nv.error)};
  nodo.celdas = L.niveles.flatMap((nv) => nv.hojas.map((h) => ({elemento: elemento(h.d), objetivo: +valor(h.d) * escala, area: area(h.poli)})));
  return nodo;
}
