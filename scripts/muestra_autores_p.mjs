// scripts/muestra_autores_p.mjs
// Genera los DATOS DE MUESTRA de la flor de intervalos (florIntervalo,
// técnica de Nadieh Bremer en «The Expression Agenda», Article 19, 2017):
// cinco servicios de la vivienda por entidad, con el error estándar de
// diseño de cada porcentaje, para todas las viviendas y para las viviendas
// con al menos una persona hablante de lengua indígena.
//
// Son valores SINTÉTICOS con la forma del cuestionario ampliado del Censo de
// Población y Vivienda 2020: no describen a ninguna población real. Toda
// figura que los usa lleva el rótulo «Datos de muestra». Al empezar un libro
// se sustituyen por los datos reales y este script se retira.
//
// El error estándar no es binomial puro: lleva un efecto de diseño de 2.2
// (muestra por conglomerados), el mismo que usan los demás generadores. Las
// viviendas con hablantes son pocas en varias entidades, así que sus
// intervalos son mucho más anchos; con menos de 30 viviendas en la muestra
// el porcentaje no se publica (queda vacío, nunca en cero).
//
// La semilla es fija: correr el script dos veces da el mismo archivo.
//
//   Uso:  node scripts/muestra_autores_p.mjs
//
// Archivo que escribe:
//   autores_p_viviendas.csv  cve_ent, entidad, region, servicio, grupo
//                            (todas | hablantes), num, den, pct, ee, casos;
//                            32 entidades y el país (cve_ent 00)

import {writeFileSync, mkdirSync} from "node:fs";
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
const errorProporcion = (p, casos, deff = 2.2) => 100 * Math.sqrt(deff * (p / 100) * (1 - p / 100) / Math.max(casos, 1));

// Viviendas particulares habitadas y viviendas con hablantes (miles), del
// orden del Censo 2020 (las mismas magnitudes que muestra_atlas_b.mjs).
const VIVIENDAS = {
  "01": [386, 1.1], "02": [1149, 19], "03": [240, 8], "04": [262, 32], "05": [915, 3], "06": [229, 2.3],
  "07": [1356, 420], "08": [1144, 33], "09": [2757, 55], "10": [503, 15], "11": [1659, 6], "12": [976, 150],
  "13": [859, 130], "14": [2321, 26], "15": [4568, 160], "16": [1286, 52], "17": [568, 15], "18": [364, 20],
  "19": [1653, 30], "20": [1146, 420], "21": [1726, 210], "22": [670, 11], "23": [570, 75], "24": [776, 75],
  "25": [867, 13], "26": [904, 22], "27": [702, 33], "28": [1060, 10], "29": [354, 10], "30": [2399, 230],
  "31": [656, 210], "32": [462, 1.05],
};
const FRACCION_MUESTRA = 0.025;
// Nivel de cada servicio en el país: [viviendas sin hablantes, con
// hablantes], cuánto se aparta cada región (puntos) y el tope.
const SERVICIOS = {
  "Agua entubada": {base: [97.0, 84.0], region: {"Norte": [0.8, 3], "Centro-Occidente": [0.2, 2], "Centro": [0.5, 3], "Sur-Sureste": [-2.5, -4]}, tope: 99.6},
  "Drenaje": {base: [96.2, 78.5], region: {"Norte": [1, 5], "Centro-Occidente": [0, 2], "Centro": [1, 6], "Sur-Sureste": [-2, -5]}, tope: 99.5},
  "Electricidad": {base: [99.2, 96.0], region: {"Norte": [0.3, -1.5], "Centro-Occidente": [0.2, 0.5], "Centro": [0.4, 1.5], "Sur-Sureste": [-0.3, -0.5]}, tope: 99.9},
  "Internet": {base: [54.5, 19.5], region: {"Norte": [7, 12], "Centro-Occidente": [-1, 6], "Centro": [4, 9], "Sur-Sureste": [-9, -4]}, tope: 90},
  "Refrigerador": {base: [88.5, 62.0], region: {"Norte": [4, 8], "Centro-Occidente": [1, 4], "Centro": [-1, 2], "Sur-Sureste": [-4, -6]}, tope: 98.5},
};
// Ajuste propio de cada entidad, igual en los cinco servicios: la misma
// entidad queda arriba o abajo de forma coherente.
const AJUSTE = new Map(ENTIDADES.map((e) => [e.cve, acotar(normal(0, 0.9), -1.6, 1.6)]));

// Viviendas de cada entidad y grupo: las mismas en los cinco servicios.
const DEN = new Map(ENTIDADES.map((e) => {
  const [totalMiles, hliMiles] = VIVIENDAS[e.cve];
  return [e.cve, {sin: Math.round((totalMiles - hliMiles) * 1000 * (0.97 + 0.06 * azar())), con: Math.round(hliMiles * 1000 * (0.97 + 0.06 * azar()))}];
}));

const filas = [];
const fila = (cve, entidad, region, servicio, grupo, num, den, casos) => {
  const publicable = casos >= 30;
  const p = publicable ? (100 * num) / den : null;
  return {cve_ent: cve, entidad, region, servicio, grupo, num: publicable ? num : "", den, pct: r3(p), ee: publicable ? r3(errorProporcion(p, casos)) : "", casos};
};
for (const [servicio, s] of Object.entries(SERVICIOS)) {
  const pais = {todas: {num: 0, den: 0, casos: 0}, hablantes: {num: 0, den: 0, casos: 0}};
  for (const e of ENTIDADES) {
    const partes = [["sin", 0], ["con", 1]].map(([grupo, k]) => {
      const den = DEN.get(e.cve)[grupo];
      const hueco = 100 - s.base[k];
      const p = acotar(s.base[k] + s.region[e.region][k] + AJUSTE.get(e.cve) * Math.min(hueco, 45) * (k ? 0.22 : 0.16) + normal(0, Math.min(hueco, 45) * 0.05),
        s.base[k] * 0.4, s.tope - (k ? 1.5 : 0));
      return {grupo, den, num: Math.round((den * p) / 100), casos: Math.round(den * FRACCION_MUESTRA)};
    });
    const [sin, con] = partes;
    const todas = {num: sin.num + con.num, den: sin.den + con.den, casos: sin.casos + con.casos};
    filas.push(fila(e.cve, e.nombre, e.region, servicio, "todas", todas.num, todas.den, todas.casos));
    filas.push(fila(e.cve, e.nombre, e.region, servicio, "hablantes", con.num, con.den, con.casos));
    for (const [g, x] of [["todas", todas], ["hablantes", con]]) { pais[g].num += x.num; pais[g].den += x.den; pais[g].casos += x.casos; }
  }
  for (const g of ["todas", "hablantes"]) filas.push(fila("00", "Todo el país", "", servicio, g, pais[g].num, pais[g].den, pais[g].casos));
}
const columnas = ["cve_ent", "entidad", "region", "servicio", "grupo", "num", "den", "pct", "ee", "casos"];
writeFileSync(`${DIR}/autores_p_viviendas.csv`, [columnas.join(","), ...filas.map((f) => columnas.map((c) => f[c] ?? "").join(","))].join("\n") + "\n");
console.log(`autores_p_viviendas.csv: ${filas.length} filas`);
