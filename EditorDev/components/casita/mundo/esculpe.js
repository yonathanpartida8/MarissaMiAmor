/**
 * (Fase 133) EL ESCULTOR DE PIXELES. Cada animalito, flor o bicho se modela con bolitas (elipsoides) y se mira desde la cámara de
 * siempre: sale un dibujo de pixeles con sus tonos (sombra violeta, luz cálida), su punteado y su contorno, en cinco rumbos (los otros
 * tres son el espejo) y con todos los cuadros de su movimiento. No se baja ninguna imagen: se dibujan aquí, poquito a poquito.
 */
export const PX = 0.022, K = 0.5625;
const PI = Math.PI, lim = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);
export const azar = (x, y = 0, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Manchas suaves (ruido de valores en 3D). */
function ruido(x, y, z, s = 0) { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), u = x - a, v = y - b, w = z - c, f = (t) => t * t * (3 - 2 * t), h = (i, j, k) => azar(a + i + (c + k) * 57, b + j, s), U = f(u), V = f(v), W = f(w); return mix(mix(mix(h(0, 0, 0), h(1, 0, 0), U), mix(h(0, 1, 0), h(1, 1, 0), U), V), mix(mix(h(0, 0, 1), h(1, 0, 1), U), mix(h(0, 1, 1), h(1, 1, 1), U), V), W); }
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** De un color, su escalera: contorno, tres sombras (se van al violeta), el tono y dos luces (se van al durazno). */
const ESC = new Map();
function escalera(h) { let r = ESC.get(h); if (r) return r; const c = hex(h), m = (q, t) => c.map((v, i) => Math.round(mix(v, q[i], t))), l = c.map((v) => v * 0.3); r = [m([34, 20, 40], 0.8), [l[0] * 1.1 + 24, l[1] + 14, l[2] * 1.15 + 34].map((v, i) => Math.round(mix(v, c[i], 0.16))), m([70, 46, 92], 0.5), m([104, 76, 120], 0.24), c, m([255, 240, 205], 0.24), m([255, 250, 228], 0.5)]; ESC.set(h, r); return r; }

export class Molde {
  constructor() { this.L = []; }
  /** Un elipsoide: centro, radios, color; g: [cabeceo, giro, ladeo] en radianes; pat: cómo cambia el color; ru: cuánto se le pica la luz. */
  bola(x, y, z, rx, ry, rz, col, { g = null, pat = null, ru = 0, lz = 0, filo = 1 } = {}) { this.L.push({ x, y, z, rx, ry, rz, col, g, pat, ru, lz, filo }); return this; }
  /** Una cuerda de bolitas de a hasta b (patas, colas, ramas). */
  hilo(a, b, r0, r1, col, o = {}) { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.ceil(d / Math.max(0.5 * Math.min(r0, r1), PX * 0.55)) + 1); for (let i = 0; i < n; i++) { const t = i / (n - 1), r = mix(r0, r1, t); this.bola(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), r, r, r, col, o); } return this; }
  /** Una curva por tres puntos. */
  arco(a, b, c, r0, r1, col, o = {}) { let p = a; const N = o.n || 5; for (let i = 1; i <= N; i++) { const t = i / N, q = [0, 1, 2].map((k) => (1 - t) * (1 - t) * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k]); this.hilo(p, q, mix(r0, r1, (i - 1) / N), mix(r0, r1, t), col, o); p = q; } return this; }
}
/**
 * Lo pinta: molde visto con rumbo `a` (0 = de frente, PI/2 = hacia la derecha), escala e, en una hoja de w × h con su punto de apoyo en (ax, ay desde abajo).
 * Escribe en D (RGBA) a partir de la columna/renglón dados.
 */
