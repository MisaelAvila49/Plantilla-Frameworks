---
title: Parte de un todo
toc: true
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>Formas para ver las <span class="clave">partes de un todo</span></h1>
  <p class="capitulo-entradilla">Cómo se reparte un total entre muchas partes, qué explica su cambio, qué tan satisfechas están las personas, qué combinaciones de carencias se acumulan, cómo se organiza una clasificación y hacia cuál de tres partes se mueve cada entidad. Todas las cifras son datos de muestra.</p>
</header>

<link rel="stylesheet" href="../formas-composicion.css">
<link rel="stylesheet" href="../formas-gD.css">
<link rel="stylesheet" href="../formas-atlas-a.css">
<link rel="stylesheet" href="../formas-atlas-e.css">
<link rel="stylesheet" href="../formas-autores-m.css">

```js
import * as d3 from "npm:d3";
import {analisis} from "../components/seccion.js";
import {deGaleria} from "../components/ejemplos-codigo/index.js";
import EJEMPLOS from "../components/ejemplos-codigo/parte-todo.js";
const extrasGaleria = deGaleria(EJEMPLOS);
import {panel, campo, conDato} from "../components/filtros.js";
import {globo} from "../components/globo.js";
import {categorias, significado, sentido, P, NOMBRE_COLOR} from "../components/paleta.js";
import {pct, entero, deCada, puntos, margen, pesos, numero} from "../components/formato.js";
import {treemap, barrasApiladas, mosaicoFracciones, ternario} from "../components/formas/index.js";
import {likert} from "../components/formas/likert.js";
import {cascada} from "../components/formas/cascada.js";
import {marimekko} from "../components/formas/marimekko.js";
import {combinaciones} from "../components/formas/combinaciones.js";
import {icicle} from "../components/formas/icicle.js";
import {arbolClasificacion} from "../components/formas/arbol-clasificacion.js";
import {REGIONES, ENTIDADES} from "../components/geografia.js";
import {MUESTRA} from "../components/libro.js";
import {leerIndicador, leerComposicion, UNIVERSO, VERIFICA_MUESTRA} from "../components/muestra.js";
import {leerFraccionesEntidades, leerComposicionEntidades, MOTIVOS} from "../components/muestra-composicion.js";

const indicador = leerIndicador(await FileAttachment("../data/muestra/indicador.csv").csv());
const composicion = leerComposicion(await FileAttachment("../data/muestra/composicion.csv").csv());
// El color de identidad se reparte por ENTIDAD: la lista es fija y no
// depende de cuántas filas tenga cada grupo en la vista.
const CATEGORIAS = ["Categoría A", "Categoría B", "Categoría C", "Otras"];
const colorCategoria = categorias(CATEGORIAS);
const colorRegion = categorias(REGIONES);
// Significado del color en esta página: del lado que baja (P.baja), lo que
// resta al ingreso de los hogares y las respuestas hacia la insatisfacción;
// del lado que sube (P.sube), lo que suma al ingreso y las respuestas hacia
// la satisfacción; gris, la respuesta neutra o un cambio que no supera el
// margen de error. Las demás secciones usan identidad, el tono de tema o
// gris, nunca los colores del signo.
const SIG = significado({baja: "resta o insatisfacción", sube: "suma o satisfacción", gris: "neutro o sin cambio claro"});
const mayuscula = (t) => String(t ?? "").replace(/^./, (c) => c.toUpperCase());
const aNumero = (x) => (x === "" || x == null ? null : +x);
// Alto que se reserva a cada sección antes de dibujarse, medido con los
// filtros por omisión en 390, 1366 y 1920 px. Cuanto más se acerca al alto
// final, menos tiene que compensar el anclaje de scroll cuando la sección se
// dibuja por encima de la vista (docs/scroll-bug.md, «Pendiente»).
const reservar = ([angosto, medio, ancho]) => (window.innerWidth < 640 ? angosto : window.innerWidth < 1600 ? medio : ancho);
```

```js
// Ingreso corriente trimestral promedio por hogar (scripts/muestra_gD.mjs),
// con la forma de la ENIGH, en pesos de 2024: una fila por grupo de hogares,
// edición, fuente y subfuente. Lo usan la cascada y el icicle.
const ingreso = (await FileAttachment("../data/muestra/gD_ingreso.csv").csv()).map((r) => ({
  grupo: r.grupo, anio: +r.anio, fuente: r.fuente, subfuente: r.subfuente, monto: +r.monto, ee: +r.ee, hogares: +r.hogares, casos: +r.casos,
}));
const GRUPOS_HOGAR = ["Todos los hogares", "Decil I", "Decil X"];
const textoGrupo = {"Todos los hogares": "Todos los hogares", "Decil I": "Hogares del decil I (el de menos ingreso)", "Decil X": "Hogares del decil X (el de más ingreso)"};
const FUENTES = ["Trabajo", "Transferencias", "Estimación del alquiler", "Renta de la propiedad", "Otros ingresos"];
```

