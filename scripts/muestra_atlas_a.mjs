// scripts/muestra_atlas_a.mjs
// Genera los DATOS DE MUESTRA de dos formas adaptadas del «Atlante
// geopolitico dell'acqua»: las campanas (gasto por rubro) y el acercamiento
// (partes de la población y cómo se reparte una de ellas por dentro), en
// src/data/muestra/ con el prefijo atlas_a_.
//
// Son valores SINTÉTICOS con la forma de la ENIGH y del Censo 2020: no
// describen a ninguna población real. Toda figura que los usa lleva el
// rótulo «Datos de muestra». Al empezar un libro se sustituyen por los datos
// reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores.
//
//   Uso:  node scripts/muestra_atlas_a.mjs
//
// Archivos que escribe:
//   atlas_a_gasto.csv        gasto corriente monetario trimestral promedio por
//                            hogar, por grupo de hogares, edición y rubro, en
//                            pesos de 2024 (forma de la ENIGH); `total` es el
//                            gasto de todos los rubros, publicado aunque un
//                            rubro se suprima
//   atlas_a_dificultad.csv   población por condición de discapacidad y, dentro
//                            de quienes tienen discapacidad o limitación, por
//                            tipo de dificultad (forma del Censo 2020), por
//                            entidad y sexo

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
// Reparte un entero entre partes con pesos, sin perder ni sobrar unidades
// (mayor residuo): la suma de las partes es exactamente el total.
const repartir = (total, pesos) => {
  const s = pesos.reduce((a, b) => a + b, 0);
  const crudo = pesos.map((p) => (total * p) / s);
  const base = crudo.map(Math.floor);
  let falta = total - base.reduce((a, b) => a + b, 0);
  crudo.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta > 0) { base[i]++; falta--; } });
  return base;
};

// =====================================================================
// 1. Gasto por rubro (forma de la ENIGH)
// =====================================================================
// Gasto corriente monetario trimestral promedio por hogar, en pesos de 2024
// (ya deflactado con el INPC del levantamiento, ago-nov). Totales y partes
// plausibles; 2020 lleva menos educación y transporte por la pandemia.
const RUBROS = [
  "Alimentos, bebidas y tabaco", "Vestido y calzado", "Vivienda y servicios", "Artículos y servicios para la casa",
  "Cuidados de la salud", "Transporte y comunicaciones", "Educación y esparcimiento", "Cuidados personales", "Transferencias de gasto",
];
const PARTES = {
  "Todos los hogares": [0.375, 0.045, 0.095, 0.06, 0.04, 0.195, 0.09, 0.075, 0.025],
  "Con personas con discapacidad": [0.39, 0.04, 0.1, 0.06, 0.065, 0.18, 0.07, 0.075, 0.02],
  "Con hablantes de lengua indígena": [0.47, 0.045, 0.08, 0.055, 0.035, 0.16, 0.07, 0.075, 0.01],
};
const TOTAL = {
  "Todos los hogares": {2020: 41200, 2022: 44300, 2024: 46100},
  "Con personas con discapacidad": {2020: 37900, 2022: 40600, 2024: 42500},
  "Con hablantes de lengua indígena": {2020: 25300, 2022: 27800, 2024: 29600},
};
const HOGARES = {"Todos los hogares": 35.7e6, "Con personas con discapacidad": 6.6e6, "Con hablantes de lengua indígena": 2.9e6};
const CASOS = {"Todos los hogares": 88000, "Con personas con discapacidad": 17500, "Con hablantes de lengua indígena": 8200};
// Ajuste de 2020 por rubro: menos transporte y educación, más alimentos y salud.
const AJUSTE_2020 = [1.06, 0.85, 1.04, 1.02, 1.12, 0.88, 0.7, 1.0, 1.0];
const gasto = [];
for (const grupo of Object.keys(PARTES)) {
  for (const anio of [2020, 2022, 2024]) {
    const crec = anio === 2020 ? 0.97 : anio === 2022 ? 0.99 : 1;
    const pesos = PARTES[grupo].map((p, k) => p * (anio === 2020 ? AJUSTE_2020[k] : 1) * Math.exp(normal(0, 0.03)));
    const s = pesos.reduce((a, b) => a + b, 0);
    const hogares = Math.round(HOGARES[grupo] * crec * (1 + normal(0, 0.01)));
    const casos = Math.round(CASOS[grupo] * crec * (1 + normal(0, 0.02)));
    RUBROS.forEach((rubro, k) => {
      const monto = TOTAL[grupo][anio] * pesos[k] / s;
      // Coeficiente de variación: mayor en rubros con poco gasto y en grupos con pocos casos.
      const cv = acotar(0.012 * Math.sqrt(88000 / casos) * Math.sqrt(0.2 / (pesos[k] / s)) * (1 + Math.abs(normal(0, 0.15))), 0.008, 0.2);
      // La estimación de transferencias en hogares con hablantes de 2020 se
      // suprime por pocos casos: la forma tiene que dibujar «Sin dato».
      const suprimida = grupo === "Con hablantes de lengua indígena" && anio === 2020 && rubro === "Transferencias de gasto";
      gasto.push({grupo, anio, rubro, total: Math.round(TOTAL[grupo][anio]), monto: suprimida ? null : Math.round(monto), ee: suprimida ? null : Math.round(monto * cv), hogares, casos});
    });
  }
}
csv("atlas_a_gasto.csv", ["grupo", "anio", "rubro", "total", "monto", "ee", "hogares", "casos"], gasto);

