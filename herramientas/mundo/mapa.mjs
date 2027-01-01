/** (Fase 131) EL HORNO DEL MAPA: relieve (2 m), qué hay en el piso (dos imágenes de 1536), la sombra de los árboles (4 m), lo que se
 *  siembra (árboles, piedras, troncos) y la altura de cada carretera. Uso: node mapa.mjs <salida> [vista.png] */
import { writeFileSync, statSync } from "node:fs"; import { sharp } from "./lib.mjs";
import * as Z from "../../EditorDev/components/casita/mundo/trazo.js";
const [, , A, VISTA] = process.argv, { N, PASO, MEDIO, LADO, curva, azar } = Z;
const lim = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), ss = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const ru = (x, z, k) => { const a = Math.floor(x), b = Math.floor(z), u = x - a, w = z - b, s = u * u * u * (u * (u * 6 - 15) + 10), t = w * w * w * (w * (w * 6 - 15) + 10); return mix(mix(azar(a, b, k), azar(a + 1, b, k), s), mix(azar(a, b + 1, k), azar(a + 1, b + 1, k), s), t) * 2 - 1; };
const gira = (x, z) => [x * 0.8 - z * 0.6 + 17.3, x * 0.6 + z * 0.8 - 9.1];
const fbm = (x, z, k, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { [x, z] = gira(x, z); s += a * ru(x, z, k + i); a *= 0.5; x *= 2.03; z *= 2.03; } return s; };
const cresta = (x, z, k, o = 6) => { let s = 0, a = 0.6, p = 1; for (let i = 0; i < o; i++) { [x, z] = gira(x, z); const r = (1 - Math.min(1, Math.abs(ru(x, z, k + i)) * 1.5)) ** 1.6; s += a * r * p; p = 0.35 + 0.65 * r; a *= 0.48; x *= 2.07; z *= 2.07; } return s; };
const H = new Float32Array(N * N), at = (i, j) => j * N + i, X = (i) => i * PASO - MEDIO;
const alt = (x, z) => { const u = lim((x + MEDIO) / PASO, 0, N - 1.001), w = lim((z + MEDIO) / PASO, 0, N - 1.001), i = u | 0, j = w | 0, s = u - i, t = w - j; return mix(mix(H[at(i, j)], H[at(i + 1, j)], s), mix(H[at(i, j + 1)], H[at(i + 1, j + 1)], s), t); };
// Rejilla de distancias a una curva (sólo cerca de ella): para no medir todo contra todo.
const campo = (L, radio) => { const D = new Float32Array(N * N).fill(1e9), Q = new Int32Array(N * N).fill(-1), T = new Float32Array(N * N), n = L.length, tr = L.cerrada ? n : n - 1, r = Math.ceil(radio / PASO) + 2;
  for (let k = 0; k < tr; k++) { const a = L[k], b = L[(k + 1) % n], i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) + MEDIO) / PASO) - r), i1 = Math.min(N - 1, Math.ceil((Math.max(a[0], b[0]) + MEDIO) / PASO) + r), j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) + MEDIO) / PASO) - r), j1 = Math.min(N - 1, Math.ceil((Math.max(a[1], b[1]) + MEDIO) / PASO) + r), dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1e-9;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(i), z = X(j), t = lim(((x - a[0]) * dx + (z - a[1]) * dz) / l), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z), q = at(i, j); if (d < D[q]) { D[q] = d; Q[q] = k; T[q] = t; } } }
  return { D, Q, T, val: (q, e) => { const a = L[Q[q]], b = L[(Q[q] + 1) % n]; return mix(a[e], b[e], T[q]); } }; };
