---
title: Comparación
toc: true
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>Formas para <span class="clave">comparar</span></h1>
  <p class="capitulo-entradilla">Brecha entre dos valores, ranking largo, cruce de dos dimensiones, dos grupos en el mapa, tres grupos por renglón y una cifra con su tendencia, más las barras de respaldo. Todas las cifras son datos de muestra.</p>
</header>

<link rel="stylesheet" href="../formas-composicion.css">
<link rel="stylesheet" href="../formas-gB.css">
<link rel="stylesheet" href="../formas-atlas-b.css">
<link rel="stylesheet" href="../formas-atlas-e.css">
<link rel="stylesheet" href="../formas-autores-l.css">

```js
import {analisis} from "../components/seccion.js";
import {deGaleria} from "../components/ejemplos-codigo/index.js";
import EJEMPLOS from "../components/ejemplos-codigo/comparacion.js";
const extrasGaleria = deGaleria(EJEMPLOS);
import {panel, campo, conDato} from "../components/filtros.js";
import {globo} from "../components/globo.js";
import {significado, sentido, categorias, sexos, rampaTema, P, NOMBRE_COLOR} from "../components/paleta.js";
import {pct, puntos, margen} from "../components/formato.js";
import {dumbbell, lollipop, heatmap, mosaicoTriangulos} from "../components/formas/index.js";
import {REGIONES, ENTIDADES} from "../components/geografia.js";
import {MUESTRA} from "../components/libro.js";
import {leerIndicador, tasa, UNIVERSO, VERIFICA_MUESTRA} from "../components/muestra.js";

const indicador = leerIndicador(await FileAttachment("../data/muestra/indicador.csv").csv());
const ANIOS = [...new Set(indicador.map((r) => r.anio))].sort((a, b) => a - b);

// Significado del color en este capítulo.
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
// Dominios FIJOS, medidos sobre toda la muestra y no sobre la vista: el
// porcentaje más alto de una región es 39.7 % y el cambio más grande de una
// entidad entre dos años cualesquiera, de 30.3 puntos.
const DOMINIO_REGION = [0, 50];
const LIMITE_CAMBIO = 35;
const opcionesRegion = [{valor: "todas", texto: "Todo el país"}, ...REGIONES];
const deRegion = (v) => (r) => v.region === "todas" || r.region === v.region;
// Alto que se reserva a cada sección antes de dibujarse, medido con los
// filtros por omisión en 390, 1366 y 1920 px. Cuanto más se acerca al alto
// final, menos tiene que compensar el anclaje de scroll cuando la sección se
// dibuja por encima de la vista (docs/scroll-bug.md, «Pendiente»).
const reservar = ([angosto, medio, ancho]) => (window.innerWidth < 640 ? angosto : window.innerWidth < 1600 ? medio : ancho);
```

<h2 id="brecha" class="toc-anchor">La brecha entre mujeres y hombres</h2>

