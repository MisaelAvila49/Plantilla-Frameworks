// src/components/paleta.js
// FUENTE ÚNICA DE COLOR del libro. Todo color que se dibuja, en una gráfica o
// en la hoja de estilos, sale de este módulo: las gráficas leen el objeto `P`
// y la hoja lee las variables CSS que `tokensCss()` genera y que
// observablehq.config.js inyecta en la cabecera. Fuera de aquí no se escribe
// ningún hexadecimal ni se pregunta por el tema.
//
// El módulo no importa nada (ni d3 ni el DOM al cargar), para que lo puedan
// leer también Node: la configuración del sitio y `npm run verificar:paleta`,
// que valida las paletas que aquí se exportan y no una copia escrita a mano.
//
// REGLA SEMÁNTICA, la misma en todo el libro (desde el 8 de diciembre de 2026):
//   AZUL  el color base de los datos: serie única y rampa de magnitud.
//   BAJA  café: el cambio hacia abajo (P.baja y el brazo café de la divergente).
//   SUBE  azul: el cambio hacia arriba (P.sube y el brazo azul).
//   GRIS  sin cambio, sin dato o contexto.
// El cambio dice SOLO la dirección, siempre igual: nunca se invierte por
// indicador. Si bajar es bueno o malo lo dice el texto, no el color. Cada
// capítulo declara qué quiere decir «baja» y «sube» en su tema con
// `significado({baja, sube, gris})`.
// El rojo de la marca (#c4101b, --rojo) NO pinta datos: queda en la interfaz
// (portada, número de sección, menú activo, botones principales).
// El morado entra en categorías (trío) y en el par de sexos, nunca como serie
// ni como rampa (R93).

