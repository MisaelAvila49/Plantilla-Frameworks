// scripts/muestra_autores_n.mjs
// Genera los DATOS DE MUESTRA de dos formas adaptadas de visualizadores de
// referencia (agente N): los carriles (Marco Hernández) y el árbol con grosor
// (Fernando Baptista). La tercera forma de la ronda, los hilos en espejo, usa
// atlas_c_entidades.csv tal cual. Escribe en src/data/muestra/ con el prefijo
// autores_n_.
//
// Son valores SINTÉTICOS con la forma del Censo de Población y Vivienda 2020
// (cuestionario ampliado) y del Catálogo de las Lenguas Indígenas Nacionales
// del INALI: no describen a ninguna población real. Toda figura que los usa
// lleva el rótulo «Datos de muestra». Al empezar un libro se sustituyen por
// los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_autores_n.mjs
//
// Archivos que escribe:
//   autores_n_trayectoria.csv  personas de 3 a 24 años por edad cumplida y
//                              estado escolar (no asiste, preescolar,
//                              primaria, secundaria, media superior,
//                              superior), por grupo comparado y sexo
//   autores_n_variantes.csv    hablantes de cada variante de muestra dentro de
//                              las 68 agrupaciones de atlas_b_lenguas.csv
//                              (familia, agrupación, variante); las variantes
//                              de una agrupación suman sus hablantes

import {readFileSync, writeFileSync, mkdirSync} from "node:fs";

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
// Error estándar de una proporción con efecto de diseño (muestra por
// conglomerados): no es la fórmula binomial pura.
const errorProporcion = (p, casos, deff = 2.2) => 100 * Math.sqrt(deff * (p / 100) * (1 - p / 100) / Math.max(casos, 1));

// ------------------------------------------------- 1. trayectoria escolar
// Asistencia por edad del grupo de referencia (sin rezago): casi universal en
// primaria, baja en media superior y cae después de los 17.
const ASISTE = {3: 0.48, 4: 0.82, 5: 0.92, 6: 0.97, 7: 0.975, 8: 0.976, 9: 0.977, 10: 0.976, 11: 0.972, 12: 0.958, 13: 0.94, 14: 0.905,
  15: 0.8, 16: 0.74, 17: 0.665, 18: 0.46, 19: 0.4, 20: 0.35, 21: 0.31, 22: 0.25, 23: 0.17, 24: 0.12};
