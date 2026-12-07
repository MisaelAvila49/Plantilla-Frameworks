// scripts/muestra_autores_o.mjs
// Genera los DATOS DE MUESTRA de tres formas adaptadas de visualizadores de
// referencia (agente O):
//   - casas en el mosaico (técnica de Lázaro Gamio y Fernando Baptista):
//     servicios de la vivienda por entidad en tres censos;
//   - capas translúcidas (técnica de Marco Hernández): hablantes de cada
//     una de 68 lenguas por entidad;
//   - polígono con bultos (técnica de Federica Fragapane): gasto de los
//     hogares en ocho rubros por entidad y edición de una encuesta.
//
// Son valores SINTÉTICOS con la forma de los censos de 2000, 2010 y 2020 y
// de la ENIGH 2020, 2022 y 2024: no describen a ninguna población real.
// Toda figura que los usa lleva el rótulo «Datos de muestra». Al empezar un
// libro se sustituyen por los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_autores_o.mjs
//
// Archivos que escribe (src/data/muestra/):
//   autores_o_viviendas.csv  viviendas particulares habitadas con drenaje,
//                            agua entubada, internet, piso de tierra y
//                            hacinamiento, por entidad, censo y grupo
//                            (todas las viviendas o las viviendas con
//                            hablantes de lengua indígena). Internet no se
//                            preguntó en 2000: va vacío.
//   autores_o_lenguas.csv    hablantes de cada lengua por entidad; los
//                            totales nacionales son los de
//                            atlas_b_lenguas.csv (mismo nombre de lengua).
//   autores_o_poblacion.csv  población de 3 años y más por entidad (2020).
//   autores_o_gasto.csv      gasto medio trimestral de los hogares que
//                            gastan en cada rubro (pesos de 2024) y
//                            porcentaje de hogares con gasto en él, por
//                            entidad y edición; algunas celdas vacías a
//                            propósito (estimación no publicable).

import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {ENTIDADES} from "../src/components/geografia.js";

const SEMILLA = 20261208;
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

// Rezago de cada entidad (0 = menos, 1 = más), de muestra: ordena a las
// entidades como lo suelen hacer los índices de marginación.
const REZAGO = {
  "01": 0.18, "02": 0.12, "03": 0.2, "04": 0.55, "05": 0.1, "06": 0.25, "07": 1, "08": 0.25, "09": 0.02, "10": 0.4,
  "11": 0.42, "12": 0.95, "13": 0.62, "14": 0.22, "15": 0.38, "16": 0.58, "17": 0.4, "18": 0.42, "19": 0.05, "20": 0.97,
  "21": 0.66, "22": 0.33, "23": 0.36, "24": 0.62, "25": 0.3, "26": 0.2, "27": 0.55, "28": 0.3, "29": 0.45, "30": 0.75,
  "31": 0.5, "32": 0.45,
};

// ------------------------------------------------------- 1. viviendas
// Viviendas particulares habitadas en 2020 (miles) y viviendas con al menos
// una persona hablante de lengua indígena (miles): las mismas magnitudes de
// scripts/muestra_atlas_b.mjs. En 2010 y 2000 hay menos viviendas.
const VIVIENDAS = {
  "01": [386, 1.1], "02": [1149, 19], "03": [240, 8], "04": [262, 32], "05": [915, 3], "06": [229, 2.3],
  "07": [1356, 420], "08": [1144, 33], "09": [2757, 55], "10": [503, 15], "11": [1659, 6], "12": [976, 150],
  "13": [859, 130], "14": [2321, 26], "15": [4568, 160], "16": [1286, 52], "17": [568, 15], "18": [364, 20],
  "19": [1653, 30], "20": [1146, 420], "21": [1726, 210], "22": [670, 11], "23": [570, 75], "24": [776, 75],
  "25": [867, 13], "26": [904, 22], "27": [702, 33], "28": [1060, 10], "29": [354, 10], "30": [2399, 230],
  "31": [656, 210], "32": [462, 1.05],
};
const CENSOS = [2000, 2010, 2020];
const CRECE = {2000: 0.62, 2010: 0.8, 2020: 1};
// Porcentaje de cada rasgo según el rezago (m) y el censo (paso 0, 1, 2).
const RASGOS = {
  drenaje: (m, k) => 100 - (7 + 46 * m) * 0.56 ** k,
  agua: (m, k) => 100 - (5 + 33 * m) * 0.6 ** k,
  internet: (m, k) => (k === 0 ? null : k === 1 ? 33 - 27 * m : 76 - 52 * m),
  piso: (m, k) => [1.5 + 38 * m ** 1.3, 0.9 + 18 * m ** 1.3, 0.4 + 10 * m ** 1.3][k],
  hacinamiento: (m, k) => [14 + 36 * m, 10 + 27 * m, 6 + 19 * m][k],
};
const viviendas = [];
for (const e of ENTIDADES) {
  const [total, hablantes] = VIVIENDAS[e.cve];
  // Un ruido por entidad y rasgo, el mismo en los tres censos (la entidad
  // conserva su lugar relativo), más un ruido chico por censo.
  const ruido = Object.fromEntries(Object.keys(RASGOS).map((r) => [r, normal(0, 0.05)]));
  for (const [grupo, miles] of [["todas", total], ["hablantes", hablantes]]) {
    // Las viviendas con hablantes tienen más rezago que las demás de su
    // entidad, menos en las ciudades grandes, donde se parecen más.
    const base = REZAGO[e.cve];
    const m0 = grupo === "todas" ? base : acotar(base + (1 - base) * (0.32 + normal(0, 0.06)), 0, 1.05);
    CENSOS.forEach((anio, k) => {
      const den = Math.round(miles * 1000 * CRECE[anio] * (1 + normal(0, 0.02)));
      const fila = {cve_ent: e.cve, entidad: e.nombre, region: e.region, censo: anio, grupo, viviendas: den};
      for (const [r, f] of Object.entries(RASGOS)) {
        const m = acotar(m0 + ruido[r] + normal(0, 0.015), 0, 1.1);
        const p = f(m, k);
        fila[r] = p == null ? null : Math.round(den * acotar(p, 0.2, 99.7) / 100);
      }
      viviendas.push(fila);
    });
  }
}
csv("autores_o_viviendas.csv", ["cve_ent", "entidad", "region", "censo", "grupo", "viviendas", "drenaje", "agua", "internet", "piso", "hacinamiento"], viviendas);

