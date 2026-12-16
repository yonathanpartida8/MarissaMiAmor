/**
 * (Fase 109) EL MOTOR DE PIXEL DE BULTO: lo que comparten los generadores de sprites (sprites-vecina.mjs, Lupita, y
 * sprites-munecos.mjs, el muñeco y la muñeca). Un personaje se arma con volúmenes (elipsoides y tubos de esferas)
 * sobre un esqueleto con pose; aquí están las cuentas (vectores, giros), los volúmenes, el trazo de rayos (qué
 * volumen se ve en cada pixel, a qué distancia y con qué normal) y el PNG (sin dependencias).
 */
import zlib from "node:zlib";

/* ── Matemáticas ── */
export const rad = (d) => (d * Math.PI) / 180;
export const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mx = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
export const mm = (A, B) => A.map((f) => [0, 1, 2].map((j) => f[0] * B[0][j] + f[1] * B[1][j] + f[2] * B[2][j]));
export const RX = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
export const RY = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
export const RZ = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
export const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** Adelante = hacia +z (hacia donde mira); un vector que apunta abajo, girado `a` grados hacia adelante. */
export const ADEL = (a) => RX(-a);
export function inversa(M) {
  const [[a, b, c], [d, e, f], [g, h, i]] = M, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
}
export const tr = (M) => [[M[0][0], M[1][0], M[2][0]], [M[0][1], M[1][1], M[2][1]], [M[0][2], M[1][2], M[2][2]]];

/* ── Los volúmenes ── */
/** Un elipsoide: centro, rotación y radios (x derecha, y arriba, z hacia donde mira el personaje). */
export const eli = (c, R, r, mat, g, extra = {}) => ({ c, A: mm(R, [[r[0], 0, 0], [0, r[1], 0], [0, 0, r[2]]]), mat, g, ...extra });
export const esf = (c, r, mat, g, extra) => eli(c, I3, [r, r, r], mat, g, extra);
/** Un tubo redondeado de a a b (esferas en fila, del radio r0 al r1). */
export function tubo(a, b, r0, r1, mat, g, lista, extra, paso = 0.9) {
  const n = Math.max(2, Math.ceil(Math.hypot(...resta(b, a)) / paso));
  for (let i = 0; i <= n; i++) { const t = i / n; lista.push(esf(suma(a, por(resta(b, a), t)), r0 + (r1 - r0) * t, mat, g, { ...(extra || {}), t })); }
}

/**
 * Los rayos: para cada pixel (W × H, los pies en (PX, PY)), el volumen más cercano a la cámara (girada `yaw` y un
 * poquito desde arriba, `incl`). Devuelve un arreglo [W*H] con { D (más grande = más cerca), q, ql (el punto en las
 * coordenadas de su esfera unitaria), n (la normal en la vista) } o null. `normal(q, ql)` puede cambiar la normal
 * local (p. ej., las rebanadas de una falda como un cono).
 */
export function rayos(prims, yaw, { W, H, PX, PY, incl, normal = null, sub = 0.5 }) {
  const Rv = mm(RX(incl), RY(yaw));
  for (const q of prims) {
    q.cv = mx(Rv, q.c); q.Av = mm(Rv, q.A); q.B = inversa(q.Av); q.w = [q.B[0][2], q.B[1][2], q.B[2][2]];
    q.ex = Math.hypot(...q.Av[0]); q.eu = Math.hypot(...q.Av[1]);
  }
  const buf = new Array(W * H).fill(null);
  for (let row = 0; row < H; row++) for (let col = 0; col < W; col++) {
    const X = col + sub - PX, U = PY - (row + sub);
    let mejor = null;
    for (const q of prims) {
      if (Math.abs(X - q.cv[0]) > q.ex || Math.abs(U - q.cv[1]) > q.eu) continue;
      const d0 = [X - q.cv[0], U - q.cv[1], -q.cv[2]], q0 = mx(q.B, d0), a = pto(q.w, q.w), b = 2 * pto(q0, q.w), c = pto(q0, q0) - 1, disc = b * b - 4 * a * c;
      if (disc < 0) continue;
      const D = (-b + Math.sqrt(disc)) / (2 * a);
      if (mejor && D <= mejor.D) continue;
      const ql = suma(q0, por(q.w, D)), n = unit(mx(tr(q.B), normal ? normal(q, ql) : ql));
      mejor = { D, q, ql, n };
    }
    buf[row * W + col] = mejor;
  }
  return buf;
}
/** Dónde cae en la pantalla un punto local de un volumen ya trazado (y si esa parte mira hacia la cámara). */
export function aPantalla(q, vLocal, PX, PY) {
  const pv = suma(q.cv, mx(q.Av, vLocal)), nv = unit(mx(tr(q.B), vLocal));
  return { col: Math.floor(pv[0] + PX), row: Math.floor(PY - pv[1]), mira: nv[2], D: pv[2] };
}

