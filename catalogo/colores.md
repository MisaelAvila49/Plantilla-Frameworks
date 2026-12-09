# Regla de color de los libros de datos

Regla lista para copiar a cada libro nuevo. Resume la sección 7 de [`../REGLAS.md`](../REGLAS.md) (reglas R92 a R114a y R190) y añade lo que hace falta para aplicarla: la tabla de papeles, la forma de declarar el significado por capítulo con dos libros de ejemplo, y la lista de prohibiciones. Si este archivo y `REGLAS.md` difieren, manda `REGLAS.md`.

Los valores hexadecimales vigentes de todos los papeles están en un solo lugar: **(ver `src/components/paleta.js`, fuente única)**. Este documento no fija valores. Donde cita un hexadecimal lo hace para que el papel se reconozca, y lo dice.

La regla en una frase: el color dice una sola cosa a la vez. Lo que baja va en café y lo que sube en azul, siempre en ese sentido, el gris dice que no hay diferencia o que no hay dato, y todo lo que es un nivel se pinta con una sola tinta en el tono de tema del libro, azul por omisión. El rojo de la marca se queda en la interfaz. El morado solo identifica (trío de categorías y par de sexos).

---

## 1. Papeles

Cada color de una gráfica cumple uno de estos papeles. Si una gráfica necesita un color que no cabe en ninguno, primero se agrega el papel al módulo, se valida y después se usa.

| Papel | Para qué se usa | Para qué no | Valor |
| --- | --- | --- | --- |
| **Rojo de marca** | Interfaz: portada, botón principal, antetítulo, número de sección, cifra principal, palabra clave del h1, menú activo. Un solo acento por bloque | No pinta ninguna marca de una gráfica (R190) | (ver `src/components/paleta.js`, fuente única) |
| **Baja** (`P.baja`) | El signo de un cambio, una brecha o una diferencia que baja, con el significado que el capítulo declaró (baja la proporción, salen, por debajo de la referencia) | Identidad de categorías. No se invierte cuando bajar es bueno | (ver `src/components/paleta.js`, fuente única). Café |
| **Sube** (`P.sube`) | El signo de lo que sube, con el significado que el capítulo declaró (sube la proporción, llegan, por encima de la referencia) | Identidad de categorías. No se invierte cuando subir es malo | (ver `src/components/paleta.js`, fuente única). Azul |
| **Gris semántico** (`P.gris`) | No cambia, no hay diferencia que se distinga del margen de error, o la categoría neutra que el capítulo declaró (sin movilidad) | No se usa para “sin dato” | (ver `src/components/paleta.js`, fuente única) |
| **Rampa divergente** (`P.divergente`, `rampaCambio()`) | Grado de lo que baja y lo que sube: cafés de claro a oscuro, gris al centro, azules de claro a oscuro. En clases o continua | Magnitudes sin punto medio | (ver `src/components/paleta.js`, fuente única) |
| **Tono de tema** (`P.serie`) | Serie única sin comparación. Barras, líneas, puntos y picos de un nivel | No expresa cambio ni signo. Si convive con lo que sube, cede su lugar a `P.tinta3` o `P.comparacion` (R96) | (ver `src/components/paleta.js`, fuente única). Por omisión, azul (`TONOS.azul`) |
| **Rampa del tono de tema** | Magnitudes de nivel en mapas, celdas y mosaicos: una sola tinta, del claro al oscuro, continua, con dominio fijo | No se parte en rangos calculados | (ver `src/components/paleta.js`, fuente única) |
| **Identidad** (`P.categorias`, `categorias()`) | Categorías sin orden: morado, azul y verde azulado, en ese orden. Máximo tres tonos más gris para “Otras” | Series de tema, rampas o signo de cambio | (ver `src/components/paleta.js`, fuente única) |
| **Mujeres y hombres** (`P.sexo`, `sexos()`) | El par de sexos, siempre el mismo tono para cada uno en todo el libro | Rosa y azul. Otros pares de categorías | (ver `src/components/paleta.js`, fuente única) |
| **Sin dato** | Unidad sin dato o bajo el filtro. Casilla propia en la leyenda | No forma parte de ninguna rampa | (ver `src/components/paleta.js`, fuente única) |
| **Atenuado** | Lo que queda fuera de la selección, el residuo no asignado de un treemap | No forma parte de ninguna rampa | (ver `src/components/paleta.js`, fuente única) |
| **Grises de contexto** | Marcas al fondo, líneas de referencia, rejilla, medianas y franjas de resumen. Un tono por uso, nunca una opacidad sobre negro | — | (ver `src/components/paleta.js`, fuente única) |
| **Tinta sobre relleno** | Texto encima de un relleno: clara u oscura según la luminancia del relleno | — | Se calcula |