const TMP = { n: 0 };
export function pinta(mo, { a = 0, e = 1, w, h, ax, ay, D, W, x0 = 0, y0 = 0, borde = true, sx = 0 }) {
  const N = w * h; if (TMP.n < N) { TMP.n = N; TMP.z = new Float32Array(N); TMP.l = new Float32Array(N); TMP.c = new Array(N); TMP.i = new Int16Array(N); } const Z = TMP.z, Lz = TMP.l, C = TMP.c, I = TMP.i; Z.fill(-1e9, 0, N); I.fill(-1, 0, N); const sa = Math.sin(a), ca = Math.cos(a); void sx;
  for (let k = 0; k < mo.L.length; k++) {
    const b = mo.L[k], X = (b.x * ca + b.z * sa) * e, Y = b.y * e, Zc = (-b.x * sa + b.z * ca) * e, rx = Math.max(b.rx * e, PX * 0.32), ry = Math.max(b.ry * e, PX * 0.32), rz = Math.max(b.rz * e, PX * 0.32);
    /* ejes del elipsoide en el mundo (columnas), ya girados por su postura y por el rumbo */
    let A = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; if (b.g) { const [cx, gy, gz] = b.g, s1 = Math.sin(cx), c1 = Math.cos(cx), s2 = Math.sin(gy || 0), c2 = Math.cos(gy || 0), s3 = Math.sin(gz || 0), c3 = Math.cos(gz || 0); A = A.map(([x, y, z]) => { let u = x * c3 - y * s3, v = x * s3 + y * c3, t = z; const v2 = v * c1 - t * s1, t2 = v * s1 + t * c1; v = v2; t = t2; const u2 = u * c2 + t * s2, t3 = -u * s2 + t * c2; return [u2, v, t3]; }); }
    A = A.map(([x, y, z]) => [x * ca + z * sa, y, -x * sa + z * ca]); const q0 = A[0].map((v) => v / rx), q1 = A[1].map((v) => v / ry), q2 = A[2].map((v) => v / rz), R = Math.max(rx, ry, rz);
    const d0 = q0[1] * K + q0[2], d1 = q1[1] * K + q1[2], d2 = q2[1] * K + q2[2], aa = d0 * d0 + d1 * d1 + d2 * d2, cu = X / PX + ax, cv = (Y - Zc * K) / PX + ay, rr = (R * 1.16) / PX + 1, i0 = Math.max(0, Math.floor(cu - rr)), i1 = Math.min(w - 1, Math.ceil(cu + rr)), j0 = Math.max(0, Math.floor(cv - rr)), j1 = Math.min(h - 1, Math.ceil(cv + rr));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = (i + 0.5 - ax) * PX - X, v = (j + 0.5 - ay) * PX - Y, o0 = q0[0] * u + q0[1] * v - q0[2] * Zc, o1 = q1[0] * u + q1[1] * v - q1[2] * Zc, o2 = q2[0] * u + q2[1] * v - q2[2] * Zc, bb = o0 * d0 + o1 * d1 + o2 * d2, cc = o0 * o0 + o1 * o1 + o2 * o2 - 1, di = bb * bb - aa * cc; if (di < 0) continue; const t = (-bb + Math.sqrt(di)) / aa, n = j * w + i; if (t <= Z[n]) continue;
      const x = o0 + t * d0, y = o1 + t * d1, z = o2 + t * d2; let nx = q0[0] * x + q1[0] * y + q2[0] * z, ny = q0[1] * x + q1[1] * y + q2[1] * z, nz = q0[2] * x + q1[2] * y + q2[2] * z; const L = 1 / Math.hypot(nx, ny, nz); nx *= L; ny *= L; nz *= L; Z[n] = t; I[n] = k; let l = -0.42 * nx + 0.74 * ny + 0.52 * nz + b.lz, col = b.col; if (b.ru) l += (azar(i, j, k & 7) - 0.5) * b.ru; if (b.pat) { const r = b.pat(x, y, z, { i, j, k, x: b.x + x * b.rx, y: b.y + y * b.ry, z: b.z + z * b.rz }); if (typeof r === "string") col = r; else if (r) { col = r[0] || col; l += r[1]; } } Lz[n] = l; C[n] = col;
    }
  }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const n = j * w + i, k = I[n]; if (k < 0) continue; const z = Z[n], b = mo.L[k]; let sil = false, int = false; if (borde && b.filo) { for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + p, y = j + q; if (x < 0 || y < 0 || x >= w || y >= h) continue; const m = y * w + x; if (I[m] < 0) sil = true; else if (Z[m] - z > 0.085 * Math.max(0.5, e)) int = true; } }
    const E = escalera(C[n]); let t = Lz[n] * 2.35 + 2.75 + BAY[(j & 3) * 4 + (i & 3)] * 0.7; t = Math.round(t); t = t < 2 ? 2 : t > 6 ? 6 : t; if (int) t = Math.max(1, t - 2); if (sil) t = b.filo < 1 ? Math.max(1, t - 1) : 0; const c = E[t], m = ((y0 + (h - 1 - j)) * W + x0 + i) * 4; D[m] = c[0]; D[m + 1] = c[1]; D[m + 2] = c[2]; D[m + 3] = 255;
  }
}

