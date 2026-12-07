// formas/abanico-serie.js
// ¿Cómo cambió cada lugar de un año al siguiente, en qué años subió y en
// cuáles bajó, y cuándo fue su cambio mayor? Pequeños múltiplos, uno por
// unidad (el país primero y después las entidades): un semicírculo de pétalos
// finos, uno por año, del más antiguo a la izquierda al más reciente a la
// derecha. El LARGO de cada pétalo, medido desde un radio interior fijo, es
// la magnitud del cambio frente al año anterior sobre una escala FIJA
// (`dominio`, igual con cualquier filtro), con arcos de referencia rotulados
// en la leyenda. El color dice el signo con el `significado()` que declara la
// página (rojo lo desfavorable, azul lo favorable, gris sin cambio). El
// pétalo del cambio mayor lleva un rombo y su cifra («2016: +2.3 puntos»).
// Detrás, un círculo tenue cuya ÁREA es proporcional a los habitantes de la
// unidad (escala fija con `poblacionMax`), con su nombre y su población
// escritos debajo. El ángulo solo reparte los años: no mide nada.
// Variante `espejo` (pág. 83-84 del atlas): pétalos arriba para el grupo A y
// abajo para el grupo B, uno por año, con el NIVEL (no el cambio) como largo
// y el color de identidad de cada grupo; la cifra del último año va en la
// punta de su pétalo.
// Técnica de las páginas 21 (cincuenta años de cambios de temperatura en los
// 30 países más poblados), 83 y 84 (acceso al agua rural y urbana por año) del
// Atlante geopolitico dell'acqua.
// No: para leer el nivel de un año (líneas o mosaico de series), para series
// de menos de seis años (pendiente o flechas) ni para comparar cambios de
// unidades con escalas distintas. Con más de 30 años los pétalos se vuelven
// hilos: agrupar por periodos.
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero, SIN_DATO} from "../formato.js";
import {sentido} from "../paleta.js";
import {vacio, TIPO, leyendaItems} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";
import {recorrido} from "./recorrido.js";

const r1 = (v) => Math.round(v * 10) / 10;

// Pétalo con forma de hoja, del radio `desde` al radio `hasta`, centrado en
// el ángulo `a` (radianes, 0 a la derecha y creciendo hacia arriba), con
// medio ancho `b` en su parte más ancha. `abajo` lo refleja bajo la base.
function petalo(cx, cy, a, desde, hasta, b, abajo = false) {
  const s = abajo ? 1 : -1;
  const ux = Math.cos(a), uy = s * Math.sin(a), nx = -uy, ny = ux;
  const p = (d, l) => `${r1(cx + d * ux + l * nx)},${r1(cy + d * uy + l * ny)}`;
  const m = desde + 0.55 * (hasta - desde), b0 = Math.min(0.7, b);
  return `M${p(desde, -b0)}Q${p(m, -2 * b)} ${p(hasta, 0)}Q${p(m, 2 * b)} ${p(desde, b0)}Z`;
}
// Arco de radio r, de la izquierda a la derecha por arriba (o por abajo).
const arco = (cx, cy, r, abajo = false) => `M${r1(cx - r)},${r1(cy)}A${r1(r)},${r1(r)} 0 0 ${abajo ? 0 : 1} ${r1(cx + r)},${r1(cy)}`;
const rombo = (x, y, t) => `M${r1(x)},${r1(y - t)}L${r1(x + t)},${r1(y)}L${r1(x)},${r1(y + t)}L${r1(x - t)},${r1(y)}Z`;

