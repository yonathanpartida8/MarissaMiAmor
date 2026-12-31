/** (Fase 131) LA CUEVA: se esculpe como volumen (cuartos + túneles + ruido) y de ahí sale su malla, por dónde se puede caminar
 *  (cueva.bin: 0.5 m) y dónde cuelgan las estalactitas (cueva.json). Uso: node cueva.mjs <salida> [vista.png] */
import { writeFileSync, statSync } from "node:fs"; import { bajar, guardar, soldar, normales, compacta, sharp } from "./lib.mjs"; import { CUEVA as C, azar } from "../../EditorDev/components/casita/mundo/trazo.js";
const [, , A, VISTA] = process.argv, lim = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const r3 = (x, y, z, k) => azar(x * 7919 + y * 104729, z * 1299709 + y * 31, k) * 2 - 1;
const ru3 = (x, y, z, k) => { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), q = (t) => t * t * (3 - 2 * t), u = q(x - a), v = q(y - b), w = q(z - c), l = (i, j) => mix(r3(a, b + i, c + j, k), r3(a + 1, b + i, c + j, k), u); return mix(mix(l(0, 0), l(1, 0), v), mix(l(0, 1), l(1, 1), v), w); };
const X0 = -228, X1 = 30, Z0 = -560, Z1 = -390, Y0 = 14, Y1 = 50, U = 0.55, nx = Math.ceil((X1 - X0) / U), ny = Math.ceil((Y1 - Y0) / U), nz = Math.ceil((Z1 - Z0) / U);
const TR = C.tuneles.flatMap((t) => t.p.slice(0, -1).map((a, i) => ({ a, b: t.p[i + 1], r: t.r })));
const smin = (a, b, k) => { const h = lim(0.5 + (0.5 * (b - a)) / k); return mix(b, a, h) - k * h * (1 - h); };
/** Lo de una columna (x, z): el piso y lo que la toca. */
function columna(x, z) {
  let W = 0, F = 0, L = [], m = 1e9;
  for (const { a, b, r } of TR) { const dx = b[0] - a[0], dz = b[1] - a[1], t = lim(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d > r + 5) continue; const y = mix(a[2], b[2], t), e = Math.max(0.05, d / r), w = 1 / e ** 4; W += w; F += w * y; L.push([0, d, r, y]); m = Math.min(m, d - r); }
  for (const [, cx, cz, rx, rz, y, al] of C.cuartos) { const e = Math.hypot((x - cx) / rx, (z - cz) / rz), d = (e - 1) * Math.min(rx, rz); if (d > 5) continue; const w = 1 / Math.max(0.12, e) ** 6 * (e < 1 ? 3 : 1); W += w; F += w * y; L.push([1, e, Math.min(rx, rz), y, al]); m = Math.min(m, d); }
  return L.length && m < 3 ? { L, y: F / W } : null;
}
function sdf(co, x, y, z) {
  let d = 1e9;
  for (const q of co.L) { let e; if (!q[0]) { const cy = q[3] + q[2] * 0.62, dy = (y - cy) * 0.92; e = Math.hypot(q[1], dy) - q[2]; } else { const cy = q[3] + q[4] * 0.3, h = y > cy ? q[4] * 0.7 : q[4] * 0.42; e = (Math.hypot(q[1], (y - cy) / h) - 1) * Math.min(q[2], q[4] * 0.8); } d = d > 1e8 ? e : smin(d, e, 1.3); }
  d += ru3(x / 3.1, y / 2.6, z / 3.1, 1) * 0.62 + ru3(x / 1.25, y / 1.1, z / 1.25, 2) * 0.24;
  let fy = co.y + ru3(x / 2.7, 0, z / 2.7, 3) * 0.16; for (const [ax, az2, rx, rz, ay] of C.agua) { const e = Math.hypot((x - ax) / rx, (z - az2) / rz); if (e < 1.25) fy = Math.min(fy, mix(ay - 0.75, fy, ss(0.45, 1.2, e))); }
  return Math.max(d, fy - y);
}
console.time("volumen");
const V = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)).fill(2), K = (i, j, k) => (k * (nx + 1) + i) * (ny + 1) + j, COL = new Map(), PISO = new Uint8Array(516 * 340);
for (let k = 0; k <= nz; k++) for (let i = 0; i <= nx; i++) { const x = X0 + i * U, z = Z0 + k * U, co = columna(x, z); if (!co) continue; for (let j = 0; j <= ny; j++) V[K(i, j, k)] = sdf(co, x, Y0 + j * U, z); }
console.timeEnd("volumen"); console.time("malla");
const vid = new Int32Array(V.length).fill(-1), P = [], I = [];
const ES = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = [0, 1, 2, 3, 4, 5, 6, 7].map((e) => V[K(i + (e & 1), j + ((e >> 1) & 1), k + (e >> 2))]); let m = 0; q.forEach((v, e) => { if (v < 0) m |= 1 << e; }); if (!m || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of ES) if ((q[a] < 0) !== (q[b] < 0)) { const t = q[a] / (q[a] - q[b]); x += mix(a & 1, b & 1, t); y += mix((a >> 1) & 1, (b >> 1) & 1, t); z += mix(a >> 2, b >> 2, t); n++; } vid[K(i, j, k)] = P.length / 3; P.push(X0 + (i + x / n) * U, Y0 + (j + y / n) * U, Z0 + (k + z / n) * U); }
for (let k = 1; k < nz; k++) for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) { const a = V[K(i, j, k)] < 0; for (const [b, L] of [[V[K(i + 1, j, k)] < 0, [[0, 0, 0], [0, -1, 0], [0, -1, -1], [0, 0, -1]]], [V[K(i, j + 1, k)] < 0, [[0, 0, 0], [0, 0, -1], [-1, 0, -1], [-1, 0, 0]]], [V[K(i, j, k + 1)] < 0, [[0, 0, 0], [-1, 0, 0], [-1, -1, 0], [0, -1, 0]]]]) if (a !== b) { const v = L.map((o) => vid[K(i + o[0], j + o[1], k + o[2])]); if (v.some((e) => e < 0)) continue; a ? I.push(v[0], v[2], v[1], v[0], v[3], v[2]) : I.push(v[0], v[1], v[2], v[0], v[2], v[3]); } }
let M = { pos: Float32Array.from(P), nor: new Float32Array(P.length), uv: new Float32Array((P.length / 3) * 2), col: null, idx: Uint32Array.from(I) }; M.nor = normales(M.pos, M.idx);
const enV = (x, y, z) => { const i = lim((x - X0) / U, 0, nx - 0.01), j = lim((y - Y0) / U, 0, ny - 0.01), k = lim((z - Z0) / U, 0, nz - 0.01), a = i | 0, b = j | 0, c = k | 0, u = i - a, v = j - b, w = k - c, l = (e, f) => mix(V[K(a, b + e, c + f)], V[K(a + 1, b + e, c + f)], u); return mix(mix(l(0, 0), l(1, 0), v), mix(l(0, 1), l(1, 1), v), w); };
// La boca y la salida quedan abiertas: fuera lo que se asoma del cerro.
M = compacta({ ...M, idx: (() => { const L = []; for (let i = 0; i < M.idx.length; i += 3) { const a = M.idx[i] * 3; const x = M.pos[a], z = M.pos[a + 2]; if (z > -397.5 && x > -80) continue; if (x < -211.5) continue; L.push(M.idx[i], M.idx[i + 1], M.idx[i + 2]); } return Uint32Array.from(L); })() });
let adentro = 0; for (let i = 0; i < M.pos.length; i += 3) adentro += enV(M.pos[i] + M.nor[i] * 0.5, M.pos[i + 1] + M.nor[i + 1] * 0.5, M.pos[i + 2] + M.nor[i + 2] * 0.5) < 0 ? 1 : -1; if (adentro < 0) { for (let i = 0; i < M.idx.length; i += 3) { const t = M.idx[i]; M.idx[i] = M.idx[i + 1]; M.idx[i + 1] = t; } M.nor = normales(M.pos, M.idx); }
M.col = new Float32Array(M.pos.length); for (let i = 0; i < M.pos.length; i += 3) { let s = 0; for (const h of [0.6, 1.3, 2.4]) s += lim(-enV(M.pos[i] + M.nor[i] * h, M.pos[i + 1] + M.nor[i + 1] * h, M.pos[i + 2] + M.nor[i + 2] * h) / h); let hu = 0; for (const [ax, az2, rx, rz, ay] of C.agua) hu = Math.max(hu, ss(2, 1, Math.hypot((M.pos[i] - ax) / rx, (M.pos[i + 2] - az2) / rz)) * ss(ay + 1.6, ay + 0.2, M.pos[i + 1])); hu = Math.max(hu, 0.8 * ss(0.25, 0.7, ru3(M.pos[i] / 4, M.pos[i + 1] / 9, M.pos[i + 2] / 4, 9))); M.col[i] = 0.25 + 0.75 * (s / 3); M.col[i + 1] = hu; M.col[i + 2] = M.nor[i + 1] > 0.75 ? 1 : 0; }
console.log("triángulos", M.idx.length / 3, "vértices", M.pos.length / 3); M = bajar(M, 62000, { uv: 0 }); console.log("quedan", M.idx.length / 3);
const G = {}; for (let i = 0; i < M.idx.length; i += 3) { const a = M.idx[i] * 3, k = Math.floor((M.pos[a] - X0) / 43) + "_" + Math.floor((M.pos[a + 2] - Z0) / 43); (G[k] ||= []).push(M.idx[i], M.idx[i + 1], M.idx[i + 2]); }
console.timeEnd("malla");
// Por dónde se camina: 0.5 m; 0 = pared.
const PX = 516, PZ = 340; let libres = 0; const centro = (x, z) => { let m = 1e9; for (const { a, b } of TR) { const dx = b[0] - a[0], dz = b[1] - a[1], t = lim(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z)); } return m; };
const pisoY = (x, z) => { const co = columna(x, z); if (!co) return null; let y = co.y + 1.05; if (sdf(co, x, y, z) > -0.12) return null; while (y > co.y - 2 && sdf(co, x, y, z) < 0) y -= 0.05; return y; }, techoY = (x, z, y0) => { const co = columna(x, z); let y = y0 + 1; while (y < Y1 && sdf(co, x, y, z) < 0) y += 0.1; return y; };
for (let k = 0; k < PZ; k++) for (let i = 0; i < PX; i++) { const x = X0 + (i + 0.5) * 0.5, z = Z0 + (k + 0.5) * 0.5, y = pisoY(x, z); if (y == null) continue; PISO[k * PX + i] = 1 + Math.round(lim((y - 14) / 28) * 254); libres++; }
writeFileSync(`${A}/cueva.bin`, PISO);
// Estalactitas, estalagmitas, columnas, cristales, hongos y goteras.
const L = { colgantes: [], pisos: [], cristales: [], hongos: [], goteras: [], piedras: [] }, f1 = (v) => +v.toFixed(2), AG = (x, z) => C.agua.some(([ax, az2, rx, rz]) => Math.hypot((x - ax) / rx, (z - az2) / rz) < 1.02);
for (let k = 0; k < 200; k++) for (let i = 0; i < 300; i++) { const x = X0 + (i + azar(i, k, 41)) * 0.9, z = Z0 + (k + azar(i, k, 42)) * 0.9, r = azar(i, k, 43), t = azar(i, k, 44); if (z > -404 || x < -200) continue; const y = pisoY(x, z); if (y == null) continue; const te = techoY(x, z, y), al = te - y, d = centro(x, z), cuarto = C.cuartos.find((c) => Math.hypot((x - c[1]) / c[3], (z - c[2]) / c[4]) < 1.05), q = cuarto?.[0], ag = AG(x, z);
  const nc = ss(-0.1, 0.5, ru3(x / 5, 0, z / 5, 12)); if (r < (cuarto ? 0.34 : 0.12) * nc && al > 2.4) { const l = Math.min(al - 2.05, (0.35 + t * t * 2.6) * (al > 7 ? 1.9 : al > 4 ? 1.1 : 0.6)); if (l > 0.25) { L.colgantes.push([x, te + 0.18, z, l + 0.18, 0.1 + l * (0.09 + 0.06 * azar(i, k, 45))].map(f1)); if (!ag && d > 1.5 && azar(i, k, 46) < 0.42) L.pisos.push([x, y - 0.1, z, Math.min(al - 1, l * (0.35 + 0.5 * azar(i, k, 47))), 0.14 + l * 0.12].map(f1)); else if (t > 0.62 && L.goteras.length < 46) L.goteras.push([x, te - l, z, ag ? 1 : 0].map(f1)); } }
  else if (q === "catedral" && r > 0.972 && d > 3.4) L.cristales.push([x, y - 0.08, z, 0.5 + t * 1.3, f1(t * 6.28)].map(f1)); else if (q === "pozo" && r > 0.955 && !ag) L.hongos.push([x, y - 0.02, z, 0.5 + t * 0.9].map(f1)); else if (q === "minero" && r > 0.97) L.cristales.push([x, y - 0.05, z, 0.3 + t * 0.5, f1(t * 6.28)].map(f1)); else if (r > 0.94 && d > 1.3 && !ag) L.piedras.push([x, y - 0.04, z, 0.18 + t * 0.55, f1(t * 6.28)].map(f1)); }
