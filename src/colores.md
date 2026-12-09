---
title: Muestra de colores
toc: false
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Plantilla</span>
  <h1>Muestra de <span class="clave">colores</span></h1>
  <p class="capitulo-entradilla">Propuestas de paleta para los libros de datos, puestas sobre las mismas seis gráficas de muestra y medidas con el validador de daltonismo y contraste en claro y en oscuro. El tono del libro se elige comparando aquí.</p>
</header>

<link rel="stylesheet" href="./colores.css">

```js
// El módulo de propuestas va PRIMERO: se suscribe al cambio de tema antes que
// nadie, para escribir su paleta antes de que se vuelvan a pintar las figuras.
import {PROPUESTAS, POR_ID, aplicarPropuesta, asegurar, vigente} from "./components/paletas-propuestas.js";
import {html} from "npm:htl";
import {P, MODO, CLARO, OSCURO, rampaTema, rampaCambio, categorias, significado, sentido, alCambiarModo, porTramos, CLAVE_PALETA, paletaEnUso, NOMBRE_COLOR} from "./components/paleta.js";
import {figura} from "./components/seccion.js";
import {globo} from "./components/globo.js";
import {barras, dumbbell, barrasApiladas, heatmap, pendiente, coropleta, leyendaItems} from "./components/formas/index.js";
import {conLeyenda} from "./components/formas/comun.js";
import {pct} from "./components/formato.js";
import {REGIONES, ENTIDADES, nombreEntidad} from "./components/geografia.js";
import {MUESTRA} from "./components/libro.js";
import {leerIndicador, leerComposicion, tasa, UNIVERSO} from "./components/muestra.js";

const indicador = leerIndicador(await FileAttachment("data/muestra/indicador.csv").csv());
const composicion = leerComposicion(await FileAttachment("data/muestra/composicion.csv").csv());
const geo = await FileAttachment("data/muestra/entidades.geojson").json();
// Resultado del validador, calculado en el build (data/paletas-propuestas.json.js).
const VALIDADOR = await FileAttachment("data/paletas-propuestas.json").json();
```

