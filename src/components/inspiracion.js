// src/components/inspiracion.js
// Página «Inspiración» (/inspiracion): las capturas de las gráficas de
// referencia de donde salieron las formas del catálogo. Recibe
// src/data/inspiracion.json (lo genera scripts/inspiracion.mjs) y el mapa de
// miniaturas de src/inspiracion/miniaturas.js.
//
// El menú es el del Catálogo de formas (src/components/catalogo.js), con sus
// mismas clases de catalogo.css: pestañas APG con activación automática,
// píldoras con la cuenta según los DEMÁS filtros, opciones sin capturas
// deshabilitadas, buscador sin acentos, chips de filtros activos, «Quitar
// filtros» y la selección en la URL (?vista=origen&origen=atlante&q=red).
// Aquí las pestañas filtran por origen, familia y función de la forma
// relacionada y por relación (Inspirado en o Ejemplo).
//
// Las capturas se agrupan por función y, dentro, por forma del catálogo. Cada
// forma es un bloque con ancla #ficha-<id> (la galería enlaza ahí) y cada
// captura lleva #captura-<id> en su primera aparición. Al llegar con una de
// esas anclas se quitan los filtros que la ocultan, se desplaza hasta ella y
// se resalta. Las capturas que no llevaron a ninguna forma van al final, en
// «Otras gráficas que no se usaron».
//
// Clic en una miniatura abre la imagen ampliada en un <dialog> modal: es la
// misma miniatura publicada (320 px), no la captura completa, que no está en
// el repositorio por derechos de autor.

import {FAMILIAS, FUNCIONES} from "./catalogo-clasificacion.js";

const RAIZ = () => globalThis.__RAIZ ?? "./";
const escapar = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const sinAcentos = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const suave = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

const ORIGENES = [
  {id: "atlante", nombre: "Atlante del agua", desc: "Páginas del libro Atlante geopolitico dell'acqua (Hoepli, 2019) de Emanuele Bompan y Marirosa Iannelli, con visualizaciones de Federica Fragapane y cartografía de Riccardo Pravettoni."},
  {id: "dispatch", nombre: "Data Vis Dispatch", desc: "Gráficas reseñadas en el boletín semanal de Datawrapper y en sus Weekly Charts."},
  {id: "autores", nombre: "Autores", desc: "Piezas de Nadieh Bremer, Federica Fragapane, Marco Hernández, Lázaro Gamio, Shirley Wu y Fernando G. Baptista."},
  {id: "referencias", nombre: "Galerías y documentación", desc: "Ejemplos de la galería de D3 y de Observable, Data Viz Project, Datawrapper y otros proyectos de referencia."},
];
const RELACIONES = [
  {id: "inspirado", valor: "Inspirado en", nombre: "Inspirado en", desc: "La forma del catálogo se construyó a partir de esta pieza."},
  {id: "ejemplo", valor: "Ejemplo", nombre: "Ejemplo", desc: "La pieza muestra la misma forma hecha por otros, o una ficha de tipos que la describe."},
];
const DIMENSIONES = [
  {id: "origen", nombre: "Origen", lista: ORIGENES, ayuda: "De dónde se tomó la captura. Atlante es el libro escaneado, Data Vis Dispatch reúne lo reseñado por Datawrapper, Autores son piezas de diseñadoras y diseñadores de referencia y Galerías reúne ejemplos y fichas de tipos."},
  {id: "familia", nombre: "Familia", lista: FAMILIAS, ayuda: "La familia de la forma del catálogo con la que se relaciona la captura. Las que no se usaron no tienen familia."},
  {id: "funcion", nombre: "Función", lista: FUNCIONES, ayuda: "Lo que muestra la forma relacionada. Una captura puede servir a varias formas: el número de cada botón las cuenta todas."},
  {id: "relacion", nombre: "Relación", lista: RELACIONES, ayuda: "Inspirado en quiere decir que la forma salió de esa pieza. Ejemplo quiere decir que la pieza muestra la misma forma hecha por otros."},
];
const DIM = Object.fromEntries(DIMENSIONES.map((d) => [d.id, d]));
const VISTAS = ["todas", ...DIMENSIONES.map((d) => d.id)];
const nombreDe = (dim, id) => DIM[dim].lista.find((o) => o.id === id)?.nombre ?? id;

