// scripts/muestra_atlas_c.mjs
// Genera los DATOS DE MUESTRA de las formas adaptadas del atlas que agrega el
// agente C a la página de mapas (círculos anidados, círculo con barra y
// minimapa), en src/data/muestra/ con el prefijo atlas_c_.
//
// Son valores SINTÉTICOS con la forma de un censo (población de 5 años y más
// por entidad, con discapacidad, hablante de lengua indígena, lugar de
// nacimiento y migración reciente): no describen a ninguna población real.
// Las magnitudes son del orden de las de México, perturbadas con la semilla.
// Toda figura que los usa lleva el rótulo «Datos de muestra». Al empezar un
// libro se sustituyen por los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da el mismo archivo. No toca
// los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_c.mjs
//
// Archivo que escribe:
//   atlas_c_entidades.csv   una fila por entidad y año (2010, 2020):
//     poblacion             población residente de 5 años y más
//     discapacidad, hli     personas con discapacidad y hablantes de lengua
//                           indígena (con su error estándar en puntos y sus
//                           casos en la muestra; vacío = sin dato)
//     nacidos               personas nacidas en la entidad que viven en
//                           cualquier entidad del país
//     llegan, salen         personas que llegaron de otra entidad y que se
//                           fueron a otra entidad en los cinco años previos

import {writeFileSync, mkdirSync} from "node:fs";
import {ENTIDADES} from "../src/components/geografia.js";

const SEMILLA = 20261207;
const DIR = "src/data/muestra";
mkdirSync(DIR, {recursive: true});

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
const W = (o, resto = 1) => Object.fromEntries(ENTIDADES.map((e) => [e.cve, o[e.cve] ?? resto]));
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
// Error estándar de una proporción (en puntos) con efecto de diseño 2.2.
const errorProporcion = (p, casos, deff = 2.2) => 100 * Math.sqrt(deff * (p / 100) * (1 - p / 100) / Math.max(casos, 1));

// Población de 5 años y más en 2020 (orden de magnitud real, redondeado) y su
// crecimiento desde 2010.
const POBLACION = W({"01": 1310000, "02": 3480000, "03": 735000, "04": 860000, "05": 2880000, "06": 680000, "07": 5070000, "08": 3460000, "09": 8640000, "10": 1690000, "11": 5640000, "12": 3260000, "13": 2850000, "14": 7790000, "15": 15790000, "16": 4420000, "17": 1830000, "18": 1150000, "19": 5450000, "20": 3820000, "21": 6110000, "22": 2200000, "23": 1720000, "24": 2620000, "25": 2800000, "26": 2730000, "27": 2230000, "28": 3270000, "29": 1250000, "30": 7490000, "31": 2160000, "32": 1510000});
const CRECE = W({"23": 0.32, "03": 0.27, "22": 0.24, "19": 0.19, "01": 0.18, "02": 0.17, "15": 0.14, "05": 0.13, "26": 0.13, "31": 0.14, "06": 0.13, "29": 0.14, "18": 0.14, "12": 0.03, "09": 0.01, "30": 0.06, "20": 0.07, "16": 0.06, "32": 0.08, "10": 0.08}, 0.1);
// Parte con discapacidad (2020) y hablante de lengua indígena (2020).
const DISC = W({"32": 0.069, "18": 0.066, "16": 0.064, "06": 0.063, "10": 0.062, "20": 0.061, "12": 0.06, "24": 0.059, "31": 0.058, "04": 0.056, "17": 0.057, "27": 0.055, "13": 0.055, "21": 0.054, "30": 0.054, "25": 0.053, "08": 0.051, "11": 0.051, "14": 0.05,
  "26": 0.05, "28": 0.05, "29": 0.05, "01": 0.048, "09": 0.049, "03": 0.046, "05": 0.047, "15": 0.043, "02": 0.043, "22": 0.045, "19": 0.041, "07": 0.042, "23": 0.038}, 0.05);
