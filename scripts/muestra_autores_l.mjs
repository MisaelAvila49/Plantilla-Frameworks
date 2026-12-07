// scripts/muestra_autores_l.mjs
// Genera los DATOS DE MUESTRA de dos formas adaptadas de visualizadores de
// referencia (encargo «autores», letra L):
//   - florParametrica (técnica de Shirley Wu, «Film Flowers»): una flor por
//     entidad con el porcentaje de hablantes de lengua indígena, cuántas
//     lenguas tienen al menos 1,000 hablantes, de qué familias son, el grado
//     de marginación y si los hablantes crecieron de 2010 a 2020;
//   - frondas (técnica de Federica Fragapane, «Map of Tourism and Costs»):
//     horas a la semana en seis actividades, por sexo y condición de
//     discapacidad, con la forma de la ENUT 2014, 2019 y 2024.
// La espiral de lenguas (tercera forma del encargo) usa atlas_b_lenguas.csv,
// que ya existía, y no genera nada aquí.
//
// Son valores SINTÉTICOS: no describen a ninguna población real. Toda figura
// que los usa lleva el rótulo «Datos de muestra». Las poblaciones y los
// hablantes por entidad se toman de atlas_c_entidades.csv (también de
// muestra), para que las dos fuentes de la galería cuenten lo mismo.
//
// Semilla fija: correr el script dos veces da los mismos archivos. No toca
// los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_autores_l.mjs
//
// Archivos que escribe (en src/data/muestra/):
//   autores_l_flores.csv   una fila por entidad
//   autores_l_tiempo.csv   una fila por edición, sexo, condición y actividad

import {readFileSync, writeFileSync} from "node:fs";
import {ENTIDADES} from "../src/components/geografia.js";

const SEMILLA = 20261208;
const DIR = "src/data/muestra";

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
const r1 = (v) => Math.round(v * 10) / 10;
const r3 = (v) => Math.round(v * 1000) / 1000;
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

