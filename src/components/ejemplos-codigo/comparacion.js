// src/components/ejemplos-codigo/comparacion.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/comparacion.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas, ${…} ni barras
// invertidas: es una plantilla de texto.

export default {
  "brecha": {
    ficha: "dumbbell",
    codigo: `import {dumbbell} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {sexos} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de mujeres y de hombres.
const filas = [
  {entidad: "Oaxaca", mujeres: 42.1, hombres: 37.0},
  {entidad: "Jalisco", mujeres: 30.4, hombres: 28.9},
  {entidad: "Sonora", mujeres: 25.2, hombres: 27.8},
  {entidad: "Yucatán", mujeres: 35.6, hombres: 31.1},
];

const color = sexos(); // mujeres y hombres llevan su par propio (P.sexo)
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => (d.lado === "a" ? "Mujeres" : "Hombres"),
  color: (d) => color(d.lado === "a" ? "Mujeres" : "Hombres"),
  valor: (d) => d.v,
  formato: "pct",
});

display(dumbbell(filas, {
  ancho: width,
  etiqueta: (d) => d.entidad,
  a: (d) => d.mujeres,
  b: (d) => d.hombres,
  nombreA: "Mujeres",
  nombreB: "Hombres",
  colorA: color("Mujeres"),
  colorB: color("Hombres"),
  rotuloX: "Porcentaje",
  globo: g,
}));`,
  },
  "cambio": {
    ficha: "lollipop",
    codigo: `import {lollipop} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido} from "./components/paleta.js";
import {puntos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje en dos años.
const filas = [
  {entidad: "Oaxaca", antes: 30.0, despues: 25.0},
  {entidad: "Jalisco", antes: 22.4, despues: 27.9},
  {entidad: "Sonora", antes: 18.1, despues: 18.0},
  {entidad: "Yucatán", antes: 26.5, despues: 31.2},
  {entidad: "Puebla", antes: 28.3, despues: 24.6},
  {entidad: "Chiapas", antes: 33.0, despues: 34.9},
].map((d) => ({...d, cambio: d.despues - d.antes, s: sentido(d.antes, d.despues)}));

// Qué quiere decir lo que baja (P.baja), lo que sube (P.sube) y el gris en este capítulo.
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => SIG.etiqueta(d.s),
  color: (d) => SIG.color(d.s),
  valor: (d) => d.cambio,
  formato: "puntos",
});

display(lollipop(filas, {
  ancho: width,
  etiqueta: (d) => d.entidad,
  valor: (d) => d.cambio,
  color: (d) => SIG.color(d.s),
  formato: puntos,
  formatoEje: (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x),
  dominioX: [-10, 10],
  rotuloX: "Cambio, en puntos",
  globo: g,
}));`,
  },
  "cruce": {
    ficha: "heatmap",
    codigo: `import {heatmap} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";
import {pct} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: una fila por celda.
const REGIONES = ["Norte", "Centro", "Sur"];
const ANIOS = [2000, 2010, 2020];
const filas = [
  {region: "Norte", anio: 2000, pct: 12.4}, {region: "Norte", anio: 2010, pct: 15.0}, {region: "Norte", anio: 2020, pct: 18.2},
  {region: "Centro", anio: 2000, pct: 20.1}, {region: "Centro", anio: 2010, pct: 22.7}, {region: "Centro", anio: 2020, pct: 25.3},
  {region: "Sur", anio: 2000, pct: 31.8}, {region: "Sur", anio: 2010, pct: 35.2}, {region: "Sur", anio: 2020, pct: 39.7},
];

const g = globo({
  marca: (d) => d.region,
  grupo: (d) => d.anio,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(heatmap(filas, {
  ancho: Math.min(width, 820),
  x: (d) => d.anio,
  y: (d) => d.region,
  valor: (d) => d.pct,
  escala: rampaTema([0, 50]), // dominio FIJO
  ordenX: ANIOS,
  ordenY: REGIONES,
  formatoCelda: (x) => pct(x),
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 10, 20, 30, 40, 50],
  altoFila: 44,
  globo: g,
}));`,
  },
  "mosaico-sexo": {
    ficha: "mosaico-triangulos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-composicion.css">
import {mosaicoTriangulos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su dato. Las entidades que faltan salen como Sin dato.
const valores = new Map([
  ["07", {entidad: "Chiapas", mujeres: 38.2, hombres: 31.5}],
  ["09", {entidad: "Ciudad de México", mujeres: 62.0, hombres: 64.3}],
  ["14", {entidad: "Jalisco", mujeres: 51.7, hombres: 50.2}],
  ["19", {entidad: "Nuevo León", mujeres: 58.9, hombres: 61.4}],
  ["20", {entidad: "Oaxaca", mujeres: 35.4, hombres: 30.8}],
]);

const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => (d._lado === "a" ? "Mujeres" : "Hombres"),
  valor: (d) => (d._lado === "a" ? d.mujeres : d.hombres) ?? null,
  formato: "pct",
});

display(mosaicoTriangulos(valores, {
  ancho: Math.min(width, 980),
  a: (d) => d.mujeres ?? null,
  b: (d) => d.hombres ?? null,
  escala: rampaTema([0, 75]), // la misma escala para las dos mitades
  nombreA: "Mujeres",
  nombreB: "Hombres",
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 25, 50, 75],
  globo: g,
}));`,
  },
  "barras": {
    ficha: "barras",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {barras} from "./components/formas/barras.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por barra.
const EDADES = ["15 a 29", "30 a 44", "45 a 59", "60 y más"];
const filas = [
  {edad: "15 a 29", pct: 12.3, casos: 820},
  {edad: "30 a 44", pct: 18.9, casos: 760},
  {edad: "45 a 59", pct: 27.4, casos: 540},
  {edad: "60 y más", pct: 41.0, casos: 22},
];

const g = globo({
  grupo: (d) => d.edad + " años",
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(barras(filas, {
  ancho: Math.min(width, 900),
  x: (d) => d.edad,
  valor: (d) => d.pct,
  orden: EDADES,
  dominioY: [0, 50], // FIJO
  rotuloY: "Porcentaje",
  incierta: (d) => d.casos < 30, // barra clara con asterisco
  globo: g,
}));`,
  },
  "puntos-series": {
    ficha: "puntos-series",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {puntosSeries} from "./components/formas/puntos-series.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por entidad y grupo.
const GRUPOS = ["Indígena", "Afromexicano", "Resto"];
const filas = [
  {entidad: "Oaxaca", grupo: "Indígena", pct: 31.2}, {entidad: "Oaxaca", grupo: "Afromexicano", pct: 38.5}, {entidad: "Oaxaca", grupo: "Resto", pct: 55.0},
  {entidad: "Guerrero", grupo: "Indígena", pct: 28.0}, {entidad: "Guerrero", grupo: "Afromexicano", pct: 35.1}, {entidad: "Guerrero", grupo: "Resto", pct: 52.4},
  {entidad: "Veracruz", grupo: "Indígena", pct: 36.4}, {entidad: "Veracruz", grupo: "Afromexicano", pct: 47.9}, {entidad: "Veracruz", grupo: "Resto", pct: 60.2},
];

const color = categorias(GRUPOS);
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => d.grupo,
  color: (d) => color(d.grupo),
  valor: (d) => d.pct,
  formato: "pct",
});

