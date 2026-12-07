// formas/rayos-circulo.js
// ¿Qué tan extendido está cada elemento y qué tan grande es, a la vez? Desde
// un centro común sale un rayo por elemento: su LARGO, medido de forma lineal
// desde un círculo interior fijo, es la medida 1 (anillos punteados rotulados
// de referencia); en la misma dirección, sobre un anillo exterior, un círculo
// cuya ÁREA es la medida 2. El nombre va afuera, en la dirección del rayo, con
// la cifra de la medida 1 debajo; la cifra de la medida 2 va dentro del
// círculo cuando cabe, y siempre en el globo y en la tabla.
// Técnica de «I laghi con area maggiore» (pág. 36 del escaneo del *Atlante
// geopolitico dell'acqua*: profundidad como largo de la línea y área del lago
// como círculo en el anillo) y de «I sistemi fluviali con portata maggiore»
// (pág. 28: la variante en semicírculo). Como en el atlas, los círculos van
// sobre el anillo exterior y no en la punta del rayo: en la punta se
// enciman cerca del centro, donde quedan los rayos cortos.
// El ÁNGULO NO MIDE NADA: solo reparte los elementos, ordenados de mayor a
// menor por la medida que se elija, en el sentido de las manecillas del reloj
// desde arriba (círculo) o de izquierda a derecha por abajo (semicírculo).
// Las dos escalas son FIJAS (dominio constante, nunca recalculado con el
// filtro) y lo que pasa del dominio se dibuja en el tope.
// Variantes: círculo completo para hasta ~30 elementos; semicírculo para 16
// o menos; en pantallas angostas (menos de 600 px) una versión en filas con
// las mismas escalas, sin rótulos encimados.
// Es una excepción a R75 (barras radiales), aprobada en REGLAS P8 con sus
// cinco condiciones: cifra escrita en cada marca grande, escala fija con
// anillos rotulados, largo lineal desde un radio interior fijo, orden por
// valor y sin animación continua.
// No: más de ~30 elementos (los rótulos se enciman: ranking o lollipop),
// comparar valores cercanos con precisión (la barra recta lo hace mejor), ni
// datos donde el ángulo pudiera leerse como algo (horas, meses, rumbos).
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {globoEn} from "../globo.js";
import {TIPO, vacio} from "./comun.js";

const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
const anchoTexto = (t, tam, peso = 400) => String(t).length * tam * (peso >= 600 ? 0.6 : 0.55);
const grados = (a) => (a * Math.PI) / 180;