// ------------------------------------------------------------- flores
// Lenguas con al menos 1,000 hablantes en cada entidad, por familia:
// [Oto-mangue, Maya, Yuto-nahua, otras familias], y grado de marginación en
// cuatro niveles (el «muy bajo» se junta con el «bajo»). Valores plausibles,
// escritos a mano para que la muestra tenga flores de 1 a 14 pétalos.
const LENGUAS = {
  "01": [1, 0, 1, 0, "Bajo"], "02": [4, 0, 1, 1, "Bajo"], "03": [3, 0, 1, 1, "Bajo"], "04": [1, 4, 1, 0, "Alto"],
  "05": [0, 0, 1, 0, "Bajo"], "06": [1, 0, 1, 1, "Bajo"], "07": [2, 7, 1, 1, "Muy alto"], "08": [1, 0, 4, 0, "Bajo"],
  "09": [5, 1, 1, 2, "Bajo"], "10": [0, 0, 3, 0, "Medio"], "11": [2, 0, 1, 0, "Medio"], "12": [3, 0, 1, 0, "Muy alto"],
  "13": [2, 0, 1, 1, "Alto"], "14": [2, 0, 2, 1, "Bajo"], "15": [5, 0, 1, 1, "Medio"], "16": [2, 0, 1, 1, "Alto"],
  "17": [2, 0, 1, 0, "Medio"], "18": [0, 0, 3, 0, "Medio"], "19": [3, 1, 1, 0, "Bajo"], "20": [9, 0, 1, 4, "Muy alto"],
  "21": [3, 0, 1, 1, "Alto"], "22": [1, 0, 1, 0, "Medio"], "23": [1, 3, 1, 0, "Medio"], "24": [1, 1, 1, 0, "Alto"],
  "25": [2, 0, 2, 0, "Medio"], "26": [2, 0, 4, 0, "Bajo"], "27": [1, 2, 1, 0, "Alto"], "28": [1, 1, 1, 0, "Bajo"],
  "29": [1, 0, 1, 1, "Medio"], "30": [3, 1, 2, 3, "Alto"], "31": [0, 2, 1, 0, "Alto"], "32": [0, 0, 2, 0, "Medio"],
};
const entidadesC = readFileSync(`${DIR}/atlas_c_entidades.csv`, "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
const dato = (cve, anio) => {
  const f = entidadesC.find((c) => c[0] === cve && +c[3] === anio);
  return f ? {poblacion: +f[4], hli: f[8] === "" ? null : +f[8], ee: f[9] === "" ? null : +f[9], casos: f[10] === "" ? null : +f[10]} : null;
};
const flores = ENTIDADES.map((e) => {
  const [om, maya, yn, otras, marginacion] = LENGUAS[e.cve];
  const a = dato(e.cve, 2010), b = dato(e.cve, 2020);
  return {
    cve_ent: e.cve, entidad: e.nombre, region: e.region, marginacion,
    lenguas: om + maya + yn + otras, oto_mangue: om, maya, yuto_nahua: yn, otras,
    hablantes: b.hli, poblacion: b.poblacion, pct: b.hli == null ? null : r3((100 * b.hli) / b.poblacion), ee: b.ee, casos: b.casos,
    hablantes_2010: a?.hli ?? null, poblacion_2010: a?.poblacion ?? null,
  };
});
csv("autores_l_flores.csv", ["cve_ent", "entidad", "region", "marginacion", "lenguas", "oto_mangue", "maya", "yuto_nahua", "otras",
  "hablantes", "poblacion", "pct", "ee", "casos", "hablantes_2010", "poblacion_2010"], flores);

// -------------------------------------------------------------- tiempo
// Horas promedio a la semana por persona de 12 años y más (también cuenta a
// quien no hizo la actividad: así las horas de varias actividades se pueden
// sumar). Base 2019 por sexo y condición; 2014 y 2024 se mueven poco.
const ACTIVIDADES = ["Trabajo pagado", "Trabajo doméstico", "Cuidados", "Estudio", "Convivencia y ocio", "Traslados"];
const BASE = {
  "Mujeres|Sin discapacidad": [18.2, 24.1, 12.3, 6.1, 18.4, 4.2],
  "Hombres|Sin discapacidad": [34.6, 10.2, 5.6, 6.3, 21.2, 5.6],
  "Mujeres|Con discapacidad": [8.7, 26.4, 8.9, 1.4, 22.6, 2.4],
  "Hombres|Con discapacidad": [19.8, 11.3, 4.1, 1.2, 26.1, 3.1],
};
// Tendencia por edición (horas que se suman a la base), igual para todos
// los grupos salvo un poco de ruido: más trabajo pagado y menos estudio.
const TENDENCIA = {2014: [-1.4, 0.9, -0.6, 0.4, 0.8, -0.3], 2019: [0, 0, 0, 0, 0, 0], 2024: [1.1, -0.7, 0.5, -0.3, -1.2, 0.4]};
const POBLACION = {"Mujeres|Sin discapacidad": 46.1e6, "Hombres|Sin discapacidad": 43.4e6, "Mujeres|Con discapacidad": 3.9e6, "Hombres|Con discapacidad": 3.2e6};
const CASOS = {"Mujeres|Sin discapacidad": 26800, "Hombres|Sin discapacidad": 24100, "Mujeres|Con discapacidad": 2050, "Hombres|Con discapacidad": 1640};
const tiempo = [];
for (const anio of [2014, 2019, 2024]) {
  const crece = anio === 2014 ? 0.94 : anio === 2019 ? 1 : 1.05;
  for (const [clave, horas] of Object.entries(BASE)) {
    const [sexo, condicion] = clave.split("|");
    const casos = Math.round(CASOS[clave] * (anio === 2014 ? 0.9 : anio === 2024 ? 1.08 : 1));
    ACTIVIDADES.forEach((actividad, k) => {
      const h = Math.max(0.3, horas[k] + TENDENCIA[anio][k] + normal(0, 0.35));
      // Error estándar con efecto de diseño: la desviación de las horas es
      // del orden de la media (muchas personas en cero).
      const ee = (1.1 * h * Math.sqrt(2.2)) / Math.sqrt(casos);
      tiempo.push({anio, sexo, condicion, actividad, horas: r1(h), ee: r3(ee), casos, poblacion: Math.round(POBLACION[clave] * crece)});
    });
  }
}
csv("autores_l_tiempo.csv", ["anio", "sexo", "condicion", "actividad", "horas", "ee", "casos", "poblacion"], tiempo);