console.time("relieve");
// ── 1. Lo grande: montañas al norte y al poniente, lomas al oriente, campos y costa ──
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const x = X(i), z = X(j), n1 = fbm(x / 150, z / 150, 11), n2 = fbm(x / 46, z / 46, 31, 3), b = ss(-60, -160, x + 0.25 * z);
  let h = 15 + 26 * ss(-60, -420, z) + 9 * ss(-150, -420, x) * ss(260, 60, z) - 6 * ss(120, 380, z);
  h += n1 * mix(5, 15, Math.max(ss(-40, -220, z), ss(-150, -330, x))) + n2 * mix(0.8, 3.6, b);
  // (Fase 133: las montañas se fueron a las orillas nuevas; al norte siguen donde la cueva y la cascada las necesitan, y se abren hacia el Bosque Viejo y la sierra.)
  const zb = mix(mix(-440, -560, ss(-380, -560, x)), -520, ss(250, 420, x)), mN = ss(zb, zb - 160, z + 60 * n1 + 14 * n2), mO = ss(-850, -950, x + 50 * n1 + 12 * n2) * ss(350, 200, z), mE = ss(850, 950, x + 46 * n1 + 12 * n2) * ss(350, 240, z);
  const sierra = ss(-190, -430, z) * ss(250, 470, x), lomas = ss(500, 590, x) * ss(330, 200, z), viejo = ss(-500, -590, x) * ss(330, 210, z);
  h += 26 * sierra * (1 - 0.35 * mN) + lomas * (3 + 9 * fbm(x / 88, z / 88, 211, 3)) + viejo * (2 + 10 * fbm(x / 74, z / 74, 223, 3) + 2.2 * n2);
  h += cresta(x / 170, z / 170, 71) * (92 * mN + 74 * mO * (1 - mN) + 58 * mE * (1 - mN)) + 16 * mN + 12 * mO + 10 * mE;
  // La cueva necesita monte encima; y al frente, un paredón.
  const cu = Math.max(...Z.CUEVA.cuartos.map((c) => 1 - ss(0.9, 2.3, Math.hypot((x - c[1]) / (c[3] + 6), (z - c[2]) / (c[4] + 6)))), ...Z.CUEVA.tuneles.flatMap((t) => t.p.slice(0, -1).map((a, k) => { const c = t.p[k + 1], dx = c[0] - a[0], dz = c[1] - a[1], l = dx * dx + dz * dz, u = lim(((x - a[0]) * dx + (z - a[1]) * dz) / l); return 1 - ss(5, 17, Math.hypot(a[0] + dx * u - x, a[1] + dz * u - z)); })));
  if (cu > 0 && z < -396) h = Math.max(h, mix(h, 56 + 6 * n2 + 5 * n1 + 8 * ss(-470, -540, z) + 4 * ss(-240, -280, x), cu * (x < -290 ? ss(-503.5, -511, z) : ss(-398, -409, z))));
  // La cascada: arriba de su pared, un escalón parejo.
  const ca = Z.CASCADA, dc = Math.hypot((x - ca.x) / 1.4, z - (ca.z - 16)); h = mix(h, 61 + n2, (1 - ss(16, 40, dc)) * ss(ca.z + 5, ca.z - 2, z));
  // La costa.
  const zo = Z.orilla(x), d = zo - z, rc = Z.risco(x);
  const pl = d < 0 ? -0.075 * -d - 0.00016 * d * d : d < 46 ? 0.052 * d + 0.0002 * d * d : 2.8 + (d - 46) * 0.05 + 1.3 * Math.max(0, ru(x / 13, z / 9, 5)) * ss(46, 58, d) * ss(95, 70, d);
  const ac = d < 0 ? -0.9 - 0.16 * -d : ss(0, 9 + 3 * n2, d) * (13 + 3 * n1 + 2.5 * n2) + d * 0.02;
  h = mix(mix(pl, ac, rc), h, ss(rc > 0.5 ? 40 : 62, 128, d)); if (h < -16) h = -16;
  H[at(i, j)] = h;
}
// El galeón quedó varado en un bajo de arena.
const suelta = (cx, cz, r, R, y, f = null) => { for (let j = Math.max(0, Math.floor((cz - R + MEDIO) / PASO)); j <= Math.min(N - 1, (cz + R + MEDIO) / PASO); j++) for (let i = Math.max(0, Math.floor((cx - R + MEDIO) / PASO)); i <= Math.min(N - 1, (cx + R + MEDIO) / PASO); i++) { const d = Math.hypot(X(i) - cx, X(j) - cz), q = at(i, j), k = 1 - ss(r, R, d); if (k > 0) H[q] = f ? f(H[q], k, d) : mix(H[q], y, k); } };
for (const [x, z, r, R, y] of Z.PLANOS) suelta(x, z, r, R, y);
suelta(-250, 476, 9, 34, 0, (h, k) => Math.max(h, mix(h, -0.55, k)));
suelta(-420, 424, 13, 26, 0, (h, k, d) => mix(h, Math.max(0.25, 1.6 - Math.max(0, (424 - 420)) * 0), k * 0));
// ── 2. El río y el lago ──
const RIO = curva(Z.RIO, { paso: 3 }), cr = campo(RIO, 46);
for (let q = 0; q < N * N; q++) { const d = cr.D[q]; if (d > 44) continue; const y = cr.val(q, 3), w = cr.val(q, 4), z = X((q / N) | 0), k = ss(44, 16 + w, d) * ss(432, 392, z); let h = mix(H[q], Math.max(y + 0.9 + 0.07 * Math.max(0, d - w), Math.min(H[q], y + 0.9 + 0.55 * Math.max(0, d - w))), k);
  if (z < 442) { const f = 1 - ss(w * 0.55, w + 1.8, d); h = mix(h, y - 0.45 - 0.13 * w * (1 - (d / (w + 1.8)) ** 2), f); } H[q] = h; }
