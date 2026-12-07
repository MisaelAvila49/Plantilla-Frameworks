// scripts/muestra_atlas_h.mjs
// Genera los DATOS DE MUESTRA de dos formas adaptadas del «Atlante
// geopolitico dell'acqua»: el globo terráqueo (puntaje de un examen
// internacional por país, en dos ciclos) y el árbol de abanicos (el gasto
// del hogar que se abre en rubros y subrubros), en src/data/muestra/ con el
// prefijo atlas_h_.
//
// Son valores SINTÉTICOS con la forma de PISA (matemáticas, 2012 y 2022) y
// de la ENIGH: no describen a ningún país ni a ninguna población real. Los
// puntajes parten de magnitudes plausibles y llevan ruido con semilla. Toda
// figura que los usa lleva el rótulo «Datos de muestra». Al empezar un libro
// se sustituyen por los datos reales y este script se retira.
//
// La semilla es fija: correr el script dos veces da los mismos archivos. No
// toca los archivos de los demás generadores; lee atlas_a_gasto.csv (de
// scripts/muestra_atlas_a.mjs) para que los subrubros sumen exactamente el
// monto de su rubro.
//
//   Uso:  node scripts/muestra_atlas_h.mjs
//
// Archivos que escribe:
//   atlas_h_pisa.csv        puntaje promedio en matemáticas y su error
//                           estándar por país, ciclos 2012 y 2022; vacío si el
//                           país no participó ese ciclo. `iso3` es la llave del
//                           mapa (src/data/muestra/mundo.json), `ocde` marca a
//                           los miembros y `latam` a América Latina y el Caribe
//   atlas_h_subrubros.csv   gasto trimestral promedio por hogar de cinco
//                           rubros partido en subrubros, por grupo de hogares y
//                           edición, en pesos de 2024; cada grupo de subrubros
//                           suma el monto de su rubro en atlas_a_gasto.csv

import {readFileSync, writeFileSync, mkdirSync} from "node:fs";

const SEMILLA = 20261207 + 8;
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
// Reparte un entero entre partes con pesos, sin perder ni sobrar unidades.
const repartir = (total, pesos) => {
  const s = pesos.reduce((a, b) => a + b, 0);
  const crudo = pesos.map((p) => (total * p) / s);
  const base = crudo.map(Math.floor);
  let falta = total - base.reduce((a, b) => a + b, 0);
  crudo.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta > 0) { base[i]++; falta--; } });
  return base;
};