// ----------------------------------------------------------------- tonos
// Tono de tema: el color de la serie única y de la rampa de magnitud. Cada
// libro lo cambia en UN lugar: `tono` del bloque LIBRO de la configuración
// (un nombre de esta lista o un objeto {claro, oscuro}). Resultado de
// `validate_palette.js` en su tema (npm run verificar:paleta):
//   azul         TONO POR OMISIÓN desde el 8 de diciembre de 2026 (propuesta
//                «Azules» de la Muestra de colores, elegida en el navegador).
//                Serie #1d6fc4 / #3b8ae0 y rampa «Azul» de nueve pasos. La
//                serie es azul a propósito, de la familia del brazo que sube:
//                se exige que se separe de lo que BAJA, no de lo que sube.
//   azulPizarra  la misma serie con la rampa «Azul pizarra», de menos croma.
//                Es una alternativa, no la omisión.
//   rojoIbero    los colores de la marca en los datos (serie roja, rampa del
//                rosa al rojo profundo, trío propio). Fue el tono por omisión
//                del 19 de noviembre al 8 de diciembre de 2026; se conserva
//                para la propuesta H de la Muestra de colores.
//   rojoGrafito, petroleoIbero, petroleo, ocre  tonos anteriores que se
//                conservan para compararlos; no son la omisión.
// Un tono puede traer su `rampa` {claro, oscuro} ya diseñada (anclas, del
// valor bajo al alto); sin ella, la rampa se deriva del tono (anclasDe). Lo
// que no trae (trío, comparación) sale de las bases CLARO y OSCURO.
export const TONOS = {
  // Azules (8 de diciembre de 2026). Rampa de una tinta, del casi blanco al
  // azul marino en claro y del marino al azul pálido en oscuro. Gris de
  // comparación: el mismo que tenía el tono por omisión anterior.
  azul: {
    claro: "#1d6fc4", oscuro: "#3b8ae0",
    rampa: {
      claro: ["#e7f1ff", "#c4ddfe", "#9ec6f9", "#7baeef", "#5894e0", "#387bcc", "#1762b6", "#004b96", "#003670"],
      oscuro: ["#002854", "#003975", "#044e99", "#2966b0", "#487fc3", "#6998d3", "#8cb1e0", "#b1caea", "#d6e3f2"],
    },
    comparacion: {claro: "#9a978f", oscuro: "#5c5b56"},
  },
  // Azul pizarra: misma serie, rampa de menos croma (propuesta alternativa).
  azulPizarra: {
    claro: "#1d6fc4", oscuro: "#3b8ae0",
    rampa: {
      claro: ["#e9f1fb", "#cddcf0", "#aec5e2", "#91add2", "#7495bf", "#597caa", "#416593", "#2b4e7a", "#153863"],
      oscuro: ["#08294f", "#1b3b63", "#31517a", "#486891", "#627fa6", "#7e97b9", "#9bb0cb", "#bbc9db", "#dbe2eb"],
    },
    comparacion: {claro: "#9a978f", oscuro: "#5c5b56"},
  },
  // Rojo Ibero (propuesta A de «Paletas rojo Ibero», 19 de noviembre de 2026;
  // tono por omisión hasta el 8 de diciembre). Rampa de una tinta en OKLCH
  // (matiz 22 a 27°, luminosidad 0.93 a 0.33 en claro); trío y gris de
  // comparación propios: trío ΔE 13.2 (claro) y 12.2 (oscuro); serie contra
  // gris 16.9 y 10.9. Ya no es el color de ningún signo.
  rojoIbero: {
    claro: "#c4101b", oscuro: "#ee5a5f",
    rampa: {
      claro: ["#fee0de", "#febcb8", "#ff9590", "#fe6765", "#e84849", "#c33d3c", "#973c37", "#6a3935", "#542521"],
      oscuro: ["#4a1f1b", "#741e1b", "#9c1b1f", "#bf272c", "#d94344", "#ea6864", "#f08f8a", "#eeb5b2", "#fed2cf"],
    },
    categorias: {claro: ["#c4101b", "#0779a0", "#ac9008"], oscuro: ["#ee5a5f", "#0889b5", "#8a5601"]},
    comparacion: {claro: "#9a978f", oscuro: "#5c5b56"},
  },
  // Rojo y grafito: el mismo rojo contra un gris más oscuro en la
  // comparación, y una rampa de salmón a rojo. Trío ΔE 13.4 y 12.2; serie
  // contra grafito 10.4 (claro) y 8.0 (oscuro, en la meta justa).
  rojoGrafito: {
    claro: "#c4101b", oscuro: "#ee5a5f",
    rampa: {
      claro: ["#fedcd3", "#febaa9", "#fd967f", "#ec7863", "#d3624f", "#b25245", "#8c4940", "#65403b", "#502d29"],
      oscuro: ["#472522", "#6d2b25", "#913329", "#b04133", "#c95846", "#d97663", "#e19786", "#e3b8ad", "#fbcfc4"],
    },
    categorias: {claro: ["#c4101b", "#0090a8", "#b88a06"], oscuro: ["#ee5a5f", "#0a96af", "#8a5601"]},
    comparacion: {claro: "#6b6966", oscuro: "#a3a09b"},
  },
  // Petróleo Ibero: tono por omisión del 18 al 19 de noviembre de 2026.
  // Matiz 185° en OKLCH; rampa de nueve pasos con luminosidad uniforme.
  petroleoIbero: {
    claro: "#008e82", oscuro: "#009580",
    rampa: {
      claro: ["#d6f9f3", "#a3e5db", "#4ad5c6", "#23bbad", "#00a093", "#00857a", "#006b62", "#00524b", "#003b35"],
      oscuro: ["#002e26", "#00453a", "#005e50", "#007766", "#00927d", "#15ad95", "#41c7ae", "#7addc7", "#c4ebe1"],
    },
  },
  petroleo: {claro: "#0E9384", oscuro: "#22AB8A"},
  ocre: {claro: "#B87709", oscuro: "#9A5A0A"},
};