/* ── Colores ── */
export const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/* ── PNG (sin dependencias) ── */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
export function png(w, h, rgba) {
  const fila = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { fila[y * (w * 4 + 1)] = 0; rgba.copy(fila, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const trozo = (tipo, datos) => { const l = Buffer.alloc(4); l.writeUInt32BE(datos.length); const td = Buffer.concat([Buffer.from(tipo), datos]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo("IHDR", ih), trozo("IDAT", zlib.deflateSync(fila, { level: 9 })), trozo("IEND", Buffer.alloc(0))]);
}
/** Un atlas de cuadros (cada uno [W*H] de "#rrggbb" o null), `cols` por renglón. */
export function atlas(cuadros, W, H, cols) {
  const filas = Math.ceil(cuadros.length / cols), AW = cols * W, AH = filas * H, rgba = Buffer.alloc(AW * AH * 4);
  cuadros.forEach((f, i) => {
    const ox = (i % cols) * W, oy = Math.floor(i / cols) * H;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const col = f[r * W + c]; if (!col) continue; const [R, G, B] = hex2rgb(col), k = ((oy + r) * AW + ox + c) * 4; rgba[k] = R; rgba[k + 1] = G; rgba[k + 2] = B; rgba[k + 3] = 255; }
  });
  return { AW, AH, png: png(AW, AH, rgba) };
}
/** Una hoja para revisar: renglones de cuadros en grande (E veces), sobre un fondo. */
export function hoja(renglones, W, H, E = 3, fondo = [233, 223, 230]) {
  const maxF = Math.max(...renglones.map((r) => r.length)), HW = maxF * W * E, HH = renglones.length * H * E, h = Buffer.alloc(HW * HH * 4);
  for (let k = 0; k < HW * HH; k++) { h[k * 4] = fondo[0]; h[k * 4 + 1] = fondo[1]; h[k * 4 + 2] = fondo[2]; h[k * 4 + 3] = 255; }
  renglones.forEach((fila, fi) => fila.forEach((f, j) => {
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const col = f[r * W + c]; if (!col) continue; const rgb = hex2rgb(col); for (let a = 0; a < E; a++) for (let b = 0; b < E; b++) { const k = ((fi * H * E + r * E + a) * HW + j * W * E + c * E + b) * 4; h[k] = rgb[0]; h[k + 1] = rgb[1]; h[k + 2] = rgb[2]; } }
  }));
  return png(HW, HH, h);
}
/** Un cuadro como trazos SVG por color (para dibujos quietos: catálogo, vestidor, cuarto en 3D). */
export function trazos(f, W, H) {
  const t = {};
  for (let r = 0; r < H; r++) for (let c = 0; c < W;) { const col = f[r * W + c]; if (!col) { c++; continue; } let e = c + 1; while (e < W && f[r * W + e] === col) e++; t[col] = (t[col] || "") + `M${c} ${r}h${e - c}v1h-${e - c}z`; c = e; }
  return t;
}

/** (Fase 110) Leer un PNG (8 bits, RGB o RGBA, sin entrelazar): { w, h, rgba }. Para las hojas de sprites que subes. */
export function leerPng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("No es un PNG");
  let p = 8, w = 0, h = 0, tipo = 0, prof = 0, entre = 0; const datos = [];
  while (p < buf.length) {
    const n = buf.readUInt32BE(p), t = buf.toString("latin1", p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + n);
    if (t === "IHDR") { w = d.readUInt32BE(0); h = d.readUInt32BE(4); prof = d[8]; tipo = d[9]; entre = d[12]; }
    else if (t === "IDAT") datos.push(d);
    else if (t === "IEND") break;
    p += 12 + n;
  }
  if (prof !== 8 || (tipo !== 6 && tipo !== 2) || entre) throw new Error("PNG no soportado (se necesita RGB/RGBA de 8 bits)");
  const bpp = tipo === 6 ? 4 : 3, crudo = zlib.inflateSync(Buffer.concat(datos)), fila = w * bpp, out = Buffer.alloc(w * h * 4), prev = Buffer.alloc(fila), cur = Buffer.alloc(fila);
  for (let y = 0; y < h; y++) {
    const f = crudo[y * (fila + 1)], s = crudo.subarray(y * (fila + 1) + 1, (y + 1) * (fila + 1));
    for (let i = 0; i < fila; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = s[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
    for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; out[k] = cur[x * bpp]; out[k + 1] = cur[x * bpp + 1]; out[k + 2] = cur[x * bpp + 2]; out[k + 3] = bpp === 4 ? cur[x * bpp + 3] : 255; }
    cur.copy(prev);
  }
  return { w, h, rgba: out };
}
