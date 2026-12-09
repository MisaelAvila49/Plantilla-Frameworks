---
title: Distribución
toc: true
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>Formas para ver una <span class="clave">distribución</span></h1>
  <p class="capitulo-entradilla">Qué tan parejo es un grupo por dentro, cómo se mueve de una edición a otra y cómo se reparte por edad y sexo. Todas las cifras son datos de muestra.</p>
</header>

<link rel="stylesheet" href="../formas-flujo.css">
<link rel="stylesheet" href="../formas-gC.css">
<link rel="stylesheet" href="../formas-atlas-b.css">
<link rel="stylesheet" href="../formas-atlas-i.css">
<link rel="stylesheet" href="../formas-autores-k.css">

```js
import * as d3 from "npm:d3";
import {analisis} from "../components/seccion.js";
import {deGaleria} from "../components/ejemplos-codigo/index.js";
import EJEMPLOS from "../components/ejemplos-codigo/distribucion.js";
const extrasGaleria = deGaleria(EJEMPLOS);
import {panel, campo, campoUmbral, conDato} from "../components/filtros.js";
import {globo} from "../components/globo.js";
import {significado, sentido, sexos, P} from "../components/paleta.js";
import {pct, entero, numero, pesos, horas, margen, pctEje, pctMarca} from "../components/formato.js";
import {histograma} from "../components/formas/histograma.js";
import {caja} from "../components/formas/caja.js";
import {enjambrePuntos} from "../components/formas/enjambre-puntos.js";
import {lluvia} from "../components/formas/lluvia.js";
import {curvasAcumuladas} from "../components/formas/curvas-acumuladas.js";
import {concentracion} from "../components/formas/concentracion.js";
import {leerOcupados, leerCuidados, leerEscolaridadMunicipios, leerAcumulada, cuantilPonderado, SECTORES, EDADES_CUIDADO, COMPARACIONES} from "../components/muestra-gC.js";
import {franjas, crestas, piramide, enjambre, leyendaItems} from "../components/formas/index.js";
import {REGIONES, ENTIDADES} from "../components/geografia.js";
import {MUESTRA} from "../components/libro.js";
import {leerUnidades, leerEdades, UNIVERSO, VERIFICA_MUESTRA} from "../components/muestra.js";
import {leerMunicipios} from "../components/muestra-flujos.js";

const unidades = leerUnidades(await FileAttachment("../data/muestra/unidades.csv").csv());
const edades = leerEdades(await FileAttachment("../data/muestra/edades.csv").csv());
const regionDe = new Map(ENTIDADES.map((e) => [e.cve, e.region]));
const EDADES = [...new Set(edades.map((r) => r.edad))];

const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
// Primer año de cada unidad, para comparar contra él.
const base2000 = new Map(unidades.filter((r) => r.anio === 2000).map((r) => [r.unidad, r]));
const conCambio = (r) => { const a = base2000.get(r.unidad); return {...r, a, cambio: a ? r.pct - a.pct : null, s: a ? sentido(a.pct, r.pct) : null}; };
// Alto que se reserva a cada sección antes de dibujarse, medido con los
// filtros por omisión en 390, 1366 y 1920 px (docs/scroll-bug.md).
const reservar = ([angosto, medio, ancho]) => (window.innerWidth < 640 ? angosto : window.innerWidth < 1600 ? medio : ancho);
// Textos que se repiten en las secciones de las encuestas de muestra.
const OPCIONES_SEXO = [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"];
const quienes = (sexo, todos = "personas") => (sexo === "Total" ? todos : sexo.toLowerCase());
const anios = (v) => `${numero(v, 1)} años`;
```

