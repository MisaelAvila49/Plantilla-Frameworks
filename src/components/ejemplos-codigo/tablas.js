// src/components/ejemplos-codigo/tablas.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/tablas.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "tabla-barras": {
    ficha: "tabla-barras",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {tablaBarras} from "./components/formas/tabla-barras.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de hogares con internet,
// hogares que lo tienen (num) y hogares en total (den), una fila por entidad.
const filas = [
  {entidad: "Ciudad de México", pct: 86.1, num: 2420000, den: 2810000},
  {entidad: "Nuevo León", pct: 82.4, num: 1450000, den: 1760000},
  {entidad: "Jalisco", pct: 76.3, num: 1830000, den: 2400000},
  {entidad: "Puebla", pct: 61.0, num: 1060000, den: 1740000},
  {entidad: "Guerrero", pct: 50.2, num: 510000, den: 1015000},
  {entidad: "Oaxaca", pct: 47.5, num: 560000, den: 1180000},
  {entidad: "Chiapas", pct: 41.8, num: 620000, den: 1480000},
];

const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "hogares",
});

display(tablaBarras(filas, {
  ancho: Math.min(width, 980),
  nombre: (d) => d.entidad,
  valor: (d) => d.pct,
  cantidad: (d) => d.num,
  unidad: "hogares",
  rotuloCantidad: "Hogares que lo tienen",
  rotuloValor: "Porcentaje de hogares",
  referencia: {valor: 71.9, texto: "Todo el país: 71.9 %"},
  dominio: [0, 100], // FIJO
  globo: g,
}));`,
  },
  "tabla-calor": {
    ficha: "tabla-calor",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {tablaCalor} from "./components/formas/tabla-calor.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por celda (entidad y bien).
const BIENES = ["Internet", "Computadora", "Teléfono celular"];
const CORTOS = {"Computadora": "Compu.", "Teléfono celular": "Celular"};
const valores = {
  "Ciudad de México": [86.1, 61.3, 95.2],
  "Jalisco": [76.3, 45.0, 93.1],
  "Oaxaca": [47.5, 24.8, 80.4],
  "Chiapas": [41.8, 19.2, 77.0],
};
const filas = Object.entries(valores).flatMap(([entidad, pcts]) =>
  BIENES.map((bien, i) => ({entidad, bien, pct: pcts[i]})));

const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => d.bien,
  color: () => P.tonoTexto,
  valor: (d) => d.pct ?? null,
  formato: "pct",
});

display(tablaCalor(filas, {
  ancho: Math.min(width, 980),
  fila: (d) => d.entidad,
  columna: (d) => d.bien,
  valor: (d) => d.pct,
  columnas: BIENES,
  escala: rampaTema([0, 100]), // dominio FIJO, el mismo en todas las columnas
  ordenPor: "Internet",
  cortoColumna: (c) => CORTOS[c] ?? c,
  tituloLeyenda: "Porcentaje de hogares",
  marcasLeyenda: [0, 25, 50, 75, 100],
  globo: g,
}));`,
  },
  "tabla-minigraficas": {
    ficha: "tabla-minigraficas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {tablaMinigraficas} from "./components/formas/tabla-minigraficas.js";
import {globo} from "./components/globo.js";
import {significado} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: un renglón por entidad, con su
// serie de porcentaje (pct) y error estándar en puntos (ee) por año.
const ANIOS = [2016, 2018, 2020, 2022, 2024];
const serie = (pcts) => ANIOS.map((anio, i) => ({anio, pct: pcts[i], ee: 1.2}));
const renglones = [
  {nombre: "Ciudad de México", filas: serie([70.1, 74.5, 80.2, 83.0, 86.1])},
  {nombre: "Jalisco", filas: serie([52.4, 58.0, 66.7, 72.1, 76.3])},
  {nombre: "Oaxaca", filas: serie([21.0, 27.3, 35.9, 42.6, 47.5])},
  {nombre: "Sonora", filas: serie([66.2, 65.8, 66.5, 66.0, 66.9])},
];

const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
// El globo de cada renglón recibe el renglón con su primer (a) y último (b)
// corte, el cambio y su sentido (s).
const g = globo({
  marca: (r) => r.nombre + " · " + r.a.anio + " a " + r.b.anio,
  grupo: (r) => SIG.etiqueta(r.s),
  color: (r) => SIG.color(r.s),
  valor: (r) => r.cambio,
  formato: "puntos",
});

display(tablaMinigraficas(renglones, {
  ancho: Math.min(width, 980),
  x: (d) => d.anio,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  cortes: ANIOS,
  dominio: [0, 100], // FIJO, el mismo en todas las minigráficas
  orden: "ultimo", // o "cambio"
  sig: SIG,
  globo: g,
}));`,
  },
  "ficha-glifo": {
    ficha: "ficha-glifo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-g.css">
import {fichaGlifo} from "./components/formas/ficha-glifo.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pct, pesos, numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: cuatro medidas por entidad. Una
// medida sin dato (null) se escribe como dato no disponible, nunca como cero.
const filas = [
  {entidad: "Jalisco", pct: 5.9, poblacion: 8350000, gasto: 41200, sinInternet: 570000},
  {entidad: "Oaxaca", pct: 7.4, poblacion: 4130000, gasto: 26800, sinInternet: 620000},
  {entidad: "Colima", pct: 5.5, poblacion: 730000, gasto: null, sinInternet: 60000},
];
const millones = (x) => numero(x / 1e6, 1) + " millones";
const marca = (d) => d.entidad;

// Cada canal con su escala FIJA (tope), su cifra escrita y su globo.
display(fichaGlifo(filas, {
  ancho: Math.min(width, 1320),
  nombre: (d) => d.entidad,
  campana: {valor: (d) => d.pct, tope: 10, paso: 2, texto: (x) => pct(x), corto: "Discapacidad",
    leyenda: "Alto de la campana: porcentaje con discapacidad. Llena su alto con 10 %.",
    globo: globo({marca, grupo: "Con discapacidad", color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct"})},
  circulo: {valor: (d) => d.poblacion, tope: 12e6, texto: millones, corto: "Población",
    leyenda: "Área del círculo: población. Llena su tamaño con 12 millones.",
    globo: globo({marca, grupo: "Población", color: () => P.tinta2, valor: (d) => d.poblacion, formato: "conteo"})},
  barra: {valor: (d) => d.gasto, tope: 60000, paso: 10000, texto: pesos, corto: "Gasto",
    leyenda: "Largo de la barra: gasto trimestral del hogar. Llena su largo con $60,000.",
    globo: globo({marca, grupo: "Gasto trimestral del hogar", color: () => P.tinta2, valor: (d) => d.gasto, formato: "pesos"})},
  rayos: {valor: (d) => d.sinInternet, tope: 1e6, cada: 50000, texto: (x) => numero(x / 1000, 0) + " mil hogares", corto: "Sin internet",
    leyenda: "Rayos: hogares sin internet. Cada rayo son 50 mil hogares.",
    globo: globo({marca, grupo: "Hogares sin internet", color: () => P.categorias[0], valor: (d) => d.sinInternet, formato: "conteo"})},
  nombreEjemplo: "Entidad",
  unidad: "entidades",
}));`,
  },
  "poligono-bultos": {
    ficha: "poligono-bultos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-o.css">
import {poligonoBultos} from "./components/formas/poligono-bultos.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Un lado por variable, agrupadas por familia, en el orden de los lados.
const FAMILIAS = ["Básicos", "Hogar y cuidado", "Movilidad"];
const RUBROS = [
  {id: "alimentos", texto: "Alimentos", corto: "Alimentos", familia: "Básicos"},
  {id: "vivienda", texto: "Vivienda", corto: "Vivienda", familia: "Básicos"},
  {id: "salud", texto: "Salud", corto: "Salud", familia: "Hogar y cuidado"},
  {id: "cuidado", texto: "Cuidado personal", corto: "Cuidado", familia: "Hogar y cuidado"},
  {id: "transporte", texto: "Transporte", corto: "Transporte", familia: "Movilidad"},
  {id: "educacion", texto: "Educación", corto: "Educación", familia: "Movilidad"},
];

// Datos inventados, solo para el ejemplo: por entidad y rubro, el gasto
// medio en pesos y el porcentaje de hogares que gastan. Un null es sin dato.
const unidad = (nombre, gastos, pcts) => ({
  nombre,
  rubros: new Map(RUBROS.map((r, i) => [r.id, gastos[i] == null ? null : {gasto: gastos[i], pct: pcts[i]}])),
});
const unidades = [
  unidad("Jalisco", [17800, 6900, 2400, 3100, 9800, 7200], [99, 92, 48, 96, 81, 55]),
  unidad("Oaxaca", [13200, 3800, 1900, 2200, 5400, null], [99, 85, 41, 93, 62, 38]),
];

const color = categorias(FAMILIAS);
const gM = globo({marca: (d) => d._unidad, grupo: (d) => d._variable, color: (d) => color(d._familia), valor: (d) => d.gasto, formato: "pesos"});
const gP = globo({marca: (d) => d._unidad, grupo: (d) => d._variable + ", hogares que gastan", color: (d) => color(d._familia), valor: (d) => d.pct, formato: "pct"});

display(poligonoBultos(unidades, {
  ancho: Math.min(width, 1320),
  variables: RUBROS,
  familias: FAMILIAS,
  color,
  valores: (u, v) => u.rubros.get(v.id) ?? null,
  magnitud: (x) => x.gasto, // alto del bulto hacia afuera
  porcentaje: (x) => x.pct, // curvas hacia adentro, una por cada 10 %
  tope: 22000, // escala FIJA del bulto
  referencias: [5000, 10000, 20000],
  formato: (x) => numero(x / 1000, 1),
  textoUnidad: "miles de pesos",
  textoMagnitud: "gasto medio de tres meses",
  textoPorcentaje: "qué parte de los hogares gasta en el rubro",
  nombre: (u) => u.nombre,
  globoMagnitud: gM,
  globoPorcentaje: gP,
  unidad: "entidades",
}));`,
  },
};
