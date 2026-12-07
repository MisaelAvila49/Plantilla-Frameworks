// formas/espiral-ranking.js
// ¿Cómo se reparte una cantidad entre muchos elementos, de la cabeza a la
// cola, y cuáles de los grandes también encabezan en cada subgrupo? Un rayo
// por elemento desde un centro común, ordenados por rango: el primero
// arriba y los demás en el sentido de las manecillas del reloj, así que el
// ÁNGULO solo ordena. El LARGO del rayo es el valor: lineal desde un radio
// interior fijo, o con la raíz cuadrada si el valor es un conteo muy
// desigual (las cantidades chicas no se verían), sobre un dominio FIJO con
// anillos rotulados en el hueco de arriba. Una línea une las puntas y
// dibuja la espiral que baja de la cabeza a la cola. Un rombo doble marca a
// los elementos que son primeros en algún subgrupo y uno simple a los que
// son segundos o terceros. Al lado (o abajo, en pantallas angostas), una
// faceta pequeña por subgrupo con sus diez primeros: rayos con la misma
// escala, el lugar escrito en la orilla y la lista con la cifra.
// Técnica de Federica Fragapane, «Visual analysis of Fabrizio De André's
// vocabulary» (La Lettura, Corriere della Sera, 2017;
// https://www.behance.net/gallery/55219741/Visual-analysis-of-Fabrizio-De-Andrs-vocabulary):
// las 50 palabras más frecuentes en rayos ordenados que forman una espiral,
// símbolos para las que también encabezan un álbum y un pequeño radial por
// álbum con sus diez palabras. Se adapta la técnica, no los datos.
// Es una excepción a R75 (rayos radiales) con las condiciones de REGLAS
// P8: cifra escrita en los rayos más largos y en la lista de cada faceta,
// escala fija con anillos rotulados, largo desde un radio interior fijo
// (raíz para conteos), orden por valor y sin animación continua.
// No: con menos de ~15 elementos (un ranking en barras se lee mejor), para
// comparar valores vecinos con precisión (lollipop), ni con datos cuyo
// ángulo pudiera leerse como tiempo o rumbo.
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {vacio} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = (x) => Math.round(x * 10) / 10;
const rad = (g) => (g * Math.PI) / 180;

// Rombo centrado en (x, y): doble (primero en un subgrupo) o simple.
function rombo(x, y, tipo, escala = 1) {
  if (!tipo) return "";
  const d = (s) => `M${r1(x)},${r1(y - s)}L${r1(x + s)},${r1(y)}L${r1(x)},${r1(y + s)}L${r1(x - s)},${r1(y)}Z`;
  return svg`<g class="er-rombo" fill="none" stroke=${P.tinta} stroke-width="1.2" stroke-linejoin="round">
    <path d=${d(5.2 * escala)} fill=${P.fondo} fill-opacity="0.6" />
    ${tipo === 2 ? svg`<path d=${d(8.6 * escala)} />` : ""}
  </g>`;
}

