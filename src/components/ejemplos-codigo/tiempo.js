// src/components/ejemplos-codigo/tiempo.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/tiempo.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "lineas": {
    ficha: "lineas",
    codigo: `import {lineas} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {sexos} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: tasa de desocupación por año y sexo.
const filas = [
  {anio: 2016, sexo: "Mujeres", pct: 4.4}, {anio: 2016, sexo: "Hombres", pct: 3.9},
  {anio: 2018, sexo: "Mujeres", pct: 3.6}, {anio: 2018, sexo: "Hombres", pct: 3.3},
  {anio: 2020, sexo: "Mujeres", pct: 4.9}, {anio: 2020, sexo: "Hombres", pct: 4.6},
  {anio: 2022, sexo: "Mujeres", pct: 3.7}, {anio: 2022, sexo: "Hombres", pct: 3.4},
  {anio: 2024, sexo: "Mujeres", pct: 2.9}, {anio: 2024, sexo: "Hombres", pct: 2.6},
];

const color = sexos(); // mujeres y hombres llevan su par propio (P.sexo)
const g = globo({
  marca: (d) => d.anio,
  grupo: (d) => d.sexo,
  color: (d) => color(d.sexo),
  valor: (d) => d.pct,
  formato: "pct",
});

display(lineas(filas, {
  ancho: width,
  x: (d) => d.anio,
  y: (d) => d.pct,
  serie: (d) => d.sexo, // el nombre va al final de cada línea
  color,
  dominioY: [0, 8], // FIJO
  rotuloY: "Tasa de desocupación (%)",
  globo: g,
}));`,
  },
  "pendiente": {
    ficha: "pendiente",
    codigo: `import {pendiente} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada entidad en dos años.
const filas = [
  {entidad: "Oaxaca", anio: 2010, pct: 32.0}, {entidad: "Oaxaca", anio: 2020, pct: 27.5},
  {entidad: "Chiapas", anio: 2010, pct: 27.3}, {entidad: "Chiapas", anio: 2020, pct: 28.6},
  {entidad: "Yucatán", anio: 2010, pct: 30.3}, {entidad: "Yucatán", anio: 2020, pct: 23.7},
  {entidad: "Guerrero", anio: 2010, pct: 15.2}, {entidad: "Guerrero", anio: 2020, pct: 15.3},
  {entidad: "Puebla", anio: 2010, pct: 11.7}, {entidad: "Puebla", anio: 2020, pct: 9.9},
];

// Qué quiere decir cada color, y el signo de cada entidad (un cambio de
// menos de medio punto va en gris).
const SIG = significado({baja: "Bajó", sube: "Subió", gris: "Sin cambio claro"});
const signo = new Map(d3.groups(filas, (d) => d.entidad)
  .map(([entidad, [a, b]]) => [entidad, sentido(a.pct, b.pct, {umbral: 0.5})]));

const g = globo({
  marca: (d) => d.entidad + " · " + d.anio,
  grupo: (d) => SIG.etiqueta(signo.get(d.entidad)),
  color: (d) => SIG.color(signo.get(d.entidad)),
  valor: (d) => d.pct,
  formato: "pct",
});

display(pendiente(filas, {
  ancho: width,
  edicion: (d) => d.anio,
  valor: (d) => d.pct,
  unidad: (d) => d.entidad,
  color: (u) => SIG.color(signo.get(u)),
  globo: g,
}));`,
  },
  "cortes-comparables": {
    ficha: "cortes-comparables",
    codigo: `import {cortesComparables} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por edición levantada.
// Un tramo nuevo dice que ahí cambió la definición o el diseño.
const filas = [
  ...[2008, 2010, 2012, 2014].map((anio) => ({indicador: "Ingreso por trabajo", fuente: "ENIGH", anio, tramo: 1})),
  ...[2016, 2018, 2020, 2022, 2024].map((anio) => ({indicador: "Ingreso por trabajo", fuente: "ENIGH", anio, tramo: 2})),
  ...[2005, 2010, 2015, 2019].map((anio) => ({indicador: "Desocupación", fuente: "ENOE", anio, tramo: 1})),
  ...[2021, 2023, 2025].map((anio) => ({indicador: "Desocupación", fuente: "ENOE", anio, tramo: 2})),
  ...[2010, 2015, 2020].map((anio) => ({indicador: "Hablantes de lengua indígena", fuente: "Censo", anio, tramo: 1})),
];
const fuenteDe = new Map(filas.map((d) => [d.indicador, d.fuente]));
// Cuántas ediciones comparables tiene cada tramo, para el globo.
const enTramo = d3.rollup(filas, (v) => v.length, (d) => d.indicador, (d) => d.tramo);

const g = globo({
  marca: (d) => d.anio,
  grupo: (d) => d.indicador,
  color: () => P.tonoTexto,
  valor: (d) => enTramo.get(d.indicador).get(d.tramo),
  formato: (x) => x + " ediciones comparables",
});

display(cortesComparables(filas, {
  ancho: width,
  fila: (d) => d.indicador,
  anio: (d) => d.anio,
  tramo: (d) => d.tramo,
  dominio: [2005, 2025], // años FIJOS del eje
  rotulo: (f) => f + " · " + fuenteDe.get(f),
  globo: g,
}));`,
  },
  "contexto": {
    ficha: "contexto",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {contexto} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias, P} from "./components/paleta.js";
