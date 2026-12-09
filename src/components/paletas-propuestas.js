// src/components/paletas-propuestas.js
// PROPUESTAS DE PALETA para elegir el tono de los libros de datos, comparadas
// en la página «Muestra de colores» (src/colores.md). Este módulo NO cambia
// el tono por omisión de la Plantilla: el libro sigue con `LIBRO.tono` de la
// configuración. Solo la página de muestra aplica una propuesta, y lo hace
// sobre la paleta viva `P` mientras esa página está abierta.
//
// Cada propuesta declara, en claro y en oscuro, los papeles completos:
//   serie        color de la serie única (barras, líneas sin comparación)
//   rampa        nueve pasos de la rampa de magnitud, del valor bajo al alto
//                (la rampa del libro es continua: estos pasos son sus anclas)
//   categorias   trío de identidad (tres tonos y gris para «Otras»)
//   sexo         par de mujeres y hombres {mujeres, hombres}
//   divergente   nueve tonos para el cambio: del que más baja (café) al que
//                más sube (azul), con gris al centro
//   baja, sube   colores del signo de significado(): café y azul
//   comparacion  serie de referencia junto a la del tono (gris de tinta)
// Lo que una propuesta no declara se queda como en paleta.js (base()).
// Desde el 8 de diciembre de 2026 el signo, la divergente y el par de sexos
// son los mismos en todas las propuestas: el cambio dice la dirección (baja
// en café, sube en azul) en todo el libro, y solo cambia el tono del tema.
// Textos que muestra la página (cortos, sin punto y coma ni comillas):
//   corto       nombre de la píldora del selector
//   uso         para qué sirve, en una frase
//   signoBreve  cómo convive con el café de lo que baja y el azul de lo que
//               sube, en una o dos frases, medido con el validador
// `idea`, `rojoAntes` y `porque` guardan el razonamiento completo y no se
// muestran. `rojoAntes` se escribió cuando el rojo marcaba lo desfavorable
// (hasta el 8 de diciembre de 2026) y se conserva como historia.
//
// El resultado del validador de cada propuesta lo calcula el build
// (src/data/paletas-propuestas.json.js, con scripts/validar_propuestas.mjs).
// Al cambiar un color aquí, se borra la caché de ese loader
// (src/.observablehq/cache/data/paletas-propuestas.json) o el build sirve el
// resultado anterior.
//
// Letras: la propuesta A anterior (Rojo Ibero, la omisión del 19 de noviembre
// al 8 de diciembre de 2026) se retiró y sus colores pasaron a H. La letra A
// la toma «Azules», la nueva omisión; «Azules con rampa pizarra» toma la L,
// la siguiente libre. Las demás letras e ids no cambiaron.

import {P, MODO, CLARO, OSCURO, TONOS, definirTema, alCambiarModo, anclasDe, porTramos} from "./paleta.js";

// Nueve pasos de una rampa continua (anclas en OKLab), del bajo al alto.
const nueve = (anclas) => Array.from({length: 9}, (_, i) => porTramos(anclas)(i / 8));
// Rampa derivada del tono, igual que la del libro (anclasDe de paleta.js).
const derivada = (serie, oscuro) => nueve(anclasDe(serie, oscuro));

// ColorBrewer 2.0 (Brewer, Harrower y Penn State), esquemas secuenciales de
// nueve clases, copiados de colorbrewer2.org/colorbrewer_schemes.js el 18 de
// noviembre de 2026. Son esquemas para fondo claro; ColorBrewer no publica
// variante oscura.
export const COLORBREWER = {
  OrRd: ["#fff7ec", "#fee8c8", "#fdd49e", "#fdbb84", "#fc8d59", "#ef6548", "#d7301f", "#b30000", "#7f0000"],
  Oranges: ["#fff5eb", "#fee6ce", "#fdd0a2", "#fdae6b", "#fd8d3c", "#f16913", "#d94801", "#a63603", "#7f2704"],
};
// Variante oscura de los esquemas de ColorBrewer, hecha aquí: cada paso
// conserva el matiz y el croma de su paso claro (recortado a la gama sRGB) y
// la luminosidad OKLab va de 0.27 a 0.90, de modo que el valor alto es el
// más luminoso sobre el fondo oscuro, como en la rampa del libro.
const OSCURA = {
  OrRd: ["#2b251d", "#48371c", "#6a470e", "#8f551b", "#c25820", "#eb6145", "#ff816e", "#ffac9f", "#ffd2ca"],
  Oranges: ["#2c251e", "#493622", "#6b4619", "#955100", "#be5d00", "#ec6405", "#ff835a", "#ffad92", "#ffd3c5"],
};