<h2 id="composicion" class="toc-anchor">Cómo cambia la composición año con año</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "Nacional", opciones: [{valor: "Nacional", texto: "Todo el país"}, ...REGIONES]})]},
  ]});
  display(analisis({
    id: "composicion", ...extrasGaleria("composicion"), numero: 1, titulo: "Cómo cambia la composición año con año", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([493, 401, 382]),
    explica: "Cada barra es un año y suma 100 %. Los tramos son las categorías en que se reparte el total de ese año. Si el tramo de la categoría A mide 40 %, de cada 100 personas, 40 están en esa categoría. Los tramos conservan su color y su orden en todos los años.",
    dibujar: ({v, ancho}) => {
      const filas = composicion.filter((r) => r.region === v.region);
      const g = globo({
        marca: (d) => d.anio, grupo: (d) => d.categoria, color: (d) => colorCategoria(d.categoria),
        valor: (d) => d.parte, formato: "pct",
        personas: (d) => d.personas, universo: (d) => d.total, unidad: "habitantes",
      });
      const totales = d3.rollup(filas, (f) => d3.sum(f, (r) => r.personas), (r) => r.anio);
      return {
        figura: {
          titulo: "Reparto del total por categoría, por año",
          subtitulo: `${v.region === "Nacional" ? "Todo el país" : `Región ${v.region}`} · 2000 - 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es un año y suma 100 %; cada tramo es la parte del total que corresponde a una categoría.",
          cuerpo: barrasApiladas(filas, {ancho: Math.min(ancho, 980), fila: (d) => d.anio, categoria: (d) => d.categoria, valor: (d) => d.personas, categorias: CATEGORIAS, color: colorCategoria, globo: g}),
        },
        tabla: {filas, columnas: [
          {titulo: "Año", valor: (d) => d.anio, texto: true},
          {titulo: "Categoría", valor: (d) => d.categoria, texto: true},
          {titulo: "Personas", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Parte del año", valor: (d) => 100 * d.personas / totales.get(d.anio), formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="cascada" class="toc-anchor">De dónde salió el cambio en el ingreso de los hogares</h2>

```js
{
  const TRAMOS = [{valor: "2022-2024", texto: "De 2022 a 2024"}, {valor: "2020-2022", texto: "De 2020 a 2022"}, {valor: "2018-2020", texto: "De 2018 a 2020"}];
  // Dominio FIJO del índice (el primer año vale 100). Medido sobre todos los
  // grupos y tramos de la muestra: el acumulado va de 95.1 a 113.0.
  const DOMINIO_CASCADA = [90, 120];
  // Signo según lo que se ESCRIBE: un cambio que redondea a cero no lleva
  // signo (nunca «−0.0»).
  const conSigno = (x, f) => { const t = f(Math.abs(x)); return `${/[1-9]/.test(t) ? (x < 0 ? "−" : "+") : ""}${t}`; };
  const filtros = panel({grupos: [
    {leyenda: "Qué hogares y entre qué años", campos: [
      campo({id: "grupo", rotulo: "Hogares", inicial: "Todos los hogares", opciones: GRUPOS_HOGAR.map((x) => ({valor: x, texto: x === "Todos los hogares" ? x : `${x} de ingreso`}))}),
      campo({id: "tramo", rotulo: "Entre qué ediciones", inicial: "2022-2024", opciones: TRAMOS}),
    ]},
  ]});
  display(analisis({
    id: "cascada", ...extrasGaleria("cascada"), numero: 2, titulo: "De dónde salió el cambio en el ingreso de los hogares", panel: filtros, metodo: "m-cambio", verifica: VERIFICA_MUESTRA, alto: reservar([701, 471, 452]),
    explica: [`El primer renglón es el ingreso promedio por hogar del primer año y vale 100. Cada renglón de abajo es una fuente de ingreso: su barra arranca donde terminó la anterior y avanza lo que esa fuente sumó (${NOMBRE_COLOR.sube}) o retrocede lo que restó (${NOMBRE_COLOR.baja}). El último renglón es el ingreso del segundo año. Si el trabajo pasó de 50,000 a 55,000 pesos en hogares que ganaban 70,000, su barra mide +7.1, porque 5,000 es 7.1 % de 70,000.`,
      "Los montos están en pesos de 2024, así que el cambio no es inflación. El eje empieza en 90 para que se vean las fuentes chicas, y por eso los dos totales van como rayas y no como barras. Una fuente cuyo cambio no supera el margen de error va en gris."],
    dibujar: ({v, ancho}) => {
      const [a, b] = v.tramo.split("-").map(Number);
      const porFuente = (anio) => d3.rollup(ingreso.filter((r) => r.grupo === v.grupo && r.anio === anio),
        (f) => ({monto: d3.sum(f, (r) => r.monto), ee: Math.hypot(...f.map((r) => r.ee)), casos: f[0].casos, hogares: f[0].hogares}), (r) => r.fuente);
      const A = porFuente(a), B = porFuente(b);
      const totalA = d3.sum(A.values(), (x) => x.monto), totalB = d3.sum(B.values(), (x) => x.monto);
      const pasos = FUENTES.map((f) => {
        const x = A.get(f), y = B.get(f);
        return {etiqueta: f, cambio: 100 * (y.monto - x.monto) / totalA, a: x.monto, b: y.monto, eeA: x.ee, eeB: y.ee, s: sentido(x.monto, y.monto, {eeA: x.ee, eeB: y.ee}), casos: y.casos};
      });
      const inicio = {etiqueta: `Ingreso de ${a}`, valor: 100, monto: totalA, casos: [...A.values()][0].casos};
      const fin = {etiqueta: `Ingreso de ${b}`, valor: 100 * totalB / totalA, monto: totalB, casos: [...B.values()][0].casos};
      const g = globo({
        grupo: (d) => d.etiqueta,
        color: (d) => (d._tipo === "paso" ? SIG.color(d.s) : P.tinta2),
        valor: (d) => (d._tipo === "paso" ? d.b - d.a : d.monto), formato: (x, d) => (d._tipo === "paso" ? conSigno(x, pesos) : pesos(x)),
        precision: (d) => ({casos: d.casos}),
      });
      const presentes = new Set(pasos.map((p) => p.s));
      const leyenda = [["sube", "Suma al ingreso"], ["baja", "Resta al ingreso"], ["igual", "Sin cambio claro"]].filter(([s]) => presentes.has(s))
        .map(([s, texto]) => ({tipo: "cuadro", color: SIG.color(s), texto}));
      return {
        figura: {
          titulo: "Cambio en el ingreso trimestral promedio por hogar, por fuente",
          subtitulo: `${textoGrupo[v.grupo]} · de ${a} a ${b} · pesos de 2024 · índice, ${a} = 100`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es lo que una fuente sumó o restó al ingreso promedio por hogar, en un índice donde el primer año vale 100.",
          cuerpo: cascada(pasos, {ancho, inicio, fin, color: (d) => SIG.color(d.s), dominio: DOMINIO_CASCADA, rotuloEje: `Índice, ingreso de ${a} = 100`,
            formatoTotal: (x) => numero(x, 1), formatoCambio: (x) => conSigno(x, (y) => numero(y, 1)), leyenda, globo: g}),
        },
        tabla: {filas: [{...inicio, _total: true}, ...pasos, {...fin, _total: true}], columnas: [
          {titulo: "Renglón", valor: (d) => d.etiqueta, texto: true},
          {titulo: `${a}, pesos`, valor: (d) => (d._total ? (d.etiqueta.endsWith(String(a)) ? d.monto : null) : d.a), formato: "pesos"},
          {titulo: `${b}, pesos`, valor: (d) => (d._total ? (d.etiqueta.endsWith(String(b)) ? d.monto : null) : d.b), formato: "pesos"},
          {titulo: "Cambio, pesos", valor: (d) => (d._total ? null : d.b - d.a), formato: (x) => (x == null ? "" : conSigno(x, pesos))},
          {titulo: "Índice", valor: (d) => (d._total ? d.valor : d.cambio), formato: (x, d) => (d._total ? numero(x, 1) : conSigno(x, (y) => numero(y, 1)))},
          {titulo: "Margen del cambio (95 %)", valor: (d) => (d._total ? null : Math.hypot(d.eeA, d.eeB)), formato: (x) => (x == null ? "" : `± ${pesos(1.96 * x)}`)},
          {titulo: "Lectura", valor: (d) => (d._total ? null : {sube: "Suma al ingreso", baja: "Resta al ingreso", igual: "Sin cambio claro"}[d.s]), texto: true},
          {titulo: "Hogares en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="likert" class="toc-anchor">Satisfacción con ocho servicios públicos</h2>

```js
{
  const satisfaccion = (await FileAttachment("../data/muestra/gD_satisfaccion.csv").csv()).map((r) => ({
    anio: +r.anio, ambito: r.ambito, servicio: r.servicio, respuesta: r.respuesta, orden: +r.orden, num: +r.num, den: +r.den, pct: +r.pct, ee: +r.ee, casos: +r.casos,
  }));
  const RESPUESTAS = ["Muy insatisfecho", "Insatisfecho", "Ni satisfecho ni insatisfecho", "Satisfecho", "Muy satisfecho"];
  const UNIVERSO_SERVICIOS = "de 18 años y más en ciudades de 100 mil habitantes y más";
  const AMBITOS = ["Todo el país", ...REGIONES];
  const textoAmbito = (x) => (x === "Todo el país" ? x : `Región ${x}`);
  const filtros = panel({grupos: [
    {leyenda: "Dónde y cuándo", campos: [
      campo({id: "ambito", rotulo: "Región", inicial: "Todo el país", opciones: AMBITOS.map((x) => ({valor: x, texto: textoAmbito(x)}))}),
      campo({id: "anio", rotulo: "Año", inicial: 2023, opciones: conDato(satisfaccion, "anio").sort((x, y) => y - x)}),
    ]},
    {leyenda: "En qué orden", campos: [campo({id: "orden", rotulo: "Orden de los servicios", inicial: "satisfechas", opciones: [{valor: "satisfechas", texto: "De más a menos satisfacción"}, {valor: "insatisfechas", texto: "De más a menos insatisfacción"}]})]},
  ]});
  display(analisis({
    id: "likert", ...extrasGaleria("likert"), numero: 3, titulo: "Satisfacción con ocho servicios públicos", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([823, 542, 521]),
    explica: `Cada barra es un servicio y reparte a las personas entre cinco respuestas, de muy insatisfechas a muy satisfechas. Lo insatisfecho va a la izquierda de la raya del centro, en ${NOMBRE_COLOR.baja}, y lo satisfecho a la derecha, en ${NOMBRE_COLOR.sube}. La respuesta neutra se parte a la mitad sobre la raya. La cifra de cada punta suma su lado: si a la derecha dice 68 %, de cada 100 personas, 68 están satisfechas o muy satisfechas con ese servicio.`,
    dibujar: ({v, ancho}) => {
      const filas = satisfaccion.filter((r) => r.ambito === v.ambito && r.anio === v.anio);
      const colores = [P.divergente[1], P.divergente[3], P.divergente[4], P.divergente[5], P.divergente[7]];
      const g = globo({
        marca: (d) => d.servicio, grupo: (d) => d.respuesta, color: (d) => SIG.color(d.orden < 2 ? "baja" : d.orden > 2 ? "sube" : "igual"),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "personas que respondieron",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      const orden = v.orden === "satisfechas" ? (x, y) => y.positivo - x.positivo : (x, y) => y.negativo - x.negativo;
      return {
        figura: {
          titulo: "Satisfacción con cada servicio público, en cinco respuestas",
          subtitulo: `Población ${UNIVERSO_SERVICIOS} · ${textoAmbito(v.ambito)} · ${v.anio} · ${v.orden === "satisfechas" ? "de más a menos satisfacción" : "de más a menos insatisfacción"}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra reparte a las personas entre cinco respuestas, con lo insatisfecho a la izquierda del centro y lo satisfecho a la derecha.",
          cuerpo: likert(filas, {ancho, fila: (d) => d.servicio, respuesta: (d) => d.respuesta, valor: (d) => d.pct, respuestas: RESPUESTAS, colores, orden,
            textoNegativo: "Insatisfechas", textoPositivo: "Satisfechas", globo: g}),
        },
        tabla: {filas: [...filas].sort((x, y) => x.servicio.localeCompare(y.servicio) || x.orden - y.orden), columnas: [
          {titulo: "Servicio", valor: (d) => d.servicio, texto: true},
          {titulo: "Respuesta", valor: (d) => d.respuesta, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Personas", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población de 18 años y más", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="reparto" class="toc-anchor">Dónde viven quienes cumplen la condición</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"]}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(indicador, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "reparto", ...extrasGaleria("reparto"), numero: 4, titulo: "Dónde viven quienes cumplen la condición", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([588, 617, 676]),
    explica: "Cada rectángulo es una entidad y su tamaño es el número de personas que cumplen la condición. El color dice a qué región pertenece; la cuarta región va en gris porque con más de tres tonos dejan de distinguirse. Si una entidad ocupa la décima parte del cuadro, ahí vive 10 % de quienes cumplen.",
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      const g = globo({
        marca: (d) => d.entidad, grupo: (d) => `Región ${d.region}`, color: (d) => colorRegion(d.region),
        valor: (d) => 100 * d.num / d.total, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.total, unidad: "personas que cumplen la condición",
      });
      const total = d3.sum(filas, (r) => r.num);
      return {
        figura: {
          titulo: "Personas que cumplen la condición, por entidad y región",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ${UNIVERSO} · ${v.anio} · ${entero(total)} personas en total`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada rectángulo es una entidad, su tamaño es el número de personas que cumplen la condición y su color es la región.",
          notas: [filas.length < 32 ? `En ${v.anio} hay ${32 - filas.length} entidades sin dato, que no se dibujan.` : null],
          cuerpo: treemap(filas, {ancho, grupo: (d) => d.region, parte: (d) => d.entidad, valor: (d) => d.num, grupos: REGIONES, color: colorRegion, globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => b.num - a.num), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Personas que cumplen", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Parte del país", valor: (d) => 100 * d.num / total, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="combinaciones" class="toc-anchor">Hogares según las carencias que reúnen</h2>

```js
{
  const carencias = (await FileAttachment("../data/muestra/gD_carencias.csv").csv()).map((r) => ({
    anio: +r.anio, localidad: r.localidad, sinInternet: r.sin_internet === "1", hacinamiento: r.hacinamiento === "1", rezago: r.rezago === "1",
    numero: +r.numero, num: +r.num, den: +r.den, pct: +r.pct, ee: +r.ee, casos: +r.casos,
  }));
  const CARENCIAS = ["Sin internet", "Hacinamiento", "Rezago educativo"];
  const tiene = (d, c) => (c === "Sin internet" ? d.sinInternet : c === "Hacinamiento" ? d.hacinamiento : d.rezago);
  const nombre = (d) => { const l = CARENCIAS.filter((c) => tiene(d, c)); return l.length ? l.join(" + ") : "Ninguna de las tres"; };
  // Tope FIJO de las barras: en la muestra la combinación más frecuente
  // («ninguna») va de 15.5 % en lo rural a 59.9 % en lo urbano.
  const TOPE = 60;
  const filtros = panel({grupos: [
    {leyenda: "Dónde y cuándo", campos: [
      campo({id: "localidad", rotulo: "Localidades", inicial: "Todas las localidades", opciones: conDato(carencias, "localidad")}),
      campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(carencias, "anio").sort((a, b) => b - a)}),
    ]},
    {leyenda: "En qué orden", campos: [campo({id: "orden", rotulo: "Orden de los renglones", inicial: "frecuencia", opciones: [{valor: "frecuencia", texto: "De la más a la menos frecuente"}, {valor: "numero", texto: "Por número de carencias"}]})]},
  ]});
  display(analisis({
    id: "combinaciones", ...extrasGaleria("combinaciones"), numero: 5, titulo: "Hogares según las carencias que reúnen", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([638, 531, 531]),
    explica: "Cada renglón es una combinación exacta de tres carencias: no tener internet, vivir con hacinamiento y que la persona de referencia tenga rezago educativo. Los puntos llenos de la izquierda dicen cuáles reúne esa combinación y la barra dice qué parte de los hogares la tiene. Cada hogar está en un solo renglón, así que los ocho suman 100 %. Si el renglón con internet y hacinamiento marca 4 %, de cada 100 hogares, 4 tienen esas dos carencias y no la tercera.",
    dibujar: ({v, ancho}) => {
      const filas = carencias.filter((r) => r.localidad === v.localidad && r.anio === v.anio);
      const g = globo({
        grupo: nombre, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "hogares",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      const orden = v.orden === "numero" ? (a, b) => a.numero - b.numero || b.pct - a.pct : (a, b) => b.pct - a.pct;
      return {
        figura: {
          titulo: "Hogares por combinación de carencias",
          subtitulo: `Hogares · ${v.localidad.toLowerCase().replace(/^./, (c) => c.toUpperCase())} · ${v.anio} · ${v.orden === "numero" ? "de menos a más carencias" : "de la combinación más a la menos frecuente"}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada renglón es una combinación exacta de carencias, los puntos llenos dicen cuáles reúne y la barra, qué parte de los hogares la tiene.",
          cuerpo: combinaciones(filas, {ancho, condiciones: CARENCIAS, tiene, valor: (d) => d.pct, orden, nombre, tope: TOPE, globo: g}),
        },
        tabla: {filas: [...filas].sort(orden), columnas: [
          {titulo: "Combinación", valor: nombre, texto: true},
          {titulo: "Carencias", valor: (d) => d.numero, formato: "conteo"},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Hogares", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Hogares en total", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="marimekko" class="toc-anchor">Personas ocupadas por sector y formalidad del empleo</h2>

```js
{
  const ocupados = (await FileAttachment("../data/muestra/gD_ocupados.csv").csv()).map((r) => ({
    periodo: r.periodo, sexo: r.sexo, sector: r.sector, condicion: r.condicion, num: +r.num, den: +r.den, pct: +r.pct, ee: +r.ee, casos: +r.casos,
  }));
  const PARTES = ["Empleo informal", "Empleo formal"];
  const parte = (d) => `Empleo ${d.condicion.toLowerCase()}`;
  const color = (p) => (p === "Empleo informal" ? P.serie : P.apagado);
  const filtros = panel({grupos: [
    {leyenda: "Cuándo y entre quiénes", campos: [
      campo({id: "periodo", rotulo: "Trimestre", inicial: "2024-T4", opciones: conDato(ocupados, "periodo").sort().reverse()}),
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"]}),
    ]},
  ]});
  display(analisis({
    id: "marimekko", ...extrasGaleria("marimekko"), numero: 6, titulo: "Personas ocupadas por sector y formalidad del empleo", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([792, 670, 630]),
    explica: "Cada renglón es un sector de actividad. Su alto es su tamaño: un renglón que ocupa la cuarta parte del alto reúne a la cuarta parte de las personas ocupadas. A lo ancho, cada renglón suma 100 % y se parte entre empleo informal, en color, y formal, en gris. Si en el comercio el tramo informal mide 60 %, de cada 100 personas que trabajan en el comercio, 60 tienen un empleo informal.",
    dibujar: ({v, ancho}) => {
      const filas = ocupados.filter((r) => r.periodo === v.periodo && r.sexo === v.sexo);
      const unidad = v.sexo === "Total" ? "personas" : v.sexo.toLowerCase();
      // En el globo, el total de cada renglón son las personas ocupadas del sector.
      const delSector = {Mujeres: "mujeres ocupadas del sector", Hombres: "hombres ocupados del sector"}[v.sexo] ?? "personas ocupadas del sector";
      const g = globo({
        marca: (d) => d.sector, grupo: (d) => d._nombreParte, color: (d) => (d.condicion === "Informal" ? P.tonoTexto : P.tinta2),
        valor: (d) => d._parte, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: delSector,
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      const dibujo = marimekko(filas, {ancho, grupo: (d) => d.sector, parte, valor: (d) => d.num, partes: PARTES, color, globo: g});
      const informal = filas.filter((r) => r.condicion === "Informal");
      return {
        figura: {
          titulo: "Personas ocupadas por sector, según la formalidad de su empleo",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ocupados · ${v.periodo} · el alto de cada renglón es el tamaño del sector · ${entero(dibujo.total ?? 0)} ${unidad} en total`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada renglón es un sector con un alto proporcional a su tamaño, partido entre empleo informal y formal.",
          cuerpo: dibujo,
        },
        tabla: {filas: [...informal].sort((a, b) => b.den - a.den), columnas: [
          {titulo: "Sector", valor: (d) => d.sector, texto: true},
          {titulo: "Personas ocupadas", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Parte de todas las ocupadas", valor: (d) => 100 * d.den / dibujo.total, formato: "pct"},
          {titulo: "Empleo informal", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Personas con empleo informal", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="arbol-clasificacion" class="toc-anchor">Hablantes por familia y agrupación lingüística</h2>

```js
{
  const lenguas = (await FileAttachment("../data/muestra/gD_lenguas.csv").csv()).map((r) => ({anio: +r.anio, familia: r.familia, agrupacion: r.agrupacion, hablantes: +r.hablantes}));
  // Orden FIJO de las familias: de más a menos hablantes en 2020.
  const FAMILIAS = d3.rollups(lenguas.filter((r) => r.anio === 2020), (f) => d3.sum(f, (r) => r.hablantes), (r) => r.familia).sort((a, b) => b[1] - a[1]).map(([f]) => f);
  // Tamaño FIJO del punto: el más grande corresponde a 1.7 millones (la
  // agrupación con más hablantes de la muestra tiene 1.65 millones).
  const TOPE = 1.7e6;
  const filtros = panel({grupos: [
    {leyenda: "Cuándo y qué familias", campos: [
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(lenguas, "anio").sort((a, b) => b - a)}),
      campo({id: "familias", rotulo: "Familias", inicial: "tres", opciones: [{valor: "tres", texto: "Las tres con más hablantes"}, {valor: "todas", texto: `Las ${FAMILIAS.length} del ejemplo`}]}),
    ]},
  ]});
  display(analisis({
    id: "arbol-clasificacion", ...extrasGaleria("arbol-clasificacion"), numero: 7, titulo: "Hablantes por familia y agrupación lingüística", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([870, 730, 690]),
    explica: "El árbol se lee de izquierda a derecha: de todas las lenguas del ejemplo salen las familias lingüísticas, y de cada familia, sus agrupaciones. Cada punto de la derecha es una agrupación y su área es su número de hablantes, en la misma escala para todas. Si un punto tiene el doble de área que otro, su lengua tiene el doble de hablantes. La cifra junto al nombre es el número exacto.",
    dibujar: ({v, ancho}) => {
      const elegidas = v.familias === "tres" ? FAMILIAS.slice(0, 3) : FAMILIAS;
      const filas = lenguas.filter((r) => r.anio === v.anio && elegidas.includes(r.familia));
      const total = d3.sum(filas, (r) => r.hablantes);
      const porFamilia = d3.rollup(filas, (f) => d3.sum(f, (r) => r.hablantes), (r) => r.familia);
      const g = globo({
        marca: (d) => (d._nivel === 2 ? d.agrupacion : d._nombre),
        grupo: (d) => (d._nivel === 2 ? `Familia ${d.familia}` : `${d._hojas} agrupaciones en el ejemplo`), color: () => P.tonoTexto,
        // La cifra es la parte de su rama: de la familia para una lengua, del
        // ejemplo para una familia. La raíz es el ejemplo entero.
        valor: (d) => (d._nivel === 2 ? 100 * d._valor / porFamilia.get(d.familia) : d._nivel === 1 ? 100 * d._valor / total : 100), formato: "pct",
        personas: (d) => d._valor, universo: (d) => (d._nivel === 2 ? porFamilia.get(d.familia) : d._nivel === 1 ? total : null),
        unidad: (d) => (d._nivel === 2 ? "hablantes de la familia" : "hablantes"),
      });
      return {
        figura: {
          titulo: "Hablantes de cada agrupación lingüística, por familia",
          subtitulo: `Población de 3 años y más · ${v.anio} · ${v.familias === "tres" ? "las tres familias con más hablantes" : `las ${FAMILIAS.length} familias del ejemplo`} · el área del punto es el número de hablantes`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada rama une una agrupación lingüística con su familia, y el área de cada punto es su número de hablantes.",
          cuerpo: arbolClasificacion(filas, {ancho, rama: (d) => d.familia, hoja: (d) => d.agrupacion, valor: (d) => d.hablantes, raiz: "Lenguas del ejemplo", tope: TOPE,
            ordenRamas: FAMILIAS, globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => FAMILIAS.indexOf(a.familia) - FAMILIAS.indexOf(b.familia) || b.hablantes - a.hablantes), columnas: [
          {titulo: "Familia", valor: (d) => d.familia, texto: true},
          {titulo: "Agrupación", valor: (d) => d.agrupacion, texto: true},
          {titulo: "Hablantes de 3 años y más", valor: (d) => d.hablantes, formato: "conteo"},
          {titulo: "Parte de su familia", valor: (d) => 100 * d.hablantes / porFamilia.get(d.familia), formato: "pct"},
          {titulo: "Parte del ejemplo", valor: (d) => 100 * d.hablantes / total, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="icicle" class="toc-anchor">De qué fuentes viene el ingreso de los hogares</h2>

```js
{
  const colorFuente = categorias(FUENTES);
  const filtros = panel({grupos: [
    {leyenda: "Qué hogares y cuándo", campos: [
      campo({id: "grupo", rotulo: "Hogares", inicial: "Todos los hogares", opciones: GRUPOS_HOGAR.map((x) => ({valor: x, texto: x === "Todos los hogares" ? x : `${x} de ingreso`}))}),
      campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(ingreso, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "icicle", ...extrasGaleria("icicle"), numero: 8, titulo: "De qué fuentes viene el ingreso de los hogares", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([808, 615, 596]),
    explica: "La columna de la izquierda reparte el ingreso de los hogares entre sus fuentes y la de la derecha parte cada fuente en sus componentes, junto a ella. El alto de cada bloque es su parte del ingreso total. Si el bloque del trabajo subordinado ocupa la mitad del alto, la mitad del ingreso de esos hogares viene de un sueldo. El color solo identifica la fuente, y las fuentes chicas van juntas en gris.",
    dibujar: ({v, ancho}) => {
      const filas = ingreso.filter((r) => r.grupo === v.grupo && r.anio === v.anio);
      const total = d3.sum(filas, (r) => r.monto);
      const g = globo({
        grupo: (d) => (d._nivel === 1 || !d._nombre || d._nombre === d._rama ? d._rama : `${d._rama} · ${d._nombre}`), color: (d) => colorFuente(d._rama),
        valor: (d) => d._parteTotal, formato: "pct",
        precision: (d) => (d.casos ? {casos: d.casos} : null),
      });
      return {
        figura: {
          titulo: "Ingreso corriente de los hogares por fuente y componente",
          subtitulo: `${textoGrupo[v.grupo]} · ${v.anio} · ${pesos(total)} por hogar al trimestre, en pesos de 2024`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · a la izquierda, cada fuente del ingreso, y a la derecha, sus componentes. El alto de cada bloque es su parte del ingreso total.",
          cuerpo: icicle(filas, {ancho, rama: (d) => d.fuente, parte: (d) => d.subfuente, valor: (d) => d.monto, ramas: FUENTES, color: colorFuente, globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => FUENTES.indexOf(a.fuente) - FUENTES.indexOf(b.fuente) || b.monto - a.monto), columnas: [
          {titulo: "Fuente", valor: (d) => d.fuente, texto: true},
          {titulo: "Componente", valor: (d) => d.subfuente, texto: true},
          {titulo: "Pesos por hogar al trimestre", valor: (d) => d.monto, formato: "pesos"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => `± ${pesos(1.96 * x)}`},
          {titulo: "Parte del ingreso", valor: (d) => 100 * d.monto / total, formato: "pct"},
          {titulo: "Parte de su fuente", valor: (d) => 100 * d.monto / d3.sum(filas.filter((r) => r.fuente === d.fuente), (r) => r.monto), formato: "pct"},
          {titulo: "Hogares en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="fracciones" class="toc-anchor">De cada cien personas, cuántas cumplen en cada entidad</h2>

```js
{
  const fracciones = leerFraccionesEntidades(await FileAttachment("../data/muestra/fracciones_entidades.csv").csv());
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide y dónde", campos: [
      campo({id: "condicion", rotulo: "Condición", inicial: "Condición frecuente", opciones: conDato(fracciones, "condicion")}),
      campo({id: "entidad", rotulo: "Entidad destacada", inicial: "ninguna", opciones: [{valor: "ninguna", texto: "Ninguna"}, ...ENTIDADES.map((e) => ({valor: e.cve, texto: e.nombre}))]}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: (v) => conDato(fracciones, "anio", (r) => r.condicion === v.condicion).sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "fracciones", ...extrasGaleria("fracciones"), numero: 9, titulo: "De cada cien personas, cuántas cumplen en cada entidad", panel: filtros, metodo: "m-unidades", verifica: VERIFICA_MUESTRA, alto: reservar([945, 712, 768]),
    explica: ["Cada cuadro es una entidad, acomodada como en el mapa del país, y dentro lleva cien puntos, uno por cada cien personas. Los puntos en color son las que cumplen la condición y la cifra de arriba dice cuántas son: si hay 36 puntos en color, 36 de cada 100 personas de esa entidad cumplen.",
      "Todas las entidades usan la misma base. Cuando en alguna cumple menos de 1 de cada 100, todos los cuadros pasan a mil unidades y la cifra se lee «de cada 1,000»: 0.42 % se escribe 4 de cada 1,000. La cifra se redondea a enteros; el porcentaje exacto está en el globo y en la tabla. En un teléfono los cuadros se ordenan de mayor a menor."],
    dibujar: ({v, ancho}) => {
      const filas = fracciones.filter((r) => r.condicion === v.condicion && r.anio === v.anio);
      const valores = new Map(filas.map((r) => [r.cve, r]));
      const g = globo({
        grupo: (d) => d.entidad, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: (x, d) => deCada(x, d.base),
        personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes",
        precision: (d) => ({valor: d.pct, casos: d.casos}),
      });
      const dibujo = mosaicoFracciones(valores, {ancho: Math.min(ancho, 980), valor: (d) => d.pct, destacar: v.entidad, rotulos: {cumple: "Cumplen la condición", resto: "No la cumplen"},
        frase: (d, k, B, prefijo) => `${prefijo}${d.entidad}: ${deCada(d.pct, B)} personas cumplen la condición`, globo: g});
      const B = dibujo.base, nombre = ENTIDADES.find((e) => e.cve === v.entidad)?.nombre;
      return {
        figura: {
          titulo: `Personas que cumplen la condición de cada ${entero(B)}, por entidad`,
          subtitulo: `${v.condicion} · población ${UNIVERSO} · ${v.anio} · de cada ${entero(B)}${nombre ? ` · se destaca ${nombre}` : ""}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada cuadro es una entidad con ${entero(B)} ${B === 100 ? "puntos; los" : "unidades; las"} que van en color son las personas de cada ${entero(B)} que cumplen la condición.`,
          notas: [B > 100 ? `En alguna entidad cumple menos de 1 de cada 100 personas, así que todos los cuadros cuentan sobre ${entero(B)}.` : null],
          cuerpo: dibujo,
        },
        tabla: {filas: [...filas].sort((a, b) => b.pct - a.pct), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: `De cada ${entero(B)}`, valor: (d) => d.pct, formato: (x) => deCada(x, B)},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Población que cumple", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población total", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="ternario" class="toc-anchor">Hacia cuál de tres motivos se movió cada entidad, 2015 - 2025</h2>

```js
{
  const composicionEnt = leerComposicionEntidades(await FileAttachment("../data/muestra/composicion_entidades.csv").csv());
  const colorMotivo = categorias(MOTIVOS);
  const CORTES = [...new Set(composicionEnt.map((r) => r.corte))].sort((a, b) => a - b);
  const PAIS = "Todo el país";
  // Una fila por unidad y corte con las personas de cada motivo. Mujeres y
  // hombres se suman para «Total»; el país es la suma de las entidades.
  const pivote = (filtro) => d3.rollups(composicionEnt.filter(filtro), (f) => ({
    entidad: f[0].entidad, cve: f[0].cve, corte: f[0].corte, partes: MOTIVOS.map((m) => d3.sum(f, (r) => (r.motivo === m ? r.personas : 0))), casos: d3.sum(f, (r) => r.casos),
  }), (r) => r.cve, (r) => r.corte).flatMap(([, c]) => c.map(([, x]) => x));
  const porSexo = new Map(["Total", "Mujeres", "Hombres"].map((s) => {
    const ent = pivote((r) => s === "Total" || r.sexo === s);
    const pais = CORTES.map((corte) => { const f = ent.filter((x) => x.corte === corte); return {entidad: PAIS, cve: "00", corte, partes: MOTIVOS.map((_, k) => d3.sum(f, (x) => x.partes[k])), casos: d3.sum(f, (x) => x.casos)}; });
    return [s, [...ent, ...pais]];
  }));
  // Tamaño FIJO del punto: la entidad con más personas en un corte, con mujeres y hombres.
  const TAMANO_MAXIMO = d3.max(porSexo.get("Total").filter((x) => x.cve !== "00"), (x) => d3.sum(x.partes));
  const filtros = panel({grupos: [
    {leyenda: "Qué se destaca y entre quiénes", campos: [
      campo({id: "destacada", rotulo: "Unidad destacada", inicial: PAIS, opciones: [{valor: PAIS, texto: PAIS}, ...REGIONES.map((region) => ({grupo: region, opciones: ENTIDADES.filter((e) => e.region === region).map((e) => ({valor: e.nombre, texto: e.nombre}))}))]}),
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"]}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "desde", rotulo: "Estela, desde", inicial: CORTES[0], opciones: CORTES.slice(0, -1)})]},
  ]});
  display(analisis({
    id: "ternario", ...extrasGaleria("ternario"), numero: 10, titulo: "Hacia cuál de tres motivos se movió cada entidad, 2015 - 2025", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([802, 871, 851]),
    explica: ["Cada punto es una entidad y su lugar dentro del triángulo es su reparto entre los tres motivos: cada vértice es el 100 % de un motivo, y cuanto más cerca de un vértice, más pesa ese motivo. Un punto en el centro tiene un tercio de cada uno. Las rayas punteadas marcan 25, 50 y 75 % de cada motivo.",
      "La estela une la posición de la entidad en los cortes anteriores con la de 2025, así que dice hacia qué motivo se movió. Si una entidad pasó de 30 % a 45 % del motivo A, su estela apunta hacia ese vértice. La unidad destacada va en tinta, con sus años rotulados; un clic en otro punto la destaca. El tamaño del punto es su número de personas."],
    dibujar: ({v, ancho}) => {
      const desde = CORTES.indexOf(+v.desde);
      const filas = porSexo.get(v.sexo).filter((x) => CORTES.indexOf(x.corte) >= desde);
      const g = globo({
        marca: (d) => `${d.entidad} · ${d.corte}`, grupo: (d) => `Motivo más frecuente: ${MOTIVOS[d._mayor].replace("Motivo ", "")}`, color: (d) => colorMotivo(MOTIVOS[d._mayor]),
        valor: (d) => d._partes[d._mayor], formato: "pct",
        personas: (d) => d.partes[d._mayor], universo: (d) => d._total, unidad: "personas de los tres motivos",
        precision: (d) => ({casos: d.casos}),
      });
      const parte = (x, k) => 100 * x.partes[k] / d3.sum(x.partes);
      const propias = filas.filter((x) => x.entidad === v.destacada).sort((a, b) => a.corte - b.corte);
      const primero = propias[0], ultimo = propias.at(-1);
      return {
        figura: {
          titulo: "Reparto de las personas entre tres motivos, por entidad",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} · las 32 entidades · estela de ${v.desde} a ${CORTES.at(-1)} · se destaca ${v.destacada === PAIS ? "todo el país" : v.destacada}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es una entidad, colocado según su reparto entre los tres motivos, y la estela une sus cortes anteriores con 2025.",
          notas: [primero && ultimo && primero !== ultimo ? `${v.destacada}: el motivo A pasó de ${pct(parte(primero, 0))} en ${primero.corte} a ${pct(parte(ultimo, 0))} en ${ultimo.corte}, ${puntos(parte(ultimo, 0) - parte(primero, 0))}.` : null],
          cuerpo: ternario(filas, {ancho: Math.min(ancho, 900), unidad: (d) => d.entidad, corte: (d) => d.corte, partes: (d) => d.partes, nombres: MOTIVOS, color: colorMotivo,
            destacada: v.destacada, tamano: (d) => (d.cve === "00" ? null : d3.sum(d.partes)), tamanoMax: TAMANO_MAXIMO,
            alElegir: (u) => filtros.fijar({destacada: u}), textoResto: "Las demás entidades (un clic destaca una)", globo: g}),
        },
        tabla: {filas: filas.filter((x) => x.corte === CORTES.at(-1)).sort((a, b) => (a.cve === "00") - (b.cve === "00") || a.entidad.localeCompare(b.entidad)), columnas: [
          {titulo: "Unidad", valor: (d) => d.entidad, texto: true},
          ...MOTIVOS.map((m, k) => ({titulo: `${m}, ${CORTES.at(-1)}`, valor: (d) => parte(d, k), formato: "pct"})),
          {titulo: `Motivo A, ${v.desde}`, valor: (d) => { const p = filas.find((x) => x.cve === d.cve && x.corte === +v.desde); return p ? parte(p, 0) : null; }, formato: "pct"},
          {titulo: "Personas que declararon un motivo", valor: (d) => d3.sum(d.partes), formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

```js
// Formas adaptadas del «Atlante geopolitico dell'acqua» (págs. 46, 51, 7 y 2)
// y sus datos de muestra (scripts/muestra_atlas_a.mjs).
import {campanas} from "../components/formas/campanas.js";
import {acercamiento} from "../components/formas/acercamiento.js";
import {deCada100} from "../components/formato.js";
const atlasGasto = (await FileAttachment("../data/muestra/atlas_a_gasto.csv").csv()).map((r) => ({
  grupo: r.grupo, anio: +r.anio, rubro: r.rubro, total: +r.total, monto: aNumero(r.monto), ee: aNumero(r.ee), hogares: +r.hogares, casos: +r.casos,
}));
const atlasDificultad = (await FileAttachment("../data/muestra/atlas_a_dificultad.csv").csv()).map((r) => ({
  cve: r.cve, entidad: r.entidad, region: r.region, sexo: r.sexo, parte: r.parte, subparte: r.subparte, personas: +r.personas, menciones: aNumero(r.menciones),
}));
```

---

<h2 id="campanas" class="toc-anchor">En qué gasta cada hogar</h2>

```js
{
  const GRUPOS = ["Todos los hogares", "Con personas con discapacidad", "Con hablantes de lengua indígena"];
  const colorGrupo = categorias(GRUPOS);
  const RUBROS = [...new Set(atlasGasto.map((r) => r.rubro))];
  // Topes FIJOS del eje, medidos sobre todos los grupos, rubros y ediciones de
  // la muestra: el gasto más alto de un rubro es $18,223 y la parte más alta,
  // 49.3 %. No dependen del filtro, así que una campana mide lo mismo en
  // cualquier vista.
  const MAXIMO = {pesos: 20000, parte: 50};
  // Nombre corto de cada rubro para el dibujo; el nombre completo de la
  // encuesta va en el globo y en la tabla.
  const CORTO = {"Alimentos, bebidas y tabaco": "Alimentos", "Vestido y calzado": "Vestido y calzado", "Vivienda y servicios": "Vivienda",
    "Artículos y servicios para la casa": "Artículos de la casa", "Cuidados de la salud": "Salud", "Transporte y comunicaciones": "Transporte",
    "Educación y esparcimiento": "Educación y ocio", "Cuidados personales": "Cuidados personales", "Transferencias de gasto": "Regalos y donativos"};
  const texto = {"Todos los hogares": "todos los hogares", "Con personas con discapacidad": "hogares con personas con discapacidad", "Con hablantes de lengua indígena": "hogares con hablantes de lengua indígena"};
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide y en qué orden", campos: [
      campo({id: "medida", rotulo: "Medida", inicial: "pesos", opciones: [{valor: "pesos", texto: "Pesos por hogar al trimestre"}, {valor: "parte", texto: "Parte del gasto del hogar"}]}),
      campo({id: "orden", rotulo: "Orden de las campanas", inicial: "mayor", opciones: [{valor: "mayor", texto: "De mayor a menor gasto"}, {valor: "fijo", texto: "Orden de la encuesta"}]}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(atlasGasto, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Entre quiénes", campos: [
      campo({id: "grupo", rotulo: "Hogares", inicial: "Todos los hogares", opciones: GRUPOS}),
      campo({id: "comparar", rotulo: "Comparar con", inicial: "ninguno", opciones: (v) => [{valor: "ninguno", texto: "Sin comparar"}, ...GRUPOS.filter((x) => x !== v.grupo)]}),
    ]},
  ]});
  display(analisis({
    id: "campanas", ...extrasGaleria("campanas"), numero: 11, titulo: "En qué gasta cada hogar", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([999, 484, 566]),
    explica: ["Cada campana es un rubro de gasto y nace de la misma línea de abajo. Su altura, medida contra las rayas del eje, es el gasto trimestral promedio por hogar en ese rubro, y la cifra de la punta lo dice exacto. Si la campana de alimentos llega a 15,000, un hogar gasta en promedio 15,000 pesos cada tres meses en comida. El ancho de las campanas no significa nada: todas miden lo mismo.",
      "Debajo del nombre va la misma cifra en otra escala para leerla de un vistazo: el gasto al mes (la cifra dividida entre tres) o, con «Parte del gasto del hogar», cuántos de cada 100 pesos que gasta el hogar van a ese rubro. Al comparar dos grupos, cada rubro lleva dos campanas juntas, una por grupo, y el color solo dice cuál es cuál. Los montos están en pesos de 2024, así que las ediciones se pueden comparar. Un rubro que no se pudo estimar va como una raya gris con «Sin dato»."],
    dibujar: ({v, ancho}) => {
      const series = v.comparar === "ninguno" ? [v.grupo] : [v.grupo, v.comparar];
      const filas = atlasGasto.filter((r) => r.anio === v.anio && series.includes(r.grupo))
        .map((r) => ({...r, parte: r.monto == null ? null : 100 * r.monto / r.total, eeParte: r.ee == null ? null : 100 * r.ee / r.total}));
      const enPesos = v.medida === "pesos";
      const valor = (d) => (enPesos ? d.monto : d.parte);
      const g = globo({
        marca: (d) => d.rubro, grupo: (d) => (series.length > 1 ? d.grupo : null), color: (d) => (series.length > 1 ? colorGrupo(d.grupo) : P.tonoTexto),
        valor, formato: enPesos ? "pesos" : "pct", ee: (d) => (enPesos ? d.ee : d.eeParte),
        precision: (d) => ({valor: valor(d), ee: enPesos ? d.ee : d.eeParte, casos: d.casos}),
      });
      return {
        figura: {
          titulo: enPesos ? "Gasto trimestral promedio por hogar, por rubro" : "Parte del gasto del hogar que va a cada rubro",
          subtitulo: `${mayuscula(series.map((s) => texto[s]).join(" frente a "))} · ${v.anio} · ${enPesos ? "pesos de 2024" : "porcentaje del gasto corriente monetario"} · ${v.orden === "mayor" ? `de mayor a menor gasto${series.length > 1 ? " del primer grupo" : ""}` : "en el orden de la encuesta"}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada campana es un rubro y su altura es ${enPesos ? "el gasto trimestral promedio por hogar, en pesos de 2024" : "la parte del gasto del hogar que se va en él"}.`,
          cuerpo: campanas(filas, {ancho, categoria: (d) => d.rubro, rotulo: (c) => CORTO[c] ?? c, valor, serie: (d) => d.grupo, categorias: RUBROS, series, color: series.length > 1 ? colorGrupo : () => P.serie,
            maximo: MAXIMO[v.medida], orden: v.orden, formato: enPesos ? pesos : pct, formatoEje: enPesos ? pesos : (x) => `${x} %`,
            equivalencia: (d) => (d?.[enPesos ? "monto" : "parte"] == null ? null : enPesos ? `≈ ${pesos(d.monto / 3)} al mes` : `≈ ${deCada100(d.parte)} pesos`),
            rotuloAltura: enPesos ? "pesos por hogar al trimestre" : "parte del gasto del hogar", globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => RUBROS.indexOf(a.rubro) - RUBROS.indexOf(b.rubro) || series.indexOf(a.grupo) - series.indexOf(b.grupo)), columnas: [
          {titulo: "Rubro", valor: (d) => d.rubro, texto: true},
          {titulo: "Hogares", valor: (d) => d.grupo, texto: true},
          {titulo: "Pesos por hogar al trimestre", valor: (d) => d.monto, formato: "pesos"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => (x == null ? "" : `± ${pesos(1.96 * x)}`)},
          {titulo: "Pesos al mes", valor: (d) => (d.monto == null ? null : d.monto / 3), formato: "pesos"},
          {titulo: "Parte del gasto", valor: (d) => d.parte, formato: "pct"},
          {titulo: "Hogares en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="acercamiento" class="toc-anchor">Qué parte del total y cómo se reparte por dentro</h2>

```js
{
  const PARTES = ["Con discapacidad", "Con limitación", "Sin discapacidad ni limitación", "Sin dato"];
  const ABRIBLES = ["Con discapacidad", "Con limitación"];
  // Rótulo corto de cada subparte para el dibujo; el nombre completo va en el
  // globo y en la tabla.
  const CORTO = {
    "Solo para caminar o moverse": "Solo caminar", "Solo para ver": "Solo ver", "Solo para oír": "Solo oír",
    "Solo para recordar o concentrarse": "Solo recordar", "Solo para bañarse, vestirse o comer": "Solo bañarse o vestirse",
    "Solo para hablar o comunicarse": "Solo hablar", "Solo condición mental": "Solo condición mental", "Dos o más dificultades": "Dos o más",
  };
  const universo = {"Con discapacidad": "personas con discapacidad", "Con limitación": "personas con limitación"};
  const PAIS = "Todo el país";
  const filtros = panel({grupos: [
    {leyenda: "Qué parte se abre", campos: [campo({id: "parte", rotulo: "Parte que se abre", inicial: "Con discapacidad", opciones: ABRIBLES})]},
    {leyenda: "Dónde", campos: [campo({id: "lugar", rotulo: "Lugar", inicial: PAIS, opciones: [{valor: PAIS, texto: PAIS},
      {grupo: "Regiones", opciones: REGIONES.map((r) => ({valor: `R:${r}`, texto: r}))},
      {grupo: "Entidades", opciones: ENTIDADES.map((e) => ({valor: e.cve, texto: e.nombre}))}]})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"]})]},
  ]});
  display(analisis({
    id: "acercamiento", ...extrasGaleria("acercamiento"), numero: 12, titulo: "Qué parte del total y cómo se reparte por dentro", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([876, 622, 571]),
    explica: ["La banda de arriba es toda la población y suma 100 %: cada tramo es una parte, y su ancho y su cifra dicen qué porcentaje es. Discapacidad es tener mucha dificultad o no poder hacer una actividad, o tener una condición mental; limitación, tener poca dificultad. La banda de abajo es un acercamiento a la parte elegida, marcada con el recuadro punteado: esa parte se estira hasta el ancho completo y vuelve a sumar 100 %. Si «Solo ver» mide 15 %, de cada 100 personas con discapacidad, 15 tienen dificultad solo para ver.",
      "Una persona puede tener varias dificultades a la vez, así que contar a cada persona en cada dificultad que tiene daría más de 100 %. Para que la banda de abajo sume 100 %, cada persona se cuenta una sola vez: quien tiene una sola dificultad va en el tramo de esa dificultad, y quien tiene dos o más va en «Dos o más». La tabla trae además cuántas personas tienen cada dificultad, sola o con otras; esas cifras se traslapan y no suman 100. Un clic en la otra parte gris de arriba la abre. «Sin dato» son las personas de quienes no se registró la respuesta."],
    dibujar: ({v, ancho}) => {
      const enLugar = (r) => (v.lugar === PAIS ? true : v.lugar.startsWith("R:") ? r.region === v.lugar.slice(2) : r.cve === v.lugar);
      const base = atlasDificultad.filter((r) => enLugar(r) && (v.sexo === "Total" || r.sexo === v.sexo));
      const suma = (f) => ({personas: d3.sum(f, (r) => r.personas), menciones: f[0]?.menciones == null ? null : d3.sum(f, (r) => r.menciones)});
      const partes = PARTES.map((p) => ({nombre: p, ...suma(base.filter((r) => r.parte === p && !r.subparte))}));
      const total = d3.sum(partes, (d) => d.personas);
      const nombresSub = [...new Set(base.filter((r) => r.parte === v.parte && r.subparte).map((r) => r.subparte))];
      const sueltas = nombresSub.filter((s) => s !== "Dos o más dificultades").map((s) => ({nombre: s, ...suma(base.filter((r) => r.parte === v.parte && r.subparte === s))}))
        .sort((a, b) => b.personas - a.personas);
      const subpartes = [...sueltas, {nombre: "Dos o más dificultades", ...suma(base.filter((r) => r.parte === v.parte && r.subparte === "Dos o más dificultades"))}];
      const totalParte = d3.sum(subpartes, (d) => d.personas);
      const lugar = v.lugar === PAIS ? "Todo el país" : v.lugar.startsWith("R:") ? `Región ${v.lugar.slice(2)}` : ENTIDADES.find((e) => e.cve === v.lugar)?.nombre;
      const g = globo({
        grupo: (d) => d.nombre,
        color: (d) => (d._banda === "abajo" || d.nombre === v.parte ? P.tonoTexto : P.tinta2),
        valor: (d) => d._parte, formato: "pct",
        personas: (d) => d._valor, universo: (d) => d._total, unidad: (d) => (d._banda === "abajo" ? universo[v.parte] : "habitantes"),
      });
      return {
        figura: {
          titulo: `Población por condición de discapacidad y, dentro de las ${universo[v.parte]}, por tipo de dificultad`,
          subtitulo: `${lugar} · ${v.sexo === "Total" ? "mujeres y hombres" : v.sexo.toLowerCase()} · 2020 · se abre «${v.parte}» · cada persona se cuenta una vez`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · arriba, las partes de toda la población; abajo, la parte elegida repartida por tipo de dificultad, contando a cada persona una sola vez.",
          cuerpo: acercamiento(partes, {ancho, abierta: v.parte, subpartes, valor: (d) => d.personas, rotulo: (d) => CORTO[d.nombre] ?? d.nombre,
            sinDato: (d) => d.nombre === "Sin dato", titulos: {arriba: "Toda la población, 100 %", abajo: `Las ${universo[v.parte]}, 100 %`},
            abribles: ABRIBLES, alElegir: (p) => filtros.fijar({parte: p}), globo: g}),
        },
        tabla: {filas: [...partes.map((d) => ({...d, banda: "Toda la población"})), ...subpartes.map((d) => ({...d, banda: v.parte}))], columnas: [
          {titulo: "Dentro de", valor: (d) => d.banda, texto: true},
          {titulo: "Parte", valor: (d) => d.nombre, texto: true},
          {titulo: "Personas", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Porcentaje de su banda", valor: (d) => 100 * d.personas / (d.banda === v.parte ? totalParte : total), formato: "pct"},
          {titulo: "Porcentaje de la población", valor: (d) => 100 * d.personas / total, formato: "pct"},
          // Las menciones solo existen para las subpartes de una sola dificultad:
          // en las demás filas la columna no aplica y queda vacía.
          {titulo: "Con esa dificultad, sola o con otras", valor: (d) => d.menciones, formato: (x) => (x == null ? "" : entero(x))},
          {titulo: `Sola o con otras, % de las ${universo[v.parte]}`, valor: (d) => (d.menciones == null ? null : 100 * d.menciones / totalParte), formato: (x) => (x == null ? "" : pct(x))},
        ]},
      };
    },
  }));
}
```

---

<h2 id="torres" class="toc-anchor">Cuánto gasta cada decil y en qué</h2>

```js
// Torres de gotas (págs. 11 y 61 del «Atlante geopolitico dell'acqua») y
// sus datos de muestra (scripts/muestra_atlas_e.mjs).
import {torres} from "../components/formas/torres.js";
const toDeciles = (await FileAttachment("../data/muestra/atlas_e_deciles.csv").csv()).map((r) => ({
  grupo: r.grupo, anio: +r.anio, decil: +r.decil, componente: r.componente, monto: aNumero(r.monto), ee: aNumero(r.ee), total: +r.total, hogares: +r.hogares, casos: +r.casos,
}));
{
  const GRUPOS = ["Todos los hogares", "Con personas con discapacidad", "Con hablantes de lengua indígena"];
  const COMPONENTES = ["Alimentos", "Vivienda", "Transporte", "Resto"];
  const NOMBRE = {Alimentos: "Alimentos", Vivienda: "Vivienda", Transporte: "Transporte", Resto: "Lo demás"};
  // Tres tonos de identidad validados y «Lo demás» en gris (categorias()).
  const colorComponente = categorias(["Alimentos", "Vivienda", "Transporte"]);
  const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  // Escala FIJA, medida sobre toda la muestra: el gasto total más alto de un
  // decil es $118,370 (decil X, todos los hogares, 2024). Con «Parte del
  // gasto», cada columna mide 100 %.
  const MAXIMO = {pesos: 125000, parte: 100};
  const texto = {"Todos los hogares": "todos los hogares", "Con personas con discapacidad": "hogares con personas con discapacidad", "Con hablantes de lengua indígena": "hogares con hablantes de lengua indígena"};
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [
      campo({id: "medida", rotulo: "Medida", inicial: "pesos", opciones: [{valor: "pesos", texto: "Pesos por hogar al trimestre"}, {valor: "parte", texto: "Parte del gasto del hogar"}]}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(toDeciles, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "grupo", rotulo: "Hogares", inicial: "Todos los hogares", opciones: GRUPOS})]},
  ]});
  display(analisis({
    id: "torres", ...extrasGaleria("torres"), numero: 13, titulo: "Cuánto gasta cada decil y en qué", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([1250, 844, 535]),
    explica: [
      "Cada columna es un decil de ingreso: los hogares del país se ordenan de menos a más ingreso y se parten en diez grupos del mismo tamaño, del I (el de menos ingreso) al X (el de más). El círculo de fondo es el gasto total por hogar del decil: su área crece con el gasto, y la cifra de arriba lo dice exacto.",
      "Del centro del círculo cuelga una gota por cada destino del gasto: alimentos, vivienda, transporte y lo demás. El alto de cada gota es lo que gasta en eso un hogar al trimestre, con la misma regla en todas las columnas, así que la columna entera mide el gasto total y dos gotas del mismo color se comparan de un decil a otro. El ancho de la gota acompaña al alto y no se lee; la cifra al lado dice el valor.",
      "Con «Parte del gasto del hogar», el círculo desaparece y cada columna mide lo mismo, 100 %: el alto de cada gota es la parte del gasto que se va en ese destino. Los montos están en pesos de 2024, así que las ediciones se comparan. Una gota gris punteada con «Sin dato» es un monto que no se pudo estimar.",
    ],
    dibujar: ({v, ancho}) => {
      const enPesos = v.medida === "pesos";
      const filas = toDeciles.filter((r) => r.anio === v.anio && r.grupo === v.grupo)
        .map((r) => ({...r, parte: r.monto == null ? null : 100 * r.monto / r.total, eeParte: r.ee == null ? null : 100 * r.ee / r.total}));
      const totales = new Map(filas.map((r) => [r.decil, r.total]));
      const valor = (d) => (enPesos ? d.monto : d.parte);
      const g = globo({
        marca: (d) => `Decil ${ROMANOS[d.decil - 1]}`, grupo: (d) => NOMBRE[d.componente], color: (d) => colorComponente(d.componente),
        valor, formato: enPesos ? "pesos" : "pct", ee: (d) => (enPesos ? d.ee : d.eeParte),
        precision: (d) => ({valor: valor(d), ee: enPesos ? d.ee : d.eeParte, casos: d.casos}),
      });
      const gTotal = globo({marca: (d) => d._nombre, grupo: "Gasto total", color: P.tinta2, valor: (d) => d._total, formato: "pesos"});
      const sinDato = filas.filter((r) => r.monto == null);
      return {
        figura: {
          titulo: enPesos ? "Gasto trimestral por hogar en cada decil de ingreso, y en qué se va" : "En qué se va el gasto de los hogares de cada decil de ingreso",
          subtitulo: `${mayuscula(texto[v.grupo])} · ${v.anio} · ${enPesos ? "pesos de 2024 por hogar al trimestre" : "porcentaje del gasto corriente monetario, sin círculo de fondo"} · deciles de ingreso de todos los hogares`,
          sello: MUESTRA,
          pie: enPesos
            ? "Datos de muestra de la Plantilla · el área del círculo es el gasto total por hogar del decil y el alto de cada gota, lo que se gasta en ese destino."
            : "Datos de muestra de la Plantilla · cada columna suma 100 % y el alto de cada gota es la parte del gasto del hogar que va a ese destino.",
          notas: [sinDato.length ? `${sinDato.map((r) => `${NOMBRE[r.componente]} del decil ${ROMANOS[r.decil - 1]}`).join(" y ")}: sin estimación publicable, por pocos casos en la muestra.` : null],
          cuerpo: torres(filas, {ancho, unidad: (d) => d.decil, componente: (d) => d.componente, valor, unidades: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], componentes: COMPONENTES,
            nombre: (u) => `Decil ${ROMANOS[u - 1]}`, total: (u) => totales.get(u), textoTotal: (u) => (enPesos ? pesos(totales.get(u)) : `total ${pesos(totales.get(u))}`),
            color: colorComponente, nombreComponente: (c) => NOMBRE[c], maximo: MAXIMO[v.medida], fondo: enPesos, formato: enPesos ? pesos : pct,
            rotuloAlto: enPesos ? "pesos por hogar al trimestre (misma regla en todas las columnas)" : "parte del gasto del hogar",
            rotuloCirculo: enPesos ? "Área del círculo: gasto total por hogar" : "Sin círculo de fondo: cada columna suma 100 %",
            globo: g, globoTotal: gTotal}),
        },
        tabla: {filas: [...filas].sort((a, b) => a.decil - b.decil || COMPONENTES.indexOf(a.componente) - COMPONENTES.indexOf(b.componente)), columnas: [
          {titulo: "Decil", valor: (d) => ROMANOS[d.decil - 1], texto: true},
          {titulo: "Destino del gasto", valor: (d) => NOMBRE[d.componente], texto: true},
          {titulo: "Pesos por hogar al trimestre", valor: (d) => d.monto, formato: "pesos"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => (x == null ? "" : `± ${pesos(1.96 * x)}`)},
          {titulo: "Parte del gasto", valor: (d) => d.parte, formato: "pct"},
          {titulo: "Gasto total por hogar", valor: (d) => d.total, formato: "pesos"},
          {titulo: "Hogares en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="voronoi-silueta" class="toc-anchor">Cuánto pesa cada lengua dentro de su familia</h2>

```js
// Treemap de Voronoi en la silueta de México (técnica de Nadieh Bremer,
// «Searching for Birds» y «Highly Hazardous Pesticides»). Usa las 68 lenguas
// de scripts/muestra_atlas_b.mjs con la familia lingüística del catálogo del
// INALI (once familias); los hablantes son datos de muestra.
import * as topojsonM from "npm:topojson-client";
import {voronoiSilueta} from "../components/formas/voronoi-silueta.js";
const mundoM = await FileAttachment("../data/muestra/mundo.json").json();
const siluetaMx = topojsonM.feature(mundoM, mundoM.objects.countries).features.find((f) => f.properties.iso3 === "MEX");
const lenguasM = (await FileAttachment("../data/muestra/atlas_b_lenguas.csv").csv())
  .filter((r) => r.region === "Todo el país").map((r) => ({lengua: r.lengua, familia: r.familia, hablantes: aNumero(r.hablantes)}));
```

```js
{
  // Orden FIJO de las familias: de más a menos hablantes.
  const FAMILIAS = d3.rollups(lenguasM, (f) => d3.sum(f, (r) => r.hablantes), (r) => r.familia).sort((a, b) => b[1] - a[1]);
  const totalFamilia = new Map(FAMILIAS);
  const total = d3.sum(lenguasM, (r) => r.hablantes);
  const TRES = FAMILIAS.slice(0, 3).map(([f]) => f);
  const colorTres = categorias(TRES);
  // Dónde arranca cada familia (lon, lat): la zona donde más se habla. Es solo
  // el punto de partida del acomodo; la celda no marca dónde se habla.
  const ANCLAS = {"Yuto-nahua": [-106, 27], "Oto-mangue": [-99.5, 19.5], "Maya": [-91.5, 17.8], "Totonaco-tepehua": [-97.6, 20.2],
    "Mixe-zoque": [-94.8, 17], "Tarasca": [-101.8, 19.6], "Huave": [-94.9, 16.3], "Chontal de Oaxaca": [-95.9, 16], "Seri": [-111.9, 29],
    "Álgica": [-101.6, 28.4], "Yumano": [-115.9, 31.8]};
  // Lo mismo para las lenguas con más hablantes de cada familia: arrancan en
  // la zona donde más se hablan si esa zona cae dentro de su familia.
  const ANCLAS_LENGUA = {"Náhuatl": [-98.5, 19.5], "Tarahumara": [-107.5, 27.5], "Huichol": [-104.3, 22.3], "Tepehuano del sur": [-104.8, 23.3], "Mayo": [-109.4, 26.8], "Yaqui": [-110.3, 27.6], "Cora": [-104.6, 22.2],
    "Maya": [-89, 20.5], "Tseltal": [-92.1, 16.9], "Tsotsil": [-92.7, 16.8], "Ch'ol": [-92.2, 17.5], "Huasteco": [-98.6, 21.8], "Tojolabal": [-91.9, 16.2], "Chontal de Tabasco": [-92.9, 18.2],
    "Mixteco": [-97.7, 17.3], "Zapoteco": [-96.5, 16.8], "Otomí": [-99.5, 20.3], "Mazateco": [-96.8, 18.2], "Mazahua": [-100.1, 19.6], "Tlapaneco": [-98.7, 17.2], "Chinanteco": [-96.3, 17.6],
    "Mixe": [-95.9, 17.1], "Zoque": [-93.5, 17.2], "Popoluca de la Sierra": [-94.9, 18.2], "Totonaco": [-97.4, 20.1], "Tepehua": [-98.1, 20.6]};
  const UMBRALES = [{valor: 500000, texto: "500 mil o más"}, {valor: 100000, texto: "100 mil o más"}, {valor: 25000, texto: "25 mil o más"}];
  const filtros = panel({grupos: [
    {leyenda: "Qué se destaca", campos: [
      campo({id: "familia", rotulo: "Familia destacada", inicial: "tres", opciones: [{valor: "tres", texto: "Las tres con más hablantes"}, ...FAMILIAS.map(([f]) => ({valor: f, texto: f}))]}),
      campo({id: "rotular", rotulo: "Nombre en las lenguas con", inicial: 100000, opciones: UMBRALES}),
    ]},
  ]});
  display(analisis({
    id: "voronoi-silueta", ...extrasGaleria("voronoi-silueta"), numero: 14, titulo: "Cuánto pesa cada lengua dentro de su familia", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([652, 735, 846]),
    explica: [
      "La silueta de México se reparte primero en las once familias lingüísticas y cada familia, en sus lenguas. El área de cada celda es el número de hablantes de esa lengua, con la misma medida en toda la figura: si una celda mide el doble que otra, su lengua tiene el doble de hablantes. El cuadro punteado de la leyenda dice cuántos hablantes caben en un cuadro de ese tamaño, y las lenguas grandes llevan su nombre y su cifra.",
      "El color solo dice qué familia se destaca; las demás quedan en gris, y el color no mide nada. La silueta es el contenedor y no un mapa: cada familia empieza cerca de la zona donde más se habla, pero su forma y su lugar finales los decide su tamaño, así que una celda no dice dónde se habla la lengua. Las lenguas con muy pocos hablantes son celdas tan chicas que casi no se ven; las familias más pequeñas llevan su nombre fuera de la silueta, con una línea, y todas están en la tabla.",
    ],
    dibujar: ({v, ancho}) => {
      const color = (f) => (v.familia === "tres" ? (TRES.includes(f) ? colorTres(f) : null) : f === v.familia ? P.serie : null);
      const g = globo({
        marca: (d) => d.lengua, grupo: (d) => `Familia ${d.familia}`, color: (d) => (color(d.familia) ? P.tonoTexto : P.tinta2),
        valor: (d) => 100 * d.hablantes / totalFamilia.get(d.familia), formato: "pct",
        personas: (d) => d.hablantes, universo: (d) => totalFamilia.get(d.familia), unidad: "hablantes de la familia",
      });
      const umbral = UMBRALES.find((u) => u.valor === v.rotular);
      return {
        figura: {
          titulo: "Hablantes de cada lengua indígena, dentro de su familia lingüística",
          subtitulo: `Población de 3 años y más · 2020 · se destaca ${v.familia === "tres" ? "a las tres familias con más hablantes" : `la familia ${v.familia}`} · llevan nombre las lenguas con ${umbral.texto} hablantes · el área de cada celda es su número de hablantes`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · la silueta se reparte en familias lingüísticas y estas en lenguas; el área de cada celda es su número de hablantes.",
          cuerpo: voronoiSilueta(lenguasM, {ancho, grupo: (d) => d.familia, elemento: (d) => d.lengua, valor: (d) => d.hablantes, silueta: siluetaMx, anclas: ANCLAS, anclasElemento: ANCLAS_LENGUA,
            color, rotularDesde: v.rotular, referencia: 100000, unidad: "hablantes", textoNeutro: "Otras familias", nombreGrupo: (f) => f, globo: g}),
        },
        tabla: {filas: [...lenguasM].sort((a, b) => totalFamilia.get(b.familia) - totalFamilia.get(a.familia) || a.familia.localeCompare(b.familia) || b.hablantes - a.hablantes), columnas: [
          {titulo: "Familia", valor: (d) => d.familia, texto: true},
          {titulo: "Lengua", valor: (d) => d.lengua, texto: true},
          {titulo: "Hablantes de 3 años y más", valor: (d) => d.hablantes, formato: "conteo"},
          {titulo: "Hablantes de la familia", valor: (d) => totalFamilia.get(d.familia), formato: "conteo"},
          {titulo: "Parte de su familia", valor: (d) => 100 * d.hablantes / totalFamilia.get(d.familia), formato: "pct"},
          {titulo: "Parte de las 68 lenguas", valor: (d) => 100 * d.hablantes / total, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="arbol-radial" class="toc-anchor">En qué subrubros gasta un grupo de hogares, frente a todos</h2>

```js
// Árbol radial (técnica de Federica Fragapane, «Progetto Drawdown» y
// «Riconversione del suolo per Paese», The Circle, 2024) con los subrubros
// de gasto de scripts/muestra_atlas_h.mjs.
import {arbolRadial} from "../components/formas/arbol-radial.js";
const subrubrosM = (await FileAttachment("../data/muestra/atlas_h_subrubros.csv").csv()).map((r) => ({
  grupo: r.grupo, anio: +r.anio, rubro: r.rubro, subrubro: r.subrubro, monto: aNumero(r.monto), ee: aNumero(r.ee),
}));
```

```js
{
  const TODOS = "Todos los hogares";
  const COMPARADOS = ["Con personas con discapacidad", "Con hablantes de lengua indígena"];
  const texto = {"Con personas con discapacidad": "hogares con personas con discapacidad", "Con hablantes de lengua indígena": "hogares con hablantes de lengua indígena"};
  const RUBROS = [...new Set(subrubrosM.map((r) => r.rubro))];
  const CORTO = {"Alimentos, bebidas y tabaco": "Alimentos", "Vivienda y servicios": "Vivienda", "Cuidados de la salud": "Salud",
    "Transporte y comunicaciones": "Transporte", "Educación y esparcimiento": "Educación y ocio"};
  // Escala FIJA del área, medida sobre toda la muestra: el subrubro más alto
  // es $4,119 (carnes, todos los hogares, 2024). No cambia con el filtro.
  const MAXIMO = 4500;
  const ROTULAR = 2000;
  const filtros = panel({grupos: [
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(subrubrosM, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "grupo", rotulo: "Grupo comparado", inicial: COMPARADOS[0], opciones: COMPARADOS})]},
  ]});
  display(analisis({
    id: "arbol-radial", ...extrasGaleria("arbol-radial"), numero: 15, titulo: "En qué subrubros gasta un grupo de hogares, frente a todos", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([712, 985, 910]),
    explica: [
      "Del centro sale un tronco por cada rubro de gasto, y cada tronco se abre en ramas, una por subrubro. En la punta de cada rama hay dos círculos: el relleno es el gasto trimestral promedio de los hogares del grupo elegido y el contorno, el de todos los hogares. El área del círculo es el gasto, con la misma escala en todas las vistas; los círculos de la leyenda sirven de regla. Si el relleno se asoma por fuera del contorno, ese grupo gasta más que el promedio de todos los hogares en ese subrubro; si queda dentro, gasta menos.",
      "El largo del tronco, las curvas y el ángulo no miden nada: el ángulo de cada rubro solo depende de cuántos subrubros tiene. Dentro de cada rubro, las ramas van de mayor a menor gasto de todos los hogares. Los subrubros de 2,000 pesos o más llevan su nombre y las dos cifras (● relleno, ○ contorno); los demás se leen en el globo y en la tabla. Los montos están en pesos de 2024, así que las ediciones se comparan.",
    ],
    dibujar: ({v, ancho}) => {
      const deAnio = subrubrosM.filter((r) => r.anio === v.anio);
      const ref = new Map(deAnio.filter((r) => r.grupo === TODOS).map((r) => [`${r.rubro}|${r.subrubro}`, r]));
      const filas = deAnio.filter((r) => r.grupo === v.grupo).map((r) => {
        const t = ref.get(`${r.rubro}|${r.subrubro}`);
        return {...r, todos: t?.monto ?? null, eeTodos: t?.ee ?? null};
      });
      const g = globo({marca: (d) => d.subrubro, grupo: mayuscula(texto[v.grupo]), color: P.tonoTexto, valor: (d) => d.monto, formato: "pesos", ee: (d) => d.ee});
      const gR = globo({marca: (d) => d.subrubro, grupo: TODOS, color: P.tinta2, valor: (d) => d.todos, formato: "pesos", ee: (d) => d.eeTodos});
      const gG = globo({marca: (d) => d._grupo, grupo: mayuscula(texto[v.grupo]), color: P.tonoTexto, valor: (d) => d._valor, formato: "pesos"});
      return {
        figura: {
          titulo: "Gasto trimestral promedio por hogar en cada subrubro: un grupo de hogares frente a todos",
          subtitulo: `${mayuscula(texto[v.grupo])} (relleno) frente a todos los hogares (contorno) · ${v.anio} · pesos de 2024 por hogar al trimestre · el área del círculo es el gasto`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada rama es un subrubro de gasto; el área del círculo relleno es el gasto del grupo elegido y la del contorno, el de todos los hogares.",
          cuerpo: arbolRadial(filas, {ancho, grupo: (d) => d.rubro, hoja: (d) => d.subrubro, valor: (d) => d.monto, referencia: (d) => d.todos, grupos: RUBROS,
            maximo: MAXIMO, formato: pesos, rotuloGrupo: (r) => CORTO[r] ?? r, rotularDesde: ROTULAR, marcasLeyenda: [1000, 2000, 4000],
            textoValor: mayuscula(texto[v.grupo]), textoReferencia: "Todos los hogares", globo: g, globoReferencia: gR, globoGrupo: gG}),
        },
        tabla: {filas: [...filas].sort((a, b) => RUBROS.indexOf(a.rubro) - RUBROS.indexOf(b.rubro) || (b.todos ?? 0) - (a.todos ?? 0)), columnas: [
          {titulo: "Rubro", valor: (d) => d.rubro, texto: true},
          {titulo: "Subrubro", valor: (d) => d.subrubro, texto: true},
          {titulo: `${mayuscula(texto[v.grupo])}, pesos al trimestre`, valor: (d) => d.monto, formato: "pesos"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => (x == null ? "" : `± ${pesos(1.96 * x)}`)},
          {titulo: "Todos los hogares, pesos al trimestre", valor: (d) => d.todos, formato: "pesos"},
          {titulo: "Margen de todos (95 %)", valor: (d) => d.eeTodos, formato: (x) => (x == null ? "" : `± ${pesos(1.96 * x)}`)},
          {titulo: "Diferencia, pesos", valor: (d) => (d.monto == null || d.todos == null ? null : d.monto - d.todos), formato: (x) => (x == null ? "" : `${x < 0 ? "−" : x > 0 ? "+" : ""}${pesos(Math.abs(x))}`)},
        ]},
      };
    },
  }));
}
```
