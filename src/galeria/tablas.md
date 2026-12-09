---
title: Tablas
toc: true
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>Formas en <span class="clave">tablas</span></h1>
  <p class="capitulo-entradilla">Para cuando el lector busca su renglón por nombre: barras dentro de la celda, el color de la misma cifra y una línea pequeña por renglón. Todas las cifras son datos de muestra.</p>
</header>

<link rel="stylesheet" href="../formas-gB.css">

```js
import {analisis} from "../components/seccion.js";
import {deGaleria} from "../components/ejemplos-codigo/index.js";
import EJEMPLOS from "../components/ejemplos-codigo/tablas.js";
const extrasGaleria = deGaleria(EJEMPLOS);
import {panel, campo, conDato} from "../components/filtros.js";
import {globo} from "../components/globo.js";
import {significado, rampaTema, P} from "../components/paleta.js";
import {pct, puntos, margen, pocoPrecisa} from "../components/formato.js";
import {REGIONES} from "../components/geografia.js";
import {MUESTRA} from "../components/libro.js";
import {VERIFICA_MUESTRA} from "../components/muestra.js";
import {leerTic} from "../components/muestra-gB.js";
import {tablaBarras} from "../components/formas/tabla-barras.js";
import {tablaCalor} from "../components/formas/tabla-calor.js";
import {tablaMinigraficas} from "../components/formas/tabla-minigraficas.js";

const tic = leerTic(await FileAttachment("../data/muestra/gB_tic_entidad.csv").csv());

// Significado del color en este capítulo: solo la tabla con minigráficas usa
// los colores del signo. P.baja, baja el porcentaje entre el primer y el
// último año; P.sube, sube; gris, el cambio no supera el margen de error. Las otras dos
// tablas miden niveles y van en el tono de tema.
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
// Dominio FIJO de todas las tablas: son porcentajes de hogares, de 0 a 100
// (el valor más alto de la muestra es 98.8 %, teléfono celular).
const DOMINIO_PCT = [0, 100];
const INDICADORES = ["Internet", "Computadora", "Teléfono celular", "Televisión de paga"];
const CORTOS = {"Computadora": "Compu.", "Teléfono celular": "Celular", "Televisión de paga": "TV de paga"};
const ANIOS = conDato(tic, "anio").sort((a, b) => a - b);
const opcionesRegion = [{valor: "todas", texto: "Todo el país"}, ...REGIONES];
const textoRegion = (r) => (r === "todas" ? "Las 32 entidades" : `Región ${r}`);
const enMinuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const deRegion = (v) => (r) => r.cve !== "00" && (v.region === "todas" || r.region === v.region);
const nacional = (indicador, anio) => tic.find((r) => r.cve === "00" && r.indicador === indicador && r.anio === anio);
// Alto que se reserva a cada sección antes de dibujarse, medido con los
// filtros por omisión en 390, 1366 y 1920 px (docs/scroll-bug.md).
const reservar = ([angosto, medio, ancho]) => (window.innerWidth < 640 ? angosto : window.innerWidth < 1600 ? medio : ancho);
```

