// catalogo/inspiracion/capturas.mjs
// Tabla CURADA A MANO de la página «Inspiración» (/inspiracion): las
// gráficas de referencia de donde salieron las formas del catálogo.
// La lee scripts/inspiracion.mjs, que escribe src/data/inspiracion.json; la
// leen también scripts/inspiracion_capturar.mjs (captura las páginas web) y
// scripts/inspiracion_miniaturas.py (hace las miniaturas publicables).
//
// Derechos: el repositorio es público. Solo se publica una miniatura de 320 px
// de ancho como máximo, con su crédito y el enlace a la pieza original. Las
// capturas a tamaño completo viven en catalogo/referencias/ (ignorada por git):
//   referencias/NN-*.png          las 18 capturas de formas-novedosas.md
//   referencias/dispatch/*        las 41 del Data Vis Dispatch y Weekly Charts
//   referencias/atlante/pNN.jpg   páginas del escaneo del Atlante (copia de
//                                 Pruebas Diseño/libro-visualizaciones/miniaturas)
//   referencias/web/<id>.png      capturas de autores y galerías (inspiracion_capturar.mjs)
//
// Campos de cada captura:
//   id         llave única. Ancla de la página: #captura-<id>
//   origen     atlante | dispatch | autores | referencias
//   archivo    ruta dentro de catalogo/referencias/, o null si no hay captura
//   titulo     qué muestra la captura, en una frase corta (es también su alt)
//   fuente     autor o medio
//   fecha      fecha o página
//   url        enlace a la pieza original (o a la entrega que la reseña)
//   relacion   «Inspirado en»: la forma se construyó a partir de esta pieza.
//              «Ejemplo»: la pieza muestra la misma forma hecha por otros o
//              una página de tipos que la describe.
//   fichas     ids de src/data/catalogo.json. Vacía = no se usó: va a la
//              sección «Otras gráficas que no se usaron».
//   web        solo en las que se capturan del navegador: {selector?, esperar?}
//
// Las páginas del Atlante NO llevan fichas aquí: el script las toma de las
// citas «Atlante geopolitico dell'acqua, págs. …» de las fichas del catálogo.

const DISPATCH = {
  "2026-06-02": "https://www.datawrapper.de/blog/data-vis-dispatch-june-2-2026-extreme-weather-gambling-and-the-swiss-alps",
  "2026-06-16": "https://www.datawrapper.de/blog/data-vis-dispatch-june-16-2026-the-swiss-population-cap-1-77-trillion-and-el-nino",
  "2026-06-30": "https://www.datawrapper.de/blog/data-vis-dispatch-june-30-2026-venezuela-a-heat-dome-and-messi",
  "2026-07-14": "https://www.datawrapper.de/blog/data-vis-dispatch-july-14-2026",
  "2026-07-21": "https://www.datawrapper.de/blog/data-vis-dispatch-july-21-2026-world-cup-champions-wildfire-smoke-and-humanoid-robots",
  "2026-08-04": "https://www.datawrapper.de/blog/data-vis-dispatch-august-4-2026-fake-news-summer-and-a-total-solar-eclipse",
  "2026-09-29": "https://www.datawrapper.de/blog/data-vis-dispatch-september-29-2026-marine-heatwaves-interactive-maps-and-the-wnba",
  "2026-10-06": "https://www.datawrapper.de/blog/data-vis-dispatch-october-6-2026-brazil-elections-flydubai-plane-ice-melting",
  "2026-10-13": "https://www.datawrapper.de/blog/data-vis-dispatch-october-13-2026-false-election-claims-a-total-blackout-and-bananas",
  "2026-10-20": "https://www.datawrapper.de/blog/data-vis-dispatch-october-20-2026-work-friendships-heat-storms-and-expensive-stamps",
  "2026-10-27": "https://www.datawrapper.de/blog/data-vis-dispatch-october-27-2026-brazil-elections-apple-s-iphone-duo-and-coffee-prices",
  "2026-11-03": "https://www.datawrapper.de/blog/data-vis-dispatch-november-3-2026-midterm-elections-halloween-candies-and-the-30daymapchallenge",
  "2026-11-10": "https://www.datawrapper.de/blog/data-vis-dispatch-november-10-2026-a-blue-wave-pi-and-the-pancake-index",
};
const FECHA = {
  "2026-06-02": "2 de junio de 2026", "2026-06-16": "16 de junio de 2026", "2026-06-30": "30 de junio de 2026",
  "2026-07-14": "14 de julio de 2026", "2026-07-21": "21 de julio de 2026", "2026-08-04": "4 de agosto de 2026",
  "2026-09-29": "29 de septiembre de 2026", "2026-10-06": "6 de octubre de 2026", "2026-10-13": "13 de octubre de 2026",
  "2026-10-20": "20 de octubre de 2026", "2026-10-27": "27 de octubre de 2026", "2026-11-03": "3 de noviembre de 2026",
  "2026-11-10": "10 de noviembre de 2026",
};
// Una captura reseñada en el Data Vis Dispatch: la fecha de la entrega da el enlace.
const dv = (entrega, resto) => ({origen: "dispatch", url: DISPATCH[entrega], fecha: `Data Vis Dispatch del ${FECHA[entrega]}`, ...resto});

// Página del libro en la editorial: el escaneo no tiene enlace propio.
export const ATLANTE_URL = "https://hoeplieditore.it/foreign-rights/articolo/atlante-geopolitico-dellacqua-emanuele-bompan/9788820390433/1560";
// Crédito completo: Emanuele Bompan y Marirosa Iannelli (textos), Federica Fragapane (visualizaciones)
// y Riccardo Pravettoni (cartografía). En la tarjeta va corto; el completo, en la descripción del origen.
export const ATLANTE_FUENTE = "Atlante geopolitico dell'acqua, Hoepli, 2019";

