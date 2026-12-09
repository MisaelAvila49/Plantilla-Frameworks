// src/components/ejemplos-codigo/unidades.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/unidades.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "de-cada-cien": {
    ficha: "waffle",
    codigo: `import {waffle} from "./components/formas/waffle.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje que cumple, personas
// que cumplen (num) y personas en total (den), una fila por región.
const filas = [
  {region: "Norte", pct: 24.0, num: 5280000, den: 22000000},
  {region: "Centro", pct: 36.4, num: 18200000, den: 50000000},
  {region: "Sur", pct: 51.7, num: 15510000, den: 30000000},
];

const g = globo({
  grupo: (d) => "Región " + d.region,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "de100",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(waffle(filas, {
  ancho: width,
  etiqueta: (d) => d.region,
  valor: (d) => d.pct, // de 0 a 100
  color: () => P.serie,
  globo: g,
}));`,
  },
  "multitud": {
    ficha: "multitud",
    codigo: `import {multitud} from "./components/formas/multitud.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas en cada situación (de 2
// a 4), en el orden en que se dibujan.
const SITUACIONES = ["Dejó de cumplir", "Empezó a cumplir", "Cumple en los dos años", "No cumple"];
const filas = [
  {situacion: "Dejó de cumplir", personas: 180000},
  {situacion: "Empezó a cumplir", personas: 240000},
  {situacion: "Cumple en los dos años", personas: 610000},
  {situacion: "No cumple", personas: 2900000},
];
// Color por situación: identidad fija, no por tamaño.
const colorDe = (s) => [P.baja, P.sube, P.tinta3, P.contexto][SITUACIONES.indexOf(s)];
const tintaDe = (s) => [P.baja, P.sube, P.tinta2, P.tinta2][SITUACIONES.indexOf(s)];

// El globo recibe el subgrupo con el total de todos (total).
const g = globo({
  grupo: (d) => d.situacion,
  color: (d) => tintaDe(d.situacion),
  valor: (d) => (100 * d.personas) / d.total,
  formato: "pct",
  personas: (d) => d.personas,
  universo: (d) => d.total,
  unidad: "habitantes",
});

display(multitud(filas, {
  ancho: width,
  grupo: (d) => d.situacion,
  valor: (d) => d.personas,
  color: (d) => colorDe(d.situacion),
  acomodo: "mancha", // o "rejilla"
  globo: g,
}));`,
  },
  "fraccion": {
    ficha: "fraccion",
    codigo: `import {fraccion} from "./components/formas/fraccion.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {deCada} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje que cumple, una fila
// por grupo (de 1 a 4).
const filas = [
  {grupo: "Mujeres", pct: 36.2, num: 23500000, den: 65000000},
  {grupo: "Hombres", pct: 28.9, num: 17900000, den: 62000000},
];

// El globo recibe el grupo con la base (100, 1,000 o 10,000) que eligió la forma.
const g = globo({
  grupo: (d) => d.grupo,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: (x, d) => deCada(x, d.base),
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: (d) => d.grupo.toLowerCase(),
});

display(fraccion(filas, {
  ancho: width,
  etiqueta: (d) => d.grupo,
  valor: (d) => d.pct, // de 0 a 100
  color: () => P.serie,
  acomodo: "rejilla", // o "multitud"
  rotulos: {cumple: "Cumplen la condición", resto: "No la cumplen"},
  globo: g,
}));`,
  },
  "histograma-unidades": {
    ficha: "histograma-unidades",
    codigo: `import {histogramaUnidades} from "./components/formas/histograma-unidades.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas que cumplen por grupo de
// cinco años de edad (edad es el inicio del grupo).
const personas = [21000, 34000, 52000, 68000, 81000, 90000, 88000, 79000, 70000, 61000, 52000, 44000, 36000, 27000, 19000, 12000, 6000, 2000];
const filas = personas.map((n, i) => ({edad: i * 5, personas: n}));

// El globo recibe la clase: {desde, hasta, personas, total}.
const g = globo({
  marca: (d) => "De " + d.desde + " a " + (d.hasta - 1) + " años",
  color: P.tonoTexto,
  valor: (d) => (100 * d.personas) / d.total,
  formato: "pct",
  personas: (d) => d.personas,
  universo: (d) => d.total,
  unidad: "personas que cumplen la condición",
});

display(histogramaUnidades(filas, {
  ancho: width,
  valor: (d) => d.edad,
  peso: (d) => d.personas, // cuántas personas representa cada fila
  clase: 5, // ancho de cada pila, en años
  dominio: [0, 90], // FIJO
  color: P.serie,
  rotuloX: "Edad en años cumplidos",
  rotuloMediana: (m) => "Edad mediana: " + m + " años",
  notaMediana: (m) => "La mitad tiene " + m + " años o menos",
  globo: g,
}));`,
  },
  "pila": {
    ficha: "pila",
    codigo: `import {pila} from "./components/formas/pila.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {entero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: personas que cumplen en cada
// edición (de 2 a 6 cantidades), en orden.
const filas = [
  {anio: 2000, personas: 412000},
  {anio: 2010, personas: 538000},
  {anio: 2020, personas: 655000},
];

const SIG = significado({baja: "baja", sube: "sube", gris: "sin cambio"});
// La pila cuenta personas y no hay denominador: la cifra es el conteo.
const g = globo({
  grupo: (d) => d.anio,
  color: P.tonoTexto,
  valor: (d) => d.personas,
  formato: (x) => entero(x) + " personas",
});

display(pila(filas, {
  ancho: width,
  etiqueta: (d) => String(d.anio),
  valor: (d) => d.personas,
  color: () => P.serie,
  diferencia: "relativo", // cambio en % entre la primera y la última
  colorCambio: SIG.color,
  rotuloCambio: (a, b) => "de " + a.anio + " a " + b.anio,
  globo: g,
}));`,
  },
  "escalones": {
    ficha: "escalones",
    codigo: `import {escalones} from "./components/formas/escalones.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pct} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: un escalón por grupo de edad, en
// su orden. pct: el grupo; q1 y q3: la mitad central de sus unidades;
// sobre: qué parte de sus unidades alcanza el umbral.
const UMBRAL = 40;
const filas = [
  {grupo: "15 a 29", pct: 22.4, q1: 15.0, q3: 30.2, sobre: 8},
  {grupo: "30 a 44", pct: 31.8, q1: 24.1, q3: 39.5, sobre: 22},
  {grupo: "45 a 59", pct: 43.0, q1: 35.2, q3: 51.6, sobre: 61},
  {grupo: "60 y más", pct: 57.5, q1: 46.8, q3: 66.0, sobre: 85},
];

const g = globo({
  grupo: (d) => d.grupo + " años",
  color: P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});
// El bloque tiene su propio globo: de dónde a dónde va la banda.
const gBanda = globo({
  marca: (d) => d.grupo + " años",
  grupo: "Mitad central de las unidades",
  color: P.tinta2,
  valor: (d) => d.q1,
  formato: (x, d) => pct(d.q1) + " a " + pct(d.q3),
});

display(escalones(filas, {
  ancho: width,
  grupo: (d) => d.grupo,
  valor: (d) => d.pct, // donde se para la figura
  bajo: (d) => d.q1,
  alto: (d) => d.q3,
  dominio: [0, 100], // FIJO
  umbral: UMBRAL,
  encima: (d) => d.sobre,
  nombres: {valor: "Porcentaje del grupo de edad", banda: "Mitad central de las unidades", umbral: "Umbral: " + UMBRAL + " %",
    sobre: "Parte de la mitad central que alcanza el umbral", encima: "Bajo cada grupo, la parte de sus unidades que alcanza el umbral"},
  globo: g,
  globoBanda: gBanda,
}));`,
  },
  "espejo": {
    ficha: "unidades-espejo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-composicion.css">
import {unidadesEspejo} from "./components/formas/unidades-espejo.js";
import {globo} from "./components/globo.js";
import {sexos} from "./components/paleta.js";
import {entero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: personas que cumplen, una fila por
// grupo de edad y lado.
const EDADES = ["0 a 14", "15 a 29", "30 a 44", "45 a 59", "60 y más"];
const LADOS = ["Mujeres", "Hombres"];
const mujeres = [42000, 58000, 61000, 49000, 37000];
const hombres = [44000, 55000, 52000, 41000, 28000];
const filas = EDADES.flatMap((edad, i) => [
  {edad, lado: "Mujeres", personas: mujeres[i]},
  {edad, lado: "Hombres", personas: hombres[i]},
]);

const color = sexos();
// El globo recibe la pila con su categoría (_categoria) y su lado (_lado).
const g = globo({
  marca: (d) => "De " + d._categoria + " años",
  grupo: (d) => d._lado,
  color: (d) => color(d._lado),
  valor: (d) => (d._sinDato ? null : d.personas),
  formato: (x) => entero(x) + " personas",
});

display(unidadesEspejo(filas, {
  ancho: width,
  categoria: (d) => d.edad,
  lado: (d) => d.lado,
  valor: (d) => d.personas,
  lados: LADOS, // [arriba, abajo]
  categorias: EDADES, // orden del eje
  color,
  globo: g,
}));`,
  },
  "fichas-rango": {
    ficha: "fichas-rango",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gC.css">
import {fichasRango} from "./components/formas/fichas-rango.js";
import {globo} from "./components/globo.js";
import {rampaTema, significado, P} from "./components/paleta.js";

// Rangos FIJOS, de menor a mayor: min incluido y max excluido (el último, abierto).
const RANGOS = [
  {min: 0, max: 15, texto: "Menos de 15 %"},
  {min: 15, max: 30, texto: "De 15 a 30 %"},
  {min: 30, max: 45, texto: "De 30 a 45 %"},
  {min: 45, max: null, texto: "45 % o más"},
];

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su dato: el porcentaje de ahora y el de antes.
const valores = new Map([
  ["07", {nombre: "Chiapas", pct: 48.2, antes: 41.0}],
  ["09", {nombre: "Ciudad de México", pct: 12.4, antes: 16.8}],
  ["14", {nombre: "Jalisco", pct: 22.7, antes: 24.1}],
  ["19", {nombre: "Nuevo León", pct: 10.3, antes: 11.9}],
  ["20", {nombre: "Oaxaca", pct: 46.0, antes: 47.5}],
  ["21", {nombre: "Puebla", pct: 33.1, antes: 28.2}],
  ["30", {nombre: "Veracruz", pct: 36.8, antes: 38.0}],
]);

const SIG = significado({baja: "baja", sube: "sube", gris: "sin cambio"});
const g = globo({
  marca: (d) => d.nombre,
  grupo: (d) => (d._sinDato ? null : d._rango),
  color: P.tonoTexto,
  valor: (d) => (d._sinDato ? null : d.pct),
  formato: "pct",
});

display(fichasRango(valores, {
  ancho: width,
  valor: (d) => d.pct,
  antes: (d) => d.antes, // para el triángulo de cambio de rango
  rangos: RANGOS,
  escala: rampaTema([0, 100]),
  colorCambio: (s) => SIG.color(s),
  textoCambio: {sube: "Subió de rango desde 2010", baja: "Bajó de rango desde 2010"},
  globo: g,
}));`,
  },
  "abanico-lineas": {
    ficha: "abanico-lineas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-f.css">
import {abanicoLineas} from "./components/formas/abanico-lineas.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pct} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: porcentaje que usa internet, una
// fila por lugar, con clave (cve) y nombre.
const filas = [
  {cve: "00", entidad: "Todo el país", pct: 75.6},
  {cve: "09", entidad: "Ciudad de México", pct: 89.2},
  {cve: "19", entidad: "Nuevo León", pct: 85.0},
  {cve: "14", entidad: "Jalisco", pct: 79.4},
  {cve: "20", entidad: "Oaxaca", pct: 56.1},
  {cve: "07", entidad: "Chiapas", pct: 48.7},
];
// El país primero y luego de mayor a menor.
const orden = ["00", ...d3.sort(filas.filter((d) => d.cve !== "00"), (d) => -d.pct).map((d) => d.cve)];

// El globo recibe la unidad con su nombre (_nombre) y su valor (_valor).
const g = globo({
  marca: (d) => d._nombre,
  color: () => P.tonoTexto,
  valor: (d) => d._valor,
  formato: "pct",
});

display(abanicoLineas(filas, {
  ancho: width,
  unidad: (d) => d.cve,
  nombre: (d) => d.entidad,
  valor: (d) => d.pct,
  orden,
  paso: 5, // una línea por cada 5 puntos
  tope: 100, // el cuarto de círculo completo
  referencias: [25, 50, 75],
  formato: (x) => pct(x),
  formatoReferencia: (x) => x + " %",
  textoPaso: "5 puntos porcentuales",
  globo: g,
}));`,
  },
  "rueda-isotipos": {
    ficha: "rueda-isotipos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-f.css">
import {ruedaIsotipos} from "./components/formas/rueda-isotipos.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de hogares en cada
// categoría, la de interés primero y lo no especificado al final.
const CATEGORIAS = ["Con internet", "Sin internet"];
const filas = [
  {categoria: "Con internet", pct: 71.8},
  {categoria: "Sin internet", pct: 27.6},
  {categoria: "No especificado", pct: 0.6},
];

// Las categorías fuera de la lista van en gris.
const color = categorias(CATEGORIAS);
// El globo recibe la categoría con su nombre (_categoria) y su tono (_color).
const g = globo({
  grupo: (d) => d._categoria,
  color: (d) => d._color,
  valor: (d) => d.pct,
  formato: "pct",
});

display(ruedaIsotipos(filas, {
  ancho: width,
  categoria: (d) => d.categoria,
  valor: (d) => d.pct,
  color,
  figura: "casa", // "persona" o "casa"
  textoFigura: "1 % de los hogares",
  globo: g,
}));`,
  },
  "texto-unidades": {
    ficha: "texto-unidades",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-f.css">
// <link rel="stylesheet" href="./formas-autores-p.css">
import {textoUnidades} from "./components/formas/texto-unidades.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: hablantes por lengua, de mayor a
// menor, y cuántos hablan también español.
const filas = [
  {lengua: "Náhuatl", hablantes: 1650000, espanol: 1530000},
  {lengua: "Maya", hablantes: 775000, espanol: 740000},
  {lengua: "Tseltal", hablantes: 590000, espanol: 420000},
  {lengua: "Tsotsil", hablantes: 550000, espanol: 390000},
  {lengua: "Mixteco", hablantes: 527000, espanol: 470000},
  {lengua: "Otomí", hablantes: 298000, espanol: 285000},
  {lengua: "Chatino", hablantes: 52000, espanol: 44000},
  {lengua: "Kiliwa", hablantes: 200, espanol: 200},
];
// Las partes de cada palabra, en orden, con su color.
const partes = [
  {id: "solo", texto: "Solo habla la lengua indígena", valor: (d) => Math.max(0, d.hablantes - d.espanol), color: () => P.serie},
  {id: "espanol", texto: "Habla también español", valor: (d) => d.espanol, color: () => P.comparacion},
];

// El globo recibe la parte (_parte), sus unidades (_valor) y el total (_total).
const g = globo({
  marca: (d) => d.lengua,
  grupo: (d) => d._parte.texto,
  color: (d) => d._color,
  valor: (d) => (d._total ? (100 * d._valor) / d._total : null),
  formato: "pct",
  personas: (d) => d._valor,
  universo: (d) => d._total,
  unidad: "hablantes",
});

display(textoUnidades(filas, {
  ancho: Math.min(width, 980),
  clave: (d) => d.lengua,
  nombre: (d) => d.lengua,
  partes,
  por: 10000, // cada figura vale 10,000 hablantes
  destacado: "Maya", // lleva una banda detrás
  textoFigura: "10,000 hablantes",
  globo: g,
}));`,
  },
  "multitud-filas": {
    ficha: "multitud-filas",
    codigo: `import {multitudFilas} from "./components/formas/multitud.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";
import {pct} from "./components/formato.js";

// Categorías en orden fijo, con su nombre.
const FUENTES = [
  {clave: "dentro", texto: "Llave dentro de la vivienda"},
  {clave: "acarreo", texto: "La acarrean"},
  {clave: "pipa", texto: "Pipa"},
];
const nombre = (k) => FUENTES.find((f) => f.clave === k).texto;
const color = categorias(FUENTES.map((f) => f.clave));

// Datos inventados, solo para el ejemplo: una fila por grupo y categoría;
// cada grupo suma 100.
const reparto = {
  "Decil I": [58, 30, 12],
  "Decil V": [76, 16, 8],
  "Decil X": [93, 2.6, 4.4],
};
const datos = Object.entries(reparto).flatMap(([decil, pcts]) =>
  FUENTES.map((f, i) => ({decil, clave: f.clave, pct: pcts[i]})));

const g = globo({
  marca: (d) => d.decil,
  grupo: (d) => nombre(d.clave),
  color: (d) => color(d.clave),
  valor: (d) => d.pct,
  formato: "pct",
});

display(multitudFilas(datos, {
  ancho: width,
  fila: (d) => d.decil,
  categoria: (d) => d.clave,
  valor: (d) => d.pct,
  categorias: FUENTES.map((f) => f.clave),
  color,
  nombreCategoria: nombre,
  // Texto al final de cada renglón: la parte que recibe pipa.
  cifra: (filas) => pct(filas.find((d) => d.clave === "pipa").pct),
  tituloCifra: "Pipa",
  unidadTexto: "1 de cada 100 personas del decil",
  globo: g,
}));`,
  },
};
