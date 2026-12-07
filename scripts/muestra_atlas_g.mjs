// scripts/muestra_atlas_g.mjs
// Genera los DATOS DE MUESTRA de la ficha con glifo de cuatro canales
// (formas/ficha-glifo.js, galería de tablas): cuatro medidas por entidad en
// tres ediciones de una encuesta de hogares (2020, 2022 y 2024).
//
// Son valores SINTÉTICOS con la forma de la ENIGH: no describen a ninguna
// población real. Toda figura que los usa lleva el rótulo «Datos de muestra».
// Al empezar un libro se sustituyen por los datos reales y este script se
// retira.
//
// La población de 2020 y la parte con discapacidad parten de
// atlas_c_entidades.csv (scripts/muestra_atlas_c.mjs), para que las dos
// muestras no se contradigan; lo demás sale de aquí.
//
// Algunas celdas quedan VACÍAS a propósito (columna `sin_dato` abajo): la
// ficha tiene que escribir «Dato no disponible» en lugar de dibujar un cero.
//
// La semilla es fija: correr el script dos veces da el mismo archivo. No toca
// los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_g.mjs
//
// Archivo que escribe:
//   atlas_g_fichas.csv  por entidad y edición: población, personas con
//                       discapacidad y su porcentaje (con error estándar),
//                       hogares, gasto trimestral promedio del hogar en
//                       pesos de 2024 (con error estándar) y hogares sin
//                       internet

import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {ENTIDADES} from "../src/components/geografia.js";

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
const r3 = (v) => Math.round(v * 1000) / 1000;

// Base de 2020: población y parte con discapacidad del censo de muestra.
const base = new Map(readFileSync(`${DIR}/atlas_c_entidades.csv`, "utf8").trim().split(/\r?\n/).slice(1)
  .map((l) => l.split(",")).filter((c) => c[3] === "2020").map((c) => [c[0], {poblacion: +c[4], pctCenso: 100 * +c[5] / +c[4]}]));

// Nivel relativo de gasto del hogar (1 = promedio del país) y tamaño medio
// del hogar. Magnitudes plausibles, no cifras publicadas: el norte y la
// capital gastan más, el sur menos y tiene hogares más grandes.
const GASTO = {
  "01": 1.08, "02": 1.2, "03": 1.22, "04": 0.82, "05": 1.15, "06": 1.0, "07": 0.6, "08": 1.14, "09": 1.42, "10": 0.9,
  "11": 0.95, "12": 0.68, "13": 0.86, "14": 1.12, "15": 1.0, "16": 0.88, "17": 0.95, "18": 0.92, "19": 1.36, "20": 0.68,
  "21": 0.84, "22": 1.12, "23": 1.08, "24": 0.88, "25": 1.05, "26": 1.16, "27": 0.86, "28": 1.0, "29": 0.84, "30": 0.76,
  "31": 0.95, "32": 0.86,
};
const TAMANO = {"07": 4.1, "20": 3.8, "12": 3.9, "09": 3.1, "19": 3.4, "21": 3.8, "30": 3.5, "15": 3.6, "27": 3.7};
// Gasto trimestral promedio del país por edición, YA EN PESOS DE 2024 (como
// si se hubiera deflactado con el INPC del levantamiento: las ediciones se
// pueden comparar), y parte de los hogares sin internet en el país.
const EDICIONES = {2020: {gasto: 41800, sinInternet: 40}, 2022: {gasto: 43200, sinInternet: 32}, 2024: {gasto: 45300, sinInternet: 27}};

// Celdas vacías a propósito: [edición, clave, columna].
const SIN_DATO = [
  [2020, "03", "pct"], [2020, "22", "sin_internet"], [2020, "12", "gasto"],
  [2022, "04", "gasto"], [2022, "18", "sin_internet"], [2022, "29", "pct"],
  [2024, "29", "gasto"], [2024, "17", "sin_internet"], [2024, "06", "pct"], [2024, "32", "gasto"],
];
const vacia = (anio, cve, col) => SIN_DATO.some(([a, c, k]) => a === anio && c === cve && k === col);

const filas = [];
for (const e of ENTIDADES) {
  const b = base.get(e.cve);
  if (!b) throw new Error(`Falta la entidad ${e.cve} en atlas_c_entidades.csv`);
  const ruido = {gasto: normal(0, 0.03), internet: normal(0, 0.06)};
  for (const anio of [2020, 2022, 2024]) {
    const ed = EDICIONES[anio];
    const poblacion = Math.round(b.poblacion * (1 + 0.0085) ** (anio - 2020) * (1 + normal(0, 0.002)));
    // La encuesta de hogares capta algo más de discapacidad que el censo.
    const pct = acotar(b.pctCenso + 1.1 + 0.12 * (anio - 2020) + normal(0, 0.25), 3, 12);
    const ee = acotar(0.22 + 0.9 / Math.sqrt(poblacion / 1e6) * 0.18 + normal(0, 0.03), 0.15, 0.8);
    const hogares = Math.round(poblacion / ((TAMANO[e.cve] ?? 3.6) - 0.05 * (anio - 2020) / 2));
    const gasto = ed.gasto * GASTO[e.cve] * (1 + ruido.gasto + normal(0, 0.015));
    const eeGasto = gasto * acotar(0.025 + normal(0, 0.006), 0.012, 0.05);
    // Sin internet: crece donde el gasto es bajo.
    const pctSin = acotar(ed.sinInternet * (1 / GASTO[e.cve]) ** 1.6 * (1 + ruido.internet), 6, 78);
    filas.push({
      cve_ent: e.cve, entidad: e.nombre, region: e.region, anio, poblacion,
      discapacidad: vacia(anio, e.cve, "pct") ? null : Math.round(poblacion * pct / 100),
      pct_disc: vacia(anio, e.cve, "pct") ? null : r3(pct), pct_disc_ee: vacia(anio, e.cve, "pct") ? null : r3(ee),
      hogares,
      gasto: vacia(anio, e.cve, "gasto") ? null : Math.round(gasto), gasto_ee: vacia(anio, e.cve, "gasto") ? null : Math.round(eeGasto),
      sin_internet: vacia(anio, e.cve, "sin_internet") ? null : Math.round(hogares * pctSin / 100),
    });
  }
}

const columnas = ["cve_ent", "entidad", "region", "anio", "poblacion", "discapacidad", "pct_disc", "pct_disc_ee", "hogares", "gasto", "gasto_ee", "sin_internet"];
const texto = [columnas.join(","), ...filas.map((f) => columnas.map((c) => (f[c] == null ? "" : String(f[c]))).join(","))].join("\n") + "\n";
writeFileSync(`${DIR}/atlas_g_fichas.csv`, texto);
console.log(`atlas_g_fichas.csv: ${filas.length} filas`);
