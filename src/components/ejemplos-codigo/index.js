// src/components/ejemplos-codigo/index.js
// SOLO PLANTILLA: no se copia a un libro. Ejemplos de código de la galería
// («Ver el código») y enlace a las capturas de inspiración de cada forma.
//
// Cada página de la galería tiene su archivo aquí (comparacion.js, tiempo.js…)
// con un objeto por sección: {ficha, codigo}. `ficha` es el id de la forma en
// el catálogo (src/data/catalogo.json), o una lista si la sección muestra dos;
// `codigo` es un ejemplo MÍNIMO que funciona pegado en una página de src/:
// imports, datos inventados escritos a mano, globo y la llamada en display().
// Si la forma necesita una hoja formas-*.css, el ejemplo abre con un
// comentario con el <link> que va en el Markdown de la página. La hoja se
// eligió porque define clases del componente y la página de galería de esa
// sección la enlaza.
//
// Uso en una página de la galería:
//   import {deGaleria} from "../components/ejemplos-codigo/index.js";
//   import EJEMPLOS from "../components/ejemplos-codigo/comparacion.js";
//   const extra = deGaleria(EJEMPLOS);
//   display(analisis({id: "brecha", ...extra("brecha"), ...}));
//
// El enlace a inspiración sale de src/data/inspiracion.json
// ({capturas, porFicha: {<idFicha>: [<idCaptura>…]}}). Si el archivo no
// existe o la ficha no tiene capturas, no hay enlace y no hay error.
import {FileAttachment} from "observablehq:stdlib";

const RAIZ = () => globalThis.__RAIZ ?? "./";

// Se lee UNA vez por página y sin detener el dibujo: el enlace llega como
// promesa y seccion.js lo pone cuando resuelve (va en posición absoluta, no
// mueve la página). FileAttachment lanza un error si el archivo no existe;
// se atrapa y no hay enlace.
let porFicha = null;
const cargar = () => (porFicha ??= (async () => {
  try { return (await FileAttachment("../../data/inspiracion.json").json())?.porFicha ?? {}; } catch { return {}; }
})());

export function deGaleria(ejemplos) {
  return (id) => {
    const e = ejemplos?.[id];
    if (!e?.codigo) return {};
    const fichas = [e.ficha].flat().filter(Boolean);
    return {
      codigo: e.codigo,
      inspiracion: fichas.length
        ? cargar().then((pf) => {
          const ficha = fichas.find((f) => pf[f]?.length);
          return ficha ? `${RAIZ()}inspiracion#ficha-${ficha}` : null;
        })
        : null,
    };
  };
}
