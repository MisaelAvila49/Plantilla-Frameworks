// scripts/miniaturas_galeria.mjs
// Miniaturas de la página «Catálogo de formas», tomadas de la implementación
// REAL: abre cada `pagina#ancla` de catalogo/ubicacion.csv en el sitio
// construido (dist/, u OBS_SALIDA) y captura la gráfica completa del cuerpo
// de la figura de esa sección (`section.analisis[aria-labelledby=ancla]
// .figura-cuerpo`, el contenedor que arma figura() en
// src/components/seccion.js), sin sus leyendas, en claro y en oscuro, a 2x y
// con unos 640 px de ancho de figura. Guarda src/catalogo/miniaturas/<id>.png
// y <id>-oscuro.png.
//
// Formas cuya sección todavía no existe (llevan la marca «En construcción»):
//   1. la miniatura del catálogo, catalogo/miniaturas/<id>.png, si la hay;
//   2. si no, la vista previa viva de su receta en el catálogo HTML
//      (dist/catalogo-recetas/CatalogoGraficas.html), sin título ni pie;
//   3. si tampoco, ninguna: la página dibuja la silueta de su ícono de Forma.
// El origen de cada una queda en src/catalogo/miniaturas/origen.json.
//
// Al terminar reduce las PNG a 256 colores (scripts/reducir_miniaturas.py) y
// vuelve a correr scripts/catalogo_datos.mjs, que actualiza
// src/data/catalogo.json y src/catalogo/miniaturas.js. Después hay que volver
// a construir para que entren al sitio:
//
//   npm run build && npm run miniaturas && npm run build
//
// Es idempotente: cada corrida reescribe todas las miniaturas de la lista.
// Sirve dist/ en un puerto libre, así que no choca con los verificadores,
// pero no se corre mientras un build reescribe dist/.
//
// Uso:  npm run miniaturas              todas
//       node scripts/miniaturas_galeria.mjs riel barras   solo esas fichas

import {existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync} from "node:fs";
import path from "node:path";
import {spawnSync} from "node:child_process";
import {servirEstatico} from "./servidor_estatico.mjs";
import {navegador} from "./navegador.mjs";

const RAIZ = path.join(import.meta.dirname, "..");
// OBS_SALIDA: misma variable que observablehq.config.js (build en otra carpeta).
const DIST = path.join(RAIZ, process.env.OBS_SALIDA || "dist");
const SALIDA = path.join(RAIZ, "src", "catalogo", "miniaturas");
const DEL_CATALOGO = path.join(RAIZ, "catalogo", "miniaturas");
const RECETAS = "/catalogo-recetas/CatalogoGraficas.html";
// Con 704 px de ventana el menú lateral se pliega y el cuerpo de la figura
// mide unos 640 px; con 740 px la ficha del catálogo HTML va a una columna y
// su lienzo mide lo mismo.
const VENTANA_GALERIA = 704, VENTANA_RECETAS = 740;
// La miniatura es la GRÁFICA COMPLETA, sin la leyenda (diciembre 2026): antes
// se recortaba la parte de arriba de las figuras altas (80 % del ancho) y en
// las que abren con leyenda la tarjeta mostraba casi solo la leyenda y un
// pedazo del dibujo. Ahora se captura la unión de lo que dibuja la figura
// fuera de sus leyendas, entera aunque sea alta; la tarjeta la encaja con
// object-fit: contain y reducir_miniaturas.py recorta el fondo sobrante.
const MARGEN = 10;
const SOLO = new Set(process.argv.slice(2));

if (!existsSync(path.join(DIST, "index.html"))) { console.error("No existe dist/index.html. Corre primero: npm run build"); process.exit(2); }

// Datos al día: la lista sale de las fichas y de ubicacion.csv.
const nodo = (script) => spawnSync(process.execPath, [path.join(RAIZ, "scripts", script)], {cwd: RAIZ, stdio: "inherit"}).status;
if (nodo("catalogo_datos.mjs") !== 0) process.exit(1);
const {fichas} = JSON.parse(readFileSync(path.join(RAIZ, "src", "data", "catalogo.json"), "utf8"));
const LISTA = fichas.filter((f) => !SOLO.size || SOLO.has(f.id));
if (!LISTA.length) { console.error(`Ninguna ficha con id ${[...SOLO].join(", ")}`); process.exit(1); }
mkdirSync(SALIDA, {recursive: true});
const rutaPng = (id, tema) => path.join(SALIDA, tema === "oscuro" ? `${id}-oscuro.png` : `${id}.png`);
const origenPrevio = (() => { try { return JSON.parse(readFileSync(path.join(SALIDA, "origen.json"), "utf8")); } catch { return {}; } })();
const origen = SOLO.size ? {...origenPrevio} : {};

