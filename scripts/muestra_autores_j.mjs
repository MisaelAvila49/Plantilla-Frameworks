// scripts/muestra_autores_j.mjs
// Genera los DATOS DE MUESTRA de las tres formas que agrega el agente J
// (columna de rombos, área radial contra el promedio y serpiente), en
// src/data/muestra/ con el prefijo autores_j_.
//
// Son valores SINTÉTICOS con la forma de tres fuentes del INEGI: la serie de
// censos y conteos 1990 - 2020 (población de 5 años o más que habla una
// lengua indígena), la ENADID (nacimientos por mes de nacimiento, según si
// la madre habla una lengua indígena) y la ENIGH 2016, 2020 y 2024 (ingreso
// por trabajo de los hogares con y sin personas con discapacidad, en pesos
// de 2024). No describen a ninguna población real. Las magnitudes son del
// orden de las de México, perturbadas con la semilla. Toda figura que los
// usa lleva el rótulo «Datos de muestra».
//
// Los hablantes de 2010 y 2020 se toman de atlas_c_entidades.csv para que
// las secciones que los dibujan digan lo mismo (Aguascalientes no tiene dato
// en 2010 ahí, y aquí tampoco: es el caso «Sin dato» de las formas).
//
// La semilla es fija: correr el script dos veces da los mismos archivos.
//
//   Uso:  node scripts/muestra_autores_j.mjs
//
// Archivos que escribe:
//   autores_j_hablantes.csv    una fila por ámbito (país o entidad) y corte:
//     anio                     1990, 1995, 2000, 2005, 2010, 2015, 2020
//     fuente                   Censo, Conteo o Encuesta Intercensal
//     num, den, pct            hablantes, población de 5 años o más y %
//     ee                       error estándar en puntos (solo la Encuesta
//                              Intercensal 2015, que es por muestreo)
//   autores_j_nacimientos.csv  una fila por año, ámbito, grupo y mes:
//     grupo                    Todas, Hablantes, No hablantes (la madre)
//     dias, nacimientos        días del mes y nacimientos expandidos
//     total                    nacimientos del año en ese ámbito y grupo
//     dif, ee                  % de diferencia de los nacimientos por día
//                              del mes frente al promedio por día del año,
//                              y su error estándar en puntos
//     casos                    nacimientos en la muestra
//                              (Norte y Centro-Occidente solo traen Todas:
//                              la muestra de madres hablantes no alcanza)
//   autores_j_brecha.csv       una fila por ámbito y edición de la ENIGH:
//     con, sin                 ingreso por trabajo mensual por hogar, pesos
//                              de 2024, de hogares con y sin personas con
//                              discapacidad
//     brecha, ee               cuánto menos reciben los hogares con
//                              discapacidad, en % del ingreso de los demás
//     hogares_con, casos_con   hogares con discapacidad (expandidos y en la
//                              muestra)

import {writeFileSync, readFileSync, mkdirSync} from "node:fs";
import {ENTIDADES} from "../src/components/geografia.js";

const SEMILLA = 20261207 + 10;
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

