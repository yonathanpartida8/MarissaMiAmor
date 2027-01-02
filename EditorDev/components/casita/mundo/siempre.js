/**
 * (Fase 132) LA CÁMARA DE SIEMPRE: el mundo abierto visto igual que su casa y su patio. Fija, de frente y un poco desde arriba: el norte
 * (la casa) queda arriba y el sur, abajo. No gira ni tiene perspectiva; los cuadritos, el tamaño de los monitos y lo que mide cada paso
 * son los mismos del jardín, así que al cruzar el portón el mapa nada más continúa.
 *   · El piso se ve más corto hacia el fondo y lo alto se ve a su tamaño (como en los dibujos del patio): en la pantalla, y = alto − z·K.
 *   · Cada cuadrito del lienzo mide siempre lo mismo en el mundo y todo cae en la misma cuadrícula: al caminar nada tiembla.
 *   · Lo que queda enfrente de tu monito (una copa, una casa, un cerro) se abre alrededor de él; y adentro de una casa, todo el cuarto.
 *
 * (Fase 135) EL CAMARÓGRAFO: sigue siendo la misma cámara, pero sabe qué está pasando y encuadra para eso.
 *   · Cada situación (junto al portón, explorar, un interior, platicar, la cueva, un pleito, manejar, cabalgar, caer) pide su distancia y
 *     su encuadre; se llega con un resorte sin rebote, nunca de golpe.
 *   · El acercamiento se ve parejo porque al final siempre descansa en un tamaño de cuadrito entero: mientras cambia, el lienzo ya trae
 *     los cuadritos del destino y sólo se escala.
 *   · Sigue a quien mira sin quedarse atrás (ni corriendo ni a 80 km/h): lo que se mueve suavecito es el encuadre, no el seguimiento.
 */
import { THREE, U, lim } from "./base.js";

/** En el patio, un metro mide 80 de ancho y 45 de hondo; un cuadrito del monito mide 1.76: aquí, igual (uno de la pantalla = uno de su dibujo). */
export const PATIO = 80, K = 45 / 80, CUADRO = 1.76 / PATIO;
/** Lo que mide, en el mundo, un cuadrito del dibujo de los monitos (se acomoda a la pantalla para que salga parejo). */
export const TEXEL = { q: CUADRO };
const INC = Math.atan(K), SI = Math.sin(INC), CO = Math.cos(INC), OJO = 9, V3 = THREE.Vector3, PORTON = 24;

/** Una cámara sin perspectiva que se coloca por el punto que mira. `fov` sólo sirve para ensancharla tantito (lo usa el reparto). */
export class CamSiempre extends THREE.OrthographicCamera {
  constructor() { super(-1, 1, 1, -1, -260, 320); this.K = K; this.fov = 50; this.w = this.h = 2; this.q = CUADRO; this.rotation.set(-INC, 0, 0); }
  /** w × h cuadritos de q metros. */
  mide(w, h, q = CUADRO) { this.w = w; this.h = h; this.q = q; this.updateProjectionMatrix(); }
  updateProjectionMatrix() { if (this.w) { const k = (this.fov || 50) / 50; this.right = (this.w / 2) * this.q * k; this.left = -this.right; this.top = (this.h / 2) * this.q * CO * k; this.bottom = -this.top; } super.updateProjectionMatrix(); }
  /** Mira a (x, alto v en la pantalla): cae justo en la cuadrícula; devuelve lo que sobra en cuadritos. */
  mira(f) { this.foco = f; const q = this.q, v = f.y - f.z * K, px = (this.w & 1) / 2, py = (this.h & 1) / 2, a = (Math.round(f.x / q - px) + px) * q, b = (Math.round(v / q - py) + py) * q; this.position.set(a, b + f.z * K + SI * OJO, f.z + CO * OJO); this.updateMatrixWorld(); return [(f.x - a) / q, (v - b) / q]; }
}

/** Un resorte que llega sin pasarse: [valor, velocidad] → hacia `me`, con su rapidez w. */
const resorte = (s, a, b, me, w, dt) => { const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n; for (let i = 0; i < n; i++) { s[b] += (w * w * (me - s[a]) - 2 * w * s[b]) * h; s[a] += s[b] * h; } };

