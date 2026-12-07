// formas/petalos.js
// ¿Cuánto pesa cada categoría frente a las demás y en qué se aparta un grupo
// de otro? Alrededor de un círculo, un pétalo en campana por categoría (base
// ancha, punta suave). El LARGO del pétalo, medido desde el borde del
// círculo, es el valor sobre una escala lineal FIJA, con dos o tres arcos de
// referencia rotulados en el hueco de arriba; la cifra y el nombre van en la
// punta y, si se pide, un renglón de equivalencia en cursiva («≈ $1,200 al
// mes»). Dentro del círculo, frente a cada pétalo, un pictograma propio
// dibujado con trazos (plato, casa, autobús…) o la inicial si no hay uno.
// Con dos grupos, el pétalo del segundo es un contorno punteado ENCIMA del
// primero: se ve de un golpe en qué categorías el segundo grupo gasta más
// (el contorno sobresale) o menos (queda dentro).
// Técnica de las páginas 46 (la favorita), 51, 47, 4 y 16 del «Atlante
// geopolitico dell'acqua». Es una excepción documentada a R75 (REGLAS P8):
// el valor se lee por la cifra escrita y por el largo contra los arcos
// rotulados (R74); el ángulo solo reparte las categorías y no mide nada, y
// el ancho del pétalo tampoco. Orden por valor del primer grupo, en el
// sentido de las manecillas desde arriba; «Sin dato» al final.
// No: con más de doce categorías (los pétalos se vuelven agujas), con
// valores negativos o cambios, con más de dos grupos, ni cuando hay que
// comparar diferencias chicas entre categorías vecinas (campanas en fila o
// lollipop, que comparten una línea base recta).
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {SIN_DATO} from "../formato.js";
import {TIPO, vacio} from "./comun.js";
import {anchoTexto} from "./anotaciones.js";

// ------------------------------------------------------------ pictogramas
// Trazos propios en una caja de 24 × 24 (nada de librerías de íconos). Se
// dibujan con línea, sin relleno, en tinta tenue. La página dice qué
// pictograma toca a cada categoría; si no hay, va la inicial.
export const PICTOGRAMAS = {
  // Plato con tenedor y cuchillo.
  plato: ["M12 18.5a6.5 6.5 0 1 0 0-13a6.5 6.5 0 1 0 0 13Z", "M12 15.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7Z", "M2.5 3.5v17", "M1.2 3.5v3.8c0 1 .5 1.7 1.3 1.7s1.3-.7 1.3-1.7V3.5", "M21.5 20.5v-17c-1.3 1-2 3-2 5.5c0 2.2.8 3.4 2 3.4"],
  // Casa con puerta.
  casa: ["M3 11.5L12 4l9 7.5", "M5.5 9.5V20h13V9.5", "M10 20v-5.5h4V20"],
  // Autobús de frente.
  autobus: ["M7 3h10a3 3 0 0 1 3 3v12H4V6a3 3 0 0 1 3-3Z", "M6.5 6h11v5h-11Z", "M7.5 15h1", "M15.5 15h1", "M6.5 18v2.5", "M17.5 18v2.5"],
  // Libro abierto.
  libro: ["M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5c2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5Z", "M12 6.5v13"],
  // Cruz de salud.
  cruz: ["M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6Z"],
  // Camisa.
  camisa: ["M8.5 3.5L3.5 6.5l2 4.5l2-1v10.5h9V10l2 1l2-4.5l-5-3c-.5 1.6-1.8 2.5-3.5 2.5s-3-.9-3.5-2.5Z"],
  // Sillón (artículos y servicios para la casa).
  sillon: ["M5 11V8.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V11", "M2.5 18v-5.5a1.5 1.5 0 0 1 3 0V15h13v-2.5a1.5 1.5 0 0 1 3 0V18Z", "M5 18v2.5", "M19 18v2.5"],
  // Frasco con dosificador (cuidados personales).
  frasco: ["M8.5 9h7v11a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 8.5 20Z", "M10.5 9V6h3v3", "M12 6V3.5h4.5", "M8.5 13.5h7"],
  // Regalo con moño (regalos, donativos, transferencias).
  regalo: ["M4 9h16v4H4Z", "M5.5 13v7.5h13V13", "M12 9v11.5", "M12 9C10 9 7.5 8.3 7.5 6.3C7.5 4.5 10.5 4.8 12 9Z", "M12 9c2 0 4.5-.7 4.5-2.7c0-1.8-3-1.5-4.5 2.7Z"],
};

