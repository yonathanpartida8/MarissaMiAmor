/**
 * (Fase 126) EL SOL Y EL CIELO DE LA CASITA, HORA POR HORA.
 *
 * Antes había tres luces fijas (día, tarde y noche). Ahora la luz cambia todo el día como la de verdad: al amanecer
 * entra bajita y rosada por un lado, a mediodía cae alta y casi blanca, en la tarde se acuesta dorada hacia el otro lado,
 * al ponerse se vuelve naranja rojiza y de noche queda la luna azulita. Entre una hora y otra se mezcla poquito a poco.
 * El clima la cambia: con nubes baja el sol, se enfría el color y casi no hay sombras marcadas.
 *
 * Es una sola tabla para las dos vistas: `luzDe()` la usan el cuarto en 3D (motor3d.js) y el horno de luz de la vista
 * normal (horno.js); `luzPlana()`, los muebles y los monitos de la vista normal (luz2d.js).
 *
 *   cielo / suelo   la claridad que llega de arriba y de abajo      rebote   lo que rebota del piso
 *   sol             color y fuerza del sol (o la luna)              claro    lo que entra de cielo por la ventana
 *   baja / ladea    qué tanto cae y hacia dónde se acuesta          rayos    qué tanto se ve el haz en el aire
 */
const K = [
  // Noche cerrada (la luna, alta).
  { h: 0, cielo: [0.25, 0.24, 0.41], suelo: [0.17, 0.14, 0.26], rebote: [0.03, 0.02, 0.035], sol: [0.24, 0.32, 0.58], claro: [0.09, 0.12, 0.24], baja: 0.95, ladea: -0.1, rayos: 0.24, oclusion: 1.7, sube: [0.12, 0.04, 0.3], gana: [1.03, 0.99, 0.99], saturacion: 1.13, contraste: 0.1, resplandor: 1.15, exposicion: 1.14, p: { relleno: [0.8, 0.78, 0.9], sol: [0.17, 0.2, 0.32], alto: -0.6, brillo: 0.4, fuerza: 1 } },
  { h: 6.7, cielo: [0.27, 0.25, 0.42], suelo: [0.19, 0.15, 0.27], rebote: [0.035, 0.022, 0.035], sol: [0.24, 0.3, 0.55], claro: [0.12, 0.13, 0.24], baja: 0.7, ladea: 0.3, rayos: 0.22, oclusion: 1.7, sube: [0.14, 0.04, 0.28], gana: [1.03, 0.99, 0.99], saturacion: 1.13, contraste: 0.1, resplandor: 1.12, exposicion: 1.14, p: { relleno: [0.8, 0.77, 0.9], sol: [0.2, 0.2, 0.3], alto: -0.5, brillo: 0.4, fuerza: 1 } },
  // El amanecer: rosita y durazno, bajito, desde el otro lado que la tarde.
  { h: 7.1, cielo: [0.66, 0.56, 0.66], suelo: [0.5, 0.41, 0.52], rebote: [0.16, 0.09, 0.075], sol: [1.55, 0.86, 0.56], claro: [0.46, 0.34, 0.32], baja: 0.46, ladea: -0.5, rayos: 0.36, oclusion: 1.6, sube: [0.24, 0.05, 0.26], gana: [1.05, 0.985, 0.95], saturacion: 1.1, contraste: 0.1, resplandor: 1, exposicion: 1.05, p: { relleno: [0.74, 0.67, 0.82], sol: [0.66, 0.44, 0.3], alto: -0.36, brillo: 0.55, fuerza: 0.95 } },
  { h: 9, cielo: [0.75, 0.735, 0.81], suelo: [0.6, 0.55, 0.61], rebote: [0.2, 0.14, 0.1], sol: [1.95, 1.42, 0.86], claro: [0.56, 0.5, 0.44], baja: 0.6, ladea: -0.4, rayos: 0.34, oclusion: 1.75, sube: [0.14, 0.03, 0.14], gana: [1.03, 1, 0.965], saturacion: 1.1, contraste: 0.17, resplandor: 0.95, exposicion: 1.01, p: { relleno: [0.77, 0.74, 0.84], sol: [0.54, 0.46, 0.34], alto: -0.5, brillo: 0.55, fuerza: 0.94 } },
  // Mediodía: alta, clara y parejita.
  { h: 12, cielo: [0.79, 0.78, 0.84], suelo: [0.65, 0.6, 0.65], rebote: [0.19, 0.135, 0.1], sol: [1.85, 1.5, 1.02], claro: [0.54, 0.5, 0.45], baja: 0.7, ladea: 0.2, rayos: 0.28, oclusion: 1.75, sube: [0.1, 0.02, 0.12], gana: [1.02, 1.0, 0.975], saturacion: 1.1, contraste: 0.18, resplandor: 0.88, exposicion: 1.0, p: { relleno: [0.78, 0.76, 0.84], sol: [0.46, 0.43, 0.35], alto: -0.62, brillo: 0.5, fuerza: 0.92 } },
  { h: 15.5, cielo: [0.76, 0.72, 0.78], suelo: [0.61, 0.55, 0.6], rebote: [0.21, 0.14, 0.095], sol: [2.0, 1.4, 0.8], claro: [0.55, 0.47, 0.4], baja: 0.68, ladea: 0.3, rayos: 0.33, oclusion: 1.75, sube: [0.14, 0.03, 0.14], gana: [1.03, 1, 0.96], saturacion: 1.1, contraste: 0.17, resplandor: 0.96, exposicion: 1.02, p: { relleno: [0.77, 0.73, 0.83], sol: [0.56, 0.45, 0.32], alto: -0.54, brillo: 0.54, fuerza: 0.94 } },
  // La hora dorada (la sombra queda lilita: así cada pared conserva su color y sólo se dora donde le pega el sol).
  { h: 18.5, cielo: [0.68, 0.6, 0.71], suelo: [0.54, 0.455, 0.54], rebote: [0.2, 0.11, 0.07], sol: [1.9, 1.02, 0.48], claro: [0.48, 0.34, 0.26], baja: 0.56, ladea: 0.36, rayos: 0.34, oclusion: 1.6, sube: [0.26, 0.05, 0.22], gana: [1.04, 0.99, 0.955], saturacion: 1.1, contraste: 0.1, resplandor: 1, exposicion: 1.06, p: { relleno: [0.72, 0.64, 0.8], sol: [0.78, 0.5, 0.25], alto: -0.4, brillo: 0.6, fuerza: 0.95 } },
  // Ya casi se mete: naranja rojiza y larga.
  { h: 19.75, cielo: [0.52, 0.42, 0.55], suelo: [0.4, 0.3, 0.43], rebote: [0.16, 0.075, 0.065], sol: [1.55, 0.6, 0.34], claro: [0.36, 0.21, 0.22], baja: 0.4, ladea: 0.52, rayos: 0.36, oclusion: 1.65, sube: [0.24, 0.05, 0.28], gana: [1.06, 0.98, 0.94], saturacion: 1.12, contraste: 0.1, resplandor: 1.08, exposicion: 1.08, p: { relleno: [0.73, 0.64, 0.83], sol: [0.7, 0.38, 0.24], alto: -0.32, brillo: 0.55, fuerza: 0.97 } },
  { h: 20.1, cielo: [0.28, 0.26, 0.43], suelo: [0.19, 0.15, 0.28], rebote: [0.035, 0.022, 0.036], sol: [0.26, 0.31, 0.56], claro: [0.11, 0.12, 0.24], baja: 0.62, ladea: -0.36, rayos: 0.22, oclusion: 1.7, sube: [0.14, 0.04, 0.3], gana: [1.03, 0.99, 0.99], saturacion: 1.13, contraste: 0.1, resplandor: 1.13, exposicion: 1.14, p: { relleno: [0.8, 0.77, 0.9], sol: [0.19, 0.2, 0.31], alto: -0.52, brillo: 0.4, fuerza: 1 } },
];
K.push({ ...K[0], h: 24 });
const mez = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : typeof a === "number" ? a + (b - a) * t : Object.fromEntries(Object.keys(a).map((k) => [k, mez(a[k], b[k], t)])));
const por = (a, k) => a.map((v) => v * k);

