---
title: Conceptos y diagramas
toc: true
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>Formas para explicar un <span class="clave">concepto</span></h1>
  <p class="capitulo-entradilla">Quién cuenta en un indicador, cómo se achica el universo paso a paso y cómo se traslapan dos definiciones. Todas las cifras son datos de muestra.</p>
</header>

<!-- Tres diagramas de definición: árbol de la pregunta, embudo de universos
     y Euler de dos conjuntos. Cada uno lleva panel, globo y tabla como
     cualquier análisis. Los textos del árbol siguen la revisión de fuentes
     del libro de migración por violencia: universo de 5 años y más, cambio de
     municipio, entidad o país en los cinco años previos y causa principal
     declarada por un adulto del hogar. -->
<link rel="stylesheet" href="../formas-gE.css">

```js
import * as d3 from "npm:d3";
import {analisis} from "../components/seccion.js";
import {deGaleria} from "../components/ejemplos-codigo/index.js";
import EJEMPLOS from "../components/ejemplos-codigo/conceptos.js";
const extrasGaleria = deGaleria(EJEMPLOS);
import {globo} from "../components/globo.js";
import {panel, campo} from "../components/filtros.js";
import {P} from "../components/paleta.js";
import {personas, entero, deCada} from "../components/formato.js";
import {arbolPregunta} from "../components/formas/arbol-pregunta.js";
import {embudo} from "../components/formas/embudo.js";
import {euler} from "../components/formas/euler.js";
import {matrizMarcas} from "../components/formas/matriz-marcas.js";
import {MUESTRA} from "../components/libro.js";
import {VERIFICA_MUESTRA} from "../components/muestra.js";

// Universos y definiciones de muestra (scripts/muestra_gE.mjs).
const numeros = (r) => Object.fromEntries(Object.entries(r).map(([k, x]) => [k, ["fuente", "edad", "sexo", "universo"].includes(k) ? x : +x]));
const universos = (await FileAttachment("../data/muestra/gE_universos.csv").csv()).map(numeros);
const definiciones = (await FileAttachment("../data/muestra/gE_euler.csv").csv()).map(numeros);

// COLOR EN ESTE CAPÍTULO. Esta página no mide cambios, así que no usa los
// colores del signo (baja y sube, R95). El motivo del cambio de residencia es
// identidad: por violencia (cuenta en el indicador) va en el primer tono del
// trío, por otra causa en el segundo y sin movilidad o sin causa, en gris.
// Las dos definiciones de población indígena del diagrama de Euler también
// son identidad.
const MOTIVO = {cuenta: "por violencia", otra: "por otra causa", gris: "sin movilidad o sin causa especificada"};
const colorMotivo = (tipo) => (tipo === "cuenta" ? P.categorias[0] : tipo === "otra" ? P.categorias[1] : P.gris);
const FUENTES = [
  {valor: "2020", texto: "Censo 2020", fecha: "marzo de 2015", pregunta: "¿Por qué dejó de vivir en ese municipio o país?", clave: "clave 0601"},
  {valor: "2025", texto: "Encuesta Intercensal 2025", fecha: "octubre de 2020", pregunta: "¿Cuál fue el motivo principal por el que cambió su domicilio?", clave: "opción 14"},
];
const EDADES = [{valor: "5-17", texto: "5 a 17 años"}, {valor: "18+", texto: "18 años y más"}, {valor: "todas", texto: "5 años y más"}];
const SEXOS = [{valor: "todos", texto: "Mujeres y hombres"}, {valor: "m", texto: "Mujeres"}, {valor: "h", texto: "Hombres"}];
const fuenteDe = (v) => FUENTES.find((f) => f.valor === v);
const textoDe = (lista, v) => lista.find((x) => x.valor === v)?.texto ?? v;
// Suma de numeradores y denominadores de las filas elegidas: nunca se
// promedian porcentajes.
const sumar = (filas) => Object.fromEntries(Object.keys(filas[0] ?? {}).filter((k) => typeof filas[0][k] === "number").map((k) => [k, d3.sum(filas, (r) => r[k])]));
const elegir = (lista, v) => lista.filter((r) => r.fuente === v.fuente && (v.edad === "todas" || r.edad === v.edad) && (!v.sexo || v.sexo === "todos" || r.sexo === v.sexo));
const quienes = (v) => `${v.sexo === "m" ? "mujeres" : v.sexo === "h" ? "hombres" : "personas"} de ${textoDe(EDADES, v.edad)}`;
// Alto que se reserva antes de dibujar cada sección, medido en la página
// construida: [teléfono, escritorio, pantalla grande].
const reservar = ([angosto, medio, ancho]) => (window.innerWidth < 640 ? angosto : window.innerWidth < 1600 ? medio : ancho);
const panelBase = () => panel({grupos: [
  {leyenda: "De qué fuente", campos: [campo({id: "fuente", rotulo: "Fuente", inicial: "2020", opciones: FUENTES})]},
  {leyenda: "Entre quiénes", campos: [
    campo({id: "edad", rotulo: "Edad", inicial: "5-17", opciones: EDADES}),
    campo({id: "sexo", rotulo: "Sexo", inicial: "todos", opciones: SEXOS}),
  ]},
]});
```

