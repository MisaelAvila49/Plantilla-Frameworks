// formas/relojes.js
// ¿Cuánto tiempo hay servicio? Un reloj por unidad (municipio, zona, colonia)
// con dos anillos de escala FIJA, la misma en todos los relojes:
//   - anillo de afuera: la semana, en 7 partes iguales. Se llenan tantas como
//     días con servicio, desde arriba y en el sentido de las manecillas (3.5
//     días llenan tres partes y media). No dice QUÉ días.
//   - anillo de adentro: un día con servicio. La vuelta completa son 24 horas,
//     con una marca cada 6 horas, y se llena la parte de las horas con
//     servicio. No dice a qué hora.
//   - al centro, escrita, la cifra de horas a la semana.
// El servicio continuo (7 días, 24 horas, 168 horas a la semana) es el reloj
// completo y lo que falta para él queda en gris. Pequeños múltiplos en
// rejilla, ordenados de menos a más horas a la semana, con el nombre y una
// cifra escritos debajo de cada uno. La leyenda (leyendaRelojes) va UNA vez
// arriba, con un reloj de ejemplo rotulado.
// Globo por ANILLO (revisión del 8 de diciembre de 2026): el de afuera dice
// los días, el de adentro las horas al día y el centro las horas a la semana.
// Cada parte se marca con contorno al pasar el puntero. Con el teclado la
// ficha completa es una sola parada y abre el globo del centro.
// Técnica: forma propia del libro de inseguridad hídrica (capítulo de
// ciudades), a partir de la carátula de reloj de 24 horas.
// No: para tiempos que no son días y horas de una semana (el ángulo SÍ es
// tiempo aquí), para decir a qué hora o qué días (no lo codifica), ni con más
// de unas 80 unidades (la rejilla deja de leerse: agregar primero).
import * as d3 from "npm:d3";
import {html, svg} from "npm:htl";
import {P} from "../paleta.js";
import {entero, numero} from "../formato.js";
import {globoEn, mostrarGlobo, ocultarGlobo} from "../globo.js";
import {vacio} from "./comun.js";

const arco = d3.arc();
const SEMANA = 168;
export const cifraReloj = (x) => numero(x, x % 1 ? 1 : 0);
export const textoDiasHoras = (dias, horas) => `${cifraReloj(dias)} ${dias === 1 ? "día" : "días"}, ${cifraReloj(horas)} ${horas === 1 ? "hora" : "horas"}`;

