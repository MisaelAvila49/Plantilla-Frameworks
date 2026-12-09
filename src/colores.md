---
title: Muestra de colores
toc: false
---

<header class="capitulo-cabecera">
  <span class="capitulo-antetitulo">Plantilla</span>
  <h1>Muestra de <span class="clave">colores</span></h1>
  <p class="capitulo-entradilla">Cada libro elige un tono y con él un sistema de color completo, que aquí se ve sobre las mismas ocho gráficas. Cada tira de la ficha abre las paletas de su papel.</p>
</header>

<link rel="stylesheet" href="./colores.css">

```js
import {html} from "npm:htl";
import {P, MODO, TONOS, CATALOGO, sistemaDe, definirTema, rampaTema, rampaCambio, categorias, significado, sentido, alCambiarModo, CLAVE_PALETA, paletaEnUso} from "./components/paleta.js";
import {MAGNITUD, CAMBIO, CATEGORIAS, SEXO, SISTEMAS} from "./components/paletas-catalogo.js";
import {evaluarMagnitud, evaluarCambio, evaluarCategorias, resumen, choques} from "./components/evaluar-paleta.js";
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
```

```js
// ----------------------------------------------------------- constantes
// Mismos dominios fijos que la galería de mapas: nivel de 0 a 80 % y cambio
// de −35 a +35 puntos (medidos sobre toda la muestra).
const DOMINIO_NIVEL = [0, 80];
const LIMITE_CAMBIO = 35;
const ANIO = 2020, DESDE = 2000;
const CATEGORIAS_MUESTRA = ["Categoría A", "Categoría B", "Categoría C", "Otras"];
const ROJO_MARCA = "#c4101b";
const ETIQUETA = {pasa: "Pasa", aviso: "Aviso", falla: "Falla"};

// Datos de las ocho figuras, calculados una vez.
const total = indicador.filter((r) => r.sexo === "Total");
const anios = [...new Set(indicador.map((r) => r.anio))].sort((a, b) => a - b);
const porRegion = REGIONES.map((region) => ({region, ...tasa(total.filter((r) => r.anio === ANIO && r.region === region))}));
const regionAnio = REGIONES.flatMap((region) => anios.map((anio) => ({region, anio, ...tasa(total.filter((r) => r.anio === anio && r.region === region))})));
const reparto = composicion.filter((r) => r.region === "Nacional");
const fila = (cve, anio) => total.find((r) => r.cve === cve && r.anio === anio);
const deRegion = (region) => ENTIDADES.filter((e) => total.some((r) => r.cve === e.cve && r.region === region));
// Serie y comparación: cinco entidades del Centro, las de mayor población en 2020.
const centro = deRegion("Centro").map((e) => ({entidad: e.nombre, a: fila(e.cve, DESDE), b: fila(e.cve, ANIO)})).filter((d) => d.a && d.b)
  .sort((x, y) => y.b.den - x.b.den).slice(0, 5);
// Signo: entidades del Sur-Sureste, que en la muestra tienen los tres sentidos.
const sur = deRegion("Sur-Sureste").flatMap((e) => {
  const a = fila(e.cve, DESDE), b = fila(e.cve, ANIO);
  if (!a || !b) return [];
  const s = sentido(a.pct, b.pct, {eeA: a.ee, eeB: b.ee});
  return [{...a, entidad: e.nombre, s}, {...b, entidad: e.nombre, s}];
});
const nivel = new Map(ENTIDADES.map((e) => { const b = fila(e.cve, ANIO); return b ? [e.cve, {...b, entidad: e.nombre}] : null; }).filter(Boolean));
const cambio = new Map(ENTIDADES.map((e) => {
  const a = fila(e.cve, DESDE), b = fila(e.cve, ANIO);
  return a && b ? [e.cve, {cve: e.cve, entidad: e.nombre, a, b, cambio: b.pct - a.pct, s: sentido(a.pct, b.pct, {eeA: a.ee, eeB: b.ee})}] : null;
}).filter(Boolean));
// Mujeres y hombres por región.
const sexoRegion = REGIONES.map((region) => {
  const de = (s) => tasa(indicador.filter((r) => r.anio === ANIO && r.region === region && r.sexo === s));
  return {region, m: de("Mujeres"), h: de("Hombres")};
});
```