<h2 id="franjas" class="toc-anchor">Las unidades dentro de cada entidad</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "Sur-Sureste", opciones: REGIONES})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: [2020, 2010]})]},
  ]});
  display(analisis({
    id: "franjas", ...extrasGaleria("franjas"), numero: 1, titulo: "Las unidades dentro de cada entidad", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA,
    explica: "Cada renglón es una entidad y cada punto, una de sus unidades, colocada según su porcentaje. La franja gris cubre la mitad central de las unidades y la raya punteada es la mediana, la unidad de en medio. El color dice si el porcentaje de la unidad bajó, subió o no cambió desde 2000. La altura de un punto dentro del renglón no significa nada: solo separa los puntos.",
    dibujar: ({v, ancho}) => {
      const filas = unidades.filter((r) => r.anio === v.anio && regionDe.get(r.cve) === v.region).map(conCambio);
      const g = globo({
        marca: (d) => d.nombre, grupo: (d) => SIG.etiqueta(d.s), color: (d) => SIG.color(d.s),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes",
      });
      const dibujo = franjas(filas, {ancho, grupo: (d) => d.entidad, valor: (d) => d.pct, id: (d) => d.unidad, color: (d) => SIG.color(d.s), dominioX: [0, 100], rotuloX: "Porcentaje", globo: g});
      return {
        figura: {
          titulo: "Porcentaje que cumple la condición en cada unidad, por entidad",
          subtitulo: `Población ${UNIVERSO} · Región ${v.region} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es una unidad; la franja gris es la mitad central de las unidades de la entidad y la raya punteada, su mediana.",
          cuerpo: [leyendaItems([...SIG.leyenda("punto"), {tipo: "cuadro", color: P.rejilla, texto: "Mitad central de las unidades"}, {tipo: "punteada", color: P.tinta2, texto: "Mediana"}]), dibujo],
        },
        tabla: {filas: dibujo.resumen ?? [], columnas: [
          {titulo: "Entidad", valor: (d) => d.grupo, texto: true},
          {titulo: "Unidades", valor: (d) => d.n, formato: "conteo"},
          {titulo: "Cuarta parte más baja, hasta", valor: (d) => d.q1, formato: "pct"},
          {titulo: "Mediana", valor: (d) => d.mediana, formato: "pct"},
          {titulo: "Cuarta parte más alta, desde", valor: (d) => d.q3, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="crestas" class="toc-anchor">Cómo se mueven las unidades de una edición a otra</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: [{valor: "todas", texto: "Todo el país"}, ...REGIONES]})]},
    {leyenda: "Qué unidades", campos: [campoUmbral({id: "umbral", rotulo: "Porcentaje mínimo en 2000", antes: "Unidades con", despues: "% o más en 2000", min: 0, max: 80, paso: 5, inicial: 0})]},
  ]});
  display(analisis({
    id: "crestas", ...extrasGaleria("crestas"), numero: 2, titulo: "Cómo se mueven las unidades de una edición a otra", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: 420,
    explica: "Hay una cresta por año. Cada punto es una unidad, colocada según su porcentaje, y la curva resume dónde se juntan más unidades. Si la cresta de 2020 queda más a la izquierda que la de 2000, las unidades tienen porcentajes más bajos. La curva es un suavizado: cada unidad aporta un poco a los valores vecinos, unos 4 puntos hacia cada lado. La altura de un punto no significa nada.",
    dibujar: ({v, ancho}) => {
      const elegidas = new Set(unidades.filter((r) => r.anio === 2000 && r.pct >= v.umbral && (v.region === "todas" || regionDe.get(r.cve) === v.region)).map((r) => r.unidad));
      const filas = unidades.filter((r) => elegidas.has(r.unidad)).map(conCambio);
      const g = globo({
        marca: (d) => `${d.nombre} · ${d.anio}`,
        grupo: (d) => (d.anio === 2000 ? null : SIG.etiqueta(d.s)), color: (d) => (d.anio === 2000 ? P.tinta2 : SIG.color(d.s)),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes",
      });
      const resumen = [2000, 2010, 2020].map((anio) => { const x = filas.filter((r) => r.anio === anio).map((r) => r.pct).sort(d3.ascending); return {anio, n: x.length, q1: d3.quantileSorted(x, 0.25), mediana: d3.quantileSorted(x, 0.5), q3: d3.quantileSorted(x, 0.75)}; });
      return {
        figura: {
          titulo: "Porcentaje que cumple la condición en cada unidad, por año",
          subtitulo: `${entero(elegidas.size)} unidades con ${v.umbral} % o más en 2000 · ${v.region === "todas" ? "Todo el país" : `Región ${v.region}`}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es una unidad en un año y la curva es el suavizado de su distribución; el color del punto es su cambio frente a 2000.",
          notas: [elegidas.size < 8 ? "Con menos de ocho unidades se dibujan solo los puntos, sin la curva." : null],
          cuerpo: [leyendaItems(SIG.leyenda("punto")), crestas(filas, {ancho, grupo: (d) => d.anio, valor: (d) => d.pct, id: (d) => d.unidad, orden: [2000, 2010, 2020], dominio: [0, 100], suavizado: 4,
            colorGrupo: () => P.resumen, color: (d) => (d.anio === 2000 ? P.resumen : SIG.color(d.s)), rotuloX: "Porcentaje", globo: g})],
        },
        tabla: {filas: resumen, columnas: [
          {titulo: "Año", valor: (d) => d.anio, texto: true},
          {titulo: "Unidades", valor: (d) => d.n, formato: "conteo"},
          {titulo: "Cuarta parte más baja, hasta", valor: (d) => d.q1, formato: "pct"},
          {titulo: "Mediana", valor: (d) => d.mediana, formato: "pct"},
          {titulo: "Cuarta parte más alta, desde", valor: (d) => d.q3, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="piramide" class="toc-anchor">Quienes cumplen la condición, por edad y sexo</h2>

```js
{
  const aniosEdad = [...new Set(edades.map((r) => r.anio))].sort((a, b) => b - a);
  // El 100 % es el total de personas que cumplen, de los dos sexos, en cada año.
  const reparto = (anio) => { const f = edades.filter((r) => r.anio === anio), total = d3.sum(f, (r) => r.num); return f.map((r) => ({...r, total, parte: 100 * r.num / total})); };
  // Tope FIJO del eje: el máximo de todos los años, para que cambiar de año no mueva los ejes.
  const TOPE = Math.ceil(d3.max(aniosEdad.flatMap(reparto), (r) => r.parte));
  const filtros = panel({grupos: [
    {leyenda: "Cuándo", campos: [
      campo({id: "anio", rotulo: "Barras, año", inicial: 2020, opciones: aniosEdad}),
      // Dependiente: no ofrece el mismo año de las barras.
      campo({id: "comparar", rotulo: "Rayas, comparar con", inicial: 2000, opciones: (v) => aniosEdad.filter((a) => a !== v.anio)}),
    ]},
  ]});
  display(analisis({
    id: "piramide", ...extrasGaleria("piramide"), numero: 3, titulo: "Quienes cumplen la condición, por edad y sexo", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA,
    explica: "Cada barra es un grupo de edad: a la izquierda los hombres y a la derecha las mujeres. Su largo dice qué parte de todas las personas que cumplen la condición tiene esa edad y ese sexo. Si la barra de mujeres de 20 a 24 años mide 4 %, de cada 100 personas que cumplen, 4 son mujeres de esa edad. Las rayas marcan el valor del año con que se compara.",
    dibujar: ({v, ancho}) => {
      const filas = reparto(v.anio), otro = reparto(v.comparar);
      const g = globo({
        marca: (d) => `${d.edad} años`, grupo: (d) => d.sexo, color: (d) => sexos()(d.sexo),
        valor: (d) => d.parte, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.total, unidad: "personas que cumplen la condición",
      });
      return {
        figura: {
          titulo: "Reparto por edad y sexo de quienes cumplen la condición",
          subtitulo: `Todo el país · barras de ${v.anio}, rayas de ${v.comparar}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es la parte de quienes cumplen la condición que tiene esa edad y ese sexo; la raya es el valor del año de comparación.",
          cuerpo: piramide(filas, {ancho, edad: (d) => d.edad, lado: (d) => d.sexo, valor: (d) => d.parte, izquierda: "Hombres", derecha: "Mujeres", edades: EDADES, tope: TOPE, color: sexos(),
            comparar: otro, nombreBarras: String(v.anio), nombreComparar: String(v.comparar), rotuloX: "Porcentaje de quienes cumplen", globo: g}),
        },
        tabla: {filas: [...filas].sort((p, q) => q.orden - p.orden || p.sexo.localeCompare(q.sexo)), columnas: [
          {titulo: "Edad", valor: (d) => d.edad, texto: true},
          {titulo: "Sexo", valor: (d) => d.sexo, texto: true},
          {titulo: `Parte en ${v.anio}`, valor: (d) => d.parte, formato: "pct"},
          {titulo: "Personas que cumplen", valor: (d) => d.num, formato: "conteo"},
          {titulo: `Parte en ${v.comparar}`, valor: (d) => otro.find((r) => r.edad === d.edad && r.sexo === d.sexo)?.parte, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="enjambre" class="toc-anchor">Dónde cae cada municipio y cuánto pesa</h2>

```js
{
  const municipios = leerMunicipios(await FileAttachment("../data/muestra/municipios.csv").csv());
  // Extremos FIJOS: el eje va de 0 a 60 % (27 de los 622 valores de la muestra
  // pasan de 45 % y se juntan en el extremo «60 o más»), y el radio máximo
  // corresponde a 700,000 personas (el municipio mayor tiene 651,000).
  const DOMINIO_ENJAMBRE = [0, 60];
  const TAMANO_MAXIMO = 700000;
  const filtros = panel({grupos: [
    {leyenda: "Qué se destaca", campos: [campo({id: "region", rotulo: "Región destacada", inicial: "Sur-Sureste", opciones: REGIONES})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2025, opciones: conDato(municipios, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "enjambre", ...extrasGaleria("enjambre"), numero: 4, titulo: "Dónde cae cada municipio y cuánto pesa", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA,
    explica: ["Cada burbuja es un municipio. Su lugar sobre el eje es el porcentaje de su población que cumple la condición y su tamaño, cuántas personas viven ahí. Los municipios de la región elegida van en color y los demás en gris. Una burbuja en 30 quiere decir que 30 de cada 100 personas de ese municipio cumplen la condición.",
      "La línea punteada es el promedio nacional: todas las personas que cumplen entre toda la población. La distancia de una burbuja al centro del enjambre no significa nada, solo evita que se encimen. Los municipios con 60 % o más se juntan en el extremo del eje."],
    dibujar: ({v, ancho}) => {
      const filas = municipios.filter((r) => r.anio === v.anio);
      const nacional = 100 * d3.sum(filas, (r) => r.num) / d3.sum(filas, (r) => r.den);
      const g = globo({
        marca: (d) => d.nombre, grupo: (d) => `Región ${d.region}`, color: (d) => (d.region === v.region ? P.tonoTexto : P.tinta2),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes",
        precision: (d) => ({valor: d.pct, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Porcentaje que cumple la condición y población de cada municipio",
          subtitulo: `Población ${UNIVERSO} · se destaca la región ${v.region} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada burbuja es un municipio, colocado según el porcentaje de su población que cumple la condición y con el tamaño de su población.",
          cuerpo: enjambre(filas, {ancho, valor: (d) => d.pct, tamano: (d) => d.den, id: (d) => d.cveMun, nombre: (d) => (ancho < 640 ? d.nombreCorto : d.nombre),
            destacado: (d) => d.region === v.region, dominio: DOMINIO_ENJAMBRE, tope: true, tamanoMax: TAMANO_MAXIMO,
            referencia: {valor: nacional, texto: `Promedio nacional: ${pct(nacional)}`}, rotuloEje: "Porcentaje de la población que cumple la condición",
            textoDestacado: `Municipios de la región ${v.region}`, textoResto: "Municipios de otras regiones", globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => (b.region === v.region) - (a.region === v.region) || b.den - a.den), columnas: [
          {titulo: "Municipio", valor: (d) => d.nombre, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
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

```js
// Microdatos de personas ocupadas: los usan el histograma y la caja.
const ocupados = leerOcupados(await FileAttachment("../data/muestra/gC_ocupados.csv").csv());
const SEXO_TEXTO = {Total: "Mujeres y hombres", Mujeres: "Mujeres", Hombres: "Hombres"};
const unidadSexo = (s) => (s === "Hombres" ? "hombres" : s === "Mujeres" ? "mujeres" : "personas");
```

<h2 id="histograma" class="toc-anchor">Cuánto ganan al mes las personas ocupadas</h2>

```js
{
  // Tramos FIJOS de 2,000 pesos. El último junta todo lo que pasa de 40,000
  // (1 de cada 100 personas de la muestra) y el eje vertical llega a 20 %
  // en cualquier selección (el tramo más alto de la muestra mide 19.4 %).
  const TRAMO = 2000, TOPE_INGRESO = 40000, DOMINIO_Y = [0, 20];
  const tramosDe = (filas) => {
    const total = d3.sum(filas, (r) => r.factor);
    const t = d3.range(0, TOPE_INGRESO + 1, TRAMO).map((x0) => ({x0, x1: x0 + TRAMO, personas: 0, casos: 0}));
    for (const r of filas) { const k = Math.min(t.length - 1, Math.floor(r.ingreso / TRAMO)); t[k].personas += r.factor; t[k].casos++; }
    return t.map((d) => ({...d, total, valor: 100 * d.personas / total}));
  };
  const textoTramo = (d) => (d.x0 >= TOPE_INGRESO ? `${pesos(TOPE_INGRESO)} o más al mes` : `De ${pesos(d.x0)} a ${pesos(d.x1)} al mes`);
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: OPCIONES_SEXO}),
      campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: [2024, 2022]}),
    ]},
  ]});
  display(analisis({
    id: "histograma", ...extrasGaleria("histograma"), numero: 5, titulo: "Cuánto ganan al mes las personas ocupadas", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([560, 500, 550]),
    explica: "Cada barra es un tramo de 2,000 pesos de ingreso al mes y su alto dice qué parte de las personas ocupadas gana en ese tramo. Si la barra de 6,000 a 8,000 pesos mide 15 %, 15 de cada 100 personas ocupadas ganan eso. La línea punteada es la mediana: la mitad gana menos y la otra mitad, más. Los montos de 2022 están en pesos de 2024 para que los dos años se comparen, y la última barra junta a quienes ganan 40,000 pesos o más.",
    dibujar: ({v, ancho}) => {
      const sel = (anio) => ocupados.filter((r) => r.anio === anio && (v.sexo === "Total" || r.sexo === v.sexo));
      const filas = sel(v.anio), otroAnio = v.anio === 2024 ? 2022 : 2024;
      const tramos = tramosDe(filas), otros = new Map(tramosDe(sel(otroAnio)).map((d) => [d.x0, d]));
      const mediana = cuantilPonderado(d3.sort(filas, (r) => r.ingreso), 0.5, (r) => r.ingreso, (r) => r.factor);
      const g = globo({
        grupo: textoTramo, color: P.tonoTexto,
        valor: (d) => d.valor, formato: "pct",
        personas: (d) => d.personas, universo: (d) => d.total, unidad: {Mujeres: "mujeres ocupadas", Hombres: "hombres ocupados"}[v.sexo] ?? "personas ocupadas",
        precision: (d) => ({valor: d.valor, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Ingreso mensual de las personas ocupadas, por tramo",
          subtitulo: `${SEXO_TEXTO[v.sexo]} · ${v.anio} · pesos de 2024 · mediana de ${pesos(mediana)} al mes`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es la parte de las personas ocupadas que gana en un tramo de 2,000 pesos al mes. La línea punteada es la mediana.",
          cuerpo: [leyendaItems([{tipo: "cuadro", color: P.serie, texto: "Parte de las personas en el tramo"}, {tipo: "punteada", color: P.tinta2, texto: `Mediana: ${pesos(mediana)} al mes`}]),
            histograma(tramos, {ancho, dominioX: [0, TOPE_INGRESO + TRAMO], dominioY: DOMINIO_Y, abierto: true, marcasX: ancho < 560 ? [0, 20000, 40000] : [0, 10000, 20000, 30000, 40000],
              formatoX: (x) => (x === 0 ? "$0" : `$${numero(x / 1000, 0)} mil`), rotuloX: "Ingreso al mes, en pesos de 2024", rotuloY: "Porcentaje de las personas ocupadas",
              referencias: [{valor: mediana}], globo: g})],
        },
        tabla: {filas: tramos, columnas: [
          {titulo: "Tramo de ingreso al mes", valor: textoTramo, texto: true},
          {titulo: "Parte de las personas", valor: (d) => d.valor, formato: "pct"},
          {titulo: "Personas ocupadas", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
          {titulo: `Parte en ${otroAnio}`, valor: (d) => otros.get(d.x0)?.valor, formato: "pct"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="enjambre-puntos" class="toc-anchor">Escolaridad promedio de cada municipio</h2>

```js
{
  const municipiosEsc = leerEscolaridadMunicipios(await FileAttachment("../data/muestra/gC_escolaridad_municipios.csv").csv());
  // Extremos FIJOS del eje: de 5 a 14 años (el municipio más bajo de la
  // muestra tiene 5.1 y el más alto, 13.8, en 2010 o en 2020).
  const DOMINIO_ESCOLARIDAD = [5, 14];
  const filtros = panel({grupos: [
    {leyenda: "Qué se destaca", campos: [campo({id: "region", rotulo: "Región destacada", inicial: "Sur-Sureste", opciones: REGIONES})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(municipiosEsc, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "enjambre-puntos", ...extrasGaleria("enjambre-puntos"), numero: 6, titulo: "Escolaridad promedio de cada municipio", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([545, 430, 330]),
    explica: "Cada punto es un municipio, colocado según los años de escuela que en promedio tiene su población de 15 años y más. Los puntos se apilan para no encimarse, así que donde el enjambre es más grueso hay más municipios. Un punto en 9 quiere decir que, en promedio, sus habitantes estudiaron hasta terminar la secundaria. Los municipios de la región elegida van en color y la línea punteada es el promedio nacional. La distancia de un punto a la línea central no significa nada.",
    dibujar: ({v, ancho}) => {
      const filas = municipiosEsc.filter((r) => r.anio === v.anio);
      const nacional = d3.sum(filas, (r) => r.escolaridad * r.pob15) / d3.sum(filas, (r) => r.pob15);
      const g = globo({
        marca: (d) => d.nombre, grupo: (d) => `Región ${d.region}`, color: (d) => (d.region === v.region ? P.tonoTexto : P.tinta2),
        valor: (d) => d.escolaridad, formato: anios,
        precision: (d) => ({valor: d.escolaridad, ee: d.ee, casos: d.casos}),
      });
      const nRegion = filas.filter((r) => r.region === v.region).length;
      return {
        figura: {
          titulo: "Escolaridad promedio de la población de 15 años y más, por municipio",
          subtitulo: `${entero(filas.length)} municipios · se destaca la región ${v.region}, con ${entero(nRegion)} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es un municipio, colocado según los años de escuela que en promedio tiene su población de 15 años y más.",
          cuerpo: [leyendaItems([{tipo: "punto", color: P.serie, texto: `Municipios de la región ${v.region}`}, {tipo: "punto", color: P.contexto, texto: "Municipios de otras regiones"}, {tipo: "punteada", color: P.tinta2, texto: `Promedio nacional: ${anios(nacional)}`}]),
            enjambrePuntos(filas, {ancho, valor: (d) => d.escolaridad, id: (d) => d.cveMun, dominio: DOMINIO_ESCOLARIDAD, destacado: (d) => d.region === v.region,
              referencia: {valor: nacional, texto: `Promedio nacional: ${anios(nacional)}`}, formatoEje: (x) => numero(x, 0), rotuloX: "Años de escuela, en promedio", globo: g})],
        },
        tabla: {filas: d3.sort(filas, (r) => -(r.region === v.region), (r) => -r.escolaridad), columnas: [
          {titulo: "Municipio", valor: (d) => d.nombre, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Escolaridad promedio", valor: (d) => d.escolaridad, formato: (x) => anios(x)},
          {titulo: "Margen de error", valor: (d) => d.ee, formato: (x) => (x == null ? "" : `${margen(x)} años`)},
          {titulo: "Población de 15 años y más", valor: (d) => d.pob15, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="caja" class="toc-anchor">Horas que trabajan a la semana, por sector</h2>

```js
{
  // Extremos FIJOS del eje: de 0 a 84 horas, el tope que registra la encuesta.
  const DOMINIO_HORAS = [0, 84];
  const resumenDe = (filas) => SECTORES.map((sector) => {
    const f = d3.sort(filas.filter((r) => r.sector === sector), (r) => r.horas);
    const q = (p) => cuantilPonderado(f, p, (r) => r.horas, (r) => r.factor);
    return {grupo: sector, p5: q(0.05), q1: q(0.25), mediana: q(0.5), q3: q(0.75), p95: q(0.95), personas: d3.sum(f, (r) => r.factor), casos: f.length};
  }).filter((d) => d.casos);
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: OPCIONES_SEXO}),
      campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: [2024, 2022]}),
    ]},
  ]});
  display(analisis({
    id: "caja", ...extrasGaleria("caja"), numero: 7, titulo: "Horas que trabajan a la semana, por sector", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([715, 525, 505]),
    explica: "Cada renglón es un sector. La caja cubre a la mitad central de las personas que trabajan en él: una cuarta parte trabaja menos horas que el borde izquierdo y otra cuarta parte, más que el derecho. La raya gruesa es la mediana, la persona de en medio, y su cifra va escrita arriba. La línea delgada llega hasta donde quedan 9 de cada 10 personas. Si la caja del comercio va de 36 a 48 horas, la mitad de quienes trabajan en el comercio trabaja entre 36 y 48 horas a la semana.",
    dibujar: ({v, ancho}) => {
      const resumen = resumenDe(ocupados.filter((r) => r.anio === v.anio && (v.sexo === "Total" || r.sexo === v.sexo)));
      const g = globo({
        grupo: (d) => d.grupo, color: P.tonoTexto,
        valor: (d) => d.mediana, formato: "horas",
        precision: (d) => ({casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Horas trabajadas a la semana, por sector",
          subtitulo: `${SEXO_TEXTO[v.sexo]} con trabajo · ${v.anio} · cinco sectores`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · la caja es la mitad central de las personas de cada sector, la raya gruesa su mediana y la línea llega del 5 al 95 por ciento.",
          cuerpo: [leyendaItems([{tipo: "cuadro", color: P.tonoSuave, texto: "Mitad central de las personas"}, {tipo: "linea", color: P.tonoTexto, texto: "Mediana"}, {tipo: "linea", color: P.tinta2, texto: "Del 5 al 95 por ciento"}]),
            caja(resumen, {ancho, orden: SECTORES, dominio: DOMINIO_HORAS, formato: (x) => `${numero(x, 0)} h`, formatoEje: (x) => numero(x, 0), rotuloX: "Horas a la semana", globo: g})],
        },
        tabla: {filas: resumen, columnas: [
          {titulo: "Sector", valor: (d) => d.grupo, texto: true},
          {titulo: "Mediana", valor: (d) => d.mediana, formato: "horas"},
          {titulo: "Cuarta parte más baja, hasta", valor: (d) => d.q1, formato: "horas"},
          {titulo: "Cuarta parte más alta, desde", valor: (d) => d.q3, formato: "horas"},
          {titulo: "5 por ciento", valor: (d) => d.p5, formato: "horas"},
          {titulo: "95 por ciento", valor: (d) => d.p95, formato: "horas"},
          {titulo: "Personas ocupadas", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="curvas-acumuladas" class="toc-anchor">Qué parte de cada grupo tiene menos años de escuela</h2>

```js
{
  const acumulada = leerAcumulada(await FileAttachment("../data/muestra/gC_escolaridad_acumulada.csv").csv());
  const UMBRALES = [{x: 6, texto: "Primaria"}, {x: 9, texto: "Secundaria"}, {x: 12, texto: "Media superior"}];
  const menosDe = (x) => (x === 1 ? "Menos de 1 año de escuela" : `Menos de ${x} años de escuela`);
  const filtros = panel({grupos: [
    {leyenda: "Qué se compara y cuándo", campos: [
      campo({id: "comparacion", rotulo: "Grupos", inicial: "lengua", opciones: Object.entries(COMPARACIONES).map(([valor, c]) => ({valor, texto: c.texto}))}),
      campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(acumulada, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "curvas-acumuladas", ...extrasGaleria("curvas-acumuladas"), numero: 8, titulo: "Qué parte de cada grupo tiene menos años de escuela", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([685, 590, 590]),
    explica: "Cada curva es un grupo y cada punto dice qué parte de ese grupo tiene menos años de escuela que el número del eje. Si en el 9 la curva marca 40 %, 40 de cada 100 personas del grupo no terminaron la secundaria. En los años que completan la primaria (6), la secundaria (9) y la media superior (12) una flecha une las dos curvas y las dos cifras van escritas. Cuanto más larga la flecha, más separa ese umbral a los dos grupos.",
    dibujar: ({v, ancho}) => {
      const grupos = COMPARACIONES[v.comparacion].grupos;
      const UNIVERSO_GRUPO = {"Habla lengua indígena": "hablantes", "No habla lengua indígena": "no hablantes", Mujeres: "mujeres", Hombres: "hombres",
        "Localidades rurales": "habitantes rurales", "Localidades urbanas": "habitantes urbanos"};
      const filas = acumulada.filter((r) => r.anio === v.anio && r.comparacion === v.comparacion && r.x >= 1);
      const de = new Map(filas.map((r) => [`${r.grupo}|${r.x}`, r]));
      const g = globo({
        marca: (d) => menosDe(d.x), grupo: (d) => d.grupo, color: (d) => (d.grupo === grupos[0] ? P.serie : P.comparacion),
        valor: (d) => d.pct, formato: "pct",
        // El total es el grupo de la curva, en dos o tres palabras.
        personas: (d) => d.num, universo: (d) => d.den, unidad: (d) => UNIVERSO_GRUPO[d.grupo] ?? "personas",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      const xs = [...new Set(filas.map((r) => r.x))].sort((a, b) => a - b);
      return {
        figura: {
          titulo: "Población de 25 a 64 años con menos años de escuela que cada umbral",
          subtitulo: `${grupos[0]} y ${grupos[1].toLowerCase()} · ${v.anio} · flechas en primaria, secundaria y media superior`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada curva acumula, de izquierda a derecha, qué parte del grupo tiene menos años de escuela. Las flechas unen los dos grupos.",
          cuerpo: [leyendaItems([{tipo: "linea", color: P.serie, texto: grupos[0]}, {tipo: "linea", color: P.comparacion, texto: grupos[1]}, {tipo: "punteada", color: P.regla, texto: "Primaria (6 años), secundaria (9) y media superior (12)"}]),
            curvasAcumuladas(filas, {ancho, grupos, umbrales: UMBRALES, dominioX: [0, 18], rotuloX: "Años de escuela", rotuloY: "Porcentaje con menos años", globo: g})],
        },
        tabla: {filas: xs, columnas: [
          {titulo: "Años de escuela", valor: (x) => menosDe(x), texto: true},
          {titulo: grupos[0], valor: (x) => de.get(`${grupos[0]}|${x}`)?.pct, formato: "pct"},
          {titulo: `Margen de error, ${grupos[0].toLowerCase()}`, valor: (x) => de.get(`${grupos[0]}|${x}`)?.ee, formato: (e) => margen(e)},
          {titulo: grupos[1], valor: (x) => de.get(`${grupos[1]}|${x}`)?.pct, formato: "pct"},
          {titulo: `Margen de error, ${grupos[1].toLowerCase()}`, valor: (x) => de.get(`${grupos[1]}|${x}`)?.ee, formato: (e) => margen(e)},
          {titulo: "Distancia entre los grupos", valor: (x) => de.get(`${grupos[0]}|${x}`)?.pct - de.get(`${grupos[1]}|${x}`)?.pct, formato: "puntos"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="lluvia" class="toc-anchor">Horas a la semana que dedican a cuidar, por edad</h2>

```js
{
  const cuidados = leerCuidados(await FileAttachment("../data/muestra/gC_cuidados.csv").csv());
  // Extremos FIJOS del eje: de 0 a 80 horas (99 de cada 100 personas de la
  // muestra cuidan menos de 53 horas y el valor mayor es 67).
  const DOMINIO_CUIDADOS = [0, 80];
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes y cuándo", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Mujeres", opciones: ["Mujeres", "Hombres"]}),
      campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(cuidados, "anio").sort((a, b) => b - a)}),
    ]},
  ]});
  display(analisis({
    id: "lluvia", ...extrasGaleria("lluvia"), numero: 9, titulo: "Horas a la semana que dedican a cuidar, por edad", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([790, 715, 695]),
    explica: ["Cada renglón es un grupo de edad de quienes cuidan a otras personas. La nube de arriba muestra la forma de la distribución: donde sube, hay más personas con esas horas. Es un suavizado en que cada persona aporta un poco a las horas vecinas, unas 3 hacia cada lado. Abajo, cada punto es una persona de la muestra, y la franja con la raya punteada marca la mitad central y la mediana.",
      "Si la mediana de un grupo es 20 horas, la mitad de ese grupo cuida menos de 20 horas a la semana y la otra mitad, más. Una nube con dos jorobas quiere decir que dentro del grupo hay dos situaciones distintas."],
    dibujar: ({v, ancho}) => {
      const filas = cuidados.filter((r) => r.anio === v.anio && r.sexo === v.sexo).map((r, i) => ({...r, id: `${r.anio}-${r.sexo}-${r.edad}-${i}`}));
      const resumen = EDADES_CUIDADO.map((edad) => {
        const f = d3.sort(filas.filter((r) => r.edad === edad), (r) => r.horas);
        const q = (p) => cuantilPonderado(f, p, (r) => r.horas, (r) => r.factor);
        return {grupo: edad, q1: q(0.25), mediana: q(0.5), q3: q(0.75), personas: d3.sum(f, (r) => r.factor), casos: f.length};
      });
      const g = globo({
        grupo: (d) => `${d.grupo} años`,
        valor: (d) => d.mediana, formato: "horas",
        precision: (d) => ({casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Horas a la semana de trabajo de cuidados, por grupo de edad",
          subtitulo: `${v.sexo} que cuidan a otras personas · ${v.anio} · cuatro grupos de edad`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · la nube es la forma suavizada de la distribución, la franja su mitad central y cada punto una persona de la muestra.",
          cuerpo: [leyendaItems([{tipo: "cuadro", color: P.tonoSuave, texto: "Forma de la distribución"}, {tipo: "punto", color: P.serie, texto: "Una persona de la muestra"}, {tipo: "cuadro", color: P.rejilla, texto: "Mitad central"}, {tipo: "punteada", color: P.tinta2, texto: "Mediana"}]),
            lluvia(filas, resumen, {ancho, grupo: (d) => d.edad, valor: (d) => d.horas, peso: (d) => d.factor, id: (d) => d.id, orden: EDADES_CUIDADO, dominio: DOMINIO_CUIDADOS, suavizado: 3,
              formato: (x) => `${numero(x, 0)} h`, formatoEje: (x) => numero(x, 0), rotuloX: "Horas a la semana", globo: g})],
        },
        tabla: {filas: resumen, columnas: [
          {titulo: "Edad", valor: (d) => `${d.grupo} años`, texto: true},
          {titulo: "Mediana", valor: (d) => d.mediana, formato: "horas"},
          {titulo: "Cuarta parte más baja, hasta", valor: (d) => d.q1, formato: "horas"},
          {titulo: "Cuarta parte más alta, desde", valor: (d) => d.q3, formato: "horas"},
          {titulo: "Personas que cuidan", valor: (d) => d.personas, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="concentracion" class="toc-anchor">Qué tan concentradas están en pocos municipios las personas que cumplen la condición</h2>

```js
{
  const municipios = leerMunicipios(await FileAttachment("../data/muestra/municipios.csv").csv());
  const G0 = "Personas que cumplen la condición", G1 = `Población ${UNIVERSO}`;
  // Curva de un total: municipios ordenados de más a menos y suma acumulada.
  const curva = (filas, campo, grupo) => {
    const o = d3.sort(filas, (r) => -r[campo]), total = d3.sum(o, (r) => r[campo]);
    let acum = 0;
    return [{grupo, x: 0, y: 0, n: 0, N: o.length, acum: 0, total}, ...o.map((r, i) => { acum += r[campo]; return {grupo, x: 100 * (i + 1) / o.length, y: 100 * acum / total, n: i + 1, N: o.length, acum, total}; })];
  };
  // Punto de la curva en un corte, interpolado entre los dos municipios vecinos.
  const enCorte = (c, corte) => { const i = c.findIndex((d) => d.x >= corte); const a = c[Math.max(0, i - 1)], b = c[i]; const f = b.x === a.x ? 1 : (corte - a.x) / (b.x - a.x); return {grupo: b.grupo, x: corte, y: a.y + (b.y - a.y) * f}; };
  const filtros = panel({grupos: [
    {leyenda: "Dónde y cuándo", campos: [
      campo({id: "region", rotulo: "Región", inicial: "todas", opciones: [{valor: "todas", texto: "Todo el país"}, ...REGIONES]}),
      campo({id: "anio", rotulo: "Año", inicial: 2025, opciones: conDato(municipios, "anio").sort((a, b) => b - a)}),
    ]},
    {leyenda: "Qué se marca", campos: [campo({id: "corte", rotulo: "Puntos, primeros municipios", inicial: 10, opciones: [10, 25, 50].map((c) => ({valor: c, texto: `El ${c} % de los municipios`}))})]},
  ]});
  display(analisis({
    id: "concentracion", ...extrasGaleria("concentracion"), numero: 10, titulo: "Qué tan concentradas están en pocos municipios las personas que cumplen la condición", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([690, 630, 590]),
    explica: "Los municipios se ordenan del que tiene más personas que cumplen la condición al que tiene menos, y la curva va sumando qué parte del total reúnen. Si la curva pasa por 62 % en el 10 % de los municipios, la décima parte de los municipios concentra a 62 de cada 100 personas que cumplen. La otra curva hace lo mismo con la población: si las dos van juntas, quienes cumplen están tan concentrados como la gente. La diagonal es el reparto parejo, en que cada municipio tendría la misma parte.",
    dibujar: ({v, ancho}) => {
      const filas = municipios.filter((r) => r.anio === v.anio && (v.region === "todas" || r.region === v.region));
      const c0 = curva(filas, "num", G0), c1 = curva(filas, "den", G1);
      const marcas = [enCorte(c0, v.corte), enCorte(c1, v.corte)];
      const lugar = v.region === "todas" ? "Todo el país" : `Región ${v.region}`;
      const g = globo({
        marca: (d) => (d.n === 0 ? "Ningún municipio" : d.n === 1 ? "El primer municipio" : `Los primeros ${entero(d.n)} municipios`),
        grupo: (d) => d.grupo, color: (d) => (d.grupo === G0 ? P.serie : P.comparacion),
        valor: (d) => d.y, formato: "pct",
        personas: (d) => d.acum, universo: (d) => d.total, unidad: (d) => (d.grupo === G0 ? "personas que cumplen la condición" : "habitantes"),
      });
      const orden = d3.sort(filas, (r) => -r.num);
      const totalNum = d3.sum(orden, (r) => r.num);
      let acum = 0;
      const tabla = orden.map((r) => { acum += r.num; return {...r, parteAcum: 100 * acum / totalNum}; });
      return {
        figura: {
          titulo: "Parte acumulada de quienes cumplen la condición, de los municipios con más a los de menos",
          subtitulo: `${lugar} · ${entero(filas.length)} municipios · ${v.anio} · puntos en el ${v.corte} % de los municipios`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada curva suma qué parte del total reúnen los municipios, empezando por el mayor. La diagonal es un reparto parejo.",
          cuerpo: [leyendaItems([{tipo: "linea", color: P.serie, texto: G0}, {tipo: "linea", color: P.comparacion, texto: G1}, {tipo: "punteada", color: P.regla, texto: "Reparto parejo"}]),
            concentracion([...c0, ...c1], {ancho, grupos: [G0, G1], corte: v.corte, marcas, rotuloX: "Porcentaje de los municipios, del mayor al menor", rotuloY: "Porcentaje acumulado del total", globo: g})],
        },
        tabla: {filas: tabla, columnas: [
          {titulo: "Municipio", valor: (d) => d.nombre, texto: true},
          {titulo: "Personas que cumplen", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Parte acumulada de quienes cumplen", valor: (d) => d.parteAcum, formato: "pct"},
          {titulo: "Población", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="escala-nombrada" class="toc-anchor">Las lenguas indígenas por porcentaje de sus hablantes</h2>

```js
import {escalaNombrada} from "../components/formas/escala-nombrada.js";
// Hablantes de 68 agrupaciones lingüísticas por región y en todo el país
// (scripts/muestra_atlas_b.mjs): cuántos hablan también español, cuántos
// tienen 60 años o más, cuántos de 3 a 14 años, y en cuántas localidades se
// habla cada lengua.
const enLenguas = (await FileAttachment("../data/muestra/atlas_b_lenguas.csv").csv()).map((r) => ({
  ...r, hablantes: +r.hablantes, localidades: +r.localidades, espanol: +r.espanol, mayores: +r.mayores, ninos: +r.ninos,
}));
// Con menos de 30 hablantes en el lugar elegido la proporción no se publica.
const EN_MINIMO = 30;
// Dominios FIJOS, medidos sobre todas las regiones y no sobre la vista: el
// bilingüismo más bajo es 63.7 %, la parte de 60 años o más más alta, 70.6 %
// y la de 3 a 14 años, 30.7 %. El ancho completo corresponde a 16,000
// localidades (la lengua que más se extiende llega a 15,537).
const EN_MEDIDAS = {
  espanol: {texto: "Hablan también español", frase: "también hablan español", dominio: [60, 100]},
  mayores: {texto: "Tienen 60 años o más", frase: "tienen 60 años o más", dominio: [0, 75]},
  ninos: {texto: "Tienen de 3 a 14 años", frase: "tienen de 3 a 14 años", dominio: [0, 35]},
};
const EN_LOCALIDADES = 16000;
{
  const filtros = panel({grupos: [
    {leyenda: "Qué", campos: [
      campo({id: "medida", rotulo: "Porcentaje de hablantes que…", inicial: "espanol", opciones: Object.entries(EN_MEDIDAS).map(([valor, m]) => ({valor, texto: m.texto}))}),
      campo({id: "rotular", rotulo: "Lenguas con nombre", inicial: 10, opciones: [5, 10, 15, 20].map((k) => ({valor: k, texto: `Las ${k} más extendidas`}))}),
    ]},
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "Todo el país", opciones: ["Todo el país", ...REGIONES]})]},
  ]});
  display(analisis({
    id: "escala-nombrada", ...extrasGaleria("escala-nombrada"), numero: 11, titulo: "Las lenguas indígenas por porcentaje de sus hablantes", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([823, 692, 844]),
    explica: [
      "Cada banda es una lengua indígena. Su altura sobre el eje es el porcentaje de sus hablantes que cumple la condición elegida: más arriba, mayor porcentaje. El eje no empieza en cero cuando todos los valores son altos; las cifras del eje dicen dónde empieza.",
      "El ancho de la banda es el número de localidades donde se habla la lengua, en escala lineal: una banda del doble de ancho son el doble de localidades. Las lenguas que se hablan en pocas localidades se ven como un punto. La posición de izquierda a derecha no significa nada: solo reparte las bandas para que no se encimen.",
      "Llevan nombre las lenguas que se hablan en más localidades, con la línea que las une a su banda. Las demás tienen su globo al pasar el puntero. Las lenguas con menos de 30 hablantes en el lugar elegido van en el renglón «Sin dato», abajo del eje, y no en cero.",
    ],
    dibujar: ({v, ancho}) => {
      const m = EN_MEDIDAS[v.medida];
      const filas = enLenguas.filter((r) => r.region === v.region).map((r) => ({...r, num: r[v.medida], pct: r.hablantes >= EN_MINIMO ? 100 * r[v.medida] / r.hablantes : null}));
      const conDato = filas.filter((r) => r.pct != null).length;
      const g = globo({
        marca: (d) => d.lengua, grupo: m.texto, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.hablantes, unidad: "hablantes",
      });
      return {
        figura: {
          titulo: `Porcentaje de hablantes que ${m.frase}, por lengua indígena`,
          subtitulo: `${m.texto} · ${v.region === "Todo el país" ? "todo el país" : `región ${v.region}`} · ${conDato} lenguas con dato · llevan nombre las ${Math.min(v.rotular, conDato)} que se hablan en más localidades · 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada banda es una lengua: su altura es el porcentaje de sus hablantes y su ancho, el número de localidades donde se habla.",
          cuerpo: escalaNombrada(filas, {ancho, nombre: (d) => d.lengua, valor: (d) => d.pct, magnitud: (d) => d.localidades, dominio: m.dominio, dominioMagnitud: EN_LOCALIDADES,
            rotular: v.rotular, textoMagnitud: (k) => `${entero(k)} ${k === 1 ? "localidad" : "localidades"}`, nombreMagnitud: "localidades donde se habla",
            marcasMagnitud: [1000, 5000, 15000], motivoSinDato: "menos de 30 hablantes", unidad: "lenguas", globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1)), columnas: [
          {titulo: "Lengua", valor: (d) => d.lengua, texto: true},
          {titulo: "Familia lingüística", valor: (d) => d.familia, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: `Hablantes que ${m.frase}`, valor: (d) => d.num, formato: "conteo"},
          {titulo: "Hablantes", valor: (d) => d.hablantes, formato: "conteo"},
          {titulo: "Localidades donde se habla", valor: (d) => d.localidades, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="rosa-radial" class="toc-anchor">Las 32 entidades alrededor de un círculo</h2>

```js
import {rosaRadial} from "../components/formas/rosa-radial.js";
// Población de 5 años y más por entidad, con discapacidad y hablante de
// lengua indígena, 2010 y 2020 (scripts/muestra_atlas_c.mjs).
const rrNumero = (x) => (x === "" || x == null ? null : +x);
const rrEntidades = (await FileAttachment("../data/muestra/atlas_c_entidades.csv").csv()).map((r) => ({
  cve: r.cve_ent, entidad: r.entidad, region: r.region, anio: +r.anio, poblacion: +r.poblacion,
  discapacidad: rrNumero(r.discapacidad), discapacidad_ee: rrNumero(r.discapacidad_ee), discapacidad_casos: rrNumero(r.discapacidad_casos),
  hli: rrNumero(r.hli), hli_ee: rrNumero(r.hli_ee), hli_casos: rrNumero(r.hli_casos),
}));
const RR_CORTO = new Map(ENTIDADES.map((e) => [e.cve, e.corto]));
// Escalas FIJAS por indicador y vista, medidas sobre los dos años: la entidad
// con más discapacidad llega a 7.1 % (escala hasta 8 %) y la de más hablantes
// a 33.1 % (hasta 40 %). En el reparto por región, la región con más personas
// con discapacidad tiene 31.3 % del total (hasta 40 %) y la de más hablantes,
// 65.9 % (hasta 80 %).
const RR_INDICADORES = {
  discapacidad: {texto: "Con discapacidad", frase: "tiene discapacidad", quienes: "personas con discapacidad",
    entidades: {dominio: [0, 8], anillos: [2, 4, 6, 8]}, regiones: {dominio: [0, 40], anillos: [10, 20, 30, 40]}},
  hli: {texto: "Hablan una lengua indígena", frase: "habla una lengua indígena", quienes: "hablantes de lengua indígena",
    entidades: {dominio: [0, 40], anillos: [10, 20, 30, 40]}, regiones: {dominio: [0, 80], anillos: [20, 40, 60, 80]}},
};
{
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [
      campo({id: "indicador", rotulo: "Indicador", inicial: "discapacidad", opciones: Object.entries(RR_INDICADORES).map(([valor, m]) => ({valor, texto: m.texto}))}),
    ]},
    {leyenda: "Qué se compara", campos: [
      campo({id: "vista", rotulo: "Cada pétalo es", inicial: "entidades", opciones: [{valor: "entidades", texto: "Una entidad: su porcentaje"}, {valor: "regiones", texto: "Una región: su parte del total"}]}),
      campo({id: "referencia", rotulo: "Referencia", inicial: "con", opciones: [{valor: "con", texto: "Con el promedio nacional"}, {valor: "sin", texto: "Sin referencia"}], oculto: (v) => v.vista !== "entidades"}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: [2020, 2010]})]},
  ]});
  display(analisis({
    id: "rosa-radial", ...extrasGaleria("rosa-radial"), numero: 12, titulo: "Las 32 entidades alrededor de un círculo", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([700, 955, 960]),
    explica: [
      "Cada pétalo es una entidad. Su largo, contado desde el círculo interior, es el porcentaje de su población de 5 años y más que cumple la condición elegida. La escala es fija: el círculo interior vale 0 % y cada anillo punteado lleva su valor escrito arriba, en el hueco del círculo. Un pétalo del doble de largo, contado desde el círculo interior, es el doble del porcentaje.",
      "El ángulo no mide nada: solo reparte las entidades alrededor del círculo, de la de mayor porcentaje (a la derecha del hueco) a la de menor, en el sentido de las manecillas del reloj. La cifra y el nombre de cada entidad van en el borde, unidos a la punta de su pétalo con una línea punteada; en pantallas angostas solo los llevan las 10 mayores y las demás tienen su globo.",
      "El anillo de trazo discontinuo es el promedio nacional: el porcentaje de todo el país junto, que pesa a cada entidad por su población. Una entidad sin dato va al final como un punto gris con su rótulo.",
      "Con «Una región: su parte del total», cada pétalo es una región y su largo es la parte de las personas del país que vive en ella; las cuatro partes suman 100 %.",
    ],
    dibujar: ({v, ancho}) => {
      const m = RR_INDICADORES[v.indicador];
      const delAnio = rrEntidades.filter((r) => r.anio === v.anio);
      const conDato = delAnio.filter((r) => r[v.indicador] != null);
      const totalNum = d3.sum(conDato, (r) => r[v.indicador]), totalPob = d3.sum(conDato, (r) => r.poblacion);
      if (v.vista === "regiones") {
        const escala = m.regiones;
        const filas = REGIONES.map((region) => {
          const rs = conDato.filter((r) => r.region === region);
          const num = d3.sum(rs, (r) => r[v.indicador]);
          return {region, num, total: totalNum, pct: 100 * num / totalNum, entidades: rs.length};
        });
        const g = globo({marca: (d) => d.region, grupo: m.texto, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", ee: false,
          personas: (d) => d.num, universo: (d) => d.total, unidad: m.quienes});
        return {
          figura: {
            titulo: `Parte de las ${m.quienes} del país que vive en cada región`,
            subtitulo: `${m.texto} · ${v.anio} · cada pétalo es una región; las cuatro partes suman 100 %`,
            sello: MUESTRA,
            pie: "Datos de muestra de la Plantilla · cada pétalo es una región; su largo desde el círculo interior es la parte del total del país que vive en ella.",
            cuerpo: rosaRadial(filas, {ancho, modo: "composicion", nombre: (d) => d.region, valor: (d) => d.pct, dominio: escala.dominio, anillos: escala.anillos,
              unidad: "regiones", textoLargo: `la parte de las ${m.quienes} del país`, globo: g}),
          },
          tabla: {filas: [...filas].sort((a, b) => b.pct - a.pct), columnas: [
            {titulo: "Región", valor: (d) => d.region, texto: true},
            {titulo: "Parte del total", valor: (d) => d.pct, formato: "pct"},
            {titulo: `${m.texto}`, valor: (d) => d.num, formato: "conteo"},
            {titulo: "Total del país", valor: (d) => d.total, formato: "conteo"},
            {titulo: "Entidades con dato", valor: (d) => d.entidades, formato: "conteo"},
          ]},
        };
      }
      const escala = m.entidades;
      const nacional = 100 * totalNum / totalPob;
      const filas = delAnio.map((r) => {
        const num = r[v.indicador];
        return {...r, num, pct: num == null ? null : 100 * num / r.poblacion, ee: r[`${v.indicador}_ee`], casos: r[`${v.indicador}_casos`]};
      });
      const g = globo({marca: (d) => d.entidad, grupo: m.texto, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", ee: (d) => d.ee,
        personas: (d) => d.num, universo: (d) => d.poblacion, unidad: "habitantes", precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos})});
      const angosto = ancho < 640, nConDato = conDato.length;
      return {
        figura: {
          titulo: `Porcentaje de la población que ${m.frase}, por entidad`,
          subtitulo: `Población ${UNIVERSO} · ${m.texto} · ${v.anio} · ${nConDato} entidades con dato, de mayor a menor${v.referencia === "con" ? ` · con el promedio nacional (${pct(nacional)})` : " · sin referencia"}${angosto ? " · con nombre las 10 mayores" : ""}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada pétalo es una entidad; su largo desde el círculo interior es el porcentaje, sobre una escala fija con anillos rotulados.",
          cuerpo: rosaRadial(filas, {ancho, nombre: (d) => d.entidad, corto: (d) => RR_CORTO.get(d.cve), valor: (d) => d.pct, dominio: escala.dominio, anillos: escala.anillos,
            referencia: v.referencia === "con" ? {valor: nacional, texto: "Promedio nacional"} : null, unidad: "entidades",
            textoLargo: `el porcentaje que ${m.frase}`, globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1)), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: m.texto, valor: (d) => d.num, formato: "conteo"},
          {titulo: `Población ${UNIVERSO}`, valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="cuencos" class="toc-anchor">Qué parte de cada grupo</h2>

```js
import {cuencos} from "../components/formas/cuencos.js";
// Población por condición de discapacidad y tipo de dificultad, por sexo y
// grupo de edad, en todo el país (scripts/muestra_atlas_i.mjs).
const cuFilas = (await FileAttachment("../data/muestra/atlas_i_dificultad.csv").csv()).map((r) => ({
  ...r, personas: +r.personas, base: +r.base, ee: r.ee === "" ? null : +r.ee, casos: +r.casos,
}));
// Orden fijo de las categorías (el mismo lugar con cualquier filtro) y su pictograma.
const CU_TIPOS = [
  {nombre: "Caminar o moverse", icono: "caminar"}, {nombre: "Ver", icono: "ojo"}, {nombre: "Oír", icono: "oido"},
  {nombre: "Recordar o concentrarse", icono: "memoria"}, {nombre: "Bañarse, vestirse o comer", icono: "cuidado"},
  {nombre: "Hablar o comunicarse", icono: "habla"}, {nombre: "Condición mental", icono: "mente"},
];
const CU_CONDICIONES = [
  {nombre: "Sin discapacidad ni limitación", icono: "persona"}, {nombre: "Con limitación", icono: "baston"},
  {nombre: "Con discapacidad", icono: "silla"}, {nombre: "Sin dato", icono: "interrogacion"},
];
const CU_MEDIDAS = {
  disc: {texto: "Dificultades de quienes tienen discapacidad", condicion: "Con discapacidad", quienes: "personas con discapacidad"},
  lim: {texto: "Dificultades de quienes tienen limitación", condicion: "Con limitación", quienes: "personas con limitación"},
  cond: {texto: "Toda la población, por condición", partes: true},
};
// Escala FIJA de los cuencos de dificultades: el porcentaje más alto en
// cualquier sexo y edad es 65.0 % (caminar, 60 años o más); el cuenco mayor
// posible vale 70 %. En el reparto por condición, el mayor posible es 100 %.
const CU_MAXIMO = 70;
const CU_EDADES = ["Todas las edades", "0 a 14 años", "15 a 29 años", "30 a 59 años", "60 años o más"];
{
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [
      campo({id: "medida", rotulo: "Medida", inicial: "disc", opciones: Object.entries(CU_MEDIDAS).map(([valor, m]) => ({valor, texto: m.texto}))}),
    ]},
    {leyenda: "Entre quiénes", campos: [
      campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: OPCIONES_SEXO}),
      campo({id: "edad", rotulo: "Grupo de edad", inicial: "Todas las edades", opciones: CU_EDADES}),
    ]},
  ]});
  display(analisis({
    id: "cuencos", ...extrasGaleria("cuencos"), numero: 13, titulo: "Qué parte de cada grupo", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([911, 405, 387]),
    explica: [
      "Cada cuenco es una categoría. Su área es el porcentaje: un cuenco del doble de área es el doble del porcentaje, así que el radio crece con la raíz de la cifra. La escala es la misma con cualquier filtro y la cifra escrita debajo de cada cuenco es el valor exacto. Los arcos finos dentro del cuenco y el dibujo de arriba solo ayudan a reconocerlo: no miden nada.",
      "En las dos medidas de dificultades, cada cuenco es el porcentaje de las personas con esa condición que tiene ese tipo de dificultad. Una persona puede tener varias dificultades a la vez, así que los porcentajes se traslapan y no suman 100. La condición mental solo se capta entre las personas con discapacidad: entre las personas con limitación su cuenco va punteado y en gris, como «Sin dato».",
      "En «Toda la población, por condición», cada cuenco es una parte de la población y las cuatro partes suman 100; van de la mayor a la menor, una junto a otra.",
    ],
    dibujar: ({v, ancho}) => {
      const m = CU_MEDIDAS[v.medida];
      const delGrupo = cuFilas.filter((r) => r.sexo === v.sexo && r.edad === v.edad);
      const entre = `${v.sexo === "Total" ? "mujeres y hombres" : quienes(v.sexo)} · ${v.edad === "Todas las edades" ? "todas las edades" : v.edad}`;
      if (m.partes) {
        const filas = CU_CONDICIONES.map((c) => {
          const r = delGrupo.find((x) => x.condicion === c.nombre && x.tipo === "");
          return {...c, num: r?.personas ?? null, base: r?.base ?? null, pct: r ? 100 * r.personas / r.base : null, ee: r?.ee ?? null, casos: r?.casos ?? null};
        });
        const g = globo({grupo: (d) => d.nombre, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", ee: (d) => d.ee,
          personas: (d) => d.num, universo: (d) => d.base, unidad: "habitantes", precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos})});
        return {
          figura: {
            titulo: "Cómo se reparte la población por condición de discapacidad",
            subtitulo: `${m.texto} · ${entre} · 2020 · las cuatro partes suman 100 %`,
            sello: MUESTRA,
            pie: "Datos de muestra de la Plantilla · cada cuenco es una parte de la población; su área es el porcentaje y la cifra escrita debajo, el valor exacto.",
            cuerpo: cuencos(filas, {ancho, modo: "partes", nombre: (d) => d.nombre, valor: (d) => d.pct, icono: (d) => d.icono,
              textoTamano: "la parte de la población", unidad: "condiciones", globo: g}),
          },
          tabla: {filas: [...filas].sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1)), columnas: [
            {titulo: "Condición", valor: (d) => d.nombre, texto: true},
            {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
            {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
            {titulo: "Personas", valor: (d) => d.num, formato: "conteo"},
            {titulo: "Población del grupo", valor: (d) => d.base, formato: "conteo"},
            {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
          ]},
        };
      }
      const total = delGrupo.find((r) => r.condicion === m.condicion && r.tipo === "");
      const filas = CU_TIPOS.map((t) => {
        const r = delGrupo.find((x) => x.condicion === m.condicion && x.tipo === t.nombre);
        return {...t, num: r?.personas ?? null, base: total?.personas ?? null, pct: r ? 100 * r.personas / r.base : null, ee: r?.ee ?? null, casos: r?.casos ?? null};
      });
      const g = globo({grupo: (d) => d.nombre, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", ee: (d) => d.ee,
        personas: (d) => d.num, universo: (d) => d.base, unidad: m.quienes, precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos})});
      return {
        figura: {
          titulo: `Porcentaje de las ${m.quienes} que tiene cada tipo de dificultad`,
          subtitulo: `${m.texto} · ${entre} · 2020 · se traslapan: una persona puede tener varias`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada cuenco es un tipo de dificultad; su área es el porcentaje y la cifra escrita debajo, el valor exacto.",
          cuerpo: cuencos(filas, {ancho, nombre: (d) => d.nombre, valor: (d) => d.pct, icono: (d) => d.icono, maximo: CU_MAXIMO,
            textoTamano: `el porcentaje de las ${m.quienes}`, unidad: "tipos de dificultad", globo: g}),
        },
        tabla: {filas, columnas: [
          {titulo: "Tipo de dificultad", valor: (d) => d.nombre, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Personas con esa dificultad", valor: (d) => d.num, formato: "conteo"},
          {titulo: m.quienes[0].toUpperCase() + m.quienes.slice(1), valor: (d) => d.base, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="franja-densidad" class="toc-anchor">A qué edades se concentra cada grupo</h2>

```js
import {franjaDensidad} from "../components/formas/franja-densidad.js";
// Personas por edad cumplida y sexo: hablantes de diez lenguas, la población
// de 3 años y más, y la de 5 años y más con y sin discapacidad
// (scripts/muestra_autores_k.mjs).
const fdEdades = (await FileAttachment("../data/muestra/autores_k_edades.csv").csv()).map((r) => ({grupo: r.grupo, clase: r.clase, sexo: r.sexo, x: +r.edad, personas: +r.personas}));
const FD_LENGUAS = [...new Set(fdEdades.filter((r) => r.clase === "lengua").map((r) => r.grupo))];
const FD_COMPARAR = {
  lengua: {texto: "Hablantes de una lengua y toda la población"},
  tres: {texto: "Tres lenguas: náhuatl, maya y tseltal"},
  discapacidad: {texto: "Personas con y sin discapacidad"},
};
// Suma por edad del grupo, en el sexo elegido.
const fdFilas = (grupo, sexo) => d3.rollups(fdEdades.filter((r) => r.grupo === grupo && (sexo === "Total" || r.sexo === sexo)), (rs) => d3.sum(rs, (r) => r.personas), (r) => r.x)
  .map(([x, personas]) => ({x, personas})).sort((a, b) => a.x - b.x);
const fdMinuscula = (t) => t.toLowerCase();
{
  const filtros = panel({grupos: [
    {leyenda: "Qué se compara", campos: [
      campo({id: "comparar", rotulo: "Grupos", inicial: "lengua", opciones: Object.entries(FD_COMPARAR).map(([valor, m]) => ({valor, texto: m.texto}))}),
      campo({id: "lengua", rotulo: "Lengua", inicial: "Maya", opciones: FD_LENGUAS, oculto: (v) => v.comparar !== "lengua"}),
    ]},
    {leyenda: "Entre quiénes", campos: [campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: OPCIONES_SEXO})]},
  ]});
  display(analisis({
    id: "franja-densidad", ...extrasGaleria("franja-densidad"), numero: 14, titulo: "A qué edades se concentra cada grupo", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([731, 512, 486]),
    explica: [
      "Cada franja es un grupo de personas y cada punto vale un número fijo de ellas, escrito junto al nombre de la franja. Los puntos se colocan según la edad de las personas que representan, de izquierda a derecha, y al azar dentro de su año de edad y a lo alto de la franja: la altura de un punto no significa nada. Donde la franja se ve más oscura hay más personas de esa edad.",
      "Las rayas verticales marcan la edad bajo la que queda una cuarta parte del grupo, la mitad y tres cuartas partes, y su rótulo da la cifra. Una raya de la mitad más a la derecha quiere decir un grupo de más edad.",
      "Cada franja tiene su propia equivalencia para que todas tengan un número parecido de puntos: comparan la forma de la distribución por edad, no cuántas personas hay. El total de cada grupo va escrito junto a su nombre. Al pasar el puntero por un tramo de edad, el globo dice qué parte del grupo cae ahí.",
    ],
    dibujar: ({v, ancho}) => {
      const grupos = v.comparar === "discapacidad"
        ? [{nombre: "Con discapacidad", filas: fdFilas("Con discapacidad", v.sexo), color: P.serie, unidad: "personas", quienes: "personas con discapacidad"},
           {nombre: "Sin discapacidad", filas: fdFilas("Sin discapacidad", v.sexo), color: P.comparacion, unidad: "personas", quienes: "personas sin discapacidad"}]
        : v.comparar === "tres"
          ? ["Náhuatl", "Maya", "Tseltal"].map((l, k) => ({nombre: `Hablantes de ${fdMinuscula(l)}`, filas: fdFilas(l, v.sexo), color: P.categorias[k], unidad: "hablantes", quienes: `hablantes de ${fdMinuscula(l)}`}))
          : [{nombre: `Hablantes de ${fdMinuscula(v.lengua)}`, filas: fdFilas(v.lengua, v.sexo), color: P.serie, unidad: "hablantes", quienes: `hablantes de ${fdMinuscula(v.lengua)}`},
             {nombre: "Toda la población de 3 años y más", filas: fdFilas("Toda la población", v.sexo), color: P.comparacion, unidad: "personas", quienes: "personas"}];
      const g = globo({marca: (d) => d.tramo, grupo: (d) => d.grupo, color: (d) => d.color, valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.total, unidad: (d) => d.quienes});
      const dibujo = franjaDensidad(grupos, {ancho, dominio: [0, 100], tramos: [0, 15, 30, 45, 60, 75], unidad: "personas", globo: g});
      const desde = v.comparar === "discapacidad" ? "5 años y más" : "3 años y más";
      return {
        figura: {
          titulo: "Cómo se reparten por edad las personas de cada grupo",
          subtitulo: `${FD_COMPARAR[v.comparar].texto}${v.comparar === "lengua" ? ` · ${v.lengua}` : ""} · ${v.sexo === "Total" ? "mujeres y hombres" : quienes(v.sexo)} · población de ${desde} · 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto vale un número fijo de personas y cae al azar dentro de su año de edad; las rayas marcan los cuartiles.",
          cuerpo: dibujo,
        },
        tabla: {filas: dibujo.filas ?? [], columnas: [
          {titulo: "Grupo", valor: (d) => d.grupo, texto: true},
          {titulo: "Tramo de edad", valor: (d) => d.tramo, texto: true},
          {titulo: "Parte del grupo", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Personas en el tramo", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Total del grupo", valor: (d) => d.total, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="violines-radiales" class="toc-anchor">Cómo se reparten los municipios dentro de cada entidad</h2>

```js
import {violinesRadiales} from "../components/formas/violines-radiales.js";
// Municipios con su población de 5 años y más, sus hablantes de lengua
// indígena y sus personas con discapacidad, 2020 (scripts/muestra_autores_k.mjs).
// Lo usan los violines radiales y la espiral.
const akMunicipios = (await FileAttachment("../data/muestra/autores_k_municipios.csv").csv()).map((r) => ({
  cve: r.cve_ent, entidad: r.entidad, region: r.region, cveMun: r.cve_mun, nombre: r.nombre, tipo: r.tipo,
  poblacion: +r.poblacion, hablantes: +r.hablantes, discapacidad: +r.discapacidad,
}));
const AK_ENTIDAD = new Map(ENTIDADES.map((e) => [e.cve, e]));
// Escalas FIJAS, medidas sobre todos los municipios: el porcentaje de
// hablantes va de 0 a 98.9 % (escala de 0 a 100) y el de discapacidad, de 2.3
// a 15.2 % (escala de 0 a 16). El punto mayor posible vale 2.6 millones de
// personas (el municipio mayor de la muestra tiene 2.58 millones).
const AK_MEDIDAS = {
  hablantes: {texto: "Hablan una lengua indígena", frase: "habla una lengua indígena", dominio: [0, 100], anillos: [25, 50, 75, 100], centro: "Hablantes de\nlengua indígena", hitos: [1, 10, 40, 70]},
  discapacidad: {texto: "Tienen discapacidad", frase: "tiene discapacidad", dominio: [0, 16], anillos: [4, 8, 12, 16], centro: "Personas con\ndiscapacidad", hitos: [4, 6, 8, 10]},
};
const AK_TAMANO = 2600000;
const AK_REFERENCIAS = [1e4, 1e5, 1e6];
const akTextoTamano = (v) => (v >= 1e6 ? `${numero(v / 1e6, 0)} millón` : `${numero(v / 1e3, 0)} mil`);
const akConPct = (medida) => akMunicipios.map((r) => ({...r, num: r[medida], pct: r.poblacion > 0 ? 100 * r[medida] / r.poblacion : null}));
{
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [
      campo({id: "medida", rotulo: "Porcentaje de la población que…", inicial: "hablantes", opciones: Object.entries(AK_MEDIDAS).map(([valor, m]) => ({valor, texto: m.texto}))}),
      campo({id: "orden", rotulo: "Orden de las entidades", inicial: "mediana", opciones: [{valor: "mediana", texto: "De mayor a menor mediana"}, {valor: "region", texto: "Por región"}]}),
    ]},
  ]});
  display(analisis({
    id: "violines-radiales", ...extrasGaleria("violines-radiales"), numero: 15, titulo: "Cómo se reparten los municipios dentro de cada entidad", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([1206, 1095, 1117]),
    explica: [
      "Cada rayo es una entidad y cada punto, uno de sus municipios. La distancia del punto al círculo interior es el porcentaje de la población del municipio que cumple la condición, en una escala fija: el círculo interior vale 0 y cada anillo punteado lleva su valor escrito arriba. El área del punto es la población del municipio.",
      "La hoja translúcida detrás de los puntos cuenta municipios: es ancha donde se juntan muchos y delgada donde hay pocos. Una hoja corta y gorda es una entidad cuyos municipios se parecen entre sí; una larga y delgada, una entidad con municipios muy distintos. La raya que atraviesa la hoja es la mediana: la mitad de los municipios de la entidad queda abajo y la otra mitad arriba. Su cifra va escrita junto al nombre de la entidad.",
      "El ángulo no mide nada: solo reparte las entidades, de mayor a menor mediana en el sentido de las manecillas del reloj, o agrupadas por región. En pantallas angostas cada entidad es una fila con la misma escala. Con el teclado, cada entidad es una parada y las flechas recorren sus municipios. La tabla da, por entidad, el mínimo, los cuartiles, la mediana y el máximo; la cifra de cada municipio está en su globo y en la tabla de la sección siguiente.",
    ],
    dibujar: ({v, ancho}) => {
      const m = AK_MEDIDAS[v.medida];
      const filas = akConPct(v.medida);
      const g = globo({marca: (d) => d.nombre, grupo: m.texto, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.poblacion, unidad: "habitantes"});
      const gH = globo({marca: (d) => d.nombre, grupo: (d) => `Mediana de sus ${entero(d.n)} municipios`, color: () => P.tonoTexto, valor: (d) => d.mediana, formato: "pct"});
      const dibujo = violinesRadiales(filas, {ancho, grupo: (d) => d.cve, nombreGrupo: (c) => AK_ENTIDAD.get(c).nombre, corto: (c) => AK_ENTIDAD.get(c).corto,
        regionDe: (c) => AK_ENTIDAD.get(c).region, regiones: REGIONES, valor: (d) => d.pct, tamano: (d) => d.poblacion, tamanoMax: AK_TAMANO,
        dominio: m.dominio, anillos: m.anillos, referencias: AK_REFERENCIAS, textoTamano: akTextoTamano, orden: v.orden, centro: m.centro,
        textoMedida: `porcentaje que ${m.frase}`, globo: g, globoGrupo: gH});
      // La tabla resume cada entidad con los mismos cortes que dibuja la
      // hoja; cada municipio, con su cifra, está en su globo y en la tabla
      // de la espiral, abajo.
      const resumenes = (dibujo.filas ?? []).map((x) => ({...x, poblacion: d3.sum(x.filas, (d) => d.poblacion), num: d3.sum(x.filas, (d) => d.num)}));
      return {
        figura: {
          titulo: `Porcentaje de la población que ${m.frase} en cada municipio, por entidad`,
          subtitulo: `Población ${UNIVERSO} · ${m.texto} · ${v.orden === "region" ? "entidades agrupadas por región" : "entidades de mayor a menor mediana"} · ${entero(filas.length)} municipios · 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es un municipio, a una distancia del centro que es su porcentaje; la hoja cuenta los municipios de la entidad y la raya es su mediana.",
          cuerpo: dibujo,
        },
        tabla: {filas: resumenes.sort((a, b) => b.mediana - a.mediana), columnas: [
          {titulo: "Entidad", valor: (d) => d.nombre, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Municipios", valor: (d) => d.n, formato: "conteo"},
          {titulo: "Mínimo", valor: (d) => d.min, formato: "pct"},
          {titulo: "Cuartil inferior", valor: (d) => d.q1, formato: "pct"},
          {titulo: "Mediana", valor: (d) => d.mediana, formato: "pct"},
          {titulo: "Cuartil superior", valor: (d) => d.q3, formato: "pct"},
          {titulo: "Máximo", valor: (d) => d.max, formato: "pct"},
          {titulo: `Población que ${m.frase}`, valor: (d) => d.num, formato: "conteo"},
          {titulo: `Población ${UNIVERSO}`, valor: (d) => d.poblacion, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="espiral-puntos" class="toc-anchor">Todos los municipios en una espiral, de menor a mayor</h2>

```js
import {espiralPuntos} from "../components/formas/espiral-puntos.js";
import {categorias} from "../components/paleta.js";
const EP_COLOR = {
  tipo: {texto: "Tipo de municipio", nombres: ["Rural", "Semiurbano", "Urbano"], de: (d) => d.tipo},
  region: {texto: "Región", nombres: ["Sur-Sureste", "Centro", "Centro-Occidente", "Norte"], de: (d) => d.region},
};
{
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [
      campo({id: "medida", rotulo: "Porcentaje de la población que…", inicial: "hablantes", opciones: Object.entries(AK_MEDIDAS).map(([valor, m]) => ({valor, texto: m.texto}))}),
      campo({id: "color", rotulo: "Color según", inicial: "tipo", opciones: Object.entries(EP_COLOR).map(([valor, c]) => ({valor, texto: c.texto}))}),
    ]},
    {leyenda: "Dónde", campos: [campo({id: "entidad", rotulo: "Entidad que se destaca", inicial: "Todas", opciones: [{valor: "Todas", texto: "Ninguna: todas igual"}, ...ENTIDADES.map((e) => ({valor: e.cve, texto: e.nombre}))]})]},
  ]});
  display(analisis({
    id: "espiral-puntos", ...extrasGaleria("espiral-puntos"), numero: 16, titulo: "Todos los municipios en una espiral, de menor a mayor", panel: filtros, metodo: "m-distribucion", verifica: VERIFICA_MUESTRA, alto: reservar([730, 1079, 1059]),
    explica: [
      "Cada punto es un municipio. Están ordenados de menor a mayor porcentaje y ensartados en una espiral que empieza en el centro: el municipio con el porcentaje más bajo queda en el centro y el más alto, al final de la vuelta de afuera. Cada punto queda a la misma distancia del anterior a lo largo del hilo, así que la posición dice el lugar en el orden, no el porcentaje: la distancia al centro no es el valor.",
      "Las rayas salen de la espiral donde empieza cada porcentaje de referencia: el punto con el anillo es el primer municipio que llega a esa cifra, y el rótulo de afuera dice cuántos municipios la alcanzan o la pasan. El inicio y el final llevan escrito su porcentaje.",
      "El color es el tipo de municipio (según dónde vive la mayoría de su población: en localidades de menos de 2,500 habitantes, de 2,500 a 14,999 o de 15,000 y más) o su región; la región Norte va en gris porque solo hay tres tonos. El área del punto es la población del municipio; los más chicos se dibujan con un tamaño mínimo para que se vean. Al elegir una entidad, sus municipios se destacan con borde y los demás quedan tenues, sin moverse de lugar.",
    ],
    dibujar: ({v, ancho}) => {
      const m = AK_MEDIDAS[v.medida], c = EP_COLOR[v.color];
      const colorDe = categorias(c.nombres);
      const filas = akConPct(v.medida);
      const elegida = v.entidad === "Todas" ? null : AK_ENTIDAD.get(v.entidad);
      const g = globo({marca: (d) => d.nombre, grupo: (d) => c.de(d), color: (d) => colorDe(c.de(d)), valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.poblacion, unidad: "habitantes"});
      const dibujo = espiralPuntos(filas, {ancho, valor: (d) => d.pct, tamano: (d) => d.poblacion, tamanoMax: AK_TAMANO,
        color: (d) => colorDe(c.de(d)), categorias: c.nombres.map((t) => ({texto: t, color: colorDe(t)})),
        destacado: (d) => (elegida ? d.cve === elegida.cve : null), hitos: m.hitos, textoValor: (x) => pct(x), textoMarca: (x) => pctMarca(x),
        referencias: AK_REFERENCIAS, textoTamano: akTextoTamano, textoDestacado: elegida ? `Municipios de ${elegida.nombre}` : null, globo: g});
      return {
        figura: {
          titulo: `Los ${entero(filas.length)} municipios, de menor a mayor porcentaje de la población que ${m.frase}`,
          subtitulo: `Población ${UNIVERSO} · ${m.texto} · color según ${c.texto.toLowerCase()} · ${elegida ? `se destaca ${elegida.nombre}` : "ninguna entidad destacada"} · 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es un municipio, en orden de menor a mayor porcentaje a lo largo de la espiral; su área es la población.",
          cuerpo: dibujo,
        },
        tabla: {filas: [...filas].sort((a, b) => (elegida ? (b.cve === elegida.cve) - (a.cve === elegida.cve) : 0) || b.pct - a.pct), columnas: [
          {titulo: "Municipio", valor: (d) => d.nombre, texto: true},
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: c.texto, valor: (d) => c.de(d), texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: `Población que ${m.frase}`, valor: (d) => d.num, formato: "conteo"},
          {titulo: `Población ${UNIVERSO}`, valor: (d) => d.poblacion, formato: "conteo"},
        ]},
      };
    },
  }));
}
```