// =====================================================================
// 1. Puntaje en matemáticas por país, dos ciclos (forma de PISA)
// =====================================================================
// [iso3, nombre, continente, ocde, latam, base 2012, base 2022]; null = no
// participó ese ciclo. Las bases son magnitudes plausibles de la escala de
// PISA (media de la OCDE cerca de 494 en 2012 y de 472 en 2022); a cada una
// se le suma ruido. Códigos de mundo.json: Taiwán es TAP y Kosovo KSV.
// Singapur, Hong Kong, Macao y Malta no tienen polígono a 110m y el mapa los
// dibuja como punto (lista `puntos` de mundo.json).
const PAISES = [
  ["AUS", "Australia", "Oceanía", 1, 0, 504, 487], ["AUT", "Austria", "Europa", 1, 0, 506, 487],
  ["BEL", "Bélgica", "Europa", 1, 0, 515, 489], ["CAN", "Canadá", "América", 1, 0, 518, 497],
  ["CHL", "Chile", "América", 1, 1, 423, 412], ["COL", "Colombia", "América", 1, 1, 376, 383],
  ["CRI", "Costa Rica", "América", 1, 1, 407, 385], ["CZE", "Chequia", "Europa", 1, 0, 499, 487],
  ["DNK", "Dinamarca", "Europa", 1, 0, 500, 489], ["EST", "Estonia", "Europa", 1, 0, 521, 510],
  ["FIN", "Finlandia", "Europa", 1, 0, 519, 484], ["FRA", "Francia", "Europa", 1, 0, 495, 474],
  ["DEU", "Alemania", "Europa", 1, 0, 514, 475], ["GRC", "Grecia", "Europa", 1, 0, 453, 430],
  ["HUN", "Hungría", "Europa", 1, 0, 477, 473], ["ISL", "Islandia", "Europa", 1, 0, 493, 459],
  ["IRL", "Irlanda", "Europa", 1, 0, 501, 492], ["ISR", "Israel", "Asia", 1, 0, 466, 458],
  ["ITA", "Italia", "Europa", 1, 0, 485, 471], ["JPN", "Japón", "Asia", 1, 0, 536, 536],
  ["KOR", "Corea del Sur", "Asia", 1, 0, 554, 527], ["LVA", "Letonia", "Europa", 1, 0, 491, 483],
  ["LTU", "Lituania", "Europa", 1, 0, 479, 475], ["LUX", "Luxemburgo", "Europa", 1, 0, 490, 472],
  ["MEX", "México", "América", 1, 1, 413, 395], ["NLD", "Países Bajos", "Europa", 1, 0, 523, 493],
  ["NZL", "Nueva Zelanda", "Oceanía", 1, 0, 500, 479], ["NOR", "Noruega", "Europa", 1, 0, 489, 468],
  ["POL", "Polonia", "Europa", 1, 0, 518, 489], ["PRT", "Portugal", "Europa", 1, 0, 487, 472],
  ["SVK", "Eslovaquia", "Europa", 1, 0, 482, 464], ["SVN", "Eslovenia", "Europa", 1, 0, 501, 485],
  ["ESP", "España", "Europa", 1, 0, 484, 473], ["SWE", "Suecia", "Europa", 1, 0, 478, 482],
  ["CHE", "Suiza", "Europa", 1, 0, 531, 508], ["TUR", "Turquía", "Asia", 1, 0, 448, 453],
  ["GBR", "Reino Unido", "Europa", 1, 0, 494, 489], ["USA", "Estados Unidos", "América", 1, 0, 481, 465],
  ["ALB", "Albania", "Europa", 0, 0, 394, 368], ["ARG", "Argentina", "América", 0, 1, 388, 378],
  ["BRA", "Brasil", "América", 0, 1, 391, 379], ["BRN", "Brunéi", "Asia", 0, 0, null, 442],
  ["BGR", "Bulgaria", "Europa", 0, 0, 439, 417], ["KHM", "Camboya", "Asia", 0, 0, null, 336],
  ["HRV", "Croacia", "Europa", 0, 0, 471, 463], ["CYP", "Chipre", "Europa", 0, 0, 440, 418],
  ["DOM", "República Dominicana", "América", 0, 1, null, 339], ["SLV", "El Salvador", "América", 0, 1, null, 343],
  ["GEO", "Georgia", "Asia", 0, 0, null, 390], ["GTM", "Guatemala", "América", 0, 1, null, 344],
  ["HKG", "Hong Kong", "Asia", 0, 0, 561, 540], ["IDN", "Indonesia", "Asia", 0, 0, 375, 366],
  ["JAM", "Jamaica", "América", 0, 1, null, 377], ["JOR", "Jordania", "Asia", 0, 0, 386, 361],
  ["KAZ", "Kazajistán", "Asia", 0, 0, 432, 425], ["KSV", "Kosovo", "Europa", 0, 0, null, 355],
  ["MAC", "Macao", "Asia", 0, 0, 538, 552], ["MYS", "Malasia", "Asia", 0, 0, 421, 409],
  ["MLT", "Malta", "Europa", 0, 0, null, 466], ["MDA", "Moldavia", "Europa", 0, 0, null, 414],
  ["MNG", "Mongolia", "Asia", 0, 0, null, 425], ["MNE", "Montenegro", "Europa", 0, 0, 410, 406],
  ["MAR", "Marruecos", "África", 0, 0, null, 365], ["MKD", "Macedonia del Norte", "Europa", 0, 0, null, 389],
  ["PAN", "Panamá", "América", 0, 1, null, 357], ["PRY", "Paraguay", "América", 0, 1, null, 338],
  ["PER", "Perú", "América", 0, 1, 368, 391], ["PHL", "Filipinas", "Asia", 0, 0, null, 355],
  ["QAT", "Catar", "Asia", 0, 0, 376, 414], ["ROU", "Rumania", "Europa", 0, 0, 445, 428],
  ["SAU", "Arabia Saudita", "Asia", 0, 0, null, 389], ["SRB", "Serbia", "Europa", 0, 0, 449, 440],
  ["SGP", "Singapur", "Asia", 0, 0, 573, 575], ["TAP", "Taiwán", "Asia", 0, 0, 560, 547],
  ["THA", "Tailandia", "Asia", 0, 0, 427, 394], ["ARE", "Emiratos Árabes Unidos", "Asia", 0, 0, 434, 431],
  ["URY", "Uruguay", "América", 0, 1, 409, 409], ["UZB", "Uzbekistán", "Asia", 0, 0, null, 364],
  ["VNM", "Vietnam", "Asia", 0, 0, 511, 469], ["PSE", "Palestina", "Asia", 0, 0, null, 366],
  ["RUS", "Rusia", "Europa", 0, 0, 482, null], ["TUN", "Túnez", "África", 0, 0, 388, null],
];
const puntaje = (base) => (base == null ? null : Math.round(base + normal(0, 2.5)));
// Error estándar del promedio: 1.8 a 3.4 puntos en la OCDE, 2.2 a 4.8 fuera.
const errorDe = (base, ocde) => (base == null ? null : Math.round((ocde ? 1.8 + 1.6 * azar() : 2.2 + 2.6 * azar()) * 10) / 10);
const pisa = PAISES.map(([iso3, pais, continente, ocde, latam, b12, b22]) => ({
  iso3, pais, continente, ocde, latam,
  puntaje_2012: puntaje(b12), ee_2012: errorDe(b12, ocde),
  puntaje_2022: puntaje(b22), ee_2022: errorDe(b22, ocde),
}));
csv("atlas_h_pisa.csv", ["iso3", "pais", "continente", "ocde", "latam", "puntaje_2012", "ee_2012", "puntaje_2022", "ee_2022"], pisa);
const media = (k) => { const m = pisa.filter((d) => d.ocde && d[k] != null); return (m.reduce((a, d) => a + d[k], 0) / m.length).toFixed(1); };
console.log(`  promedio OCDE: 2012 ${media("puntaje_2012")}, 2022 ${media("puntaje_2022")}`);

