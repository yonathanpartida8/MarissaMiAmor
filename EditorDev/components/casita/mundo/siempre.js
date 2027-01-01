/**
 * (Fase 132) LA CÁMARA DE SIEMPRE: el mundo abierto visto igual que su casa y su patio. Fija, de frente y un poco desde arriba: el norte
 * (la casa) queda arriba y el sur, abajo. No gira ni tiene perspectiva; los cuadritos, el tamaño de los monitos y lo que mide cada paso
 * son los mismos del jardín, así que al cruzar el portón el mapa nada más continúa.
 *   · El piso se ve más corto hacia el fondo y lo alto se ve a su tamaño (como en los dibujos del patio): en la pantalla, y = alto − z·K.
 *   · Cada cuadrito del lienzo mide siempre lo mismo en el mundo y todo cae en la misma cuadrícula: al caminar nada tiembla.
 *   · Lo que queda enfrente de tu monito (una copa, una casa, un cerro) se abre alrededor de él.
 */
import { THREE, U, lim } from "./base.js";

/** En el patio, un metro mide 80 de ancho y 45 de hondo; un cuadrito del monito mide 1.76: aquí, igual (uno de la pantalla = uno de su dibujo). */
export const PATIO = 80, K = 45 / 80, CUADRO = 1.76 / PATIO;
/** Lo que mide, en el mundo, un cuadrito del dibujo de los monitos (se acomoda a la pantalla para que salga parejo). */
export const TEXEL = { q: CUADRO };
const CERO = [0, 0], INC = Math.atan(K), SI = Math.sin(INC), CO = Math.cos(INC), OJO = 9, V3 = THREE.Vector3, _p = new V3();

/** Una cámara sin perspectiva que se coloca por el punto que mira. `fov` sólo sirve para ensancharla tantito (lo usa el reparto). */
export class CamSiempre extends THREE.OrthographicCamera {
  constructor() { super(-1, 1, 1, -1, -260, 320); this.fov = 50; this.w = this.h = 2; this.q = CUADRO; this.rotation.set(-INC, 0, 0); }
  /** w × h cuadritos de q metros. */
  mide(w, h, q = CUADRO) { this.w = w; this.h = h; this.q = q; this.updateProjectionMatrix(); }
  updateProjectionMatrix() { if (this.w) { const k = (this.fov || 50) / 50; this.right = (this.w / 2) * this.q * k; this.left = -this.right; this.top = (this.h / 2) * this.q * CO * k; this.bottom = -this.top; } super.updateProjectionMatrix(); }
  /** Mira a (x, alto v en la pantalla): cae justo en la cuadrícula; devuelve lo que sobra en cuadritos. */
  mira(f) { const q = this.q, v = f.y - f.z * K, px = (this.w & 1) / 2, py = (this.h & 1) / 2, a = (Math.round(f.x / q - px) + px) * q, b = (Math.round(v / q - py) + py) * q; this.position.set(a, b + f.z * K + SI * OJO, f.z + CO * OJO); this.updateMatrixWorld(); return [(f.x - a) / q, (v - b) / q]; }
}