```js
// --------------------------------------------------------------- estado
// La combinación elegida: un tono de SISTEMAS y, si se cambió alguna tira,
// otras paletas del catálogo. Arranca en el tono de la dirección (?tono=),
// en el que usa el libro en este navegador o en el primero, la omisión.
const SIS = new Map(SISTEMAS.map((s) => [s.id, s]));
const PRIMERO = SISTEMAS[0].id;
const LISTA = {magnitud: MAGNITUD, cambio: CAMBIO, categorias: CATEGORIAS, sexo: SEXO};
const claves = ["magnitud", "cambio", "categorias", "sexo"];
const deSistema = (id) => Object.fromEntries(claves.map((k) => [k, SIS.get(id)[k]]));
const guardadoAlCargar = (() => { try { return JSON.parse(localStorage.getItem(CLAVE_PALETA) ?? "null"); } catch { return null; } })();
const valido = (sel) => sel && claves.every((k) => CATALOGO[k][sel[k]]);
const estado = (() => {
  const pedido = new URLSearchParams(location.search).get("tono");
  if (SIS.has(pedido)) return {tono: pedido, ...deSistema(pedido)};
  const id = paletaEnUso(), base = id?.split(":")[0];
  if (SIS.has(base)) return {tono: base, ...(valido(guardadoAlCargar?.ids) ? guardadoAlCargar.ids : deSistema(base))};
  return {tono: PRIMERO, ...deSistema(PRIMERO)};
})();
const seleccion = () => Object.fromEntries(claves.map((k) => [k, estado[k]]));
const coincide = () => claves.every((k) => estado[k] === SIS.get(estado.tono)[k]);
const idActual = () => estado.tono + (coincide() ? "" : ":propia");
const aplicar = () => definirTema(sistemaDe(seleccion()));
aplicar();

// -------------------------------------------------------------- piezas
const modoDe = () => ["claro", "oscuro"][Number(MODO.oscuro)];
const tira = (hex, clase = "cm-tira") => html`<span class=${clase} aria-hidden="true">${hex.map((h) => html`<span style=${{background: h}}></span>`)}</span>`;
const insignia = (e) => html`<span class=${`cm-ins cm-ins-${e}`}>${ETIQUETA[e]}</span>`;
const superficie = (f) => (f === "claro" ? "#ffffff" : "#0f0f0e");
// Pasos de una paleta del catálogo en un tema, con el par de sexos derivado del trío.
const pasos = (clave, p, f) => (clave === "sexo" ? (p.derivado ? CATALOGO.categorias[estado.categorias][f].slice(0, 2) : p[f]) : clave === "categorias" ? p[f].slice(0, 3) : p[f]);
const memo = new Map();
function evaluado(clave, id, f) {
  const k = `${clave}|${id}|${f}|${clave === "sexo" ? estado.categorias : ""}`;
  if (memo.has(k)) return memo.get(k);
  const hex = pasos(clave, CATALOGO[clave][id], f), sup = superficie(f);
  const r = clave === "magnitud" ? evaluarMagnitud(hex, f, sup) : clave === "cambio" ? evaluarCambio(hex, f, sup) : evaluarCategorias(hex, f, sup);
  memo.set(k, r);
  return r;
}

// Los siete papeles de la ficha. Comparación y contexto son grises fijos.
const PAPELES = [
  {rot: "Serie", clave: "magnitud", hex: () => [P.serie], uso: "Una sola serie sin comparación: barras, líneas y puntos."},
  {rot: "Comparación y contexto", clave: null, hex: () => [P.comparacion, P.contexto], uso: "La serie de referencia junto a la principal, y las marcas que van al fondo."},
  {rot: "Rampa de magnitud", clave: "magnitud", hex: () => P.rampa, uso: "Niveles en mapas, celdas y mosaicos, del valor bajo al alto, con dominio fijo."},
  {rot: "Signo", clave: "cambio", hex: () => [P.baja, P.sube, P.gris], uso: "Lo que baja, lo que sube y lo que no cambia."},
  {rot: "Divergente del cambio", clave: "cambio", hex: () => P.divergente, uso: "Cuánto cambió y hacia dónde, con gris al centro."},
  {rot: "Trío de categorías", clave: "categorias", hex: () => [...P.categorias, P.otras], uso: "Hasta tres categorías sin orden. De la cuarta en adelante, Otras en gris."},
  {rot: "Mujeres y hombres", clave: "sexo", hex: () => [P.sexo.mujeres, P.sexo.hombres], uso: "La comparación entre sexos. Ningún tono es del signo ni del tono del libro."},
];
```

```js
// Panel, ficha, menú, figuras y detalle van en UNA celda: los botones llaman
// a todo() y todo() repinta cada pieza, y entre celdas eso sería una
// definición circular para Framework.
// --------------------------------------------------------------- panel
const botonesTono = SISTEMAS.map((s) => {
  const b = html`<button type="button" class="cm-pildora" data-v=${s.id}><span class="cm-punto" aria-hidden="true"></span>${s.tema}</button>`;
  b.addEventListener("click", () => { Object.assign(estado, {tono: s.id, ...deSistema(s.id)}); todo(); });
  return b;
});
const botonRestablecer = html`<button type="button" class="cm-boton">Volver al sistema del tono</button>`;
botonRestablecer.addEventListener("click", () => { Object.assign(estado, deSistema(estado.tono)); todo(); });
const grupoTonos = html`<div class="cm-pildoras" role="group" aria-labelledby="cm-tono-rotulo">${botonesTono}</div>`;
const panel = html`<div class="cm-panel"><fieldset class="cm-grupo"><legend id="cm-tono-rotulo">Tono del libro</legend>
  <div class="cm-campos">${grupoTonos}${botonRestablecer}</div>