Tres precisiones sobre la tabla.

Hasta el 8 de diciembre de 2026 el rojo de la marca era también el rojo semántico de lo desfavorable y, con el tono `rojoIbero`, el color de la serie. Desde R190 son papeles separados: el rojo solo en la interfaz (`P.rojoTexto`, `P.rojoFuerte`, `--rojo`) y el cambio en `P.baja` y `P.sube`, sin aliases de los nombres anteriores.

Los valores de referencia del 8 de diciembre de 2026 sirven para reconocer cada papel: serie `#1d6fc4` en claro y `#3b8ae0` en oscuro, baja `#9e5107` y `#bf743d`, sube `#306aaf` y `#568bcf`, trío `#673c83`, `#2474cf` y `#069fa6` en claro, mujeres `#1b4ba9` y hombres `#06a295`. El texto rojo chico de la interfaz sobre superficies grises usa `#c4101b` en claro y `#f27076` en oscuro, porque `#e30a18` sobre `#f6f6f6` da 4.495:1 y no pasa. Si alguno difiere de `paleta.js`, manda `paleta.js`.

El tono de tema no puede ser café ni morado. Se elige en la página «Muestra de colores» con el validador junto a lo que baja y lo que sube, en los dos temas (R114a), y su paso más claro tiene que distinguirse del fondo sin necesidad de borde.

---

## 2. Cómo se declara el significado por capítulo

El color de lo que baja y de lo que sube es el mismo en todo el libro: café baja, azul sube. Lo que cambia entre capítulos es qué quiere decir cada lado, porque ya no se mide lo mismo. Por eso cada capítulo lo declara. Si una baja es buena o mala noticia no lo dice el color: lo dice el texto de la figura.

### 2.1 Dónde se declara

La declaración se escribe una vez y se lee desde tres lugares.

1. **En la página del capítulo**, al inicio del código, con `significado()` de `paleta.js`. De ahí la toman las leyendas y los globos.
2. **En las leyendas** de las gráficas que usan los colores de cambio, con las mismas palabras (`SIG.leyenda()`).
3. **En Metodología**, en el apartado transversal sobre el significado de los colores, con una fila por capítulo.

```js
import {significado, sentido, NOMBRE_COLOR} from "./components/paleta.js";

// Significado del color en este capítulo: lo leen leyendas, globos y Metodología.
const SIG = significado({
  baja: "baja la proporción de hablantes",
  sube: "sube la proporción de hablantes",
  gris: "sin cambio claro",
});

// Color de cada marca según el sentido de su cambio ("baja", "sube" o "igual").
const color = (d) => SIG.color(sentido(d.antes, d.despues, {eeA: d.eeA, eeB: d.eeB}));

// Un texto visible que nombra el color lo toma de la paleta, nunca escrito a mano (R94).
const pie = `Cada línea es una entidad: ${NOMBRE_COLOR.baja} si bajó, ${NOMBRE_COLOR.sube} si subió.`;
```

`significado()` rechaza las claves anteriores (`rojo`, `azul`, `desfavorable`) con un error que explica el cambio, y `rampaCambio(limite)` ya no lleva opciones: el café siempre queda del lado negativo.

Un capítulo que solo mide niveles lo declara de forma expresa:

```js
// Este capítulo mide niveles. No usa los colores de cambio.
const SIG = null;
```

### 2.2 Qué debe decir una declaración

1. Qué significa lo que baja, en dos o tres palabras que se puedan poner en una leyenda.
2. Qué significa lo que sube, con la palabra opuesta.
3. Qué significa el gris: la ausencia de diferencia, o la categoría neutra.
4. Si el capítulo tiene grados, cuántos pasos de cada lado usa y qué nombra cada uno.

### 2.3 Ejemplo: libro de lenguas indígenas

