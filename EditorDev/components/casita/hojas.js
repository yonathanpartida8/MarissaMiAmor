/**
 * (Fase 129) LAS HOJAS Y EL AIRE DEL JARDÍN: todo lo suelto que el viento se lleva, cada cosa con su peso.
 *
 *   · Cada árbol suelta lo suyo (pétalos el cerezo, hojas el roble, hojitas doradas el abedul, tiritas el sauce, agujas el
 *     pino), más mientras más fuerte LE sopla. Caen planeando: de canto bajan rápido, de panza se frenan y se van de lado.
 *   · En el piso se quedan entre el pasto. Una ráfaga las levanta y las arrastra; si corres entre ellas, salen volando. En el
 *     río se van con la corriente y en el estanque flotan y hacen ondas; mojadas por la lluvia, pesan más.
 *   · En el aire: polen que brilla con el sol, las semillas del diente de león, rayitas del viento en las ráfagas, el humo
 *     de la chimenea (que el viento dobla) y, de noche, luciérnagas que se van prendiendo juntas.
 *   · Lo del piso se pinta en el lienzo del pasto (así el pasto lo tapa a medias); lo del aire, en otro igual de chiquito.
 */
import { el } from "../ui.js";
import { MAPA, T, tipoEn, hash, rioY, ESCENARIO, MEDIDAS, ES_ARBOL, FACHADA } from "./exterior.js";
import { nivel } from "./graficos.js";