<h2 id="arbol-pregunta" class="toc-anchor">Quién cuenta como migrante por violencia</h2>

```js
{
  // Sin el filtro de sexo: el reparto de mujeres y de hombres es casi igual y
  // el dibujo no cambiaría de forma legible (R70b). Está en el embudo.
  const filtros = panel({grupos: [
    {leyenda: "De qué fuente", campos: [campo({id: "fuente", rotulo: "Fuente", inicial: "2020", opciones: FUENTES})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "edad", rotulo: "Edad", inicial: "5-17", opciones: EDADES})]},
  ]});
  display(analisis({
    id: "arbol-pregunta", ...extrasGaleria("arbol-pregunta"), numero: 1, titulo: "Quién cuenta como migrante por violencia", panel: filtros, metodo: "m-fuentes", verifica: VERIFICA_MUESTRA, alto: reservar([888, 625, 542]),
    explica: ["El indicador se arma con dos preguntas del cuestionario, en orden. La primera pregunta dónde vivía cada persona cinco años antes: quien vivía en el mismo municipio no cambió de residencia y sale del camino. A quien vivía en otro municipio, otra entidad u otro país se le pregunta por qué dejó de vivir ahí, y solo quien responde inseguridad delictiva o violencia cuenta en el indicador.",
      "Cada respuesta dice cuántas personas la dieron y qué parte son de la caja de la que sale, y la barra al pie dibuja esa parte. La causa es una sola, la principal, y la declara un adulto del hogar por las niñas, niños y adolescentes. Si de 1,000,000 de personas 46,000 cambiaron de residencia y 3,000 de ellas por violencia, la caja final dice 6.5 % (3,000 de 46,000) y el indicador cuenta 3,000 personas, el 0.30 % de la población."],
    dibujar: ({v, ancho}) => {
      const f = fuenteDe(v.fuente), u = sumar(elegir(universos, v)), edad = textoDe(EDADES, v.edad);
      const cajas = [
        {id: "u", tipo: "universo", fila: 0, lado: 0, n: u.poblacion, texto: `Población de ${edad} en viviendas particulares`, frase: `es la población de ${edad} a la que se le hacen las dos preguntas`},
        {id: "q1", tipo: "pregunta", fila: 1, lado: 0, n: u.poblacion, sinCifra: true, texto: `¿En qué municipio, entidad o país vivía en ${f.fecha}?`, frase: "responde la primera pregunta"},
        {id: "sin", tipo: "gris", fila: 1, lado: 1, n: u.sin_movilidad, parte: (100 * u.sin_movilidad) / u.poblacion, texto: "En el mismo municipio: sin movilidad", frase: `de la población de ${edad} vivía en el mismo municipio cinco años antes`, padre: `la población de ${edad}`},
        {id: "q2", tipo: "pregunta", fila: 2, lado: 0, n: u.migrantes, parte: (100 * u.migrantes) / u.poblacion, texto: `En otro municipio, entidad o país. ${f.pregunta} Una sola causa, declarada por un adulto del hogar`, frase: `de la población de ${edad} cambió de municipio, de entidad o de país y responde la segunda pregunta`, padre: `la población de ${edad}`},
        {id: "otra", tipo: "otra", fila: 2, lado: 1, n: u.otra_causa, parte: (100 * u.otra_causa) / u.migrantes, texto: "Familia, trabajo, estudio u otra causa", frase: "de quienes cambiaron de residencia lo hicieron por otra causa", padre: "quienes cambiaron de residencia"},
        {id: "v", tipo: "cuenta", fila: 3, lado: 0, n: u.violencia, parte: (100 * u.violencia) / u.migrantes, casos: u.casos_violencia, texto: `Por inseguridad delictiva o violencia (${f.clave}): cuenta en el indicador`, frase: "de quienes cambiaron de residencia lo hicieron por inseguridad delictiva o violencia", padre: "quienes cambiaron de residencia"},
        {id: "ne", tipo: "gris", fila: 3, lado: 1, n: u.no_especificado, parte: (100 * u.no_especificado) / u.migrantes, casos: u.casos_no_especificado, texto: "No especificó la causa", frase: "de quienes cambiaron de residencia no especificaron la causa", padre: "quienes cambiaron de residencia"},
      ];
      const color = (tipo) => ({universo: P.tinta, pregunta: P.regla})[tipo] ?? colorMotivo(tipo);
      const g = globo({
        grupo: (c) => (c.tipo === "universo" ? "Universo" : c.tipo === "pregunta" ? "Pregunta" : MOTIVO[c.tipo]),
        color: (c) => (["cuenta", "otra", "gris"].includes(c.tipo) ? color(c.tipo) : P.tinta2),
        valor: (c) => c.parte ?? (100 * c.n) / u.poblacion, formato: "pct",
        personas: (c) => c.n, universo: (c) => (c.padre === "quienes cambiaron de residencia" ? u.migrantes : u.poblacion),
        unidad: (c) => (c.padre === "quienes cambiaron de residencia" ? "personas que cambiaron de residencia" : "habitantes"),
        precision: (c) => (c.casos != null ? {casos: c.casos} : null),
      });
      const dibujo = arbolPregunta(cajas, {
        ancho, universo: u.poblacion, color, globo: g,
        enlaces: [["u", "q1"], ["q1", "sin"], ["q1", "q2", "Otro lugar"], ["q2", "otra"], ["q2", "v"], ["q2", "ne"]],
        rotulosLeyenda: [{tipo: "cuadro", color: colorMotivo("cuenta"), texto: "Cuenta en el indicador: por violencia"}, {tipo: "cuadro", color: colorMotivo("otra"), texto: "Por otra causa"}, {tipo: "cuadro", color: colorMotivo("gris"), texto: "Sin movilidad o sin causa"}, {tipo: "cuadro", color: P.apagado, texto: "Barra: parte de la caja de la que sale"}],
      });
      return {
        figura: {
          titulo: "Las dos preguntas que deciden quién cuenta como migrante por violencia",
          subtitulo: `${f.texto} · personas de ${edad} · residencia en ${f.fecha} y en la fecha de la entrevista`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada caja es una pregunta o una respuesta del cuestionario, con las personas que dieron esa respuesta.",
          cuerpo: dibujo,
        },
        tabla: {filas: cajas.filter((c) => !c.sinCifra), columnas: [
          {titulo: "Caja", valor: (c) => c.texto, texto: true},
          {titulo: "Personas", valor: (c) => c.n, formato: "conteo"},
          {titulo: "Parte de la caja de la que sale", valor: (c) => c.parte, formato: "pct"},
          {titulo: "Parte de la población", valor: (c) => (100 * c.n) / u.poblacion, formato: "pct"},
          {titulo: "Casos en la muestra", valor: (c) => ({u: u.casos_poblacion, sin: null, q2: u.casos_migrantes, otra: null, v: u.casos_violencia, ne: u.casos_no_especificado})[c.id], formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="embudo" class="toc-anchor">Cómo se llega de la población a quienes cambiaron por violencia</h2>

```js
{
  const filtros = panelBase();
  display(analisis({
    id: "embudo", ...extrasGaleria("embudo"), numero: 2, titulo: "Cómo se llega de la población a quienes cambiaron por violencia", panel: filtros, metodo: "m-fuentes", verifica: VERIFICA_MUESTRA, alto: reservar([615, 498, 453]),
    explica: ["Cada renglón es un paso, y su barra son todas las personas de ese paso. La parte en color son las que siguen al renglón de abajo, que las amplía a todo el ancho, y el texto de cada renglón dice cuántas de cada 100 del paso anterior siguieron. Así se ve por qué la cifra final es pequeña: si de 100 personas 5 cambiaron de residencia, y de esas 5, 1 lo hizo por violencia, el indicador es 1 de cada 100.",
      "El primer paso es la población de la edad elegida. El segundo, quienes vivían en otro municipio, entidad o país cinco años antes. El tercero, quienes declararon una causa, y el último, quienes declararon inseguridad delictiva o violencia."],
    dibujar: ({v, ancho}) => {
      const f = fuenteDe(v.fuente), u = sumar(elegir(universos, v)), edad = textoDe(EDADES, v.edad);
      const pasos = [
        {paso: `Población de ${edad}`, n: u.poblacion, casos: u.casos_poblacion},
        {paso: "Cambiaron de municipio, de entidad o de país", n: u.migrantes, casos: u.casos_migrantes},
        {paso: "Declararon una causa", n: u.migrantes - u.no_especificado, casos: u.casos_migrantes - u.casos_no_especificado},
        {paso: "Por inseguridad delictiva o violencia", n: u.violencia, casos: u.casos_violencia},
      ];
      const ultimo = pasos.length - 1;
      const color = (i) => (i >= ultimo - 1 ? colorMotivo("cuenta") : P.serie);
      const g = globo({
        grupo: (d) => d.paso, color: (d) => (d.i === ultimo ? colorMotivo("cuenta") : P.tonoTexto),
        valor: (d) => (d.i === 0 ? 100 : (100 * d.n) / d.anterior.n), formato: "pct",
        personas: (d) => d.n, universo: (d) => (d.anterior ? d.anterior.n : null),
        // El total de cada paso es el paso anterior, nombrado en pocas palabras.
        unidad: (d) => ["habitantes", "habitantes", "personas que cambiaron de residencia", "personas que dieron causa"][d.i],
        precision: (d) => ({casos: d.casos}),
      });
      // Cada renglón dice en palabras llanas qué parte del anterior siguió.
      const k = (f) => deCada(f.deAnterior, 100);
      const frases = [() => `Población de ${edad}`, (f) => `De ella, ${k(f)} cambiaron de municipio, de entidad o de país`,
        (f) => `De ellas, ${k(f)} declararon una causa`, (f) => `De ellas, ${k(f)} cambiaron por inseguridad delictiva o violencia`];
      const dibujo = embudo(pasos, {ancho, color, globo: g, frase: (f) => frases[f.i](f),
        rotulosLeyenda: [{tipo: "cuadro", color: P.serie, texto: "Siguen al renglón de abajo"}, {tipo: "cuadro", color: colorMotivo("cuenta"), texto: "Llega al indicador: por violencia"}, {tipo: "cuadro", color: P.apagado, texto: "No siguen"}]});
      return {
        figura: {
          titulo: "De la población a quienes cambiaron de residencia por violencia, paso a paso",
          subtitulo: `${f.texto} · ${quienes(v)} · cambio de residencia desde ${f.fecha}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra son las personas de un paso, y su parte en color, las que siguen al renglón de abajo.",
          cuerpo: dibujo,
        },
        tabla: {filas: pasos, columnas: [
          {titulo: "Paso", valor: (d) => d.paso, texto: true},
          {titulo: "Personas", valor: (d) => d.n, formato: "conteo"},
          {titulo: "Parte del paso anterior", valor: (d) => { const i = pasos.indexOf(d); return i ? (100 * d.n) / pasos[i - 1].n : null; }, formato: "pct"},
          {titulo: "Parte de la población", valor: (d) => (100 * d.n) / pasos[0].n, formato: "pct"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="euler" class="toc-anchor">Cuántas personas hablan una lengua indígena, se consideran indígenas o las dos cosas</h2>

```js
{
  const UNIVERSOS = [
    {valor: "poblacion", texto: "Toda la población", frase: (e) => `la población de ${e}`},
    {valor: "migrantes", texto: "Cambiaron de residencia", frase: (e) => `las personas de ${e} que cambiaron de residencia`},
    {valor: "violencia", texto: "Cambiaron por violencia", frase: (e) => `las personas de ${e} que cambiaron de residencia por violencia`},
  ];
  const filtros = panel({grupos: [
    {leyenda: "De qué fuente", campos: [campo({id: "fuente", rotulo: "Fuente", inicial: "2020", opciones: FUENTES})]},
    {leyenda: "Entre quiénes", campos: [
      campo({id: "universo", rotulo: "Universo", inicial: "violencia", opciones: UNIVERSOS}),
      campo({id: "edad", rotulo: "Edad", inicial: "5-17", opciones: EDADES}),
    ]},
  ]});
  display(analisis({
    id: "euler", ...extrasGaleria("euler"), numero: 3, titulo: "Cuántas personas hablan una lengua indígena, se consideran indígenas o las dos cosas", panel: filtros, metodo: "m-fuentes", verifica: VERIFICA_MUESTRA, alto: reservar([787, 632, 456]),
    explica: ["Son dos maneras de contar a la población indígena. El círculo A son las personas que hablan una lengua indígena y el círculo B, las que se consideran indígenas. El área de cada círculo es su número de personas y la parte donde se enciman, quienes cumplen las dos. Si 100 personas hablan una lengua indígena y 83 de ellas también se consideran indígenas, la parte común es de 83 y “Solo A” es de 17.",
      "Las áreas se comparan dentro de la figura: la escala se ajusta para que el círculo mayor llene el alto, porque los universos difieren en cientos de veces. Las cifras de cada zona están junto al dibujo y en la tabla."],
    dibujar: ({v, ancho}) => {
      const f = fuenteDe(v.fuente), edad = textoDe(EDADES, v.edad), U = UNIVERSOS.find((x) => x.valor === v.universo);
      const d = sumar(definiciones.filter((r) => r.universo === v.universo && r.fuente === v.fuente && (v.edad === "todas" || r.edad === v.edad)));
      const colorA = P.categorias[0], colorB = P.categorias[1];
      const dibujo = euler({a: {nombre: "Habla una lengua indígena", n: d.hli}, b: {nombre: "Se considera indígena", n: d.auto}, ambos: d.ambos, universo: d.total}, {
        ancho, colorA, colorB, apellido: "del universo",
        globo: globo({
          grupo: (z) => z.zona, color: (z) => z.color,
          valor: (z) => (100 * z.n) / z.universo, formato: "pct",
          personas: (z) => z.n, universo: (z) => z.universo,
          unidad: {poblacion: "habitantes", migrantes: "personas que cambiaron de residencia", violencia: "personas desplazadas por violencia"}[v.universo] ?? "personas",
        }),
      });
      const z = dibujo.zonas ?? {};
      const filas = [
        {zona: "A · Habla una lengua indígena", n: d.hli, casos: d.casos_hli}, {zona: "B · Se considera indígena", n: d.auto, casos: d.casos_auto},
        {zona: "Las dos condiciones", n: z.ambos?.n, casos: d.casos_ambos}, {zona: "Solo A", n: z.a?.n, casos: null}, {zona: "Solo B", n: z.b?.n, casos: null},
      ];
      return {
        figura: {
          titulo: "Personas que hablan una lengua indígena y personas que se consideran indígenas",
          subtitulo: `${f.texto} · ${U.texto.toLowerCase()} · ${edad} · ${entero(d.total)} personas en el universo`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · el área de cada círculo es su número de personas y la parte encimada, quienes cumplen las dos condiciones.",
          cuerpo: dibujo,
        },
        tabla: {filas, columnas: [
          {titulo: "Zona", valor: (r) => r.zona, texto: true},
          {titulo: "Personas", valor: (r) => r.n, formato: "conteo"},
          {titulo: "Parte del universo", valor: (r) => (100 * r.n) / d.total, formato: "pct"},
          {titulo: "Casos en la muestra", valor: (r) => r.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="matriz-marcas" class="toc-anchor">Qué pregunta cada fuente</h2>

```js
{
  // Matriz de marcas (formas/matriz-marcas.js): una columna por fuente y un
  // renglón por rasgo; la FORMA de la marca dice el estado. No lleva cifras:
  // compara definiciones. Fuentes y rasgos de muestra.
  const FUENTES_M = [
    {id: "censo", cabeza: ["Censo", "2020"], corto: "Censo 2020"},
    {id: "intercensal", cabeza: ["Intercensal", "2025"], corto: "Intercensal 2025"},
    {id: "hogares", cabeza: ["Encuesta de", "hogares"], corto: "Encuesta de hogares"},
    {id: "tecnologia", cabeza: ["Encuesta de", "tecnologías"], corto: "Encuesta de tecnologías"},
    {id: "registro", cabeza: ["Registro", "administrativo"], corto: "Registro"},
  ];
  const VISTAS_M = {
    preguntas: {texto: "Qué pregunta", filas: [
      {id: "lengua", texto: "Habla una lengua indígena", corto: "Lengua"},
      {id: "auto", texto: "Se considera indígena", corto: "Se considera"},
      {id: "afro", texto: "Se considera afrodescendiente", corto: "Afro"},
      {id: "padres", texto: "Lengua de los padres", corto: "Padres"},
    ], estados: {
      censo: {lengua: "cuenta", auto: "cuenta", afro: "cuenta", padres: "no"}, intercensal: {lengua: "cuenta", auto: "cuenta", afro: "cuenta", padres: "no"},
      hogares: {lengua: "cuenta", auto: "aparte", afro: "no", padres: "no"}, tecnologia: {lengua: "aparte", auto: "no", afro: "no", padres: "no"},
      registro: {lengua: "no", auto: "aparte", afro: "no", padres: "cuenta"}}},
    quien: {texto: "Quién responde", filas: [
      {id: "todos", texto: "Por cada integrante del hogar", corto: "Cada integrante"},
      {id: "elegida", texto: "Una persona elegida", corto: "Una elegida"},
      {id: "propia", texto: "La propia persona", corto: "La persona"},
    ], estados: {
      censo: {todos: "cuenta", elegida: "no", propia: "no"}, intercensal: {todos: "cuenta", elegida: "no", propia: "no"},
      hogares: {todos: "cuenta", elegida: "no", propia: "aparte"}, tecnologia: {todos: "no", elegida: "cuenta", propia: "no"},
      registro: {todos: "no", elegida: "no", propia: "cuenta"}}},
  };
  const ESTADOS_M = {
    cuenta: {forma: "lleno", color: () => P.serie, cifra: "La pregunta y la usa", leyenda: "La pregunta y entra en el indicador"},
    aparte: {forma: "hueco", color: () => P.comparacion, cifra: "La pregunta aparte", leyenda: "La pregunta aparte, sin sumarla"},
    no: {forma: "chico", color: () => P.apagado, cifra: "No la pregunta", leyenda: "No la pregunta"},
  };
  const filtros = panel({grupos: [{leyenda: "Qué se compara", campos: [
    campo({id: "vista", rotulo: "Comparar", inicial: "preguntas", opciones: Object.entries(VISTAS_M).map(([valor, x]) => ({valor, texto: x.texto}))}),
  ]}]});
  display(analisis({
    id: "matriz-marcas", ...extrasGaleria("matriz-marcas"), numero: 4, titulo: "Qué pregunta cada fuente", panel: filtros, metodo: "m-fuentes", verifica: VERIFICA_MUESTRA,
    explica: [
      "Cada columna es una fuente y cada renglón, un rasgo de su cuestionario. El punto lleno dice que la fuente lo pregunta y lo usa en el indicador; el anillo, que lo pregunta aparte y no lo suma, y el punto chico gris, que no lo pregunta. No hay cifras: la figura compara definiciones, para saber qué fuentes se pueden poner lado a lado.",
      "La forma de la marca repite lo que dice el color, así que se lee también en blanco y negro. El globo nombra la fuente, el rasgo y su estado.",
    ],
    dibujar: ({v, ancho}) => {
      const vista = VISTAS_M[v.vista];
      const datos = FUENTES_M.flatMap((f) => vista.filas.map((r) => ({f, fila: r, estado: vista.estados[f.id][r.id]})));
      const g = globo({marca: (d) => d.f.corto, grupo: (d) => d.fila.texto, color: (d) => ESTADOS_M[d.estado].color(), valor: () => 1, formato: (x, d) => ESTADOS_M[d.estado].cifra});
      return {
        figura: {
          titulo: "Qué pregunta cada fuente sobre la pertenencia indígena",
          subtitulo: `${vista.texto} · cinco fuentes de muestra`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada columna es una fuente y cada marca, lo que pregunta su cuestionario.",
          cuerpo: matrizMarcas(datos, {ancho, columna: (d) => d.f.id, fila: (d) => d.fila.id, estado: (d) => d.estado,
            columnas: FUENTES_M, filas: vista.filas, estados: ESTADOS_M, ordenLeyenda: ["cuenta", "aparte", "no"], globo: g}),
        },
        tabla: {filas: datos, columnas: [
          {titulo: "Fuente", valor: (d) => d.f.corto, texto: true},
          {titulo: "Rasgo", valor: (d) => d.fila.texto, texto: true},
          {titulo: "Estado", valor: (d) => ESTADOS_M[d.estado].leyenda, texto: true},
        ]},
      };
    },
  }));
}
```

---

<link rel="stylesheet" href="../formas-autores-p.css">

```js
import {diagramaCausal, cadena as cadenaDe} from "../components/formas/diagrama-causal.js";
// De las carencias a la pobreza multidimensional, según la metodología de
// medición del CONEVAL: qué se mide en cada persona, cómo se compara con los
// umbrales y en qué grupo queda. Las capas NO se escriben: el componente las
// calcula por el camino más largo desde lo que se mide.
const POBREZA_D = {
  nodos: [
    {id: "canasta", texto: "Valor de las canastas alimentaria y no alimentaria", tipo: "antecedente"},
    {id: "ingreso", texto: "Ingreso corriente por persona", tipo: "medida"},
    {id: "educacion", texto: "Rezago educativo", tipo: "medida"},
    {id: "salud", texto: "Sin acceso a los servicios de salud", tipo: "medida"},
    {id: "seguridad", texto: "Sin acceso a la seguridad social", tipo: "medida"},
    {id: "vivienda", texto: "Carencia por calidad y espacios de la vivienda", tipo: "medida"},
    {id: "servicios", texto: "Carencia por servicios básicos en la vivienda", tipo: "medida"},
    {id: "alimentacion", texto: "Carencia por acceso a la alimentación nutritiva y de calidad", tipo: "medida"},
    {id: "cohesion", texto: "Cohesión social del municipio o la entidad", tipo: "contexto"},
    {id: "lineas", texto: "Ingreso frente a las líneas de pobreza", tipo: "paso"},
    {id: "conteo", texto: "Número de carencias sociales", tipo: "paso"},
    {id: "bajo-lp", texto: "Ingreso menor a la línea de pobreza por ingresos", tipo: "paso"},
    {id: "sobre-lp", texto: "Ingreso igual o mayor a la línea de pobreza por ingresos", tipo: "paso"},
    {id: "bajo-lpe", texto: "Ingreso menor a la línea de pobreza extrema por ingresos", tipo: "paso"},
    {id: "una", texto: "Una carencia social o más", tipo: "paso"},
    {id: "ninguna", texto: "Ninguna carencia social", tipo: "paso"},
    {id: "tres", texto: "Tres carencias sociales o más", tipo: "paso"},
    {id: "pobreza", texto: "Pobreza", tipo: "resultado"},
    {id: "vul-carencias", texto: "Vulnerable por carencias sociales", tipo: "resultado"},
    {id: "vul-ingresos", texto: "Vulnerable por ingresos", tipo: "resultado"},
    {id: "no-pobre", texto: "No pobre y no vulnerable", tipo: "resultado"},
    {id: "extrema", texto: "Pobreza extrema", tipo: "resultado"},
    {id: "moderada", texto: "Pobreza moderada", tipo: "resultado"},
  ],
  aristas: [
    {de: "canasta", a: "lineas"}, {de: "ingreso", a: "lineas"},
    ...["educacion", "salud", "seguridad", "vivienda", "servicios", "alimentacion"].map((de) => ({de, a: "conteo"})),
    {de: "lineas", a: "bajo-lp"}, {de: "lineas", a: "sobre-lp"}, {de: "lineas", a: "bajo-lpe"},
    {de: "conteo", a: "una"}, {de: "conteo", a: "ninguna"}, {de: "conteo", a: "tres"},
    {de: "bajo-lp", a: "pobreza"}, {de: "una", a: "pobreza"},
    {de: "sobre-lp", a: "vul-carencias"}, {de: "una", a: "vul-carencias"},
    {de: "bajo-lp", a: "vul-ingresos"}, {de: "ninguna", a: "vul-ingresos"},
    {de: "sobre-lp", a: "no-pobre"}, {de: "ninguna", a: "no-pobre"},
    {de: "pobreza", a: "extrema"}, {de: "bajo-lpe", a: "extrema"}, {de: "tres", a: "extrema"},
    {de: "pobreza", a: "moderada"},
    {de: "cohesion", a: "pobreza", tipo: "contexto"},
  ],
};
```

<h2 id="diagrama-causal" class="toc-anchor">De las carencias a la pobreza multidimensional</h2>

```js
{
  const TIPOS_D = {
    antecedente: {texto: "Antecedente", rotulo: "Antecedente", color: () => P.serie, antecedente: true},
    contexto: {texto: "Contexto del territorio", rotulo: "Contexto", color: () => P.serie, antecedente: true},
    medida: {texto: "Lo que se mide en cada persona"},
    paso: {texto: "Comparación o umbral", fondo: () => P.fondo, borde: true},
    resultado: {texto: "Grupo en el que queda la persona", negrita: true},
  };
  const TIPOS_ARISTA_D = {contexto: {texto: "Se lee junto con el resultado, sin clasificar", punteada: true}};
  const nombreD = new Map(POBREZA_D.nodos.map((n) => [n.id, n.texto]));
  const opcionesD = [
    {valor: "ninguna", texto: "Ninguna"},
    {grupo: "Grupo en el que queda la persona", opciones: POBREZA_D.nodos.filter((n) => n.tipo === "resultado").map((n) => ({valor: n.id, texto: n.texto}))},
    {grupo: "Lo que se mide", opciones: POBREZA_D.nodos.filter((n) => ["medida", "antecedente", "contexto"].includes(n.tipo)).map((n) => ({valor: n.id, texto: n.texto}))},
  ];
  const filtros = panel({grupos: [
    {leyenda: "Qué se resalta", campos: [campo({id: "cadena", rotulo: "Cadena de", inicial: "ninguna", opciones: opcionesD})]},
  ]});
  display(analisis({
    id: "diagrama-causal", ...extrasGaleria("diagrama-causal"), numero: 5, titulo: "De las carencias a la pobreza multidimensional", panel: filtros, metodo: "m-fuentes", verifica: VERIFICA_MUESTRA, alto: reservar([1481, 964, 713]),
    entrada: "Forma experimental: un diagrama de causas y consecuencias, calculado por capas a partir de la lista de nodos y flechas.",
    explica: ["El diagrama se lee de izquierda a derecha; en un teléfono, las cajas se apilan en el mismo orden y las flechas bajan por la derecha. A la izquierda está lo que se mide en cada persona: su ingreso y seis carencias sociales. En medio, las comparaciones: el ingreso frente a las dos líneas de pobreza y el número de carencias. A la derecha, el grupo en el que queda la persona. Una flecha dice que la caja de donde sale entra en la caja a la que llega. Por ejemplo, una persona está en pobreza si su ingreso es menor a la línea de pobreza por ingresos y tiene al menos una carencia, y en pobreza extrema si además su ingreso es menor a la línea de pobreza extrema y tiene tres carencias o más.",
      "Las cajas y flechas en color son antecedentes: el valor de las canastas fija las líneas de pobreza, y la cohesión social se mide en el municipio o la entidad y se lee junto con la pobreza, pero no decide en qué grupo queda nadie (por eso su flecha es punteada). Al pasar el cursor o enfocar una caja se resaltan todas sus causas y todas sus consecuencias; el filtro deja una cadena resaltada.",
      "El diagrama no tiene cifras: no dice cuántas personas hay en cada caja. El lugar de cada caja lo calcula el componente para que las flechas se crucen lo menos posible; la altura y el orden dentro de una columna no miden nada. La tabla lista cada caja con lo que entra en ella y lo que sale de ella."],
    dibujar: ({v, ancho}) => {
      const foco = v.cadena === "ninguna" ? null : v.cadena;
      const ch = foco ? cadenaDe(POBREZA_D.aristas, foco) : null;
      const g = globo({
        marca: (d) => d.texto, grupo: (d) => d._tipo.texto, color: (d) => (d._tipo.antecedente ? d._color : P.tinta2),
        valor: () => 1, formato: (x, d) => `${d._entradas ? `Viene de ${d._entradas}` : "Punto de partida"} · ${d._salidas ? `lleva a ${d._salidas}` : "punto de llegada"}`,
      });
      const filas = POBREZA_D.nodos.map((n) => ({...n,
        viene: POBREZA_D.aristas.filter((e) => e.a === n.id).map((e) => nombreD.get(e.de)),
        lleva: POBREZA_D.aristas.filter((e) => e.de === n.id).map((e) => nombreD.get(e.a))}));
      const dibujo = diagramaCausal(POBREZA_D, {ancho: Math.min(ancho, 1100), tipos: TIPOS_D, tiposArista: TIPOS_ARISTA_D, foco, globo: g});
      const paso = (n) => (dibujo.capas?.get(n.id) ?? 0) + 1;
      return {
        figura: {
          titulo: "De las carencias a la pobreza multidimensional: qué se mide, cómo se compara y en qué grupo queda cada persona",
          subtitulo: `Metodología de medición multidimensional de la pobreza del CONEVAL · ${foco ? `resaltada la cadena de «${nombreD.get(foco)}»: ${ch.antes.size} cajas antes y ${ch.despues.size} después` : "sin cadena resaltada"}`,
          sello: MUESTRA,
          pie: "Esquema de la Plantilla con la metodología del CONEVAL · cada caja es un concepto y cada flecha dice qué entra en qué; los antecedentes van en color.",
          cuerpo: dibujo,
        },
        tabla: {filas: d3.sort(filas, paso), columnas: [
          {titulo: "Caja", valor: (d) => d.texto, texto: true},
          {titulo: "Tipo", valor: (d) => TIPOS_D[d.tipo].texto, texto: true},
          {titulo: "Paso", valor: paso, formato: "conteo"},
          {titulo: "Viene de", valor: (d) => d.viene.join("; ") || "Punto de partida", texto: true},
          {titulo: "Lleva a", valor: (d) => d.lleva.join("; ") || "Punto de llegada", texto: true},
        ]},
      };
    },
  }));
}
```
