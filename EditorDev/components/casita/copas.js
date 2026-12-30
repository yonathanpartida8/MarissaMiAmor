/**
 * (Fase 129) LAS COPAS DE LOS ÁRBOLES, HOJA POR HOJA. Antes una copa era una sola bola que giraba entera; ahora:
 *
 *   · Cada árbol está hecho de ramilletes de hojas (los de abajo delante de los de arriba, cada uno con su luz, su sombra
 *     y la que le hace el de enfrente), con la orilla de hojitas y ramas que se asoman. El cerezo va en nubes planas con sus
 *     flores, el abedul alto y ralo, el roble ancho, el frutal con sus manzanas o naranjas redondas, el pino en faldones de
 *     agujas y el sauce con ramas que cuelgan. Tres variantes de cada uno: ya no se repiten. Los colores son los de siempre.
 *   · Se mueven como follaje: la copa se inclina con un resorte cuando LE LLEGA la ráfaga (viento.js), y por adentro corre
 *     una ola que mueve las hojas y les voltea el lado claro. Las ramas del sauce son péndulos.
 *   · Cada copa se pinta en su lienzo chiquito (cuadritos de 3) y sólo si se ve; con brisa, más espaciado.
 */
import { MEDIDAS, MAPA, hash } from "./exterior.js";