export class Siempre {
  constructor(m) { this.m = m; this.cam = new CamSiempre(); this.f = new V3(); this.vx = this.vv = this.ade = 0; this.libre = false; this.px = this.pv = 0; this.z = this.zm = 1; this.zc = [0, 0]; this.chico = false; this.sx = this.sy = 0; this.lado = 2; }
  /** El tamaño del lienzo: cuadritos de un número entero de puntos de la pantalla. base: lo que mide uno en el jardín (en puntos). */
  mide(w, h, dpr) { const base = this.m.p.cuadrito?.() || lim((w < h ? w / 350 : h / 720), 0.42, 1.45) * 1.76; this.w = w; this.hh = h; this.n0 = Math.max(1, Math.round(base * dpr)); this.n1 = Math.max(1, Math.floor(this.n0 * 0.67)); const n = this.n0; this.lado = n / dpr; const g = this.chico ? n / this.n1 : 1, W = Math.ceil((w / this.lado) * g) + 2, H = Math.ceil((h / this.lado) * g) + 2; const qq = (this.lado * 1.76) / (base * PATIO), r = CUADRO / qq; TEXEL.q = r > 0.93 && r < 1.08 ? qq : CUADRO; this.qb = qq;
    /* (Fase 133) Al volante: cuadritos de la mitad (se ve más lejos sin perder el pixel art) y la cámara se abre sola con la velocidad. */
    if (this.man) { const n2 = Math.max(1, Math.round(n / 2)), l2 = n2 / dpr, W2 = Math.ceil(w / l2) + 2, H2 = Math.ceil(h / l2) + 2; this.qb = (qq * n2) / n; this.lado = l2; this.chico = false; this.z = this.zm = 1; this.cam.mide(W2, H2, this.qb * this.man.f); this.cw = W2; this.ch = H2; return { w: W2, h: H2, lado: l2 }; }
    this.cam.mide(W, H, qq); this.cw = W; this.ch = H; return { w: W, h: H, lado: this.lado }; }
  /** Qué tanto se abre la cámara al volante. */
  _abre(dt, man) {
    const M = this.man, v = M.v || 0, a = (this.w / this.lado) * this.qb, b = ((this.hh / this.lado) * this.qb) / K, al = this.w > this.hh; if (man.pel) { M.u = lim((M.u || 1) / man.pel.k, 0.75, 1.5); man.pel = null; } const me = M.t ? Math.max((al ? 24 + 12 * v : 13 + 9 * v) / a, (al ? 25 + 12 * v : 24 + 14 * v) / b, 1) * (M.u || 1) : 1; M.f += (me - M.f) * (1 - Math.exp(-dt * (M.t ? 1.5 : 4))); if (!M.t && M.f < 1.04) { this.man = null; this.m._mideFijo(); return; } this.cam.mide(this.cw, this.ch, this.qb * M.f); U.uCuad.value = this.cam.q / 9;
  }
  /** Donde mira, de golpe. */
  salta(y) { this._meta(y); this.f.set(this.mx, this.mv + this.mz * K, this.mz); this.fv = this.mv; this.vx = this.vv = this.ade = 0; this.px = this.pv = 0; this.libre = false; }
  /** Pellizcar (o Ctrl + rueda): se acerca o se aleja mientras lo haces y, al soltar, regresa sola, como en la casita. */
  _pellizco(dt, man) {
    const p = man.pel; if (p) { man.pel = null; this.zm = lim(this.zm * p.k, this.n1 / this.n0, 2.4); if (man.pelEn) this.zc = [man.pelEn[0] - this.w / 2, man.pelEn[1] - this.hh / 2]; this.tz = 0.42; if (this.zm < 0.995 && !this.chico) { this.chico = true; this.m._mide(); } }
    else if (this.zm !== 1 && man.dedos.size < 2 && (this.tz -= dt) < 0) this.zm = 1; if (this.z !== this.zm) { this.z += (this.zm - this.z) * (1 - Math.exp(-dt * (this.tz > 0 ? 24 : 8))); if (Math.abs(this.z - this.zm) < 0.004) { this.z = this.zm; if (this.z === 1 && this.chico) { this.chico = false; this.m._mide(); } } }
  }
  /** Vuelve a ver a tu monito. */
  centra() { this.libre = false; }
  _meta(y) { this.mx = y.x; this.mz = y.z; this.mv = y.y + 1.05 - y.z * K; }
  /** Un punto del mundo, en la pantalla. */
  /** Lo que se ve, para centrar ahí las sombras. */
  marco() { const q = this.cam.q, m = (this.mc ||= {}); m.x = this.f.x; m.y = this.f.y; m.z = this.f.z; m.r = Math.hypot((this.cw * q) / 2, (this.ch * q) / 2 / K) / 0.8; return m; }
  punto(p, r = {}) { const q = this.cam.q; const Z = this.z, [zx, zy] = this.z < 1 ? CERO : this.zc; r.x = this.w / 2 + zx + (((p.x - this.f.x) / q) * this.lado - zx) * Z; r.y = this.hh / 2 + zy + (-((p.y - p.z * K - this.fv) / q) * this.lado - zy) * Z; r.d = 9; r.ve = r.x > -60 && r.x < this.w + 60 && r.y > -60 && r.y < this.hh + 90; return r; }
  /** Del dedo al mundo: por dónde entra la línea de la vista (se recorre con t en metros hacia el norte). */
  rayo(x, y) { const q = this.cam.q, [zx, zy] = this.z < 1 ? CERO : this.zc; x = this.w / 2 + zx + (x - this.w / 2 - zx) / this.z; y = this.hh / 2 + zy + (y - this.hh / 2 - zy) / this.z; return { x: this.f.x + ((x - this.w / 2) / this.lado) * q, v: this.fv + ((this.hh / 2 - y) / this.lado) * q }; }
  /** El resorte del patio: sigue a tu monito sin jalones y deja lugar hacia donde vas. */
  paso(dt, y, c, man) {
    if (this.man) this._abre(dt, man); else this._pellizco(dt, man); this._meta(y); const AU = this.man?.t ? this.man : null; if (AU) { const q0 = this.cam.q / this.lado, mx = this.w * q0 * 0.3, mv = this.hh * q0 * 0.27; this.meta = [AU.x == null ? this.mx : AU.x + lim((AU.lx || 0) * 0.85, -mx, mx), AU.x == null ? this.mv : AU.y + 0.6 - AU.z * K - lim((AU.lz || 0) * 0.95 * K, -mv, mv) - (this.w < this.hh ? 26 * q0 : 0)]; this._ma = true; man.arr = null; this.libre = false; } else if (this._ma) { this._ma = false; this.meta = null; } const q = this.cam.q / this.lado, anda = c.vel > 0.3; if (man.arr) { const [dx, dy] = man.arr; man.arr = null; if (dx || dy) { this.libre = true; this.px -= (dx * q) / this.z; this.pv += (dy * q) / this.z; const l = Math.hypot(this.px, this.pv * 1.6), M = 46; if (l > M) { this.px *= M / l; this.pv *= M / l; } } }
    if (this.libre && anda && (!man.dedos.size || man.sig)) { const k = Math.exp(-2.4 * dt); this.px *= k; this.pv *= k; if (Math.hypot(this.px, this.pv) < 0.2) this.libre = false; } if (!this.libre) { const k = Math.exp(-5 * dt); this.px *= k; this.pv *= k; }
    const dir = anda ? c.vx / Math.max(1, c.vel) : 0; this.ade += (dir * Math.min(70, this.w * 0.14) * q - this.ade) * (1 - Math.exp(-dt * 2.2)); const X = this.meta ? this.meta[0] : this.mx + this.ade + this.px, V = this.meta ? this.meta[1] : this.mv + this.pv; if (Math.abs(X - this.f.x) > 60 || this.fv == null || Math.abs(V - this.fv) > 60) { this.f.x = X; this.fv = V; this.vx = this.vv = 0; }
    const w = man.dedos.size && this.libre ? 26 : this.meta ? 7 : anda ? 5.6 : 4, n = Math.ceil(dt / 0.012), h = dt / n; for (let i = 0; i < n; i++) { this.vx += (w * w * (X - this.f.x) - 2 * w * this.vx) * h; this.f.x += this.vx * h; this.vv += (w * w * (V - this.fv) - 2 * w * this.vv) * h; this.fv += this.vv * h; }
    this.f.z = y.z + (this.libre ? -this.pv / K : 0); this.f.y = this.fv + this.f.z * K; const [a, b] = this.cam.mira(this.f); this.sx = -a * this.lado; this.sy = b * this.lado;
    U.uFijo.value.set(0, SI, CO, 1); /* (Fase 133) Entre los árboles se abre mucho más (y al manejar también): se ve la vereda, no puras copas. */ const bq = this.m.sentado?.abre ?? lim((this.m.T.sombraCopa(y.x, y.z + 2) + this.m.T.sombraCopa(y.x, y.z + 6)) * 0.75 - 0.15) * (this.m.dentroDe || this.m.prof > 0.3 ? 0 : 1); this.ho = (this.ho || 0) + (bq - (this.ho || 0)) * (1 - Math.exp(-dt * 2)); U.uHoyo.value.set(0.95 + 1.75 * this.ho, 1.5 + 1.55 * this.ho, K, 1 + 1.1 * this.ho);
  }
  /** Dónde va el lienzo (lo que le falta a la cuadrícula se corre aquí, para que se deslice parejo). */
  pone(st) { const tr = this.m.p.reducido ? 0 : Math.min(1, this.m.temblor || 0) * 7, x = (this.w - this.cw * this.lado) / 2 + this.sx + (tr ? Math.round((Math.random() - 0.5) * tr) : 0), y = (this.hh - this.ch * this.lado) / 2 + this.sy + (tr ? Math.round((Math.random() - 0.5) * tr) : 0); if (this.z === 1) { st.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`; return; } const Z = this.z, [zx, zy] = this.z < 1 ? CERO : this.zc; st.transform = `translate(${(this.w / 2 + zx + (x - this.w / 2 - zx) * Z).toFixed(2)}px,${(this.hh / 2 + zy + (y - this.hh / 2 - zy) * Z).toFixed(2)}px) scale(${Z.toFixed(4)})`; }
}
