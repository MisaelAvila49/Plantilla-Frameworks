// scripts/muestra_atlas_d.mjs
// Genera los DATOS DE MUESTRA de la forma «cuadrados de intervalo» (galería de
// precisión): dos indicadores por entidad y por grupo de población, con su
// error estándar y sus casos en la muestra, en src/data/muestra/ con el
// prefijo atlas_d_.
//
// Son valores SINTÉTICOS con la forma de dos encuestas del INEGI (ENDIREH para
// la violencia en el último año, ENIGH para la participación laboral): no
// describen a ninguna población real. Toda figura que los usa lleva el rótulo
// «Datos de muestra». Al empezar un libro se sustituyen por los datos reales
// y este script se retira.
//
// Lo que importa aquí es que el ERROR sea coherente con el tamaño del grupo:
// el error estándar sale de los casos de muestra con un efecto de diseño
// (muestra por conglomerados), así que los grupos chicos (personas con
// discapacidad, hablantes de lengua indígena en entidades donde son pocos)
// tienen intervalos anchos, y donde la muestra no alcanza ni para publicar la
// celda queda vacía (sin dato), como en un tabulado oficial.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_d.mjs
//
// Archivo que escribe:
//   atlas_d_precision.csv   indicador × grupo × 32 entidades y el país (00)

import {writeFileSync, mkdirSync} from "node:fs";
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
// Error estándar de una proporción (en puntos) con efecto de diseño.
const errorProporcion = (p, casos, deff) => 100 * Math.sqrt(deff * (p / 100) * (1 - p / 100) / Math.max(casos, 1));

// Población aproximada de cada entidad (millones, orden de magnitud del Censo
// 2020) y parte que habla una lengua indígena (%). Solo sirven para que los
// tamaños relativos sean verosímiles.
const POBLACION = {
  "01": 1.43, "02": 3.77, "03": 0.8, "04": 0.93, "05": 3.15, "06": 0.73, "07": 5.54, "08": 3.74, "09": 9.21, "10": 1.83,
  "11": 6.17, "12": 3.54, "13": 3.08, "14": 8.35, "15": 16.99, "16": 4.75, "17": 1.97, "18": 1.24, "19": 5.78, "20": 4.13,
  "21": 6.58, "22": 2.37, "23": 1.86, "24": 2.82, "25": 3.03, "26": 2.94, "27": 2.4, "28": 3.53, "29": 1.34, "30": 8.06,
  "31": 2.32, "32": 1.62,
};
const HABLANTES = {
  "01": 0.2, "02": 1.2, "03": 1.5, "04": 10.2, "05": 0.2, "06": 0.6, "07": 28.2, "08": 2.8, "09": 1.4, "10": 2.3,
  "11": 0.3, "12": 15.5, "13": 12.3, "14": 0.8, "15": 2.6, "16": 3.5, "17": 2.0, "18": 3.0, "19": 1.4, "20": 31.2,
  "21": 9.6, "22": 1.8, "23": 11.1, "24": 9.0, "25": 1.0, "26": 2.2, "27": 3.0, "28": 0.7, "29": 2.2, "30": 8.6,
  "31": 23.7, "32": 0.3,
};
// Parte de la población de 15 años o más con discapacidad (%).
const DISCAPACIDAD = 7.6;

// Indicadores: nivel nacional del grupo «todas», efecto de cada grupo (en
// puntos), dispersión entre entidades, casos de muestra por entidad y efecto
// de diseño. El universo es de 15 años o más en los dos.
const INDICADORES = [
  {id: "violencia", base: 42, efecto: {todas: 0, discapacidad: 5, hablantes: -7}, dispersion: 5, casosEntidad: 3400, deff: 1.8, mujeres: true},
  {id: "participacion", base: 60, efecto: {todas: 0, discapacidad: -23, hablantes: -3}, dispersion: 4.5, casosEntidad: 6800, deff: 2.2, mujeres: false},
];
const GRUPOS = ["todas", "discapacidad", "hablantes"];
// Celdas con menos casos que esto no se publican (quedan sin dato).
const MINIMO_PUBLICABLE = 12;

const filas = [];
for (const ind of INDICADORES) {
  // Nivel de cada entidad, común a sus grupos (las entidades altas lo son
  // para todos), más una desviación propia de cada grupo.
  const nivel = new Map(ENTIDADES.map((e) => [e.cve, normal(0, ind.dispersion)]));
  const acumulado = new Map(GRUPOS.map((g) => [g, {num: 0, den: 0, casos: 0, var: 0}]));
  for (const e of ENTIDADES) {
    // Universo: 15 años o más (74 %); en violencia, solo mujeres (51.5 %).
    const pob15 = POBLACION[e.cve] * 1e6 * 0.74 * (ind.mujeres ? 0.515 : 1);
    const casosEntidad = Math.round(ind.casosEntidad * acotar(normal(1, 0.18), 0.65, 1.45));
    for (const g of GRUPOS) {
      const parte = g === "todas" ? 1 : g === "discapacidad" ? DISCAPACIDAD / 100 * acotar(normal(1, 0.15), 0.7, 1.35) : HABLANTES[e.cve] / 100;
      // La muestra de hablantes es más chica que su parte en la población
      // (viven en localidades dispersas, con menos viviendas en muestra).
      const casos = Math.round(casosEntidad * parte * (g === "hablantes" ? acotar(normal(0.8, 0.1), 0.6, 1) : 1));
      const den = Math.round(pob15 * parte);
      const verdadero = acotar(ind.base + ind.efecto[g] + nivel.get(e.cve) + (g === "todas" ? 0 : normal(0, 3)), 5, 90);
      if (casos < MINIMO_PUBLICABLE) {
        filas.push({cve_ent: e.cve, entidad: e.nombre, region: e.region, indicador: ind.id, grupo: g, num: null, den, pct: null, ee: null, casos});
        continue;
      }
      const ee = errorProporcion(verdadero, casos, ind.deff);
      // La estimación se aparta del valor verdadero según su propio error.
      const pct = acotar(normal(verdadero, ee * 0.8), 2, 95);
      const eeEst = errorProporcion(pct, casos, ind.deff);
      const num = Math.round(den * pct / 100);
      filas.push({cve_ent: e.cve, entidad: e.nombre, region: e.region, indicador: ind.id, grupo: g, num, den, pct: r3(pct), ee: r3(eeEst), casos});
      const a = acumulado.get(g);
      a.num += num; a.den += den; a.casos += casos; a.var += (den * eeEst) ** 2;
    }
  }
  // Todo el país: suma de entidades; su varianza, la de un promedio ponderado
  // de estratos independientes.
  for (const g of GRUPOS) {
    const a = acumulado.get(g);
    filas.push({cve_ent: "00", entidad: "Todo el país", region: "", indicador: ind.id, grupo: g, num: a.num, den: a.den, pct: r3(100 * a.num / a.den), ee: r3(Math.sqrt(a.var) / a.den), casos: a.casos});
  }
}

csv("atlas_d_precision.csv", ["cve_ent", "entidad", "region", "indicador", "grupo", "num", "den", "pct", "ee", "casos"], filas);