</fieldset></div>`;

// ---------------------------------------------------------------- ficha
// Solo el nombre del papel, su resultado en el tema vigente y la tira, que
// abre el menú de las paletas de su familia.
const papelesNodo = html`<div class="cm-papeles"></div>`;
const botonUsar = html`<button type="button" class="cm-boton cm-boton-principal">Usar en todo el libro</button>`;
const botonVolver = html`<button type="button" class="cm-boton">Volver a la predeterminada</button>`;
const botonCopiar = html`<button type="button" class="cm-boton">Copiar valores</button>`;
const enUso = html`<p class="cm-en-uso" aria-live="polite"></p>`;
const copiado = html`<p class="cm-en-uso" aria-live="polite"></p>`;
const ficha = html`<aside class="cm-ficha" aria-label="Ficha de la combinación">
  <h2 class="cm-ficha-titulo">Ficha de la combinación</h2>
  ${papelesNodo}
  <div class="cm-acciones">${botonUsar}${botonVolver}${botonCopiar}</div>
  ${enUso}${copiado}
</aside>`;
function pintarFicha() {
  const f = modoDe();
  papelesNodo.replaceChildren(...PAPELES.map((p, i) => {
    const pal = p.clave ? CATALOGO[p.clave][estado[p.clave]] : null;
    const ev = pal ? evaluado(p.clave, pal.id, f) : null;
    const cuerpo = p.clave
      ? html`<button type="button" class="cm-tira-boton" aria-haspopup="listbox" aria-expanded="false" data-i=${i} aria-label=${`${p.rot}: ${pal.nombre}. Cambiar paleta`}>${tira(p.hex())}<span class="cm-flecha" aria-hidden="true">▾</span></button>`
      : html`<div class="cm-tira-fija">${tira(p.hex())}</div>`;
    return html`<div class="cm-papel"><div class="cm-papel-cabeza"><span class="cm-papel-nombre">${p.rot}</span>${ev ? insignia(resumen(ev)) : ""}</div>${cuerpo}</div>`;
  }));
}

// Usar la combinación en todo el libro, en este navegador: se guarda con el
// formato que paleta.js lee al arrancar cada página (CLAVE_PALETA), con su
// id, los ids de sus paletas y el nombre de sus colores.
function papelesDe(t, f) {
  const sem = t.semanticos[f];
  return {serie: t[f], rampa: [...t.rampa[f]], categorias: [...t.categorias[f]], divergente: [...sem.divergente], baja: sem.baja, sube: sem.sube, sexo: {...sem.sexo}, comparacion: t.comparacion[f]};
}
const leerEnUso = () => { try { return JSON.parse(localStorage.getItem(CLAVE_PALETA) ?? "null")?.id ?? null; } catch { return null; } };
const nombreDe = (id) => { const [t, propia] = id.split(":"); return (SIS.get(t)?.tema ?? t) + (propia ? ", combinación propia" : ""); };
function pintarEnUso() {
  const id = leerEnUso(), aqui = id === idActual();
  enUso.textContent = id ? `El libro usa ${nombreDe(id)}, solo en este navegador. Las demás personas ven la predeterminada.` : `El libro usa la predeterminada, ${SIS.get(PRIMERO).tema}.`;
  botonUsar.disabled = aqui;
  botonUsar.textContent = aqui ? "En uso en todo el libro" : "Usar en todo el libro";
  botonVolver.hidden = !id;
}
botonUsar.addEventListener("click", () => {
  const t = sistemaDe(seleccion());
  try { localStorage.setItem(CLAVE_PALETA, JSON.stringify({id: idActual(), ids: seleccion(), nombres: t.nombres, claro: papelesDe(t, "claro"), oscuro: papelesDe(t, "oscuro")})); } catch {}
  pintarEnUso();
});
botonVolver.addEventListener("click", () => { try { localStorage.removeItem(CLAVE_PALETA); } catch {} pintarEnUso(); });
botonCopiar.addEventListener("click", async () => {
  const t = sistemaDe(seleccion());
  const salida = {tono: estado.tono, ...seleccion(), nombres: t.nombres, claro: papelesDe(t, "claro"), oscuro: papelesDe(t, "oscuro")};
  try { await navigator.clipboard.writeText(JSON.stringify(salida, null, 2)); copiado.textContent = "Se copió con sus valores en claro y oscuro."; }
  catch { copiado.textContent = "El navegador no permitió copiar."; }
});

// ----------------------------------------------------------------- menú
// Lista de las paletas de la familia de la tira, con su resultado en claro y
// en oscuro. Flechas para moverse, Esc para cerrar; se cierra al desplazarse.
const menu = html`<div class="cm-menu" role="listbox" aria-label="Paletas" hidden></div>`;
let abierto = null;
const TITULO_MENU = {magnitud: "magnitud", cambio: "cambio", categorias: "categorías", sexo: "mujeres y hombres"};
function abrir(boton) {
  const p = PAPELES[+boton.dataset.i], f = modoDe();
  menu.replaceChildren(html`<p class="cm-menu-titulo">${p.rot}: paletas de ${TITULO_MENU[p.clave]}</p>`, ...LISTA[p.clave].map((o) => {
    const op = html`<button type="button" role="option" class="cm-op" aria-selected=${String(o.id === estado[p.clave])} data-v=${o.id}>
      <span class="cm-op-nombre">${o.nombre}<small>${o.origen}</small></span>
      ${tira(pasos(p.clave, o, f), "cm-tira cm-op-tira")}
      <span class="cm-op-resultado">claro ${insignia(resumen(evaluado(p.clave, o.id, "claro")))} oscuro ${insignia(resumen(evaluado(p.clave, o.id, "oscuro")))}</span>
      ${o.nota ? html`<span class="cm-op-nota">${o.nota}</span>` : ""}
    </button>`;
    op.addEventListener("click", () => { const i = boton.dataset.i; estado[p.clave] = o.id; cerrar(false); todo(); papelesNodo.querySelector(`[data-i="${i}"]`)?.focus(); });
    return op;
  }));
  menu.dataset.clave = p.clave;
  const r = boton.getBoundingClientRect(), ancho = Math.min(460, innerWidth - 24);
  menu.style.width = `${ancho}px`;
  menu.style.left = `${Math.max(12, Math.min(innerWidth - ancho - 12, r.left))}px`;
  menu.hidden = false;
  const alto = menu.offsetHeight, abajo = innerHeight - r.bottom - 8, cabeAbajo = abajo >= Math.min(alto, 320);
  menu.style.top = `${cabeAbajo ? r.bottom + 6 : Math.max(8, r.top - Math.min(alto, innerHeight - 16) - 6)}px`;
  menu.style.maxHeight = `${Math.max(240, cabeAbajo ? abajo : r.top - 14)}px`;
  boton.setAttribute("aria-expanded", "true");
  abierto = boton;
  (menu.querySelector("[aria-selected=true]") ?? menu.querySelector(".cm-op")).focus();
}
function cerrar(volver = true) {
  if (!abierto) return;
  menu.hidden = true;
  abierto.setAttribute("aria-expanded", "false");
  const b = abierto;
  abierto = null;
  if (volver) b.focus();
}
papelesNodo.addEventListener("click", (e) => {
  const b = e.target.closest(".cm-tira-boton");
  if (!b) return;
  const mismo = abierto === b;
  cerrar(false);
  if (!mismo) abrir(b);
});
const fuera = (e) => { if (abierto && !menu.contains(e.target) && !e.target.closest(".cm-tira-boton")) cerrar(false); };
const teclas = (e) => {
  if (!abierto) return;
  if (e.key === "Escape") { e.preventDefault(); cerrar(); }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const ops = [...menu.querySelectorAll(".cm-op")], i = ops.indexOf(document.activeElement);
    ops[(i + (e.key === "ArrowDown" ? 1 : -1) + ops.length) % ops.length].focus();
  }
};
const alDesplazar = () => cerrar(false);
document.addEventListener("click", fuera);
document.addEventListener("keydown", teclas);
addEventListener("scroll", alDesplazar, {passive: true});
invalidation.then(() => { document.removeEventListener("click", fuera); document.removeEventListener("keydown", teclas); removeEventListener("scroll", alDesplazar); menu.remove(); });
document.body.append(menu);
// -------------------------------------------------------------- figuras
// Ocho formas, una por papel de color, con los rótulos genéricos de la muestra.
const SIG = significado({baja: "baja el porcentaje", sube: "sube el porcentaje", gris: "sin cambio claro"});
function figuras(ancho) {
  const dos = ancho >= 760, mitad = dos ? Math.floor((ancho - 32) / 2) : ancho;
  const color = categorias(CATEGORIAS_MUESTRA);
  const altoMapa = Math.round(Math.max(260, Math.min(620, mitad * 0.64)));
  const gRegion = globo({marca: (d) => d.region, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gCelda = globo({marca: (d) => `${d.region} · ${d.anio}`, color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gNivel = globo({marca: (d) => d.entidad ?? nombreEntidad(d.cve), color: () => P.tonoTexto, valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gCentro = globo({marca: (d) => d.entidad, grupo: (d) => (d.lado === "a" ? String(DESDE) : String(ANIO)), color: (d) => (d.lado === "a" ? P.comparacion : P.serie), valor: (d) => d.v, formato: "pct",
    personas: (d) => (d.lado === "a" ? d.a : d.b).num, universo: (d) => (d.lado === "a" ? d.a : d.b).den, unidad: "habitantes"});
  const gSexo = globo({marca: (d) => d.region, grupo: (d) => (d.lado === "a" ? "Mujeres" : "Hombres"), color: (d) => (d.lado === "a" ? P.sexo.mujeres : P.sexo.hombres), valor: (d) => d.v, formato: "pct",
    personas: (d) => (d.lado === "a" ? d.m : d.h).num, universo: (d) => (d.lado === "a" ? d.m : d.h).den, unidad: (d) => (d.lado === "a" ? "mujeres" : "hombres")});
  const gReparto = globo({marca: (d) => d.anio, grupo: (d) => d.categoria, color: (d) => color(d.categoria), valor: (d) => d.parte, formato: "pct", personas: (d) => d.personas, universo: (d) => d.total, unidad: "habitantes"});
  const gSur = globo({marca: (d) => `${d.entidad} · ${d.anio}`, grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null), valor: (d) => d.pct, formato: "pct", personas: (d) => d.num, universo: (d) => d.den, unidad: "habitantes"});
  const gCambio = globo({marca: (d) => d.entidad ?? nombreEntidad(d.cve), grupo: (d) => (d.s ? SIG.etiqueta(d.s) : null), color: (d) => (d.s ? SIG.color(d.s) : null), valor: (d) => d.cambio, formato: "puntos"});
  const pie = (texto) => `Datos de muestra de la Plantilla · ${texto}`;
  const corto = (x) => x.replace("Centro-Occidente", "C.-Occ.").replace("Sur-Sureste", "Sur-Se.");
  return html`<div class="cm-rejilla" style=${{gridTemplateColumns: dos ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)"}}>
    ${figura({titulo: "Serie", subtitulo: `Barras · porcentaje por región · ${ANIO}`, sello: MUESTRA,
      pie: pie(`cada barra es una región y su alto, el porcentaje de su población ${UNIVERSO} que cumple la condición.`)},
    barras(porRegion, {ancho: mitad, x: (d) => d.region, valor: (d) => d.pct, orden: REGIONES, dominioY: DOMINIO_NIVEL, rotuloY: "Porcentaje", corto, globo: gRegion}))}
    ${figura({titulo: "Comparación y contexto", subtitulo: `Pesas · cinco entidades del Centro · ${DESDE} y ${ANIO}`, sello: MUESTRA,
      pie: pie(`cada fila es una entidad, el punto gris es su porcentaje en ${DESDE} y el punto de color, en ${ANIO}.`)},
    dumbbell(centro, {ancho: mitad, etiqueta: (d) => d.entidad, a: (d) => d.a.pct, b: (d) => d.b.pct, nombreA: String(DESDE), nombreB: String(ANIO), colorA: P.comparacion, colorB: P.serie, dominioX: DOMINIO_NIVEL, globo: gCentro}))}
    ${figura({titulo: "Rampa de magnitud", subtitulo: "Mapa de calor · porcentaje por región y año · de 0 a 80 %", sello: MUESTRA,
      pie: pie("cada celda es una región en un año y su color, el porcentaje de la población que cumple la condición.")},
    heatmap(regionAnio, {ancho: mitad, x: (d) => d.anio, y: (d) => d.region, valor: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), ordenX: anios, ordenY: REGIONES, altoFila: 38,
      formatoCelda: (x) => pct(x, 0), tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: gCelda}))}
    ${figura({titulo: "Rampa de magnitud en mapa", subtitulo: `Mapa · porcentaje por entidad · ${ANIO} · de 0 a 80 %`, sello: MUESTRA,
      pie: pie("cada entidad se pinta con su porcentaje, con el dominio fijo de 0 a 80 %.")},
    coropleta(geo, nivel, {ancho: mitad, valor: (d) => d.pct, escala: rampaTema(DOMINIO_NIVEL), tituloLeyenda: "Porcentaje", marcasLeyenda: [0, 20, 40, 60, 80], formatoLeyenda: (x) => (x === 80 ? "80 o más" : String(x)), globo: gNivel}))}
    ${figura({titulo: "Signo", subtitulo: `Pendiente · entidades del Sur-Sureste · ${DESDE} a ${ANIO}`, sello: MUESTRA,
      pie: pie("cada línea es una entidad y su color dice si el porcentaje bajó, subió o no cambió más allá del margen de error.")},
    conLeyenda(leyendaItems(SIG.leyenda("punto")), pendiente(sur, {ancho: mitad, edicion: (d) => d.anio, valor: (d) => d.pct, unidad: (d) => d.entidad, corto: (u) => ENTIDADES.find((e) => e.nombre === u)?.corto ?? u, color: (u, f) => SIG.color(f[0].s), alto: altoMapa + 52, globo: gSur})))}
    ${figura({titulo: "Divergente del cambio", subtitulo: `Mapa · cambio por entidad · ${DESDE} a ${ANIO} · de −35 a +35 puntos`, sello: MUESTRA,
      pie: pie("cada entidad se pinta con su cambio en puntos, con un tono del lado que baja o del lado que sube y gris cerca de cero.")},
    coropleta(geo, cambio, {ancho: mitad, valor: (d) => d.cambio, escala: rampaCambio(LIMITE_CAMBIO),
      tituloLeyenda: "Cambio, en puntos", marcasLeyenda: [-30, -15, 0, 15, 30], formatoLeyenda: (x) => (x > 0 ? `+${x}` : x < 0 ? `−${Math.abs(x)}` : "0"), rotuloSinDato: "Sin dato en alguno de los dos años", globo: gCambio}))}
    ${figura({titulo: "Trío de categorías", subtitulo: `Barras al 100 % · reparto del total · ${anios[0]} - ${anios.at(-1)}`, sello: MUESTRA,
      pie: pie("cada barra es un año y suma 100 %, y cada tramo es la parte del total que corresponde a una categoría.")},
    barrasApiladas(reparto, {ancho: mitad, fila: (d) => d.anio, categoria: (d) => d.categoria, valor: (d) => d.personas, categorias: CATEGORIAS_MUESTRA, color, globo: gReparto}))}
    ${figura({titulo: "Mujeres y hombres", subtitulo: `Pesas · porcentaje por región y sexo · ${ANIO}`, sello: MUESTRA,
      pie: pie("cada fila es una región y cada punto, el porcentaje de mujeres o de hombres que cumple la condición.")},
    dumbbell(sexoRegion, {ancho: mitad, etiqueta: (d) => corto(d.region), a: (d) => d.m.pct, b: (d) => d.h.pct, nombreA: "Mujeres", nombreB: "Hombres", colorA: P.sexo.mujeres, colorB: P.sexo.hombres, dominioX: DOMINIO_NIVEL, globo: gSexo}))}
  </div>`;
}

// -------------------------------------------------------------- detalle
// Bajo las gráficas: por qué el tono, la paleta de cada papel con su uso y
// sus pruebas, y los choques de significado entre papeles.
const porque = html`<p class="cm-porque"></p>`;
const tablaCuerpo = html`<tbody></tbody>`;
const listaChoques = html`<ul class="cm-choques"></ul>`;
const detalle = html`<section class="cm-detalle" aria-labelledby="cm-detalle-titulo">
  <h2 class="cm-detalle-titulo" id="cm-detalle-titulo">La combinación, papel por papel</h2>
  ${porque}
  <div class="cm-tabla-lugar"><table class="cm-tabla"><thead><tr><th>Papel</th><th>Paleta</th><th>Para qué</th><th>Claro</th><th>Oscuro</th></tr></thead>${tablaCuerpo}</table></div>
  <h3 class="cm-choques-titulo">Choques de significado</h3>
  <p class="cm-nota">Dos papeles con colores que se confunden hacen que el lector traslade el significado de uno al otro.</p>
  ${listaChoques}