// filas: una fila por unidad y año (y por grupo en el espejo).
//   unidad(d), nombre(d), tiempo(d), valor(d), poblacion(d)
//   orden: claves de unidad en el orden en que se dibujan (la página ordena)
//   anios: los años de la serie, en orden
//   cambio(a, b): el cambio de a a b (por omisión, b − a)
//   dominio: el cambio que llena el pétalo más largo; referencias: arcos
//   formatoCambio, formatoReferencia; sig: significado() de la página
//   poblacionMax: los habitantes que llenan el círculo más grande (fijo)
//   sinCirculo(clave): unidades sin círculo (el país, fuera de escala)
//   espejo: {grupo(d), grupos: [A, B], color(g), dominio, referencias, formato, formatoReferencia}
export function abanicoSerie(filas, {
  ancho, unidad, nombre, tiempo, valor, poblacion = () => null, orden, anios,
  cambio = (a, b) => b - a, dominio, referencias = [], formatoCambio, formatoReferencia = (v) => String(v), sig, umbral = 0.05,
  poblacionMax, sinCirculo = () => false, textoPoblacion = (n) => `${entero(n)} habitantes`, textoSinCirculo = "Sin círculo: fuera de escala",
  espejo = null, globo: g,
}) {
  if (!filas.length || !orden.length) return vacio();
  const porUnidad = d3.group(filas, unidad);
  const unidades = orden.filter((u) => porUnidad.has(u));
  if (!unidades.length) return vacio();

  // Rejilla: celdas de 165 px o más; de dos a siete columnas.
  const columnas = Math.max(2, Math.min(7, Math.floor(ancho / 165)));
  const w = Math.floor(ancho / columnas);
  const Rt = Math.round(Math.max(30, Math.min(80, w / 2 - 26)));
  const r0 = Math.max(5, Math.round(Rt * 0.12)), L = Rt - r0;
  const dom = espejo ? espejo.dominio : dominio;
  const largo = (v) => (Math.min(Math.abs(v), dom) / dom) * L;
  const rPob = (n) => (n == null || !poblacionMax ? 0 : Math.sqrt(Math.min(n, poblacionMax) / poblacionMax) * Rt * 0.82);
  const nAng = espejo ? anios.length : anios.length - 1;
  const paso = Math.PI / nAng;
  const angulo = (i) => Math.PI - (i + 0.5) * paso;
  // Medio ancho de un pétalo: lo que deja su casilla de ángulo a media altura.
  const medio = (hasta) => Math.max(0.9, Math.min(6, 0.42 * (r0 + 0.55 * (hasta - r0)) * paso));
  const tamNombre = TIPO.valor - 0.5, tamChico = 10.5;
  const arriba = espejo ? 38 : 32;
  const cy = arriba + Rt;
  // Alto de la celda: lo que pide el círculo mayor DIBUJADO (la escala del
  // círculo no cambia; solo el aire bajo la base).
  const circuloMayor = Math.max(0, ...unidades.filter((u) => !sinCirculo(u)).map((u) => rPob(poblacion(porUnidad.get(u)[0]))));
  const alto = espejo ? cy + Rt + 10 : cy + Math.max(circuloMayor, 32) + 8;
  const cx = w / 2;

  const celda = (u, iCelda) => {
    const propias = porUnidad.get(u);
    const nom = nombre(propias[0]), pob = poblacion(propias[0]);
    const circulo = sinCirculo(u) ? 0 : rPob(pob);
    const marcas = [], textos = [];
    const halo = {stroke: P.fondo, "stroke-width": 3, "paint-order": "stroke", "stroke-linejoin": "round"};
    // Rótulo de una punta: renglones junto a la punta, del lado hacia donde
    // apunta el pétalo, recortado a la celda; con halo del fondo.
    const rotuloPunta = (a, r, renglones, color, abajo = false) => {
      const ux = Math.cos(a), uy = (abajo ? 1 : -1) * Math.sin(a);
      const anchoR = Math.max(...renglones.map((t, k) => anchoTexto(t, tamChico, k === renglones.length - 1 ? 700 : 400)));
      const lado = ux > 0.35 ? "start" : ux < -0.35 ? "end" : "middle";
      let x = cx + (r + 7) * ux;
      const izq = lado === "start" ? x : lado === "end" ? x - anchoR : x - anchoR / 2;
      x += Math.max(0, 2 - izq) - Math.max(0, izq + anchoR - (w - 2));
      const altoR = renglones.length * 12;
      let y = cy + (r + 7) * uy + (uy < -0.35 ? -altoR + 9 : uy > 0.35 ? 9 : -altoR / 2 + 9);
      y = Math.max(10, Math.min(alto - altoR + 8, y));
      return svg`<text x=${r1(x)} y=${r1(y)} text-anchor=${lado} font-size=${tamChico} fill=${color} ${halo} aria-hidden="true">${renglones.map((t, k) => svg`<tspan x=${r1(x)} dy=${k ? 12 : 0} font-weight=${k === renglones.length - 1 ? 700 : 400}>${t}</tspan>`)}</text>`;
    };

    let resumen = "";
    if (!espejo) {
      const serie = new Map(propias.map((d) => [tiempo(d), d]));
      const pasos = anios.slice(1).map((anio, i) => {
        const d = serie.get(anio), dPrev = serie.get(anios[i]);
        const v = d ? valor(d) : null, vPrev = dPrev ? valor(dPrev) : null;
        const c = v == null || vPrev == null ? null : cambio(vPrev, v);
        const s = c == null ? null : sentido(0, c, {umbral});
        return {i, anio, previo: anios[i], d, v, vPrev, c, s};
      });
      const conCambio = pasos.filter((p) => p.c != null);
      const mayor = d3.greatest(conCambio, (p) => Math.abs(p.c));
      for (const p of pasos) {
        const a = angulo(p.i);
        const dato = {...(p.d ?? {}), _unidad: u, _nombre: nom, _anio: p.anio, _previo: p.previo, _cambio: p.c, _signo: p.s, _sinDato: p.c == null};
        let forma;
        if (p.c == null) {
          // Sin dato: un aro hueco en su lugar, nunca un pétalo de cero.
          const rr = r0 + 6;
          forma = svg`<circle cx=${r1(cx + rr * Math.cos(a))} cy=${r1(cy - rr * Math.sin(a))} r="2.6" fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="1.6 1.2" />`;
        } else if (p.s === "igual") {
          forma = svg`<path d=${petalo(cx, cy, a, r0, r0 + 3, 0.9)} fill=${sig.color("igual")} stroke="none" />`;
        } else {
          const hasta = r0 + largo(p.c);
          forma = svg`<path d=${petalo(cx, cy, a, r0, hasta, medio(hasta))} fill=${sig.color(p.s)} stroke="none" />`;
        }
        // Zona de captura: la casilla de ángulo completa, para pétalos cortos.
        const zona = svg`<path d=${petalo(cx, cy, a, r0, r0 + Math.max(L * 0.5, largo(p.c ?? 0)) + 2, Math.max(2, 0.45 * (r0 + L * 0.3) * paso))} fill=${P.fondo} fill-opacity="0" stroke="none" />`;
        const nodo = svg`<g class="marca-viva af-petalo" tabindex="-1">${zona}${forma}</g>`;
        nodo.style.setProperty("--i", p.i);
        if (g) globoEn(nodo, g, dato);
        marcas.push(nodo);
      }
      if (mayor) {
        const a = angulo(mayor.i), hasta = r0 + Math.max(largo(mayor.c), 3);
        textos.push(svg`<path d=${rombo(cx + (hasta + 3.5) * Math.cos(a), cy - (hasta + 3.5) * Math.sin(a), 3.6)} fill=${sig.color(mayor.s)} stroke=${P.fondo} stroke-width="1.2" aria-hidden="true" />`);
        textos.push(rotuloPunta(a, hasta + 4, [String(mayor.anio), formatoCambio(mayor.c)], mayor.s === sig.desfavorable ? P.rojoTexto : mayor.s === sig.favorable ? P.azul : P.tinta2));
      }
      const primero = serie.get(anios[0]), ultimo = serie.get(anios.at(-1));
      const total = primero && ultimo && valor(primero) != null && valor(ultimo) != null ? cambio(valor(primero), valor(ultimo)) : null;
      resumen = `${nom}: ${conCambio.length} cambios de un año al siguiente, ${conCambio.filter((p) => p.s === sig.desfavorable).length} hacia ${sig.rojo} y ${conCambio.filter((p) => p.s === sig.favorable).length} hacia ${sig.azul}` +
        `${mayor ? `; el mayor, ${mayor.anio}, ${formatoCambio(mayor.c)}` : ""}${total != null ? `; de ${anios[0]} a ${anios.at(-1)}, ${formatoCambio(total)}` : ""}` +
        `${pasos.some((p) => p.c == null) ? `; ${SIN_DATO.toLowerCase()} en ${pasos.filter((p) => p.c == null).map((p) => p.anio).join(", ")}` : ""}.`;
      marcas.inicial = mayor ? pasos.indexOf(mayor) : 0;
    } else {
      // Espejo: el grupo A arriba y el B abajo, un pétalo por año con el nivel.
      const [A, B] = espejo.grupos;
      const partes = [];
      for (const [k, grupo] of [A, B].entries()) {
        const abajo = k === 1;
        const serie = new Map(propias.filter((d) => espejo.grupo(d) === grupo).map((d) => [tiempo(d), d]));
        const color = espejo.color(grupo);
        anios.forEach((anio, i) => {
          const d = serie.get(anio), v = d ? valor(d) : null;
          const a = angulo(i);
          let forma;
          if (v == null) {
            const rr = r0 + 6;
            forma = svg`<circle cx=${r1(cx + rr * Math.cos(a))} cy=${r1(cy + (abajo ? 1 : -1) * rr * Math.sin(a))} r="2.6" fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="1.6 1.2" />`;
          } else {
            const hasta = r0 + largo(v);
            forma = svg`<path d=${petalo(cx, cy, a, r0, hasta, medio(hasta), abajo)} fill=${color} stroke="none" />`;
          }
          const nodo = svg`<g class="marca-viva af-petalo" tabindex="-1">${forma}</g>`;
          nodo.style.setProperty("--i", i);
          if (g) globoEn(nodo, g, {...(d ?? {}), _unidad: u, _nombre: nom, _anio: anio, _grupo: grupo, _valor: v, _sinDato: v == null});
          marcas.push(nodo);
        });
        const ultimo = serie.get(anios.at(-1));
        if (ultimo && valor(ultimo) != null) {
          const a = angulo(anios.length - 1), hasta = r0 + largo(valor(ultimo));
          // La cifra del último año va junto a la punta, la de arriba sobre la
          // base y la de abajo bajo ella, para que no se encimen.
          const t = espejo.formato(valor(ultimo)), at = anchoTexto(t, tamChico, 700);
          const x = Math.min(w - 2 - at, cx + (hasta + 5) * Math.cos(a));
          textos.push(svg`<text x=${r1(x)} y=${cy + (abajo ? 13 : -5)} font-size=${tamChico} font-weight="700" fill=${P.tinta} ${halo} aria-hidden="true">${t}</text>`);
        }
        partes.push(`${grupo}, ${anios[0]} ${espejo.formato(serie.get(anios[0]) ? valor(serie.get(anios[0])) : null)} y ${anios.at(-1)} ${espejo.formato(ultimo ? valor(ultimo) : null)}`);
      }
      resumen = `${nom}: ${partes.join("; ")}.`;
      marcas.inicial = 0;
    }
    recorrido(marcas, {inicial: marcas.inicial});

    // Arcos de referencia (tenues), arco interior y base.
    const refs = espejo ? espejo.referencias : referencias;
    const guias = svg`<g aria-hidden="true">
      ${refs.map((v) => svg`<path d=${arco(cx, cy, r0 + largo(v)) + (espejo ? arco(cx, cy, r0 + largo(v), true) : "")} fill="none" stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />`)}
      <path d=${arco(cx, cy, r0) + (espejo ? arco(cx, cy, r0, true) : "")} fill="none" stroke=${P.regla} stroke-width="0.8" />
      <line x1=${r1(cx - Rt)} x2=${r1(cx + Rt)} y1=${cy} y2=${cy} stroke=${P.borde} stroke-width="0.8" />
    </g>`;
    const fondo = circulo ? svg`<circle cx=${r1(cx)} cy=${cy} r=${r1(circulo)} fill=${P.fondo2} stroke=${P.borde} stroke-width="0.8" aria-hidden="true" />` : "";
    const yNombre = espejo ? 13 : cy + 16;
    const rotulos = svg`<g aria-hidden="true">
      <text x=${r1(cx)} y=${yNombre} text-anchor="middle" font-size=${tamNombre} font-weight="700" fill=${P.tinta} ${halo}>${nom}</text>
      <text x=${r1(cx)} y=${yNombre + 13} text-anchor="middle" font-size=${tamChico} fill=${P.tinta2} ${halo}>${pob == null ? SIN_DATO : textoPoblacion(pob)}</text>
    </g>`;
    const nodo = html`<div class="af-celda"><svg width=${w} height=${alto} viewBox="0 0 ${w} ${alto}" role="group" aria-label=${resumen} style="max-width:100%;height:auto;overflow:visible;font-family:var(--sans-serif)">
      ${fondo}${guias}<g class="af-petalos">${marcas}</g>${rotulos}${textos}
    </svg></div>`;
    nodo.style.setProperty("--c", iCelda);
    return nodo;
  };

  // Leyenda: un abanico de muestra con los años rotulados en el arco y los
  // arcos de referencia con su cifra bajo la base; después, los colores.
  const llave = (() => {
    const R = 96, rr0 = 10, LL = R - rr0, kx = 140, ky = 112, n = nAng, pasoL = Math.PI / n;
    const ang = (i) => Math.PI - (i + 0.5) * pasoL;
    const aniosPetalo = espejo ? anios : anios.slice(1);
    const cadaCuanto = aniosPetalo.length > 12 ? 5 : aniosPetalo.length > 6 ? 2 : 1;
    const conRotulo = aniosPetalo.map((a, i) => ({a, i})).filter(({a, i}) => i === 0 || i === aniosPetalo.length - 1 || (a % cadaCuanto === 0 && i > 1 && i < aniosPetalo.length - 2));
    const refsL = espejo ? espejo.referencias : referencias;
    const fRef = espejo ? espejo.formatoReferencia ?? espejo.formato : formatoReferencia;
    const lr = (v) => rr0 + (Math.min(Math.abs(v), dom) / dom) * LL;
    return svg`<svg class="af-llave" width="280" height="140" viewBox="0 0 280 140" role="img" aria-label=${`Cómo se lee: un pétalo por año, de ${aniosPetalo[0]} a la izquierda a ${aniosPetalo.at(-1)} a la derecha. Arcos de referencia: ${refsL.map(fRef).join(", ")}.`} style="overflow:visible;font-family:var(--sans-serif)">
      ${refsL.map((v) => svg`<path d=${arco(kx, ky, lr(v))} fill="none" stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />`)}
      ${aniosPetalo.map((_, i) => svg`<path d=${petalo(kx, ky, ang(i), rr0, rr0 + LL * 0.55, Math.max(0.8, Math.min(3.5, 0.3 * (rr0 + 0.3 * LL) * pasoL)))} fill=${P.contexto} stroke="none" />`)}
      <path d=${arco(kx, ky, rr0)} fill="none" stroke=${P.regla} stroke-width="0.8" />
      <line x1=${kx - R} x2=${kx + R} y1=${ky} y2=${ky} stroke=${P.borde} stroke-width="0.8" />
      ${conRotulo.map(({a, i}) => { const t = ang(i), rr = rr0 + LL * 0.55 + 6, x = kx + rr * Math.cos(t), y = ky - rr * Math.sin(t); return svg`<text x=${r1(x)} y=${r1(y + 3)} text-anchor=${Math.cos(t) > 0.3 ? "start" : Math.cos(t) < -0.3 ? "end" : "middle"} font-size="10.5" fill=${P.tinta2}>${a}</text>`; })}
      ${refsL.map((v, k) => svg`<text x=${r1(kx - lr(v))} y=${ky + 13 + (k % 2) * 11} text-anchor="middle" font-size="10.5" fill=${P.tinta2}>${fRef(v, k === refsL.length - 1)}</text>`)}
    </svg>`;
  })();
  const items = espejo
    ? espejo.grupos.map((gr, k) => ({tipo: "cuadro", color: espejo.color(gr), texto: `${gr}, ${k ? "abajo" : "arriba"}`}))
    : [{color: sig.color(sig.desfavorable), texto: sig.rojo}, {color: sig.color(sig.favorable), texto: sig.azul}, {color: sig.color("igual"), texto: sig.gris}];
  const extra = html`<div class="leyenda-items af-extra">
    ${espejo ? "" : html`<span class="leyenda-item"><svg width="12" height="12" aria-hidden="true"><path d=${rombo(6, 6, 4.6)} fill=${P.tinta2} /></svg><span>Cambio mayor de cada lugar</span></span>`}
    <span class="leyenda-item"><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="3.4" fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1.2" stroke-dasharray="1.6 1.2" /></svg><span>${SIN_DATO}</span></span>
    <span class="leyenda-item"><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill=${P.fondo2} stroke=${P.borde} /></svg><span>Área del círculo: habitantes${orden.some(sinCirculo) ? ` (${textoSinCirculo.toLowerCase()})` : ""}</span></span>
  </div>`;
  const leyenda = html`<div class="af-leyendas">${llave}<div class="af-leyenda-texto">${leyendaItems(items)}${extra}</div></div>`;
  const rejilla = html`<div class="af-rejilla" style=${`--af-columnas:${columnas}`}>${unidades.map(celda)}</div>`;
  return html`<div class="forma af-forma">${leyenda}${rejilla}</div>`;
}
