// src/components/ejemplos-codigo/precision.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/precision.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "tabla-precision": {
    ficha: "tabla-precision",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {tablaPrecision} from "./components/formas/tabla-precision.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje (pct) y su error
// estándar en puntos (ee), una fila por entidad.
const nacional = {entidad: "Todo el país", pct: 34.2, ee: 0.4, casos: 21000};
const filas = [
  {entidad: "Ciudad de México", pct: 48.5, ee: 1.6, casos: 1400},
  {entidad: "Jalisco", pct: 36.1, ee: 2.2, casos: 900},
  {entidad: "Oaxaca", pct: 27.4, ee: 4.9, casos: 310},
  {entidad: "Chiapas", pct: 22.8, ee: 7.5, casos: 120},
];

const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
});

display(tablaPrecision(filas, {
  ancho: Math.min(width, 980),
  nombre: (d) => d.entidad,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  referencia: nacional, // va arriba y marca una raya en cada intervalo
  dominio: [0, 100], // FIJO
  globo: g,
}));`,
  },
  "puntos-intervalo": {
    ficha: "puntos-intervalo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {puntosIntervalo} from "./components/formas/puntos-intervalo.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pocoPrecisa} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje (pct) y su error
// estándar en puntos (ee), una fila por entidad.
const filas = [
  {entidad: "Ciudad de México", pct: 48.5, ee: 1.6, casos: 1400},
  {entidad: "Nuevo León", pct: 41.0, ee: 2.0, casos: 1100},
  {entidad: "Jalisco", pct: 36.1, ee: 2.2, casos: 900},
  {entidad: "Oaxaca", pct: 27.4, ee: 4.9, casos: 310},
  {entidad: "Chiapas", pct: 22.8, ee: 7.5, casos: 120},
];

const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
});

display(puntosIntervalo(filas, {
  ancho: Math.min(width, 980),
  etiqueta: (d) => d.entidad,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  incierta: (d) => pocoPrecisa({valor: d.pct, ee: d.ee, casos: d.casos}), // punto hueco
  dominioX: [0, 100], // FIJO
  referencia: {valor: 34.2, texto: "Todo el país: 34.2 %"},
  rotuloX: "Porcentaje que asiste",
  globo: g,
}));`,
  },
  "cuantiles": {
    ficha: "cuantiles",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {cuantiles} from "./components/formas/cuantiles.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje (pct) y su error
// estándar en puntos (ee), una fila por entidad.
const filas = [
  {entidad: "Ciudad de México", pct: 48.5, ee: 1.6},
  {entidad: "Jalisco", pct: 36.1, ee: 2.2},
  {entidad: "Puebla", pct: 32.9, ee: 3.0},
  {entidad: "Oaxaca", pct: 27.4, ee: 4.9},
  {entidad: "Chiapas", pct: 22.8, ee: 7.5},
];

// P.baja: debajo de la referencia. P.sube: encima.
const SIG = significado({baja: "por debajo de la referencia", sube: "por encima de la referencia", gris: "no se distingue"});
const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(cuantiles(filas, {
  ancho: Math.min(width, 980),
  etiqueta: (d) => d.entidad,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  referencia: {valor: 34.2, texto: "Todo el país: 34.2 %"},
  sig: SIG,
  dominioX: [0, 70], // FIJO
  globo: g,
}));`,
  },
  "diferencia-margen": {
    ficha: "diferencia-margen",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {diferenciaMargen, ladoDe} from "./components/formas/diferencia-margen.js";
import {globo} from "./components/globo.js";
import {significado} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje (pct) y su error
// estándar en puntos (ee), por entidad y para todo el país.
const pais = {pct: 34.2, ee: 0.4};
const filas = [
  {entidad: "Ciudad de México", pct: 48.5, ee: 1.6},
  {entidad: "Jalisco", pct: 36.1, ee: 2.2},
  {entidad: "Puebla", pct: 32.9, ee: 3.0},
  {entidad: "Oaxaca", pct: 27.4, ee: 4.9},
  {entidad: "Chiapas", pct: 22.8, ee: 3.5},
].map((d) => {
  // Diferencia frente al país y error de la diferencia.
  const dif = d.pct - pais.pct, eeDif = Math.hypot(d.ee, pais.ee);
  return {...d, dif, eeDif, lado: ladoDe(dif, eeDif)};
});

const SIG = significado({baja: "por debajo del país", sube: "por encima del país", gris: "no se distingue del margen de error"});
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => SIG.etiqueta(d.lado),
  color: (d) => SIG.color(d.lado),
  valor: (d) => d.dif,
  formato: "puntos",
  ee: (d) => d.eeDif,
});

display(diferenciaMargen(filas, {
  ancho: Math.min(width, 980),
  etiqueta: (d) => d.entidad,
  dif: (d) => d.dif,
  ee: (d) => d.eeDif,
  sig: SIG,
  limite: 30, // dominio FIJO, de -30 a 30 puntos
  rotuloX: "Diferencia, en puntos",
  globo: g,
}));`,
  },
  "linea-banda": {
    ficha: "linea-banda",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {lineaBanda} from "./components/formas/linea-banda.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: un trimestre por fila, con su
// porcentaje (pct) y su error estándar en puntos (ee). Un null corta la línea.
const valores = [14.2, 15.0, 15.6, 14.8, 9.1, 11.3, 12.8, null, 14.0, 14.9, 15.7, 16.1];
const serie = valores.map((pct, i) => ({
  i,
  anio: 2020 + Math.floor(i / 4),
  trimestre: (i % 4) + 1,
  pct,
  ee: pct == null ? null : 0.7,
}));

const g = globo({
  grupo: (d) => d.anio + " T" + d.trimestre,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(lineaBanda(serie, {
  ancho: Math.min(width, 1100),
  x: (d) => d.i,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  z: 1.96, // banda de 95 %
  nivel: "95 %",
  dominioY: [0, 30], // FIJO
  rotuloY: "Porcentaje que trabaja",
  marcasX: serie.filter((d) => d.trimestre === 1).map((d) => d.i), // un rótulo por año
  formatoX: (i) => String(serie[i].anio),
  globo: g,
}));`,
  },
  "rango": {
    ficha: "rango",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gB.css">
import {rango} from "./components/formas/rango.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: el porcentaje de cada entidad y el
// de su municipio más bajo y más alto.
const filas = [
  {entidad: "Ciudad de México", pct: 72.4, minimo: 61.0, maximo: 85.3},
  {entidad: "Jalisco", pct: 64.1, minimo: 38.2, maximo: 79.9},
  {entidad: "Oaxaca", pct: 55.0, minimo: 12.5, maximo: 81.0},
  {entidad: "Chiapas", pct: 49.3, minimo: 18.7, maximo: 70.2},
];

const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(rango(filas, {
  ancho: Math.min(width, 980),
  etiqueta: (d) => d.entidad,
  valor: (d) => d.pct,
  minimo: (d) => d.minimo,
  maximo: (d) => d.maximo,
  dominioX: [0, 100], // FIJO
  rotuloX: "Porcentaje que asiste",
  nombreParte: "municipio",
  globo: g,
}));`,
  },
  "cuadrados-intervalo": {
    ficha: "cuadrados-intervalo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-d.css">
import {cuadradosIntervalo} from "./components/formas/cuadrados-intervalo.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su dato: porcentaje (pct), error estándar en puntos (ee)
// y casos de muestra. Las entidades que faltan salen como Sin dato.
const valores = new Map([
  ["07", {nombre: "Chiapas", pct: 31.0, ee: 6.8, casos: 90}],
  ["09", {nombre: "Ciudad de México", pct: 62.4, ee: 1.5, casos: 1500}],
  ["14", {nombre: "Jalisco", pct: 55.8, ee: 2.4, casos: 800}],
  ["19", {nombre: "Nuevo León", pct: 58.1, ee: 2.0, casos: 950}],
  ["20", {nombre: "Oaxaca", pct: 40.2, ee: 4.1, casos: 260}],
]);
const pais = {nombre: "Todo el país", pct: 51.3, ee: 0.5, casos: 21000};

const g = globo({
  marca: (d) => d.nombre,
  color: () => P.tinta,
  valor: (d) => d.pct,
  formato: "pct",
  ee: (d) => d.ee,
  precision: (d) => (d.pct == null ? null : {valor: d.pct, ee: d.ee, casos: d.casos}),
});

display(cuadradosIntervalo(valores, {
  ancho: Math.min(width, 980),
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  casos: (d) => d.casos,
  referencia: pais, // casilla aparte
  fondo: rampaTema([15, 80]), // opcional: tono por la estimación, dominio FIJO
  rotuloFondo: "Fondo: estimación (%)",
  globo: g,
}));`,
  },
  "flor-intervalo": {
    ficha: "flor-intervalo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-p.css">
import {florIntervalo} from "./components/formas/flor-intervalo.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Las cinco medidas, en el orden en que van alrededor de la flor.
const SERVICIOS = [
  {id: "agua", texto: "Agua entubada", corto: "Agua"},
  {id: "drenaje", texto: "Drenaje", corto: "Drenaje"},
  {id: "luz", texto: "Electricidad", corto: "Electricidad"},
  {id: "internet", texto: "Internet", corto: "Internet"},
  {id: "refri", texto: "Refrigerador", corto: "Refrigerador"},
];

// Datos inventados, solo para el ejemplo: una fila por unidad y medida, con
// porcentaje (pct) y error estándar en puntos (ee).
const fila = (cve, entidad, pcts, ees) => SERVICIOS.map((s, i) => ({cve, entidad, servicio: s.id, pct: pcts[i], ee: ees[i]}));
const filas = [
  ...fila("09", "Ciudad de México", [97, 99, 100, 82, 93], [0.4, 0.2, 0.1, 1.1, 0.6]),
  ...fila("20", "Oaxaca", [74, 60, 96, 31, 62], [3.1, 4.0, 1.2, 4.6, 4.2]),
  ...fila("07", "Chiapas", [80, 72, 97, 25, 58], [2.5, 3.4, 1.0, 5.8, 4.4]),
];
const pais = fila("00", "Todo el país", [90, 88, 99, 60, 85], [0.3, 0.3, 0.1, 0.5, 0.3]);

const g = globo({
  marca: (d) => d._nombre,
  grupo: (d) => d._variable,
  color: () => P.serie,
  valor: (d) => (d._sinDato ? null : d.pct),
  formato: "pct",
  ee: (d) => d.ee,
});

display(florIntervalo(filas, {
  ancho: Math.min(width, 980),
  unidad: (d) => d.cve,
  nombre: (d) => d.entidad,
  variable: (d) => d.servicio,
  valor: (d) => d.pct,
  ee: (d) => d.ee,
  variables: SERVICIOS,
  referencia: pais, // flor de la leyenda, con sus cifras escritas
  textoReferencia: "todo el país",
  globo: g,
}));`,
  },
};