// espiralRanking(datos, {ancho, nombre, valor, dominio, raiz, anillos,
//   textoAnillo, unidadAnillo, formato, cifras, rombo, textoRombo, resalte,
//   textoResalte, subgrupos, leyendas, globo, globoSub, unidad})
//   dominio: tope FIJO del largo. raiz: true si el valor es un conteo.
//   anillos: valores de los anillos de referencia (rotulados arriba).
//   cifras: cuántos de los primeros llevan la cifra junto al nombre.
//   rombo(d): 2 (primero en algún subgrupo), 1 (segundo o tercero) o 0.
//   resalte(d): true/false para pintar en tono o en gris, o null (todos en tono).
//   subgrupos: [{nombre, filas}] con las filas YA ordenadas de mayor a menor
//   (se dibujan las diez primeras).
export function espiralRanking(datos, {ancho, nombre, valor, dominio, raiz = true, anillos = [], textoAnillo = (v) => String(v), unidadAnillo = "",
  formato = (v) => String(v), cifras = 10, rombo: tipoRombo = () => 0, textoRombo = {}, resalte = null, textoResalte = {}, subgrupos = [],
  leyendas = {}, globo: g = null, globoSub: gs = null, unidad = "elementos"}) {
  if (!datos.length) return vacio();
  const val = (d) => { const v = valor(d); return v == null || Number.isNaN(+v) ? null : +v; };
  const filas = [...datos].sort((a, b) => (val(b) ?? -1) - (val(a) ?? -1) || String(nombre(a)).localeCompare(String(nombre(b)), "es"));
  const n = filas.length;
  const escala = (v) => (raiz ? Math.sqrt(Math.min(Math.max(v, 0), dominio) / dominio) : Math.min(Math.max(v, 0), dominio) / dominio);

  // ------------------------------------------------------------ acomodo
  const aLado = ancho >= 960 && subgrupos.length > 0;
  const Wm = Math.round(aLado ? Math.min(780, ancho * 0.6) : Math.min(720, ancho));
  const tam = Wm < 520 ? 10 : 10.5;
  const texto = (d, i) => (i < cifras && val(d) != null ? `${nombre(d)} ${formato(val(d))}` : nombre(d));
  const anchoRot = (d, i) => anchoTexto(texto(d, i), tam, i < cifras ? 600 : 400);
  const gap = 26;
  const paso = (360 - gap) / Math.max(1, n - 1);
  // Primero se intenta rotular todos; si no caben, los primeros y los que
  // llevan rombo; si tampoco, solo los cinco primeros. Los demás llevan
  // globo y van en la tabla.
  const intentos = [
    filas.map((_, i) => i),
    filas.map((d, i) => (i < Math.max(10, cifras) || tipoRombo(d) ? i : -1)).filter((i) => i >= 0),
    filas.map((_, i) => i).filter((i) => i < 5),
  ];
  let rotulados = intentos.at(-1), Rmax = 0;
  for (const lista of intentos) {
    const w = Math.max(...lista.map((i) => anchoRot(filas[i], i)));
    const R = Wm / 2 - w - 14;
    const arcoMin = (2 * Math.PI * (R + 8) * (paso / 360)) * Math.min(...lista.slice(1).map((i, k) => i - lista[k]), 99);
    if (R >= (lista === intentos.at(-1) ? 0 : 170) && (lista.length < 2 || arcoMin >= tam + 1.5)) { rotulados = lista; Rmax = R; break; }
  }
  // En pantallas angostas (ni los primeros con su cifra caben alrededor sin
  // achicar la espiral), los rótulos se vuelven el NÚMERO del lugar en la
  // orilla y una lista bajo la espiral dice nombre y cifra, como en las
  // facetas.
  const numerado = !Rmax || rotulados === intentos.at(-1);
  if (numerado) {
    rotulados = intentos[1];
    Rmax = Wm / 2 - 26;
  }
  Rmax = Math.max(60, Rmax);
  const conRotulo = new Set(rotulados);
  const tamLista = 10.5, altoLista = numerado ? 12 + rotulados.length * (tamLista + 3.5) : 0;
  // Radio interior fijo, holgado: la cola de la espiral (las lenguas con
  // muy pocos hablantes) se apoya en él y se lee como el final de la curva.
  const r0 = Math.max(10, Rmax * 0.15);
  const radio = (v) => r0 + (Rmax - r0) * escala(v);
  const cx = Wm / 2, cy = Wm / 2;
  const ang = (i) => -90 + gap / 2 + paso * i;

  // Anillos de referencia y su rótulo en el hueco de arriba (se omite el
  // que quedaría a menos de 11 px del de afuera).
  const anillosR = anillos.filter((v) => v <= dominio);
  const rotAnillo = [];
  for (const v of [...anillosR].sort((a, b) => b - a)) if (!rotAnillo.length || radio(rotAnillo.at(-1)) - radio(v) >= 11) rotAnillo.push(v);
  const rejilla = svg`<g aria-hidden="true">
    ${anillosR.map((v) => svg`<circle cx=${cx} cy=${cy} r=${r1(radio(v))} fill="none" stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />`)}
    <circle cx=${cx} cy=${cy} r=${r1(r0)} fill="none" stroke=${P.borde} stroke-width="1" />
    ${rotAnillo.map((v) => svg`<text x=${cx - 4} y=${r1(cy - radio(v) + 3.5)} text-anchor="end" font-size="10" fill=${P.tinta2} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${textoAnillo(v)}</text>`)}
    ${unidadAnillo ? svg`<text x=${cx - 4} y=${r1(cy - Rmax - 6)} text-anchor="end" font-size="10" font-style="italic" fill=${P.tinta2} stroke=${P.fondo} stroke-width="3" paint-order="stroke">${unidadAnillo}</text>` : ""}
  </g>`;

  const tono = (d) => (resalte == null || resalte(d) ? P.serie : P.contexto);
  const grosor = n > 40 ? 1.3 : 2;
  const puntas = filas.map((d, i) => {
    const v = val(d), a = rad(ang(i)), r = v == null ? r0 : radio(v);
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const espiral = svg`<polyline points=${puntas.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ")} fill="none" stroke=${P.serie} stroke-width="1.3" stroke-opacity="0.85" stroke-linejoin="round" aria-hidden="true" />`;
  const Rl = Rmax + 9;
  const marcas = filas.map((d, i) => {
    const v = val(d), a = rad(ang(i)), co = Math.cos(a), si = Math.sin(a);
    const r = v == null ? r0 : radio(v), [px, py] = puntas[i];
    const color = v == null ? P.bordeFuerte : tono(d);
    const derecha = co >= -1e-6, giro = derecha ? ang(i) : ang(i) + 180;
    const rot = !conRotulo.has(i) ? "" : numerado
      ? svg`<text x=${r1(cx + co * Rl)} y=${r1(cy + si * Rl + 3.5)} text-anchor="middle" font-size="10" font-weight="700" fill=${P.tinta2}>${i + 1}</text>`
      : svg`<text transform=${`translate(${r1(cx + co * Rl)},${r1(cy + si * Rl)}) rotate(${r1(giro)})`} text-anchor=${derecha ? "start" : "end"} dy="0.34em" font-size=${tam}
      fill=${resalte == null || resalte(d) ? P.tinta : P.tinta3}><tspan font-weight=${i < cifras ? 700 : 400}>${nombre(d)}</tspan>${i < cifras && v != null ? svg`<tspan fill=${P.tinta2} font-weight="400"> ${formato(v)}</tspan>` : ""}</text>`;
    const nodo = svg`<g class="marca-viva er-rayo" tabindex="0" style=${`--i:${i}`}>
      <line x1=${r1(cx + co * r0)} y1=${r1(cy + si * r0)} x2=${r1(cx + co * Rl)} y2=${r1(cy + si * Rl)} stroke=${P.fondo} stroke-opacity="0" stroke-width="7" pointer-events="stroke" />
      ${conRotulo.has(i) ? svg`<line x1=${r1(cx + co * (r + 4))} y1=${r1(cy + si * (r + 4))} x2=${r1(cx + co * (Rl - (numerado ? 7 : 3)))} y2=${r1(cy + si * (Rl - (numerado ? 7 : 3)))} stroke=${P.regla} stroke-width="0.6" stroke-dasharray="1 3" />` : ""}
      <line class="er-linea" x1=${r1(cx + co * r0)} y1=${r1(cy + si * r0)} x2=${r1(px)} y2=${r1(py)} stroke=${color} stroke-width=${grosor} stroke-linecap="round" stroke-dasharray=${v == null ? "2 2" : null} />
      <circle cx=${r1(px)} cy=${r1(py)} r=${n > 40 ? 2.4 : 3} fill=${color} />
      ${rombo(px, py, tipoRombo(d))}
      ${rot}
    </g>`;
    if (g) globoEn(nodo, g, {...d, _rango: i + 1, _sinDato: v == null});
    return nodo;
  });
  recorrido(marcas);
  // Lista de los rotulados con número, nombre y cifra (solo en modo numerado).
  const listaPrincipal = !numerado ? "" : svg`<g>${rotulados.map((i, k) => {
    const d = filas[i], y = Wm + 8 + (k + 1) * (tamLista + 3.5);
    return svg`<g><text x="0" y=${y} font-size=${tamLista} font-weight="700" fill=${P.tinta2}>${i + 1}</text>
      ${rombo(29, y - 3.5, tipoRombo(d), 0.62)}
      <text x="40" y=${y} font-size=${tamLista} fill=${resalte == null || resalte(d) ? P.tinta : P.tinta3}>${nombre(d)}</text>
      <text x=${Wm} y=${y} font-size=${tamLista} text-anchor="end" fill=${P.tinta2}>${val(d) == null ? SIN_DATO : formato(val(d))}</text></g>`;
  })}</g>`;

  // ------------------------------------------------------------ facetas
  const hueco = 18;
  const colsF = aLado ? 2 : ancho >= 700 ? Math.min(4, subgrupos.length) : 2;
  const Wf = aLado ? ancho - Wm - 24 : ancho;
  const fw = Math.floor((Wf - hueco * (colsF - 1)) / Math.max(1, colsF));
  const Rs = Math.round(acotar(fw / 2 - 16, 40, 80));
  const k = 10, gapF = 34, pasoF = (360 - gapF) / (k - 1);
  const angF = (j) => -90 + gapF / 2 + pasoF * j;
  const tamL = fw < 200 ? 10.5 : 11;
  const altoFaceta = 24 + 2 * (Rs + 14) + 6 + k * (tamL + 3.5) + 4;
  const filasF = Math.ceil(subgrupos.length / Math.max(1, colsF));
  const x0F = aLado ? Wm + 24 : 0, y0F = aLado ? 0 : Wm + altoLista + 18;
  const facetas = subgrupos.map((sg, s) => {
    const col = s % colsF, fila = Math.floor(s / colsF);
    const fx = x0F + col * (fw + hueco), fy = y0F + fila * (altoFaceta + hueco);
    const ccx = fx + fw / 2, ccy = fy + 24 + Rs + 14;
    const r0s = Math.max(6, Rs * 0.12), radioS = (v) => r0s + (Rs - r0s) * escala(v);
    const top = sg.filas.slice(0, k);
    const anillosS = [];
    // Se rotulan a lo más dos anillos, los de adentro del 75 % del radio:
    // afuera chocarían con el 1 y el 10 de la orilla.
    for (const v of [...anillosR].sort((a, b) => b - a)) if (radioS(v) <= Rs * 0.75 && (!anillosS.length || radioS(anillosS.at(-1)) - radioS(v) >= 10)) anillosS.push(v);
    const nodos = top.map((d, j) => {
      const v = val(d), a = rad(angF(j)), co = Math.cos(a), si = Math.sin(a);
      const r = v == null ? r0s : radioS(v), px = ccx + co * r, py = ccy + si * r, ro = Rs + 9;
      const nodo = svg`<g class="marca-viva er-rayo" tabindex="0">
        <line x1=${r1(ccx)} y1=${r1(ccy)} x2=${r1(ccx + co * (ro + 6))} y2=${r1(ccy + si * (ro + 6))} stroke=${P.fondo} stroke-opacity="0" stroke-width="9" pointer-events="stroke" />
        <line x1=${r1(px + co * 3)} y1=${r1(py + si * 3)} x2=${r1(ccx + co * (ro - 6))} y2=${r1(ccy + si * (ro - 6))} stroke=${P.regla} stroke-width="0.6" stroke-dasharray="1 2.5" />
        <line class="er-linea" x1=${r1(ccx + co * r0s)} y1=${r1(ccy + si * r0s)} x2=${r1(px)} y2=${r1(py)} stroke=${v == null ? P.bordeFuerte : tono(d)} stroke-width="1.8" stroke-linecap="round" />
        <circle cx=${r1(px)} cy=${r1(py)} r="2.6" fill=${v == null ? P.bordeFuerte : tono(d)} />
        ${rombo(px, py, j === 0 ? 2 : j < 3 ? 1 : 0, 0.85)}
        <text x=${r1(ccx + co * ro)} y=${r1(ccy + si * ro + 3.5)} text-anchor="middle" font-size="10" font-weight="700" fill=${P.tinta2}>${j + 1}</text>
      </g>`;
      if (gs) globoEn(nodo, gs, {...d, _subgrupo: sg.nombre, _rango: j + 1, _sinDato: v == null});
      return nodo;
    });
    recorrido(nodos);
    // Lista de los diez con su lugar y su cifra, bajo el radial.
    const yL = ccy + Rs + 14 + 6;
    const lista = top.map((d, j) => {
      const y = yL + (j + 1) * (tamL + 3.5);
      return svg`<g><text x=${fx} y=${y} font-size=${tamL} fill=${P.tinta2} font-weight="700">${j + 1}</text>
        <text x=${fx + 16} y=${y} font-size=${tamL} fill=${resalte == null || resalte(d) ? P.tinta : P.tinta3}>${nombre(d)}</text>
        <text x=${fx + fw} y=${y} font-size=${tamL} text-anchor="end" fill=${P.tinta2}>${val(d) == null ? SIN_DATO : formato(val(d))}</text></g>`;
    });
    return svg`<g class="er-faceta" role="group" aria-label=${`${sg.nombre}: ${top.map((d, j) => `${j + 1}. ${nombre(d)}`).join(", ")}`}>
      <text x=${fx} y=${fy + 14} font-size="13" font-weight="700" fill=${P.tinta}>${sg.nombre}</text>
      <g aria-hidden="true">
        ${anillosR.map((v) => svg`<circle cx=${r1(ccx)} cy=${r1(ccy)} r=${r1(radioS(v))} fill="none" stroke=${P.bordeFuerte} stroke-width="0.6" stroke-dasharray="2 3" />`)}
        ${anillosS.slice(0, 2).map((v) => svg`<text x=${r1(ccx - 3)} y=${r1(ccy - radioS(v) + 3.5)} text-anchor="end" font-size="9.5" fill=${P.tinta2} stroke=${P.fondo} stroke-width="3" paint-order="stroke">${textoAnillo(v)}</text>`)}
      </g>
      ${nodos}
      <circle cx=${r1(ccx)} cy=${r1(ccy)} r="2.5" fill=${P.tinta2} aria-hidden="true" />
      ${lista}
    </g>`;
  });
  const altoF = filasF * altoFaceta + (filasF - 1) * hueco;
  const W = Math.round(ancho), H = Math.round(aLado ? Math.max(Wm + altoLista, altoF) : Wm + altoLista + (subgrupos.length ? 18 + altoF : 0));

  // ------------------------------------------------------------ leyenda
  const muestraRayo = svg`<svg width="64" height="26" aria-hidden="true"><circle cx="6" cy="13" r="4" fill="none" stroke=${P.borde} />
    <line x1="10" y1="13" x2="50" y2="13" stroke=${P.serie} stroke-width="2" stroke-linecap="round" /><circle cx="50" cy="13" r="3" fill=${P.serie} /></svg>`;
  const muestraEspiral = svg`<svg width="44" height="30" aria-hidden="true"><path d="M6 4C30 4 40 14 36 22C32 28 20 28 16 22" fill="none" stroke=${P.serie} stroke-width="1.3" />
    <circle cx="6" cy="4" r="2.4" fill=${P.serie} /><circle cx="36" cy="22" r="2.4" fill=${P.serie} /><circle cx="16" cy="22" r="2.4" fill=${P.serie} /></svg>`;
  const muestraRombo = (t) => svg`<svg width="22" height="22" aria-hidden="true">${rombo(11, 11, t)}</svg>`;
  const leyenda = html`<div class="er-leyenda">
    <span class="leyenda-item">${muestraRayo}<span>${leyendas.largo ?? "Largo del rayo: el valor"}</span></span>
    <span class="leyenda-item">${muestraEspiral}<span>${leyendas.angulo ?? "El ángulo solo ordena: el primero arriba y los demás en el sentido de las manecillas del reloj"}</span></span>
    ${textoRombo.doble ? html`<span class="leyenda-item">${muestraRombo(2)}<span>${textoRombo.doble}</span></span>` : ""}
    ${textoRombo.simple ? html`<span class="leyenda-item">${muestraRombo(1)}<span>${textoRombo.simple}</span></span>` : ""}
    ${resalte ? html`<span class="leyenda-item"><svg width="22" height="12" aria-hidden="true"><line x1="1" y1="6" x2="21" y2="6" stroke=${P.serie} stroke-width="2.5" /></svg><span>${textoResalte.si}</span></span>
      <span class="leyenda-item"><svg width="22" height="12" aria-hidden="true"><line x1="1" y1="6" x2="21" y2="6" stroke=${P.contexto} stroke-width="2.5" /></svg><span>${textoResalte.no}</span></span>` : ""}
  </div>`;
  const cuerpo = svg`<svg class="er-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group"
    aria-label=${`${n} ${unidad} en una espiral de rayos: el largo de cada rayo es ${leyendas.nombreLargo ?? "el valor"} y el ángulo solo ordena, del primero arriba al último. Primeros: ${filas.slice(0, 5).map((d) => nombre(d)).join(", ")}.${subgrupos.length ? ` Al lado, los diez primeros de cada uno de ${subgrupos.length} subgrupos.` : ""} Use las flechas para recorrer los rayos.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif)">
    ${rejilla}${espiral}<g class="er-principal">${marcas}</g>${listaPrincipal}${facetas}
  </svg>`;
  const nodo = html`<div class="forma espiral-ranking">${leyenda}${cuerpo}</div>`;
  nodo.filas = filas;
  nodo.rotulados = rotulados.length;
  nodo.numerado = numerado;
  return nodo;
}