<h2 id="tabla-barras" class="toc-anchor">Hogares con cada servicio, entidad por entidad</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Qué", campos: [campo({id: "indicador", rotulo: "Bien o servicio", inicial: "Internet", opciones: INDICADORES})]},
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: [...ANIOS].reverse()})]},
  ]});
  display(analisis({
    id: "tabla-barras", ...extrasGaleria("tabla-barras"), numero: 1, titulo: "Hogares con cada servicio, entidad por entidad", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([1301, 1258, 1238]),
    explica: "Cada renglón es una entidad. La barra es la parte de sus hogares que tiene el bien o servicio elegido, con la cifra escrita al final, y todas las barras usan la misma escala de 0 a 100 %. La raya punteada marca el valor de todo el país. Si una entidad tiene 80.4 % y el país 73.8 %, su barra pasa la raya. Los renglones van de la entidad más alta a la más baja y se recorren con las flechas del teclado.",
    dibujar: ({v, ancho}) => {
      const todas = tic.filter((r) => deRegion(v)(r) && r.indicador === v.indicador && r.anio === v.anio);
      const sel = todas.filter((r) => r.pct != null), nac = nacional(v.indicador, v.anio);
      const sinDato = todas.filter((r) => r.pct == null).map((r) => r.entidad);
      const servicio = enMinuscula(v.indicador);
      const g = globo({
        grupo: (d) => d.entidad, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "hogares",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: `Hogares con ${servicio}, por entidad`,
          subtitulo: `${v.indicador} · ${textoRegion(v.region)} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es el porcentaje de hogares de la entidad que tiene el bien o servicio, y la raya punteada marca el nacional.",
          notas: [sinDato.length ? `${sinDato.join(", ")} no ${sinDato.length === 1 ? "tiene" : "tienen"} dato publicable en ${v.anio}: pocos casos en la muestra.` : null],
          cuerpo: tablaBarras(sel, {ancho: Math.min(ancho, 980), nombre: (d) => d.entidad, valor: (d) => d.pct, cantidad: (d) => d.num, unidad: "hogares", rotuloCantidad: "Hogares que lo tienen",
            referencia: nac ? {valor: nac.pct, texto: `Todo el país: ${pct(nac.pct)}`} : null, dominio: DOMINIO_PCT, rotuloValor: "Porcentaje de hogares",
            incierta: (d) => pocoPrecisa({valor: d.pct, ee: d.ee, casos: d.casos}), globo: g}),
        },
        tabla: {filas: [...sel].sort((a, b) => b.pct - a.pct), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Hogares que lo tienen", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Hogares", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="tabla-calor" class="toc-anchor">Cuatro servicios en un solo cuadro</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: [...ANIOS].reverse()})]},
    {leyenda: "En qué orden", campos: [campo({id: "orden", rotulo: "Renglones, por", inicial: "Internet", opciones: INDICADORES})]},
  ]});
  display(analisis({
    id: "tabla-calor", ...extrasGaleria("tabla-calor"), numero: 2, titulo: "Cuatro servicios en un solo cuadro", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([1508, 1348, 1346]),
    explica: "Cada renglón es una entidad y cada columna un bien o servicio. La celda dice qué parte de los hogares lo tiene, y su color es esa misma cifra: más oscuro, porcentaje más alto, con la misma escala de 0 a 100 % en las cuatro columnas. Si una celda dice 57.4, de cada 100 hogares de esa entidad 57 lo tienen. Una celda gris dice «Sin dato» cuando la muestra no alcanza para publicar la cifra.",
    dibujar: ({v, ancho}) => {
      const sel = tic.filter((r) => deRegion(v)(r) && r.anio === v.anio);
      const g = globo({
        marca: (d) => d.entidad ?? d._fila, grupo: (d) => d.indicador ?? d._columna, color: () => P.tonoTexto,
        valor: (d) => d.pct ?? null, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "hogares",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      const escala = rampaTema(DOMINIO_PCT);
      const sinDato = sel.filter((r) => r.pct == null);
      return {
        figura: {
          titulo: "Hogares con cada bien o servicio de información, por entidad",
          subtitulo: `${textoRegion(v.region)} · ${v.anio} · ordenadas por ${enMinuscula(v.orden)}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada celda es el porcentaje de hogares de la entidad que tiene el bien o servicio de la columna, con el color de esa misma cifra.",
          notas: [sinDato.length ? `${sinDato.map((r) => `${r.entidad} en ${enMinuscula(r.indicador)}`).join(", ")}: sin dato publicable, pocos casos en la muestra.` : null],
          cuerpo: tablaCalor(sel, {ancho: Math.min(ancho, 980), fila: (d) => d.entidad, columna: (d) => d.indicador, valor: (d) => d.pct, columnas: INDICADORES, escala, ordenPor: v.orden, cortoColumna: (c) => CORTOS[c] ?? c,
            tituloLeyenda: "Porcentaje de hogares", marcasLeyenda: [0, 25, 50, 75, 100], globo: g}),
        },
        tabla: {filas: [...sel].sort((a, b) => a.entidad.localeCompare(b.entidad) || INDICADORES.indexOf(a.indicador) - INDICADORES.indexOf(b.indicador)), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Bien o servicio", valor: (d) => d.indicador, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Hogares que lo tienen", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Hogares", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="tabla-minigraficas" class="toc-anchor">La serie de cada entidad en un renglón</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Qué", campos: [campo({id: "indicador", rotulo: "Bien o servicio", inicial: "Internet", opciones: INDICADORES})]},
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "En qué orden", campos: [campo({id: "orden", rotulo: "Renglones, por", inicial: "ultimo", opciones: [{valor: "ultimo", texto: `Valor de ${ANIOS.at(-1)}`}, {valor: "cambio", texto: `Cambio desde ${ANIOS[0]}`}]})]},
  ]});
  display(analisis({
    id: "tabla-minigraficas", ...extrasGaleria("tabla-minigraficas"), numero: 3, titulo: "La serie de cada entidad en un renglón", panel: filtros, metodo: "m-cambio", verifica: VERIFICA_MUESTRA, alto: reservar([1632, 1538, 1518]),
    explica: "Cada renglón es una entidad. La línea pequeña es la parte de sus hogares que tiene el bien o servicio en cada año, de 2016 a 2024, y todas las líneas usan la misma escala de 0 a 100 %. A la derecha van el valor de 2024 y el cambio desde 2016, en puntos. Si pasó de 47.0 % a 73.6 %, el cambio es de +26.6 puntos. El triángulo lleva el color del sentido del cambio, y una raya gris cuando el cambio no supera el margen de error.",
    dibujar: ({v, ancho}) => {
      const sel = tic.filter((r) => deRegion(v)(r) && r.indicador === v.indicador);
      const renglones = [...new Set(sel.map((r) => r.entidad))].map((nombre) => ({nombre, filas: sel.filter((r) => r.entidad === nombre)}));
      const servicio = enMinuscula(v.indicador);
      const g = globo({
        marca: (r) => `${r.nombre} · ${r.a.anio} a ${r.b.anio}`, grupo: (r) => SIG.etiqueta(r.s), color: (r) => SIG.color(r.s),
        valor: (r) => r.cambio, formato: "puntos",
      });
      const cuadro = renglones.flatMap((r) => r.filas.filter((d) => d.pct != null).length >= 2 ? [{...r, a: r.filas.find((d) => d.anio === ANIOS[0]), b: r.filas.find((d) => d.anio === ANIOS.at(-1))}] : []).filter((r) => r.a?.pct != null && r.b?.pct != null);
      return {
        figura: {
          titulo: `Hogares con ${servicio}, ${ANIOS[0]} - ${ANIOS.at(-1)}, por entidad`,
          subtitulo: `${v.indicador} · ${textoRegion(v.region)} · ordenadas por ${v.orden === "ultimo" ? `el valor de ${ANIOS.at(-1)}` : `el cambio desde ${ANIOS[0]}`}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada línea es la serie de 2016 a 2024 de la entidad en una escala común, con el valor de 2024 y su cambio en puntos.",
          cuerpo: tablaMinigraficas(renglones, {ancho: Math.min(ancho, 980), x: (d) => d.anio, valor: (d) => d.pct, ee: (d) => d.ee, cortes: ANIOS, dominio: DOMINIO_PCT, orden: v.orden, sig: SIG, globo: g}),
        },
        tabla: {filas: cuadro.sort((p, q) => q.b.pct - p.b.pct), columnas: [
          {titulo: "Entidad", valor: (r) => r.nombre, texto: true},
          ...ANIOS.map((a) => ({titulo: String(a), valor: (r) => r.filas.find((d) => d.anio === a)?.pct ?? null, formato: "pct"})),
          {titulo: "Cambio", valor: (r) => r.b.pct - r.a.pct, formato: "puntos"},
          {titulo: "Margen del cambio (95 %)", valor: (r) => Math.hypot(r.a.ee, r.b.ee), formato: (x) => margen(x)},
          {titulo: `Hogares en ${ANIOS.at(-1)}`, valor: (r) => r.b.num, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="ficha-glifo" class="toc-anchor">Cuatro medidas de cada entidad en una ficha</h2>

<link rel="stylesheet" href="../formas-atlas-g.css">

```js
import {fichaGlifo} from "../components/formas/ficha-glifo.js";
import {entero as fgEntero, numero as fgNumero, pesos as fgPesos} from "../components/formato.js";
// Cuatro medidas por entidad en tres ediciones de una encuesta de hogares
// (scripts/muestra_atlas_g.mjs). Algunas celdas vienen vacías a propósito.
const fgFichas = (await FileAttachment("../data/muestra/atlas_g_fichas.csv").csv()).map((r) => {
  const n = (x) => (x === "" || x == null ? null : +x);
  return {...r, anio: +r.anio, poblacion: n(r.poblacion), discapacidad: n(r.discapacidad), pct_disc: n(r.pct_disc), pct_disc_ee: n(r.pct_disc_ee),
    hogares: n(r.hogares), gasto: n(r.gasto), gasto_ee: n(r.gasto_ee), sin_internet: n(r.sin_internet)};
}).map((r) => ({...r, pct_sin: r.sin_internet == null || !r.hogares ? null : (100 * r.sin_internet) / r.hogares}));
// Escalas FIJAS de cada canal, iguales en todas las fichas, regiones y
// ediciones. Medidas sobre las tres ediciones: el porcentaje con
// discapacidad más alto es 8.6 %; la población llega a 15.7 millones (el
// Estado de México, que pasa el tope a propósito: el círculo se recorta);
// el gasto, a $63,423 (dos entidades pasan el tope en 2024), y los hogares
// sin internet a 1.76 millones (cinco casos pasan el tope de 20 rayos).
const FG_TOPES = {pct: 10, pasoPct: 2, poblacion: 12e6, gasto: 60000, pasoGasto: 10000, sin: 1e6, cadaRayo: 50000};
const FG_ORDEN = {poblacion: "población", pct: "porcentaje con discapacidad", nombre: "nombre"};
const fgMillones = (v) => (v >= 1e6 ? `${fgNumero(v / 1e6, 1)} millones` : `${fgEntero(v / 1000)} mil`);
{
  const filtros = panel({grupos: [
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(fgFichas, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Dónde y en qué orden", campos: [
      campo({id: "region", rotulo: "Región", inicial: "Centro", opciones: opcionesRegion}),
      campo({id: "orden", rotulo: "Fichas, por", inicial: "poblacion", opciones: Object.entries(FG_ORDEN).map(([valor, t]) => ({valor, texto: t.charAt(0).toUpperCase() + t.slice(1)}))}),
    ]},
  ]});
  display(analisis({
    id: "ficha-glifo", ...extrasGaleria("ficha-glifo"), numero: 4, titulo: "Cuatro medidas de cada entidad en una ficha", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([1800, 1190, 925]),
    explica: [
      "Cada ficha es una entidad y repite el mismo dibujo con cuatro medidas. La campana de arriba es más alta cuanto mayor es la parte de su población con discapacidad; cada curva punteada de dentro marca 2 puntos. El círculo gris de fondo es más grande cuanto más población tiene: lo que cuenta es su área, no su ancho. La barra oscura es más larga cuanto más gasta en promedio un hogar en tres meses, con marcas cada $10,000 debajo. Cada rayo del abanico de abajo son 50 mil hogares sin internet.",
      "Cada medida tiene su escala fija, la misma en todas las fichas, regiones y ediciones, y su cifra escrita junto al dibujo. La posición de la ficha en la rejilla no mide nada: solo sigue el orden elegido. Cuando una medida pasa el tope de su escala, se dibuja hasta el tope con una marca de corte y la nota «↑ fuera de escala», y la cifra dice el valor completo. Cuando no hay cifra publicable, la ficha escribe «dato no disponible» en lugar de dibujar un cero. El gasto está en pesos de 2024 en las tres ediciones, así que se puede comparar entre años.",
    ],
    dibujar: ({v, ancho}) => {
      const sel = fgFichas.filter((r) => r.anio === v.anio && (v.region === "todas" || r.region === v.region));
      const filas = [...sel].sort(v.orden === "nombre" ? (a, b) => a.entidad.localeCompare(b.entidad, "es")
        : v.orden === "pct" ? (a, b) => (b.pct_disc ?? -1) - (a.pct_disc ?? -1) : (a, b) => b.poblacion - a.poblacion);
      const marca = (d) => d.entidad;
      const canales = {
        campana: {valor: (d) => d.pct_disc, tope: FG_TOPES.pct, paso: FG_TOPES.pasoPct, texto: (x) => pct(x), corto: "Discapacidad",
          leyenda: `Alto de la campana: porcentaje de la población con discapacidad. Llena su alto con ${pct(FG_TOPES.pct)}; cada curva punteada de dentro marca ${FG_TOPES.pasoPct} puntos.`,
          globo: globo({marca, grupo: "Con discapacidad", color: () => P.tonoTexto, valor: (d) => d.pct_disc, formato: "pct", ee: (d) => d.pct_disc_ee, personas: (d) => d.discapacidad, universo: (d) => d.poblacion, unidad: "habitantes"})},
        circulo: {valor: (d) => d.poblacion, tope: FG_TOPES.poblacion, texto: fgMillones, corto: "Población",
          leyenda: `Área del círculo: población. Llena su tamaño con ${fgMillones(FG_TOPES.poblacion)} de habitantes.`,
          globo: globo({marca, grupo: "Población", color: () => P.tinta2, valor: (d) => d.poblacion, formato: (x) => `${fgEntero(x)} habitantes`})},
        barra: {valor: (d) => d.gasto, tope: FG_TOPES.gasto, paso: FG_TOPES.pasoGasto, texto: fgPesos, corto: "Gasto",
          leyenda: `Largo de la barra: gasto trimestral promedio del hogar, en pesos de 2024. Llena su largo con ${fgPesos(FG_TOPES.gasto)}; marcas cada ${fgPesos(FG_TOPES.pasoGasto)}.`,
          globo: globo({marca, grupo: "Gasto trimestral promedio del hogar", color: () => P.tinta2, valor: (d) => d.gasto, formato: "pesos", ee: (d) => d.gasto_ee})},
        rayos: {valor: (d) => d.sin_internet, tope: FG_TOPES.sin, cada: FG_TOPES.cadaRayo, texto: (x) => `${fgEntero(x / 1000)} mil hogares`, corto: "Sin internet",
          leyenda: `Rayos: hogares sin internet. Cada rayo son ${fgEntero(FG_TOPES.cadaRayo / 1000)} mil hogares, redondeado; el abanico se llena con ${fgEntero(FG_TOPES.sin / FG_TOPES.cadaRayo)} rayos, un millón de hogares.`,
          globo: globo({marca, grupo: "Hogares sin internet", color: () => P.categorias[0], valor: (d) => d.pct_sin, formato: "pct", personas: (d) => d.sin_internet, universo: (d) => d.hogares, unidad: "hogares"})},
      };
      // Notas: qué falta y qué pasa del tope, con su medida.
      const faltan = [], fuera = [];
      for (const d of filas) {
        const f = Object.values(canales).filter((c) => c.valor(d) == null).map((c) => c.corto.toLowerCase());
        const t = Object.values(canales).filter((c) => c.valor(d) != null && c.valor(d) > c.tope).map((c) => c.corto.toLowerCase());
        if (f.length) faltan.push(`${d.entidad} (${f.join(", ")})`);
        if (t.length) fuera.push(`${d.entidad} (${t.join(", ")})`);
      }
      return {
        figura: {
          titulo: "Discapacidad, población, gasto del hogar y hogares sin internet, por entidad",
          subtitulo: `${textoRegion(v.region)} · ${v.anio} · fichas ordenadas por ${FG_ORDEN[v.orden]}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada ficha es una entidad: campana, porcentaje con discapacidad; círculo, población; barra, gasto del hogar; rayos, hogares sin internet.",
          notas: [
            faltan.length ? `Dato no disponible en ${v.anio}: ${faltan.join("; ")}.` : null,
            fuera.length ? `Fuera de escala, dibujado hasta el tope: ${fuera.join("; ")}.` : null,
          ],
          cuerpo: fichaGlifo(filas, {ancho: Math.min(ancho, 1320), nombre: (d) => d.entidad, ...canales, nombreEjemplo: "Entidad", unidad: "entidades"}),
        },
        tabla: {filas, columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Con discapacidad (%)", valor: (d) => d.pct_disc, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.pct_disc_ee, formato: (x) => margen(x)},
          {titulo: "Personas con discapacidad", valor: (d) => d.discapacidad, formato: "conteo"},
          {titulo: "Población", valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: "Gasto trimestral del hogar (pesos de 2024)", valor: (d) => d.gasto, formato: "pesos"},
          {titulo: "Margen del gasto (95 %)", valor: (d) => d.gasto_ee, formato: (x) => (x == null ? "" : `± ${fgPesos(1.96 * x)}`)},
          {titulo: "Hogares", valor: (d) => d.hogares, formato: "conteo"},
          {titulo: "Hogares sin internet", valor: (d) => d.sin_internet, formato: "conteo"},
          {titulo: "Hogares sin internet (%)", valor: (d) => d.pct_sin, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="poligono-bultos" class="toc-anchor">El gasto de los hogares en ocho rubros, en una ficha por entidad</h2>

<link rel="stylesheet" href="../formas-autores-o.css">

```js
// Forma adaptada de Federica Fragapane, «A World of Drugs» (agente O):
// polígono con bultos. Gasto de los hogares por rubro, entidad y edición de
// una encuesta de hogares (scripts/muestra_autores_o.mjs); cuatro celdas
// vienen vacías a propósito.
import {poligonoBultos} from "../components/formas/poligono-bultos.js";
import {categorias as categoriasO} from "../components/paleta.js";
import {numero as numeroO, pesos as pesosO} from "../components/formato.js";
const gastoO = (await FileAttachment("../data/muestra/autores_o_gasto.csv").csv()).map((r) => {
  const n = (x) => (x === "" || x == null ? null : +x);
  return {cve: r.cve_ent, entidad: r.entidad, region: r.region, anio: +r.anio, rubro: r.rubro, gasto: n(r.gasto), gasto_ee: n(r.gasto_ee),
    pct: n(r.pct), pct_ee: n(r.pct_ee), hogares_con: n(r.hogares_con), hogares: n(r.hogares), casos: n(r.casos)};
});
```

```js
{
  // Escala FIJA del bulto, la misma en todas las fichas, regiones y
  // ediciones: el gasto medio más alto de la muestra es $20,160 al
  // trimestre (alimentos), así que la altura completa son $22,000.
  const TOPE_GASTO_O = 22000, REFERENCIAS_GASTO_O = [5000, 10000, 20000];
  const FAMILIAS_GASTO_O = ["Básicos", "Hogar y cuidado", "Movilidad y educación"];
  // Los lados van agrupados por familia, desde arriba y en el sentido del reloj.
  const RUBROS_O = [
    {id: "Alimentos, bebidas y tabaco", corto: "Alimentos", familia: "Básicos"},
    {id: "Vivienda y servicios", corto: "Vivienda", familia: "Básicos"},
    {id: "Vestido y calzado", corto: "Vestido", familia: "Básicos"},
    {id: "Artículos y servicios para la casa", corto: "Artículos de casa", familia: "Hogar y cuidado"},
    {id: "Cuidados de la salud", corto: "Salud", familia: "Hogar y cuidado"},
    {id: "Cuidados personales", corto: "Cuidado personal", familia: "Hogar y cuidado"},
    {id: "Transporte y comunicaciones", corto: "Transporte", familia: "Movilidad y educación"},
    {id: "Educación y esparcimiento", corto: "Educación", familia: "Movilidad y educación"},
  ].map((r) => ({...r, texto: r.id}));
  const filtros = panel({grupos: [
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(gastoO, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "Centro", opciones: opcionesRegion})]},
  ]});
  display(analisis({
    id: "poligono-bultos", ...extrasGaleria("poligono-bultos"), numero: 5, titulo: "El gasto de los hogares en ocho rubros, en una ficha por entidad", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([3220, 1610, 1330]),
    explica: [
      "Cada ficha es una entidad y cada lado del octágono es un rubro de gasto, siempre en el mismo lugar: desde arriba y en el sentido del reloj, alimentos, vivienda, vestido, artículos de casa, salud, cuidado personal, transporte y educación. El color dice a qué familia pertenece el rubro.",
      "El bulto que sale hacia afuera es el gasto medio de tres meses de los hogares que gastan en ese rubro, en pesos de 2024: más alto, más gasto. Su altura crece en línea recta desde el lado, con la misma escala en todas las fichas, ediciones y regiones, y la cifra en miles de pesos va en la punta. Las curvas que entran hacia el centro dicen qué parte de los hogares gasta en ese rubro: una curva por cada 10 %, así que diez curvas quieren decir que casi todos los hogares gastan en él.",
      "El ángulo de cada lado solo reparte los rubros: no mide nada. Un lado punteado con «sin dato» es un rubro cuya estimación no se publica en esa edición, y no quiere decir que el gasto sea cero. La cifra exacta, con su margen de error, está en el globo de cada bulto y de cada grupo de curvas, y en la tabla.",
    ],
    dibujar: ({v, ancho}) => {
      const filas = gastoO.filter((r) => r.anio === v.anio && (v.region === "todas" || r.region === v.region));
      const porEntidad = d3.group(filas, (r) => r.cve);
      const unidades = [...porEntidad].map(([cve, l]) => ({cve, nombre: l[0].entidad, region: l[0].region, rubros: new Map(l.map((r) => [r.rubro, r]))}))
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      const color = categoriasO(FAMILIAS_GASTO_O);
      const gM = globo({marca: (d) => d._unidad, grupo: (d) => d._variable, color: (d) => color(d._familia), valor: (d) => d.gasto, formato: "pesos", ee: (d) => d.gasto_ee});
      const gP = globo({marca: (d) => d._unidad, grupo: (d) => `${d._variable}, hogares que gastan`, color: (d) => color(d._familia), valor: (d) => d.pct, formato: "pct", ee: (d) => d.pct_ee,
        personas: (d) => d.hogares_con, universo: (d) => d.hogares, unidad: "hogares"});
      const sinDato = filas.filter((r) => r.gasto == null).map((r) => `${r.entidad} (${RUBROS_O.find((x) => x.id === r.rubro)?.corto.toLowerCase()})`);
      const rubroO = new Map(RUBROS_O.map((r) => [r.id, r]));
      return {
        figura: {
          titulo: "Gasto de los hogares en ocho rubros, por entidad",
          subtitulo: `Hogares · ${textoRegion(v.region)} · ${v.anio} · gasto medio trimestral de los hogares que gastan, en pesos de 2024`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada ficha es una entidad: el bulto de cada lado es el gasto medio en el rubro y sus curvas, qué parte de los hogares gasta en él.",
          notas: [sinDato.length ? `Sin dato publicable en ${v.anio}: ${sinDato.join("; ")}.` : null],
          cuerpo: poligonoBultos(unidades, {
            ancho: Math.min(ancho, 1320), variables: RUBROS_O, familias: FAMILIAS_GASTO_O, color,
            valores: (u, vr) => u.rubros.get(vr.id) ?? null, magnitud: (x) => x.gasto, porcentaje: (x) => x.pct,
            tope: TOPE_GASTO_O, referencias: REFERENCIAS_GASTO_O, formato: (x) => numeroO(x / 1000, 1), textoUnidad: "miles de pesos de 2024",
            textoMagnitud: "gasto medio de tres meses de los hogares que gastan en el rubro", textoPorcentaje: "qué parte de los hogares gasta en el rubro",
            nombre: (u) => u.nombre, globoMagnitud: gM, globoPorcentaje: gP, unidad: "entidades",
          }),
        },
        tabla: {filas: d3.sort(filas, (r) => r.entidad, (r) => RUBROS_O.findIndex((x) => x.id === r.rubro)), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Rubro", valor: (d) => d.rubro, texto: true},
          {titulo: "Familia", valor: (d) => rubroO.get(d.rubro)?.familia, texto: true},
          {titulo: "Gasto medio trimestral (pesos de 2024)", valor: (d) => d.gasto, formato: "pesos"},
          {titulo: "Margen del gasto (95 %)", valor: (d) => d.gasto_ee, formato: (x) => (x == null ? "" : `± ${pesosO(1.96 * x)}`)},
          {titulo: "Hogares que gastan (%)", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.pct_ee, formato: (x) => margen(x)},
          {titulo: "Hogares que gastan", valor: (d) => d.hogares_con, formato: "conteo"},
          {titulo: "Hogares", valor: (d) => d.hogares, formato: "conteo"},
        ]},
      };
    },
  }));
}
```