const S = MAPA.px, Y0 = MAPA.fondo - 12, YA = -MAPA.arriba;
const col = (h, a = 255) => { const n = parseInt(h.slice(1), 16); return (((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0); };
const azar = (a, b) => a + Math.random() * (b - a), elige = (l) => l[(Math.random() * l.length) | 0];
/** De cada árbol: sus colores (claro, medio, oscuro), cuánto suelta y qué tan rápido cae. */
const CLASE = {
  cerezo: { c: [["#ffe1ea", "#ffc2d6", "#f59dbb"], ["#ffffff", "#ffd3e1", "#f5a9c4"]], n: 2.4, cae: 34, f: 0 }, roble: { c: [["#93d983", "#72c26a", "#4f9a52"], ["#d8c86a", "#b99a48", "#8a6a34"], ["#b6d873", "#8fb552", "#668a3e"]], n: 0.8, cae: 52, f: 1 },
  abedul: { c: [["#eef8b8", "#d7ec8f", "#a9c465"], ["#ffe99a", "#f0c95c", "#c4973c"]], n: 1.2, cae: 44, f: 2 }, sauce: { c: [["#d8f0ac", "#a9d47c", "#79b45c"]], n: 1, cae: 48, f: 3 }, frutal: { c: [["#b9eba0", "#8fd77f", "#55a659"]], n: 0.5, cae: 52, f: 2 }, pino: { c: [["#a98a55", "#7f6440", "#5b472e"]], n: 0.4, cae: 80, f: 4 },
  monton: { c: [["#f7c766", "#dc9a3a", "#a5662a"], ["#ef9a5a", "#cf6a38", "#93422a"], ["#e0847a", "#b9514e", "#7d3238"], ["#d8c86a", "#b99a48", "#8a6a34"]], n: 0, cae: 50, f: 1 },
};
const CLASES = Object.keys(CLASE);
/** Cómo se ve cada una según va girando: cuadritos [x, y, tono]. */
const FIG = [
  [[[0, 0, 0], [1, 0, 1]], [[0, 0, 0], [1, 0, 1], [0, 1, 1]], [[0, 0, 1], [0, 1, 2]], [[0, 0, 0], [1, 1, 1], [1, 0, 1]]],
  [[[0, 0, 0], [1, 0, 1], [2, 0, 1], [1, 1, 2]], [[0, 0, 1], [1, 0, 0], [1, 1, 1], [2, 1, 2]], [[0, 0, 1], [0, 1, 0], [0, 2, 2], [1, 1, 1]], [[1, 0, 0], [2, 0, 1], [0, 1, 1], [1, 1, 2]]],
  [[[0, 0, 0], [1, 0, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 1]], [[0, 0, 1], [1, 0, 0], [1, 1, 2]], [[0, 0, 1], [0, 1, 2]]],
  [[[0, 0, 0], [1, 0, 1], [2, 0, 2]], [[0, 0, 0], [1, 1, 1], [2, 1, 2]], [[0, 0, 0], [0, 1, 1], [0, 2, 2]], [[2, 0, 0], [1, 1, 1], [0, 1, 2]]],
  [[[0, 0, 1], [1, 0, 2]], [[0, 0, 1], [1, 1, 2]], [[0, 0, 1], [0, 1, 2]], [[1, 0, 1], [0, 1, 2]]],
];
const COLS = Object.fromEntries(CLASES.map((k) => [k, CLASE[k].c.map((l) => l.map((h) => col(h)))]));
/** De noche el lienzo del aire va ENCIMA de lo oscuro (para que las luciérnagas alumbren): lo demás se pinta ya anochecido. */
const oscura = (c) => { const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255; return ((c & 0xff000000) | (Math.round(b * 0.62 + 34) << 16) | (Math.round(g * 0.5 + 10) << 8) | Math.round(r * 0.5 + 14)) >>> 0; }, NOCHE = new Map(), nocturna = (c) => { let v = NOCHE.get(c); if (v === undefined) NOCHE.set(c, (v = oscura(c))); return v; };
const TOPE = { 0: 0, 1: 70, 2: 130, 3: 190, 4: 260 };

export class Hojas {
  constructor(patio, n) {
    this.patio = patio; this.j = patio.j; this.l = []; this.motas = []; this.ondas = []; this.humo = []; this.rayas = []; this.luces = []; this.listo = false; this.v = null; this._th = 0;
    this.cv = el("canvas.ca-aire", { "aria-hidden": "true" }); this.ctx = this.cv.getContext("2d"); this.j.mundo.append(this.cv);
    this.arboles = ESCENARIO.filter((e) => ES_ARBOL.has(e.k));
  }
  /** Las que ya estaban tiradas cuando llegaste. */
  _regar() {
    this.listo = true; const t = this.t0 || 0;
    for (const e of this.arboles) for (let q = 0; q < 5 * CLASE[e.k].n + 1; q++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()), m = MEDIDAS[e.k], x = e.x + Math.cos(a) * m.w * 0.5 * r, y = e.y + 8 + Math.sin(a) * 46 * r; if (tipoEn(x, y) === T.PASTO || tipoEn(x, y) === T.TIERRA) this.l.push(this._una(e.k, x, y, 0, 1, t)); }
  }
  _una(k, x, y, z, est = 0) { const C = COLS[k]; return { k, f: CLASE[k].f, cae: CLASE[k].cae, C: C[(Math.random() * C.length) | 0], x, y, z, vx: azar(-10, 10), vy: azar(-6, 6), vz: 0, ph: Math.random() * 4, g: azar(1.6, 4.2) * (Math.random() < 0.5 ? -1 : 1), est, vida: azar(80, 260), um: azar(0.42, 0.95) }; }
  /** Suelta hojas de un árbol (al sacudirlo, con una ráfaga o si algo le pega). */
  suelta(k, x, y, alto, n = 6, ancho = 120) { if (!CLASE[k]) return; for (let i = 0; i < n; i++) this.l.push(this._una(k, x + azar(-ancho, ancho) / 2, y + azar(-10, 24), alto * azar(0.55, 0.95))); }
  /** Algo las avienta (un brinco, la escoba, una patada): salen en rueda. */
  avienta(x, y, r = 50, f = 1, lado = 0) { let n = 0; for (const h of this.l) { if (h.est !== 1) continue; const dx = h.x - x, dy = (h.y - y) * 1.6, d = Math.hypot(dx, dy); if (d > r) continue; h.est = 0; h.vx = (dx / (d || 1)) * 70 * f + lado * 90 * f + azar(-20, 20); h.vy = (dy / (d || 1)) * 24 * f; h.vz = azar(50, 120) * f; h.z = 1; n++; } return n; }
  /** (Fase 129) Un brinco en el montón: salen volando para todos lados. */
  revienta(x, y, n = 26, f = 1) { for (let i = 0; i < n && this.l.length < 420; i++) { const h = this._una("monton", x + azar(-26, 26), y + azar(-8, 10), azar(4, 22)), a = Math.random() * 6.28; Object.assign(h, { vx: Math.cos(a) * azar(30, 120) * f, vy: Math.sin(a) * azar(6, 34) * f, vz: azar(130, 330) * f, vida: azar(20, 60) }); this.l.push(h); } }
  onda(x, y, max = 16, f = 1) { if (this.ondas.length < 40) this.ondas.push({ x, y, r: 1, max, f }); }
  /** Un puñado de cosas que flotan: semillas de diente de león, chispitas, pelitos de pasto. */
  mota(tipo, x, y, z, n = 1, o = {}) { const tope = nivel(this.j.gfx) >= 3 ? 170 : 90; for (let i = 0; i < n && this.motas.length < tope; i++) this.motas.push({ tipo, x: x + azar(-5, 5), y, z: z + azar(-3, 5), vx: azar(-14, 14), vy: azar(-5, 5), vz: azar(4, 26), ph: Math.random() * 6.28, t: 0, vida: tipo === "semilla" ? azar(7, 15) : tipo === "polen" ? azar(6, 12) : azar(0.6, 1.4), ...o }); }
  cuadro(V, t, dt, viento, gente) {
    this.t0 = t; if (!this.listo) this._regar();
    const j = this.j, nv = nivel(j.gfx), clima = j.climaActual?.() || "sol", llueve = clima !== "sol", noche = j.esNoche?.(), h = Math.min(0.08, dt), tope = TOPE[nv] || 0;
    // ── Los árboles que se ven sueltan lo suyo ──
    for (const e of this.arboles) {
      const m = MEDIDAS[e.k]; if (e.x < V.L - 260 || e.x > V.R + 60 || e.y < V.T || e.y - m.h > V.B) continue;
      const f = viento.en(e.x, e.y - 160); if (this.l.length < tope && Math.random() < (0.05 + f * f * 1.5) * CLASE[e.k].n * h) this.l.push(this._una(e.k, e.x + azar(-0.4, 0.4) * m.w, e.y + azar(-12, 26), m.h * azar(0.45, 0.85)));
    }
    for (let q = this.l.length - 1; q >= 0; q--) {
      const o = this.l[q]; o.vida -= h; let fuera = o.vida <= 0 && o.est !== 0;
      const f = viento.en(o.x, o.y);
      if (o.est === 0) {
        // Planea: de canto cae rápido, de panza se frena y se resbala de lado.
        o.ph += o.g * h * (0.7 + f); const can = Math.abs(Math.sin(o.ph * 1.5708)); o.vz += ((-o.cae * (0.45 + can * 0.9) + f * 26 * Math.sin(o.ph * 0.7 + o.um * 9)) - o.vz) * Math.min(1, h * 3.2);
        o.vx += (f * 210 + Math.cos(o.ph * 1.1) * 34 - o.vx) * Math.min(1, h * 1.9); o.vy += (Math.sin(o.ph * 0.8) * 9 - o.vy) * Math.min(1, h * 2);
        o.x += o.vx * h; o.y += o.vy * h; o.z += o.vz * h;
        if (o.z <= 0) { o.z = 0; const ty = tipoEn(o.x, o.y); if (ty === T.AGUA || ty === T.ORILLA) { o.est = 2; o.vx *= 0.2; this.onda(o.x, o.y, 9); } else if (o.y < MAPA.fondo + 14 || ty === T.BARRANCO || ty === T.CASA) fuera = true; else { o.est = 1; o.ph = Math.floor(o.ph); } }
      } else if (o.est === 1) {
        if (f > o.um + (llueve ? 0.35 : 0) && Math.random() < h * 5) { o.est = 0; o.vz = 40 + f * 60 * Math.random(); o.vx = f * 120; o.z = 1; }
        else for (const g of gente) { const v = Math.abs(g.vx) + Math.abs(g.vy); if (v < 60) continue; const dx = o.x - g.x, dy = (o.y - g.y) * 1.8; if (dx * dx + dy * dy < 560 && Math.random() < h * (v > 190 ? 16 : 5)) { o.est = 0; o.z = 1; o.vx = g.vx * azar(0.3, 0.8) + azar(-40, 40); o.vy = azar(-14, 14); o.vz = 26 + v * azar(0.14, 0.36); break; } }
      } else {
        // En el agua: la corriente del río se la lleva; en el estanque, la empuja el viento.
        const rio = o.y > 1100; o.ph += h * 0.18 * o.g; o.vx += ((rio ? 30 + 10 * Math.sin(o.x * 0.02) : f * 16) - o.vx) * h * 1.4; const nx = o.x + o.vx * h; if (rio) o.y += (rioY(nx) - rioY(o.x)) + Math.sin(t * 0.7 + o.um * 20) * h * 2;
        const ty = tipoEn(nx, o.y); if (ty === T.AGUA || ty === T.PUENTE) o.x = nx; else if (rio) o.y += (rioY(o.x) - o.y) * h * 0.8; if (o.x > 2280) fuera = true; o.bajo = ty === T.PUENTE; o.vida -= h;
      }
      if (fuera || o.x > MAPA.w || o.x < 0) { this.l[q] = this.l[this.l.length - 1]; this.l.pop(); }
    }
    // ── Lo chiquito que flota ──
    const sol = !noche && !llueve, polen = nv >= 3 ? 46 : 24; let np = 0; for (const m of this.motas) if (m.tipo === "polen") np++;
    if (sol && np < polen && Math.random() < h * 9) { const x = azar(V.L - 60, V.R), y = azar(Math.max(V.T + 60, MAPA.fondo + 20), V.B); this.mota("polen", x, y, azar(8, 90)); }
    for (let q = this.motas.length - 1; q >= 0; q--) { const m = this.motas[q]; m.t += h; const f = viento.en(m.x, m.y), li = m.tipo === "semilla" ? 1.35 : m.tipo === "polen" ? 1 : 0.25; if (m.tipo === "brizna") m.vz -= 190 * h; else m.vz += (Math.sin(m.ph + t * 1.1) * 9 + f * 12 - (m.tipo === "semilla" ? 1 : 0) - m.vz) * h * 1.6; m.vx += (f * 150 * li + Math.sin(t * 0.9 + m.ph) * 9 - m.vx) * h * 1.7; m.x += m.vx * h; m.y += m.vy * h; m.z += m.vz * h; if (m.t > m.vida || m.z < 0 || m.x > MAPA.w) { this.motas[q] = this.motas[this.motas.length - 1]; this.motas.pop(); } }
    // ── Las rayitas del viento, en las ráfagas ──
    if (nv >= 2 && this.rayas.length < 3 && Math.random() < h * 0.7) { const x = azar(V.L, V.L + (V.R - V.L) * 0.6), y = azar(Math.max(V.T + 80, 300), V.B - 60), f = viento.en(x, y); if (f > 0.44) this.rayas.push({ x, y, v: 260 + f * 200, t: 0, vida: azar(1.1, 1.9), ph: Math.random() * 6.28, riza: Math.random() < 0.45 ? azar(0.35, 0.6) : 9, l: [] }); }
    for (let q = this.rayas.length - 1; q >= 0; q--) { const r = this.rayas[q]; r.t += h; const u = r.t / r.vida; if (u < 0.82) for (let s = 0; s < 3; s++) { const uu = u + (s / 3) * (h / r.vida), gi = uu > r.riza && uu < r.riza + 0.3 ? ((uu - r.riza) / 0.3) * 6.283 : 0; r.x += (r.v * h * (gi ? Math.cos(gi) * 0.8 + 0.1 : 1)) / 3; r.y += ((gi ? -Math.sin(gi) * r.v * 0.62 : Math.sin(r.ph + r.t * 3) * 22) * h) / 3; r.l.push(r.x, r.y); } const mx = 2 * 30; if (r.l.length > mx) r.l.splice(0, r.l.length - mx); if (u >= 0.82) r.l.splice(0, 8); if (u > 1.2 || (u > 0.9 && !r.l.length)) this.rayas.splice(q, 1); }
    // ── El humo de la chimenea ──
    const prende = (noche || llueve || j.mundo.classList.contains("tarde") || this._fuego()); this._th -= h;
    if (prende && this._th <= 0 && V.T < 200 && V.R > 1300 && V.L < 1900 && this.humo.length < 26) { this._th = 0.34; this.humo.push({ x: 1464 + azar(-5, 5), y: FACHADA.techo + 30, r: 5, t: 0, ph: Math.random() * 6.28 }); }
    for (let q = this.humo.length - 1; q >= 0; q--) { const u = this.humo[q], f = viento.en(1464, 200) + 0.1; u.t += h; u.x += (f * 95 * Math.min(1, u.t * 0.6) + Math.sin(u.ph + t) * 5) * h; u.y -= (30 - Math.min(14, u.t * 3)) * h; u.r += h * (3.4 + f * 4); if (u.t > 6.5) this.humo.splice(q, 1); }
    // ── Luciérnagas: cada una anda por su lado, pero se contagian el ritmo ──
    if (noche && !llueve && nv >= 1) {
      const n = nv >= 3 ? 22 : 13; while (this.luces.length < n) this.luces.push({ x: azar(V.L, V.R), y: azar(Math.max(V.T, 520), V.B), z: azar(10, 70), a: Math.random() * 6.28, r: Math.random(), v: azar(0.2, 0.3) });
      let sx = 0; for (const g of this.luces) sx += Math.sin(g.r * 6.283); sx /= this.luces.length;
      for (const g of this.luces) { g.a += azar(-2.4, 2.4) * h; const f = viento.en(g.x, g.y); g.x += (Math.cos(g.a) * 15 + f * 18) * h; g.y += Math.sin(g.a) * 8 * h; g.z = Math.max(8, Math.min(90, g.z + Math.sin(g.a * 1.7) * 9 * h)); g.r = (g.r + h * (g.v + (Math.sin(g.r * 6.283) < sx ? 0.016 : -0.012))) % 1; for (const p of gente) if (Math.hypot(g.x - p.x, g.y - p.y) < 60 && Math.abs(p.vx) > 40) { g.a = Math.atan2(g.y - p.y, g.x - p.x); g.x += Math.cos(g.a) * 50 * h; } if (g.x < V.L - 30 || g.x > V.R + 30 || g.y < V.T - 10 || g.y > V.B + 60 || g.y < 500) { g.x = Math.random() < 0.5 ? V.L - 10 : azar(V.L, V.R); g.y = azar(Math.max(V.T, 520), V.B); } }
    } else if (this.luces.length) this.luces.length = 0;
    // ── Ondas en el agua (y las de la lluvia) ──
    if (llueve) for (let q = 0; q < 3; q++) { const x = azar(V.L, V.R), y = azar(V.T, V.B); if (tipoEn(x, y) === T.AGUA) this.onda(x, y, 10); }
    for (let q = this.ondas.length - 1; q >= 0; q--) { const o = this.ondas[q]; o.r += h * (13 + o.max * 0.5); if (o.r > o.max) this.ondas.splice(q, 1); }
    if (this._no !== noche) { this._no = noche; this.cv.style.zIndex = noche ? 5001 : ""; }
    this._aire(V, t, sol);
  }
  _fuego() { const t = performance.now(); if (t < (this._tf || 0)) return this._fu; this._tf = t + 4000; this._fu = [...this.j.objs.values()].some((r) => /^chimenea/.test(r.d.k) && r.o.e?.on); return this._fu; }
  /** Lo del piso y del agua, en el lienzo del pasto (antes que el pasto). */
  piso(buf, v) {
    const { w, h } = v, pon = (i, j, c) => { if (i >= 0 && i < w && j >= 0 && j < h) buf[j * w + i] = c; };
    this.patio.bichos?.peces(buf, v);
    for (const o of this.ondas) { const u = 1 - o.r / o.max, c = ((Math.round(u * 150 * o.f) << 24) | 0xfffaf0) >>> 0, r = o.r / S; if (u <= 0.04) continue; const n = Math.max(8, Math.ceil(r * 6)); for (let q = 0; q < n; q++) { const a = (q / n) * 6.283; const x = o.x + Math.cos(a) * o.r, y = o.y + Math.sin(a) * o.r * 0.5; if (tipoEn(x, y) === T.AGUA) pon(Math.round(x / S) - v.i, Math.round((y - Y0) / S) - v.j, c); } }
    for (const o of this.l) {
      const i = Math.round(o.x / S) - v.i, j = Math.round((o.y - Y0) / S) - v.j; if (i < -3 || i > w + 3 || j < -3 || j > h + 3) continue;
      if (o.est === 0) { if (o.z < 130 && tipoEn(o.x, o.y) !== T.AGUA) { const c = o.z < 45 ? 0x50203018 : 0x28203018; pon(i, j, c); if (o.z < 45) pon(i + 1, j, c); } continue; }
      if (o.bajo) continue; for (const [a, b, c] of FIG[o.f][(Math.abs(o.ph) | 0) % 4]) pon(i + a, j + b, o.C[c]);
    }
  }
  /** Lo que va por el aire, en su lienzo. */
  _aire(V, t, sol) {
    const i0 = Math.floor(V.L / S), i1 = Math.ceil(V.R / S), j0 = Math.floor((V.T - YA) / S), j1 = Math.ceil((V.B - YA) / S), m = 20; let v = this.v;
    if (!v || i0 < v.i || i1 > v.i + v.w || j0 < v.j || j1 > v.j + v.h || v.w - (i1 - i0) > m * 5) {
      const w = i1 - i0 + m * 2, h = j1 - j0 + m * 2, i = i0 - m, j = j0 - m; if (!v || v.w !== w || v.h !== h) { this.cv.width = w; this.cv.height = h; this.img = this.ctx.createImageData(w, h); this.buf = new Uint32Array(this.img.data.buffer); }
      v = this.v = { i, j, w, h }; Object.assign(this.cv.style, { left: this.patio.x0 + i * S + "px", top: YA + j * S + "px", width: w * S + "px", height: h * S + "px" });
    }
    const { buf } = this, { w, h } = v, no = this._no; buf.fill(0); let hay = 0;
    const luz = (i, j, c) => { if (i >= 0 && i < w && j >= 0 && j < h) { buf[j * w + i] = c; hay++; } }, pon = no ? (i, j, c) => luz(i, j, nocturna(c)) : luz, X = (x) => Math.round(x / S) - v.i, Y = (y) => Math.round((y - YA) / S) - v.j;
    // El humo, en bolitas tramadas que se van deshaciendo.
    for (const u of this.humo) { const cx = X(u.x), cy = Y(u.y), r = u.r / S, k = 1 - u.t / 6.5, cl = col("#f1edf4", Math.round(150 * k + 40)), os = col("#c9c2d2", Math.round(150 * k + 40)); for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) { const d = Math.hypot(a, b) / r; if (d > 1 || ((((cx + a) * 7 + (cy + b) * 11) & 15) + 0.5) / 16 > k * 1.5 * (1.15 - d * 0.6)) continue; pon(cx + a, cy + b, a + b > r * 0.45 ? os : cl); } }
    for (const r of this.rayas) { const n = r.l.length / 2; for (let q = 0; q < n; q++) { const k = q / n, a = Math.round(150 * k * Math.min(1, (r.vida * 1.15 - r.t) * 3)); if (a < 14) continue; const i = X(r.l[q * 2]), j = Y(r.l[q * 2 + 1]); pon(i, j, ((a << 24) | 0xffffff) >>> 0); } }
    for (const o of this.l) if (o.est === 0) { const i = X(o.x), j = Y(o.y - o.z); for (const [a, b, c] of FIG[o.f][(Math.abs(o.ph) | 0) % 4]) pon(i + a, j + b, o.C[c]); }
    for (const q of this.motas) { const i = X(q.x), j = Y(q.y - q.z);
      if (q.tipo === "polen") { const a = Math.sin(t * 1.3 + q.ph * 3) * 0.5 + 0.5, u = Math.min(1, q.t, q.vida - q.t); if (a * u > 0.12) pon(i, j, ((Math.round(210 * a * u) << 24) | 0xa8f0ff) >>> 0); }
      else if (q.tipo === "semilla") { const u = Math.min(1, q.vida - q.t), a = Math.round(245 * u) << 24, l = Math.sin(t * 2 + q.ph) > 0 ? 1 : 0, me = Math.round(120 * u) << 24; pon(i, j, (a | 0x7c92a4) >>> 0); pon(i + l, j - 1, (a | 0xffffff) >>> 0); pon(i + l, j - 2, (a | 0xffffff) >>> 0); pon(i + l - 1, j - 2, (me | 0xffffff) >>> 0); pon(i + l + 1, j - 2, (me | 0xffffff) >>> 0); pon(i + l, j - 3, (me | 0xfff8f0) >>> 0); }
      else pon(i, j, q.c || col("#8fd381")); }
    // Cada luciérnaga: su lucecita, su halo en cruz y, cuando más brilla, un resplandor verdoso tramado alrededor.
    for (const g of this.luces) { const b = Math.max(0, Math.sin(g.r * 6.283) + 0.25) / 1.25; if (b < 0.05) continue; const i = X(g.x), j = Y(g.y - g.z), A = (a) => Math.round(255 * a) << 24; for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) { const d = Math.hypot(x, y); if (d < 1.5 || d > 5.3 || ((x + y + i + j) & 1 && d > 3)) continue; luz(i + x, j + y, (A(b * b * 0.3 * (1 - d / 5.8)) | 0x4ad8d8) >>> 0); } for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) luz(i + x, j + y, (A(b * 0.62) | 0x6ee6ff) >>> 0); luz(i, j, (A(Math.min(1, b * 1.3)) | 0xc8fcff) >>> 0); }
    hay += this.patio.bichos?.aire(pon, X, Y, t) || 0;
    if (hay || this._lleno) this.ctx.putImageData(this.img, 0, 0); this._lleno = hay > 0;
  }
  /** (Adentro, acomodando o sin movimiento: el aire se queda vacío.) */
  vacia() { if (this._lleno) { this.ctx.clearRect(0, 0, this.cv.width, this.cv.height); this._lleno = false; } }
}