```js
// ----------------------------------------------------------- constantes
// Mismos dominios fijos que la galería de mapas: nivel de 0 a 80 % y cambio
// de −35 a +35 puntos (medidos sobre toda la muestra).
const DOMINIO_NIVEL = [0, 80];
const LIMITE_CAMBIO = 35;
const ANIO = 2020, DESDE = 2000;
const CATEGORIAS = ["Categoría A", "Categoría B", "Categoría C", "Otras"];
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
const VEREDICTO = {pasa: "Pasa", aviso: "Pasa con avisos", falla: "No pasa"};
const ESTADO = {pasa: "Pasa", aviso: "Aviso", falla: "Falla"};
const resultados = new Map(VALIDADOR.propuestas.map((r) => [r.id, r]));
// Texto visible sin comillas angulares: los títulos del validador las traen.
// Tampoco lleva punto y coma: se parte en dos oraciones.
const limpio = (t) => String(t).replace(/[«»]/g, "").replace(/;\s*(\S)/g, (_, c) => `. ${c.toUpperCase()}`);

// Las dos filas del selector salen del resultado REAL del validador: pasa la
// propuesta sin ninguna comprobación obligatoria en «falla» en ninguno de los
// dos temas (los avisos de diseño no la sacan de la fila).
const pasaTodo = (id) => {
  const r = resultados.get(id);
  return r.claro.resultado !== "falla" && r.oscuro.resultado !== "falla";
};
const FILAS = [
  {id: "cm-fila-pasan", titulo: "Pasan el validador", propuestas: PROPUESTAS.filter((p) => pasaTodo(p.id))},
  {id: "cm-fila-alternativas", titulo: "Alternativas", propuestas: PROPUESTAS.filter((p) => !pasaTodo(p.id))},
];

// Datos de las seis figuras, calculados una vez.
const total = indicador.filter((r) => r.sexo === "Total");
const anios = [...new Set(indicador.map((r) => r.anio))].sort((a, b) => a - b);
const porRegion = REGIONES.map((region) => ({region, ...tasa(total.filter((r) => r.anio === ANIO && r.region === region))}));
const regionAnio = REGIONES.flatMap((region) => anios.map((anio) => ({region, anio, ...tasa(total.filter((r) => r.anio === anio && r.region === region))})));
const reparto = composicion.filter((r) => r.region === "Nacional");
const fila = (cve, anio) => total.find((r) => r.cve === cve && r.anio === anio);
const deRegion = (region) => ENTIDADES.filter((e) => total.some((r) => r.cve === e.cve && r.region === region));
// Serie y comparación: cinco entidades del Centro (las de mayor población en
// 2020, para que la figura mida lo mismo que las barras de al lado), 2000 en
// el gris de comparación y 2020 en la serie.
const centro = deRegion("Centro").map((e) => ({entidad: e.nombre, a: fila(e.cve, DESDE), b: fila(e.cve, ANIO)})).filter((d) => d.a && d.b)
  .sort((x, y) => y.b.den - x.b.den).slice(0, 5);
// Signo: entidades del Sur-Sureste, que en la muestra tienen los tres sentidos.
const sur = deRegion("Sur-Sureste").flatMap((e) => {
  const a = fila(e.cve, DESDE), b = fila(e.cve, ANIO);
  if (!a || !b) return [];
  const s = sentido(a.pct, b.pct, {eeA: a.ee, eeB: b.ee});
  return [{...a, entidad: e.nombre, s}, {...b, entidad: e.nombre, s}];
});
const cambio = new Map(ENTIDADES.map((e) => {
  const a = fila(e.cve, DESDE), b = fila(e.cve, ANIO);
  return a && b ? [e.cve, {cve: e.cve, entidad: e.nombre, a, b, cambio: b.pct - a.pct, s: sentido(a.pct, b.pct, {eeA: a.ee, eeB: b.ee})}] : null;
}).filter(Boolean));

// Paleta que usa el libro en este navegador: la guardada con «Usar esta
// paleta en el libro» o, sin ella, la predeterminada (LIBRO.tono, que es la
// propuesta recomendada). Un id guardado que ya no existe se borra.
const PREDETERMINADA = PROPUESTAS.find((p) => p.recomendada) ?? PROPUESTAS[0];
const guardadaAlCargar = paletaEnUso();
if (guardadaAlCargar && !POR_ID.has(guardadaAlCargar)) { try { localStorage.removeItem(CLAVE_PALETA); } catch {} }

// Propuesta inicial: la de la dirección (?propuesta=b), la que usa el libro o la recomendada.
const inicial = new URLSearchParams(location.search).get("propuesta");
const estado = {
  elegida: POR_ID.has(inicial) ? inicial : POR_ID.has(guardadaAlCargar) ? guardadaAlCargar : PREDETERMINADA.id,
  enUso: POR_ID.has(guardadaAlCargar) ? guardadaAlCargar : null,
};
aplicarPropuesta(estado.elegida);
```

```js
// --------------------------------------------------------------- piezas
// La página compara los dos temas de cada propuesta: el único lugar donde
// elige el del tema vigente es este ayudante.
const segunTema = (claro, oscuro) => (MODO.oscuro ? oscuro : claro);
const colores = (p) => segunTema(p.claro, p.oscuro);
const tira = (hex) => html`<span class="cm-tira" aria-hidden="true">${hex.map((h) => html`<span style=${{background: h}}></span>`)}</span>`;
const puntitos = (hex) => html`<span class="cm-puntos" aria-hidden="true">${hex.map((h) => html`<span style=${{background: h}}></span>`)}</span>`;
const celdas = (items, {nueve = false} = {}) => html`<ul class=${nueve ? "cm-celdas cm-nueve" : "cm-celdas"} style=${{"--n": items.length}}>${items.map(({hex, papel}) => html`<li>
  <span class="cm-celda" style=${{background: hex}} aria-hidden="true"></span>
  <span class="cm-papel">${papel ?? ""}</span>
  <span class="cm-hex">${hex}</span>
</li>`)}</ul>`;
const rol = (titulo, contenido, uso, {ancho = false, nota = null} = {}) => html`<div class=${ancho ? "cm-rol cm-rol-ancho" : "cm-rol"}>
  <h3 class="cm-rol-titulo">${titulo}</h3>${contenido}<p class="cm-rol-uso">${uso}</p>${nota ? html`<p class="cm-rol-nota">${nota}</p>` : ""}