// Páginas del escaneo que entran a la página: las que citan las fichas (el
// script lo comprueba) y las que se eligieron para «Otras gráficas que no se
// usaron» (variantes U o V del inventario cuya técnica no terminó en una forma;
// se dejaron fuera las continuaciones de otra página y las hojas de leyenda).
// titulo y tecnica vienen del inventario Pruebas Diseño/libro-visualizaciones/datos.js.
export const ATLANTE = [
  {p: 2, titulo: "Destino de la lluvia, agua verde y azul", tecnica: "Cascada de abanicos de líneas que se bifurcan, el tamaño es el porcentaje"},
  {p: 3, titulo: "Clasificación de nubes por altitud", tecnica: "Elementos con nombre colocados sobre un eje vertical continuo"},
  {p: 4, titulo: "Los 40 países más lluviosos", tecnica: "Rosa radial con un pétalo por país y anillos de referencia"},
  {p: 5, titulo: "Demasiada o muy poca agua en América", tecnica: "Burbujas proporcionales de dos colores sobre el mapa"},
  {p: 7, titulo: "Distribución del agua en la Tierra", tecnica: "Círculos anidados con acercamiento punteado y cuencos en fila"},
  {p: 8, titulo: "Porcentaje de agua en los órganos", tecnica: "Cuencos con pictograma encima y cifra"},
  {p: 9, titulo: "Agua disponible y extraída en América", tecnica: "Coropleta de cinco clases con círculos proporcionales"},
  {p: 11, titulo: "Extracción de agua por país y sector", tecnica: "Torres: círculo de fondo con el total y tres formas apiladas por sector"},
  {p: 16, titulo: "Efecto invernadero y emisiones por sector", tecnica: "Ilustración con pétalos que salen de un punto, el largo es el porcentaje"},
  {p: 18, titulo: "El CO2 que cambia el clima", tecnica: "Burbujas del total sobre una coropleta por habitante"},
  {p: 19, titulo: "Clima más caluroso en América", tecnica: "Superficie continua de fondo con burbujas rotuladas encima"},
  {p: 21, titulo: "Cincuenta años de variaciones climáticas en 30 países", tecnica: "Abanico por país con un pétalo por año, rojo si sube y azul si baja"},
  {p: 22, titulo: "Cuando no llueve en América", tecnica: "Mapa de teselas cuadradas con escala divergente"},
  {p: 24, titulo: "Menos hielo en el Ártico", tecnica: "Globo ortográfico con dos contornos comparados"},
  {p: 25, titulo: "Los glaciares alpinos retroceden", tecnica: "Puntos y manchas proporcionales sobre relieve sombreado"},
  {p: 26, titulo: "Glaciares del Himalaya más delgados", tecnica: "Barras con signo ancladas al punto, rojo baja y azul sube"},
  {p: 27, titulo: "Glaciares del Himalaya, continuación", tecnica: "Rótulos escalonados y lupa para el grupo denso"},
  {p: 28, titulo: "Los ríos de mayor caudal", tecnica: "Semicírculo de rayos, el largo es la longitud y el círculo el caudal"},
  {p: 29, titulo: "El Nilo", tecnica: "Tres capas sobre el mapa: burbujas, cuadrícula y símbolos"},
  {p: 33, titulo: "El Mississippi", tecnica: "Cuadrícula regular con rampa de un tono sobre los límites estatales"},
  {p: 35, titulo: "Ríos de plástico", tecnica: "Coropleta con cuadrado macizo para el mínimo dentro de cuadrado de contorno para el máximo"},
  {p: 36, titulo: "Los lagos de mayor área", tecnica: "Rayos con círculo en la punta y anillos punteados de referencia"},
  {p: 37, titulo: "Los lagos del mundo, primera parte", tecnica: "Globo completo con rótulos rojos en lo de interés"},
  {p: 38, titulo: "Los lagos del mundo, segunda parte", tecnica: "Segunda mitad del globo"},
  {p: 39, titulo: "Grandes Lagos, texto y minimapa", tecnica: "Minimapa de ubicación con recuadro rojo"},
  {p: 41, titulo: "Pesca marítima en América", tecnica: "Cuadrados proporcionales con la variación en rojo"},
  {p: 43, titulo: "Pesca industrial y tradicional", tecnica: "Rueda de isotipos, un pez es uno por ciento"},
  {p: 44, titulo: "Afluentes del Mediterráneo", tecnica: "Flechas de grosor variable hacia un receptor"},
  {p: 45, titulo: "Fragilidad hídrica del Mediterráneo", tecnica: "Coropleta con cuadrados proporcionales sobre el mar"},
  {p: 46, titulo: "Consumo de agua por alimento", tecnica: "Pétalos en campana alrededor de un polígono con íconos"},
  {p: 47, titulo: "Huella hídrica del consumidor italiano", tecnica: "Rosa polar al 100 %, el largo es el porcentaje de cada categoría"},
  {p: 48, titulo: "Huella hídrica de productos por país", tecnica: "Campanas con componentes bajo el eje, círculo y pétalos"},
  {p: 49, titulo: "Huella hídrica por sector", tecnica: "Tres mapas pequeños con una rampa por sector"},
  {p: 51, titulo: "Agua por sector manufacturero en Italia", tecnica: "Rosa polar ordenada de mayor a menor con la cifra en el borde"},
  {p: 52, titulo: "Agua embotellada en los diez mayores países", tecnica: "Trapecio de inicio a fin con un círculo para la tasa de crecimiento"},
  {p: 53, titulo: "Agua embotellada por habitante", tecnica: "Abanico de líneas sobre un círculo de población"},
  {p: 54, titulo: "Aguas minerales en Italia", tecnica: "Colinas espejo por año, punto lleno si sube y vacío si baja"},
  {p: 56, titulo: "Agua embotellada por región de Italia", tecnica: "Coropleta con círculos y círculo punteado para el dato faltante"},
  {p: 57, titulo: "Alimentación y obesidad", tecnica: "Mapa esquemático con siluetas simplificadas, color y círculos"},
  {p: 58, titulo: "Disponibilidad alimentaria, malnutrición y obesidad", tecnica: "Coropleta con círculos y una trama de puntos como tercera capa"},
  {p: 61, titulo: "Consumo de agua por región y sector", tecnica: "Tres pétalos por región con la cifra en la punta"},
  {p: 62, titulo: "Uso agrícola del agua por país", tecnica: "Abanicos de líneas ordenados, el número de líneas es el porcentaje"},
  {p: 63, titulo: "Precipitación y riego por región", tecnica: "Columna de glifos por región con abanicos y círculos por año"},
  {p: 65, titulo: "Energía producida y usada", tecnica: "Círculos concéntricos por país, el anillo que asoma es el saldo"},
  {p: 66, titulo: "Nexo entre agua y energía", tecnica: "Sankey con color por origen"},
  {p: 67, titulo: "Nexo entre agua y energía, destinos", tecnica: "Sankey con corchetes que agrupan los destinos"},
  {p: 68, titulo: "Retiro de agua por sector energético", tecnica: "Árbol de abanicos con ramas punteadas a los subtipos"},
  {p: 69, titulo: "Agua en la generación eléctrica por enfriamiento", tecnica: "Hojas espejo horizontales, retiro arriba y consumo abajo"},
  {p: 70, titulo: "Retiro y consumo por fuente energética", tecnica: "Pares de abanicos para el porcentaje y círculo para el total"},
  {p: 72, titulo: "Agua para energía hidroeléctrica", tecnica: "Burbuja del total con burbuja interior y porcentaje en rojo"},
  {p: 73, titulo: "Consumo por país en círculos anidados", tecnica: "Círculo proporcional con círculo interior y su aumento"},
  {p: 74, titulo: "Desalinización del agua", tecnica: "Barras en tres dimensiones sobre un mapa en perspectiva"},
  {p: 75, titulo: "Centrales de carbón, leyenda", tecnica: "Leyenda compuesta de círculo, barra de dos tonos y símbolo"},
  {p: 76, titulo: "Centrales de carbón y agua", tecnica: "Círculo proporcional y barra vertical en el mismo sitio"},
  {p: 77, titulo: "Grandes presas, costos e impactos", tecnica: "Ficha-glifo por caso con los datos faltantes rotulados"},
  {p: 78, titulo: "Grandes presas, Tres Gargantas", tecnica: "El mismo glifo con un caso extremo que se desborda"},
  {p: 80, titulo: "Presas del Mekong", tecnica: "Burbujas a lo largo de un corredor con llamadas y estado por contorno"},
  {p: 81, titulo: "Presa GERD", tecnica: "Ficha-glifo por caso"},
  {p: 82, titulo: "Valle del Omo", tecnica: "Glifo con pétalos y desplazados como dato no disponible"},
  {p: 83, titulo: "Agua potable y mortalidad, leyenda", tecnica: "Pétalos por año, arriba rural y abajo urbano"},
  {p: 84, titulo: "Acceso al agua por país", tecnica: "Pequeños múltiplos de pétalos con la cifra en la punta"},
  {p: 85, titulo: "Servicios higiénicos en Estados frágiles y no frágiles", tecnica: "Hoja espejo, arriba un grupo y abajo el otro"},
  {p: 86, titulo: "Servicios higiénicos por región del mundo", tecnica: "Hoja espejo por región"},
  {p: 87, titulo: "Mujeres en la gestión del agua", tecnica: "Dos abanicos de líneas opuestos, una línea es una unidad"},
  {p: 88, titulo: "Ghana, financiamiento y acceso", tecnica: "Dos círculos de área, relleno y contorno, para una proporción"},
  {p: 89, titulo: "Ghana, gasto en agua como parte del PIB", tecnica: "Rombos proporcionales en fila con línea a la cifra"},
  {p: 90, titulo: "Gestión integrada del agua por región", tecnica: "Campana del promedio con rectángulos de trama por categoría"},
  {p: 92, titulo: "Adquisiciones de tierra entre países", tecnica: "Nodos por papel con arcos de origen a destino"},
  {p: 93, titulo: "Los diez principales conflictos del agua", tecnica: "Lente doble sobre línea de tiempo y árbol con círculo y pétalo"},
  {p: 94, titulo: "Conflictos, modelos conceptuales", tecnica: "Bandas curvas que se unen por etapas"},
];

