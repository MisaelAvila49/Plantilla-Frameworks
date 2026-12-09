// src/components/ejemplos-codigo/distribucion.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/distribucion.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "franjas": {
    ficha: "franjas-mediana",
    codigo: `import {franjas, leyendaItems, azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: doce unidades por entidad, con su
// porcentaje en 2000 y en 2020. azarEstable da siempre el mismo número.
const ENTIDADES = [["Oaxaca", 45], ["Chiapas", 32], ["Guerrero", 20]];
const filas = ENTIDADES.flatMap(([entidad, centro]) => Array.from({length: 12}, (_, i) => {
  const unidad = entidad + ", unidad " + (i + 1);
  const antes = centro + 30 * (azarEstable(unidad) - 0.5);
  const pct = antes + 12 * (azarEstable(unidad + " 2020") - 0.5);
  return {entidad, unidad, pct, s: sentido(antes, pct, {umbral: 2})};
}));

const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const g = globo({
  marca: (d) => d.unidad,
  grupo: (d) => SIG.etiqueta(d.s),
  color: (d) => SIG.color(d.s),
  valor: (d) => d.pct,
  formato: "pct",
});

display(leyendaItems([...SIG.leyenda("punto"), {tipo: "cuadro", color: P.rejilla, texto: "Mitad central de las unidades"}, {tipo: "punteada", color: P.tinta2, texto: "Mediana"}]));
display(franjas(filas, {
  ancho: width,
  grupo: (d) => d.entidad,
  valor: (d) => d.pct,
  id: (d) => d.unidad, // reparto estable de los puntos
  color: (d) => SIG.color(d.s),
  orden: ENTIDADES.map((e) => e[0]),
  dominioX: [0, 100], // FIJO
  rotuloX: "Porcentaje",
  globo: g,
}));`,
  },
  "crestas": {
    ficha: "crestas",
    codigo: `import {crestas, leyendaItems, azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {significado, sentido, P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: 40 unidades en tres años; cada
// año el porcentaje baja unos 6 puntos. azarEstable da siempre el mismo número.
const ANIOS = [2000, 2010, 2020];
const filas = Array.from({length: 40}, (_, i) => "Unidad " + (i + 1)).flatMap((unidad) => {
  const base = 15 + 55 * azarEstable(unidad);
  return ANIOS.map((anio, k) => {
    const pct = k === 0 ? base : Math.max(0, base - 6 * k + 8 * (azarEstable(unidad + anio) - 0.5));
    return {unidad, anio, pct, s: k === 0 ? null : sentido(base, pct, {umbral: 2})};
  });
});

const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const g = globo({
  marca: (d) => d.unidad + " · " + d.anio,
  grupo: (d) => (d.anio === 2000 ? null : SIG.etiqueta(d.s)),
  color: (d) => (d.anio === 2000 ? P.tinta2 : SIG.color(d.s)),
  valor: (d) => d.pct,
  formato: "pct",
});

display(leyendaItems(SIG.leyenda("punto")));
display(crestas(filas, {
  ancho: width,
  grupo: (d) => d.anio,
  valor: (d) => d.pct,
  id: (d) => d.unidad,
  orden: ANIOS,
  dominio: [0, 100], // FIJO
  suavizado: 4, // puntos hacia cada lado; la explicación tiene que decirlo
  colorGrupo: () => P.resumen,
  color: (d) => (d.anio === 2000 ? P.resumen : SIG.color(d.s)),
  rotuloX: "Porcentaje",
  globo: g,
}));`,
  },
  "piramide": {
    ficha: "piramide",
    codigo: `import {piramide} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {sexos} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: parte de quienes cumplen la
// condición que tiene cada edad y sexo. Las diez partes suman 100.
const EDADES = ["0 a 14", "15 a 29", "30 a 44", "45 a 59", "60 y más"]; // de abajo a arriba
const filas = [
  {edad: "0 a 14", sexo: "Hombres", parte: 12.1}, {edad: "0 a 14", sexo: "Mujeres", parte: 11.6},
  {edad: "15 a 29", sexo: "Hombres", parte: 10.8}, {edad: "15 a 29", sexo: "Mujeres", parte: 11.9},
  {edad: "30 a 44", sexo: "Hombres", parte: 9.2}, {edad: "30 a 44", sexo: "Mujeres", parte: 10.7},
  {edad: "45 a 59", sexo: "Hombres", parte: 7.4}, {edad: "45 a 59", sexo: "Mujeres", parte: 9.3},
  {edad: "60 y más", sexo: "Hombres", parte: 6.9}, {edad: "60 y más", sexo: "Mujeres", parte: 10.1},
];

const color = sexos(); // un tono por sexo (P.sexo)
const g = globo({
  marca: (d) => d.edad + " años",
  grupo: (d) => d.sexo,
  color: (d) => color(d.sexo),
  valor: (d) => d.parte,
  formato: "pct",
});

display(piramide(filas, {
  ancho: width,
  edad: (d) => d.edad,
  lado: (d) => d.sexo,
  valor: (d) => d.parte,
  izquierda: "Hombres",
  derecha: "Mujeres",
  edades: EDADES,
  tope: 14, // FIJO: no cambia con el año elegido
  rotuloX: "Porcentaje de quienes cumplen",
  color,
  globo: g,
}));`,
  },
  "enjambre": {
    ficha: "enjambre-burbujas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-flujo.css">
import {enjambre, azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: 45 municipios con su porcentaje y
// su población. azarEstable da siempre el mismo número.
const REGIONES = ["Sur", "Centro", "Norte"];
const filas = Array.from({length: 45}, (_, i) => {
  const region = REGIONES[i % 3];
  const poblacion = Math.round(5000 + 400000 * azarEstable("p" + i) ** 3);
  const pct = (region === "Sur" ? 22 : 8) + 25 * azarEstable("m" + i);
  return {id: "m" + i, nombre: "Municipio " + (i + 1), region, pct, poblacion, num: Math.round(poblacion * pct / 100)};
});
const destacada = "Sur";

const g = globo({
  marca: (d) => d.nombre,
  grupo: (d) => "Región " + d.region,
  color: (d) => (d.region === destacada ? P.tonoTexto : P.tinta2),
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.poblacion,
  unidad: "habitantes",
});

display(enjambre(filas, {
  ancho: width,
  valor: (d) => d.pct,
  tamano: (d) => d.poblacion, // área de la burbuja
  id: (d) => d.id,
  nombre: (d) => d.nombre,
  destacado: (d) => d.region === destacada,
  dominio: [0, 60], // FIJO
  tamanoMax: 450000, // FIJO: población del radio mayor
  referencia: {valor: 19.5, texto: "Promedio nacional: 19.5 %"},
  rotuloEje: "Porcentaje de la población",
  textoDestacado: "Municipios de la región Sur",
  textoResto: "Municipios de otras regiones",
  globo: g,
}));`,
  },
  "histograma": {
    ficha: "histograma",
    codigo: `import {histograma} from "./components/formas/histograma.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pesos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: tramos de 2,000 pesos ya
// calculados con el factor de expansión. valor = parte de las personas (%).
// El último tramo junta 20,000 pesos o más.
const partes = [6.1, 14.3, 18.9, 16.8, 12.7, 9.2, 7.0, 5.1, 3.9, 3.1, 2.9];
const tramos = partes.map((valor, i) => ({x0: 2000 * i, x1: 2000 * (i + 1), valor}));
const textoTramo = (d) => (d.x0 >= 20000 ? pesos(20000) + " o más al mes" : "De " + pesos(d.x0) + " a " + pesos(d.x1) + " al mes");

const g = globo({
  grupo: textoTramo,
  color: () => P.tonoTexto,
  valor: (d) => d.valor,
  formato: "pct",
});

display(histograma(tramos, {
  ancho: width,
  dominioX: [0, 22000], // FIJO
  dominioY: [0, 20], // FIJO
  abierto: true, // el último tramo junta todo lo que pasa de su inicio
  marcasX: [0, 5000, 10000, 15000, 20000],
  formatoX: (x) => (x === 0 ? "$0" : "$" + x / 1000 + " mil"),
  rotuloX: "Ingreso al mes, en pesos",
  rotuloY: "Porcentaje de las personas ocupadas",
  referencias: [{valor: 7400}], // la mediana; su rótulo va en la leyenda de la página
  globo: g,
}));`,
  },
  "enjambre-puntos": {
    ficha: "enjambre",
    codigo: `import {enjambrePuntos, azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: 90 municipios con sus años de
// escuela en promedio. azarEstable da siempre el mismo número.
const REGIONES = ["Sur", "Centro", "Norte"];
const filas = Array.from({length: 90}, (_, i) => {
  const region = REGIONES[i % 3];
  return {id: "m" + i, nombre: "Municipio " + (i + 1), region, escolaridad: (region === "Sur" ? 6 : 8) + 4.5 * azarEstable("e" + i)};
});
const destacada = "Sur";
const anios = (x) => numero(x, 1) + " años";

const g = globo({
  marca: (d) => d.nombre,
  grupo: (d) => "Región " + d.region,
  color: (d) => (d.region === destacada ? P.tonoTexto : P.tinta2),
  valor: (d) => d.escolaridad,
  formato: anios,
});

display(enjambrePuntos(filas, {
  ancho: width,
  valor: (d) => d.escolaridad,
  id: (d) => d.id,
  dominio: [5, 14], // FIJO
  destacado: (d) => d.region === destacada,
  referencia: {valor: 9.6, texto: "Promedio nacional: 9.6 años"},
  formatoEje: (x) => numero(x, 0),
  rotuloX: "Años de escuela, en promedio",
  globo: g,
}));`,
  },
  "caja": {
    ficha: "caja",
    codigo: `import {caja} from "./components/formas/caja.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: los cuantiles de cada grupo, ya
// calculados con el factor de expansión (del 5 al 95 por ciento).
const SECTORES = ["Agropecuario", "Industria", "Construcción", "Comercio", "Servicios"];
const resumen = [
  {grupo: "Agropecuario", p5: 10, q1: 30, mediana: 42, q3: 48, p95: 66},
  {grupo: "Industria", p5: 20, q1: 40, mediana: 48, q3: 50, p95: 60},
  {grupo: "Construcción", p5: 18, q1: 40, mediana: 48, q3: 54, p95: 70},
  {grupo: "Comercio", p5: 8, q1: 30, mediana: 45, q3: 56, p95: 72},
  {grupo: "Servicios", p5: 8, q1: 25, mediana: 40, q3: 48, p95: 64},
];

const g = globo({
  grupo: (d) => d.grupo,
  color: () => P.tonoTexto,
  valor: (d) => d.mediana,
  formato: "horas",
});

display(caja(resumen, {
  ancho: width,
  orden: SECTORES,
  dominio: [0, 84], // FIJO
  formato: (x) => numero(x, 0) + " h", // la mediana escrita
  formatoEje: (x) => numero(x, 0),
  rotuloX: "Horas a la semana",
  globo: g,
}));`,
  },
  "curvas-acumuladas": {
    ficha: "curvas-acumuladas",
    codigo: `import {curvasAcumuladas, leyendaItems} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: para cada grupo y cada x, el
// porcentaje del grupo con MENOS de x años de escuela.
const GRUPOS = ["Habla lengua indígena", "No habla lengua indígena"];
const curva = (grupo, centro) => Array.from({length: 18}, (_, i) => ({grupo, x: i + 1, pct: 100 / (1 + Math.exp((centro - i - 1) / 2))}));
const filas = [...curva(GRUPOS[0], 8), ...curva(GRUPOS[1], 11)];
const UMBRALES = [{x: 6, texto: "Primaria"}, {x: 9, texto: "Secundaria"}, {x: 12, texto: "Media superior"}];

const g = globo({
  marca: (d) => "Menos de " + d.x + (d.x === 1 ? " año" : " años"),
  grupo: (d) => d.grupo,
  color: (d) => (d.grupo === GRUPOS[0] ? P.serie : P.comparacion),
  valor: (d) => d.pct,
  formato: "pct",
});

display(leyendaItems([{tipo: "linea", color: P.serie, texto: GRUPOS[0]}, {tipo: "linea", color: P.comparacion, texto: GRUPOS[1]}]));
display(curvasAcumuladas(filas, {
  ancho: width,
  grupos: GRUPOS, // el primero va en el tono de tema y el segundo en gris
  umbrales: UMBRALES, // flecha entre las curvas con las dos cifras
  dominioX: [0, 18], // FIJO
  rotuloX: "Años de escuela",
  rotuloY: "Porcentaje con menos años",
  globo: g,
}));`,
  },
  "lluvia": {
    ficha: "lluvia",
    codigo: `import * as d3 from "npm:d3";
import {lluvia, azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: 60 personas de la muestra por
// grupo de edad, con sus horas a la semana. azarEstable da siempre el mismo número.
const EDADES = ["15 a 29", "30 a 44", "45 y más"];
const filas = EDADES.flatMap((edad, k) => Array.from({length: 60}, (_, i) => {
  const a = azarEstable(edad + i), b = azarEstable(edad + "b" + i);
  return {id: edad + "-" + i, edad, horas: 5 + 12 * k + 30 * a * b + 10 * a, factor: 1};
}));
// Cuartiles por grupo (en un libro, con el factor de expansión).
const resumen = EDADES.map((edad) => {
  const v = filas.filter((d) => d.edad === edad).map((d) => d.horas);
  return {grupo: edad, q1: d3.quantile(v, 0.25), mediana: d3.median(v), q3: d3.quantile(v, 0.75), casos: v.length};
});

const g = globo({
  grupo: (d) => d.grupo + " años",
  valor: (d) => d.mediana,
  formato: "horas",
});

display(lluvia(filas, resumen, {
  ancho: width,
  grupo: (d) => d.edad,
  valor: (d) => d.horas,
  peso: (d) => d.factor,
  id: (d) => d.id,
  orden: EDADES,
  dominio: [0, 80], // FIJO
  suavizado: 3, // horas hacia cada lado; la explicación tiene que decirlo
  formato: (x) => numero(x, 0) + " h",
  formatoEje: (x) => numero(x, 0),
  rotuloX: "Horas a la semana",
  globo: g,
}));`,
  },
  "concentracion": {
    ficha: "concentracion",
    codigo: `import {concentracion} from "./components/formas/concentracion.js";
import {leyendaItems} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: 20 municipios con quienes cumplen
// la condición (num) y su población (den).
const municipios = Array.from({length: 20}, (_, i) => ({num: Math.round(90000 / (i + 1)), den: Math.round(400000 / (1 + 0.4 * i))}));
const G0 = "Personas que cumplen la condición", G1 = "Población total";
// Curva de un total: municipios de más a menos y suma acumulada, desde (0, 0).
const curva = (campo, grupo) => {
  const orden = [...municipios].sort((a, b) => b[campo] - a[campo]);
  const total = orden.reduce((s, r) => s + r[campo], 0);
  let acum = 0;
  return [{grupo, x: 0, y: 0, n: 0, acum: 0, total}, ...orden.map((r, i) => {
    acum += r[campo];
    return {grupo, x: 100 * (i + 1) / orden.length, y: 100 * acum / total, n: i + 1, acum, total};
  })];
};
const puntos = [...curva("num", G0), ...curva("den", G1)];
const corte = 10; // el 10 % de los municipios
const marcas = puntos.filter((d) => d.x === corte);

const g = globo({
  marca: (d) => (d.n === 1 ? "El primer municipio" : "Los primeros " + d.n + " municipios"),
  grupo: (d) => d.grupo,
  color: (d) => (d.grupo === G0 ? P.serie : P.comparacion),
  valor: (d) => d.y,
  formato: "pct",
  personas: (d) => d.acum,
  universo: (d) => d.total,
  unidad: (d) => (d.grupo === G0 ? "personas que cumplen" : "habitantes"),
});

display(leyendaItems([{tipo: "linea", color: P.serie, texto: G0}, {tipo: "linea", color: P.comparacion, texto: G1}, {tipo: "punteada", color: P.regla, texto: "Reparto parejo"}]));
display(concentracion(puntos, {
  ancho: width,
  grupos: [G0, G1], // principal y referencia
  corte,
  marcas, // los puntos del corte, con su cifra escrita
  rotuloX: "Porcentaje de los municipios, del mayor al menor",
  rotuloY: "Porcentaje acumulado del total",
  globo: g,
}));`,
  },
  "escala-nombrada": {
    ficha: "escala-nombrada",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-b.css">
import {escalaNombrada} from "./components/formas/escala-nombrada.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {entero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: por lengua, el porcentaje de sus
// hablantes que también habla español y en cuántas localidades se habla.
// null: sin dato (va en su renglón, nunca en cero).
const filas = [
  {lengua: "Náhuatl", pct: 87.2, localidades: 15200},
  {lengua: "Maya", pct: 91.5, localidades: 8400},
  {lengua: "Tseltal", pct: 70.3, localidades: 6100},
  {lengua: "Tsotsil", pct: 68.9, localidades: 5200},
  {lengua: "Mixteco", pct: 84.1, localidades: 7300},
  {lengua: "Zapoteco", pct: 89.6, localidades: 6900},
  {lengua: "Otomí", pct: 93.2, localidades: 4100},
  {lengua: "Totonaco", pct: 86.0, localidades: 2500},
  {lengua: "Chol", pct: 76.4, localidades: 2100},
  {lengua: "Mazateco", pct: 80.8, localidades: 1900},
  {lengua: "Huasteco", pct: 95.1, localidades: 1200},
  {lengua: "Tarahumara", pct: 74.7, localidades: 3600},
  {lengua: "Kiliwa", pct: null, localidades: 3},
];

const g = globo({
  marca: (d) => d.lengua,
  grupo: "Hablan también español",
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(escalaNombrada(filas, {
  ancho: width,
  nombre: (d) => d.lengua,
  valor: (d) => d.pct, // altura sobre el eje
  magnitud: (d) => d.localidades, // ancho de la banda
  dominio: [60, 100], // FIJO
  dominioMagnitud: 16000, // FIJO: el ancho completo
  rotular: 6, // las 6 de mayor magnitud llevan nombre
  textoMagnitud: (k) => entero(k) + (k === 1 ? " localidad" : " localidades"),
  nombreMagnitud: "localidades donde se habla",
  marcasMagnitud: [1000, 5000, 15000],
  motivoSinDato: "menos de 30 hablantes",
  unidad: "lenguas",
  globo: g,
}));`,
  },
  "rosa-radial": {
    ficha: "rosa-radial",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-i.css">
import {rosaRadial} from "./components/formas/rosa-radial.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de la población con
// discapacidad en doce entidades.
const filas = [
  {entidad: "Zacatecas", pct: 7.1}, {entidad: "Durango", pct: 6.6}, {entidad: "Nayarit", pct: 6.4},
  {entidad: "Colima", pct: 6.2}, {entidad: "Oaxaca", pct: 6.0}, {entidad: "Michoacán", pct: 5.8},
  {entidad: "Yucatán", pct: 5.5}, {entidad: "Jalisco", pct: 5.1}, {entidad: "Puebla", pct: 4.8},
  {entidad: "Sonora", pct: 4.5}, {entidad: "Chiapas", pct: 4.1}, {entidad: "Quintana Roo", pct: 3.4},
];

const g = globo({
  marca: (d) => d.entidad,
  grupo: "Con discapacidad",
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(rosaRadial(filas, {
  ancho: width,
  modo: "ranking", // una barra por unidad, de mayor a menor
  nombre: (d) => d.entidad,
  valor: (d) => d.pct,
  dominio: [0, 8], // FIJO
  anillos: [2, 4, 6, 8],
  referencia: {valor: 4.9, texto: "Promedio nacional"},
  unidad: "entidades",
  textoLargo: "el porcentaje que tiene discapacidad",
  globo: g,
}));`,
  },
  "cuencos": {
    ficha: "cuencos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-i.css">
import {cuencos} from "./components/formas/cuencos.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: porcentaje de las personas con
// discapacidad que tiene cada tipo de dificultad (se traslapan, no suman
// 100). icono: una clave de PICTOGRAMAS de cuencos.js.
const filas = [
  {nombre: "Caminar o moverse", icono: "caminar", pct: 48.2},
  {nombre: "Ver", icono: "ojo", pct: 39.5},
  {nombre: "Oír", icono: "oido", pct: 21.7},
  {nombre: "Recordar o concentrarse", icono: "memoria", pct: 18.3},
  {nombre: "Bañarse, vestirse o comer", icono: "cuidado", pct: 11.9},
  {nombre: "Hablar o comunicarse", icono: "habla", pct: 10.4},
  {nombre: "Condición mental", icono: "mente", pct: null}, // sin dato: cuenco punteado
];

const g = globo({
  grupo: (d) => d.nombre,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(cuencos(filas, {
  ancho: width,
  nombre: (d) => d.nombre,
  valor: (d) => d.pct, // el ÁREA del cuenco
  icono: (d) => d.icono,
  maximo: 70, // FIJO: el cuenco mayor posible
  textoTamano: "el porcentaje de las personas con discapacidad",
  unidad: "tipos de dificultad",
  globo: g,
}));`,
  },
  "franja-densidad": {
    ficha: "franja-densidad",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-k.css">
import {franjaDensidad} from "./components/formas/franja-densidad.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas por año de edad (0 a 100)
// en dos grupos. Cada franja calcula cuántas personas vale un punto.
const edades = Array.from({length: 101}, (_, x) => x);
const grupos = [
  {nombre: "Hablantes de maya", color: P.serie, unidad: "hablantes",
    filas: edades.map((x) => ({x, personas: Math.round(9000 * Math.exp(-(((x - 45) / 22) ** 2)))}))},
  {nombre: "Toda la población", color: P.comparacion, unidad: "personas",
    filas: edades.map((x) => ({x, personas: Math.round(200000 * Math.exp(-x / 38))}))},
];

// El globo de cada tramo recibe {grupo, tramo, num, total, pct, unidad, color}.
const g = globo({
  marca: (d) => d.tramo,
  grupo: (d) => d.grupo,
  color: (d) => d.color,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.total,
  unidad: (d) => d.unidad,
});

display(franjaDensidad(grupos, {
  ancho: width,
  dominio: [0, 100], // el último año es 100 o más
  tramos: [0, 15, 30, 45, 60, 75], // tramos con globo
  unidad: "personas",
  globo: g,
}));`,
  },
  "violines-radiales": {
    ficha: "violines-radiales",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-k.css">
import {violinesRadiales} from "./components/formas/violines-radiales.js";
import {azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {entero, numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: 15 municipios en cada una de ocho
// entidades, con su porcentaje y su población. azarEstable da siempre el mismo número.
const ENTIDADES = new Map([
  ["20", "Oaxaca"], ["07", "Chiapas"], ["31", "Yucatán"], ["12", "Guerrero"],
  ["21", "Puebla"], ["30", "Veracruz"], ["13", "Hidalgo"], ["15", "México"],
]);
const filas = [...ENTIDADES.keys()].flatMap((cve, k) => Array.from({length: 15}, (_, i) => {
  const nombre = ENTIDADES.get(cve) + ", municipio " + (i + 1);
  const poblacion = Math.round(3000 + 500000 * azarEstable("p" + nombre) ** 4);
  const pct = Math.min(99, (70 - 8 * k) * azarEstable(nombre) + 2);
  return {cve, nombre, pct, poblacion, num: Math.round(poblacion * pct / 100)};
}));

const g = globo({
  marca: (d) => d.nombre,
  grupo: "Hablan una lengua indígena",
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.poblacion,
  unidad: "habitantes",
});
// El globo de cada hoja recibe {nombre, mediana, n, ...}.
const gHoja = globo({
  marca: (d) => d.nombre,
  grupo: (d) => "Mediana de sus " + entero(d.n) + " municipios",
  color: () => P.tonoTexto,
  valor: (d) => d.mediana,
  formato: "pct",
});

display(violinesRadiales(filas, {
  ancho: width,
  grupo: (d) => d.cve,
  nombreGrupo: (c) => ENTIDADES.get(c),
  valor: (d) => d.pct, // distancia al círculo interior
  tamano: (d) => d.poblacion, // área del punto
  tamanoMax: 600000, // FIJO
  dominio: [0, 100], // FIJO
  anillos: [25, 50, 75, 100],
  referencias: [1e4, 1e5, 5e5],
  textoTamano: (x) => numero(x / 1000, 0) + " mil",
  orden: "mediana",
  centro: "Hablantes",
  textoMedida: "porcentaje que habla una lengua indígena",
  globo: g,
  globoGrupo: gHoja,
}));`,
  },
  "espiral-puntos": {
    ficha: "espiral-puntos",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-k.css">
import {espiralPuntos} from "./components/formas/espiral-puntos.js";
import {azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";
import {pct, pctMarca, numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: 300 municipios con su porcentaje,
// su población y su tipo. La espiral pide muchas unidades (unas 200 o más).
// azarEstable da siempre el mismo número.
const TIPOS = ["Rural", "Semiurbano", "Urbano"];
const filas = Array.from({length: 300}, (_, i) => {
  const tipo = TIPOS[i % 3];
  const a = azarEstable("m" + i);
  return {
    nombre: "Municipio " + (i + 1),
    tipo,
    pct: (tipo === "Rural" ? 90 : tipo === "Semiurbano" ? 50 : 20) * a ** 2,
    poblacion: Math.round((tipo === "Urbano" ? 80000 : 5000) + 300000 * azarEstable("p" + i) ** 6),
  };
});
const color = categorias(TIPOS);

const g = globo({
  marca: (d) => d.nombre,
  grupo: (d) => d.tipo,
  color: (d) => color(d.tipo),
  valor: (d) => d.pct,
  formato: "pct",
});

display(espiralPuntos(filas, {
  ancho: width,
  valor: (d) => d.pct, // ordena los puntos a lo largo del hilo
  tamano: (d) => d.poblacion, // área del punto
  tamanoMax: 400000, // FIJO
  color: (d) => color(d.tipo),
  categorias: TIPOS.map((t) => ({texto: t, color: color(t)})),
  hitos: [1, 10, 40, 70], // rayas donde empieza cada cifra
  textoValor: (x) => pct(x),
  textoMarca: (x) => pctMarca(x),
  referencias: [1e4, 1e5],
  textoTamano: (x) => numero(x / 1000, 0) + " mil",
  globo: g,
}));`,
  },
};