// Un reloj. `d` es {dias, horas, semana}. Con `vivo`, cada anillo y el centro
// llevan su zona de globo (transparente, abarca el anillo completo, también
// lo gris) y su contorno al pasar.
function dibujarReloj({dias, horas, semana}, {lado, centro = true, vivo = false}) {
  const R = lado / 2 - 1;
  const afuera = {innerRadius: R * 0.8, outerRadius: R};
  const adentro = {innerRadius: R * 0.5, outerRadius: R * 0.68};
  const seg = (2 * Math.PI) / 7, pad = 0.05;
  const partes = d3.range(7).map((k) => {
    const a0 = k * seg + pad / 2, a1 = (k + 1) * seg - pad / 2;
    const lleno = Math.max(0, Math.min(1, (dias ?? 0) - k));
    return svg`<path d=${arco({...afuera, startAngle: a0, endAngle: a1})} fill=${P.sinDato} />${lleno > 0 ? svg`<path d=${arco({...afuera, startAngle: a0, endAngle: a0 + lleno * (a1 - a0)})} fill=${P.serie} />` : ""}`;
  });
  const fr = Math.max(0, Math.min(1, (horas ?? 0) / 24));
  const marcas = [0, 6, 12, 18].map((h) => {
    const a = (h / 24) * 2 * Math.PI;
    return svg`<line x1=${Math.sin(a) * (adentro.innerRadius - 1)} y1=${-Math.cos(a) * (adentro.innerRadius - 1)} x2=${Math.sin(a) * (adentro.outerRadius + 1)} y2=${-Math.cos(a) * (adentro.outerRadius + 1)} stroke=${P.fondo} stroke-width="1.6" />`;
  });
  const anillo = (r) => arco({...r, startAngle: 0, endAngle: 2 * Math.PI});
  // Zona de globo de un anillo: el anillo con 2 px de holgura a cada lado, para
  // que no haga falta atinarle al trazo; el contorno es el anillo exacto.
  const zona = (r, clase) => vivo ? svg`<g class=${`reloj-aro ${clase}`}>
    <path class="reloj-zona" d=${anillo({innerRadius: r.innerRadius - 2, outerRadius: r.outerRadius + 2})} fill="transparent" />
    <path class="reloj-borde" d=${anillo(r)} fill="none" stroke="none" stroke-width="1.6" pointer-events="none" />
  </g>` : "";
  const rc = adentro.innerRadius - 3;
  const cifra = centro && semana != null ? svg`<text y="1" text-anchor="middle" font-size=${Math.round(R * 0.36)} font-weight="700" fill=${P.tinta} pointer-events="none">${entero(semana)}</text>
    <text y=${Math.round(R * 0.3)} text-anchor="middle" font-size="10" fill=${P.tinta2} pointer-events="none">h/sem</text>` : "";
  return svg`<g transform=${`translate(${lado / 2},${lado / 2})`}>
    ${partes}
    <path d=${anillo(adentro)} fill=${P.sinDato} />
    ${fr > 0 ? svg`<path d=${arco({...adentro, startAngle: 0, endAngle: fr * 2 * Math.PI})} fill=${P.serie} />` : ""}
    ${marcas}
    ${zona(afuera, "reloj-aro-dias")}
    ${zona(adentro, "reloj-aro-horas")}
    ${vivo ? svg`<g class="reloj-aro reloj-aro-semana"><circle class="reloj-zona" r=${rc} fill="transparent" /><circle class="reloj-borde" r=${rc} fill="none" stroke="none" stroke-width="1.6" pointer-events="none" /></g>` : ""}
    ${cifra}
  </g>`;
}

// datos: una fila por unidad. dias(d) días a la semana con servicio (0 a 7),
// horas(d) horas en un día con servicio (0 a 24), semana(d) horas a la
// semana (por omisión días por horas; en un promedio de unidades conviene
// pasar el promedio de las horas a la semana, que no es el producto de los
// promedios). nombre(d) rótulo; texto(d) renglón bajo el nombre (por omisión
// «3 días, 8 horas»). lado: diámetro en px (por omisión 68 a 80 según el
// ancho). globos: {dias, horas, semana}, uno por anillo y el del centro; el
// dato que reciben es la fila. `orden`: false conserva el orden de los datos.
export function relojes(datos, {ancho, dias, horas, semana = null, nombre, texto = null, lado = null, orden = true, globos = {}, etiqueta = null}) {
  const filas = datos.filter((d) => dias(d) != null && horas(d) != null);
  if (!filas.length) return vacio();
  const L = lado ?? (ancho < 560 ? 68 : 80);
  const sem = semana ?? ((d) => dias(d) * horas(d));
  const ordenadas = orden ? d3.sort(filas, sem, dias, nombre) : filas;
  const renglon = texto ?? ((d) => textoDiasHoras(dias(d), horas(d)));
  return html`<div class="relojes" style=${`--reloj:${L}px`}>${ordenadas.map((d) => {
    const v = {dias: dias(d), horas: horas(d), semana: sem(d)};
    const dibujo = svg`<svg class="reloj-svg" width=${L} height=${L} viewBox=${`0 0 ${L} ${L}`} aria-hidden="true">${dibujarReloj(v, {lado: L, vivo: true})}</svg>`;
    for (const [clase, g] of [["dias", globos.dias], ["horas", globos.horas], ["semana", globos.semana]]) {
      const nodo = dibujo.querySelector(`.reloj-aro-${clase}`);
      if (g && nodo) globoEn(nodo, g, d);
    }
    const resumen = etiqueta ? etiqueta(d) : `${nombre(d)}: ${textoDiasHoras(v.dias, v.horas)} al día, ${entero(v.semana)} horas a la semana.`;
    const ficha = html`<div class="reloj" tabindex="0" role="img" aria-label=${resumen}>${dibujo}<p class="reloj-nombre">${nombre(d)}</p><p class="reloj-cifra">${renglon(d)}</p></div>`;
    // Con el teclado: una parada por ficha, con el globo del centro.
    if (globos.semana) {
      ficha.addEventListener("focus", () => {
        if (!ficha.matches(":focus-visible")) return;
        const r = dibujo.getBoundingClientRect();
        mostrarGlobo(globos.semana.html(d), r.left + r.width / 2, r.top + r.height / 2, ficha);
      });
      ficha.addEventListener("blur", ocultarGlobo);
    }
    return ficha;
  })}</div>`;
}