</section>`;
function pintarDetalle() {
  const s = SIS.get(estado.tono), f = modoDe();
  porque.replaceChildren(html`<strong>${coincide() ? s.tema : `Combinación propia a partir de ${s.tema}`}.</strong> ${coincide() ? s.porque : "Se mide con las mismas pruebas que los tonos."}`);
  tablaCuerpo.replaceChildren(...PAPELES.map((p) => {
    const pal = p.clave ? CATALOGO[p.clave][estado[p.clave]] : null;
    const evc = pal ? evaluado(p.clave, pal.id, "claro") : null, evo = pal ? evaluado(p.clave, pal.id, "oscuro") : null;
    const ev = f === "claro" ? evc : evo;
    return html`<tr>
      <td><span class="cm-papel-nombre">${p.rot}</span>${tira(p.hex(), "cm-tira cm-tira-mini")}</td>
      <td>${pal ? html`${pal.nombre}<small>${pal.origen}</small><details class="cm-pruebas"><summary>Pruebas en ${f}</summary><ul>${ev.map((x) => html`<li>${insignia(x.estado)} <b>${x.nombre}</b>${x.origen === "nueva" ? html` <em>nueva</em>` : ""}<span>${x.detalle}</span></li>`)}</ul></details>` : "Grises fijos de la Plantilla"}</td>
      <td>${p.uso}</td>
      <td>${evc ? insignia(resumen(evc)) : "—"}</td>
      <td>${evo ? insignia(resumen(evo)) : "—"}</td>
    </tr>`;
  }));
  const ch = choques({magnitud: P.rampa, cambio: P.divergente, categorias: P.categorias, sexo: [P.sexo.mujeres, P.sexo.hombres], sexoDelTrio: CATALOGO.sexo[estado.sexo].derivado, rojo: ROJO_MARCA, nombres: CATALOGO.cambio[estado.cambio]});
  listaChoques.replaceChildren(...(ch.length ? ch.map((x) => html`<li>${insignia(x.estado)}${tira([x.a, x.b], "cm-par")}<span><b>${x.texto}</b> ${x.consecuencia}</span></li>`) : [html`<li>Sin choques: ningún papel se confunde con otro.</li>`]));
}

// ----------------------------------------------------------------- página
const cuerpoFiguras = html`<div class="cm-figuras"></div>`;
const aviso = html`<p class="solo-lector" aria-live="polite"></p>`;
let anchoActual = 0;
function pintarFiguras() {
  const ancho = Math.max(280, Math.min(1320, Math.round(cuerpoFiguras.clientWidth || 900)));
  anchoActual = ancho;
  cuerpoFiguras.replaceChildren(figuras(ancho));
}
function todo() {
  aplicar();
  for (const b of botonesTono) {
    b.setAttribute("aria-pressed", String(b.dataset.v === estado.tono));
    b.querySelector(".cm-punto").style.background = TONOS[b.dataset.v][modoDe()];
  }
  grupoTonos.classList.toggle("cm-modificado", !coincide());
  botonRestablecer.hidden = coincide();
  const url = new URL(location.href);
  url.searchParams.set("tono", estado.tono);
  history.replaceState(null, "", url);
  pintarFicha(); pintarEnUso(); pintarDetalle(); pintarFiguras();
  aviso.textContent = `Tono elegido: ${SIS.get(estado.tono).tema}${coincide() ? "" : ", con cambios"}.`;
}
// Al cambiar de tema, paleta.js ya reescribió P con el mismo tono.
alCambiarModo(() => { pintarFicha(); pintarDetalle(); pintarFiguras(); for (const b of botonesTono) b.querySelector(".cm-punto").style.background = TONOS[b.dataset.v][modoDe()]; });
new ResizeObserver(() => {
  const w = Math.round(cuerpoFiguras.clientWidth);
  if (w > 0 && Math.abs(w - anchoActual) >= 2) pintarFiguras();
}).observe(cuerpoFiguras);

display(panel);
display(aviso);
display(html`<div class="cm-cuerpo">${ficha}<div class="cm-columna">${cuerpoFiguras}${detalle}</div></div>`);
todo();
```