export function inspiracion({capturas, formas}, {miniaturas = {}} = {}) {
  // --------------------------------------------------------------- capturas
  const relId = (v) => RELACIONES.find((r) => r.valor === v)?.id;
  const LISTA = capturas.map((c) => {
    const fs = c.fichas.map((f) => formas[f]).filter(Boolean);
    const x = {
      ...c,
      origen: [c.origen], _origen: c.origen,
      familia: [...new Set(fs.flatMap((f) => f.familia))],
      funcion: [...new Set(fs.flatMap((f) => f.funcion))],
      relacion: c.usada ? [relId(c.relacion)] : [],
      _relacion: c.relacion,
    };
    x._texto = sinAcentos([c.titulo, c.fuente, c.fecha, c.tecnica, nombreDe("origen", c.origen), ...fs.map((f) => f.nombre)].join(" "));
    return x;
  });
  const POR_ID = Object.fromEntries(LISTA.map((c) => [c.id, c]));

  // ----------------------------------------------------------------- estado
  const estado = {vista: "todas", origen: null, familia: null, funcion: null, relacion: null, texto: ""};
  function leerURL() {
    const p = new URLSearchParams(location.search);
    estado.vista = VISTAS.includes(p.get("vista")) ? p.get("vista") : "todas";
    for (const d of DIMENSIONES) { const v = p.get(d.id); estado[d.id] = d.lista.some((o) => o.id === v) ? v : null; }
    estado.texto = (p.get("q") ?? "").trim();
  }
  function escribirURL() {
    const p = new URLSearchParams();
    if (estado.vista !== "todas") p.set("vista", estado.vista);
    for (const d of DIMENSIONES) if (estado[d.id]) p.set(d.id, estado[d.id]);
    if (estado.texto) p.set("q", estado.texto);
    const s = p.toString();
    // El ancla se conserva: es la que trae a alguien desde la galería.
    const url = location.pathname + (s ? `?${s}` : "") + location.hash;
    if (url !== location.pathname + location.search + location.hash) history.replaceState(history.state, "", url);
  }
  function cumple(c, excepto = null) {
    for (const d of DIMENSIONES) if (d.id !== excepto && estado[d.id] && !c[d.id].includes(estado[d.id])) return false;
    if (estado.texto && !c._texto.includes(sinAcentos(estado.texto))) return false;
    return true;
  }
  const hayFiltros = () => DIMENSIONES.some((d) => estado[d.id]) || Boolean(estado.texto);
  function quitarFiltros() {
    for (const d of DIMENSIONES) estado[d.id] = null;
    estado.texto = "";
  }

  // ------------------------------------------------------------------ barra
  const nodo = document.createElement("div");
  nodo.className = "cat insp";
  const cuentaOpcion = () => `<span class="cat-cuenta-opcion"><span class="solo-lector">, </span><span data-cuenta>0</span><span class="solo-lector"> capturas</span></span>`;
  const pestanas = [{id: "todas", nombre: "Todas"}, ...DIMENSIONES];
  nodo.innerHTML = `
    <div class="cat-barra" role="search" aria-label="Filtrar las capturas">
      <div class="cat-barra-fila">
        <div class="cat-pestanas" role="tablist" aria-label="Buscar capturas por">${pestanas.map((p) => `<button class="cat-pestana" role="tab" type="button" id="insp-pestana-${p.id}" data-vista="${p.id}"
          aria-controls="insp-panel-${p.id}" aria-selected="false" tabindex="-1">${p.nombre}<span class="cat-pestana-marca" data-marca hidden></span></button>`).join("")}</div>
        <span class="cat-cuenta" role="status" aria-live="polite"></span>
      </div>
      <div class="cat-paneles">
        <div class="cat-panel" role="tabpanel" id="insp-panel-todas" aria-labelledby="insp-pestana-todas" tabindex="0">
          <p class="cat-ayuda">Todas las capturas que cumplen los filtros, agrupadas por la función y la forma del catálogo con la que se relacionan. Las pestañas filtran por origen, por familia o función de la forma y por relación.</p>
        </div>
        ${DIMENSIONES.map((d) => `<div class="cat-panel" role="tabpanel" id="insp-panel-${d.id}" aria-labelledby="insp-pestana-${d.id}" hidden>
          <p class="cat-ayuda">${escapar(d.ayuda)}</p>
          <ul class="cat-opciones" aria-label="${d.nombre}">${d.lista.map((o) => `<li><button class="cat-pildora" type="button" data-dim="${d.id}" data-valor="${o.id}" aria-pressed="false" title="${escapar(o.desc)}">${escapar(o.nombre)} ${cuentaOpcion()}</button></li>`).join("")}</ul></div>`).join("")}
      </div>
      <div class="cat-fila">
        <input class="cat-buscar" type="search" placeholder="Buscar captura, autor o forma" aria-label="Buscar captura, autor o forma" autocomplete="off">
        <div class="cat-activos" hidden></div>
        <button class="cat-boton cat-quitar" type="button">Quitar filtros</button>
      </div>
    </div>
    <ul class="cat-indice" aria-label="Grupos de la vista actual"></ul>
    <div class="insp-grupos"></div>
    <p class="cat-vacio" hidden>Ninguna captura coincide con esos filtros. Quita alguno o borra la búsqueda.</p>
    <section class="insp-no-usadas" aria-labelledby="no-usadas">
      <h2 id="no-usadas" class="insp-h2" tabindex="-1">Otras gráficas que no se usaron <span class="cat-grupo-cuenta" data-cuenta-no-usadas></span></h2>
      <p class="cat-grupo-desc">Capturas que guardamos del Data Vis Dispatch y páginas del Atlante que no se convirtieron en una forma del catálogo. Quedan aquí como ideas para más adelante.</p>
      <div class="insp-no-usadas-cuerpo"></div>
      <p class="insp-aviso-no-usadas" hidden>Estas capturas no tienen forma del catálogo, así que los filtros de familia, función y relación las ocultan.</p>
    </section>
    <dialog class="insp-dialogo" aria-labelledby="insp-dialogo-titulo">
      <div class="insp-dialogo-caja">
        <button class="cat-boton insp-cerrar" type="button">Cerrar</button>
        <figure>
          <img class="insp-dialogo-img" alt="">
          <figcaption>
            <p class="insp-dialogo-titulo" id="insp-dialogo-titulo"></p>
            <p class="insp-dialogo-fuente"></p>
            <p class="insp-dialogo-nota">Vista reducida. La pieza completa está en su publicación original.</p>
          </figcaption>
        </figure>
      </div>
    </dialog>`;
  const $ = (s) => nodo.querySelector(s);
  const $$ = (s) => [...nodo.querySelectorAll(s)];

  // Una opción sin ninguna captura no se ofrece.
  for (const d of DIMENSIONES) for (const o of d.lista) {
    if (!LISTA.some((c) => c[d.id].includes(o.id))) nodo.querySelector(`[data-dim="${d.id}"][data-valor="${o.id}"]`).closest("li").remove();
  }

  // Pestañas: patrón APG con activación automática, flechas, Inicio y Fin.
  const tl = $(".cat-pestanas");
  tl.addEventListener("click", (e) => { const b = e.target.closest("[role=tab]"); if (b) { estado.vista = b.dataset.vista; actualizar(); } });
  tl.addEventListener("keydown", (e) => {
    const tabs = [...tl.querySelectorAll("[role=tab]")], i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const j = {ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1}[e.key];
    if (j == null) return;
    e.preventDefault(); tabs[j].focus(); estado.vista = tabs[j].dataset.vista; actualizar();
  });
  $(".cat-paneles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-dim]");
    if (!b || b.disabled) return;
    estado[b.dataset.dim] = estado[b.dataset.dim] === b.dataset.valor ? null : b.dataset.valor;
    actualizar();
  });
  $(".cat-buscar").addEventListener("input", (e) => { estado.texto = e.target.value.trim(); actualizar(); });
  $(".cat-activos").addEventListener("click", (e) => {
    const b = e.target.closest("[data-quitar]");
    if (!b) return;
    estado[b.dataset.quitar] = null;
    actualizar();
  });
  $(".cat-quitar").addEventListener("click", () => { quitarFiltros(); $(".cat-buscar").value = ""; actualizar(); });
  $(".cat-indice").addEventListener("click", (e) => {
    const a = e.target.closest("a[data-grupo]");
    if (!a) return;
    e.preventDefault();
    const h = nodo.querySelector(`#${a.dataset.grupo} > h2`) ?? nodo.querySelector(`#${a.dataset.grupo}`);
    h?.scrollIntoView({behavior: suave()});
    h?.focus({preventScroll: true});
  });

  // ----------------------------------------------------------- tarjetas
  const vistas = new Set(); // la primera aparición de una captura lleva su id
  function tarjeta(c, fichaActual = null) {
    const primera = !vistas.has(c.id);
    vistas.add(c.id);
    const src = c.miniatura && miniaturas[c.miniatura];
    const mini = src
      ? `<button class="insp-mini" type="button" data-ampliar="${escapar(c.id)}"><span class="solo-lector">Ampliar la imagen: </span><img src="${escapar(src)}" alt="${escapar(c.titulo)}" loading="lazy" decoding="async" width="${c.ancho}" height="${c.alto}"></button>`
      : `<div class="insp-mini insp-mini-vacia"><span>${c.url ? "Sin captura: la página no se pudo capturar. Abre el enlace para verla." : "Sin captura ni enlace público."}</span></div>`;
    const sello = c.usada
      ? `<span class="cat-sello ${c._relacion === "Ejemplo" ? "cat-sello-obra" : "cat-sello-galeria"}">${escapar(c._relacion)}</span>`
      : "";
    const enlace = c.url
      ? `<a class="insp-externo" href="${escapar(c.url)}" target="_blank" rel="noopener">${c._origen === "atlante" ? "Ver el libro en la editorial" : "Ver la pieza original"}<span class="solo-lector"> (se abre en otra pestaña)</span> <span aria-hidden="true">↗</span></a>`
      : `<span class="insp-sin-enlace">Sin enlace público</span>`;
    const otras = c.fichas.filter((f) => f !== fichaActual && formas[f]);
    const tambien = otras.length
      ? `<p class="insp-tambien">${fichaActual ? "También en" : "Formas"}: ${otras.map((f) => `<a href="#ficha-${f}">${escapar(formas[f].nombre)}</a>`).join(", ")}</p>`
      : "";
    return `<li class="cat-item"><article class="insp-tarjeta"${primera ? ` id="captura-${escapar(c.id)}"` : ""} data-captura="${escapar(c.id)}">
      ${mini}
      <span class="cat-meta">${sello}<span>${escapar(nombreDe("origen", c._origen))}</span></span>
      <p class="insp-titulo">${escapar(c.titulo)}</p>
      <p class="insp-fuente">${escapar(c.fuente)}${c.fecha ? ` <span class="insp-fecha">· ${escapar(c.fecha)}</span>` : ""}</p>
      ${c.tecnica ? `<p class="insp-tecnica">${escapar(c.tecnica)}</p>` : ""}
      ${tambien}
      ${enlace}
    </article></li>`;
  }
  function bloqueFicha(id, lista) {
    const f = formas[id];
    const galeria = f.destino
      ? `<a class="insp-ir" href="${escapar(RAIZ() + f.destino)}">Ver la forma en la galería <span aria-hidden="true">→</span></a>`
      : `<span class="insp-ir insp-ir-pendiente">Llegará a ${escapar(f.paginaNombre ?? "la galería")}</span>`;
    return `<section class="insp-ficha" id="ficha-${escapar(id)}" aria-labelledby="insp-ficha-${escapar(id)}">
      <div class="insp-ficha-cabeza">
        <h3 id="insp-ficha-${escapar(id)}" tabindex="-1">${escapar(f.nombre)} <span class="cat-grupo-cuenta">${lista.length}</span></h3>
        <span class="insp-ficha-enlaces">${galeria}<a class="insp-ir insp-ir-2" href="${escapar(RAIZ())}catalogo?q=${encodeURIComponent(f.nombre)}">Ficha en el catálogo</a></span>
      </div>
      <ul class="cat-rejilla insp-rejilla">${lista.map((c) => tarjeta(c, id)).join("")}</ul>
    </section>`;
  }

  // ------------------------------------------------- agrupar, filtrar, pintar
  function actualizar() {
    const visibles = LISTA.filter((c) => cumple(c));
    const usadas = visibles.filter((c) => c.usada), noUsadas = visibles.filter((c) => !c.usada);
    // Fichas con al menos una captura visible, agrupadas por su función
    // (la elegida en el filtro, o la primera de la ficha).
    const fichasVis = new Map();
    for (const c of usadas) for (const f of c.fichas) {
      if (!formas[f]) continue;
      if (estado.familia && !formas[f].familia.includes(estado.familia)) continue;
      if (estado.funcion && !formas[f].funcion.includes(estado.funcion)) continue;
      if (!fichasVis.has(f)) fichasVis.set(f, []);
      fichasVis.get(f).push(c);
    }
    const sinImagen = (f) => (fichasVis.get(f).some((c) => c.miniatura && miniaturas[c.miniatura]) ? 0 : 1);
    const funcionDe = (f) => (estado.funcion && formas[f].funcion.includes(estado.funcion) ? estado.funcion : formas[f].funcion[0]);
    const ordenRel = (c) => (c._relacion === "Ejemplo" ? 1 : 0);
    const grupos = FUNCIONES.map((g) => ({
      ...g,
      // Por nombre, con las formas que no tienen ninguna imagen al final.
      fichas: [...fichasVis.keys()].filter((f) => funcionDe(f) === g.id).sort((a, b) =>
        sinImagen(a) - sinImagen(b) || formas[a].nombre.localeCompare(formas[b].nombre, "es")),
    })).filter((g) => g.fichas.length);

    vistas.clear();
    $(".insp-grupos").innerHTML = grupos.map((g) => `<section class="cat-grupo insp-grupo" id="grupo-${g.id}" aria-labelledby="insp-titulo-${g.id}">
        <h2 class="cat-grupo-titulo" id="insp-titulo-${g.id}" tabindex="-1">${escapar(g.nombre)} <span class="cat-grupo-cuenta">${g.fichas.length} ${g.fichas.length === 1 ? "forma" : "formas"}</span></h2>
        <p class="cat-grupo-desc">${escapar(g.desc)}</p>
        ${g.fichas.map((f) => bloqueFicha(f, fichasVis.get(f).sort((a, b) => ordenRel(a) - ordenRel(b)))).join("")}
      </section>`).join("");

    // Sin usar: por origen.
    const filtroForma = Boolean(estado.familia || estado.funcion || estado.relacion);
    const porOrigen = ORIGENES.map((o) => ({...o, lista: filtroForma ? [] : noUsadas.filter((c) => c._origen === o.id)})).filter((o) => o.lista.length);
    $(".insp-no-usadas-cuerpo").innerHTML = porOrigen.map((o) => `<h3 class="insp-h3">${escapar(o.nombre)} <span class="cat-grupo-cuenta">${o.lista.length}</span></h3>
      <ul class="cat-rejilla insp-rejilla">${o.lista.map((c) => tarjeta(c)).join("")}</ul>`).join("");
    const nNo = porOrigen.reduce((s, o) => s + o.lista.length, 0);
    $("[data-cuenta-no-usadas]").textContent = nNo;
    $(".insp-aviso-no-usadas").hidden = !(filtroForma && LISTA.some((c) => !c.usada));
    const indice = [...grupos.map((g) => [`grupo-${g.id}`, g.nombre, g.fichas.length]), ["no-usadas", "No se usaron", nNo]];
    $(".cat-indice").innerHTML = indice.map(([id, t, n]) => `<li><a href="#${id}" data-grupo="${id}">${escapar(t)}</a> <span>${n}</span></li>`).join("");
    $(".cat-vacio").hidden = usadas.length + nNo > 0;

    const n = (filtroForma ? usadas : visibles).length;
    $(".cat-cuenta").innerHTML = `<b>${n}</b> ${n === 1 ? "captura" : "capturas"} de ${LISTA.length} · ${fichasVis.size} ${fichasVis.size === 1 ? "forma" : "formas"}`;

    for (const t of $$("[role=tab]")) {
      const sel = t.dataset.vista === estado.vista;
      t.setAttribute("aria-selected", String(sel));
      t.tabIndex = sel ? 0 : -1;
      const marca = t.querySelector("[data-marca]"), activo = estado[t.dataset.vista];
      marca.hidden = !activo;
      marca.innerHTML = activo ? `1<span class="solo-lector"> filtro activo</span>` : "";
    }
    for (const p of $$("[role=tabpanel]")) p.hidden = p.id !== `insp-panel-${estado.vista}`;

    for (const d of DIMENSIONES) {
      const base = LISTA.filter((c) => cumple(c, d.id));
      for (const b of $$(`[data-dim="${d.id}"]`)) {
        const k = base.filter((c) => c[d.id].includes(b.dataset.valor)).length;
        const pulsado = estado[d.id] === b.dataset.valor;
        b.setAttribute("aria-pressed", String(pulsado));
        b.disabled = !pulsado && k === 0;
        b.querySelector("[data-cuenta]").textContent = k;
      }
    }
    if ($(".cat-buscar").value.trim() !== estado.texto) $(".cat-buscar").value = estado.texto;
    const activos = DIMENSIONES.filter((d) => estado[d.id]);
    const caja = $(".cat-activos");
    caja.hidden = !activos.length;
    caja.innerHTML = activos.length ? `<span>Filtros:</span>` + activos.map((d) =>
      `<button class="cat-activo" type="button" data-quitar="${d.id}" aria-label="Quitar el filtro ${d.nombre}: ${escapar(nombreDe(d.id, estado[d.id]))}">${escapar(d.nombre)}: ${escapar(nombreDe(d.id, estado[d.id]))}<span aria-hidden="true">×</span></button>`).join("") : "";
    $(".cat-quitar").disabled = !hayFiltros();
    nodo.dataset.visibles = String(n);
    escribirURL();
  }

  // ---------------------------------------------------------------- diálogo
  const dialogo = $(".insp-dialogo");
  nodo.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ampliar]");
    if (!b) return;
    const c = POR_ID[b.dataset.ampliar];
    const img = dialogo.querySelector("img");
    img.src = miniaturas[c.miniatura];
    img.alt = c.titulo;
    img.width = c.ancho; img.height = c.alto;
    // Se amplía al doble como mucho: más grande solo se vería borrosa.
    img.style.width = `min(${c.ancho * 2}px, 86vw)`;
    img.style.maxHeight = "72vh";
    dialogo.querySelector(".insp-dialogo-titulo").textContent = c.titulo;
    dialogo.querySelector(".insp-dialogo-fuente").innerHTML = `${escapar(c.fuente)}${c.fecha ? ` · ${escapar(c.fecha)}` : ""}${c.url ? ` · <a href="${escapar(c.url)}" target="_blank" rel="noopener">Ver la pieza original<span class="solo-lector"> (se abre en otra pestaña)</span> <span aria-hidden="true">↗</span></a>` : ""}`;
    dialogo.showModal();
    dialogo.querySelector(".insp-cerrar").focus();
  });
  dialogo.querySelector(".insp-cerrar").addEventListener("click", () => dialogo.close());
  // Clic en el fondo (fuera de la caja) cierra.
  dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });

  // ------------------------------------------------------------- anclas
  // #ficha-<id> y #captura-<id>: si un filtro la oculta, se quitan los
  // filtros; luego se desplaza hasta ella, se enfoca y se resalta.
  function irAlAncla() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (!/^(ficha|captura)-/.test(h)) return;
    let destino = nodo.querySelector(`[id="${CSS.escape(h)}"]`);
    if (!destino && hayFiltros()) { quitarFiltros(); actualizar(); destino = nodo.querySelector(`[id="${CSS.escape(h)}"]`); }
    if (!destino) return;
    destino.scrollIntoView({behavior: suave(), block: "start"});
    (destino.querySelector("h3") ?? destino).focus?.({preventScroll: true});
    destino.classList.remove("insp-resaltado");
    void destino.offsetWidth;
    destino.classList.add("insp-resaltado");
    setTimeout(() => destino.classList.remove("insp-resaltado"), 4000);
  }
  addEventListener("hashchange", irAlAncla);
  // El nodo se inserta en la página después de devolverse: se espera a que
  // esté en el documento para buscar el ancla.
  let intentos = 0;
  (function esperar() {
    if (nodo.isConnected) requestAnimationFrame(() => requestAnimationFrame(irAlAncla));
    else if (intentos++ < 100) setTimeout(esperar, 50);
  })();

  leerURL();
  actualizar();
  return nodo;
}
