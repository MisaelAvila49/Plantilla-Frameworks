// src/components/ejemplos-codigo/parte-todo.js
// SOLO PLANTILLA. Ejemplos de «Ver el código» de la página de galería
// src/galeria/parte-todo.md, uno por sección (ver index.js).
// Dentro de `codigo` no se usan comillas invertidas ni ${…}: es una
// plantilla de texto.

export default {
  "composicion": {
    ficha: "apiladas",
    codigo: `import {barrasApiladas} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas por año y categoría. La
// parte de cada tramo se calcula sobre el total del año.
const CATEGORIAS = ["Categoría A", "Categoría B", "Categoría C", "Otras"]; // la cuarta va en gris
const filas = [
  {anio: 2000, categoria: "Categoría A", personas: 420000}, {anio: 2000, categoria: "Categoría B", personas: 310000},
  {anio: 2000, categoria: "Categoría C", personas: 180000}, {anio: 2000, categoria: "Otras", personas: 90000},
  {anio: 2010, categoria: "Categoría A", personas: 390000}, {anio: 2010, categoria: "Categoría B", personas: 350000},
  {anio: 2010, categoria: "Categoría C", personas: 210000}, {anio: 2010, categoria: "Otras", personas: 110000},
  {anio: 2020, categoria: "Categoría A", personas: 350000}, {anio: 2020, categoria: "Categoría B", personas: 380000},
  {anio: 2020, categoria: "Categoría C", personas: 260000}, {anio: 2020, categoria: "Otras", personas: 120000},
];

const color = categorias(CATEGORIAS); // color por categoría, nunca por posición
const g = globo({
  marca: (d) => d.anio,
  grupo: (d) => d.categoria,
  color: (d) => color(d.categoria),
  valor: (d) => d.parte, // la forma agrega parte (0 a 100) y total
  formato: "pct",
  personas: (d) => d.personas,
  universo: (d) => d.total,
  unidad: "habitantes",
});

display(barrasApiladas(filas, {
  ancho: Math.min(width, 980),
  fila: (d) => d.anio,
  categoria: (d) => d.categoria,
  valor: (d) => d.personas,
  categorias: CATEGORIAS,
  color,
  globo: g,
}));`,
  },
  "cascada": {
    ficha: "cascada",
    codigo: `import {cascada} from "./components/formas/cascada.js";
import {globo} from "./components/globo.js";
import {significado, P} from "./components/paleta.js";
import {numero} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: índice del ingreso (primer año =
// 100) y lo que suma o resta cada fuente. Los cambios suman fin - inicio.
const inicio = {etiqueta: "Ingreso de 2022", valor: 100};
const pasos = [
  {etiqueta: "Trabajo", cambio: 6.2, s: "sube"},
  {etiqueta: "Transferencias", cambio: 2.1, s: "sube"},
  {etiqueta: "Renta de la propiedad", cambio: -1.4, s: "baja"},
  {etiqueta: "Otros ingresos", cambio: 0.1, s: "igual"},
];
const fin = {etiqueta: "Ingreso de 2024", valor: 107};

const SIG = significado({baja: "resta al ingreso", sube: "suma al ingreso", gris: "sin cambio claro"});
const conSigno = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + numero(Math.abs(x), 1);
const g = globo({
  grupo: (d) => d.etiqueta,
  color: (d) => (d._tipo === "paso" ? SIG.color(d.s) : P.tinta2), // _tipo: "paso" o "total"
  valor: (d) => (d._tipo === "paso" ? d.cambio : d.valor),
  formato: (x, d) => (d._tipo === "paso" ? conSigno(x) : numero(x, 1)),
});

display(cascada(pasos, {
  ancho: width,
  inicio,
  fin,
  color: (d) => SIG.color(d.s),
  dominio: [90, 120], // FIJO; los totales van como rayas porque no empieza en cero
  rotuloEje: "Índice, ingreso de 2022 = 100",
  formatoTotal: (x) => numero(x, 1),
  formatoCambio: conSigno,
  leyenda: [{tipo: "cuadro", color: SIG.color("sube"), texto: "Suma al ingreso"}, {tipo: "cuadro", color: SIG.color("baja"), texto: "Resta al ingreso"}, {tipo: "cuadro", color: SIG.color("igual"), texto: "Sin cambio claro"}],
  globo: g,
}));`,
  },
  "likert": {
    ficha: "likert",
    codigo: `import {likert} from "./components/formas/likert.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por servicio y respuesta;
// las cinco respuestas de cada servicio suman 100.
const RESPUESTAS = ["Muy insatisfecho", "Insatisfecho", "Ni satisfecho ni insatisfecho", "Satisfecho", "Muy satisfecho"];
const reparto = {
  "Agua potable": [8, 17, 20, 43, 12],
  "Alumbrado público": [10, 22, 21, 38, 9],
  "Recolección de basura": [5, 12, 18, 49, 16],
  "Policía": [21, 30, 22, 22, 5],
};
const filas = Object.entries(reparto).flatMap(([servicio, pcts]) => pcts.map((pct, k) => ({servicio, respuesta: RESPUESTAS[k], orden: k, pct})));

// Un tono por respuesta, de la rampa divergente: el lado que baja para lo insatisfecho,
// el que sube para lo satisfecho.
const colores = [P.divergente[1], P.divergente[3], P.divergente[4], P.divergente[5], P.divergente[7]];
const g = globo({
  marca: (d) => d.servicio,
  grupo: (d) => d.respuesta,
  color: (d) => (d.orden < 2 ? P.baja : d.orden > 2 ? P.sube : P.gris),
  valor: (d) => d.pct,
  formato: "pct",
});

display(likert(filas, {
  ancho: width,
  fila: (d) => d.servicio,
  respuesta: (d) => d.respuesta,
  valor: (d) => d.pct,
  respuestas: RESPUESTAS, // de la más negativa a la más positiva, con un centro neutro
  colores,
  orden: (a, b) => b.positivo - a.positivo, // de más a menos satisfacción
  textoNegativo: "Insatisfechas",
  textoPositivo: "Satisfechas",
  globo: g,
}));`,
  },
  "reparto": {
    ficha: "treemap",
    codigo: `import {treemap} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas que cumplen la condición
// en cada entidad, con su región.
const REGIONES = ["Sur-Sureste", "Centro", "Centro-Occidente", "Norte"]; // la cuarta va en gris
const filas = [
  {region: "Sur-Sureste", entidad: "Oaxaca", num: 410000}, {region: "Sur-Sureste", entidad: "Chiapas", num: 520000},
  {region: "Sur-Sureste", entidad: "Yucatán", num: 230000}, {region: "Centro", entidad: "Puebla", num: 380000},
  {region: "Centro", entidad: "Hidalgo", num: 210000}, {region: "Centro", entidad: "Ciudad de México", num: 290000},
  {region: "Centro-Occidente", entidad: "Jalisco", num: 160000}, {region: "Centro-Occidente", entidad: "Michoacán", num: 140000},
  {region: "Norte", entidad: "Chihuahua", num: 110000}, {region: "Norte", entidad: "Sonora", num: 70000},
];

const color = categorias(REGIONES);
const g = globo({
  marca: (d) => d.entidad,
  grupo: (d) => "Región " + d.region,
  color: (d) => color(d.region),
  valor: (d) => 100 * d.num / d.total, // la forma agrega total y totalGrupo
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d.total,
  unidad: "personas que cumplen la condición",
});

display(treemap(filas, {
  ancho: width,
  grupo: (d) => d.region,
  parte: (d) => d.entidad,
  valor: (d) => d.num,
  grupos: REGIONES, // orden fijo: de aquí sale el color
  color,
  globo: g,
}));`,
  },
  "combinaciones": {
    ficha: "combinaciones",
    codigo: `import {combinaciones} from "./components/formas/combinaciones.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: las ocho combinaciones exactas de
// tres carencias (excluyentes: suman 100).
const CARENCIAS = ["Sin internet", "Hacinamiento", "Rezago educativo"];
const filas = [
  {tiene: [], pct: 41.2},
  {tiene: ["Sin internet"], pct: 18.5},
  {tiene: ["Rezago educativo"], pct: 12.9},
  {tiene: ["Sin internet", "Rezago educativo"], pct: 11.4},
  {tiene: ["Hacinamiento"], pct: 5.6},
  {tiene: ["Sin internet", "Hacinamiento"], pct: 4.1},
  {tiene: ["Hacinamiento", "Rezago educativo"], pct: 2.3},
  {tiene: ["Sin internet", "Hacinamiento", "Rezago educativo"], pct: 4.0},
];
const tiene = (d, c) => d.tiene.includes(c);
const nombre = (d) => (d.tiene.length ? d.tiene.join(" + ") : "Ninguna de las tres");

const g = globo({
  grupo: nombre,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: "pct",
});

display(combinaciones(filas, {
  ancho: width,
  condiciones: CARENCIAS, // orden fijo de las columnas de puntos
  tiene,
  valor: (d) => d.pct,
  nombre,
  tope: 50, // FIJO: largo máximo de las barras
  globo: g,
}));`,
  },
  "marimekko": {
    ficha: "marimekko",
    codigo: `import {marimekko} from "./components/formas/marimekko.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: personas (no porcentajes) por
// sector y formalidad. El alto de cada renglón sale de la suma del sector.
const PARTES = ["Empleo informal", "Empleo formal"];
const filas = [
  {sector: "Agropecuario", parte: "Empleo informal", num: 5200000}, {sector: "Agropecuario", parte: "Empleo formal", num: 900000},
  {sector: "Industria", parte: "Empleo informal", num: 3100000}, {sector: "Industria", parte: "Empleo formal", num: 6400000},
  {sector: "Comercio", parte: "Empleo informal", num: 5600000}, {sector: "Comercio", parte: "Empleo formal", num: 4300000},
  {sector: "Servicios", parte: "Empleo informal", num: 9800000}, {sector: "Servicios", parte: "Empleo formal", num: 13100000},
];
const color = (p) => (p === "Empleo informal" ? P.serie : P.apagado);

// Cada tramo lleva _parte (% del sector), _nombreParte y _total (el sector).
const g = globo({
  marca: (d) => d.sector,
  grupo: (d) => d._nombreParte,
  color: (d) => (d.parte === "Empleo informal" ? P.tonoTexto : P.tinta2),
  valor: (d) => d._parte,
  formato: "pct",
  personas: (d) => d.num,
  universo: (d) => d._total,
  unidad: "personas ocupadas del sector",
});

display(marimekko(filas, {
  ancho: width,
  grupo: (d) => d.sector,
  parte: (d) => d.parte,
  valor: (d) => d.num,
  partes: PARTES, // de izquierda a derecha
  color,
  globo: g,
}));`,
  },
  "arbol-clasificacion": {
    ficha: "arbol-clasificacion",
    codigo: `import {arbolClasificacion} from "./components/formas/arbol-clasificacion.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por hoja (agrupación
// lingüística) con su rama (familia) y sus hablantes.
const FAMILIAS = ["Yuto-nahua", "Maya", "Oto-mangue"];
const filas = [
  {familia: "Yuto-nahua", agrupacion: "Náhuatl", hablantes: 1650000},
  {familia: "Yuto-nahua", agrupacion: "Tarahumara", hablantes: 91000},
  {familia: "Yuto-nahua", agrupacion: "Huichol", hablantes: 60000},
  {familia: "Maya", agrupacion: "Maya", hablantes: 775000},
  {familia: "Maya", agrupacion: "Tseltal", hablantes: 590000},
  {familia: "Maya", agrupacion: "Tsotsil", hablantes: 550000},
  {familia: "Oto-mangue", agrupacion: "Mixteco", hablantes: 525000},
  {familia: "Oto-mangue", agrupacion: "Zapoteco", hablantes: 490000},
  {familia: "Oto-mangue", agrupacion: "Otomí", hablantes: 300000},
];

// El dato es la hoja, o {_nivel, _nombre, _valor, _hojas} para un nodo de rama.
const g = globo({
  marca: (d) => (d._nivel === 2 ? d.agrupacion : d._nombre),
  grupo: (d) => (d._nivel === 2 ? "Familia " + d.familia : d._hojas + " agrupaciones"),
  color: () => P.tonoTexto,
  valor: (d) => d._valor,
  formato: "conteo",
});

display(arbolClasificacion(filas, {
  ancho: width,
  rama: (d) => d.familia,
  hoja: (d) => d.agrupacion,
  valor: (d) => d.hablantes, // ÁREA del punto
  raiz: "Lenguas del ejemplo",
  tope: 1700000, // FIJO: el punto más grande
  ordenRamas: FAMILIAS,
  globo: g,
}));`,
  },
  "icicle": {
    ficha: "icicle",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-gD.css">
import {icicle} from "./components/formas/icicle.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: pesos por hogar al trimestre, una
// fila por componente (segundo nivel) con su fuente (primer nivel).
const FUENTES = ["Trabajo", "Transferencias", "Estimación del alquiler", "Otros ingresos"]; // la cuarta va en gris
const filas = [
  {fuente: "Trabajo", subfuente: "Trabajo subordinado", monto: 38000},
  {fuente: "Trabajo", subfuente: "Trabajo independiente", monto: 9500},
  {fuente: "Trabajo", subfuente: "Otros trabajos", monto: 1800},
  {fuente: "Transferencias", subfuente: "Jubilaciones", monto: 5200},
  {fuente: "Transferencias", subfuente: "Programas sociales", monto: 2600},
  {fuente: "Transferencias", subfuente: "Remesas", monto: 900},
  {fuente: "Estimación del alquiler", subfuente: "Estimación del alquiler", monto: 7300},
  {fuente: "Otros ingresos", subfuente: "Renta de la propiedad", monto: 1400},
  {fuente: "Otros ingresos", subfuente: "Otros", monto: 300},
];

const color = categorias(FUENTES);
// Cada bloque lleva _nivel (1 o 2), _nombre, _rama y _parteTotal (% del total).
const g = globo({
  grupo: (d) => (d._nivel === 1 || d._nombre === d._rama ? d._rama : d._rama + " · " + d._nombre),
  color: (d) => color(d._rama),
  valor: (d) => d._parteTotal,
  formato: "pct",
});

display(icicle(filas, {
  ancho: width,
  rama: (d) => d.fuente,
  parte: (d) => d.subfuente,
  valor: (d) => d.monto,
  ramas: FUENTES, // orden fijo: de aquí sale el color
  color,
  globo: g,
}));`,
  },
  "fracciones": {
    ficha: "mosaico-fracciones",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-composicion.css">
import {mosaicoFracciones, azarEstable} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {ENTIDADES} from "./components/geografia.js";
import {P} from "./components/paleta.js";
import {deCada} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: un Map de la clave de entidad (dos
// dígitos) a su dato, con el porcentaje que cumple (0 a 100). azarEstable da
// siempre el mismo número; la entidad que falte sale como Sin dato.
const valores = new Map(ENTIDADES.map((e) => [e.cve, {entidad: e.nombre, pct: 12 + 40 * azarEstable(e.cve)}]));

// El dato del globo lleva base (100 o 1,000).
const g = globo({
  grupo: (d) => d.entidad,
  color: () => P.tonoTexto,
  valor: (d) => d.pct,
  formato: (x, d) => deCada(x, d.base),
});

display(mosaicoFracciones(valores, {
  ancho: Math.min(width, 980),
  valor: (d) => d.pct,
  destacar: "20", // clave de la entidad con contorno y anotación
  rotulos: {cumple: "Cumplen la condición", resto: "No la cumplen"},
  globo: g,
}));`,
  },
  "ternario": {
    ficha: "ternario",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-composicion.css">
import {ternario} from "./components/formas/index.js";
import {globo} from "./components/globo.js";
import {categorias} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: una fila por unidad y corte, con
// las personas de cada una de las tres partes, en el orden de MOTIVOS.
const MOTIVOS = ["Motivo A", "Motivo B", "Motivo C"];
const filas = [
  {entidad: "Oaxaca", corte: 2015, partes: [3000, 5000, 2000]}, {entidad: "Oaxaca", corte: 2025, partes: [4600, 3900, 1500]},
  {entidad: "Jalisco", corte: 2015, partes: [2500, 3000, 4500]}, {entidad: "Jalisco", corte: 2025, partes: [2800, 2600, 4600]},
  {entidad: "Puebla", corte: 2015, partes: [4000, 3500, 2500]}, {entidad: "Puebla", corte: 2025, partes: [5200, 2900, 1900]},
  {entidad: "Sonora", corte: 2015, partes: [2000, 2500, 5500]}, {entidad: "Sonora", corte: 2025, partes: [2100, 2200, 5700]},
  {entidad: "Yucatán", corte: 2015, partes: [3300, 4400, 2300]}, {entidad: "Yucatán", corte: 2025, partes: [3600, 4700, 1700]},
];

const color = categorias(MOTIVOS);
// El dato del globo trae _partes (0 a 100), _mayor (índice de la mayor) y _total.
const g = globo({
  marca: (d) => d.entidad + " · " + d.corte,
  grupo: (d) => "Motivo más frecuente: " + MOTIVOS[d._mayor],
  color: (d) => color(MOTIVOS[d._mayor]),
  valor: (d) => d._partes[d._mayor],
  formato: "pct",
  personas: (d) => d.partes[d._mayor],
  universo: (d) => d._total,
  unidad: "personas de los tres motivos",
});

display(ternario(filas, {
  ancho: Math.min(width, 900),
  unidad: (d) => d.entidad,
  corte: (d) => d.corte, // la estela une los cortes de cada unidad
  partes: (d) => d.partes,
  nombres: MOTIVOS,
  color,
  destacada: "Oaxaca", // va en tinta con sus cortes rotulados
  textoResto: "Las demás entidades",
  globo: g,
}));`,
  },
  "campanas": {
    ficha: "campanas",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-a.css">
import {campanas} from "./components/formas/campanas.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pesos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: gasto trimestral promedio por
// hogar en cada rubro, para un solo grupo de hogares.
const RUBROS = ["Alimentos", "Transporte", "Educación y ocio", "Vivienda", "Salud", "Vestido"];
const filas = [
  {rubro: "Alimentos", monto: 15200},
  {rubro: "Transporte", monto: 8100},
  {rubro: "Educación y ocio", monto: 4300},
  {rubro: "Vivienda", monto: 3900},
  {rubro: "Salud", monto: 1500},
  {rubro: "Vestido", monto: 1300},
];

const g = globo({
  marca: (d) => d.rubro,
  color: () => P.tonoTexto,
  valor: (d) => d.monto,
  formato: "pesos",
});

display(campanas(filas, {
  ancho: width,
  categoria: (d) => d.rubro,
  valor: (d) => d.monto, // ALTURA de la campana
  categorias: RUBROS,
  color: () => P.serie,
  maximo: 20000, // FIJO: tope del eje
  orden: "mayor",
  formato: pesos,
  formatoEje: pesos,
  equivalencia: (d) => "≈ " + pesos(d.monto / 3) + " al mes", // renglón bajo el nombre
  rotuloAltura: "pesos por hogar al trimestre",
  globo: g,
}));`,
  },
  "acercamiento": {
    ficha: "acercamiento",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-a.css">
import {acercamiento} from "./components/formas/acercamiento.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";

// Datos inventados, solo para el ejemplo: arriba, las partes de toda la
// población; abajo, la parte que se abre repartida en subpartes EXCLUYENTES
// que suman esa parte (cada persona se cuenta una vez).
const partes = [
  {nombre: "Con discapacidad", personas: 6200000},
  {nombre: "Con limitación", personas: 13900000},
  {nombre: "Sin discapacidad ni limitación", personas: 105000000},
  {nombre: "Sin dato", personas: 900000},
];
const subpartes = [
  {nombre: "Solo caminar", personas: 1900000},
  {nombre: "Solo ver", personas: 900000},
  {nombre: "Solo oír", personas: 500000},
  {nombre: "Solo recordar", personas: 300000},
  {nombre: "Dos o más", personas: 2600000},
];
const abierta = "Con discapacidad";

// El dato del globo lleva _banda ("arriba" o "abajo"), _parte (% de su banda),
// _valor y _total.
const g = globo({
  grupo: (d) => d.nombre,
  color: (d) => (d._banda === "abajo" || d.nombre === abierta ? P.tonoTexto : P.tinta2),
  valor: (d) => d._parte,
  formato: "pct",
  personas: (d) => d._valor,
  universo: (d) => d._total,
  unidad: (d) => (d._banda === "abajo" ? "personas con discapacidad" : "habitantes"),
});

display(acercamiento(partes, {
  ancho: width,
  abierta, // la parte que se abre abajo
  subpartes,
  valor: (d) => d.personas,
  sinDato: (d) => d.nombre === "Sin dato",
  titulos: {arriba: "Toda la población, 100 %", abajo: "Las personas con discapacidad, 100 %"},
  globo: g,
}));`,
  },
  "torres": {
    ficha: "torres",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-atlas-e.css">
import {torres} from "./components/formas/torres.js";
import {globo} from "./components/globo.js";
import {categorias, P} from "./components/paleta.js";
import {pesos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: gasto trimestral por hogar de
// cada quintil en cuatro componentes. El total de la unidad es su suma.
const COMPONENTES = ["Alimentos", "Vivienda", "Transporte", "Lo demás"];
const montos = {
  1: [9800, 2100, 2600, 5200],
  2: [12600, 2900, 4300, 8100],
  3: [14800, 3600, 6200, 11500],
  4: [17300, 4700, 9100, 17000],
  5: [21900, 7400, 16800, 36000],
};
const filas = Object.entries(montos).flatMap(([q, m]) => m.map((monto, k) => ({quintil: +q, componente: COMPONENTES[k], monto})));
const totales = new Map(Object.entries(montos).map(([q, m]) => [+q, m.reduce((a, b) => a + b, 0)]));
const ROMANOS = ["I", "II", "III", "IV", "V"];

const color = categorias(["Alimentos", "Vivienda", "Transporte"]); // Lo demás va en gris
const g = globo({
  marca: (d) => "Quintil " + ROMANOS[d.quintil - 1],
  grupo: (d) => d.componente,
  color: (d) => color(d.componente),
  valor: (d) => d.monto,
  formato: "pesos",
});
// El círculo de fondo recibe {_nombre, _total}.
const gTotal = globo({marca: (d) => d._nombre, grupo: "Gasto total", color: () => P.tinta2, valor: (d) => d._total, formato: "pesos"});

display(torres(filas, {
  ancho: width,
  unidad: (d) => d.quintil,
  componente: (d) => d.componente,
  valor: (d) => d.monto, // ALTO de cada gota
  unidades: [1, 2, 3, 4, 5],
  componentes: COMPONENTES, // de arriba abajo en la columna
  nombre: (u) => "Quintil " + ROMANOS[u - 1],
  total: (u) => totales.get(u), // ÁREA del círculo
  textoTotal: (u) => pesos(totales.get(u)),
  color,
  maximo: 80000, // FIJO: no depende del filtro
  formato: pesos,
  rotuloAlto: "pesos por hogar al trimestre",
  rotuloCirculo: "Área del círculo: gasto total por hogar",
  globo: g,
  globoTotal: gTotal,
}));`,
  },
  "voronoi-silueta": {
    ficha: "voronoi-silueta",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-m.css">
import * as topojson from "npm:topojson-client";
import {voronoiSilueta} from "./components/formas/voronoi-silueta.js";
import {globo} from "./components/globo.js";
import {categorias, P} from "./components/paleta.js";

// La silueta de México sale del mapa del mundo que trae la Plantilla.
const mundo = await FileAttachment("./data/muestra/mundo.json").json();
const silueta = topojson.feature(mundo, mundo.objects.countries).features.find((f) => f.properties.iso3 === "MEX");

// Datos inventados, solo para el ejemplo: hablantes por lengua y familia.
const filas = [
  {familia: "Yuto-nahua", lengua: "Náhuatl", hablantes: 1650000}, {familia: "Yuto-nahua", lengua: "Tarahumara", hablantes: 91000},
  {familia: "Yuto-nahua", lengua: "Huichol", hablantes: 60000}, {familia: "Yuto-nahua", lengua: "Mayo", hablantes: 38000},
  {familia: "Maya", lengua: "Maya", hablantes: 775000}, {familia: "Maya", lengua: "Tseltal", hablantes: 590000},
  {familia: "Maya", lengua: "Tsotsil", hablantes: 550000}, {familia: "Maya", lengua: "Chol", hablantes: 250000},
  {familia: "Oto-mangue", lengua: "Mixteco", hablantes: 525000}, {familia: "Oto-mangue", lengua: "Zapoteco", hablantes: 490000},
  {familia: "Oto-mangue", lengua: "Otomí", hablantes: 300000}, {familia: "Oto-mangue", lengua: "Mazateco", hablantes: 237000},
  {familia: "Totonaco-tepehua", lengua: "Totonaco", hablantes: 256000}, {familia: "Totonaco-tepehua", lengua: "Tepehua", hablantes: 9000},
  {familia: "Mixe-zoque", lengua: "Mixe", hablantes: 139000}, {familia: "Mixe-zoque", lengua: "Zoque", hablantes: 74000},
];
const TRES = ["Yuto-nahua", "Maya", "Oto-mangue"]; // familias con color; las demás, neutras
const colorTres = categorias(TRES);
const color = (f) => (TRES.includes(f) ? colorTres(f) : null);
const totalFamilia = new Map();
for (const d of filas) totalFamilia.set(d.familia, (totalFamilia.get(d.familia) ?? 0) + d.hablantes);

const g = globo({
  marca: (d) => d.lengua,
  grupo: (d) => "Familia " + d.familia,
  color: (d) => (color(d.familia) ? P.tonoTexto : P.tinta2),
  valor: (d) => 100 * d.hablantes / totalFamilia.get(d.familia),
  formato: "pct",
  personas: (d) => d.hablantes,
  universo: (d) => totalFamilia.get(d.familia),
  unidad: "hablantes de la familia",
});

display(voronoiSilueta(filas, {
  ancho: width,
  grupo: (d) => d.familia,
  elemento: (d) => d.lengua,
  valor: (d) => d.hablantes, // ÁREA de la celda
  silueta,
  anclas: {"Yuto-nahua": [-106, 27], "Maya": [-91.5, 17.8], "Oto-mangue": [-97, 17.5]}, // lon, lat donde arranca cada familia
  color,
  rotularDesde: 200000, // celdas con nombre y cifra
  referencia: 100000, // cuadro de la leyenda
  unidad: "hablantes",
  textoNeutro: "Otras familias",
  globo: g,
}));`,
  },
  "arbol-radial": {
    ficha: "arbol-radial",
    codigo: `// Hoja de estilo de la forma, en el Markdown de la página:
// <link rel="stylesheet" href="./formas-autores-m.css">
import {arbolRadial} from "./components/formas/arbol-radial.js";
import {globo} from "./components/globo.js";
import {P} from "./components/paleta.js";
import {pesos} from "./components/formato.js";

// Datos inventados, solo para el ejemplo: gasto trimestral por hogar en cada
// subrubro, para un grupo de hogares (relleno) y para todos (contorno).
const RUBROS = ["Alimentos", "Vivienda", "Transporte", "Salud"];
const filas = [
  {rubro: "Alimentos", subrubro: "Carnes", monto: 3100, todos: 3600},
  {rubro: "Alimentos", subrubro: "Cereales", monto: 2200, todos: 2100},
  {rubro: "Alimentos", subrubro: "Verduras", monto: 1300, todos: 1400},
  {rubro: "Alimentos", subrubro: "Lácteos", monto: 1100, todos: 1300},
  {rubro: "Vivienda", subrubro: "Electricidad", monto: 1200, todos: 1400},
  {rubro: "Vivienda", subrubro: "Agua", monto: 500, todos: 600},
  {rubro: "Vivienda", subrubro: "Gas", monto: 900, todos: 1000},
  {rubro: "Transporte", subrubro: "Gasolina", monto: 1800, todos: 2900},
  {rubro: "Transporte", subrubro: "Pasajes", monto: 1500, todos: 1200},
  {rubro: "Transporte", subrubro: "Teléfono", monto: 800, todos: 1100},
  {rubro: "Salud", subrubro: "Medicinas", monto: 1400, todos: 700},
  {rubro: "Salud", subrubro: "Consultas", monto: 900, todos: 500},
];

const g = globo({marca: (d) => d.subrubro, grupo: "Hogares con personas con discapacidad", color: () => P.tonoTexto, valor: (d) => d.monto, formato: "pesos"});
const gTodos = globo({marca: (d) => d.subrubro, grupo: "Todos los hogares", color: () => P.tinta2, valor: (d) => d.todos, formato: "pesos"});
// El abanico de cada rubro recibe {_grupo, _valor, _referencia}.
const gRubro = globo({marca: (d) => d._grupo, grupo: "Hogares con personas con discapacidad", color: () => P.tonoTexto, valor: (d) => d._valor, formato: "pesos"});

display(arbolRadial(filas, {
  ancho: width,
  grupo: (d) => d.rubro,
  hoja: (d) => d.subrubro,
  valor: (d) => d.monto, // círculo relleno
  referencia: (d) => d.todos, // círculo de contorno
  grupos: RUBROS,
  maximo: 4500, // FIJO: el círculo mayor
  formato: pesos,
  rotularDesde: 2000, // hojas con nombre y cifras
  marcasLeyenda: [1000, 2000, 4000],
  textoValor: "Hogares con personas con discapacidad",
  textoReferencia: "Todos los hogares",
  globo: g,
  globoReferencia: gTodos,
  globoGrupo: gRubro,
}));`,
  },
};