import {pctMarca} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada entidad en cinco años.
const ANIOS = [2000, 2005, 2010, 2015, 2020];
const serie = {
  "Oaxaca": [35.3, 34.2, 32.0, 31.1, 30.0],
  "Chiapas": [26.1, 26.8, 27.3, 27.9, 28.6],
  "Yucatán": [37.3, 33.5, 30.3, 27.0, 23.7],
  "Quintana Roo": [23.0, 19.8, 16.7, 14.3, 11.7],
  "Hidalgo": [17.2, 16.0, 14.8, 13.7, 12.3],
  "Guerrero": [13.9, 14.5, 15.2, 15.3, 15.5],
  "Puebla": [13.0, 12.1, 11.7, 10.8, 9.9],
  "Veracruz": [10.4, 10.0, 9.4, 9.0, 8.5],
};
const filas = Object.entries(serie).flatMap(([entidad, v]) => ANIOS.map((anio, i) => ({entidad, anio, pct: v[i]})));

// Hasta tres elegidas: su color sale del orden en que se eligen.
const elegidas = ["Yucatán", "Chiapas"];
const color = categorias(elegidas);
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => d.anio,
  color: (d) => (elegidas.includes(d.entidad) ? color(d.entidad) : P.tinta2),
  valor: (d) => d.pct,
  formato: "pct",
});

