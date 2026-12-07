// formas/diagrama-causal.js
// ¿Qué lleva a qué? Un diagrama de causas y consecuencias: nodos de texto en
// cajas sin borde pesado, unidos por flechas curvas de muchos a muchos. Los
// nodos van por capas, de izquierda a derecha (lo que causa, a la izquierda;
// lo que resulta, a la derecha), y los antecedentes (lo que ya existía o
// acompaña) van en un segundo color con su rótulo. Al pasar el cursor o
// enfocar un nodo se resaltan todas sus causas (hacia atrás) y todas sus
// consecuencias (hacia adelante); el resto se atenúa. La página puede dejar
// una cadena resaltada con un filtro.
// El acomodo se CALCULA, no se dibuja a mano, para que la forma acepte
// cualquier diagrama con la entrada {nodos: [{id, texto, capa, tipo}],
// aristas: [{de, a, tipo}]}: capas por el camino más largo si no se dan,
// nodos falsos en las aristas que saltan capas, orden dentro de cada capa
// por baricentro (menos cruces) y posición por regresión isotónica hacia el
// promedio de sus vecinos (método de Sugiyama). En una pantalla angosta las
// capas van de arriba abajo y una capa con muchos nodos se parte en renglones.
// No lleva cifras: la tabla lista los nodos y sus relaciones.
// Técnica de Lázaro Gamio y Peter S. Goodman, «How the Supply Chain Crisis
// Unfolded» (The New York Times, diciembre de 2021): causas y consecuencias
// en texto con flechas curvas y los factores previos en otro color.
// No: cuando las relaciones tienen magnitud (sankey o red con grosor), con
// más de unos 30 nodos (la maraña no se lee), con ciclos (se rompen al
// acomodar) ni para una secuencia sin ramas (lista numerada).
import {html, svg} from "npm:htl";
import * as d3 from "npm:d3";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {vacio, TIPO} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

const r1 = (v) => Math.round(v * 10) / 10;

// Parte un texto en renglones de `ancho` px como máximo.
function partir(texto, ancho, tam, peso) {
  const palabras = String(texto ?? "").split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = "";
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (!actual || anchoTexto(prueba, tam, peso) <= ancho) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  if (actual) lineas.push(actual);
  return lineas;
}

// Causas (hacia atrás) y consecuencias (hacia adelante) de un nodo.
export function cadena(aristas, id) {
  const antes = new Set(), despues = new Set();
  const recorrer = (inicio, conjunto, de, a) => {
    const pila = [inicio];
    while (pila.length) {
      const x = pila.pop();
      for (const e of aristas) if (e[de] === x && !conjunto.has(e[a])) { conjunto.add(e[a]); pila.push(e[a]); }
    }
  };
  recorrer(id, antes, "a", "de");
  recorrer(id, despues, "de", "a");
  return {antes, despues};
}

// Capa de cada nodo: la que trae, o el camino más largo desde un origen.
function capas(nodos, aristas) {
  const capa = new Map(nodos.filter((n) => n.capa != null).map((n) => [n.id, +n.capa]));
  if (capa.size === nodos.length) return capa;
  const entradas = d3.group(aristas, (e) => e.a);
  const visita = new Set();
  const calc = (id) => {
    if (capa.has(id)) return capa.get(id);
    if (visita.has(id)) return 0; // ciclo: se rompe aquí
    visita.add(id);
    const c = Math.max(-1, ...(entradas.get(id) ?? []).map((e) => calc(e.de))) + 1;
    capa.set(id, c);
    return c;
  };
  nodos.forEach((n) => calc(n.id));
  return capa;
}

