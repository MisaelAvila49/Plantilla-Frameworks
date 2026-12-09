---
title: Mapas
toc: true
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>Formas sobre el <span class="clave">territorio</span></h1>
  <p class="capitulo-entradilla">Dónde es más alto, dónde cambia, dónde se concentra y cómo se reparte. En todos los mapas la región encuadra y lo temático resalta. Todas las cifras son datos de muestra.</p>
</header>

<link rel="stylesheet" href="../formas-flujo.css">
<link rel="stylesheet" href="../formas-territorio.css">
<link rel="stylesheet" href="../formas-gE.css">
<link rel="stylesheet" href="../formas-gC.css">
<link rel="stylesheet" href="../formas-atlas-c.css">
<link rel="stylesheet" href="../formas-atlas-h.css">

```js
import * as d3 from "npm:d3";
import {analisis} from "../components/seccion.js";
import {deGaleria} from "../components/ejemplos-codigo/index.js";
import EJEMPLOS from "../components/ejemplos-codigo/mapas.js";
const extrasGaleria = deGaleria(EJEMPLOS);
import {panel, campo, conDato} from "../components/filtros.js";
import {globo} from "../components/globo.js";
import {significado, sentido, rampaTema, rampaCambio, P, NOMBRE_COLOR} from "../components/paleta.js";
import {pct, margen, entero, numero} from "../components/formato.js";
import {coropleta, mosaico, picos, flechasCambio, semitonos, siluetaPuntos} from "../components/formas/index.js";
import {REGIONES, ENTIDADES, ISO_A_CVE, POR_CVE, nombreEntidad} from "../components/geografia.js";
import {MUESTRA} from "../components/libro.js";
import {leerIndicador, UNIVERSO, VERIFICA_MUESTRA} from "../components/muestra.js";
import {leerMunicipios, MIN_CASOS} from "../components/muestra-flujos.js";
import {leerCambioMunicipios, leerCeldas, GRUPOS_EDAD, leerSituacion, SITUACIONES} from "../components/muestra-territorio.js";

const indicador = leerIndicador(await FileAttachment("../data/muestra/indicador.csv").csv());
const geo = await FileAttachment("../data/muestra/entidades.geojson").json();

const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
// Dominios FIJOS de las rampas, medidos sobre toda la muestra: el nivel más
// alto de una entidad es 71.1 % y el cambio más grande entre dos años
// cualesquiera, de 30.3 puntos.
const DOMINIO_NIVEL = [0, 80];
const LIMITE_CAMBIO = 35;
const opcionesRegion = [{valor: "todas", texto: "Todo el país"}, ...REGIONES];
const clavesDe = (region) => (region === "todas" ? null : ENTIDADES.filter((e) => e.region === region).map((e) => e.cve));
const opcionesSexo = [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"];
const columnasNivel = [
  {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
  {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
  {titulo: "Margen de error (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
  {titulo: "Población que cumple", valor: (d) => d.num, formato: "conteo"},
  {titulo: "Población total", valor: (d) => d.den, formato: "conteo"},
];
// Globo de nivel, común al mapa y al mosaico. Una entidad sin dato trae solo su clave.
// El total es la población de la entidad: sus habitantes, o sus mujeres u hombres.
const habitantesDe = (d) => (d.sexo === "Mujeres" ? "mujeres" : d.sexo === "Hombres" ? "hombres" : "habitantes");
const globoNivel = (v) => globo({
  grupo: (d) => d.entidad ?? nombreEntidad(d.cve), color: () => P.tonoTexto,
  valor: (d) => d.pct, formato: "pct",
  personas: (d) => d.num, universo: (d) => d.den, unidad: habitantesDe,
  precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
});
```

```js
// Formas nuevas de esta página, importadas de su archivo: burbujas, mapa de
// categorías (mapa plano de la Plantilla), Dorling, densidad de puntos y
// mosaico de burbujas.
import {burbujas} from "../components/formas/burbujas.js";
import {mapaPlano} from "../components/formas/mapa-plano.js";
import {dorling} from "../components/formas/dorling.js";
import {densidad} from "../components/formas/densidad.js";
import {mosaicoBurbujas} from "../components/formas/mosaico-burbujas.js";
import {leyendaItems, conLeyenda} from "../components/formas/comun.js";
// Alto que se reserva antes de dibujar cada sección, medido en la página
// construida: [teléfono, escritorio, pantalla grande].
const reservar = ([angosto, medio, ancho]) => (window.innerWidth < 640 ? angosto : window.innerWidth < 1600 ? medio : ancho);
// Escalas FIJAS de tamaño, medidas sobre toda la muestra: la entidad con más
// personas que cumplen la condición tiene 3,292,841 (3,500,000 es el círculo
// mayor) y la más poblada, 5,318,400 (5,500,000).
const TOPE_CONTEO = 3500000;
const TOPE_POBLACION = 5500000;
const aniosIndicador = conDato(indicador, "anio").sort((a, b) => b - a);
const opcionesDestacar = [{valor: "ninguna", texto: "Ninguna"}, ...REGIONES];
const textoSexo = (s) => (s === "Total" ? "Mujeres y hombres" : s);
```

<h2 id="nivel" class="toc-anchor">Dónde es más alto el indicador</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(indicador, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "nivel", ...extrasGaleria("nivel"), numero: 1, titulo: "Dónde es más alto el indicador", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA,
    explica: "Cada entidad se pinta según qué parte de su población cumple la condición: más oscuro, porcentaje más alto. La escala va de 0 a 80 % y no cambia con los filtros, así que el mismo tono quiere decir lo mismo en cualquier año. Las entidades en gris no tienen dato en el año elegido. Al elegir una región, el mapa se acerca a ella.",
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      const valores = new Map(filas.map((r) => [r.cve, r]));
      const dentro = clavesDe(v.region);
      const visibles = filas.filter((r) => !dentro || dentro.includes(r.cve));
      return {
        figura: {
          titulo: "Población que cumple la condición, por entidad",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada entidad se pinta con el porcentaje de su población de 5 años y más que cumple la condición.",
          cuerpo: coropleta(geo, valores, {ancho, valor: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), encuadre: dentro,
            tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: globoNivel(v)}),
        },
        tabla: {filas: [...visibles].sort((a, b) => b.pct - a.pct), columnas: columnasNivel},
      };
    },
  }));
}
```

---

<h2 id="cambio-mapa" class="toc-anchor">Dónde cambia el indicador</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre qué años", campos: [
      campo({id: "desde", rotulo: "Desde", inicial: 2000, opciones: conDato(indicador, "anio").sort((a, b) => a - b).slice(0, -1)}),
      campo({id: "hasta", rotulo: "Hasta", inicial: 2020, opciones: (v) => conDato(indicador, "anio").filter((a) => a > v.desde).sort((a, b) => a - b)}),
    ]},
  ]});
  display(analisis({
    id: "cambio-mapa", ...extrasGaleria("cambio-mapa"), numero: 2, titulo: "Dónde cambia el indicador", panel: filtros, metodo: "m-cambio", verifica: VERIFICA_MUESTRA,
    explica: `Cada entidad se pinta según cuántos puntos cambió su porcentaje entre los dos años. Si pasó de 30 % a 25 %, el cambio es de −5.0 puntos y va en ${NOMBRE_COLOR.baja}. Si subió, en ${NOMBRE_COLOR.sube}. El gris claro del centro es un cambio cercano a cero. La escala va de −35 a +35 puntos con cualquier filtro. Las entidades sin dato en alguno de los dos años van en gris.`,
    dibujar: ({v, ancho}) => {
      const total = indicador.filter((r) => r.sexo === "Total");
      const filas = ENTIDADES.map((e) => {
        const a = total.find((r) => r.cve === e.cve && r.anio === v.desde), b = total.find((r) => r.cve === e.cve && r.anio === v.hasta);
        return a && b ? {cve: e.cve, entidad: e.nombre, a, b, cambio: b.pct - a.pct, s: sentido(a.pct, b.pct, {eeA: a.ee, eeB: b.ee})} : null;
      }).filter(Boolean);
      const dentro = clavesDe(v.region);
      const g = globo({
        marca: (d) => d.entidad ?? nombreEntidad(d.cve), grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null),
        valor: (d) => d.cambio, formato: "puntos",
      });
      return {
        figura: {
          titulo: "Cambio del porcentaje que cumple la condición, por entidad",
          subtitulo: `Población ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.desde} a ${v.hasta}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada entidad se pinta con el cambio en puntos de su porcentaje entre los dos años: ${NOMBRE_COLOR.baja} si baja, ${NOMBRE_COLOR.sube} si sube.`,
          cuerpo: coropleta(geo, new Map(filas.map((d) => [d.cve, d])), {ancho, valor: (d) => d.cambio, escala: rampaCambio(LIMITE_CAMBIO), encuadre: dentro,
            tituloLeyenda: "Cambio, en puntos", marcasLeyenda: [-30, -15, 0, 15, 30], formatoLeyenda: (x) => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : "0"), rotuloSinDato: "Sin dato en alguno de los dos años", globo: g}),
        },
        tabla: {filas: filas.filter((d) => !dentro || dentro.includes(d.cve)).sort((p, q) => p.cambio - q.cambio), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: String(v.desde), valor: (d) => d.a.pct, formato: "pct"},
          {titulo: String(v.hasta), valor: (d) => d.b.pct, formato: "pct"},
          {titulo: "Cambio", valor: (d) => d.cambio, formato: "puntos"},
          {titulo: "Margen del cambio (95 %)", valor: (d) => Math.hypot(d.a.ee, d.b.ee), formato: (x) => margen(x)},
          {titulo: "Lectura", valor: (d) => SIG.etiqueta(d.s), texto: true},
        ]},
      };
    },
  }));
}
```

---