/** Lo que mide el molde visto así: [x0, x1, y0, y1] en pixeles desde su apoyo. */
function medida(mo, a, e) { const sa = Math.sin(a), ca = Math.cos(a); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const b of mo.L) { const X = (b.x * ca + b.z * sa) * e, Z = (-b.x * sa + b.z * ca) * e, R = Math.max(b.rx, b.ry, b.rz) * e, u = X / PX, v = (b.y * e - Z * K) / PX, rx = R / PX, rv = (R * 1.15) / PX; if (u - rx < x0) x0 = u - rx; if (u + rx > x1) x1 = u + rx; if (v - rv < y0) y0 = v - rv; if (v + rv > y1) y1 = v + rv; } return [Math.floor(x0) - 1, Math.ceil(x1) + 1, Math.floor(y0) - 1, Math.ceil(y1) + 1]; }
/**
 * La hoja de una especie: todos sus cuadros y rumbos, recortados y acomodados. Es un generador: suelta el hilo tras cada cuadro (en el
 * obrero corre de corrido; si no hay obrero, se va haciendo de a poquito). Devuelve { D, W, H, C } · C: por celda [u, v, w, h, x0, y0].
 */
export function* hoja(E) {
  const nd = E.d || 5, L = []; let area = 0, mw = 0; for (let i = 0; i < E.n; i++) { const mo = E.m(i), e = E.es ? E.es(i) : E.e || 1; for (let d = 0; d < nd; d++) {
    const a = (d * PI) / 4, [X0, X1, Y0, Y1] = medida(mo, a, e), w = X1 - X0, h = Y1 - Y0, D = new Uint8ClampedArray(w * h * 4); pinta(mo, { a, e, w, h, ax: -X0, ay: -Y0, D, W: w }); let x0 = w, x1 = -1, y0 = h, y1 = -1; for (let y = 0, k = 3; y < h; y++) for (let x = 0; x < w; x++, k += 4) if (D[k]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; } const c = { D, ow: w, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1, px: X0 + x0, py: Y0 + (h - 1 - y1), i: i * nd + d }; L.push(c); area += (c.w + 2) * (c.h + 2); mw = Math.max(mw, c.w); yield null; } }
  const W = Math.max(64, mw + 2, 1 << Math.ceil(Math.log2(Math.sqrt(area * 1.12)))), O = L.slice().sort((a, b) => b.h - a.h); let x = 1, y = 1, f = 0; for (const c of O) { if (x + c.w + 1 > W) { x = 1; y += f + 1; f = 0; } c.u = x; c.v = y; x += c.w + 1; f = Math.max(f, c.h); } const H = y + f + 1, D = new Uint8Array(W * H * 4), C = new Float32Array(L.length * 6); for (const c of L) { for (let j = 0; j < c.h; j++) D.set(c.D.subarray(((c.y + j) * c.ow + c.x) * 4, ((c.y + j) * c.ow + c.x + c.w) * 4), ((c.v + j) * W + c.u) * 4); C.set([c.u, c.v, c.w, c.h, c.px, c.py], c.i * 6); } return { D, W, H, C };
}

