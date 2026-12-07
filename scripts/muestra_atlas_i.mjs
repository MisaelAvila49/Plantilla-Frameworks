// scripts/muestra_atlas_i.mjs
// Genera los DATOS DE MUESTRA de los cuencos (formas/cuencos.js), adaptados
// del «Atlante geopolitico dell'acqua», en src/data/muestra/ con el prefijo
// atlas_i_.
//
// Son valores SINTÉTICOS con la forma del cuestionario ampliado de un censo
// (población por condición de discapacidad y tipo de dificultad, por sexo y
// grupo de edad, en todo el país): no describen a ninguna población real.
// Las magnitudes son del orden de las de México. Toda figura que los usa
// lleva el rótulo «Datos de muestra». Al empezar un libro se sustituyen por
// los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da el mismo archivo. No toca
// los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_i.mjs
//
// Archivo que escribe:
//   atlas_i_dificultad.csv   una fila por sexo, grupo de edad, condición y
//                            tipo de dificultad, con los totales ya sumados
//                            («Total» en sexo, «Todas las edades» en edad):
//     condicion   Con discapacidad, Con limitación, Sin discapacidad ni
//                 limitación, Sin dato
//     tipo        vacío en la fila de la condición; si no, el tipo de
//                 dificultad (una persona puede tener varios: las filas de
//                 tipo se traslapan y no suman el total de la condición)
//     personas    personas expandidas
//     base        el universo del porcentaje: la población del grupo en la
//                 fila de la condición, las personas con esa condición en la
//                 fila de tipo
//     ee          error estándar del porcentaje personas/base, en puntos
//                 (sintético: efecto de diseño 2.2 sobre los casos)
//     casos       casos en la muestra
//   La condición mental solo se capta como discapacidad: entre las personas
//   con limitación su fila no existe (la figura la dibuja como «Sin dato»).

import {writeFileSync, mkdirSync} from "node:fs";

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

// Población por grupo de edad (millones, del orden de 2020) y parte de mujeres.
const EDADES = ["0 a 14 años", "15 a 29 años", "30 a 59 años", "60 años o más"];
const POBLACION = [31.9, 31.6, 46.9, 15.1];
const MUJERES = [0.494, 0.507, 0.521, 0.538];
// Porcentaje de la población con discapacidad y con limitación, por edad.
const P_DISC = [1.5, 2.0, 4.1, 19.8], P_LIM = [4.2, 6.1, 12.4, 30.5], P_NE = 0.35;
// Porcentaje de quienes tienen la condición que tiene cada dificultad, por
// edad (se traslapan). La condición mental no se capta como limitación.
const TIPOS = ["Caminar o moverse", "Ver", "Oír", "Recordar o concentrarse", "Bañarse, vestirse o comer", "Hablar o comunicarse", "Condición mental"];
const EN_DISC = [[18, 22, 42, 62], [20, 28, 40, 42], [12, 12, 16, 30], [25, 22, 14, 20], [20, 12, 10, 22], [30, 18, 8, 8], [22, 30, 15, 6]];
const EN_LIM = [[8, 10, 22, 45], [45, 55, 62, 50], [6, 6, 10, 25], [15, 14, 12, 18], [2, 2, 2, 5], [4, 3, 2, 2], null];
// Diferencia por sexo (puntos, mujeres respecto de hombres) en cada tipo.
const SEXO_TIPO = [4, 2, -3, 1, 0.5, -3, -4];
const FRACCION_MUESTRA = 0.04, DEFF = 2.2;

const filas = [];
const fila = (sexo, edad, condicion, tipo, personas, base) => filas.push({sexo, edad, condicion, tipo, personas, base});
for (const [e, edad] of EDADES.entries()) {
  for (const sexo of ["Mujeres", "Hombres"]) {
    const pob = Math.round(POBLACION[e] * 1e6 * (sexo === "Mujeres" ? MUJERES[e] : 1 - MUJERES[e]) * (1 + normal(0, 0.003)));
    const ajuste = sexo === "Mujeres" ? 1.04 : 0.96;
    const disc = Math.round(pob * acotar(P_DISC[e] * ajuste * (1 + normal(0, 0.03)), 0.5, 30) / 100);
    const lim = Math.round(pob * acotar(P_LIM[e] * ajuste * (1 + normal(0, 0.03)), 1, 40) / 100);
    const ne = Math.round(pob * acotar(P_NE * (1 + normal(0, 0.1)), 0.1, 1) / 100);
    fila(sexo, edad, "Con discapacidad", "", disc, pob);
    fila(sexo, edad, "Con limitación", "", lim, pob);
    fila(sexo, edad, "Sin discapacidad ni limitación", "", pob - disc - lim - ne, pob);
    fila(sexo, edad, "Sin dato", "", ne, pob);
    TIPOS.forEach((tipo, k) => {
      const ds = (sexo === "Mujeres" ? 0.5 : -0.5) * SEXO_TIPO[k];
      fila(sexo, edad, "Con discapacidad", tipo, Math.round(disc * acotar(EN_DISC[k][e] + ds + normal(0, 0.8), 1, 95) / 100), disc);
      if (EN_LIM[k]) fila(sexo, edad, "Con limitación", tipo, Math.round(lim * acotar(EN_LIM[k][e] + ds * 0.6 + normal(0, 0.8), 0.5, 95) / 100), lim);
    });
  }
}
// Totales: «Total» en sexo y «Todas las edades» en edad, sumando las filas.
const clave = (f) => [f.sexo, f.edad, f.condicion, f.tipo].join("|");
const suma = new Map();
for (const f of filas) {
  for (const sexo of [f.sexo, "Total"]) for (const edad of [f.edad, "Todas las edades"]) {
    const k = clave({...f, sexo, edad});
    const s = suma.get(k) ?? {sexo, edad, condicion: f.condicion, tipo: f.tipo, personas: 0, base: 0};
    s.personas += f.personas; s.base += f.base;
    suma.set(k, s);
  }
}
const salida = [...suma.values()].map((f) => {
  const p = f.personas / f.base, casos = Math.round(f.base * FRACCION_MUESTRA);
  return {...f, ee: +(100 * Math.sqrt(DEFF * p * (1 - p) / casos)).toFixed(3), casos: Math.round(f.personas * FRACCION_MUESTRA)};
});
const ORDEN_SEXO = ["Total", "Mujeres", "Hombres"], ORDEN_EDAD = ["Todas las edades", ...EDADES];
salida.sort((a, b) => ORDEN_SEXO.indexOf(a.sexo) - ORDEN_SEXO.indexOf(b.sexo) || ORDEN_EDAD.indexOf(a.edad) - ORDEN_EDAD.indexOf(b.edad));

const columnas = ["sexo", "edad", "condicion", "tipo", "personas", "base", "ee", "casos"];
const texto = [columnas.join(","), ...salida.map((f) => columnas.map((c) => {
  const s = String(f[c] ?? "");
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(","))].join("\n") + "\n";
writeFileSync(`${DIR}/atlas_i_dificultad.csv`, texto);
console.log(`atlas_i_dificultad.csv: ${salida.length} filas`);
