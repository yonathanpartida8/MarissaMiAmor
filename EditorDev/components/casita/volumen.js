/**
 * LOS CUATRO LADOS DE VERDAD (Fase 124): lo que girar.js necesita para que una cosa girada se vea dibujada y no
 * estirada.
 *
 *   · LAS SUELTAS: lo que está puesto encima de un mueble (la lámpara del buró, las macetas del fregadero, la compu del
 *     escritorio) ya no se estira de enfrente a atrás en rayas: cada cosa tiene su propio volumen, redondo o de caja,
 *     en su lugar de la cubierta. Lo redondo se ve igual de bonito por los cuatro lados.
 *   · LAS PIELES: el costado y la espalda de cada cosa son dibujos propios, cuadrito por cuadrito, con el mismo lienzo
 *     de los frentes (catalogo/lienzo.js). Las de cada cosa están en catalogo/pieles.js; lo que no tiene la suya lleva
 *     una según de qué está hecho (tablero con marco si es madera, chapa con su junta si es un aparato, cojín con
 *     costuras si es tela). Nunca se transparenta lo de enfrente.
 *
 * Las letras propias de una piel (además de la paleta de pixel.js), tomadas de los colores que ya tiene la cosa:
 *   α β γ δ ε   su color principal, de oscuro a claro (γ es el de siempre)
 *   κ λ μ ν ξ   su segundo color (la cubierta, el zoclo)
 */
import { PAL, rampa } from "./catalogo/pixel.js";
import { lienzo } from "./catalogo/lienzo.js";
import { M, materiales, rasgos, materialDe } from "./acabado.js";
import { PIELES } from "./catalogo/pieles.js";

const hexa = (c) => "#" + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
const deHex = (t) => { const m = /^#?([0-9a-f]{6})$/i.exec(t || ""), r = /rgb\((\d+),\s*(\d+),\s*(\d+)/.exec(t || ""); if (r) return [+r[1], +r[2], +r[3]]; if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** Un tono (k < 1 más oscuro y tantito frío, como la sombra de la casita; k > 1 hacia la luz cálida). */
const matiz = (c, k) => (k < 1 ? [c[0] * k, c[1] * k * 0.98, c[2] * k + (1 - k) * 26] : [c[0] + (255 - c[0]) * (k - 1), c[1] + (250 - c[1]) * (k - 1), c[2] + (240 - c[2]) * (k - 1)]);
const dif = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

/** De un lienzo de letras a colores y materiales: { c: RGBA, mat, reg }. */
function hornear(d, L, pal, matLetra, C) {
  const { W, H, G } = L, c = new Uint8ClampedArray(W * H * 4), memo = new Map(), fijos = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = G[y][x];
    if (ch === ".") continue;
    let t = memo.get(ch);
    if (t === undefined) { t = Array.isArray(pal[ch]) ? pal[ch] : deHex(pal[ch]); memo.set(ch, t); if (t && matLetra[ch] != null) { const r = t.map((q) => Math.max(0, Math.min(255, Math.round(q)))); fijos.set((r[0] << 16) | (r[1] << 8) | r[2], matLetra[ch]); } }
    if (!t) continue;
    const k = (y * W + x) * 4;
    c[k] = Math.round(t[0]); c[k + 1] = Math.round(t[1]); c[k + 2] = Math.round(t[2]); c[k + 3] = 255;
  }
  let mats = { mat: new Uint8Array(W * H), reg: new Int32Array(W * H) };
  try { mats = materiales({ ...d, pixel: true }, c, W, H, C, fijos); } catch (e) { /* sin acabado */ }
  return { c, mat: mats.mat, reg: mats.reg, W, H };
}

/** Una vista completa dibujada (filas de letras) con sus colores y materiales. */
export function hojaDe(d, filas, C, extra) {
  const L = { W: filas[0].length, H: filas.length, G: filas };
  return hornear(d, L, { ...PAL, ...(C ? rampa(C) : {}), ...(typeof extra === "function" ? extra(C || "#ff9cbf") : extra || {}) }, {}, C);
}