for (const L of Z.LAGOS) { const bor = L.id ? 0.35 : 0.7, sub = L.id ? 3.4 : 9; for (let q = 0; q < N * N; q++) { const x = X(q % N), z = X((q / N) | 0), a = Math.atan2(z - L.z, x - L.x), e = Math.hypot((x - L.x) / L.rx, (z - L.z) / L.rz) * (1 + 0.11 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7)); if (e < 1.75) { const dentro = L.y - L.hondo * (1 - Math.min(1, e) ** 2) - 0.2, b = L.y + bor + (e - 1) * sub; H[q] = e < 1 ? mix(dentro, Math.min(H[q], L.y + 0.6), ss(0.97, 1.0, e) * 0) : mix(mix(dentro, b, ss(1, 1.09, e)), H[q], ss(1.12, 1.75, e)); } } }
// ── 3. Las carreteras: una altura suave a lo largo, y el terreno se le acomoda ──
const suaviza = (L, y, vueltas, pend) => { const n = y.length; for (let v = 0; v < vueltas; v++) { const u = y.slice(); for (let i = 0; i < n; i++) { if (L.fijo?.[i] != null) { y[i] = L.fijo[i]; continue; } const a = L.cerrada ? u[(i - 1 + n) % n] : u[Math.max(0, i - 1)], b = L.cerrada ? u[(i + 1) % n] : u[Math.min(n - 1, i + 1)]; y[i] = (a + 2 * u[i] + b) / 4; } } return y; };
const PERFIL = {}, CAM = [];
for (const c of Z.CARRETERAS) {
  const L = curva(c.p, { cerrada: c.cerrada, paso: 3 }), y = L.map((p) => Math.max(3.2, alt(p[0], p[1]))); L.fijo = L.map(() => null);
  for (const p of Z.PUENTES) L.forEach((q, i) => { const d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < p.largo / 2 + 5) L.fijo[i] = p.id === "puenteNorte" ? 14.6 : 6.4; });
  // (Las que salen de otra, salen a la altura de la otra; y otra que va a salir de esta no le mueve nada.)
  if (!c.cerrada) for (const e of [0, L.length - 1]) for (let k = 0; k < 4; k++) { const i = e ? e - k : k; for (const id in PERFIL) { const V = PERFIL[id], m = Z.cercaDe(V.L, L[i][0], L[i][1]); if (m.d < (c.id === "cruce" ? 9 : 7.5)) { L.fijo[i] = V.y[m.i]; break; } } }
  if (c.id === "viejo") { const R = PERFIL.ramal, u = R.L[R.L.length - 1]; L.forEach((p, i) => { if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 7) L.fijo[i] = R.y[R.y.length - 1]; }); }
  suaviza(L, y, 260); PERFIL[c.id] = { L, y, ancho: c.ancho }; CAM.push({ ...c, L, y });
}
const VIAS = Object.values(PERFIL).map((P) => [campo(P.L, 30), P]), CAR = { D: new Float32Array(N * N).fill(1e9) }; for (const [C] of VIAS) for (let q = 0; q < N * N; q++) if (C.D[q] < CAR.D[q]) CAR.D[q] = C.D[q];
const lejosPuente = (x, z) => Math.min(...Z.PUENTES.map((p) => Math.hypot(x - p.x, z - p.z) - p.largo / 2));
for (const [C, P] of VIAS) for (let q = 0; q < N * N; q++) { const d = C.D[q]; if (d > 26) continue; const n = P.L.length, y = mix(P.y[C.Q[q]], P.y[(C.Q[q] + 1) % n], C.T[q]), m = P.ancho / 2; if (d > CAR.D[q] + 2.5) continue; let k = 1 - ss(m + 2.2, m + 2.2 + 6 + Math.abs(H[q] - y) * 1.5, d); const x = X(q % N), z = X((q / N) | 0), lp = lejosPuente(x, z); k *= ss(-4, 3, lp); if (k > 0) H[q] = mix(H[q], y - 0.12 - (d > m + 0.6 && d < m + 2.6 ? 0.22 : 0), k); }
// ── 4. Veredas y calles: se suavizan tantito ──
const VER = Z.VEREDAS.map((c) => ({ ...c, L: curva(c.p, { paso: 2.5 }) })), CAL = Z.CALLES.map((c) => ({ ...c, L: curva(c.p, { paso: 4, recta: true }) }));
for (const c of VER) { const y = suaviza(c.L, c.L.map((p) => alt(p[0], p[1])), 26), C = campo(c.L, 9); c.C = C; for (let q = 0; q < N * N; q++) { const d = C.D[q]; if (d > 7) continue; const yy = mix(y[C.Q[q]], y[Math.min(y.length - 1, C.Q[q] + 1)], C.T[q]), rio = cr.D[q] < 1e8 ? ss(cr.val(q, 4) + 1.5, cr.val(q, 4) + 5, cr.D[q]) : 1; H[q] = mix(H[q], yy - 0.06, (1 - ss(c.ancho / 2, c.ancho / 2 + 4.2, d)) * 0.9 * rio * ss(3.4, 8, CAR.D[q])); } }
for (const c of CAL) c.C = campo(c.L, 9);
console.timeEnd("relieve");
// La cascada: su pared de roca de un solo tajo, la poza al pie y, a un lado, la repisa por donde se sale de la cueva.
{ const ca = Z.CASCADA; for (let q = 0; q < N * N; q++) { const x = X(q % N), z = X((q / N) | 0), dx = x - ca.x, r = Math.hypot(dx / 1.2, z - (ca.z + 9)); if (r > 44 || z > ca.z + 24) continue; const alto = ca.arriba + 0.4 + 2.2 * Math.min(1, Math.abs(dx) / 14) + 1.3 * fbm(x / 9, z / 9, 77, 3), nor = ss(ca.z + 8, ca.z - 3, z), lado = ss(40, 20, r);
  if (r > 8.5) H[q] = mix(H[q], Math.max(H[q], mix(H[q], alto, ss(9.2, 12.4, r + 0.8 * fbm(x / 5, z / 5, 78, 2)))), nor * lado);
  if (r < 9.6) H[q] = mix(ca.abajo - 1.9 * ss(8, 2, r), H[q], ss(8, 9.6, r) * (1 - nor)); const e = Math.hypot(x - ca.x - 6.5, z - ca.z - 3.2); if (e < 4.2 && z > ca.z - 1) H[q] = mix(40.15, H[q], ss(2.6, 4.2, e));
  const cz = ca.x + 2.4 * Math.sin(z / 7), ar = Math.abs(x - cz); if (z < ca.z - 2 && z > ca.z - 44 && ar < 6) H[q] = Math.min(H[q], mix(ca.arriba - 0.7, Math.max(H[q], ca.arriba + 0.5), ss(1.8, 5, ar))); } }
