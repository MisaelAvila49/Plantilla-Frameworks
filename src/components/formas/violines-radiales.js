// formas/violines-radiales.js
// ¿Cómo se reparten las unidades chicas (municipios) dentro de cada unidad
// grande (entidad), y cuáles entidades son parejas por dentro y cuáles no?
// Un rayo por entidad sale de un círculo interior. Sobre el rayo, cada
// municipio es un punto: su DISTANCIA al círculo interior es su porcentaje,
// en escala lineal y fija (anillos punteados rotulados), y su ÁREA es su
// población. Detrás de los puntos, una hoja translúcida es la densidad de
// los municipios a lo largo del rayo (un violín radial): ancha donde se
// juntan muchos municipios, delgada donde hay pocos; una hoja corta y gorda
// es una entidad pareja, una larga y delgada, una entidad desigual. Una raya
// atraviesa cada hoja en la mediana de sus municipios, que va escrita junto
// al nombre de la entidad en el borde.
// Técnica de Nadieh Bremer, «MotiveMix» (póster para Kantar Consulting,
// 2019): un rayo por estado de EE. UU., los condados como círculos por
// propensión y población, y una hoja con la distribución de los condados.
// Es una excepción a R75 (formas radiales) aprobada en REGLAS P8 con sus
// condiciones: cifra escrita en cada marca grande (la mediana de cada
// entidad), escala fija con anillos rotulados, largo lineal desde un radio
// interior fijo (el área de los puntos, con raíz), orden por la mediana o
// por región, y entrada sin animación continua.
// El ÁNGULO NO MIDE NADA: solo reparte las entidades, en el sentido de las
// manecillas del reloj desde arriba. Hay un hueco arriba para los rótulos
// de los anillos. En pantallas de menos de 520 px se dibujan violines
// horizontales en filas, con las mismas escalas.
// La hoja es una estimación de densidad con núcleo gaussiano de ancho FIJO
// en la unidad del valor (4 % del dominio): no depende de la entidad ni del
// filtro. Cuenta municipios, no personas.
// No: unidades grandes con menos de unos 5 unidades chicas (la hoja inventa
// una forma), más de unas 40 unidades grandes, ni comparar con precisión
// medianas cercanas (lollipop o puntos con intervalo).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {entero, pct, pctEje} from "../formato.js";
import {vacio} from "./comun.js";
import {recorrido} from "./recorrido.js";
import {anchoTexto} from "./anotaciones.js";

const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const rad = (g) => (g * Math.PI) / 180;

// Densidad de los valores sobre una rejilla del dominio, normalizada para
// que integre 1 en la unidad del valor. Devuelve [[v, densidad], …] recortada
// donde la densidad cae bajo el 2 % de su pico.
export function densidadFija(valores, [d0, d1], {banda, pasos = 90} = {}) {
  const h = banda ?? (d1 - d0) * 0.04, n = valores.length;
  const k = 1 / (n * h * Math.sqrt(2 * Math.PI));
  const lo = Math.max(d0, d3.min(valores) - 2.5 * h), hi = Math.min(d1, d3.max(valores) + 2.5 * h);
  const rejilla = d3.range(pasos + 1).map((i) => lo + ((hi - lo) * i) / pasos);
  const curva = rejilla.map((v) => [v, k * d3.sum(valores, (x) => Math.exp(-0.5 * ((v - x) / h) ** 2))]);
  const pico = d3.max(curva, (c) => c[1]);
  const vivos = curva.filter((c) => c[1] >= pico * 0.02);
  return vivos.length >= 2 ? vivos : curva;
}