// ------------------------------------------------------------ hablantes
const filasC = readFileSync(`${DIR}/atlas_c_entidades.csv`, "utf8").trim().split(/\r?\n/).slice(1).map((l) => l.split(","));
const C = new Map();
for (const c of filasC) C.set(`${c[0]}-${c[3]}`, {poblacion: +c[4], hli: c[8] === "" ? null : +c[8]});
const CORTES = [[1990, "Censo"], [1995, "Conteo"], [2000, "Censo"], [2005, "Conteo"], [2010, "Censo"], [2015, "Encuesta Intercensal"], [2020, "Censo"]];
const hablantes = [];
for (const e of ENTIDADES) {
  const c10 = C.get(`${e.cve}-2010`), c20 = C.get(`${e.cve}-2020`);
  const p20 = c20.hli / c20.poblacion * 100;
  const p10 = c10.hli == null ? p20 * 1.04 : c10.hli / c10.poblacion * 100;
  // Antes de 2010 la proporción caía más rápido donde hay muchos hablantes
  // (Sur-Sureste) y subía en las entidades de llegada del norte.
  const pendiente = (p20 - p10) / 10;
  const extra = p10 > 8 ? acotar(normal(0.012, 0.006), 0, 0.03) * p10 : p10 > 1.2 && e.region === "Norte" ? -acotar(normal(0.02, 0.01), 0, 0.04) * p10 : acotar(normal(0.004, 0.006), -0.01, 0.02) * p10;
  const crece = 1 + (e.region === "Norte" || e.cve === "23" || e.cve === "22" ? 0.021 : 0.014);
  for (const [anio, fuente] of CORTES) {
    const pob = anio === 2010 ? c10.poblacion : anio === 2020 ? c20.poblacion : Math.round(c10.poblacion * crece ** ((anio - 2010) / 1));
    let pct;
    if (anio === 2010) pct = c10.hli == null ? null : p10;
    else if (anio === 2020) pct = p20;
    else if (anio > 2010) pct = p10 + pendiente * (anio - 2010) + normal(0, Math.max(0.02, 0.012 * p10));
    else pct = p10 + (2010 - anio) * (-pendiente + extra) + normal(0, Math.max(0.02, 0.015 * p10));
    if (pct != null) pct = acotar(pct, 0.05, 60);
    const num = pct == null ? null : Math.round(pob * pct / 100);
    const ee = fuente === "Encuesta Intercensal" && pct != null ? 100 * Math.sqrt(1.6 * (pct / 100) * (1 - pct / 100) / Math.max(400, pob * 0.06)) : null;
    hablantes.push({tipo: "entidad", cve_ent: e.cve, entidad: e.nombre, region: e.region, anio, fuente, num, den: pob, pct: num == null ? null : r3(100 * num / pob), ee: r3(ee)});
  }
}
// El país: suma de las entidades. En 2010 falta una entidad, así que la
// suma de hablantes se completa con su valor interpolado (el país sí tiene dato).
for (const [anio, fuente] of CORTES) {
  const f = hablantes.filter((r) => r.anio === anio);
  const ags = hablantes.filter((r) => r.cve_ent === "01" && (r.anio === 2005 || r.anio === 2015));
  const num = f.reduce((s, r) => s + (r.num ?? (ags.reduce((a, x) => a + x.num, 0) / 2)), 0);
  const den = f.reduce((s, r) => s + r.den, 0);
  const pct = 100 * num / den;
  const ee = fuente === "Encuesta Intercensal" ? 100 * Math.sqrt(1.6 * (pct / 100) * (1 - pct / 100) / (den * 0.06)) : null;
  hablantes.push({tipo: "pais", cve_ent: "00", entidad: "Todo el país", region: "", anio, fuente, num: Math.round(num), den, pct: r3(pct), ee: r3(ee)});
}
csv("autores_j_hablantes.csv", ["tipo", "cve_ent", "entidad", "region", "anio", "fuente", "num", "den", "pct", "ee"], hablantes);

// ---------------------------------------------------------- nacimientos
// Estacionalidad: más nacimientos de agosto a octubre (concepciones de
// noviembre a enero) y menos de febrero a abril. Entre las madres hablantes
// el ciclo es más marcado y se corre un mes (calendario agrícola).
const ESTACION = [-2.5, -6.0, -4.5, -5.0, -2.0, 0.5, 2.5, 4.5, 7.5, 6.0, 1.0, -1.5];
const ESTACION_H = [-1.0, -8.0, -9.5, -7.0, -4.5, -1.0, 3.0, 7.0, 9.0, 11.5, 4.0, -2.5];
const AMBITOS = [["Todo el país", 1], ["Norte", 0.25], ["Centro-Occidente", 0.21], ["Centro", 0.33], ["Sur-Sureste", 0.21]];
const PARTE_H = {"Todo el país": 0.075, "Norte": 0.025, "Centro-Occidente": 0.03, "Centro": 0.05, "Sur-Sureste": 0.2};
const ANIOS_N = [2018, 2019, 2020, 2021, 2022, 2023];
const NAC_PAIS = {2018: 2_160_000, 2019: 2_090_000, 2020: 1_870_000, 2021: 1_910_000, 2022: 1_890_000, 2023: 1_820_000};
const SIN_DESGLOSE = new Set(["Norte", "Centro-Occidente"]);
const MUESTRA_PAIS = 32_000; // nacimientos en la muestra por año
const diasMes = (anio, m) => new Date(Date.UTC(anio, m + 1, 0)).getUTCDate();
const nacimientos = [];
for (const anio of ANIOS_N) {
  const diasAnio = (anio % 4 === 0) ? 366 : 365;
  // 2020: caída en los meses de la emergencia sanitaria (nueve meses después).
  const choque = anio === 2021 ? [-4, -6, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0] : anio === 2020 ? [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -2, -5] : Array(12).fill(0);
  for (const [ambito, parte] of AMBITOS) {
    const totalAmbito = NAC_PAIS[anio] * parte;
    const grupos = {};
    for (const grupo of ["Hablantes", "No hablantes"]) {
      const share = grupo === "Hablantes" ? PARTE_H[ambito] : 1 - PARTE_H[ambito];
      const total = totalAmbito * share;
      // Hablantes con sobremuestra (×3): así el error no se dispara.
      const casosAnio = MUESTRA_PAIS * parte * share * (grupo === "Hablantes" ? 3 : 1);
      const patron = grupo === "Hablantes" ? ESTACION_H : ESTACION;
      const meses = d3range(12).map((m) => {
        const dias = diasMes(anio, m);
        const casos = Math.max(4, Math.round(casosAnio * dias / diasAnio * (1 + patron[m] / 100)));
        const ruido = normal(0, 100 * Math.sqrt(1.3 / casos));
        const porDia = (1 + (patron[m] + choque[m] + ruido) / 100);
        return {m, dias, peso: porDia * dias, casos};
      });
      const suma = meses.reduce((s, x) => s + x.peso, 0);
      grupos[grupo] = meses.map((x) => ({...x, nac: total * x.peso / suma}));
    }
    grupos.Todas = d3range(12).map((m) => ({m, dias: grupos.Hablantes[m].dias, nac: grupos.Hablantes[m].nac + grupos["No hablantes"][m].nac, casos: grupos.Hablantes[m].casos + grupos["No hablantes"][m].casos}));
    for (const [grupo, meses] of Object.entries(grupos)) {
      // En Norte y Centro-Occidente las madres hablantes son tan pocas que
      // la muestra no alcanza para un mes: ahí solo se publica el total.
      if (grupo !== "Todas" && SIN_DESGLOSE.has(ambito)) continue;
      const total = meses.reduce((s, x) => s + x.nac, 0);
      const promedioDia = total / diasAnio;
      for (const x of meses) {
        const dif = 100 * (x.nac / x.dias) / promedioDia - 100;
        const ee = (100 + dif) * Math.sqrt(1.3 / x.casos);
        nacimientos.push({anio, ambito, grupo, mes: x.m + 1, dias: x.dias, nacimientos: Math.round(x.nac), total: Math.round(total), dif: r3(dif), ee: r3(ee), casos: x.casos});
      }
    }
  }
}
function d3range(n) { return Array.from({length: n}, (_, i) => i); }
csv("autores_j_nacimientos.csv", ["anio", "ambito", "grupo", "mes", "dias", "nacimientos", "total", "dif", "ee", "casos"], nacimientos);