</div>`;
const mismo = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
const iguales = (a, b) => a.length === b.length && a.every((x, i) => mismo(x, b[i]));

// --------------------------------------------------------- selector
// Dos filas de píldoras. Cada una lleva su letra, su nombre corto y una tira
// con la serie, el trío y cinco puntos de la rampa del tema vigente.
const pildoras = new Map();
function pildora(p) {
  const b = html`<button type="button" class="cm-pildora" aria-pressed=${String(p.id === estado.elegida)}>
    <span class="cm-pildora-nombre"><span class="cm-letra">${p.letra}</span> ${p.corto}${p.recomendada ? html`<span class="cm-pildora-marca"> · recomendada</span>` : ""}</span>
    <span class="cm-pildora-tira"></span>
  </button>`;
  b.addEventListener("click", () => elegir(p.id));
  pildoras.set(p.id, b);
  return b;
}
// Usar la propuesta elegida en todo el libro, en este navegador: se guardan
// su id y sus papeles en localStorage y paleta.js los lee al arrancar cada
// página. Volver a la predeterminada borra la clave.
const papeles = (m) => ({serie: m.serie, rampa: [...m.rampa], categorias: [...m.categorias], divergente: [...m.divergente], baja: m.baja, sube: m.sube, sexo: {...m.sexo}, comparacion: m.comparacion});
const botonUsar = html`<button type="button" class="cm-boton cm-boton-principal">Usar esta paleta en el libro</button>`;
const botonVolver = html`<button type="button" class="cm-boton">Volver a la predeterminada</button>`;
const enUsoTexto = html`<p class="cm-en-uso" aria-live="polite"></p>`;
botonUsar.addEventListener("click", () => {
  const p = POR_ID.get(estado.elegida);
  try { localStorage.setItem(CLAVE_PALETA, JSON.stringify({id: p.id, claro: papeles(p.claro), oscuro: papeles(p.oscuro)})); } catch {}
  estado.enUso = p.id;
  pintarEnUso();
});
botonVolver.addEventListener("click", () => {
  try { localStorage.removeItem(CLAVE_PALETA); } catch {}
  estado.enUso = null;
  pintarEnUso();
});
function pintarEnUso() {
  const p = estado.enUso ? POR_ID.get(estado.enUso) : null;
  enUsoTexto.textContent = p
    ? `El libro usa la propuesta ${p.letra}, ${p.corto}, solo en este navegador. Las demás personas ven la predeterminada.`
    : `El libro usa la paleta predeterminada, ${PREDETERMINADA.letra}, ${PREDETERMINADA.corto}.`;
}
const selector = html`<div class="cm-selector">${FILAS.map((f) => html`<div class="cm-fila">
  <h2 class="cm-fila-titulo" id=${f.id}>${f.titulo}</h2>
  <div class="cm-pildoras" role="group" aria-labelledby=${f.id}>${f.propuestas.map(pildora)}</div>
</div>`)}
  <div class="cm-acciones">${botonUsar}${botonVolver}</div>
  ${enUsoTexto}
