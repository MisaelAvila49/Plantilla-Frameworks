// Evaluación de una paleta por papel y de los choques de significado entre
// papeles. Usa el validador de la skill dataviz (validate_palette.js, copia sin cambios)
// para lo que ya mide y añade lo que le falta para un libro de datos.
// Sirve en el navegador y en Node.
import {validate, validateOrdinal, contrast, apca} from "./validate_palette.js";

// ---------------------------------------------------------------- color
const s2l = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const MACHADO = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const labDeLin = ([r, g, b]) => {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const lin = (h) => rgb(h).map(s2l);
const sim = (h, t) => { const v = lin(h); return MACHADO[t].map((f) => Math.max(0, Math.min(1, f[0] * v[0] + f[1] * v[1] + f[2] * v[2]))); };
export const oklab = (h) => labDeLin(lin(h));
export const oklch = (h) => { const [L, a, b] = oklab(h); return [L, Math.hypot(a, b), ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]; };
const dE = (p, q) => 100 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
// Separación de dos colores: visión normal y el peor caso rojo-verde.
export function separacion(a, b) {
  const normal = dE(oklab(a), oklab(b));
  const rv = Math.min(...["protan", "deutan"].map((t) => dE(labDeLin(sim(a, t)), labDeLin(sim(b, t)))));
  const tri = dE(labDeLin(sim(a, "tritan")), labDeLin(sim(b, "tritan")));
  return {normal, rv, tri};
}
// Texto que se lee sobre un relleno: negro o blanco, el de más contraste.
export const textoSobre = (fill) => (contrast(fill, "#000000") >= contrast(fill, "#ffffff") ? "#141414" : "#ffffff");
export {contrast, apca};

// ------------------------------------------------- traducción del reporte
const NOMBRES = {
  "Lightness band": "Banda de luminosidad", "Chroma floor": "Croma mínimo", "CVD separation": "Separación con daltonismo",
  "Normal-vision floor": "Separación con visión normal", "Contrast vs surface": "Contraste con el fondo",
  "Lightness monotone": "Luminosidad en orden", "Adjacent ΔL": "Paso entre tonos vecinos", "Light-end contrast": "Extremo claro contra el fondo", "Single hue": "Una sola tinta",
};
const est = (e) => (e === true || e === "pass" ? "pasa" : e === false || e === "fail" ? "falla" : "aviso");
const fila = (nombre, estado, detalle, origen = "validador") => ({nombre, estado, detalle, origen});
const desdeReporte = (rep, {exentas = [], avisos = []} = {}) => rep.filter(([n]) => !exentas.includes(n)).map(([n, e, d]) => {
  let s = est(e);
  if (s === "falla" && avisos.includes(n)) s = "aviso";
  return fila(NOMBRES[n] ?? n, s, String(d).replace(/\s+—\s+/g, ", "));
});
const f1 = (x) => x.toFixed(1);

// Texto dentro de las celdas: el mejor de negro o blanco sobre cada paso.
function textoEnCeldas(hex) {
  const peor = Math.min(...hex.map((h) => Math.max(contrast(h, "#000000"), contrast(h, "#ffffff"))));
  return fila("Cifra dentro de la celda", peor >= 4.5 ? "pasa" : peor >= 3 ? "aviso" : "falla", `con negro o blanco según el paso, el peor contraste es ${f1(peor)}:1 (WCAG 1.4.3 pide 4.5:1)`, "nueva");
}
// Pasos parejos: que la distancia entre pasos vecinos no varíe demasiado.
function uniformidad(hex) {
  const d = hex.slice(1).map((h, i) => dE(oklab(h), oklab(hex[i])));
  const media = d.reduce((a, b) => a + b, 0) / d.length, cv = Math.sqrt(d.reduce((a, x) => a + (x - media) ** 2, 0) / d.length) / media;
  return fila("Pasos parejos", cv <= 0.25 ? "pasa" : cv <= 0.45 ? "aviso" : "falla", `el paso más corto mide ${f1(Math.min(...d))} y el más largo ${f1(Math.max(...d))} (variación ${Math.round(cv * 100)} %)`, "nueva");
}
// Dirección: en claro lo oscuro es más; en oscuro, lo luminoso.
function direccion(hex, modo) {
  const L0 = oklch(hex[0])[0], L1 = oklch(hex.at(-1))[0];
  const ok = modo === "claro" ? L1 < L0 : L1 > L0;
  return fila("Más es más visible", ok ? "pasa" : "falla", modo === "claro" ? "en fondo claro el valor alto debe ser el más oscuro" : "en fondo oscuro el valor alto debe ser el más luminoso", "nueva");
}

// ---------------------------------------------------------------- papeles
export function evaluarMagnitud(hex, modo, superficie) {
  const mode = modo === "oscuro" ? "dark" : "light";
  const rep = desdeReporte(validateOrdinal(hex, {mode, surface: superficie}).report, {avisos: ["Light-end contrast", "Single hue", "Adjacent ΔL"]});
  return [direccion(hex, modo), ...rep, uniformidad(hex), textoEnCeldas(hex)];
}
export function evaluarCambio(hex, modo, superficie) {
  const mode = modo === "oscuro" ? "dark" : "light";
  const brazo = (h, rot) => desdeReporte(validateOrdinal(h, {mode, surface: superficie}).report, {avisos: ["Light-end contrast", "Single hue", "Adjacent ΔL"]})
    .filter((x) => x.nombre !== "Una sola tinta").map((x) => ({...x, nombre: `${rot}: ${x.nombre.toLowerCase()}`}));
  // Cada brazo va del centro hacia el extremo.
  const baja = brazo(hex.slice(0, 4).reverse(), "Brazo que baja");
  const sube = brazo(hex.slice(5), "Brazo que sube");
  const [, Cm] = oklch(hex[4]);
  const centro = fila("Centro neutro", Cm < 0.025 ? "pasa" : "falla", `el centro tiene croma ${Cm.toFixed(3)} (gris si es menor a 0.025)`, "nueva");
  const asim = Math.max(...[0, 1, 2, 3].map((i) => Math.abs(oklch(hex[i])[0] - oklch(hex[8 - i])[0])));
  const sim = fila("Brazos simétricos", asim <= 0.06 ? "pasa" : asim <= 0.12 ? "aviso" : "falla", `la mayor diferencia de luminosidad entre pasos espejo es ${asim.toFixed(2)}`, "nueva");
  const s = separacion(hex[1], hex[7]);
  const polos = fila("Los dos lados se distinguen", s.rv >= 8 && s.normal >= 15 ? "pasa" : s.rv >= 6 ? "aviso" : "falla", `ΔE ${f1(s.normal)} con visión normal, ${f1(s.rv)} con daltonismo rojo-verde, ${f1(s.tri)} con tritanopía`, "validador");
  return [polos, centro, sim, ...baja, ...sube, textoEnCeldas(hex)];
}
export function evaluarCategorias(hex, modo, superficie) {
  const mode = modo === "oscuro" ? "dark" : "light";
  return desdeReporte(validate(hex, {mode, surface: superficie, pairs: "all"}).report);
}
export const resumen = (filas) => (filas.some((x) => x.estado === "falla") ? "falla" : filas.some((x) => x.estado === "aviso") ? "aviso" : "pasa");

// --------------------------------------------------- choques de significado
// Regla del sistema: el color del tema quiere decir «más», en la magnitud y en
// lo que sube; lo que baja va en el tono opuesto. Las categorías son
// identidades y no pueden parecerse a ninguno de los dos polos, o el lector
// les trasladaría «subió» o «bajó». El rojo de la interfaz no debe parecerse a
// ningún dato. Se compara el color representativo de cada papel: la serie
// (paso 7 de 9 de la rampa), el polo fuerte de cada lado y cada categoría.
const difMatiz = (a, b) => Math.abs(((oklch(a)[2] - oklch(b)[2] + 540) % 360) - 180);
const cromatico = (h) => oklch(h)[1] >= 0.04;
export function choques({magnitud, cambio, categorias, sexo = [], sexoDelTrio = false, rojo, nombres}) {
  const serie = magnitud[6], baja = cambio[1], sube = cambio[7];
  const out = [];
  const reg = (estado, a, b, texto, consecuencia) => out.push({estado, a, b, texto, consecuencia});
  const sep = (a, b) => ({...separacion(a, b), dh: cromatico(a) && cromatico(b) ? difMatiz(a, b) : 180});
  // 1. El tema y lo que sube cuentan lo mismo («más»).
  const ms = sep(serie, sube);
  if (ms.dh <= 40) reg("pasa", serie, sube, `El color del tema y lo que sube (${nombres.sube}) son de la misma familia.`, "Más y subir se leen igual en todo el libro.");
  else reg("aviso", serie, sube, `El color del tema no es el de lo que sube (${nombres.sube}).`, "El lector tiene dos colores para «más»: el del nivel y el del aumento. Funciona si el texto lo explica.");
  // 2. El tema y lo que baja se distinguen.
  const mb = sep(serie, baja);
  if (mb.dh < 35 || mb.normal < 15) reg("falla", serie, baja, `El color del tema se confunde con lo que baja (${nombres.baja}) aun con visión normal (ΔE ${f1(mb.normal)}).`, "Una barra o una celda de magnitud se leería como «bajó».");
  else if (mb.rv < 8) reg("falla", serie, baja, `El color del tema se confunde con lo que baja (${nombres.baja}) con daltonismo rojo-verde (ΔE ${f1(mb.rv)}).`, "Para 1 de cada 12 hombres, la magnitud se leería como «bajó».");
  else reg("pasa", serie, baja, `El color del tema y lo que baja (${nombres.baja}) se distinguen (ΔE ${f1(mb.normal)}, rojo-verde ${f1(mb.rv)}).`, "");
  // 3. Ninguna categoría se parece a un polo ni al tema.
  categorias.forEach((c, i) => {
    for (const [rot, ref, quien] of [[`lo que baja (${nombres.baja})`, baja, "bajó"], [`lo que sube (${nombres.sube})`, sube, "subió"]]) {
      const s = sep(c, ref);
      if (s.dh < 30 && s.normal < 25) reg("falla", c, ref, `La categoría ${i + 1} es de la familia de ${rot}.`, `Esa categoría se leería como «${quien}».`);
      else if (s.rv < 8) reg("aviso", c, ref, `La categoría ${i + 1} se acerca a ${rot} con daltonismo rojo-verde (ΔE ${f1(s.rv)}).`, "Rotular la categoría en la marca, no solo con leyenda.");
    }
  });
  // 3b. Mujeres y hombres: ningún tono de un polo ni del tema; si comparte
  // familia con una categoría, no van en el mismo capítulo.
  const SX = ["Mujeres", "Hombres"];
  if (sexoDelTrio && sexo.length) reg("pasa", sexo[0], sexo[1], "Mujeres y hombres toman los dos primeros tonos del trío.", "En un capítulo que compara por sexo, esos dos tonos no nombran otra categoría.");
  sexo.forEach((c, i) => {
    for (const [rot, ref, quien] of [[`lo que baja (${nombres.baja})`, baja, "bajó"], [`lo que sube (${nombres.sube})`, sube, "subió"], ["el color del tema", serie, "más"]]) {
      const s = sep(c, ref);
      if (s.dh < 30 && s.normal < 25) reg("falla", c, ref, `${SX[i]} es de la familia de ${rot}.`, `Ese grupo se leería como «${quien}».`);
      else if (s.rv < 8 && ref !== serie) reg("aviso", c, ref, `${SX[i]} se acerca a ${rot} con daltonismo rojo-verde (ΔE ${f1(s.rv)}).`, "Rotular el grupo en la marca.");
    }
    if (!sexoDelTrio) categorias.forEach((k, j) => {
      const s = sep(c, k);
      if (s.normal < 12) reg("aviso", c, k, `${SX[i]} y la categoría ${j + 1} comparten color.`, "El par y el trío no van en el mismo capítulo, o el color dejaría de nombrar a un solo grupo.");
    });
  });
  categorias.forEach((c, i) => {
    const s = sep(c, serie);
    if (s.dh < 30 && s.normal < 25) reg("aviso", c, serie, `La categoría ${i + 1} es de la familia del tema.`, "Esa categoría parecería «más» que las otras.");
  });
  // 4. El rojo de la interfaz frente a los datos.
  for (const [rot, h] of [["el color del tema", serie], [`lo que baja (${nombres.baja})`, baja], [`lo que sube (${nombres.sube})`, sube], ...categorias.map((c, i) => [`la categoría ${i + 1}`, c]), ...sexo.map((c, i) => [SX[i].toLowerCase(), c])]) {
    const s = sep(rojo, h);
    if (s.dh < 25 && s.normal < 20) reg("aviso", rojo, h, `El rojo Ibero de la interfaz se parece a ${rot} (ΔE ${f1(s.normal)}).`, "Vale solo si ese dato significa algo afín al acento de la interfaz; si no, el dato se lee como alarma o como botón.");
  }
  return out;
}
