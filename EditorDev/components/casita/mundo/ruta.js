/**
 * (Fase 132) POR DÓNDE SE VA: tocas un punto y tu monito llega rodeando lo que haya, igual que en su casa. De cerca busca en una
 * cuadrícula de 40 cm con el mismo piso y los mismos choques con los que camina; de lejos («ir caminando al pueblo») prefiere los
 * caminos, las calles y los puentes, y cada tramo lo vuelve a buscar de cerca.
 */
import { lim } from "./base.js";
import { CARRETERAS, VEREDAS, CALLES, orilla, LADO, MEDIO } from "./trazo.js";

const P = 0.4, R = 0.3, HONDO = 1.05, G = 4, NG = LADO / 4, llave = (i, j) => (i + 4096) * 8192 + (j + 4096), D8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
/** Un montón: sale primero el de menor costo. */
class Monton { constructor() { this.k = []; this.p = []; } get n() { return this.k.length; } mete(k, p) { const A = this.k, B = this.p; let i = A.length; A.push(k); B.push(p); while (i) { const q = (i - 1) >> 1; if (B[q] <= p) break; A[i] = A[q]; B[i] = B[q]; i = q; } A[i] = k; B[i] = p; } saca() { const A = this.k, B = this.p, r = A[0], k = A.pop(), p = B.pop(), n = A.length; if (!n) return r; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && B[c + 1] < B[c]) c++; if (B[c] >= p) break; A[i] = A[c]; B[i] = B[c]; i = c; } A[i] = k; B[i] = p; return r; } }