// Un pictograma de lado `tam` centrado en (x, y), con su texto alternativo.
function pictograma(nombre, texto, x, y, tam) {
  const trazos = PICTOGRAMAS[nombre];
  if (!trazos) {
    return svg`<g role="img" aria-label=${texto}><circle cx=${x} cy=${y} r=${tam * 0.42} fill="none" stroke=${P.tinta3} stroke-width="1.3" />
      <text x=${x} y=${y + tam * 0.16} text-anchor="middle" font-size=${Math.max(10, tam * 0.45)} font-weight="700" fill=${P.tinta3}>${String(texto).charAt(0).toUpperCase()}</text></g>`;
  }
  const k = tam / 24;
  return svg`<g role="img" aria-label=${texto} transform=${`translate(${x - tam / 2},${y - tam / 2}) scale(${k})`} fill="none" stroke=${P.tinta3} stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    ${trazos.map((d) => svg`<path d=${d} vector-effect="non-scaling-stroke" />`)}
  </g>`;
}

// Parte un texto en renglones que caben en `ancho` px (tope `max`).
function partir(texto, ancho, tam, peso = 400, max = 2) {
  const palabras = String(texto ?? "").split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = "";
  for (const p of palabras) {
    const prueba = actual ? `${actual} ${p}` : p;
    if (!actual || anchoTexto(prueba, tam, peso) <= ancho) actual = prueba;
    else { lineas.push(actual); actual = p; }
  }
  if (actual) lineas.push(actual);
  return lineas.length > max ? [...lineas.slice(0, max - 1), lineas.slice(max - 1).join(" ")] : lineas;
}

// Curva de Bézier cúbica en t.
const bez = (a, b, c, d, t) => { const s = 1 - t; return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d; };
const r1 = (x) => Math.round(x * 10) / 10;