// ── 5. Qué hay en el piso ──
console.time("piso");
const T = 1536, M1 = Buffer.alloc(T * T * 3), M2 = Buffer.alloc(T * T * 3), de = (F, x, z, falta = 1e9) => { const i = Math.round((x + MEDIO) / PASO), j = Math.round((z + MEDIO) / PASO); return i < 0 || j < 0 || i >= N || j >= N ? falta : F[at(i, j)]; };
const dist = (L, x, z, C) => (de(C.D, x, z) > 14 ? 99 : Z.cercaDe(L, x, z).d);
const pend = (x, z) => Math.hypot(alt(x + 1.5, z) - alt(x - 1.5, z), alt(x, z + 1.5) - alt(x, z - 1.5)) / 3;
const LAGOe1 = (L, x, z) => { const a = Math.atan2(z - L.z, x - L.x); return Math.hypot((x - L.x) / L.rx, (z - L.z) / L.rz) * (1 + 0.11 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7)); };
const LAGOe = (x, z) => Math.min(...Z.LAGOS.map((L) => LAGOe1(L, x, z)));
/** (Fase 133) El Bosque Viejo: cerrado, con claritos; y la sierra, de pinos. */
const viejoE = (x, z) => ss(-470, -540, x + 40 * fbm(x / 60, z / 60, 91, 3)) * ss(176, 120, z + 46 * fbm(x / 60, z / 60, 97, 3)) * ss(-905, -880, x) * (0.72 + 0.4 * ss(-0.35, 0.1, fbm(x / 30, z / 30, 137, 2)));
const sierraE = (x, z) => 0.9 * ss(-150, -230, z + 60 * fbm(x / 70, z / 70, 93, 3)) * ss(240, 330, x) * ss(0.95, 0.6, pend(x, z)) * ss(-0.3, 0.05, fbm(x / 44, z / 44, 141, 3));
/** Qué tan bosque es (0..1), sin contar caminos. */
const bosque = (x, z) => { const n = fbm(x / 60, z / 60, 91, 3), b = ss(-22, -62, x + 0.18 * z + 74 * n) * ss(136, 60, z + 60 * n) * ss(-905, -880, x), nn = ss(-60, -130, z + 80 * n) * ss(130, 40, x + 130 * n), e = 0.55 * ss(-190, -260, z + 90 * n) * ss(500, 100, x), g = 0.62 * ss(0.12, 0.3, fbm(x / 42, z / 42, 133, 3)) * ss(60, 120, z) * ss(372, 330, z) * ss(900, 860, Math.abs(x)); return lim(Math.max(b, nn, e, g, viejoE(x, z), sierraE(x, z)) * ss(0.95, 0.5, pend(x, z)) * ss(58 + 26 * ss(-500, -560, x), 50 + 26 * ss(-500, -560, x), alt(x, z) - 24 * n)); };
const claro = (x, z) => { let k = 1; for (const [px, pz, r, R] of Z.PLANOS) k = Math.min(k, ss(r * 0.86, r * 0.86 + 7, Math.hypot(x - px, z - pz))); return k; };
const huerta = (x, z) => { const u = Math.abs(x - 205) - 26, w = Math.abs(z + 178) - 20, u2 = Math.abs(x - 136) - 20, w2 = Math.abs(z + 186) - 22; return Math.max(ss(1.5, -1.5, Math.max(u, w)), ss(1.5, -1.5, Math.max(u2, w2))); };
for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
  const x = ((i + 0.5) / T) * LADO - MEDIO, z = ((j + 0.5) / T) * LADO - MEDIO, n = ru(x / 2.3, z / 2.3, 7), n2 = ru(x / 9, z / 9, 8), o = (j * T + i) * 3;
  let tie = 0, emp = 0; for (const c of VER) { const d = dist(c.L, x, z, c.C); if (d < 9) tie = Math.max(tie, 1 - ss(c.ancho * 0.36, c.ancho * 0.5 + 0.9, d + n * 0.42 + n2 * 0.3)); }
  let da = 99; if (de(CAR.D, x, z) < 14) for (const [C, P] of VIAS) da = Math.min(da, dist(P.L, x, z, C) - P.ancho / 2); if (da < 4) tie = Math.max(tie, 0.85 * (1 - ss(0.4, 2.6, da + n * 0.7)));
  for (const c of CAL) { const d = dist(c.L, x, z, c.C); if (d < 12) emp = Math.max(emp, 1 - ss(c.ancho / 2 + 0.9, c.ancho / 2 + 1.5, d)); } if (Math.abs(x - 340) < 25 && Math.abs(z + 10) < 25) emp = 1;
  for (const b of Z.EDIFICIOS) { const c = Math.cos((b.giro * Math.PI) / 180), s = Math.sin((b.giro * Math.PI) / 180), dx = x - b.x, dz = z - b.z, u = Math.abs(dx * c - dz * s) - b.w / 2, w = Math.abs(dx * s + dz * c) - b.d / 2; const d = Math.max(u, w); if (d < 1.6) emp = Math.max(emp, 1 - ss(0.6, 1.5, d)); }
  for (const g of Z.GASOLINERAS.slice(1)) { const d = Math.hypot(x - g.x, z - g.z); if (d < 20) tie = Math.max(tie, 0.9 * (1 - ss(11, 16, d + n * 2))); } if (Math.hypot(x - 122, z - 50) < 24) tie = Math.max(tie, 0.9 * (1 - ss(15, 21, Math.hypot(x - 122, z - 50) + n * 2))); for (const [px, pz, r] of [[-430, -414, 17], [-176, -254, 8], [-328, -478, 11], [-456, 100, 9], [-258, 12, 13], [-502, -502, 8], [592, -172, 22], [546, -420, 11], [-606, -98, 9], [-806, -232, 8], [-658, -350, 15], [-752, 380, 15], [-752, -391, 7], [622, 30, 15], [662, 32, 12], [704, 352, 13], [676, 370, 12], [748, 376, 14]]) tie = Math.max(tie, 0.7 * (1 - ss(r * 0.6, r, Math.hypot(x - px, z - pz) + n * 2)));
  const dr = de(cr.D, x, z), wr = dr < 40 ? cr.val(at(Math.round((x + MEDIO) / PASO), Math.round((z + MEDIO) / PASO)), 4) : 0, e = LAGOe(x, z), lodo = Math.max(dr < 40 ? 1 - ss(wr + 0.6, wr + 3.4, dr + n * 1.1) : 0, 1 - ss(1.02, 1.12, e + n * 0.02)), hu = huerta(x, z);
  const b = bosque(x, z) * claro(x, z);
  M1[o] = 255 * lim(tie * (1 - emp)); M1[o + 1] = 255 * lim(b); M1[o + 2] = 255 * emp; M2[o] = 255 * hu; M2[o + 1] = 255 * lodo; M2[o + 2] = 255 * lim(0.5 + 0.5 * fbm(x / 34, z / 34, 51, 3) * 1.6);
}
await sharp(M1, { raw: { width: T, height: T, channels: 3 } }).webp({ quality: 84, effort: 5, smartSubsample: true }).toFile(`${A}/piso1.webp`); await sharp(M2, { raw: { width: T, height: T, channels: 3 } }).webp({ quality: 80, effort: 5, smartSubsample: true }).toFile(`${A}/piso2.webp`);
console.timeEnd("piso");
// ── 6. La siembra ──
console.time("siembra");
const S = [], ES = Object.fromEntries(Z.SIEMBRA.map((k, i) => [k, i])), REJ = new Map(), pon = (k, x, z, e, g = azar(x * 91, z * 77, 3)) => { S.push([ES[k], x, z, e, g]); const c = (Math.floor(x / 8) + 200) * 1000 + Math.floor(z / 8) + 200; (REJ.get(c) || REJ.set(c, []).get(c)).push([x, z]); };
const libre = (x, z, r) => { const a = Math.floor(x / 8) + 200, b = Math.floor(z / 8) + 200; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const p of REJ.get((a + i) * 1000 + b + j) || []) if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < r * r) return false; return true; };
const px = (B, x, z, c) => { const i = Math.floor(((x + MEDIO) / LADO) * T), j = Math.floor(((z + MEDIO) / LADO) * T); return i < 0 || j < 0 || i >= T || j >= T ? 0 : B[(j * T + i) * 3 + c] / 255; };
const enEdif = (x, z, m) => [...Z.EDIFICIOS, ...Z.SUELTOS].some((b) => { const c = Math.cos((b.giro * Math.PI) / 180), s = Math.sin((b.giro * Math.PI) / 180), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.w / 2 + m && Math.abs(dx * s + dz * c) < b.d / 2 + m; });
const estorba = (x, z, r) => px(M1, x, z, 0) > 0.18 || px(M1, x, z, 2) > 0.1 || px(M2, x, z, 1) > 0.25 || px(M2, x, z, 0) > 0.1 || de(CAR.D, x, z) < 5.4 + r || VER.some((c) => de(c.C.D, x, z) < c.ancho / 2 + r * 0.7) || (Math.abs(x) < 27 && z > -24 && z < 30) || enEdif(x, z, 1.6 + r) || (Math.abs(x + 60) < 7 && z > -412 && z < -388) || (Math.hypot(x + 212, z + 452) < 13) || (Math.abs(x + 321) < 6 && z > -512 && z < -490) || Z.GASOLINERAS.some((g) => Math.hypot(x - g.x, z - g.z) < 13 + r);
// árboles puestos a mano: jacarandas de la casa, de la entrada del pueblo y de la plaza; la avenida de fresnos
for (const [k, x, z, e] of [["jacaranda", -11, 40, 0.95], ["fresno", 13, 46, 1], ["jacaranda", 9, 58, 1.02], ["jacaranda", 332.5, 82, 0.8], ["jacaranda", 347.5, 80, 0.78], ["jacaranda", 325, -25, 0.72], ["jacaranda", 355, 5, 0.72], ["fresno", 355, -25, 0.85], ["fresno", 325, 5, 0.85], ["viejo2", -502, -510, 3.1], ["viejo1", -114, -202, 1.25], ["jacaranda", 262, 6.5, 0.7], ["jacaranda", 419, -20, 0.7]]) pon(k, x, z, e);
let k9 = 0;
// (Los índices se cuentan desde la orilla de antes, -600: así cada árbol viejo sigue en su lugar.)
for (let j = -120; j < 520; j++) for (let i = -120; i < 520; i++) {   // una celda de 3 m: a lo mucho un árbol
  const x = (i + azar(i, j, 1)) * 3 - 600, z = (j + azar(i, j, 2)) * 3 - 600, y = alt(x, z); if (Math.abs(x) > MEDIO - 8 || z < 8 - MEDIO || z > MEDIO - 8 || y < 1.4) continue;
  const b = px(M1, x, z, 1), p = pend(x, z), hondo = ss(-250, -430, x) * ss(-230, -390, z), costa = Z.orilla(x) - z, r = azar(i, j, 4), t = azar(i, j, 5), e = 0.78 + 0.5 * azar(i, j, 6);
  if (costa < 105 && costa > 24 && Z.risco(x) < 0.4) { if (r < 0.016 && libre(x, z, 7) && !estorba(x, z, 0.6)) pon(t < 0.55 ? "palma1" : "palma2", x, z, 0.8 + 0.4 * azar(i, j, 6)); continue; }
  if (costa < 40 || p > 0.95) continue;
  const vj = viejoE(x, z), claroR = fbm(x / 19, z / 19, 17, 2), dens = b * (0.34 + 0.3 * claroR + 0.24 * vj); if (b > 0.12 && r < dens) {
    if (estorba(x, z, 0.9)) continue; const sep = 3.1 + (1 - b) * 3 + (hondo > 0.4 && vj < 0.3 ? 0.6 : 0) - 0.3 * vj; if (!libre(x, z, sep)) continue;
    const con = vj > 0.3 ? 0.34 + 0.3 * ss(-160, -330, z) : lim(ss(26, 40, y) * 0.85 + ss(-300, -480, z) * 0.4 + 0.12); let k;
    if (hondo > 0.25 && t < 0.2 * hondo + 0.02) k = t * 50 % 1 < 0.6 ? "seco1" : "seco2"; else if (azar(i, j, 7) < con) k = t < 0.42 ? `abeto${1 + ((t * 7) | 0)}` : `pino${1 + (((t - 0.42) * 5.1) | 0)}`; else k = t < 0.3 ? "fresno" : t < 0.58 ? "viejo1" : t < 0.84 ? "viejo2" : t < 0.95 ? "viejo3" : "jacaranda";
    if (/undefined|4$/.test(k)) k = "pino1"; pon(k, x, z, e * (/viejo|seco1/.test(k) ? 0.82 + Math.max(hondo * 0.35, vj * (0.2 + 0.5 * azar(i, j, 8) ** 3)) : /fresno/.test(k) ? 1.05 : 1)); continue; }
  if (b < 0.3 && r > 0.9965 && !estorba(x, z, 1.4) && libre(x, z, 9)) pon(t < 0.3 ? "jacaranda" : t < 0.62 ? "fresno" : t < 0.85 ? "viejo2" : "viejo1", x, z, e * 0.9);
}
const nA = S.length;
// matorral chaparro de orilla: piedras, troncos, tocones y ramas
for (let j = -90; j < 390; j++) for (let i = -90; i < 390; i++) {
  const x = (i + azar(i, j, 21)) * 4 - 600, z = (j + azar(i, j, 22)) * 4 - 600, y = alt(x, z); if (Math.abs(x) > MEDIO - 10 || z < 10 - MEDIO || z > MEDIO - 10 || y < -2.5) continue; const vj = viejoE(x, z);
  const b = px(M1, x, z, 1), lo = px(M2, x, z, 1), r = azar(i, j, 23), t = azar(i, j, 24), e = 0.5 + 0.9 * azar(i, j, 25) ** 2, costa = Z.orilla(x) - z, rc = Z.risco(x), p = pend(x, z);
  if (costa < 30) { if (r < (rc > 0.35 ? 0.2 : Math.abs(x + 332) < 26 ? 0.2 : 0.004) && libre(x, z, 2.6) && costa > -26) pon(t < 0.4 ? "playa1" : t < 0.7 ? "nama5" : t < 0.86 ? "bola" : "nama2", x, z, e * (rc > 0.35 ? 1.5 : 0.8)); continue; }
  if (estorba(x, z, 0.3) && lo < 0.25) continue;
  if (lo > 0.25) { if (r < 0.1 && libre(x, z, 1.6)) pon(`musgoB${1 + ((t * 7) | 0)}`, x, z, 0.35 + e * 0.6); continue; }
  if (p > 0.75 && r < 0.05) { pon(t < 0.5 ? "risco3" : `musgoA${1 + ((t * 6) | 0)}`, x, z, 0.8 + e); continue; }
  if (b > 0.3) { if (vj > 0.4 && r > 0.87) { if (r < 0.9) { if (libre(x, z, 2)) pon(t < 0.5 ? "tronco1" : t < 0.8 ? "tronco2" : t < 0.9 ? "tocon1" : "tocon2", x, z, 0.95 + 0.9 * azar(i, j, 26)); } else if (libre(x, z, 0.8)) pon(t < 0.7 ? "ramaS" : "raices", x, z, 0.9 + 0.8 * azar(i, j, 26)); } else if (r < 0.05) { if (libre(x, z, 1.7)) pon(t < 0.45 ? `musgoA${1 + ((t * 13.3) | 0)}` : `musgoB${1 + ((((t - 0.45) / 0.55) * 7) | 0)}`, x, z, 0.35 + e * 0.8); } else if (r < 0.066) { if (libre(x, z, 2.2)) pon(t < 0.4 ? "tronco1" : t < 0.72 ? "tronco2" : t < 0.86 ? "tocon1" : "tocon2", x, z, 0.9 + 0.8 * azar(i, j, 26)); } else if (r < 0.105) { if (libre(x, z, 0.9)) pon(t < 0.62 ? "ramaS" : "raices", x, z, 0.8 + 0.7 * azar(i, j, 26)); } }
  else if (r < 0.004 && z < 340) pon(t < 0.5 ? "nama2" : "bola", x, z, 0.4 + e * 0.7);
}
// peñascos: la boca de la cueva, la cascada, el faro, la caleta y las orillas del mundo
for (const [k, x, z, e, g] of [["risco2", -78, -404, 0.62, 0.02], ["risco2", -41, -404.5, 0.6, 0.98], ["risco1", -68.5, -402, 0.7, 0.05], ["risco1", -51.5, -402, 0.72, 0.95], ["musgoA4", -55, -397, 1.5, 0.3], ["musgoA2", -66, -396.5, 1.2, 0.6], ["risco2", -233, -470, 0.75, 0.05], ["risco2", -196, -471, 0.6, 0.97], ["musgoA5", -224, -452, 1.4, 0.2], ["musgoA1", -205, -446, 1.3, 0.7], ["risco1", -404, 432, 0.9, 0.3], ["risco1", -438, 430, 0.9, 0.7], ["playa2", 445, 470, 1.2, 0.2], ["playa2", 495, 474, 1.2, 0.6]]) pon(k, x, z, e, g);
const B = Buffer.alloc(S.length * 8); S.forEach(([k, x, z, e, g], i) => { B.writeInt16LE(Math.round(x * 32), i * 8); B.writeInt16LE(Math.round(z * 32), i * 8 + 2); B.writeUInt8(k, i * 8 + 4); B.writeUInt8(Math.floor((g % 1) * 256), i * 8 + 5); B.writeUInt16LE(Math.round(e * 1024), i * 8 + 6); });
writeFileSync(`${A}/siembra.bin`, B);
console.timeEnd("siembra"); const cu = {}; for (const s of S) cu[Z.SIEMBRA[s[0]]] = (cu[Z.SIEMBRA[s[0]]] || 0) + 1; console.log("árboles", nA, "lo demás", S.length - nA, JSON.stringify(cu));
// ── 7. La copa: qué tanto tapa el cielo la arboleda ──
const C = LADO / 4, copa = new Float32Array(C * C); for (const [k, x, z, e] of S.slice(0, nA)) { const n = Z.SIEMBRA[k]; if (/seco|palma/.test(n)) continue; const r = (/viejo|jaca/.test(n) ? 5.6 : 3.7) * e; for (let j = Math.floor((z - r + MEDIO) / 4); j <= (z + r + MEDIO) / 4; j++) for (let i = Math.floor((x - r + MEDIO) / 4); i <= (x + r + MEDIO) / 4; i++) if (i >= 0 && j >= 0 && i < C && j < C) { const d = Math.hypot(i * 4 + 2 - MEDIO - x, j * 4 + 2 - MEDIO - z); if (d < r + 1.5) copa[j * C + i] = Math.min(1.4, copa[j * C + i] + 0.55 * (1 - d / (r + 1.5)) + 0.12); } }
const cop = Buffer.alloc(C * C); for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) { let s = 0, w = 0; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) { const g = Math.exp(-(a * a + b * b) / 3), q = copa[lim(j + a, 0, C - 1) * C + lim(i + b, 0, C - 1)]; s += g * Math.min(1, q); w += g; } cop[j * C + i] = 255 * lim(s / w); } writeFileSync(`${A}/copa.bin`, cop);
// ── 8. Guardar el relieve (en 16 bits: 1/256 de metro) y las alturas de los caminos ──
const R = Buffer.alloc(N * N * 2); let mi = 1e9, ma = -1e9; for (let q = 0; q < N * N; q++) { mi = Math.min(mi, H[q]); ma = Math.max(ma, H[q]); R.writeUInt16LE(lim(Math.round((H[q] + 32) * 256), 0, 65535), q * 2); } writeFileSync(`${A}/relieve.bin`, R);
writeFileSync(`${A}/perfil.json`, JSON.stringify(Object.fromEntries(Object.entries(PERFIL).map(([k, p]) => [k, p.y.map((v) => +v.toFixed(2))]))));
console.log("alto de", mi.toFixed(1), "a", ma.toFixed(1), "siembra", (B.length / 1e3) | 0, "k pisos", (statSync(`${A}/piso1.webp`).size / 1e3) | 0, (statSync(`${A}/piso2.webp`).size / 1e3) | 0);
for (const id in PERFIL) { const pp = PERFIL[id]; let mp = 0, en = 0; for (let i = 0; i < pp.y.length - 1; i++) { const v = Math.abs(pp.y[i + 1] - pp.y[i]) / 3; if (v > mp) { mp = v; en = i; } } console.log("carretera", id, "largo", pp.L.largo.toFixed(0), "pendiente", mp.toFixed(3), "en", pp.L[en].slice(0, 2).map(Math.round).join(), "de", Math.min(...pp.y).toFixed(0), "a", Math.max(...pp.y).toFixed(0)); } for (const [n, x, z] of [["casa", 0, 10], ["boca", -60, -396], ["sobre cueva", -55, -528], ["salida", -207, -466], ["faro", 470, 424], ["pueblo", 340, 0], ["playa", 130, 414], ["caleta", -420, 420], ["lago", -330, -130]]) console.log("  ", n, alt(x, z).toFixed(1));
if (process.env.PUNTOS) for (const p of Z.PLANOS) console.log(p[0], p[1], "alto", alt(p[0], p[1]).toFixed(1));
if (VISTA) { const V = Buffer.alloc(T * T * 3); for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) { const x = ((i + 0.5) / T) * LADO - MEDIO, z = ((j + 0.5) / T) * LADO - MEDIO, h = alt(x, z), o = (j * T + i) * 3, l = lim(0.75 + (alt(x - 2, z - 2) - alt(x + 2, z + 2)) * 0.09, 0.25, 1.4); let c = [126, 140, 78]; const m = (d, k) => (c = c.map((v, e) => mix(v, d[e], k))); m([98, 84, 54], M1[o + 1] / 255 * 0.7); m([150, 128, 92], M1[o] / 255); m([168, 160, 150], M1[o + 2] / 255); m([110, 76, 44], M2[o] / 255); m([118, 110, 98], M2[o + 1] / 255); m([134, 124, 114], ss(0.6, 0.95, pend(x, z))); const co = Z.orilla(x) - z; m([226, 204, 158], ss(62, 40, co) * (1 - Z.risco(x))); const dd = de(CAR.D, x, z); if (dd < 3.6) c = [70, 70, 74]; let ag = h < 0; const dr = de(cr.D, x, z); if (dr < 40) { const q = at(Math.round((x + MEDIO) / PASO), Math.round((z + MEDIO) / PASO)); if (h < cr.val(q, 3) && dr < 24) ag = true; } for (const L of Z.LAGOS) if (LAGOe1(L, x, z) < 1.05 && h < L.y) ag = true; if (ag) c = [48, 110, 140]; for (let e = 0; e < 3; e++) V[o + e] = lim(c[e] * l, 0, 255); }
  for (const s of S.slice(0, nA)) { const i = Math.round(((s[1] + MEDIO) / LADO) * T), j = Math.round(((s[2] + MEDIO) / LADO) * T), n = Z.SIEMBRA[s[0]], c = /jaca/.test(n) ? [150, 110, 190] : /pino|abeto/.test(n) ? [36, 70, 40] : /palma/.test(n) ? [90, 150, 50] : /seco/.test(n) ? [120, 110, 100] : [62, 96, 40]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const o = ((lim(j + a, 0, T - 1)) * T + lim(i + b, 0, T - 1)) * 3; V[o] = c[0]; V[o + 1] = c[1]; V[o + 2] = c[2]; } }
  for (const b of [...Z.EDIFICIOS, ...Z.SUELTOS]) for (let a = -b.w / 2; a < b.w / 2; a += 0.6) for (let e = -b.d / 2; e < b.d / 2; e += 0.6) { const c = Math.cos((b.giro * Math.PI) / 180), s = Math.sin((b.giro * Math.PI) / 180), i = Math.round(((b.x + a * c + e * s + MEDIO) / LADO) * T), j = Math.round(((b.z - a * s + e * c + MEDIO) / LADO) * T), o = (j * T + i) * 3; V[o] = 190; V[o + 1] = 84; V[o + 2] = 60; }
  await sharp(V, { raw: { width: T, height: T, channels: 3 } }).png().toFile(VISTA); }