const S = MAPA.px, PAD = 9, PADT = 5;
const SEN = new Float32Array(256); for (let i = 0; i < 256; i++) SEN[i] = Math.sin((i / 256) * Math.PI * 2);
const FLEX = { roble: 0.75, cerezo: 1, frutal: 0.8, pino: 0.4, abedul: 1.25, sauce: 1.05, arbusto: 0.7 };
/** Sombra, base, luz y brillo de siempre (van en medio); en las orillas, una sombra más honda y un brillo de sol. */
const PAL = {
  roble: ["#2d6b41", "#3f8a4a", "#58a85a", "#72c26a", "#93d983", "#bdec9f"], cerezo: ["#c25a86", "#e07aa0", "#f59dbb", "#ffc2d6", "#ffe1ea", "#fff6f8"], frutal: ["#2d6b41", "#3f8a4a", "#55a659", "#6fc068", "#8fd77f", "#b9eba0"],
  abedul: ["#5d8a3c", "#7aa84a", "#99c25a", "#b8d86e", "#d7ec8f", "#eef8b8"], sauce: ["#44793f", "#5c9a4c", "#79b45c", "#97cc6c", "#b6e08a", "#d8f0ac"], pino: ["#183f30", "#24583c", "#2f6d48", "#3f8656", "#56a067", "#7dbf85"],
  arbusto: ["#2d6b41", "#3f8a4a", "#5aa95c", "#7ec776", "#a0dc90", "#c4eeac"],
};
const ORILLA = { roble: "#1f4a31", cerezo: "#7e3558", frutal: "#1f4a31", abedul: "#486c2f", sauce: "#335f33", pino: "#112d25", arbusto: "#1f4a31" };
const EXTRA = ["#8a5a3c", "#5e3b27", "#ff4f5e", "#c92f45", "#ffb0b6", "#ff9a3c", "#d9741f", "#ffd9a0", "#ffffff", "#ff8fb0", "#ffe27a"];   // 8…18
const abgr = (h) => { const n = parseInt(h.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
const LUTS = new Map();
const lut = (k) => { if (!LUTS.has(k)) LUTS.set(k, new Uint32Array([0, ...PAL[k].map(abgr), abgr(ORILLA[k]), ...EXTRA.map(abgr)])); return LUTS.get(k); };

/** Los ramilletes de cada especie: [x, y, radio, qué tan aplastado]. */
function ramilletes(k, W, H, s) {
  const l = [], cx = W / 2, r = (n, q) => hash(n, q, s);
  const nube = (n, x, y, rx, ry, a, b, ap) => { for (let q = 0; q < n; q++) { const an = r(q, 1) * 6.283, d = Math.sqrt(r(q, 2)) * 0.98; l.push([x + Math.cos(an) * rx * d, y + Math.sin(an) * ry * d, a + (b - a) * r(q, 3), ap]); } };
  if (k === "roble") { nube(20, cx, H * 0.3, W * 0.34, H * 0.17, W * 0.095, W * 0.15, 0.86); l.push([cx, H * 0.27, W * 0.2, 0.9], [cx - W * 0.2, H * 0.34, W * 0.15, 0.85], [cx + W * 0.22, H * 0.33, W * 0.15, 0.85]); }
  else if (k === "cerezo") { for (const [x, y, w, n] of [[0, 0.17, 0.2, 5], [-0.2, 0.27, 0.2, 6], [0.2, 0.25, 0.21, 6], [0.02, 0.33, 0.27, 7], [-0.24, 0.39, 0.15, 5], [0.24, 0.38, 0.16, 5]]) { const x0 = cx + W * (x + (r(n, y * 100) - 0.5) * 0.05); l.push([x0, H * y, W * w * 0.72, 0.62]); for (let q = 0; q < n; q++) l.push([x0 + (r(q, y * 90) - 0.5) * W * w * 2, H * (y + (r(q, y * 80) - 0.5) * 0.05), W * (0.07 + r(q, y * 70) * 0.045), 0.74]); } }
  else if (k === "frutal") { nube(16, cx, H * 0.3, W * 0.3, H * 0.165, W * 0.11, W * 0.165, 0.9); l.push([cx, H * 0.29, W * 0.25, 0.9]); }
  else if (k === "abedul") { for (let q = 0; q < 26; q++) { const f = q / 26, y = H * (0.07 + f * 0.47), an = W * (0.1 + Math.sin(Math.min(1, f * 1.25) * Math.PI * 0.62) * 0.26); l.push([cx + (r(q, 4) - 0.5) * 2 * an, y, W * (0.095 + r(q, 5) * 0.06), 0.82]); } }
  else if (k === "sauce") { nube(15, cx, H * 0.25, W * 0.33, H * 0.13, W * 0.09, W * 0.14, 0.8); l.push([cx, H * 0.24, W * 0.22, 0.78]); }
  else if (k === "arbusto") { l.push([cx - W * 0.24, H * 0.66, W * 0.22, 0.9], [cx + W * 0.25, H * 0.68, W * 0.21, 0.9], [cx, H * 0.44, W * 0.27, 0.86]); nube(9, cx, H * 0.6, W * 0.33, H * 0.2, W * 0.09, W * 0.15, 0.9); }
  return l.sort((a, b) => a[1] - b[1]);
}
const MODELOS = new Map();
/** El dibujo de una copa: qué tono lleva cada cuadrito (0 = nada), cuáles brillan con el viento y las ramas que cuelgan. */
function modelo(k, v, vr) {
  const clave = `${k}${v}${vr}`; if (MODELOS.has(clave)) return MODELOS.get(clave);
  const m = MEDIDAS[k], W = Math.ceil(m.w / S), H = Math.ceil(m.h / S), idx = new Uint8Array(W * H), id = new Uint8Array(W * H), val = new Float32Array(W * H), br = new Uint8Array(W * H), sem = 300 + v * 7 + vr * 31 + k.length, cx = W / 2, cuelga = [];
  if (k === "pino") {
    // Seis faldones de agujas: cada uno se abre hacia abajo con picos, y le hace sombra al de abajo.
    for (let p = 5; p >= 0; p--) {
      const t = Math.floor(H * (0.004 + p * 0.1)), b = Math.floor(H * (0.17 + p * 0.108)), h0 = p ? W * (0.05 + p * 0.028) : 0.5, h1 = W * (0.13 + p * 0.066), corre = (hash(p, 1, sem) - 0.5) * 3;
      for (let i = Math.floor(cx - h1 - 3); i <= cx + h1 + 3; i++) {
        const u = (i - cx - corre) / h1, pico = Math.abs(((i + p * 3) % 7) - 3) * 1.15 + hash(i >> 1, p, sem) * 2.4, bj = b - Math.abs(u) ** 2 * 3 + pico - 3;
        for (let j = t; j < bj && j < H; j++) { const f = (j - t) / (b - t), half = h0 + (h1 - h0) * f ** 0.82 + Math.abs(((j + p) % 5) - 2) * 0.7 - 0.7; if (Math.abs(i - cx - corre * f) > half || i < 0 || i >= W) continue;
          const uu = (i - cx) / half, q = j * W + i; let z = 0.55 - uu * 0.55 - (f < 0.22 && p ? 0.75 - f * 2 : 0) + (bj - j < 3 ? 0.3 : 0) + (hash(i, j >> 1, sem) - 0.5) * 0.5 + (((i + (j >> 1) * (uu < 0 ? 1 : -1)) & 3) === 0 ? 0.24 : 0);
          val[q] = z; id[q] = p + 1; } }
    }
    for (let q = 0; q < W * H; q++) if (id[q]) { idx[q] = 1 + Math.max(0, Math.min(5, Math.floor(1.2 + val[q] * 2.6))); br[q] = hash(q % W, (q / W) | 0, 5) < 0.3 ? 1 : 0; }
  } else {
    const R = ramilletes(k, W, H, sem); let j0 = H, j1 = 0; for (const [, y, r, a] of R) { j0 = Math.min(j0, y - r * a); j1 = Math.max(j1, y + r * a); }
    R.forEach(([x, y, r, ap], n) => {
      const f1 = hash(n, 11, sem) * 6.28, f2 = hash(n, 12, sem) * 6.28;
      for (let j = Math.max(0, Math.floor(y - r * ap * 1.3)); j <= Math.min(H - 1, y + r * ap * 1.3); j++) for (let i = Math.max(0, Math.floor(x - r * 1.3)); i <= Math.min(W - 1, x + r * 1.3); i++) {
        const dx = (i - x) / r, dy = (j - y) / (r * ap), th = Math.atan2(dy, dx), d = Math.sqrt(dx * dx + dy * dy) / (1 + 0.09 * Math.sin(th * 5 + f1) + 0.06 * Math.sin(th * 9 + f2)) + (hash(i >> 1, j >> 1, sem + 2) - 0.5) * 0.24;
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)), q = j * W + i;
        // La luz de arriba a la izquierda en cada ramillete, y la de todo el árbol (arriba clarito, abajo a la derecha hondo).
        val[q] = 0.4 + (-dx * 0.4 - dy * 0.62) * 0.8 + nz * 0.16 - ((j - j0) / (j1 - j0) - 0.42) * 0.42 - ((i - cx) / W) * 0.34; id[q] = n + 1;
      }
    });
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = j * W + i, a = id[q]; if (!a) continue; let z = val[q];
      // La sombra del ramillete de enfrente, y la hojita: grupitos de 3 × 2 chuecos, con su punta clara.
      for (const [di, dj, s] of [[0, 1, 0.34], [0, 2, 0.22], [1, 3, 0.14], [-1, 1, 0.12]]) { const ii = i + di, jj = j + dj; if (ii >= 0 && ii < W && jj < H && id[jj * W + ii] > a) z -= s; }
      const ci = (i + (j >> 1)) / 3 | 0, h = hash(ci, j >> 1, sem + 4), pi = (i + (j >> 1)) % 3; z += (h - 0.5) * 0.52 + (pi === 0 && (j & 1) === 0 ? 0.13 : pi === 2 ? -0.09 : 0);
      idx[q] = 1 + Math.max(0, Math.min(5, Math.floor(z * 5.1))); br[q] = h > 0.52 && pi < 2 ? 1 : 0;
    }
    // Huequitos por donde se asoman las ramas (el roble y el abedul).
    if (k === "roble" || k === "abedul") for (let n = 0; n < 5; n++) { const x = cx + (hash(n, 21, sem) - 0.5) * W * 0.5, y = H * (0.3 + hash(n, 22, sem) * 0.16); for (let s = 0; s < 6; s++) { const i = Math.round(x + (x < cx ? -s : s) * 0.6), q = Math.round(y - s) * W + i; if (idx[q]) { idx[q] = 9; if (idx[q + 1]) idx[q + 1] = s & 1 ? 1 : 9; if (idx[q - 1]) idx[q - 1] = 1; } } }
    if (k === "cerezo") for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) { const q = j * W + i; if (!idx[q] || idx[q] > 6 || hash(i, j, sem + 6) > 0.02) continue; idx[q] = idx[q] > 3 ? 16 : 5; for (const o of [1, -1, W, -W]) if (idx[q + o] && idx[q + o] < 7 && hash(q, o, sem) < 0.6) idx[q + o] = Math.min(6, idx[q + o] + 1); if (hash(j, i, sem + 7) < 0.4) idx[q] = 17; }
    if (k === "arbusto") for (let j = 2; j < H - 2; j++) for (let i = 2; i < W - 2; i++) { const q = j * W + i; if (!idx[q] || idx[q] > 6 || hash(i >> 1, j >> 1, sem + 6) > 0.075 || (i & 1) || (j & 1)) continue; const c = v % 2 ? 16 : 17; for (const o of [0, 1, W]) if (idx[q + o]) idx[q + o] = c; if (idx[q + W + 1]) idx[q + W + 1] = 18; }
    if (k === "frutal") for (let n = 0, p = 0; n < 60 && p < 12; n++) { const i = Math.floor(W * (0.16 + hash(n, 31, sem) * 0.68)), j = Math.floor(H * (0.16 + hash(n, 32, sem) * 0.32)), q = j * W + i; if (![0, 3, 3 * W, 3 * W + 3].every((o) => idx[q + o] && idx[q + o] < 7)) continue; p++; const [A, B, C] = v ? [13, 14, 15] : [10, 11, 12]; for (const [a, b, c] of [[1, 0, A], [0, 1, A], [1, 1, A], [2, 1, A], [0, 2, A], [1, 2, B], [2, 2, B], [2, 0, A], [0, 0, C], [1, 3, B], [3, 1, 1], [3, 2, 1], [2, 3, 1], [1, -1, 9]]) if (idx[q + b * W + a]) idx[q + b * W + a] = c; }
    if (k === "sauce") for (let n = 0; n < 30; n++) { const i = Math.floor(W * (0.09 + (n / 30) * 0.83 + (hash(n, 41, sem) - 0.5) * 0.02)); let j = Math.floor(H * 0.44); while (j > 4 && !id[j * W + i]) j--; if (j < 8) continue; const orilla = Math.abs(i / W - 0.5) * 2; cuelga.push([i, j - 3 - (n % 3) * 2, Math.floor(H * (0.2 + hash(n, 42, sem) * 0.2 + orilla * 0.12)), n % 3, Math.floor(hash(n, 43, sem) * 256)]); }
  }
  // El contorno, un tono hondo del mismo color (no negro).
  const con = idx.slice(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = j * W + i; if (idx[q]) continue; if ((i && idx[q - 1]) || (i < W - 1 && idx[q + 1]) || (j && idx[q - W]) || (j < H - 1 && idx[q + W])) con[q] = 7; }
  let abajo = 0; for (let q = W * H - 1; q >= 0; q--) if (con[q]) { abajo = (q / W) | 0; break; }
  const M = { W, H, idx: con, br, cuelga, abajo, alto: k === "sauce" ? H - 6 : abajo + 1 }; MODELOS.set(clave, M); return M;
}