// Base común: grises, signo (baja y sube), divergente, trío y par de sexos
// salen de paleta.js. Una propuesta solo declara lo que cambia.
const base = (b) => ({
  categorias: [...b.categorias], divergente: [...b.divergente], baja: b.baja, sube: b.sube, sexo: {...b.sexo},
  comparacion: b.tinta2, contexto: b.contexto, gris: b.gris,
});
// Papeles de un tono de TONOS (paleta.js) en un tema: serie, rampa y, si el
// tono los trae, trío y gris de comparación.
const deTono = (t, b, modo) => ({
  ...base(b), serie: t[modo], rampa: [...(t.rampa?.[modo] ?? derivada(t[modo], modo === "oscuro"))],
  ...(t.categorias ? {categorias: [...t.categorias[modo]]} : {}),
  ...(t.comparacion ? {comparacion: t.comparacion[modo]} : {}),
});

// ------------------------------------ propuestas diseñadas (C, D y E)
// Segunda ronda (noviembre de 2026): se diseñaron en OKLCH para pasar las
// comprobaciones obligatorias del validador en los dos temas CON LA REGLA DE
// ENTONCES (rojo desfavorable, azul favorable). Por eso solo verdes azulados
// (matiz 165° a 195°): los ocres y los verdes pino se confundían con el rojo
// con daltonismo, y los azules tinta, con el azul de «favorable». Desde el 8
// de diciembre de 2026 el signo es café y azul, y se vuelven a medir contra él.
//
// Rampa: nueve pasos de UNA tinta (matiz fijo, croma recortado a la gama
// sRGB) con luminosidad uniforme de 0.955 a 0.29 en claro (paso 0.083) y de
// 0.27 a 0.91 en oscuro (paso 0.08), así que también pasa como nueve clases.
// El extremo bajo se deja casi blanco a propósito: llevarlo a 2:1 contra el
// fondo (L ≤ 0.78) haría que el 0 % pareciera un valor y que el gris de «Sin
// dato» quedara más claro que el cero; por eso ese aviso se queda, como en
// verificar:paleta.
//
// Trío de esta ronda: petróleo, ocre y verde, con matices fijos entre temas.
const TRIO_DISENADO = {claro: ["#00a18d", "#bf7900", "#006e47"], oscuro: ["#009784", "#d77800", "#1f7200"]};
const disenada = (b, modo, serie, rampa) => ({...base(b), serie, rampa, categorias: [...TRIO_DISENADO[modo]]});