<h2 id="burbujas" class="toc-anchor">Cuántas personas cumplen la condición en cada entidad</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: aniosIndicador}),
    ]},
  ]});
  display(analisis({
    id: "burbujas", ...extrasGaleria("burbujas"), numero: 3, titulo: "Cuántas personas cumplen la condición en cada entidad", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([574, 774, 870]),
    explica: ["Cada círculo está en el centro de una entidad y su área es el número de personas que cumplen la condición. Un círculo con el doble de área tiene el doble de personas, y la escala no cambia con el año, el sexo ni al acercar el mapa: el círculo mayor quiere decir 3,500,000 personas o más.",
      "Aquí se cuentan personas, no porcentajes: una entidad muy poblada tiene un círculo grande aunque su porcentaje sea bajo. El porcentaje está en el globo y en la tabla. Una entidad en gris no tiene dato en el año elegido."],
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      const dentro = clavesDe(v.region);
      const g = globo({
        grupo: (d) => d.entidad, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: habitantesDe,
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Personas que cumplen la condición, por entidad",
          subtitulo: `${textoSexo(v.sexo)} ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada círculo está en el centro de una entidad y su área es el número de personas que cumplen la condición.",
          cuerpo: burbujas(geo, new Map(filas.map((r) => [r.cve, r])), {ancho, valor: (d) => d.num, tope: TOPE_CONTEO, encuadre: dentro, globo: g}),
        },
        tabla: {filas: d3.sort(filas.filter((r) => !dentro || dentro.includes(r.cve)), (r) => -r.num), columnas: columnasNivel},
      };
    },
  }));
}
```

---

<h2 id="mosaico" class="toc-anchor">Las entidades con el mismo peso</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(indicador, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "mosaico", ...extrasGaleria("mosaico"), numero: 4, titulo: "Las entidades con el mismo peso", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA,
    explica: "Cada cuadro es una entidad, acomodada más o menos donde está en el país, y todas miden lo mismo: una entidad chica se ve igual que una grande. El color es el porcentaje de su población que cumple la condición, con la misma escala del mapa. Un cuadro gris no tiene dato en el año elegido.",
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      return {
        figura: {
          titulo: "Población que cumple la condición, un cuadro por entidad",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ${UNIVERSO} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada cuadro es una entidad y su color, el porcentaje de la población de 5 años y más que cumple la condición.",
          cuerpo: mosaico(new Map(filas.map((r) => [r.cve, r])), {ancho, valor: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), cifra: (x) => pct(x, 0),
            tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: globoNivel(v)}),
        },
        tabla: {filas: [...filas].sort((a, b) => b.pct - a.pct), columnas: columnasNivel},
      };
    },
  }));
}
```

---

<h2 id="picos" class="toc-anchor">Cuántas personas cumplen la condición en cada municipio</h2>

```js
{
  const municipios = leerMunicipios(await FileAttachment("../data/muestra/municipios.csv").csv());
  // Altura FIJA de los picos: el municipio con más personas de la muestra
  // tiene 217,415 en cualquiera de los dos años, así que 220,000 corresponde
  // a la altura máxima con cualquier filtro y con cualquier encuadre.
  const TOPE_PICOS = 220000;
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2025, opciones: conDato(municipios, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "picos", ...extrasGaleria("picos"), numero: 5, titulo: "Cuántas personas cumplen la condición en cada municipio", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA,
    explica: ["Cada pico está en un municipio y su altura es el número de personas que cumplen la condición. El color repite la altura: más oscuro, más personas. Un pico de 100,000 personas mide el doble que uno de 50,000, y la escala no cambia con el año ni al acercar el mapa a una región.",
      "Los picos más altos llevan su nombre y su cifra. Aquí se cuentan personas, no porcentajes: un municipio muy poblado puede tener un pico alto aunque el porcentaje de su población sea bajo. El porcentaje está en el globo y en la tabla."],
    dibujar: ({v, ancho}) => {
      const dentro = clavesDe(v.region);
      const filas = municipios.filter((r) => r.anio === v.anio && (!dentro || dentro.includes(r.cve)));
      const g = globo({
        grupo: (d) => d.nombre, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes",
        precision: (d) => ({casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Personas que cumplen la condición, por municipio",
          subtitulo: `Población ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada pico es un municipio y su altura y su color, el número de personas de 5 años y más que cumplen la condición.",
          cuerpo: picos(geo, filas, {ancho, posicion: (d) => [d.lon, d.lat], valor: (d) => d.num, nombre: (d) => (ancho < 520 ? d.nombreCorto : d.nombre), tope: TOPE_PICOS,
            encuadre: dentro ? (f) => dentro.includes(ISO_A_CVE.get(f.properties.id)) : null, visible: dentro ? () => true : null, globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => b.num - a.num), columnas: [
          {titulo: "Municipio", valor: (d) => d.nombre, texto: true},
          {titulo: "Personas que cumplen", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población total", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="mapa-categorias" class="toc-anchor">En qué entidades el cambio supera el margen de error</h2>

```js
{
  const PARES = [{valor: "2015-2020", texto: "De 2015 a 2020"}, {valor: "2010-2020", texto: "De 2010 a 2020"}, {valor: "2000-2020", texto: "De 2000 a 2020"}, {valor: "2000-2010", texto: "De 2000 a 2010"}];
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y entre qué años", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "par", rotulo: "Entre los años", inicial: "2010-2020", opciones: PARES}),
    ]},
  ]});
  display(analisis({
    id: "mapa-categorias", ...extrasGaleria("mapa-categorias"), numero: 6, titulo: "En qué entidades el cambio supera el margen de error", panel: filtros, metodo: "m-precision", verifica: VERIFICA_MUESTRA, alto: reservar([593, 707, 776]),
    explica: [`Cada entidad cae en una de tres clases según cómo cambió su porcentaje entre los dos años: en ${NOMBRE_COLOR.baja} si bajó, en ${NOMBRE_COLOR.sube} si subió y en gris si el cambio no supera el margen de error de la encuesta. Si una entidad pasó de 30 % a 27 % y su margen combinado es de ±4 puntos, el cambio de −3.0 puntos no se distingue del azar y la entidad va en gris.`,
      "El mapa no dice cuánto cambió cada entidad, solo si el cambio se distingue del error: la magnitud está en el mapa de cambio de esta página, en el globo y en la tabla. Una entidad sin dato en alguno de los dos años va en el gris claro de “Sin dato”."],
    dibujar: ({v, ancho}) => {
      const [a, b] = v.par.split("-").map(Number);
      const de = indicador.filter((r) => r.sexo === v.sexo);
      const filas = ENTIDADES.map((e) => {
        const ra = de.find((r) => r.cve === e.cve && r.anio === a), rb = de.find((r) => r.cve === e.cve && r.anio === b);
        return ra && rb ? {cve: e.cve, entidad: e.nombre, a: ra, b: rb, cambio: rb.pct - ra.pct, s: sentido(ra.pct, rb.pct, {eeA: ra.ee, eeB: rb.ee})} : null;
      }).filter(Boolean);
      const porCve = new Map(filas.map((d) => [d.cve, d]));
      const dentro = clavesDe(v.region);
      const g = globo({
        marca: (d) => d.entidad ?? (d.f ? nombreEntidad(ISO_A_CVE.get(d.f.properties.id)) : ""),
        grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null),
        valor: (d) => d.cambio ?? null, formato: "puntos",
      });
      const mapa = mapaPlano(geo, {
        ancho, dato: (f) => porCve.get(ISO_A_CVE.get(f.properties.id)) ?? null, color: (d) => (d ? SIG.color(d.s) : P.sinDato),
        encuadre: dentro ? (f) => dentro.includes(ISO_A_CVE.get(f.properties.id)) : null, globo: g,
      });
      const haySin = ENTIDADES.some((e) => (!dentro || dentro.includes(e.cve)) && !porCve.has(e.cve));
      const leyenda = leyendaItems([...SIG.leyenda("cuadro").map((i) => ({...i, texto: i.texto[0].toUpperCase() + i.texto.slice(1)})), ...(haySin ? [{tipo: "cuadro", color: P.sinDato, texto: "Sin dato en alguno de los dos años"}] : [])]);
      const visibles = filas.filter((d) => !dentro || dentro.includes(d.cve));
      const cuenta = (s) => visibles.filter((d) => d.s === s).length;
      return {
        figura: {
          titulo: "Sentido del cambio del porcentaje que cumple la condición, por entidad",
          subtitulo: `${textoSexo(v.sexo)} ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${a} a ${b} · baja en ${cuenta("baja")}, sube en ${cuenta("sube")}, sin cambio claro en ${cuenta("igual")}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada entidad se pinta según si su porcentaje bajó, subió o cambió menos que su margen de error entre los dos años.",
          cuerpo: conLeyenda(leyenda, mapa),
        },
        tabla: {filas: d3.sort(visibles, (d) => d.cambio), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: String(a), valor: (d) => d.a.pct, formato: "pct"},
          {titulo: String(b), valor: (d) => d.b.pct, formato: "pct"},
          {titulo: "Cambio", valor: (d) => d.cambio, formato: "puntos"},
          {titulo: "Margen del cambio (95 %)", valor: (d) => Math.hypot(d.a.ee, d.b.ee), formato: (x) => margen(x)},
          {titulo: "Clase", valor: (d) => SIG.etiqueta(d.s), texto: true},
          {titulo: `Casos en la muestra en ${b}`, valor: (d) => d.b.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="dorling" class="toc-anchor">Cuánta población tiene cada entidad y qué parte cumple la condición</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: aniosIndicador}),
    ]},
    {leyenda: "Qué se destaca", campos: [campo({id: "destacar", rotulo: "Región destacada", inicial: "ninguna", opciones: opcionesDestacar})]},
  ]});
  display(analisis({
    id: "dorling", ...extrasGaleria("dorling"), numero: 7, titulo: "Cuánta población tiene cada entidad y qué parte cumple la condición", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([639, 798, 902]),
    explica: ["Cada círculo es una entidad, acomodado cerca de su lugar en el mapa. Su área es su población: una entidad con el doble de habitantes tiene un círculo con el doble de área, y la escala no cambia con los filtros. El color es el porcentaje de su población que cumple la condición, con la misma escala de 0 a 80 % del mapa de esta página.",
      "Los círculos se separan para no encimarse, así que su posición es aproximada. Así se ve el país pesado por personas: una entidad grande y poco poblada ocupa poco. Al destacar una región, las demás entidades se atenúan."],
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      const region = v.destacar === "ninguna" ? null : v.destacar;
      return {
        figura: {
          titulo: "Población de cada entidad y porcentaje que cumple la condición",
          subtitulo: `${textoSexo(v.sexo)} ${UNIVERSO} · ${v.anio}${region ? ` · se destaca la región ${region}` : ""}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada círculo es una entidad: su área es su población y su color, el porcentaje que cumple la condición.",
          cuerpo: dorling(geo, new Map(filas.map((r) => [r.cve, r])), {
            ancho, peso: (d) => d.den, valor: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), topePeso: TOPE_POBLACION,
            destacar: region ? (k) => POR_CVE.get(k)?.region === region : null,
            tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: globoNivel(v),
          }),
        },
        tabla: {filas: d3.sort(filas, (r) => -r.den), columnas: columnasNivel},
      };
    },
  }));
}
```

---

<h2 id="flechas-cambio" class="toc-anchor">En qué municipios sube y en cuáles baja</h2>

```js
{
  const filas = leerCambioMunicipios(await FileAttachment("../data/muestra/cambio_municipios.csv").csv());
  const municipios = [...d3.group(filas, (r) => r.cveMun).values()];
  const PARES = [{valor: "2015-2020", texto: "De 2015 a 2020"}, {valor: "2020-2025", texto: "De 2020 a 2025"}, {valor: "2015-2025", texto: "De 2015 a 2025"}];
  // Largo e inclinación FIJOS: en la muestra, 95 de cada 100 cambios entre
  // dos cortes quedan dentro de ±5 puntos y el mayor es de 10.2. Con 8 puntos
  // la flecha más larga corresponde a un cambio grande sin que las demás se
  // vuelvan muñones; las pocas que pasan de 8 se dibujan con el tope.
  const LIMITE_FLECHAS = 8;
  // Suma de numeradores y denominadores, nunca promedio de porcentajes.
  const tasaDe = (lista, anio, sexo) => {
    const rs = lista.filter((r) => r.anio === anio && (sexo === "Total" || r.sexo === sexo));
    const num = d3.sum(rs, (r) => r.num), den = d3.sum(rs, (r) => r.den);
    return {num, den, pct: den ? 100 * num / den : null, casos: d3.sum(rs, (r) => r.casos)};
  };
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y entre qué años", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "par", rotulo: "Cortes", inicial: "2015-2020", opciones: PARES}),
    ]},
  ]});
  display(analisis({
    id: "flechas-cambio", ...extrasGaleria("flechas-cambio"), numero: 8, titulo: "En qué municipios sube y en cuáles baja", panel: filtros, metodo: "m-cambio", verifica: VERIFICA_MUESTRA,
    explica: [`Cada flecha nace en un municipio. Si el porcentaje que cumple la condición subió entre los dos cortes, la flecha se inclina a la derecha y va en ${NOMBRE_COLOR.sube}. Si bajó, se inclina a la izquierda y va en ${NOMBRE_COLOR.baja}. Mientras más grande el cambio, más larga e inclinada la flecha: un municipio que pasó de 20 % a 24 % (+4.0 puntos) tiene una flecha más larga y más inclinada que uno que subió 1 punto, y desde 8 puntos todas miden lo mismo.`,
      `La escala no cambia con los filtros, así que la misma flecha quiere decir lo mismo con cualquier sexo o par de cortes. Los puntos grises son municipios con menos de ${MIN_CASOS} casos en la muestra en alguno de los dos años: su cifra es poco precisa y no llevan flecha, pero están en el globo y en la tabla. Al elegir una región, el mapa se acerca a ella y los municipios vecinos quedan en gris.`],
    dibujar: ({v, ancho}) => {
      const [a, b] = v.par.split("-").map(Number);
      const dentro = clavesDe(v.region);
      const unidades = municipios.map((lista) => {
        const m = lista[0], A = tasaDe(lista, a, v.sexo), B = tasaDe(lista, b, v.sexo);
        const cambio = A.pct != null && B.pct != null ? B.pct - A.pct : null;
        return {...m, a: A, b: B, cambio, s: sentido(A.pct, B.pct), casos: Math.min(A.casos, B.casos), foco: !dentro || dentro.includes(m.cve)};
      });
      const g = globo({
        marca: (d) => d.nombre, grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null),
        valor: (d) => d.cambio, formato: "puntos",
        precision: (d) => ({casos: d.casos}),
      });
      const dibujo = flechasCambio(geo, unidades, {
        ancho, posicion: (d) => [d.lon, d.lat], cambio: (d) => d.cambio, signo: (d) => d.s, sig: SIG, limite: LIMITE_FLECHAS,
        nombre: (d) => (ancho < 520 ? d.nombreCorto : d.nombre), pocos: (d) => d.casos < MIN_CASOS, enFoco: (d) => d.foco,
        encuadre: dentro ? (f) => dentro.includes(ISO_A_CVE.get(f.properties.id)) : null,
        titulo: `Cambio del porcentaje entre ${a} y ${b}, en puntos`, rotuloPocos: `Menos de ${MIN_CASOS} casos: sin flecha`, globo: g,
      });
      const enVista = unidades.filter((d) => d.foco);
      const c = dibujo.conteo;
      return {
        figura: {
          titulo: "Cambio del porcentaje que cumple la condición, por municipio",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${a} a ${b}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada flecha es un municipio: se inclina a la derecha si su porcentaje sube y a la izquierda si baja.",
          notas: [c?.pocos ? `${entero(c.pocos)} municipios tienen menos de ${MIN_CASOS} casos en la muestra y van sin flecha.` : null],
          cuerpo: dibujo,
        },
        tabla: {filas: d3.sort(enVista, (d) => d.cambio ?? 0), columnas: [
          {titulo: "Municipio", valor: (d) => d.nombre, texto: true},
          {titulo: String(a), valor: (d) => d.a.pct, formato: "pct"},
          {titulo: String(b), valor: (d) => d.b.pct, formato: "pct"},
          {titulo: "Cambio", valor: (d) => d.cambio, formato: "puntos"},
          {titulo: `Personas que cumplen en ${a}`, valor: (d) => d.a.num, formato: "conteo"},
          {titulo: `Personas que cumplen en ${b}`, valor: (d) => d.b.num, formato: "conteo"},
          {titulo: `Población en ${b}`, valor: (d) => d.b.den, formato: "conteo"},
          {titulo: "Casos en la muestra (el menor de los dos años)", valor: (d) => d.casos, formato: "conteo"},
          {titulo: "Lectura", valor: (d) => (d.casos < MIN_CASOS ? "Pocos casos" : SIG.etiqueta(d.s)), texto: true},
        ]},
      };
    },
  }));
}
```

---

<h2 id="densidad" class="toc-anchor">Dónde vive la población que cumple la condición</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: aniosIndicador}),
    ]},
  ]});
  display(analisis({
    id: "densidad", ...extrasGaleria("densidad"), numero: 9, titulo: "Dónde vive la población que cumple la condición", panel: filtros, metodo: "m-unidades", verifica: VERIFICA_MUESTRA, alto: reservar([568, 683, 777]),
    explica: ["Cada punto vale el número de personas que dice la leyenda y va en un lugar al azar dentro de su entidad: los puntos no son domicilios. En el tono de tema están quienes cumplen la condición y en gris quienes no. Donde se juntan muchos puntos vive mucha gente, y donde dominan los de color, la condición es frecuente. Si una entidad tiene 20 puntos y 5 son de color, una de cada cuatro personas cumple la condición.",
      "El valor de cada punto se elige para que haya entre 600 y 1,500 en el mapa (menos en un teléfono). Al acercar el mapa a una región cada punto vale menos personas y se dibujan más. Al pasar el puntero sobre una entidad, el globo da su porcentaje."],
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      const dentro = clavesDe(v.region);
      const dibujo = densidad(geo, new Map(filas.map((r) => [r.cve, r])), {ancho, cumplen: (d) => d.num, total: (d) => d.den, encuadre: dentro, globo: globoNivel(v)});
      return {
        figura: {
          titulo: "Población que cumple y que no cumple la condición, en puntos",
          subtitulo: `${textoSexo(v.sexo)} ${UNIVERSO} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.anio}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada punto representa ${entero(dibujo.unidad ?? 0)} personas y va al azar dentro de su entidad, en color si cumple la condición.`,
          cuerpo: dibujo,
        },
        tabla: {filas: d3.sort(filas.filter((r) => !dentro || dentro.includes(r.cve)), (r) => -r.num), columnas: [...columnasNivel,
          {titulo: "Puntos en color", valor: (d) => Math.round(d.num / (dibujo.unidad ?? 1)), formato: "conteo"},
          {titulo: "Puntos en total", valor: (d) => Math.round(d.den / (dibujo.unidad ?? 1)), formato: "conteo"}]},
      };
    },
  }));
}
```

