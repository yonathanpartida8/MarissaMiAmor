/**
 * (Fase 126) LA INERCIA DEL CUERPO: cómo se va de una pose a otra sin verse de robot (animador.js, y al sentarse, pararse
 * y acostarse en index.js).
 *
 *   · Nada se mueve parejo: los brazos se pasan tantito y regresan, el antebrazo llega después que el brazo, la cabeza se
 *     adelanta a voltear.
 *   · Lo que cuelga se queda atrás: el pelo, la melena y la falda se van para el lado contrario de a donde se mueve el
 *     cuerpo, según cuánto se movió, y al parar siguen de largo y se asientan.
 */
export const suaviza = (t) => t * t * (3 - 2 * t), sale = (t) => 1 + 2.1 * Math.pow(t - 1, 3) + 1.1 * Math.pow(t - 1, 2), lim = (v, a, b) => (v < a ? a : v > b ? b : v), med = (v) => Math.round(v * 2) / 2;
const TARDE = /^codo/, BRAZO = /^(brazo|junta)/, ANTES = /^cabezaGiro/, NUMS = new Set(["cabezaX", "cabezaY", "respira", "faldaX", "faldaZ", "faldaV"]);
/** Lo que se queda atrás al ir de una pose a otra: el pelo y la falda, en cuadritos (según cuánto se movió el cuerpo). */
export function arrastre(A, B, dAlza) {
  const lado = ((B.ladeo || 0) - (A.ladeo || 0)) * 0.16 + ((B.cabezaX || 0) - (A.cabezaX || 0)) * 0.9 + ((B.pelvis || 0) - (A.pelvis || 0)) * 0.03, frente = ((B.tronco || 0) - (A.tronco || 0)) * -0.05, sube = dAlza * 0.28 + ((A.rodilla || 0) - (B.rodilla || 0)) * 0.012;
  return { lado: lim(lado, -1.6, 1.6), frente: lim(frente, -1.2, 1.2), sube: lim(sube, -1.6, 1.6) };
}
export const conArrastre = (p, q, k) => ({ ...p, peloX: lim(Math.round(-q.lado * k), -2, 2), peloY: lim(Math.round(q.sube * k), -1, 1), melena: lim(Math.round(-q.lado * k * 1.5), -2, 2), faldaX: med(-q.lado * k * 1.1), faldaZ: med(q.frente * k), faldaV: med(Math.max(0, -q.sube) * k * 0.9) });
/** (Fase 129) El viento sopla hacia la derecha de la pantalla: el pelo, la melena y la falda se van con él. `n`: 0…3 (cuánto). */
export const conViento = (p, n, dir) => { const s = { izq: 1, der: 1 }[dir] ? 1 : 0, k = n / 2; return { ...p, peloX: lim((p.peloX || 0) + (n > 1 ? 1 : 0) + (s && n > 2 ? 1 : 0), -2, 2), melena: lim((p.melena || 0) + Math.ceil(k), -2, 2), faldaX: med((p.faldaX || 0) + k * 0.9), faldaV: med((p.faldaV || 0) + (n > 2 ? 0.5 : 0)) }; };
/** La pose a la fracción `u` del camino de A a B (con su adelanto y su retraso por hueso). */
export function entre(A, B, u, dAlza, vivo) {
  const o = {}, e = suaviza(u), b = vivo ? sale(u) : e, c = suaviza(lim(u * 1.18 - 0.18, 0, 1)), g = suaviza(lim(u * 1.3, 0, 1));
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[k] ?? 0, y = B[k] ?? 0; if (typeof x !== "number" || typeof y !== "number") { o[k] = y; continue; }
    const v = x + (y - x) * (TARDE.test(k) ? c : BRAZO.test(k) ? b : ANTES.test(k) ? g : e); o[k] = NUMS.has(k) ? Math.round(v * 4) / 4 : med(v);
  }
  return conArrastre(o, arrastre(A, B, dAlza), Math.sin(Math.PI * Math.min(1, u * 1.1)));
}
