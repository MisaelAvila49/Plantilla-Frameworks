// scripts/muestra_autores_k.mjs
// Genera los DATOS DE MUESTRA de tres formas adaptadas de autores de
// referencia (formas/franja-densidad.js, violines-radiales.js y
// espiral-puntos.js), en src/data/muestra/ con el prefijo autores_k_.
//
// Son valores SINTÉTICOS: no describen a ninguna población real. Las
// magnitudes son del orden de las de México en 2020 y cuadran con los otros
// datos de muestra: el total de hablantes de cada lengua es el de
// atlas_b_lenguas.csv y la población, los hablantes y las personas con
// discapacidad de cada entidad, los de atlas_c_entidades.csv (2020). Toda
// figura que los usa lleva el rótulo «Datos de muestra». Al empezar un libro
// se sustituyen por los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. Lee
// atlas_b_lenguas.csv y atlas_c_entidades.csv y no toca los archivos de los
// demás generadores.
//
//   Uso:  node scripts/muestra_autores_k.mjs
//
// Archivos que escribe:
//   autores_k_edades.csv      personas por edad cumplida (un renglón por año
//                             de edad), por sexo, en tres clases de grupo:
//     grupo     nombre del grupo («Náhuatl», «Toda la población»,
//               «Con discapacidad», «Sin discapacidad»)
//     clase     lengua | poblacion3 (la población de 3 años y más, contra la
//               que se comparan las lenguas) | discapacidad (población de 5
//               años y más, con y sin discapacidad)
//     sexo      Mujeres | Hombres
//     edad      edad cumplida; 100 es «100 años o más»
//     personas  personas expandidas
//   autores_k_municipios.csv  un renglón por municipio (2,470, con el número
//                             de municipios que tiene cada entidad):
//     cve_ent, entidad, region, cve_mun, nombre
//     tipo          Rural | Semiurbano | Urbano: dónde vive la mayoría de su
//                   población (localidades de menos de 2,500 habitantes, de
//                   2,500 a 14,999, de 15,000 y más)
//     poblacion     población de 5 años y más
//     hablantes     de ella, quienes hablan una lengua indígena
//     discapacidad  de ella, quienes tienen discapacidad

import {readFileSync, writeFileSync, mkdirSync} from "node:fs";

const SEMILLA = 20261207 + 11;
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
const logit = (p) => Math.log(p / (1 - p));
const inv = (x) => 1 / (1 + Math.exp(-x));

// CSV mínimo: los archivos de muestra no llevan comas dentro de los campos.
const leer = (archivo) => {
  const [cab, ...filas] = readFileSync(`${DIR}/${archivo}`, "utf8").trim().split(/\r?\n/);
  const c = cab.split(",");
  return filas.map((f) => Object.fromEntries(f.split(",").map((x, i) => [c[i], x])));
};
const escribir = (archivo, filas) => {
  const c = Object.keys(filas[0]);
  writeFileSync(`${DIR}/${archivo}`, [c.join(","), ...filas.map((r) => c.map((k) => r[k]).join(","))].join("\n") + "\n");
  console.log(`${archivo}: ${filas.length} filas`);
};

// ------------------------------------------------------------- edades
// Forma de la distribución por edad: crecimiento g (positivo, más jóvenes;
// negativo, población que envejece) por supervivencia de Weibull. Las
// lenguas pierden hablantes entre los más chicos (la transmisión se corta).
const supervivencia = (a, sexo) => Math.exp(-((a / (sexo === "Mujeres" ? 84 : 80)) ** 5.5));
const forma = (a, sexo, g, corte = 0) => Math.exp(-g * a) * supervivencia(a, sexo) * (1 - corte * Math.exp(-(a - 3) / 9));
// Prevalencia de la discapacidad por edad (sube con fuerza después de 60).
const prevalencia = (a) => 0.011 + 0.0004 * a + 0.5 / (1 + Math.exp(-(a - 80) / 8.5));

const lenguas = new Map(leer("atlas_b_lenguas.csv").filter((r) => r.region === "Todo el país").map((r) => [r.lengua, +r.hablantes]));
// Lenguas con su crecimiento y su pérdida entre los niños (sintéticos).
const LENGUAS = [
  ["Náhuatl", 0.004, 0.35], ["Maya", -0.013, 0.5], ["Tseltal", 0.03, 0.1], ["Tsotsil", 0.032, 0.1],
  ["Mixteco", 0.006, 0.3], ["Zapoteco", -0.009, 0.45], ["Otomí", -0.011, 0.45], ["Totonaco", 0.0, 0.35],
  ["Ch'ol", 0.025, 0.15], ["Mazateco", 0.012, 0.25],
];
const MUJERES = 0.512;
const edades = [];
const repartir = (grupo, clase, total, desde, pesoDe) => {
  for (const sexo of ["Mujeres", "Hombres"]) {
    const parte = total * (sexo === "Mujeres" ? MUJERES : 1 - MUJERES);
    const pesos = [];
    for (let a = desde; a <= 100; a++) pesos.push(Math.max(0, pesoDe(a, sexo) * (1 + normal(0, 0.025))));
    const suma = pesos.reduce((s, x) => s + x, 0);
    pesos.forEach((w, i) => edades.push({grupo, clase, sexo, edad: desde + i, personas: Math.round(parte * w / suma)}));
  }
};
for (const [lengua, g, corte] of LENGUAS) {
  if (!lenguas.has(lengua)) throw new Error(`Falta la lengua ${lengua} en atlas_b_lenguas.csv`);
  repartir(lengua, "lengua", lenguas.get(lengua), 3, (a, s) => forma(a, s, g, corte));
}
repartir("Toda la población", "poblacion3", 120_400_000, 3, (a, s) => forma(a, s, 0.012));
const entidades = leer("atlas_c_entidades.csv").filter((r) => r.anio === "2020");
const pob5 = entidades.reduce((s, r) => s + +r.poblacion, 0), disc = entidades.reduce((s, r) => s + +r.discapacidad, 0);
repartir("Con discapacidad", "discapacidad", disc, 5, (a, s) => forma(a, s, 0.012) * prevalencia(a));
repartir("Sin discapacidad", "discapacidad", pob5 - disc, 5, (a, s) => forma(a, s, 0.012) * (1 - prevalencia(a)));
escribir("autores_k_edades.csv", edades);