// rayosCirculo(datos, {ancho, nombre, largo, area, orden, globo})
//   largo: {valor, dominio (el valor del rayo más largo posible), anillos
//           ([2000, 4000, …]), texto (v) => «15,537 localidades»,
//           textoAnillo (v) => «4,000», unidadAnillo «localidades»,
//           leyenda «Largo del rayo: …»}
//   area:  {valor, dominio, texto (v) => «1.6 millones» (cifra corta para
//           dentro del círculo, puede llevar «\n»), referencias ([1e5, …]),
//           textoReferencia (v) => «100 mil», leyenda «Área del círculo: …»}
//   orden: "largo" | "area" (de mayor a menor; reparte el ángulo)
//   textoOrden: frase de la leyenda («las localidades donde se habla»)
//   variante: "auto" | "circulo" | "semi" | "filas"
export function rayosCirculo(datos, {ancho, nombre, largo, area, orden = "largo", textoOrden = "", variante = "auto", globo: g = null, unidad = "elementos", uno = "un elemento"}) {
  if (!datos.length) return vacio();
  const clave = orden === "area" ? area.valor : largo.valor;
  const filas = [...datos].sort((a, b) => (clave(b) ?? -1) - (clave(a) ?? -1) || String(nombre(a)).localeCompare(String(nombre(b)), "es"));
  const n = filas.length;
  // Espacio de los rótulos: el más largo de nombre y cifra.
  const Lt = Math.max(...filas.map((d) => Math.max(anchoTexto(nombre(d), 12, 700), anchoTexto(largo.texto(largo.valor(d)), 10.5)))) + 6;
  let tipo = variante;
  if (tipo === "auto") tipo = ancho < 600 ? "filas" : n <= 16 ? "semi" : "circulo";
  const cmax = acotar(Math.min(ancho, 880) * 0.03, 11, 26);
  const radioCirculo = (v) => (v == null ? 0 : Math.max(1.6, cmax * Math.sqrt(Math.min(+v, area.dominio) / area.dominio)));

  // ------------------------------------------------------------ leyenda
  const ejemplo = svg`<svg width="150" height="44" viewBox="0 0 150 44" aria-hidden="true">
    <circle cx="6" cy="22" r="5" fill="none" stroke=${P.borde} stroke-width="1" />
    <line x1="11" x2="92" y1="22" y2="22" stroke=${P.tinta2} stroke-width="2.4" stroke-linecap="round" />
    <circle cx="92" cy="22" r="2.6" fill=${P.tinta2} />
    <line x1="95" x2="118" y1="22" y2="22" stroke=${P.regla} stroke-width="0.8" stroke-dasharray="1 3" />
    <circle cx="132" cy="22" r="12" fill=${P.tonoSuave} stroke=${P.tonoTexto} stroke-width="1" />
    <path d="M11,34V38H92V34" fill="none" stroke=${P.tinta3} stroke-width="0.8" />
  </svg>`;
  const refs = (area.referencias ?? []).filter((v) => v <= area.dominio);
  // Círculos de referencia en fila, al mismo tamaño que en la figura, con
  // su cifra debajo.
  const rRef = refs.map(radioCirculo), rTope = Math.max(0, ...rRef), altoRef = 2 * rTope + 18;
  const anchosRef = refs.map((v, i) => Math.max(2 * rRef[i], anchoTexto(area.textoReferencia(v), 11)) + 12);
  const xRef = anchosRef.map((_, i) => anchosRef.slice(0, i).reduce((a, b) => a + b, 0) + anchosRef[i] / 2);
  const anchoRef = anchosRef.reduce((a, b) => a + b, 0);
  const tamanos = refs.length ? svg`<svg width=${anchoRef} height=${altoRef} viewBox="0 0 ${anchoRef} ${altoRef}" role="img" aria-label=${`Círculos de referencia: ${refs.map(area.textoReferencia).join(", ")}`}>
    ${refs.map((v, i) => svg`<g><circle cx=${xRef[i]} cy=${2 * rTope + 1 - rRef[i]} r=${rRef[i]} fill=${P.tonoSuave} stroke=${P.tonoTexto} stroke-width="1" />
      <text x=${xRef[i]} y=${altoRef - 2} font-size="11" text-anchor="middle" fill=${P.tinta2}>${area.textoReferencia(v)}</text></g>`)}
  </svg>` : "";
  // Rótulos de anillos sin encimarse: posición centrada en el anillo,
  // acotada a [0, limite]; manda el anillo de afuera y se omite el que no
  // cabe junto al ya puesto a su derecha.
  const rotulosEje = (lista, pos, limite, tam = 10.5) => {
    const puestos = [];
    let izquierda = Infinity;
    for (const v of [...lista].reverse()) {
      const w = anchoTexto(largo.textoAnillo(v), tam);
      const x = acotar(pos(v), w / 2, limite - w / 2);
      if (x + w / 2 + 6 <= izquierda) { puestos.unshift({v, x, w}); izquierda = x - w / 2; }
    }
    return puestos;
  };

  const leyenda = html`<div class="rc-leyenda">
    <div>${ejemplo}<p>${largo.leyenda}</p></div>
    <div>${tamanos}<p>${area.leyenda}</p></div>
    <p>${tipo === "filas" ? html`<strong>Cada fila es ${uno}</strong>, ordenadas de mayor a menor por ${textoOrden}.` : html`<strong>El ángulo no mide nada</strong>: solo reparte, de mayor a menor por ${textoOrden}, ${tipo === "semi" ? "de izquierda a derecha" : "en el sentido de las manecillas del reloj desde arriba"}.`}</p>
  </div>`;

  const marca = (d, contenido, etiqueta) => {
    const nodo = svg`<g class="rc-marca marca-viva" tabindex="0">${contenido}</g>`;
    if (g) globoEn(nodo, g, d);
    else nodo.setAttribute("aria-label", etiqueta);
    return nodo;
  };
  // Cifra corta dentro del círculo, en uno o dos renglones, solo si cabe.
  const dentro = (x, y, r, v) => {
    const renglones = String(area.texto(v)).split("\n");
    const tam = 9.5;
    const cabe = r >= 10 && Math.max(...renglones.map((t) => anchoTexto(t, tam))) <= 2 * r - 4 && renglones.length * tam * 1.05 <= 2 * r - 4;
    if (!cabe) return "";
    const y0 = y - ((renglones.length - 1) * tam * 1.05) / 2 + tam * 0.36;
    return svg`<text x=${x} y=${y0} font-size=${tam} font-weight="600" text-anchor="middle" fill=${P.tinta} aria-hidden="true">${renglones.map((t, i) => svg`<tspan x=${x} dy=${i ? tam * 1.05 : 0}>${t}</tspan>`)}</text>`;
  };

  // --------------------------------------------------------- en filas
  if (tipo === "filas") {
    const W = ancho, colC = 2 * cmax + 4, colTexto = 78;
    const Wl = W - colC - colTexto - 8;
    const x = (v) => (Wl * Math.min(+v, largo.dominio)) / largo.dominio;
    const alto = Math.max(34, 2 * cmax + 8), arriba = 36;
    const H = arriba + n * alto + 4;
    const anillos = largo.anillos.filter((v) => v <= largo.dominio);
    const cuerpo = svg`<svg class="rc-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`${n} ${unidad}, en filas: el largo de la línea son ${largo.nombre ?? largo.unidadAnillo} y el círculo, ${area.nombre ?? "la segunda medida"}.`} style="font-family:var(--sans-serif)">
      <g aria-hidden="true">
        <text x="0" y="11" font-size="10.5" font-weight="600" fill=${P.tinta2}>${largo.unidadAnillo.charAt(0).toUpperCase() + largo.unidadAnillo.slice(1)}</text>
        ${anillos.map((v) => svg`<line x1=${x(v)} x2=${x(v)} y1=${arriba - 4} y2=${H - 2} stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />`)}
        ${rotulosEje(anillos, x, Wl).map(({v, x: xr}) => svg`<text x=${xr} y=${arriba - 8} font-size="10.5" text-anchor="middle" fill=${P.tinta2}>${largo.textoAnillo(v)}</text>`)}
      </g>
      ${filas.map((d, i) => {
        const y = arriba + i * alto, vL = largo.valor(d), vA = area.valor(d), r = radioCirculo(vA), cyc = y + alto / 2 + 3;
        const xl = vL == null ? 0 : Math.max(2, x(vL));
        return marca(d, svg`
          <rect x="0" y=${y} width=${W} height=${alto} fill=${P.fondo} fill-opacity="0" />
          <text class="rc-nombre" x="0" y=${y + 12} font-size="12" font-weight="700" fill=${P.tinta}>${nombre(d)}</text>
          <text x=${Wl} y=${y + 12} font-size="10.5" text-anchor="end" fill=${P.tinta2}>${vL == null ? "Sin dato" : largo.texto(vL)}</text>
          <line class="rc-rayo" x1="0" x2=${xl} y1=${y + 21} y2=${y + 21} stroke=${P.tinta2} stroke-width="2.4" stroke-linecap="round" />
          <line x1=${xl + 4} x2=${Wl + 6 + cmax - r} y1=${y + 21} y2=${y + 21} stroke=${P.regla} stroke-width="0.7" stroke-dasharray="1 3" />
          <circle class="rc-circulo" cx=${Wl + 6 + cmax} cy=${cyc - 3} r=${r} fill=${P.tonoSuave} stroke=${P.tonoTexto} stroke-width="1" />
          <text x=${Wl + colC + 8} y=${cyc + 1} font-size="10.5" fill=${P.tinta2}>${vA == null ? "Sin dato" : String(area.texto(vA)).replace("\n", " ")}</text>`, nombre(d));
      })}
    </svg>`;
    const nodo = html`<div class="forma rayos-circulo">${leyenda}${cuerpo}</div>`;
    nodo.filas = filas;
    nodo.variante = tipo;
    return nodo;
  }

  // ----------------------------------------------- círculo o semicírculo
  const semi = tipo === "semi";
  const S = Math.min(ancho, semi ? 920 : 860);
  const anilloTexto = 16;
  let Rc = S / 2 - Lt - cmax - 8;
  if (semi) Rc = Math.min(Rc, 360);
  if (Rc < 110) return rayosCirculo(datos, {ancho, nombre, largo, area, orden, textoOrden, variante: "filas", globo: g, unidad, uno});
  const Rmax = Rc - cmax - 10, r0 = Math.max(14, Rmax * 0.1);
  const radio = (v) => r0 + ((Rmax - r0) * Math.min(+v, largo.dominio)) / largo.dominio;
  const W = S, cx = S / 2;
  const cy = semi ? anilloTexto + 6 : S / 2;
  const H = semi ? cy + Rc + cmax + Lt + 8 : S;
  // Ángulo de cada elemento: solo reparte (en grados, con y hacia abajo).
  const angulo = (i) => (semi ? 180 - ((i + 0.5) * 180) / n : -90 + ((i + 0.5) * 360) / n);
  const anillos = largo.anillos.filter((v) => v <= largo.dominio);
  const arco = (r) => (semi ? `M${cx - r},${cy}A${r},${r} 0 0 0 ${cx + r},${cy}` : `M${cx - r},${cy}A${r},${r} 0 1 1 ${cx + r},${cy}A${r},${r} 0 1 1 ${cx - r},${cy}`);
  // Rótulos de los anillos: en el semicírculo, sobre la línea de arriba a
  // la derecha del centro; en el círculo, sobre el eje vertical, a la
  // izquierda (ahí quedan los rayos más cortos).
  const rotulosAnillo = semi
    ? rotulosEje(anillos, (v) => cx + radio(v), W).map(({v, x, w}, k, a) => svg`<text x=${x} y=${cy - 5} font-size="10.5" text-anchor="middle" fill=${P.tinta2}>${largo.textoAnillo(v)}</text>
      ${k === a.length - 1 ? svg`<text x=${x + w / 2 + 4} y=${cy - 5} font-size="10.5" fill=${P.tinta2}>${largo.unidadAnillo}</text>` : ""}`)
    : anillos.map((v) => svg`<text x=${cx - 4} y=${cy - radio(v) - 3} font-size="10.5" text-anchor="end" fill=${P.tinta2} stroke=${P.fondo} stroke-width="3" paint-order="stroke" stroke-linejoin="round">${largo.textoAnillo(v)}</text>`);

  const marcas = filas.map((d, i) => {
    const a = grados(angulo(i)), c = Math.cos(a), s = Math.sin(a);
    const vL = largo.valor(d), vA = area.valor(d);
    const rL = vL == null ? r0 : radio(vL), rc = radioCirculo(vA);
    const px = (r) => cx + c * r, py = (r) => cy + s * r;
    // Rótulo radial: del lado derecho se lee hacia afuera; del izquierdo se
    // voltea para no quedar de cabeza.
    const derecha = c >= -1e-6;
    const giro = (derecha ? angulo(i) : angulo(i) + 180);
    const Rl = Rc + Math.max(rc, 3) + 5;
    const rotulo = svg`<text transform=${`translate(${px(Rl)},${py(Rl)}) rotate(${giro})`} text-anchor=${derecha ? "start" : "end"} fill=${P.tinta}>
      <tspan class="rc-nombre" x="0" dy="-0.15em" font-size="12" font-weight="700">${nombre(d)}</tspan>
      <tspan x="0" dy="1.15em" font-size="10.5" fill=${P.tinta2}>${vL == null ? "Sin dato" : largo.texto(vL)}</tspan>
    </text>`;
    return marca(d, svg`
      <line x1=${px(r0)} y1=${py(r0)} x2=${px(Rc + rc + 4)} y2=${py(Rc + rc + 4)} stroke=${P.fondo} stroke-opacity="0" stroke-width="14" pointer-events="stroke" />
      <line x1=${px(rL + 4)} y1=${py(rL + 4)} x2=${px(Rc - rc - 2)} y2=${py(Rc - rc - 2)} stroke=${P.regla} stroke-width="0.7" stroke-dasharray="1 3" />
      <line class="rc-rayo" x1=${px(r0)} y1=${py(r0)} x2=${px(rL)} y2=${py(rL)} stroke=${P.tinta2} stroke-width="2.4" stroke-linecap="round" />
      <circle cx=${px(rL)} cy=${py(rL)} r="2.6" fill=${P.tinta2} />
      <circle class="rc-circulo" cx=${px(Rc)} cy=${py(Rc)} r=${rc} fill=${P.tonoSuave} stroke=${P.tonoTexto} stroke-width="1" />
      ${vA == null ? "" : dentro(px(Rc), py(Rc), rc, vA)}
      ${rotulo}`, nombre(d));
  });
  const cuerpo = svg`<svg class="rc-svg" width=${W} height=${H} viewBox="0 0 ${W} ${H}" role="group" aria-label=${`${n} ${unidad} en ${semi ? "semicírculo" : "círculo"}: el largo de cada rayo son ${largo.nombre ?? largo.unidadAnillo} y el área de cada círculo, ${area.nombre ?? "la segunda medida"}. El ángulo solo reparte.`} style="font-family:var(--sans-serif)">
    <g aria-hidden="true">
      ${semi ? svg`<line x1=${cx - Rmax - 6} x2=${cx + Rmax + 6} y1=${cy} y2=${cy} stroke=${P.bordeFuerte} stroke-width="0.7" />` : ""}
      ${anillos.map((v) => svg`<path d=${arco(radio(v))} fill="none" stroke=${P.bordeFuerte} stroke-width="0.7" stroke-dasharray="2 3" />`)}
      <path d=${arco(r0)} fill="none" stroke=${P.borde} stroke-width="1" />
      ${rotulosAnillo}
    </g>
    ${marcas}
  </svg>`;
  const nodo = html`<div class="forma rayos-circulo">${leyenda}${cuerpo}</div>`;
  nodo.filas = filas;
  nodo.variante = tipo;
  return nodo;
}