---

<h2 id="mosaico-burbujas" class="toc-anchor">Dónde hay más personas que cumplen la condición y dónde pesa más</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: aniosIndicador}),
    ]},
    {leyenda: "Qué se destaca", campos: [campo({id: "destacar", rotulo: "Región destacada", inicial: "ninguna", opciones: opcionesDestacar})]},
  ]});
  display(analisis({
    id: "mosaico-burbujas", ...extrasGaleria("mosaico-burbujas"), numero: 10, titulo: "Dónde hay más personas que cumplen la condición y dónde pesa más", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([528, 671, 694]),
    explica: ["Cada casilla es una entidad, acomodada más o menos donde está en el país, y todas miden lo mismo. Dentro va un círculo con dos medidas: su área es el número de personas que cumplen la condición y su color, el porcentaje de su población que la cumple. Un círculo grande y claro son muchas personas en una entidad donde la condición es poco frecuente.",
      "Las dos escalas son fijas: el círculo mayor quiere decir 3,500,000 personas o más y el color va de 0 a 80 %, como en el mapa de esta página. Al destacar una región, las demás casillas se atenúan."],
    dibujar: ({v, ancho}) => {
      const filas = indicador.filter((r) => r.anio === v.anio && r.sexo === v.sexo);
      const region = v.destacar === "ninguna" ? null : v.destacar;
      return {
        figura: {
          titulo: "Personas que cumplen la condición y porcentaje que representan, por entidad",
          subtitulo: `${textoSexo(v.sexo)} ${UNIVERSO} · ${v.anio}${region ? ` · se destaca la región ${region}` : ""}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada casilla es una entidad: el área del círculo es el número de personas y su color, el porcentaje.",
          cuerpo: mosaicoBurbujas(new Map(filas.map((r) => [r.cve, r])), {
            ancho, conteo: (d) => d.num, tasa: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), tope: TOPE_CONTEO,
            destacar: region ? (k) => POR_CVE.get(k)?.region === region : null,
            tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: globoNivel(v),
          }),
        },
        tabla: {filas: d3.sort(filas, (r) => -r.num), columnas: columnasNivel},
      };
    },
  }));
}
```

---

<h2 id="semitonos" class="toc-anchor">Dónde se concentra la población</h2>

```js
{
  const celdas = leerCeldas(await FileAttachment("../data/muestra/semitonos_celdas.csv").csv());
  // Tope FIJO del punto más grande, en personas por km²: en la muestra, la
  // mitad de las celdas tiene menos de 19 y 90 de cada 100, menos de 145; solo
  // las ciudades pasan de 300. Con 300 el campo se lee y las ciudades quedan
  // en el punto máximo («300 o más»). Es el mismo con cualquier filtro.
  const TOPE_DENSIDAD = 300;
  const opcionesGrupo = [{valor: "todas", texto: "Todas las edades"}, ...GRUPOS_EDAD.map((g) => ({valor: g.id, texto: g.texto}))];
  const personasDe = (c, grupo) => (grupo === "todas" ? c.p5a17 + c.p18a59 + c.p60ymas : c[grupo]);
  const fDensidad = (v) => (v < 10 ? numero(v, 1) : entero(v));
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "grupo", rotulo: "Grupo de edad", inicial: "todas", opciones: opcionesGrupo}),
      campo({id: "anio", rotulo: "Año", inicial: 2025, opciones: conDato(celdas, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "semitonos", ...extrasGaleria("semitonos"), numero: 11, titulo: "Dónde se concentra la población", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA,
    explica: ["El territorio se cubre con una rejilla de hexágonos y en cada uno va un punto. El área del punto es cuántas personas viven, en promedio, en cada kilómetro cuadrado de ese hexágono: un punto con el doble de área tiene el doble de densidad. Donde se juntan puntos grandes hay una ciudad; donde solo se ve la trama clara, casi no vive nadie.",
      "La escala es la misma con cualquier filtro, y el punto más grande quiere decir 300 personas por km² o más. Como se mide densidad y no un conteo, al acercar el mapa a una región los hexágonos cubren menos superficie y la trama se hace más fina, pero el mismo tamaño de punto sigue queriendo decir lo mismo. Los hexágonos que no contienen el centro de ninguna celda de datos toman la densidad de las celdas vecinas."],
    dibujar: ({v, ancho}) => {
      const dentro = clavesDe(v.region);
      const deAnio = celdas.filter((c) => c.anio === v.anio);
      const textoGrupo = v.grupo === "todas" ? "Todas las edades" : GRUPOS_EDAD.find((g) => g.id === v.grupo).texto;
      const g = globo({
        grupo: (h) => h.nombre, color: () => P.tonoTexto,
        valor: (h) => h.v, formato: (x) => `${fDensidad(x)} por km²`,
        personas: (h) => h.cantidad,
      });
      const dibujo = semitonos(geo, deAnio, {
        ancho, posicion: (c) => [c.lon, c.lat], valor: (c) => personasDe(c, v.grupo), area: (c) => c.area, tope: TOPE_DENSIDAD,
        encuadre: dentro ? (f) => dentro.includes(ISO_A_CVE.get(f.properties.id)) : null, enFoco: (c) => !dentro || dentro.includes(c.cve),
        nombre: (c) => (ancho < 520 ? POR_CVE.get(c.cve)?.corto ?? c.entidad : c.entidad), formato: (x) => `${fDensidad(x)} por km²`, formatoLeyenda: fDensidad,
        tituloLeyenda: "Personas por km²", marcasLeyenda: [10, 50, 150, 300], globo: g,
      });
      const filas = d3.rollups(deAnio.filter((c) => !dentro || dentro.includes(c.cve)), (f) => ({personas: d3.sum(f, (c) => personasDe(c, v.grupo)), area: d3.sum(f, (c) => c.area), celdas: f.length}), (c) => c.entidad)
        .map(([entidad, o]) => ({entidad, ...o, densidad: o.personas / o.area}));
      return {
        figura: {
          titulo: "Personas por kilómetro cuadrado, en una rejilla de hexágonos",
          subtitulo: `${v.grupo === "todas" ? `Población ${UNIVERSO}` : `Población de ${textoGrupo}`} · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es un hexágono y su área, las personas por kilómetro cuadrado que viven en él.",
          notas: [dibujo.recortados ? `${entero(dibujo.recortados)} hexágonos pasan de ${entero(TOPE_DENSIDAD)} personas por km² y se dibujan con el punto máximo.` : null],
          cuerpo: dibujo,
        },
        tabla: {filas: d3.sort(filas, (d) => -d.densidad), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Personas por km²", valor: (d) => d.densidad, formato: (x) => fDensidad(x)},
          {titulo: "Personas", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Superficie (km²)", valor: (d) => d.area, formato: "conteo"},
          {titulo: "Celdas de la rejilla de datos", valor: (d) => d.celdas, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="silueta" class="toc-anchor">Cómo se reparte la población según su situación entre dos años</h2>

```js
{
  const situacion = leerSituacion(await FileAttachment("../data/muestra/silueta_situacion.csv").csv());
  const PERIODOS = [...new Set(situacion.map((r) => r.periodo))];
  // Colores del signo con el significado del capítulo: quien dejó de cumplir
  // la condición hace bajar el porcentaje y quien empezó a cumplirla lo hace
  // subir. Lo demás no es un cambio: dos grises de distinta luz. No va en el
  // tono de tema porque la serie azul se confunde con el azul de lo que sube.
  const colorSit = (s) => (s === "Dejó de cumplir" ? SIG.color("baja") : s === "Empezó a cumplir" ? SIG.color("sube") : s === "Cumple en los dos años" ? P.tinta3 : P.contexto);
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo}),
      campo({id: "periodo", rotulo: "Entre los años", inicial: PERIODOS.at(-1), opciones: PERIODOS.map((p) => ({valor: p, texto: `De ${p}`}))}),
    ]},
  ]});
  display(analisis({
    id: "silueta", ...extrasGaleria("silueta"), numero: 12, titulo: "Cómo se reparte la población según su situación entre dos años", panel: filtros, metodo: "m-unidades", verifica: VERIFICA_MUESTRA,
    explica: [`La silueta del territorio está llena de puntos y cada punto vale el número de personas que dice la leyenda. Los puntos se ordenan de izquierda a derecha en franjas, una por situación: en ${NOMBRE_COLOR.baja}, quienes dejaron de cumplir la condición entre los dos años, y en ${NOMBRE_COLOR.sube}, quienes empezaron a cumplirla. El largo de cada tramo de la regla de abajo sigue a su franja y la cifra dice cuántas personas son: si 5 de cada 100 personas dejaron de cumplirla, su franja tiene 5 de cada 100 puntos.`,
      "La posición de una franja dentro de la silueta no dice dónde vive esa gente: solo sigue el orden de las situaciones. Al elegir una región, la silueta pasa a ser la de esa región y el valor de cada punto se ajusta para que haya entre 400 y 2,500 puntos."],
    dibujar: ({v, ancho}) => {
      const filas = situacion.filter((r) => r.periodo === v.periodo && (v.sexo === "Total" || r.sexo === v.sexo) && (v.region === "todas" || r.region === v.region));
      const total = d3.sum(filas, (r) => r.personas);
      const datos = SITUACIONES.map((s) => {
        const f = filas.filter((r) => r.situacion === s);
        return {situacion: s, personas: d3.sum(f, (r) => r.personas), casos: d3.sum(f, (r) => r.casos), total};
      });
      const silueta = {type: "FeatureCollection", features: geo.features.filter((f) => v.region === "todas" || POR_CVE.get(ISO_A_CVE.get(f.properties.id))?.region === v.region)};
      const lugar = v.region === "todas" ? "Todo el país" : `Región ${v.region}`;
      const g = globo({
        grupo: (d) => d.situacion, color: (d) => colorSit(d.situacion),
        valor: (d) => 100 * d.personas / d.total, formato: "pct",
        personas: (d) => d.personas, universo: (d) => d.total, unidad: v.sexo === "Total" ? "habitantes" : v.sexo.toLowerCase(),
        precision: (d) => ({casos: d.casos}),
      });
      const dibujo = siluetaPuntos(silueta, datos, {
        ancho, categoria: (d) => d.situacion, valor: (d) => d.personas, color: (d) => colorSit(d.situacion), orden: SITUACIONES,
        cifra: (d, t) => (ancho < 520 ? pct(100 * d.personas / t) : `${entero(d.personas)} · ${pct(100 * d.personas / t)}`), globo: g,
      });
      return {
        figura: {
          titulo: "Población según su situación entre dos años, en puntos",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ${UNIVERSO} · ${lugar} · de ${v.periodo}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada punto representa ${entero(dibujo.unidad ?? 0)} personas y cada franja de color, una situación entre los dos años.`,
          cuerpo: dibujo,
        },
        tabla: {filas: datos, columnas: [
          {titulo: "Situación", valor: (d) => d.situacion, texto: true},
          {titulo: "Personas", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Parte del total", valor: (d) => 100 * d.personas / d.total, formato: "pct"},
          {titulo: "Puntos en la figura", valor: (d) => (dibujo.resumen?.find((r) => r.situacion === d.situacion)?.puntos ?? null), formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

```js
import {bivariado, cortesTerciles} from "../components/formas/bivariado.js";
import {leerEntidades} from "../components/muestra-gC.js";
```

<h2 id="subgrupo-mapa" class="toc-anchor">El indicador por subgrupo, en gráfica o en mapa</h2>

```js
// Componentes del patrón: subgrupo con grado y mapa como vista del filtro.
import {grupoSubgrupo, seleccionarSubgrupo, catalogo, conSubgrupo, FOCO, REFERENCIA} from "../components/subgrupo.js";
import {campoVista, campoPinta, esMapa, mapaIndicador, columnasMapa, notasMapa, BRECHA, ENTIDAD} from "../components/vista-mapa.js";
import {fraccion} from "../components/formas/fraccion.js";
import {tasaPorGrupo} from "../components/agregar.js";
// Datos de muestra (scripts/muestra_subgrupos.mjs).
const crudoSubgrupos = await FileAttachment("../data/muestra/subgrupos.csv").csv();
```

```js
{
  // PATRÓN «SUBGRUPO CON GRADO» Y «EL MAPA COMO VISTA DEL FILTRO» (R186 y
  // R187; docs/EMPEZAR-AQUI.md). Con «Todos los subgrupos» se suman las
  // filas de siempre (con y sin la condición); con un subgrupo, las del
  // subgrupo y grado elegidos contra la referencia «Ninguno». El mapa arranca
  // en «Gráfica», pinta con los rangos fijos de RANGOS.indicador_muestra
  // (vista-mapa.js) y ofrece la diferencia en puntos. No hay mapa por
  // municipio: la muestra imita una encuesta representativa por entidad.
  const filasS = crudoSubgrupos.map((r) => ({...r, anio: +r.anio, num: +r.num, den: +r.den, casos: +r.casos, ee: r.ee === "" ? null : +r.ee}));
  const base = filasS.filter((r) => r.subgrupo === "Todos");
  const porSubgrupo = filasS.filter((r) => r.subgrupo !== "Todos");
  const CAT = catalogo({
    // Tres subgrupos de muestra que se traslapan (una persona puede trabajar y
    // estudiar) y dos grados de frecuencia.
    subgrupos: [{valor: "A", texto: "Trabaja", corto: "Trabaja"}, {valor: "B", texto: "Estudia", corto: "Estudia"},
      {valor: "C", texto: "Cuida a alguien", corto: "Cuida"}],
    grados: [{valor: "Alto", texto: "Todos los días", corto: "todos los días"}, {valor: "Bajo", texto: "Algunos días", corto: "algunos días"}],
    referenciaSubgrupo: "Ninguna de las tres",
  });
  const PAIS_S = "Todo el país";
  const NOMBRES = [...new Set(base.map((r) => r.entidad))].sort((a, b) => a.localeCompare(b, "es"));
  const pasaS = (v) => (r) => r.anio === Number(v.anio) && (v.sexo === "Total" || r.sexo === v.sexo) && (v.entidad === PAIS_S || r.entidad === v.entidad);
  const filtros = panel({grupos: [
    {leyenda: "Cuándo y dónde", campos: [
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: [2020, 2010]}),
      campo({id: "entidad", rotulo: "Entidad", inicial: PAIS_S, opciones: [PAIS_S, ...NOMBRES]}),
    ]},
    {leyenda: "Entre quiénes", campos: [campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: opcionesSexo})]},
    grupoSubgrupo(CAT),
    {leyenda: "Mapa", campos: [campoVista({entidad: true}), campoPinta()]},
  ]});
  display(analisis({
    id: "subgrupo-mapa", ...extrasGaleria("subgrupo-mapa"), numero: 13, titulo: "El indicador por subgrupo, en gráfica o en mapa", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA,
    explica: [
      "Con «Todos los subgrupos», cada bloque reúne a cien personas: a la izquierda las que tienen la condición y a la derecha las que no, y las figuras en color cumplen el indicador. Al elegir un subgrupo y su grado, el bloque de la izquierda son las personas de ese subgrupo con ese grado y el de la derecha, las que no están en ningún subgrupo. Una persona puede estar en dos subgrupos, así que los subgrupos no se suman.",
      `El mapa pinta cada entidad en uno de cinco rangos fijos, los mismos con cualquier filtro, o la diferencia en puntos entre los dos grupos, en ${NOMBRE_COLOR.baja} donde el grupo elegido queda abajo y en ${NOMBRE_COLOR.sube} donde queda arriba. El subgrupo «Cuida a alguien» lleva rangos propios porque casi todas sus entidades caían en el primer tono. Las entidades con menos de 30 casos en la muestra van con trama.`,
    ],
    dibujar: ({v, ancho}) => {
      const s = seleccionarSubgrupo({cat: CAT, base, porSubgrupo, v, grupoBase: (r) => (r.grupo === "Con la condición" ? FOCO : r.grupo === "Sin la condición" ? REFERENCIA : null)});
      if (esMapa(v)) {
        const t = tasaPorGrupo(s.filas.filter(pasaS({...v, entidad: PAIS_S})), ["grupo", "cve_ent"]);
        const porCve = (g) => new Map(t.filter((d) => d.grupo === g).map((d) => [d.cve_ent, d]));
        const cveSel = v.entidad === PAIS_S ? null : base.find((r) => r.entidad === v.entidad)?.cve_ent ?? null;
        const r = mapaIndicador({nivel: ENTIDAD, geoEnt: geo, valores: porCve(FOCO), referencia: porCve(REFERENCIA), pinta: v.pinta, indicador: "indicador_muestra",
          subgrupo: s.esSubgrupo ? s.subgrupo : null, ancho, grupo: s.texto(FOCO), referenciaTexto: s.texto(REFERENCIA), unidad: s.unidad(FOCO), entidad: cveSel});
        const brecha = v.pinta === BRECHA;
        return {
          figura: {
            titulo: brecha ? "Diferencia en el indicador entre los dos grupos, por entidad" : "Personas que cumplen el indicador, por entidad",
            subtitulo: `${r.descripcion} · ${textoSexo(v.sexo)} · ${v.entidad} · ${v.anio} · ${entero(r.conDato.length)} entidades con dato`,
            sello: MUESTRA,
            pie: `Datos de muestra de la Plantilla · cada entidad va en el tono de ${brecha ? `la diferencia en puntos, en ${NOMBRE_COLOR.baja} donde el grupo elegido queda abajo` : "su rango fijo de porcentaje, que se lee en la tira de rangos"}.`,
            notas: notasMapa(r, {nivel: ENTIDAD, anio: v.anio}),
            cuerpo: r.cuerpo,
          },
          tabla: {filas: r.filasTabla, columnas: columnasMapa({nivel: ENTIDAD, pinta: v.pinta, referenciaTexto: s.texto(REFERENCIA), unidad: r.unidad})},
        };
      }
      const orden = [FOCO, REFERENCIA].map((g) => tasaPorGrupo(s.filas.filter(pasaS(v)), ["grupo"]).find((d) => d.grupo === g)).filter(Boolean);
      const g = globo({grupo: (d) => s.texto(d.grupo), color: (d) => s.color(d.grupo), valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: (d) => s.unidad(d.grupo), precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos})});
      const fragil = orden.find((d) => d.grupo === FOCO && d.casos < MIN_CASOS);
      return {
        figura: {
          titulo: "Personas que cumplen el indicador, de cada cien",
          subtitulo: `${s.seleccion} · ${textoSexo(v.sexo)} · ${v.entidad} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada bloque reúne a cien personas de un grupo y las figuras en color cumplen el indicador.",
          notas: [fragil ? "Menos de 30 casos del grupo elegido en la muestra. La cifra es poco precisa." : null,
            conSubgrupo(v) ? "Una persona puede estar en dos subgrupos: las cifras de subgrupos distintos no se suman." : null],
          cuerpo: fraccion(orden, {ancho, etiqueta: (d) => s.corto(d.grupo), valor: (d) => d.pct, color: (d) => s.color(d.grupo), acomodo: "multitud", globo: g}),
        },
        tabla: {filas: orden, columnas: [
          {titulo: "Grupo", valor: (d) => s.texto(d.grupo), texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen de error (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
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

<h2 id="bivariado" class="toc-anchor">Dónde coinciden internet en el hogar y escolaridad</h2>

```js
{
  const entidades = leerEntidades(await FileAttachment("../data/muestra/gC_entidades.csv").csv());
  // Cortes FIJOS de los terciles, medidos UNA vez sobre las tres ediciones
  // juntas (96 filas): el mismo color dice lo mismo en cualquier año, y con
  // los años la mayoría de las entidades se corre hacia la esquina alta.
  const CORTES_INTERNET = cortesTerciles(entidades.map((d) => d.internet));
  const CORTES_ESCOLARIDAD = cortesTerciles(entidades.map((d) => d.escolaridad));
  const NIVEL = ["bajo", "medio", "alto"];
  const nivel = (v, [c1, c2]) => NIVEL[v < c1 ? 0 : v < c2 ? 1 : 2];
  const filtros = panel({grupos: [
    {leyenda: "Dónde y cuándo", campos: [
      campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion}),
      campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(entidades, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "bivariado", ...extrasGaleria("bivariado"), numero: 14, titulo: "Dónde coinciden internet en el hogar y escolaridad", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([640, 790, 880]),
    explica: ["Cada entidad se pinta con dos medidas a la vez: la parte de sus hogares con internet y los años de escuela de su población, en promedio. Cada medida se parte en tres niveles (bajo, medio y alto) y la combinación da uno de nueve colores. Hacia la derecha de la leyenda crece el internet; hacia arriba, la escolaridad. La esquina de arriba a la derecha son las entidades altas en las dos.",
      "Los cortes entre niveles son los mismos en los tres años, así que un color quiere decir lo mismo en cualquier año. El mapa dice dónde coinciden las dos medidas, no que una cause la otra. Para la cifra exacta de cada entidad, la tabla."],
    dibujar: ({v, ancho}) => {
      const filas = entidades.filter((r) => r.anio === v.anio);
      const dentro = clavesDe(v.region);
      const g = globo({
        marca: (d) => d.entidad ?? nombreEntidad(d.cve),
        grupo: (d) => (d.internet == null ? null : `Internet ${nivel(d.internet, CORTES_INTERNET)}, escolaridad ${nivel(d.escolaridad, CORTES_ESCOLARIDAD)}`),
        color: () => P.tonoTexto,
        valor: (d) => d.internet, formato: "pct",
        personas: (d) => d.hogaresInternet, universo: (d) => d.hogares, unidad: "hogares",
      });
      return {
        figura: {
          titulo: "Hogares con internet y escolaridad promedio, por entidad",
          subtitulo: `32 entidades · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`} · ${v.anio} · cada medida en tres niveles`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada entidad se pinta con la combinación de su nivel de hogares con internet y de escolaridad promedio.",
          cuerpo: bivariado(geo, new Map(filas.map((d) => [d.cve, d])), {
            ancho, a: (d) => d.internet, b: (d) => d.escolaridad, cortesA: CORTES_INTERNET, cortesB: CORTES_ESCOLARIDAD,
            ejeA: "Internet", ejeB: "Escolaridad", unidadA: "% de hogares", unidadB: "años", formatoA: (x) => numero(x, 0), formatoB: (x) => numero(x, 1),
            encuadre: dentro, globo: g,
          }),
        },
        tabla: {filas: d3.sort(filas.filter((d) => !dentro || dentro.includes(d.cve)), (d) => -d.internet), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Hogares con internet", valor: (d) => d.internet, formato: "pct"},
          {titulo: "Nivel de internet", valor: (d) => nivel(d.internet, CORTES_INTERNET), texto: true},
          {titulo: "Escolaridad promedio (años)", valor: (d) => d.escolaridad, formato: (x) => numero(x, 1)},
          {titulo: "Nivel de escolaridad", valor: (d) => nivel(d.escolaridad, CORTES_ESCOLARIDAD), texto: true},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

```js
// Formas adaptadas del Atlante geopolitico dell'acqua (agente C): círculos
// anidados (págs. 73, 72 y 65), círculo con barra (págs. 76 y 75) y minimapa
// de ubicación (pág. 39). Datos de muestra de scripts/muestra_atlas_c.mjs.
import {circulosAnidados} from "../components/formas/circulos-anidados.js";
import {circuloBarra} from "../components/formas/circulo-barra.js";
const numeroOVacio = (x) => (x === "" || x == null ? null : +x);
const atlasC = (await FileAttachment("../data/muestra/atlas_c_entidades.csv").csv()).map((r) => ({
  cve: r.cve_ent, entidad: r.entidad, region: r.region, anio: +r.anio, poblacion: +r.poblacion,
  discapacidad: numeroOVacio(r.discapacidad), discapacidad_ee: numeroOVacio(r.discapacidad_ee), discapacidad_casos: numeroOVacio(r.discapacidad_casos),
  hli: numeroOVacio(r.hli), hli_ee: numeroOVacio(r.hli_ee), hli_casos: numeroOVacio(r.hli_casos),
  nacidos: +r.nacidos, llegan: +r.llegan, salen: +r.salen,
}));
const aniosAtlasC = conDato(atlasC, "anio").sort((a, b) => b - a);
const signoConteo = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${entero(Math.abs(v))}`;
```

<h2 id="circulos-anidados" class="toc-anchor">Cada entidad en dos círculos: una parte de su población o el saldo entre dos totales</h2>

```js
{
  // Escalas FIJAS, medidas sobre toda la muestra (los dos años): la entidad
  // más poblada tiene 15,208,900 habitantes y la que más personas nacidas
  // tiene, 12,422,060 (16,000,000 es el círculo mayor); lo más que llega o
  // sale de una entidad en cinco años son 491,610 personas (500,000).
  const TOPE_POBLACION_C = 16000000, ANCLAS_POBLACION_C = [16000000, 4000000, 1000000];
  const TOPE_MOVIMIENTO_C = 500000, ANCLAS_MOVIMIENTO_C = [500000, 125000, 25000];
  const GRUPOS_C = {
    discapacidad: {texto: "Con discapacidad", parte: "personas con discapacidad"},
    hli: {texto: "Hablantes de lengua indígena", parte: "hablantes de lengua indígena"},
  };
  // Colores del signo con el significado de esta sección: la entidad que
  // pierde población (más nacidas que residentes, más salidas que llegadas)
  // va del lado que baja (P.baja); la que gana, del que sube (P.sube).
  const MEDIDAS_C = {
    nacidos: {
      texto: "Nacidas en la entidad y residentes", a: (d) => d.nacidos, b: (d) => d.poblacion,
      nombreA: "personas nacidas en la entidad", nombreB: "residentes", tope: TOPE_POBLACION_C, anclas: ANCLAS_POBLACION_C,
      sig: significado({baja: "Pierde: más nacidas que residentes", sube: "Gana: más residentes que nacidas", gris: "Igual"}),
    },
    movimiento: {
      texto: "Llegaron y se fueron en cinco años", a: (d) => d.salen, b: (d) => d.llegan,
      nombreA: "personas que se fueron", nombreB: "personas que llegaron", tope: TOPE_MOVIMIENTO_C, anclas: ANCLAS_MOVIMIENTO_C,
      sig: significado({baja: "Pierde: se fueron más de las que llegaron", sube: "Gana: llegaron más de las que se fueron", gris: "Igual"}),
    },
  };
  const filtros = panel({grupos: [
    {leyenda: "Qué se compara", campos: [
      campo({id: "modo", rotulo: "Qué se compara", inicial: "parte", opciones: [{valor: "parte", texto: "Una parte de la población"}, {valor: "saldo", texto: "Dos totales frente a frente"}]}),
      campo({id: "grupo", rotulo: "Grupo", inicial: "discapacidad", opciones: Object.entries(GRUPOS_C).map(([valor, g]) => ({valor, texto: g.texto})), oculto: (v) => v.modo !== "parte"}),
      campo({id: "medida", rotulo: "Totales", inicial: "nacidos", opciones: Object.entries(MEDIDAS_C).map(([valor, m]) => ({valor, texto: m.texto})), oculto: (v) => v.modo !== "saldo"}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: aniosAtlasC})]},
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Acercar a la región", inicial: "todas", opciones: opcionesRegion})]},
  ]});
  display(analisis({
    id: "circulos-anidados", ...extrasGaleria("circulos-anidados"), numero: 15, titulo: "Cada entidad en dos círculos: una parte de su población o el saldo entre dos totales", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([690, 830, 930]),
    explica: [
      "Con «Una parte de la población», cada entidad lleva dos círculos. El de afuera, en gris, es toda su población de 5 años y más; el de adentro, en color, es la parte que pertenece al grupo elegido. Las áreas son proporcionales a las personas: un círculo con el doble de área tiene el doble de personas, y la escala no cambia con el año ni al acercar el mapa. Las cinco entidades más pobladas llevan escrito qué porcentaje de su población es del grupo.",
      `Con «Dos totales frente a frente», los dos círculos son dos cuentas del mismo lugar: las personas nacidas en la entidad (vivan donde vivan) y quienes viven en ella, o las personas que llegaron y las que se fueron en cinco años. El menor va en gris, encima del mayor, y el anillo que sobresale es la diferencia: ${NOMBRE_COLOR.sube} si la entidad gana población, ${NOMBRE_COLOR.baja} si pierde. Las cinco diferencias más grandes llevan la cifra escrita; un anillo muy delgado quiere decir que los dos totales son casi iguales.`,
      "El tamaño de un círculo dice cuántas personas hay, no qué tan alto es el porcentaje: para comparar porcentajes entre entidades sirven mejor el globo y la tabla. Al elegir una región, el mapa se acerca a ella y un mapa pequeño en una esquina muestra dónde queda en el país.",
    ],
    dibujar: ({v, ancho}) => {
      const filas = atlasC.filter((r) => r.anio === v.anio);
      const valores = new Map(filas.map((r) => [r.cve, r]));
      const dentro = clavesDe(v.region);
      const visibles = filas.filter((r) => !dentro || dentro.includes(r.cve));
      const lugar = v.region === "todas" ? "Todo el país" : `Región ${v.region}`;
      if (v.modo === "saldo") {
        const m = MEDIDAS_C[v.medida];
        const s = (d) => sentido(m.a(d), m.b(d), {umbral: 0.5});
        const g = globo({
          marca: (d) => d.entidad ?? nombreEntidad(d.cve), grupo: (d) => (d._sinDato ? null : m.sig.etiqueta(s(d))), color: (d) => (d._sinDato ? null : m.sig.color(s(d))),
          valor: (d) => (d._sinDato ? null : m.b(d) - m.a(d)), formato: (x) => `${signoConteo(x)} personas`, ee: false,
        });
        return {
          figura: {
            titulo: `${m.texto}, por entidad`,
            subtitulo: `Población de 5 años y más · ${m.nombreA} frente a ${m.nombreB} · ${lugar} · ${v.anio}`,
            sello: MUESTRA,
            pie: `Datos de muestra de la Plantilla · en cada entidad, el anillo que sobresale del círculo gris es la diferencia entre los dos totales: ${NOMBRE_COLOR.sube} si gana población, ${NOMBRE_COLOR.baja} si pierde.`,
            cuerpo: circulosAnidados(geo, valores, {
              ancho, modo: "saldo", a: m.a, b: m.b, nombres: {a: m.nombreA, b: m.nombreB}, colorSigno: m.sig.color, textoSigno: m.sig.etiqueta,
              tope: m.tope, anclas: m.anclas, encuadre: dentro, textoRegion: `la región ${v.region}`, globo: g,
            }),
          },
          tabla: {filas: d3.sort(visibles, (d) => -(m.b(d) - m.a(d))), columnas: [
            {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
            {titulo: m.nombreA[0].toUpperCase() + m.nombreA.slice(1), valor: m.a, formato: "conteo"},
            {titulo: m.nombreB[0].toUpperCase() + m.nombreB.slice(1), valor: m.b, formato: "conteo"},
            {titulo: "Diferencia (personas)", valor: (d) => m.b(d) - m.a(d), formato: signoConteo},
            {titulo: "Diferencia respecto al primer total", valor: (d) => 100 * (m.b(d) - m.a(d)) / m.a(d), formato: "relativo"},
          ]},
        };
      }
      const gr = GRUPOS_C[v.grupo], k = v.grupo;
      const parteDe = (d) => d[k];
      const pctDe = (d) => (d[k] == null ? null : 100 * d[k] / d.poblacion);
      const g = globo({
        marca: (d) => d.entidad ?? nombreEntidad(d.cve), grupo: gr.texto, color: () => P.tonoTexto,
        valor: pctDe, formato: "pct", ee: (d) => d[`${k}_ee`],
        personas: parteDe, universo: (d) => d.poblacion, unidad: "habitantes",
        precision: (d) => ({valor: pctDe(d), ee: d[`${k}_ee`], casos: d[`${k}_casos`]}),
      });
      return {
        figura: {
          titulo: `Población de cada entidad y parte que son ${gr.parte}`,
          subtitulo: `Población de 5 años y más · ${gr.texto} · ${lugar} · ${v.anio}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · el círculo gris es la población de cada entidad y el de color, cuántas son ${gr.parte}; las áreas son proporcionales a las personas.`,
          cuerpo: circulosAnidados(geo, valores, {
            ancho, modo: "parte", total: (d) => d.poblacion, parte: parteDe, nombres: {total: "población de la entidad", parte: gr.parte},
            tope: TOPE_POBLACION_C, anclas: ANCLAS_POBLACION_C, encuadre: dentro, textoRegion: `la región ${v.region}`, globo: g,
          }),
        },
        tabla: {filas: d3.sort(visibles, (d) => -d.poblacion), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Población", valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: gr.texto, valor: parteDe, formato: "conteo"},
          {titulo: "Porcentaje", valor: pctDe, formato: "pct"},
          {titulo: "Margen de error (95 %)", valor: (d) => d[`${k}_ee`], formato: (x) => margen(x)},
          {titulo: "Casos en la muestra", valor: (d) => d[`${k}_casos`], formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="circulo-barra" class="toc-anchor">Dónde viven más personas con discapacidad y dónde son una parte mayor de la población</h2>

```js
{
  // Escalas FIJAS, medidas sobre toda la muestra (los dos años): la entidad
  // con más personas con discapacidad tiene 656,904 (700,000 es el círculo
  // mayor) y el porcentaje más alto es 7.1 % (la barra llega a 8 %).
  const TOPE_DISCAPACIDAD_C = 700000, ANCLAS_DISCAPACIDAD_C = [700000, 175000, 35000];
  const DOMINIO_TASA_C = [0, 8];
  const filtros = panel({grupos: [
    {leyenda: "Qué se muestra", campos: [campo({id: "n", rotulo: "Entidades con círculo y barra", inicial: 10, opciones: [5, 10, 15].map((x) => ({valor: x, texto: `Las ${x} con más personas`}))})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: aniosAtlasC})]},
    {leyenda: "Dónde", campos: [
      campo({id: "zona", rotulo: "Región sombreada", inicial: "Centro", opciones: [{valor: "ninguna", texto: "Ninguna"}, ...REGIONES]}),
      campo({id: "encuadre", rotulo: "Encuadre", inicial: "pais", opciones: [{valor: "pais", texto: "Todo el país"}, {valor: "region", texto: "Acercar a la región sombreada"}], oculto: (v) => v.zona === "ninguna"}),
    ]},
  ]});
  display(analisis({
    id: "circulo-barra", ...extrasGaleria("circulo-barra"), numero: 16, titulo: "Dónde viven más personas con discapacidad y dónde son una parte mayor de la población", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([790, 870, 910]),
    explica: [
      "Cada entidad detallada lleva dos símbolos. El círculo gris dice cuántas personas con discapacidad viven en ella: su área es proporcional a las personas. La barra que sale de su centro dice qué porcentaje de la población de la entidad tiene discapacidad: más alta, porcentaje mayor, y la cifra va escrita en la punta cuando cabe. Las dos escalas, a la izquierda de la leyenda, no cambian con el año ni con la región.",
      "Para que el mapa se lea, solo las entidades con más personas con discapacidad llevan círculo y barra (5, 10 o 15, según el filtro); las demás van como un punto, y todas tienen su cifra en el globo y en la tabla. Una entidad grande puede tener un círculo grande y una barra baja: tiene muchas personas, pero son una parte chica de su población. La región sombreada solo marca dónde queda; al acercar el mapa a ella, un mapa pequeño en una esquina muestra su ubicación en el país.",
    ],
    dibujar: ({v, ancho}) => {
      const filas = atlasC.filter((r) => r.anio === v.anio);
      const valores = new Map(filas.map((r) => [r.cve, r]));
      const zona = v.zona === "ninguna" ? null : v.zona;
      const dentro = zona && v.encuadre === "region" ? clavesDe(zona) : null;
      const pctDe = (d) => (d.discapacidad == null ? null : 100 * d.discapacidad / d.poblacion);
      const g = globo({
        marca: (d) => d.entidad ?? nombreEntidad(d.cve), grupo: "Con discapacidad", color: () => P.tonoTexto,
        valor: pctDe, formato: "pct", ee: (d) => d.discapacidad_ee,
        personas: (d) => d.discapacidad, universo: (d) => d.poblacion, unidad: "habitantes",
        precision: (d) => ({valor: pctDe(d), ee: d.discapacidad_ee, casos: d.discapacidad_casos}),
      });
      const cuerpo = circuloBarra(geo, valores, {
        ancho, magnitud: (d) => d.discapacidad, tasa: pctDe, tope: TOPE_DISCAPACIDAD_C, anclas: ANCLAS_DISCAPACIDAD_C, dominioTasa: DOMINIO_TASA_C, marcasTasa: [0, 2, 4, 6, 8],
        n: v.n, zona: zona ? (f) => POR_CVE.get(ISO_A_CVE.get(f.properties.id))?.region === zona : null, textoZona: zona ? `Región ${zona}` : "",
        encuadre: dentro, textoRegion: `la región ${zona}`, nombres: {magnitud: "personas con discapacidad", tasa: "% con discapacidad"}, globo: g,
      });
      const detalladas = new Set((cuerpo.puntos ?? []).filter((p) => p.grande).map((p) => p.k));
      const visibles = filas.filter((r) => !dentro || dentro.includes(r.cve));
      return {
        figura: {
          titulo: "Personas con discapacidad y porcentaje de la población, por entidad",
          subtitulo: `Población de 5 años y más · ${zona ? `región ${zona} sombreada` : "sin región sombreada"} · ${dentro ? `Región ${zona}` : "Todo el país"} · ${v.anio} · círculo y barra en las ${v.n} con más personas`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · el área del círculo es el número de personas con discapacidad y la altura de la barra, el porcentaje que son de la población.",
          cuerpo,
        },
        tabla: {filas: d3.sort(visibles, (d) => -(d.discapacidad ?? 0)), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Personas con discapacidad", valor: (d) => d.discapacidad, formato: "conteo"},
          {titulo: "Población", valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: "Porcentaje", valor: pctDe, formato: "pct"},
          {titulo: "Margen de error (95 %)", valor: (d) => d.discapacidad_ee, formato: (x) => margen(x)},
          {titulo: "En la figura", valor: (d) => (detalladas.has(d.cve) ? "Círculo y barra" : "Punto"), texto: true},
        ]},
      };
    },
  }));
}
```

---

```js
// Forma adaptada del Atlante geopolitico dell'acqua (agente H): globo
// terráqueo (págs. 24, 37 y 38). Puntajes de muestra con la forma de PISA
// (scripts/muestra_atlas_h.mjs) y geometría de world-atlas 110m (licencia
// ISC), con `iso3` en cada país y una lista de países sin polígono.
import {globoTerraqueo} from "../components/formas/globo-terraqueo.js";
import {leyendaContinua} from "../components/formas/comun.js";
const mundoH = await FileAttachment("../data/muestra/mundo.json").json();
const nulo0H = (x) => (x === "" || x == null ? null : +x);
const pisaH = (await FileAttachment("../data/muestra/atlas_h_pisa.csv").csv()).map((r) => ({
  iso3: r.iso3, nombre: r.pais, continente: r.continente, ocde: r.ocde === "1", latam: r.latam === "1",
  p2012: nulo0H(r.puntaje_2012), ee2012: nulo0H(r.ee_2012), p2022: nulo0H(r.puntaje_2022), ee2022: nulo0H(r.ee_2022),
}));
// Promedio de la OCDE: media simple de los países miembros con dato en los
// dos ciclos (panel balanceado), uno por ciclo.
const miembrosH = pisaH.filter((d) => d.ocde && d.p2012 != null && d.p2022 != null);
const promedioOcdeH = {2012: d3.mean(miembrosH, (d) => d.p2012), 2022: d3.mean(miembrosH, (d) => d.p2022)};
const signoPuntosH = (x) => `${x > 0 ? "+" : x < 0 ? "−" : ""}${entero(Math.abs(x))} puntos`;
```

<h2 id="globo-terraqueo" class="toc-anchor">El mundo en un globo: puntaje PISA en matemáticas</h2>

```js
{
  // Dominio FIJO de la rampa, medido sobre toda la muestra (los dos ciclos):
  // el puntaje más bajo es 335 y el más alto, 572.
  const DOMINIO_PISA_H = [330, 580];
  // Error de enlace entre las escalas de 2012 y 2022 (de muestra): se suma al
  // error de los dos promedios para decidir si un cambio es claro.
  const ENLACE_H = 2.4;
  const CENTROS_H = {
    america: {texto: "América", centro: [-82, 6]},
    eurafrica: {texto: "Europa y África", centro: [15, 30]},
    asia: {texto: "Asia y Oceanía", centro: [112, 4]},
  };
  const DESTACAR_H = {
    latam: {texto: "México y América Latina", es: (d) => d.latam},
    mexico: {texto: "Solo México", es: (d) => d.iso3 === "MEX"},
    ninguno: {texto: "Ninguno", es: () => false},
  };
  const PINTA_H = {puntaje: "Puntaje del ciclo", cambio: "Cambio de 2012 a 2022", contornos: "Arriba del promedio OCDE en 2012 y en 2022"};
  // Pie de UNA frase por lo que se pinta.
  const PIE_H = {
    puntaje: "Datos de muestra con la forma de PISA; mapa de world-atlas 110m (licencia ISC) · cada país se pinta por su puntaje promedio en matemáticas y los muy chicos van como punto.",
    cambio: "Datos de muestra con la forma de PISA; mapa de world-atlas 110m (licencia ISC) · cada país se pinta por el sentido de su cambio en matemáticas de 2012 a 2022.",
    contornos: "Datos de muestra con la forma de PISA; mapa de world-atlas 110m (licencia ISC) · cada línea rodea a los países arriba del promedio de la OCDE en un ciclo.",
  };
  const SIG_H = significado({baja: "Bajó el puntaje", sube: "Subió el puntaje", gris: "Sin cambio claro"});
  const eeCambioH = (d) => (d.ee2012 == null || d.ee2022 == null ? null : Math.hypot(d.ee2012, d.ee2022, ENLACE_H));
  const sentidoH = (d) => sentido(d.p2012, d.p2022, {eeA: d.ee2012, eeB: d.ee2022 == null ? null : Math.hypot(d.ee2022, ENLACE_H)});
  const filtros = panel({grupos: [
    {leyenda: "Qué se pinta", campos: [campo({id: "pinta", rotulo: "Qué se pinta", inicial: "puntaje", opciones: Object.entries(PINTA_H).map(([valor, texto]) => ({valor, texto}))})]},
    {leyenda: "Cuándo", campos: [campo({id: "ciclo", rotulo: "Ciclo", inicial: 2022, opciones: [2022, 2012], oculto: (v) => v.pinta !== "puntaje"})]},
    {leyenda: "Dónde", campos: [
      campo({id: "centro", rotulo: "Centro del globo", inicial: "america", opciones: Object.entries(CENTROS_H).map(([valor, c]) => ({valor, texto: c.texto}))}),
      campo({id: "destacar", rotulo: "Destacar", inicial: "latam", opciones: Object.entries(DESTACAR_H).map(([valor, x]) => ({valor, texto: x.texto}))}),
    ]},
  ]});
  display(analisis({
    id: "globo-terraqueo", ...extrasGaleria("globo-terraqueo"), numero: 17, titulo: "El mundo en un globo: puntaje PISA en matemáticas", panel: filtros, metodo: "m-mapas", alto: reservar([737, 834, 813]),
    verifica: {fuentes: [...VERIFICA_MUESTRA.fuentes, {id: "world-atlas", texto: "world-atlas 110m (licencia ISC)"}], pendiente: VERIFICA_MUESTRA.pendiente},
    explica: [
      "El globo muestra la Tierra vista desde lejos: solo se ve una cara a la vez, y el filtro «Centro del globo» elige cuál (América, Europa y África, o Asia y Oceanía). Los países de la otra cara no desaparecen: están en la tabla. Cerca del borde del globo los países se ven aplastados, así que su tamaño en el dibujo no dice nada; lo que se lee es el color.",
      `Con «Puntaje del ciclo», cada país se pinta según el puntaje promedio de sus estudiantes de 15 años en matemáticas: más oscuro, puntaje más alto, con la misma escala en los dos ciclos. Con «Cambio de 2012 a 2022», el ${NOMBRE_COLOR.sube} es un país que subió, el ${NOMBRE_COLOR.baja} uno que bajó y el gris uno cuyo cambio no supera el margen de error. Con «Arriba del promedio OCDE», la línea punteada rodea a los países que superaban el promedio de los países de la OCDE en 2012 y la línea continua, con relleno, a los que lo superan en 2022: donde las dos líneas no coinciden, un país entró o salió del grupo.`,
      "Los países destacados llevan contorno y su cifra escrita; los demás, si caben, solo su nombre en gris. Singapur, Hong Kong, Macao y Malta son demasiado chicos para el mapa y van como un punto. Un país con trama participó en el estudio pero no tiene dato en ese ciclo, y uno en gris claro no participa. La cifra exacta de cada país está en su globo y en la tabla.",
    ],
    dibujar: ({v, ancho}) => {
      const c = CENTROS_H[v.centro], dest = DESTACAR_H[v.destacar];
      const valores = new Map(pisaH.map((d) => [d.iso3, d]));
      const escala = rampaTema(DOMINIO_PISA_H);
      const anchoLeyenda = Math.min(280, ancho - 70);
      let opciones, globoH, titulo, detalle;
      if (v.pinta === "cambio") {
        const cambio = (d) => (d.p2012 == null || d.p2022 == null ? null : d.p2022 - d.p2012);
        globoH = globo({grupo: (d) => d.nombre, color: (d) => (cambio(d) == null ? null : SIG_H.color(sentidoH(d))), valor: cambio, formato: signoPuntosH, ee: eeCambioH});
        opciones = {
          tieneDato: (d) => cambio(d) != null, color: (d) => SIG_H.color(sentidoH(d)),
          rotuloDestacado: (d) => `${d.nombre} ${cambio(d) == null ? "· Sin dato" : signoPuntosH(cambio(d)).replace(" puntos", "")}`,
          leyenda: leyendaItems(SIG_H.leyenda("cuadro")),
        };
        titulo = "Cambio del puntaje en matemáticas de 2012 a 2022, por país";
        detalle = "cambio de 2012 a 2022 en puntos";
      } else if (v.pinta === "contornos") {
        const arriba = (d, a) => d[`p${a}`] != null && d[`p${a}`] > promedioOcdeH[a];
        const tonoArriba = escala.interpolar(0.38);
        globoH = globo({grupo: (d) => d.nombre, color: (d) => (arriba(d, 2022) ? P.tonoTexto : P.tinta2), valor: (d) => d.p2022, formato: (x) => `${entero(x)} puntos`, ee: (d) => d.ee2022});
        opciones = {
          tieneDato: (d) => d.p2022 != null, color: (d) => (arriba(d, 2022) ? tonoArriba : P.contexto),
          contornos: [
            {texto: `Arriba del promedio en 2012 (${entero(promedioOcdeH[2012])} puntos)`, incluye: (d) => arriba(d, 2012), color: P.tinta2, punteada: true},
            {texto: `Arriba del promedio en 2022 (${entero(promedioOcdeH[2022])} puntos), con relleno`, incluye: (d) => arriba(d, 2022), color: P.tonoTexto, punteada: false},
          ],
          rotuloDestacado: (d) => `${d.nombre} ${d.p2022 == null ? "· Sin dato" : entero(d.p2022)}`,
          leyenda: leyendaItems([{color: P.contexto, texto: "En el promedio o abajo en 2022"}]),
        };
        titulo = "Países arriba del promedio de la OCDE en matemáticas, 2012 y 2022";
        detalle = `arriba del promedio OCDE: ${entero(promedioOcdeH[2012])} puntos en 2012 y ${entero(promedioOcdeH[2022])} en 2022`;
      } else {
        const k = `p${v.ciclo}`;
        globoH = globo({grupo: (d) => d.nombre, color: () => P.tonoTexto, valor: (d) => d[k], formato: (x) => `${entero(x)} puntos`, ee: (d) => d[`ee${v.ciclo}`]});
        opciones = {
          tieneDato: (d) => d[k] != null, color: (d) => escala(d[k]),
          rotuloDestacado: (d) => `${d.nombre} ${d[k] == null ? "· Sin dato" : entero(d[k])}`,
          leyenda: leyendaContinua(escala, {titulo: "Puntaje promedio en matemáticas", formato: entero, marcas: [350, 400, 450, 500, 550], ancho: anchoLeyenda, sinDato: false}),
        };
        titulo = `Puntaje promedio en matemáticas por país, ${v.ciclo}`;
        detalle = `ciclo ${v.ciclo} · promedio OCDE: ${entero(promedioOcdeH[v.ciclo])} puntos`;
      }
      const cuerpo = globoTerraqueo(mundoH, valores, {
        ancho, centro: c.centro, textoCentro: c.texto, destacar: dest.es, nombre: (d) => d.nombre, globo: globoH, ...opciones,
        etiqueta: `${PINTA_H[v.pinta]}. Destacados: ${dest.texto}.`,
      });
      const vista = cuerpo.visibles ?? new Set();
      return {
        figura: {
          titulo,
          subtitulo: `Estudiantes de 15 años · ${detalle} · globo centrado en ${c.texto} · destacados: ${dest.texto}`,
          sello: MUESTRA,
          pie: PIE_H[v.pinta],
          cuerpo,
        },
        tabla: {filas: d3.sort(pisaH, (d) => -(d.p2022 ?? d.p2012 ?? 0)), columnas: [
          {titulo: "País", valor: (d) => d.nombre, texto: true},
          {titulo: "Continente", valor: (d) => d.continente, texto: true},
          {titulo: "Miembro de la OCDE", valor: (d) => (d.ocde ? "Sí" : "No"), texto: true},
          {titulo: "Puntaje 2012", valor: (d) => d.p2012, formato: "conteo"},
          {titulo: "Margen de error 2012 (95 %)", valor: (d) => d.ee2012, formato: (x) => margen(x)},
          {titulo: "Puntaje 2022", valor: (d) => d.p2022, formato: "conteo"},
          {titulo: "Margen de error 2022 (95 %)", valor: (d) => d.ee2022, formato: (x) => margen(x)},
          {titulo: "Cambio (puntos)", valor: (d) => (d.p2012 == null || d.p2022 == null ? null : d.p2022 - d.p2012), formato: (x) => (x == null ? "Sin dato" : signoPuntosH(x).replace(" puntos", ""))},
          {titulo: "Lectura del cambio", valor: (d) => (d.p2012 == null || d.p2022 == null ? null : SIG_H.etiqueta(sentidoH(d))), texto: true},
          {titulo: "A la vista en el globo", valor: (d) => (vista.has(d.iso3) ? "Sí" : "No"), texto: true},
        ]},
      };
    },
  }));
}
```

---

<link rel="stylesheet" href="../formas-autores-o.css">

```js
// Formas adaptadas de visualizadores de referencia (agente O): casas en el
// mosaico (Lázaro Gamio, «The Emoji States of America», y Fernando
// Baptista, «Streams of Life») y capas translúcidas (Marco Hernández,
// «Assessing Australia's 'ecological disaster'»). Datos de muestra de
// scripts/muestra_autores_o.mjs.
import {casasMosaico} from "../components/formas/casas-mosaico.js";
import {capasTranslucidas} from "../components/formas/capas-translucidas.js";
const nuloO = (x) => (x === "" || x == null ? null : +x);
const viviendasO = (await FileAttachment("../data/muestra/autores_o_viviendas.csv").csv()).map((r) => {
  const d = {cve: r.cve_ent, entidad: r.entidad, region: r.region, censo: +r.censo, grupo: r.grupo, viviendas: +r.viviendas};
  for (const k of ["drenaje", "agua", "internet", "piso", "hacinamiento"]) {
    d[k] = nuloO(r[k]);
    d[`p_${k}`] = d[k] == null ? null : (100 * d[k]) / d.viviendas;
  }
  return d;
});
const lenguasO = (await FileAttachment("../data/muestra/autores_o_lenguas.csv").csv()).map((r) => ({lengua: r.lengua, familia: r.familia, cve: r.cve_ent, hablantes: +r.hablantes}));
const poblacionO = new Map((await FileAttachment("../data/muestra/autores_o_poblacion.csv").csv()).map((r) => [r.cve_ent, {cve: r.cve_ent, entidad: r.entidad, region: r.region, poblacion: +r.poblacion}]));
```

<h2 id="casas-mosaico" class="toc-anchor">Los servicios de la vivienda en una casa por entidad</h2>

```js
{
  // Cada rasgo de la casa es un porcentaje de viviendas con escala FIJA de
  // 0 a 100 %. El hacinamiento va en el fondo con rangos fijos, medidos
  // sobre los tres censos y los dos grupos: va de 6 % a 50 %.
  const CORTES_HACINAMIENTO_O = [10, 20, 30];
  const RASGOS_O = {
    techo: {clave: "drenaje", texto: "Drenaje", corto: "Drenaje"},
    ventanas: {clave: "internet", texto: "Internet", corto: "Internet"},
    puerta: {clave: "agua", texto: "Agua entubada", corto: "Agua entubada"},
    piso: {clave: "piso", texto: "Piso de tierra", corto: "Piso de tierra"},
    fondo: {clave: "hacinamiento", texto: "Hacinamiento", corto: "Hacinamiento"},
  };
  for (const r of Object.values(RASGOS_O)) r.valor = (d) => d[`p_${r.clave}`];
  const GRUPOS_O = {todas: "Todas las viviendas", hablantes: "Viviendas con hablantes de lengua indígena"};
  const VISTAS_O = {mosaico: "Todas las entidades en el mapa", censos: "Una entidad, censo por censo"};
  const CENSOS_O = conDato(viviendasO, "censo").sort((a, b) => b - a);
  const filtros = panel({grupos: [
    {leyenda: "Qué se muestra", campos: [campo({id: "vista", rotulo: "Vista", inicial: "mosaico", opciones: Object.entries(VISTAS_O).map(([valor, texto]) => ({valor, texto}))})]},
    {leyenda: "Cuándo", campos: [campo({id: "censo", rotulo: "Censo", inicial: 2020, opciones: CENSOS_O, oculto: (v) => v.vista !== "mosaico"})]},
    {leyenda: "Dónde", campos: [campo({id: "entidad", rotulo: "Entidad", inicial: "20", opciones: ENTIDADES.map((e) => ({valor: e.cve, texto: e.nombre})), oculto: (v) => v.vista !== "censos"})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "grupo", rotulo: "Viviendas", inicial: "todas", opciones: Object.entries(GRUPOS_O).map(([valor, texto]) => ({valor, texto}))})]},
  ]});
  display(analisis({
    id: "casas-mosaico", ...extrasGaleria("casas-mosaico"), numero: 18, titulo: "Los servicios de la vivienda en una casa por entidad", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([1960, 1270, 1320]),
    explica: [
      "Cada casa es una entidad, puesta en el lugar que ocupa en el mapa del país. Cada parte de la casa es un porcentaje de las viviendas: el techo, las que tienen drenaje; las ventanas, las que tienen internet, y la puerta, las que tienen agua entubada. Cada parte se llena desde abajo en esa proporción: vacía es 0 % y llena es 100 %, con la misma escala en todas las casas. En el techo cuenta el área pintada, no su altura. El piso se llena de izquierda a derecha con las viviendas que tienen piso de tierra, así que ahí lo pintado es la carencia.",
      "El fondo de cada casilla dice qué parte de las viviendas tiene hacinamiento (más de dos personas y media por cuarto), en cuatro rangos fijos: más oscuro, más hacinamiento. Un borde punteado es una parte sin dato: el censo de 2000 no preguntó por internet. La forma de la casa y su lugar en el mosaico no miden nada; la cifra exacta de cada parte está en su globo y en la tabla.",
      "Con «Una entidad, censo por censo», la misma casa se dibuja para los censos de 2000, 2010 y 2020, de izquierda a derecha, con sus cifras escritas debajo, para ver qué parte cambió más. «Viviendas con hablantes de lengua indígena» son las viviendas donde vive al menos una persona que habla una lengua indígena.",
    ],
    dibujar: ({v, ancho}) => {
      const grupo = v.grupo, universo = grupo === "hablantes" ? "viviendas con hablantes" : "viviendas";
      const porCenso = v.vista === "censos";
      const marca = porCenso ? (d) => String(d.censo) : (d) => d.entidad;
      const globos = Object.fromEntries(Object.entries(RASGOS_O).map(([r, x]) => [r, globo({
        marca, grupo: x.texto, color: () => (r === "piso" || r === "fondo" ? P.tinta2 : P.tonoTexto),
        valor: x.valor, formato: "pct", personas: (d) => d[x.clave], universo: (d) => d.viviendas, unidad: universo,
      })]));
      const columnas = [
        {titulo: "Viviendas", valor: (d) => d.viviendas, formato: "conteo"},
        ...Object.values(RASGOS_O).map((x) => ({titulo: `${x.texto} (%)`, valor: x.valor, formato: "pct"})),
      ];
      if (porCenso) {
        const e = POR_CVE.get(v.entidad);
        const filas = viviendasO.filter((r) => r.cve === v.entidad && r.grupo === grupo).sort((a, b) => a.censo - b.censo);
        return {
          figura: {
            titulo: `Los servicios de la vivienda en ${e.nombre}, censo por censo`,
            subtitulo: `${GRUPOS_O[grupo]} · ${e.nombre} · censos de ${filas.map((r) => r.censo).join(", ")} · ${VISTAS_O.censos.toLowerCase()}`,
            sello: MUESTRA,
            pie: "Datos de muestra de la Plantilla · la misma casa en cada censo: cada parte se llena con el porcentaje de viviendas que tiene drenaje, internet o agua entubada, o piso de tierra.",
            cuerpo: casasMosaico(null, {ancho, rasgos: RASGOS_O, cortes: CORTES_HACINAMIENTO_O, globos, etapas: filas.map((r) => ({etiqueta: String(r.censo), dato: r}))}),
          },
          tabla: {filas, columnas: [{titulo: "Censo", valor: (d) => String(d.censo), texto: true}, ...columnas]},
        };
      }
      const filas = viviendasO.filter((r) => r.censo === v.censo && r.grupo === grupo);
      const valores = new Map(filas.map((r) => [r.cve, r]));
      return {
        figura: {
          titulo: `Los servicios de la vivienda por entidad, ${v.censo}`,
          subtitulo: `${GRUPOS_O[grupo]} · censo de ${v.censo} · ${VISTAS_O.mosaico.toLowerCase()}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada casa es una entidad: techo, ventanas y puerta se llenan con el porcentaje de viviendas con drenaje, internet y agua entubada.",
          notas: [v.censo === 2000 ? "El censo de 2000 no preguntó por internet: las ventanas van punteadas, sin dato." : null],
          cuerpo: casasMosaico(valores, {ancho, rasgos: RASGOS_O, cortes: CORTES_HACINAMIENTO_O, globos}),
        },
        tabla: {filas: d3.sort(filas, (d) => -(d.p_drenaje ?? 0)), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          ...columnas,
        ]},
      };
    },
  }));
}
```

---

<h2 id="capas-translucidas" class="toc-anchor">Dónde se enciman los territorios de las lenguas indígenas</h2>

```js
{
  // Opacidad FIJA de cada capa, la misma con todos los filtros: con 0.12,
  // una capa ya se distingue del fondo y 17 capas encimadas (el máximo con
  // el umbral de 5 %) siguen separándose de 12.
  const ALFA_O = 0.12;
  const UMBRALES_O = {5: "al menos 5 % de sus hablantes", 1: "al menos 1 % de sus hablantes"};
  // Lo que se pinta encima: entidades donde más del 20 % de la población de
  // 3 años y más habla alguna lengua indígena (todas las lenguas, sin filtro).
  const ENCIMA_O = {ninguna: "Ninguna", veinte: "Entidades con más de 20 % de hablantes"};
  const nacionalO = d3.rollup(lenguasO, (l) => d3.sum(l, (d) => d.hablantes), (d) => d.lengua);
  const familiaO = new Map(lenguasO.map((d) => [d.lengua, d.familia]));
  const totalEntidadO = d3.rollup(lenguasO, (l) => d3.sum(l, (d) => d.hablantes), (d) => d.cve);
  const pctIndigenaO = (cve) => (100 * (totalEntidadO.get(cve) ?? 0)) / poblacionO.get(cve).poblacion;
  const veinteO = new Set([...poblacionO.keys()].filter((k) => pctIndigenaO(k) > 20));
  const FAMILIAS_O = d3.sort(d3.rollups(lenguasO, (l) => d3.sum(l, (d) => d.hablantes), (d) => d.familia), (d) => -d[1]).map((d) => d[0]);
  const filtros = panel({grupos: [
    {leyenda: "Qué se pinta", campos: [campo({id: "umbral", rotulo: "Cada lengua ocupa las entidades con", inicial: 5, opciones: Object.entries(UMBRALES_O).map(([valor, texto]) => ({valor: +valor, texto})).sort((a, b) => b.valor - a.valor)})]},
    {leyenda: "Qué lenguas", campos: [campo({id: "familia", rotulo: "Familia lingüística", inicial: "todas", opciones: [{valor: "todas", texto: "Todas las familias"}, ...FAMILIAS_O]})]},
    {leyenda: "Mapa", campos: [campo({id: "encima", rotulo: "Contorno encima", inicial: "veinte", opciones: Object.entries(ENCIMA_O).map(([valor, texto]) => ({valor, texto}))})]},
  ]});
  display(analisis({
    id: "capas-translucidas", ...extrasGaleria("capas-translucidas"), numero: 19, titulo: "Dónde se enciman los territorios de las lenguas indígenas", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([1390, 1320, 1320]),
    explica: [
      "Cada lengua se dibuja como una capa translúcida que cubre su territorio: las entidades donde vive al menos el 5 % (o el 1 %) de todos sus hablantes del país. Todas las capas tienen la misma transparencia, así que donde se enciman muchas el mapa se ve más oscuro. La leyenda apila de verdad 1, 5, 10 y más capas para leer cuántas hay en cada tono, y el número escrito en cada entidad es cuántas lenguas la cubren.",
      "El tono no mide cuántas personas hablan una lengua ni qué tan grande es la entidad: cuenta cuántos territorios coinciden ahí. Una lengua con pocos hablantes pesa lo mismo que una con más de un millón. Con el 1 %, las capas llegan también a las entidades a donde migraron sus hablantes; con el 5 %, se quedan cerca de donde la lengua es de origen. Al pasar el puntero o enfocar una entidad, se marcan los contornos completos de sus lenguas, el globo dice cuántas son y el renglón bajo el mapa dice cuáles.",
      "La línea punteada gruesa rodea, si se elige, a las entidades donde más del 20 % de la población de 3 años y más habla alguna lengua indígena, con todas las lenguas y sin importar la familia elegida.",
    ],
    dibujar: ({v, ancho}) => {
      const lenguas = [...nacionalO.keys()].filter((l) => v.familia === "todas" || familiaO.get(l) === v.familia);
      const capas = lenguas.map((l) => ({
        id: l, nombre: l,
        claves: lenguasO.filter((d) => d.lengua === l && (100 * d.hablantes) / nacionalO.get(l) >= v.umbral).map((d) => d.cve),
      })).filter((c) => c.claves.length);
      const enCapa = new Set(capas.flatMap((c) => c.claves.map((k) => `${c.nombre}|${k}`)));
      const hablantesDe = (cve) => d3.sum(lenguasO, (d) => (d.cve === cve && enCapa.has(`${d.lengua}|${cve}`) ? d.hablantes : 0));
      const unidades = new Map([...poblacionO].map(([k, p]) => [k, {...p, hablantes: hablantesDe(k)}]));
      const encima = v.encima === "veinte" ? veinteO : null;
      const g = globo({
        marca: (d) => d.entidad, grupo: "Lenguas con territorio aquí", color: () => P.tonoTexto,
        valor: (d) => d._n, formato: (n) => (n === 0 ? "Ninguna lengua" : n === 1 ? "1 lengua" : `${entero(n)} lenguas`), ee: false,
        personas: (d) => (d._n ? d.hablantes : null), universo: (d) => d.poblacion, unidad: "habitantes",
      });
      const cuerpo = capasTranslucidas(geo, capas, {ancho, alfa: ALFA_O, unidades, encima, textoEncima: "Más de 20 % de la población habla una lengua indígena", uno: "lengua", varios: "lenguas", globo: g});
      const porEntidad = cuerpo.porEntidad ?? new Map();
      const filas = d3.sort([...unidades.values()], (d) => -(porEntidad.get(d.cve)?.length ?? 0), (d) => d.entidad);
      const familiaTexto = v.familia === "todas" ? "todas las familias" : `familia ${v.familia}`;
      return {
        figura: {
          titulo: "Territorio de cada lengua indígena, una capa encima de otra",
          subtitulo: `Hablantes de 3 años y más · ${capas.length} lenguas, ${familiaTexto} · cada lengua en las entidades con ${UMBRALES_O[v.umbral]} · contorno encima: ${ENCIMA_O[v.encima].toLowerCase()}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada capa translúcida es el territorio de una lengua: las entidades con ${UMBRALES_O[v.umbral]}; más oscuro, más capas encimadas.`,
          cuerpo,
        },
        tabla: {filas, columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Lenguas con territorio aquí", valor: (d) => porEntidad.get(d.cve)?.length ?? 0, formato: "conteo"},
          {titulo: "Cuáles", valor: (d) => (porEntidad.get(d.cve) ?? []).join(", ") || "Ninguna", texto: true},
          {titulo: "Hablantes de esas lenguas", valor: (d) => d.hablantes, formato: "conteo"},
          {titulo: "Población de 3 años y más", valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: "Habla una lengua indígena (%)", valor: (d) => pctIndigenaO(d.cve), formato: "pct"},
        ]},
      };
    },
  }));
}
```