/* ═══════════ Formas de pintar la piel ═══════════ */
export const pat = {
  /** Manchas grandes de otro color. */ manchas: (col, s = 0, u = 0.55, f = 2.1) => (x, y, z, q) => (ruido(q.x * f * 2.2 + 9, q.y * f * 1.6 + 4, q.z * f + 7, s) > u ? col : null),
  /** Panza de otro color. */ panza: (col, u = -0.35) => (x, y) => (y < u ? col : null),
  rayas: (col, n = 9, u = 0.45) => (x, y, z, q) => (Math.sin(q.z * n * 6 + Math.sin(q.y * 14) * 0.9) > u && y > -0.35 ? col : null),
  puntos: (col, f = 9, u = 0.68, s = 3) => (x, y, z, q) => (ruido(q.x * f, q.y * f, q.z * f, s) > u ? col : null),
  lomo: (col, u = 0.55) => (x, y) => (y > u ? col : null),
  lana: () => (x, y, z, q) => [null, (ruido(q.x * 17, q.y * 17, q.z * 17, 5) - 0.5) * 1.5],
  hojas: (c2 = null, f = 15, k = 1.9) => (x, y, z, q) => { const r = ruido(q.x * f, q.y * f, q.z * f, 2); return [c2 && r > 0.66 ? c2 : null, (r - 0.5) * k]; },
  corteza: () => (x, y, z, q) => [null, (ruido(q.x * 26, q.y * 7, q.z * 26, 8) - 0.5) * 1.5],
  bandas: (col, n = 30) => (x, y, z, q) => (Math.sin(q.z * n) > 0.35 ? col : null),
  junto: (...L) => (x, y, z, q) => { let c = null, l = 0; for (const f of L) { const r = f(x, y, z, q); if (typeof r === "string") c = r; else if (r) { c = r[0] || c; l += r[1]; } } return [c, l]; },
};