```js
{
  const color = sexos();
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: (v) => conDato(indicador, "anio", deRegion(v)).sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "brecha", ...extrasGaleria("brecha"), numero: 1, titulo: "La brecha entre mujeres y hombres", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA,
    explica: "Cada renglón es una entidad. Los dos puntos son el porcentaje de mujeres y el de hombres que cumplen la condición, y el segmento que los une es la brecha. Si las mujeres tienen 42 % y los hombres 37 %, la brecha es de 5.0 puntos. Las entidades van de la brecha más grande a la más chica.",
    dibujar: ({v, ancho}) => {
      const base = indicador.filter((r) => r.anio === v.anio && deRegion(v)(r));
      const filas = [...new Set(base.map((r) => r.cve))].map((cve) => {
        const m = base.find((r) => r.cve === cve && r.sexo === "Mujeres"), h = base.find((r) => r.cve === cve && r.sexo === "Hombres");
        return m && h ? {cve, entidad: m.entidad, anio: v.anio, m, h, brecha: m.pct - h.pct} : null;
      }).filter(Boolean);
      const g = globo({
        marca: (d) => d.entidad, grupo: (d) => (d.lado === "a" ? "Mujeres" : "Hombres"),
        color: (d) => color(d.lado === "a" ? "Mujeres" : "Hombres"),
        valor: (d) => d.v, formato: "pct",
        personas: (d) => (d.lado === "a" ? d.m.num : d.h.num), universo: (d) => (d.lado === "a" ? d.m.den : d.h.den),
        unidad: (d) => (d.lado === "a" ? "mujeres" : "hombres"),
        precision: (d) => { const r = d.lado === "a" ? d.m : d.h; return {valor: r.pct, ee: r.ee, casos: r.casos}; },
      });
      return {
        figura: {
          titulo: "Mujeres y hombres que cumplen la condición, por entidad",
          subtitulo: `Población ${UNIVERSO} · ${v.region === "todas" ? "Todas las entidades" : `Región ${v.region}`} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada punto es el porcentaje de mujeres o de hombres de la entidad que cumple la condición, y el segmento es la brecha entre los dos.",
          cuerpo: dumbbell(filas, {ancho, etiqueta: (d) => d.entidad, a: (d) => d.m.pct, b: (d) => d.h.pct, nombreA: "Mujeres", nombreB: "Hombres", colorA: color("Mujeres"), colorB: color("Hombres"),
            orden: (p, q) => Math.abs(q.brecha) - Math.abs(p.brecha), rotuloX: "Porcentaje", globo: g}),
        },
        tabla: {filas: [...filas].sort((p, q) => Math.abs(q.brecha) - Math.abs(p.brecha)), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Mujeres", valor: (d) => d.m.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.m.ee, formato: (x) => margen(x)},
          {titulo: "Hombres", valor: (d) => d.h.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.h.ee, formato: (x) => margen(x)},
          {titulo: "Brecha", valor: (d) => d.brecha, formato: "puntos"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="cambio" class="toc-anchor">Cuánto cambió cada entidad</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion})]},
    {leyenda: "Entre qué años", campos: [
      campo({id: "desde", rotulo: "Desde", inicial: 2000, opciones: (v) => conDato(indicador, "anio", deRegion(v)).sort((a, b) => a - b).slice(0, -1)}),
      // Dependiente: «Hasta» solo ofrece años posteriores a «Desde».
      campo({id: "hasta", rotulo: "Hasta", inicial: 2020, opciones: (v) => conDato(indicador, "anio", deRegion(v)).filter((a) => a > v.desde).sort((a, b) => a - b)}),
    ]},
  ]});
  display(analisis({
    id: "cambio", ...extrasGaleria("cambio"), numero: 2, titulo: "Cuánto cambió cada entidad", panel: filtros, metodo: "m-cambio", verifica: VERIFICA_MUESTRA,
    explica: `Cada renglón es una entidad y el punto marca cuántos puntos cambió su porcentaje entre los dos años elegidos. Si pasó de 30 % a 25 %, el cambio es de −5.0 puntos. En ${NOMBRE_COLOR.baja} van las entidades donde el porcentaje baja, en ${NOMBRE_COLOR.sube} donde sube y en gris donde el cambio no supera el margen de error.`,
    dibujar: ({v, ancho}) => {
      const total = indicador.filter((r) => r.sexo === "Total" && deRegion(v)(r));
      const filas = [...new Set(total.map((r) => r.cve))].map((cve) => {
        const a = total.find((r) => r.cve === cve && r.anio === v.desde), b = total.find((r) => r.cve === cve && r.anio === v.hasta);
        if (!a || !b) return null;
        return {cve, entidad: a.entidad, a, b, cambio: b.pct - a.pct, s: sentido(a.pct, b.pct, {eeA: a.ee, eeB: b.ee})};
      }).filter(Boolean);
      const g = globo({
        marca: (d) => d.entidad, grupo: (d) => SIG.etiqueta(d.s), color: (d) => SIG.color(d.s),
        valor: (d) => d.cambio, formato: "puntos",
      });
      const sinPar = new Set(total.map((r) => r.cve)).size - filas.length;
      return {
        figura: {
          titulo: "Cambio del porcentaje que cumple la condición, por entidad",
          subtitulo: `Población ${UNIVERSO} · ${v.region === "todas" ? "Todas las entidades" : `Región ${v.region}`} · ${v.desde} a ${v.hasta}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada punto es el cambio en puntos del porcentaje de una entidad entre los dos años, en ${NOMBRE_COLOR.baja} si baja, ${NOMBRE_COLOR.sube} si sube y gris si no cambia.`,
          notas: [sinPar > 0 ? `${sinPar} ${sinPar === 1 ? "entidad no tiene" : "entidades no tienen"} dato en alguno de los dos años y no se ${sinPar === 1 ? "dibuja" : "dibujan"}.` : null],
          cuerpo: lollipop(filas, {ancho, etiqueta: (d) => d.entidad, valor: (d) => d.cambio, color: (d) => SIG.color(d.s), formato: puntos, formatoEje: (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(x), dominioX: [-LIMITE_CAMBIO, LIMITE_CAMBIO], rotuloX: "Cambio, en puntos", globo: g}),
        },
        tabla: {filas: [...filas].sort((p, q) => p.cambio - q.cambio), columnas: [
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

<h2 id="cruce" class="toc-anchor">Regiones y años, en un solo cuadro</h2>

```js
{
  const escala = () => rampaTema(DOMINIO_REGION);
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes", campos: [campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"]})]},
  ]});
  display(analisis({
    id: "cruce", ...extrasGaleria("cruce"), numero: 3, titulo: "Regiones y años, en un solo cuadro", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA,
    explica: "Cada celda cruza una región con un año y dice qué parte de su población cumple la condición. El color es la misma cifra que la celda imprime: más oscuro, porcentaje más alto. La escala va de 0 a 50 % y es la misma con cualquier filtro.",
    dibujar: ({v, ancho}) => {
      const filas = REGIONES.flatMap((region) => ANIOS.map((anio) => ({region, anio, ...tasa(indicador.filter((r) => r.region === region && r.anio === anio && r.sexo === v.sexo))})));
      const g = globo({
        marca: (d) => d.region ?? d._y, grupo: (d) => d.anio ?? d._x,
        color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct",
        // El total es toda la población de la región (o sus mujeres u hombres).
        personas: (d) => d.num, universo: (d) => d.den, unidad: v.sexo === "Total" ? "habitantes" : v.sexo.toLowerCase(),
      });
      return {
        figura: {
          titulo: "Población que cumple la condición, por región y año",
          subtitulo: `${v.sexo === "Total" ? "Mujeres y hombres" : v.sexo} ${UNIVERSO} · 2000 - 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada celda es el porcentaje de la población de una región que cumple la condición en un año, con el color de esa misma cifra.",
          cuerpo: heatmap(filas, {ancho: Math.min(ancho, 820), x: (d) => d.anio, y: (d) => d.region, valor: (d) => d.pct, escala: escala(), ordenX: ANIOS, ordenY: REGIONES,
            formatoCelda: (x) => pct(x), tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 10, 20, 30, 40, 50], formatoLeyenda: (x) => (x === 50 ? "50 o más" : String(x)), altoFila: 44, globo: g}),
        },
        tabla: {filas, columnas: [
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Año", valor: (d) => d.anio, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Población que cumple", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población total", valor: (d) => d.den, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="mosaico-sexo" class="toc-anchor">Mujeres y hombres en el mapa, entidad por entidad</h2>

```js
{
  // Mismo par de sexos que la brecha de la sección 1 (P.sexo): los colores
  // del signo hablan de cambio, no de sexo, así que aquí no se usan.
  const color = sexos();
  // Dominio FIJO de la rampa: el porcentaje más alto de una entidad por sexo es 71.1 %.
  const DOMINIO_SEXO = [0, 75];
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "entidad", rotulo: "Entidad destacada", inicial: "ninguna", opciones: [{valor: "ninguna", texto: "Ninguna"}, ...ENTIDADES.map((e) => ({valor: e.cve, texto: e.nombre}))]})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2020, opciones: conDato(indicador, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "mosaico-sexo", ...extrasGaleria("mosaico-sexo"), numero: 4, titulo: "Mujeres y hombres en el mapa, entidad por entidad", panel: filtros, metodo: "m-mapas", verifica: VERIFICA_MUESTRA, alto: reservar([1143, 781, 857]),
    explica: ["Cada cuadro es una entidad, acomodada como en el mapa del país, y va partido en dos: el triángulo de arriba a la izquierda tiene el color del porcentaje de mujeres que cumplen la condición y el de abajo a la derecha, el de los hombres. Los dos usan la misma escala, así que un cuadro de un solo tono quiere decir que mujeres y hombres están parejos.",
      "La pastilla de la esquina dice la brecha, el porcentaje de mujeres menos el de hombres, en puntos: si las mujeres tienen 42 % y los hombres 37 %, dice +5.0 y su punto lleva el color de las mujeres. El punto va en gris cuando la diferencia no supera el margen de error, que con pocos casos en la muestra puede ser de varios puntos."],
    dibujar: ({v, ancho}) => {
      const base = indicador.filter((r) => r.anio === v.anio);
      const valores = new Map();
      for (const e of ENTIDADES) {
        const m = base.find((r) => r.cve === e.cve && r.sexo === "Mujeres") ?? null, h = base.find((r) => r.cve === e.cve && r.sexo === "Hombres") ?? null;
        if (!m && !h) continue;
        const s = m && h ? sentido(h.pct, m.pct, {eeA: h.ee, eeB: m.ee}) : null;
        valores.set(e.cve, {cve: e.cve, entidad: e.nombre, m, h, brecha: m && h ? m.pct - h.pct : null, mayor: s === "sube" ? "Mujeres" : s === "baja" ? "Hombres" : s ? "Parejos" : null});
      }
      const fila = (d) => (d._lado === "a" ? d.m : d.h);
      const sexoDe = (d) => (d._lado === "a" ? "Mujeres" : "Hombres");
      const g = globo({
        marca: (d) => d.entidad, grupo: sexoDe, color: (d) => color(sexoDe(d)),
        valor: (d) => fila(d)?.pct ?? null, formato: "pct",
        personas: (d) => fila(d)?.num, universo: (d) => fila(d)?.den, unidad: (d) => sexoDe(d).toLowerCase(),
        precision: (d) => { const r = fila(d); return r ? {valor: r.pct, ee: r.ee, casos: r.casos} : null; },
      });
      const nombre = ENTIDADES.find((e) => e.cve === v.entidad)?.nombre;
      // La pastilla lleva siempre la brecha, mujeres menos hombres, con signo.
      const corto = (x) => puntos(x).replace(/ puntos?$/, "");
      const tabla = [...valores.values()].filter((d) => d.brecha != null).sort((p, q) => Math.abs(q.brecha) - Math.abs(p.brecha));
      const conteo = (k) => tabla.filter((d) => d.mayor === k).length;
      return {
        kpis: [
          {etiqueta: "Entidades donde el porcentaje de las mujeres es mayor", cifra: String(conteo("Mujeres")), nota: `de ${tabla.length} con dato en ${v.anio}`},
          {etiqueta: "Donde el de los hombres es mayor", cifra: String(conteo("Hombres"))},
          {etiqueta: "Parejos, dentro del margen de error", cifra: String(conteo("Parejos"))},
        ],
        figura: {
          titulo: "Mujeres y hombres que cumplen la condición, por entidad",
          subtitulo: `Población ${UNIVERSO} · las 32 entidades · ${v.anio} · mujeres arriba y hombres abajo${nombre ? ` · se destaca ${nombre}` : ""}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada cuadro es una entidad: arriba, el porcentaje de mujeres; abajo, el de hombres, y la pastilla dice quién es mayor y por cuánto.",
          cuerpo: mosaicoTriangulos(valores, {ancho: Math.min(ancho, 980), a: (d) => d.m?.pct ?? null, b: (d) => d.h?.pct ?? null, escala: rampaTema(DOMINIO_SEXO),
            nombreA: "Mujeres", nombreB: "Hombres", destacar: v.entidad,
            marca: (d) => (d.mayor ? {signo: "punto", color: d.mayor === "Parejos" ? P.gris : color(d.mayor), texto: corto(d.brecha)} : null),
            leyendaMarca: [{signo: "punto", color: color("Mujeres"), texto: "Mayor en mujeres"}, {signo: "punto", color: color("Hombres"), texto: "Mayor en hombres"}, {signo: "punto", color: P.gris, texto: "Parejos, dentro del margen de error · la cifra es mujeres menos hombres, en puntos"}],
            ordenAngosto: (p, q) => (q?.brecha ?? -1e9) - (p?.brecha ?? -1e9),
            tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 25, 50, 75], formatoLeyenda: (x) => (x === 75 ? "75 o más" : String(x)), globo: g}),
        },
        tabla: {filas: tabla, columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Mujeres", valor: (d) => d.m.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.m.ee, formato: (x) => margen(x)},
          {titulo: "Hombres", valor: (d) => d.h.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.h.ee, formato: (x) => margen(x)},
          {titulo: "Brecha", valor: (d) => d.brecha, formato: "puntos"},
          {titulo: "Mayor", valor: (d) => d.mayor, texto: true},
          {titulo: "Casos, mujeres", valor: (d) => d.m.casos, formato: "conteo"},
          {titulo: "Casos, hombres", valor: (d) => d.h.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

```js
// Formas de las secciones 5 a 9: se importan directo de su archivo.
import {barras} from "../components/formas/barras.js";
import {agrupadas} from "../components/formas/agrupadas.js";
import {ranking} from "../components/formas/ranking.js";
import {puntosSeries} from "../components/formas/puntos-series.js";
import {cifra} from "../components/formas/cifra.js";
import {pocoPrecisa} from "../components/formato.js";
import {leerTic, leerAsistenciaEdad, leerParticipacion, leerInternetIndigena, leerUsuarios, unidadSexo, textoSexo} from "../components/muestra-gB.js";

const asistenciaEdad = leerAsistenciaEdad(await FileAttachment("../data/muestra/gB_asistencia_edad.csv").csv());
const participacion = leerParticipacion(await FileAttachment("../data/muestra/gB_participacion.csv").csv());
const internetIndigena = leerInternetIndigena(await FileAttachment("../data/muestra/gB_internet_indigena.csv").csv());
const usuarios = leerUsuarios(await FileAttachment("../data/muestra/gB_usuarios.csv").csv());
const tic = leerTic(await FileAttachment("../data/muestra/gB_tic_entidad.csv").csv());

const AMBITOS = [{valor: "Total", texto: "Todo el país"}, {valor: "Urbano", texto: "Localidades urbanas"}, {valor: "Rural", texto: "Localidades rurales"}];
const textoAmbito = (a) => AMBITOS.find((x) => x.valor === a)?.texto ?? a;
const SEXOS = [{valor: "Total", texto: "Mujeres y hombres"}, "Mujeres", "Hombres"];
const incierta = (d) => pocoPrecisa({valor: d.pct, ee: d.ee, casos: d.casos});
// Dominios FIJOS de estas secciones, medidos sobre toda la muestra: todas
// son porcentajes de 0 a 100 y la asistencia de 6 a 11 años llega a 98.0 %.
const DOMINIO_PCT = [0, 100];
// La cifra con tendencia: la serie de usuarios va de 29.7 % (rural, 2015) a
// 88.2 % (urbano, 2024); el eje de las líneas va de 20 a 100 en los tres.
const DOMINIO_USUARIOS = [20, 100];
const EDADES = [...new Set([...asistenciaEdad].sort((a, b) => a.orden - b.orden).map((d) => d.edad))];
const ESCOLARIDADES = ["Primaria", "Secundaria", "Media superior", "Superior"];
const GRUPOS_INDIGENA = ["Habla lengua indígena", "Se considera indígena, no habla", "Resto de la población"];
const INDICADORES_TIC = ["Internet", "Computadora", "Teléfono celular", "Televisión de paga"];
const enMinuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
```

<h2 id="barras" class="toc-anchor">Asistencia escolar por grupo de edad</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "ambito", rotulo: "Ámbito", inicial: "Total", opciones: AMBITOS})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: SEXOS})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(asistenciaEdad, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "barras", ...extrasGaleria("barras"), numero: 5, titulo: "Asistencia escolar por grupo de edad", entrada: "Forma base de respaldo: barras verticales para grupos que tienen un orden propio.",
    panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([482, 435, 456]),
    explica: "Cada barra es un grupo de edad y su altura es la parte de ese grupo que asiste a la escuela. Si de cada 100 jóvenes de 15 a 17 años asisten 76, la barra llega a 76.0 %. Los grupos van en el orden de la edad y no por su valor. Esta forma es el respaldo de las variantes llamativas de la galería: se usa cuando ninguna cabe.",
    dibujar: ({v, ancho}) => {
      const sel = asistenciaEdad.filter((d) => d.anio === v.anio && d.ambito === v.ambito && d.sexo === v.sexo);
      const g = globo({
        grupo: (d) => `${d.edad} años`, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: `${unidadSexo(v.sexo)} de esa edad`,
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Población que asiste a la escuela, por grupo de edad",
          subtitulo: `${textoAmbito(v.ambito)} · ${textoSexo(v.sexo)} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es el porcentaje de la población de ese grupo de edad que asiste a la escuela, con la cifra escrita encima.",
          cuerpo: barras(sel, {ancho: Math.min(ancho, 900), x: (d) => d.edad, valor: (d) => d.pct, orden: EDADES, dominioY: DOMINIO_PCT, rotuloY: "Porcentaje", incierta, globo: g}),
        },
        tabla: {filas: sel, columnas: [
          {titulo: "Grupo de edad", valor: (d) => `${d.edad} años`, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Población que asiste", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población total", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="puntos-series" class="toc-anchor">Internet en el hogar según la condición indígena</h2>

```js
{
  const color = categorias(GRUPOS_INDIGENA);
  const filtros = panel({grupos: [
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(internetIndigena, "anio").sort((a, b) => b - a)})]},
    {leyenda: "En qué orden", campos: [campo({id: "orden", rotulo: "Renglones, por", inicial: GRUPOS_INDIGENA[0], opciones: GRUPOS_INDIGENA})]},
  ]});
  display(analisis({
    id: "puntos-series", ...extrasGaleria("puntos-series"), numero: 6, titulo: "Internet en el hogar según la condición indígena", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([698, 565, 546]),
    explica: "Cada renglón es una entidad y los tres símbolos son la parte de los hogares con internet en tres grupos, según la persona de referencia del hogar: si habla una lengua indígena, si se considera indígena sin hablarla, o el resto. La raya gris va del grupo más bajo al más alto. Si en una entidad los hogares hablantes tienen 31 % y el resto 74 %, la raya mide 43 puntos. El color y la forma del símbolo dicen el grupo.",
    dibujar: ({v, ancho}) => {
      const sel = internetIndigena.filter((d) => d.anio === v.anio);
      const g = globo({
        marca: (d) => d.entidad, grupo: (d) => d.grupo, color: (d) => color(d.grupo),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "hogares de ese grupo",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Hogares con internet según la condición indígena, por entidad",
          subtitulo: `Diez entidades · ${v.anio} · ordenadas por «${v.orden}»`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada símbolo es el porcentaje de hogares con internet de un grupo en la entidad, y la raya une al más bajo con el más alto.",
          cuerpo: puntosSeries(sel, {ancho, fila: (d) => d.entidad, serie: (d) => d.grupo, valor: (d) => d.pct, series: GRUPOS_INDIGENA, color, ordenPor: v.orden,
            dominioX: DOMINIO_PCT, rotuloX: "Porcentaje de hogares", incierta, corto: (n) => ENTIDADES.find((e) => e.nombre === n)?.corto ?? n, globo: g}),
        },
        tabla: {filas: [...sel].sort((a, b) => a.entidad.localeCompare(b.entidad) || a.orden - b.orden), columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Grupo", valor: (d) => d.grupo, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Hogares con internet", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Hogares", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="agrupadas" class="toc-anchor">Participación laboral por escolaridad</h2>

```js
{
  const color = sexos();
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [campo({id: "ambito", rotulo: "Ámbito", inicial: "Total", opciones: AMBITOS})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: conDato(participacion, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "agrupadas", ...extrasGaleria("agrupadas"), numero: 7, titulo: "Participación laboral por escolaridad", entrada: "Forma base de respaldo: barras agrupadas en facetas, para dos o tres series dentro de cada categoría.",
    panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([666, 481, 489]),
    explica: "Cada bloque es un nivel de escolaridad y dentro van dos barras, mujeres y hombres. La altura es la parte de ese grupo, de 25 a 64 años, que trabaja o busca trabajo. Si de cada 100 mujeres con primaria 41 trabajan o buscan trabajo, su barra llega a 41.0 %. Esta forma es respaldo: cuando la brecha es la pregunta, la galería usa el dumbbell de la sección 1.",
    dibujar: ({v, ancho}) => {
      const sel = participacion.filter((d) => d.anio === v.anio && d.ambito === v.ambito);
      const g = globo({
        marca: (d) => d.escolaridad, grupo: (d) => d.sexo, color: (d) => color(d.sexo),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: (d) => unidadSexo(d.sexo),
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Mujeres y hombres de 25 a 64 años que trabajan o buscan trabajo, por escolaridad",
          subtitulo: `${textoAmbito(v.ambito)} · ${v.anio}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es el porcentaje de mujeres o de hombres de 25 a 64 años con esa escolaridad que trabaja o busca trabajo.",
          cuerpo: agrupadas(sel, {ancho: Math.min(ancho, 980), faceta: (d) => d.escolaridad, serie: (d) => d.sexo, valor: (d) => d.pct, facetas: ESCOLARIDADES, series: ["Mujeres", "Hombres"],
            color, dominio: DOMINIO_PCT, rotulo: "Porcentaje", incierta, globo: g}),
        },
        tabla: {filas: [...sel].sort((a, b) => a.orden - b.orden), columnas: [
          {titulo: "Escolaridad", valor: (d) => d.escolaridad, texto: true},
          {titulo: "Sexo", valor: (d) => d.sexo, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Trabajan o buscan trabajo", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población de 25 a 64 años", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="cifra" class="toc-anchor">Quiénes usan internet, la cifra y su tendencia</h2>

```js
{
  const filtros = panel({grupos: [
    {leyenda: "Entre quiénes", campos: [campo({id: "sexo", rotulo: "Sexo", inicial: "Total", opciones: SEXOS})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año de la cifra", inicial: 2024, opciones: conDato(usuarios, "anio").sort((a, b) => b - a)})]},
  ]});
  display(analisis({
    id: "cifra", ...extrasGaleria("cifra"), numero: 8, titulo: "Quiénes usan internet, la cifra y su tendencia", panel: filtros, metodo: "m-cambio", verifica: VERIFICA_MUESTRA, alto: reservar([838, 356, 338]),
    explica: "Cada bloque es un ámbito: todo el país, las localidades urbanas y las rurales. La cifra grande es la parte de la población de 6 años y más que usa internet en el año elegido, y debajo va el cambio desde el año anterior. Si pasó de 81.2 % a 83.1 %, el cambio es de +1.9 puntos. La línea muestra toda la serie en la misma escala para los tres bloques, y el punto marca el año elegido. El triángulo lleva el color del sentido del cambio, y va en gris cuando el cambio no supera el margen de error.",
    dibujar: ({v, ancho}) => {
      const sel = usuarios.filter((d) => d.sexo === v.sexo);
      const tarjetas = AMBITOS.map((a) => ({nombre: a.texto, filas: sel.filter((d) => d.ambito === a.valor)}));
      const g = globo({
        marca: (d) => textoAmbito(d.ambito), grupo: (d) => d.anio, color: () => P.tonoTexto,
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: v.sexo === "Total" ? "habitantes" : unidadSexo(v.sexo),
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: "Población de 6 años y más que usa internet",
          subtitulo: `${textoSexo(v.sexo)} · cifra de ${v.anio} · serie 2015 - 2024`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · la cifra grande es el porcentaje del año elegido y la línea, toda la serie en la misma escala para los tres ámbitos.",
          cuerpo: cifra(tarjetas, {ancho, x: (d) => d.anio, valor: (d) => d.pct, ee: (d) => d.ee, elegido: v.anio, dominioY: DOMINIO_USUARIOS, sig: SIG, globo: g}),
        },
        tabla: {filas: [...sel].sort((a, b) => a.ambito.localeCompare(b.ambito) || a.anio - b.anio), columnas: [
          {titulo: "Ámbito", valor: (d) => textoAmbito(d.ambito), texto: true},
          {titulo: "Año", valor: (d) => d.anio, texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Personas que usan internet", valor: (d) => d.num, formato: "conteo"},
          {titulo: "Población de 6 años y más", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="ranking" class="toc-anchor">Hogares con cada servicio, de la entidad más alta a la más baja</h2>

```js
{
  const deIndicador = (v) => (r) => r.indicador === v.indicador && r.cve !== "00";
  const filtros = panel({grupos: [
    {leyenda: "Qué", campos: [campo({id: "indicador", rotulo: "Bien o servicio", inicial: "Internet", opciones: INDICADORES_TIC})]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Año", inicial: 2024, opciones: (v) => conDato(tic, "anio", deIndicador(v)).sort((a, b) => b - a)})]},
    {leyenda: "Dónde", campos: [campo({id: "entidad", rotulo: "Entidad destacada", inicial: "ninguna", opciones: (v) => [{valor: "ninguna", texto: "Ninguna"},
      ...tic.filter((r) => deIndicador(v)(r) && r.anio === v.anio && r.pct != null).map((r) => ({valor: r.entidad, texto: r.entidad})).sort((a, b) => a.texto.localeCompare(b.texto))]})]},
  ]});
  display(analisis({
    id: "ranking", ...extrasGaleria("ranking"), numero: 9, titulo: "Hogares con cada servicio, de la entidad más alta a la más baja", entrada: "Forma base de respaldo: barras horizontales ordenadas, para nombres largos o muchas filas.",
    panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([990, 925, 905]),
    explica: "Cada barra es una entidad y su largo es la parte de sus hogares que tiene el bien o servicio elegido. Las entidades van de la más alta a la más baja, y la raya punteada es el valor de todo el país. Si una entidad tiene 80.4 % y el país 73.8 %, su barra pasa la raya por 6.6 puntos. Al elegir una entidad, esa barra queda en el tono del libro y las demás en gris.",
    dibujar: ({v, ancho}) => {
      const todas = tic.filter((r) => deIndicador(v)(r) && r.anio === v.anio);
      const sel = todas.filter((r) => r.pct != null);
      const nac = tic.find((r) => r.cve === "00" && r.indicador === v.indicador && r.anio === v.anio);
      const sinDato = todas.filter((r) => r.pct == null).map((r) => r.entidad);
      const destacada = v.entidad === "ninguna" ? null : v.entidad;
      const servicio = enMinuscula(v.indicador);
      const g = globo({
        grupo: (d) => d.entidad, color: (d) => (destacada == null || d.entidad === destacada ? P.tonoTexto : P.tinta2),
        valor: (d) => d.pct, formato: "pct",
        personas: (d) => d.num, universo: (d) => d.den, unidad: "hogares",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      return {
        figura: {
          titulo: `Hogares con ${servicio}, por entidad`,
          subtitulo: `${v.indicador} · ${sel.length} entidades · ${v.anio}${destacada ? ` · se destaca ${destacada}` : ""}`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada barra es el porcentaje de hogares de la entidad que tiene el bien o servicio elegido, y la raya punteada es el nacional.",
          notas: [sinDato.length ? `${sinDato.join(", ")} no ${sinDato.length === 1 ? "tiene" : "tienen"} dato publicable en ${v.anio}: pocos casos en la muestra.` : null],
          cuerpo: ranking(sel, {ancho: Math.min(ancho, 980), etiqueta: (d) => d.entidad, valor: (d) => d.pct, destacar: destacada, dominioX: DOMINIO_PCT,
            referencia: nac ? {valor: nac.pct, texto: `Todo el país: ${pct(nac.pct)}`} : null, rotuloX: "Porcentaje de hogares",
            corto: (n) => ENTIDADES.find((e) => e.nombre === n)?.corto ?? n, globo: g}),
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

<h2 id="hoja-espejo" class="toc-anchor">Dos grupos, lado a lado, en cada región</h2>

```js
import {hojaEspejo} from "../components/formas/hoja-espejo.js";
// Viviendas con cada servicio, con y sin hablantes de lengua indígena, por
// entidad, región y país (scripts/muestra_atlas_b.mjs). Las claves se leen
// como texto: con `typed` se perderían los ceros de 01 a 09.
const heFilas = (await FileAttachment("../data/muestra/atlas_b_servicios.csv").csv()).map((r) => ({
  ...r, num: r.num === "" ? null : +r.num, den: +r.den, pct: r.pct === "" ? null : +r.pct, ee: r.ee === "" ? null : +r.ee, casos: +r.casos,
}));
const HE_SERVICIOS = [...new Set(heFilas.map((r) => r.servicio))];
const HE_GRUPOS = {con: "Viviendas con hablantes de lengua indígena", sin: "Viviendas sin hablantes de lengua indígena"};
const HE_ORDENES = [{valor: "a", texto: "De más a menos, con hablantes"}, {valor: "brecha", texto: "De la brecha mayor a la menor"}, {valor: "nombre", texto: "Por nombre"}];
// Una unidad por lugar, con sus dos grupos juntos.
const heUnidades = (servicio, nivel) => {
  const sel = heFilas.filter((r) => r.servicio === servicio && r.nivel === nivel);
  return [...new Set(sel.map((r) => r.clave))].map((clave) => {
    const con = sel.find((r) => r.clave === clave && r.grupo === "con"), sin = sel.find((r) => r.clave === clave && r.grupo === "sin");
    return {clave, nombre: con.nombre, con, sin};
  });
};
{
  const color = categorias(["Con hablantes", "Sin hablantes"]);
  const filtros = panel({grupos: [
    {leyenda: "Qué", campos: [campo({id: "servicio", rotulo: "Servicio de la vivienda", inicial: "Agua entubada", opciones: HE_SERVICIOS})]},
    {leyenda: "Dónde", campos: [
      campo({id: "nivel", rotulo: "Unidad", inicial: "region", opciones: [{valor: "region", texto: "Regiones"}, {valor: "entidad", texto: "Entidades"}]}),
      campo({id: "orden", rotulo: "Orden de los recuadros", inicial: "a", opciones: HE_ORDENES}),
    ]},
  ]});
  display(analisis({
    id: "hoja-espejo", ...extrasGaleria("hoja-espejo"), numero: 10, titulo: "Dos grupos, lado a lado, en cada región", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([896, 390, 416]),
    explica: [
      "Cada hoja es un lugar. La mitad de arriba es la parte de las viviendas con al menos una persona hablante de lengua indígena que tiene el servicio elegido, y la mitad de abajo, la de las viviendas sin hablantes. La cifra va escrita en la punta de cada mitad.",
      "Lo que cuenta es la altura de cada mitad, no su área: todas las hojas usan la misma escala y el contorno punteado marca el 100 %. El ancho es igual en todas, y la forma de hoja y sus vetas son de adorno: no codifican nada. Si arriba dice 82.6 % y abajo 97.0 %, la brecha es de 14.4 puntos.",
      "El primer recuadro es todo el país y no se ordena con los demás. Una mitad punteada en gris es un grupo sin dato publicable, no un cero.",
    ],
    dibujar: ({v, ancho}) => {
      const todas = heUnidades(v.servicio, v.nivel);
      const pais = heUnidades(v.servicio, "pais")[0];
      const sinDato = todas.filter((u) => u.con.pct == null || u.sin.pct == null).map((u) => u.nombre);
      const servicio = v.servicio.charAt(0).toLowerCase() + v.servicio.slice(1);
      const g = globo({
        marca: (d) => d.nombre, grupo: (d) => (d._lado === "a" ? "Con hablantes" : "Sin hablantes"),
        color: (d) => color(d._lado === "a" ? "Con hablantes" : "Sin hablantes"),
        valor: (d) => d._valor, formato: "pct",
        personas: (d) => (d._lado === "a" ? d.con : d.sin).num, universo: (d) => (d._lado === "a" ? d.con : d.sin).den,
        unidad: (d) => (d._lado === "a" ? "viviendas con hablantes" : "viviendas sin hablantes"),
        precision: (d) => { const r = d._lado === "a" ? d.con : d.sin; return {valor: r.pct, ee: r.ee, casos: r.casos}; },
      });
      return {
        figura: {
          titulo: `Viviendas con ${servicio}, con y sin hablantes de lengua indígena`,
          subtitulo: `${v.servicio} · ${v.nivel === "region" ? "cuatro regiones" : `${todas.length} entidades`} y todo el país · ${HE_ORDENES.find((o) => o.valor === v.orden).texto.toLowerCase()} · 2020`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · la altura de cada mitad es el porcentaje de viviendas con el servicio: arriba, con hablantes de lengua indígena; abajo, sin hablantes.",
          notas: [sinDato.length ? `${sinDato.join(" y ")} no ${sinDato.length === 1 ? "tiene" : "tienen"} dato publicable de viviendas con hablantes: menos de 30 casos en la muestra.` : null],
          cuerpo: hojaEspejo(todas, {ancho, nombre: (d) => d.nombre, a: (d) => d.con.pct, b: (d) => d.sin.pct, nombreA: HE_GRUPOS.con, nombreB: HE_GRUPOS.sin,
            colorA: color("Con hablantes"), colorB: color("Sin hablantes"), orden: v.orden, referencia: pais, unidad: v.nivel === "region" ? "regiones" : "entidades", globo: g}),
        },
        tabla: {filas: [pais, ...todas].flatMap((u) => [u.con, u.sin]), columnas: [
          {titulo: v.nivel === "region" ? "Región" : "Entidad", valor: (d) => d.nombre, texto: true},
          {titulo: "Grupo", valor: (d) => HE_GRUPOS[d.grupo], texto: true},
          {titulo: "Porcentaje", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: `Viviendas con ${servicio}`, valor: (d) => d.num, formato: "conteo"},
          {titulo: "Viviendas del grupo", valor: (d) => d.den, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="petalos" class="toc-anchor">En qué gasta cada hogar, alrededor de un círculo</h2>

```js
// Pétalos (págs. 46, 51, 47, 4 y 16 del «Atlante geopolitico dell'acqua»),
// excepción a R75 documentada en REGLAS P8. Mismos datos de muestra que las
// campanas de «Parte de un todo» (scripts/muestra_atlas_a.mjs); aquí la
// pregunta es otra: en qué rubros un grupo de hogares se aparta de otro.
import {petalos} from "../components/formas/petalos.js";
import {pesos as ptPesos, deCada100 as ptDeCada100} from "../components/formato.js";
const ptGasto = (await FileAttachment("../data/muestra/atlas_a_gasto.csv").csv()).map((r) => ({
  grupo: r.grupo, anio: +r.anio, rubro: r.rubro, total: +r.total, monto: r.monto === "" ? null : +r.monto, ee: r.ee === "" ? null : +r.ee, hogares: +r.hogares, casos: +r.casos,
}));
{
  const GRUPOS = ["Todos los hogares", "Con personas con discapacidad", "Con hablantes de lengua indígena"];
  const colorGrupo = categorias(GRUPOS);
  const RUBROS = [...new Set(ptGasto.map((r) => r.rubro))];
  // Escala FIJA del largo, medida sobre todos los grupos, rubros y ediciones
  // de la muestra: el gasto más alto de un rubro es $18,223 y la parte más
  // alta, 49.3 %. Los arcos rotulados son los mismos en cualquier vista.
  const MAXIMO = {pesos: 20000, parte: 50};
  const ARCOS = {pesos: [5000, 10000, 15000], parte: [15, 30, 45]};
  const CORTO = {"Alimentos, bebidas y tabaco": "Alimentos", "Vestido y calzado": "Vestido y calzado", "Vivienda y servicios": "Vivienda",
    "Artículos y servicios para la casa": "Artículos de la casa", "Cuidados de la salud": "Salud", "Transporte y comunicaciones": "Transporte",
    "Educación y esparcimiento": "Educación y ocio", "Cuidados personales": "Cuidados personales", "Transferencias de gasto": "Regalos y donativos"};
  // Pictograma de cada rubro (trazos propios de petalos.js).
  const PICTO = {"Alimentos, bebidas y tabaco": "plato", "Vestido y calzado": "camisa", "Vivienda y servicios": "casa", "Artículos y servicios para la casa": "sillon",
    "Cuidados de la salud": "cruz", "Transporte y comunicaciones": "autobus", "Educación y esparcimiento": "libro", "Cuidados personales": "frasco", "Transferencias de gasto": "regalo"};
  const texto = {"Todos los hogares": "todos los hogares", "Con personas con discapacidad": "hogares con personas con discapacidad", "Con hablantes de lengua indígena": "hogares con hablantes de lengua indígena"};
  const mayus = (t) => String(t ?? "").replace(/^./, (c) => c.toUpperCase());
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [
      campo({id: "medida", rotulo: "Medida", inicial: "parte", opciones: [{valor: "parte", texto: "Parte del gasto del hogar"}, {valor: "pesos", texto: "Pesos por hogar al trimestre"}]}),
    ]},
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(ptGasto, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Entre quiénes", campos: [
      campo({id: "grupo", rotulo: "Hogares", inicial: "Con personas con discapacidad", opciones: GRUPOS}),
      campo({id: "comparar", rotulo: "Comparar con", inicial: "Todos los hogares", opciones: (v) => [...GRUPOS.filter((x) => x !== v.grupo), {valor: "ninguno", texto: "Sin comparar"}]}),
    ]},
  ]});
  display(analisis({
    id: "petalos", ...extrasGaleria("petalos"), numero: 11, titulo: "En qué gasta cada hogar, alrededor de un círculo", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([708, 780, 761]),
    explica: [
      "Cada pétalo es un rubro de gasto. Su largo, medido desde el borde del círculo hacia afuera, es la parte del gasto del hogar que se va en ese rubro o, con la otra medida, los pesos que gasta en promedio cada hogar al trimestre. Los arcos punteados son la regla: están rotulados arriba y no cambian con los filtros. La cifra de la punta dice el valor exacto.",
      "El pétalo relleno es el primer grupo de hogares. El contorno punteado es el grupo con que se compara: si sobresale del pétalo, ese grupo dedica más a ese rubro; si queda adentro, menos. La tabla trae los dos valores con su margen de error.",
      "El ángulo no mide nada: solo reparte los rubros alrededor del círculo, de mayor a menor en el sentido de las manecillas del reloj desde arriba. El ancho del pétalo tampoco significa nada, y los dibujos del centro solo ayudan a reconocer cada rubro. Un rubro que no se pudo estimar va como un pétalo gris punteado con «Sin dato».",
    ],
    dibujar: ({v, ancho}) => {
      const series = v.comparar === "ninguno" ? [v.grupo] : [v.grupo, v.comparar];
      const enPesos = v.medida === "pesos";
      const filas = ptGasto.filter((r) => r.anio === v.anio && series.includes(r.grupo))
        .map((r) => ({...r, parte: r.monto == null ? null : 100 * r.monto / r.total, eeParte: r.ee == null ? null : 100 * r.ee / r.total}));
      const valor = (d) => (enPesos ? d.monto : d.parte);
      const g = globo({
        marca: (d) => d.rubro ?? d._categoria, grupo: (d) => (series.length > 1 ? d.grupo : null), color: (d) => (series.length > 1 ? colorGrupo(d.grupo) : P.tonoTexto),
        valor, formato: enPesos ? "pesos" : "pct", ee: (d) => (enPesos ? d.ee : d.eeParte),
        precision: (d) => ({valor: valor(d), ee: enPesos ? d.ee : d.eeParte, casos: d.casos}),
      });
      const otro = RUBROS.filter((c) => !filas.some((r) => r.rubro === c && r.grupo === series[0] && valor(r) != null));
      return {
        figura: {
          titulo: series.length > 1
            ? (enPesos ? "Gasto trimestral por hogar en cada rubro, dos grupos de hogares" : "Parte del gasto que va a cada rubro, dos grupos de hogares")
            : (enPesos ? "Gasto trimestral promedio por hogar, por rubro" : "Parte del gasto del hogar que va a cada rubro"),
          subtitulo: `${mayus(series.map((s) => texto[s]).join(" frente a "))} · ${v.anio} · ${enPesos ? "pesos de 2024 por hogar al trimestre" : "porcentaje del gasto corriente monetario"} · de mayor a menor${series.length > 1 ? " según el primer grupo" : ""}`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · el largo de cada pétalo desde el círculo es ${enPesos ? "el gasto trimestral por hogar, en pesos de 2024" : "la parte del gasto que va al rubro"}${series.length > 1 ? "; el contorno punteado, el segundo grupo" : ""}.`,
          notas: [otro.length ? `${otro.map((c) => CORTO[c] ?? c).join(" y ")}: sin estimación publicable para ${texto[series[0]]} en ${v.anio}, por pocos casos en la muestra.` : null],
          cuerpo: petalos(filas, {ancho, categoria: (d) => d.rubro, rotulo: (c) => CORTO[c] ?? c, valor, serie: (d) => d.grupo, categorias: RUBROS, series,
            color: series.length > 1 ? colorGrupo : () => P.serie, maximo: MAXIMO[v.medida], referencias: ARCOS[v.medida],
            formato: enPesos ? ptPesos : pct, formatoRef: enPesos ? ptPesos : (x) => `${x} %`, pictograma: (c) => PICTO[c],
            equivalencia: (d) => (d?.[enPesos ? "monto" : "parte"] == null ? null : enPesos ? `≈ ${ptPesos(d.monto / 3)} al mes` : `≈ ${ptDeCada100(d.parte)} pesos`),
            rotuloLargo: enPesos ? "pesos por hogar al trimestre" : "parte del gasto del hogar", globo: g}),
        },
        tabla: {filas: [...filas].sort((a, b) => RUBROS.indexOf(a.rubro) - RUBROS.indexOf(b.rubro) || series.indexOf(a.grupo) - series.indexOf(b.grupo)), columnas: [
          {titulo: "Rubro", valor: (d) => d.rubro, texto: true},
          {titulo: "Hogares", valor: (d) => d.grupo, texto: true},
          {titulo: "Parte del gasto", valor: (d) => d.parte, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.eeParte, formato: (x) => margen(x)},
          {titulo: "Pesos por hogar al trimestre", valor: (d) => d.monto, formato: "pesos"},
          {titulo: "Margen en pesos (95 %)", valor: (d) => d.ee, formato: (x) => (x == null ? "" : `± ${ptPesos(1.96 * x)}`)},
          {titulo: "Hogares en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="flores" class="toc-anchor">Cada entidad, una flor: lenguas, hablantes y marginación</h2>

```js
// Flor paramétrica: técnica de Shirley Wu, «Film Flowers» (Data Sketches,
// julio de 2016). Datos de muestra de scripts/muestra_autores_l.mjs; los
// hablantes y la población salen de atlas_c_entidades.csv (también de muestra).
import {florParametrica} from "../components/formas/flor-parametrica.js";
import {cambioRelativo as fpRelativo, entero as fpEntero} from "../components/formato.js";
const fpNum = (x) => (x === "" || x == null ? null : +x);
const fpFilas = (await FileAttachment("../data/muestra/autores_l_flores.csv").csv()).map((r) => ({
  ...r, lenguas: +r.lenguas, oto_mangue: +r.oto_mangue, maya: +r.maya, yuto_nahua: +r.yuto_nahua, otras: +r.otras,
  hablantes: fpNum(r.hablantes), poblacion: +r.poblacion, pct: fpNum(r.pct), ee: fpNum(r.ee), casos: fpNum(r.casos),
  hablantes_2010: fpNum(r.hablantes_2010), poblacion_2010: fpNum(r.poblacion_2010),
})).map((r) => ({...r, cambio: r.hablantes == null || r.hablantes_2010 == null ? null : (100 * (r.hablantes - r.hablantes_2010)) / r.hablantes_2010}));
{
  // Significado del color de la hoja en esta sección.
  const SIGH = significado({baja: "perdió hablantes", sube: "ganó hablantes", gris: "casi sin cambio (menos de 1 %)"});
  const signo = (d) => (d.cambio == null ? null : Math.abs(d.cambio) < 1 ? "igual" : d.cambio < 0 ? "baja" : "sube");
  const NIVELES = ["Bajo", "Medio", "Alto", "Muy alto"];
  const FAMILIAS = ["Oto-mangue", "Maya", "Yuto-nahua"];
  const MANCHAS = [...FAMILIAS, "Otras familias"];
  const colorFamilia = categorias(FAMILIAS);
  const presentes = (d) => [d.oto_mangue && "Oto-mangue", d.maya && "Maya", d.yuto_nahua && "Yuto-nahua", d.otras && "Otras familias"].filter(Boolean);
  // Dominio FIJO del tamaño, medido sobre toda la muestra: el porcentaje más
  // alto de una entidad es 28.2 % (Chiapas).
  const DOMINIO = 30;
  const ORDENES = [
    {valor: "pct", texto: "De más a menos hablantes (%)"},
    {valor: "lenguas", texto: "De más a menos lenguas"},
    {valor: "marginacion", texto: "De mayor a menor marginación"},
  ];
  const ordenar = {
    pct: (a, b) => (b.pct ?? -1) - (a.pct ?? -1),
    lenguas: (a, b) => b.lenguas - a.lenguas || (b.pct ?? -1) - (a.pct ?? -1),
    marginacion: (a, b) => NIVELES.indexOf(b.marginacion) - NIVELES.indexOf(a.marginacion) || (b.pct ?? -1) - (a.pct ?? -1),
  };
  const filtros = panel({grupos: [
    {leyenda: "Dónde", campos: [
      campo({id: "region", rotulo: "Región", inicial: "todas", opciones: opcionesRegion}),
      campo({id: "orden", rotulo: "Orden de las flores", inicial: "pct", opciones: ORDENES}),
    ]},
  ]});
  display(analisis({
    id: "flores", ...extrasGaleria("flores"), numero: 12, titulo: "Cada entidad, una flor: lenguas, hablantes y marginación", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([2413, 1513, 954]),
    explica: [
      "Cada flor es una entidad y junta cinco datos. Los pétalos se cuentan: cada uno es una lengua indígena con al menos 1,000 hablantes en la entidad. El tamaño de la flor es el porcentaje de habitantes de 3 años y más que hablan una lengua indígena: el área crece al mismo paso que el porcentaje (el largo del pétalo, con su raíz cuadrada) y la escala es la misma en todas las flores y con cualquier filtro. Debajo de cada flor van escritos el porcentaje y el número de lenguas.",
      "La forma del pétalo es el grado de marginación de la entidad, en cuatro niveles: pétalo redondo es bajo, con una punta es medio, con dos es alto y con tres es muy alto. Las manchas de color detrás dicen de qué familias lingüísticas son esas lenguas; cada familia cae siempre del mismo lado de la flor y el gris junta a todas las demás familias. Las manchas no miden cuántas lenguas hay de cada familia: eso está en la tabla.",
      `La hoja del tallo es el cambio en el número de hablantes de 2010 a 2020: en ${NOMBRE_COLOR.sube} si ganó, en ${NOMBRE_COLOR.baja} si perdió y en gris si se movió menos de 1 %. Una hoja punteada es una entidad sin dato publicable en 2010, no una entidad sin cambio. El tamaño de una flor no se lee con precisión; para comparar dos entidades, la cifra escrita, el globo y la tabla.`,
    ],
    dibujar: ({v, ancho}) => {
      const filas = fpFilas.filter(deRegion(v)).sort(ordenar[v.orden]);
      const g = globo({
        marca: (d) => d.entidad, grupo: "Hablantes de lengua indígena", color: P.tonoTexto,
        valor: (d) => d.pct, formato: "pct", ee: (d) => d.ee,
        personas: (d) => d.hablantes, universo: (d) => d.poblacion, unidad: "habitantes",
        precision: (d) => ({valor: d.pct, ee: d.ee, casos: d.casos}),
      });
      const gh = globo({
        marca: (d) => d.entidad, grupo: "Cambio en hablantes, 2010 a 2020", color: (d) => (signo(d) ? SIGH.color(signo(d)) : P.gris),
        valor: (d) => d.cambio, formato: "relativo", ee: false,
      });
      const lugar = v.region === "todas" ? "Todo el país" : `Región ${v.region}`;
      const sinDato = filas.filter((d) => d.cambio == null).map((d) => d.entidad);
      return {
        figura: {
          titulo: "Lenguas, hablantes, marginación y cambio de cada entidad",
          subtitulo: `${lugar} · ${filas.length} entidades · ${ORDENES.find((o) => o.valor === v.orden).texto.toLowerCase()} · 2020, con el cambio desde 2010`,
          sello: MUESTRA,
          pie: "Datos de muestra de la Plantilla · cada flor es una entidad: pétalos, lenguas con 1,000 hablantes o más; tamaño, porcentaje de hablantes; forma, marginación; manchas, familias; hoja, cambio desde 2010.",
          notas: [sinDato.length ? `${sinDato.join(" y ")}: sin dato publicable de hablantes en 2010, así que su hoja va punteada.` : null],
          cuerpo: florParametrica(filas, {ancho, nombre: (d) => d.entidad, unidad: "entidades",
            tamano: {valor: (d) => d.pct, dominio: DOMINIO, texto: pct, referencias: [1, 10, 25], textoReferencia: (x) => `${x} %`},
            petalos: (d) => d.lenguas, forma: (d) => NIVELES.indexOf(d.marginacion), niveles: NIVELES,
            manchas: presentes, categoriasMancha: MANCHAS, colorMancha: colorFamilia,
            hoja: signo, textoHoja: {sube: "Ganó hablantes", baja: "Perdió hablantes", igual: "Casi sin cambio", sinDato: "Sin dato de 2010"},
            rotuloPetalos: (n) => `${n} ${n === 1 ? "lengua" : "lenguas"}`,
            leyendas: {petalos: "Pétalos: lenguas con 1,000 hablantes o más", forma: "Forma del pétalo: grado de marginación", tamano: "Tamaño: porcentaje de hablantes", manchas: "Manchas: familias de esas lenguas", hoja: "Hoja: hablantes de 2010 a 2020"},
            globo: g, globoHoja: gh}),
        },
        tabla: {filas, columnas: [
          {titulo: "Entidad", valor: (d) => d.entidad, texto: true},
          {titulo: "Región", valor: (d) => d.region, texto: true},
          {titulo: "Hablantes (%)", valor: (d) => d.pct, formato: "pct"},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Hablantes 2020", valor: (d) => d.hablantes, formato: "conteo"},
          {titulo: "Habitantes", valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: "Lenguas con 1,000 o más", valor: (d) => d.lenguas, formato: "conteo"},
          {titulo: "Oto-mangue", valor: (d) => d.oto_mangue, formato: "conteo"},
          {titulo: "Maya", valor: (d) => d.maya, formato: "conteo"},
          {titulo: "Yuto-nahua", valor: (d) => d.yuto_nahua, formato: "conteo"},
          {titulo: "Otras familias", valor: (d) => d.otras, formato: "conteo"},
          {titulo: "Marginación", valor: (d) => d.marginacion, texto: true},
          {titulo: "Hablantes 2010", valor: (d) => d.hablantes_2010, formato: "conteo"},
          {titulo: "Cambio 2010 a 2020", valor: (d) => d.cambio, formato: (x) => (x == null ? "Sin dato" : fpRelativo(x))},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="frondas" class="toc-anchor">En qué se van las horas de la semana, fronda por fronda</h2>

```js
// Frondas: técnica de Federica Fragapane, «Map of Tourism and Costs» (La
// Lettura, 2018). Datos de muestra con la forma de la ENUT
// (scripts/muestra_autores_l.mjs).
import {frondas} from "../components/formas/frondas.js";
import {numero as fdNumero, horas as fdHoras} from "../components/formato.js";
const fdFilas = (await FileAttachment("../data/muestra/autores_l_tiempo.csv").csv()).map((r) => ({
  anio: +r.anio, sexo: r.sexo, condicion: r.condicion, actividad: r.actividad, horas: r.horas === "" ? null : +r.horas, ee: r.ee === "" ? null : +r.ee, casos: +r.casos, poblacion: +r.poblacion,
}));
{
  const ACTIVIDADES = ["Trabajo pagado", "Trabajo doméstico", "Cuidados", "Estudio", "Convivencia y ocio", "Traslados"];
  const CORTO = {"Trabajo pagado": "Pagado", "Trabajo doméstico": "Doméstico", "Cuidados": "Cuidados", "Estudio": "Estudio", "Convivencia y ocio": "Ocio", "Traslados": "Traslados"};
  const CARGA = ["Trabajo pagado", "Trabajo doméstico", "Cuidados"];
  const colorSexo = sexos();
  // Dominios FIJOS, medidos sobre las tres ediciones: la actividad con más
  // horas llega a 35.3 y la carga total de trabajo, a 55.4.
  const DOMINIO = 40, DOMINIO_TOTAL = 60;
  const GRUPOS = [
    {valor: "ambos", texto: "Con y sin discapacidad"},
    {valor: "Con discapacidad", texto: "Con discapacidad"},
    {valor: "Sin discapacidad", texto: "Sin discapacidad"},
  ];
  // Los cuatro grupos de una edición, con su carga total y su lugar entre
  // los cuatro (el lugar no cambia con el filtro de grupo).
  const gruposDe = (anio) => {
    const lista = ["Mujeres", "Hombres"].flatMap((sexo) => ["Con discapacidad", "Sin discapacidad"].map((condicion) => {
      const filas = new Map(fdFilas.filter((r) => r.anio === anio && r.sexo === sexo && r.condicion === condicion).map((r) => [r.actividad, r]));
      const partes = CARGA.map((a) => filas.get(a)?.horas);
      return {nombre: `${sexo} ${condicion.toLowerCase()}`, sexo, condicion, color: colorSexo(sexo), filas,
        total: partes.some((x) => x == null) ? null : partes.reduce((a, b) => a + b, 0), poblacion: filas.get(ACTIVIDADES[0])?.poblacion ?? null};
    }));
    [...lista].sort((a, b) => (b.total ?? -1) - (a.total ?? -1)).forEach((gr, k) => { gr.rango = gr.total == null ? null : k + 1; });
    return lista.sort((a, b) => (a.rango ?? 99) - (b.rango ?? 99));
  };
  const filtros = panel({grupos: [
    {leyenda: "Cuándo", campos: [campo({id: "anio", rotulo: "Edición", inicial: 2024, opciones: conDato(fdFilas, "anio").sort((a, b) => b - a)})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "grupo", rotulo: "Grupo", inicial: "ambos", opciones: GRUPOS})]},
  ]});
  display(analisis({
    id: "frondas", ...extrasGaleria("frondas"), numero: 13, titulo: "En qué se van las horas de la semana, fronda por fronda", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([963, 1092, 591]),
    explica: [
      "Cada abanico es un grupo de personas de 12 años y más. Sus seis frondas son seis actividades, siempre en el mismo lugar: de izquierda a derecha, trabajo pagado, trabajo doméstico, cuidados, estudio, convivencia y ocio, y traslados. El largo de cada fronda, desde el centro, son las horas promedio a la semana que el grupo dedica a esa actividad; los arcos punteados marcan 10, 20, 30 y 40 horas y no cambian con los filtros, y la cifra de la punta dice el valor exacto.",
      "El promedio cuenta a todas las personas del grupo, también a quienes no hicieron la actividad, así que las horas se pueden sumar. Bajo cada abanico, el círculo es la carga total de trabajo (pagado, doméstico y cuidados): su área crece con las horas y la cifra va adentro. El tallo punteado es el lugar del grupo entre los cuatro grupos del país en esa carga: el más alto es el primero. El lugar no cambia si se muestran solo dos grupos.",
      "El ángulo de las frondas no mide nada y las hojitas a los lados del nervio son de adorno. Si dos grupos tienen valores cercanos, la tabla trae las horas con su margen de error.",
    ],
    dibujar: ({v, ancho}) => {
      const todos = gruposDe(v.anio);
      const grupos = v.grupo === "ambos" ? todos : todos.filter((gr) => gr.condicion === v.grupo);
      const g = globo({
        marca: (d) => d._categoria, grupo: (d) => d._grupo, color: (d) => d._color,
        // Formato como función: el margen sale «± 0.3» (en horas, como la
        // cifra); con "horas" globo.js escribe «± 0.3 horas», que R125 no admite.
        valor: (d) => d.horas, formato: (x) => fdHoras(x), ee: (d) => d.ee,
        precision: (d) => ({valor: d.horas, ee: d.ee, casos: d.casos}),
      });
      const gt = globo({marca: "Carga total de trabajo", grupo: (d) => d.nombre, color: (d) => d.color, valor: (d) => d.total, formato: (x) => fdHoras(x), ee: false});
      return {
        figura: {
          titulo: "Horas a la semana en seis actividades, por sexo y condición de discapacidad",
          subtitulo: `${GRUPOS.find((o) => o.valor === v.grupo).texto} · ${v.anio} · horas promedio a la semana por persona de 12 años y más`,
          sello: MUESTRA,
          pie: "Datos de muestra con la forma de la ENUT · el largo de cada fronda son las horas a la semana en una actividad; el círculo, la carga total de trabajo; el tallo, su lugar.",
          cuerpo: frondas(grupos, {ancho, categorias: ACTIVIDADES, rotulo: (c) => CORTO[c], valor: (d) => d.horas, dominio: DOMINIO, referencias: [10, 20, 30, 40],
            formato: (x) => fdNumero(x, 1), formatoRef: (x) => (x === 40 ? "40 h" : String(x)),
            total: {dominio: DOMINIO_TOTAL, texto: (x) => `${fdNumero(x, 1)} h`}, nRango: 4, textoRango: (r, n) => `${r}.º de ${n} en carga total`,
            leyendas: {largo: "horas promedio a la semana en la actividad; arcos cada 10 horas", tallo: "lugar en carga total de trabajo; el primero, el más alto", circulo: "horas de carga total de trabajo (pagado, doméstico y cuidados)"},
            claves: [{texto: "Mujeres", color: colorSexo("Mujeres")}, {texto: "Hombres", color: colorSexo("Hombres")}],
            globo: g, globoTotal: gt, unidad: "grupos"}),
        },
        tabla: {filas: grupos.flatMap((gr) => ACTIVIDADES.map((a) => ({...(gr.filas.get(a) ?? {actividad: a}), _grupo: gr.nombre}))), columnas: [
          {titulo: "Grupo", valor: (d) => d._grupo, texto: true},
          {titulo: "Actividad", valor: (d) => d.actividad, texto: true},
          {titulo: "Horas a la semana", valor: (d) => d.horas, formato: (x) => (x == null ? "Sin dato" : fdNumero(x, 1))},
          {titulo: "Margen (95 %)", valor: (d) => d.ee, formato: (x) => margen(x)},
          {titulo: "Personas del grupo", valor: (d) => d.poblacion, formato: "conteo"},
          {titulo: "Casos en la muestra", valor: (d) => d.casos, formato: "conteo"},
        ]},
      };
    },
  }));
}
```

---

<h2 id="espiral-lenguas" class="toc-anchor">De la lengua con más hablantes a la que tiene menos, en espiral</h2>

```js
// Espiral de ranking: técnica de Federica Fragapane, «Visual analysis of
// Fabrizio De André's vocabulary» (La Lettura, 2017). Mismos datos de
// muestra que la escala con nombre (scripts/muestra_atlas_b.mjs).
import {espiralRanking} from "../components/formas/espiral-ranking.js";
import {entero as erEntero} from "../components/formato.js";
const erFilas = (await FileAttachment("../data/muestra/atlas_b_lenguas.csv").csv()).map((r) => ({
  region: r.region, lengua: r.lengua, familia: r.familia, hablantes: +r.hablantes, localidades: +r.localidades, ninos: +r.ninos, mayores: +r.mayores,
}));
{
  const MEDIDAS = [
    {valor: "hablantes", texto: "Hablantes", unidad: "hablantes", universo: "hablantes"},
    {valor: "ninos", texto: "Hablantes de 3 a 14 años", unidad: "hablantes de 3 a 14 años", universo: "hablantes de esa edad"},
    {valor: "mayores", texto: "Hablantes de 60 años o más", unidad: "hablantes de 60 años o más", universo: "hablantes de esa edad"},
    {valor: "localidades", texto: "Localidades donde se habla", unidad: "localidades", universo: "localidades"},
  ];
  // Dominios FIJOS, medidos sobre el país y las regiones: el valor más alto
  // es 1,649,570 hablantes, 298,310 de 3 a 14 años, 264,819 de 60 o más y
  // 15,537 localidades.
  const DOMINIO = {hablantes: 1700000, ninos: 300000, mayores: 300000, localidades: 16000};
  const ANILLOS = {hablantes: [10000, 100000, 500000, 1000000, 1500000], ninos: [1000, 10000, 50000, 100000, 200000, 300000],
    mayores: [1000, 10000, 50000, 100000, 200000, 300000], localidades: [100, 1000, 5000, 10000, 15000]};
  const corto = (x) => (x >= 1e6 ? `${x / 1e6} ${x === 1e6 ? "millón" : "millones"}` : x >= 1000 ? `${x / 1000} mil` : String(x));
  const FAMILIAS = [{valor: "todas", texto: "Ninguna"}, "Maya", "Oto-mangue", "Yuto-nahua", "Mixe-zoque", {valor: "otras", texto: "Las demás familias"}];
  const PRINCIPALES = ["Maya", "Oto-mangue", "Yuto-nahua", "Mixe-zoque"];
  const filtros = panel({grupos: [
    {leyenda: "Qué se mide", campos: [campo({id: "medida", rotulo: "Largo del rayo", inicial: "hablantes", opciones: MEDIDAS.map(({valor, texto}) => ({valor, texto}))})]},
    {leyenda: "Entre quiénes", campos: [campo({id: "familia", rotulo: "Familia resaltada", inicial: "todas", opciones: FAMILIAS})]},
  ]});
  display(analisis({
    id: "espiral-lenguas", ...extrasGaleria("espiral-lenguas"), numero: 14, titulo: "De la lengua con más hablantes a la que tiene menos, en espiral", panel: filtros, metodo: "m-indicador", verifica: VERIFICA_MUESTRA, alto: reservar([1677, 1354, 1005]),
    explica: [
      "Cada rayo es una de las 68 lenguas indígenas. El ángulo solo ordena: la lengua con más hablantes va arriba y las demás siguen en el sentido de las manecillas del reloj, de más a menos. El largo del rayo es el número de hablantes (o la medida que se elija), y la línea que une las puntas forma la espiral: si baja rápido, unas cuantas lenguas concentran a casi todos los hablantes.",
      "El largo crece con la raíz cuadrada del valor, para que las lenguas con pocos hablantes no desaparezcan junto al centro: un rayo dos veces más largo es cuatro veces más hablantes. Los anillos punteados, rotulados en el hueco de arriba, son la regla y no cambian con los filtros. Las diez primeras llevan la cifra escrita junto al nombre; las demás, en el globo y en la tabla.",
      "A la derecha (o abajo, en pantallas angostas), cada región con sus diez lenguas principales, con la misma escala, el lugar escrito en la orilla y la lista con la cifra. Un rombo doble marca a la lengua que es la primera en alguna región y uno simple a las que son segundas o terceras; en la espiral, el rombo dice que la lengua encabeza al menos una región.",
    ],
    dibujar: ({v, ancho}) => {
      const med = MEDIDAS.find((m) => m.valor === v.medida);
      const valor = (d) => d[v.medida];
      const pais = erFilas.filter((r) => r.region === "Todo el país");
      const totalPais = pais.reduce((a, r) => a + valor(r), 0);
      const subgrupos = REGIONES.map((nombre) => {
        const filas = erFilas.filter((r) => r.region === nombre).sort((a, b) => valor(b) - valor(a));
        return {nombre, filas, total: filas.reduce((a, r) => a + valor(r), 0)};
      });
      // Mejor lugar de cada lengua en alguna región: 1 → rombo doble; 2 o 3 → simple.
      const mejor = new Map();
      for (const sg of subgrupos) sg.filas.slice(0, 3).forEach((r, k) => { if (!mejor.has(r.lengua) || mejor.get(r.lengua).k > k) mejor.set(r.lengua, {k, region: sg.nombre}); });
      const enTop = (lengua) => subgrupos.filter((sg) => sg.filas.slice(0, 3).some((r) => r.lengua === lengua)).map((sg) => sg.nombre);
      const tipo = (d) => (!mejor.has(d.lengua) ? 0 : mejor.get(d.lengua).k === 0 ? 2 : 1);
      const resalte = v.familia === "todas" ? null : v.familia === "otras" ? (d) => !PRINCIPALES.includes(d.familia) : (d) => d.familia === v.familia;
      const esConteo = v.medida === "localidades";
      const totalDe = (d) => (d._subgrupo ? subgrupos.find((s) => s.nombre === d._subgrupo).total : totalPais);
      const opcionesGlobo = {
        marca: (d) => d.lengua, grupo: (d) => (d._subgrupo ? `${d._rango}.º en ${d._subgrupo}` : `${d._rango}.º en el país`), color: P.tonoTexto,
        valor: (d) => (esConteo ? valor(d) : (100 * valor(d)) / totalDe(d)), formato: esConteo ? (x) => `${erEntero(x)} localidades` : "pct",
        personas: esConteo ? null : (d) => valor(d), universo: (d) => totalDe(d), unidad: med.universo,
      };
      const g = globo(opcionesGlobo), gs = globo(opcionesGlobo);
      const familiaTexto = v.familia === "todas" ? "sin familia resaltada" : v.familia === "otras" ? "resaltadas las familias fuera de las cuatro principales" : `resaltada la familia ${v.familia}`;
      const ranking = [...pais].sort((a, b) => valor(b) - valor(a));
      return {
        figura: {
          titulo: `${med.texto} de cada lengua indígena, de la primera a la última`,
          subtitulo: `${med.texto} · todo el país y sus cuatro regiones · ${familiaTexto} · 2020`,
          sello: MUESTRA,
          pie: `Datos de muestra de la Plantilla · cada rayo es una lengua, ordenadas de más a menos; su largo, con raíz cuadrada, son ${med.unidad}; a un lado, las diez primeras de cada región.`,
          cuerpo: espiralRanking(pais, {ancho, nombre: (d) => d.lengua, valor, dominio: DOMINIO[v.medida], raiz: true,
            anillos: ANILLOS[v.medida], textoAnillo: corto, unidadAnillo: med.unidad, formato: erEntero, cifras: 10,
            rombo: tipo, textoRombo: {doble: "Primera en alguna región", simple: "Segunda o tercera en alguna región"},
            resalte, textoResalte: {si: v.familia === "otras" ? "Las demás familias" : `Familia ${v.familia}`, no: "Otras lenguas"},
            subgrupos, leyendas: {largo: `Largo del rayo: ${med.unidad} (con raíz cuadrada; anillos rotulados arriba)`, nombreLargo: med.unidad,
              angulo: "El ángulo solo ordena: la primera arriba y las demás en el sentido de las manecillas del reloj"},
            globo: g, globoSub: gs, unidad: "lenguas"}),
        },
        tabla: {filas: ranking.map((d, k) => ({...d, _rango: k + 1})), columnas: [
          {titulo: "Lugar", valor: (d) => d._rango, formato: "conteo"},
          {titulo: "Lengua", valor: (d) => d.lengua, texto: true},
          {titulo: "Familia", valor: (d) => d.familia, texto: true},
          {titulo: med.texto, valor: (d) => valor(d), formato: "conteo"},
          ...(esConteo ? [] : [{titulo: "Parte del total del país", valor: (d) => (100 * valor(d)) / totalPais, formato: "pct"}]),
          {titulo: "Entre las tres primeras en", valor: (d) => enTop(d.lengua).join(", "), texto: true},
        ]},
      };
    },
  }));
}
```