const srv = await servirEstatico(DIST, 0);
const base = `http://127.0.0.1:${srv.address().port}`;
const nav = await navegador();
const fallos = [];
const hechos = new Map(); // id → {claro, oscuro} (true si se capturó)

// Recorte en coordenadas de documento para una captura de página completa:
// con la página entera no hay panel pegajoso encima ni scroll que mover.
// La caja es la unión de lo visible dentro del contenedor (svg, canvas, img y
// texto) FUERA de las leyendas y de los controles; se acota al contenedor, por
// si una tabla ancha lo desborda. Una leyenda se reconoce por su clase: algún
// segmento «leyenda(s)» o «clave(s)» (leyenda-items, ar-leyendas, he-clave,
// reloj-leyenda…). Mientras se toma la foto las leyendas quedan invisibles
// (sin mover nada): una leyenda pegada arriba del svg asomaba en el margen.
// Lo que una leyenda dibuja DENTRO del svg de la gráfica no se puede separar
// y se queda. Si no queda nada, la caja es el contenedor.
async function medir(page, selector) {
  return await page.evaluate((s) => {
    const raiz = document.querySelector(s);
    if (!raiz) return null;
    const rc = raiz.getBoundingClientRect();
    const LEYENDA = /(^|[-_])(leyendas?|claves?)([-_]|$)/;
    const CONTROL = new Set(["BUTTON", "INPUT", "SELECT", "TEXTAREA", "LABEL", "FORM", "DETAILS"]);
    const esLeyenda = (el) => [...el.classList].some((c) => LEYENDA.test(c));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    const sumar = (r) => {
      if (r.width < 2 || r.height < 2) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    };
    const ocultar = (el) => { el.dataset.miniVisibilidad = el.style.visibility || "-"; el.style.visibility = "hidden"; };
    const recorrer = (el) => {
      if (el !== raiz && (esLeyenda(el) || CONTROL.has(el.tagName))) { ocultar(el); return; }
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) === 0) return;
      const etiqueta = el.tagName.toLowerCase();
      if (etiqueta === "svg" || etiqueta === "canvas" || etiqueta === "img") { sumar(el.getBoundingClientRect()); return; }
      for (const n of el.childNodes) {
        if (n.nodeType === 3 && n.textContent.trim()) {
          const rango = document.createRange(); rango.selectNodeContents(n);
          for (const r of rango.getClientRects()) sumar(r);
        } else if (n.nodeType === 1) recorrer(n);
      }
    };
    recorrer(raiz);
    if (!(x1 > x0)) { x0 = rc.left; y0 = rc.top; x1 = rc.right; y1 = rc.bottom; }
    x0 = Math.max(x0, rc.left); x1 = Math.min(x1, rc.right);
    y0 = Math.max(y0, rc.top); y1 = Math.min(y1, rc.bottom);
    return {x: x0 + scrollX, y: y0 + scrollY, w: x1 - x0, h: y1 - y0};
  }, selector);
}
const restaurar = (page) => page.evaluate(() => {
  for (const el of document.querySelectorAll("[data-mini-visibilidad]")) {
    el.style.visibility = el.dataset.miniVisibilidad === "-" ? "" : el.dataset.miniVisibilidad;
    delete el.dataset.miniVisibilidad;
  }
});
// Captura la caja (si `debe(caja)` lo permite) y devuelve la caja, o null.
async function capturar(page, selector, archivo, debe = () => true) {
  const caja = await medir(page, selector);
  const ok = caja && caja.w >= 50 && caja.h >= 50 && debe(caja);
  if (ok) await page.screenshot({path: archivo, fullPage: true, animations: "disabled",
    clip: {x: Math.max(0, caja.x - MARGEN), y: Math.max(0, caja.y - MARGEN), width: caja.w + 2 * MARGEN, height: caja.h + 2 * MARGEN}});
  await restaurar(page);
  return ok ? caja : null;
}

// Tamaño al que se verá la gráfica en la caja 8:5 de la tarjeta (interior de
// unos 312 x 188 px a 1366): px de pantalla por px de la figura. Una figura
// alta en una caja apaisada queda diminuta; muchas se reacomodan al ancho
// (facetas, flores, abanicos) y a 1320 px salen apaisadas. Por eso las que
// quedan limitadas por el alto se vuelven a medir con la figura a 836 px
// (ventana de 900) y a 1320 px (ventana de 1900), y se toma la que se vea más
// grande, si mejora al menos 15 %: un ancho mayor achica el texto.
const CAJA_TARJETA = {w: 312, h: 188};
const escalaEn = (c) => Math.min(CAJA_TARJETA.w / (c.w + 2 * MARGEN), CAJA_TARJETA.h / (c.h + 2 * MARGEN));
const VENTANAS_ALTERNAS = [900, 1900];
const MEJORA = 1.15;