## Por qué estos colores

Para decidir el color por omisión se revisaron las guías de estilo publicadas del Financial Times, The Economist, Urban Institute, el gobierno del Reino Unido, NPR y Datawrapper, junto con la práctica de autores como Lisa Charlotte Muth, Cole Nussbaumer Knaflic, Ed Hawkins y Joshua Stevens. En ninguna de esas guías el color de marca saturado es el color de la serie principal: la marca vive en el marco de la página o se reserva para un uso concreto, y cuando entra a los datos lo hace desaturada y en gráficas de una sola serie. Además, el rojo se lee como atención, alto o malo, y Chartability pide evitar que una parte grande de la pantalla sea roja. Por esto el rojo Ibero se queda en la interfaz.

La práctica dominante es un color de casa neutro, casi siempre azul, y el color del tema solo cuando el concepto tiene una asociación fuerte y compartida, como partidos políticos, calor o frío. Los libros de Social Data Ibero tratan temas sociales y abstractos (inseguridad hídrica, discapacidad, lenguas indígenas, empleo juvenil, escuela) que no tienen un color propio, así que el tono del libro es identidad y no significado. Por eso las opciones se nombran por su tono y no por su tema: azul por omisión; índigo, ciruela y petróleo para dar identidad a una colección o cuando el azul invertiría la lectura (en inseguridad hídrica la cifra mide la falta de agua y un mapa más azul se leería como más agua); magenta y ámbar como tonos cálidos sin juicio; verde cuando más es deseable, y granate solo cuando el libro declara que más es pérdida o riesgo.

