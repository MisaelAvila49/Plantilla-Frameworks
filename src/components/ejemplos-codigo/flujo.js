// src/components/ejemplos-codigo/flujo.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/flujo.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "barra-mapa": {
    ficha: "barra-mapa",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-territorio.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {barraMapa} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";

// La geografía de las entidades vive en la Plantilla.
const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas que salieron de Guerrero
// (clave 12), por entidad de llegada (clave de dos dígitos) y motivo.
const MOTIVOS = ["Trabajo", "Familia", "Otros motivos"];
const llegadas = {
  "15": [22000, 12000, 4000], "09": [18000, 9000, 3000], "17": [9000, 6000, 1500], "02": [7000, 1200, 600],
  "23": [8000, 1500, 700], "14": [6000, 2000, 800], "21": [5000, 3500, 900], "19": [4000, 900, 400],
};
const flujos = Object.entries(llegadas).flatMap(([destino, v]) => MOTIVOS.map((motivo, i) => ({origen: "12", destino, motivo, personas: v[i]})));

// P.baja: personas que salen. La categoría destacada va en color.
const SIG = significado({baja: "personas que salen", sube: "personas que llegan"});
const tono = SIG.color("baja");
const destacada = "Trabajo";
const g = globo({
  marca: (d) => d.origen + " → " + d.destino,
  grupo: (d) => d.categoria,
  color: (d) => (d.categoria === destacada ? tono : P.tinta2),
  valor: (d) => 100 * d.valor / d.total,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.total, unidad: "personas que salieron",
});
const gBarra = globo({
  grupo: (d) => d.categoria,
  color: (d) => (d.destacada ? tono : P.tinta2),
  valor: (d) => 100 * d.valor / d.total,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.total, unidad: "personas que salieron",
});