// datos: una fila por categoría y grupo. categoria(d), valor(d) (null = sin
// dato), serie(d) (el grupo; se omite con un solo grupo). categorias: lista
// de categorías (el orden lo da el valor). series: uno o dos grupos; el
// segundo va como contorno punteado. color(serie): color de identidad.
// maximo: tope FIJO de la escala (no depende del filtro; si un valor lo
// pasa, la escala crece hasta él). referencias: valores de los arcos
// rotulados (dos o tres). formato(v) y formatoRef(v): cifra y arcos.
// equivalencia(d): renglón en cursiva bajo la cifra (solo con un grupo).
// rotulo(c): nombre corto para el dibujo. pictograma(c): clave de
// PICTOGRAMAS. rotuloLargo: qué mide el largo, para la leyenda.
export function petalos(datos, {ancho, categoria, valor, rotulo = (c) => c, serie = () => null, categorias = null, series = [null], color = () => P.serie,
  maximo = null, referencias = null, formato = (v) => String(v), formatoRef = formato, equivalencia = null, pictograma: picto = () => null,
  rotuloLargo = "", globo: g}) {
  if (!datos.length) return vacio();
  const dos = series.length > 1;
  const celda = (c, s) => datos.find((d) => categoria(d) === c && (s == null || serie(d) === s)) ?? null;
  const val = (d) => { const v = d == null ? null : valor(d); return v == null || Number.isNaN(+v) ? null : +v; };
  const lista = categorias ?? [...new Set(datos.map(categoria))];
  // Orden con sentido (R75, P8): de mayor a menor según el primer grupo, en
  // el sentido de las manecillas desde arriba; «Sin dato» al final.
  const cats = lista.filter((c) => series.some((s) => celda(c, s)))
    .sort((a, b) => (val(celda(b, series[0])) ?? -Infinity) - (val(celda(a, series[0])) ?? -Infinity));
  const n = cats.length;
  if (!n) return vacio();
  const tope = Math.max(maximo ?? 0, ...datos.map((d) => val(d) ?? 0)) || 1;
  const refs = (referencias ?? [tope / 2, tope]).filter((t) => t > 0 && t <= tope);

  const angosto = ancho < 560;
  const tamNombre = angosto ? 11.5 : 12, tamCifra = angosto ? 12 : 13, tamEq = 11.5, renglon = angosto ? 14 : 15;
  const anchoRotulo = angosto ? 82 : 116;
  const conPicto = (R0) => R0 >= 58; // pictogramas dentro del círculo; si no cabe, junto al nombre

  // Renglones del rótulo de cada categoría (el ancho no depende del radio).
  const rotulos = (enRotulo) => cats.map((c) => {
    const a = celda(c, series[0]), b = dos ? celda(c, series[1]) : null;
    const va = val(a), vb = val(b);
    const lineas = [];
    const nombre = partir(rotulo(c), anchoRotulo - (enRotulo ? 18 : 0), tamNombre, 600, 2);
    nombre.forEach((t, i) => lineas.push({t, tam: tamNombre, peso: 600, tinta: P.tinta, picto: enRotulo && i === 0 ? c : null}));
    lineas.push({t: va == null ? SIN_DATO : formato(va), tam: tamCifra, peso: va == null ? 400 : 700, tinta: va == null ? P.tinta2 : P.tinta, marca: dos ? "lleno" : null, color: color(series[0])});
    if (dos) lineas.push({t: vb == null ? SIN_DATO : formato(vb), tam: tamCifra - 0.5, peso: vb == null ? 400 : 600, tinta: P.tinta2, marca: "punteado", color: color(series[1])});
    // La equivalencia no va en pantallas angostas: alarga los rótulos y
    // encoge el círculo; la tabla la conserva.
    if (!dos && equivalencia && va != null && !angosto) {
      const e = equivalencia(a);
      if (e) partir(e, anchoRotulo, tamEq, 400, 2).forEach((t) => lineas.push({t, tam: tamEq, peso: 400, tinta: P.tinta2, cursiva: true}));
    }
    for (const l of lineas) l.ancho = anchoTexto(l.t, l.tam, l.peso) + (l.marca ? 17 : 0) + (l.picto ? 18 : 0);
    return {c, a, b, va, vb, lineas, w: Math.max(...lineas.map((l) => l.ancho)), h: lineas.length * renglon};
  });

  // Acomodo completo para un radio exterior Rmax (centro en 0, 0).
  const acomodar = (Rmax) => {
    // Con pictogramas dentro, el círculo ocupa 38 % del radio; si no caben,
    // los pictogramas pasan al rótulo y el círculo se achica para dar largo
    // a los pétalos.
    const R0lleno = Math.max(30, Math.min(105, Rmax * 0.38));
    const enRotulo = !conPicto(R0lleno);
    const R0 = enRotulo ? Math.max(22, Rmax * 0.26) : R0lleno;
    const L = Rmax - R0;
    const s = (v) => (L * v) / tope;
    const rots = rotulos(enRotulo);
    // Arcos: todos se dibujan; se rotulan de afuera hacia adentro los que
    // dejan al menos 14 px con el rótulo anterior.
    const arcos = refs.map((t) => ({t, r: R0 + s(t)}));
    const rotulados = [];
    for (const a of [...arcos].sort((x, y) => y.r - x.r)) if (!rotulados.length || rotulados.at(-1).r - a.r >= 14) rotulados.push(a);
    // Hueco arriba para rotular los arcos: el ángulo que pide el rótulo más
    // ancho en el arco rotulado más chico.
    const anchoRef = Math.max(...rotulados.map((a) => anchoTexto(formatoRef(a.t), 11, 600))) + 10;
    const hueco = Math.max(0.3, Math.min(1.0, anchoRef / rotulados.at(-1).r));
    const paso = (2 * Math.PI - hueco) / n;
    const beta = paso * 0.49, rc = R0 * Math.cos(beta), hw = R0 * Math.sin(beta);
    const angulo = (k) => -Math.PI / 2 + hueco / 2 + paso * (k + 0.5);
    // Contorno de un pétalo: campana en coordenadas propias (u a lo largo de
    // la cuerda, w hacia afuera) llevada al ángulo. La punta cae EXACTAMENTE
    // en el radio R0 + s(v), así que el largo se lee contra los arcos.
    const petalo = (k, v) => {
      const th = angulo(k), co = Math.cos(th), si = Math.sin(th);
      const h = R0 + (v == null ? 10 : s(v)) - rc;
      const pt = (u, w) => [(rc + w) * co - u * si, (rc + w) * si + u * co];
      const ctl = [[-hw, 0], [-hw * 0.42, 0], [-hw * 0.3, h], [0, h], [hw * 0.3, h], [hw * 0.42, 0], [hw, 0]];
      const P2 = ctl.map(([u, w]) => pt(u, w));
      const f = (p) => p.map(r1).join(",");
      const d = `M${f(P2[0])}C${f(P2[1])} ${f(P2[2])} ${f(P2[3])}C${f(P2[4])} ${f(P2[5])} ${f(P2[6])}Z`;
      // Muestreo del contorno para que los rótulos no lo pisen.
      const puntos = [];
      for (const [i0] of [[0], [3]]) for (let t = 0; t <= 1.0001; t += 0.1) puntos.push([0, 1].map((j) => bez(P2[i0][j], P2[i0 + 1][j], P2[i0 + 2][j], P2[i0 + 3][j], t)));
      return {d, puntos, punta: R0 + (v == null ? 10 : s(v))};
    };
    const formas = cats.map((c, k) => ({a: petalo(k, rots[k].va), b: dos && rots[k].vb != null ? petalo(k, rots[k].vb) : null}));
    // Rótulos de los arcos, en el hueco de arriba.
    const cajasRef = rotulados.map(({t, r}) => { const w = anchoTexto(formatoRef(t), 11, 600) + 6; return {t, r, x: -w / 2, y: -r - 7, w, h: 14}; });
    // Rótulos de las puntas: arrancan junto a la punta más larga y se alejan
    // por su radio hasta no pisar otro rótulo, un pétalo ni el círculo.
    const caja = (k, r) => {
      const th = angulo(k), {w, h} = rots[k];
      const px = r * Math.cos(th), py = r * Math.sin(th);
      return {x: px - (w * (1 - Math.cos(th))) / 2, y: py - (h * (1 - Math.sin(th))) / 2, w, h, px, py};
    };
    const base = formas.map((f) => Math.max(f.a.punta, f.b?.punta ?? 0) + 6);
    const radio = [...base];
    const pisa = (A, B, m = 2) => A.x < B.x + B.w + m && B.x < A.x + A.w + m && A.y < B.y + B.h + m && B.y < A.y + A.h + m;
    const dentro = (A, [x, y], m = 2) => x > A.x - m && x < A.x + A.w + m && y > A.y - m && y < A.y + A.h + m;
    const tocaCirculo = (A) => Math.hypot(Math.max(A.x, Math.min(0, A.x + A.w)), Math.max(A.y, Math.min(0, A.y + A.h))) < R0 + 3;
    for (let vuelta = 0; vuelta < 120; vuelta++) {
      let movio = false;
      const cajas = cats.map((c, k) => caja(k, radio[k]));
      cats.forEach((c, k) => {
        const A = cajas[k];
        const choca = cajas.some((B, j) => j !== k && pisa(A, B) && (radio[k] < radio[j] || (radio[k] === radio[j] && k > j)))
          || cajasRef.some((B) => pisa(A, B))
          || formas.some((f) => [f.a, f.b].some((p) => p && p.puntos.some((q) => dentro(A, q))))
          || tocaCirculo(A);
        if (choca) { radio[k] += 4; movio = true; }
      });
      if (!movio) break;
    }
    const cajas = cats.map((c, k) => caja(k, radio[k]));
    // Caja que envuelve todo el dibujo.
    const rArco = Math.max(...arcos.map((a) => a.r));
    const xs = [-rArco, rArco, ...cajas.flatMap((b) => [b.x, b.x + b.w]), ...formas.flatMap((f) => [f.a, f.b].filter(Boolean).flatMap((p) => p.puntos.map((q) => q[0])))];
    const ys = [-rArco - 8, rArco, ...cajas.flatMap((b) => [b.y, b.y + b.h]), ...formas.flatMap((f) => [f.a, f.b].filter(Boolean).flatMap((p) => p.puntos.map((q) => q[1])))];
    return {R0, L, s, hueco, paso, angulo, formas, arcos, cajasRef, cajas, radio, base, rots, enRotulo,
      x0: Math.min(...xs) - 2, x1: Math.max(...xs) + 2, y0: Math.min(...ys) - 2, y1: Math.max(...ys) + 4};
  };
  // El radio más grande que cabe a lo ancho, probando de 300 px hacia abajo.
  // Encoger el círculo amontona los rótulos y los empuja hacia afuera, así
  // que no se encoge «lo que sobra»: se prueba cada tamaño. Si ninguno cabe,
  // queda el que menos sobra y el SVG se escala con max-width.
  let A = null, Rmax = 0;
  for (let R = Math.min(300, ancho / 2); R >= 50; R -= 6) {
    const B = acomodar(R);
    if (!A || B.x1 - B.x0 < A.x1 - A.x0) { A = B; Rmax = R; }
    if (B.x1 - B.x0 <= ancho) { A = B; Rmax = R; break; }
  }
  const {R0, angulo, formas, arcos: arcosR, cajasRef, cajas, radio, base, rots, enRotulo} = A;
  const W = Math.ceil(A.x1 - A.x0), H = Math.ceil(A.y1 - A.y0);
  // Todo se dibuja con el centro del círculo en (0, 0), dentro de un grupo
  // trasladado.
  const marcasVivas = [];
  const vivo = (nodo, d, c, s0, i) => {
    const dato = {...(d ?? {}), _categoria: c, _serie: s0, _sinDato: val(d) == null, _color: color(s0)};
    nodo.style.setProperty("--i", i);
    if (g) globoEn(nodo, g, dato);
    marcasVivas.push(dato);
    return nodo;
  };

  // Arcos de referencia (detrás de los pétalos) con su rótulo en el hueco.
  const arcos = svg`<g aria-hidden="true">${arcosR.map((b) => svg`<circle cx="0" cy="0" r=${r1(b.r)} fill="none" stroke=${P.regla} stroke-width="0.9" stroke-dasharray="1.5 3.5" />`)}</g>`;
  const rotRef = svg`<g aria-hidden="true">${cajasRef.map((b) => svg`<text x="0" y=${r1(-b.r + 4)} text-anchor="middle" font-size="11" font-weight="600" fill=${P.tinta2} stroke=${P.fondo} stroke-width="3.5" paint-order="stroke">${formatoRef(b.t)}</text>`)}</g>`;

  // Pétalos del primer grupo (rellenos) y, encima, contornos del segundo.
  const rellenos = cats.map((c, k) => {
    const {a, va} = rots[k];
    const f = formas[k].a;
    const nodo = va == null
      ? svg`<g class="marca-viva pt-petalo pt-sin-dato" tabindex="0"><path class="pt-forma" d=${f.d} fill=${P.sinDato} stroke=${P.bordeFuerte} stroke-dasharray="3 2" /></g>`
      : svg`<g class="marca-viva pt-petalo" tabindex="0"><path class="pt-forma" d=${f.d} fill=${color(series[0])} stroke=${P.fondo} stroke-width="0.8" /></g>`;
    return vivo(nodo, a, c, series[0], k);
  });
  const contornos = dos ? cats.map((c, k) => {
    const f = formas[k].b;
    if (!f) return null;
    const nodo = svg`<g class="marca-viva pt-petalo pt-contorno" tabindex="0">
      <path d=${f.d} fill="none" stroke=${P.fondo} stroke-width="4.5" stroke-linejoin="round" />
      <path class="pt-forma" d=${f.d} fill="none" stroke=${color(series[1])} stroke-width="2.2" stroke-dasharray="5 3" stroke-linejoin="round" />
    </g>`;
    return vivo(nodo, rots[k].b, c, series[1], n + k);
  }).filter(Boolean) : [];

  // Círculo central y pictogramas frente a cada pétalo.
  const disco = svg`<circle aria-hidden="true" cx="0" cy="0" r=${r1(R0)} fill=${P.fondo} stroke=${P.bordeFuerte} stroke-width="1" />`;
  const tamPicto = Math.min(30, R0 * 0.34, R0 * 0.64 * A.paso * 0.85);
  const pictos = enRotulo ? [] : cats.map((c, k) => {
    const th = angulo(k);
    return pictograma(picto(c), rotulo(c), r1(R0 * 0.64 * Math.cos(th)), r1(R0 * 0.64 * Math.sin(th)), tamPicto);
  });

  // Rótulos de las puntas, con línea guía si se alejaron de su pétalo.
  const textos = cats.map((c, k) => {
    const b = cajas[k], r = rots[k];
    const th = angulo(k);
    const guia = radio[k] - base[k] > 10
      ? svg`<line x1=${r1(base[k] * Math.cos(th))} y1=${r1(base[k] * Math.sin(th))} x2=${r1(b.px)} y2=${r1(b.py)} stroke=${P.regla} stroke-width="0.8" />`
      : "";
    return svg`<g aria-hidden="true">${guia}${r.lineas.flatMap((l, i) => {
      const y = r1(b.y + renglon * i + l.tam * 0.85);
      let x = b.x;
      const piezas = [];
      if (l.picto) { piezas.push(pictograma(picto(l.picto), rotulo(l.picto), r1(x + 7), r1(y - l.tam * 0.33), 15)); x += 18; }
      if (l.marca === "lleno") { piezas.push(svg`<rect x=${r1(x)} y=${r1(y - 9)} width="11" height="10" rx="2" fill=${l.color} />`); x += 17; }
      if (l.marca === "punteado") { piezas.push(svg`<line x1=${r1(x)} x2=${r1(x + 12)} y1=${r1(y - 4)} y2=${r1(y - 4)} stroke=${l.color} stroke-width="2.2" stroke-dasharray="3.5 2" />`); x += 17; }
      piezas.push(svg`<text x=${r1(x)} y=${y} font-size=${l.tam} font-weight=${l.peso} font-style=${l.cursiva ? "italic" : "normal"} fill=${l.tinta}>${l.t}</text>`);
      return piezas;
    })}</g>`;
  });

  const resumen = cats.map((c, k) => `${rotulo(c)}: ${series.map((s0, j) => { const v = j ? rots[k].vb : rots[k].va; return `${s0 ? s0 + " " : ""}${v == null ? SIN_DATO : formato(v)}`; }).join(", ")}`).join("; ");
  const dibujo = svg`<svg class="petalos" role="group" width=${W} height=${H} viewBox="0 0 ${W} ${H}"
    aria-label=${`${n} pétalos alrededor de un círculo${dos ? ", el segundo grupo en contorno punteado" : ""}; el largo desde el círculo es ${rotuloLargo || "el valor"}. ${resumen}.`}
    style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <g transform=${`translate(${r1(-A.x0)},${r1(-A.y0)})`}>${arcos}${rellenos}${disco}${pictos}${contornos}${rotRef}${textos}</g>
  </svg>`;

  // Leyenda: qué mide el largo y, con dos grupos, cuál es cuál.
  const muestra = (tipo, c) => svg`<svg width="24" height="22" aria-hidden="true" style="overflow:visible">
    <path d="M1,21C7,21 8,3 12,3C16,3 17,21 23,21" fill=${tipo === "lleno" ? c : "none"} stroke=${tipo === "lleno" ? "none" : c} stroke-width="2" stroke-dasharray=${tipo === "lleno" ? "none" : "3.5 2"} />
    <line x1="0" x2="24" y1="21.5" y2="21.5" stroke=${P.bordeFuerte} /></svg>`;
  const leyenda = html`<div class="pt-leyendas">
    ${rotuloLargo ? html`<span class="leyenda-item pt-clave">${muestra("lleno", dos ? P.contexto : color(series[0]))}<span>Largo desde el círculo: ${rotuloLargo}</span></span>` : ""}
    ${dos ? html`<span class="leyenda-item">${muestra("lleno", color(series[0]))}<span>${series[0]}</span></span>
      <span class="leyenda-item">${muestra("punteado", color(series[1]))}<span>${series[1]}</span></span>` : ""}
  </div>`;
  const nodo = html`<div class="forma pt-forma-contenedor">${leyenda}${dibujo}</div>`;
  nodo.filas = marcasVivas;
  nodo.radio = {interior: R0, exterior: Rmax};
  return nodo;
}
