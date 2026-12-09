// Validador de paletas de la skill `dataviz`. La copia vive en
// src/components/validate_palette.js para que la lean también la página
// «Muestra de colores» y verificar:paleta; este archivo la reexporta y
// conserva el uso desde la terminal:
//   node scripts/validate_palette.js "hex,hex,hex" --mode light
export * from "../src/components/validate_palette.js";
