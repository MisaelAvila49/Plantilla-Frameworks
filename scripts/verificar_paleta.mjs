// Comprobación de daltonismo y contraste de las paletas que el libro DIBUJA.
//
// No trae ninguna lista propia: importa `paletasDibujadas()` de
// src/components/paleta.js, que es la fuente única de color, y corre sobre
// cada una el validador de la skill `dataviz` (copiado en
// validate_palette.js), en claro y en oscuro y contra la superficie real.
// Si una paleta cambia en paleta.js, aquí cambia sola.
//
// Uso:  npm run verificar:paleta            (los ocho tonos de TONOS)
//       node scripts/verificar_paleta.mjs ciruela   (un solo tono)
//
// Desde el 9 de diciembre de 2026 el libro elige entre ocho sistemas de tono
// (paletas-catalogo.js) y cualquiera puede quedar en uso desde «Muestra de
// colores», así que se validan todos. El tono quiere decir «más»: la serie es
// de la misma familia que lo que sube y se exige que se separe de lo que
// BAJA; el trío y el par de sexos se validan con todos sus pares. La serie
// contra lo que sube y contra el par de sexos se informa sin contar.
// Además de este validador corren las pruebas de la página (evaluar-paleta.js:
// sentido de la rampa, centro neutro, brazos simétricos, cifra en celda y
// choques de significado entre papeles); sus fallas cuentan, sus avisos no.

import {validate, validateOrdinal} from "./validate_palette.js";
import {paletasDibujadas, TONOS, sistemaDe} from "../src/components/paleta.js";
import {SISTEMAS} from "../src/components/paletas-catalogo.js";
import {evaluarMagnitud, evaluarCambio, evaluarCategorias, choques} from "../src/components/evaluar-paleta.js";

const pedido = process.argv[2];
if (pedido && !TONOS[pedido]) { console.error(`Tono desconocido: ${pedido}. Opciones: ${Object.keys(TONOS).join(", ")}`); process.exit(2); }
const tonos = pedido ? [pedido] : Object.keys(TONOS);

// Matriz bivariada (3 × 3, `matriz`). No es una paleta categórica ni una
// rampa de un solo matiz, así que se revisa por partes:
//  - cada fila y cada columna es un eje: luminosidad monótona y pasos
//    visibles (obligatorio). El matiz único y el contraste del extremo bajo
//    no aplican: la esquina «ambos bajos» es un gris compartido por los dos
//    ejes y se acerca al fondo a propósito, como en la rampa de magnitud.
//  - las tres esquinas que el lector distingue (solo A, solo B, los dos)
//    se separan para daltonismo y para visión normal (obligatorio). La banda
//    de luminosidad, el croma mínimo y el contraste con el fondo no aplican:
//    la matriz varía la luminosidad a propósito y cada polígono lleva borde.
function validarMatriz(p) {
  const m = p.matriz, report = [];
  const lineas = [...m.map((r, i) => [`fila ${i}`, r]), ...m[0].map((_, j) => [`columna ${j}`, m.map((r) => r[j])])];
  for (const [n, hex] of lineas) {
    for (const [k, e, d] of validateOrdinal(hex, {mode: p.modo, surface: p.superficie}).report) {
      const exento = ["Single hue", "Light-end contrast"].includes(k);
      report.push([`${n}: ${k}`, exento && e === false ? "aviso" : e, d]);
    }
  }
  for (const [k, e, d] of validate([m[2][0], m[0][2], m[2][2]], {mode: p.modo, surface: p.superficie, pairs: "all"}).report) {
    const exento = ["Lightness band", "Chroma floor", "Contrast vs surface"].includes(k);
    report.push([`esquinas: ${k}`, exento && e === false ? "aviso" : e, d]);
  }
  return {report, ok: report.every(([, e]) => e !== false)};
}

// Grados del giro de matiz que informa el validador («hue spread 48°»).
const giro = (d) => Number(String(d).match(/spread (\d+(?:\.\d+)?)/)?.[1] ?? Infinity);

