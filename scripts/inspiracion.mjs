// scripts/inspiracion.mjs
// Datos de la página «Inspiración» (/inspiracion): las gráficas de
// referencia de donde salieron las formas del catálogo.
//
// Lee la tabla curada catalogo/inspiracion/capturas.mjs y las fichas de
// src/data/catalogo.json (de ahí salen las páginas del Atlante que cita cada
// ficha), hace las miniaturas que falten con scripts/inspiracion_miniaturas.py
// y escribe:
//
//   src/data/inspiracion.json       {capturas, porFicha, formas}
//   src/inspiracion/miniaturas.js   un FileAttachment por miniatura, para que
//                                   Framework copie cada una a dist/ con hash
//   src/inspiracion/miniaturas/<id>.jpg   miniaturas publicables (320 px)
//
//   npm run inspiracion               (o node scripts/inspiracion.mjs)
//   node scripts/inspiracion.mjs --rehacer    rehace todas las miniaturas
//
// Contrato de src/data/inspiracion.json (lo lee también la galería para
// enlazar cada sección con sus capturas, inspiracion#ficha-<id>):
//   capturas  [{id, titulo, fuente, url, relacion, fichas, miniatura, usada,
//               origen, fecha, tecnica, ancho, alto}]
//   porFicha  {idFicha: [idCaptura, ...]}  primero las «Inspirado en»
//   formas    {idFicha: {nombre, familia, funcion, destino, paginaNombre}}
//
// Aborta sin escribir si una captura cita una ficha que no existe, si dos
// capturas comparten id o si una ficha cita una página del Atlante que no
// está en la tabla. Avisa (sin abortar) de las fuentes con enlace que no
// tienen captura ni motivo en SIN_CAPTURA.
import {readFileSync, writeFileSync, readdirSync, rmSync, statSync, existsSync, mkdirSync} from "node:fs";
import {spawnSync} from "node:child_process";
import path from "node:path";
import {CAPTURAS, ATLANTE, ATLANTE_URL, ATLANTE_FUENTE, SIN_CAPTURA} from "../catalogo/inspiracion/capturas.mjs";

const RAIZ = path.join(import.meta.dirname, "..");
const REFERENCIAS = path.join(RAIZ, "catalogo", "referencias");
const MINIATURAS = path.join(RAIZ, "src", "inspiracion", "miniaturas");
const SALIDA = path.join(RAIZ, "src", "data", "inspiracion.json");
const MODULO = path.join(RAIZ, "src", "inspiracion", "miniaturas.js");
const ORIGENES = ["atlante", "dispatch", "autores", "referencias"];
const RELACIONES = ["Inspirado en", "Ejemplo"];

const {fichas} = JSON.parse(readFileSync(path.join(RAIZ, "src", "data", "catalogo.json"), "utf8"));
const FICHA = Object.fromEntries(fichas.map((f) => [f.id, f]));
const errores = [], avisos = [];

// ------------------------------------------- páginas del Atlante por ficha
const porPagina = new Map();
for (const f of fichas) for (const s of f.fuentes ?? []) {
  if (!/Atlante geopolitico/.test(s.texto)) continue;
  const m = s.texto.match(/p[áa]gs?\.\s*([\d ,y]+)/);
  if (!m) { errores.push(`la ficha «${f.id}» cita el Atlante sin página`); continue; }
  for (const n of m[1].match(/\d+/g)) {
    const p = Number(n);
    if (!porPagina.has(p)) porPagina.set(p, []);
    if (!porPagina.get(p).includes(f.id)) porPagina.get(p).push(f.id);
  }
}
const enTabla = new Set(ATLANTE.map((a) => a.p));
for (const p of porPagina.keys()) if (!enTabla.has(p)) errores.push(`una ficha cita la pág. ${p} del Atlante y no está en ATLANTE`);
const dosDig = (p) => String(p).padStart(2, "0");
const atlante = ATLANTE.map((a) => ({
  id: `atlante-p${dosDig(a.p)}`, origen: "atlante", archivo: `atlante/p${dosDig(a.p)}.jpg`,
  titulo: a.titulo, tecnica: a.tecnica, fuente: ATLANTE_FUENTE, fecha: `pág. ${a.p} del escaneo`,
  url: ATLANTE_URL, relacion: "Inspirado en", fichas: porPagina.get(a.p) ?? [],
}));

// ---------------------------------------------------------- validación
const todas = [...atlante, ...CAPTURAS];
const vistos = new Set();
for (const c of todas) {
  if (vistos.has(c.id)) errores.push(`id repetido: ${c.id}`);
  vistos.add(c.id);
  if (!/^[a-z0-9-]+$/i.test(c.id)) errores.push(`id con caracteres no válidos: ${c.id}`);
  if (!ORIGENES.includes(c.origen)) errores.push(`${c.id}: origen «${c.origen}» no válido`);
  if (!RELACIONES.includes(c.relacion)) errores.push(`${c.id}: relación «${c.relacion}» no válida`);
  if (!c.titulo || !c.fuente) errores.push(`${c.id}: falta título o fuente`);
  if (/[;«»]/.test(c.titulo + c.fuente + (c.fecha ?? "") + (c.tecnica ?? ""))) errores.push(`${c.id}: texto visible con punto y coma o comillas angulares`);
  for (const f of c.fichas) if (!FICHA[f]) errores.push(`${c.id}: la ficha «${f}» no existe en catalogo.json`);
}
if (errores.length) {
  console.error(`inspiracion: ${errores.length} errores, no se escribe nada.`);
  for (const e of errores) console.error("  - " + e);
  process.exit(1);
}