export class Siempre {
  constructor(m) {
    this.m = m; this.cam = new CamSiempre(); this.f = new V3(); this.fv = null; this.libre = false; this.px = this.pv = 0; this.w = this.hh = 2; this.dpr = 1; this.B = 89; this.sx = this.sy = 0; this.lado = 2; this.cw = this.ch = 2;
    /* acercamiento: k es el de la situación (1 = el del jardín), zp el de los dedos; z, lo que se escala el lienzo para que se vea así. */
    this.k = this.kt = 1; this.vk = 0; this.zp = this.zm = 1; this.z = 1; this.zc = [0, 0]; this.tz = 0; this.n = this.n0 = 2; this.sit = "anda"; this.tsit = 0;
    /* encuadre: lo que se corre la cámara de quien sigue (metros a lo ancho y a lo alto de la pantalla), con su velocidad. */
    this.ox = this.ov = this.vx = this.vv = 0; this.ys = null; this.vys = 0; this.ant = null; this.tem = 0;
  }
  /** ¿La pantalla va acostada? */
  get al() { return this.w > this.hh; }
  /* ═══════════ El lienzo ═══════════ */
  /** El tamaño del lienzo: cuadritos de un número entero de puntos de la pantalla. base: lo que mide uno en el jardín (en puntos). */
  mide(w, h, dpr) {
    const base = this.m.p.cuadrito?.() || lim(w < h ? w / 350 : h / 720, 0.42, 1.45) * 1.76, otra = w !== this.w || h !== this.hh || dpr !== this.dpr || Math.abs(base / CUADRO - this.B) > 0.01; this.w = w; this.hh = h; this.dpr = dpr; this.B = base / CUADRO; this.n0 = Math.max(1, Math.round(base * dpr)); this.q0 = this.n0 / dpr / this.B;
    const r = CUADRO / this.q0; TEXEL.q = r > 0.93 && r < 1.08 ? this.q0 : CUADRO; if (otra) { this.red = null; if (!this.man) { this.k = this.kt = 1; this.vk = 0; } }
    /* (Fase 133) Al volante: cuadritos de la mitad (más detalle y se ve más lejos sin perder el pixel art); ahí lo que cambia es lo que mide cada uno. */
    if (this.man) { const g = this.m.ligero ? 0.67 : 0.5; this.n = Math.max(1, Math.round(this.n0 * g)); this.PL = this.B * this.k; } else { const L = (this.red ||= [this.n0, this.q0]); this.n = L[0]; this.PL = L[0] / dpr / L[1]; }
    this.lado = this.n / dpr; this.cw = Math.ceil(w / this.lado) + 2; this.ch = Math.ceil(h / this.lado) + 2; this.cam.mide(this.cw, this.ch, this.lado / this.PL); return { w: this.cw, h: this.ch, lado: this.lado };
  }
  /** El acercamiento que más se parece a k y que cae en cuadritos enteros: [cuadrito en puntos, metros que mide, k que resulta]. */
  _red(k, menos = 0) { if (Math.abs(k - 1) < 0.02) return [this.n0, this.q0, 1]; const n = Math.max(1, Math.round(k * this.B * CUADRO * this.dpr - menos)); if (n === this.n0) return [this.n0, this.q0, 1]; const q = menos < 0 && Math.abs(n / this.n0 - k) < Math.abs(n / this.dpr / CUADRO / this.B - k) ? this.q0 : CUADRO; return [n, q, n / this.dpr / q / this.B]; }
  _pon(L) { this.red = L; this.m._mideFijo(); }