export const PROPUESTAS = [
  {
    id: "azules", letra: "A", nombre: "Azules (la predeterminada de la Plantilla)", recomendada: true, disenada: true,
    corto: "Azules",
    uso: "El azul es el color base de los datos: serie, rampa de magnitud y la mitad que sube del cambio. Es la paleta que usa hoy la Plantilla.",
    signoBreve: "El cambio va en café cuando baja y en azul cuando sube, siempre igual. La serie es azul a propósito y se separa del café. El rojo de la marca queda solo en la interfaz.",
    idea: "Azul como base amable de los datos (serie #1d6fc4 en claro y #3b8ae0 en oscuro) y una rampa de una tinta del casi blanco al azul marino. Trío ciruela, azul y turquesa; mujeres en azul rey y hombres en turquesa; divergente de café a azul con gris al centro.",
    porque: "Elegida por el usuario el 8 de diciembre de 2026 comparando en el navegador. El rojo se leía como alarma en magnitudes neutras; una serie azul junto a un cambio rojo-malo y azul-bueno se leía como buena noticia; y los sexos en rojo y azul hacían ver peor a uno de los dos.",
    claro: deTono(TONOS.azul, CLARO, "claro"),
    oscuro: deTono(TONOS.azul, OSCURO, "oscuro"),
  },
  {
    id: "azules-pizarra", letra: "L", nombre: "Azules con rampa pizarra", disenada: true,
    corto: "Azules pizarra",
    uso: "La misma serie, trío y signo que A, con una rampa de magnitud de menos croma que se lee más sobria en mapas y celdas.",
    signoBreve: "Igual que A: café cuando baja y azul cuando sube. Solo cambia la rampa de magnitud.",
    idea: "Variante de A: solo cambia la rampa de magnitud, un azul grisáceo de nueve pasos.",
    claro: deTono(TONOS.azulPizarra, CLARO, "claro"),
    oscuro: deTono(TONOS.azulPizarra, OSCURO, "oscuro"),
  },
  {
    id: "rojo-grafito", letra: "B", nombre: "Rojo y grafito", disenada: true,
    corto: "Rojo y grafito",
    uso: "El rojo de la marca como serie, con un grafito en la comparación, para las gráficas que comparan con y sin.",
    signoBreve: "La serie roja y los tonos medios de su rampa se confunden con el café de lo que baja con daltonismo rojo-verde, así que con el signo nuevo no pasa.",
    idea: "El mismo rojo de la marca contra un grafito cálido en la comparación principal (#6b6966 en claro, #a3a09b en oscuro), con una rampa de salmón a rojo de menor croma.",
    rojoAntes: "Igual que la antigua A: la serie era el rojo semántico. El grafito daba más peso a la serie de referencia que el gris medio de A.",
    porque: "Dos tintas de la identidad gráfica, rojo y grafito, para las gráficas que comparan con y sin. Medida con la regla anterior: trío ΔE 13.4 y 12.2; serie contra grafito 10.4 en claro y 8.0 en oscuro, en la meta justa, así que en oscuro conviene el rótulo directo.",
    claro: deTono(TONOS.rojoGrafito, CLARO, "claro"),
    oscuro: deTono(TONOS.rojoGrafito, OSCURO, "oscuro"),
  },
  {
    id: "a", letra: "C", nombre: "Petróleo Ibero (la del 18 de noviembre)", disenada: true,
    corto: "Petróleo Ibero",
    uso: "Verde azulado en el lado opuesto del círculo al rojo de la marca. Fue el tono del libro del 18 al 19 de noviembre y sirve para cualquier tema.",
    signoBreve: "No se confunde con el café de lo que baja. El ocre de su trío sí se le acerca, y en oscuro la serie queda cerca del azul de lo que sube.",
    idea: "Verde azulado de matiz 185° (serie #008e82, L 0.58, croma 0.12), el lado opuesto del círculo al rojo Ibero (27°). Rampa de una tinta con pasos de luz iguales y un trío sin terracota.",
    rojoAntes: "Sin conflicto, medido: la serie y la rampa se separaban del rojo de «desfavorable» con daltonismo y con visión normal en los dos temas, y el trío claro también.",
    porque: "Complementa el rojo de la marca sin competir con él y no carga un significado propio, de modo que sirve igual para población, educación, trabajo, salud o territorio. Su rampa también pasa como nueve clases. Sobre la tapa y la portada claras la serie da 3.72:1 contra el papel #f8f5ee y 4.05:1 contra el blanco.",
    // Fue el tono por omisión del 18 al 19 de noviembre de 2026; sus valores
    // viven en TONOS.petroleoIbero de paleta.js y aquí solo se leen.
    claro: disenada(CLARO, "claro", TONOS.petroleoIbero.claro, TONOS.petroleoIbero.rampa.claro),
    oscuro: disenada(OSCURO, "oscuro", TONOS.petroleoIbero.oscuro, TONOS.petroleoIbero.rampa.oscuro),
  },
  {
    id: "b", letra: "D", nombre: "Jade", disenada: true,
    corto: "Jade",
    uso: "Un verde más cálido que el petróleo, más cerca del papel de la marca.",
    signoBreve: "Pasa con avisos: el tramo oscuro de la rampa se acerca al café de lo que baja con protanopía. El ocre de su trío también se le acerca.",
    idea: "Un verde más cálido, de matiz 168° (serie #007c5d, L 0.52, croma 0.13): más cerca de la naturaleza y del papel de la marca que el petróleo.",
    rojoAntes: "Sin conflicto, medido. Era el verde más amarillo que pasaba: a partir de 160° la rampa se confundía con el rojo con protanopía. Por eso su rampa clara termina muy oscura (L 0.29), donde vuelve a separarse.",
    claro: disenada(CLARO, "claro", "#007c5d", ["#d8f9eb", "#a4e5cb", "#53d5aa", "#30ba91", "#009f78", "#008262", "#00674d", "#004d39", "#003426"]),
    oscuro: disenada(OSCURO, "oscuro", "#00936f", ["#002f21", "#004633", "#005e46", "#00785b", "#00936f", "#1cae86", "#44c89e", "#7cdeba", "#c5ecdb"]),
  },
  {
    id: "c", letra: "E", nombre: "Turquesa", disenada: true,
    corto: "Turquesa",
    uso: "El verde azulado más fresco y luminoso que pasa en claro. En oscuro usa la serie y la rampa del petróleo.",
    signoBreve: "No se confunde con el café de lo que baja. El ocre de su trío sí se le acerca, y en oscuro la serie queda cerca del azul de lo que sube.",
    idea: "El verde azulado más frío que pasaba en claro, de matiz 195° (serie #009a9a, L 0.62, croma 0.115): más luminoso y más fresco que el petróleo.",
    rojoAntes: "Sin conflicto con el rojo. El límite era el azul: en oscuro, cualquier turquesa quedaba a ΔE 12.7 a 14.4 del azul de «favorable» (#4A90D9), así que el tema oscuro usa la misma serie y rampa que C.",
    claro: disenada(CLARO, "claro", "#009a9a", ["#d7f8f7", "#a2e3e3", "#4ad2d2", "#23b7b7", "#009c9c", "#008181", "#006767", "#004d4e", "#003636"]),
    oscuro: disenada(OSCURO, "oscuro", "#009580", ["#002e26", "#00453a", "#005e50", "#007766", "#00927d", "#15ad95", "#41c7ae", "#7addc7", "#c4ebe1"]),
  },
  {
    id: "d", letra: "F", nombre: "Petróleo (el primero)",
    corto: "Petróleo",
    uso: "El primer tono de la Plantilla, que se deja para comparar.",
    signoBreve: "No se confunde con el café de lo que baja ni con el azul de lo que sube.",
    idea: "El verde azulado que usó primero la Plantilla, como punto de comparación.",
    rojoAntes: "Sin conflicto: el rojo solo aparecía en el cambio y en el acento de la interfaz. Hallazgo previo: la terracota de su trío de entonces (#863913) casi no se distinguía del rojo con protanopía (ΔE 1.8).",
    claro: {...base(CLARO), serie: "#0E9384", rampa: derivada("#0E9384", false)},
    oscuro: {...base(OSCURO), serie: "#22AB8A", rampa: derivada("#22AB8A", true)},
  },
  {
    id: "e", letra: "G", nombre: "Ocre",
    corto: "Ocre",
    uso: "Cálido y cercano al papel de la marca sin ser rojo.",
    signoBreve: "El ocre es de la misma familia que el café de lo que baja, así que una magnitud ocre se leería como un cambio a la baja.",
    idea: "El ocre que la Plantilla trae como opción (TONOS.ocre). Cálido y cercano al papel de la marca sin ser rojo.",
    rojoAntes: "Sin conflicto con el rojo en claro. En oscuro el ocre se acercaba al rojo con protanopía.",
    claro: {...base(CLARO), serie: "#B87709", rampa: derivada("#B87709", false)},
    oscuro: {...base(OSCURO), serie: "#9A5A0A", rampa: derivada("#9A5A0A", true)},
  },
  {
    id: "f", letra: "H", nombre: "Rojo Ibero de una tinta",
    corto: "Rojo Ibero",
    uso: "Los colores de la marca en los datos: la serie es el rojo del antetítulo y la rampa va del rosa al rojo profundo. Fue la predeterminada del 19 de noviembre al 8 de diciembre de 2026.",
    signoBreve: "La serie roja y su rampa se confunden con el café de lo que baja con daltonismo rojo-verde, así que con el signo nuevo no pasa. Guarda los colores de la marca para compararlos.",
    idea: "El rojo de la marca como serie (#c4101b en claro, #ee5a5f en oscuro) y una rampa de una sola tinta en OKLCH, del rosa pálido al rojo profundo (matiz 22° a 27°). Trae su propio trío (rojo, azul petróleo y dorado) y un gris medio de comparación. Son los colores de la antigua propuesta A, que se retiró el 8 de diciembre de 2026 y se guardaron aquí.",
    rojoAntes: "Con la regla anterior la serie ERA el rojo de «desfavorable», por decisión del 19 de noviembre de 2026. Antes de esa fecha esta propuesta derivaba la rampa del rojo y pasaba lo desfavorable al ocre.",
    porque: "Es la paleta de la marca: la gráfica comparte el rojo del antetítulo y de la cifra principal. Medida con la regla anterior: trío ΔE 13.2 en claro y 12.2 en oscuro con daltonismo; serie contra el gris de comparación 16.9 y 10.9.",
    claro: deTono(TONOS.rojoIbero, CLARO, "claro"),
    oscuro: deTono(TONOS.rojoIbero, OSCURO, "oscuro"),
  },
  {
    id: "g", letra: "I", nombre: "Oranges de ColorBrewer",
    corto: "Oranges",
    uso: "La familia naranja de ColorBrewer, de crema a café.",
    signoBreve: "Sus pasos altos se confunden con el café de lo que baja, así que la magnitud y el cambio a la baja se leerían igual.",
    referencia: {texto: "ColorBrewer, Oranges de 9 clases", url: "https://colorbrewer2.org/#type=sequential&scheme=Oranges&n=9"},
    idea: "La familia cálida de ColorBrewer que no termina en rojo: de crema a naranja quemado y café. Serie en el sexto paso (#f16913).",
    rojoAntes: "Conflicto menor que en OrRd, pero medible: sus pasos altos (#d94801 y #7f2704) quedaban a ΔE 9.1 y 14.3 del rojo de «desfavorable» aun con visión normal.",
    claro: {...base(CLARO), serie: "#f16913", rampa: [...COLORBREWER.Oranges]},
    oscuro: {...base(OSCURO), serie: "#9c4700", rampa: [...OSCURA.Oranges]},
  },
  {
    id: "h", letra: "J", nombre: "OrRd de ColorBrewer",
    corto: "OrRd",
    uso: "La rampa OrRd de ColorBrewer tal cual, de crema a rojo oscuro. Es la referencia con que se compararon las demás.",
    signoBreve: "Su tramo rojo se confunde con el café de lo que baja con daltonismo, y la rampa cambia de tono a lo largo del camino.",
    referencia: {texto: "ColorBrewer, OrRd de 9 clases", url: "https://colorbrewer2.org/#type=sequential&scheme=OrRd&n=9"},
    idea: "La rampa de referencia, tal cual en claro: de crema a rojo oscuro, pasando por naranja. La serie única toma el sexto paso (#ef6548).",
    rojoAntes: "Conflicto: el tercio alto de la rampa (#d7301f a #7f0000) era el mismo rojo que «desfavorable». Además la rampa gira 47° de matiz (de naranja a rojo) y R99 pide una sola tinta.",
    claro: {...base(CLARO), serie: "#ef6548", rampa: [...COLORBREWER.OrRd]},
    oscuro: {...base(OSCURO), serie: "#a24100", rampa: [...OSCURA.OrRd]},
  },
  {
    id: "i", letra: "K", nombre: "Neutra cálida con acento rojo",
    corto: "Neutra cálida",
    uso: "Grises cálidos para la serie y la rampa, como el papel de la marca. El rojo queda solo de acento.",
    signoBreve: "La serie gris se acerca al café de lo que baja con protanopía, y el gris ya quiere decir sin cambio y sin dato.",
    idea: "Grises cálidos para la serie y la rampa, como la tipografía y el papel de la marca; el rojo Ibero queda solo de acento.",
    rojoAntes: "Sin conflicto con el rojo, que quedaba reservado. El conflicto se muda al gris: en el libro el gris quiere decir «sin cambio», «sin dato» y contexto, y aquí también es la serie.",
    claro: {...base(CLARO), serie: "#5b544c", rampa: derivada("#5b544c", false), comparacion: CLARO.contexto},
    oscuro: {...base(OSCURO), serie: "#7a736b", rampa: derivada("#7a736b", true), comparacion: OSCURO.contexto},
  },
];
export const POR_ID = new Map(PROPUESTAS.map((p) => [p.id, p]));

// ------------------------------------------------------------- aplicar
// La propuesta vigente se escribe sobre la paleta viva. `definirTema` deriva
// del tono lo que la propuesta no declara (tonoTexto, tonoSuave) y avisa a
// quien dibuja; este módulo se suscribe primero, para escribir sus papeles
// antes de que las gráficas se vuelvan a pintar. `asegurar()` hace lo mismo
// a mano: la página lo llama antes de dibujar, por si el orden falla.
let actual = PROPUESTAS[0];
export const vigente = () => actual;
export function asegurar() {
  const m = MODO.oscuro ? actual.oscuro : actual.claro;
  if (P.serie !== m.serie) definirTema({claro: actual.claro.serie, oscuro: actual.oscuro.serie});
  Object.assign(P, {
    serie: m.serie, rampa: [...m.rampa], categorias: [...m.categorias], divergente: [...m.divergente],
    baja: m.baja, sube: m.sube, sexo: {...m.sexo}, comparacion: m.comparacion,
  });
  return P;
}
alCambiarModo(() => asegurar());
export function aplicarPropuesta(id) {
  actual = POR_ID.get(id) ?? PROPUESTAS[0];
  definirTema({claro: actual.claro.serie, oscuro: actual.oscuro.serie});
  return asegurar();
}
