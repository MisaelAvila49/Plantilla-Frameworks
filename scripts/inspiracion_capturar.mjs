// scripts/inspiracion_capturar.mjs
// Captura con el navegador del proyecto (Edge o Chrome por playwright-core)
// las piezas de autores y galerías de la página «Inspiración» que no tenían
// captura guardada: las entradas de catalogo/inspiracion/capturas.mjs con el
// campo `web`. Guarda la captura a tamaño completo en
// catalogo/referencias/web/<id>.png, carpeta IGNORADA por git (derechos de
// sus autores). La miniatura publicable la hace después
// scripts/inspiracion_miniaturas.py.
//
//   node scripts/inspiracion_capturar.mjs            las que faltan
//   node scripts/inspiracion_capturar.mjs --todas    rehace todas
//   node scripts/inspiracion_capturar.mjs <id> ...   solo esas
//
// No salta bloqueos: si la página responde con error, pide iniciar sesión,
// muestra un muro de pago o una comprobación anti robots, se anota y se deja
// solo el enlace. Campos de `web` en la tabla: selector (CSS de la pieza),
// esperar (ms tras cargar), pantalla (true: captura la ventana), escape
// (true: cierra con Escape un aviso que tapa la pieza) y captura (dirección
// alternativa de la misma pieza para tomar la imagen). El registro de cada intento queda en
// catalogo/referencias/web/_registro.json.
import {mkdirSync, existsSync, writeFileSync} from "node:fs";
import path from "node:path";
import {navegador} from "./navegador.mjs";
import {CAPTURAS} from "../catalogo/inspiracion/capturas.mjs";

const RAIZ = path.join(import.meta.dirname, "..");
const DESTINO = path.join(RAIZ, "catalogo", "referencias", "web");
mkdirSync(DESTINO, {recursive: true});

const args = process.argv.slice(2);
const todas = args.includes("--todas");
const ids = args.filter((a) => !a.startsWith("--"));
const lista = CAPTURAS.filter((c) => c.web && c.url && (ids.length ? ids.includes(c.id) : todas || !existsSync(path.join(RAIZ, "catalogo", "referencias", c.archivo))));
console.log(`inspiracion_capturar: ${lista.length} páginas por capturar`);

// Señales de que la página no muestra la pieza: no se intenta rodearlas.
const BLOQUEO = /just a moment|attention required|access denied|verify you are human|are you a robot|captcha|log in to continue|sign in to continue|subscribe to continue|create a free account|403 forbidden|404 not found|page not found/i;

const nav = await navegador();
const ctx = await nav.newContext({viewport: {width: 1366, height: 900}, deviceScaleFactor: 1, locale: "es-MX", reducedMotion: "reduce"});
const registro = [];
for (const c of lista) {
  const page = await ctx.newPage();
  const r = {id: c.id, url: c.url, estado: "", detalle: ""};
  try {
    // `web.captura`: otra dirección de la MISMA pieza que la muestra sin
    // adornos (la vista incrustable de una libreta de Observable con solo su
    // celda de la gráfica). La tarjeta sigue enlazando a `url`.
    const resp = await page.goto(c.web.captura ?? c.url, {waitUntil: "domcontentloaded", timeout: 45000});
    await page.waitForLoadState("networkidle", {timeout: 15000}).catch(() => {});
    await page.waitForTimeout(c.web.esperar ?? 3500);
    const status = resp?.status() ?? 0;
    const titulo = await page.title();
    const texto = await page.evaluate(() => document.body?.innerText?.slice(0, 1500) ?? "");
    if (status >= 400) throw Object.assign(new Error(`HTTP ${status}`), {bloqueo: true});
    if (BLOQUEO.test(titulo) || BLOQUEO.test(texto.slice(0, 400))) throw Object.assign(new Error(`la página muestra un bloqueo o un aviso: «${titulo}»`), {bloqueo: true});
    // Avisos de cookies: se aceptan si hay un botón visible (no es un bloqueo,
    // solo tapa la pieza). Nada de inicios de sesión ni muros de pago.
    for (const nombre of [/^accept( all)?( cookies)?$/i, /^aceptar( todo| todas)?$/i, /^agree$/i, /^i agree$/i, /^got it$/i, /^ok$/i, /^allow all$/i]) {
      const b = page.getByRole("button", {name: nombre}).first();
      if (await b.isVisible({timeout: 300}).catch(() => false)) { await b.click({timeout: 2000}).catch(() => {}); await page.waitForTimeout(600); break; }
    }
    // Las libretas de Observable abren una invitación a registrarse que se
    // cierra con Escape: la libreta es pública, no es un muro.
    if (/observablehq\.com/.test(c.url) || c.web.escape) { await page.keyboard.press("Escape"); await page.waitForTimeout(500); }
    // La pieza: el selector de la tabla o, si no hay, el elemento gráfico más
    // grande (svg, canvas, img, video) de la parte alta de la página, en
    // cualquier marco (las libretas de Observable dibujan dentro de un iframe).
    let elegido = null, area = 0;
    for (const frame of page.frames()) {
      const sel = c.web.selector ?? "svg, canvas, img, video, picture";
      const candidatos = await frame.$$(sel).catch(() => []);
      for (const el of candidatos) {
        // Con selector propio la pieza puede estar lejos y cargarse al
        // acercarse (loading=lazy): se lleva a la vista antes de medirla.
        if (c.web.selector) { await el.scrollIntoViewIfNeeded().catch(() => {}); await page.waitForTimeout(1200); }
        const caja = await el.boundingBox().catch(() => null);
        if (!caja || caja.width < 280 || caja.height < 160) continue;
        if (!c.web.selector && caja.y > 4000) continue;
        const a = Math.min(caja.width, 1366) * Math.min(caja.height, 1600);
        if (a > area) { area = a; elegido = el; }
      }
    }
    const archivo = path.join(RAIZ, "catalogo", "referencias", c.archivo);
    if (c.web.pantalla) elegido = null;
    if (elegido) {
      // Se lleva la pieza al borde de arriba y se recorta la VENTANA con su
      // caja: la captura del elemento salía corrida dentro de los iframes de
      // Observable. Una pieza más alta que la ventana queda cortada abajo.
      await elegido.evaluate((e) => e.scrollIntoView({block: "start"})).catch(() => {});
      await page.waitForTimeout(1200);
      const caja = await elegido.boundingBox();
      const vista = page.viewportSize();
      const x = Math.max(0, caja.x), y = Math.max(0, caja.y);
      const clip = {x, y, width: Math.min(caja.x + caja.width, vista.width) - x, height: Math.min(caja.y + caja.height, vista.height) - y};
      await page.screenshot({path: archivo, clip, timeout: 20000});
      r.estado = "elemento";
    } else {
      await page.screenshot({path: archivo});
      r.estado = "pantalla";
    }
    r.detalle = titulo;
  } catch (e) {
    r.estado = e.bloqueo ? "bloqueada" : "error";
    r.detalle = String(e.message ?? e).slice(0, 200);
  }
  console.log(`${r.estado.padEnd(10)} ${c.id.padEnd(30)} ${r.detalle}`);
  registro.push(r);
  await page.close();
}
await nav.close();
writeFileSync(path.join(DESTINO, "_registro.json"), JSON.stringify(registro, null, 1));
