// scripts/muestra_atlas_e.mjs
// Genera los DATOS DE MUESTRA de las torres (src/components/formas/torres.js),
// forma adaptada de las páginas 11 y 61 del «Atlante geopolitico
// dell'acqua»: gasto por hogar en cada decil de ingreso y en qué se va, en
// src/data/muestra/ con el prefijo atlas_e_.
//
// Son valores SINTÉTICOS con la forma de la ENIGH: no describen a ninguna
// población real. Toda figura que los usa lleva el rótulo «Datos de
// muestra». Al empezar un libro se sustituyen por los datos reales y este
// script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_e.mjs
//
// Archivo que escribe:
//   atlas_e_deciles.csv   gasto corriente monetario trimestral promedio por
//                         hogar, por grupo de hogares, edición, decil de
//                         ingreso (1 a 10, deciles nacionales de hogares) y
//                         componente (alimentos, vivienda, transporte y el
//                         resto), en pesos de 2024 (ya deflactados con el INPC
//                         del levantamiento, ago-nov). `total` es la suma de
//                         los cuatro componentes y se publica aunque un
//                         componente se suprima.

import {writeFileSync, mkdirSync} from "node:fs";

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

// Gasto total trimestral por hogar de TODOS los hogares en 2024, por decil
// (forma de la ENIGH: el decil X gasta unas ocho veces lo del decil I).
const TOTAL_2024 = [15000, 21500, 26500, 31000, 36000, 41500, 48000, 57000, 72000, 120000];
// Crecimiento real entre ediciones (2020 fue el año de la pandemia).
const NIVEL = {2020: 0.9, 2022: 0.96, 2024: 1};
// Partes del gasto por decil: la comida pesa más abajo y el transporte arriba.
const PARTES = {
  Alimentos: [0.52, 0.48, 0.45, 0.43, 0.4, 0.38, 0.35, 0.32, 0.29, 0.24],
  Vivienda: [0.12, 0.11, 0.105, 0.1, 0.095, 0.095, 0.09, 0.09, 0.085, 0.08],
  Transporte: [0.12, 0.14, 0.15, 0.16, 0.175, 0.185, 0.195, 0.205, 0.215, 0.225],
};
const COMPONENTES = ["Alimentos", "Vivienda", "Transporte", "Resto"];
// Cada grupo: factor del gasto total frente a todos los hogares del mismo
// decil, desplazamiento de las partes y casos en la muestra por decil.
const GRUPOS = {
  "Todos los hogares": {
    factor: () => 1, desvio: {Alimentos: 0, Vivienda: 0, Transporte: 0},
    casos: Array(10).fill(8800), hogares: 35.7e6,
  },
  "Con personas con discapacidad": {
    factor: () => 0.95, desvio: {Alimentos: 0.02, Vivienda: 0.005, Transporte: -0.015},
    casos: [2100, 2000, 1900, 1800, 1750, 1700, 1650, 1600, 1550, 1450], hogares: 6.6e6,
  },
  "Con hablantes de lengua indígena": {
    factor: (k) => 0.97 - 0.013 * k, desvio: {Alimentos: 0.05, Vivienda: -0.01, Transporte: -0.02},
    casos: [1700, 1300, 1050, 900, 750, 650, 550, 450, 380, 260], hogares: 2.9e6,
  },
};
// Ajuste de 2020 por componente: menos transporte, más comida.
const AJUSTE_2020 = {Alimentos: 1.05, Vivienda: 1.02, Transporte: 0.86};

const filas = [];
for (const [grupo, g] of Object.entries(GRUPOS)) {
  const casosTotal = g.casos.reduce((a, b) => a + b, 0);
  for (const anio of [2020, 2022, 2024]) {
    for (let k = 0; k < 10; k++) {
      const total = Math.round(TOTAL_2024[k] * NIVEL[anio] * g.factor(k) * Math.exp(normal(0, 0.02)));
      const partes = ["Alimentos", "Vivienda", "Transporte"].map((c) => acotar((PARTES[c][k] + g.desvio[c]) * (anio === 2020 ? AJUSTE_2020[c] : 1) * Math.exp(normal(0, 0.03)), 0.03, 0.7));
      partes.push(1 - partes.reduce((a, b) => a + b, 0));
      const casos = Math.round(g.casos[k] * (anio === 2020 ? 0.97 : anio === 2022 ? 0.99 : 1) * (1 + normal(0, 0.02)));
      const hogares = Math.round(g.hogares * g.casos[k] / casosTotal * (1 + normal(0, 0.01)));
      // Montos enteros que suman exactamente el total.
      const montos = partes.map((p) => Math.round(total * p));
      montos[3] = total - montos[0] - montos[1] - montos[2];
      COMPONENTES.forEach((componente, j) => {
        const parte = montos[j] / total;
        // Coeficiente de variación: mayor con pocos casos y en partes chicas.
        const cv = acotar(0.015 * Math.sqrt(8800 / casos) * Math.sqrt(0.25 / parte) * (1 + Math.abs(normal(0, 0.15))), 0.008, 0.25);
        // La vivienda de los hogares con hablantes del decil X en 2020 se
        // suprime por pocos casos: la forma tiene que dibujar «Sin dato».
        const suprimida = grupo === "Con hablantes de lengua indígena" && anio === 2020 && k === 9 && componente === "Vivienda";
        filas.push({grupo, anio, decil: k + 1, componente, monto: suprimida ? null : montos[j], ee: suprimida ? null : Math.round(montos[j] * cv), total, hogares, casos});
      });
    }
  }
}
csv("atlas_e_deciles.csv", ["grupo", "anio", "decil", "componente", "monto", "ee", "total", "hogares", "casos"], filas);
console.log(`total más alto: ${Math.max(...filas.map((f) => f.total))}; parte más alta: ${Math.max(...filas.filter((f) => f.monto != null).map((f) => f.monto / f.total)).toFixed(3)}`);
