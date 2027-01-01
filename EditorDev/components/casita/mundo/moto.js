/**
 * (Fase 134) LA MOTO Y QUIEN LA MANEJA: que coincidan. El modelo de la moto se separa en sus piezas (rueda de adelante, rueda de atrás y
 * todo lo que voltea con el manubrio), así las llantas ruedan y la horquilla dobla de verdad. Y quien va montado se acomoda a ESA moto:
 * la cadera en el asiento, las manos en los puños (aunque el manubrio gire), los pies en los posapiés, el cuerpo inclinado lo mismo que
 * la moto, echado para adelante si va recio y con un pie en el piso cuando está parada.
 * Las medidas son del modelo (metros, z hacia adelante, y desde el piso).
 */
import { lim, hacia, THREE } from "./base.js";
import { sueloDe, resolver } from "../utiles3d.js";
import { huesosEn } from "../monito3d.js";
import { TEXEL } from "./siempre.js";

export const EJE = { a: [0.315, 0.69], t: [0.315, -0.68] }, PUNO = [0.3, 1.04, 0.27], ASIENTO = [0.83, -0.13], POSA = [0.2, 0.33, 0.0], TIJA = [1.0, 0.37];
const CINCH = [0, 0.685, -0.32], LC = Math.hypot(CINCH[1], CINCH[2]), AX = CINCH.map((v) => v / LC), PI = Math.PI;
/** Cada vértice, de qué pieza es: 0 cuadro y motor · 1 rueda de adelante · 2 rueda de atrás · 3 manubrio, horquilla y faro. */
export function piezas(g) {
  if (g.attributes.pza) return g; const P = g.attributes.position, n = P.count, I = g.index?.array, W = new Map(), id = new Int32Array(n), pa = [], f = (a) => { while (pa[a] !== a) a = pa[a] = pa[pa[a]]; return a; };
  for (let i = 0; i < n; i++) { const k = Math.round(P.getX(i) * 400) + "," + Math.round(P.getY(i) * 400) + "," + Math.round(P.getZ(i) * 400); let w = W.get(k); if (w == null) { W.set(k, (w = pa.length)); pa.push(w); } id[i] = w; }
  const m = I ? I.length : n; for (let t = 0; t < m; t += 3) { const a = f(id[I ? I[t] : t]), b = f(id[I ? I[t + 1] : t + 1]), c = f(id[I ? I[t + 2] : t + 2]); pa[b] = a; pa[f(c)] = f(a); }
  const B = new Map(); for (let i = 0; i < n; i++) { const r = f(id[i]); let b = B.get(r); if (!b) B.set(r, (b = [9, 9, 9, -9, -9, -9])); for (let k = 0; k < 3; k++) { const v = k ? (k === 1 ? P.getY(i) : P.getZ(i)) : P.getX(i); if (v < b[k]) b[k] = v; if (v > b[k + 3]) b[k + 3] = v; } }
  const que = (b) => { const y = (b[1] + b[4]) / 2, z = (b[2] + b[5]) / 2; for (const [q, e] of [[1, EJE.a], [2, EJE.t]]) if (Math.hypot(y - e[0], z - e[1]) < 0.045 && b[4] - b[1] > 0.1 && b[4] - b[1] < 0.66 && b[3] - b[0] < 0.2) return q; return b[2] > 0.27 && (b[4] > 0.9 || b[2] > 0.36) ? 3 : 0; };
  const A = new Float32Array(n); for (let i = 0; i < n; i++) A[i] = 0; const Q = new Map(); for (const [r, b] of B) Q.set(r, que(b)); for (let i = 0; i < n; i++) A[i] = Q.get(f(id[i])); g.setAttribute("pza", new THREE.BufferAttribute(A, 1)); return g;
}
/** El pedacito de programa que las mueve. uMoto = (lo rodado, lo que dobla). */
export const VPRE = "attribute float pza; uniform vec2 uMoto;";
export const VLOC = /* glsl */`{ if(pza>.5&&pza<2.5){ vec2 c=pza<1.5?vec2(${EJE.a}):vec2(${EJE.t}); float s=sin(uMoto.x), k=cos(uMoto.x); vec2 q=p.yz-c; p.yz=c+vec2(q.x*k-q.y*s,q.x*s+q.y*k); n.yz=vec2(n.y*k-n.z*s,n.y*s+n.z*k); }
 if(pza>.5&&(pza<1.5||pza>2.5)){ vec3 a=vec3(${AX.map((v) => v.toFixed(4))}), o=vec3(0.,${TIJA[0].toFixed(2)},${TIJA[1]}), q=p-o; float s=sin(uMoto.y), k=cos(uMoto.y); p=o+q*k+cross(a,q)*s+a*dot(a,q)*(1.-k); n=n*k+cross(a,n)*s+a*dot(a,n)*(1.-k); } }`;