El límite más duro lo pone el daltonismo, que afecta a cerca de 8 por ciento de los hombres y 0.5 por ciento de las mujeres, casi siempre en la forma rojo-verde. Con esa visión solo sobreviven el eje azul-amarillo y la luminosidad, y lo medimos en esta página: el morado de la divergente PuOr queda a ΔE 4 del azul de la serie con deuteranopía, y un par morado-verde para mujeres y hombres cae sobre el azul del tono y el naranja de lo que baja (ΔE 4.1 y 2.4). Medido así, un libro admite alrededor de tres identidades de color más el gris, y los significados tienen que agruparse.

De ahí sale la regla que organiza los tonos. El tono del libro quiere decir «más» en todas sus páginas: pinta la serie, la rampa de magnitud y el lado que sube del cambio, de modo que nivel y aumento cuentan lo mismo. Lo que baja va en el tono opuesto que se distingue también con daltonismo: naranja o café con los tonos fríos, azul con ámbar y granate, morado con verde y oliva con magenta. Las categorías y el par de mujeres y hombres son identidades, van fuera de esas dos familias y comparten los tres tonos del trío. Es la lógica del libro de lenguas aplicada a todos: si un color ya significa algo, no vuelve a aparecer con otro sentido.

### Reglas

1. El rojo Ibero no pinta datos, salvo el tono granate en un libro que declara que más es pérdida o riesgo.
2. Cada libro tiene un tono, azul por omisión, que significa «más»: serie, rampa de magnitud y lado que sube del cambio. Las opciones son azul, índigo, ciruela, magenta, granate, ámbar, verde y petróleo.
3. Lo que baja va en el opuesto: naranja con azul, índigo y ciruela; café con petróleo; azul con ámbar y granate; morado con verde y oliva con magenta. Nunca aparece con otro significado.
4. Las categorías van fuera de las familias del tono y de lo que baja: tres como máximo, Otras en gris y rótulo directo.
5. Mujeres y hombres toman los dos primeros tonos del trío; en un capítulo que compara por sexo, esos tonos no nombran otra categoría.
6. La rampa de magnitud va de claro a oscuro en fondo claro y al revés en fondo oscuro, con luminosidad monótona; un giro de matiz de hasta unos 50° está permitido porque separa más pasos.
7. La divergente lleva centro gris neutro, brazos simétricos en luminosidad y dominio fijo.
8. La cifra dentro de una celda va en negro o en blanco según el tono, con 4.5:1 como mínimo.
9. El gris es comparación, contexto, sin dato y sin cambio; nunca un grupo de personas.

