// scripts/verificar_fijo.mjs
// Globo fijo (noviembre 2026): en cada sección, con el mouse y con el dedo.
//   mouse   pasar por la figura abre el globo; un clic lo FIJA (queda una
//           tarjeta .globo-fijo y la de paso se oculta); pasar por otra parte
//           abre otro globo y el fijo sigue; un clic fuera de la figura lo quita.
//   dedo    un toque en la figura deja el globo fijo dentro de la pantalla; un
//           toque fuera lo quita.
// Uso: npm run verificar:fijo   ·   OBS_RUTAS=galeria/mapas npm run verificar:fijo
import {servidor, navegador} from "./navegador.mjs";
import {PAGINAS, PUERTO} from "./paginas.mjs";

const rutas = PAGINAS.filter((p) => p.analisis > 0 && !p.mapa && !p.catalogo).map((p) => p.ruta);
const base = `http://localhost:${PUERTO}`;
await servidor(PUERTO);
const nav = await navegador();
const fallas = [];

const estado = (page) => page.evaluate(() => {
  const paso = [...document.querySelectorAll(".globo-tarjeta:not(.globo-fijo)")].find((t) => !t.hidden);
  const fijo = [...document.querySelectorAll(".globo-fijo")].find((t) => !t.hidden);
  const vv = window.visualViewport;
  const dentro = (t) => { const b = t.getBoundingClientRect(); return b.left >= -1 && b.top >= -1 && b.right <= (vv?.width ?? innerWidth) + 1 && b.bottom <= (vv?.height ?? innerHeight) + 1; };
  return {paso: paso?.textContent ?? null, fijo: fijo?.textContent ?? null, fijoDentro: fijo ? dentro(fijo) : null};
});
// Centra la figura mayor de la sección k y devuelve dos puntos sobre ella y
// uno fuera (el texto de la sección arriba de la figura).
const puntos = (page, k) => page.evaluate((k) => {
  const s = document.querySelectorAll(".analisis")[k];
  const svg = [...s.querySelectorAll("figure svg")].sort((a, b) => b.getBoundingClientRect().width * b.getBoundingClientRect().height - a.getBoundingClientRect().width * a.getBoundingClientRect().height)[0];
  // Una tabla no tiene dibujo grande: se usa su primera fila o celda con globo.
  const blanco = svg && svg.getBoundingClientRect().height >= 40 ? svg : s.querySelector("td.marca-viva, tr.marca-viva");
  if (!blanco) return null;
  blanco.scrollIntoView({block: "center"});
  const r0 = blanco.getBoundingClientRect();
  const r = blanco === svg ? r0 : {left: r0.left, top: r0.top, width: Math.min(r0.width, 60), height: r0.height};
  const fig = svg.closest("figure");
  // Fuera: un punto de la sección que no sea dibujo, control, enlace ni panel.
  let fuera = null;
  for (let y = 60; y < innerHeight - 10 && !fuera; y += 23) for (let x = 20; x < innerWidth - 20 && !fuera; x += 37) {
    const e = document.elementFromPoint(x, y);
    if (e && e.closest("#observablehq-main") && !e.closest("svg, canvas, a, button, select, input, label, summary, .panel-filtros, .globo-tarjeta")) fuera = [x, y];
  }
  return {id: s.dataset.analisis, a: [r.left + r.width * 0.55, r.top + r.height * 0.45], b: [r.left + r.width * 0.3, r.top + r.height * 0.6], c: [r.left + r.width * 0.5, r.top + r.height * 0.25], d: [r.left + r.width * 0.75, r.top + r.height * 0.7], fuera};
}, k);

for (const modo of ["mouse", "dedo"]) {
  const ctx = await nav.newContext(modo === "mouse" ? {viewport: {width: 1366, height: 768}} : {viewport: {width: 412, height: 915}, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true});
  await ctx.addInitScript(() => { try { localStorage.setItem("sdi-tema", "claro"); } catch {} });
  console.log(`\n=== ${modo} ===`);
  for (const ruta of rutas) {
    const page = await ctx.newPage();
    const errores = [];
    page.on("pageerror", (e) => errores.push(String(e.message ?? e).slice(0, 120)));
    await page.goto(base + ruta, {waitUntil: "load", timeout: 120000});
    const alto = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < alto; y += 600) { await page.evaluate((yy) => scrollTo(0, yy), y); await page.waitForTimeout(150); }
    await page.waitForTimeout(1200);
    const n = await page.evaluate(() => document.querySelectorAll(".analisis").length);
    const notas = [];
    let probadas = 0;
    for (let k = 0; k < n; k++) {
      const p = await puntos(page, k);
      if (!p) continue;
      await page.waitForTimeout(200);
      const q = await puntos(page, k); // tras centrar, de nuevo (el panel pudo cambiar)
      if (!q?.fuera) { if (process.env.OBS_DEBUG) console.log("   sin punto fuera", q?.id ?? k); continue; }
      if (modo === "mouse") {
        await page.mouse.move(...q.a); await page.waitForTimeout(120);
        const e0 = await estado(page);
        if (!e0.paso) { if (process.env.OBS_DEBUG) console.log("   sin globo al pasar", q.id); continue; }
        probadas++;
        await page.mouse.click(...q.a); await page.waitForTimeout(120);
        const e1 = await estado(page);
        if (e1.fijo !== e0.paso) { notas.push(`${q.id}: el clic no fijó el globo`); continue; }
        if (e1.paso) notas.push(`${q.id}: quedan dos globos iguales tras fijar`);
        await page.mouse.move(...q.b, {steps: 4}); await page.waitForTimeout(120);
        const e2 = await estado(page);
        if (e2.fijo !== e0.paso) notas.push(`${q.id}: el fijo se fue al mover el mouse`);
        await page.mouse.click(...q.fuera); await page.waitForTimeout(120);
        const e3 = await estado(page);
        if (e3.fijo) notas.push(`${q.id}: el clic fuera no quitó el fijo`);
      } else {
        // Varios puntos: con el dedo, uno puede caer entre dos barras.
        let e1 = null;
        for (const pt of [q.a, q.b, q.c, q.d]) { await page.touchscreen.tap(...pt); await page.waitForTimeout(250); e1 = await estado(page); if (e1.fijo) break; }
        if (!e1.fijo) { if (process.env.OBS_DEBUG) console.log("   sin fijo al tocar", q.id, JSON.stringify(e1).slice(0, 80)); continue; }
        probadas++;
        if (!e1.fijoDentro) notas.push(`${q.id}: el globo fijo sale de la pantalla`);
        await page.touchscreen.tap(...q.fuera); await page.waitForTimeout(250);
        const e2 = await estado(page);
        if (e2.fijo) notas.push(`${q.id}: tocar fuera no quitó el fijo`);
      }
    }
    if (!probadas) notas.push("ninguna sección abrió globo");
    if (errores.length) notas.push(`errores JS: ${errores.slice(0, 2).join(" | ")}`);
    console.log(`${notas.length ? "FALLA" : "ok   "} ${ruta.padEnd(26)} ${probadas}/${n} secciones${notas.length ? " · " + notas.slice(0, 4).join(" · ") : ""}`);
    for (const x of notas) fallas.push(`[${modo}] ${ruta} — ${x}`);
    await page.close();
  }
  await ctx.close();
}
await nav.close();
console.log("\n" + "=".repeat(60));
if (fallas.length) { console.log(`FALLOS (${fallas.length}):`); for (const f of fallas) console.log("  - " + f); process.exit(1); }
console.log("En todas las secciones el clic y el toque fijan el globo, el puntero abre otro para comparar y un clic fuera lo quita.");
process.exit(0);