display(contexto(filas, {
  ancho: width,
  tiempo: (d) => d.anio,
  valor: (d) => d.pct,
  serie: (d) => d.entidad,
  elegidas,
  color,
  dominio: [0, 40], // FIJO
  formato: pctMarca,
  rotuloValor: "Porcentaje de hablantes",
  textoResto: "Las demás entidades",
  globo: g,
}));`,
  },
  "franjas": {
    ficha: "franjas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gD.css">
import {franjasTiempo, leyendaContinua} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaCambio, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: tasa de cada trimestre de 2015 a
// 2024 (40 franjas), hecha con una fórmula.
const filas = Array.from({length: 40}, (_, i) => ({
  t: 2015 + i / 4, // número que ordena: 2015.25 es el segundo trimestre
  periodo: (2015 + Math.floor(i / 4)) + "-T" + ((i % 4) + 1),
  pct: Math.round((4.2 + 0.9 * Math.sin(i / 5) - 0.03 * i) * 10) / 10,
}));
const ref = filas[0]; // el trimestre contra el que se compara

// P.sube: más desocupación que en la referencia. Dominio FIJO: 2 puntos.
const escala = rampaCambio(2);
const color = (d) => escala(d.pct - ref.pct);

const g = globo({
  marca: (d) => d.periodo,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(franjasTiempo(filas, {
  ancho: width,
  tiempo: (d) => d.t,
  valor: (d) => d.pct,
  color,
  referencia: {valor: ref.pct, tiempo: ref.t},
  dominio: [0, 7], // FIJO, el de la línea de valores
  marcasTiempo: [2015, 2018, 2021, 2024],
  rotuloValor: "Tasa (%)",
  leyenda: leyendaContinua(escala, {titulo: "Diferencia con " + ref.periodo + ", en puntos", marcas: [-2, -1, 0, 1, 2]}),
  globo: g,
}));`,
  },
  "bump": {
    ficha: "bump",
    codigo: `import {bump} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada entidad en
// cuatro años. El lugar dentro de cada año lo calcula la forma.
const ANIOS = [2005, 2010, 2015, 2020];
const serie = {
  "Tabasco": [18.2, 21.5, 25.0, 27.9],
  "Campeche": [24.1, 23.0, 22.4, 21.0],
  "Veracruz": [20.3, 22.8, 21.1, 24.6],
  "Chiapas": [27.5, 25.2, 23.9, 22.2],
  "Yucatán": [15.0, 17.9, 19.3, 18.4],
};
const filas = Object.entries(serie).flatMap(([entidad, v]) => ANIOS.map((anio, i) => ({entidad, anio, pct: v[i]})));
const elegida = "Tabasco";

const g = globo({
  marca: (d) => d.entidad + " · " + d.anio,
  grupo: (d) => "Lugar " + d._lugar + " de " + d._de,
  color: (d) => (d.entidad === elegida ? P.serie : P.tinta2),
  valor: (d) => d.pct,
  formato: "pct",
});

display(bump(filas, {
  ancho: width,
  tiempo: (d) => d.anio,
  unidad: (d) => d.entidad,
  valor: (d) => d.pct,
  destacada: (u) => u === elegida, // en color y trazo grueso
  color: () => P.serie,
  textoResto: "Las demás entidades",
  globo: g,
}));`,
  },
  "calendario": {
    ficha: "calendario",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gD.css">
import {calendario} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una cifra por día de 2024, hecha
// con una fórmula (menos registros en fin de semana y una ola en el año).
const filas = Array.from({length: 366}, (_, i) => {
  const fecha = new Date(Date.UTC(2024, 0, 1 + i)); // fecha en UTC
  const finDeSemana = [0, 6].includes(fecha.getUTCDay());
  return {fecha, tasa: Math.round((5 + 1.5 * Math.sin(i / 58) - (finDeSemana ? 2.5 : 0)) * 10) / 10};
});

const porDia = (x) => x.toFixed(1) + " por cada 100 mil";
const g = globo({
  grupo: (d) => d.fecha.toLocaleDateString("es-MX", {day: "numeric", month: "long", timeZone: "UTC"}),
  color: () => P.tonoTexto,
  valor: (d) => d.tasa,
  formato: porDia,
});

display(calendario(filas, {
  ancho: width,
  fecha: (d) => d.fecha,
  valor: (d) => d.tasa,
  escala: rampaTema([0, 8]), // dominio FIJO
  formato: porDia,
  tituloLeyenda: "Nacimientos registrados por cada 100 mil habitantes",
  marcasLeyenda: [0, 2, 4, 6, 8],
  globo: g,
}));`,
  },
  "riel": {
    ficha: "riel",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-composicion.css">
import {riel, leyendaItems} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada grupo de edad
// en cuatro cortes.
const CORTES = [2010, 2015, 2020, 2024];
const serie = {
  "15 a 29 años": [20.1, 24.3, 22.0, 27.4],
  "30 a 44 años": [30.2, 28.0, 33.1, 35.6],
  "45 a 59 años": [41.0, 38.2, 36.5, 33.1],
  "60 años y más": [52.3, 50.1, 51.0, 52.4],
};
const filas = Object.entries(serie).flatMap(([grupo, v]) => CORTES.map((corte, i) => ({grupo, corte, pct: v[i]})));

// El color sale del cambio total de cada renglón (r es su resumen).
const SIG = significado({baja: "Bajó", sube: "Subió", gris: "Sin cambio claro"});
const colorDe = (r) => SIG.color(sentido(r.primero.pct, r.ultimo.pct, {umbral: 0.5}));
const g = globo({
  marca: (d) => d.grupo,
  grupo: (d) => d.corte,
  color: (d) => colorDe(d._resumen),
  valor: (d) => d.pct,
  formato: "pct",
});

display(leyendaItems(SIG.leyenda("linea")));
display(riel(filas, {
  ancho: width,
  unidad: (d) => d.grupo,
  corte: (d) => d.corte,
  valor: (d) => d.pct,
  cortes: CORTES,
  dominio: [0, 60], // FIJO
  color: colorDe,
  orden: (p, q) => q.ultimo.pct - p.ultimo.pct, // del valor más reciente más alto al más bajo
  rotuloEje: "Porcentaje",
  globo: g,
}));`,
  },
  "subio-bajo": {
    ficha: null,
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-composicion.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {mosaicoTriangulos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, significado, sentido} from "./components/paleta.js";
import {puntos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su porcentaje en los dos años. Las que faltan salen como Sin dato.
const valores = new Map([
  ["07", {entidad: "Chiapas", a: 27.3, b: 28.6}],
  ["12", {entidad: "Guerrero", a: 15.2, b: 15.3}],
  ["20", {entidad: "Oaxaca", a: 32.0, b: 27.5}],
  ["23", {entidad: "Quintana Roo", a: 16.7, b: 11.7}],
  ["31", {entidad: "Yucatán", a: 30.3, b: 23.7}],
].map(([cve, d]) => [cve, {...d, cambio: d.b - d.a, s: sentido(d.a, d.b, {umbral: 0.5})}]));

const SIG = significado({baja: "Bajó", sube: "Subió", gris: "Sin cambio claro"});
const g = globo({
  marca: (d) => d.entidad + " · " + (d._lado === "a" ? 2010 : 2020),
  grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null),
  color: (d) => (d.s ? SIG.color(d.s) : null),
  valor: (d) => (d._lado === "a" ? d.a : d.b) ?? null,
  formato: "pct",
});

display(mosaicoTriangulos(valores, {
  ancho: Math.min(width, 980),
  a: (d) => d.a ?? null, // triángulo de arriba: el primer año
  b: (d) => d.b ?? null, // triángulo de abajo: el segundo
  escala: rampaTema([0, 75]), // la misma escala para los dos años
  nombreA: "2010",
  nombreB: "2020",
  // Pastilla de la esquina con el sentido del cambio.
  marca: (d) => (d.s ? {signo: d.s, color: SIG.color(d.s), texto: puntos(d.cambio).replace(/ puntos?$/, "")} : null),
  leyendaMarca: ["baja", "sube", "igual"].map((s) => ({signo: s, color: SIG.color(s), texto: SIG.etiqueta(s) + ", en puntos"})),
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 25, 50, 75],
  globo: g,
}));`,
  },
  "destacadas": {
    ficha: "destacadas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {destacadas} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {cambioRelativo} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: saldo migratorio de cada entidad,
// en porcentaje de su población, en cinco años.
const ANIOS = [2000, 2005, 2010, 2015, 2020];
const saldo = {
  "Quintana Roo": [3.8, 3.1, 2.6, 2.2, 1.9],
  "Baja California Sur": [2.0, 2.6, 2.1, 1.7, 1.5],
  "Querétaro": [0.9, 1.2, 1.0, 1.4, 1.3],
  "Guerrero": [-1.9, -1.6, -1.4, -1.2, -1.0],
  "Oaxaca": [-1.2, -1.0, -0.7, -0.4, 0.2],
  "Veracruz": [-1.0, -1.3, -0.9, -0.6, -0.5],
  "Chiapas": [-0.6, -0.9, -0.8, -0.7, -0.6],
};
const filas = Object.entries(saldo).flatMap(([entidad, v]) => ANIOS.map((anio, i) => ({entidad, anio, saldo: v[i]})));
const elegidas = ["Quintana Roo", "Oaxaca"]; // el grupo destacado

// P.baja: salen más de las que llegan. P.sube: llegan más de las que salen.
const MOV = significado({baja: "Salen más de las que llegan", sube: "Llegan más de las que salen", gris: "Saldo cero"});
const lado = (d) => (d.saldo < 0 ? "baja" : "sube");
const g = globo({
  marca: (d) => d.entidad + " · " + d.anio,
  grupo: (d) => MOV.etiqueta(lado(d)),
  color: (d) => (elegidas.includes(d.entidad) ? MOV.color(lado(d)) : P.tinta2),
  valor: (d) => d.saldo,
  formato: "relativo",
});

display(destacadas(filas, {
  ancho: width,
  tiempo: (d) => d.anio,
  valor: (d) => d.saldo,
  serie: (d) => d.entidad,
  destacada: (s) => elegidas.includes(s),
  // Cada tramo destacado cambia de color al cruzar el cero.
  signo: {referencia: 0, abajo: MOV.color("baja"), arriba: MOV.color("sube"), textoAbajo: MOV.baja, textoArriba: MOV.sube},
  referencia: {valor: 0, texto: "Saldo cero"},
  dominio: [-4, 5], // FIJO
  vertical: true, // el tiempo corre hacia abajo
  formato: cambioRelativo,
  rotuloValor: "Saldo, en porcentaje de la población",
  textoResto: "Las demás entidades",
  globo: g,
}));`,
  },
  "horizonte": {
    ficha: "horizonte",
    codigo: `import {horizonte} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: tasa de cada trimestre de 2015 a
// 2024 en cinco regiones, hecha con una fórmula.
const REGIONES = ["Norte", "Noreste", "Occidente", "Centro", "Sur"];
const filas = REGIONES.flatMap((region, k) => Array.from({length: 40}, (_, i) => ({
  region,
  t: 2015 + i / 4,
  periodo: (2015 + Math.floor(i / 4)) + "-T" + ((i % 4) + 1),
  pct: Math.round((4 + 0.6 * k + 2 * Math.sin(i / 6 + k)) * 10) / 10,
})));

const g = globo({
  marca: (d) => d.region,
  grupo: (d) => d.periodo,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(horizonte(filas, {
  ancho: width,
  tiempo: (d) => d.t,
  serie: (d) => d.region,
  valor: (d) => d.pct,
  series: REGIONES, // orden de los renglones
  paso: 3, // alto de cada banda, en puntos
  bandas: 3, // 3 bandas de 3 puntos: tope FIJO de 9 %
  marcasTiempo: [2015, 2018, 2021, 2024],
  globo: g,
}));`,
  },
  "mosaico-series": {
    ficha: "mosaico-series",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gD.css">
import {mosaicoSeries} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: un Map de la clave de entidad (dos
// dígitos) a sus filas, una por corte. Las que faltan salen como Sin dato.
const ANIOS = [2000, 2005, 2010, 2015, 2020];
const serie = (entidad, v) => ANIOS.map((anio, i) => ({entidad, anio, pct: v[i]}));
const series = new Map([
  ["07", serie("Chiapas", [26.1, 26.8, 27.3, 27.9, 28.6])],
  ["12", serie("Guerrero", [13.9, 14.5, 15.2, 15.3, 15.5])],
  ["13", serie("Hidalgo", [17.2, 16.0, 14.8, 13.7, 12.3])],
  ["20", serie("Oaxaca", [35.3, 34.2, 32.0, 31.1, 30.0])],
  ["23", serie("Quintana Roo", [23.0, 19.8, 16.7, 14.3, 11.7])],
  ["31", serie("Yucatán", [37.3, 33.5, 30.3, 27.0, 23.7])],
]);
// La serie del país, en raya gris dentro de cada casilla.
const referencia = [7.1, 6.7, 6.6, 6.5, 6.1].map((valor, i) => ({tiempo: ANIOS[i], valor}));

const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => d.anio,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(mosaicoSeries(series, {
  ancho: width,
  tiempo: (d) => d.anio,
  valor: (d) => d.pct,
  cortes: ANIOS,
  dominio: [0, 40], // FIJO y común a todas las casillas
  referencia,
  destacar: "20", // marco grueso
  globo: g,
}));`,
  },
  "areas": {
    ficha: "areas-superpuestas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {areasSuperpuestas} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: personas que salen y que llegan
// por cada mil habitantes, en tres entidades y cinco años.
const ANIOS = [2000, 2005, 2010, 2015, 2020];
const tasas = {
  "Ciudad de México": {salen: [32.1, 30.4, 28.8, 27.5, 29.0], llegan: [18.2, 17.0, 16.1, 15.4, 14.8]},
  "Estado de México": {salen: [14.0, 13.6, 13.1, 12.4, 12.0], llegan: [26.5, 24.1, 21.0, 19.2, 18.0]},
  "Hidalgo": {salen: [12.8, 12.0, 11.2, 10.9, 10.5], llegan: [10.1, 11.5, 12.6, 13.4, 14.0]},
};
const filas = Object.entries(tasas).flatMap(([entidad, s]) =>
  ["salen", "llegan"].flatMap((serie) => ANIOS.map((anio, i) => ({entidad, serie, anio, tasa: s[serie][i]}))));

// P.baja: las que salen. P.sube: las que llegan.
const MOV = significado({baja: "salen", sube: "llegan"});
const tinta = (s) => MOV.color(s === "salen" ? "baja" : "sube");
const porMil = (x) => numero(x, 1) + " por cada mil";
const g = globo({
  marca: (d) => d.entidad + " · " + d.anio,
  grupo: (d) => "Personas que " + d.serie,
  color: (d) => tinta(d.serie),
  valor: (d) => d.tasa,
  formato: porMil,
});

display(areasSuperpuestas(filas, {
  ancho: width,
  tiempo: (d) => d.anio,
  valor: (d) => d.tasa,
  serie: (d) => d.serie,
  panel: (d) => d.entidad,
  series: ["salen", "llegan"], // en el orden en que se pintan
  color: tinta,
  nombreSerie: (s) => "Personas que " + s,
  formato: (x) => numero(x, 1),
  globo: g,
}));`,
  },
  "abanico-serie": {
    ficha: "abanico-serie",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-f.css">
import {abanicoSerie} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado} from "./components/paleta.js";
import {puntos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada lugar por año
// (hecho con una fórmula) y sus habitantes. El país va primero.
const ANIOS = [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
const lugares = [
  {cve: "00", nombre: "Todo el país", poblacion: 126000000, base: 56},
  {cve: "20", nombre: "Oaxaca", poblacion: 4100000, base: 79},
  {cve: "14", nombre: "Jalisco", poblacion: 8300000, base: 50},
  {cve: "19", nombre: "Nuevo León", poblacion: 5800000, base: 38},
];
const filas = lugares.flatMap((l, k) => ANIOS.map((anio, i) => ({
  cve: l.cve, entidad: l.nombre, poblacion: l.poblacion, anio,
  valor: Math.round((l.base + 1.6 * Math.sin(i * 1.3 + k) - 0.3 * i) * 10) / 10,
})));

// P.sube: sube la informalidad. Cada pétalo es el cambio frente al año anterior.
const SIG = significado({baja: "Baja la informalidad", sube: "Sube la informalidad", gris: "Sin cambio"});
const g = globo({
  marca: (d) => d._nombre + " · " + d._anio,
  grupo: (d) => SIG.etiqueta(d._signo),
  color: (d) => SIG.color(d._signo),
  valor: (d) => d._cambio,
  formato: "puntos",
});

display(abanicoSerie(filas, {
  ancho: width,
  unidad: (d) => d.cve,
  nombre: (d) => d.entidad,
  tiempo: (d) => d.anio,
  valor: (d) => d.valor,
  poblacion: (d) => d.poblacion,
  orden: lugares.map((l) => l.cve),
  anios: ANIOS,
  dominio: 3, // el cambio que llena el pétalo más largo, FIJO
  referencias: [1, 2, 3],
  formatoCambio: (x) => puntos(x),
  formatoReferencia: (x, ultima) => (ultima ? x + " puntos" : String(x)),
  sig: SIG,
  poblacionMax: 18000000, // habitantes del círculo más grande, FIJO
  sinCirculo: (cve) => cve === "00",
  textoSinCirculo: "el país no lleva círculo",
  globo: g,
}));`,
  },
  "columna-rombos": {
    ficha: "columna-rombos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-j.css">
import {columnaRombos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {pct, pctMarca} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada lugar en tres cortes.
const CORTES = [2000, 2010, 2020];
const lugares = [
  {cve: "00", nombre: "Todo el país", corto: "País", v: [7.1, 6.6, 6.1]},
  {cve: "31", nombre: "Yucatán", corto: "Yuc.", v: [37.3, 30.3, 23.7]},
  {cve: "20", nombre: "Oaxaca", corto: "Oax.", v: [35.3, 32.0, 30.0]},
  {cve: "07", nombre: "Chiapas", corto: "Chis.", v: [26.1, 27.3, 28.6]},
  {cve: "12", nombre: "Guerrero", corto: "Gro.", v: [13.9, 15.2, 15.3]},
];
const filas = lugares.flatMap((l) => CORTES.map((anio, i) => ({cve: l.cve, entidad: l.nombre, corto: l.corto, anio, pct: l.v[i]})));

// El color de cada rombo es el sentido del cambio frente al corte anterior.
const SIG = significado({baja: "Baja la proporción", sube: "Sube la proporción", gris: "Sin cambio claro"});
const g = globo({
  marca: (d) => d._nombre + " · " + d._corte,
  grupo: (d) => (d._signo ? SIG.etiqueta(d._signo) : "Primer corte"),
  color: (d) => (d._signo ? SIG.color(d._signo) : P.tinta2),
  valor: (d) => d._valor,
  formato: "pct",
});

display(columnaRombos(filas, {
  ancho: width,
  unidad: (d) => d.cve,
  nombre: (d) => d.entidad,
  corto: (d) => d.corto,
  corte: (d) => d.anio,
  valor: (d) => d.pct,
  cortes: CORTES,
  orden: lugares.map((l) => l.cve), // orden de las columnas
  dominio: [0, 50], // FIJO: el ancho de cada rombo
  sig: SIG,
  formato: (x) => pct(x),
  formatoEscala: (x) => pctMarca(x),
  aparte: ["00"], // el país, separado por una raya
  globo: g,
}));`,
  },
  "area-radial-promedio": {
    ficha: "area-radial-promedio",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-j.css">
import {areaRadialPromedio} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {cambioRelativo} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: en cuánto se aparta cada mes del
// promedio diario del año, en porcentaje.
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const diferencias = [-3.1, -6.2, -2.0, -4.5, -1.2, 1.0, 3.4, 5.1, 9.8, 6.2, -2.3, -4.0];
// Un anillo por serie; con dos, el primero va adentro.
const series = [{clave: "total", nombre: "Nacimientos", corto: "Promedio", filas: diferencias.map((dif, mes) => ({mes, dif}))}];

const arriba = () => P.categorias[2], abajo = () => P.categorias[1];
const g = globo({
  marca: (d) => MESES[d._periodo],
  grupo: (d) => d._serie,
  color: (d) => d._color,
  valor: (d) => d._valor,
  formato: "relativo",
});

display(areaRadialPromedio(series, {
  ancho: width,
  periodo: (d) => d.mes, // índice de 0 a 11
  valor: (d) => d.dif,
  periodos: MESES,
  dominio: 20, // la diferencia que llena el máximo, FIJA
  referencias: [-10, 10],
  formatoReferencia: (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x) + " %",
  colorArriba: arriba,
  colorAbajo: abajo,
  textoArriba: "Más nacimientos por día que el promedio",
  textoAbajo: "Menos nacimientos por día que el promedio",
  formato: cambioRelativo,
  globo: g,
}));`,
  },
  "serpiente": {
    ficha: "serpiente",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-j.css">
import {serpiente} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {pct, pctMarca, puntos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje de cada lugar en tres cortes.
const CORTES = [2000, 2010, 2020];
const lugares = [
  {cve: "00", nombre: "Todo el país", v: [7.1, 6.6, 6.1]},
  {cve: "31", nombre: "Yucatán", v: [37.3, 30.3, 23.7]},
  {cve: "20", nombre: "Oaxaca", v: [35.3, 32.0, 30.0]},
  {cve: "07", nombre: "Chiapas", v: [26.1, 27.3, 28.6]},
  {cve: "12", nombre: "Guerrero", v: [13.9, 15.2, 14.6]},
];
const filas = lugares.flatMap((l) => CORTES.map((anio, i) => ({cve: l.cve, entidad: l.nombre, anio, valor: l.v[i]})));

// El color de cada tramo es el sentido de SU cambio.
const SIG = significado({baja: "Baja la proporción", sube: "Sube la proporción", gris: "Sin cambio claro"});
const g = globo({
  marca: (d) => d._nombre + " · " + d._corte,
  grupo: (d) => (d._primero ? "Primer corte" : SIG.etiqueta(d._signo)),
  color: (d) => (d._primero ? P.tinta2 : SIG.color(d._signo)),
  valor: (d) => d._valor,
  formato: "pct",
});

display(serpiente(filas, {
  ancho: width,
  unidad: (d) => d.cve,
  nombre: (d) => d.entidad,
  corte: (d) => d.anio,
  valor: (d) => d.valor,
  cortes: CORTES,
  orden: lugares.map((l) => l.cve),
  ventana: 15, // puntos que caben a lo ancho de cada celda, FIJO
  pasoMarca: 5,
  minimo: 0,
  maximo: 100,
  sig: SIG,
  formato: (x) => pct(x),
  formatoCambio: (x) => puntos(x),
  formatoMarca: (x) => pctMarca(x),
  globo: g,
}));`,
  },
  "relojes": {
    ficha: "relojes",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-relojes.css">
import {relojes, leyendaRelojes, cifraReloj} from "./components/formas/relojes.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: días a la semana y horas al día de
// servicio de agua en seis municipios.
const filas = [
  {municipio: "Municipio 1", dias: 7, horas: 24},
  {municipio: "Municipio 2", dias: 7, horas: 12},
  {municipio: "Municipio 3", dias: 5, horas: 10},
  {municipio: "Municipio 4", dias: 3, horas: 8},
  {municipio: "Municipio 5", dias: 3.5, horas: 6},
  {municipio: "Municipio 6", dias: 2, horas: 4},
];

// Un globo por anillo: días, horas al día y, al centro, horas a la semana.
const base = {marca: (d) => d.municipio, color: () => P.serie};
const globos = {
  dias: globo({...base, grupo: "Días a la semana con agua", valor: (d) => d.dias, formato: (x) => cifraReloj(x) + " de 7 días"}),
  horas: globo({...base, grupo: "Horas de agua en un día con servicio", valor: (d) => d.horas, formato: (x) => cifraReloj(x) + " de 24 horas"}),
  semana: globo({...base, grupo: "Horas de agua a la semana", valor: (d) => d.dias * d.horas, formato: (x) => cifraReloj(x) + " de 168 horas"}),
};

display(leyendaRelojes(width)); // un reloj de ejemplo rotulado, una sola vez
display(relojes(filas, {
  ancho: width,
  dias: (d) => d.dias, // de 0 a 7
  horas: (d) => d.horas, // de 0 a 24
  nombre: (d) => d.municipio,
  globos,
}));`,
  },
};
