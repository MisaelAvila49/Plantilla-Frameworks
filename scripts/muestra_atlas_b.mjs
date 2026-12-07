// scripts/muestra_atlas_b.mjs
// Genera los DATOS DE MUESTRA de dos formas adaptadas del «Atlante
// geopolitico dell'acqua»: la hoja en espejo (dos grupos lado a lado en cada
// región o entidad) y la escala con nombre (cada lengua a la altura de su
// valor, con un ancho que cuenta sus localidades). Escribe en
// src/data/muestra/ con el prefijo atlas_b_.
//
// Son valores SINTÉTICOS con la forma del Censo de Población y Vivienda 2020
// (cuestionario ampliado para las viviendas, cuestionario básico para las
// lenguas): no describen a ninguna población real. Toda figura que los usa
// lleva el rótulo «Datos de muestra». Al empezar un libro se sustituyen por
// los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_b.mjs
//
// Archivos que escribe:
//   atlas_b_servicios.csv  viviendas con cada servicio, con y sin hablantes de
//                          lengua indígena, por entidad, región y país
//   atlas_b_lenguas.csv    hablantes de cada una de 68 agrupaciones
//                          lingüísticas por región y en el país: cuántos
//                          hablan también español, cuántos tienen 60 años o
//                          más, cuántos tienen de 3 a 14 años y en cuántas
//                          localidades se habla

import {writeFileSync, mkdirSync} from "node:fs";
import {ENTIDADES, REGIONES} from "../src/components/geografia.js";

const SEMILLA = 20261207;
const DIR = "src/data/muestra";
mkdirSync(DIR, {recursive: true});

