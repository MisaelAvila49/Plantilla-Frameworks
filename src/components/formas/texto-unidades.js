// formas/texto-unidades.js
// ¿Cuántas unidades tiene cada elemento de una lista larga, de mayor a menor,
// y qué parte de cada uno es de una categoría? Cada elemento es una
// «palabra» de figuras (una figura = N unidades) que fluye como texto en
// renglones: su nombre va como primera «letra», en negritas, y sus figuras
// lo siguen sin separación; entre una palabra y la siguiente queda un
// espacio. Una palabra larga sigue en el renglón de abajo, como un texto
// que se parte. Las figuras de cada palabra van primero de la primera
// categoría y luego de la segunda (dos o tres colores como máximo). Lo que no
// llega a una figura entera se pinta como fracción de la figura, sobre su
// silueta gris; un elemento con menos de una figura queda como silueta casi
// vacía, pero se dibuja y se nombra. El elemento elegido lleva una banda
// detrás, como un texto resaltado.
// La cifra exacta va escrita junto al nombre de los elementos grandes, en el
// globo de cada parte y en la tabla; el renglón y la posición solo acomodan.
// Técnica de Axios Visuals (área que dirigía Lázaro Gamio), «Mass killings
// 2017» (Axios, 2017; reseñada en source.opennews.org/articles/
// visualizing-mass-shootings/): cada incidente es una palabra de figuras.
// No: cuando los elementos se comparan entre sí con precisión (barras), con
// más de tres categorías por palabra, cuando el total no cabe en unas
// 1,500 figuras (se sube N) ni cuando la lista no tiene un orden con sentido.
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero} from "../formato.js";
import {vacio, TIPO} from "./comun.js";
import {recorrido} from "./recorrido.js";
import {anchoTexto} from "./anotaciones.js";
import {FIGURAS} from "./rueda-isotipos.js";

const r2 = (v) => Math.round(v * 100) / 100;
let serie = 0;
// Ancho del texto medido con la letra del sitio (lienzo 2D); sin lienzo, la
// estimación por número de letras.
let lienzo2d = null;
function medir(texto, tam, peso) {
  try {
    lienzo2d ??= document.createElement("canvas").getContext("2d");
    const familia = getComputedStyle(document.documentElement).getPropertyValue("--sans-serif").trim() || "sans-serif";
    lienzo2d.font = `${peso} ${tam}px ${familia}`;
    return lienzo2d.measureText(String(texto)).width;
  } catch { return anchoTexto(texto, tam, peso); }
}