// Multiplicador de la asistencia por tramo de edad y reparto del rezago
// (años de atraso respecto del grado que corresponde a la edad: 0 a 3).
const GRUPOS = [
  {comparacion: "lengua", grupo: "Habla lengua indígena", base: 118000, casos: 0.045,
    mult: (e) => (e <= 3 ? 0.72 : e <= 11 ? 0.95 : e <= 14 ? 0.9 : e <= 17 ? 0.74 : 0.5), rezago: [0.55, 0.25, 0.13, 0.07], mujeres: (e) => (e >= 12 ? 0.94 : 1)},
  {comparacion: "lengua", grupo: "No habla lengua indígena", base: 2010000, casos: 0.012,
    mult: () => 1, rezago: [0.78, 0.15, 0.05, 0.02], mujeres: (e) => (e >= 15 ? 1.03 : 1)},
  {comparacion: "discapacidad", grupo: "Con discapacidad", base: 38000, casos: 0.05,
    mult: (e) => (e <= 5 ? 0.7 : e <= 11 ? 0.86 : e <= 14 ? 0.78 : e <= 17 ? 0.62 : 0.45), rezago: [0.45, 0.25, 0.17, 0.13], mujeres: () => 1},
  {comparacion: "discapacidad", grupo: "Sin discapacidad", base: 2090000, casos: 0.012,
    mult: () => 1, rezago: [0.77, 0.16, 0.05, 0.02], mujeres: (e) => (e >= 15 ? 1.03 : 1)},
];
const ESTADOS = ["No asiste", "Preescolar", "Primaria", "Secundaria", "Media superior", "Superior"];
const nivelDe = (e) => (e <= 5 ? "Preescolar" : e <= 11 ? "Primaria" : e <= 14 ? "Secundaria" : e <= 17 ? "Media superior" : "Superior");
const trayectoria = [];
for (const G of GRUPOS) {
  for (let edad = 3; edad <= 24; edad++) {
    // Población por edad: baja poco a poco con la edad en los grupos chicos.
    const den = Math.round(G.base * (1 - 0.006 * (edad - 3)) * (1 + normal(0, 0.02)) / 10) * 10;
    const porSexo = {};
    for (const sexo of ["Mujeres", "Hombres"]) {
      const denS = Math.round(den * (sexo === "Mujeres" ? 0.505 : 0.495));
      const casos = Math.max(40, Math.round(denS * G.casos * (1 + normal(0, 0.05))));
      const asiste = acotar(ASISTE[edad] * G.mult(edad) * (sexo === "Mujeres" ? G.mujeres(edad) : 1) * (1 + normal(0, 0.015)), 0.02, 0.99);
      const reparto = Object.fromEntries(ESTADOS.map((s) => [s, 0]));
      reparto["No asiste"] = 1 - asiste;
      G.rezago.forEach((p, d) => { reparto[nivelDe(edad - d)] += asiste * p; });
      porSexo[sexo] = {denS, casos, reparto};
    }
    for (const sexo of ["Mujeres", "Hombres", "Total"]) {
      for (const s of ESTADOS) {
        let num, d, casos;
        if (sexo === "Total") {
          num = porSexo.Mujeres.num?.[s] + porSexo.Hombres.num?.[s];
          d = porSexo.Mujeres.denS + porSexo.Hombres.denS;
          casos = porSexo.Mujeres.casos + porSexo.Hombres.casos;
        } else {
          const x = porSexo[sexo];
          num = Math.round(x.denS * x.reparto[s]);
          (x.num ??= {})[s] = num;
          d = x.denS; casos = x.casos;
        }
        const pct = (100 * num) / d;
        trayectoria.push({comparacion: G.comparacion, grupo: G.grupo, sexo, edad, estado: s, num, den: d, pct: r3(pct), ee: r3(errorProporcion(pct, casos)), casos});
      }
    }
  }
}
csv("autores_n_trayectoria.csv", ["comparacion", "grupo", "sexo", "edad", "estado", "num", "den", "pct", "ee", "casos"], trayectoria);

// ------------------------------------------------ 2. variantes lingüísticas
// Parte cada agrupación de atlas_b_lenguas.csv (fila «Todo el país») en
// variantes de muestra: más variantes cuanto más hablantes, con un reparto
// desigual (la mayor se queda con buena parte). Los nombres son genéricos
// («variante A») a propósito: no son las variantes del catálogo del INALI.
const lineas = readFileSync(`${DIR}/atlas_b_lenguas.csv`, "utf8").trim().split("\n");
const cab = lineas[0].split(",");
const agrupaciones = lineas.slice(1).map((l) => Object.fromEntries(l.split(",").map((x, i) => [cab[i], x]))).filter((r) => r.region === "Todo el país");
const LETRAS = "ABCDEFGHIJ";
const variantes = [];
for (const a of agrupaciones) {
  const h = +a.hablantes;
  const k = h < 6000 ? 1 : acotar(Math.round(1 + 1.6 * Math.log10(h / 3000) + normal(0, 0.5)), 2, 7);
  if (k === 1) { variantes.push({familia: a.familia, agrupacion: a.lengua, variante: a.lengua, hablantes: h}); continue; }
  const pesos = Array.from({length: k}, (_, i) => Math.exp(-0.55 * i) * (0.75 + 0.5 * azar()));
  const suma = pesos.reduce((s, p) => s + p, 0);
  const partes = pesos.map((p) => Math.round((h * p) / suma));
  partes[0] += h - partes.reduce((s, p) => s + p, 0);
  partes.sort((x, y) => y - x).forEach((p, i) => variantes.push({familia: a.familia, agrupacion: a.lengua, variante: `${a.lengua} variante ${LETRAS[i]}`, hablantes: p}));
}
csv("autores_n_variantes.csv", ["familia", "agrupacion", "variante", "hablantes"], variantes);