// ------------------------------------------------------------ miniaturas
const lista = todas.map((c) => ({id: c.id, origen: c.archivo ? path.join(REFERENCIAS, c.archivo) : null, destino: path.join(MINIATURAS, `${c.id}.jpg`)}));
mkdirSync(MINIATURAS, {recursive: true});
const py = spawnSync(process.platform === "win32" ? "python" : "python3",
  ["-I", path.join(RAIZ, "scripts", "inspiracion_miniaturas.py"), ...(process.argv.includes("--rehacer") ? ["--rehacer"] : [])],
  {input: JSON.stringify(lista), encoding: "utf8", maxBuffer: 1 << 24});
const linea = (py.stderr ?? "").split(/\r?\n/).find((l) => l.startsWith("inspiracion_miniaturas:"));
if (linea) console.log(linea);
let medidas;
try { medidas = JSON.parse(py.stdout); } catch {
  console.error("inspiracion: el script de miniaturas falló.\n" + (py.stderr ?? "").slice(-1500));
  process.exit(1);
}
// Miniaturas huérfanas (de una captura que salió de la tabla): se borran.
for (const n of readdirSync(MINIATURAS)) if (!vistos.has(n.replace(/\.jpg$/, ""))) { rmSync(path.join(MINIATURAS, n)); avisos.push(`miniatura huérfana borrada: ${n}`); }

// --------------------------------------------------------------- salida
const ORDEN_REL = (c) => RELACIONES.indexOf(c.relacion);
const capturas = todas.map((c) => {
  const m = medidas[c.id];
  if (c.archivo && !m) avisos.push(`${c.id}: no hay captura en catalogo/referencias/${c.archivo} ni miniatura (queda solo el enlace)`);
  return {
    id: c.id, titulo: c.titulo, fuente: c.fuente, url: c.url ?? null, relacion: c.relacion, fichas: c.fichas,
    miniatura: m ? `inspiracion/miniaturas/${c.id}.jpg` : null, usada: c.fichas.length > 0,
    origen: c.origen, fecha: c.fecha ?? null, tecnica: c.tecnica ?? null, ancho: m?.[0] ?? null, alto: m?.[1] ?? null,
  };
});
const porFicha = {};
for (const c of [...capturas].sort((a, b) => ORDEN_REL(a) - ORDEN_REL(b))) for (const f of c.fichas) (porFicha[f] ??= []).push(c.id);
const formas = Object.fromEntries(Object.keys(porFicha).sort().map((id) => {
  const f = FICHA[id];
  return [id, {nombre: f.nombre, familia: f.familia, funcion: f.funcion, destino: f.enGaleria ? f.destino : null, paginaNombre: f.paginaNombre}];
}));

// Cobertura: toda fuente con enlace tiene captura o un motivo escrito.
const urls = new Set(capturas.map((c) => c.url).filter(Boolean));
for (const f of fichas) for (const s of f.fuentes ?? []) {
  if (s.url && !urls.has(s.url) && !SIN_CAPTURA[s.url]) avisos.push(`la fuente de «${f.id}» (${s.url}) no tiene captura ni motivo en SIN_CAPTURA`);
}
const conFuente = fichas.filter((f) => (f.fuentes ?? []).some((s) => !/Social Data IBERO|Libro «Las personas/.test(s.texto)));
const sinCaptura = conFuente.filter((f) => !porFicha[f.id]).map((f) => f.id);

writeFileSync(SALIDA, JSON.stringify({capturas, porFicha, formas}, null, 1) + "\n");
const conMini = capturas.filter((c) => c.miniatura);
writeFileSync(MODULO, `// src/inspiracion/miniaturas.js
// GENERADO por scripts/inspiracion.mjs: no se edita a mano.
// Una llamada literal a FileAttachment por miniatura, para que Framework las
// copie a dist/ con hash. La llave es la ruta que guarda src/data/inspiracion.json.
import {FileAttachment} from "observablehq:stdlib";

export const MINIATURAS = {
${conMini.map((c) => `  ${JSON.stringify(c.miniatura)}: FileAttachment(${JSON.stringify("./miniaturas/" + c.id + ".jpg")}).href,`).join("\n")}
};
`);

const peso = readdirSync(MINIATURAS).reduce((s, n) => s + statSync(path.join(MINIATURAS, n)).size, 0);
const cuenta = (o, u) => capturas.filter((c) => c.origen === o && c.usada === u).length;
for (const a of avisos) console.log("  aviso: " + a);
if (sinCaptura.length) console.log(`  fichas con fuente externa y sin ninguna captura: ${sinCaptura.join(", ")}`);
console.log(`inspiracion: ${capturas.length} capturas (${conMini.length} con miniatura, ${(peso / 1024).toFixed(0)} KB), ${Object.keys(porFicha).length} fichas enlazadas → src/data/inspiracion.json`);
for (const o of ORIGENES) console.log(`  ${o.padEnd(12)} usadas ${String(cuenta(o, true)).padStart(3)} · no usadas ${String(cuenta(o, false)).padStart(3)}`);
