// src/components/ejemplos-codigo/conceptos.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/conceptos.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "arbol-pregunta": {
    ficha: "arbol-pregunta",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
import {arbolPregunta} from "./components/formas/arbol-pregunta.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas en cada respuesta.
const poblacion = 1000000, cambiaron = 46000;
// Una caja por paso. tipo: universo, pregunta, cuenta, otra o gris. fila: de
// arriba a abajo. lado: 0 el camino al indicador, 1 la salida. parte: qué
// parte (0 a 100) es la caja de la caja de la que sale, y de, el tamaño de
// esa caja (para el globo).
const cajas = [
  {id: "u", tipo: "universo", fila: 0, lado: 0, n: poblacion, de: poblacion, texto: "Población de 5 años y más"},
  {id: "q1", tipo: "pregunta", fila: 1, lado: 0, n: poblacion, de: poblacion, sinCifra: true, texto: "¿Dónde vivía hace cinco años?"},
  {id: "sin", tipo: "gris", fila: 1, lado: 1, n: 954000, parte: 95.4, de: poblacion, texto: "En el mismo municipio"},
  {id: "q2", tipo: "pregunta", fila: 2, lado: 0, n: cambiaron, parte: 4.6, de: poblacion, texto: "En otro lugar. ¿Por qué se fue?"},
  {id: "otra", tipo: "otra", fila: 2, lado: 1, n: 41000, parte: 89.1, de: cambiaron, texto: "Familia, trabajo u otra causa"},
  {id: "v", tipo: "cuenta", fila: 3, lado: 0, n: 3000, parte: 6.5, de: cambiaron, texto: "Por violencia: cuenta en el indicador"},
  {id: "ne", tipo: "gris", fila: 3, lado: 1, n: 2000, parte: 4.3, de: cambiaron, texto: "No especificó la causa"},
];
// [de, a, rótulo opcional de la flecha]
const enlaces = [["u", "q1"], ["q1", "sin"], ["q1", "q2", "Otro lugar"], ["q2", "otra"], ["q2", "v"], ["q2", "ne"]];

// El motivo es identidad, no un cambio: va con los tonos del trío.
const colorMotivo = (tipo) => (tipo === "cuenta" ? P.categorias[0] : tipo === "otra" ? P.categorias[1] : P.gris);
const color = (tipo) => ({universo: P.tinta, pregunta: P.regla})[tipo] ?? colorMotivo(tipo);
const g = globo({
  grupo: (c) => c.texto,
  color: (c) => (["cuenta", "otra", "gris"].includes(c.tipo) ? color(c.tipo) : P.tinta2),
  valor: (c) => c.parte ?? (100 * c.n) / poblacion,
  formato: "pct",
  personas: (c) => c.n,
  universo: (c) => c.de,
  unidad: (c) => (c.de === poblacion ? "habitantes" : "personas que cambiaron de residencia"),
});

