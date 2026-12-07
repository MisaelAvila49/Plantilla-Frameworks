// scripts/muestra_atlas_f.mjs
// Genera los DATOS DE MUESTRA de las dos formas radiales que agrega el agente
// F (abanico de una serie y abanico de líneas), en src/data/muestra/ con el
// prefijo atlas_f_.
//
// Son valores SINTÉTICOS con la forma de dos fuentes del INEGI: una serie
// anual de 2005 a 2024 como la de la ENOE (tasa de informalidad laboral e
// ingreso laboral real mensual) y una proporción por entidad y sexo como la
// de la ENDUTIH o el Censo (población que usa internet y población con
// discapacidad). No describen a ninguna población real. Las magnitudes son
// del orden de las de México, perturbadas con la semilla. Toda figura que los
// usa lleva el rótulo «Datos de muestra». Al empezar un libro se sustituyen
// por los datos reales y este script se retira.
//
// La discapacidad total por entidad se toma de atlas_c_entidades.csv (2020),
// para que las dos secciones que la dibujan digan lo mismo; aquí solo se
// reparte entre mujeres y hombres.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_f.mjs
//
// Archivos que escribe:
//   atlas_f_serie.csv         una fila por ámbito (país o entidad), indicador,
//                             sexo y año, 2005 - 2024:
//     indicador               informalidad (% de la población ocupada) o
//                             ingreso (pesos mensuales de 2024)
//     valor, ee               el porcentaje o el monto y su error estándar
//                             (en puntos o en pesos); vacío = sin dato
//     num, den                personas ocupadas en la informalidad y
//                             personas ocupadas (vacío en el ingreso)
//     casos                   casos en la muestra
//     poblacion               habitantes del ámbito en 2024 (el mismo en
//                             todas sus filas)
//   atlas_f_proporciones.csv  una fila por ámbito, indicador y sexo:
//     indicador               internet (población de 6 años o más que usa
//                             internet) o discapacidad (población de 5 años
//                             o más con discapacidad)
//     num, den, pct, ee, casos

import {writeFileSync, readFileSync, mkdirSync} from "node:fs";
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
// Error estándar de una proporción con efecto de diseño (no binomial pura):
// la muestra es por conglomerados, así que se infla con deff.
const errorProporcion = (p, casos, deff = 2.2) => 100 * Math.sqrt(deff * (p / 100) * (1 - p / 100) / Math.max(casos, 1));

// Población de 5 años o más en 2020 y discapacidad, de la muestra del agente C.
const atlasC = readFileSync(`${DIR}/atlas_c_entidades.csv`, "utf8").trim().split(/\r?\n/).slice(1).map((l) => l.split(","))
  .filter((c) => c[3] === "2020").map((c) => ({cve: c[0], poblacion: +c[4], discapacidad: +c[5], casos: +c[7]}));
const C = new Map(atlasC.map((r) => [r.cve, r]));
if (C.size !== 32) throw new Error(`atlas_c_entidades.csv: se esperaban 32 entidades en 2020 y hay ${C.size}`);
// Habitantes en 2024: de la población de 5 años o más de 2020, con los
// menores de 5 años (8 %) y cuatro años de crecimiento (1 % anual).
const habitantes = (cve) => Math.round(C.get(cve).poblacion * 1.087 * 1.04 / 10) * 10;

const ANIOS = Array.from({length: 20}, (_, i) => 2005 + i);
const SEXOS = ["Total", "Mujeres", "Hombres"];
const PARTE_MUJERES_OCUPADAS = 0.4;

// =====================================================================
// 1. Serie anual: informalidad e ingreso laboral real
// =====================================================================
// Trayectoria nacional de referencia (promedio anual). La informalidad sube
// con la crisis de 2009, baja poco a poco, cae en 2020 (salen del empleo
// primero los informales) y repunta en 2021. El ingreso real cae de 2008 a
// 2017 y sube desde 2019 con los aumentos al salario mínimo.
const TRAYECTORIA_INF = [58.9, 58.6, 58.0, 58.4, 59.6, 59.4, 59.4, 59.6, 58.8, 57.9, 57.8, 57.2, 57.0, 56.7, 56.5, 55.6, 56.4, 55.8, 55.2, 54.6];
const TRAYECTORIA_ING = [8200, 8350, 8400, 8250, 7800, 7600, 7500, 7350, 7250, 7050, 7000, 7050, 6900, 7000, 7350, 7450, 7500, 7850, 8550, 9100];
// Nivel propio de cada entidad: informalidad del primer año y factor del
// ingreso frente al país.
const INF_BASE = {
  "01": 45, "02": 39, "03": 41, "04": 64, "05": 36, "06": 52, "07": 77, "08": 38, "09": 50, "10": 52, "11": 59, "12": 80, "13": 74, "14": 50, "15": 57, "16": 70,
  "17": 66, "18": 64, "19": 37, "20": 81, "21": 73, "22": 46, "23": 50, "24": 59, "25": 50, "26": 45, "27": 65, "28": 46, "29": 72, "30": 69, "31": 64, "32": 64,
};
const ING_FACTOR = {
  "01": 1.08, "02": 1.28, "03": 1.25, "04": 0.92, "05": 1.15, "06": 1.0, "07": 0.6, "08": 1.12, "09": 1.38, "10": 0.92, "11": 0.95, "12": 0.7, "13": 0.82, "14": 1.07, "15": 0.98, "16": 0.85,
  "17": 0.88, "18": 0.92, "19": 1.32, "20": 0.68, "21": 0.8, "22": 1.12, "23": 1.12, "24": 0.92, "25": 1.08, "26": 1.15, "27": 0.86, "28": 1.0, "29": 0.78, "30": 0.76, "31": 0.88, "32": 0.86,
};
// Sin dato a propósito: la muestra de un año de una entidad que no se
// levantó completa (para que la forma dibuje y rotule el hueco).
const SIN_DATO = new Set(["04|ingreso|2009"]);