export class Copas {
  constructor(patio) {
    this.patio = patio; this.l = []; let n = 0;
    for (const { e, n: nodo } of patio.esc.values()) { const cv = nodo.querySelector("canvas.esc-copa"); if (!cv) continue; this.l.push({ e, cv, ctx: cv.getContext("2d"), n: n++, b: 0, v: 0, tw: hash(e.x, e.y, 9) * 256, M: null, vr: Math.floor(hash(e.x, e.y, 14) * 3) }); }
    this.por = new Map(this.l.map((c) => [c.e.id, c]));
  }
  static medida(k) { const m = MEDIDAS[k], W = Math.ceil(m.w / S), H = Math.ceil(m.h / S); return { left: -PAD * S + "px", top: -PADT * S + "px", width: (W + PAD * 2) * S + "px", height: (H + PADT) * S + "px" }; }
  _lista(c) {
    if (c.M) return true; c.M = modelo(c.e.k, c.e.v || 0, c.vr); const { W, alto } = c.M;
    c.w = W + PAD * 2; c.h = Math.min(c.M.H + PADT, alto + PADT + 2); c.cv.width = c.w; c.cv.height = c.h; c.cv.style.height = c.h * S + "px"; c.img = c.ctx.createImageData(c.w, c.h); c.buf = new Uint32Array(c.img.data.buffer); return true;
  }
  _ve(c, V) { const m = MEDIDAS[c.e.k]; return c.e.x + m.w * 0.6 > V.L && c.e.x - m.w * 0.6 < V.R && c.e.y > V.T && c.e.y - m.h < V.B; }
  /** Sacudir un árbol (o que algo choque contra él): la copa se va y regresa. */
  sacude(id, f = 1) { const c = this.por.get(id); if (c) { c.v += (Math.random() < 0.5 ? -1 : 1) * 26 * f; c.ag = 1.3 * f; } }
  cuadro(V, t, dt, viento, cuadro) {
    let nuevas = 0;
    for (const c of this.l) {
      if (!this._ve(c, V)) { c.fuera = true; continue; }
      if (!c.M && nuevas++ > 0) continue;   // (una por cuadro: nunca traba)
      const f = viento.en(c.e.x, c.e.y - 160), fx = FLEX[c.e.k], h = Math.min(0.06, dt);
      c.ag = Math.max(0, (c.ag || 0) - dt * 1.1); c.v += ((f * 4.4 * fx + SEN[(c.tw * 0.5) & 255] * (0.3 + f) - c.b) * 17 - c.v * 3.4) * h; c.b += c.v * h; c.tw += dt * (13 + f * 46 + c.ag * 60);
      const cada = f + c.ag > 0.45 ? 2 : 4; if (!c.fuera && c.M && (cuadro + c.n) % cada) continue;
      c.fuera = false; this._lista(c); this._pinta(c, Math.min(1.5, f + c.ag), c.b);
    }
  }
  quietas(V) { for (const c of this.l) if (this._ve(c, V) && !c.quieta) { this._lista(c); this._pinta(c, 0, 0); c.quieta = true; } }
  _pinta(c, f, B) {
    c.quieta = false; const { W, H, idx, br, cuelga } = c.M, L = lut(c.e.k), { buf, w, h } = c, fx = FLEX[c.e.k], am = f === 0 && B === 0 ? 0 : (0.42 + f * 1.25) * fx, tw = c.tw | 0, tw2 = (c.tw * 0.7) | 0, tw3 = (c.tw * 1.7) | 0, um = 1.02 - f * 0.75;
    const sh = (j) => B * Math.max(0, 1 - j / (H * 0.8)) ** 1.15; buf.fill(0);
    for (let j = 0; j < h; j++) {
      const s = sh(j - PADT) + PAD + 0.5; let o = j * w;
      for (let i = 0; i < w; i++, o++) {
        const a = (i - s + am * SEN[(i * 5 + j * 7 - tw) & 255] + 1000 + 1 | 0) - 1000, b = (j - PADT + 0.5 + am * 0.62 * SEN[(i * 6 - j * 4 - tw2 + 64) & 255] + 1000 | 0) - 1000;
        if (a < 0 || b < 0 || a >= W || b >= H) continue;
        const q = b * W + a; let z = idx[q]; if (!z) continue;
        // La ola que corre por las hojas: se voltean y enseñan el lado claro (o el oscuro, cuando pasa).
        if (z < 7 && br[q] && am) { const l = SEN[(i * 4 + j * 3 - tw3) & 255]; if (l > um && z < 6) z++; else if (l < -um - 0.05 && z > 1) z--; }
        buf[o] = L[z];
      }
    }
    // Las ramas del sauce: péndulos con sus hojitas de dos en dos.
    for (const [i0, j0, l, to, ph] of cuelga) {
      const x0 = i0 + sh(j0) + PAD; let ax = 0;
      for (let s = 0; s < l; s++) {
        const u = s / l, i = Math.round(x0 + (B * 1.5 * u ** 1.4 + am * 1.5 * u * SEN[(s * 3 - tw * 1.2 + ph) & 255])), j = j0 + s + PADT; if (j < 0 || j >= h) continue;
        const pon = (x, c2) => { if (x >= 0 && x < w) buf[j * w + x] = c2; }; const z = Math.max(1, Math.min(6, 4 - to + (s % 5 < 2 ? 1 : 0) - (u > 0.86 ? 1 : 0)));
        if (s % 3 === 0) { pon(i - 1, L[z + (z < 6 ? 1 : 0)]); } else if (s % 3 === 1) pon(i + 1, L[Math.max(1, z - 1)]); pon(i, L[z]); if (s === l - 1) pon(i, L[7]); ax = i;
      }
    }
    c.ctx.putImageData(c.img, 0, 0);
  }
}