</div>`;
function pintarSelector() {
  for (const p of PROPUESTAS) {
    const b = pildoras.get(p.id), c = colores(p);
    b.setAttribute("aria-pressed", String(p.id === estado.elegida));
    const cinco = [0, 0.25, 0.5, 0.75, 1].map((t) => porTramos(c.rampa)(t));
    b.querySelector(".cm-pildora-tira").replaceChildren(tira([c.serie, ...c.categorias, ...cinco]));
  }
}

// --------------------------------------------------- tarjeta de la propuesta
// Sus colores por papel y para qué sirve cada uno; arriba, en una o dos
// frases, para qué sirve la propuesta y cómo convive con el signo del cambio.
// El signo, la divergente y el par de sexos se comparan con los de paleta.js:
// todas las propuestas los comparten a propósito (base() de
// paletas-propuestas.js).
function notaSigno(c) {
  const b = segunTema(CLARO, OSCURO);
  if (!mismo(c.baja, b.baja) || !mismo(c.sube, b.sube) || !iguales(c.divergente, b.divergente))
    return "Esta propuesta cambia los colores del signo. Las demás usan los de todo el libro.";
  return `El signo y la divergente son los mismos en todas las propuestas: lo que baja va siempre en ${NOMBRE_COLOR.baja} y lo que sube en ${NOMBRE_COLOR.sube}, en todo el libro. Si bajar es bueno o malo lo dice el texto. Solo cambia el tono del tema.`;
}
function tarjeta() {
  const p = vigente(), c = colores(p), r = resultados.get(p.id);
  const tema = segunTema("claro", "oscuro");
  return html`<section class="cm-tarjeta" aria-labelledby="cm-propuesta-titulo">
    <div class="cm-tarjeta-cabeza">
      <h2 class="cm-titulo" id="cm-propuesta-titulo"><span class="cm-letra">${p.letra}.</span> ${p.nombre}</h2>
      <p class="cm-veredicto">Validador en claro: <strong>${VEREDICTO[r.claro.resultado]}</strong> · en oscuro: <strong>${VEREDICTO[r.oscuro.resultado]}</strong></p>
    </div>
    <p class="cm-texto">${p.uso} ${p.signoBreve}${p.referencia ? html` Referencia: <a href=${p.referencia.url} target="_blank" rel="noopener">${p.referencia.texto}</a>.` : ""}</p>
    <p class="cm-tema">Colores del tema ${tema}. El botón Fondo oscuro del menú los cambia.</p>
    <div class="cm-roles">
      ${rol("Serie", celdas([{hex: c.serie, papel: "Serie"}]), "Una sola serie sin comparación: barras, líneas y puntos.")}
      ${rol("Comparación y contexto", celdas([{hex: c.comparacion, papel: "Comparación"}, {hex: c.contexto, papel: "Contexto"}]), "La serie de referencia junto a la principal, y las marcas que van al fondo.")}
      ${rol("Trío de categorías", celdas([...c.categorias.map((hex, i) => ({hex, papel: `Categoría ${i + 1}`})), {hex: c.gris, papel: "Otras"}]), "Hasta tres categorías sin orden. De la cuarta en adelante, Otras en gris.")}
      ${rol("Mujeres y hombres", celdas([{hex: c.sexo.mujeres, papel: "Mujeres"}, {hex: c.sexo.hombres, papel: "Hombres"}]), "La comparación entre sexos. Ningún tono es el del signo, para que ninguno se lea como peor.")}
      ${rol("Rampa de magnitud", celdas(c.rampa.map((hex, i) => ({hex, papel: i === 0 ? "Bajo" : i === 8 ? "Alto" : ""})), {nueve: true}), "Niveles en mapas, celdas y mosaicos, del valor bajo al alto. El libro la usa continua y con dominio fijo.", {ancho: true})}
      ${rol("Signo", celdas([{hex: c.baja, papel: "Baja"}, {hex: c.sube, papel: "Sube"}, {hex: c.gris, papel: "Sin cambio"}]), "Lo que baja, lo que sube y lo que no cambia. Cada capítulo declara qué quiere decir cada uno en su tema.", {nota: notaSigno(c)})}
      ${rol("Divergente del cambio", celdas(c.divergente.map((hex, i) => ({hex, papel: i === 0 ? "Baja más" : i === 4 ? "Centro" : i === 8 ? "Sube más" : ""})), {nueve: true}), "Cuánto cambió y hacia dónde, con gris al centro.", {ancho: true})}
    </div>
  </section>`;
}

// --------------------------------------------------------------- figuras
// Seis formas distintas, una por papel de color, del mismo ancho y con el
// mismo orden de título, subtítulo y pie.
function figuras(ancho) {
  const mitad = ancho > 900 ? Math.floor((ancho - 32) / 2) : ancho;
  const color = categorias(CATEGORIAS);
  // El mapa crece con el ancho (mapaPlano): la pendiente toma su alto más el
  // de la leyenda continua, para que las dos figuras de la fila midan lo mismo.
  const altoMapa = Math.round(Math.max(260, Math.min(620, mitad * 0.64)));
  const gRegion = globo({marca: (d) => d.region, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gCelda = globo({marca: (d) => `${d.region} · ${d.anio}`, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gCentro = globo({marca: (d) => d.entidad, grupo: (d) => (d.lado === "a" ? String(DESDE) : String(ANIO)), color: (d) => (d.lado === "a" ? P.comparacion : P.serie), valor: (d) => d.v, formato: "pct",
    personas: (d) => (d.lado === "a" ? d.a : d.b).num, universo: (d) => (d.lado === "a" ? d.a : d.b).den, unidad: "habitantes"});
  const gReparto = globo({marca: (d) => d.anio, grupo: (d) => d.categoria, color: (d) => color(d.categoria), valor: (d) => d.parte, formato: "pct", personas: (d) => d.personas, universo: (d) => d.total, unidad: "habitantes"});
  const gSur = globo({marca: (d) => `${d.entidad} · ${d.anio}`, grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null), valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gCambio = globo({marca: (d) => d.entidad ?? nombreEntidad(d.cve), grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null), valor: (d) => d.cambio, formato: "puntos"});
  const pie = (texto) => `Datos de muestra de la Plantilla · ${texto}`;
  return html`<div class="rejilla-figuras cm-rejilla">
    ${figura({titulo: "Serie única", subtitulo: `Barras · porcentaje por región · ${ANIO}`, sello: MUESTRA,
      pie: pie(`cada barra es una región y su alto, el porcentaje de su población ${UNIVERSO} que cumple la condición.`)},
    barras(porRegion, {ancho: mitad, x: (d) => d.region, valor: (d) => d.pct, orden: REGIONES, dominioY: DOMINIO_NIVEL, rotuloY: "Porcentaje", corto: (x) => x.replace("Centro-Occidente", "C.-Occ.").replace("Sur-Sureste", "Sur-Se."), globo: gRegion}))}
    ${figura({titulo: "Serie y comparación", subtitulo: `Pesas · cinco entidades del Centro · ${DESDE} y ${ANIO}`, sello: MUESTRA,
      pie: pie(`cada fila es una entidad, el punto gris es su porcentaje en ${DESDE} y el punto de color, en ${ANIO}.`)},
    dumbbell(centro, {ancho: mitad, etiqueta: (d) => d.entidad, a: (d) => d.a.pct, b: (d) => d.b.pct, nombreA: String(DESDE), nombreB: String(ANIO), colorA: P.comparacion, colorB: P.serie, dominioX: DOMINIO_NIVEL, globo: gCentro}))}
    ${figura({titulo: "Trío de categorías", subtitulo: `Barras al 100 % · reparto del total · ${anios[0]} - ${anios.at(-1)}`, sello: MUESTRA,
      pie: pie("cada barra es un año y suma 100 %, y cada tramo es la parte del total que corresponde a una categoría.")},
    barrasApiladas(reparto, {ancho: mitad, fila: (d) => d.anio, categoria: (d) => d.categoria, valor: (d) => d.personas, categorias: CATEGORIAS, color, globo: gReparto}))}
    ${figura({titulo: "Rampa de magnitud", subtitulo: `Mapa de calor · porcentaje por región y año · de 0 a 80 %`, sello: MUESTRA,
      pie: pie("cada celda es una región en un año y su color, el porcentaje de la población que cumple la condición.")},
    heatmap(regionAnio, {ancho: mitad, x: (d) => d.anio, y: (d) => d.region, valor: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), ordenX: anios, ordenY: REGIONES, altoFila: 38,
      formatoCelda: (x) => pct(x, 0), tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: gCelda}))}
    ${figura({titulo: "Signo del cambio", subtitulo: `Pendiente · entidades del Sur-Sureste · ${DESDE} a ${ANIO}`, sello: MUESTRA,
      pie: pie("cada línea es una entidad y su color dice si el porcentaje bajó, subió o no cambió más allá del margen de error.")},
    conLeyenda(leyendaItems(SIG.leyenda("punto")), pendiente(sur, {ancho: mitad, edicion: (d) => d.anio, valor: (d) => d.pct, unidad: (d) => d.entidad, corto: (u) => ENTIDADES.find((e) => e.nombre === u)?.corto ?? u, color: (u, f) => SIG.color(f[0].s), alto: altoMapa + 52, globo: gSur})))}
    ${figura({titulo: "Divergente del cambio", subtitulo: `Mapa · cambio por entidad · ${DESDE} a ${ANIO} · de −35 a +35 puntos`, sello: MUESTRA,
      pie: pie("cada entidad se pinta con su cambio en puntos, con un tono del lado que baja o del lado que sube y gris cerca de cero.")},
    coropleta(geo, cambio, {ancho: mitad, valor: (d) => d.cambio, escala: rampaCambio(LIMITE_CAMBIO),
      tituloLeyenda: "Cambio, en puntos", marcasLeyenda: [-30, -15, 0, 15, 30], formatoLeyenda: (x) => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : "0"), rotuloSinDato: "Sin dato en alguno de los dos años", globo: gCambio}))}
  </div>`;
}

// ------------------------------------------------------------- validador
function columnaValidador(r) {
  return html`<div class="cm-modo">
    <h3 class="cm-modo-titulo">Tema ${r.modo}</h3>
    <p class="cm-modo-veredicto">Sobre el fondo ${r.fondo}: <strong>${VEREDICTO[r.resultado]}</strong></p>
    ${r.pruebas.map((x) => html`<details class="cm-prueba">
      <summary><span class=${`cm-estado cm-estado-${x.resultado}`}>${ESTADO[x.resultado]}</span> ${limpio(x.titulo)}${x.informativa ? html` <span class="cm-informativa">(informativa)</span>` : ""}</summary>
      <div class="cm-prueba-cuerpo">
        ${puntitos(x.hex)}
        <ul>${x.comprobaciones.map((c) => html`<li><strong>${ESTADO[c.estado]}</strong> · ${limpio(c.nombre)}: ${limpio(c.detalle)}</li>`)}</ul>
        ${x.nota ? html`<p class="cm-rol-nota">${limpio(x.nota)}</p>` : ""}
      </div>
    </details>`)}
  </div>`;
}

// Por qué no pasa, en palabras llanas. Lee las comprobaciones obligatorias en
// «falla» de los dos temas y las traduce a una frase por causa; si la misma
// causa falla en claro y en oscuro, se dice una vez. A lo más dos frases.
// Condición de la confusión, leída del detalle del validador: con daltonismo
// rojo-verde si la separación simulada queda bajo la meta (ΔE 8), y aun con
// visión normal si la separación normal queda bajo 15.
function condiciones(c) {
  const d = c.detalle, conds = [];
  if (c.nombre === "Separación con visión normal") return ["aun con visión normal"];
  const rv = /ΔE ([\d.]+) \((protanopía|deuteranopía)\)/.exec(d);
  const tri = /tritanopía ([\d.]+)/.exec(d);
  if (rv && +rv[1] < 8) conds.push("con daltonismo rojo-verde");
  else if (tri && +tri[1] < 8) conds.push("con daltonismo azul-amarillo");
  if (/\(visión normal\), bajo 15/.test(d)) conds.push("aun con visión normal");
  return conds.length ? conds : ["con daltonismo"];
}
function causa(prueba, c, m) {
  switch (prueba.id) {
    case "signo": return {clave: "signo", base: "El color de lo que baja y el de lo que sube se confunden", conds: condiciones(c)};
    case "baja":
      if (/Contra la serie/.test(c.nombre)) return {clave: "serieBaja", base: `La serie se confunde con el ${NOMBRE_COLOR.baja} de lo que baja`, conds: condiciones(c)};
      return {clave: "rampaBaja", base: `Los tonos medios y altos de la rampa se confunden con el ${NOMBRE_COLOR.baja} de lo que baja`, conds: condiciones(c)};
    case "sexos": return {clave: "sexos", base: "Los colores de mujeres y hombres se confunden", conds: condiciones(c)};
    case "rampa":
      if (c.nombre === "Una sola tinta") return {clave: "tinta", base: "La rampa no es de una sola tinta, cambia de tono a lo largo del camino"};
      if (c.nombre === "Paso entre tonos") return {clave: "pasos", base: "Algunos tonos vecinos de la rampa casi no se distinguen entre sí"};
      if (c.nombre === "Luminosidad en orden") return {clave: "orden", base: "La rampa no va en orden del tono claro al oscuro"};
      return {clave: "extremo", base: "El tono más claro de la rampa casi no se ve sobre el fondo"};
    case "categorias": return {clave: "trio", base: "Dos colores del trío de categorías se confunden", conds: condiciones(c)};
    case "divergente": return {clave: "divergente", base: "Los pasos de la divergente del cambio se confunden", conds: condiciones(c)};
    case "comparacion":
      if (c.nombre === "Croma mínimo") return {clave: "gris", base: "La serie es casi gris, así que se lee como contexto o como sin cambio"};
      return {clave: "comparacion", base: "La serie y el gris de comparación se parecen demasiado", conds: condiciones(c)};
    default: return {clave: prueba.id, base: `${limpio(prueba.titulo)} no pasa`};
  }
}
function porQue(p) {
  const r = resultados.get(p.id);
  const causas = new Map();
  for (const [t, m] of [[r.claro, p.claro], [r.oscuro, p.oscuro]]) for (const x of t.pruebas.filter((x) => !x.informativa)) {
    for (const c of x.comprobaciones.filter((c) => c.estado === "falla")) {
      const k = causa(x, c, m);
      if (!k) continue;
      const previa = causas.get(k.clave) ?? {base: k.base, conds: new Set(), modos: new Set()};
      for (const cd of k.conds ?? []) previa.conds.add(cd);
      previa.modos.add(t.modo);
      causas.set(k.clave, previa);
    }
  }
  if (!causas.size) return "Pasa todas las comprobaciones obligatorias en claro y en oscuro. Solo quedan los avisos que trae cualquier propuesta por diseño, como el tono más claro de la rampa, que casi no se ve sobre el fondo para que el cero no parezca un valor.";
  const orden = ["con daltonismo rojo-verde", "con daltonismo azul-amarillo", "con daltonismo", "aun con visión normal"];
  return [...causas.values()].slice(0, 2).map(({base, conds, modos}) => {
    const cs = [...conds].sort((a, b) => orden.indexOf(a) - orden.indexOf(b));
    return `${base}${cs.length ? ` ${cs.join(" y ")}` : ""}${modos.size === 1 ? ` en el tema ${[...modos][0]}` : ""}.`;
  }).join(" ");
}

// ---------------------------------------------------------------- página
const tarjetaNodo = html`<div class="cm-tarjeta-lugar"></div>`;
const cuerpoFiguras = html`<div class="cm-figuras"></div>`;
const validador = html`<div class="cm-validador"></div>`;
const explicacionValidador = html`<p class="cm-por-que"></p>`;
const aviso = html`<p class="solo-lector" aria-live="polite"></p>`;
let anchoActual = 0;

function pintarDetalle() {
  const p = vigente(), r = resultados.get(p.id);
  tarjetaNodo.replaceChildren(tarjeta());
  validador.replaceChildren(columnaValidador(r.claro), columnaValidador(r.oscuro));
  explicacionValidador.replaceChildren(html`<strong>${pasaTodo(p.id) ? "Por qué pasa." : "Por qué no pasa."}</strong> ${porQue(p)}`);
}
function pintarFiguras() {
  asegurar();
  const ancho = Math.max(280, Math.min(1320, Math.round(cuerpoFiguras.clientWidth || 900)));
  anchoActual = ancho;
  cuerpoFiguras.replaceChildren(figuras(ancho));
}
function pintarTodo() {
  asegurar();
  pintarSelector();
  pintarEnUso();
  pintarDetalle();
  pintarFiguras();
}
function elegir(id) {
  estado.elegida = id;
  aplicarPropuesta(id);
  const url = new URL(location.href);
  url.searchParams.set("propuesta", id);
  history.replaceState(null, "", url);
  pintarTodo();
  const p = vigente();
  aviso.textContent = `Propuesta elegida: ${p.letra}, ${p.corto}.`;
}

alCambiarModo(() => pintarTodo());
new ResizeObserver(() => {
  const w = Math.round(cuerpoFiguras.clientWidth);
  if (w > 0 && Math.abs(w - anchoActual) >= 2) pintarFiguras();
}).observe(cuerpoFiguras);

display(selector);
display(aviso);
display(tarjetaNodo);
display(html`<h2 class="cm-seccion-titulo">Las seis gráficas de muestra con esta propuesta</h2>`);
display(cuerpoFiguras);
display(html`<h2 class="cm-seccion-titulo">Resultado del validador</h2>`);
display(html`<p class="cm-pie-validador">Calculado en el build el ${VALIDADOR.calculado} con el validador de daltonismo y contraste de la skill dataviz, sobre el fondo real de cada tema. Cada renglón se abre para ver el detalle medido. Las pruebas informativas no cuentan para el resultado.</p>`);
display(validador);
display(explicacionValidador);
pintarTodo();
```