const filasSerie = [];
const porEntidad = new Map();
for (const e of ENTIDADES) {
  const pob = habitantes(e.cve);
  // Personas ocupadas: 43 % de los habitantes en 2024, con crecimiento de 1.6 % anual.
  const ocup2024 = pob * acotar(normal(0.43, 0.025), 0.37, 0.49);
  const sens = acotar(normal(1, 0.35), 0.4, 1.7);
  const brechaInf = acotar(normal(2.6, 1.8), -2, 7);
  const brechaIng = acotar(normal(0.81, 0.05), 0.7, 0.92);
  let ruidoInf = 0, ruidoIng = 0;
  const serie = ANIOS.map((anio, i) => {
    // Ruido autorregresivo: los cambios de un año al siguiente no son puro azar.
    ruidoInf = 0.55 * ruidoInf + normal(0, 0.75);
    ruidoIng = 0.5 * ruidoIng + normal(0, 0.012);
    const inf = acotar(INF_BASE[e.cve] + sens * (TRAYECTORIA_INF[i] - TRAYECTORIA_INF[0]) + ruidoInf, 20, 92);
    const ing = TRAYECTORIA_ING[i] * ING_FACTOR[e.cve] * (1 + ruidoIng);
    const den = Math.round(ocup2024 / 1.016 ** (2024 - anio));
    const casos = Math.round(acotar(den / 260, 1800, 14000));
    return {anio, inf, ing, den, casos};
  });
  porEntidad.set(e.cve, {e, pob, serie, brechaInf, brechaIng});
}

// Filas de la serie para un ámbito: total, mujeres y hombres, consistentes
// (el total es el promedio de los dos sexos pesado por las personas ocupadas).
function filasDe({tipo, cve, nombre, region, pob}, serie, brechaInf, brechaIng) {
  const salida = [];
  for (const s of serie) {
    const dM = Math.round(s.den * PARTE_MUJERES_OCUPADAS), dH = s.den - dM;
    const cM = Math.round(s.casos * PARTE_MUJERES_OCUPADAS), cH = s.casos - cM;
    const g = brechaInf + normal(0, 0.5);
    const inf = {Total: s.inf, Mujeres: s.inf + (1 - PARTE_MUJERES_OCUPADAS) * g, Hombres: s.inf - PARTE_MUJERES_OCUPADAS * g};
    const hombres = s.ing / (PARTE_MUJERES_OCUPADAS * brechaIng + (1 - PARTE_MUJERES_OCUPADAS));
    const ing = {Total: s.ing, Mujeres: hombres * brechaIng, Hombres: hombres};
    const den = {Total: s.den, Mujeres: dM, Hombres: dH}, casos = {Total: s.casos, Mujeres: cM, Hombres: cH};
    for (const sexo of SEXOS) {
      const base = {tipo, cve_ent: cve, entidad: nombre, region, sexo, anio: s.anio, poblacion: pob};
      const pInf = inf[sexo];
      salida.push({...base, indicador: "informalidad", valor: r3(pInf), ee: r3(errorProporcion(pInf, casos[sexo])),
        num: Math.round(den[sexo] * pInf / 100), den: den[sexo], casos: casos[sexo]});
      const faltante = SIN_DATO.has(`${cve}|ingreso|${s.anio}`);
      salida.push({...base, indicador: "ingreso", valor: faltante ? null : Math.round(ing[sexo]), ee: faltante ? null : Math.round(ing[sexo] * 0.018 * Math.sqrt(3000 / casos[sexo]) * 10) / 10,
        num: null, den: null, casos: casos[sexo]});
    }
  }
  return salida;
}

