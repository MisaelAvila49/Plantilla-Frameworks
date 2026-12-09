// src/components/ejemplos-codigo/mapas.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/mapas.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "nivel": {
    ficha: "coropleta",
    codigo: `import {coropleta} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";
import {nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas que cumplen (num) y
// población (den) por entidad. La clave es de dos dígitos, como la del
// geojson. Las entidades que faltan salen como Sin dato.
const filas = [
  {cve: "07", entidad: "Chiapas", num: 1900000, den: 4600000},
  {cve: "09", entidad: "Ciudad de México", num: 1250000, den: 8600000},
  {cve: "14", entidad: "Jalisco", num: 2050000, den: 7800000},
  {cve: "15", entidad: "Estado de México", num: 3100000, den: 15200000},
  {cve: "19", entidad: "Nuevo León", num: 980000, den: 5400000},
  {cve: "20", entidad: "Oaxaca", num: 2150000, den: 3800000},
  {cve: "31", entidad: "Yucatán", num: 1020000, den: 2100000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));
const valores = new Map(filas.map((d) => [d.cve, d]));

const g = globo({
  grupo: (d) => d.entidad ?? nombreEntidad(d.cve), // una entidad sin dato trae solo su clave
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(coropleta(geo, valores, {
  ancho: Math.min(width, 980),
  valor: (d) => d.pct,
  escala: rampaTema([0, 80]), // dominio FIJO
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 20, 40, 60, 80],
  formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)),
  globo: g,
}));`,
  },
  "cambio-mapa": {
    ficha: null,
    codigo: `import {coropleta} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido, rampaCambio} from "./components/paleta.js";
import {nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: porcentaje en dos años y su error
// estándar, por entidad (clave de dos dígitos, como la del geojson).
const filas = [
  {cve: "07", antes: 48.0, despues: 41.3, eeA: 1.2, eeB: 1.1},
  {cve: "09", antes: 13.9, despues: 14.5, eeA: 0.8, eeB: 0.8},
  {cve: "14", antes: 20.4, despues: 26.3, eeA: 1.0, eeB: 1.0},
  {cve: "19", antes: 25.0, despues: 18.1, eeA: 1.1, eeB: 0.9},
  {cve: "20", antes: 50.2, despues: 56.6, eeA: 1.4, eeB: 1.3},
  {cve: "31", antes: 49.0, despues: 48.6, eeA: 1.3, eeB: 1.3},
].map((d) => ({...d, cambio: d.despues - d.antes, s: sentido(d.antes, d.despues, {eeA: d.eeA, eeB: d.eeB})}));

// Qué quiere decir lo que baja (P.baja), lo que sube (P.sube) y el gris en este capítulo.
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const g = globo({
  marca: (d) => nombreEntidad(d.cve),
  grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null),
  color: (d) => (d.s ? SIG.color(d.s) : null),
  valor: (d) => d.cambio ?? null,
  formato: "puntos",
});

display(coropleta(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  valor: (d) => d.cambio,
  escala: rampaCambio(35), // límite FIJO, en puntos
  tituloLeyenda: "Cambio, en puntos",
  marcasLeyenda: [-30, -15, 0, 15, 30],
  formatoLeyenda: (x) => (x > 0 ? "+" + x : x < 0 ? "−" + Math.abs(x) : "0"),
  rotuloSinDato: "Sin dato en alguno de los dos años",
  globo: g,
}));`,
  },
  "burbujas": {
    ficha: "burbujas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {burbujas} from "./components/formas/burbujas.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas que cumplen (num) y
// población (den) por entidad, con la clave de dos dígitos del geojson.
const filas = [
  {cve: "07", entidad: "Chiapas", num: 1900000, den: 4600000},
  {cve: "09", entidad: "Ciudad de México", num: 1250000, den: 8600000},
  {cve: "14", entidad: "Jalisco", num: 2050000, den: 7800000},
  {cve: "15", entidad: "Estado de México", num: 3100000, den: 15200000},
  {cve: "19", entidad: "Nuevo León", num: 980000, den: 5400000},
  {cve: "20", entidad: "Oaxaca", num: 2150000, den: 3800000},
  {cve: "31", entidad: "Yucatán", num: 1020000, den: 2100000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));

// El círculo mide personas; el globo da además el porcentaje.
const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(burbujas(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  valor: (d) => d.num, // el ÁREA es el conteo
  tope: 3500000, // conteo FIJO del círculo mayor
  globo: g,
}));`,
  },
  "mosaico": {
    ficha: "teselas",
    codigo: `import {mosaico} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";