| Capítulo | Qué mide | Baja (café) | Sube (azul) | Gris | Tono de tema |
| --- | --- | --- | --- | --- | --- |
| Las lenguas indígenas de México | Niveles: qué parte habla, qué parte se considera indígena, cuántos hablantes tiene cada lengua | No se usa | No se usa | Sin dato y atenuado | Toda la magnitud: mapa, vírgula, mosaico y picos |
| Lenguas indígenas en riesgo | Cambio en el tiempo y transmisión entre generaciones | **Baja** la parte de la población que habla | **Sube** | No cambia, o el cambio no supera el margen de error | Niveles dentro del capítulo: serie larga, pirámide, hogares, reparto por edad |

Que la baja de hablantes sea una pérdida lo dice el texto de cada figura. Los grados de riesgo, que no son un cambio sino una escala ordenada, van en la rampa del tono de tema, los mismos en las barras, el flujo y las fichas. El reparto de los hablantes por edad es un nivel y va en el tono de tema.

### 2.4 Ejemplo: libro de migración por violencia

| Capítulo o grupo de análisis | Qué mide | Baja (café) | Sube (azul) | Gris |
| --- | --- | --- | --- | --- |
| Magnitud y motivos | Quiénes cambiaron de residencia y por qué | No se usa: el motivo es identidad y va en el trío (por violencia, por otra causa) | No se usa | **Sin movilidad** |
| Origen y recepción | De dónde salen y a dónde llegan | **Salen** | **Llegan** | Los flujos que no son de la entidad elegida |
| Condiciones educativas y desigualdades | Brecha entre grupos en cada indicador | **Por debajo** de la referencia | **Por encima** de la referencia | Sin diferencia que se distinga del margen de error |

En este libro la declaración cambia con el tema, pero el café siempre es el lado que baja. Un lector que pasa de “Salen” a “Por debajo de la referencia” encuentra la declaración nueva en la primera leyenda del capítulo. Los capítulos que no aparecen en la tabla se declaran antes de dibujar su primera gráfica.

### 2.5 Reglas de la declaración

1. Una declaración por capítulo. No hay dos significados de lo que baja en la misma página.
2. El tono dice el signo del estado actual y la intensidad dice el grado. Un municipio que sigue perdiendo va en café aunque pierda más lento.
3. El color conserva su significado aunque la aritmética invierta el signo. Dividir dos cantidades negativas da un número positivo, y la marca sigue en café.
4. El sentido nunca se invierte por indicador. Más desocupación es azul porque sube, y el texto dice que es una mala noticia.
5. La cifra del globo toma el color de la marca.
6. Si una gráfica del capítulo no mide un cambio, no usa los colores de cambio.

---

## 3. Tono de tema y rampas

1. **Una sola tinta.** La rampa de magnitud va del paso claro al paso oscuro del tono de tema, interpolada en Lab. No pasa por otros tonos. En `perdida-lengua` una rampa de dos tonos duró 23 minutos, porque sus pasos intermedios eran azulados y el azul ya significaba “sube”. Desde el 8 de diciembre de 2026 la rampa por omisión es azul, como la serie, y el azul de lo que sube es más apagado: una figura de nivel no lleva signo de cambio encima sin medirlo (R96).
2. **Continua.** La presencia (qué parte de una población tiene un atributo) no se pinta con rangos fijos ni con cortes calculados.
3. **Dominio fijo.** De 0 a 100 en la presencia. En otras magnitudes, una constante del módulo elegida midiendo el máximo real, con el extremo rotulado “N o más”. El dominio es igual con cualquier filtro, lugar o año.
4. **La misma rampa en todas las figuras que se comparan** dentro del libro.
5. **Por valor.** El tono más oscuro cae en el valor más alto, no en el año más reciente ni en la primera fila.
6. **La celda dice lo que pinta.** El color de una celda codifica la misma cifra que la celda imprime.
7. **Divergente solo con punto medio.** Una magnitud sin centro natural usa la rampa del tono de tema. La divergente lleva el centro en gris y no en el color del fondo, porque el fondo ya significa “sin dato”.
8. **Variante oscura dentro del módulo.** Toda rampa tiene su versión de tema oscuro en `paleta.js`. Ninguna gráfica la resuelve con un ternario.

---

## 4. El gris de “no cambia”

Una sola función decide si una diferencia es baja, sube o igual, y la usan todas las gráficas del libro.

| Caso | Criterio de “igual” |
| --- | --- |
| La cifra tiene error muestral | La diferencia no supera 1.96 veces el error combinado de los dos valores |
| La cifra no tiene error muestral | La diferencia es menor que lo que se escribiría como cero (0.05 puntos) |