export class Ruta {
  constructor(m) { this.m = m; this.F = m.F; this.T = m.T; this.g = null; }
  /** ¿Cabe ahí parado, viniendo del alto y? { y, c (cuánto cuesta pasar) } o null. */
  pisa(x, z, y) {
    const F = this.F, s = F.suelo(x, z, y, 0.6); if (!s || s.y < y - 1.7 || Math.abs(x) > 585 || Math.abs(z) > 585) return null; if (s.t === "cueva") { const h = F.techo(x, z); if (h != null && h - s.y < 1.4) return null; }
    const p = (this._p ||= { x: 0, y: 0, z: 0 }); p.x = x; p.y = s.y; p.z = z; if (F.separa(p, R, 1.5) && Math.hypot(p.x - x, p.z - z) > 0.07) return null; let c = 1; if (s.t === "tierra") { const w = this.T.agua(x, z); if (w > -90 && w - s.y > HONDO) c = 3; else if (w > -90 && w - s.y > 0.4) c = 1.6; } return { y: s.y, c, t: s.t };
  }
  /** ¿Se sube de uno al otro? (Las cuestas muy paradas no.) */
  _sube(a, b, d) { const h = b.y - a.y; return h <= 0.58 && h >= -1.7 && !(b.t === "tierra" && h > 0.02 && h / d > 1.1 && b.c < 2); }
  /** Derechito: ¿se llega sin rodear? Devuelve el alto al llegar, o null. */
  recta(ax, az, ay, bx, bz, caro = 1.1) { const d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / 0.28)); let a = { y: ay, c: 1 }; for (let i = 1; i <= n; i++) { const t = i / n, q = this.pisa(ax + (bx - ax) * t, az + (bz - az) * t, a.y); if (!q || q.c > caro || !this._sube(a, q, d / n)) return null; a = q; } return a.y; }
  /** De donde estás a (x, z): los puntos por donde pasar. Si no se puede llegar, hasta lo más cerquita. */
  cerca(ax, ay, az, bx, bz, by = null, tope = 8000) {
    const ok = (y) => y != null && (by == null || Math.abs(y - by) < 0.9); if (ok(this.recta(ax, az, ay, bx, bz))) return { P: [[bx, bz]], llega: true }; const N = new Map(), M = new Monton(), I = (v) => Math.round(v / P), fi = I(bx), fj = I(bz), h = (i, j) => { const a = Math.abs(i - fi), b = Math.abs(j - fj); return (Math.max(a, b) + 0.414 * Math.min(a, b)) * 1.02; };
    const i0 = I(ax), j0 = I(az), k0 = llave(i0, j0); N.set(k0, { i: i0, j: j0, y: ay, c: 1, t: "", g: 0, de: null, ya: false, x: ax, z: az }); M.mete(k0, h(i0, j0)); let mejor = N.get(k0), mh = h(i0, j0), lej = mh + 75, u = 0, fin = null;
    while (M.n && u++ < tope) { const k = M.saca(), a = N.get(k); if (a.ya) continue; a.ya = true; const ha = h(a.i, a.j); if (ha < mh && a.c < 2) { mh = ha; mejor = a; } if (ha < 1.5 && (by == null || Math.abs(a.y - by) < 0.9)) { fin = a; break; } if (ha > lej) continue;
      for (const [di, dj, l] of D8) { const i = a.i + di, j = a.j + dj, kk = llave(i, j); let b = N.get(kk); if (b === undefined) { const q = this.pisa(i * P, j * P, a.y); b = q ? { i, j, y: q.y, c: q.c, t: q.t, g: 1e9, de: null, ya: false, x: i * P, z: j * P } : null; N.set(kk, b); } if (!b || b.ya || !this._sube(a, b, l * P)) continue; if (di && dj) { const q1 = N.get(llave(a.i + di, a.j)), q2 = N.get(llave(a.i, a.j + dj)); if (q1 === null || q2 === null) continue; } const g = a.g + l * (a.c + b.c) * 0.5; if (g >= b.g) continue; b.g = g; b.de = a; M.mete(kk, g + h(i, j)); } }
    const L = []; for (let a = fin || mejor; a; a = a.de) L.push(a); L.reverse(); if (L.length < 2 && !fin) return { P: [], llega: false }; const S = []; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 34); while (j > i + 1 && this.recta(L[i].x, L[i].z, L[i].y, L[j].x, L[j].z, Math.max(1.1, L[i].c, L[j].c)) == null) j--; S.push([L[j].x, L[j].z]); i = j; } if (fin && this.recta(fin.x, fin.z, fin.y, bx, bz, 3) != null) { if (S.length && Math.hypot(S[S.length - 1][0] - bx, S[S.length - 1][1] - bz) < 0.7) S.pop(); S.push([bx, bz]); } return { P: S, llega: !!fin };
  }
  /** El mapa grueso (de 4 en 4 metros): 0 = no se pasa; lo demás, lo que cuesta. Se arma una vez, al pedir el primer viaje. */
  _grueso() {
    if (this.g) return this.g; const g = (this.g = new Float32Array(NG * NG)), T = this.T, pon = (x, z, c) => { const i = Math.floor((x + MEDIO) / G), j = Math.floor((z + MEDIO) / G); if (i >= 0 && j >= 0 && i < NG && j < NG) g[j * NG + i] = c; };
    for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { const x = (i + 0.5) * G - MEDIO, z = (j + 0.5) * G - MEDIO, y = T.alto(x, z), w = T.agua(x, z); let c = 1.5; if (z > orilla(x) + 2 || Math.abs(x) > 935 || Math.abs(z) > 935 || (w > -90 && w - y > 0.7)) c = 0; else { const n = T.normal(x, z).y; if (n < 0.62) c = 0; else if (n < 0.8) c = 5; if (c && T.pinta(x, z).bosque > 0.5) c += 0.9; } g[j * NG + i] = c; }
    const B = this.F.B, p = { x: 0, y: 0, z: 0 }; for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { if (!g[j * NG + i]) continue; p.x = (i + 0.5) * G - MEDIO; p.z = (j + 0.5) * G - MEDIO; if (!B.has((Math.floor(p.x / 8) + 512) * 1024 + Math.floor(p.z / 8) + 512)) continue; const x = p.x, z = p.z; p.y = T.alto(x, z) + 0.1; this.F.separa(p, 0.5, 1.5); if (Math.hypot(p.x - x, p.z - z) > 0.2) g[j * NG + i] = 9; }
    const traza = (L, c) => { for (let i = 0; i < L.length - 1; i++) { const [x0, z0] = L[i], [x1, z1] = L[i + 1], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5)); for (let k = 0; k <= n; k++) pon(x0 + ((x1 - x0) * k) / n, z0 + ((z1 - z0) * k) / n, c); } }, pts = (p2) => (Array.isArray(p2[0]) ? p2 : Array.from({ length: p2.length / 2 }, (_, i) => [p2[i * 2], p2[i * 2 + 1]]));
    for (const q of CARRETERAS) { const L = this.m.vias?.[q.id]?.L; traza(L ? L : pts(q.p), 0.8); } for (const q of CALLES) if (q.p) traza(pts(q.p), 0.7); for (const q of VEREDAS) traza(pts(q.p), 0.65); return g;
  }
  /** Un viaje largo: puntos cada tanto, por los caminos. */
  lejos(ax, az, bx, bz) {
    const g = this._grueso(), I = (v) => lim(Math.floor((v + MEDIO) / G), 0, NG - 1), libre = (i, j) => { for (let r = 0; r < 22; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && i + a >= 0 && j + b >= 0 && i + a < NG && j + b < NG && g[(j + b) * NG + i + a] > 0) return (j + b) * NG + i + a; return -1; }, A = libre(I(ax), I(az)), B = libre(I(bx), I(bz)); if (A < 0 || B < 0) return null;
    const c = new Float32Array(NG * NG).fill(1e9), de = new Int32Array(NG * NG).fill(-1), ya = new Uint8Array(NG * NG), M = new Monton(), bi = B % NG, bj = (B / NG) | 0, h = (i, j) => Math.hypot(i - bi, j - bj) * 0.65; c[A] = 0; M.mete(A, 0); while (M.n) { const k = M.saca(); if (k === B) break; if (ya[k]) continue; ya[k] = 1; const i = k % NG, j = (k / NG) | 0; for (const [a, b, l] of D8) { const x = i + a, z = j + b; if (x < 0 || z < 0 || x >= NG || z >= NG) continue; const q = z * NG + x, w = g[q]; if (!w || ya[q]) continue; const n = c[k] + l * (w + g[k]) * 0.5; if (n < c[q]) { c[q] = n; de[q] = k; M.mete(q, n + h(x, z)); } } }
    if (c[B] > 1e8) return null; const L = []; for (let k = B; k >= 0; k = de[k]) L.push([((k % NG) + 0.5) * G - MEDIO, (((k / NG) | 0) + 0.5) * G - MEDIO]); L.reverse(); const S = L.filter((_, i) => i && i % 2 === 0); S.push([bx, bz]); return S;
  }
}