/** Lo que está puesto encima: sus partes y a cuál pertenece cada cuadrito. */
export function sueltas(d, W, H, D, op) {
  const P = PIELES[d.k], cfg = P?.sueltas ?? d.sueltas, lista = [];
  const vT = P?.encima ?? d.encima ?? 0;
  if (!vT && !cfg) return null;
  const de = new Uint8Array(W * H);
  const agrega = (s) => {
    const z0 = s.z?.[0] ?? 0.5, z1 = s.z?.[1] ?? 0.8, t = { ...s, id: lista.length + 1, zA: Math.max(0, Math.floor(z0 * D)), zB: Math.min(D - 1, Math.max(Math.floor(z0 * D), Math.ceil(z1 * D) - 1)), fila: [] };
    t.zc = (t.zA + t.zB + 1) / 2; t.rz = Math.max(1, (t.zB - t.zA + 1) / 2);
    let u0 = 1e9, u1 = -1, v0 = 1e9, v1 = -1;
    for (let v = 0; v < H; v++) { let a = -1, b = -1; for (let u = 0; u < W; u++) if (de[v * W + u] === t.id) { if (a < 0) a = u; b = u; } if (a >= 0) { t.fila[v] = [a, b]; u0 = Math.min(u0, a); u1 = Math.max(u1, b); v0 = Math.min(v0, v); v1 = v; } }
    if (u1 < 0) return;
    Object.assign(t, { u0, u1, v0, v1, uc: (u0 + u1 + 1) / 2, r: (u1 - u0 + 1) / 2 });
    t.kz = Math.max(1, t.r / t.rz); lista.push(t);
  };
  // Las que dice su ficha: un rectángulo del dibujo cada una.
  for (const s of cfg || []) {
    const id = lista.length + 1;
    for (let v = s.v[0]; v <= s.v[1]; v++) for (let u = s.u[0]; u <= s.u[1]; u++) if (u < W && v < H && op[v * W + u] && !de[v * W + u] && (!s.si || s.si(u, v))) de[v * W + u] = id;
    agrega({ f: "redondo", z: P?.zEncima || [0.5, 0.86], ...s });
  }
  // Y las demás, solas: cada grupito de cuadritos juntos arriba de la cubierta.
  for (let q = 0; q < W * vT; q++) {
    if (de[q] || !op[q]) continue;
    const id = lista.length + 1, pila = [q];
    de[q] = id;
    while (pila.length) { const p = pila.pop(), i = p % W, j = (p / W) | 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= W || y >= vT) continue; const t = y * W + x; if (op[t] && !de[t]) { de[t] = id; pila.push(t); } } }
    agrega({ f: "redondo", z: P?.zEncima || [0.5, 0.86] });
  }
  return lista.length ? { de, lista } : null;
}
/** ¿Está este cuadrito dentro de una suelta? */
export function enSuelta(s, u, v, z) {
  const f = s.fila[v];
  if (!f || u < f[0] || u > f[1]) return false;
  if (s.f !== "redondo") return z >= s.zA && z <= s.zB;
  const uc = (f[0] + f[1] + 1) / 2, r = (f[1] - f[0] + 1) / 2;
  return Math.hypot(u + 0.5 - uc, (z + 0.5 - s.zc) * s.kz) <= r + 0.35;
}