## El validador: qué tiene, qué le falta y qué sobra

Se comparó la copia del validador que traía la Plantilla con la versión vigente de la skill `dataviz` y se corrió sobre todas las paletas de los menús. Que varias propuestas fallaran se explicaba por cuatro causas, y solo dos eran defectos del validador. La primera es que la copia estaba atrasada: usaba una banda de luminosidad más estrecha (0.43 a 0.77 en claro y 0.48 a 0.67 en oscuro, contra 0.78 y 0.70 de la versión vigente) y no traía APCA; desde el 9 de diciembre de 2026 la Plantilla usa la versión vigente (`src/components/validate_palette.js`). La segunda es que la prueba «una sola tinta» reprueba cualquier rampa que gire más de 40°, con lo que fallarían YlGnBu, viridis y cividis, que son precisamente las que el campo recomienda.

Las otras dos causas son correctas y se conservan. Las rampas rojas, naranjas y ocres chocan con el naranja o el café de lo que baja en los tonos fríos, y ese cruce es la regla de no reciclar significados. Las categóricas estándar (Okabe-Ito, Tableau 10, observable10) fallan por banda o croma porque traen amarillos y celestes que no alcanzan 3:1 sobre blanco; el amarillo de Okabe-Ito queda en 1.3:1. A lo que el validador ya mide se agregaron seis pruebas, marcadas como «nueva» en las pruebas de cada papel (`src/components/evaluar-paleta.js`).