import {pct} from "./components/formato.js";
import {nombreEntidad} from "./components/geografia.js";

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su dato; no hace falta geojson: el acomodo es la rejilla
// del país. Las entidades que faltan salen como Sin dato.
const filas = [
  {cve: "07", entidad: "Chiapas", num: 1900000, den: 4600000},
  {cve: "09", entidad: "Ciudad de México", num: 1250000, den: 8600000},
  {cve: "14", entidad: "Jalisco", num: 2050000, den: 7800000},
  {cve: "15", entidad: "Estado de México", num: 3100000, den: 15200000},
  {cve: "19", entidad: "Nuevo León", num: 980000, den: 5400000},
  {cve: "20", entidad: "Oaxaca", num: 2150000, den: 3800000},
  {cve: "31", entidad: "Yucatán", num: 1020000, den: 2100000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));

const g = globo({
  grupo: (d) => d.entidad ?? nombreEntidad(d.cve),
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(mosaico(new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  valor: (d) => d.pct,
  escala: rampaTema([0, 80]), // la misma escala FIJA del mapa
  cifra: (x) => pct(x, 0), // cifra dentro del cuadro
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 20, 40, 60, 80],
  formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)),
  globo: g,
}));`,
  },
  "picos": {
    ficha: "agujas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {picos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: un pico por municipio, en su
// centro [longitud, latitud], con personas que cumplen y población.
const municipios = [
  {nombre: "Iztapalapa", lon: -99.06, lat: 19.36, num: 210000, den: 1835000},
  {nombre: "Ecatepec", lon: -99.03, lat: 19.60, num: 180000, den: 1645000},
  {nombre: "Guadalajara", lon: -103.35, lat: 20.67, num: 150000, den: 1385000},
  {nombre: "Monterrey", lon: -100.31, lat: 25.67, num: 98000, den: 1142000},
  {nombre: "Puebla", lon: -98.20, lat: 19.04, num: 120000, den: 1692000},
  {nombre: "Mérida", lon: -89.62, lat: 20.97, num: 140000, den: 995000},
  {nombre: "Tijuana", lon: -117.02, lat: 32.52, num: 60000, den: 1922000},
  {nombre: "León", lon: -101.68, lat: 21.12, num: 70000, den: 1721000},
  {nombre: "Oaxaca de Juárez", lon: -96.72, lat: 17.06, num: 45000, den: 270000},
  {nombre: "San Cristóbal de las Casas", lon: -92.64, lat: 16.74, num: 110000, den: 215000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));

// El pico mide personas; el globo da además el porcentaje.
const g = globo({
  grupo: (d) => d.nombre,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(picos(geo, municipios, {
  ancho: Math.min(width, 980),
  posicion: (d) => [d.lon, d.lat],
  valor: (d) => d.num, // la ALTURA es el conteo
  nombre: (d) => d.nombre,
  tope: 220000, // conteo FIJO de la altura máxima
  globo: g,
}));`,
  },
  "mapa-categorias": {
    ficha: "mapa-categorias",
    codigo: `import {mapaPlano, leyendaItems} from "./components/formas/index.js";
import {conLeyenda} from "./components/formas/comun.js";
import {globo} from "./components/globo.js";
import {significado, sentido, P} from "./components/paleta.js";
import {ISO_A_CVE, nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: porcentaje en dos años y su error
// estándar. La clase sale de sentido(): solo es baja o sube si el cambio
// supera el margen de error combinado.
const filas = [
  {cve: "07", antes: 48.0, despues: 41.3, eeA: 1.2, eeB: 1.1},
  {cve: "09", antes: 13.9, despues: 14.5, eeA: 0.8, eeB: 0.8},
  {cve: "14", antes: 20.4, despues: 26.3, eeA: 1.0, eeB: 1.0},
  {cve: "19", antes: 25.0, despues: 18.1, eeA: 1.1, eeB: 0.9},
  {cve: "20", antes: 50.2, despues: 56.6, eeA: 1.4, eeB: 1.3},
  {cve: "31", antes: 49.0, despues: 48.6, eeA: 1.3, eeB: 1.3},
].map((d) => ({...d, entidad: nombreEntidad(d.cve), cambio: d.despues - d.antes, s: sentido(d.antes, d.despues, {eeA: d.eeA, eeB: d.eeB})}));
const porCve = new Map(filas.map((d) => [d.cve, d]));

const SIG = significado({baja: "Baja el porcentaje", sube: "Sube el porcentaje", gris: "Sin cambio claro"});
const g = globo({
  // Una entidad sin dato llega como {f, _sinDato}: su nombre sale del polígono.
  marca: (d) => d.entidad ?? (d.f ? nombreEntidad(ISO_A_CVE.get(d.f.properties.id)) : ""),
  grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null),
  color: (d) => (d.s ? SIG.color(d.s) : null),
  valor: (d) => d.cambio ?? null,
  formato: "puntos",
});

const mapa = mapaPlano(geo, {
  ancho: Math.min(width, 980),
  dato: (f) => porCve.get(ISO_A_CVE.get(f.properties.id)) ?? null,
  color: (d) => (d ? SIG.color(d.s) : P.sinDato),
  globo: g,
});
const leyenda = leyendaItems([...SIG.leyenda("cuadro"), {tipo: "cuadro", color: P.sinDato, texto: "Sin dato en alguno de los dos años"}]);

display(conLeyenda(leyenda, mapa));`,
  },
  "dorling": {
    ficha: "dorling",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {dorling} from "./components/formas/dorling.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";
import {nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas que cumplen (num) y
// población (den) por entidad. Las que faltan van como círculo Sin dato.
const filas = [
  {cve: "07", entidad: "Chiapas", num: 1900000, den: 4600000},
  {cve: "09", entidad: "Ciudad de México", num: 1250000, den: 8600000},
  {cve: "14", entidad: "Jalisco", num: 2050000, den: 7800000},
  {cve: "15", entidad: "Estado de México", num: 3100000, den: 15200000},
  {cve: "19", entidad: "Nuevo León", num: 980000, den: 5400000},
  {cve: "20", entidad: "Oaxaca", num: 2150000, den: 3800000},
  {cve: "31", entidad: "Yucatán", num: 1020000, den: 2100000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));

const g = globo({
  grupo: (d) => d.entidad ?? nombreEntidad(d.cve),
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(dorling(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  peso: (d) => d.den, // ÁREA: la población
  valor: (d) => d.pct, // COLOR: el porcentaje
  escala: rampaTema([0, 80]), // dominio FIJO
  topePeso: 16000000, // población FIJA del círculo mayor
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 20, 40, 60, 80],
  formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)),
  globo: g,
}));`,
  },
  "flechas-cambio": {
    ficha: "flechas-cambio",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-territorio.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {flechasCambio} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido} from "./components/paleta.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: porcentaje en dos cortes por
// municipio, en su centro [longitud, latitud], y casos en la muestra.
const municipios = [
  {nombre: "Iztapalapa", lon: -99.06, lat: 19.36, antes: 12.1, despues: 10.4, casos: 820},
  {nombre: "Ecatepec", lon: -99.03, lat: 19.60, antes: 10.2, despues: 11.0, casos: 640},
  {nombre: "Guadalajara", lon: -103.35, lat: 20.67, antes: 9.8, despues: 10.8, casos: 590},
  {nombre: "Monterrey", lon: -100.31, lat: 25.67, antes: 9.5, despues: 8.6, casos: 510},
  {nombre: "Puebla", lon: -98.20, lat: 19.04, antes: 8.2, despues: 7.1, casos: 470},
  {nombre: "Mérida", lon: -89.62, lat: 20.97, antes: 16.9, despues: 14.1, casos: 380},
  {nombre: "Tijuana", lon: -117.02, lat: 32.52, antes: 2.5, despues: 3.1, casos: 450},
  {nombre: "Oaxaca de Juárez", lon: -96.72, lat: 17.06, antes: 18.0, despues: 16.7, casos: 160},
  {nombre: "San Cristóbal de las Casas", lon: -92.64, lat: 16.74, antes: 47.3, despues: 51.2, casos: 140},
  {nombre: "Santa María Tlahuitoltepec", lon: -96.06, lat: 17.10, antes: 88.0, despues: 85.1, casos: 12},
].map((d) => ({...d, cambio: d.despues - d.antes, s: sentido(d.antes, d.despues)}));

const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const g = globo({
  marca: (d) => d.nombre,
  grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null),
  color: (d) => (d.s ? SIG.color(d.s) : null),
  valor: (d) => d.cambio,
  formato: "puntos",
  precision: (d) => ({casos: d.casos}), // avisa si hay pocos casos
});

display(flechasCambio(geo, municipios, {
  ancho: Math.min(width, 980),
  posicion: (d) => [d.lon, d.lat],
  cambio: (d) => d.cambio,
  signo: (d) => d.s,
  sig: SIG,
  limite: 8, // cambio FIJO de la flecha más larga, en puntos
  nombre: (d) => d.nombre,
  pocos: (d) => d.casos < 30, // sin flecha: punto gris
  titulo: "Cambio del porcentaje entre 2015 y 2020, en puntos",
  rotuloPocos: "Menos de 30 casos: sin flecha",
  globo: g,
}));`,
  },
  "densidad": {
    ficha: "densidad",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {densidad} from "./components/formas/densidad.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas que cumplen (num) y
// población (den) por entidad. Las que faltan van en gris de Sin dato.
const filas = [
  {cve: "07", entidad: "Chiapas", num: 1900000, den: 4600000},
  {cve: "09", entidad: "Ciudad de México", num: 1250000, den: 8600000},
  {cve: "14", entidad: "Jalisco", num: 2050000, den: 7800000},
  {cve: "15", entidad: "Estado de México", num: 3100000, den: 15200000},
  {cve: "19", entidad: "Nuevo León", num: 980000, den: 5400000},
  {cve: "20", entidad: "Oaxaca", num: 2150000, den: 3800000},
  {cve: "31", entidad: "Yucatán", num: 1020000, den: 2100000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));

// El globo es de la entidad bajo el puntero, no de un punto.
const g = globo({
  grupo: (d) => d.entidad ?? nombreEntidad(d.cve),
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

// Cada punto vale un número redondo de personas, elegido solo.
display(densidad(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  cumplen: (d) => d.num,
  total: (d) => d.den,
  rotulos: {cumplen: "Cumple la condición", resto: "No la cumple"},
  globo: g,
}));`,
  },
  "mosaico-burbujas": {
    ficha: "mosaico-burbujas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {mosaicoBurbujas} from "./components/formas/mosaico-burbujas.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";
import {nombreEntidad} from "./components/geografia.js";

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su dato; el acomodo es la rejilla del país, sin geojson.
const filas = [
  {cve: "07", entidad: "Chiapas", num: 1900000, den: 4600000},
  {cve: "09", entidad: "Ciudad de México", num: 1250000, den: 8600000},
  {cve: "14", entidad: "Jalisco", num: 2050000, den: 7800000},
  {cve: "15", entidad: "Estado de México", num: 3100000, den: 15200000},
  {cve: "19", entidad: "Nuevo León", num: 980000, den: 5400000},
  {cve: "20", entidad: "Oaxaca", num: 2150000, den: 3800000},
  {cve: "31", entidad: "Yucatán", num: 1020000, den: 2100000},
].map((d) => ({...d, pct: (100 * d.num) / d.den}));

const g = globo({
  grupo: (d) => d.entidad ?? nombreEntidad(d.cve),
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.den,
  unidad: "habitantes",
});

display(mosaicoBurbujas(new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  conteo: (d) => d.num, // ÁREA: personas que cumplen
  tasa: (d) => d.pct, // COLOR: el porcentaje
  escala: rampaTema([0, 80]), // dominio FIJO
  tope: 3500000, // conteo FIJO del círculo mayor
  tituloLeyenda: "Porcentaje",
  marcasLeyenda: [0, 20, 40, 60, 80],
  formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)),
  globo: g,
}));`,
  },
  "semitonos": {
    ficha: "semitonos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-territorio.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {semitonos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {entero} from "./components/formato.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: centros [longitud, latitud] con
// las personas que viven en una zona y su superficie en km². Con la
// superficie, cada punto mide densidad; los hexágonos sin centro propio
// toman la de sus vecinos.
const zonas = [
  {lugar: "Ciudad de México", lon: -99.13, lat: 19.43, personas: 9200000, area: 1495},
  {lugar: "Monterrey", lon: -100.31, lat: 25.67, personas: 5300000, area: 7000},
  {lugar: "Guadalajara", lon: -103.35, lat: 20.67, personas: 5200000, area: 3300},
  {lugar: "Puebla", lon: -98.20, lat: 19.04, personas: 3200000, area: 2400},
  {lugar: "Tijuana", lon: -117.02, lat: 32.52, personas: 2200000, area: 4500},
  {lugar: "Mérida", lon: -89.62, lat: 20.97, personas: 1300000, area: 4000},
  {lugar: "Sierra Tarahumara", lon: -107.0, lat: 28.0, personas: 400000, area: 120000},
  {lugar: "Desierto de Sonora", lon: -112.0, lat: 30.0, personas: 300000, area: 100000},
  {lugar: "Baja California Sur", lon: -111.5, lat: 25.5, personas: 400000, area: 70000},
  {lugar: "Coahuila", lon: -102.0, lat: 27.0, personas: 1500000, area: 140000},
  {lugar: "Tamaulipas", lon: -98.5, lat: 24.5, personas: 2500000, area: 80000},
  {lugar: "Durango", lon: -104.66, lat: 24.02, personas: 700000, area: 60000},
  {lugar: "Sinaloa", lon: -107.4, lat: 24.8, personas: 3000000, area: 57000},
  {lugar: "Altiplano", lon: -101.5, lat: 22.8, personas: 2000000, area: 70000},
  {lugar: "Michoacán", lon: -101.7, lat: 19.5, personas: 4500000, area: 58000},
  {lugar: "Guerrero", lon: -99.5, lat: 17.5, personas: 3500000, area: 63000},
  {lugar: "Oaxaca", lon: -96.72, lat: 17.06, personas: 1500000, area: 60000},
  {lugar: "Veracruz", lon: -96.13, lat: 19.17, personas: 3000000, area: 40000},
  {lugar: "Chiapas", lon: -92.64, lat: 16.5, personas: 2500000, area: 50000},
  {lugar: "Campeche", lon: -90.5, lat: 19.0, personas: 900000, area: 57000},
];

const porKm2 = (x) => entero(x) + " por km²";
// El globo es del hexágono: v es su densidad y cantidad, sus personas.
const g = globo({
  grupo: (h) => h.nombre,
  color: () => P.tonoTexto,
  valor: (h) => h.v,
  formato: porKm2,
  personas: (h) => h.cantidad,
});

display(semitonos(geo, zonas, {
  ancho: Math.min(width, 980),
  posicion: (d) => [d.lon, d.lat],
  valor: (d) => d.personas,
  area: (d) => d.area, // con área, la magnitud es densidad
  tope: 300, // densidad FIJA del punto más grande
  nombre: (d) => d.lugar,
  formato: porKm2,
  formatoLeyenda: entero,
  tituloLeyenda: "Personas por km²",
  marcasLeyenda: [10, 50, 150, 300],
  globo: g,
}));`,
  },
  "silueta": {
    ficha: "silueta-puntos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-territorio.css">
import {siluetaPuntos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {entero, pct} from "./components/formato.js";

// La silueta es el contorno del país (también sirve el de una región).
const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas en cada situación entre
// dos años. El orden de la lista es el orden de las franjas.
const SITUACIONES = ["Cumple en los dos años", "Empezó a cumplir", "Dejó de cumplir", "No cumple en ninguno"];
const datos = [
  {situacion: "Cumple en los dos años", personas: 21400000},
  {situacion: "Empezó a cumplir", personas: 6300000},
  {situacion: "Dejó de cumplir", personas: 4100000},
  {situacion: "No cumple en ninguno", personas: 52700000},
];
const total = datos.reduce((s, d) => s + d.personas, 0);

// Baja y sube con el significado del capítulo. Quien cumple en los dos años va en gris
// oscuro (la serie azul se confundiría con P.sube) y quien no cumple, en gris claro.
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const colorSit = (s) => (s === "Dejó de cumplir" ? SIG.color("baja") : s === "Empezó a cumplir" ? SIG.color("sube") : s === "Cumple en los dos años" ? P.tinta3 : P.contexto);
const g = globo({
  grupo: (d) => d.situacion,
  color: (d) => colorSit(d.situacion),
  valor: (d) => (100 * d.personas) / total,
  formato: "pct",
  personas: (d) => d.personas,
  universo: total,
  unidad: "habitantes",
});

// Cada punto vale un número redondo de personas, elegido solo.
display(siluetaPuntos(geo, datos, {
  ancho: Math.min(width, 980),
  categoria: (d) => d.situacion,
  valor: (d) => d.personas,
  color: (d) => colorSit(d.situacion),
  orden: SITUACIONES,
  cifra: (d, t) => entero(d.personas) + " · " + pct((100 * d.personas) / t),
  globo: g,
}));`,
  },
  "subgrupo-mapa": {
    ficha: null,
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gC.css">
import {mapaIndicador, ENTIDAD, NIVEL} from "./components/vista-mapa.js";
// Estilo de la leyenda: <link rel="stylesheet" href="./formas-gC.css"> en el Markdown de la página.

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: por entidad, la celda del
// subgrupo elegido (trabaja todos los días) y la de referencia (ninguno de
// los subgrupos). Porcentaje, error estándar en puntos, población y casos.
const celda = (pct, ee, den, casos) => ({pct, ee, num: Math.round((den * pct) / 100), den, casos});
const valores = new Map([
  ["07", celda(31.2, 2.1, 950000, 140)],
  ["09", celda(8.4, 0.9, 2100000, 380)],
  ["14", celda(14.8, 1.2, 1700000, 260)],
  ["19", celda(11.3, 1.1, 1300000, 210)],
  ["20", celda(37.5, 2.6, 780000, 120)],
  ["31", celda(22.0, 4.8, 450000, 24)], // menos de 30 casos: va con trama
]);
const referencia = new Map([
  ["07", celda(48.0, 1.8, 2100000, 410)],
  ["09", celda(21.5, 1.0, 3900000, 690)],
  ["14", celda(30.2, 1.3, 3500000, 520)],
  ["19", celda(26.4, 1.2, 2500000, 430)],
  ["20", celda(55.1, 2.0, 1700000, 300)],
  ["31", celda(41.7, 2.4, 950000, 150)],
]);

// Pinta cada entidad en uno de cinco rangos FIJOS, los de
// RANGOS.indicador_muestra en vista-mapa.js. Con pinta: BRECHA pinta la
// diferencia en puntos contra la referencia.
const mapa = mapaIndicador({
  nivel: ENTIDAD,
  geoEnt: geo,
  valores,
  referencia,
  pinta: NIVEL,
  indicador: "indicador_muestra",
  ancho: Math.min(width, 980),
  grupo: "Trabaja todos los días",
  referenciaTexto: "Ninguna de las tres",
  unidad: "personas que trabajan todos los días",
});

display(mapa.cuerpo);`,
  },
  "bivariado": {
    ficha: "bivariado",
    codigo: `import {bivariado} from "./components/formas/bivariado.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {numero} from "./components/formato.js";
import {nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: por entidad, porcentaje de
// hogares con internet y escolaridad promedio en años.
const filas = [
  {cve: "07", entidad: "Chiapas", internet: 38.5, escolaridad: 7.8, hogares: 1400000},
  {cve: "09", entidad: "Ciudad de México", internet: 82.1, escolaridad: 11.5, hogares: 2800000},
  {cve: "12", entidad: "Guerrero", internet: 45.0, escolaridad: 8.4, hogares: 990000},
  {cve: "14", entidad: "Jalisco", internet: 71.3, escolaridad: 10.0, hogares: 2400000},
  {cve: "19", entidad: "Nuevo León", internet: 78.6, escolaridad: 10.9, hogares: 1700000},
  {cve: "20", entidad: "Oaxaca", internet: 40.2, escolaridad: 8.1, hogares: 1200000},
  {cve: "21", entidad: "Puebla", internet: 58.7, escolaridad: 9.1, hogares: 1800000},
  {cve: "26", entidad: "Sonora", internet: 74.0, escolaridad: 10.4, hogares: 950000},
  {cve: "31", entidad: "Yucatán", internet: 66.9, escolaridad: 9.6, hogares: 700000},
].map((d) => ({...d, hogaresInternet: Math.round((d.hogares * d.internet) / 100)}));

const g = globo({
  marca: (d) => d.entidad ?? nombreEntidad(d.cve),
  grupo: (d) => (d.internet == null ? null : "Hogares con internet, escolaridad de " + numero(d.escolaridad, 1) + " años"),
  color: () => P.tonoTexto,
  valor: (d) => d.internet,
  formato: "pct",
  personas: (d) => d.hogaresInternet,
  universo: (d) => d.hogares,
  unidad: "hogares",
});

display(bivariado(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  a: (d) => d.internet,
  b: (d) => d.escolaridad,
  cortesA: [55, 70], // terciles FIJOS, medidos sobre toda la muestra
  cortesB: [9, 10],
  ejeA: "Internet",
  ejeB: "Escolaridad",
  unidadA: "% de hogares",
  unidadB: "años",
  formatoA: (x) => numero(x, 0),
  formatoB: (x) => numero(x, 1),
  globo: g,
}));`,
  },
  "circulos-anidados": {
    ficha: ["circulos-anidados","minimapa"],
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-c.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {circulosAnidados} from "./components/formas/circulos-anidados.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {ENTIDADES, nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: población de 5 años y más y
// personas con discapacidad, por entidad (clave de dos dígitos).
const filas = [
  {cve: "04", entidad: "Campeche", poblacion: 860000, parte: 47000},
  {cve: "07", entidad: "Chiapas", poblacion: 5000000, parte: 215000},
  {cve: "12", entidad: "Guerrero", poblacion: 3200000, parte: 190000},
  {cve: "20", entidad: "Oaxaca", poblacion: 3700000, parte: 235000},
  {cve: "23", entidad: "Quintana Roo", poblacion: 1700000, parte: 61000},
  {cve: "27", entidad: "Tabasco", poblacion: 2200000, parte: 118000},
  {cve: "30", entidad: "Veracruz", poblacion: 7500000, parte: 460000},
  {cve: "31", entidad: "Yucatán", poblacion: 2200000, parte: 139000},
];
const pctDe = (d) => (100 * d.parte) / d.poblacion;

const g = globo({
  marca: (d) => d.entidad ?? nombreEntidad(d.cve),
  grupo: "Con discapacidad",
  color: () => P.tonoTexto,
  valor: (d) => (d.parte == null ? null : pctDe(d)),
  formato: "pct",
  personas: (d) => d.parte,
  universo: (d) => d.poblacion,
  unidad: "habitantes",
});

// Con encuadre el mapa se acerca a esas claves y un minimapa dice qué parte
// del país se ve; null muestra todo el país.
const region = ENTIDADES.filter((e) => e.region === "Sur-Sureste").map((e) => e.cve);

display(circulosAnidados(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  modo: "parte", // "saldo" compara dos totales con a y b
  total: (d) => d.poblacion, // círculo exterior
  parte: (d) => d.parte, // círculo interior
  nombres: {total: "población de la entidad", parte: "personas con discapacidad"},
  tope: 16000000, // valor FIJO del círculo mayor
  anclas: [16000000, 4000000, 1000000],
  encuadre: region,
  textoRegion: "la región Sur-Sureste",
  globo: g,
}));`,
  },
  "circulo-barra": {
    ficha: "circulo-barra",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-c.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {circuloBarra} from "./components/formas/circulo-barra.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {ISO_A_CVE, POR_CVE, nombreEntidad} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas con discapacidad y
// población de 5 años y más, por entidad (clave de dos dígitos).
const filas = [
  {cve: "07", entidad: "Chiapas", discapacidad: 215000, poblacion: 5000000},
  {cve: "09", entidad: "Ciudad de México", discapacidad: 520000, poblacion: 8600000},
  {cve: "14", entidad: "Jalisco", discapacidad: 430000, poblacion: 7800000},
  {cve: "15", entidad: "Estado de México", discapacidad: 656000, poblacion: 15200000},
  {cve: "19", entidad: "Nuevo León", discapacidad: 250000, poblacion: 5400000},
  {cve: "20", entidad: "Oaxaca", discapacidad: 235000, poblacion: 3700000},
  {cve: "21", entidad: "Puebla", discapacidad: 340000, poblacion: 6100000},
  {cve: "30", entidad: "Veracruz", discapacidad: 460000, poblacion: 7500000},
];
const pctDe = (d) => (d.discapacidad == null ? null : (100 * d.discapacidad) / d.poblacion);

const g = globo({
  marca: (d) => d.entidad ?? nombreEntidad(d.cve),
  grupo: "Con discapacidad",
  color: () => P.tonoTexto,
  valor: pctDe,
  formato: "pct",
  personas: (d) => d.discapacidad,
  universo: (d) => d.poblacion,
  unidad: "habitantes",
});

display(circuloBarra(geo, new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  magnitud: (d) => d.discapacidad, // ÁREA del círculo
  tasa: pctDe, // ALTURA de la barra
  tope: 700000, // magnitud FIJA del círculo mayor
  anclas: [700000, 175000, 35000],
  dominioTasa: [0, 8], // FIJO
  marcasTasa: [0, 2, 4, 6, 8],
  n: 5, // solo las 5 con más personas llevan círculo y barra
  zona: (f) => POR_CVE.get(ISO_A_CVE.get(f.properties.id))?.region === "Centro", // región sombreada
  textoZona: "Región Centro",
  nombres: {magnitud: "personas con discapacidad", tasa: "% con discapacidad"},
  globo: g,
}));`,
  },
  "globo-terraqueo": {
    ficha: "globo-terraqueo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-h.css">
import {globoTerraqueo} from "./components/formas/globo-terraqueo.js";
import {leyendaContinua} from "./components/formas/comun.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";
import {entero} from "./components/formato.js";

// Países de world-atlas 110m (licencia ISC), con iso3 en cada uno.
const mundo = await FileAttachment("./data/muestra/mundo.json").json();

// Datos inventados, solo para el ejemplo: un Map del iso3 al dato de cada
// país participante. Los que no están van en el fondo, sin color.
const valores = new Map([
  ["MEX", {nombre: "México", puntaje: 395}],
  ["USA", {nombre: "Estados Unidos", puntaje: 465}],
  ["CAN", {nombre: "Canadá", puntaje: 497}],
  ["GTM", {nombre: "Guatemala", puntaje: 344}],
  ["COL", {nombre: "Colombia", puntaje: 383}],
  ["PER", {nombre: "Perú", puntaje: 391}],
  ["BRA", {nombre: "Brasil", puntaje: 379}],
  ["CHL", {nombre: "Chile", puntaje: 412}],
  ["ARG", {nombre: "Argentina", puntaje: 378}],
  ["URY", {nombre: "Uruguay", puntaje: 409}],
  ["ESP", {nombre: "España", puntaje: 473}],
  ["PRT", {nombre: "Portugal", puntaje: 472}],
]);

const escala = rampaTema([330, 580]); // dominio FIJO
const g = globo({
  grupo: (d) => d.nombre,
  color: () => P.tonoTexto,
  valor: (d) => d.puntaje,
  formato: (x) => entero(x) + " puntos",
});

display(globoTerraqueo(mundo, valores, {
  ancho: Math.min(width, 980),
  centro: [-82, 6], // cara que se mira: [longitud, latitud]
  textoCentro: "América",
  tieneDato: (d) => d?.puntaje != null,
  color: (d) => escala(d.puntaje),
  destacar: (d) => d.iso3 === "MEX", // rótulo en tinta con su cifra
  rotuloDestacado: (d) => d.nombre + " " + entero(d.puntaje),
  nombre: (d) => d.nombre,
  leyenda: leyendaContinua(escala, {titulo: "Puntaje promedio en matemáticas", formato: entero, marcas: [350, 400, 450, 500, 550], ancho: 280, sinDato: false}),
  etiqueta: "Puntaje promedio en matemáticas por país. Destacado: México.",
  globo: g,
}));`,
  },
  "casas-mosaico": {
    ficha: "casas-mosaico",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-o.css">
import {casasMosaico} from "./components/formas/casas-mosaico.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo. Un Map de la clave de entidad
// (dos dígitos) a su dato: viviendas y porcentaje de viviendas con cada
// rasgo. Las entidades que faltan salen como Sin dato.
const filas = [
  {cve: "07", entidad: "Chiapas", viviendas: 1400000, drenaje: 89.1, internet: 25.8, agua: 85.0, piso: 9.6, hacinamiento: 38.2},
  {cve: "09", entidad: "Ciudad de México", viviendas: 2800000, drenaje: 99.5, internet: 79.6, agua: 98.9, piso: 0.4, hacinamiento: 14.1},
  {cve: "14", entidad: "Jalisco", viviendas: 2400000, drenaje: 98.6, internet: 62.3, agua: 96.4, piso: 1.3, hacinamiento: 17.5},
  {cve: "19", entidad: "Nuevo León", viviendas: 1700000, drenaje: 98.9, internet: 70.4, agua: 98.1, piso: 0.8, hacinamiento: 15.2},
  {cve: "20", entidad: "Oaxaca", viviendas: 1200000, drenaje: 82.4, internet: 26.7, agua: 79.5, piso: 10.2, hacinamiento: 33.6},
  {cve: "31", entidad: "Yucatán", viviendas: 700000, drenaje: 92.0, internet: 51.0, agua: 97.6, piso: 1.5, hacinamiento: 27.4},
];

// Cada parte de la casa se llena con un porcentaje (vacía 0 %, llena 100 %).
const RASGOS = {
  techo: {texto: "Drenaje", valor: (d) => d.drenaje},
  ventanas: {texto: "Internet", valor: (d) => d.internet},
  puerta: {texto: "Agua entubada", valor: (d) => d.agua},
  piso: {texto: "Piso de tierra", valor: (d) => d.piso},
  fondo: {texto: "Hacinamiento", valor: (d) => d.hacinamiento},
};
// Un globo por parte de la casa.
const globos = Object.fromEntries(Object.entries(RASGOS).map(([parte, x]) => [parte, globo({
  marca: (d) => d.entidad,
  grupo: x.texto,
  color: () => (parte === "piso" || parte === "fondo" ? P.tinta2 : P.tonoTexto),
  valor: x.valor,
  formato: "pct",
  personas: (d) => Math.round((d.viviendas * x.valor(d)) / 100),
  universo: (d) => d.viviendas,
  unidad: "viviendas",
})]));

display(casasMosaico(new Map(filas.map((d) => [d.cve, d])), {
  ancho: Math.min(width, 980),
  rasgos: RASGOS,
  cortes: [10, 20, 30], // rangos FIJOS del fondo
  globos,
}));`,
  },
  "capas-translucidas": {
    ficha: "capas-translucidas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-o.css">
import {capasTranslucidas} from "./components/formas/capas-translucidas.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {ENTIDADES} from "./components/geografia.js";

const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: el territorio de cada lengua es
// una lista de claves de entidad (dos dígitos).
const capas = [
  {id: "maya", nombre: "Maya", claves: ["04", "23", "31"]},
  {id: "nahuatl", nombre: "Náhuatl", claves: ["09", "12", "13", "15", "21", "24", "30"]},
  {id: "tseltal", nombre: "Tseltal", claves: ["04", "07", "23"]},
  {id: "tsotsil", nombre: "Tsotsil", claves: ["07"]},
  {id: "mixteco", nombre: "Mixteco", claves: ["02", "09", "12", "15", "20", "21"]},
  {id: "zapoteco", nombre: "Zapoteco", claves: ["09", "15", "20", "30"]},
  {id: "otomi", nombre: "Otomí", claves: ["11", "13", "15", "22", "30"]},
  {id: "totonaco", nombre: "Totonaco", claves: ["21", "30"]},
  {id: "mazahua", nombre: "Mazahua", claves: ["15", "16"]},
  {id: "purepecha", nombre: "Purépecha", claves: ["14", "16"]},
  {id: "raramuri", nombre: "Rarámuri", claves: ["08"]},
  {id: "mayo", nombre: "Mayo", claves: ["25", "26"]},
];
// El dato de cada entidad para el globo; la forma le agrega _n (cuántas capas).
const unidades = new Map(ENTIDADES.map((e) => [e.cve, {entidad: e.nombre}]));

const g = globo({
  marca: (d) => d.entidad,
  grupo: "Lenguas con territorio aquí",
  color: () => P.tonoTexto,
  valor: (d) => d._n,
  formato: (n) => (n === 0 ? "Ninguna lengua" : n === 1 ? "1 lengua" : n + " lenguas"),
  ee: false,
});

display(capasTranslucidas(geo, capas, {
  ancho: Math.min(width, 980),
  alfa: 0.12, // opacidad FIJA de cada capa
  unidades,
  encima: new Set(["07", "20", "23", "31"]), // contorno de otra condición
  textoEncima: "Más de 20 % de la población habla una lengua indígena",
  uno: "lengua",
  varios: "lenguas",
  globo: g,
}));`,
  },
};