/* ═══════════ De cuatro patas ═══════════ */
/* f: { an: fase del paso (0..1) o null, am: qué tan largo el paso, gal: galope, cab: 0 = cabeza arriba · 1 = pastando, res: respira, sen: sentado, ech: echado } */
export function cuadru(p, f = {}) {
  const M = new Molde(), H = p.H, L = p.L, r = p.r, cab = f.cab || 0, ga = f.gal != null, ph = f.an ?? f.gal ?? 0, am = f.an == null && !ga ? 0 : (f.am || 1) * (ga ? 1.5 : 1), sen = f.sen ? 1 : 0, ech = f.ech ? 1 : 0, c = p.c, bob = (ga ? 0.07 * Math.sin(ph * 2 * PI) : am ? 0.018 * Math.abs(Math.sin(ph * 2 * PI * 2)) : 0) * H - ech * (H - r * 1.35) + (f.res ? 0.006 : 0), yb = H - r + bob, cabeceo = (ga ? 0.16 * Math.cos(ph * 2 * PI) : 0) + sen * 0.62, oT = { pat: p.pat || null, ru: p.ru || 0 };
  const T = (z, y) => { const s = Math.sin(cabeceo), k = Math.cos(cabeceo); return [z * k - y * s * 0.5, yb + y * k + z * s - sen * L * 0.16]; }, PA = p.pan || 1;
  /* el tronco */ const tor = (z, dy, rx, ry, rz) => { const [Z, Y] = T(z, dy); M.bola(0, Y, Z, rx, ry, rz, c, { g: [-cabeceo, 0, 0], ...oT }); }; const R3 = [[-0.28, 0.04, 0.88 * (p.an || 1), 0.97 * (p.an || 1)], [0, -0.03, 0.92 * PA, 0.95 * PA], [0.27, 0.02, 0.86 * (p.pe || 1), 1.0 * (p.pe || 1)]]; for (let i = 0; i <= 8; i++) { const t = i / 4, k = Math.min(1, t | 0), q = t - k, A = R3[k], B = R3[k + 1], sm = q * q * (3 - 2 * q), v = (j) => mix(A[j], B[j], sm); tor(L * mix(A[0], B[0], q), r * v(1), r * v(2), r * v(3), L * 0.25); }
  if (p.lana) for (let i = 0; i < 46; i++) { const u = azar(i, 1) * 2 - 1, t = azar(i, 2) * 2 * PI, k = Math.sqrt(1 - u * u * 0.6); M.bola(Math.cos(t) * r * 0.9 * k, yb + Math.sin(t) * r * 0.86 * k, u * L * 0.46, r * 0.32, r * 0.32, r * 0.32, c, { pat: pat.lana() }); }
  if (p.giba) tor(L * 0.24, r * 0.8, r * 0.5, r * 0.5, L * 0.16);
  /* las patas */ const la = p.la || [0.34, 0.15], pc = p.pc || c, pz = p.pz || "#2c2228", fa = [[-1, -0.36, 0], [-1, 0.34, 0.25], [1, -0.36, 0.5], [1, 0.34, 0.75]], gf = [0, 0.5, 0.1, 0.6];
  fa.forEach(([s, z, o], i) => {
    const del = z > 0, [hz, hy] = T(L * z, -r * 0.25), hx = s * r * 0.52, t = (ga ? ph + gf[i] : ph + o) % 1, ll = hy; let fz, fy; if (ech) { M.hilo([hx * 1.5, r * 0.34, hz], [hx * 1.5, r * 0.2, hz + L * (del ? 0.16 : 0.2)], r * la[0], r * la[1], pc); return; } if (sen && !del) { fz = hz + L * 0.2; fy = 0; } else { const an = Math.cos(t * 2 * PI) * 0.3 * am; fz = L * z + (del ? 0.02 : -0.03) * L + Math.sin(an) * H * 0.62; fy = Math.max(0, Math.sin(t * 2 * PI)) * 0.13 * H * am; }
    const dx = fz - hz, dy = fy - hy, d = Math.hypot(dx, dy), l2 = Math.max(d * 0.5, H * (del ? 0.345 : 0.36)), do2 = Math.sqrt(Math.max(0, l2 * l2 - d * d * 0.25)) * (del ? 0.75 : 1), sg = del ? 1 : -1, kz = (hz + fz) / 2 + (-dy / d) * do2 * sg * (del ? 0.7 : 1), ky = (hy + fy) / 2 + (dx / d) * do2 * sg; void ll;
    M.hilo([hx, hy, hz], [hx * 1.02, ky, kz], r * la[0], r * la[1] * 1.15, c, { pat: p.pat }); M.hilo([hx * 1.02, ky, kz], [hx, fy + r * la[1] * 0.9, fz], r * la[1] * 1.1, r * la[1] * 0.85, pc); M.bola(hx, fy + r * la[1] * 0.55, fz + r * 0.07, r * la[1] * 1.15, r * la[1] * 0.75, r * la[1] * 1.45, pz);
  });
  /* el cuello y la cabeza */
  const cl = p.cl, ca = mix(p.ca ?? 0.8, -1.05, cab) + (ga ? -0.12 * Math.cos(ph * 2 * PI) : 0) + sen * 0.35, [nz, ny] = T(L * 0.4, r * 0.34), hz = nz + Math.cos(ca) * cl, hy = Math.max((p.hs[1] + 0.02) * (ech ? 1 : 0.9), ny + Math.sin(ca) * cl) + (am && !ga ? 0.012 * H * Math.sin(ph * 4 * PI) : 0); M.hilo([0, ny - r * 0.1, nz - L * 0.06], [0, hy, hz], r * (p.nk || [0.6, 0.4])[0], r * (p.nk || [0.6, 0.4])[1], p.cn || c, { pat: p.pat });
  const [hw, hh, hl] = p.hs, pi = mix(p.hp ?? -0.35, -1.0, cab), sp = Math.sin(pi), cp = Math.cos(pi), P = (x, y, z) => [x, hy + y * cp + z * sp, hz + z * cp - y * sp], G = [-pi, 0, 0], ch = p.cc || c; M.bola(...P(0, 0, hl * 0.2), hw, hh, hl, ch, { g: G, pat: p.pch || p.pat });
  if (p.sn) { const [sw, sh, sl, sc] = p.sn; M.bola(...P(0, -hh * 0.22, hl * 0.95 + sl * 0.45), sw, sh, sl, sc || ch, { g: G }); M.bola(...P(0, -hh * 0.1, hl * 0.95 + sl * 1.35), sw * (p.nar || 0.5), sh * 0.42, sl * 0.25, p.nc || "#2b1f26", { g: G, filo: 0 }); }
  for (const s of [-1, 1]) { const oj = p.oj || 0.02; M.bola(...P(s * hw * 0.86, hh * 0.24, hl * 0.62), oj, oj * 1.15, oj, f.duer ? p.c : "#1c1420", { lz: -2, filo: 0 }); if (!f.duer) M.bola(...P(s * hw * 0.93, hh * 0.42, hl * 0.68), oj * 0.3, oj * 0.3, oj * 0.3, "#ffffff", { lz: 2, filo: 0 });
    const [or, ow, oh, oc] = p.or || ["punta", 0.03, 0.06]; if (or === "punta") { M.hilo(P(s * hw * 0.62, hh * 0.7, 0), P(s * hw * 0.84, hh * 0.7 + oh, -hl * 0.1), ow, ow * 0.34, oc || ch, { filo: 0.5 }); } else if (or === "larga") { M.arco(P(s * hw * 0.5, hh * 0.7, -hl * 0.1), P(s * hw * 0.7, hh + oh * 0.6, -hl * 0.3), P(s * hw * 0.85, hh + oh, -hl * 0.55), ow, ow * 0.75, oc || ch, { filo: 0.5, lz: 0.15 }); } else if (or === "caida") M.bola(...P(s * hw * 1.12, hh * 0.12, -hl * 0.05), ow * 0.5, oh, ow, oc || ch, { g: [0.1, 0, s * 0.35] }); else if (or === "lado") M.bola(...P(s * (hw + ow * 0.7), hh * 0.5, -hl * 0.1), ow, oh, ow * 0.5, oc || ch, { g: [0, s * 0.3, s * 0.35] }); else if (or === "bola") M.bola(...P(s * hw * 0.72, hh * 0.92, -hl * 0.1), ow, oh, ow * 0.5, oc || ch);
    if (p.cu) { const [cl2, cr, cf] = p.cu; if (cf === "venado") { const A = P(s * hw * 0.45, hh * 0.85, -hl * 0.05), B = [A[0] + s * cl2 * 0.5, A[1] + cl2 * 0.55, A[2] - cl2 * 0.3], E = [A[0] + s * cl2 * 0.45, A[1] + cl2 * 1.15, A[2] + cl2 * 0.1]; M.arco(A, B, E, cr, cr * 0.6, "#a98c6a"); M.hilo([B[0] - s * cl2 * 0.12, B[1] - cl2 * 0.1, B[2] + cl2 * 0.1], [B[0] - s * cl2 * 0.05, B[1] + cl2 * 0.35, B[2] + cl2 * 0.35], cr * 0.8, cr * 0.4, "#a98c6a"); M.hilo(B, [B[0] + s * cl2 * 0.25, B[1] + cl2 * 0.4, B[2] - cl2 * 0.1], cr * 0.8, cr * 0.4, "#a98c6a"); } else if (cf === "rizo") { M.arco(P(s * hw * 0.6, hh * 0.8, 0), P(s * (hw + cl2), hh * 1.2, -hl * 0.6), P(s * (hw + cl2 * 0.8), -hh * 0.3, 0), cr, cr * 0.5, "#c9b48e"); } else M.arco(P(s * hw * 0.6, hh * 0.75, -hl * 0.05), P(s * (hw * 0.8 + cl2), hh * 0.9, 0), P(s * (hw * 0.7 + cl2), hh * 0.9 + cl2 * 0.9, hl * 0.15), cr, cr * 0.4, "#e4d6b8"); } }
  if (p.cri) for (let i = 0; i < 9; i++) { const t = i / 8; M.bola(0, mix(ny + r * 0.42, hy + hh * 0.9, t), mix(nz - L * 0.1, hz - hl * 0.1, t) - r * 0.18, r * 0.13, r * 0.24, r * 0.2, p.cri, { ru: 0.6 }); }
  if (p.copete) M.bola(...P(0, hh * 1.0, hl * 0.25), hw * 0.45, hh * 0.35, hl * 0.35, p.cri, { ru: 0.5 });
  if (p.barba) M.hilo(P(0, -hh * 0.8, hl * 0.9), P(0, -hh * 1.9, hl * 0.8), hw * 0.28, hw * 0.1, p.barba);
  if (p.coll) M.bola(0, mix(ny, hy, 0.62), mix(nz, hz, 0.62), r * 0.5, r * 0.16, r * 0.5, p.coll, { g: [0.7, 0, 0] });
  /* la cola */ if (p.co) { const [l, r0, r1, an, cu, tip] = p.co, [tz, ty] = T(-L * 0.47, r * 0.45), me = Math.sin((f.cola ?? ph) * 2 * PI) * (f.cola != null ? 0.55 : 0.18), a1 = an + (ga ? 0.7 : 0), x1 = me * l * 0.5, B = [x1 * 0.6, ty + Math.sin(a1) * l * 0.5, tz - Math.cos(a1) * l * 0.5], E = [x1, B[1] + Math.sin(a1 + cu) * l * 0.55, B[2] - Math.cos(a1 + cu) * l * 0.55]; M.arco([0, ty, tz], B, E, r0, r1, p.ct || c, { n: 4, pat: p.pct, filo: r0 < 0.045 ? 0.5 : 1 }); if (tip) { const k = p.esp ? 1.02 : 1.5; M.bola(E[0], E[1], E[2], r1 * k, r1 * k, r1 * (p.esp ? 1 : 1.9), tip, { ru: 0.4 }); if (p.esp) M.hilo(E, [E[0], E[1] + Math.sin(a1 + cu) * r1 * 1.3, E[2] - Math.cos(a1 + cu) * r1 * 1.3], r1, r1 * 0.35, tip); } }
  if (p.ubre) M.bola(0, yb - r * 0.95, -L * 0.2, r * 0.34, r * 0.2, r * 0.34, "#e9a8a4"); if (p.mas) p.mas(M, { yb, r, L, P, hw, hh, hl, hy, hz }); return M;
}

