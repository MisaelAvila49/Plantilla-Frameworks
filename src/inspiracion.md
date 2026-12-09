---
title: Inspiración
toc: false
---

<header class="capitulo-cabecera cat-cabecera">
  <span class="capitulo-antetitulo">Galería de formas</span>
  <h1>De dónde salió cada <span class="clave">forma</span></h1>
  <p class="capitulo-entradilla">Las gráficas de referencia que dieron origen a las formas del catálogo, o que las muestran hechas por otros. Cada tarjeta dice qué es la captura, de dónde se tomó y a qué forma llevó. Al final están las que guardamos y no se convirtieron en forma.</p>
</header>

<link rel="stylesheet" href="./catalogo.css">
<link rel="stylesheet" href="./inspiracion.css">

```js
import {inspiracion} from "./components/inspiracion.js";
import {MINIATURAS} from "./inspiracion/miniaturas.js";

const datos = await FileAttachment("data/inspiracion.json").json();
display(inspiracion(datos, {miniaturas: MINIATURAS}));
```

<p class="insp-derechos">Las imágenes son miniaturas reducidas, con su crédito y el enlace a la publicación original. Los derechos son de sus autores y medios. Las páginas del Atlante geopolitico dell'acqua (Hoepli, 2019) son de Emanuele Bompan y Marirosa Iannelli, con visualizaciones de Federica Fragapane y cartografía de Riccardo Pravettoni, y se muestran desde un escaneo de consulta. Para ver una pieza completa, sigue su enlace. Las formas de la Plantilla se dibujan con código propio y datos de muestra. El índice de todas las formas está en el <a href="./catalogo">Catálogo de formas</a>.</p>