// Abre la sección de la ficha en la página ya cargada y espera su figura.
// Devuelve el selector del cuerpo o null (con el fallo anotado si aplica).
async function prepararSeccion(page, f, anotar = true) {
  const sel = `section.analisis[aria-labelledby="${f.ancla}"] .figura-cuerpo`;
  // El ancla del índice (h2 estático) dice si la sección existe; la
  // sección la arma después una celda que espera sus datos.
  if (!(await page.evaluate((a) => Boolean(document.getElementById(a)), f.ancla))) return null;
  try { await page.waitForSelector(`section.analisis[aria-labelledby="${f.ancla}"]`, {state: "attached", timeout: 45000}); }
  catch { if (anotar) fallos.push(`${f.id}: ${f.pagina} tiene el ancla #${f.ancla} pero no su sección`); return null; }
  await page.evaluate((a) => document.getElementById(a)?.scrollIntoView({block: "start"}), f.ancla);
  try {
    await page.waitForFunction((s) => { const c = document.querySelector(s); return c && c.querySelector("svg, canvas, img") && c.getBoundingClientRect().height > 80; }, sel, {timeout: 20000});
  } catch { if (anotar) fallos.push(`${f.id}: la sección ${f.pagina}#${f.ancla} existe pero su figura no se dibujó`); return null; }
  await page.waitForTimeout(1200);
  await page.mouse.move(1, 1);
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(250);
  return sel;
}
async function abrirPagina(ctx, pagina) {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`  error en ${pagina}: ${e.message}`));
  await page.goto(base + pagina, {waitUntil: "load", timeout: 120000});
  await page.waitForFunction(() => !document.querySelector("observablehq-loading"), null, {timeout: 90000}).catch(() => {});
  // Paneles quietos y globo oculto: la captura es solo la figura.
  await page.addStyleTag({content: ".panel-filtros{position:static!important}.globo-tarjeta{display:none!important}"});
  return page;
}
// Dos formas en la misma ancla (una implementada y otra por hacer): la
// sección es de la implementada.
const esDuenia = (f) => { const d = fichas.find((g) => g.pagina === f.pagina && g.ancla === f.ancla && g.enGaleria); return !d || d.id === f.id; };