  /* ═══════════ Qué está pasando ═══════════ */
  /** La distancia y el encuadre que pide el momento: { k, red, x, v (a dónde mirar; o dx, dv: cuánto correrse), w (qué tan pronto) }. */
  _plan(y, c, E) {
    const m = this.m, al = this.al, P = { k: 1, dx: 0, dv: 0, w: 3, wk: 3.4, n: "anda" }, A = m.armas, T = m.dentroDe, alto = (1.72 * this.B) / this.hh, cer = al ? lim(0.175 / alto, 0.85, 1.3) : 1, cerca = Math.abs(cer - 1) < 0.13 ? 1 : cer; /* (acostado: tu monito, como una sexta parte del alto, para que se vea mucho mundo a los lados) */
    /* Junto al portón mide lo mismo que el patio, para cruzar sin corte. */
    if (m.umbral && !T && (m.umbral.ve || Math.hypot(y.x, y.z - PORTON) < (this.sit === "porton" ? 13 : 10.5))) { P.n = "porton"; P.red = [this.n0, this.q0, 1]; this._anda(P, c, E); return P; }
    if (A?.muerto) { P.n = "cae"; P.k = 1.3; P.wk = 1.1; P.w = 1.6; return P; }
    if (T && m.prof < 0.3 && Math.abs(y.x - T.x) + Math.abs(y.z - T.z) < T.w + T.d) { /* Un interior: el cuarto entero, hasta donde quepa, y sin asomarse de más por las paredes. */
      const g = T.gi || 0, co = Math.abs(Math.cos(g)), si = Math.abs(Math.sin(g)), hx = (T.w * co + T.d * si) / 2 + 0.35, hz = (T.w * si + T.d * co) / 2 + 0.25, v0 = T.piso - (T.z + hz) * K - 0.45, v1 = T.piso + T.al - (T.z - hz) * K + 0.35, [ar, ab] = this._orilla(), W = this.w - 12, H = this.hh - ar - ab; P.n = "casa"; P.k = lim(Math.min(W / (2 * hx), H / (v1 - v0)) / this.B, al ? lim(0.15 / alto, 0.6, 1.1) : 0.62, 1.2); P.red = this._red(P.k, 0.2); P.wk = 2.6; P.w = 3.2;
      const Ep = P.red[2] * this.B, a = W / 2 / Ep, b = H / 2 / Ep, x = T.x, va = (v0 + v1) / 2, v = y.y + 1.05 - y.z * K; P.x = hx <= a ? x : lim(y.x, x - hx + a, x + hx - a); P.v = ((v1 - v0) / 2 <= b ? va : lim(v, v0 + b, v1 - b)) + (ar - ab) / 2 / Ep; return P; }
    if (m.prof > 0.3) { P.n = "cueva"; P.k = al ? cerca * 0.9 : 0.86; this._anda(P, c, E); return P; }
    const pe = A?.pelea?.(); if (pe) { /* Un pleito: se abre tantito y deja lugar para quien tienes enfrente. */ P.n = "pleito"; P.k = al ? cerca * 0.84 : 0.7; P.wk = 3; P.w = 2.6; P.dx = lim(pe.x * 0.5, (-this.w * 0.2) / E, (this.w * 0.2) / E); P.dv = lim(pe.v * 0.5, (-this.hh * 0.14) / E, (this.hh * 0.14) / E); return P; }
    const ch = m.charla; if (ch && ch.t > U.uT.value && c.vel < 0.4 && !m.sentado) { /* Platicando: más de cerca, y los dos a cuadro. */ P.n = "platica"; P.k = cerca * 1.2; P.wk = 2; P.w = 2.2; P.dx = lim((ch.x - y.x) / 2, -1.2, 1.2); P.dv = lim((-(ch.z - y.z) * K) / 2, -0.7, 0.7); return P; }
    if (A?.fuego && !m.sentado && c.vel < 4.6) { /* (Fase 135) Con un arma de tiro en la mano: se ve un poco más, y más hacia donde miras. */ P.n = "armado"; P.k = cerca * (al ? 0.92 : 0.84); P.wk = 2; P.w = 2; P.dx = (Math.sin(m.m.rumbo) * Math.min(150, this.w * 0.17)) / E; P.dv = (-Math.cos(m.m.rumbo) * Math.min(70, this.hh * 0.07)) / E; return P; }
    P.k = cerca; if (m.sentado && !this.man) { P.n = "sentado"; P.w = 2.2; return P; } this._anda(P, c, E); return P;
  }
  /** Caminando: deja lugar hacia donde vas (más, si corres). */
  _anda(P, c, E) { const v = c.vel; if (v < 0.3) return; const f = 0.55 + 0.45 * lim((v - 2) / 4), u = Math.max(1, v); P.dx = ((c.vx / u) * Math.min(96, this.w * 0.17) * f) / E; P.dv = ((-c.vz / u) * Math.min(70, this.hh * 0.085) * f) / E; P.w = 2.4; }
  /** Lo que tapan los botones de arriba y de abajo (en puntos). */
  _orilla() { return this.al ? [this.hh < 480 ? 54 : 70, this.hh < 480 ? 10 : 30] : [112, 88]; }