L.bajo = [X0, Z0, 0.5, PX, PZ, 14, 28]; writeFileSync(`${A}/cueva.json`, JSON.stringify(L));
await guardar(`${A}/cueva.glb`, Object.entries(G).map(([k, idx]) => ({ n: "c" + k, m: compacta({ ...M, idx: Uint32Array.from(idx) }), mat: "roca" })), { roca: {} });
console.log("pedazos", Object.keys(G).length, "caminable m²", libres / 4, Object.entries(L).map(([k, v]) => k + ":" + v.length).join(" "), (statSync(`${A}/cueva.glb`).size / 1e3) | 0, "k", (statSync(`${A}/cueva.json`).size / 1e3) | 0, "k");
if (VISTA) { const B = Buffer.alloc(PX * PZ * 3, 24); for (let i = 0; i < PX * PZ; i++) if (PISO[i]) { const v = PISO[i]; B[i * 3] = v; B[i * 3 + 1] = 140; B[i * 3 + 2] = 255 - v; } for (const c of L.colgantes) { const i = ((c[0] - X0) * 2) | 0, k = ((c[2] - Z0) * 2) | 0; B[(k * PX + i) * 3] = 255; B[(k * PX + i) * 3 + 1] = 255; } await sharp(B, { raw: { width: PX, height: PZ, channels: 3 } }).resize(PX * 2, PZ * 2, { kernel: "nearest" }).png().toFile(VISTA); }
