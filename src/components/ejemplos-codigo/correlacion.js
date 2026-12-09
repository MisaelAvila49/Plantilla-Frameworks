// src/components/ejemplos-codigo/correlacion.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/correlacion.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "dispersion": {
    ficha: "dispersion",
    codigo: `import {dispersion} from "./components/formas/dispersion.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pctMarca} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: dos medidas por entidad, en %.
const filas = [
  {entidad: "Ciudad de México", region: "Centro", internet: 86.1, escolar: 62.0},
  {entidad: "Nuevo León", region: "Norte", internet: 82.4, escolar: 55.3},
  {entidad: "Sonora", region: "Norte", internet: 78.9, escolar: 51.8},
  {entidad: "Jalisco", region: "Centro", internet: 76.3, escolar: 48.4},
  {entidad: "Puebla", region: "Centro", internet: 61.0, escolar: 41.2},
  {entidad: "Veracruz", region: "Sur", internet: 55.7, escolar: 38.0},
  {entidad: "Guerrero", region: "Sur", internet: 50.2, escolar: 35.9},
  {entidad: "Oaxaca", region: "Sur", internet: 47.5, escolar: 33.1},
  {entidad: "Chiapas", region: "Sur", internet: 41.8, escolar: 29.5},
];
// Opcional: un grupo en el tono de tema y el resto en gris.
const destacado = (d) => d.region === "Sur";
const medianas = {x: d3.median(filas, (d) => d.internet), y: d3.median(filas, (d) => d.escolar)};

const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => "Región " + d.region,
  color: (d) => (destacado(d) ? P.tonoTexto : P.tinta2),
  valor: (d) => d.internet,
  formato: "pct",
});

display(dispersion(filas, {
  ancho: width,
  x: (d) => d.internet,
  y: (d) => d.escolar,
  nombre: (d) => d.entidad,
  dominioX: [20, 100], // FIJOS
  dominioY: [20, 80],
  destacado,
  medianas, // rayas punteadas que parten en cuadrantes
  formatoX: pctMarca,
  formatoY: pctMarca,
  rotuloX: "Porcentaje de hogares con internet",
  rotuloY: "Porcentaje que asiste a la escuela",
  globo: g,
}));`,
  },
  "hexbin": {
    ficha: "hexbin",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gC.css">
import {hexbin} from "./components/formas/hexbin.js";
import {globo} from "./components/globo.js";
import {rampaTema} from "./components/paleta.js";
import {numero, pctEje} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: una fila por persona de la
// muestra, con su edad, sus horas de trabajo y su factor de expansión.
const azar = d3.randomLcg(7);
const edad = d3.randomNormal.source(azar)(38, 11);
const horas = d3.randomNormal.source(azar)(44, 12);
const filas = d3.range(3000).map(() => ({edad: edad(), horas: horas(), factor: 250}));

const TOPE = 4; // tope FIJO de la rampa, rotulado como o más
// El globo recibe cada hexágono: su centro (x, y), su parte y sus personas.
const g = globo({
  grupo: (c) => "Cerca de " + numero(c.x, 0) + " años y " + numero(c.y, 0) + " horas a la semana",
  valor: (c) => c.parte,
  formato: "pct",
  personas: (c) => c.personas,
  universo: (c) => c.total,
  unidad: "personas ocupadas",
  precision: (c) => ({valor: c.parte, casos: c.casos}),
});

display(hexbin(filas, {
  ancho: width,
  x: (d) => d.edad,
  y: (d) => d.horas,
  peso: (d) => d.factor,
  dominioX: [15, 80], // FIJOS
  dominioY: [0, 84],
  radio: 0.036, // fracción del ancho del plano
  escala: rampaTema([0, TOPE]),
  formatoX: (x) => numero(x, 0),
  formatoY: (y) => numero(y, 0),
  rotuloX: "Edad, en años",
  rotuloY: "Horas a la semana",
  tituloLeyenda: "Parte de las personas ocupadas (%)",
  formatoLeyenda: (t) => (t >= TOPE ? TOPE + " o más" : pctEje(t)),
  marcasLeyenda: [0, 1, 2, 3, 4],
  globo: g,
}));`,
  },
  "conectada": {
    ficha: "conectada",
    codigo: `import {conectada} from "./components/formas/conectada.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: una fila por edición, con la
// escolaridad promedio (años) y el ingreso al mes (pesos) del lugar.
const filas = [
  {lugar: "Oaxaca", anio: 2014, escolaridad: 8.1, ingreso: 7200},
  {lugar: "Oaxaca", anio: 2016, escolaridad: 8.4, ingreso: 7900},
  {lugar: "Oaxaca", anio: 2018, escolaridad: 8.7, ingreso: 7600},
  {lugar: "Oaxaca", anio: 2020, escolaridad: 9.0, ingreso: 6800},
  {lugar: "Oaxaca", anio: 2022, escolaridad: 9.2, ingreso: 7700},
  {lugar: "Oaxaca", anio: 2024, escolaridad: 9.5, ingreso: 8900},
];
// Otros lugares, al fondo en gris para dar contexto.
const fondo = [
  {lugar: "Jalisco", anio: 2014, escolaridad: 9.4, ingreso: 11200},
  {lugar: "Jalisco", anio: 2018, escolaridad: 9.9, ingreso: 11800},
  {lugar: "Jalisco", anio: 2024, escolaridad: 10.4, ingreso: 12900},
  {lugar: "Chiapas", anio: 2014, escolaridad: 7.8, ingreso: 6100},
  {lugar: "Chiapas", anio: 2018, escolaridad: 8.2, ingreso: 6300},
  {lugar: "Chiapas", anio: 2024, escolaridad: 8.9, ingreso: 7400},
];

const g = globo({
  grupo: (d) => d.anio,
  color: P.tonoTexto,
  valor: (d) => d.ingreso,
  formato: "pesos",
});

display(conectada(filas, {
  ancho: width,
  x: (d) => d.escolaridad,
  y: (d) => d.ingreso,
  anio: (d) => d.anio, // orden de las flechas
  fondo,
  unidad: (d) => d.lugar,
  dominioX: [7.5, 12], // FIJOS
  dominioY: [5000, 15000],
  formatoX: (x) => numero(x, Number.isInteger(x) ? 0 : 1),
  formatoY: (y) => "$" + numero(y / 1000, 0) + " mil",
  rotuloX: "Escolaridad promedio, en años",
  rotuloY: "Ingreso al mes, en pesos",
  globo: g,
}));`,
  },
  "rayos-circulo": {
    ficha: "rayos-circulo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-g.css">
import {rayosCirculo} from "./components/formas/rayos-circulo.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {entero, numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: por lengua, las localidades donde
// se habla (largo del rayo) y sus hablantes (área del círculo).
const filas = [
  {lengua: "Náhuatl", localidades: 15200, hablantes: 1650000},
  {lengua: "Maya", localidades: 4100, hablantes: 775000},
  {lengua: "Tseltal", localidades: 6300, hablantes: 590000},
  {lengua: "Tsotsil", localidades: 4900, hablantes: 550000},
  {lengua: "Mixteco", localidades: 5400, hablantes: 527000},
  {lengua: "Zapoteco", localidades: 4700, hablantes: 491000},
  {lengua: "Otomí", localidades: 3800, hablantes: 298000},
  {lengua: "Totonaco", localidades: 2100, hablantes: 257000},
  {lengua: "Chol", localidades: 2600, hablantes: 254000},
  {lengua: "Mazateco", localidades: 1500, hablantes: 237000},
];
const total = d3.sum(filas, (d) => d.hablantes);
const corto = (x) => (x >= 1e6 ? numero(x / 1e6, 1) + " millones" : entero(x / 1000) + " mil");

const g = globo({
  grupo: (d) => d.lengua,
  color: () => P.tonoTexto,
  valor: (d) => (100 * d.hablantes) / total, // el porcentaje, no el conteo
  formato: "pct",
  personas: (d) => d.hablantes,
  universo: () => total,
  unidad: "hablantes de estas lenguas",
});

display(rayosCirculo(filas, {
  ancho: Math.min(width, 980),
  nombre: (d) => d.lengua,
  orden: "largo", // reparte el ángulo: "largo" o "area"
  textoOrden: "localidades donde se habla",
  unidad: "lenguas",
  uno: "una lengua",
  // Las dos escalas son FIJAS.
  largo: {valor: (d) => d.localidades, dominio: 16000, anillos: [4000, 8000, 12000, 16000],
    texto: (x) => entero(x) + " localidades", textoAnillo: entero, unidadAnillo: "localidades",
    nombre: "las localidades donde se habla", leyenda: "Largo del rayo: localidades donde se habla."},
  area: {valor: (d) => d.hablantes, dominio: 1.7e6, nombre: "hablantes", texto: corto,
    referencias: [1e5, 5e5, 1.5e6], textoReferencia: corto, leyenda: "Área del círculo: hablantes."},
  globo: g,
}));`,
  },
};
