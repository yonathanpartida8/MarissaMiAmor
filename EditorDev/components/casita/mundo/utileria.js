/**
 * (Fase 131) LA UTILERÍA: los modelos de cada juego (piedras, bosque, pueblo, interiores, costa) con su pintura, repartidos por el
 * mundo. Cada pieza trae su versión de cerca y la de lejos; lo que alumbra (focos, velas, pantallas) prende de noche.
 */
import { THREE, U, tela, malla, modelo, textura, Reparto } from "./base.js";
const JUEGOS = new Map();
/** Un juego de modelos con su material (se trae una sola vez). */
export function juego(n) {
  if (!JUEGOS.has(n)) JUEGOS.set(n, (async () => { const [g, t] = await Promise.all([modelo(n + ".glb"), textura(n + ".webp")]); return { g, t, info: g._info, mats: {} }; })());
  return JUEGOS.get(n);
}
export function olvidar() { for (const p of JUEGOS.values()) p.then((j) => { j.t.dispose(); for (const k in j.g) j.g[k]?.dispose?.(); }).catch(() => {}); JUEGOS.clear(); }
/** El material de un juego. dentro: cuánto lo tapa el techo (0 afuera, 1 cueva). musgo: verdecito arriba. */
export function matDe(j, { dentro = 0, musgo = 0, prende = 1, luz = [1, 0.72, 0.38], doble = true, suma = "", clave = "" } = {}) {
  const k = [dentro, musgo, prende, luz, doble, clave].join(); return (j.mats[k] ||= tela({ nombre: "utileria", mapa: j.t, alfa: 0.4, col: true, doble, uniforms: { uPrende: { value: prende } }, fpre: "uniform float uPrende;",
    falb: `
#ifdef PIXEL
 alb=escalona(alb);
#endif
 float bri=smoothstep(.45,.75,vC.r); ao=mix(.35,1.,vC.b); dentro=${dentro.toFixed(2)}; copa*=.9; emi=vec3(${luz.map((v) => v.toFixed(3)).join()})*bri*(.18+2.1*max(uNoche,${dentro > 0.3 ? ".8" : "0."}))*uPrende; ${musgo ? `float mu=smoothstep(.35,.8,N.y)*smoothstep(.3,.6,texture2D(uRuido,vP.xz*.21).r)*${musgo.toFixed(2)}; alb=mix(alb,vec3(.10,.15,.035)*(.6+dot(alb,vec3(.9))),mu);` : ""} ${suma}` }));
}
/** Un reparto de piezas de un juego: `pon` cuantas quieras y `listo`. */
export class Utiles {
  constructor(m, j, o = {}) { this.m = m; this.j = j; this.o = o; const T = {}, I = j.info; for (const k in I) { const a = I[k]; if (!j.g[k + "@0"]) continue; const w = Math.max(a[3] - a[0], a[5] - a[2]) / 2, h = a[4] - a[1], r = Math.max(w, h * 0.5), f = o.lejos || 1; T[k] = { geos: j.g[k + "@1"] ? [j.g[k + "@0"], j.g[k + "@1"]] : [j.g[k + "@0"]], lejos: j.g[k + "@1"] ? [o.cerca ? Math.max(o.cerca, r * 9) : Math.max(9, r * 10) * f, Math.max((o.cerca || 0) + 6, Math.min(620, Math.max(30, r * 58)) * f)] : [Math.min(620, Math.max(30, r * 58)) * f], radio: Math.hypot(w, w) + 0.1, alto: h, sombra: r > 0.14, info: a }; } this.R = new Reparto(m.E, o.mat || matDe(j, o), T, { ama: o.ama ?? 16, sombraHasta: 30 }); this.T = T; }
  mide(k) { return this.j.info[k]; }
  pon(k, x, y, z, g = 0, e = 1, M = null) { return this.R.pon(k, x, y, z, g, e, M); }
  /** Lo pone y además estorba (redondo si es chico, caja si es largo). */
  firme(k, x, y, z, g = 0, e = 1, { redondo = null, encoge = 0.92 } = {}) { const o = this.pon(k, x, y, z, g, e), a = this.j.info[k]; if (!o) { console.warn("sin modelo", k); return null; } const w = (a[3] - a[0]) * e * encoge, d = (a[5] - a[2]) * e * encoge, cx = ((a[3] + a[0]) / 2) * e, cz = ((a[5] + a[2]) / 2) * e, c = Math.cos(g), s = Math.sin(g), X = x + cx * c + cz * s, Z = z - cx * s + cz * c, y1 = y + a[4] * e; o.choca = redondo || (Math.abs(w - d) < 0.3 * Math.max(w, d) && Math.max(w, d) < 1.6) ? this.m.F.redondo(X, Z, typeof redondo === "number" ? redondo : Math.max(w, d) / 2, y - 1, y1) : this.m.F.caja(X, Z, g, w, d, y - 1, y1, { tapa: a[4] * e > 2.2 }); return o; }
  listo() { this.R.listo(); return this; }
  ver(cam, cal, f) { this.R.ver(cam, cal, f); }
  muestra(v) { if (this.R.visible !== v) { this.R.visible = v; this.R.ult.set(1e9, 0, 0); } }
}
/** Una banca a la medida de los monitos (el asiento a 47 cm). */
export function banca(m, u, x, y, z, g) { u.pon("banca", x, y, z, g, 1.2, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, g, 0)), new THREE.Vector3(1.25, 0.72, 1.1))); m.F.caja(x, z, g, 1.4, 0.5, y - 1, y + 0.6); }
/** Una pieza suelta (para lo que se mueve). */
export function pieza(j, k, o = {}) { const g = new THREE.Group(); const l = new THREE.LOD(); l.addLevel(malla(j.g[k + "@0"], matDe(j, o)), 0); if (j.g[k + "@1"]) l.addLevel(malla(j.g[k + "@1"], matDe(j, o)), 22); g.add(l); return g; }

