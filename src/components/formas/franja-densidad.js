// formas/franja-densidad.js
// ¿A qué edades (o en qué valores de una medida continua) se concentra un
// grupo, y en qué se parece a otro? Una franja horizontal a lo largo de un
// eje continuo se llena de puntos: cada punto vale N personas (N redondo,
// dicho en la franja) y cae al azar, con semilla fija, dentro de la franja y
// dentro de su año de edad. Donde la franja se ve más oscura hay más gente:
// la densidad del punteado ES la distribución. Unas rayas verticales marcan
// la edad bajo la que queda una cuarta parte, la mitad y tres cuartas partes
// del grupo, rotuladas en lenguaje llano («La mitad tiene menos de 34
// años»): ese es el canal exacto. Dos o tres franjas apiladas comparan
// grupos; cada una lleva su propio N para que todas tengan un número de
// puntos parecido, así que el oscuro compara FORMAS, no tamaños (el total va
// escrito en cada franja).
// Técnica de Lázaro Gamio y Lauren Leatherby, «How 450,000 Coronavirus
// Deaths Added Up» (The New York Times, febrero de 2021): un punto por
// muerte a lo largo del tiempo, con rayas en los múltiplos de 100,000. Aquí
// el eje es la edad y las rayas, los cuartiles.
// Cada franja se parte en tramos de edad enfocables con su globo (qué parte
// del grupo cae en el tramo); los puntos no son marcas: no tienen dato
// propio. Con más de `maxSvg` puntos en total se pintan en un <canvas>
// debajo del SVG (la descarga de la figura no los copia).
// No: comparar tamaños de grupos (las franjas se normalizan), más de tres
// grupos, datos con pocas personas (con menos de unos 300 puntos la franja
// se ve vacía y el azar inventa huecos), ni medidas sin orden.
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero, numero} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {azarSemilla} from "./unidad.js";
import {anchoTexto, partir} from "./anotaciones.js";

// Unidad redonda por punto: la menor de {1, 1.5, 2, 2.5, 3, 4, 5, 6, 8} por
// una potencia de 10 que deja como mucho `tope` puntos (entre 3/4 del tope y
// el tope).
export function unidadPunto(total, tope) {
  if (!(total > 0) || total <= tope) return 1;
  const crudo = total / tope, p = 10 ** Math.floor(Math.log10(crudo));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= crudo) return m * p;
  return 10 * p;
}

// Valor bajo el que queda la fracción q del grupo, interpolando dentro del
// año (cada año de edad se reparte parejo entre x y x + 1).
export function cuantilFranja(filas, q, total) {
  let acumulado = 0;
  for (const f of filas) {
    if (acumulado + f.personas >= q * total && f.personas > 0) return f.x + (q * total - acumulado) / f.personas;
    acumulado += f.personas;
  }
  return filas.at(-1)?.x ?? null;
}

// Rótulos de las rayas en renglones bajo la franja. Cada rótulo {x, w} se
// puede colgar centrado en su raya (corrido para caber), hacia la derecha o
// hacia la izquierda. Se prueban todas las combinaciones de colgado y renglón
// (son tres o cuatro rayas) y se toma la de menos renglones en la que ningún
// rótulo se encima con otro del mismo renglón ni lo cruza la raya de otra
// marca que baja a un renglón más hondo. Devuelve [{r, a}] o null.
function colocar(items, W) {
  const k = items.length;
  let mejor = null;
  const opciones = items.map(({x, w}) => [Math.max(0, Math.min(W - w, x - w / 2)), x - 3, x - w + 3].filter((a) => a >= 0 && a + w <= W));
  const prueba = (i, elegidos) => {
    if (i === k) {
      const costo = (Math.max(...elegidos.map((e) => e.r)) + 1) * 10 + elegidos.filter((e) => e.o > 0).length;
      if (!mejor || costo < mejor.costo) mejor = {costo, elegidos: elegidos.map((e) => ({...e}))};
      return;
    }
    const {x, w} = items[i];
    for (let r = 0; r < k; r++) opciones[i].forEach((a, o) => {
      const b = a + w;
      const choca = elegidos.some((e, j) => (e.r === r && !(b + 8 < e.a || a - 8 > e.b))
        || (e.r < r && x >= e.a - 3 && x <= e.b + 3) || (e.r > r && items[j].x >= a - 3 && items[j].x <= b + 3));
      if (!choca) { elegidos.push({r, o, a, b}); prueba(i + 1, elegidos); elegidos.pop(); }
    });
  };
  prueba(0, []);
  return mejor?.elegidos ?? null;
}