// Regresión isotónica con separación mínima: posiciones en orden, lo más
// cerca posible de las deseadas, sin encimarse. desplazamientos[i] es lo que
// ocupa todo lo anterior a i (tamaños y huecos).
function isotonica(deseadas, desplazamientos, lo = -Infinity, hi = Infinity) {
  const q = deseadas.map((d, i) => d - desplazamientos[i]);
  const bloques = [];
  q.forEach((v) => {
    bloques.push({suma: v, n: 1});
    while (bloques.length > 1 && bloques.at(-2).suma / bloques.at(-2).n > bloques.at(-1).suma / bloques.at(-1).n) {
      const b = bloques.pop();
      bloques.at(-1).suma += b.suma; bloques.at(-1).n += b.n;
    }
  });
  const z = bloques.flatMap((b) => Array(b.n).fill(Math.min(hi, Math.max(lo, b.suma / b.n))));
  return z.map((v, i) => v + desplazamientos[i]);
}

// diagrama: {nodos: [{id, texto, capa?, tipo}], aristas: [{de, a, tipo?}]}
// tipos: {clave: {texto, rotulo?, color: () => hex, negrita?}} para los
//   nodos; el tipo con `antecedente: true` pinta sus aristas en su color y
//   lleva su rótulo en versalitas sobre el texto.
// tiposArista: {clave: {texto, punteada?}} (por ejemplo, "contexto").
// foco: id del nodo cuya cadena queda resaltada (o null).
export function diagramaCausal(diagrama, {ancho, tipos, tiposArista = {}, foco = null, globo: g}) {
  const {nodos, aristas} = diagrama;
  if (!nodos?.length) return vacio();
  const porId = new Map(nodos.map((n) => [n.id, n]));
  const validas = aristas.filter((e) => porId.has(e.de) && porId.has(e.a));
  const capa = capas(nodos, validas);
  const nCapas = Math.max(...capa.values()) + 1;

  // ------------------------------------------------------ orientación
  // Horizontal (capas en columnas) si cada columna tiene al menos 120 px; si
  // no, las cajas se apilan en el orden de las capas y las flechas bajan por
  // un margen a la derecha (el diagrama de muchas capas no cabe a lo ancho
  // de un teléfono).
  const huecoCapa = 36;
  const colAncho = (ancho + huecoCapa) / nCapas;
  const horizontal = colAncho >= 120;
  const tam = horizontal ? (colAncho >= 150 ? TIPO.valor : 11.5) : 12;
  const lh = tam + 3.5, pad = 7;
  const margenFlechas = horizontal ? 0 : Math.min(84, Math.max(56, ancho * 0.2));
  const ancho1 = horizontal ? colAncho - huecoCapa : Math.min(420, ancho - margenFlechas);
  const medida = (n) => {
    const t = tipos[n.tipo] ?? {};
    const lineas = partir(n.texto, ancho1 - 2 * pad, tam, t.negrita ? 700 : 400);
    const rot = t.rotulo ? 1 : 0;
    return {lineas, rot, w: ancho1, h: (lineas.length + rot) * lh + 2 * pad - 2};
  };
  const caja = new Map(nodos.map((n) => [n.id, medida(n)]));

  // ------------------------------------------------- orden en cada capa
  // Aristas partidas en tramos de una capa con nodos falsos; orden por
  // baricentro, bajando y subiendo, y se queda el orden con menos cruces.
  const capasL = Array.from({length: nCapas}, () => []);
  const capaDe = new Map(capa);
  nodos.forEach((n) => capasL[capa.get(n.id)].push({id: n.id, real: true}));
  const tramos = [];
  const caminos = new Map();
  validas.forEach((e, k) => {
    const a = capa.get(e.de), b = capa.get(e.a);
    if (b <= a) return; // arista hacia atrás o en la misma capa: no se dibuja
    let prev = e.de;
    const camino = [e.de];
    for (let c = a + 1; c < b; c++) {
      const id = `·${k}·${c}`;
      capasL[c].push({id, real: false});
      capaDe.set(id, c);
      tramos.push({de: prev, a: id});
      camino.push(id);
      prev = id;
    }
    tramos.push({de: prev, a: e.a});
    camino.push(e.a);
    caminos.set(e, camino);
  });
  const pos = new Map();
  const fijar = () => capasL.forEach((L) => L.forEach((x, i) => pos.set(x.id, i)));
  fijar();
  const pred = d3.group(tramos, (t) => t.a), suc = d3.group(tramos, (t) => t.de);
  const cruces = () => {
    let n = 0;
    for (let c = 0; c < nCapas - 1; c++) {
      const ts = tramos.filter((t) => capaDe.get(t.de) === c);
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const s = (pos.get(ts[i].de) - pos.get(ts[j].de)) * (pos.get(ts[i].a) - pos.get(ts[j].a));
        if (s < 0) n++;
      }
    }
    return n;
  };
  let mejor = {n: cruces(), orden: capasL.map((L) => [...L])};
  for (let it = 0; it < 24; it++) {
    const bajar = it % 2 === 0;
    const rango = bajar ? d3.range(1, nCapas) : d3.range(nCapas - 2, -1, -1);
    for (const c of rango) {
      const vecinos = bajar ? pred : suc;
      const clave = bajar ? "de" : "a";
      capasL[c].forEach((x) => { const v = vecinos.get(x.id); x.b = v?.length ? d3.mean(v, (t) => pos.get(t[clave])) : pos.get(x.id); });
      capasL[c].sort((x, y) => x.b - y.b || pos.get(x.id) - pos.get(y.id));
      capasL[c].forEach((x, i) => pos.set(x.id, i));
    }
    const n = cruces();
    if (n < mejor.n) mejor = {n, orden: capasL.map((L) => [...L])};
  }
  mejor.orden.forEach((L, c) => { capasL[c] = L; });
  fijar();

  // ------------------------------------------------------ coordenadas
  const cruce = new Map();
  const realDe = new Map(capasL.flat().map((x) => [x.id, x]));
  const tamCruce = (x) => (x.real ? caja.get(x.id).h : 2);
  const centroR = (id) => cruce.get(id) + tamCruce(realDe.get(id)) / 2;
  let H;
  const rectos = new Map();
  if (horizontal) {
    // Eje cruzado (y): regresión isotónica hacia el promedio de los vecinos.
    const hueco = (a, b) => (a.real && b.real ? 10 : 6);
    const desplaz = capasL.map((L) => { let s = 0; return L.map((x, i) => { const v = s; s += tamCruce(x) + (i < L.length - 1 ? hueco(x, L[i + 1]) : 0); return v; }); });
    const largo = capasL.map((L, c) => (L.length ? desplaz[c].at(-1) + tamCruce(L.at(-1)) : 0));
    const maximo = Math.max(...largo);
    capasL.forEach((L, c) => L.forEach((x, i) => cruce.set(x.id, (maximo - largo[c]) / 2 + desplaz[c][i])));
    for (let it = 0; it < 10; it++) {
      const ambos = it >= 8;
      const bajar = it % 2 === 0;
      const rango = bajar ? d3.range(nCapas) : d3.range(nCapas - 1, -1, -1);
      for (const c of rango) {
        const L = capasL[c];
        if (!L.length) continue;
        const deseadas = L.map((x) => {
          const v = [...(ambos || bajar ? (pred.get(x.id) ?? []).map((t) => centroR(t.de)) : []), ...(ambos || !bajar ? (suc.get(x.id) ?? []).map((t) => centroR(t.a)) : [])];
          return (v.length ? d3.mean(v) : centroR(x.id)) - tamCruce(x) / 2;
        });
        const nuevas = isotonica(deseadas, desplaz[c]);
        L.forEach((x, i) => cruce.set(x.id, nuevas[i]));
      }
    }
    const minimo = d3.min(capasL.flat(), (x) => cruce.get(x.id));
    capasL.flat().forEach((x) => cruce.set(x.id, cruce.get(x.id) - minimo + 2));
    H = Math.max(...capasL.flat().map((x) => cruce.get(x.id) + tamCruce(x))) + 4;
    nodos.forEach((n) => { const c = capa.get(n.id), m = caja.get(n.id); rectos.set(n.id, {x: c * colAncho, y: cruce.get(n.id), w: m.w, h: m.h}); });
  } else {
    // Apiladas: una caja bajo otra, en el orden de las capas.
    let y = 0;
    capasL.forEach((L, c) => {
      L.filter((x) => x.real).forEach((x) => { const m = caja.get(x.id); rectos.set(x.id, {x: 0, y, w: m.w, h: m.h}); y += m.h + 7; });
      y += c < nCapas - 1 ? 12 : 0;
    });
    H = y + 2;
  }
  const W = ancho;
  const rect = (id) => rectos.get(id);

  // ------------------------------------------------------------ aristas
  // Puertos repartidos: las flechas que llegan a (o salen de) un mismo nodo
  // se reparten a lo largo de su lado, en el orden de su otro extremo. En
  // apiladas, las que llegan entran por la mitad de arriba del lado derecho y
  // las que salen, por la mitad de abajo.
  const lista = [...caminos.entries()];
  const salidas = d3.group(lista, ([e]) => e.de), llegadas = d3.group(lista, ([e]) => e.a);
  const puerto = new Map();
  const otroExtremo = (lado) => ([e, camino]) => (horizontal ? centroR(lado === "sale" ? camino[1] : camino.at(-2)) : -(rect(lado === "sale" ? e.a : e.de).y));
  const repartir = (grupos, lado) => grupos.forEach((l, id) => {
    const r = rect(id);
    const orden2 = [...l].sort((a, b) => otroExtremo(lado)(a) - otroExtremo(lado)(b));
    const k0 = orden2.length;
    if (horizontal) {
      const paso = Math.min(9, (r.h * 0.7) / Math.max(1, k0));
      orden2.forEach(([e], k) => puerto.set(`${lado}:${validas.indexOf(e)}`, r.y + r.h / 2 + (k - (k0 - 1) / 2) * paso));
    } else {
      const [a, b] = lado === "llega" ? [r.y + 5, r.y + r.h / 2 - 1] : [r.y + r.h / 2 + 1, r.y + r.h - 5];
      orden2.forEach(([e], k) => puerto.set(`${lado}:${validas.indexOf(e)}`, k0 === 1 ? (a + b) / 2 : a + ((b - a) * k) / (k0 - 1)));
    }
  });
  repartir(salidas, "sale");
  repartir(llegadas, "llega");
  // En apiladas, cada flecha se aleja del lado derecho según lo que salta:
  // las largas van por fuera, como paréntesis anidados.
  const saltoMax = Math.max(1, ...lista.map(([e]) => Math.abs(rect(e.a).y - rect(e.de).y)));
  const linea = d3.line().curve(d3.curveBumpX);
  const trazoDe = (e, camino) => {
    const k = validas.indexOf(e);
    const a = rect(e.de), b = rect(e.a);
    const y0 = puerto.get(`sale:${k}`), y1 = puerto.get(`llega:${k}`);
    if (horizontal) {
      const pts = [[a.x + a.w, y0]];
      camino.slice(1, -1).forEach((id) => { const c = capaDe.get(id), y = centroR(id); pts.push([c * colAncho - 2, y], [c * colAncho + ancho1 + 2, y]); });
      const x1 = b.x - 6;
      pts.push([x1, y1]);
      return {d: linea(pts), punta: `M${r1(x1)},${r1(y1 - 4)}L${r1(x1 + 6)},${r1(y1)}L${r1(x1)},${r1(y1 + 4)}Z`};
    }
    const x0 = a.x + a.w, x1 = b.x + b.w + 6;
    const salto = Math.abs(b.y - a.y);
    const fuera = 10 + (margenFlechas - 14) * Math.sqrt(salto / saltoMax);
    const xm = x0 + fuera;
    return {d: `M${r1(x0)},${r1(y0)}C${r1(xm)},${r1(y0)} ${r1(xm)},${r1(y1)} ${r1(x1)},${r1(y1)}`,
      punta: `M${r1(x1)},${r1(y1 - 4)}L${r1(x1 - 6)},${r1(y1)}L${r1(x1)},${r1(y1 + 4)}Z`};
  };
  const esAntecedente = (id) => Boolean(tipos[porId.get(id).tipo]?.antecedente);
  const colorTipo = (id) => (tipos[porId.get(id).tipo]?.color?.() ?? P.tinta);

  // ----------------------------------------------------------- dibujo
  const elementos = []; // {nodo|arista, ids, normal, atenuado}
  const aristasSvg = [...caminos.entries()].map(([e, camino]) => {
    const {d, punta} = trazoDe(e, camino);
    const ant = esAntecedente(e.de);
    const base = ant ? colorTipo(e.de) : P.tinta3;
    const punteada = tiposArista[e.tipo]?.punteada;
    const trazo = svg`<path class="dc-arista" d=${d} fill="none" stroke=${base} stroke-width="1.3" stroke-dasharray=${punteada ? "4 3" : null} />`;
    const cabeza = svg`<path class="dc-punta" d=${punta} fill=${base} />`;
    elementos.push({tipo: "arista", e, trazo, cabeza, base});
    return svg`<g>${trazo}${cabeza}</g>`;
  });
  const nodosSvg = nodos.filter((n) => rectos.has(n.id)).map((n) => {
    const r = rect(n.id), m = caja.get(n.id), t = tipos[n.tipo] ?? {};
    const tinta = t.antecedente ? P.tonoTexto : P.tinta;
    const fondoCaja = t.fondo?.() ?? P.fondo2;
    const entradas = validas.filter((e) => e.a === n.id).length, salidasN = validas.filter((e) => e.de === n.id).length;
    const fondo = svg`<rect width=${r1(r.w)} height=${r1(r.h)} rx="5" fill=${fondoCaja} stroke=${t.borde ? P.bordeFuerte : "none"} stroke-width="1" />`;
    const textos = svg`<text font-size=${tam} fill=${tinta} font-weight=${t.negrita ? 700 : 400}>
      ${t.rotulo ? svg`<tspan x=${pad} y=${r1(pad + tam - 1)} font-size=${tam - 2} font-weight="700" letter-spacing="0.06em" fill=${P.tonoTexto}>${t.rotulo.toUpperCase()}</tspan>` : ""}
      ${m.lineas.map((l, j) => svg`<tspan x=${pad} y=${r1(pad + tam - 1 + (j + m.rot) * lh)}>${l}</tspan>`)}
    </text>`;
    const nodo = svg`<g class="marca-viva dc-nodo" tabindex="0" transform=${`translate(${r1(r.x)},${r1(r.y)})`}>${fondo}${textos}</g>`;
    elementos.push({tipo: "nodo", id: n.id, fondo, textos, fondoCaja, tinta});
    if (g) globoEn(nodo, g, {...n, _tipo: t, _color: colorTipo(n.id), _entradas: entradas, _salidas: salidasN, _capa: capa.get(n.id)});
    const enfocar = () => aplicar(n.id);
    nodo.addEventListener("pointerenter", enfocar);
    nodo.addEventListener("focus", enfocar);
    nodo.addEventListener("pointerleave", () => aplicar(foco));
    nodo.addEventListener("blur", () => aplicar(foco));
    return nodo;
  });

  // Resalta la cadena de `id` (o nada): pinta por atributo, para que el
  // dibujo cambie de verdad con el filtro y se lea igual al descargarlo.
  function aplicar(id) {
    const ch = id && porId.has(id) ? cadena(validas, id) : null;
    const enCadena = (x) => !ch || x === id || ch.antes.has(x) || ch.despues.has(x);
    const aristaEn = (e) => !ch || ((ch.antes.has(e.de) && (ch.antes.has(e.a) || e.a === id)) || ((e.de === id || ch.despues.has(e.de)) && ch.despues.has(e.a)));
    for (const x of elementos) {
      if (x.tipo === "nodo") {
        const si = enCadena(x.id);
        x.fondo.setAttribute("fill", si ? x.fondoCaja : P.fondo3);
        x.textos.setAttribute("fill", si ? x.tinta : P.tinta3);
        x.fondo.parentNode?.classList.toggle("dc-fuera", !si);
        x.fondo.parentNode?.classList.toggle("dc-elegido", Boolean(ch) && x.id === id);
      } else {
        const si = aristaEn(x.e);
        const color = !ch ? x.base : si ? (esAntecedente(x.e.de) ? x.base : P.tinta) : P.apagado;
        x.trazo.setAttribute("stroke", color);
        x.trazo.setAttribute("stroke-width", ch && si ? "2" : "1.3");
        x.cabeza.setAttribute("fill", color);
        x.trazo.parentNode?.classList.toggle("dc-fuera", !si);
      }
    }
  }

  const resumen = nodos.map((n) => {
    const a = validas.filter((e) => e.a === n.id).map((e) => porId.get(e.de).texto);
    return a.length ? `${n.texto}: viene de ${a.join(", ")}` : `${n.texto}: punto de partida`;
  }).join(". ");
  const lienzo = svg`<svg class="diagrama-causal" width=${W} height=${r1(H)} viewBox=${`0 0 ${W} ${r1(H)}`} role="group"
    aria-label=${`Diagrama de ${nodos.length} nodos y ${validas.length} flechas, ${horizontal ? "de izquierda a derecha" : "de arriba abajo"}. ${resumen}.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <g aria-hidden="true">${aristasSvg}</g>
    ${nodosSvg}
  </svg>`;
  aplicar(foco);

  // Leyenda: tipos de nodo presentes y tipos de flecha.
  const presentes = Object.entries(tipos).filter(([k]) => nodos.some((n) => n.tipo === k));
  const muestraNodo = (t) => html`<svg width="26" height="16" aria-hidden="true"><rect x="1" y="1" width="24" height="14" rx="3" fill=${t.fondo?.() ?? P.fondo2} stroke=${t.borde ? P.bordeFuerte : P.borde} /><rect x="5" y="7" width="16" height="2.4" fill=${t.antecedente ? P.tonoTexto : P.tinta} /></svg>`;
  const muestraFlecha = (color, punteada) => html`<svg width="30" height="12" aria-hidden="true"><path d="M1,6H22" stroke=${color} stroke-width="1.4" stroke-dasharray=${punteada ? "4 3" : "none"} /><path d="M22,2L28,6L22,10Z" fill=${color} /></svg>`;
  const antecedente = presentes.find(([, t]) => t.antecedente);
  const leyenda = html`<div class="dc-leyenda leyenda-items">
    ${presentes.map(([, t]) => html`<span class="leyenda-item">${muestraNodo(t)}<span>${t.texto}</span></span>`)}
    <span class="leyenda-item">${muestraFlecha(P.tinta3, false)}<span>Lleva a</span></span>
    ${antecedente ? html`<span class="leyenda-item">${muestraFlecha(antecedente[1].color(), false)}<span>Sale de un antecedente</span></span>` : ""}
    ${Object.values(tiposArista).filter((t) => t.punteada).map((t) => html`<span class="leyenda-item">${muestraFlecha(P.tinta3, true)}<span>${t.texto}</span></span>`)}
  </div>`;
  const nodo = html`<div class="forma dc-forma">${leyenda}${lienzo}</div>`;
  nodo.orientacion = horizontal ? "horizontal" : "vertical";
  nodo.capas = capa;
  return nodo;
}