for (const tema of ["claro", "oscuro"]) {
  const escalas = new Map(); // id → {escala, alta} de la captura vigente
  // -------------------------------------------------- 1. secciones de la galería
  const ctx = await nav.newContext({viewport: {width: VENTANA_GALERIA, height: 1000}, deviceScaleFactor: 2, reducedMotion: "reduce"});
  await ctx.addInitScript((m) => { try { localStorage.setItem("sdi-tema", m); } catch {} }, tema);
  const porPagina = Map.groupBy(LISTA, (f) => f.pagina);
  for (const [pagina, lista] of porPagina) {
    if (!existsSync(path.join(DIST, pagina.replace(/^\//, "") + ".html"))) continue;
    const page = await abrirPagina(ctx, pagina);
    for (const f of lista) {
      if (!esDuenia(f)) continue;
      const sel = await prepararSeccion(page, f);
      if (!sel) continue;
      const caja = await capturar(page, sel, rutaPng(f.id, tema));
      if (caja) {
        (hechos.get(f.id) ?? hechos.set(f.id, {}).get(f.id))[tema] = true;
        escalas.set(f.id, {escala: escalaEn(caja), alta: caja.h / caja.w > CAJA_TARJETA.h / CAJA_TARJETA.w});
        origen[f.id] = "galeria";
        console.log(`${tema.padEnd(6)} ${f.id.padEnd(22)} galería  ${pagina}#${f.ancla}  ${Math.round(caja.w)}x${Math.round(caja.h)}`);
      } else fallos.push(`${f.id}: no se pudo recortar ${sel}`);
    }
    await page.close();
  }
  await ctx.close();

  // -------------------------- 1b. las altas, otra vez con la figura más ancha
  // Limitadas por el alto: la caja de la tarjeta las encoge por su altura.
  const altas = LISTA.filter((f) => escalas.get(f.id)?.alta);
  for (const ventana of VENTANAS_ALTERNAS) {
    if (!altas.length) break;
    const ctxA = await nav.newContext({viewport: {width: ventana, height: 1000}, deviceScaleFactor: 2, reducedMotion: "reduce"});
    await ctxA.addInitScript((m) => { try { localStorage.setItem("sdi-tema", m); } catch {} }, tema);
    for (const [pagina, lista] of Map.groupBy(altas, (f) => f.pagina)) {
      const page = await abrirPagina(ctxA, pagina);
      for (const f of lista) {
        const sel = await prepararSeccion(page, f, false);
        if (!sel) continue;
        const antes = escalas.get(f.id);
        const caja = await capturar(page, sel, rutaPng(f.id, tema), (c) => escalaEn(c) >= antes.escala * MEJORA);
        if (caja) {
          escalas.set(f.id, {escala: escalaEn(caja), alta: true});
          console.log(`${tema.padEnd(6)} ${f.id.padEnd(22)} más ancha (ventana ${ventana})  ${Math.round(caja.w)}x${Math.round(caja.h)}, se ve ${Math.round((escalaEn(caja) / antes.escala - 1) * 100)} % más grande`);
        }
      }
      await page.close();
    }
    await ctxA.close();
  }

  // ----------------------------------- 2. respaldo para lo que no tiene sección
  const pendientes = LISTA.filter((f) => !hechos.get(f.id)?.[tema]);
  for (const f of pendientes) if (f.enGaleria) fallos.push(`${f.id}: está en la galería pero no se encontró ${f.pagina}#${f.ancla}`);
  const sinCopia = [];
  for (const f of pendientes) {
    const desde = path.join(DEL_CATALOGO, tema === "oscuro" ? `${f.id}-oscuro.png` : `${f.id}.png`);
    if (existsSync(desde)) {
      copyFileSync(desde, rutaPng(f.id, tema));
      origen[f.id] = "catalogo";
      console.log(`${tema.padEnd(6)} ${f.id.padEnd(22)} catálogo (miniatura)`);
    } else sinCopia.push(f);
  }
  const conReceta = sinCopia.filter((f) => f.receta);
  if (conReceta.length && existsSync(path.join(DIST, RECETAS))) {
    const ctxR = await nav.newContext({viewport: {width: VENTANA_RECETAS, height: 1000}, deviceScaleFactor: 2, reducedMotion: "reduce"});
    await ctxR.addInitScript((m) => { try { localStorage.setItem("catalogo-tema", m); } catch {} }, tema);
    const page = await ctxR.newPage();
    await page.goto(base + RECETAS, {waitUntil: "load", timeout: 120000});
    const listo = await page.waitForFunction(() => typeof window.dibujarTodas === "function", null, {timeout: 30000}).then(() => true, () => false);
    if (listo) {
      await page.evaluate(() => window.dibujarTodas());
      // Solo la gráfica: sin el título, el subtítulo ni el pie de la receta.
      await page.addStyleTag({content: ".lienzo{border-top:0!important;padding-top:0!important}.lienzo figure>:is(h2,h3,p,figcaption),.lienzo>:is(h3,p),.lienzo .miniatura figcaption{display:none!important}"});
      await page.waitForTimeout(800);
      await page.mouse.move(1, 1);
      for (const f of conReceta) {
        const sel = `#ficha-${f.id} .lienzo`;
        const ok = await page.evaluate((s) => { const c = document.querySelector(s); return Boolean(c?.querySelector("svg, canvas") && !c.querySelector(".error")); }, sel);
        if (ok && (await capturar(page, sel, rutaPng(f.id, tema)))) {
          origen[f.id] = "receta";
          console.log(`${tema.padEnd(6)} ${f.id.padEnd(22)} catálogo (receta viva)`);
        } else sinCopia.push({...f, receta: false});
      }
    } else console.log("  el catálogo HTML no cargó sus librerías (¿sin red?): se usan siluetas");
    await ctxR.close();
  }
  // ------------------------------------------------ 3. sin nada: silueta
  for (const f of new Map(sinCopia.map((x) => [x.id, x])).values()) {
    if (f.receta && origen[f.id] === "receta") continue;
    rmSync(rutaPng(f.id, tema), {force: true});
    if (tema === "claro") delete origen[f.id];
    console.log(`${tema.padEnd(6)} ${f.id.padEnd(22)} silueta del ícono`);
  }
}
await nav.close(); srv.close();

writeFileSync(path.join(SALIDA, "origen.json"), JSON.stringify(Object.fromEntries(Object.entries(origen).sort()), null, 1) + "\n");
const py = spawnSync(process.platform === "win32" ? "python" : "python3", ["-I", path.join(RAIZ, "scripts", "reducir_miniaturas.py"), ...SOLO], {cwd: RAIZ, encoding: "utf8"});
console.log((py.stdout || "").trim() || `reducir_miniaturas: no corrió (${(py.stderr || "").trim().split("\n").pop()})`);
nodo("catalogo_datos.mjs");

const cuenta = (o) => Object.values(origen).filter((x) => x === o).length;
console.log(`\nMiniaturas: ${cuenta("galeria")} de la galería, ${cuenta("catalogo")} de la miniatura del catálogo, ${cuenta("receta")} de la receta viva; ${LISTA.length - Object.keys(origen).filter((k) => LISTA.some((f) => f.id === k)).length} con silueta.`);
console.log("Vuelve a construir (npm run build) para que entren al sitio.");
if (fallos.length) {
  console.log(`\nFALLOS (${fallos.length}):`);
  for (const x of fallos) console.log("  - " + x);
  process.exit(1);
}