/** Los datos de una cosa para dibujar sus pieles: sus colores, sus franjas, dónde empieza y dónde están sus patas. */
function ficha(d, q) {
  const { W, H, D, src, op, C, de, izq, der, dorso, vPatas, patita, caja, asiento, vSeat, brz, vBrazo, mat } = q;
  const suelta = (v) => { if (!de) return false; let hay = false; for (let u = 0; u < W; u++) if (op[v * W + u]) { if (!de[v * W + u]) return false; hay = true; } return hay; };
  let v0 = 0; while (v0 < H - 1 && (suelta(v0) || !izq[v0])) v0++;
  let v1 = H - 1; while (v1 > v0 && !izq[v1]) v1--;
  // Sus franjas (de su orilla de enfrente): color, de dónde a dónde y de qué son.
  const R = rasgos(d), rampaC = d.pixel && C ? new Set([...Object.values(rampa(C)), C].map((t) => deHex(t)?.join(","))) : null, bandas = [];
  for (let v = v0; v <= v1; v++) {
    const c = izq[v] || der[v]; if (!c) continue;
    const u = bandas[bandas.length - 1];
    if (u && dif(u.c, c) < 46 && u.v1 === v - 1) u.v1 = v; else bandas.push({ v0: v, v1: v, c });
  }
  const pat = Math.min(vPatas, v1 + 1), cuenta = new Map();
  for (const b of bandas) { const k = b.c.join(","), n = Math.max(0, Math.min(b.v1, pat - 1) - b.v0 + 1); cuenta.set(k, (cuenta.get(k) || 0) + n); }
  const orden = [...cuenta].sort((a, b) => b[1] - a[1]).map(([k]) => k.split(",").map(Number));
  const uno = orden[0] || dorso, dos = orden.find((c) => dif(c, uno) > 60) || matiz(uno, 0.8);
  const matDe = (c) => { const cc = c.map(Math.round); let m = materialDe(cc[0], cc[1], cc[2], d.pixel ? R : { ...R, pixel: false }, rampaC); if (m === M.PINTADO && R.madera && !R.textil) m = M.MADERA_PINTADA; return m; };
  // (El material, por mayoría de los cuadritos de ese color en su dibujo.)
  const matMayor = (c) => { const n = {}; for (let k = 0; k < W * H; k++) if (op[k] && Math.abs(src[k * 4] - c[0]) + Math.abs(src[k * 4 + 1] - c[1]) + Math.abs(src[k * 4 + 2] - c[2]) < 24 && mat) n[mat[k]] = (n[mat[k]] || 0) + 1; const l = Object.entries(n).sort((a, b) => b[1] - a[1]); return l.length ? +l[0][0] : matDe(c); };
  const m1 = matMayor(uno), m2 = matMayor(dos);
  const pal = { ...PAL, ...rampa(C || PIELES[d.k]?.color || hexa(uno)) }, ml = {};
  const tonos = (letras, c, m) => [0.62, 0.8, 1, 1.13, 1.32].forEach((k, i) => { pal[letras[i]] = k === 1 ? c : matiz(c, k); ml[letras[i]] = m; });
  tonos("αβγδε", uno, m1); tonos("κλμνξ", dos, m2);
  // Cada franja con su letra (las que no son ni el principal ni el segundo llevan una propia).
  let n = 0;
  for (const b of bandas) { b.m = matMayor(b.c); if (dif(b.c, uno) < 30) b.l = "γ"; else if (dif(b.c, dos) < 30) b.l = "μ"; else { b.l = String.fromCharCode(0xe000 + n++); pal[b.l] = b.c; ml[b.l] = b.m; } }
  // De dónde a dónde llega el cuerpo en cada renglón (sin lo suelto).
  const a = new Int16Array(H).fill(-1), b = new Int16Array(H).fill(-1);
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) if (op[v * W + u] && !(de && de[v * W + u])) { if (a[v] < 0) a[v] = u; b[v] = u; }
  const letra = (v) => bandas.find((x) => v >= x.v0 && v <= x.v1)?.l || "γ";
  /** Un color cualquiera como letra (para tomarlo de un cuadrito del frente). */
  const deFrente = (u, v) => { if (u < 0 || v < 0 || u >= W || v >= H || !op[v * W + u]) return null; const k = (v * W + u) * 4, l = String.fromCharCode(0xe100 + n++); pal[l] = [src[k], src[k + 1], src[k + 2]]; if (mat) ml[l] = mat[v * W + u]; return l; };
  // Copias de su frente (para lo que se ve igual por atrás: un vidrio, unas rejas): al revés, o un pedazo tal cual.
  const copia = (L, x, y, u, v) => { if (u < 0 || v < 0 || u >= W || v >= H || !op[v * W + u]) return; const k = (v * W + u) * 4, cl = (src[k] << 16) | (src[k + 1] << 8) | src[k + 2]; let l = vistos.get(cl); if (!l) { l = deFrente(u, v); vistos.set(cl, l); } L.pon(x, y, l); }, vistos = new Map();
  const espejo = (L, x0 = 0, y0 = 0, x1 = W - 1, y1 = H - 1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) copia(L, x, y, W - 1 - x, y); };
  const pedazo = (L, x0, y0, x1, y1, u0, v0 = y0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) copia(L, x, y, u0 + x - x0, v0 + y - y0); };
  /** La silueta de atrás: `borde` a menos de `g` cuadritos de la orilla y `fondo` adentro (entre los renglones y0–y1). */
  const silueta = (L, borde, fondo, g = 1, y0 = 0, y1 = H - 1) => { const en = (x, y) => x >= 0 && y >= y0 && x < W && y <= y1 && op[y * W + W - 1 - x]; for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) { if (!en(x, y)) continue; let o = false; for (let a = -g; a <= g && !o; a++) for (let b = -g; b <= g; b++) if (Math.abs(a) + Math.abs(b) <= g && !en(x + a, y + b)) { o = true; break; } L.pon(x, y, o ? borde : fondo); } };
  const color = (hex, m = null, k = 1) => { const l = String.fromCharCode(0xe800 + n++); pal[l] = matiz(deHex(hex) || uno, k); if (m != null) ml[l] = m; return l; };
  return { W, H, D, C, d, pal, ml, v0, v1, bandas, vPatas: pat, patita, a, b, m1, m2, caja, asiento, vSeat, brz, vBrazo, letra, deFrente, espejo, pedazo, silueta, color, M, matiz, uno, dos };
}
const MADERAS = [M.MADERA, M.MADERA_PINTADA], TELAS = [M.TELA, M.CUERO];