display(barraMapa(geo, flujos, {
  ancho: width,
  origen: (d) => d.origen,
  destino: (d) => d.destino,
  categoria: (d) => d.motivo,
  valor: (d) => d.personas,
  foco: "12", // el lugar de salida
  categorias: MOTIVOS, // orden fijo de los tramos
  destacada,
  maximo: 8, // destinos con cinta propia
  color: tono,
  globo: g, // de cada cinta
  globoBarra: gBarra, // de cada tramo de la barra
}));`,
  },
  "flechas": {
    ficha: "flechas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {flechas} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {nombreEntidad} from "./components/geografia.js";

// La geografía de las entidades vive en la Plantilla.
const geo = await FileAttachment("./data/muestra/entidades.geojson").json();

// Datos inventados, solo para el ejemplo: personas que cambiaron de entidad,
// una fila por par de claves de dos dígitos.
const flujos = [
  {origen: "09", destino: "15", personas: 82000}, {origen: "15", destino: "09", personas: 41000},
  {origen: "12", destino: "15", personas: 38000}, {origen: "30", destino: "28", personas: 30000},
  {origen: "09", destino: "22", personas: 27000}, {origen: "20", destino: "02", personas: 22000},
  {origen: "14", destino: "02", personas: 18000}, {origen: "07", destino: "23", personas: 26000},
  {origen: "30", destino: "19", personas: 20000}, {origen: "21", destino: "09", personas: 16000},
];
// Todas las personas que salieron de cada entidad, a cualquier destino.
const salidas = new Map([["09", 310000], ["15", 260000], ["12", 95000], ["30", 180000], ["20", 90000], ["14", 150000], ["07", 85000], ["21", 110000]]);

const g = globo({
  grupo: (d) => nombreEntidad(d.origen) + " → " + nombreEntidad(d.destino),
  color: () => P.tonoTexto,
  valor: (d) => 100 * d.personas / salidas.get(d.origen),
  formato: "pct",
  personas: (d) => d.personas, universo: (d) => salidas.get(d.origen), unidad: "personas que salieron",
});

display(flechas(geo, flujos, {
  ancho: width,
  origen: (d) => d.origen,
  destino: (d) => d.destino,
  valor: (d) => d.personas,
  maximo: 10, // flechas en color
  tope: 90000, // personas del ancho máximo, FIJO
  globo: g,
}));`,
  },
  "cortes": {
    ficha: "apiladas-flujo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {apiladasFlujo} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas por motivo en tres cortes
// independientes (no siguen a las mismas personas).
const MOTIVOS = ["Trabajo", "Familia", "Estudios", "Otros motivos"];
const personas = {2010: [410000, 300000, 90000, 120000], 2015: [380000, 340000, 110000, 130000], 2020: [330000, 390000, 120000, 160000]};
const filas = Object.entries(personas).flatMap(([corte, v]) => MOTIVOS.map((motivo, i) => ({corte: +corte, motivo, personas: v[i]})));

// Tres tonos de identidad; el cuarto motivo va en gris.
const color = categorias(MOTIVOS);
const tinta = (m) => (m === "Otros motivos" ? P.tinta2 : color(m));
const g = globo({
  marca: (d) => d.motivo,
  grupo: (d) => d.corte,
  color: (d) => tinta(d.motivo),
  valor: (d) => d.parte,
  formato: "pct",
  personas: (d) => d.personas, universo: (d) => d.total, unidad: "personas del corte",
});
const gCinta = globo({
  marca: (d) => d.categoria,
  grupo: (d) => d.de.corte + " a " + d.a.corte,
  color: (d) => tinta(d.categoria),
  valor: (d) => d.cambio,
  formato: "puntos",
});

display(apiladasFlujo(filas, {
  ancho: width,
  corte: (d) => d.corte,
  categoria: (d) => d.motivo,
  valor: (d) => d.personas,
  categorias: MOTIVOS, // orden fijo de izquierda a derecha
  color,
  rotuloResto: "Los demás motivos",
  globo: g, // de cada tramo
  globoCinta: gCinta, // de cada cinta entre cortes
}));`,
  },
  "aluvial": {
    ficha: "aluvial",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {aluvial} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas que cambiaron de entidad,
// una fila por par de salida y llegada.
const flujos = [
  {origen: "Ciudad de México", destino: "Estado de México", personas: 82000},
  {origen: "Ciudad de México", destino: "Querétaro", personas: 27000},
  {origen: "Ciudad de México", destino: "Puebla", personas: 15000},
  {origen: "Estado de México", destino: "Ciudad de México", personas: 41000},
  {origen: "Estado de México", destino: "Querétaro", personas: 12000},
  {origen: "Guerrero", destino: "Estado de México", personas: 38000},
  {origen: "Guerrero", destino: "Ciudad de México", personas: 14000},
  {origen: "Veracruz", destino: "Puebla", personas: 21000},
  {origen: "Veracruz", destino: "Estado de México", personas: 19000},
];

// Lo destacado conserva el color (P.baja: salen); lo demás pasa a gris.
const SIG = significado({baja: "personas que salen", sube: "personas que llegan"});
const tono = SIG.color("baja");
const destacada = "Ciudad de México";
const g = globo({
  grupo: (d) => d.origen + " → " + d.destino,
  color: (d) => (d.origen === destacada ? tono : P.tinta2),
  valor: (d) => 100 * d.valor / d.totalOrigen,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.totalOrigen, unidad: "personas que salieron",
});
const gNodo = globo({
  marca: (d) => d.nombre,
  grupo: (d) => (d.lado === "origen" ? "Salen" : "Llegan"),
  color: () => P.tinta2,
  valor: (d) => 100 * d.valor / d.total,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.total, unidad: "personas que cambiaron de entidad",
});

display(aluvial(flujos, {
  ancho: width,
  origen: (d) => d.origen,
  destino: (d) => d.destino,
  valor: (d) => d.personas,
  maximo: 8, // nodos con nombre por lado; el resto va en Otras
  destacar: {lado: "origen", nombre: destacada},
  color: tono,
  tituloOrigen: "Salen de",
  tituloDestino: "Llegan a",
  anotacion: (c) => "De cada 100 personas que salieron de " + c.origen + ", " + Math.round(100 * c.valor / c.totalOrigen) + " llegaron a " + c.destino + ".",
  globo: g, // de cada cinta
  globoNodo: gNodo, // de cada bloque
}));`,
  },
  "saldo": {
    ficha: "saldo",
    codigo: `import {saldo} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {entero, numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: personas que salen y que llegan a
// cada entidad en un año, y sus habitantes.
const filas = [
  {entidad: "Quintana Roo", salen: 40000, llegan: 95000, poblacion: 1860000},
  {entidad: "Querétaro", salen: 35000, llegan: 70000, poblacion: 2370000},
  {entidad: "Estado de México", salen: 120000, llegan: 135000, poblacion: 16990000},
  {entidad: "Ciudad de México", salen: 140000, llegan: 90000, poblacion: 9210000},
  {entidad: "Guerrero", salen: 60000, llegan: 25000, poblacion: 3540000},
  {entidad: "Veracruz", salen: 75000, llegan: 45000, poblacion: 8060000},
];

// P.baja: salen. P.sube: llegan.
const SIG = significado({baja: "personas que salen", sube: "personas que llegan"});
const conSigno = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + entero(Math.abs(x));
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => (d.sentido === "salen" ? "Salen" : "Llegan"),
  color: (d) => SIG.color(d.sentido === "salen" ? "baja" : "sube"),
  valor: (d) => 1000 * d[d.sentido] / d.poblacion,
  formato: (x) => numero(x, 1) + " por cada mil",
  personas: (d) => d[d.sentido], universo: (d) => d.poblacion, unidad: "habitantes",
});
const gSaldo = globo({
  marca: (d) => d.entidad,
  grupo: "Saldo, llegadas menos salidas",
  color: () => P.tinta,
  valor: (d) => d.llegan - d.salen,
  formato: (x) => conSigno(x) + " personas",
});

display(saldo(filas, {
  ancho: width,
  nombre: (d) => d.entidad,
  salen: (d) => d.salen,
  llegan: (d) => d.llegan,
  tope: 150000, // extremo FIJO del eje
  marcas: [-150000, -75000, 0, 75000, 150000],
  formatoEje: (v) => (v ? entero(Math.abs(v) / 1000) + " mil" : "0"),
  formato: conSigno,
  color: {salen: SIG.color("baja"), llegan: SIG.color("sube")},
  rotulos: {salen: "Salen de la entidad", llegan: "Llegan a la entidad", saldo: "Saldo: llegan menos salen", eje: "← salen · miles de personas · llegan →"},
  globo: g, // de cada barra
  globoSaldo: gSaldo, // del punto del saldo
}));`,
  },
  "sankey": {
    ficha: "sankey",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
import {sankey} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas que cambiaron de entidad,
// por región de salida y de llegada.
const REGIONES = ["Norte", "Centro", "Sur"];
const flujos = [
  {origen: "Norte", destino: "Norte", personas: 120000}, {origen: "Norte", destino: "Centro", personas: 40000}, {origen: "Norte", destino: "Sur", personas: 15000},
  {origen: "Centro", destino: "Norte", personas: 90000}, {origen: "Centro", destino: "Centro", personas: 210000}, {origen: "Centro", destino: "Sur", personas: 35000},
  {origen: "Sur", destino: "Norte", personas: 60000}, {origen: "Sur", destino: "Centro", personas: 80000}, {origen: "Sur", destino: "Sur", personas: 70000},
];

const color = categorias(REGIONES);
const g = globo({
  grupo: (d) => d.origen + " → " + d.destino,
  color: (d) => color(d.origen),
  valor: (d) => 100 * d.personas / d.totalOrigen,
  formato: "pct",
  personas: (d) => d.personas, universo: (d) => d.totalOrigen, unidad: "personas que salieron",
});
const gNodo = globo({
  marca: (d) => "Región " + d.categoria,
  grupo: (d) => d.etapa,
  color: (d) => color(d.categoria),
  valor: (d) => 100 * d.valor / d.total,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.total, unidad: "personas que cambiaron de región",
});

display(sankey(flujos, {
  ancho: width,
  origen: (d) => d.origen,
  destino: (d) => d.destino,
  valor: (d) => d.personas,
  etapas: ["Salen de", "Llegan a"],
  categorias: REGIONES, // orden de arriba a abajo
  color,
  globo: g, // de cada cinta
  globoNodo: gNodo, // de cada nodo
}));`,
  },
  "matriz": {
    ficha: "matriz",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {matriz, rampaRaiz} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas de la entidad del renglón
// a la de la columna. Lo que falta se lee como Sin dato.
const LUGARES = ["Ciudad de México", "Estado de México", "Hidalgo", "Morelos", "Puebla"];
const CORTO = {"Ciudad de México": "CDMX", "Estado de México": "Edomex", "Hidalgo": "Hgo.", "Morelos": "Mor.", "Puebla": "Pue."};
const personas = {
  "Ciudad de México": {"Estado de México": 82000, "Hidalgo": 12000, "Morelos": 9000, "Puebla": 15000},
  "Estado de México": {"Ciudad de México": 41000, "Hidalgo": 14000, "Morelos": 5000, "Puebla": 8000},
  "Hidalgo": {"Ciudad de México": 6000, "Estado de México": 11000, "Puebla": 2500},
  "Morelos": {"Ciudad de México": 4000, "Estado de México": 3000, "Puebla": 1800},
  "Puebla": {"Ciudad de México": 9000, "Estado de México": 10000, "Hidalgo": 1500, "Morelos": 2000},
};

// Rampa de una tinta en raíz cuadrada, con tope FIJO de 80 mil personas.
const escala = rampaRaiz(rampaTema([0, 1]), 80000);
const g = globo({
  grupo: (d) => d.origen + " → " + d.destino,
  color: () => P.tonoTexto,
  valor: (d) => 100 * d.valor / d.totalOrigen,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.totalOrigen, unidad: "personas que salieron",
});

display(matriz(LUGARES, {
  ancho: width,
  valor: (o, d) => personas[o][d] ?? null,
  nombre: (k) => k,
  corto: (k) => CORTO[k],
  escala,
  marcas: [0, 5000, 20000, 45000, 80000],
  destacar: "Ciudad de México", // contorno en su renglón y su columna
  globo: g,
}));`,
  },
  "arcos": {
    ficha: "arcos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {arcos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {personas} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: los lugares en un orden con
// sentido (de norte a sur) y una fila por flujo.
const LUGARES = ["Baja California", "Sonora", "Nuevo León", "Jalisco", "Querétaro", "Ciudad de México", "Puebla", "Oaxaca", "Chiapas"];
const flujos = [
  {o: "Oaxaca", d: "Baja California", valor: 30000}, {o: "Ciudad de México", d: "Querétaro", valor: 27000},
  {o: "Chiapas", d: "Nuevo León", valor: 18000}, {o: "Jalisco", d: "Baja California", valor: 16000},
  {o: "Puebla", d: "Ciudad de México", valor: 15000}, {o: "Ciudad de México", d: "Puebla", valor: 14000},
  {o: "Oaxaca", d: "Ciudad de México", valor: 12000}, {o: "Sonora", d: "Baja California", valor: 11000},
  {o: "Ciudad de México", d: "Jalisco", valor: 9000}, {o: "Chiapas", d: "Oaxaca", valor: 6000},
];
const salidas = d3.rollup(flujos, (v) => d3.sum(v, (f) => f.valor), (f) => f.o);

// Con un lugar elegido: sus salidas en P.baja y sus llegadas en P.sube.
const SIG = significado({baja: "personas que salen", sube: "personas que llegan"});
const foco = "Ciudad de México";
const g = globo({
  grupo: (d) => d.origen + " → " + d.destino,
  color: (d) => (d.o === foco ? SIG.color("baja") : d.d === foco ? SIG.color("sube") : P.tinta2),
  valor: (d) => 100 * d.valor / salidas.get(d.o),
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => salidas.get(d.o), unidad: "personas que salieron",
});
const gLugar = globo({
  grupo: (d) => d.nombre + " · salen y llegan",
  color: () => P.tonoTexto,
  valor: (d) => d.salen + d.llegan,
  formato: (x) => personas(x),
});

display(arcos(LUGARES, flujos, {
  ancho: width,
  nombre: (k) => k,
  foco,
  maximo: 20, // flujos dibujados
  tope: 30000, // personas del grosor máximo, FIJO
  globo: g, // de cada arco
  globoLugar: gLugar, // de cada punto de la fila
}));`,
  },
  "conjuntos": {
    ficha: "conjuntos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
import {conjuntos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias, P} from "./components/paleta.js";

// Las tres variables, cada una con sus categorías (valor en el dato, texto visible).
const DIMS = [
  {id: "edad", titulo: "Edad", categorias: [{valor: "menor", texto: "5 a 17 años"}, {valor: "mayor", texto: "18 años y más"}], de: (d) => d.edad},
  {id: "sexo", titulo: "Sexo", categorias: [{valor: "m", texto: "Mujeres"}, {valor: "h", texto: "Hombres"}], de: (d) => d.sexo},
  {id: "causa", titulo: "Causa", categorias: [{valor: "violencia", texto: "Por violencia"}, {valor: "otras", texto: "Por otra causa"}], de: (d) => d.causa},
];
// Datos inventados, solo para el ejemplo: una fila por combinación.
const filas = [
  ["menor", "m", "violencia", 9000], ["menor", "m", "otras", 61000], ["menor", "h", "violencia", 8000], ["menor", "h", "otras", 63000],
  ["mayor", "m", "violencia", 21000], ["mayor", "m", "otras", 240000], ["mayor", "h", "violencia", 17000], ["mayor", "h", "otras", 225000],
].map(([edad, sexo, causa, personas]) => ({edad, sexo, causa, personas}));

// El color de los listones sigue a la causa.
const color = categorias(["Por violencia", "Por otra causa"]);
const g = globo({
  grupo: (d) => d.combo.map((c) => c.texto).join(" · "),
  color: (d) => d.color,
  valor: (d) => 100 * d.valor / d.total,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.total, unidad: "personas que cambiaron de entidad",
});
const gNodo = globo({
  grupo: (d) => d.dim + ": " + d.texto,
  color: () => P.tinta2,
  valor: (d) => 100 * d.valor / d.total,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.total, unidad: "personas que cambiaron de entidad",
});

display(conjuntos(filas, {
  ancho: width,
  dimensiones: DIMS,
  valor: (d) => d.personas,
  colorPor: "causa", // id de la variable que da el color
  color,
  globo: g, // de cada listón
  globoNodo: gNodo, // de cada bloque
}));`,
  },
  "tabla-od": {
    ficha: "tabla-od",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {tablaOD, rampaRaiz} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {rampaTema, significado, P} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: personas de la entidad del renglón
// a la de la columna, entre cuatro entidades.
const LUGARES = ["Ciudad de México", "Estado de México", "Hidalgo", "Puebla"];
const CORTO = {"Ciudad de México": "CDMX", "Estado de México": "Edomex", "Hidalgo": "Hgo.", "Puebla": "Pue."};
const personas = {
  "Ciudad de México": {"Estado de México": 82000, "Hidalgo": 12000, "Puebla": 15000},
  "Estado de México": {"Ciudad de México": 41000, "Hidalgo": 14000, "Puebla": 8000},
  "Hidalgo": {"Ciudad de México": 6000, "Estado de México": 11000, "Puebla": 2500},
  "Puebla": {"Ciudad de México": 9000, "Estado de México": 10000, "Hidalgo": 1500},
};

// Rampa en raíz cuadrada con tope FIJO; totales en P.baja (salen) y P.sube (llegan).
const escala = rampaRaiz(rampaTema([0, 1]), 80000);
const SIG = significado({baja: "personas que salen", sube: "personas que llegan"});
const g = globo({
  grupo: (d) => d.origen + " → " + d.destino,
  color: () => P.tonoTexto,
  valor: (d) => 100 * d.valor / d.totalOrigen,
  formato: "pct",
  personas: (d) => d.valor, universo: (d) => d.totalOrigen, unidad: "personas que salieron",
});
const gTotal = globo({
  marca: (d) => d.lugar,
  grupo: (d) => (d.sentido === "salen" ? "Salen" : "Llegan"),
  color: (d) => SIG.color(d.sentido === "salen" ? "baja" : "sube"),
  valor: (d) => d.valor,
  formato: "conteo",
});

display(tablaOD(LUGARES, {
  ancho: width,
  valor: (o, d) => personas[o][d] ?? null,
  nombre: (k) => k,
  corto: (k) => CORTO[k],
  cifra: (v) => numero(v / 1000, 1), // miles de personas en la celda
  color: (v) => escala(v),
  escala,
  tituloLeyenda: "Personas",
  marcasLeyenda: escala.marcas([0, 5000, 20000, 45000, 80000]),
  formatoLeyenda: (t) => escala.formato(t),
  topeTotal: 150000, // largo FIJO de las barras de los totales
  formatoTotal: (x) => numero(x / 1000, 1),
  colorSalen: SIG.color("baja"),
  colorLlegan: SIG.color("sube"),
  globo: g, // de cada celda
  globoTotal: gTotal, // de cada total
}));`,
  },
  "red": {
    ficha: "red",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
// <link rel="stylesheet" href="./formas-flujo.css">
import {red} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {personas} from "./components/formato.js";

// Datos inventados, solo para el ejemplo. Nodos: un lugar con su movimiento
// (salen más llegan). Enlaces: personas entre dos lugares, en los dos sentidos.
const nodos = [
  {id: "09", nombre: "Ciudad de México", corto: "CDMX", tamano: 320000},
  {id: "15", nombre: "Estado de México", corto: "Edomex", tamano: 300000},
  {id: "22", nombre: "Querétaro", corto: "Qro.", tamano: 110000},
  {id: "21", nombre: "Puebla", corto: "Pue.", tamano: 120000},
  {id: "13", nombre: "Hidalgo", corto: "Hgo.", tamano: 90000},
  {id: "30", nombre: "Veracruz", corto: "Ver.", tamano: 150000},
  {id: "28", nombre: "Tamaulipas", corto: "Tamps.", tamano: 100000},
];
const enlaces = [
  {a: "09", b: "15", valor: 123000}, {a: "09", b: "22", valor: 34000}, {a: "09", b: "21", valor: 24000},
  {a: "09", b: "13", valor: 18000}, {a: "15", b: "13", valor: 25000}, {a: "15", b: "21", valor: 18000},
  {a: "30", b: "28", valor: 42000}, {a: "30", b: "21", valor: 21000}, {a: "30", b: "15", valor: 19000},
];

const g = globo({
  marca: (d) => d.nombre + " · salen y llegan",
  color: () => P.tonoTexto,
  valor: (d) => d.tamano,
  formato: (x) => personas(x),
});
const gEnlace = globo({
  grupo: (d) => d.nombreA + " y " + d.nombreB + ", en los dos sentidos",
  color: () => P.tonoTexto,
  valor: (d) => d.valor,
  formato: (x) => personas(x),
});

display(red(nodos, enlaces, {
  ancho: width,
  base: 10000, // enlaces que ordenan el acomodo
  minimo: 15000, // enlaces que se dibujan
  tope: 350000, // movimiento del círculo mayor, FIJO
  globo: g, // de cada círculo
  globoEnlace: gEnlace, // de cada línea
}));`,
  },
  "arbol-abanicos": {
    ficha: "arbol-abanicos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-h.css">
import {arbolAbanicos} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {pct} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: parte del gasto del hogar, en
// porcentaje. Las partes suman su total; solo la rama con hijos se abre.
const arbol = {
  nombre: "Gasto total", valor: 100, hijos: [
    {nombre: "Alimentos", valor: 37.7, hijos: [
      {nombre: "Carne", valor: 8.4}, {nombre: "Cereales", valor: 6.0}, {nombre: "Verduras", valor: 4.1},
      {nombre: "Leche", valor: 3.9}, {nombre: "Otros alimentos", valor: 15.3},
    ]},
    {nombre: "Transporte", valor: 19.5},
    {nombre: "Educación", valor: 9.8},
    {nombre: "Vivienda", valor: 9.4},
    {nombre: "Salud", valor: 3.1},
    {nombre: "Otros rubros", valor: 20.5},
  ],
};

const g = globo({
  grupo: (d) => d.nombre,
  color: (d) => d._color,
  valor: (d) => d.valor,
  formato: "pct",
});

display(arbolAbanicos(arbol, {
  ancho: width,
  textoLinea: "1 % del gasto total", // cada línea vale 1 %
  formato: (x) => pct(x),
  globo: g,
}));`,
  },
  "hilos-espejo": {
    ficha: "hilos-espejo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-n.css">
import {hilosEspejo} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido, P} from "./components/paleta.js";
import {entero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: personas que llegaron de otra
// entidad y que se fueron a otra, y los habitantes de cada entidad.
const filas = [
  {entidad: "Quintana Roo", llegan: 180000, salen: 60000, poblacion: 1860000},
  {entidad: "Querétaro", llegan: 150000, salen: 70000, poblacion: 2370000},
  {entidad: "Jalisco", llegan: 160000, salen: 158000, poblacion: 8350000},
  {entidad: "Guerrero", llegan: 50000, salen: 140000, poblacion: 3540000},
  {entidad: "Ciudad de México", llegan: 220000, salen: 470000, poblacion: 9210000},
];

// Color del círculo del saldo, según su signo (gris: menos de 5 mil).
const SIG = significado({baja: "Pierde: se van más", sube: "Gana: llegan más", gris: "Saldo menor a 5 mil"});
const signoDe = (s) => sentido(0, s, {umbral: 5000});
const conSigno = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + entero(Math.abs(x));
const gArriba = globo({
  marca: (d) => d.entidad, grupo: "Llegaron de otra entidad", color: () => SIG.color("sube"),
  valor: (d) => 100 * d.llegan / d.poblacion, formato: "pct",
  personas: (d) => d.llegan, universo: (d) => d.poblacion, unidad: "habitantes",
});
const gAbajo = globo({
  marca: (d) => d.entidad, grupo: "Se fueron a otra entidad", color: () => SIG.color("baja"),
  valor: (d) => 100 * d.salen / d.poblacion, formato: "pct",
  personas: (d) => d.salen, universo: (d) => d.poblacion, unidad: "habitantes",
});
const gSaldo = globo({
  marca: (d) => d.entidad, grupo: "Saldo: llegaron menos se fueron",
  color: (d) => (d._color === P.gris ? P.tinta3 : d._color),
  valor: (d) => d._saldo, formato: (x) => conSigno(x) + " personas",
});

display(hilosEspejo(filas, {
  ancho: width,
  arriba: (d) => d.llegan,
  abajo: (d) => d.salen,
  nombre: (d) => d.entidad,
  porHilo: 20000, // un hilo son 20 mil personas, FIJO
  topeSaldo: 300000, // saldo del círculo mayor, FIJO
  colorArriba: SIG.color("sube"),
  colorAbajo: SIG.color("baja"),
  colorSaldo: (s) => SIG.color(signoDe(s)),
  formatoSaldo: conSigno,
  textos: {arriba: "Llegaron de otra entidad", abajo: "Se fueron a otra entidad", saldo: "Saldo", hilo: "20 mil personas"},
  clavesSaldo: SIG.leyenda("punto"),
  globoArriba: gArriba,
  globoAbajo: gAbajo,
  globoSaldo: gSaldo,
}));`,
  },
  "carriles": {
    ficha: "carriles",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-n.css">
import {carriles} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Los carriles, de arriba a abajo; el último va aparte.
const ESTADOS = [
  {id: "Primaria", texto: "Primaria"}, {id: "Secundaria", texto: "Secundaria"},
  {id: "Media superior", texto: "Media superior"}, {id: "No asiste", texto: "No asiste a la escuela", aparte: true},
];
// Datos inventados, solo para el ejemplo, hechos con una fórmula: qué parte
// de cada grupo está en cada estado, de los 6 a los 20 años. La mitad de
// un grupo deja la escuela a la edad de salida.
const GRUPOS = [{id: "A", texto: "Hablan lengua indígena", salida: 15}, {id: "B", texto: "No hablan lengua indígena", salida: 18}];
const nivelDe = (edad) => (edad < 12 ? "Primaria" : edad < 15 ? "Secundaria" : "Media superior");
const filas = GRUPOS.flatMap((gr) => d3.range(6, 21).flatMap((edad) => {
  const fuera = Math.round(1000 / (1 + Math.exp(-(edad - gr.salida)))) / 10;
  return ESTADOS.map((e) => ({grupo: gr.id, edad, estado: e.id,
    pct: e.id === "No asiste" ? fuera : e.id === nivelDe(edad) ? Math.round(10 * (100 - fuera)) / 10 : 0}));
}));

const color = categorias(GRUPOS.map((gr) => gr.id));
const g = globo({
  marca: (d) => d.edad + " años",
  grupo: (d) => d._grupo + " · " + d.estado,
  color: (d) => d._color,
  valor: (d) => d.pct,
  formato: "pct",
});

display(carriles(filas, {
  ancho: width,
  estados: ESTADOS,
  grupos: GRUPOS.map((gr) => ({id: gr.id, texto: gr.texto, color: color(gr.id)})),
  x: (d) => d.edad,
  grupo: (d) => d.grupo,
  estado: (d) => d.estado,
  pct: (d) => d.pct,
  dominio: [6, 20],
  rotuloEje: "Edad en años cumplidos",
  formatoX: (e) => e + " años",
  globo: g, // de los puntos de la línea gruesa
}));`,
  },
  "arbol-grosor": {
    ficha: "arbol-grosor",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-n.css">
import {arbolGrosor} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {entero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: hablantes por familia, con una
// familia abierta en sus lenguas. Las ramas hijas suman a su madre.
const TOTAL = 6600000;
const arbol = {
  nombre: "Todas las lenguas indígenas", nivel: "Total", valor: TOTAL, hijos: [
    {nombre: "Oto-mangue", nivel: "Familia", valor: 2200000},
    {nombre: "Maya", nivel: "Familia", valor: 1900000},
    {nombre: "Yuto-nahua", nivel: "Familia", valor: 1800000, abierta: true, hijos: [
      {nombre: "Náhuatl", nivel: "Lengua", valor: 1650000},
      {nombre: "Tarahumara", nivel: "Lengua", valor: 60000},
      {nombre: "Huichol", nivel: "Lengua", valor: 60000},
      {nombre: "Cora", nivel: "Lengua", valor: 30000},
    ]},
    {nombre: "Totonaco-tepehua", nivel: "Familia", valor: 300000},
    {nombre: "Mixe-zoque", nivel: "Familia", valor: 250000},
    {nombre: "Tarasca", nivel: "Familia", valor: 150000},
  ],
};

// En color, el tronco y la familia que se abre; las demás, en gris.
const color = (d) => (d.nivel === "Familia" && !d.abierta ? P.comparacion : P.serie);
const g = globo({
  marca: (d) => d.nivel,
  grupo: (d) => d.nombre,
  color: (d) => (d._color === P.comparacion ? P.tinta3 : d._color),
  valor: (d) => 100 * d.valor / TOTAL,
  formato: "pct",
  personas: (d) => d.valor, universo: TOTAL, unidad: "hablantes de lengua indígena",
});

display(arbolGrosor(arbol, {
  ancho: width,
  tope: TOTAL, // grosor máximo, FIJO
  color,
  formato: entero,
  referencias: [500000, 2000000],
  textoReferencia: "Grosor de la rama: hablantes, con la misma escala en todo el árbol",
  globo: g,
}));`,
  },
};