const COPAS_QUIETAS = new Map();
/** La copa quieta, como imagen: la llevan los árboles del catálogo (los que ponen ustedes; esos los mece aire.js). */
export function copaDe(k, v = 0, vr = 0) {
  const clave = `${k}${v}${vr}`; if (COPAS_QUIETAS.has(clave)) return COPAS_QUIETAS.get(clave);
  const M = modelo(k, v, vr), cv = document.createElement("canvas"), ctx = cv.getContext("2d"), w = M.W + PAD * 2, h = M.H + PADT; cv.width = w; cv.height = h;
  const img = ctx.createImageData(w, h); Copas.prototype._pinta.call(null, { M, e: { k }, buf: new Uint32Array(img.data.buffer), img, ctx, w, h, tw: 40 }, 0, 0);
  const c2 = document.createElement("canvas"); c2.width = M.W; c2.height = M.H; c2.getContext("2d").drawImage(cv, -PAD, -PADT);
  const url = c2.toDataURL(); COPAS_QUIETAS.set(clave, url); return url;
}

/* ═════════════ Los troncos ═════════════ */
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, P = (...l) => l.map(hex), TRONCOS = new Map();
/** El tronco de un árbol: corteza con vetas, nudos, raíces que se abren, musgo del lado de la sombra y sus ramas. */
export function troncoDe(k, vr = 0) {
  const clave = k + vr; if (TRONCOS.has(clave)) return TRONCOS.get(clave);
  const m = MEDIDAS[k], W = Math.ceil(m.w / S), H = Math.ceil(m.h / S), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d"), img = ctx.createImageData(W, H), d = img.data, mk = new Uint8Array(W * H), cx = W / 2, sem = 500 + vr * 13 + k.length;
  const pon = (i, j, c, marca = 1) => { if (i < 0 || j < 0 || i >= W || j >= H) return; const o = (j * W + i) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; if (marca) mk[j * W + i] = 1; };
  const blanco = k === "abedul", C = blanco ? P("#8d8791", "#bdb5bb", "#dcd5d6", "#f1ecea", "#ffffff") : k === "cerezo" ? P("#3f2430", "#5c3542", "#7a4a55", "#97626a", "#b98186") : k === "pino" ? P("#3f2a20", "#58392a", "#734c36", "#8d6246", "#a97b5a") : P("#432b1d", "#5e3b27", "#8a5a3c", "#a8714b", "#c89367");
  const base = H - 1, top = Math.floor(H * ({ pino: 0.55, abedul: 0.13, sauce: 0.26 }[k] || 0.3)), an = { pino: 7, abedul: 6, roble: 13, sauce: 12, cerezo: 9, frutal: 8 }[k] || 8, copa = H * 0.5;
  const eje = (j) => cx + Math.sin((j / H) * 5 + vr * 2.1) * (blanco ? 1.6 : 1.1) * (1 - (j - top) / (base - top)) * 1.6;
  const palo = (x, j, a, q = 0) => { for (let i = Math.floor(x - a / 2); i < x + a / 2; i++) { const u = (i - (x - a / 2)) / a; let z = u < 0.16 ? 3 : u < 0.42 ? 4 : u < 0.62 ? 3 : u < 0.82 ? 2 : 1; const v = hash(i * 3 + Math.floor(Math.sin(j * 0.21 + i) * 0.9), (j + i * 2) >> 2, sem);
    if (blanco) { z = Math.min(4, z); if (v < 0.13 && hash(i >> 2, j >> 1, sem + 1) < 0.5) z = 0; } else { if (v < 0.24) z--; else if (v > 0.86) z++; } if (j < copa + 8) z -= j < copa ? 2 : 1; pon(i, j, C[Math.max(0, Math.min(4, z - q))]); } };
  for (let j = top; j <= base; j++) { const f = (j - top) / (base - top), abre = Math.exp(-(base - j) / (k === "roble" || k === "sauce" ? 6 : 4)) * an * 0.62; palo(eje(j), j, an * (blanco ? 0.3 + Math.min(1, f * 1.7) * 0.75 : 0.62 + f * 0.42) + abre); }
  // Raíces, nudos, ramas que suben a la copa y musgo.
  for (const s of [-1, 1]) for (let q = 0; q < an * 0.6; q++) { const i = Math.round(cx + s * (an * 0.72 + q)); pon(i, base - (q < an * 0.25 ? 1 : 0), C[s < 0 ? 3 : 1]); pon(i, base, C[s < 0 ? 2 : 0]); }
  if (!blanco) for (let n = 0; n < (k === "roble" ? 2 : 1); n++) { const j = Math.floor(H * (0.62 + n * 0.17)), i = Math.round(eje(j) - 1 + n * 2); for (const [a, b, z] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 1], [-1, 0, 1], [2, 0, 1], [0, -1, 4], [1, -1, 3], [0, 2, 3], [1, 2, 2]]) pon(i + a, j + b, C[z]); }
  if (k !== "pino") for (const [s, j0, l, g] of [[-1, 0.5, 22, 3], [1, 0.46, 24, 3], [-1, 0.4, 16, 2], [1, 0.36, 14, 2]]) for (let q = 0; q < l * (W / 110); q++) { const j = Math.round(H * j0 - q * 0.9), x = eje(j) + s * (an * 0.3 + q * (blanco ? 0.55 : 0.92)); for (let a = 0; a < g; a++) pon(Math.round(x), j + a, C[a === 0 ? 3 : a === g - 1 ? 0 : 1]); }
  if (!blanco && k !== "cerezo") for (let n = 0; n < 26; n++) { const j = base - 1 - Math.floor(hash(n, 1, sem) ** 1.6 * 16), i = Math.floor(eje(j) - an * 0.5 + hash(n, 2, sem) * 3 - (base - j < 4 ? 2 : 0)); if (mk[j * W + i]) pon(i, j, hex(hash(n, 3, sem) < 0.4 ? "#8cc46a" : "#5f9a4c")); }
  const con = blanco ? hex("#5a5262") : k === "cerezo" ? hex("#2f1a26") : hex("#32201a");
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!mk[j * W + i] && ((i && mk[j * W + i - 1]) || (i < W - 1 && mk[j * W + i + 1]) || (j < H - 1 && mk[(j + 1) * W + i]) || (j && mk[(j - 1) * W + i] && j < base))) pon(i, j, con, 0);
  ctx.putImageData(img, 0, 0); const u = cv.toDataURL(); TRONCOS.set(clave, u); return u;
}