/**
 * Con qué se choca en un modelo grande (una ruina, un galeón, un faro): se cuadricula lo que cruza entre `de` y `a` metros de alto y
 * cada tira de cuadritos se vuelve una pared. Así se puede entrar por donde de veras hay hueco.
 */
export function chocaMalla(m, geo, x, y, z, g = 0, e = 1, { de = 0.4, a = 1.5, paso = 0.4, tapa = true, mira = null } = {}) {
  const P = geo.attributes.position, I = geo.index.array, S = new Set(), t = paso / 2 / e; for (let i = 0; i < I.length; i += 3) { const V = [0, 1, 2].map((k) => [P.getX(I[i + k]), P.getY(I[i + k]), P.getZ(I[i + k])]), lo = Math.min(V[0][1], V[1][1], V[2][1]) * e, hi = Math.max(V[0][1], V[1][1], V[2][1]) * e; if (hi < de || lo > a) continue; const l = Math.max(Math.hypot(V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]), Math.hypot(V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]), Math.hypot(V[2][0] - V[1][0], V[2][1] - V[1][1], V[2][2] - V[1][2])), n = Math.min(60, Math.max(1, Math.ceil(l / t)));
    for (let j = 0; j <= n; j++) for (let k = 0; k <= n - j; k++) { const u = j / n, v = k / n, w = 1 - u - v, py = (V[0][1] * w + V[1][1] * u + V[2][1] * v) * e; if (py < de || py > a) continue; const px = (V[0][0] * w + V[1][0] * u + V[2][0] * v) * e, pz = (V[0][2] * w + V[1][2] * u + V[2][2] * v) * e; if (mira && !mira(px, py, pz)) continue; S.add(Math.floor(px / paso) + "," + Math.floor(pz / paso)); } }
  const F = new Map(); for (const k of S) { const [i, j] = k.split(",").map(Number); if (!F.has(j)) F.set(j, []); F.get(j).push(i); } const c = Math.cos(g), s = Math.sin(g), T = []; for (const [j, L] of F) { L.sort((p, q) => p - q); let a0 = L[0], b0 = L[0]; const mete = () => T.push([a0, b0, j, j]); for (let i = 1; i <= L.length; i++) { if (L[i] === b0 + 1) b0 = L[i]; else { mete(); a0 = b0 = L[i]; } } }
  // (Tiras iguales una tras otra se juntan en una sola caja.)
  T.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]); const R = []; for (const q of T) { const u = R[R.length - 1]; if (u && u[0] === q[0] && u[1] === q[1] && u[3] === q[2] - 1) u[3] = q[3]; else R.push([...q]); } for (const [a0, b0, j0, j1] of R) { const cx = ((a0 + b0 + 1) / 2) * paso, cz = ((j0 + j1 + 1) / 2) * paso; m.F.caja(x + cx * c + cz * s, z - cx * s + cz * c, g, (b0 - a0 + 1) * paso, (j1 - j0 + 1) * paso, y + de - 0.6, y + a + 0.6, { tapa }); } return R.length;
}