No se usa el cero estricto. En `perdida-lengua` convivían las tres definiciones y la misma diferencia salía gris en una gráfica y azul en otra.

---

## 5. Prohibiciones

1. **Morado fuera de la identidad.** El morado solo entra en el trío de categorías y en el par de sexos (R93), nunca en una serie, una rampa o una hoja de estilos de gráfica. La esquina «los dos altos» de `P.bivariado` conserva su morado de mezcla (P6).
2. **Hexadecimales fuera de `paleta.js`.** Ningún componente ni página escribe un color.
3. **Ternarios de tema fuera de `paleta.js`.** El modo oscuro se resuelve en el módulo.
4. **Los colores de cambio para algo que no es un cambio.** `P.baja` y `P.sube` no identifican categorías (R96).
5. **El rojo de la marca en una marca de datos** (R190), ni el sentido del cambio invertido por indicador (R95).
6. **Rampa de dos tonos para una magnitud** cuando alguno de sus tonos ya significa otra cosa en el libro.
7. **Dominio calculado sobre la vista** (mínimo y máximo, cuantiles, Dalenius-Hodges) para la presencia.
8. **Esquemas de Plot o de D3** (`"reds"`, `"tableau10"`, `interpolateYlGnBu`) y rampas arcoíris (`turbo`, `rainbow`).
9. **Rosa y azul para el sexo.** Mujeres y hombres van con `sexos()`, que lee `P.sexo`.
10. **Un cuarto tono categórico.** A partir del cuarto grupo, “Otras” en gris.
11. **Color asignado por posición o por frecuencia.** Se asigna por categoría o por entidad.
12. **Otro color para resaltar.** Se resalta con contorno u opacidad.
13. **Colores de estado (bien, aviso) para pintar un grupo.**
14. **`stroke: "#fff"` entre polígonos de un mapa.** Se usa `stroke: "none"`.
15. **“Sin dato” dentro de la rampa,** o pintado con el color del fondo.
16. **Un ítem de leyenda que no corresponde a ninguna marca.**
17. **El nombre de un color escrito a mano en un texto visible.**
18. **Un `color-mix` con transparencia para texto sin medir su contraste.**
19. **El gris de las líneas para escribir cifras.** No da 4.5:1.

---

## 6. Comprobación

Antes de aprobar una paleta y antes de entregar el libro.

```bash
# 1. Toda paleta categórica de tres o más series, en los dos temas
node scripts/validate_palette.js "hex,hex,hex" --mode light
node scripts/validate_palette.js "hex,hex,hex" --mode dark

# 2. Las paletas que el libro dibuja de verdad
npm run verificar:paleta

# 3. Ningún hexadecimal fuera del módulo de paleta (debe dar cero líneas)
grep -rnE "#[0-9a-fA-F]{6}\b" src/components src/*.md | grep -v "paleta.js"

# 4. Ningún ternario de tema fuera del módulo (debe dar cero líneas)
grep -rn "oscuro ?" src/components src/*.md | grep -v "paleta.js"

# 5. Ningún morado, ni por nombre ni por tono conocido (debe dar cero líneas).
#    Se excluyen la matriz bivariada (excepción de R93), su componente y los
#    módulos de paleta, donde viven el trío y el par de sexos (identidad, R93).
grep -rniE "morad|violeta|purple|magenta|BuPu|88419d|4d004b|8c96c6|8c6bb1|6e016b|a77cc3|cfb5df|9163b6|b389cf|6a2c7d|c51b7d|8c4799|a768b8|4a3a62|c2aae2" src scripts | grep -vE "bivariado|paleta.js|paletas-catalogo.js|evaluar-paleta.js|validate_palette.js|src/colores.md"

# 6. Ningún uso de los papeles retirados (debe dar cero líneas)
grep -rnE "P\.(rojo|azul)\b|desfavorable" src --include=*.js --include=*.md | grep -vE "paleta\.js|paletas-catalogo\.js|evaluar-paleta\.js"
```

La lista de tonos del paso 5 reúne los morados que aparecen en `perdida-lengua` y en los tres catálogos copiados. Además de los comandos, cada capítulo se abre en claro y en oscuro para comprobar tres cosas a la vista: que la primera leyenda con los colores de cambio dice el significado declarado, que el paso más claro de la rampa se distingue del fondo y que ninguna cifra de globo queda en tinta cuando su marca tiene color.