for (const {e, pob, serie, brechaInf, brechaIng} of porEntidad.values()) {
  filasSerie.push(...filasDe({tipo: "entidad", cve: e.cve, nombre: e.nombre, region: e.region, pob}, serie, brechaInf, brechaIng));
}
// País: promedio de las entidades pesado por sus personas ocupadas (sin la
// entidad que no tiene dato ese año, en el ingreso).
{
  const todas = [...porEntidad.values()];
  const serie = ANIOS.map((anio, i) => {
    const filas = todas.map((x) => ({cve: x.e.cve, ...x.serie[i]}));
    const den = filas.reduce((a, f) => a + f.den, 0);
    const conIng = filas.filter((f) => !SIN_DATO.has(`${f.cve}|ingreso|${anio}`));
    const denIng = conIng.reduce((a, f) => a + f.den, 0);
    return {anio, den, casos: filas.reduce((a, f) => a + f.casos, 0),
      inf: filas.reduce((a, f) => a + f.inf * f.den, 0) / den, ing: conIng.reduce((a, f) => a + f.ing * f.den, 0) / denIng};
  });
  const pob = todas.reduce((a, x) => a + x.pob, 0);
  const brechaInf = todas.reduce((a, x) => a + x.brechaInf, 0) / todas.length;
  const brechaIng = todas.reduce((a, x) => a + x.brechaIng, 0) / todas.length;
  filasSerie.unshift(...filasDe({tipo: "pais", cve: "00", nombre: "Todo el país", region: "", pob}, serie, brechaInf, brechaIng));
}
csv("atlas_f_serie.csv", ["tipo", "cve_ent", "entidad", "region", "indicador", "sexo", "anio", "valor", "ee", "num", "den", "casos", "poblacion"], filasSerie);

// =====================================================================
// 2. Proporción por entidad y sexo: internet y discapacidad
// =====================================================================
// Población que usa internet (6 años o más), por entidad: del sur con menos
// acceso al norte y al centro con más. La brecha entre hombres y mujeres es
// mayor donde el acceso es menor.
const INTERNET = {
  "01": 84, "02": 88, "03": 89, "04": 77, "05": 85, "06": 84, "07": 58, "08": 84, "09": 90.5, "10": 79, "11": 77, "12": 66, "13": 74, "14": 84, "15": 83, "16": 73,
  "17": 81, "18": 78, "19": 89, "20": 63, "21": 74, "22": 83, "23": 87, "24": 75, "25": 84, "26": 87, "27": 76, "28": 83, "29": 76, "30": 71, "31": 80, "32": 74,
};
const PARTE_MUJERES = 0.515;
const filasProp = [];
const agregado = {internet: {}, discapacidad: {}};
for (const e of ENTIDADES) {
  const c = C.get(e.cve);
  const casosBase = Math.round(acotar(c.poblacion / 180, 1500, 60000));
  // Internet: total con ruido, brecha a favor de los hombres.
  const tInt = acotar(INTERNET[e.cve] + normal(0, 1.2), 40, 97);
  const bInt = acotar(0.6 + 2.6 * (1 - (tInt - 58) / 33) + normal(0, 0.5), -0.5, 4.5);
  // Discapacidad: el total es el de atlas_c; las mujeres, algo más.
  const tDis = 100 * c.discapacidad / c.poblacion;
  const bDis = acotar(normal(0.7, 0.2), 0.2, 1.3);
  const valores = {
    internet: {Total: tInt, Mujeres: tInt - (1 - PARTE_MUJERES) * bInt, Hombres: tInt + PARTE_MUJERES * bInt},
    discapacidad: {Total: tDis, Mujeres: tDis + (1 - PARTE_MUJERES) * bDis, Hombres: tDis - PARTE_MUJERES * bDis},
  };
  const den6 = Math.round(c.poblacion * 0.985);
  const dens = {
    internet: {Total: den6, Mujeres: Math.round(den6 * PARTE_MUJERES), Hombres: den6 - Math.round(den6 * PARTE_MUJERES)},
    discapacidad: {Total: c.poblacion, Mujeres: Math.round(c.poblacion * PARTE_MUJERES), Hombres: c.poblacion - Math.round(c.poblacion * PARTE_MUJERES)},
  };
  for (const ind of ["internet", "discapacidad"]) {
    for (const sexo of SEXOS) {
      const p = valores[ind][sexo], den = dens[ind][sexo];
      // La discapacidad total conserva el numerador de atlas_c.
      const num = ind === "discapacidad" && sexo === "Total" ? c.discapacidad : Math.round(den * p / 100);
      const casos = Math.round(casosBase * (sexo === "Total" ? 1 : sexo === "Mujeres" ? PARTE_MUJERES : 1 - PARTE_MUJERES));
      const pct = 100 * num / den;
      filasProp.push({tipo: "entidad", cve_ent: e.cve, entidad: e.nombre, region: e.region, indicador: ind, sexo, num, den, pct: r3(pct), ee: r3(errorProporcion(pct, casos)), casos});
      const a = (agregado[ind][sexo] ??= {num: 0, den: 0, casos: 0});
      a.num += num; a.den += den; a.casos += casos;
    }
  }
}
for (const ind of ["discapacidad", "internet"]) {
  for (const sexo of [...SEXOS].reverse()) {
    const a = agregado[ind][sexo], pct = 100 * a.num / a.den;
    filasProp.unshift({tipo: "pais", cve_ent: "00", entidad: "Todo el país", region: "", indicador: ind, sexo, num: a.num, den: a.den, pct: r3(pct), ee: r3(errorProporcion(pct, a.casos)), casos: a.casos});
  }
}
csv("atlas_f_proporciones.csv", ["tipo", "cve_ent", "entidad", "region", "indicador", "sexo", "num", "den", "pct", "ee", "casos"], filasProp);