// ----------------------------------------------------------------- bases
const CLARO = {
  // Superficies y tintas (también son los tokens de la hoja de estilos).
  fondo: "#ffffff", fondo2: "#f5f5f2", fondo3: "#fafaf9",
  tinta: "#1d1d1b", tinta2: "#4a4845", tinta3: "#6b6966",
  borde: "#dedcd6", bordeFuerte: "#b4b1a9",
  // Grises de las gráficas: de tono, nunca de opacidad.
  rejilla: "#e7e5df", regla: "#8a8a86", contexto: "#b9b6ae",
  sinDato: "#e2e0da", apagado: "#d9d8d2", resumen: "#9a978f",
  // Rojo de la MARCA, solo para la interfaz (token --rojo): antetítulo,
  // número de sección, menú activo, botón principal. No pinta datos.
  rojoTexto: "#c4101b", rojoFuerte: "#9c0d16",
  // Signo del cambio: baja en café, sube en azul, sin cambio en gris. Son el
  // segundo paso de cada brazo de la divergente y libran 4.5:1 contra el
  // fondo (5.78 y 5.52), así que también sirven de texto.
  baja: "#9e5107", sube: "#306aaf", gris: "#8a8a86",
  // Divergente de nueve tonos: del café más fuerte (baja mucho) al azul más
  // fuerte (sube mucho), con gris al centro.
  divergente: ["#6e3602", "#9e5107", "#c37b48", "#ecaa7d", "#E8E6E1", "#90bef9", "#5e91d2", "#306aaf", "#00468c"],
  // Identidad (categorías sin orden): ciruela, azul y turquesa, y gris para
  // «Otras». Validados con todos los pares: ΔE 13.4 con deuteranopía y 15.3
  // con visión normal. No dependen del tono de tema.
  categorias: ["#673c83", "#2474cf", "#069fa6"], otras: "#8a8a86",
  // Mujeres y hombres: azul rey y turquesa (ΔE 25.1 con deuteranopía). Ni
  // rosa y azul ni el signo: ninguno de los dos se lee como «peor».
  sexo: {mujeres: "#1b4ba9", hombres: "#06a295"},
  // Mapa bivariado (3 × 3), indexado [a][b]: `a` es el tercil del eje A
  // (rojo, el horizontal de la leyenda) y `b` el del eje B (azul, el
  // vertical). En el bivariado, «los dos altos» sale morada por la mezcla.
  // Matriz de PISA (validada en su sitio); en oscuro se ajustaron tres celdas
  // para que cada eje tenga pasos visibles (verificar:paleta, «Mapa
  // bivariado»). Pendiente: sus ejes siguen en rojo y azul (ver REGLAS P6).
  bivariado: [["#E8E6E1", "#A9C3D8", "#5B92C0"], ["#E0B9BC", "#9E9EA8", "#5C6E9E"], ["#D08B92", "#B0707F", "#4A3A62"]],
  blanco: "#ffffff", negro: "#1d1d1b",
};
const OSCURO = {
  fondo: "#0f0f0e", fondo2: "#191918", fondo3: "#1e1e1c",
  tinta: "#ecebe8", tinta2: "#c9c7c2", tinta3: "#a3a09b",
  borde: "#3a3a37", bordeFuerte: "#5f5e59",
  rejilla: "#2c2c2a", regla: "#8a8a86", contexto: "#5c5b56",
  sinDato: "#2a2a27", apagado: "#4a4a45", resumen: "#7d7b75",
  rojoTexto: "#f27076", rojoFuerte: "#f27076",
  // Tercer paso de cada brazo: 5.28 y 5.47 contra el fondo oscuro.
  baja: "#bf743d", sube: "#568bcf", gris: "#8a8a86",
  // En oscuro el extremo de cada brazo es el más luminoso.
  divergente: ["#f6c6a6", "#dc9e74", "#bf743d", "#974c01", "#4A4A45", "#1f63b1", "#568bcf", "#85b1e9", "#b3d4ff"],
  categorias: ["#ad70d7", "#025eb8", "#028f95"], otras: "#8a8a86",
  sexo: {mujeres: "#3769ca", hombres: "#04a598"}, // mujeres aclarado de #325caf (3.0:1 sobre el fondo y 2.75:1 sobre fondo2) a 3.7:1 y 3.4:1, 8-dic-2026
  // En oscuro la luminosidad se invierte: «los dos altos» es la celda más clara.
  bivariado: [["#2E2E2C", "#2C4356", "#4E88B8"], ["#6A3036", "#5A5A63", "#7A94D0"], ["#8C4048", "#A0707C", "#C2AAE2"]],
  blanco: "#ffffff", negro: "#1d1d1b",
};
// Colores que NO se invierten con el tema: la tapa del libro es un objeto
// claro en los dos modos, y las placas de logo traen su fondo en el archivo.
const FIJOS = {
  tapaPapel: "#f6f1e4", tapaTinta: "#1d1d1b", tapaLomo: "#e4dcc8", tapaHojas: "#fbf9f3",
  tapaRojo: "#c4101b", tapaGris: "#6b6966", placaLogo: "#ffffff",
  // Crema de la tapa con imagen: el fondo de las ilustraciones del equipo.
  tapaCrema: "#f8f5ee",
  // Negro pleno: solo para texto sobre los tonos medios de una rampa, donde
  // ni el blanco ni la tinta negra del libro llegan a 4.5:1 (ver tintaSobre).
  negroPleno: "#000000",
};
// Nombre de los colores del signo, para los textos que tienen que decirlo
// (R94: ningún texto visible escribe un color a mano). Si cambian baja o
// sube, cambia aquí también.
export const NOMBRE_COLOR = {baja: "café", sube: "azul", gris: "gris"};