const PARTES = {25: "Una cuarta parte tiene", 50: "La mitad tiene", 75: "Tres cuartas partes tienen"};

// franjaDensidad(grupos, {ancho, ...})
//   grupos: [{nombre, color, unidad («hablantes»), filas: [{x (edad entera), personas}]}]
//   dominio: [0, 100]; el último año (100) es «100 o más».
//   tramos: cortes de los tramos enfocables ([0, 15, 30, 45, 60, 75]).
//   umbrales: [25, 50, 75]; textoUmbral(q, texto del valor) => «La mitad tiene menos de 34 años».
//   formatoX(x) => «34 años»; rotuloEje: «Edad en años cumplidos».
//   globo: recibe {grupo, tramo, num, total, pct, unidad, color}.
export function franjaDensidad(grupos, {ancho, dominio = [0, 100], tramos = [0, 15, 30, 45, 60, 75], umbrales = [25, 50, 75],
  textoUmbral = (q, t) => `${PARTES[q] ?? `El ${q} % tiene`} menos de ${t}`, formatoX = (x) => `${entero(x)} años`,
  textoTramo = (a, b, ultimo) => (ultimo ? `${a} años o más` : `${a} a ${b - 1} años`), rotuloEje = "Edad en años cumplidos",
  maxSvg = 4000, semilla = 11, unidad = "personas", globo: g = null}) {
  const gs = grupos.map((gr) => {
    const filas = [...gr.filas].filter((f) => f.personas > 0).sort((a, b) => a.x - b.x);
    return {...gr, filas, total: filas.reduce((s, f) => s + f.personas, 0)};
  }).filter((gr) => gr.total > 0);
  if (!gs.length) return vacio();
  const [d0, d1] = dominio;
  const angosto = ancho < 560;
  // Puntos por franja: menos en un teléfono; el total cabe en SVG.
  const tope = Math.min(angosto ? 900 : 1800, Math.floor((maxSvg * 0.95) / gs.length));
  const izq = 10, der = 12, W = ancho, Wp = W - izq - der;
  const xs = (v) => izq + ((Math.min(Math.max(v, d0), d1 + 1) - d0) / (d1 + 1 - d0)) * Wp;
  const hF = Math.round(Math.max(46, Math.min(86, ancho * 0.075)));
  const tamR = angosto ? 11 : 11.5, altoRenglon = tamR + 5;

  // Rótulos de las rayas: con la frase completa si caben en dos renglones en
  // TODAS las franjas; si no, todas llevan solo la cifra y la frase debajo
  // (así las franjas se leen igual).
  const fraseCabe = gs.every((gr) => {
    const plan = colocar(umbrales.map((q) => {
      const v = cuantilFranja(gr.filas, q / 100, gr.total);
      return {x: xs(v), w: anchoTexto(textoUmbral(q, formatoX(v)), tamR) + 4};
    }), W);
    return plan && Math.max(...plan.map((e) => e.r)) <= 1;
  });
  // ----------------------------------------------- geometría por franja
  let y = 4;
  const bloques = gs.map((gr, k) => {
    const n = unidadPunto(gr.total, tope);
    const titulo = {nombre: gr.nombre, detalle: `1 punto = ${entero(n)} ${n === 1 ? gr.unidad.replace(/s$/, "") : gr.unidad} · ${entero(gr.total)} en total`};
    const dosRenglones = anchoTexto(`${titulo.nombre} · ${titulo.detalle}`, 12.5, 600) > Wp;
    const yTitulo = y + 13;
    y += dosRenglones ? 36 : 20;
    const yF = y;
    // Puntos: redondeo acumulado (el total de puntos es round(total / n)) y
    // posición al azar dentro de su año y de la franja.
    const azar = azarSemilla(semilla * 7919 + k * 104729);
    const puntos = [];
    let acum = 0, puestos = 0;
    for (const f of gr.filas) {
      acum += f.personas;
      const meta = Math.round(acum / n);
      for (; puestos < meta; puestos++) {
        const ancho1 = f.x >= d1 ? 0.6 : 1;
        puntos.push([xs(f.x + azar() * ancho1), yF + 2 + azar() * (hF - 4)]);
      }
    }
    // Umbrales y sus rótulos en renglones que no se cruzan. Primero con la
    // frase completa junto a cada raya; si no cabe en dos renglones (en un
    // teléfono), la raya lleva solo la cifra y la frase va debajo, entera.
    const marcas = umbrales.map((q) => {
      const v = cuantilFranja(gr.filas, q / 100, gr.total);
      return {q, v, x: xs(v), texto: textoUmbral(q, formatoX(v)), corto: formatoX(v)};
    });
    const compacto = !fraseCabe;
    const plan = colocar(marcas.map((m) => ({x: m.x, w: compacto ? anchoTexto(m.corto, tamR, 700) + 4 : anchoTexto(m.texto, tamR) + 4})), W);
    marcas.forEach((m, i) => {
      const w = anchoTexto(compacto ? m.corto : m.texto, tamR, compacto ? 700 : 400) + 4;
      const e = plan?.[i] ?? {r: i, a: Math.max(0, Math.min(W - w, m.x - w / 2))};
      Object.assign(m, {r: e.r, a: e.a, b: e.a + w, rotulo: compacto ? "" : m.texto});
    });
    const frase = compacto ? partir(marcas.map((m, i) => (i ? m.texto.charAt(0).toLowerCase() + m.texto.slice(1) : m.texto)).join("; ") + ".", Math.floor(Wp / (tamR * 0.55))) : [];
    const filasR = Math.max(0, ...marcas.map((m) => m.r)) + 1;
    const yRot = yF + hF + 16;
    const yFrase = yRot + filasR * altoRenglon + 2;
    y = yRot + (filasR - 1 + frase.length) * altoRenglon + (frase.length ? 6 : 0) + 12;
    // Tramos enfocables.
    const cortes = [...tramos.filter((t) => t >= d0 && t <= d1), d1 + 1];
    const minimo = gr.filas[0].x;
    const piezas = cortes.slice(0, -1).map((a, i) => {
      const b = cortes[i + 1], ultimo = i === cortes.length - 2;
      const num = gr.filas.filter((f) => f.x >= a && f.x < b).reduce((s, f) => s + f.personas, 0);
      return {grupo: gr.nombre, tramo: textoTramo(Math.max(a, minimo), b, ultimo), a: Math.max(a, minimo), b, num, total: gr.total, pct: (100 * num) / gr.total, unidad: gr.unidad, quienes: gr.quienes ?? gr.unidad, color: gr.color};
    }).filter((p) => p.b > minimo);
    return {gr, k, n, titulo, dosRenglones, yTitulo, yF, puntos, marcas, yRot, piezas, frase, yFrase};
  });
  const yEje = y + 2;
  const H = yEje + 40;
  const totalPuntos = bloques.reduce((s, b) => s + b.puntos.length, 0);
  const enLienzo = totalPuntos > maxSvg;
  const rPunto = Math.max(0.9, Math.min(2.1, 0.42 * Math.sqrt((Wp * hF) / Math.max(1, bloques[0].puntos.length))));

  // ------------------------------------------------------------ dibujo
  const pasoEje = ancho < 480 ? 20 : 10;
  const ticks = [];
  for (let t = Math.ceil(d0 / pasoEje) * pasoEje; t <= d1; t += pasoEje) ticks.push(t);
  const franja = (b) => svg`<g class="fd-franja">
    <text x=${izq} y=${b.yTitulo} font-size="12.5" fill=${P.tinta}><tspan font-weight="700">${b.titulo.nombre}</tspan>${b.dosRenglones
      ? svg`<tspan x=${izq} dy="16" font-size="11.5" fill=${P.tinta2}>${b.titulo.detalle}</tspan>` : svg`<tspan fill=${P.tinta2}> · ${b.titulo.detalle}</tspan>`}</text>
    <rect x=${izq} y=${b.yF} width=${Wp} height=${hF} fill="none" stroke=${P.borde} stroke-width="0.8" aria-hidden="true" />
    ${ticks.map((t) => svg`<line x1=${xs(t)} x2=${xs(t)} y1=${b.yF + hF} y2=${b.yF + hF + 4} stroke=${P.regla} stroke-width="0.8" aria-hidden="true" />`)}
    ${enLienzo ? "" : svg`<g class="fd-puntos" fill=${b.gr.color} aria-hidden="true">${b.puntos.map(([px, py]) => svg`<circle cx=${px.toFixed(1)} cy=${py.toFixed(1)} r=${rPunto} />`)}</g>`}
    <g class="fd-umbrales" aria-hidden="true">${b.marcas.map((m) => {
      const yr = b.yRot + m.r * altoRenglon;
      return svg`<g>
        <line x1=${m.x} x2=${m.x} y1=${b.yF - 3} y2=${yr - tamR} stroke=${P.fondo} stroke-width="3.6" />
        <line x1=${m.x} x2=${m.x} y1=${b.yF - 3} y2=${yr - tamR} stroke=${P.tinta} stroke-width="1.4" />
        ${m.rotulo
          ? svg`<text x=${m.a + 2} y=${yr} font-size=${tamR} fill=${P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${m.texto.replace(/\S+ años?$/, "")}<tspan font-weight="700">${m.texto.match(/\S+ años?$/)?.[0] ?? ""}</tspan></text>`
          : svg`<text x=${m.a + 2} y=${yr} font-size=${tamR} font-weight="700" fill=${P.tinta} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${m.corto}</text>`}
      </g>`;
    })}</g>
    ${b.frase.length ? svg`<text x=${izq} y=${b.yFrase} font-size=${tamR} fill=${P.tinta2} aria-hidden="true">${b.frase.map((r, i) => svg`<tspan x=${izq} dy=${i ? altoRenglon : 0}>${r}</tspan>`)}</text>` : ""}
  </g>`;
  const tramosVivos = [];
  const capasTramos = bloques.map((b) => svg`<g class="fd-tramos">${b.piezas.map((p) => {
    const x0 = xs(p.a), x1 = xs(p.b);
    const nodo = svg`<rect class="fd-tramo marca-viva" tabindex="0" x=${x0} y=${b.yF} width=${Math.max(1, x1 - x0)} height=${hF} fill=${P.fondo} fill-opacity="0" />`;
    if (g) globoEn(nodo, g, p);
    else nodo.setAttribute("aria-label", `${p.grupo} · ${p.tramo}: ${numero(p.pct, 1)} %`);
    tramosVivos.push(nodo);
    return nodo;
  })}</g>`);
  const eje = svg`<g aria-hidden="true">
    <line x1=${izq} x2=${W - der} y1=${yEje} y2=${yEje} stroke=${P.regla} stroke-width="0.8" />
    ${ticks.map((t) => svg`<g><line x1=${xs(t)} x2=${xs(t)} y1=${yEje} y2=${yEje + 4} stroke=${P.regla} /><text x=${xs(t)} y=${yEje + 17} font-size=${TIPO.ejes - 1} text-anchor="middle" fill=${P.tinta2}>${t === d1 ? `${t}+` : t}</text></g>`)}
    <text x=${izq} y=${yEje + 35} font-size="12" fill=${P.tinta2}>${rotuloEje} →</text>
  </g>`;
  const resumen = `${bloques.length === 1 ? "Una franja" : `${bloques.length} franjas`} de puntos a lo largo de la edad, cada punto vale un número fijo de personas: ${bloques.map((b) => `${b.gr.nombre}, ${b.marcas.map((m) => m.texto.toLowerCase()).join("; ")}`).join(". ")}.`;
  const cuerpo = svg`<svg class="fd-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    ${bloques.map(franja)}${capasTramos}${eje}
  </svg>`;
  let dibujo = cuerpo;
  if (enLienzo) {
    const lienzo = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    lienzo.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
    lienzo.setAttribute("aria-hidden", "true");
    const ctx = lienzo.getContext("2d");
    ctx.scale(dpr, dpr);
    for (const b of bloques) {
      ctx.fillStyle = b.gr.color;
      ctx.beginPath();
      for (const [px, py] of b.puntos) { ctx.moveTo(px + rPunto, py); ctx.arc(px, py, rPunto, 0, 2 * Math.PI); }
      ctx.fill();
    }
    cuerpo.style.position = "relative";
    dibujo = html`<div class="fd-capas" style=${`position:relative;width:${W}px;max-width:100%`}>${lienzo}${cuerpo}</div>`;
  }
  const muestra = (color) => html`<svg width="34" height="14" aria-hidden="true">${[[4, 4], [9, 10], [14, 6], [19, 3], [22, 11], [27, 7], [31, 4]].map(([cx, cy]) => svg`<circle cx=${cx} cy=${cy} r="1.6" fill=${color} />`)}</svg>`;
  const leyenda = html`<div class="fd-leyenda">
    <span class="leyenda-item">${muestra(gs[0].color)}<span>Cada punto vale un número fijo de ${unidad}, dicho en cada franja; donde se ve más oscura hay más</span></span>
    <span class="leyenda-item"><svg width="14" height="16" aria-hidden="true"><line x1="7" x2="7" y1="1" y2="15" stroke=${P.tinta} stroke-width="1.6" /></svg><span>Edad bajo la que queda una cuarta parte, la mitad y tres cuartas partes del grupo</span></span>
  </div>`;
  const nodo = html`<div class="forma franja-densidad">${leyenda}${dibujo}</div>`;
  nodo.filas = bloques.flatMap((b) => b.piezas);
  nodo.umbrales = bloques.map((b) => ({grupo: b.gr.nombre, unidad: b.n, puntos: b.puntos.length, marcas: b.marcas.map(({q, v}) => ({q, v}))}));
  nodo.enLienzo = enLienzo;
  return nodo;
}