display(arbolPregunta(cajas, {
  ancho: width,
  enlaces,
  universo: poblacion, // denominador de los porcentajes
  color,
  rotulosLeyenda: [
    {tipo: "cuadro", color: colorMotivo("cuenta"), texto: "Cuenta en el indicador"},
    {tipo: "cuadro", color: colorMotivo("otra"), texto: "Por otra causa"},
    {tipo: "cuadro", color: colorMotivo("gris"), texto: "Sin movilidad o sin causa"},
  ],
  globo: g,
}));`,
  },
  "embudo": {
    ficha: "embudo",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
import {embudo} from "./components/formas/embudo.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: cada paso está contenido en el
// anterior. n: personas; casos: casos de muestra.
const pasos = [
  {paso: "Población de 5 años y más", n: 1000000, casos: 90000},
  {paso: "Cambiaron de municipio, de entidad o de país", n: 46000, casos: 4100},
  {paso: "Declararon una causa", n: 44000, casos: 3900},
  {paso: "Por inseguridad delictiva o violencia", n: 3000, casos: 260},
];
const ultimo = pasos.length - 1;

// Lo que llega al indicador lleva el primer tono del trío (identidad).
const llega = P.categorias[0];
// color(i): tono de la parte llena del paso i (lo que pasa al siguiente).
const color = (i) => (i >= ultimo - 1 ? llega : P.serie);
// El globo recibe el paso con su índice (i) y el paso anterior (anterior).
const g = globo({
  grupo: (d) => d.paso,
  color: (d) => (d.i === ultimo ? llega : P.tonoTexto),
  valor: (d) => (d.i === 0 ? 100 : (100 * d.n) / d.anterior.n),
  formato: "pct",
  personas: (d) => d.n,
  universo: (d) => (d.anterior ? d.anterior.n : null),
});

display(embudo(pasos, {
  ancho: width,
  color,
  unidad: "personas",
  rotulosLeyenda: [
    {tipo: "cuadro", color: P.serie, texto: "Siguen al renglón de abajo"},
    {tipo: "cuadro", color: llega, texto: "Llega al indicador"},
    {tipo: "cuadro", color: P.apagado, texto: "No siguen"},
  ],
  globo: g,
}));`,
  },
  "euler": {
    ficha: "euler",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gE.css">
import {euler} from "./components/formas/euler.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas en cada condición, en
// las dos y en todo el universo.
const conjuntos = {
  a: {nombre: "Habla una lengua indígena", n: 7400000},
  b: {nombre: "Se considera indígena", n: 23200000},
  ambos: 6200000,
  universo: 126000000,
};

const color = categorias(["A", "B"]);
// El globo recibe cada zona: {zona, n, universo, color}.
const g = globo({
  grupo: (z) => z.zona,
  color: (z) => z.color,
  valor: (z) => (100 * z.n) / z.universo,
  formato: "pct",
  personas: (z) => z.n,
  universo: (z) => z.universo,
  unidad: "habitantes",
});

display(euler(conjuntos, {
  ancho: width,
  colorA: color("A"),
  colorB: color("B"),
  apellido: "del universo",
  globo: g,
}));`,
  },
  "matriz-marcas": {
    ficha: "matriz-marcas",
    codigo: `import {matrizMarcas} from "./components/formas/matriz-marcas.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Una columna por caso y un renglón por rasgo, en su orden.
const FUENTES = [
  {id: "censo", cabeza: ["Censo", "2020"], corto: "Censo 2020"},
  {id: "hogares", cabeza: ["Encuesta de", "hogares"], corto: "Encuesta de hogares"},
  {id: "registro", cabeza: ["Registro", "administrativo"], corto: "Registro"},
];
const RASGOS = [
  {id: "lengua", texto: "Habla una lengua indígena", corto: "Lengua"},
  {id: "auto", texto: "Se considera indígena", corto: "Se considera"},
  {id: "padres", texto: "Lengua de los padres", corto: "Padres"},
];
// Cada estado con su forma (lleno, hueco o chico), su color y su texto.
const ESTADOS = {
  cuenta: {forma: "lleno", color: () => P.serie, texto: "La pregunta y la usa", leyenda: "La pregunta y entra en el indicador"},
  aparte: {forma: "hueco", color: () => P.comparacion, texto: "La pregunta aparte", leyenda: "La pregunta aparte, sin sumarla"},
  no: {forma: "chico", color: () => P.apagado, texto: "No la pregunta", leyenda: "No la pregunta"},
};

// Datos inventados, solo para el ejemplo: una celda por caso y rasgo.
const datos = [
  {columna: "censo", fila: "lengua", estado: "cuenta"}, {columna: "censo", fila: "auto", estado: "cuenta"}, {columna: "censo", fila: "padres", estado: "no"},
  {columna: "hogares", fila: "lengua", estado: "cuenta"}, {columna: "hogares", fila: "auto", estado: "aparte"}, {columna: "hogares", fila: "padres", estado: "no"},
  {columna: "registro", fila: "lengua", estado: "no"}, {columna: "registro", fila: "auto", estado: "aparte"}, {columna: "registro", fila: "padres", estado: "cuenta"},
];

const g = globo({
  marca: (d) => FUENTES.find((f) => f.id === d.columna).corto,
  grupo: (d) => RASGOS.find((r) => r.id === d.fila).texto,
  color: (d) => ESTADOS[d.estado].color(),
  valor: () => 1, // sin cifra: el globo dice el estado
  formato: (x, d) => ESTADOS[d.estado].texto,
});

display(matrizMarcas(datos, {
  ancho: width,
  columnas: FUENTES,
  filas: RASGOS,
  estados: ESTADOS,
  ordenLeyenda: ["cuenta", "aparte", "no"],
  globo: g,
}));`,
  },
  "diagrama-causal": {
    ficha: "diagrama-causal",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-p.css">
import {diagramaCausal} from "./components/formas/diagrama-causal.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: nodos y flechas. Las capas no se
// escriben, el componente las calcula.
const diagrama = {
  nodos: [
    {id: "canasta", texto: "Valor de las canastas", tipo: "antecedente"},
    {id: "ingreso", texto: "Ingreso por persona", tipo: "medida"},
    {id: "salud", texto: "Sin acceso a la salud", tipo: "medida"},
    {id: "educacion", texto: "Rezago educativo", tipo: "medida"},
    {id: "lineas", texto: "Ingreso frente a la línea de pobreza", tipo: "paso"},
    {id: "conteo", texto: "Número de carencias", tipo: "paso"},
    {id: "pobreza", texto: "Pobreza", tipo: "resultado"},
    {id: "no-pobre", texto: "No pobre y no vulnerable", tipo: "resultado"},
  ],
  aristas: [
    {de: "canasta", a: "lineas"}, {de: "ingreso", a: "lineas"},
    {de: "salud", a: "conteo"}, {de: "educacion", a: "conteo"},
    {de: "lineas", a: "pobreza"}, {de: "conteo", a: "pobreza"},
    {de: "lineas", a: "no-pobre"}, {de: "conteo", a: "no-pobre"},
  ],
};
// Cómo se ve cada tipo de nodo. El antecedente pinta sus flechas en su color.
const TIPOS = {
  antecedente: {texto: "Antecedente", rotulo: "Antecedente", color: () => P.serie, antecedente: true},
  medida: {texto: "Lo que se mide en cada persona"},
  paso: {texto: "Comparación o umbral"},
  resultado: {texto: "Grupo en el que queda la persona", negrita: true},
};

// El globo recibe el nodo con su tipo y con qué entra y qué sale de él.
const g = globo({
  marca: (d) => d.texto,
  grupo: (d) => d._tipo.texto,
  color: (d) => (d._tipo.antecedente ? d._color : P.tinta2),
  valor: () => 1,
  formato: (x, d) => (d._entradas ? "Viene de " + d._entradas : "Punto de partida") + " · " + (d._salidas ? "lleva a " + d._salidas : "punto de llegada"),
});

display(diagramaCausal(diagrama, {
  ancho: Math.min(width, 1100),
  tipos: TIPOS,
  foco: null, // id de un nodo para dejar su cadena resaltada
  globo: g,
}));`,
  },
};