const HLI = W({"20": 0.31, "07": 0.28, "31": 0.24, "12": 0.15, "13": 0.12, "23": 0.11, "04": 0.09, "21": 0.09, "24": 0.09, "30": 0.08, "18": 0.05, "16": 0.03, "08": 0.03, "15": 0.03, "27": 0.03, "10": 0.02, "26": 0.02, "17": 0.02, "29": 0.02, "03": 0.02, "09": 0.015, "02": 0.015, "22": 0.015, "25": 0.01, "14": 0.007}, 0.004);
// Migración de toda la vida: residentes / nacidos − 1. Positiva: la entidad
// tiene más residentes que personas nacidas en ella (gana población).
const VIDA = W({"23": 0.62, "02": 0.42, "03": 0.38, "15": 0.24, "22": 0.27, "19": 0.2, "17": 0.16, "06": 0.14, "01": 0.12, "28": 0.12, "26": 0.1, "08": 0.1, "04": 0.1, "05": 0.05, "29": 0.06, "14": 0.03, "18": 0.02,
  "09": -0.2, "32": -0.21, "10": -0.15, "30": -0.17, "20": -0.16, "12": -0.13, "16": -0.11, "24": -0.09, "07": -0.07, "21": -0.07, "13": -0.04, "11": -0.04, "25": -0.07, "27": -0.05, "31": -0.02}, 0);
// Migración reciente (cinco años) en partes de la población: llegan y salen.
const LLEGA = W({"23": 0.075, "03": 0.07, "22": 0.055, "02": 0.045, "01": 0.04, "19": 0.035, "17": 0.035, "06": 0.04, "15": 0.03, "29": 0.03, "13": 0.03, "18": 0.03}, 0.022);
const SALE = W({"09": 0.055, "12": 0.035, "30": 0.03, "32": 0.03, "10": 0.03, "27": 0.03, "20": 0.025, "07": 0.02, "16": 0.025, "25": 0.03, "04": 0.03, "03": 0.035, "23": 0.035, "06": 0.032}, 0.024);

const filas = [];
for (const e of ENTIDADES) {
  const ruido = 1 + normal(0, 0.03);
  const p20 = Math.round(POBLACION[e.cve] * ruido / 10) * 10;
  for (const anio of [2010, 2020]) {
    const poblacion = anio === 2020 ? p20 : Math.round(p20 / (1 + CRECE[e.cve] * (1 + normal(0, 0.05))) / 10) * 10;
    const factor = anio === 2020 ? 380 : 450; // personas por caso de la muestra
    const casosTotal = Math.round(poblacion / factor);
    // Discapacidad: algo menor en 2010. Hablantes: una parte algo mayor en 2010.
    const pDisc = acotar(DISC[e.cve] * (anio === 2020 ? 1 : 0.88) * (1 + normal(0, 0.04)), 0.02, 0.1);
    const pHli = acotar(HLI[e.cve] * (anio === 2020 ? 1 : 1.06) * (1 + normal(0, 0.05)), 0.002, 0.4);
    const casosDisc = Math.round(casosTotal * pDisc);
    const casosHli = Math.round(casosTotal * pHli);
    // Un hueco a propósito: en 2010 la muestra de hablantes de Aguascalientes
    // es tan chica que no se publica (la forma dibuja y rotula «Sin dato»).
    const sinHli = anio === 2010 && e.cve === "01";
    const vida = VIDA[e.cve] * (anio === 2020 ? 1 : 0.92) + normal(0, 0.008);
    const nacidos = Math.round(poblacion / (1 + vida) / 10) * 10;
    const llegan = Math.round(poblacion * LLEGA[e.cve] * (anio === 2020 ? 1 : 1.08) * (1 + normal(0, 0.06)) / 10) * 10;
    const salen = Math.round(poblacion * SALE[e.cve] * (anio === 2020 ? 1 : 1.05) * (1 + normal(0, 0.06)) / 10) * 10;
    filas.push({
      cve_ent: e.cve, entidad: e.nombre, region: e.region, anio, poblacion,
      discapacidad: Math.round(poblacion * pDisc), discapacidad_ee: r3(errorProporcion(100 * pDisc, casosTotal)), discapacidad_casos: casosDisc,
      hli: sinHli ? null : Math.round(poblacion * pHli), hli_ee: sinHli ? null : r3(errorProporcion(100 * pHli, casosTotal)), hli_casos: sinHli ? null : casosHli,
      nacidos, llegan, salen,
    });
  }
}
csv("atlas_c_entidades.csv", ["cve_ent", "entidad", "region", "anio", "poblacion", "discapacidad", "discapacidad_ee", "discapacidad_casos", "hli", "hli_ee", "hli_casos", "nacidos", "llegan", "salen"], filas);