// ------------------------------------------------------- 2. lenguas
// Totales nacionales de atlas_b_lenguas.csv; aquí se reparten entre las
// entidades: la mayor parte en las entidades donde la lengua es de origen
// (pesos), una parte que migró a los destinos habituales y un resto chico.
const lenguasB = readFileSync(`${DIR}/atlas_b_lenguas.csv`, "utf8").trim().split(/\r?\n/).slice(1)
  .map((l) => l.split(",")).filter((c) => c[0] === "Todo el país").map((c) => ({lengua: c[1], familia: c[2], hablantes: +c[4]}));
// Entidades de origen y su peso relativo (de muestra, con la geografía
// conocida de cada lengua).
const ORIGEN = {
  "Náhuatl": {21: 27, 30: 20, 13: 15, 12: 11, 24: 8, 15: 3, 29: 1.5, 17: 1.2, 9: 1.5, 16: 0.6, 18: 0.4, 10: 0.3},
  "Maya": {31: 68, 23: 23, 4: 8},
  "Tseltal": {7: 96, 27: 1, 4: 1, 23: 1},
  "Tsotsil": {7: 97, 27: 0.6, 23: 0.6},
  "Mixteco": {20: 50, 12: 27, 21: 5, 2: 4, 25: 2, 3: 1.5, 26: 1.5, 17: 1.5},
  "Zapoteco": {20: 86, 30: 3},
  "Otomí": {13: 38, 15: 33, 22: 8, 30: 6, 11: 2, 21: 3, 16: 1},
  "Totonaco": {30: 52, 21: 45},
  "Ch'ol": {7: 83, 27: 7, 4: 6, 23: 2},
  "Mazateco": {20: 84, 30: 7, 21: 4},
  "Huasteco": {24: 55, 30: 42, 28: 1},
  "Mazahua": {15: 88, 16: 6},
  "Tlapaneco": {12: 95, 17: 2},
  "Chinanteco": {20: 86, 30: 11},
  "Purépecha": {16: 90, 14: 3, 2: 1},
  "Mixe": {20: 92, 30: 4},
  "Tarahumara": {8: 97, 26: 1},
  "Zoque": {7: 85, 20: 8, 27: 3},
  "Tojolabal": {7: 99},
  "Huichol": {14: 45, 18: 45, 10: 5, 32: 3},
  "Amuzgo": {12: 85, 20: 13},
  "Chatino": {20: 97},
  "Tepehuano del sur": {10: 85, 18: 10, 32: 3},
  "Popoluca de la Sierra": {30: 99},
  "Mayo": {26: 75, 25: 24},
  "Cora": {18: 92, 10: 5},
  "Triqui": {20: 55, 2: 15, 3: 8, 25: 5},
  "Chontal de Tabasco": {27: 98},
  "Huave": {20: 97},
  "Yaqui": {26: 95},
  "Popoloca": {21: 97},
  "Cuicateco": {20: 90, 30: 6},
  "Pame": {24: 95, 22: 4},
  "Mam": {7: 97},
  "Q'anjob'al": {7: 85, 4: 7, 23: 6},
  "Tepehuano del norte": {8: 97},
  "Tepehua": {30: 50, 13: 45, 21: 4},
  "Chontal de Oaxaca": {20: 96},
  "Chuj": {7: 90, 4: 8},
  "Chichimeco jonaz": {11: 95},
  "Guarijío": {26: 50, 8: 46},
  "Sayulteco": {30: 98},
  "Q'eqchí'": {4: 60, 23: 20, 7: 18},
  "Matlatzinca": {15: 95},
  "Akateko": {4: 40, 7: 30, 23: 25},
  "Pima": {8: 60, 26: 37},
  "Chocholteco": {20: 82, 21: 12},
  "Tlahuica": {15: 90, 17: 8},
  "Lacandón": {7: 98},
  "Seri": {26: 99},
  "Jakalteko": {7: 70, 4: 22, 23: 6},
  "K'iche'": {4: 50, 7: 30, 23: 17},
  "Kickapoo": {5: 92, 26: 4},
  "Kumiai": {2: 96},
  "Texistepequeño": {30: 99},
  "Ixcateco": {20: 98},
  "Paipai": {2: 98},
  "Pápago": {26: 96},
  "Kaqchikel": {7: 60, 4: 35},
  "Cucapá": {2: 70, 26: 28},
  "Qato'k": {7: 97},
  "Ixil": {4: 55, 7: 25, 23: 18},
  "Teko": {7: 97},
  "Oluteco": {30: 99},
  "Kiliwa": {2: 99},
  "Awakateko": {4: 95},
  "Ayapaneco": {27: 99},
  "Ku'ahl": {2: 99},
};
// Destinos habituales de la migración y su peso.
const DESTINOS = {9: 9, 15: 10, 19: 5, 2: 5, 14: 4, 23: 4, 25: 3, 26: 3, 28: 2, 17: 2, 21: 2, 30: 2, 22: 2, 3: 1.5, 11: 1, 5: 1};
const cveDe = (n) => String(n).padStart(2, "0");
const lenguas = [];
for (const l of lenguasB) {
  const origen = ORIGEN[l.lengua];
  if (!origen) throw new Error(`Falta el origen de ${l.lengua}`);
  // Fracción que migró y fracción repartida al azar, según el tamaño.
  const migra = l.hablantes >= 30000 ? acotar(normal(0.07, 0.02), 0.03, 0.12) : l.hablantes >= 1000 ? acotar(normal(0.035, 0.01), 0.01, 0.06) : 0;
  const resto = l.hablantes >= 30000 ? 0.012 : l.hablantes >= 1000 ? 0.004 : 0;
  const pesos = new Map(ENTIDADES.map((e) => [e.cve, 0]));
  const sumaO = Object.values(origen).reduce((a, b) => a + b, 0);
  for (const [k, w] of Object.entries(origen)) pesos.set(cveDe(k), pesos.get(cveDe(k)) + (1 - migra - resto) * w / sumaO);
  if (migra) {
    // Cada lengua elige sus destinos: los del mapa, con ruido; las chicas solo tres.
    let dest = Object.entries(DESTINOS).map(([k, w]) => [cveDe(k), w * (0.4 + 1.2 * azar())]);
    if (l.hablantes < 30000) dest = dest.sort((a, b) => b[1] - a[1]).slice(0, 3);
    const sd = dest.reduce((a, [, w]) => a + w, 0);
    for (const [k, w] of dest) pesos.set(k, pesos.get(k) + migra * w / sd);
  }
  if (resto) {
    const r = ENTIDADES.map((e) => [e.cve, azar()]);
    const sr = r.reduce((a, [, w]) => a + w, 0);
    for (const [k, w] of r) pesos.set(k, pesos.get(k) + resto * w / sr);
  }
  // Reparto entero que conserva el total nacional (restos mayores).
  const exactos = [...pesos].map(([k, w]) => ({k, x: w * l.hablantes}));
  const enteros = exactos.map((e) => ({...e, n: Math.floor(e.x), f: e.x - Math.floor(e.x)}));
  let falta = l.hablantes - enteros.reduce((a, e) => a + e.n, 0);
  for (const e of [...enteros].sort((a, b) => b.f - a.f)) { if (falta <= 0) break; e.n++; falta--; }
  for (const e of enteros) if (e.n > 0) lenguas.push({lengua: l.lengua, familia: l.familia, cve_ent: e.k, hablantes: e.n});
}
csv("autores_o_lenguas.csv", ["lengua", "familia", "cve_ent", "hablantes"], lenguas);