// =====================================================================
// 2. Subrubros del gasto (forma de la ENIGH)
// =====================================================================
// Partes de cada rubro, por grupo de hogares: [subrubro, peso en todos los
// hogares, peso en hogares con discapacidad, peso en hogares con hablantes].
// Los hogares con hablantes gastan más en alimentos dentro de casa y menos en
// colegiaturas y vehículos; los hogares con discapacidad, más en
// medicamentos y hospitalización.
const SUBRUBROS = {
  "Alimentos, bebidas y tabaco": [
    ["Carnes", 0.22, 0.22, 0.18], ["Cereales y pan", 0.15, 0.15, 0.2], ["Verduras, frutas y legumbres", 0.12, 0.12, 0.14],
    ["Leche, huevo y derivados", 0.11, 0.12, 0.1], ["Otros alimentos en casa", 0.13, 0.13, 0.14],
    ["Alimentos fuera de casa", 0.21, 0.19, 0.17], ["Bebidas y tabaco", 0.06, 0.07, 0.07],
  ],
  "Vivienda y servicios": [
    ["Renta, predial y cuotas", 0.27, 0.24, 0.14], ["Electricidad", 0.26, 0.27, 0.27], ["Agua", 0.12, 0.12, 0.1],
    ["Gas y otros combustibles", 0.31, 0.33, 0.46], ["Otros servicios", 0.04, 0.04, 0.03],
  ],
  "Transporte y comunicaciones": [
    ["Transporte público", 0.24, 0.25, 0.34], ["Gasolina", 0.3, 0.28, 0.24], ["Compra de vehículos", 0.13, 0.11, 0.07],
    ["Mantenimiento del vehículo", 0.1, 0.1, 0.08], ["Teléfono e internet", 0.23, 0.26, 0.27],
  ],
  "Educación y esparcimiento": [
    ["Colegiaturas e inscripciones", 0.38, 0.32, 0.25], ["Útiles y uniformes", 0.15, 0.17, 0.28],
    ["Esparcimiento y cultura", 0.3, 0.33, 0.31], ["Paquetes turísticos", 0.17, 0.18, 0.16],
  ],
  "Cuidados de la salud": [
    ["Consultas", 0.3, 0.25, 0.32], ["Medicamentos", 0.42, 0.42, 0.46], ["Hospitalización", 0.12, 0.17, 0.08],
    ["Aparatos y otros servicios", 0.16, 0.16, 0.14],
  ],
};
const COLUMNA = {"Todos los hogares": 1, "Con personas con discapacidad": 2, "Con hablantes de lengua indígena": 3};
const leerCsv = (texto) => {
  const [cab, ...filas] = texto.trim().split(/\r?\n/);
  const cols = cab.split(",");
  return filas.map((f) => {
    const celdas = f.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((c) => c.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));
    return Object.fromEntries(cols.map((c, i) => [c, celdas[i]]));
  });
};
const gasto = leerCsv(readFileSync(`${DIR}/atlas_a_gasto.csv`, "utf8"));
const subrubros = [];
for (const r of gasto) {
  const partes = SUBRUBROS[r.rubro];
  if (!partes || r.monto === "") continue;
  const monto = +r.monto, ee = +r.ee, k = COLUMNA[r.grupo];
  const pesos = partes.map((p) => p[k] * Math.exp(normal(0, 0.05)) * (r.anio === "2020" && /Fuera de casa|Paquetes|Colegiaturas/i.test(p[0]) ? 0.6 : 1));
  const montos = repartir(monto, pesos);
  partes.forEach((p, i) => {
    // Error del subrubro: el coeficiente de variación del rubro crece con la
    // raíz de cuánto más chico es el subrubro.
    const cv = (ee / monto) * Math.sqrt(monto / Math.max(1, montos[i])) * (1 + Math.abs(normal(0, 0.1)));
    subrubros.push({grupo: r.grupo, anio: r.anio, rubro: r.rubro, subrubro: p[0], monto: montos[i], ee: Math.max(1, Math.round(montos[i] * cv)), total: r.total});
  });
}
csv("atlas_h_subrubros.csv", ["grupo", "anio", "rubro", "subrubro", "monto", "ee", "total"], subrubros);