/** La hora del sol en cuartos de hora (con «día», «tarde» y «noche» elegidos, una hora bonita fija de cada una). */
export function horaSol(j) {
  const modo = j?.casa?.cuartos?.jardin?.hora || "real";
  if (j?._horaPrueba != null) return j._horaPrueba;
  if (modo === "dia") return 10;
  if (modo === "tarde") return 18.5;
  if (modo === "noche") return 22;
  const d = new Date();
  return Math.round((d.getHours() + d.getMinutes() / 60) * 4) / 4;
}
/** Qué tan nublado: 0 (sol) … 1 (tormentota). */
export const nubes = (clima) => ({ sol: 0, lluvia: 0.5, tormenta: 0.8, extra: 1 }[clima] || 0);

const HECHAS = new Map();
/** Toda la luz de esa hora y ese clima (`apagado`: el cuarto con su luz apagada). No la cambies: se comparte. */
export function luzDe(hora, ll = 0, apagado = false) {
  const clave = hora + "|" + ll + "|" + (apagado ? 1 : 0), ya = HECHAS.get(clave);
  if (ya) return ya;
  const h = ((hora % 24) + 24) % 24; let i = 0; while (i < K.length - 2 && K[i + 1].h <= h) i++;
  const A = K[i], B = K[i + 1], t = (h - A.h) / (B.h - A.h), H = mez(A, B, t);
  const noche = h >= 20 || h < 7; H.noche = noche; H.tarde = !noche && h >= 18; H.hora = h;
  // (El calor de la luz, en grados Kelvin aproximados: sólo para saber cómo va.)
  H.tonoDom = noche ? " hue-rotate(-14deg) saturate(1.12)" : h >= 17.5 || h < 8 ? " hue-rotate(-6deg) saturate(1.06)" : "";
  if (ll) {
    H.sol = por(H.sol, 1 - Math.min(0.92, ll * 1.3)); H.cielo = mez(H.cielo, por([0.62, 0.68, 0.8], noche ? 0.24 : 1), ll * 0.6); H.claro = por(H.claro, 1 - ll * 0.4); H.rayos *= 1 - Math.min(0.9, ll);
    const g = noche ? 0 : Math.min(1, ll * 1.6), gris = { relleno: [0.84, 0.86, 0.94], sol: [0.2, 0.21, 0.24], alto: -0.8, brillo: 0.3, fuerza: 0.85 };
    H.p = mez(H.p, gris, g);
  }
  if (apagado && !noche) { H.cielo = por(H.cielo, 0.66); H.suelo = por(H.suelo, 0.6); }
  if (apagado && noche) { H.cielo = por(H.cielo, 0.7); H.suelo = por(H.suelo, 0.7); }
  if (HECHAS.size > 60) HECHAS.clear();
  HECHAS.set(clave, H);
  return H;
}
/** La de los muebles y monitos de la vista normal (luz2d.js). */
export const luzPlana = (hora, ll = 0) => luzDe(hora, ll).p;