export const CAPTURAS = [
  // ------------------------------------------- las 18 de formas-novedosas.md
  dv("2026-11-10", {id: "ref-01", archivo: "01-lineas-por-condado-destacadas-nyt.png", titulo: "Líneas por condado con los condados fronterizos destacados", fuente: "The New York Times", relacion: "Inspirado en", fichas: ["destacadas"]}),
  dv("2026-11-10", {id: "ref-02", archivo: "02-mapa-prismas-3d-paris.png", titulo: "Densidad comercial de París en prismas sobre una rejilla de 400 m", fuente: "Victor Charbonnier, #30DayMapChallenge", relacion: "Inspirado en", fichas: []}),
  dv("2026-11-10", {id: "ref-03", archivo: "03-pila-pictorica-panqueques-correctiv.png", titulo: "Pilas de panqueques que comparan 2016 y 2026", fuente: "CORRECTIV, The Pancake Index", relacion: "Inspirado en", fichas: ["pila"]}),
  {id: "ref-04", origen: "dispatch", archivo: "04-mapa-puntos-anotado-datawrapper.png", titulo: "Bases militares de Estados Unidos en Alemania, activas y antiguas", fuente: "Alicia Madlangbayan, Datawrapper Weekly Chart", fecha: "5 de noviembre de 2026", url: "https://www.datawrapper.de/blog/us-bases-germany", relacion: "Inspirado en", fichas: []},
  {id: "ref-05", origen: "dispatch", archivo: "05-mapa-flujos-flechas-anchas.png", titulo: "Flechas anchas y curvas con íconos que convergen en un punto", fuente: "Origen no determinado, mapa localizador de Datawrapper", fecha: "Noviembre de 2026", url: "https://www.datawrapper.de/blog/fifa-world-cup-locator-map-arrows", relacion: "Inspirado en", fichas: ["flechas"]},
  dv("2026-11-03", {id: "ref-06", archivo: "06-areas-pequenos-multiples-bloomberg.png", titulo: "Gasto semanal en anuncios por estado, republicanos y demócratas", fuente: "Bloomberg", relacion: "Inspirado en", fichas: ["areas-superpuestas"]}),
  dv("2026-11-03", {id: "ref-07", archivo: "07-enjambre-burbujas-nyt.png", titulo: "Burbujas por contienda ordenadas según la razón de gasto entre partidos", fuente: "The New York Times", relacion: "Inspirado en", fichas: ["enjambre-burbujas"]}),
  dv("2026-10-27", {id: "ref-08", archivo: "08-histograma-pictorico-tazas.png", titulo: "Tazas apiladas por precio con la mediana marcada", fuente: "Domestic Data Streamers y Cedra, El cens del tallat", relacion: "Inspirado en", fichas: ["histograma-unidades"]}),
  dv("2026-10-27", {id: "ref-09", archivo: "09-percentil-escalones-flowingdata.png", titulo: "Percentil de un patrimonio dado en cada grupo de edad", fuente: "FlowingData, Rising to top net worth, by age", relacion: "Inspirado en", fichas: ["escalones"]}),
  dv("2026-10-27", {id: "ref-10", archivo: "10-aluvial-cobertura-suelo-reuters.png", titulo: "Cobertura del suelo en 1990 y 2018 con las transiciones entre categorías", fuente: "Reuters", relacion: "Inspirado en", fichas: ["aluvial"]}),
  dv("2026-10-20", {id: "ref-11", archivo: "11-crestas-anomalias-lluvia.png", titulo: "Anomalías de precipitación por país con los años extremos resaltados", fuente: "Polina Korneeva", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-20", {id: "ref-12", archivo: "12-multitud-ilustrada-71pct-reuters.png", titulo: "Multitud de policías donde el 71 por ciento aparece en tinta plena", fuente: "Reuters", relacion: "Inspirado en", fichas: ["fraccion"]}),
  dv("2026-10-20", {id: "ref-13", archivo: "13-mapa-relieve-japon.png", titulo: "Relieve de Japón con sombras proyectadas", fuente: "Markku Ylisirniö", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-13", {id: "ref-14", archivo: "14-piramide-3d-superficie.png", titulo: "Superficie en tres dimensiones de la población por edad y año en Brasil", fuente: "Pyramid Scheme, reseñada por FlowingData", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-06", {id: "ref-15", archivo: "15-multitud-3d-pudding.png", titulo: "Escena en tres dimensiones donde cada figura es una persona encuestada", fuente: "The Pudding", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-06", {id: "ref-16", archivo: "16-barras-apiladas-con-flujos-economist.png", titulo: "Escaños por partido en ocho elecciones, unidos por cintas", fuente: "The Economist", relacion: "Inspirado en", fichas: ["apiladas-flujo"]}),
  dv("2026-09-29", {id: "ref-17", archivo: "17-multitud-unidades-reuters.png", titulo: "1,453 figuras humanas con 112 resaltadas en tinta oscura", fuente: "Reuters, Finding closure", relacion: "Inspirado en", fichas: ["multitud"]}),
  dv("2026-09-29", {id: "ref-18", archivo: "18-mapa-3d-anomalia-europa.png", titulo: "Europa extruida según la anomalía diaria de temperatura", fuente: "Milos Popovic", relacion: "Ejemplo", fichas: ["agujas"]}),

  // -------------------------------------------- Data Vis Dispatch, sección 8
  dv("2026-11-10", {id: "dispatch-2026-11-10-08", archivo: "dispatch/2026-11-10-08.jpg", titulo: "Flechas por condado inclinadas hacia el partido que ganó terreno", fuente: "The Washington Post", relacion: "Inspirado en", fichas: ["flechas-cambio"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-19", archivo: "dispatch/2026-11-10-19.jpg", titulo: "Triángulos por condado con la base proporcional a los votos contados", fuente: "The Economist", relacion: "Ejemplo", fichas: ["flechas-cambio"]}),
  dv("2026-10-27", {id: "dispatch-2026-10-27-05", archivo: "dispatch/2026-10-27-05.png", titulo: "Flechas de cambio por municipio en la elección de Brasil", fuente: "The New York Times", relacion: "Ejemplo", fichas: ["flechas-cambio"]}),
  dv("2026-10-20", {id: "dispatch-2026-10-20-08", archivo: "dispatch/2026-10-20-08.png", titulo: "Flechas verticales anchas por región con el porcentaje de cambio", fuente: "The New York Times, Legal Immigration Fell Sharply", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-27", {id: "dispatch-2026-10-27-13", archivo: "dispatch/2026-10-27-13.png", titulo: "Riel por grupo con los cortes anteriores como puntos y una flecha al más reciente", fuente: "The New York Times", relacion: "Inspirado en", fichas: ["riel"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-25", archivo: "dispatch/2026-11-10-25.jpg", titulo: "Trayectorias por grupo dobladas en gancho", fuente: "The New York Times, Every Major Demographic Group Swung Left", relacion: "Ejemplo", fichas: ["riel"]}),
  dv("2026-10-20", {id: "dispatch-2026-10-20-03", archivo: "dispatch/2026-10-20-03.png", titulo: "Rejilla de estados con cada cuadro partido en dos triángulos de color", fuente: "The Wall Street Journal", relacion: "Inspirado en", fichas: ["mosaico-triangulos"]}),
  dv("2026-10-27", {id: "dispatch-2026-10-27-17", archivo: "dispatch/2026-10-27-17.png", titulo: "Rejilla de países con un pastel parcial en cada casilla", fuente: "The European Correspondent, Priced out of Netflix", relacion: "Inspirado en", fichas: ["mosaico-fracciones"]}),
  dv("2026-11-03", {id: "dispatch-2026-11-03-06", archivo: "dispatch/2026-11-03-06.jpg", titulo: "Barra de donantes que se divide en cintas que aterrizan en los estados", fuente: "The Guardian", relacion: "Inspirado en", fichas: ["barra-mapa"]}),
  dv("2026-11-03", {id: "dispatch-2026-11-03-24", archivo: "dispatch/2026-11-03-24.jpg", titulo: "Isla dibujada con puntos de distinto tamaño sobre una rejilla hexagonal", fuente: "IGN de Francia, Les reliefs de Mayotte", relacion: "Inspirado en", fichas: ["semitonos"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-12", archivo: "dispatch/2026-11-10-12.jpg", titulo: "Cuadros por año apilados hacia arriba para un partido y hacia abajo para el otro", fuente: "The New York Times", relacion: "Inspirado en", fichas: ["unidades-espejo"]}),
  dv("2026-11-03", {id: "dispatch-2026-11-03-03", archivo: "dispatch/2026-11-03-03.jpg", titulo: "Hemiciclo de puntos por partido con el número de escaños al centro", fuente: "NBC News, Javier Zarracina", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-27", {id: "dispatch-2026-10-27-07", archivo: "dispatch/2026-10-27-07.png", titulo: "Hemiciclo de unidades del parlamento", fuente: "Anadolu Agency", relacion: "Inspirado en", fichas: []}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-03", archivo: "dispatch/2026-11-10-03.jpg", titulo: "Insignias hexagonales con siglas acomodadas en renglones por categoría", fuente: "The Guardian", relacion: "Inspirado en", fichas: ["fichas-rango"]}),
  dv("2026-10-27", {id: "dispatch-2026-10-27-16", archivo: "dispatch/2026-10-27-16.png", titulo: "Dos curvas en S con flechas que miden el cambio en varios umbrales", fuente: "Our World in Data", relacion: "Inspirado en", fichas: ["curvas-acumuladas"]}),
  dv("2026-10-27", {id: "dispatch-2026-10-27-02", archivo: "dispatch/2026-10-27-02.png", titulo: "Círculos por municipio del tamaño del margen y del color del candidato ganador", fuente: "Arthur Welle", relacion: "Inspirado en", fichas: ["mosaico-burbujas"]}),
  {id: "dispatch-2026-07-07-06", origen: "dispatch", archivo: "dispatch/2026-07-07-06.png", titulo: "Jugadores mundialistas por provincia en círculos con color secuencial", fuente: "SUR", fecha: "Julio de 2026, citado en el Data Vis Dispatch del 27 de octubre de 2026", url: DISPATCH["2026-10-27"], relacion: "Ejemplo", fichas: ["mosaico-burbujas"]},
  dv("2026-11-10", {id: "dispatch-2026-11-10-32", archivo: "dispatch/2026-11-10-32.jpg", titulo: "Pequeños múltiplos con la silueta de cada cuenca coloreada por dentro", fuente: "Terence, States of water", relacion: "Inspirado en", fichas: []}),
  dv("2026-06-02", {id: "dispatch-2026-06-02-04", archivo: "dispatch/2026-06-02-04.jpg", titulo: "Triángulo de composición en tres partes con la trayectoria de cada condado", fuente: "USAFacts, reseñado por FlowingData", relacion: "Inspirado en", fichas: ["ternario"]}),
  dv("2026-06-02", {id: "dispatch-2026-06-02-07", archivo: "dispatch/2026-06-02-07.png", titulo: "Pares de círculos por país, 2019 en gris detrás y 2025 encima en color", fuente: "The European Correspondent", relacion: "Inspirado en", fichas: []}),
  dv("2026-06-16", {id: "dispatch-2026-06-16-04", archivo: "dispatch/2026-06-16-04.png", titulo: "Burbujas de banderas agrupadas por liga según el número de jugadores", fuente: "The European Correspondent, A very European cup", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-06", {id: "dispatch-2026-10-06-20", archivo: "dispatch/2026-10-06-20.jpg", titulo: "Mapa de cuadrados por distrito con columnas apiladas por región", fuente: "The Guardian", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-20", {id: "dispatch-2026-10-20-28", archivo: "dispatch/2026-10-20-28.png", titulo: "Silueta de una rana hecha de puntos con franjas de color por familia", fuente: "Georgios Karamanis, One frog, 8,018 species", relacion: "Inspirado en", fichas: ["silueta-puntos"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-04", archivo: "dispatch/2026-11-10-04.jpg", titulo: "Antes y después en cuadros de unidades", fuente: "CNN", relacion: "Inspirado en", fichas: []}),
  dv("2026-11-03", {id: "dispatch-2026-11-03-01", archivo: "dispatch/2026-11-03-01.jpg", titulo: "Ladera de unidades con un nivel de agua", fuente: "The New York Times", relacion: "Inspirado en", fichas: []}),
  dv("2026-09-29", {id: "dispatch-2026-09-29-06", archivo: "dispatch/2026-09-29-06.png", titulo: "Sankey de hilos con una hebra por unidad", fuente: "The New York Times", relacion: "Inspirado en", fichas: []}),
  dv("2026-07-21", {id: "dispatch-2026-07-21-12", archivo: "dispatch/2026-07-21-12.png", titulo: "Renglones de triángulos por año", fuente: "The European Correspondent", relacion: "Inspirado en", fichas: []}),
  dv("2026-08-04", {id: "dispatch-2026-08-04-08", archivo: "dispatch/2026-08-04-08.jpg", titulo: "Barras isométricas en falsa perspectiva", fuente: "The European Correspondent", relacion: "Inspirado en", fichas: []}),
  dv("2026-07-14", {id: "dispatch-2026-07-14-36", archivo: "dispatch/2026-07-14-36.png", titulo: "Treemaps de dos cortes dibujados a escala", fuente: "Financial Times", relacion: "Inspirado en", fichas: []}),
  {id: "dispatch-2026-08-27-dw-XOA9o", origen: "dispatch", archivo: "dispatch/2026-08-27-dw-XOA9o.png", titulo: "Banda de percentiles 50 y 90 con la media", fuente: "Datawrapper Weekly Chart, peso de los autos eléctricos", fecha: "27 de agosto de 2026", url: "https://www.datawrapper.de/blog/electric-cars-weight", relacion: "Inspirado en", fichas: []},
  {id: "dispatch-2026-10-15-dw-kSpYX", origen: "dispatch", archivo: "dispatch/2026-10-15-dw-kSpYX.png", titulo: "Tira de puntos por corte con resalte de los que superan un umbral", fuente: "Datawrapper Weekly Chart, tiempos de maratón", fecha: "15 de octubre de 2026", url: "https://www.datawrapper.de/blog/marathon-times", relacion: "Inspirado en", fichas: []},
  {id: "dispatch-2026-10-15-dw-HzCAq", origen: "dispatch", archivo: "dispatch/2026-10-15-dw-HzCAq.png", titulo: "Distribuciones pequeñas con una banda de umbral", fuente: "Datawrapper Weekly Chart, tiempos de maratón", fecha: "15 de octubre de 2026", url: "https://www.datawrapper.de/blog/marathon-times", relacion: "Inspirado en", fichas: []},
  dv("2026-11-10", {id: "dispatch-2026-11-10-26", archivo: "dispatch/2026-11-10-26.jpg", titulo: "Trayectorias verticales por grupo de edad", fuente: "Der Spiegel", relacion: "Ejemplo", fichas: ["destacadas"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-37", archivo: "dispatch/2026-11-10-37.jpg", titulo: "Flor de unidades con un pétalo por persona", fuente: "Viviana Graziano", relacion: "Inspirado en", fichas: []}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-38", archivo: "dispatch/2026-11-10-38.jpg", titulo: "Rosa polar de un valor a lo largo de los meses", fuente: "Cabinet of Infographic Curiosities", relacion: "Ejemplo", fichas: ["rosa-radial"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-16", archivo: "dispatch/2026-11-10-16.jpg", titulo: "Barra serpenteante de una secuencia muy larga", fuente: "CT Insider", relacion: "Inspirado en", fichas: []}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-11", archivo: "dispatch/2026-11-10-11.jpg", titulo: "Columnas de racha por unidad", fuente: "The New York Times", relacion: "Inspirado en", fichas: []}),
  dv("2026-10-13", {id: "dispatch-2026-10-13-24", archivo: "dispatch/2026-10-13-24.png", titulo: "Barras radiales en anillo a la manera de W. E. B. Du Bois", fuente: "Sonja Kuijpers", relacion: "Inspirado en", fichas: []}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-02", archivo: "dispatch/2026-11-10-02.jpg", titulo: "Cúmulo de círculos sin traslape por condado", fuente: "The Minnesota Star Tribune", relacion: "Ejemplo", fichas: ["dorling"]}),
  dv("2026-11-10", {id: "dispatch-2026-11-10-36", archivo: "dispatch/2026-11-10-36.jpg", titulo: "Tiras de eventos por unidad con una marca de ahora", fuente: "Flight Atlas", relacion: "Inspirado en", fichas: []}),
  dv("2026-06-30", {id: "dispatch-2026-06-30-29", archivo: "dispatch/2026-06-30-29.png", titulo: "Reloj radial de estacionalidad", fuente: "Bloomberg", relacion: "Inspirado en", fichas: []}),

  // ------------------------------------------------ autores de visualización
  {id: "autor-bremer-baby-spike", origen: "autores", archivo: "web/autor-bremer-baby-spike.png", titulo: "Nacimientos por día del año en un área radial contra el promedio", fuente: "Nadieh Bremer y Zan Armstrong, The Baby Spike, Scientific American", fecha: "2017", url: "https://www.visualcinnamon.com/portfolio/baby-spike/", relacion: "Inspirado en", fichas: ["area-radial-promedio"], web: {}},
  {id: "autor-bremer-expresion", origen: "autores", archivo: "web/autor-bremer-expresion.png", titulo: "Flores por país con el intervalo de la libertad de expresión", fuente: "Nadieh Bremer, The Expression Agenda, Article 19", fecha: "2017", url: "https://www.visualcinnamon.com/portfolio/the-freedom-of-expression", relacion: "Inspirado en", fichas: ["flor-intervalo"], web: {}},
  {id: "autor-bremer-aves", origen: "autores", archivo: "web/autor-bremer-aves.png", titulo: "Búsquedas de aves en un Voronoi con la silueta de cada ave", fuente: "Nadieh Bremer, Searching for Birds, Google Trends y The Data Desk", fecha: "2018", url: "https://www.visualcinnamon.com/portfolio/searching-for-birds/", relacion: "Inspirado en", fichas: ["voronoi-silueta"], web: {}},
  {id: "autor-bremer-pesticidas", origen: "autores", archivo: "web/autor-bremer-pesticidas.png", titulo: "Ventas de pesticidas peligrosos en celdas de Voronoi", fuente: "Nadieh Bremer, Highly Hazardous Pesticides, Unearthed", fecha: "2020", url: "https://www.visualcinnamon.com/portfolio/highly-hazardous-pesticides/", relacion: "Inspirado en", fichas: ["voronoi-silueta"], web: {}},
  {id: "autor-bremer-motivemix", origen: "autores", archivo: "web/autor-bremer-motivemix.png", titulo: "Violines radiales de doce dimensiones de actitud por estado", fuente: "Nadieh Bremer, MotiveMix, Kantar Consulting", fecha: "2018", url: "https://www.visualcinnamon.com/portfolio/kantar-motivemix/", relacion: "Inspirado en", fichas: ["violines-radiales"], web: {}},
  {id: "autor-hernandez-giro", origen: "autores", archivo: "web/autor-hernandez-giro.png", titulo: "Grupos de votantes que giraron a la derecha en serpientes de cambio", fuente: "Marco Hernández, The New York Times", fecha: "2024", url: "https://www.nytimes.com/interactive/2024/11/06/us/elections/trump-america-red-shift-victory.html", relacion: "Inspirado en", fichas: ["serpiente"], web: {}},
  {id: "autor-hernandez-corea", origen: "autores", archivo: "web/autor-hernandez-corea.png", titulo: "Contagios en Corea del Sur en carriles por grupo", fuente: "Marco Hernández, The Korean clusters, Reuters", fecha: "2020", url: "https://www.informationisbeautifulawards.com/showcase/4853-the-korean-clusters", relacion: "Inspirado en", fichas: ["carriles"], web: {}},
  {id: "autor-hernandez-australia", origen: "autores", archivo: null, titulo: "Especies afectadas por los incendios de Australia en capas translúcidas", fuente: "Marco Hernández, Assessing Australia's ecological disaster, Reuters", fecha: "2020", url: null, relacion: "Inspirado en", fichas: ["capas-translucidas"]},
  {id: "autor-wu-flores", origen: "autores", archivo: "web/autor-wu-flores.png", titulo: "Una flor por película con pétalos según su calificación y taquilla", fuente: "Shirley Wu, Film Flowers, Data Sketches", fecha: "2016", url: "https://sxywu.github.io/filmflowers/", relacion: "Inspirado en", fichas: ["flor-parametrica"], web: {esperar: 9000, pantalla: true}},
  {id: "autor-wu-revoluciones", origen: "autores", archivo: null, titulo: "Espiral de puntos de Data Driven Revolutions", fuente: "Shirley Wu, Data Sketches", fecha: "2016", url: null, relacion: "Inspirado en", fichas: ["espiral-puntos"]},
  {id: "autor-fragapane-marx-engels", origen: "autores", archivo: "web/autor-fragapane-marx-engels.png", titulo: "Cartas entre Marx y Engels en hilos en espejo", fuente: "Federica Fragapane, The Epistolary Relationship Between Marx and Engels, La Lettura", fecha: "2018", url: "https://dribbble.com/shots/5629488-The-Epistolary-Relationship-Between-Marx-and-Engels", relacion: "Inspirado en", fichas: ["hilos-espejo"], web: {}},
  {id: "autor-fragapane-drogas", origen: "autores", archivo: "web/autor-fragapane-drogas.png", titulo: "Polígonos con bultos por droga y región", fuente: "Federica Fragapane, A World of Drugs", fecha: "2018", url: "https://dribbble.com/shots/4507841-A-World-of-Drugs-Detail-1", relacion: "Inspirado en", fichas: ["poligono-bultos"], web: {}},
  {id: "autor-fragapane-circle", origen: "autores", archivo: "web/autor-fragapane-circle.png", titulo: "Visualizaciones de la exposición The Circle sobre economía circular", fuente: "Federica Fragapane, The Circle, Gallerie d'Italia, Turín", fecha: "2023 y 2024", url: "https://www.behance.net/gallery/192546709/The-Circle-Data-visualizations", relacion: "Inspirado en", fichas: ["arbol-radial", "columna-rombos"], web: {}},
  {id: "autor-fragapane-lettura", origen: "autores", archivo: "web/autor-fragapane-lettura.png", titulo: "Un año de narraciones visuales para La Lettura, con el vocabulario de Fabrizio De André", fuente: "Federica Fragapane, One Year of Visual Narratives, La Lettura", fecha: "2018", url: "https://www.behance.net/gallery/69907239/One-Year-of-Visual-Narratives", relacion: "Inspirado en", fichas: ["espiral-ranking"], web: {}},
  {id: "autor-fragapane-turismo", origen: "autores", archivo: null, titulo: "Turismo y costos en frondas en semicírculo", fuente: "Federica Fragapane, Map of Tourism and Costs, La Lettura", fecha: "Sin fecha", url: null, relacion: "Inspirado en", fichas: ["frondas"]},
  {id: "autor-baptista-pulpo", origen: "autores", archivo: "web/autor-baptista-pulpo.png", titulo: "Infografía de la anatomía del pulpo en National Geographic", fuente: "Fernando G. Baptista y Lawson Parker, National Geographic", fecha: "2024", url: "https://www.nationalgeographic.com/magazine/article/octopus-anatomy-cephalopod-disguise-evolution", relacion: "Inspirado en", fichas: ["arbol-grosor"], web: {selector: "img[src*='octopus-graphic']"}},
  {id: "autor-baptista-rios", origen: "autores", archivo: null, titulo: "Ríos dibujados como mosaico de cuencas", fuente: "Fernando G. Baptista, Streams of Life, National Geographic", fecha: "Sin fecha", url: null, relacion: "Inspirado en", fichas: ["casas-mosaico"]},
  {id: "autor-gamio-tiroteos", origen: "autores", archivo: "web/autor-gamio-tiroteos.png", titulo: "Víctimas de tiroteos masivos escritas como unidades de texto", fuente: "Lázaro Gamio, Mass killings 2017, Axios, reseñado en Source", fecha: "2017", url: "https://source.opennews.org/articles/visualizing-mass-shootings/", relacion: "Inspirado en", fichas: ["texto-unidades"], web: {}},
  {id: "autor-gamio-emoji", origen: "autores", archivo: "web/autor-gamio-emoji.png", titulo: "Estados de Estados Unidos dibujados como caras de emoji", fuente: "Axios, The Emoji States of America", fecha: "2017", url: "https://informationisbeautifulawards.com/showcase/2387-the-emoji-states-of-america", relacion: "Inspirado en", fichas: ["casas-mosaico"], web: {}},
  {id: "autor-gamio-cadena", origen: "autores", archivo: "web/autor-gamio-cadena.png", titulo: "Diagrama de causas de la crisis de la cadena de suministro", fuente: "Lázaro Gamio y Peter S. Goodman, The New York Times, reseñado por FlowingData", fecha: "2021", url: "https://flowingdata.com/2021/12/14/flowchart-for-pandemic-supply-chain-issues", relacion: "Inspirado en", fichas: ["diagrama-causal"], web: {}},
  {id: "autor-gamio-covid", origen: "autores", archivo: null, titulo: "Muertes por coronavirus en una franja de puntos por densidad", fuente: "Lázaro Gamio y Lauren Leatherby, How 450,000 Coronavirus Deaths Added Up, The New York Times", fecha: "2021", url: null, relacion: "Inspirado en", fichas: ["franja-densidad"]},

  // ------------------------------------------- galerías, ejemplos y documentación
  {id: "obs-d3-enjambre", origen: "referencias", archivo: "web/obs-d3-enjambre.png", titulo: "Enjambre en espejo de la galería de D3", fuente: "Mike Bostock, Observable", fecha: "Galería de D3", url: "https://observablehq.com/@d3/beeswarm-mirrored/2", relacion: "Inspirado en", fichas: ["enjambre"], web: {}},
  {id: "obs-d3-crestas", origen: "referencias", archivo: "web/obs-d3-crestas.png", titulo: "Crestas de la galería de D3", fuente: "Claus Wilke, galería de D3", fecha: "Galería de D3", url: "https://observablehq.com/@d3/ridgeline-plot", relacion: "Inspirado en", fichas: ["crestas"], web: {captura: "https://observablehq.com/embed/@d3/ridgeline-plot?cells=chart", selector: "svg, canvas", esperar: 6000}},
  {id: "obs-d3-horizonte", origen: "referencias", archivo: "web/obs-d3-horizonte.png", titulo: "Gráfica de horizonte de la galería de D3", fuente: "Heer, Kong y Agrawala, Mike Bostock", fecha: "Galería de D3", url: "https://observablehq.com/@d3/horizon-chart/2", relacion: "Inspirado en", fichas: ["horizonte"], web: {captura: "https://observablehq.com/embed/@d3/horizon-chart/2?cells=chart", selector: "svg, canvas", esperar: 6000}},
  {id: "web-franjas", origen: "referencias", archivo: "web/web-franjas.png", titulo: "Franjas de temperatura del planeta, un año por franja", fuente: "Ed Hawkins, Show Your Stripes", fecha: "2018", url: "https://showyourstripes.info/", relacion: "Inspirado en", fichas: ["franjas"], web: {}},
  {id: "obs-d3-conectada", origen: "referencias", archivo: "web/obs-d3-conectada.png", titulo: "Dispersión conectada de la galería de D3", fuente: "Hannah Fairfield, The New York Times, galería de D3", fecha: "Galería de D3", url: "https://observablehq.com/@d3/connected-scatterplot/2", relacion: "Inspirado en", fichas: ["conectada"], web: {}},
  {id: "obs-d3-marimekko", origen: "referencias", archivo: "web/obs-d3-marimekko.png", titulo: "Marimekko de la galería de D3", fuente: "Galería de D3", fecha: "Galería de D3", url: "https://observablehq.com/@d3/marimekko-chart", relacion: "Inspirado en", fichas: ["marimekko"], web: {captura: "https://observablehq.com/embed/@d3/marimekko-chart?cells=chart", selector: "svg, canvas", esperar: 6000}},
  {id: "web-bivariado", origen: "referencias", archivo: "web/web-bivariado.png", titulo: "Coropleta bivariada de tres por tres", fuente: "Joshua Stevens", fecha: "2015", url: "https://www.joshuastevens.net/cartography/make-a-bivariate-choropleth-map/", relacion: "Inspirado en", fichas: ["bivariado"], web: {selector: "img[src*='js_finalBivariateMap.png']"}},
  {id: "web-teselas", origen: "referencias", archivo: "web/web-teselas.png", titulo: "Mapa de teselas hexagonales de Estados Unidos", fuente: "NPR, Danny DeBelius", fecha: "2015", url: "https://blog.apps.npr.org/2015/05/11/hex-tile-maps.html", relacion: "Inspirado en", fichas: ["teselas"], web: {}},
  {id: "obs-d3-agujas", origen: "referencias", archivo: "web/obs-d3-agujas.png", titulo: "Mapa de agujas de población de la galería de D3", fuente: "Mike Bostock, Observable", fecha: "Galería de D3", url: "https://observablehq.com/@d3/spike-map/2", relacion: "Inspirado en", fichas: ["agujas"], web: {}},
  {id: "obs-dorling", origen: "referencias", archivo: null, titulo: "Cartograma de Dorling de la población de Europa", fuente: "Julien Gaffuri, Observable", fecha: "Observable", url: "https://observablehq.com/@jgaffuri/dorling-cartogram-population", relacion: "Inspirado en", fichas: ["dorling"]},
  {id: "obs-densidad", origen: "referencias", archivo: "web/obs-densidad.png", titulo: "Mapa de densidad de puntos por grupo racial", fuente: "Aaron Williams, a partir del Racial Dot Map de Dustin Cable", fecha: "Observable", url: "https://observablehq.com/@aboutaaron/racial-demographic-dot-density-map", relacion: "Inspirado en", fichas: ["densidad"], web: {selector: "svg, canvas", esperar: 12000}},
  {id: "obs-d3-sankey", origen: "referencias", archivo: "web/obs-d3-sankey.png", titulo: "Sankey de flujos de energía de la galería de D3", fuente: "Mike Bostock, d3-sankey", fecha: "Galería de D3", url: "https://observablehq.com/@d3/sankey/2", relacion: "Inspirado en", fichas: ["sankey"], web: {}},
  {id: "obs-d3-conjuntos", origen: "referencias", archivo: "web/obs-d3-conjuntos.png", titulo: "Conjuntos paralelos de los pasajeros del Titanic", fuente: "Kosara y Bendix, Jason Davies, galería de D3", fecha: "Galería de D3", url: "https://observablehq.com/@d3/parallel-sets", relacion: "Inspirado en", fichas: ["conjuntos"], web: {}},
  {id: "web-miserables", origen: "referencias", archivo: "web/web-miserables.png", titulo: "Matriz de coocurrencia de los personajes de Los miserables", fuente: "Mike Bostock", fecha: "2012", url: "https://bost.ocks.org/mike/miserables/", relacion: "Inspirado en", fichas: ["matriz"], web: {}},
  {id: "obs-plot-arcos", origen: "referencias", archivo: "web/obs-plot-arcos.png", titulo: "Diagrama de arcos hecho con Observable Plot", fuente: "Martin Wattenberg, Observable Plot", fecha: "Observable", url: "https://observablehq.com/@observablehq/plot-arc-diagram", relacion: "Inspirado en", fichas: ["arcos"], web: {selector: "svg", esperar: 6000}},
  {id: "obs-d3-treemap", origen: "referencias", archivo: "web/obs-d3-treemap.png", titulo: "Treemap de la galería de D3", fuente: "Ben Shneiderman, galería de D3", fecha: "Galería de D3", url: "https://observablehq.com/@d3/treemap/2", relacion: "Inspirado en", fichas: ["treemap"], web: {captura: "https://observablehq.com/embed/@d3/treemap/2?cells=chart", selector: "svg, canvas", esperar: 6000}},
  {id: "obs-d3-icicle", origen: "referencias", archivo: "web/obs-d3-icicle.png", titulo: "Icicle de la galería de D3", fuente: "Kruskal y Landwehr, galería de D3", fecha: "Galería de D3", url: "https://observablehq.com/@d3/icicle/2", relacion: "Inspirado en", fichas: ["icicle"], web: {captura: "https://observablehq.com/embed/@d3/icicle/2?cells=chart", selector: "svg, canvas", esperar: 6000}},
  {id: "web-upset", origen: "referencias", archivo: "web/web-upset.png", titulo: "Gráfica UpSet de intersecciones entre conjuntos", fuente: "Lex, Gehlenborg, Strobelt, Vuillemot y Pfister", fecha: "2014", url: "https://upset.app/", relacion: "Inspirado en", fichas: ["combinaciones"], web: {}},
  {id: "web-geofacet", origen: "referencias", archivo: "web/web-geofacet.png", titulo: "Mini-series acomodadas como el mapa de los estados", fuente: "Ryan Hafen, geofacet", fecha: "2016", url: "https://hafen.github.io/geofacet/", relacion: "Inspirado en", fichas: ["mosaico-series"], web: {}},
  {id: "web-plot-arbol", origen: "referencias", archivo: "web/web-plot-arbol.png", titulo: "Marca de árbol de Observable Plot", fuente: "Observable Plot, documentación", fecha: "Documentación", url: "https://observablehq.github.io/plot/marks/tree", relacion: "Ejemplo", fichas: ["arbol-clasificacion"], web: {}},
  {id: "dw-flechas", origen: "referencias", archivo: "web/dw-flechas.png", titulo: "Flechas en los mapas localizadores de Datawrapper", fuente: "Datawrapper, blog", fecha: "11 de junio de 2026", url: "https://www.datawrapper.de/blog/fifa-world-cup-locator-map-arrows", relacion: "Ejemplo", fichas: ["flechas"], web: {}},
  {id: "dw-tablas", origen: "referencias", archivo: "web/dw-tablas.png", titulo: "Tablas de Datawrapper con barras, mapa de calor y minigráficas", fuente: "Datawrapper", fecha: "Página del producto", url: "https://www.datawrapper.de/tables", relacion: "Ejemplo", fichas: ["tabla-barras", "tabla-calor", "tabla-minigraficas", "tabla-od"], web: {}},
  ...[
    ["table-chart", "Tabla con gráficas en la celda", ["tabla-barras"]],
    ["heat-map", "Mapa de calor", ["tabla-calor"]],
    ["sparkline", "Minigráficas de Edward Tufte", ["tabla-minigraficas"]],
    ["error-bars", "Barras de error", ["tabla-precision", "diferencia-margen"]],
    ["dot-plot", "Gráfica de puntos", ["puntos-intervalo"]],
    ["span-chart", "Gráfica de rango", ["rango"]],
    ["dot-chart", "Gráfica de puntos de William Cleveland", ["puntos-series"]],
    ["butterfly-chart", "Gráfica de mariposa", ["saldo"]],
    ["range-area-chart", "Área de rango", ["linea-banda"]],
    ["fan-chart-time-series", "Abanico de una serie de tiempo", ["linea-banda"]],
    ["gannt-chart", "Diagrama de Gantt", ["cortes-comparables"]],
    ["timeline", "Línea de tiempo", ["cortes-comparables"]],
    ["euler-diagram", "Diagrama de Euler", ["euler"]],
    ["venn-diagram", "Diagrama de Venn", ["euler"]],
    ["flow-chart", "Diagrama de flujo", ["arbol-pregunta"]],
    ["funnel-chart", "Embudo", ["embudo"]],
    ["dendrogram", "Dendrograma", ["arbol-clasificacion"]],
    ["cartogram", "Cartograma", ["mosaico-series"]],
    ["bubble-map-chart", "Mapa de burbujas", ["mosaico-burbujas"]],
  ].map(([slug, titulo, fichas]) => ({id: `dvp-${slug}`, origen: "referencias", archivo: `web/dvp-${slug}.png`, titulo: `${titulo}, ficha de Data Viz Project`, fuente: "Data Viz Project, Ferdio", fecha: "Índice de tipos de gráfica", url: `https://datavizproject.com/data-type/${slug}/`, relacion: "Ejemplo", fichas, web: {}})),
];

// Fuentes de las fichas que NO llevan captura, con el motivo. El script avisa
// si una fuente con enlace no tiene captura ni aparece aquí.
export const SIN_CAPTURA = {
  "https://wellcomeopenresearch.org/articles/4-63": "Artículo académico: la figura queda dentro del texto y la captura mostraría solo el resumen.",
  "https://idl.cs.washington.edu/files/2018-UncertaintyBus-CHI.pdf": "Artículo académico en PDF.",
  "https://github.com/topojson/world-atlas": "Repositorio de datos de contornos, no es una gráfica.",
  "https://www.inegi.org.mx/programas/enoe/15ymas/": "Documentación de la ENOE del INEGI, no es una gráfica.",
  "https://www.inegi.org.mx/temas/migracion/": "Tabulados del INEGI, no es una gráfica.",
  "https://www.datawrapper.de/docs/category/dot-plots": "Índice de la documentación de Datawrapper, sin una gráfica propia.",
  "https://ft-interactive.github.io/visual-vocabulary/": "Cartel general de tipos de gráfica, no una pieza.",
  "https://es.wikipedia.org/wiki/Curva_de_Lorenz": "Artículo de enciclopedia sobre la curva de Lorenz.",
};