// ----------------------------------------------------------- municipios
// Municipios por entidad (del orden de los del censo de 2020).
const MUNICIPIOS = {
  "01": 11, "02": 6, "03": 5, "04": 13, "05": 38, "06": 10, "07": 124, "08": 67, "09": 16, "10": 39, "11": 46,
  "12": 81, "13": 84, "14": 125, "15": 125, "16": 113, "17": 36, "18": 20, "19": 51, "20": 570, "21": 217,
  "22": 18, "23": 11, "24": 58, "25": 18, "26": 72, "27": 17, "28": 43, "29": 60, "30": 212, "31": 106, "32": 58,
};
// Dispersión del porcentaje de hablantes entre municipios, por región
// (en el sur hay municipios casi todos hablantes junto a otros casi sin).
const DISPERSION = {"Sur-Sureste": 2.1, "Centro": 1.8, "Centro-Occidente": 1.6, "Norte": 1.5};

// Desplazamiento de la escala logística que hace que el total ponderado por
// población llegue a la meta de la entidad (bisección).
function ajustar(pobs, base, meta) {
  const total = pobs.reduce((s, x) => s + x, 0);
  let lo = -20, hi = 20;
  for (let k = 0; k < 80; k++) {
    const mu = (lo + hi) / 2;
    const r = pobs.reduce((s, p, i) => s + p * inv(mu + base[i]), 0) / total;
    if (r < meta) lo = mu; else hi = mu;
  }
  return (lo + hi) / 2;
}

const municipios = [];
for (const e of entidades) {
  const n = MUNICIPIOS[e.cve_ent], total = +e.poblacion;
  // Población: log-normal, con la capital varias veces mayor. En la Ciudad
  // de México las alcaldías son todas grandes.
  const sigma = e.cve_ent === "09" ? 0.45 : e.cve_ent === "20" ? 1.05 : 1.25;
  const pesos = Array.from({length: n}, (_, i) => Math.exp(normal(0, sigma)) * (i === 0 ? 3 + 5 * azar() : 1));
  const sw = pesos.reduce((s, x) => s + x, 0);
  const pobs = pesos.map((w) => Math.max(300, Math.round(total * w / sw)));
  const lp = pobs.map(Math.log), mlp = lp.reduce((s, x) => s + x, 0) / n;
  // Hablantes: los municipios chicos tienen más; la dispersión, por región.
  const s = DISPERSION[e.region];
  const baseH = lp.map((x) => s * normal() - 0.38 * (x - mlp));
  const muH = ajustar(pobs, baseH, +e.hli / total);
  // Discapacidad: poca dispersión, algo más alta en los municipios chicos.
  const baseD = lp.map((x) => normal(0, 0.24) - 0.07 * (x - mlp));
  const muD = ajustar(pobs, baseD, +e.discapacidad / total);
  pobs.forEach((p, i) => {
    const pH = Math.max(0.0002, inv(muH + baseH[i])), pD = inv(muD + baseD[i]);
    const tamano = Math.log10(p) + normal(0, 0.28);
    municipios.push({
      cve_ent: e.cve_ent, entidad: e.entidad, region: e.region, cve_mun: `${e.cve_ent}${String(i + 1).padStart(3, "0")}`,
      nombre: `Municipio ${i + 1} de ${e.entidad}`, tipo: tamano < 4.05 ? "Rural" : tamano < 4.75 ? "Semiurbano" : "Urbano",
      poblacion: p, hablantes: Math.round(p * pH), discapacidad: Math.round(p * pD),
    });
  });
}
escribir("autores_k_municipios.csv", municipios);
// Control: el total de hablantes y de personas con discapacidad del país.
const suma = (k) => municipios.reduce((s, r) => s + r[k], 0);
console.log(`hablantes ${suma("hablantes")} de ${suma("poblacion")}; discapacidad ${suma("discapacidad")}`);
console.log(`tipos: ${["Rural", "Semiurbano", "Urbano"].map((t) => `${t} ${municipios.filter((r) => r.tipo === t).length}`).join(", ")}`);