/** La base de una piel: cada renglón con el color que le toca. `a`, `b`: hasta dónde llega. */
function base(L, S, de, hasta) { for (let v = S.v0; v <= S.v1; v++) { const l = S.letra(v), A = de ? de(v) : 0, B = hasta ? hasta(v) : L.W - 1; if (A >= 0) L.caja(A, v, B, v, l); } }
const OSC = { γ: ["α", "β", "γ", "δ", "ε"], μ: ["κ", "λ", "μ", "ν", "ξ"] };

/** Un mueble entero de un solo cuerpo (sin franjas): el costado con sus dos tableros, o la espalda con su bastidor. */
export function enteroLado(L, S, T = OSC.γ, y0 = S.v0, y1 = S.vPatas - 1) { const w = L.W; for (let y = y0; y <= y1; y++) L.caja(0, y, w - 1, y, T[2]); unTablero(L, w, y0, y1, T); L.caja(0, y0, w - 1, y0, T[3]); }
function unTablero(L, w, y0, y1, T) {
  const h = y1 - y0 + 1, tab = (p0, p1) => { if (p1 - p0 < 4) return; L.marco(1, p0, w - 2, p1, T[1]); L.caja(2, p0 + 1, w - 3, p1 - 1, T[2]); for (let x = 2; x <= w - 3; x++) { L.pon(x, p0, T[0]); L.pon(x, p1, T[3]); } for (let y = p0 + 1; y < p1; y++) L.pon(1, y, T[0]); if (p1 - p0 > 7 && w > 9) L.realce(3, p0 + 2, w - 4, p1 - 2, T[2], T[3], T[1]); };
  if (h > 26) { const m = y0 + Math.round(h * 0.56); tab(y0 + 2, m - 2); tab(m + 1, y1 - 2); } else tab(y0 + 2, y1 - 2);
}
export function enteroAtras(L, S, T = OSC.γ, y0 = S.v0, y1 = S.vPatas - 1, op = {}) {
  const W = L.W, an = []; for (let v = y0; v <= y1; v++) if (S.a[v] >= 0) an.push(S.b[v] - S.a[v] + 1);
  const med = an.sort((a, b) => a - b)[an.length >> 1] || W;
  for (let v = y0; v <= y1; v++) if (S.a[v] >= 0) L.caja(W - 1 - S.b[v], v, W - 1 - S.a[v], v, T[2]);
  // (El tablero va donde el cuerpo ya tiene su ancho; arriba, lo curvo queda como su copete.)
  let a = y0, b = y1; while (a < y1 && S.b[a] - S.a[a] + 1 < med * 0.94) a++; while (b > a && S.b[b] - S.a[b] + 1 < med * 0.94) b--;
  let x0 = 0, x1 = W - 1; for (let v = a; v <= b; v++) { x0 = Math.max(x0, W - 1 - S.b[v]); x1 = Math.min(x1, W - 1 - S.a[v]); }
  if (x1 - x0 > 6) tablero(L, x0, a, x1, b, T, op);
}
/** El costado de siempre, según de qué es: tablero con marco (madera), chapa con junta (aparato), cojín (tela). */
export function ladoAuto(L, S) {
  base(L, S);
  const w = L.W;
  for (const b of S.bandas) {
    const T = OSC[b.l], y0 = b.v0, y1 = Math.min(b.v1, S.vPatas - 1), h = y1 - y0 + 1;
    if (!T || h < 8 || w < 7) continue;
    if (MADERAS.includes(b.m)) {
      unTablero(L, w, y0, y1, T);
    } else if (!TELAS.includes(b.m)) {
      // Una chapa: la junta con la tapa de atrás, su filo de luz y las ranuritas de abajo.
      L.caja(w - 3, y0, w - 3, y1, T[1]); L.caja(w - 2, y0, w - 2, y1, T[3]);
      if (h > 16) { for (let k = 0; k < 3; k++) L.caja(3, y1 - 3 - k * 2, w - 6, y1 - 3 - k * 2, T[1]); L.caja(2, y0 + 2, 2, y1 - 8, T[3]); }
    } else {
      L.caja(1, y0 + 1, w - 2, y0 + 1, T[3]); L.caja(1, y1 - 1, w - 2, y1 - 1, T[1]);
    }
  }
}
/** La espalda de siempre: el bastidor con su tablero hundido y su travesaño; la chapa con su rejilla y sus tornillos. */
export function atrasAuto(L, S) {
  const W = L.W, A = (v) => (S.b[v] < 0 ? -1 : W - 1 - S.b[v]), B = (v) => (S.a[v] < 0 ? -2 : W - 1 - S.a[v]);
  base(L, S, A, B);
  for (const b of S.bandas) {
    const T = OSC[b.l], y0 = b.v0, y1 = Math.min(b.v1, S.vPatas - 1), h = y1 - y0 + 1;
    if (!T || h < 8) continue;
    let x0 = 0, x1 = W - 1; for (let v = y0; v <= y1; v++) { x0 = Math.max(x0, A(v)); x1 = Math.min(x1, B(v)); }
    if (x1 - x0 < 9) continue;
    if (MADERAS.includes(b.m)) tablero(L, x0, y0, x1, y1, T);
    else if (!TELAS.includes(b.m)) chapa(L, x0, y0, x1, y1, T);
    else tapizado(L, x0, y0, x1, y1, T);
  }
}
/** Un bastidor de madera visto por atrás: marco, tablas hundidas, travesaño y sus tornillos. */
export function tablero(L, x0, y0, x1, y1, T = OSC.γ, { tablas = 6, travesano = true } = {}) {
  const h = y1 - y0 + 1, m = h > 14 ? 3 : 2;
  L.caja(x0, y0, x1, y1, T[2]);
  L.caja(x0 + m, y0 + m, x1 - m, y1 - m, T[1]);
  L.caja(x0 + m, y0 + m, x1 - m, y0 + m, T[0]); L.caja(x0 + m, y0 + m, x0 + m, y1 - m, T[0]);
  L.caja(x0 + m, y1 - m, x1 - m, y1 - m, T[2]); L.caja(x0 + 1, y0, x1 - 1, y0, T[3]);
  for (let x = x0 + m + tablas; x < x1 - m - 2; x += tablas) L.caja(x, y0 + m + 1, x, y1 - m - 1, T[0]);
  if (travesano && h > 20) { const n = h > 44 ? 2 : 1; for (let i = 1; i <= n; i++) { const y = Math.round(y0 + (h * i) / (n + 1)); L.caja(x0 + m, y - 1, x1 - m, y + 1, T[2]); L.caja(x0 + m, y - 1, x1 - m, y - 1, T[3]); L.caja(x0 + m, y + 2, x1 - m, y + 2, T[0]); L.pon(x0 + m + 1, y, "h"); L.pon(x1 - m - 1, y, "h"); } }
  for (const [x, y] of [[x0 + 1, y0 + 1], [x1 - 1, y0 + 1], [x0 + 1, y1 - 1], [x1 - 1, y1 - 1]]) L.pon(x, y, "h");
}
/** La tapa de atrás de un aparato: chapa atornillada, su rejilla y su etiqueta. */
export function chapa(L, x0, y0, x1, y1, T = OSC.γ, { rejilla = true } = {}) {
  const h = y1 - y0 + 1, w = x1 - x0 + 1;
  L.caja(x0, y0, x1, y1, T[2]); L.caja(x0 + 2, y0 + 2, x1 - 2, y1 - 2, T[2]); L.marco(x0 + 2, y0 + 2, x1 - 2, y1 - 2, T[1]); L.caja(x0 + 3, y0 + 3, x1 - 3, y0 + 3, T[3]);
  for (const [x, y] of [[x0 + 3, y0 + 3], [x1 - 3, y0 + 3], [x0 + 3, y1 - 3], [x1 - 3, y1 - 3]]) L.pon(x, y, "h");
  if (rejilla && h > 14 && w > 12) { const n = Math.min(5, Math.floor((h - 10) / 3)); for (let i = 0; i < n; i++) L.caja(x0 + 6, y1 - 5 - i * 2, x1 - 6, y1 - 5 - i * 2, T[0]); if (h > 24) { L.caja(x1 - 10, y0 + 6, x1 - 6, y0 + 8, "D"); L.caja(x1 - 9, y0 + 7, x1 - 7, y0 + 7, "F"); } }
}
/** La espalda tapizada: sus paños con costura, el vivo de arriba y las tachuelas de abajo. */
export function tapizado(L, x0, y0, x1, y1, T = OSC.γ, { panos = 0, tachuelas = true } = {}) {
  const w = x1 - x0 + 1, h = y1 - y0 + 1, n = panos || Math.max(1, Math.round(w / 20));
  L.caja(x0, y0, x1, y1, T[2]); L.caja(x0 + 1, y0 + 1, x1 - 1, y0 + 1, T[3]);
  for (let i = 1; i < n; i++) { const x = Math.round(x0 + (w * i) / n); L.caja(x, y0 + 2, x, y1 - 2, T[0]); L.caja(x + 1, y0 + 2, x + 1, y1 - 2, T[3]); }
  if (h > 10) { L.caja(x0 + 1, y1 - 2, x1 - 1, y1 - 2, T[1]); if (tachuelas) for (let x = x0 + 2; x <= x1 - 2; x += 3) L.pon(x, y1 - 1, "n"); }
}
/** Un asiento de lado: el brazo con su paño y su vivo, el respaldo atrás, la base y las patas. */
function ladoAsiento(L, S) {
  base(L, S);
  const w = L.W, y1 = S.vPatas - 1, zR = Math.floor(w * 0.64), T = OSC.γ, tela = TELAS.includes(S.m1);
  if (!tela) return ladoAuto(L, S);
  if (S.d.respaldo === false) {
    // Sin respaldo (un banco, un puff): el cojín de lado con su vivo, sus puntadas y su base.
    const b = S.bandas.filter((x) => x.l === "γ"), a = b[0].v0, z = Math.min(y1, b[b.length - 1].v1);
    L.caja(0, a, w - 1, z, T[2]); L.caja(0, a, w - 1, a, T[4]); L.caja(0, a + 1, w - 1, a + 1, T[3]); L.caja(0, z, w - 1, z, T[1]); if (z - a > 3) for (let x = 2; x < w - 1; x += 4) L.pon(x, z - 1, T[0]);
    return;
  }
  const vb = Math.max(S.v0, Math.min(S.vBrazo < S.H ? S.vBrazo : S.vSeat - 1, y1 - 4));
  const cuerpo = S.bandas.filter((b) => b.l === "γ"), yB = Math.min(y1, Math.max(...cuerpo.map((b) => b.v1), vb + 3));
  // El respaldo: su costado con el cojín de adelante, el vivo y la espalda en sombra.
  L.caja(zR, S.v0, w - 1, vb, T[2]); L.caja(zR, S.v0, w - 1, S.v0 + 1, T[3]); L.caja(w - 1, S.v0 + 2, w - 1, yB, T[1]); L.caja(w - 3, S.v0 + 2, w - 3, vb, T[0]);
  // El brazo: el rollo de arriba, su paño con marco de costura.
  if (S.brz) { L.caja(0, vb, w - 1, vb + 1, T[3]); L.caja(0, vb + 2, w - 1, vb + 2, T[0]); }
  if (yB - vb > 7) { L.caja(0, vb + 3, w - 1, yB, T[2]); L.marco(2, vb + 4, w - 4, yB - 2, T[1]); L.caja(3, vb + 5, w - 5, vb + 5, T[3]); }
  for (let x = 1; x < w - 1; x += 3) L.pon(x, yB, "n");
}
function atrasAsiento(L, S) {
  if (!TELAS.includes(S.m1)) return atrasAuto(L, S);
  const W = L.W, A = (v) => (S.b[v] < 0 ? -1 : W - 1 - S.b[v]), B = (v) => (S.a[v] < 0 ? -2 : W - 1 - S.a[v]);
  base(L, S, A, B);
  const cuerpo = S.bandas.filter((b) => b.l === "γ"), yB = Math.min(S.vPatas - 1, Math.max(...cuerpo.map((b) => b.v1)));
  // (El respaldo sigue la forma de arriba: el vivo va un cuadrito adentro de su orilla.)
  let x0 = 0, x1 = W - 1; for (let v = Math.round((S.v0 + S.vSeat) / 2); v <= yB; v++) { if (A(v) >= 0) { x0 = Math.max(x0, A(v)); x1 = Math.min(x1, B(v)); } }
  const T = OSC.γ, w = x1 - x0 + 1, n = w > 44 ? 3 : w > 26 ? 2 : 1;
  for (let v = S.v0; v <= yB; v++) if (A(v) >= 0) L.caja(A(v), v, B(v), v, T[2]);
  for (let v = S.v0; v <= yB; v++) if (A(v) >= 0) { const s = v - 1 < S.v0 || A(v - 1) < 0; for (let x = A(v); x <= B(v); x++) if (s || x < A(v - 1) || x > B(v - 1)) { L.pon(x, v, T[3]); L.pon(x, v + 2, T[1]); } }
  for (let i = 1; i < n; i++) { const x = Math.round(x0 + (w * i) / n); L.caja(x, S.v0 + 3, x, yB - 3, T[0]); L.caja(x + 1, S.v0 + 3, x + 1, yB - 3, T[3]); }
  if (n === 1) for (const [dx, dy] of [[-4, 0], [4, 0], [0, 4]]) L.pon(Math.round((x0 + x1) / 2) + dx, Math.round(S.v0 + (yB - S.v0) * 0.36) + dy, T[0]);
  L.caja(x0 + 1, yB - 2, x1 - 1, yB - 2, T[0]);
  for (let x = x0 + 1; x < x1; x += 3) L.pon(x, yB - 1, "n");
}