  /* ═══════════ Al volante ═══════════ */
  /** Qué tanto se ve al manejar: de cerca para verlo bien y, mientras más rápido, tantito más lejos (nunca demasiado). */
  _auto(M, dt) {
    if (M.pel) { M.u = lim((M.u || 1) / M.pel.k, 0.72, 1.45); M.pel = null; } const v = Math.pow(lim(M.v || 0), 0.8), al = this.al, chi = lim((Math.min(this.w, this.hh) - 380) / 500), W = this.w / this.B, H = this.hh / this.B, gr = M.gr || 1;
    const k = al ? H / ((9.6 + 1.6 * chi + (3.4 + 0.8 * chi) * v) * gr) : Math.min(W / ((8.4 + 2.4 * chi + 3.6 * v) * gr), H / (13 * gr)), sube = M.sube > 0 ? 1.16 : 1; /* (al subirse se acerca; al arrancar se abre) */ M.sube = Math.max(0, (M.sube || 0) - dt);
    /* El tirón: al acelerar fuerte la cámara se abre tantito y se queda atrás; al frenar, se acerca. */ M.ja = (M.ja || 0) + (lim((M.ac || 0) / 7, -1, 1) - (M.ja || 0)) * (1 - Math.exp(-dt * 2.6)); return (k * sube * (1 - 0.045 * M.ja)) / (M.u || 1);
  }
  _planAuto(M, E) {
    const P = { n: "auto", w: 2.5, wk: M.sube > 0 ? 3.2 : 1.5 }, gr = M.gr || 1, mx = Math.max(0.2, Math.min((this.w * (this.al ? 0.25 : 0.24)) / E, this.w / 2 / E - (Math.abs(M.dx || 0) * 2.9 + Math.abs(M.dz || 0) * 1.3) * gr - 0.35)), mv = (this.hh * (this.al ? 0.17 : 0.14)) / E, vx = M.vx || 0, vz = M.vz || 0, g = (M.gi || 0) * 0.5; /* en la vuelta, hacia donde va a quedar la trompa */
    const ax = vx * 0.52 - vz * -g * 0.55, az = vz * 0.52 + vx * -g * 0.55, [ar, ab] = this.al ? [0, 14] : [100, 176]; P.dx = lim(ax - (M.ja || 0) * 0.5 * (M.dx || 0), -mx, mx); P.dv = lim(-(az - (M.ja || 0) * 0.5 * (M.dz || 0)) * K, -mv, mv) + (ar - ab) / 2 / E; return P;
  }