// datos: una fila por elemento, ya en el orden de lectura.
//   clave(d), nombre(d)
//   partes: [{id, texto, valor: (d) => número, color}] (una a tres), en el
//           orden en que se pintan dentro de la palabra
//   por: unidades que vale una figura (10,000)
//   destacado: clave del elemento con banda (o null)
//   cifraDesde: figuras a partir de las cuales se escribe la cifra junto al
//           nombre (por omisión, 10)
//   figura: "persona" | "casa" | (color) => svg en una caja de 1 × 1
//   textoFigura: «10,000 hablantes», para la leyenda
// El globo recibe la fila con `_parte` (el objeto de la parte), `_valor`
// (unidades de esa parte), `_total` (unidades del elemento) y `_figuras`.
export function textoUnidades(datos, {ancho, clave, nombre, partes, por, destacado = null, cifraDesde = 10, figura = "persona", textoFigura = null, globo: g}) {
  const total = (d) => partes.reduce((a, p) => a + Math.max(0, +p.valor(d) || 0), 0);
  const lista = datos.filter((d) => total(d) > 0);
  if (!lista.length) return vacio();
  const dibujar = typeof figura === "function" ? figura : FIGURAS[figura];
  const id = `tu-${++serie}`;

  // Medidas: alto de figura y avance por figura según el ancho.
  const angosto = ancho < 560;
  const alto = angosto ? 15 : 17;                 // alto de la figura
  const paso = r2(alto * 0.42);                    // avance horizontal por figura
  const tam = angosto ? 11.5 : TIPO.valor;         // letra del nombre
  const renglon = alto + (angosto ? 9 : 10);       // alto del renglón
  const espacio = angosto ? 9 : 12;                // entre palabras
  const W = ancho;

  // Acomodo en renglones, como texto: cada palabra es [nombre][figuras].
  let x = 0, fila = 0;
  const palabras = lista.map((d) => {
    const valores = partes.map((p) => Math.max(0, +p.valor(d) || 0) / por);
    const t = valores.reduce((a, b) => a + b, 0);
    const n = Math.max(1, Math.ceil(t - 1e-9));
    const cifra = t >= cifraDesde ? entero(total(d)) : "";
    const anchoNombre = medir(nombre(d), tam, 700) + (cifra ? medir(` ${cifra}`, tam - 1, 400) : 0) + 5;
    const anchoPalabra = anchoNombre + n * paso;
    // La palabra entera cabe en lo que queda del renglón; si no cabe pero sí
    // en un renglón completo, pasa abajo; si es más larga que un renglón,
    // empieza donde va y se parte (con al menos el nombre y cinco figuras).
    if (x > 0 && x + anchoPalabra > W && (anchoPalabra <= W || x + anchoNombre + 5 * paso > W)) { x = 0; fila++; }
    const inicio = {x, fila};
    const nombreEn = {x, fila};
    x += anchoNombre;
    const casillas = [];
    for (let k = 0; k < n; k++) {
      if (x + paso > W + 0.5) { x = 0; fila++; }
      casillas.push({k, x, fila});
      x += paso;
    }
    const fin = {x, fila};
    x += espacio;
    return {d, valores, t, n, cifra, anchoNombre, nombreEn, casillas, inicio, fin};
  });
  const filas = fila + 1;
  const H = filas * renglon + 4;
  const yBase = (f) => f * renglon + renglon - 4; // base de las figuras y del nombre

  // Pintura de una casilla: cuánto de [k, k+1) cubre cada parte. Si la
  // cubre una sola parte entera, color pleno; si no, degradado de cortes
  // duros (por figura, en el espacio de la figura) sobre la silueta gris.
  const defs = [];
  const colores = partes.map((p) => (typeof p.color === "function" ? p.color() : p.color));
  const pintar = (w, k) => {
    let a = 0;
    const tramos = [];
    w.valores.forEach((v, j) => {
      const de = Math.max(a, k), a2 = Math.min(a + v, k + 1);
      if (a2 > de) tramos.push({j, de: de - k, a: a2 - k});
      a += v;
    });
    const lleno = tramos.reduce((s, t) => s + (t.a - t.de), 0);
    if (tramos.length === 1 && lleno > 0.999) return {relleno: colores[tramos[0].j], parte: tramos[0].j, silueta: false};
    const gid = `${id}-${defs.length}`;
    const paradas = [];
    for (const t of tramos) {
      paradas.push(svg`<stop offset=${r2(t.de)} stop-color=${colores[t.j]} />`, svg`<stop offset=${r2(t.a)} stop-color=${colores[t.j]} />`);
    }
    if (lleno < 0.999) paradas.push(svg`<stop offset=${r2(lleno)} stop-color=${P.fondo} stop-opacity="0" />`, svg`<stop offset="1" stop-color=${P.fondo} stop-opacity="0" />`);
    // La figura ocupa de −0.17 a 0.17 en su caja: el degradado va de lado a lado.
    defs.push(svg`<linearGradient id=${gid} gradientUnits="userSpaceOnUse" x1="-0.17" x2="0.17" y1="0" y2="0">${paradas}</linearGradient>`);
    const mayor = tramos.length ? tramos.reduce((m, t) => (t.a - t.de > m.a - m.de ? t : m)).j : 0;
    return {relleno: `url(#${gid})`, parte: mayor, silueta: true};
  };

  const elegida = destacado == null ? null : palabras.find((w) => clave(w.d) === destacado) ?? null;
  // Banda: un rectángulo por renglón que ocupa la palabra elegida.
  const bandas = [];
  if (elegida) {
    for (let f = elegida.inicio.fila; f <= elegida.fin.fila; f++) {
      const x0 = f === elegida.inicio.fila ? elegida.inicio.x : 0;
      const x1 = f === elegida.fin.fila ? elegida.fin.x : W;
      bandas.push(svg`<rect x=${r2(x0 - 3)} y=${r2(f * renglon + 2)} width=${r2(Math.max(0, x1 - x0 + 5))} height=${r2(renglon - 2)} rx="3" fill=${P.tonoSuave} />`);
    }
  }

  const marcas = [];
  const nodosPalabra = palabras.map((w, i) => {
    const d = w.d;
    // Figuras agrupadas por la parte que más ocupa cada casilla: cada grupo
    // es una marca con su globo.
    const porParte = partes.map(() => []);
    // Zona sensible: un rectángulo invisible por renglón y parte, del alto
    // del renglón, para que el globo abra también entre dos figuras.
    const tramosParte = partes.map(() => new Map());
    for (const c of w.casillas) {
      const p = pintar(w, c.k);
      const t = tramosParte[p.parte].get(c.fila) ?? {x0: c.x, x1: c.x};
      t.x0 = Math.min(t.x0, c.x); t.x1 = Math.max(t.x1, c.x + paso);
      tramosParte[p.parte].set(c.fila, t);
      const cx = c.x + paso / 2, cy = yBase(c.fila) - alto / 2;
      const cuerpo = svg`<g transform=${`translate(${r2(cx)},${r2(cy)}) scale(${alto})`}>
        ${p.silueta ? dibujar(P.rejilla) : ""}${dibujar(p.relleno)}
      </g>`;
      porParte[p.parte].push(cuerpo);
    }
    const grupos = partes.map((p, j) => {
      if (!porParte[j].length && !(w.valores[j] > 0)) return null;
      const zonas = [...tramosParte[j]].map(([f, t]) => svg`<rect x=${r2(t.x0)} y=${r2(f * renglon + 1)} width=${r2(t.x1 - t.x0)} height=${renglon} fill="none" stroke="none" pointer-events="all" />`);
      const nodo = svg`<g class="marca-viva tu-parte" tabindex="-1">${zonas}${porParte[j]}</g>`;
      if (g) globoEn(nodo, g, {...d, _parte: p, _valor: Math.max(0, +p.valor(d) || 0), _total: total(d), _figuras: r2(w.t), _color: colores[j]});
      marcas.push(nodo);
      return nodo;
    }).filter(Boolean);
    const esta = elegida === w;
    const yN = yBase(w.nombreEn.fila) - 2;
    return svg`<g class=${`tu-palabra${esta ? " tu-elegida" : ""}`} style=${`--i:${i}`}>
      <text x=${r2(w.nombreEn.x)} y=${r2(yN)} font-size=${tam} fill=${P.tinta} aria-hidden="true"><tspan font-weight="700">${nombre(d)}</tspan>${w.cifra ? svg`<tspan font-size=${tam - 1} fill=${P.tinta2}> ${w.cifra}</tspan>` : ""}</text>
      ${grupos}
    </g>`;
  });
  recorrido(marcas, {inicial: Math.max(0, elegida ? marcas.findIndex((m) => m.closest?.(".tu-elegida")) : 0)});

  const totalFig = palabras.reduce((a, w) => a + w.t, 0);
  const resumen = palabras.slice(0, 12).map((w) => `${nombre(w.d)} ${entero(total(w.d))}`).join(", ");
  const lamina = svg`<svg class="texto-unidades" width=${W} height=${r2(H)} viewBox="0 0 ${W} ${r2(H)}" role="group"
    aria-label=${`${palabras.length} elementos de mayor a menor, cada uno con una figura por cada ${entero(por)}: ${resumen}${palabras.length > 12 ? " y los demás" : ""}. ${elegida ? `Resaltado: ${nombre(elegida.d)}. ` : ""}Use las flechas para recorrer las partes.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <defs>${defs}</defs>
    <g aria-hidden="true">${bandas}</g>
    ${nodosPalabra}
  </svg>`;
  // Leyenda: la equivalencia de una figura, los colores de las partes y la
  // fracción de figura.
  const muestra = (c, fraccion = 1) => {
    const gid = `${id}-ley-${fraccion}`;
    return svg`<svg width="14" height="20" viewBox="-0.3 -0.5 0.6 1" aria-hidden="true">
      ${fraccion < 1 ? svg`<defs><linearGradient id=${gid} gradientUnits="userSpaceOnUse" x1="-0.17" x2="0.17"><stop offset="0" stop-color=${c} /><stop offset=${fraccion} stop-color=${c} /><stop offset=${fraccion} stop-color=${P.fondo} stop-opacity="0" /></linearGradient></defs>${dibujar(P.rejilla)}${dibujar(`url(#${gid})`)}` : dibujar(c)}
    </svg>`;
  };
  const leyenda = html`<div class="tu-leyenda">
    <p class="tu-clave"><strong>${muestra(P.tinta2)} = ${textoFigura ?? entero(por)}</strong></p>
    <div class="leyenda-items">
      ${partes.map((p, j) => html`<span class="leyenda-item">${muestra(colores[j])}<span>${p.texto}</span></span>`)}
      <span class="leyenda-item">${muestra(colores[0], 0.4)}<span>Fracción de una figura</span></span>
      ${elegida ? html`<span class="leyenda-item"><i class="tu-banda-muestra"></i><span>Elegido: ${nombre(elegida.d)}</span></span>` : ""}
    </div>
  </div>`;
  const nodo = html`<div class="forma tu-forma">${leyenda}${lamina}</div>`;
  nodo.figuras = totalFig;
  return nodo;
}