let fallos = 0;
for (const tono of tonos) {
console.log(`\n${"#".repeat(60)}\nTono de tema: ${tono}`);
for (const p of paletasDibujadas(tono)) {
  let {report, ok} = p.matriz ? validarMatriz(p) : p.ordinal
    ? validateOrdinal(p.hex, {mode: p.modo, surface: p.superficie})
    : validate(p.hex, {mode: p.modo, surface: p.superficie, pairs: p.pares});
  // Rampa continua de magnitud: el extremo bajo se acerca al fondo a propósito
  // (el cero casi no pinta), así que su contraste con la superficie se informa
  // como aviso y no como falla. Lo compensa el contorno que llevan las marcas
  // de la rampa (P.borde) y la casilla «Sin dato» aparte. Las demás
  // comprobaciones (un solo matiz, luminosidad monótona, pasos visibles) sí
  // son obligatorias.
  // Un giro de matiz de hasta unos 50° también es aviso (regla 6 de la
  // página): separa más pasos y la luminosidad sigue siendo monótona.
  if (p.ordinal) {
    report = report.map(([n, e, d]) => (n === "Light-end contrast" && e === false ? [n, "aviso", d + " (aviso: la rampa es continua y sus marcas llevan contorno)"]
      : n === "Single hue" && e === false && giro(d) <= 50 ? [n, "aviso", d + " (aviso: giro de matiz permitido hasta 50°)"] : [n, e, d]));
    ok = report.every(([, e]) => e !== false);
  }
  // Paleta con un gris de referencia (`neutro`: posiciones del gris). El
  // gris es neutro a propósito, así que su croma bajo y su luminosidad fuera
  // de la banda categórica se informan como aviso. Solo se perdona si TODOS
  // los tonos señalados son grises de la lista; la separación entre series y
  // el contraste con el fondo siguen siendo obligatorios.
  if (p.neutro?.length) {
    const grises = new Set(p.neutro.map((i) => p.hex[i].toLowerCase()));
    report = report.map(([n, e, d]) => {
      if (e !== false || !["Lightness band", "Chroma floor"].includes(n)) return [n, e, d];
      const senalados = (String(d).match(/#[0-9a-f]{6}/gi) ?? []).map((x) => x.toLowerCase());
      return senalados.length && senalados.every((x) => grises.has(x)) ? [n, "aviso", d + " (aviso: es el gris de referencia, neutro a propósito)"] : [n, e, d];
    });
    ok = report.every(([, e]) => e !== false);
  }
  // Par que no es juego de categorías (`par: true`): banda y croma, aviso.
  if (p.par) {
    report = report.map(([n, e, d]) => (e === false && ["Lightness band", "Chroma floor"].includes(n) ? [n, "aviso", d + " (aviso: par de pasos de rampa, se exige separación y contraste)"] : [n, e, d]));
    ok = report.every(([, e]) => e !== false);
  }
  // Paleta informativa (`informativa: true`): pares que comparten tinta por
  // decisión (la serie azul junto a lo que sube) o que no comparten figura.
  // Se imprime su resultado y no cuenta para el veredicto.
  const veredicto = ok ? "pasa" : p.informativa ? "informativa, no cuenta" : "FALLA";
  console.log(`\n== ${p.nombre}  ${p.hex.join(" ")}  →  ${veredicto}`);
  for (const [nombre, estado, detalle] of report) {
    const e = estado === true ? "pass" : estado === false ? "fail" : String(estado);
    console.log(`   ${e.padEnd(6)} ${nombre.padEnd(22)} ${detalle}`);
  }
  if (!ok && !p.informativa) fallos++;
}
// Pruebas de la página sobre el sistema completo del tono, en los dos temas.
const ids = SISTEMAS.find((x) => x.id === tono);
const t = sistemaDe(ids);
for (const f of ["claro", "oscuro"]) {
  const sup = f === "claro" ? "#ffffff" : "#0f0f0e", sem = t.semanticos[f];
  const filas = [
    ...evaluarMagnitud(t.rampa[f], f, sup).map((x) => ["magnitud", x]),
    ...evaluarCambio(sem.divergente, f, sup).map((x) => ["cambio", x]),
    ...evaluarCategorias(t.categorias[f], f, sup).map((x) => ["categorías", x]),
    ...choques({magnitud: t.rampa[f], cambio: sem.divergente, categorias: t.categorias[f], sexo: [sem.sexo.mujeres, sem.sexo.hombres], sexoDelTrio: ids.sexo === "del-trio", rojo: "#c4101b", nombres: t.nombres})
      .map((x) => ["choque", {estado: x.estado, nombre: x.texto, detalle: x.consecuencia}]),
  ];
  const malas = filas.filter(([, x]) => x.estado === "falla");
  console.log(`\n== Pruebas de la página (${f})  →  ${malas.length ? "FALLA" : "pasa"}  (${filas.filter(([, x]) => x.estado === "aviso").length} avisos)`);
  for (const [papel, x] of filas.filter(([, x]) => x.estado !== "pasa")) console.log(`   ${x.estado.padEnd(6)} ${papel.padEnd(11)} ${x.nombre}: ${x.detalle ?? ""}`);
  if (malas.length) fallos++;
}
}
console.log("\n" + "=".repeat(60));
if (fallos) { console.log(`FALLAN ${fallos} paletas.`); process.exit(1); }
console.log(`Todas las paletas dibujadas de ${tonos.length === 1 ? `el tono ${tonos[0]}` : `los ${tonos.length} tonos`} pasan el validador y las pruebas de la página en claro y en oscuro.`);