// Leyenda dibujada UNA vez arriba de los relojes: un reloj de ejemplo con sus
// partes rotuladas y el reloj del servicio continuo. `unidad`: qué hay en el
// reloj («agua», «luz»). `ejemplo`: {dias, horas}.
export function leyendaRelojes(ancho, {unidad = "agua", ejemplo = {dias: 3, horas: 8}} = {}) {
  const lado = ancho < 560 ? 96 : 116, L = lado + 52;
  const ej = {...ejemplo, semana: ejemplo.dias * ejemplo.horas};
  const R = lado / 2 - 1;
  // Rótulos de las marcas cada 6 horas, en el anillo de afuera, del lado de
  // cada marca (por fuera del anillo de adentro no caben).
  const rot = [[0, "0 h"], [6, "6 h"], [12, "12 h"], [18, "18 h"]].map(([h, t]) => {
    const a = (h / 24) * 2 * Math.PI, r = R + 13;
    return svg`<text x=${Math.sin(a) * r} y=${-Math.cos(a) * r + 4} text-anchor="middle" font-size="10.5" fill=${P.tinta2}>${t}</text>`;
  });
  const dibujoEjemplo = svg`<svg width=${L} height=${L} viewBox=${`${-26} ${-26} ${L} ${L}`} role="img" aria-label=${`Reloj de ejemplo: ${ej.dias} días a la semana con ${unidad} y ${ej.horas} horas cada día, ${ej.semana} horas a la semana. Las marcas del anillo de adentro van cada 6 horas.`} style="overflow:visible">
    ${dibujarReloj(ej, {lado})}<g transform=${`translate(${lado / 2},${lado / 2})`}>${rot}</g></svg>`;
  const ladoC = Math.round(lado * 0.62);
  const dibujoContinuo = svg`<svg width=${ladoC} height=${ladoC} viewBox=${`0 0 ${ladoC} ${ladoC}`} role="img" aria-label=${`Reloj completo: servicio continuo, 7 días y 24 horas, ${SEMANA} horas a la semana.`}>${dibujarReloj({dias: 7, horas: 24, semana: SEMANA}, {lado: ladoC})}</svg>`;
  return html`<div class="reloj-leyenda">
    <div class="reloj-leyenda-ejemplo">${dibujoEjemplo}
      <ul>
        <li><strong>Anillo de afuera:</strong> días a la semana con ${unidad}. Tiene 7 partes, una por día.</li>
        <li><strong>Anillo de adentro:</strong> horas de ${unidad} en un día con servicio. La vuelta completa son 24 horas.</li>
        <li><strong>Al centro:</strong> horas de ${unidad} a la semana. En el ejemplo, ${ej.dias} días por ${ej.horas} horas dan ${ej.semana}.</li>
      </ul>
    </div>
    <div class="reloj-leyenda-continuo">${dibujoContinuo}<p><strong>Reloj completo:</strong> servicio continuo, 7 días y 24 horas, ${SEMANA} horas a la semana.</p></div>
  </div>`;
}