// Generador con semilla (mulberry32) y normal por Box-Muller.
let estado = SEMILLA >>> 0;
const azar = () => {
  estado = (estado + 0x6d2b79f5) >>> 0;
  let t = estado;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const normal = (media = 0, desv = 1) => media + desv * Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(2 * Math.PI * azar());
const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const r3 = (v) => (v == null ? "" : Math.round(v * 1000) / 1000);
const csv = (nombre, columnas, filas) => {
  const texto = [columnas.join(","), ...filas.map((f) => columnas.map((c) => {
    const x = f[c];
    if (x == null) return "";
    const s = String(x);
    return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(","))].join("\n") + "\n";
  writeFileSync(`${DIR}/${nombre}`, texto);
  console.log(`${nombre}: ${filas.length} filas`);
};
// Error estándar de una proporción con efecto de diseño (muestra por
// conglomerados): no es la fórmula binomial pura.
const errorProporcion = (p, casos, deff = 2.2) => 100 * Math.sqrt(deff * (p / 100) * (1 - p / 100) / Math.max(casos, 1));

// ------------------------------------------------- 1. servicios de la vivienda
// Viviendas particulares habitadas (miles) y viviendas con al menos una
// persona hablante de lengua indígena, por entidad. Magnitudes del orden del
// Censo 2020; la fracción de muestra es la del cuestionario ampliado de
// muestra de la Plantilla.
const VIVIENDAS = {
  "01": [386, 1.1], "02": [1149, 19], "03": [240, 8], "04": [262, 32], "05": [915, 3], "06": [229, 2.3],
  "07": [1356, 420], "08": [1144, 33], "09": [2757, 55], "10": [503, 15], "11": [1659, 6], "12": [976, 150],
  "13": [859, 130], "14": [2321, 26], "15": [4568, 160], "16": [1286, 52], "17": [568, 15], "18": [364, 20],
  "19": [1653, 30], "20": [1146, 420], "21": [1726, 210], "22": [670, 11], "23": [570, 75], "24": [776, 75],
  "25": [867, 13], "26": [904, 22], "27": [702, 33], "28": [1060, 10], "29": [354, 10], "30": [2399, 230],
  "31": [656, 210], "32": [462, 1.05],
};
const FRACCION_MUESTRA = 0.025;
// Nivel de cada servicio: [sin hablantes, con hablantes] en todo el país, y
// cuánto se aparta cada región (puntos; el sur, abajo).
const SERVICIOS = {
  "Agua entubada": {base: [97.2, 84.5], region: {"Norte": [0.8, 3], "Centro-Occidente": [0.2, 2], "Centro": [0.5, 3], "Sur-Sureste": [-2.5, -4]}, tope: 99.6},
  "Drenaje": {base: [96.4, 79], region: {"Norte": [1, 5], "Centro-Occidente": [0, 2], "Centro": [1, 6], "Sur-Sureste": [-2, -5]}, tope: 99.5},
  "Electricidad": {base: [99.2, 96.2], region: {"Norte": [0.3, -1.5], "Centro-Occidente": [0.2, 0.5], "Centro": [0.4, 1.5], "Sur-Sureste": [-0.3, -0.5]}, tope: 99.9},
  "Internet": {base: [55, 19.5], region: {"Norte": [7, 12], "Centro-Occidente": [-1, 6], "Centro": [4, 9], "Sur-Sureste": [-9, -4]}, tope: 92},
};
// Ajuste propio de cada entidad: igual para todos los servicios, para que la
// misma entidad quede arriba o abajo de forma coherente.
const AJUSTE = new Map(ENTIDADES.map((e) => [e.cve, acotar(normal(0, 0.9), -1.6, 1.6)]));
const GRUPOS = [["con", "Con hablantes"], ["sin", "Sin hablantes"]];

const filasServ = [];
for (const [servicio, s] of Object.entries(SERVICIOS)) {
  const porEntidad = [];
  for (const e of ENTIDADES) {
    const [totalMiles, hliMiles] = VIVIENDAS[e.cve];
    for (const [grupo, texto] of GRUPOS) {
      const k = grupo === "sin" ? 0 : 1;
      const den = Math.round((grupo === "con" ? hliMiles : totalMiles - hliMiles) * 1000 * (0.97 + 0.06 * azar()));
      const casos = Math.round(den * FRACCION_MUESTRA);
      const hueco = 100 - s.base[k];
      // El ajuste de la entidad pesa más donde hay más hueco por cerrar.
      const p = acotar(s.base[k] + s.region[e.region][k] + AJUSTE.get(e.cve) * Math.min(hueco, 45) * (grupo === "con" ? 0.2 : 0.16) + normal(0, Math.min(hueco, 45) * 0.04), s.base[k] * 0.4, s.tope + (grupo === "sin" ? 0 : -1.5));
      const num = Math.round(den * p / 100);
      porEntidad.push({e, grupo, texto, den, num, casos});
    }
  }
  const fila = (nivel, clave, nombre, region, grupo, texto, num, den, casos) => {
    // Con menos de 30 viviendas en la muestra la proporción no se publica.
    const publicable = casos >= 30;
    const p = publicable ? 100 * num / den : null;
    return {nivel, clave, nombre, region, servicio, grupo, texto, num: publicable ? num : "", den, pct: r3(p), ee: publicable ? r3(errorProporcion(p, casos)) : "", casos};
  };
  for (const x of porEntidad) filasServ.push(fila("entidad", x.e.cve, x.e.nombre, x.e.region, x.grupo, x.texto, x.num, x.den, x.casos));
  const suma = (lista) => lista.reduce((a, x) => ({num: a.num + x.num, den: a.den + x.den, casos: a.casos + x.casos}), {num: 0, den: 0, casos: 0});
  for (const r of REGIONES) for (const [grupo, texto] of GRUPOS) {
    const t = suma(porEntidad.filter((x) => x.e.region === r && x.grupo === grupo));
    filasServ.push(fila("region", r, r, r, grupo, texto, t.num, t.den, t.casos));
  }
  for (const [grupo, texto] of GRUPOS) {
    const t = suma(porEntidad.filter((x) => x.grupo === grupo));
    filasServ.push(fila("pais", "00", "Todo el país", "", grupo, texto, t.num, t.den, t.casos));
  }
}
csv("atlas_b_servicios.csv", ["nivel", "clave", "nombre", "region", "servicio", "grupo", "texto", "num", "den", "pct", "ee", "casos"], filasServ);

// ---------------------------------------------------------- 2. las lenguas
// [agrupación, familia, región de origen, hablantes en el país, localidades
//  donde se habla, % que habla también español, % de 60 años o más]
// Magnitudes plausibles, no cifras publicadas. Las lenguas muy vitales tienen
// pocos mayores y menos bilingüismo; las que están en riesgo, lo contrario.
const N = "Norte", CO = "Centro-Occidente", C = "Centro", S = "Sur-Sureste";
const LENGUAS = [
  ["Náhuatl", "Yuto-nahua", C, 1651000, 15600, 92, 17], ["Maya", "Maya", S, 774800, 3800, 95, 22],
  ["Tseltal", "Maya", S, 589100, 3900, 64, 7], ["Tsotsil", "Maya", S, 550300, 3500, 66, 7],
  ["Mixteco", "Oto-mangue", S, 526600, 4200, 85, 15], ["Zapoteco", "Oto-mangue", S, 490800, 3600, 90, 22],
  ["Otomí", "Oto-mangue", C, 298900, 3000, 95, 22], ["Totonaco", "Totonaco-tepehua", S, 256300, 1700, 86, 18],
  ["Ch'ol", "Maya", S, 254700, 1800, 75, 8], ["Mazateco", "Oto-mangue", S, 237200, 1300, 80, 13],
  ["Huasteco", "Maya", CO, 168700, 1200, 92, 18], ["Mazahua", "Oto-mangue", C, 153800, 900, 98, 22],
  ["Tlapaneco", "Oto-mangue", S, 147400, 800, 72, 8], ["Chinanteco", "Oto-mangue", S, 144400, 900, 85, 14],
  ["Purépecha", "Tarasca", CO, 142500, 600, 92, 17], ["Mixe", "Mixe-zoque", S, 139800, 700, 82, 13],
  ["Tarahumara", "Yuto-nahua", N, 91600, 3800, 70, 9], ["Zoque", "Mixe-zoque", S, 74000, 600, 90, 18],
  ["Tojolabal", "Maya", S, 67000, 450, 82, 9], ["Huichol", "Yuto-nahua", CO, 60300, 900, 75, 7],
  ["Amuzgo", "Oto-mangue", S, 59900, 260, 70, 10], ["Chatino", "Oto-mangue", S, 52100, 380, 78, 10],
  ["Tepehuano del sur", "Yuto-nahua", N, 44400, 700, 68, 7], ["Popoluca de la Sierra", "Mixe-zoque", S, 41100, 210, 85, 12],
  ["Mayo", "Yuto-nahua", N, 38500, 520, 99, 30], ["Cora", "Yuto-nahua", CO, 33200, 380, 80, 9],
  ["Triqui", "Oto-mangue", S, 32700, 160, 82, 8], ["Chontal de Tabasco", "Maya", S, 30100, 120, 99, 35],
  ["Huave", "Huave", S, 19800, 30, 88, 12], ["Yaqui", "Yuto-nahua", N, 19400, 160, 97, 15],
  ["Popoloca", "Oto-mangue", C, 16500, 70, 96, 25], ["Cuicateco", "Oto-mangue", S, 13000, 110, 95, 28],
  ["Pame", "Oto-mangue", CO, 11900, 190, 92, 15], ["Mam", "Maya", S, 11400, 140, 97, 25],
  ["Q'anjob'al", "Maya", S, 10900, 90, 85, 12], ["Tepehuano del norte", "Yuto-nahua", N, 9100, 260, 85, 10],
  ["Tepehua", "Totonaco-tepehua", C, 8900, 40, 93, 22], ["Chontal de Oaxaca", "Chontal de Oaxaca", S, 3500, 30, 99, 40],
  ["Chuj", "Maya", S, 3000, 40, 80, 12], ["Chichimeco jonaz", "Oto-mangue", CO, 2300, 8, 92, 14],
  ["Guarijío", "Yuto-nahua", N, 2100, 60, 90, 12], ["Sayulteco", "Mixe-zoque", S, 1800, 5, 100, 45],
  ["Q'eqchí'", "Maya", S, 1500, 25, 75, 12], ["Matlatzinca", "Oto-mangue", C, 1200, 4, 99, 45],
  ["Akateko", "Maya", S, 1200, 18, 90, 12], ["Pima", "Yuto-nahua", N, 800, 22, 98, 30],
  ["Chocholteco", "Oto-mangue", S, 800, 12, 100, 55], ["Tlahuica", "Oto-mangue", C, 700, 3, 99, 35],
  ["Lacandón", "Maya", S, 700, 4, 88, 12], ["Seri", "Seri", N, 700, 3, 85, 10],
  ["Jakalteko", "Maya", S, 700, 14, 96, 30], ["K'iche'", "Maya", S, 600, 16, 97, 35],
  ["Kickapoo", "Álgica", N, 400, 2, 70, 10], ["Kumiai", "Yumano", N, 300, 6, 98, 40],
  ["Texistepequeño", "Mixe-zoque", S, 300, 3, 100, 55], ["Ixcateco", "Oto-mangue", S, 200, 2, 100, 70],
  ["Paipai", "Yumano", N, 200, 4, 95, 30], ["Pápago", "Yuto-nahua", N, 200, 9, 99, 40],
  ["Kaqchikel", "Maya", S, 200, 7, 98, 40], ["Cucapá", "Yumano", N, 150, 3, 99, 40],
  ["Qato'k", "Maya", S, 100, 4, 99, 40], ["Ixil", "Maya", S, 100, 5, 95, 25],
  ["Teko", "Maya", S, 60, 3, 98, 35], ["Oluteco", "Mixe-zoque", S, 50, 2, 100, 65],
  ["Kiliwa", "Yumano", N, 40, 2, 100, 60], ["Awakateko", "Maya", S, 24, 2, 100, 35],
  ["Ayapaneco", "Mixe-zoque", S, 15, 1, 100, 70], ["Ku'ahl", "Yumano", N, 9, 1, 100, 60],
];
if (LENGUAS.length !== 68) throw new Error(`Se esperaban 68 agrupaciones y hay ${LENGUAS.length}.`);
// A dónde migran los hablantes de cada región de origen (parte de los que
// viven fuera de ella).
const DESTINO = {
  [N]: {[CO]: 0.35, [C]: 0.4, [S]: 0.25}, [CO]: {[N]: 0.45, [C]: 0.4, [S]: 0.15},
  [C]: {[N]: 0.35, [CO]: 0.25, [S]: 0.4}, [S]: {[N]: 0.3, [CO]: 0.15, [C]: 0.55},
};
const filasLen = [];
for (const [lengua, familia, origen, hablantes, localidades, bil, mayores] of LENGUAS) {
  // Proporción de niñas y niños de 3 a 14 años: alta donde la lengua se
  // transmite (pocos mayores, poco bilingüismo), casi nula donde no.
  const ninos = acotar(34 - 0.62 * mayores - 0.06 * (bil - 60) + normal(0, 1.5), 0.3, 33);
  // Fuera de su región vive entre 3 y 16 % de los hablantes.
  const fuera = acotar(0.03 + 0.13 * azar(), 0.03, 0.16);
  const reparto = Object.fromEntries(REGIONES.map((r) => [r, r === origen ? 1 - fuera : fuera * DESTINO[origen][r]]));
  const pais = {hablantes: 0, localidades: 0, espanol: 0, mayores: 0, ninos: 0};
  const porRegion = REGIONES.map((r) => {
    const h = Math.round(hablantes * reparto[r] * (r === origen ? 1 : 0.85 + 0.3 * azar()));
    const enOrigen = r === origen;
    // Fuera de su región los hablantes son sobre todo adultos en edad de
    // trabajar y casi todos hablan español.
    const pBil = enOrigen ? acotar(bil + normal(0, 0.8), 40, 100) : acotar(100 - (100 - bil) * 0.25, 40, 100);
    const pMay = enOrigen ? acotar(mayores + normal(0, 0.8), 1, 85) : acotar(mayores * (0.45 + 0.2 * azar()), 0.5, 85);
    const pNin = enOrigen ? ninos : acotar(ninos * (0.35 + 0.25 * azar()), 0.2, 33);
    const loc = h === 0 ? 0 : Math.max(1, Math.round(localidades * (enOrigen ? 0.92 - fuera * 1.4 : (h / hablantes) ** 0.85 * 1.6)));
    const x = {lengua, familia, origen, region: r, hablantes: h, localidades: loc,
      espanol: Math.round(h * pBil / 100), mayores: Math.round(h * pMay / 100), ninos: Math.round(h * pNin / 100)};
    for (const k of Object.keys(pais)) pais[k] += x[k];
    return x;
  }).filter((x) => x.hablantes > 0);
  filasLen.push({lengua, familia, origen, region: "Todo el país", ...pais}, ...porRegion);
}
csv("atlas_b_lenguas.csv", ["region", "lengua", "familia", "origen", "hablantes", "localidades", "espanol", "mayores", "ninos"], filasLen);