<div class="cm-tabla-lugar">

| Comprobación | Qué protege | Situación | Propuesta |
| --- | --- | --- | --- |
| Banda, croma, contraste 3:1 y separación con daltonismo | Que cada categoría se vea y se distinga (WCAG 1.4.11) | Correcta | Se queda, actualizada a la versión vigente de la skill |
| Piso de visión normal ΔE 15 | Que dos colores no se confundan aun sin daltonismo | Correcta | Se queda como falla |
| Una sola tinta (giro ≤ 40°) | Rampas sin arcoíris | Sobra como falla | Aviso; lo obligatorio es la luminosidad monótona |
| Paso entre tonos ≥ 0.06 en 9 clases | Clases distinguibles | Los siete secuenciales de ColorBrewer del menú fallan en el extremo claro (0.033 a 0.052) | Aviso con rampa continua; con clases, de 5 a 7 |
| Extremo claro ≥ 2:1 | Que el valor más bajo se vea | Falla por diseño en toda rampa | Aviso, compensado con borde y casilla «sin dato» |
| Serie contra lo que sube | Que magnitud y aumento no se confundan | Informativa por excepción | Regla: deben ser de la misma familia |
| Más es más visible | Oscuro es más en claro, luminoso es más en oscuro (Schloss) | No existía | Prueba nueva, obligatoria |
| Centro neutro y brazos simétricos | Que la misma magnitud pese igual a los dos lados | No existía | Prueba nueva; PuOr falla por 0.17 de asimetría |
| Pasos parejos | Que la rampa no esconda diferencias | No existía | Prueba nueva, aviso |
| Cifra dentro de la celda | Texto legible sobre cada tono (WCAG 1.4.3) | No existía | Prueba nueva: negro o blanco según el paso |
| Choques de significado | Que una categoría, un grupo o la magnitud no se lean como «subió» o «bajó» | Solo lo que baja contra la rampa | Prueba nueva entre todos los papeles, con mujeres y hombres y el rojo de la interfaz |

</div>

## Fuentes

1. Harrower y Brewer (2003), ColorBrewer. [colorbrewer2.org](https://colorbrewer2.org/learnmore/schemes_full.html)
2. Matplotlib, elección de mapas de color. [matplotlib.org](https://matplotlib.org/stable/users/explain/colors/colormaps.html)
3. Nuñez, Anderton y Renslow (2018), cividis. [PLOS ONE](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0199239)
4. Crameri, Shephard y Heron (2020), The misuse of colour in science communication. [fabiocrameri.ch](https://www.fabiocrameri.ch/colourmaps/)
5. Okabe e Ito (2008), Color Universal Design. [jfly.uni-koeln.de](https://jfly.uni-koeln.de/color/)
6. Paul Tol, esquemas de color. [sronpersonalpages.nl](https://sronpersonalpages.nl/~pault/)
7. Wilke, Fundamentals of Data Visualization, color. [clauswilke.com](https://clauswilke.com/dataviz/color-basics.html)
8. Lin, Fortuna, Kulkarni, Stone y Heer (2013), Semantically-Resonant Colors. [EuroVis](https://tableau.com/sites/default/files/2023-01/2013-SemanticColor-EuroVis_0.pdf)
9. Schloss y colaboradores (2019), Mapping color to meaning in colormaps. [Schloss Lab](https://schlosslab.discovery.wisc.edu/new-publication-mapping-color-to-meaning-in-colormap-data-visualizations)
10. Muth, colores en guías de estilo. [Datawrapper](https://www.datawrapper.de/blog/colors-for-data-vis-style-guides)
11. Muth, guía de colores y uso del gris. [Datawrapper](https://www.datawrapper.de/blog/colors)
12. Muth, colores para grupos de personas. [Datawrapper](https://www.datawrapper.de/blog/colors-for-race-ethnicity-world-regions)
13. Urban Institute, guía de estilo de gráficas. [urbaninstitute.github.io](https://urbaninstitute.github.io/graphics-styleguide/)
14. Analysis Function, colores en gráficas. [Gobierno del Reino Unido](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-colours-in-charts/)
15. Knaflic, color con intención. [Storytelling with Data](https://www.storytellingwithdata.com/blog/apply-color-thoughtfully-in-your-graphs)
16. Hawkins, franjas de calentamiento. [Climate Lab Book](https://www.climate-lab-book.ac.uk/2018/warming-stripes/)
17. Stevens, mapas bivariados. [joshuastevens.net](https://www.joshuastevens.net/cartography/make-a-bivariate-choropleth-map/)
18. W3C, WCAG 2.2, criterios 1.4.1 y 1.4.11. [w3.org](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
19. Elavsky, Chartability. [chartability.github.io](https://chartability.github.io/POUR-CAF/)
20. Machado, Oliveira y Fernandes (2009), simulación de daltonismo usada en esta página y en el validador.