// =====================================================================
// 2. Condición de discapacidad y tipo de dificultad (forma del Censo 2020)
// =====================================================================
// Población por entidad (millones, 2020, aproximada).
const POBLACION = {
  "01": 1.43, "02": 3.77, "03": 0.8, "04": 0.93, "05": 3.15, "06": 0.73, "07": 5.54, "08": 3.74, "09": 9.21, "10": 1.83,
  "11": 6.17, "12": 3.54, "13": 3.08, "14": 8.35, "15": 16.99, "16": 4.75, "17": 1.97, "18": 1.24, "19": 5.78, "20": 4.13,
  "21": 6.58, "22": 2.37, "23": 1.86, "24": 2.82, "25": 3.03, "26": 2.94, "27": 2.4, "28": 3.53, "29": 1.34, "30": 8.06,
  "31": 2.32, "32": 1.62,
};
// Desplazamiento de la prevalencia de discapacidad por entidad (puntos).
const DESVIO = {"20": 1.6, "32": 1.4, "18": 1.3, "06": 1.0, "16": 0.9, "12": 0.9, "10": 0.8, "31": 0.7, "30": 0.6, "24": 0.5,
  "23": -1.3, "07": -0.9, "15": -0.5, "19": -0.4, "02": -0.6, "22": -0.4, "09": 0.3};
// Partes de la población; la condición mental se cuenta dentro de «Con discapacidad».
const TIPOS = ["Caminar o moverse", "Ver", "Oír", "Recordar o concentrarse", "Bañarse, vestirse o comer", "Hablar o comunicarse", "Condición mental"];
// Reparto EXCLUYENTE de quienes tienen discapacidad: solo una dificultad, por
// tipo, o dos o más. Y, entre quienes tienen dos o más, la probabilidad de que
// una de ellas sea cada tipo (las menciones se traslapan).
const SOLO_DISC = [0.21, 0.15, 0.06, 0.04, 0.02, 0.02, 0.06], DOS_DISC = 0.44;
const EN_VARIAS_DISC = [0.6, 0.5, 0.35, 0.3, 0.35, 0.2, 0.25];
// La limitación (poca dificultad) no incluye la condición mental.
const SOLO_LIM = [0.22, 0.38, 0.08, 0.07, 0.01, 0.01, 0], DOS_LIM = 0.23;
const EN_VARIAS_LIM = [0.55, 0.7, 0.3, 0.35, 0.08, 0.06, 0];
const dificultad = [];
for (const e of ENTIDADES) {
  const desvio = (DESVIO[e.cve] ?? 0) + normal(0, 0.25);
  for (const sexo of ["Mujeres", "Hombres"]) {
    const total = Math.round(POBLACION[e.cve] * 1e6 * (sexo === "Mujeres" ? 0.512 : 0.488) * (1 + normal(0, 0.004)));
    const pDisc = acotar(4.9 + desvio + (sexo === "Mujeres" ? 0.35 : -0.35) + normal(0, 0.15), 2.5, 9) / 100;
    const pLim = acotar(11.1 + desvio * 1.2 + (sexo === "Mujeres" ? 0.6 : -0.6) + normal(0, 0.4), 6, 18) / 100;
    const pNe = acotar(0.35 + normal(0, 0.08), 0.1, 0.8) / 100;
    const [disc, lim, ne, sin] = repartir(total, [pDisc, pLim, pNe, 1 - pDisc - pLim - pNe]);
    const fila = (parte, subparte, personas, menciones = null) => dificultad.push({cve: e.cve, entidad: e.nombre, region: e.region, sexo, parte, subparte, personas, menciones});
    fila("Con discapacidad", "", disc);
    fila("Con limitación", "", lim);
    fila("Sin discapacidad ni limitación", "", sin);
    fila("Sin dato", "", ne);
    for (const [parte, n, solo, dos, enVarias] of [["Con discapacidad", disc, SOLO_DISC, DOS_DISC, EN_VARIAS_DISC], ["Con limitación", lim, SOLO_LIM, DOS_LIM, EN_VARIAS_LIM]]) {
      const pesos = [...solo.map((p) => (p ? p * Math.exp(normal(0, 0.08)) : 0)), dos * Math.exp(normal(0, 0.05))];
      const partes = repartir(n, pesos);
      const varias = partes.at(-1);
      TIPOS.forEach((t, k) => {
        if (parte === "Con limitación" && t === "Condición mental") return;
        // Quienes tienen esta dificultad, sola o con otras: las de una sola más
        // la parte de quienes tienen dos o más que la mencionan.
        const menciones = partes[k] + Math.round(varias * acotar(enVarias[k] * (1 + normal(0, 0.06)), 0, 1));
        fila(parte, t === "Condición mental" ? "Solo condición mental" : `Solo para ${t.charAt(0).toLowerCase()}${t.slice(1)}`, partes[k], menciones);
      });
      fila(parte, "Dos o más dificultades", varias);
    }
  }
}
csv("atlas_a_dificultad.csv", ["cve", "entidad", "region", "sexo", "parte", "subparte", "personas", "menciones"], dificultad);