// violinesRadiales(datos, {ancho, ...})
//   grupo(d): clave de la unidad grande; nombreGrupo(clave), corto(clave),
//   regionDe(clave) (para el orden «region»).
//   valor(d): porcentaje; tamano(d): población (área del punto).
//   dominio: [0, 100] FIJO; anillos: [25, 50, 75, 100]; textoAnillo(v).
//   tamanoMax: la población del punto más grande posible (fija).
//   referencias: tamaños de la leyenda ([1e4, 1e5, 1e6]); textoTamano(v).
//   orden: "mediana" | "region"; centro: texto del círculo interior.
//   globo: el de cada punto (recibe la fila); globoGrupo: el de cada hoja
//   (recibe {clave, nombre, corto, region, mediana, n, min, max, q1, q3}).
export function violinesRadiales(datos, {ancho, grupo, nombreGrupo, corto = nombreGrupo, regionDe = () => "", regiones = [],
  valor, tamano, tamanoMax, dominio = [0, 100], anillos = [25, 50, 75, 100], textoAnillo = (v) => `${pctEje(v)} %`,
  textoValor = (v) => pct(v), referencias = [1e4, 1e5, 1e6], textoTamano = (v) => entero(v), textoMedida = "porcentaje",
  orden = "mediana", centro = "", variante = "auto", unidad = "municipios", unidadGrupo = "entidades", globo: g = null, globoGrupo = null}) {
  const validos = datos.filter((d) => valor(d) != null && !Number.isNaN(+valor(d)));
  if (!validos.length) return vacio();
  const [d0, d1] = dominio;
  const banda = (d1 - d0) * 0.04;
  const grupos = d3.groups(validos, grupo).map(([clave, filas]) => {
    const vs = filas.map((d) => +valor(d)).sort((a, b) => a - b);
    return {clave, nombre: nombreGrupo(clave), corto: corto(clave), region: regionDe(clave), filas, n: filas.length,
      mediana: d3.quantileSorted(vs, 0.5), q1: d3.quantileSorted(vs, 0.25), q3: d3.quantileSorted(vs, 0.75), min: vs[0], max: vs.at(-1),
      curva: densidadFija(vs, dominio, {banda})};
  });
  const porMediana = (a, b) => b.mediana - a.mediana || a.nombre.localeCompare(b.nombre, "es");
  let lista;
  if (orden === "region") {
    lista = [];
    regiones.forEach((r, k) => {
      const deR = grupos.filter((x) => x.region === r).sort(porMediana);
      if (!deR.length) return;
      if (lista.length) lista.push({hueco: true, region: r});
      lista.push(...deR.map((x, i) => ({...x, primero: i === 0, ultimo: i === deR.length - 1})));
    });
    lista.push(...grupos.filter((x) => !regiones.includes(x.region)).sort(porMediana));
  } else lista = [...grupos].sort(porMediana);
  const nG = grupos.length;
  const tipo = variante === "auto" ? (ancho < 520 ? "filas" : "radial") : variante;
  const rTope = acotar(Math.min(ancho, 900) * (tipo === "filas" ? 0.016 : 0.013), 4, 11);
  const radioPunto = (p) => Math.max(1.1, rTope * Math.sqrt(Math.min(+p || 0, tamanoMax) / tamanoMax));
  // Ancho de la hoja: tanh de la densidad, con la escala de una entidad cuya
  // desviación es 5 % del dominio en el tope.
  const K = Math.sqrt(2 * Math.PI) * (d1 - d0) * 0.05;
  const mitad = (dens, wmax) => wmax * Math.tanh((K * dens));

  // ------------------------------------------------------------ leyenda
  const refs = referencias.filter((v) => v <= tamanoMax);
  const rR = refs.map(radioPunto), altoRef = 2 * rTope + 16;
  const anchos = refs.map((v, i) => Math.max(2 * rR[i], anchoTexto(textoTamano(v), 11)) + 10);
  const xR = anchos.map((_, i) => d3.sum(anchos.slice(0, i)) + anchos[i] / 2);
  const leyenda = html`<div class="vr-leyenda">
    <span class="leyenda-item"><svg width="58" height="22" aria-hidden="true">
      <path d="M2,11C12,2 26,4 40,9C48,11 52,11 56,11C52,11 48,11 40,13C26,18 12,20 2,11Z" fill=${P.serie} fill-opacity="0.2" stroke=${P.serie} stroke-opacity="0.45" stroke-width="0.8" />
      <circle cx="12" cy="11" r="3.4" fill=${P.serie} fill-opacity="0.8" /><circle cx="22" cy="11" r="2" fill=${P.serie} fill-opacity="0.8" /><circle cx="36" cy="11" r="1.4" fill=${P.serie} fill-opacity="0.8" />
      <line x1="18" x2="18" y1="3" y2="19" stroke=${P.tinta} stroke-width="1.6" />
    </svg><span>La hoja es la densidad de los ${unidad}: ancha donde se juntan muchos. La raya es la mediana, escrita junto al nombre</span></span>
    <span class="leyenda-item"><svg width=${d3.sum(anchos)} height=${altoRef} role="img" aria-label=${`Tamaño de los puntos: ${refs.map(textoTamano).join(", ")}`}>
      ${refs.map((v, i) => svg`<g><circle cx=${xR[i]} cy=${2 * rTope + 1 - rR[i]} r=${rR[i]} fill=${P.serie} fill-opacity="0.75" /><text x=${xR[i]} y=${altoRef - 1} font-size="11" text-anchor="middle" fill=${P.tinta2}>${textoTamano(v)}</text></g>`)}
    </svg><span>Área del punto: población del ${unidad.replace(/s$/, "")}</span></span>
  </div>`;

  const nodosDe = new Map();
  const hoja = (x, d, contenido) => {
    const nodo = svg`<path class="vr-hoja marca-viva" tabindex="0" d=${contenido} fill=${P.serie} fill-opacity="0.18" stroke=${P.serie} stroke-opacity="0.5" stroke-width="0.8" />`;
    const datoHoja = {clave: x.clave, nombre: x.nombre, corto: x.corto, region: x.region, mediana: x.mediana, n: x.n, min: x.min, max: x.max, q1: x.q1, q3: x.q3};
    if (globoGrupo) globoEn(nodo, globoGrupo, datoHoja);
    else nodo.setAttribute("aria-label", `${x.nombre}: mediana ${textoValor(x.mediana)} de ${x.n} ${unidad}`);
    nodosDe.set(x.clave, [nodo]);
    return nodo;
  };
  const punto = (x, d, cx, cy) => {
    const nodo = svg`<circle class="vr-punto marca-viva" tabindex="0" cx=${cx.toFixed(1)} cy=${cy.toFixed(1)} r=${radioPunto(tamano(d)).toFixed(2)} fill=${P.serie} fill-opacity="0.78" stroke=${P.fondo} stroke-width="0.5" />`;
    if (g) globoEn(nodo, g, d);
    nodosDe.get(x.clave).push(nodo);
    return nodo;
  };
  // Puntos de mayor a menor, para que los chicos queden encima.
  const enOrden = (x) => [...x.filas].sort((a, b) => (tamano(b) ?? 0) - (tamano(a) ?? 0));
  const terminar = (cuerpo, tipoDibujo) => {
    // Teclado: una parada por entidad (su hoja) y las flechas recorren sus
    // municipios de menor a mayor porcentaje.
    for (const nodos of nodosDe.values()) {
      const [h, ...ps] = nodos;
      ps.sort((a, b) => +a.__v - +b.__v);
      recorrido([h, ...ps]);
    }
    const nodo = html`<div class="forma violines-radiales">${leyenda}${cuerpo}</div>`;
    nodo.filas = grupos;
    nodo.variante = tipoDibujo;
    return nodo;
  };

  // ------------------------------------------------------------ en filas
  if (tipo === "filas") {
    const W = ancho, col = 84, x0 = col + 4, x1 = W - 10;
    const xv = (v) => x0 + ((acotar(v, d0, d1) - d0) / (d1 - d0)) * (x1 - x0);
    const alto = 24, arriba = 30, cabecera = 20;
    let y = arriba;
    const filas = [];
    for (const x of lista) {
      if (x.hueco || (orden === "region" && x.primero && !filas.length)) {
        filas.push(svg`<text x="0" y=${y + 14} font-size="11.5" font-weight="700" fill=${P.tinta2} aria-hidden="true">${x.region}</text>`);
        y += cabecera;
        if (x.hueco) continue;
      }
      const cy = y + alto / 2, wmax = alto * 0.42;
      const arribaH = x.curva.map(([v, dd]) => `${xv(v).toFixed(1)},${(cy - mitad(dd, wmax)).toFixed(1)}`);
      const abajoH = [...x.curva].reverse().map(([v, dd]) => `${xv(v).toFixed(1)},${(cy + mitad(dd, wmax)).toFixed(1)}`);
      const h = hoja(x, null, `M${arribaH.join("L")}L${abajoH.join("L")}Z`);
      const circulos = enOrden(x).map((d) => { const c = punto(x, d, xv(+valor(d)), cy); c.__v = +valor(d); return c; });
      const xm = xv(x.mediana);
      filas.push(svg`<g class="vr-fila">
        <text x="0" y=${cy + 4} font-size="11.5" font-weight="700" fill=${P.tinta}>${x.corto}</text>
        <text x=${col} y=${cy + 4} font-size="11" text-anchor="end" fill=${P.tinta2}>${textoValor(x.mediana)}</text>
        <line x1=${x0} x2=${x1} y1=${cy} y2=${cy} stroke=${P.rejilla} stroke-width="0.8" aria-hidden="true" />
        ${h}${circulos}
        <line x1=${xm} x2=${xm} y1=${cy - Math.max(6, mitad(d3.max(x.curva, (c) => c[1]), wmax)) - 1} y2=${cy + Math.max(6, mitad(d3.max(x.curva, (c) => c[1]), wmax)) + 1} stroke=${P.tinta} stroke-width="1.6" pointer-events="none" aria-hidden="true" />
      </g>`);
      y += alto;
    }
    const H = y + 6;
    const anillosV = anillos.filter((v) => v >= d0 && v <= d1);
    const cuerpo = svg`<svg class="vr-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`${nG} ${unidadGrupo} en filas: cada punto es uno de sus ${unidad}, colocado según su ${textoMedida}; la hoja es su densidad y la raya, la mediana.`} style="max-width:100%;height:auto;font-family:var(--sans-serif)">
      <g aria-hidden="true">
        <text x="0" y="12" font-size="11" fill=${P.tinta2}>Mediana</text>
        ${anillosV.map((v) => svg`<g><line x1=${xv(v)} x2=${xv(v)} y1=${arriba - 6} y2=${H - 4} stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />
          <text x=${xv(v)} y=${arriba - 10} font-size="10.5" text-anchor=${v === d1 ? "end" : v === d0 ? "start" : "middle"} fill=${P.tinta2}>${textoAnillo(v)}</text></g>`)}
      </g>
      ${filas}
    </svg>`;
    return terminar(cuerpo, "filas");
  }

  // -------------------------------------------------------------- radial
  const S = Math.min(ancho, 920);
  const Lt = Math.max(...grupos.map((x) => Math.max(anchoTexto(x.corto, 11.5, 700), anchoTexto(textoValor(x.mediana), 10.5)))) + 8;
  const conRegion = orden === "region";
  const R = S / 2 - Lt - (conRegion ? 30 : 10);
  if (R < 140) return violinesRadiales(datos, {ancho, grupo, nombreGrupo, corto, regionDe, regiones, valor, tamano, tamanoMax, dominio, anillos, textoAnillo, textoValor, referencias, textoTamano, textoMedida, orden, centro, variante: "filas", unidad, unidadGrupo, globo: g, globoGrupo});
  const r0 = R * 0.3;
  const radio = (v) => r0 + ((acotar(v, d0, d1) - d0) / (d1 - d0)) * (R - r0);
  const W = S, cx = S / 2, cy = S / 2, H = S;
  // Ranuras: una por entidad, una por hueco entre regiones y 1.6 arriba
  // para los rótulos de los anillos.
  const libre = 1.6, ranuras = lista.length + libre;
  const angulo = (i) => -90 + ((i + libre / 2 + 0.5) * 360) / ranuras;
  const paso = rad(360 / ranuras);
  const pos = (a, r) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
  const arcos = [];
  const rayos = lista.map((x, i) => {
    if (x.hueco) return "";
    const a = angulo(i), c = Math.cos(rad(a)), s = Math.sin(rad(a));
    // Punto a distancia r del centro y desplazado w a lo ancho del rayo.
    const p = (r, w) => `${(cx + c * r - s * w).toFixed(1)},${(cy + s * r + c * w).toFixed(1)}`;
    const ancho1 = (r) => Math.min(13, 0.46 * r * paso);
    const ida = x.curva.map(([v, dd]) => p(radio(v), mitad(dd, ancho1(radio(v)))));
    const vuelta = [...x.curva].reverse().map(([v, dd]) => p(radio(v), -mitad(dd, ancho1(radio(v)))));
    const h = hoja(x, null, `M${ida.join("L")}L${vuelta.join("L")}Z`);
    const circulos = enOrden(x).map((d) => { const [px, py] = pos(a, radio(+valor(d))); const n = punto(x, d, px, py); n.__v = +valor(d); return n; });
    const rm = radio(x.mediana), wm = Math.max(5, mitad(d3.max(x.curva, (cc) => cc[1]), ancho1(rm)) + 2);
    const derecha = c >= -1e-6, giro = derecha ? a : a + 180;
    const [lx, ly] = pos(a, R + 6);
    if (conRegion && x.primero) arcos.push({region: x.region, desde: i});
    if (conRegion && x.ultimo) arcos.at(-1).hasta = i;
    return svg`<g class="vr-rayo">
      <line x1=${pos(a, r0)[0]} y1=${pos(a, r0)[1]} x2=${pos(a, R)[0]} y2=${pos(a, R)[1]} stroke=${P.rejilla} stroke-width="0.8" aria-hidden="true" />
      ${h}${circulos}
      <line x1=${p(rm, -wm).split(",")[0]} y1=${p(rm, -wm).split(",")[1]} x2=${p(rm, wm).split(",")[0]} y2=${p(rm, wm).split(",")[1]} stroke=${P.tinta} stroke-width="1.6" pointer-events="none" aria-hidden="true" />
      <text transform=${`translate(${lx.toFixed(1)},${ly.toFixed(1)}) rotate(${giro.toFixed(2)})`} text-anchor=${derecha ? "start" : "end"} fill=${P.tinta} aria-hidden="true">
        <tspan x="0" dy="-0.12em" font-size="11.5" font-weight="700">${x.corto}</tspan>
        <tspan x="0" dy="1.1em" font-size="10.5" fill=${P.tinta2}>${textoValor(x.mediana)}</tspan>
      </text>
    </g>`;
  });
  // Arcos de región (orden por región): fuera de los rótulos.
  const Ra = R + Lt + 12;
  const arcoRegion = ({region, desde, hasta}) => {
    const a0 = angulo(desde) - 180 / ranuras * 0.8, a1 = angulo(hasta) + 180 / ranuras * 0.8;
    const [x0, y0] = pos(a0, Ra), [x1, y1] = pos(a1, Ra), am = (a0 + a1) / 2;
    const [tx, ty] = pos(am, Ra + 12);
    const cm = Math.cos(rad(am));
    return svg`<g aria-hidden="true"><path d=${`M${x0},${y0}A${Ra},${Ra} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`} fill="none" stroke=${P.bordeFuerte} stroke-width="1.2" />
      <text x=${tx} y=${ty + 4} font-size="11.5" font-weight="700" text-anchor=${Math.abs(cm) < 0.3 ? "middle" : cm > 0 ? "start" : "end"} fill=${P.tinta2}>${region}</text></g>`;
  };
  const anillosV = anillos.filter((v) => v > d0 && v <= d1);
  const partes = String(centro).split("\n");
  const cuerpo = svg`<svg class="vr-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`${nG} ${unidadGrupo} alrededor de un círculo: en cada rayo, sus ${unidad} como puntos a una distancia que es su ${textoMedida} y con un área que es su población; la hoja es su densidad y la raya, la mediana. El ángulo solo reparte.`} style="max-width:100%;height:auto;font-family:var(--sans-serif);overflow:visible">
    <g aria-hidden="true">
      <circle cx=${cx} cy=${cy} r=${r0} fill="none" stroke=${P.borde} stroke-width="1" />
      ${anillosV.map((v) => svg`<circle cx=${cx} cy=${cy} r=${radio(v)} fill="none" stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />`)}
      ${[d0, ...anillosV].map((v) => svg`<text x=${cx} y=${cy - radio(v) - 3} font-size="10.5" text-anchor="middle" fill=${P.tinta2} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${textoAnillo(v)}</text>`)}
      ${partes.map((t, i) => svg`<text x=${cx} y=${cy + (i - (partes.length - 1) / 2) * 16 + 5} font-size="13" font-weight="600" text-anchor="middle" fill=${P.tinta2}>${t}</text>`)}
      ${arcos.map(arcoRegion)}
    </g>
    ${rayos}
  </svg>`;
  return terminar(cuerpo, "radial");
}
