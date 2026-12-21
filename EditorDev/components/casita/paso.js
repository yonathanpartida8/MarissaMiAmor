/**
 * (Fase 123) EL PERFIL DE UN TRAMO DE CAMINO: ARRANCAR, IR A SU PASO Y FRENAR, EN UNA SOLA TRANSICIÓN.
 *
 * Antes (Fase 68 y la primera parte de la 123) arrancar y frenar eran tramos aparte (uno con curva de acelerar, otro
 * parejo y otro con curva de frenar) encadenados con relojes. Si el teléfono iba ocupado (cargando, compilando, con la
 * pantalla llena) el reloj llegaba tarde y el monito se quedaba parado un ratito entre tramo y tramo: un jaloncito.
 *
 * Ahora, donde el navegador sabe hacer curvas `linear()` de CSS, todo el tramo es UNA transición con la curva de verdad:
 * acelera parejo de cero a su paso en los primeros pasitos, sigue a su paso y frena parejo al final (la velocidad
 * nunca brinca: v = a·t al arrancar y al frenar, así los pies no se resbalan). La misma curva (los mismos puntos)
 * sirve para saber dónde va a medio tramo (los pies, la cámara, el 3D). Donde no hay `linear()`, se queda lo de antes.
 */

/** ¿El navegador entiende curvas `linear(...)` en las transiciones? (Chrome 113+, Safari 17.2+, Firefox 112+.) */
export const LINEAL = typeof CSS !== "undefined" && !!CSS.supports?.("transition-timing-function", "linear(0, 0.4 30%, 1)");

/** Cuánto camina acelerando al arrancar y cuánto frenando al llegar (en el mundo). */
export const ARRANQUE = 26, FRENADA = 56;

/**
 * El perfil de un tramo de largo `d` a velocidad `v` (por segundo), arrancando desde quieto (`arr`) y/o frenando al
 * final (`fre`). Devuelve la duración (s), la curva para CSS y los puntos [fracción de tiempo, fracción de camino].
 */
export function perfilPaso(d, v, arr, fre) {
  let La = arr ? ARRANQUE : 0, Lf = fre ? FRENADA : 0;
  // (Tramo cortito: los dos trechos se reparten el camino y sólo alcanza su paso en el pico.)
  if (La + Lf > d) { const k = d / (La + Lf); La *= k; Lf *= k; }
  const ta = (2 * La) / v, tc = Math.max(0, (d - La - Lf) / v), tf = (2 * Lf) / v, T = ta + tc + tf;
  const s = (t) => (t <= ta ? (ta ? La * (t / ta) ** 2 : 0) : t <= ta + tc ? La + v * (t - ta) : d - Lf * (1 - Math.min(1, (t - ta - tc) / tf)) ** 2);
  const ts = [0];
  const N = 8;
  if (ta) for (let i = 1; i <= N; i++) ts.push((ta * i) / N);
  if (tc) ts.push(ta + tc);
  if (tf) for (let i = 1; i <= N; i++) ts.push(ta + tc + (tf * i) / N);
  if (ts[ts.length - 1] < T) ts.push(T);
  const pts = ts.map((t) => [T ? t / T : 1, d ? s(t) / d : 1]);
  pts[pts.length - 1] = [1, 1];
  const css = "linear(" + pts.map(([f, q]) => `${q.toFixed(4)} ${(f * 100).toFixed(2)}%`).join(", ") + ")";
  return { T, css, pts };
}

/** Qué tanto del tramo lleva (0 a 1) a la fracción de tiempo `f`, con la misma curva que dibuja el navegador. */
export function qPaso(P, f) {
  f = Math.max(0, Math.min(1, f));
  const pts = P.curva;
  if (pts) {
    let i = 1;
    while (i < pts.length - 1 && pts[i][0] < f) i++;
    const [f0, q0] = pts[i - 1], [f1, q1] = pts[i];
    return f1 > f0 ? q0 + ((q1 - q0) * (f - f0)) / (f1 - f0) : q1;
  }
  return P.frena ? 1 - (1 - f) * (1 - f) : P.arranca ? f * f : f;
}