  /* ═══════════ Cada cuadro ═══════════ */
  /** Donde mira, de golpe. */
  salta(y) { this.libre = false; this.px = this.pv = 0; this.vx = this.vv = this.vk = this.ox = this.ov = this.vys = 0; this.ys = y.y; this.ant = null; this.f.set(y.x, y.y + 1.05, y.z); this.fv = y.y + 1.05 - y.z * K; this.corta = true; }
  /** Empieza exactamente aquí (así venía la del jardín) y de ahí se acomoda sola. */
  desde(x, v) { this.libre = false; this.px = this.pv = this.vx = this.vv = 0; this.f.x = x; this.fv = v; this.ant = null; this.ven = true; }
  /** Vuelve a ver a tu monito. */
  centra() { this.libre = false; }
  /** Los dedos (o Ctrl + rueda): se acerca o se aleja mientras lo haces y, al soltar, regresa sola, como en la casita. */
  _pellizco(dt, man) {
    const p = man.pel; if (p) { man.pel = null; this.zm = lim(this.zm * p.k, Math.max(0.6, 1 / (this.B * CUADRO * this.dpr) / this.k), 2.4); if (man.pelEn) this.zc = [man.pelEn[0] - this.w / 2, man.pelEn[1] - this.hh / 2]; this.tz = 0.42; } else if (this.zm !== 1 && man.dedos.size < 2 && (this.tz -= dt) < 0) this.zm = 1;
    if (this.zp !== this.zm) { this.zp += (this.zm - this.zp) * (1 - Math.exp(-dt * (this.tz > 0 ? 24 : 8))); if (Math.abs(this.zp - this.zm) < 0.004) this.zp = this.zm; }
  }
  /** El acercamiento: llega con su resorte y cambia de cuadrícula cuando no se nota. */
  _acerca(dt, P) {
    const M = this.man; if (M) { const me = M.t ? this._auto(M, dt) : P.kd; this.kt = me; } else this.kt = P.red[2]; const s = [Math.log(this.k), this.vk]; if (this.corta && !M) { s[0] = Math.log(this.kt); s[1] = 0; } resorte(s, 0, 1, Math.log(this.kt), M && !M.t ? 3.6 : P.wk, dt); this.k = Math.exp(s[0]); this.vk = s[1]; if (Math.abs(this.k / this.kt - 1) < 0.0015 && Math.abs(this.vk) < 0.01) { this.k = this.kt; this.vk = 0; }
    if (M) { if (!M.t && Math.abs(this.k / this.kt - 1) < 0.02) { this.man = null; this.k = this.kt; this.vk = 0; this._pon(P.red); } else { this.PL = this.B * this.k; this.z = 1; this.cam.mide(this.cw, this.ch, this.lado / this.PL); U.uCuad.value = this.cam.q / 9; return; } }
    const E = this.k * this.zp * this.B, L = P.red, PT = L[0] / this.dpr / L[1]; let R = this.red || [this.n0, this.q0, 1];
    if (E < this.PL * 0.999) { const n = Math.max(1, Math.floor(E * CUADRO * this.dpr + 0.001)); R = PT <= E * 1.001 ? L : [n, CUADRO, 0]; } else if (this.k === this.kt && this.zp === 1) R = L;
    if (R[0] !== this.red?.[0] || R[1] !== this.red?.[1]) this._pon(R); this.z = E / this.PL; if (Math.abs(this.z - 1) < 0.0012) this.z = 1;
  }
  /** Sigue a quien toca: lo que se mueve suave es el encuadre. */
  paso(dt, y, c, man) {
    const M = this.man, t = this.B * this.k; if (M) { M.pel = man.pel || M.pel; man.pel = null; this.zp = this.zm = 1; } else this._pellizco(dt, man);
    /* ¿Qué pide el momento? (Cambia de idea con calma: nada de ir y venir.) */ let P = this._plan(y, c, t); if (P.n !== this.sit) { this.tsit += dt; if (this.tsit > (/casa|cae|porton|cueva/.test(P.n) ? 0.05 : P.n === "pleito" || this.sit === "pleito" ? 0.35 : 0.5) || this.corta) { this.sit = P.n; this.tsit = 0; } else if (this.plan) P = { ...this.plan, dx: P.dx ?? 0, dv: P.dv ?? 0, x: this.plan.x, v: this.plan.v }; } else this.tsit = 0; P.red ||= this._red(P.k, this.al && this.hh < 560 && P.k > 1.2 ? -0.28 : 0); /* (acostado en el teléfono, antes más cerca que lejos) */ P.kd = P.red[2]; this.plan = P; if (M?.t) P = { ...P, ...this._planAuto(M, t), x: undefined, v: undefined }; this._acerca(dt, P); const E = this.B * this.k * this.zp;
    /* A quién sigue, sin brinquitos de alto (un escalón, un salto, un tope). */
    const au = M?.t && M.x != null, X = au ? M.x : y.x, Z = au ? M.z : y.z, Y = au ? M.y : y.y, lla = au ? 0.6 : 1.05, aire = !au && c.aire && Math.abs(Y - (this.ys ?? Y)) < 1.6; if (this.ys == null || Math.abs(Y - this.ys) > 6 || this.corta) { this.ys = Y; this.vys = 0; } else { const s = [this.ys, this.vys]; resorte(s, 0, 1, Y, aire ? 2.2 : au ? 6 : 8, dt); this.ys = s[0]; this.vys = s[1]; }
    const V = this.ys + lla - Z * K, a = this.ant, va = au ? M.vx || 0 : c.vx || 0, vb = au ? M.vz || 0 : c.vz || 0;
    if (this.ven) { this.ven = false; this.ox = this.f.x - X; this.ov = this.fv - V; this.vx = this.vv = 0; } else if (a && !this.corta) { /* Si quien sigue se movió de golpe (se levantó de la silla, se subió al coche), la cámara no brinca: se acomoda. */ const dx = X - a[0] - va * dt, dv = V - a[1] + vb * K * dt, d = Math.hypot(dx, dv); if (d > 24) { this.ox = this.ov = this.vx = this.vv = 0; } else if (d > 0.22 || a[2] !== au) { this.ox -= dx; this.ov -= dv; } } this.ant = a || [0, 0, au]; this.ant[0] = X; this.ant[1] = V; this.ant[2] = au;
    /* Arrastrar con el dedo para mirar alrededor. */
    const q = 1 / E, anda = c.vel > 0.3; if (M) { man.arr = null; this.libre = false; } if (man.arr) { const [dx, dy] = man.arr; man.arr = null; if (dx || dy) { this.libre = true; this.px -= dx * q; this.pv += dy * q; const l = Math.hypot(this.px, this.pv * 1.6), ma = 46; if (l > ma) { this.px *= ma / l; this.pv *= ma / l; } } }
    if (!this.libre || (anda && (!man.dedos.size || man.sig))) { const r = Math.exp(-(this.libre ? 2.4 : 5) * dt); this.px *= r; this.pv *= r; if (this.libre && Math.hypot(this.px, this.pv) < 0.2) this.libre = false; }
    const me = this.meta, tx = me ? me[0] - X : P.x != null ? P.x - X : P.dx, tv = me ? me[1] - V : P.v != null ? P.v - V : P.dv, w = me ? 6.5 : P.w; if (this.corta) { this.ox = tx; this.ov = tv; this.vx = this.vv = 0; this.corta = false; } else { resorte(this, "ox", "vx", tx, w, dt); resorte(this, "ov", "vv", tv, w, dt); }
    /* Pase lo que pase, quien sigue no se sale del cuadro. */ if (!me) { const lx = M ? Math.max(0.3, Math.min((this.w * 0.33) / E, this.w / 2 / E - (Math.abs(M.dx || 0) * 2.8 + Math.abs(M.dz || 0) * 1.2) * (M.gr || 1) - 0.2)) : (this.w * 0.36) / E, lv = (this.hh * (M ? 0.3 : 0.36)) / E; if (P.x == null) { this.ox = lim(this.ox, -lx, lx); this.ov = lim(this.ov, -lv, lv); } }
    this.f.x = X + this.ox + (me ? 0 : this.px); this.fv = V + this.ov + (me ? 0 : this.pv); this.f.z = Z + (this.libre ? -this.pv / K : 0); this.f.y = this.fv + this.f.z * K; const [ex, ev] = this.cam.mira(this.f); this.sx = -ex * this.lado; this.sy = ev * this.lado; this._abre(dt, y);
  }
  /** Lo que se abre para que no te tapen. */
  _abre(dt, y) {
    const m = this.m, T = m.T; U.uFijo.value.set(0, SI, CO, 1); U.uEnAuto.value = m.sentado?.oculto || this.man?.t ? 1 : 0; /* (Fase 133) Entre los árboles se abre mucho más (y al manejar también): se ve la vereda, no puras copas. */ const bq = m.sentado?.abre ?? lim((T.sombraCopa(y.x, y.z + 2) + T.sombraCopa(y.x, y.z + 6)) * 0.75 - 0.15) * (m.dentroDe || m.prof > 0.3 ? 0 : 1); this.ho = (this.ho || 0) + (bq - (this.ho || 0)) * (1 - Math.exp(-dt * 2)); const A = this.man?.t ? this.man : null; if (A) { /* (Fase 135) Al volante se abre lo suficiente para ver el coche completo, y parejo. */ const g = A.gr || 1; U.uHoyo.value.set((2 + 1.5 * Math.abs(A.dx || 0)) * g, 2.5 * g, K, 0.6); } else U.uHoyo.value.set(0.95 + 1.75 * this.ho, 1.5 + 1.55 * this.ho, K, 1 + 1.1 * this.ho);
    /* (Fase 135) Adentro: se recorta todo lo que tape el cuarto (su techo, la casa de enfrente, un árbol), abriéndose desde ti. */
    const C = (this.cor ||= { T: null, r: 0 }), D = m.dentroDe && m.dentroDe.w && m.prof < 0.3 ? m.dentroDe : null; if (D && C.T !== D) { if (C.T) { C.T.tapa3?.(false); C.r = 0; } C.T = D; const g = D.gi || 0; U.uCasa.value.set(D.x, D.z, Math.cos(g), Math.sin(g)); U.uCasaT.value.set(D.w / 2 - 0.2, D.d / 2 - 0.2, D.piso - 0.02, D.piso + D.al - 0.02); } if (C.T) { const R = Math.hypot(C.T.w, C.T.d) + 3; if (D) { C.r = Math.min(R, C.r + dt * (3 + C.r * 3.4)); if (C.r >= R) C.T.tapa3?.(true); } else { C.T.tapa3?.(false); C.r -= dt * (5 + C.r * 2.6); if (C.r <= 0) { C.r = 0; C.T = null; } } } U.uCorte.value = C.r;
  }
  /* ═══════════ De la pantalla al mundo y de regreso ═══════════ */
  get E() { return this.PL * this.z; }
  get tx() { return this.zp === 1 || this.zp < 1 ? 0 : this.zc[0] * (1 - this.zp); }
  get ty() { return this.zp === 1 || this.zp < 1 ? 0 : this.zc[1] * (1 - this.zp); }
  /** Lo que se ve, para centrar ahí las sombras. */
  marco() { const m = (this.mc ||= {}), E = this.E; m.x = this.f.x; m.y = this.f.y; m.z = this.f.z; m.r = Math.hypot(this.w / 2 / E, this.hh / 2 / E / K) / 0.8; return m; }
  /** (Fase 135) ¿Eso cae en lo que se ve? (r: lo que mide, en metros) */
  cabe(x, y, z, r = 1) { const E = this.E; return Math.abs(x - this.f.x) < this.w / 2 / E + r && Math.abs(y - z * K - this.fv) < this.hh / 2 / E + r; }
  /** Un punto del mundo, en la pantalla. */
  punto(p, r = {}) { const E = this.E; r.x = this.w / 2 + this.tx + (p.x - this.f.x) * E; r.y = this.hh / 2 + this.ty - (p.y - p.z * K - this.fv) * E; r.d = 9; r.ve = r.x > -60 && r.x < this.w + 60 && r.y > -60 && r.y < this.hh + 90; return r; }
  /** Del dedo al mundo: por dónde entra la línea de la vista (se recorre con t en metros hacia el norte). */
  rayo(x, y) { const E = this.E; return { x: this.f.x + (x - this.w / 2 - this.tx) / E, v: this.fv - (y - this.hh / 2 - this.ty) / E }; }
  /** Dónde va el lienzo (lo que le falta a la cuadrícula se corre aquí, para que se deslice parejo) y el temblor de los golpes. */
  pone(st) {
    const t = this.m.p.reducido ? 0 : Math.min(1.2, this.m.temblor || 0), T = U.uT.value, a = t * t * 9, M = this.man, ru = M?.t && !this.m.p.reducido ? Math.min(1, M.ru || 0) * 1.5 : 0, bx = a ? a * (Math.sin(T * 71) * 0.6 + Math.sin(T * 113 + 1.3) * 0.4) : 0, by = (a ? a * (Math.sin(T * 83 + 2.1) * 0.6 + Math.sin(T * 127) * 0.4) : 0) + ru * Math.sin(T * 47) * (0.6 + 0.4 * Math.sin(T * 31)), Z = this.z, l = this.lado;
    const x = this.w / 2 + this.tx + (-(this.cw * l) / 2 + this.sx) * Z + Math.round(bx), y = this.hh / 2 + this.ty + (-(this.ch * l) / 2 + this.sy) * Z + Math.round(by); st.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)${Z === 1 ? "" : ` scale(${Z.toFixed(4)})`}`;
  }
}