// Población de 3 años y más por entidad, 2020 (de muestra, del orden del
// censo): la de 5 años y más de atlas_c_entidades.csv más el 3.5 %.
const atlasC = readFileSync(`${DIR}/atlas_c_entidades.csv`, "utf8").trim().split(/\r?\n/).slice(1).map((l) => l.split(","))
  .filter((c) => c[3] === "2020").map((c) => ({cve_ent: c[0], entidad: c[1], region: c[2], poblacion: Math.round(+c[4] * 1.035)}));
csv("autores_o_poblacion.csv", ["cve_ent", "entidad", "region", "poblacion"], atlasC);

// ------------------------------------------------------- 3. gasto
// Ocho rubros de la ENIGH. Gasto medio trimestral de los hogares que gastan
// en el rubro (pesos de 2024) y porcentaje de hogares que gastan en él, en
// todo el país en 2024; cada entidad se aparta según su rezago.
const RUBROS = [
  ["Alimentos, bebidas y tabaco", 16500, 99.6],
  ["Vivienda y servicios", 5600, 97],
  ["Vestido y calzado", 2600, 54],
  ["Artículos y servicios para la casa", 3000, 88],
  ["Cuidados de la salud", 3100, 62],
  ["Cuidados personales", 3300, 98],
  ["Transporte y comunicaciones", 9800, 93],
  ["Educación y esparcimiento", 6900, 68],
];
// Cada edición frente a 2024: monto real y hogares que gastan (la pandemia
// bajó la educación y el transporte en 2020).
const EDICION = {
  2020: {monto: 0.93, pct: {"Educación y esparcimiento": -9, "Transporte y comunicaciones": -3, "Vestido y calzado": -8, "Cuidados de la salud": 3}},
  2022: {monto: 0.97, pct: {"Educación y esparcimiento": -3, "Vestido y calzado": -2}},
  2024: {monto: 1, pct: {}},
};
// Hogares por entidad: las viviendas de 2020 con 1.5 % más.
const gasto = [];
for (const e of ENTIDADES) {
  const m = REZAGO[e.cve];
  const ingreso = 1.32 - 0.62 * m + normal(0, 0.04);
  const desvio = Object.fromEntries(RUBROS.map(([r]) => [r, normal(0, 0.05)]));
  for (const anio of [2020, 2022, 2024]) {
    const ed = EDICION[anio];
    const hogares = Math.round(VIVIENDAS[e.cve][0] * 1000 * (anio === 2020 ? 1.015 : anio === 2022 ? 1.04 : 1.07));
    for (const [rubro, monto, pct] of RUBROS) {
      // Los rubros que no son de primera necesidad se separan más entre entidades.
      const elastico = rubro.startsWith("Alimentos") ? 0.55 : rubro.startsWith("Vivienda") ? 0.8 : 1.15;
      const g = monto * ed.monto * (1 + (ingreso - 1) * elastico) * (1 + desvio[rubro] + normal(0, 0.02));
      const p = acotar(pct + (ed.pct[rubro] ?? 0) - (pct > 95 ? 1.5 : 22) * (m - 0.4) + normal(0, pct > 95 ? 0.4 : 2.2), 5, 99.9);
      const casos = Math.round(hogares * 0.0028 * p / 100 + 60);
      // Error estándar con efecto de diseño: el gasto varía mucho entre hogares.
      const ee = g * 1.4 / Math.sqrt(casos) * Math.sqrt(2.2);
      const eeP = 100 * Math.sqrt(2.2 * (p / 100) * (1 - p / 100) / Math.max(casos, 1));
      // Celdas no publicables, de muestra: pocos casos en un rubro de poca
      // frecuencia en una entidad chica.
      const noPublicable = (e.cve === "03" && rubro.startsWith("Educación") && anio === 2020) || (e.cve === "06" && rubro.startsWith("Vestido") && anio === 2020)
        || (e.cve === "29" && rubro.startsWith("Cuidados de la salud") && anio === 2022) || (e.cve === "04" && rubro.startsWith("Educación") && anio === 2024);
      gasto.push({
        cve_ent: e.cve, entidad: e.nombre, region: e.region, anio, rubro,
        gasto: noPublicable ? null : Math.round(g), gasto_ee: noPublicable ? null : Math.round(ee),
        pct: noPublicable ? null : r3(p), pct_ee: noPublicable ? null : r3(eeP),
        hogares_con: noPublicable ? null : Math.round(hogares * p / 100), hogares, casos: noPublicable ? null : casos,
      });
    }
  }
}
csv("autores_o_gasto.csv", ["cve_ent", "entidad", "region", "anio", "rubro", "gasto", "gasto_ee", "pct", "pct_ee", "hogares_con", "hogares", "casos"], gasto);