/* ═══════════ Con alas ═══════════ */
/* f: { ala: null plegadas · radianes (arriba +), pic: picotea 0..1, an: fase al andar } */
export function ave(p, f = {}) {
  const M = new Molde(), s0 = p.s, vu = f.ala != null, pic = f.pic || 0, in2 = vu ? 0.08 : (p.in ?? 0.5) - pic * 0.9, pl = vu ? 0 : p.pl * s0, r = p.r * s0, L = p.L * s0, yb = pl + r * 0.9 + (f.an != null ? Math.abs(Math.sin(f.an * 2 * PI)) * 0.02 * s0 * 2 : 0), si = Math.sin(in2), co = Math.cos(in2), Q = (x, y, z) => [x, yb + y * co + z * si, z * co - y * si], g = [-in2, 0, 0]; M.bola(0, yb, 0, r * 0.92, r, L * 0.5, p.c, { g, pat: p.pat || (p.pa ? pat.panza(p.pa, -0.1) : null) });
  const hr = p.hr * s0, nk = (p.cu || 0.2) * s0, hP = Q(0, r * 0.5 + nk * (vu ? 0.1 : 0.75) * (1 - pic * 1.3), L * 0.4 + nk * (vu ? 0.9 : 0.35) + pic * nk * 0.6); M.hilo(Q(0, r * 0.2, L * 0.3), hP, r * (p.nk || 0.55), hr * 0.72, p.cn || p.cc || p.c); M.bola(...hP, hr, hr, hr * 1.1, p.cc || p.c, { pat: p.pch || null }); const pi = -0.1 - pic * 0.9; const [bl, br, bc, bg] = p.pi; M.hilo([0, hP[1] - hr * 0.1, hP[2] + hr * 0.8], [0, hP[1] - hr * 0.1 + Math.sin(pi) * bl * s0 - (bg || 0) * s0, hP[2] + hr * 0.8 + Math.cos(pi) * bl * s0], br * s0, br * s0 * 0.35, bc, { filo: 0 });
  for (const s of [-1, 1]) M.bola(s * hr * 0.8, hP[1] + hr * 0.18, hP[2] + hr * 0.5, 0.012 * (p.ojo || 1), 0.014 * (p.ojo || 1), 0.012 * (p.ojo || 1), "#17111c", { lz: -2, filo: 0 });
  if (p.cre) { const [n, h, cc] = p.cre; for (let i = 0; i < n; i++) M.bola(0, hP[1] + hr * (0.9 + 0.3 * Math.sin((i / n) * PI)) + h * s0 * 0.4, hP[2] + hr * (0.6 - i * 0.55), hr * 0.18, h * s0 * 0.6, hr * 0.34, cc, { g: [0.5, 0, 0] }); } if (p.bar) M.bola(0, hP[1] - hr * 1.05, hP[2] + hr * 0.7, hr * 0.2, hr * 0.4, hr * 0.24, p.bar, { filo: 0 });
  /* cola */ { const [cl, cw, cc, up] = p.co; const B = Q(0, r * 0.15, -L * 0.45); for (let i = -1; i <= 1; i++) M.bola(B[0] + i * cw * s0 * 0.5 * (vu ? 1.3 : 0.7), B[1] + Math.sin(up ?? -0.1) * cl * s0 * 0.5, B[2] - Math.cos(up ?? 0) * cl * s0 * 0.45, cw * s0 * 0.42, 0.012, cl * s0 * 0.55, cc || p.c, { g: [up ?? -0.1, -i * 0.25, 0] }); }
  /* alas */ const ac = p.ca || p.c, a2 = p.ca2 || ac; for (const s of [-1, 1]) { if (!vu) { const A = Q(s * r * 0.8, r * 0.16, -L * 0.06); M.bola(...A, r * 0.24, r * 0.66, L * 0.42, ac, { g: [-in2 - 0.12, s * 0.1, 0], pat: p.pal || null }); const B = Q(s * r * 0.66, r * 0.12, -L * 0.4); M.bola(...B, r * 0.16, r * 0.3, L * 0.26, a2, { g: [-in2 - 0.1, 0, 0] }); } else { const W = p.en * s0 * 0.5, al = f.ala, m = 7, cw = p.cw * s0; for (let i = 0; i < m; i++) { const t = (i + 0.6) / m, an = al * (t < 0.4 ? 0.75 : 1.15), x = s * (r * 0.5 + W * t * Math.cos(an)), y = yb + r * 0.35 + Math.sin(an) * W * t, z = L * 0.12 - t * t * W * 0.26; M.bola(x, y, z, (W / m) * 0.95, 0.013, cw * (1 - 0.55 * t * t) * 0.5, t > 0.62 ? a2 : ac, { g: [0.06, 0, s * an], pat: p.pal || null }); } } }
  if (!vu) for (const s of [-1, 1]) { const ph = f.an == null ? 0 : Math.sin(f.an * 2 * PI + (s > 0 ? PI : 0)), z = ph * 0.3 * pl; M.hilo([s * r * 0.42, pl + r * 0.15, 0], [s * r * 0.42, 0.01, z], (p.gr || 0.05) * s0, (p.gr || 0.05) * s0 * 0.8, p.cp || "#8a6a3c", { filo: 0 }); M.bola(s * r * 0.42, 0.008, z + 0.02 * s0 * 2, 0.03 * s0 * 2 * (p.pie || 0.5), 0.008, 0.05 * s0 * 2 * (p.pie || 0.5), p.cp || "#8a6a3c", { filo: 0 }); }
  if (p.mas) p.mas(M, { yb, r, L, hP, hr, s0, vu }); return M;
}