display(puntosSeries(filas, {
  ancho: width,
  fila: (d) => d.entidad,
  serie: (d) => d.grupo,
  valor: (d) => d.pct,
  series: GRUPOS,
  color,
  ordenPor: "Indígena",
  dominioX: [0, 100],
  rotuloX: "Porcentaje de hogares",
  globo: g,
}));`,
  },
  "agrupadas": {
    ficha: "agrupadas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {agrupadas} from "./components/formas/agrupadas.js";
import {globo} from "./components/globo.js";
import {sexos} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por barra.
const ESCOLARIDADES = ["Primaria", "Secundaria", "Media superior", "Superior"];
const SEXOS = ["Mujeres", "Hombres"];
const filas = [
  {escolaridad: "Primaria", sexo: "Mujeres", pct: 38.1}, {escolaridad: "Primaria", sexo: "Hombres", pct: 64.0},
  {escolaridad: "Secundaria", sexo: "Mujeres", pct: 45.6}, {escolaridad: "Secundaria", sexo: "Hombres", pct: 75.2},
  {escolaridad: "Media superior", sexo: "Mujeres", pct: 52.3}, {escolaridad: "Media superior", sexo: "Hombres", pct: 73.8},
  {escolaridad: "Superior", sexo: "Mujeres", pct: 66.9}, {escolaridad: "Superior", sexo: "Hombres", pct: 79.4},
];

const color = sexos();
const g = globo({
  marca: (d) => d.escolaridad,
  grupo: (d) => d.sexo,
  color: (d) => color(d.sexo),
  valor: (d) => d.pct,
  formato: "pct",
});

display(agrupadas(filas, {
  ancho: Math.min(width, 980),
  faceta: (d) => d.escolaridad,
  serie: (d) => d.sexo,
  valor: (d) => d.pct,
  facetas: ESCOLARIDADES,
  series: SEXOS,
  color,
  dominio: [0, 100],
  rotulo: "Porcentaje",
  globo: g,
}));`,
  },
  "cifra": {
    ficha: "cifra",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {cifra} from "./components/formas/cifra.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una tarjeta por ámbito, con su serie.
const serie = (valores) => [2016, 2018, 2020, 2022, 2024].map((anio, i) => ({anio, pct: valores[i], ee: 0.6}));
const tarjetas = [
  {nombre: "Urbano", filas: serie([59.5, 65.8, 78.3, 81.6, 85.5])},
  {nombre: "Rural", filas: serie([28.9, 34.1, 47.7, 56.5, 62.3])},
];

const SIG = significado({baja: "baja", sube: "sube", gris: "sin cambio claro"});
const g = globo({
  marca: (d) => d.anio,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(cifra(tarjetas, {
  ancho: width,
  x: (d) => d.anio,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  elegido: 2024, // año de la cifra grande
  dominioY: [0, 100], // FIJO y común a todas
  sig: SIG,
  globo: g,
}));`,
  },
  "ranking": {
    ficha: "ranking",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {ranking} from "./components/formas/ranking.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por entidad.
const filas = [
  {entidad: "Ciudad de México", pct: 78.4},
  {entidad: "Nuevo León", pct: 74.1},
  {entidad: "Jalisco", pct: 66.0},
  {entidad: "Puebla", pct: 51.3},
  {entidad: "Oaxaca", pct: 38.7},
  {entidad: "Chiapas", pct: 31.2},
];
const destacada = "Jalisco";

const g = globo({
  grupo: (d) => d.entidad,
  color: (d) => (d.entidad === destacada ? P.tonoTexto : P.tinta2),
  valor: (d) => d.pct,
  formato: "pct",
});

display(ranking(filas, {
  ancho: Math.min(width, 980),
  etiqueta: (d) => d.entidad,
  valor: (d) => d.pct,
  destacar: destacada,
  dominioX: [0, 100],
  referencia: {valor: 56.4, texto: "Todo el país: 56.4 %"},
  rotuloX: "Porcentaje de hogares",
  globo: g,
}));`,
  },
  "hoja-espejo": {
    ficha: "hoja-espejo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-b.css">
import {hojaEspejo} from "./components/formas/hoja-espejo.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: un dato por región, con el
// porcentaje de cada grupo (0 a 100).
const pais = {nombre: "Todo el país", con: 61.2, sin: 83.5};
const regiones = [
  {nombre: "Norte", con: 70.4, sin: 88.1},
  {nombre: "Centro", con: 64.8, sin: 86.0},
  {nombre: "Sur", con: 52.3, sin: 74.9},
];

const color = categorias(["Con hablantes", "Sin hablantes"]);
const g = globo({
  marca: (d) => d.nombre,
  grupo: (d) => (d._lado === "a" ? "Con hablantes" : "Sin hablantes"),
  color: (d) => color(d._lado === "a" ? "Con hablantes" : "Sin hablantes"),
  valor: (d) => d._valor,
  formato: "pct",
});

display(hojaEspejo(regiones, {
  ancho: width,
  nombre: (d) => d.nombre,
  a: (d) => d.con,
  b: (d) => d.sin,
  nombreA: "Viviendas con hablantes",
  nombreB: "Viviendas sin hablantes",
  colorA: color("Con hablantes"),
  colorB: color("Sin hablantes"),
  orden: "brecha", // "a", "brecha" o "nombre"
  referencia: pais, // va primero y no se ordena
  unidad: "regiones",
  globo: g,
}));`,
  },
  "petalos": {
    ficha: "petalos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-e.css">
import {petalos} from "./components/formas/petalos.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pct} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: parte del gasto del hogar por rubro.
const RUBROS = ["Alimentos", "Vivienda", "Transporte", "Educación", "Salud", "Vestido"];
const filas = [
  {rubro: "Alimentos", parte: 37.2},
  {rubro: "Vivienda", parte: 9.4},
  {rubro: "Transporte", parte: 19.5},
  {rubro: "Educación", parte: 9.8},
  {rubro: "Salud", parte: 3.1},
  {rubro: "Vestido", parte: 4.0},
];

const g = globo({
  marca: (d) => d.rubro ?? d._categoria,
  color: P.tonoTexto,
  valor: (d) => d.parte,
  formato: "pct",
});

display(petalos(filas, {
  ancho: width,
  categoria: (d) => d.rubro,
  valor: (d) => d.parte,
  categorias: RUBROS,
  maximo: 40, // tope FIJO de la escala
  referencias: [10, 20, 30], // arcos rotulados
  formato: pct,
  formatoRef: (x) => x + " %",
  rotuloLargo: "parte del gasto del hogar",
  globo: g,
}));`,
  },
  "flores": {
    ficha: "flor-parametrica",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-l.css">
import {florParametrica} from "./components/formas/flor-parametrica.js";
import {globo} from "./components/globo.js";
import {categorias, P} from "./components/paleta.js";
import {pct} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: una flor por entidad.
const NIVELES = ["Muy bajo", "Bajo", "Alto", "Muy alto"];
const FAMILIAS = ["Otomangue", "Maya", "Yuto-nahua"];
const filas = [
  {entidad: "Oaxaca", pct: 31.2, lenguas: 14, marginacion: "Muy alto", familias: ["Otomangue", "Yuto-nahua"], signo: "baja"},
  {entidad: "Yucatán", pct: 23.7, lenguas: 3, marginacion: "Alto", familias: ["Maya"], signo: "baja"},
  {entidad: "Puebla", pct: 9.7, lenguas: 6, marginacion: "Alto", familias: ["Yuto-nahua", "Otomangue"], signo: "igual"},
  {entidad: "Jalisco", pct: 0.8, lenguas: 2, marginacion: "Bajo", familias: ["Yuto-nahua"], signo: "sube"},
];

const colorFamilia = categorias(FAMILIAS);
const g = globo({
  marca: (d) => d.entidad,
  grupo: "Hablantes de lengua indígena",
  color: P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(florParametrica(filas, {
  ancho: width,
  nombre: (d) => d.entidad,
  unidad: "entidades",
  // dominio: tope FIJO del tamaño (un número, no un intervalo).
  tamano: {valor: (d) => d.pct, dominio: 40, texto: pct, referencias: [1, 10, 25], textoReferencia: (x) => x + " %"},
  petalos: (d) => d.lenguas,
  forma: (d) => NIVELES.indexOf(d.marginacion),
  niveles: NIVELES,
  manchas: (d) => d.familias,
  categoriasMancha: FAMILIAS,
  colorMancha: colorFamilia,
  hoja: (d) => d.signo,
  textoHoja: {sube: "Ganó hablantes", baja: "Perdió hablantes", igual: "Casi sin cambio", sinDato: "Sin dato"},
  rotuloPetalos: (n) => n + (n === 1 ? " lengua" : " lenguas"),
  leyendas: {petalos: "Pétalos: lenguas", forma: "Forma del pétalo: marginación", tamano: "Tamaño: porcentaje de hablantes", manchas: "Manchas: familias", hoja: "Hoja: cambio de hablantes"},
  globo: g,
}));`,
  },
  "frondas": {
    ficha: "frondas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-l.css">
import {frondas} from "./components/formas/frondas.js";
import {globo} from "./components/globo.js";
import {sexos} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: horas a la semana por actividad.
const ACTIVIDADES = ["Trabajo pagado", "Quehacer", "Cuidados", "Traslados"];
const color = sexos();
const grupo = (nombre, horas, total, rango) => ({
  nombre,
  color: color(nombre),
  filas: new Map(ACTIVIDADES.map((c, i) => [c, {horas: horas[i]}])),
  total,
  rango,
});
const grupos = [
  grupo("Mujeres", [24.5, 22.1, 15.8, 4.2], 66.6, 1),
  grupo("Hombres", [38.9, 8.4, 6.1, 5.0], 58.4, 2),
];

const g = globo({
  marca: (d) => d._categoria,
  grupo: (d) => d._grupo,
  color: (d) => d._color,
  valor: (d) => d.horas,
  formato: (x) => x.toFixed(1) + " h",
});

display(frondas(grupos, {
  ancho: width,
  categorias: ACTIVIDADES,
  valor: (d) => d.horas,
  dominio: 45, // tope FIJO del largo
  referencias: [10, 20, 30, 40],
  formato: (x) => x.toFixed(1),
  total: {dominio: 80, texto: (x) => x.toFixed(1) + " h"},
  nRango: 2,
  leyendas: {largo: "horas a la semana", tallo: "lugar en carga total", circulo: "horas de carga total"},
  claves: [{texto: "Mujeres", color: color("Mujeres")}, {texto: "Hombres", color: color("Hombres")}],
  globo: g,
}));`,
  },
  "espiral-lenguas": {
    ficha: "espiral-ranking",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-l.css">
import {espiralRanking} from "./components/formas/espiral-ranking.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: hablantes por lengua, de mayor a menor.
const nombres = ["Náhuatl", "Maya", "Tseltal", "Tsotsil", "Mixteco", "Zapoteco", "Otomí", "Totonaco", "Chol", "Mazateco",
  "Huasteco", "Mazahua", "Tlapaneco", "Chinanteco", "Purépecha", "Mixe", "Tarahumara", "Zoque", "Tojolabal", "Chatino"];
const lenguas = nombres.map((lengua, i) => ({lengua, hablantes: Math.round(1650000 / (1 + i * 0.9))}));
// Un subgrupo es una región, con sus filas ya ordenadas de mayor a menor.
const subgrupos = [
  {nombre: "Sur", filas: lenguas.filter((d, i) => i % 2 === 0)},
  {nombre: "Centro", filas: lenguas.filter((d, i) => i % 3 === 0)},
];

const g = globo({
  marca: (d) => d.lengua,
  color: P.tonoTexto,
  valor: (d) => d.hablantes,
  formato: "conteo",
});

display(espiralRanking(lenguas, {
  ancho: width,
  nombre: (d) => d.lengua,
  valor: (d) => d.hablantes,
  dominio: 2000000, // tope FIJO del largo
  raiz: true, // conteo muy desigual: largo con raíz cuadrada
  anillos: [100000, 500000, 1000000],
  textoAnillo: (x) => (x / 1000) + " mil",
  unidadAnillo: "hablantes",
  formato: (x) => x.toLocaleString("es-MX"),
  cifras: 5,
  rombo: (d) => (d.lengua === "Náhuatl" ? 2 : d.lengua === "Maya" ? 1 : 0),
  textoRombo: {doble: "Primera en alguna región", simple: "Segunda o tercera en alguna región"},
  subgrupos,
  globo: g,
  unidad: "lenguas",
}));`,
  },
};
