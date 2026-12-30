/**
 * (Fase 127) LO QUE SE SUMA A CUALQUIER MOVIMIENTO (capas): lo que trae en la mano y cómo se siente.
 *
 *   · Con la escoba, el trapeador, la aspiradora, el plumero o la regadera camina CARGÁNDOLOS: el brazo se calcula para
 *     agarrar la herramienta de verdad (utiles3d.js) y ella va con su paso. Si hace un gesto, se la pasa a la otra mano.
 *   · Con algo chiquito (una taza, un ramo) lo lleva enfrente con el codo doblado, cuidando que no se caiga.
 *   · Cansado, camina encorvado y con los brazos colgando; triste, con la cabeza abajo; contento, suelta los brazos y
 *     mece los hombros; con frío, se abraza.
 * Cada combinación se calcula una vez por cuadro y se guarda (así los cuadros de en medio y los dibujos se repiten).
 */
import { COSAS_MANO } from "./catalogo/index.js";
import { cuarto, enCuarto } from "./cuartos.js";

const med = (v) => Math.round(v * 2) / 2;
/** Cómo se carga cada herramienta (s: 1 en la derecha del dibujo, -1 en la izquierda; v: cuánto va meciendo el brazo). */
const CARGA = {
  escoba: (s, v) => ({ util: "escoba", uX: 9 * s, uY: 2.5, uZ: 4 + v, tX: 7 * s, tY: 30, tZ: 3, [s > 0 ? "agD" : "agI"]: 0.58 }),
  rastrillo: (s, v) => ({ util: "rastrillo", uX: 9 * s, uY: 3, uZ: 4 + v, tX: 7 * s, tY: 32, tZ: 3, [s > 0 ? "agD" : "agI"]: 0.54 }),
  trapeador: (s, v) => ({ util: "trapeador", uX: 9 * s, uY: 2.5, uZ: 4 + v, tX: 7 * s, tY: 30, tZ: 3, [s > 0 ? "agD" : "agI"]: 0.58 }),
  aspiradora: (s, v) => ({ util: "aspiradora", uX: 5.5 * s, uY: 0, uZ: 7.5, tX: 6.6 * s, tY: 15.6, tZ: -0.5 + v * 0.4, [s > 0 ? "agD" : "agI"]: 1, boX: -5.5 * s, boZ: -9 }),
  plumero: (s, v) => ({ util: "plumero", ...(s > 0 ? { mDX: 6.4, mDY: 17, mDZ: 5 + v * 0.5 } : { zur: 1, mIX: -6.4, mIY: 17, mIZ: 5 + v * 0.5 }), dX: 0.25 * s, dY: 1, dZ: 0.45 }),
  regadera: (s, v) => ({ util: "regadera", ...(s > 0 ? { mDX: 7.6, mDY: 14, mDZ: 1.5 + v } : { zur: 1, mIX: -7.6, mIY: 14, mIZ: 1.5 + v }), uG: 0 }),
};
export const deCarga = (k) => k in CARGA;
/** En qué movimientos la lleva en la mano buena (en los demás está haciendo algo con esa mano: se la pasa a la otra). */
const LIBRE = /^(quieto|mira[DI]?|peso|pesoI|balanceo|platica|camina|corre|aterriza|panza|suspiro|apurado|gira|recoge)$/;

/** Qué capa le toca ahorita: "escoba|D|cansado" ("" si ninguna). */
export function capaDe(j, m, S, base, ahora) {
  const c = m.n.classList, anda = base === "camina" || base === "corre", quieto = LIBRE.test(base);
  const util = m.lleva && !c.contains("limpiando") ? (deCarga(m.lleva) ? m.lleva : COSAS_MANO[m.lleva] && quieto && base !== "recoge" ? "cosa" : "") : "";
  const emo = S.emo && ahora < S.emo.hasta ? S.emo.cara : "";
  let animo = "";
  if (anda || base === "quieto" || base === "gira") {
    if (c.contains("n-sueno")) animo = "cansado";
    else if (c.contains("contento") || emo === "feliz" || emo === "sonriente" || emo === "enamorado") animo = "contento";
    else if (emo === "triste" || c.contains("n-aburrido") || c.contains("n-hambre")) animo = "triste";
    else if (!util && anda && haceFrio(j, m)) animo = "frio";
  }
  return util || animo ? `${util}|${util && util !== "cosa" && !quieto ? "I" : "D"}|${animo}` : "";
}
/** Afuera, de noche o con lluvia: hace frío. */
export function haceFrio(j, m) { return !!cuarto(enCuarto(m.gx).c).afuera && (j.esNoche?.() || (j.climaActual?.() || "sol") !== "sol"); }
export function haceCalor(j, m) { const mu = j.mundo?.classList; return !!cuarto(enCuarto(m.gx).c).afuera && !j.esNoche?.() && !mu?.contains("tarde") && (j.climaActual?.() || "sol") === "sol"; }

/** El cuadro `fr` con su capa encima (guardado). */
export function conCapa(S, fr) {
  const k = S.capaK;
  if (!k || !fr || fr.capa) return fr;
  const G = (S.capas ||= new WeakMap()); let L = G.get(fr); if (!L) G.set(fr, (L = {}));
  return (L[k] ||= hacer(k, fr));
}
function hacer(k, fr) {
  const [util, mano, animo] = k.split("|"), s = mano === "D" ? 1 : -1, p = { ...fr.p }, lado = s > 0 ? "D" : "I", b = (x) => p["brazo" + x] ?? p.brazo ?? 0, co = (x) => p["codo" + x] ?? p.codo ?? 0;
  const mece = b(lado);   // (lo que iba meciendo ese brazo)
  if (animo === "cansado") { p.tronco = (p.tronco || 0) - 7; p.cabezaY = (p.cabezaY || 0) + 0.5; for (const x of ["I", "D"]) { p["brazo" + x] = med(b(x) * 0.45 + 5); p["codo" + x] = med(co(x) * 0.5); } p.ladeo = med((p.ladeo || 0) * 1.6); }
  else if (animo === "triste") { p.tronco = (p.tronco || 0) - 5; p.cabezaY = (p.cabezaY || 0) + 0.5; for (const x of ["I", "D"]) { p["brazo" + x] = med(b(x) * 0.6 + 3); p["codo" + x] = med(co(x) * 0.7); } }
  else if (animo === "contento") { p.tronco = (p.tronco || 0) + 2; for (const x of ["I", "D"]) p["brazo" + x] = med(b(x) * 1.25); p.ladeo = med((p.ladeo || 0) * 1.8); p.cabezaX = med((p.cabezaX || 0) + Math.max(-0.5, Math.min(0.5, (p.ladeo || 0) * 0.2))); }
  else if (animo === "frio") { p.tronco = (p.tronco || 0) - 5; p.cabezaY = (p.cabezaY || 0) + 0.5; Object.assign(p, { mDX: -2.4, mDY: 20.6, mDZ: 4, mIX: 2.4, mIY: 19, mIZ: 4.8 }); }
  if (fr.p.util) return { ...fr, p, capa: k };   // (está guardando la que traía)
  if (util === "cosa") { p.brazoD = med(18 + mece * 0.22); p.codoD = 76; p.juntaD = 3; }
  else if (util) Object.assign(p, CARGA[util](s, Math.max(-1.6, Math.min(1.6, mece * 0.05))));
  return { ...fr, p, capa: k };
}