// --------------------------------------------------------------- brecha
const EDICIONES = [2016, 2020, 2024];
const brecha = [];
const fila = (cve, entidad, region, anio, sin, b, hogares, casos) => {
  const con = sin * (1 - b / 100);
  // Error de una razón de medias con conglomerados (deff ≈ 2.2).
  const ee = 100 * (1 - b / 100) * Math.sqrt(2.2 * (0.7 ** 2 / casos + 0.6 ** 2 / (casos * 4)));
  return {tipo: cve === "00" ? "pais" : "entidad", cve_ent: cve, entidad, region, anio, con: Math.round(con), sin: Math.round(sin), brecha: r3(b), ee: r3(ee), hogares_con: hogares, casos_con: casos};
};
const BASE_SIN = {2016: 15_400, 2020: 14_100, 2024: 16_800};
const TENDENCIA = {2016: 0, 2020: 3.4, 2024: -3.2};
let hogaresPais = 0, casosPais = 0;
for (const e of ENTIDADES) {
  const nivel = e.cve === "09" ? 1.45 : e.region === "Norte" ? 1.18 : e.region === "Sur-Sureste" ? 0.72 : 0.95;
  const b0 = acotar(normal(30, 5.5), 16, 44);
  const propia = normal(0, 2.4);
  const hogares = Math.round(normal(180_000, 60_000) * (e.cve === "15" ? 3 : e.cve === "09" ? 2 : 1));
  const casos = Math.round(acotar(normal(900, 220), 420, 1500));
  hogaresPais += hogares; casosPais += casos;
  for (const anio of EDICIONES) {
    const sin = BASE_SIN[anio] * nivel * (1 + normal(0, 0.05));
    const b = acotar(b0 + TENDENCIA[anio] + propia * (anio - 2016) / 4 + normal(0, 2.4), 8, 50);
    brecha.push(fila(e.cve, e.nombre, e.region, anio, sin, b, Math.round(hogares * (1 + (anio - 2016) * 0.012)), casos + Math.round(normal(0, 25))));
  }
}
for (const anio of EDICIONES) {
  const f = brecha.filter((r) => r.anio === anio);
  const sin = f.reduce((s, r) => s + r.sin * r.hogares_con, 0) / f.reduce((s, r) => s + r.hogares_con, 0);
  const con = f.reduce((s, r) => s + r.con * r.hogares_con, 0) / f.reduce((s, r) => s + r.hogares_con, 0);
  brecha.push(fila("00", "Todo el país", "", anio, sin, 100 * (1 - con / sin), f.reduce((s, r) => s + r.hogares_con, 0), f.reduce((s, r) => s + r.casos_con, 0)));
}
csv("autores_j_brecha.csv", ["tipo", "cve_ent", "entidad", "region", "anio", "con", "sin", "brecha", "ee", "hogares_con", "casos_con"], brecha);