// =====================================================================
// 3. De cada 100, en tres categorías: internet en el hogar y violencia
// =====================================================================
// Hogares según si disponen de internet (forma de la ENDUTIH, ediciones 2016,
// 2020 y 2024) y mujeres de 15 años o más según si vivieron algún tipo de
// violencia a lo largo de su vida (forma de la ENDIREH, 2016 y 2021). Cada
// fila es una categoría de un ámbito (país o región), grupo y edición; las
// tres categorías de cada combinación suman el universo. «No especificado»
// es la parte que no respondió o no se pudo clasificar.
const AMBITOS = [
  {region: "Todo el país", parte: 1, ajuste: 0},
  {region: "Norte", parte: 0.21, ajuste: {internet: 8, violencia: 2.5}},
  {region: "Centro-Occidente", parte: 0.22, ajuste: {internet: 1.5, violencia: 1}},
  {region: "Centro", parte: 0.33, ajuste: {internet: 5, violencia: 4}},
  {region: "Sur-Sureste", parte: 0.24, ajuste: {internet: -13, violencia: -6}},
];
const RUEDA = {
  internet: {
    categorias: ["Con internet", "Sin internet", "No especificado"],
    ediciones: {2016: {nivel: 47.3, universo: 33.3e6, casos: 120000}, 2020: {nivel: 60.6, universo: 35.7e6, casos: 105000}, 2024: {nivel: 73.4, universo: 38.5e6, casos: 125000}},
    grupos: {"Todos los hogares": {parte: 1, ajuste: 0}, "Con personas con discapacidad": {parte: 0.19, ajuste: -11}, "Con hablantes de lengua indígena": {parte: 0.07, ajuste: -24}},
    noEspecificado: [0.5, 1.8],
  },
  violencia: {
    categorias: ["Vivió algún tipo de violencia", "No vivió violencia", "No especificado"],
    ediciones: {2016: {nivel: 66.1, universo: 46.5e6, casos: 111000}, 2021: {nivel: 70.1, universo: 50.5e6, casos: 125000}},
    grupos: {"Todas las mujeres": {parte: 1, ajuste: 0}, "Con discapacidad": {parte: 0.07, ajuste: 4}, "Hablantes de lengua indígena": {parte: 0.06, ajuste: -9}},
    noEspecificado: [0.4, 1.4],
  },
};
const filasRueda = [];
for (const [ind, def] of Object.entries(RUEDA)) {
  for (const [edicion, ed] of Object.entries(def.ediciones)) {
    for (const [grupo, gr] of Object.entries(def.grupos)) {
      for (const amb of AMBITOS) {
        const ajuste = amb.ajuste === 0 ? 0 : amb.ajuste[ind];
        const si = acotar(ed.nivel + gr.ajuste + ajuste + normal(0, 1), 5, 95);
        const ne = def.noEspecificado[0] + azar() * (def.noEspecificado[1] - def.noEspecificado[0]);
        const den = Math.round(ed.universo * gr.parte * amb.parte * acotar(normal(1, 0.02), 0.95, 1.05));
        const casos = Math.round(ed.casos * gr.parte * amb.parte);
        const nums = [Math.round(den * si / 100), Math.round(den * ne / 100)];
        const partes = [nums[0], den - nums[0] - nums[1], nums[1]];
        def.categorias.forEach((categoria, orden) => {
          const pct = 100 * partes[orden] / den;
          filasRueda.push({indicador: ind, edicion: +edicion, grupo, region: amb.region, categoria, orden, num: partes[orden], den, pct: r3(pct), ee: r3(errorProporcion(pct, casos)), casos});
        });
      }
    }
  }
}
csv("atlas_f_rueda.csv", ["indicador", "edicion", "grupo", "region", "categoria", "orden", "num", "den", "pct", "ee", "casos"], filasRueda);