/** Las pieles de una cosa: { lado, atras, sueltas: [{lado, atras}] }, cada una { c, mat, reg, W, H }. */
export function pieles(d, q) {
  const P = PIELES[d.k] || {}, S = ficha(d, q), { W, H, D } = q, r = {};
  if (q.V) {
    // Lo que trae sus vistas a mano (vistas.js): los mismos dibujos, con su propio acabado.
    const mk = (w, f) => { const L = lienzo(w, H); for (let v = 0; v < H; v++) for (let x = 0; x < w; x++) { const l = f(v, x); if (l && l !== "=") L.pon(x, v, l); } return L; }, V = q.V, pal = q.palV;
    const hv = (L) => hornear(d, L, pal, {}, q.C);
    r.lado = hv(P.lado ? (() => { const L = mk(D, (v, z) => V.lado(v, z, 0)); P.lado(L, { ...S, pal }); return L; })() : mk(D, (v, z) => V.lado(v, z, 0)));
    if (V.centro) r.centro = hv(mk(D, (v, z) => V.centro(v, z, W >> 1)));
    const La = mk(W, (v, x) => (V.atras ? V.atras(W - 1 - x, v) || V.lado(v, D - 1, 0) : V.lado(v, D - 1, 0))); if (P.atras) P.atras(La, { ...S, pal }); r.atras = hv(La);
    return r;
  }
  const una = (w, f) => { const L = lienzo(w, H); f(L, S); return hornear(d, L, S.pal, S.ml, q.C); };
  if (q.caja || q.asiento || P.lado) r.lado = una(D, (L) => { if (P.lado) { base(L, S); P.lado(L, S, herramientas); } else (q.asiento ? ladoAsiento : ladoAuto)(L, S); });
  if (q.caja || q.asiento || P.atras) r.atras = una(W, (L) => { if (P.atras) { base(L, S, (v) => (S.b[v] < 0 ? -1 : W - 1 - S.b[v]), (v) => (S.a[v] < 0 ? -2 : W - 1 - S.a[v])); P.atras(L, S, herramientas); } else (q.asiento ? atrasAsiento : atrasAuto)(L, S); });
  if (P.derecha) r.derecha = una(D, (L) => { base(L, S); P.derecha(L, S, herramientas); });
  // Lo suelto que es de caja: su costado y su espalda (los de su ficha o los de su orilla).
  if (q.sueltas) r.sueltas = q.sueltas.lista.map((s) => {
    if (s.f === "redondo") return null;
    const w = s.zB - s.zA + 1, W2 = s.u1 - s.u0 + 1, h = s.v1 - s.v0 + 1;
    const Z = { ...S, v0: 0, v1: h - 1, vPatas: h, w, W2, h };
    // El color de su orilla, renglón por renglón (el de dos cuadritos adentro, no el de la rayita).
    const letras = []; let ant = null, antC = null;
    for (let v = 0; v < h; v++) { const f = s.fila[v + s.v0]; if (!f) { letras.push(ant); continue; } const u = Math.min(f[1], f[0] + 1), k = ((v + s.v0) * W + u) * 4, c = [q.src[k], q.src[k + 1], q.src[k + 2]]; if (!antC || dif(c, antC) > 60) { ant = S.deFrente(u, v + s.v0); antC = c; } letras.push(ant); }
    const llena = (L) => { for (let v = 0; v < h; v++) L.caja(0, v, L.W - 1, v, letras[v] || "γ"); };
    // (Sus propios tonos: ρ σ τ υ φ, del color que más tiene en la orilla.)
    const n = {}; for (const l of letras) if (l) n[l] = (n[l] || 0) + 1; const mas = Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0], cm = S.pal[mas] || S.uno;
    ["ρ", "σ", "τ", "υ", "φ"].forEach((l, i) => { S.pal[l] = matiz(cm, [0.62, 0.8, 1, 1.13, 1.32][i]); S.ml[l] = S.ml[mas]; });
    const L1 = lienzo(w, h), L2 = lienzo(W2, h);
    llena(L1); if (s.lado) s.lado(L1, Z, herramientas); else if (w > 4 && h > 6) L1.caja(w - 2, 1, w - 2, h - 2, "σ");
    llena(L2); if (s.atras) s.atras(L2, { ...Z, fila: s.fila, u1: s.u1, v00: s.v0 }, herramientas); else if (W2 > 7 && h > 6) { L2.marco(1, 1, W2 - 2, h - 2, "σ"); if (h > 9) for (let y = h - 4; y > h - 9 && y > 3; y -= 2) L2.caja(4, y, W2 - 5, y, "ρ"); }
    return { lado: hornear(d, L1, S.pal, S.ml, q.C), atras: hornear(d, L2, S.pal, S.ml, q.C) };
  });
  return r;
}
export const herramientas = { enteroLado, enteroAtras, unTablero, tablero, chapa, tapizado, ladoAuto, atrasAuto, base, OSC };