// ---------------------------------------------------------- color en OKLab
// Interpolación propia (sin d3) para que el módulo corra igual en Node.
const aLineal = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const deLineal = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function aOklab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = aLineal(((n >> 16) & 255) / 255), g = aLineal(((n >> 8) & 255) / 255), b = aLineal((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function deOklab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const canal = (v) => Math.round(255 * Math.min(1, Math.max(0, deLineal(v)))).toString(16).padStart(2, "0");
  return "#" + canal(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s) +
    canal(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s) +
    canal(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
}
// Interpolador por tramos entre anclas hex, en OKLab. t entre 0 y 1.
export function porTramos(anclas) {
  const lab = anclas.map(aOklab), n = lab.length - 1;
  return (t) => {
    const x = Math.min(1, Math.max(0, t)) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i;
    return deOklab(lab[i].map((v, k) => v + (lab[i + 1][k] - v) * f));
  };
}
// Mismo matiz que `hex`, con otra luminosidad y una fracción de su croma.
function matiz(hex, L, croma) {
  const [, a, b] = aOklab(hex);
  return deOklab([L, a * croma, b * croma]);
}
// Rampa de UNA tinta derivada del tono: del casi blanco al tono profundo en
// claro, y del casi negro al tono luminoso en oscuro. El color de la serie
// queda dentro de la rampa, de modo que barras y mapas comparten tinta.
function anclasDe(serie, oscuro) {
  return oscuro
    ? [matiz(serie, 0.27, 0.4), matiz(serie, 0.45, 0.8), serie, matiz(serie, 0.8, 0.85), matiz(serie, 0.92, 0.55)]
    : [matiz(serie, 0.94, 0.3), matiz(serie, 0.85, 0.65), matiz(serie, 0.72, 0.95), serie, matiz(serie, 0.36, 0.8)];
}
// Rampa del tono en su versión CLARA, sin importar el tema: para la tapa del
// libro, que es un objeto claro también de noche.
export const rampaClara = () => porTramos(tono.rampa?.claro ?? anclasDe(tono.claro, false));
// Luminosidad percibida (0 a 1), para elegir la tinta sobre un relleno.
export const luminosidad = (hex) => aOklab(hex)[0];

// ------------------------------------------------------------------ estado
export const MODO = {oscuro: false};
let tono = TONOS.azul;
// Paleta viva: las gráficas la leen al dibujar. Se reescribe en sitio al
// cambiar de tema o de tono, así que nunca se guarda una copia de sus campos.
export const P = {};
const suscriptores = new Set();

function recalcular() {
  const base = MODO.oscuro ? OSCURO : CLARO;
  const tema = MODO.oscuro ? "oscuro" : "claro";
  const serie = tono[tema];
  for (const k of Object.keys(P)) delete P[k];
  Object.assign(P, base, FIJOS, {
    serie,
    rampa: [...(tono.rampa?.[tema] ?? anclasDe(serie, MODO.oscuro))],
    // Paso del tono que libra 4.5:1 como texto sobre el fondo del tema.
    tonoTexto: MODO.oscuro ? matiz(serie, 0.78, 0.9) : matiz(serie, 0.45, 0.95),
    tonoSuave: MODO.oscuro ? matiz(serie, 0.3, 0.45) : matiz(serie, 0.95, 0.25),
    // Serie de referencia junto a la del tono de tema (mapa de flujos, «De
    // cada 100…»): un gris de tinta, anillo hueco frente al punto relleno.
    // Es neutro a propósito: no mide un sentido.
    comparacion: tono.comparacion?.[tema] ?? base.tinta2,
    // Copias: nadie muta la base por accidente.
    categorias: [...base.categorias], divergente: [...base.divergente], sexo: {...base.sexo},
  });
  // Un tono puede traer su trío de identidad (los tonos rojos lo traen: su
  // primer color es la serie).
  if (tono.categorias) P.categorias = [...tono.categorias[tema]];
  // La paleta guardada desde «Muestra de colores» trae además su signo, su
  // divergente y su par de sexos (casi todas las propuestas usan los de este
  // módulo).
  const sem = tono.semanticos?.[tema];
  if (sem) Object.assign(P, {baja: sem.baja, sube: sem.sube, divergente: [...sem.divergente], sexo: {...sem.sexo}});
  // Con la paleta guardada, los tokens del tono de la hoja de estilos se
  // reescriben en línea (la cabecera trae los de LIBRO.tono).
  if (guardada && tono === guardada && typeof document !== "undefined") {
    const s = document.documentElement.style;
    s.setProperty("--tono", P.serie); s.setProperty("--tono-texto", P.tonoTexto); s.setProperty("--tono-suave", P.tonoSuave);
    s.setProperty("--baja", P.baja); s.setProperty("--sube", P.sube);
  }
}

// ------------------------------------------------- paleta guardada
// «Usar esta paleta en el libro» (página «Muestra de colores») guarda en
// localStorage la propuesta elegida: su id y sus papeles en claro y en
// oscuro. Al arrancar, este módulo la lee ANTES de que se dibuje cualquier
// gráfica y la usa en lugar de LIBRO.tono. Si falta, no se entiende, algún
// color no es un hexadecimal o es de una propuesta retirada, se borra y se
// queda LIBRO.tono. No cambia ningún valor de este módulo: solo lo que ve
// quien la eligió, en su navegador.
// Una paleta guardada antes del 8 de diciembre de 2026 trae `rojo` y `azul`
// en lugar de `baja` y `sube`: no pasa la revisión y se descarta, así que
// quien había guardado la propuesta A (rojo Ibero, retirada ese día) vuelve
// a la predeterminada sin abrir la Muestra de colores.
export const CLAVE_PALETA = "plantilla-paleta";
// Ids de propuestas que ya no existen en paletas-propuestas.js. Este módulo
// no puede importar aquel (aquel importa este), así que la lista vive aquí.
const RETIRADAS = new Set(["rojo-ibero"]);
let guardada = null;
const esHex = (h) => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);
const listaHex = (l) => Array.isArray(l) && l.length >= 2 && l.every(esHex);
const papelesValidos = (m) => m && ["serie", "baja", "sube", "comparacion"].every((k) => esHex(m[k])) && ["rampa", "categorias", "divergente"].every((k) => listaHex(m[k]))
  && esHex(m.sexo?.mujeres) && esHex(m.sexo?.hombres);
export function leerPaletaGuardada() {
  let g = null;
  try { g = JSON.parse(globalThis.localStorage?.getItem(CLAVE_PALETA) ?? "null"); } catch { g = undefined; }
  if (g === null) return null;
  if (!g || typeof g.id !== "string" || RETIRADAS.has(g.id) || !papelesValidos(g.claro) || !papelesValidos(g.oscuro)) {
    try { globalThis.localStorage?.removeItem(CLAVE_PALETA); } catch {}
    return null;
  }
  const par = (k) => ({claro: g.claro[k], oscuro: g.oscuro[k]});
  const sem = (m) => ({baja: m.baja, sube: m.sube, divergente: [...m.divergente], sexo: {...m.sexo}});
  return {id: g.id, claro: g.claro.serie, oscuro: g.oscuro.serie, rampa: par("rampa"), categorias: par("categorias"), comparacion: par("comparacion"),
    semanticos: {claro: sem(g.claro), oscuro: sem(g.oscuro)}};
}
// Id de la propuesta guardada que usa el libro, o null si usa LIBRO.tono.
export const paletaEnUso = () => guardada?.id ?? null;

// Fija el tono de tema. Acepta un nombre de TONOS o {claro, oscuro}.
export function definirTema(t) {
  const nuevo = typeof t === "string" ? TONOS[t] : t;
  if (!nuevo?.claro || !nuevo?.oscuro) throw new Error(`Tono de tema desconocido: ${JSON.stringify(t)}. Opciones: ${Object.keys(TONOS).join(", ")}`);
  tono = nuevo;
  recalcular();
  for (const fn of suscriptores) fn(MODO.oscuro);
  return P;
}
export function aplicarModo(oscuro) {
  MODO.oscuro = Boolean(oscuro);
  recalcular();
  for (const fn of suscriptores) fn(MODO.oscuro);
}
// Las gráficas son SVG ya pintado: quien dibuja se suscribe y vuelve a pintar.
export function alCambiarModo(fn) {
  suscriptores.add(fn);
  return () => suscriptores.delete(fn);
}

// --------------------------------------------------------------- rampas
// Magnitud de nivel: rampa continua de una tinta con DOMINIO FIJO. El dominio
// se declara en una constante del capítulo y no depende de los filtros, o el
// mismo valor cambiaría de tono al filtrar.
export function rampaTema(dominio = [0, 100]) {
  const [a, b] = dominio;
  const escala = (v) => (v == null || Number.isNaN(+v) ? P.sinDato : porTramos(P.rampa)((v - a) / (b - a)));
  escala.dominio = dominio;
  escala.interpolar = (t) => porTramos(P.rampa)(t);
  return escala;
}
// Cambio con signo: divergente con gris en el cero y dominio fijo simétrico.
// El lado que baja va siempre en café y el que sube en azul: el color dice la
// dirección, nunca si es buena o mala, así que no hay opción para invertirlo.
export function rampaCambio(limite) {
  if (arguments.length > 1) throw new Error("rampaCambio(): desde el 8 de diciembre de 2026 no lleva opciones. La divergente ya no se invierte por indicador: baja en café, sube en azul.");
  const escala = (v) => (v == null || Number.isNaN(+v) ? P.sinDato : porTramos(P.divergente)((Math.max(-limite, Math.min(limite, v)) + limite) / (2 * limite)));
  escala.dominio = [-limite, limite];
  escala.interpolar = (t) => porTramos(P.divergente)(t);
  return escala;
}

// --------------------------------------------------------------- sentido
// UNA sola definición del punto neutro. Con error muestral decide el margen
// de error combinado (1.96 veces); sin él, el umbral de lo que se escribiría
// como cero. Devuelve "baja", "sube" o "igual" (o null si falta un valor).
export function sentido(a, b, {eeA = null, eeB = null, umbral = 0.05} = {}) {
  if (a == null || b == null) return null;
  const d = b - a;
  const margen = eeA != null && eeB != null ? 1.96 * Math.hypot(eeA, eeB) : umbral;
  return Math.abs(d) <= margen ? "igual" : d < 0 ? "baja" : "sube";
}

// Qué quiere decir que algo baje, suba o no cambie en un capítulo. Se
// declara una vez arriba de la página y de ahí salen el color de cada marca,
// las leyendas y la frase de la metodología:
//   const SIG = significado({baja: "pierde hablantes", sube: "gana hablantes",
//                            gris: "sin cambio claro"});
// El color es siempre el mismo: lo que baja en café (P.baja), lo que sube en
// azul (P.sube) y lo que no cambia en gris. Si bajar es bueno o malo lo dicen
// las palabras de `baja` y `sube`, no el color. `color(s)` y `etiqueta(s)`
// reciben lo que devuelve sentido(): "baja", "sube" o "igual".
export function significado(decl = {}) {
  const retiradas = ["rojo", "azul", "desfavorable"].filter((k) => k in decl);
  if (retiradas.length) throw new Error(`significado(): ${retiradas.join(", ")} se retiraron el 8 de diciembre de 2026. Se declara {baja, sube, gris}: el café es siempre lo que baja y el azul lo que sube.`);
  const {baja, sube, gris = "sin cambio"} = decl;
  if (!baja || !sube) throw new Error("significado(): falta declarar qué quiere decir que baje y que suba en este capítulo.");
  return {
    baja, sube, gris,
    color: (s) => (s === "baja" ? P.baja : s === "sube" ? P.sube : P.gris),
    // Tinta para escribir el signo como texto: P.baja y P.sube ya libran
    // 4.5:1 contra el fondo; el gris de las marcas no, así que va en tinta.
    tinta: (s) => (s === "baja" ? P.baja : s === "sube" ? P.sube : P.tinta2),
    etiqueta: (s) => (s === "baja" ? baja : s === "sube" ? sube : gris),
    leyenda: (tipo = "punto") => [
      {tipo, color: P.baja, texto: baja}, {tipo, color: P.sube, texto: sube}, {tipo, color: P.gris, texto: gris},
    ],
  };
}

// ------------------------------------------------------------ categorías
// Identidad: el color se reparte por ENTIDAD (el orden en que se declaran las
// categorías), nunca por frecuencia ni por posición en la vista. Tope de tres
// tonos; de la cuarta en adelante van en gris y el nombre acompaña al color.
export function categorias(nombres) {
  const lista = [...nombres];
  const color = (nombre) => {
    const i = lista.indexOf(nombre);
    return i >= 0 && i < P.categorias.length ? P.categorias[i] : P.otras;
  };
  color.nombres = lista;
  return color;
}

// Mujeres y hombres: el par de sexos de la paleta (P.sexo), nunca el trío de
// categorías ni el signo. Reconoce «Mujeres», «Mujer», «mujeres», «m» y lo
// mismo para hombres; cualquier otro nombre (un total) va en el gris de
// «Otras», y la página decide si lo pinta con P.comparacion.
export function sexos() {
  const clave = (nombre) => {
    const t = String(nombre ?? "").trim().toLowerCase();
    return t === "m" || t.startsWith("mujer") ? "mujeres" : t === "h" || t.startsWith("hombre") ? "hombres" : null;
  };
  const color = (nombre) => {
    const k = clave(nombre);
    return k ? P.sexo[k] : P.otras;
  };
  color.nombres = ["Mujeres", "Hombres"];
  return color;
}

// Tinta legible sobre un relleno: la que da MÁS contraste WCAG (blanco o negro),
// con negro pleno de respaldo cuando ninguna de las dos llega a 4.5:1.
// Antes era un umbral fijo de luminosidad (0.62) y en los tonos medios de la
// rampa, sobre todo en tema oscuro, escogía la tinta con menos contraste.
// Canales de un color «#rrggbb» o «rgb(r, g, b)»; null si no se reconoce.
const canales = (c) => {
  const t = String(c).trim();
  const h = /^#?([0-9a-f]{6})$/i.exec(t);
  if (h) return [0, 2, 4].map((i) => parseInt(h[1].slice(i, i + 2), 16));
  const r = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(t);
  return r ? [r[1], r[2], r[3]].map(Number) : null;
};
const lumWcag = (rgb) => {
  const v = rgb.map((x) => x / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
const razon = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
export const tintaSobre = (color) => {
  const rgb = canales(color);
  if (!rgb) return luminosidad(color) < 0.62 ? P.blanco : P.negro;
  const l = lumWcag(rgb);
  const rb = razon(l, lumWcag(canales(P.blanco))), rn = razon(l, lumWcag(canales(P.negro)));
  if (Math.max(rb, rn) >= 4.5) return rb >= rn ? P.blanco : P.negro;
  // Banda media de las rampas (petróleo hacia t = 0.45 a 0.6 en los dos
  // temas, café y azul del divergente): blanco y #1d1d1b se quedaban en
  // 4.1 a 4.4:1. Con negro pleno, el mejor de los dos da al menos 4.58:1
  // sobre CUALQUIER relleno, así que todo texto sobre celda libra AA.
  return rb >= razon(l, 0) ? P.blanco : P.negroPleno;
};

// ----------------------------------------------------- para la hoja y Node
// Variables CSS de todo el sitio, en los dos temas. La configuración las
// inyecta en la cabecera; la hoja de estilos solo escribe var(--…).
export function tokensCss(t = "azul") {
  const previo = {tono, oscuro: MODO.oscuro};
  const bloque = (oscuro) => {
    MODO.oscuro = oscuro; tono = typeof t === "string" ? TONOS[t] : t; recalcular();
    const v = {
      "--fondo": P.fondo, "--fondo-2": P.fondo2, "--fondo-3": P.fondo3,
      "--tinta": P.tinta, "--tinta-2": P.tinta2, "--tinta-3": P.tinta3,
      "--borde": P.borde, "--borde-fuerte": P.bordeFuerte,
      "--rojo": P.rojoTexto, "--rojo-fuerte": P.rojoFuerte, "--baja": P.baja, "--sube": P.sube,
      "--tono": P.serie, "--tono-texto": P.tonoTexto, "--tono-suave": P.tonoSuave,
      "--sin-dato": P.sinDato, "--apagado": P.apagado, "--blanco": P.blanco,
      "--tapa-papel": P.tapaPapel, "--tapa-tinta": P.tapaTinta, "--tapa-lomo": P.tapaLomo, "--tapa-hojas": P.tapaHojas,
      "--tapa-rojo": P.tapaRojo, "--tapa-gris": P.tapaGris, "--tapa-crema": P.tapaCrema, "--placa-logo": P.placaLogo,
    };
    return Object.entries(v).map(([k, x]) => `${k}:${x}`).join(";");
  };
  const css = `:root{color-scheme:light;${bloque(false)}}:root[data-tema="oscuro"]{color-scheme:dark;${bloque(true)}}`;
  tono = previo.tono; MODO.oscuro = previo.oscuro; recalcular();
  return css;
}

// Paletas que el libro DIBUJA, para `npm run verificar:paleta`. Si se añade
// una paleta nueva a este módulo, se añade aquí; el verificador no trae
// ninguna lista propia.
export function paletasDibujadas(t = "azul") {
  const previo = {tono, oscuro: MODO.oscuro};
  const salida = [];
  for (const oscuro of [false, true]) {
    MODO.oscuro = oscuro; tono = typeof t === "string" ? TONOS[t] : t; recalcular();
    const modo = oscuro ? "dark" : "light", sufijo = oscuro ? "oscuro" : "claro";
    const comun = {modo, superficie: P.fondo};
    const d = P.divergente;
    salida.push(
      // Signo: lo que baja y lo que sube se separan entre sí.
      {...comun, nombre: `Signo del cambio, baja y sube (${sufijo})`, pares: "all", hex: [P.baja, P.sube]},
      // La serie es azul a propósito, de la familia de lo que sube: se exige
      // que se separe de lo que BAJA. Contra lo que sube se informa sin
      // contar (comparten tinta por decisión del 8 de diciembre de 2026).
      {...comun, nombre: `Serie frente a lo que baja (${sufijo})`, pares: "all", hex: [P.serie, P.baja]},
      {...comun, nombre: `Serie frente a lo que sube, misma familia a propósito (${sufijo})`, pares: "all", informativa: true, hex: [P.serie, P.sube]},
      {...comun, nombre: `Categorías de identidad (${sufijo})`, pares: "all", hex: [...P.categorias]},
      {...comun, nombre: `Mujeres y hombres (${sufijo})`, pares: "all", hex: [P.sexo.mujeres, P.sexo.hombres]},
      // La serie no comparte figura con el par de sexos (la línea del total
      // va en el gris de comparación), así que se informa sin contar.
      {...comun, nombre: `Serie frente a mujeres y hombres (${sufijo})`, pares: "all", informativa: true, hex: [P.serie, P.sexo.mujeres, P.sexo.hombres]},
      {...comun, nombre: `Rampa de una tinta (${sufijo})`, ordinal: true, hex: [...P.rampa]},
      // Divergente: cada brazo es una rampa de una tinta (del extremo al
      // centro) y los dos brazos se separan entre sí.
      {...comun, nombre: `Divergente, brazo que baja (${sufijo})`, ordinal: true, hex: d.slice(0, 4)},
      {...comun, nombre: `Divergente, brazo que sube (${sufijo})`, ordinal: true, hex: d.slice(5)},
      // Mapa de flujos, «De cada 100…»: tono de tema frente al gris de
      // comparación. `neutro` marca la posición del gris: su croma bajo y su
      // luminosidad fuera de la banda categórica son intencionales; se exige
      // separación entre los dos y contraste con el fondo.
      {...comun, nombre: `Comparación de representación (${sufijo})`, pares: "all", neutro: [1], hex: [P.serie, P.comparacion]},
      // Mapa bivariado: se revisa por filas, columnas y esquinas (ver
      // validarMatriz en scripts/verificar_paleta.mjs).
      {...comun, nombre: `Mapa bivariado (${sufijo})`, matriz: P.bivariado.map((f) => [...f]), hex: P.bivariado.flat()},
    );
  }
  tono = previo.tono; MODO.oscuro = previo.oscuro; recalcular();
  return salida;
}

// ---------------------------------------------------------------- arranque
// En el navegador: tono del bloque LIBRO, tema del atributo de <html> y aviso
// del botón de tema. En Node no hay documento y queda el tema claro.
recalcular();
if (typeof document !== "undefined") {
  const t = globalThis.__LIBRO?.tono;
  if (t) tono = typeof t === "string" ? (TONOS[t] ?? tono) : t;
  // La paleta guardada desde «Muestra de colores» manda sobre LIBRO.tono.
  guardada = leerPaletaGuardada();
  if (guardada) tono = guardada;
  MODO.oscuro = document.documentElement.getAttribute("data-tema") === "oscuro";
  recalcular();
  addEventListener("sdi:tema", (e) => aplicarModo(Boolean(e.detail?.oscuro)));
}

// Conversión a OKLab y rampa derivada de un tono, para el módulo de
// propuestas de paleta (paletas-propuestas.js), que compara tonos sin cambiar
// el del libro. CLARO y OSCURO son las bases de cada tema, de solo lectura.
export {aOklab, deOklab, anclasDe, CLARO, OSCURO};