const HECHAS = new WeakMap(), gr = (r) => (r * 180) / PI, _v = new THREE.Vector3(), _e = new THREE.Euler();
/** Muslo y rodilla (grados) para que el pie quede a `b` cuadritos hacia abajo y `z` hacia adelante de la cadera. */
function pierna(M, b, z) { const A = M.rodilla - M.cadera, B = M.pie - M.rodilla, d = lim(Math.hypot(b, z), Math.abs(A - B) + 0.3, A + B - 0.05), r = Math.acos(lim((A * A + B * B - d * d) / (2 * A * B), -1, 1)), h = Math.acos(lim((A * A + d * d - B * B) / (2 * A * d), -1, 1)); return [gr(Math.atan2(z, b) + h), 180 - gr(r)]; }
/**
 * Acomoda a `mo` en la moto `c` (esc: a qué tamaño se ve la moto). Se llama en cada cuadro: sus poses cambian de a poquito y quedan
 * guardadas, así que no cuesta repetirlas.
 */
export function monta(mo, c, esc, dt = 0.016, e = {}) {
  const M = mo.M, u = (TEXEL.q * 2) / esc, J = (c.jn ||= { v: 0, pie: 1, di: 0, ro: 0 }), v = Math.abs(c.vl ?? c.v ?? 0); J.v = hacia(J.v, lim(v / 22), 2.2, dt); J.pie = hacia(J.pie, v < 1.1 && !e.aire ? 1 : 0, 8, dt); J.di = hacia(J.di, (c.di || 0) * lim(1.3 - v / 30, 0.5, 1), 12, dt); J.ro = (c.lad || 0) + (c.rol || 0) * 0;
  const pq = (x, k) => Math.round(x / k) * k, di = pq(J.di, 0.11), ro = pq(-J.ro, 0.09), ve = pq(J.v, 0.25), pie = J.pie > 0.5;
  // Las manos, en los puños (ya girados con el manubrio).
  const s = Math.sin(di), k = Math.cos(di), h0 = ASIENTO[0], z0 = ASIENTO[1] - ve * 0.05, puno = (l) => { const x = PUNO[0] * l, z = PUNO[2] - TIJA[1]; return [(x * k + z * s) / u, (PUNO[1] - h0) / u, (TIJA[1] + z * k - x * s - z0) / u]; };
  // Los pies, en los posapiés; parada, el izquierdo al piso. En las curvas se abre la rodilla de adentro.
  const b = (h0 - POSA[1]) / u, [mu, ro1] = pierna(M, b - 0.8, (POSA[2] - z0) / u), ab = 17, p = { muslo: mu, rodilla: ro1, musloD: mu, rodillaD: ro1, tobillo: -4, abre: ab, abreD: ab + (ro < -0.15 ? 16 : 0), abreI: ab + (ro > 0.15 ? 16 : 0), tronco: -10 - 17 * ve, brazo: 30, codo: 30, junta: 6, cabezaY: 0.3 + 0.9 * ve, rodar: gr(ro), ladeo: 0, cabezaGiro: -pq(gr(di) * 0.9, 15) };
  if (pie) { const [m2, r2] = pierna(M, Math.min((h0 + 0.02) / u, M.pie - M.cadera - 0.3), 1.6); p.muslo = m2 + 12; p.rodilla = r2 + 8; p.abreI = 62; p.tronco = -5; }
  const su = sueloDe(M, huesosEn(M, { ...p, rodar: 0 })) - M.cadera; for (const [L, l] of [["D", 1], ["I", -1]]) { const q = puno(l); p["m" + L + "X"] = pq(q[0], 0.2); p["m" + L + "Y"] = pq(q[1] + su, 0.2); p["m" + L + "Z"] = pq(q[2], 0.2); }
  if (e.toca) { p.mIX = -2; p.mIY = su + 8; p.mIZ = 5; }
  // Los brazos se resuelven sin la inclinación (todo el cuerpo se ladea junto con la moto) y se guardan: es la misma postura cada vez.
  let C = HECHAS.get(M); if (!C) HECHAS.set(M, (C = new Map())); const cl = [di, ve, pie ? 1 : 0, ro < -0.15 ? 1 : ro > 0.15 ? 2 : 0, e.toca ? 1 : 0].join(); let q = C.get(cl); if (!q) { if (C.size > 160) C.clear(); q = resolver(M, { ...p, rodar: 0 }, huesosEn); for (const k of ["mDX", "mDY", "mDZ", "mIX", "mIY", "mIZ", "suelo0"]) delete q[k]; C.set(cl, q); } mo.monta = { p: { ...q, rodar: p.rodar } };
  // Dónde queda la cadera: el asiento, ya inclinado, cabeceado y girado con la moto.
  _v.set(0, h0 * esc, z0 * esc).applyEuler(_e.set((c.cab || 0), 0, c.lad || 0, "XYZ")); _v.y += c.alza || 0; _v.applyEuler(_e.set(c.inc || 0, c.a, c.rol || 0, "YXZ")); const R = (M.cadera - M.centro) * u * esc, sr = Math.sin(ro), cr = Math.cos(ro), ca = Math.cos(c.a), sa = Math.sin(c.a);
  mo.monta.alto = 0.32; mo.pos.set(c.x + _v.x + ca * R * sr, c.y + _v.y - R * (1 - cr) - mo.monta.alto - 1.2 * TEXEL.q, c.z + _v.z - sa * R * sr); mo.rumbo = c.a; return mo;
}
