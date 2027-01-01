/**
 * (Fase 133) GOLPES Y CAÍDAS. Sólo con la cámara de siempre y con los monitos de siempre.
 *   · Trapo: un cuerpecito de once puntos unidos por varillas (cadera, cuello, cabeza, codos, manos, rodillas, pies) que cae, rebota, se
 *     dobla por donde se dobla la gente y resbala. Con sus ángulos se dibuja el mismo monito pixel, de perfil y girado.
 *   · Pegas: derechazo, izquierdazo y patada (seguidos). La gente se tambalea, se cae, se levanta; unos huyen y otros se defienden.
 *   · Un coche que va recio levanta a quien se atraviese (sin sangre: se levantan, se sacuden y reclaman).
 *   · A los niños y a tu amorcito nunca les pasa nada: se hacen a un lado.
 */
import { THREE, U, lim, mix, suave, hacia, giroCorto } from "./base.js";
import { POSES } from "../monito3d.js";
import { TAMANO } from "./monito.js";
import { boton, ICONOS } from "./mando.js";

const PI = Math.PI, GR = 180 / PI, az = (L) => L[Math.floor(Math.random() * L.length)], ent = (a, b) => a + Math.random() * (b - a), vuelta = (a) => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
ICONOS.golpe = '<path d="M5 10.500a2 2 0 0 1 2-2h1V7.600a1.600 1.600 0 0 1 3.100-.5 1.600 1.600 0 0 1 2.900.3 1.600 1.600 0 0 1 2.700.9A1.700 1.700 0 0 1 19.500 10v4.200a5 5 0 0 1-5 5H11a4 4 0 0 1-3.400-1.900L5.400 14A3.300 3.300 0 0 1 5 12.300zM8 8.500v3.800M11.100 7.500v4M14 7.800v3.700M16.700 8.500v3"/>';
/* Lo que mide cada quien (de una estatura de 1). */
const H0 = { cad: 0.33, cue: 0.27, cab: 0.2, bra: 0.14, ant: 0.14, mus: 0.165, pan: 0.165 }, RA = [0.07, 0.07, 0.13, 0.03, 0.035, 0.03, 0.035, 0.04, 0.035, 0.04, 0.035];
const ALTO = 1.33;

/* ═══════════ El trapo ═══════════ */
export class Trapo {
  /** mo: el monito · v: [vx, vy, vz] con lo que sale · alto: dónde le pegaron (0 = pies, 1 = cabeza) · ko: lo que tarda en reaccionar */
  constructor(w, mo, v, { alto = 0.2, ko = 2.2, cara = "sorpresa", fuerza = 1 } = {}) {
    this.w = w; this.mo = mo; const h = (this.h = ALTO * TAMANO.v * (mo.esc || 1)); this.x = mo.pos.x; this.y = mo.pos.y; this.z = mo.pos.z; const lat = Math.sin(mo.rumbo); this.s = Math.abs(lat) > 0.25 ? Math.sign(lat) : Math.random() < 0.5 ? 1 : -1; this.vz = v[2]; this.t = 0; this.q = 0; this.ko = ko; this.cara = cara; this.fin = false; this.fase = 0; this.an = 0; this.vivo = true;
    const s = this.s, P = [[0, H0.cad], [0, H0.cad + H0.cue], [0.01, H0.cad + H0.cue + H0.cab], [0.02, 0.46], [0.05, 0.33], [-0.02, 0.46], [0, 0.32], [0.02, 0.17], [0, 0.035], [-0.01, 0.17], [-0.03, 0.035]]; this.P = P.map(([u, y]) => { const q = { u: u * s * h, h: y * h, r: 0 }, k = 1 - Math.abs(y - alto) * 1.25 * fuerza, kk = Math.max(0.12, k); q.pu = q.u; q.ph = q.h; q.vu = v[0] * kk; q.vh = v[1] * mix(1, kk, 0.35); return q; }); this.P.forEach((q, i) => (q.r = RA[i] * h)); this.P.forEach((q) => { q.pu = q.u - q.vu / 120; q.ph = q.h - q.vh / 120; }); this.g0 = this._piso(0);
    this.V = [[0, 1, H0.cue], [1, 2, H0.cab], [0, 2, H0.cue + H0.cab, 0.35], [1, 3, H0.bra], [3, 4, H0.ant], [1, 5, H0.bra], [5, 6, H0.ant], [0, 7, H0.mus], [7, 8, H0.pan], [0, 9, H0.mus], [9, 10, H0.pan]].map(([a, b, l, k = 1]) => [a, b, l * h, k]); mo.suelta(); mo.brazos = null; this._pose(0.016);
  }
  _piso(du) { const x = this.x + du, s = this.w.F.suelo(x, this.z, this.y + 1.2, 1.2); return s ? s.y : this.w.T.alto(x, this.z); }
  get vel() { const q = this.P[0]; return Math.hypot((q.u - q.pu) * 120, (q.h - q.ph) * 120, this.vz); }
  empuja(vx, vy, vz) { for (const q of this.P) { q.pu -= (vx * (0.7 + Math.random() * 0.6)) / 120; q.ph -= vy / 120; } this.vz += vz; this.q = 0; this.fase = 0; this.t = 0; }
  paso(dt) {
    this.t += dt; if (this.fase) return this._levanta(dt); const P = this.P, n = Math.max(1, Math.round(dt * 120)), d = 1 / 120, g = 11.5 * d * d; this.ac = Math.min(4, (this.ac || 0) + dt * 120); const N = Math.floor(this.ac); this.ac -= N; void n;
    /* El piso de aquí (con su inclinación) */
    const c = P[0], y1 = this._piso(c.u), y2 = this._piso(c.u + 0.5), sl = lim((y2 - y1) * 2, -1, 1), pi = (u) => y1 - this.y + (u - c.u) * sl;
    const am = this.to > 0.5 ? 0.988 : 0.9975; for (let k = 0; k < N; k++) {
      for (const q of P) { let vu = (q.u - q.pu) * am, vh = (q.h - q.ph) * am; const V = Math.hypot(vu, vh), tope = 15 / 120; if (V > tope) { vu *= tope / V; vh *= tope / V; } q.pu = q.u; q.ph = q.h; q.u += vu; q.h += vh - g; }
      for (let it = 0; it < 5; it++) {
        for (const [a, b, l, f] of this.V) { const A = P[a], B = P[b], dx = B.u - A.u, dy = B.h - A.h, L = Math.hypot(dx, dy) || 1e-4, e = ((L - l) / L) * 0.5 * f; A.u += dx * e; A.h += dy * e; B.u -= dx * e; B.h -= dy * e; }
        this._dobla(1, 3, 4, 0, 138, -1); this._dobla(1, 5, 6, 0, 138, -1); this._dobla(0, 7, 8, 0, 128, 1); this._dobla(0, 9, 10, 0, 128, 1); this._abre(7, -38, 118); this._abre(9, -38, 118);
        for (const q of P) { const s = pi(q.u) + q.r; if (q.h < s) { const vu = q.u - q.pu, vh = q.h - q.ph; q.h = s; if (it === 0) { const gol = -vh * 120; if (gol > 1.6 && (!this.tg || this.t > this.tg)) this._pega(gol); q.ph = q.h - (gol > 1.2 ? Math.max(0, -vh) * 0.22 : 0); q.pu = q.u - vu * 0.93; } } }
      }
    }
    /* De lado a lado, contra lo que haya; y hacia el fondo o hacia acá */
    const en = P.some((q) => q.h < pi(q.u) + q.r + 0.01), m = this.w; this.to = en ? (this.to || 0) + dt : Math.max(0, (this.to || 0) - dt * 2); this.z += this.vz * dt; if (en) this.vz *= Math.exp(-3.2 * dt); const p = { x: this.x + c.u, y: this.y + Math.max(0, c.h - 0.5), z: this.z }, ox = p.x, oz = p.z; m.F.separa(p, 0.24, 0.9); const ex = p.x - ox, ez = p.z - oz; if (Math.abs(ex) + Math.abs(ez) > 1e-4) { const v = (c.u - c.pu) * 120; if (Math.abs(ex) > 1e-4) { for (const q of P) { q.u += ex; q.pu += ex; if (Math.sign(v) === -Math.sign(ex)) q.pu = q.u + (q.u - q.pu) * 0.3; } if (Math.abs(v) > 3) this._pega(Math.abs(v)); } this.z += ez; if (Math.sign(this.vz) === -Math.sign(ez)) this.vz *= -0.3; }
    /* El origen viaja con la cadera (para que el piso siempre sea el de abajo). */
    { const du = c.u; this.x += du; for (const q of P) { q.u -= du; q.pu -= du; } const ny = this._piso(0), dy = ny - this.y; if (dy < 3) { this.y = ny; for (const q of P) { q.h -= dy; q.ph -= dy; } } else { for (const q of P) { q.u += du; q.pu += du; } this.x -= du; } }
    const a = m.T.agua(this.x, this.z); if (a > -90 && a - this.y > 0.9) { for (const q of P) q.ph -= 0.0006; if (!this.moj) { this.moj = true; m.suena("mundo-chapuzon", this.x, a, this.z, { volumen: 0.7 }); m.nub.suelta("gota", this.x, a, this.z, 16, { vy: 1.6, esp: 0.4 }); } this.q += dt; }
    this.q = this.vel < 0.85 && en ? this.q + dt : Math.max(0, this.q - dt); this._pose(dt); if (this.q > 0.45 && this.t > this.ko || this.t > this.ko + 5) { this.fase = 1; this.tf = 0; this.an0 = vuelta(this.an); this.p0 = { ...this.p }; this.al0 = this.alto; this.an = this.an0; this.cara = "triste"; }
  }
  _pega(g) { const m = this.w; this.tg = this.t + 0.16; if (this.mo.g.visible) { m.suena(g > 4 ? "pum" : "golpe-suave", this.x, this.y + 0.3, this.z, { volumen: lim(g / 9, 0.15, 0.9), tono: 0.9 + Math.random() * 0.25 }); m.nub.suelta(m.C.lluvia > 0.4 ? "gota" : "polvo", this.x, this.y + 0.08, this.z, Math.min(8, 2 + g), { esp: 0.4, k: 1.2 }); } }
  /** Mueve un punto sin darle velocidad (y lo que se mueve de un lado se regresa del otro: el cuerpo no se empuja solo). */
  _mv(q, u, h) { q.u += u; q.h += h; q.pu += u; q.ph += h; }
  /** Las rodillas y los codos sólo se doblan para un lado. */
  _dobla(a, b, c, mn, mx, sg) { const P = this.P, A = P[a], B = P[b], C = P[c], s = this.s, t1 = Math.atan2(s * (B.u - A.u), -(B.h - A.h)), t2 = Math.atan2(s * (C.u - B.u), -(C.h - B.h)), d = vuelta(t1 - t2) * sg * GR, q = lim(d < mn - 90 ? d + 360 : d, mn, mx); if (q === d) return; const t = t1 - (q / GR) * sg, L = Math.hypot(C.u - B.u, C.h - B.h), du = (B.u + s * Math.sin(t) * L - C.u) * 0.14, dh = (B.h - Math.cos(t) * L - C.h) * 0.14; this._mv(C, du, dh); this._mv(B, -du * 1.1, -dh * 1.1); this._mv(A, du * 0.1, dh * 0.1); }
  /** Hasta dónde se abren las piernas de la cadera. */
  _abre(b, mn, mx) { const P = this.P, A = P[0], N = P[1], B = P[b], s = this.s, tt = Math.atan2(-s * (N.u - A.u), N.h - A.h), t1 = Math.atan2(s * (B.u - A.u), -(B.h - A.h)), d = vuelta(t1 - tt) * GR, q = lim(d, mn, mx); if (q === d) return; const t = tt + q / GR, L = Math.hypot(B.u - A.u, B.h - A.h), du = (A.u + s * Math.sin(t) * L - B.u) * 0.12, dh = (A.h - Math.cos(t) * L - B.h) * 0.12; this._mv(B, du, dh); this._mv(A, -du * 0.5, -dh * 0.5); this._mv(N, -du * 0.5, -dh * 0.5); }
  _pose() {
    const P = this.P, s = this.s, an = (a, b) => Math.atan2(s * (P[b].u - P[a].u), -(P[b].h - P[a].h)), th = Math.atan2(P[1].u - P[0].u, P[1].h - P[0].h), tt = -s * th, g = (v) => vuelta(v) * GR, t1 = an(0, 7), t2 = an(0, 9), b1 = an(1, 3), b2 = an(1, 5), cab = vuelta(Math.atan2(P[2].u - P[1].u, P[2].h - P[1].h) - th) * s * GR; this.an = th;
    this.p = { ...POSES.parado, muslo: lim(g(t1 - tt), -40, 118), rodilla: lim(g(t1 - an(7, 8)), 0, 128), musloD: lim(g(t2 - tt), -40, 118), rodillaD: lim(g(t2 - an(9, 10)), 0, 128), brazoI: lim(g(b1 - tt), -75, 178), codoI: lim(g(an(3, 4) - b1), 0, 135), brazoD: lim(g(b2 - tt), -75, 178), codoD: lim(g(an(5, 6) - b2), 0, 135), cabezaX: lim(cab / 40, -1, 1) }; this.alto = P[0].h; this._da();
  }
  /** Se levanta: primero sentado, luego en cuclillas, y de pie. */
  _levanta(dt) {
    this.tf += dt; const T = this.tf, s = this.s, de = Math.abs(this.an0) > PI * 0.72 ? Math.sign(this.an0) * PI * 0.5 : this.an0, boca = Math.sign(de) === s; const S = [[0, this.an0, this.p0], [0.55, boca ? s * 1.15 : -s * 0.45, boca ? { muslo: 62, rodilla: 74, musloD: 30, rodillaD: 88, brazoI: 82, codoI: 12, brazoD: 78, codoD: 18 } : { muslo: 78, rodilla: 62, musloD: 84, rodillaD: 78, brazoI: -28, codoI: 8, brazoD: -32, codoD: 10 }], [1.05, s * 0.5, { muslo: 92, rodilla: 118, musloD: 58, rodillaD: 104, brazoI: 44, codoI: 30, brazoD: 56, codoD: 20 }], [1.5, s * 0.16, { muslo: 26, rodilla: 34, musloD: 18, rodillaD: 30, brazoI: 18, codoI: 40, brazoD: 18, codoD: 44 }], [1.72, 0, { muslo: 0, rodilla: 0, musloD: 0, rodillaD: 0, brazoI: 2, codoI: 8, brazoD: 2, codoD: 8 }]];
    let i = 0; while (i < S.length - 2 && T > S[i + 1][0]) i++; const A = S[i], B = S[i + 1], k = suave(0, 1, lim((T - A[0]) / (B[0] - A[0]))); this.an = A[1] + vuelta(B[1] - A[1]) * k; const p = { ...POSES.parado }; for (const q of ["muslo", "rodilla", "musloD", "rodillaD", "brazoI", "codoI", "brazoD", "codoD"]) p[q] = mix(A[2][q] ?? 0, B[2][q] ?? 0, k); this.p = p; this.alto = mix(this.al0, this._pies(p), lim(T / 0.3)); this.cara = T > 1.2 ? "enojado" : "triste"; const ny = this._piso(0); this.y = ny; this._da(); if (T >= 1.72) { this.fin = true; this.mo.rag = null; this.mo.rumbo = this.s * 1.2; }
  }
  /** A qué altura va la cadera para que lo de más abajo toque el piso. */
  _pies(p) { const h = this.h, s = this.s, tt = -s * this.an, f = (a) => a / GR; let b = 0; const baja = (y, r) => (b = Math.min(b, y - r)); for (const [m, r] of [[p.muslo, p.rodilla], [p.musloD, p.rodillaD]]) { const a = tt + f(m), y = -Math.cos(a) * H0.mus * h; baja(y, 0.04 * h); baja(y - Math.cos(a - f(r)) * H0.pan * h, 0.035 * h); } const cy = Math.cos(this.an) * H0.cue * h; baja(0, 0.06 * h); baja(cy * (1 + H0.cab / H0.cue), 0.12 * h); for (const [m, r] of [[p.brazoI, p.codoI], [p.brazoD, p.codoD]]) { const a = tt + f(m), y = cy - Math.cos(a) * H0.bra * h; baja(y - Math.cos(a + f(r)) * H0.ant * h, 0.02 * h); } return -b; }
  _da() { const m = this.mo; m.pos.set(this.x, this.y, this.z); m.rag = { p: this.p, an: this.an, alto: this.alto, dir: this.s > 0 ? "E" : "W", cara: this.cara }; }
}

/* ═══════════ Los golpes: poses propias ═══════════ */
const C = (p, ms, cara = null, alza = 0) => ({ p, ms, cara, alza }), GU = { brazoI: 62, codoI: 112, juntaI: 6, brazoD: 54, codoD: 118, juntaD: 6 };
const CLIPS = {
  derecha: { entrada: [C({ ...GU, torsion: 16, brazoD: 20, codoD: 124, tronco: 2 }, 60, "enojado"), C({ ...GU, torsion: -24, brazoD: 88, codoD: 4, juntaD: 2, tronco: -11, muslo: 20, rodilla: 16, musloD: -14, rodillaD: 12 }, 70, "enojado"), C({ ...GU, torsion: -22, brazoD: 87, codoD: 6, tronco: -10, muslo: 18, rodilla: 16, musloD: -14, rodillaD: 12 }, 90, "enojado")], ciclo: [], salida: [C({ ...GU, torsion: 0, tronco: -3 }, 150, "enojado")] },
  izquierda: { entrada: [C({ ...GU, torsion: -14, brazoI: 22, codoI: 124 }, 50, "enojado"), C({ ...GU, torsion: 22, brazoI: 92, codoI: 4, juntaI: 2, tronco: -10, musloD: 20, rodillaD: 16, muslo: -12, rodilla: 12 }, 70, "enojado"), C({ ...GU, torsion: 20, brazoI: 90, codoI: 8, tronco: -9, musloD: 18, rodillaD: 16, muslo: -12, rodilla: 12 }, 80, "enojado")], ciclo: [], salida: [C({ ...GU, torsion: 0, tronco: -3 }, 150, "enojado")] },
  patada: { entrada: [C({ ...GU, tronco: 4, musloD: 62, rodillaD: 92, muslo: 6, rodilla: 12 }, 90, "enojado"), C({ brazoI: 30, codoI: 60, juntaI: -20, brazoD: -20, codoD: 40, juntaD: -24, tronco: 20, musloD: 96, rodillaD: 4, muslo: -4, rodilla: 10 }, 90, "enojado"), C({ brazoI: 26, codoI: 60, juntaI: -20, brazoD: -16, codoD: 40, juntaD: -22, tronco: 18, musloD: 92, rodillaD: 10, muslo: -4, rodilla: 10 }, 100, "enojado")], ciclo: [], salida: [C({ ...GU, musloD: 40, rodillaD: 60 }, 110, "enojado"), C({ ...GU, tronco: -2 }, 110, "normal")] },
  recibe: { entrada: [C({ tronco: 20, cabezaX: -0.5, cabezaY: -0.5, brazo: -12, codo: 40, junta: -16, muslo: -10, rodilla: 14, musloD: 18, rodillaD: 16 }, 90, "sorpresa"), C({ tronco: -12, brazoD: 70, codoD: 118, brazoI: 8, codoI: 30, muslo: 10, rodilla: 16 }, 220, "triste")], ciclo: [], salida: [C({ tronco: 0 }, 160, "enojado")] },
  codazo: { entrada: [C({ ...GU, torsion: 30, brazoD: -46, codoD: 120, tronco: -2 }, 130, "enojado"), C({ torsion: -20, brazoD: 78, codoD: 130, brazoI: 26, codoI: 70, tronco: -14, muslo: 18, rodilla: 18, musloD: -12, rodillaD: 14 }, 70, "enojado"), C({ torsion: -18, brazoD: 76, codoD: 130, brazoI: 26, codoI: 70, tronco: -13, muslo: 18, rodilla: 18, musloD: -12, rodillaD: 14 }, 120, "enojado")], ciclo: [], salida: [C({ tronco: 0, brazoD: 30, codoD: 60 }, 160, "normal")] },
  jala: { entrada: [C({ tronco: -18, brazoI: 86, brazoD: 86, codoI: 12, codoD: 12, muslo: 22, rodilla: 24 }, 200, "enojado")], ciclo: [C({ tronco: -14, brazoI: 82, brazoD: 84, codoI: 24, codoD: 20, muslo: 20, rodilla: 24 }, 150, "enojado"), C({ tronco: 14, brazoI: 62, brazoD: 62, codoI: 72, codoD: 70, muslo: -6, rodilla: 20, musloD: 30, rodillaD: 30 }, 220, "enojado")], salida: [C({ tronco: 0, brazo: 10, codo: 20 }, 160, "normal")] },
  cables: { entrada: [C({ tronco: -22, cabezaY: 0.5, brazoI: 52, brazoD: 58, codoI: 62, codoD: 54 }, 180, "normal")], ciclo: [C({ tronco: -24, cabezaY: 0.5, brazoI: 54, brazoD: 60, codoI: 66, codoD: 50, juntaI: 8, juntaD: 8 }, 140, "normal"), C({ tronco: -22, cabezaY: 0.5, brazoI: 50, brazoD: 62, codoI: 58, codoD: 62, juntaI: 10, juntaD: 6 }, 140, "normal")], salida: [C({ tronco: 0 }, 160, "feliz")] },
};
export const hazClip = (mo, k, { veces = 1, sigue = false } = {}) => { const c = CLIPS[k]; if (!c) return false; mo.gest = { k: "g-" + k, c, f: "entrada", i: 0, t: 0, veces, sigue, w: mo.gest ? mo.gest.w : 0.4, fin: false }; return true; };
const GRITOS = { golpe: ["¡Auch!", "¡Ay, ay, ay!", "¿Qué te hice?", "¡Oye!", "¡Ya estuvo!", "¡No, espérate!"], huye: ["¡Auxilio!", "¡Ayúdenme!", "¡Está mal de la cabeza!", "¡Yo nomás pasaba!"], pelea: ["¡Ahora sí vas a ver!", "¡Ven para acá!", "¿Muy valiente?", "¡A mí nadie me pega!"], carro: ["¡Me atropellaste!", "¡Las placas! ¡Anoten las placas!", "Ay, mi espalda…", "¡Fíjate, hombre!", "Vi a mi abuelita…"], gana: ["Y que te sirva.", "Para la otra lo piensas.", "¡Ándale pues!"], nino: ["¡Uy, casi!", "¡Jaja, no me alcanzas!", "¡Mamá!"] };

export class Golpes {
  constructor(m) {
    this.m = m; this.T = []; this.A = []; this.n = 0; this.ult = -9; this.vida = 5; this.tirado = false; this.b = null; this._boton(); m.golpes = this;
  }
  _boton() { const m = this.m, e = document.createElement("div"); e.className = "mu-golpe"; const b = boton("golpe", "Golpear", () => this.pega()); b.title = "Golpear (Q)"; e.append(b); m.hud.append(e); this.b = e; }
  tecla(k) { if (!this.m.fijo || this.m.sentado) return false; if (k === "q") { this.pega(); return true; } if (k === "z") { this.pega("patada"); return true; } return false; }
  toda() { const m = this.m, L = []; for (const a of m.reg.gente?.L || []) if (a.visto) L.push(a); for (const a of m.vida?.P || []) if (a.m) L.push(a); L.push(...this.A); return L; }
  /** Tira a alguien. Devuelve su trapo. */
  tumba(mo, v, o = {}) { const t = new Trapo(this.m, mo, v, o); t.alFin = o.alFin; this.T = this.T.filter((q) => q.mo !== mo); this.T.push(t); return t; }
  /** Te tiran a ti: no te controlas hasta que te levantas. */
  tumbaYo(v, o = {}) {
    const m = this.m; if (!m.fijo || this.tirado) return; this.tirado = true; m.meta = null; m.m.pos.set(m.yo.x, m.yo.y, m.yo.z); const t = this.tumba(m.m, v, { ko: 0.9, ...o, alFin: () => { this.tirado = false; if (m.sentado === s) m.sentado = null; m.c.pon(t.x, t.y, t.z); m.yo.set(t.x, m.c.y, t.z); m.m.pos.copy(m.yo); this.vida = 5; o.luego?.(); } }), s = (m.sentado = { x: t.x, y: t.y, z: t.z, firme: true, fijo: true, alto: 0.02, sigue: (mo) => { s.x = t.x; s.y = t.y; s.z = t.z; mo.pos.set(t.x, t.y, t.z); m.c.x = t.x; m.c.y = t.y; m.c.z = t.z; } }); m.c.vx = m.c.vz = 0; m.btH.hidden = true; m._txt = null; m.temblor = 0.8; return t;
  }
  /** Te pegó un coche. */
  teDio(c) { if (this.tirado || this.m.sentado) return; const v = Math.min(13, c.vR ?? c.v), s = Math.sin(c.a), k = Math.cos(c.a), sv = c.vl < 0 ? -1 : 1; this.m.suena("pum", this.m.yo.x, this.m.yo.y + 0.8, this.m.yo.z, { volumen: 1 }); this.tumbaYo([s * sv * v * 1.05, 1.6 + v * 0.2, k * sv * v * 1.05], { alto: 0.12, ko: 1.3 }); this.m.p.llena?.("diversion", -4); if (c.est != null) c.espera = 2.5; }
  _dice(a, k, seg = 0) { const m = this.m; if (m.lejosDe(a.x, a.z) > 24) return; a.m.habla = 1; const t = az(GRITOS[k]); m.globo((a.gl ||= { punto: (r) => (a.m.rag ? r.set(a.m.pos.x, a.m.pos.y + 0.7, a.m.pos.z) : a.m.punto(12, r)), sube: 0.4 }), t, { seg }); m.p.son?.voz?.(10 + (a.i ?? 3), t, a.m.pos); }
  nino(a) { return !!(a.d?.e || (a.e || 1) < 0.9); }

  /* ═══════════ Pegar ═══════════ */
  pega(k = null) {
    const m = this.m, t = U.uT.value; if (!m.fijo || m.sentado || this.tirado || m.c.nada || m._cierra || t - this.ult < 0.24 || m.sube) return; if (t - this.ult > 0.95) this.n = 0; this.ult = t; const g = k || ["derecha", "izquierda", "patada"][this.n % 3]; this.n = k ? 0 : this.n + 1; m.meta = null; const b = this._enfrente(1.9, 2.4); if (b) { const a = Math.atan2(b.x - m.yo.x, b.z - m.yo.z); m.m.rumbo += giroCorto(m.m.rumbo, a); const d = Math.hypot(b.x - m.yo.x, b.z - m.yo.z); if (d > 0.9) { m.c.vx += Math.sin(a) * 2.6; m.c.vz += Math.cos(a) * 2.6; } } hazClip(m.m, g); m.suena("whoosh", m.yo.x, m.yo.y + 1, m.yo.z, { volumen: 0.45, tono: g === "patada" ? 0.85 : 1.15 }); this.pen = { t: g === "patada" ? 0.17 : 0.1, k: g }; m.p.manda?.({ ev: { k: "gesto", t: "choca" } });
  }
  /** A quién tienes enfrente: persona, animal, coche o árbol. */
  _enfrente(r = 1.35, ab = 1.5) { const m = this.m, y = m.yo, ru = m.m.rumbo; let b = null, mi = 9; const ve = (o, x, z, ra, tipo) => { const d = Math.hypot(x - y.x, z - y.z) - ra; if (d > r || Math.abs((o.y ?? y.y) - y.y) > 1.3) return; const a = Math.abs(giroCorto(ru, Math.atan2(x - y.x, z - y.z))); if (a > ab && d > 0.2) return; const q = d + a * 0.35 + (tipo === "persona" ? 0 : tipo === "animal" ? 0.1 : 0.5); if (q < mi) { mi = q; b = { o, x, z, tipo }; } }; for (const a of this.toda()) if (!a.m.rag) ve(a, a.x, a.z, 0.2, "persona"); for (const a of m.vida?.cerca?.(y.x, y.z, r + 1) || []) ve(a, a.x, a.z, a.r || 0.25, "animal"); return b; }
  _da(k) {
    const m = this.m, y = m.yo, pat = k === "patada", s = Math.sin(m.m.rumbo), c = Math.cos(m.m.rumbo), b = this._enfrente(pat ? 1.3 : 1.1, 1.15);
    if (b?.tipo === "persona") return this.hiere(b.o, k, s, c); if (b?.tipo === "animal") { m.suena("golpe-puno", b.x, y.y + 0.5, b.z, { volumen: 0.5 }); m.vida.golpea?.(b.o, s * (pat ? 4.5 : 2.6), c * (pat ? 4.5 : 2.6)); return; }
    /* un coche */ for (const o of m.manejo?.todos || []) { if (Math.abs(o.x - y.x) > 5 || Math.abs(o.z - y.z) > 5) continue; const f = m.manejo.ficha(o), n = Math.sin(o.a), q = Math.cos(o.a), px = y.x + s * 0.75 - o.x, pz = y.z + c * 0.75 - o.z, a = px * n + pz * q, l = px * q - pz * n; if (Math.abs(a) < f.lar / 2 + 0.15 && Math.abs(l) < f.r + 0.15) { const la = Math.abs(a) > f.lar / 2 - 0.5 ? (a > 0 ? "x" : "y") : l > 0 ? "z" : "w"; m.manejo.abolla(o, la, pat ? 4.6 : 3.2); m.suena("golpe-metal", y.x + s, y.y + 0.8, y.z + c, { volumen: 0.8 }); m.temblor = 0.25; if (o.quieto && !o.mia) m.robo?.alarma?.(o, 0.7); else if (!o.quieto && !o.solo) { m.robo?.reclama?.(o); } return; } }
    /* un árbol, un poste, una pared */ const p = { x: y.x + s * 0.7, y: y.y, z: y.z + c * 0.7 }, to = m.F.separa(p, 0.2, 1.2); if (to) { const arb = to.r && to.r > 0.13 && !m.dentroDe; m.suena(arb ? "golpe-madera" : "golpe-suave", p.x, y.y + 0.9, p.z, { volumen: 0.7 }); m.temblor = 0.2; if (arb) { m.nub.suelta("hoja", to.x, y.y + 2.6, to.z, pat ? 14 : 8, { esp: 1.5 }); m.suena("mundo-hojas", to.x, y.y + 3, to.z, { volumen: 0.5 }); m.vida?.sacude?.(to.x, to.z, pat); } else if (!pat) { m.m.cara("triste", 1); m.suena("auch", y.x, y.y + 1, y.z, { volumen: 0.5 }); } }
  }
  /** Le pegas a alguien. */
  hiere(a, k, s, c) {
    const m = this.m, pat = k === "patada", fu = pat ? 2 : 1; if (this.nino(a)) { a.susto = { k: "huye", t: 5, n: 1, vx: s, vz: c }; a.x += c * 0.5; a.z -= s * 0.5; this._dice(a, "nino"); return; } a.hp = (a.hp ?? 4) - fu; m.suena("golpe-puno", a.x, a.y + 1, a.z, { volumen: 0.85, tono: pat ? 1.1 : 0.9 + Math.random() * 0.3 }); m.nub.suelta("luz", a.x - s * 0.15, a.y + 1.1, a.z - c * 0.15, 5, { esp: 0.12, k: 1.6 }); m.temblor = Math.max(m.temblor || 0, pat ? 0.5 : 0.3); m.robo?.crimen?.(a.poli ? 1.2 : 0.34, a.x, a.z); if (a.obj) a.obj.visible = false;
    if (a.hp <= 0 || (pat && Math.random() < 0.6)) { const v = pat ? 4.6 : 3; this.cae(a, [s * v, pat ? 2.6 : 1.5, c * v], { alto: pat ? 0.5 : 0.75, ko: a.hp <= 0 ? 4.5 : 1.6 }); if (Math.random() < 0.7) this._dice(a, "golpe"); return; }
    a.x += s * 0.22; a.z += c * 0.22; m.F.separa(a, 0.26); a.m.rumbo = Math.atan2(-s, -c); hazClip(a.m, "recibe"); const ya = a.susto?.k; a.susto = { k: ya === "pelea" || a.poli ? "pelea" : Math.random() < 0.45 ? "pelea" : "huye", t: 9, es: 0.55, pe: 0.9 }; if (a.poli) a.susto = { k: "arresta", t: 30, es: 0.7 }; if (ya !== a.susto.k || Math.random() < 0.3) this._dice(a, Math.random() < 0.5 ? "golpe" : a.susto.k === "pelea" ? "pelea" : "huye"); m.reg.gente && this.testigos(a.x, a.z);
  }
  cae(a, v, o = {}) { const por = o.coche; a.susto = { k: "suelo", t: 99 }; const hp0 = a.hp; this.tumba(a.m, v, { ...o, alFin: (t) => { a.x = t.x; a.z = t.z; a.y = t.y; a.hp = 4; if (a.poli) { a.susto = { k: "arresta", t: 30 }; return; } a.susto = { k: por || hp0 <= 0 || Math.random() < 0.6 ? "huye" : "pelea", t: por ? 6 : 8, es: 0.3, pe: 0.8 }; this._dice(a, por ? "carro" : a.susto.k); } }); }
  /** Los que lo vieron se asustan. */
  testigos(x, z, r = 9) { for (const b of this.toda()) if (!b.susto && !b.poli && !b.hace?.al && Math.hypot(b.x - x, b.z - z) < r && Math.random() < 0.65) b.susto = { k: "huye", t: ent(3, 7), es: ent(0.1, 0.7) }; this.m.vida?.espanta?.(x, z, 8); }

  /* ═══════════ Lo que hace cada quien después ═══════════ */
  /** Mueve a uno que trae susto. (gente.js, vida.js y los que bajaron de un coche llaman aquí.) */
  actua(a, dt, w) {
    const S = a.susto, y = w.yo, dx = y.x - a.x, dz = y.z - a.z, d = Math.hypot(dx, dz) || 1; a.visto ??= true; if (S.k === "suelo") { const t = this.T.find((q) => q.mo === a.m); if (!t) { a.susto = null; return; } a.x = t.x; a.z = t.z; a.y = t.y; a.v = 0; return; }
    S.t -= dt; let v = 0, ax = 0, az2 = 0; if (S.es > 0) { S.es -= dt; } else if (S.k === "huye") { if (!S.g || (S.g -= dt) < 0) { S.g = ent(0.8, 1.7); S.a = Math.atan2(-dx, -dz) + ent(-0.7, 0.7); } v = (a.vm || 1.2) * 2.6 * (S.n ? 1.1 : 1); ax = Math.sin(S.a); az2 = Math.cos(S.a); if (S.t < 0 && d > 7 || S.t < -6) { a.susto = null; } }
    else if (S.k === "pelea" || S.k === "arresta") { const r = 0.72; ax = dx / d; az2 = dz / d; if (this.tirado || w.sentado) { if (S.k === "pelea") { if (S.t < 6 || w.sentado) { a.susto = { k: "huye", t: 1.5 }; } } else { const rr = w.sentado ? 1.7 : 0.8; if (d > rr) v = lim((d - rr) * 3, 0.4, 4.6); w.robo?.alcanza(a, d, dt); } } else if (d > r) v = lim((d - r) * 3, 0.4, a.poli ? 4.9 : 3.4); else { S.pe -= dt; if (S.pe < 0) { if (S.k === "arresta" && w.robo) w.robo.alcanza(a, d, dt); else { S.pe = ent(0.75, 1.3); hazClip(a.m, Math.random() < 0.5 ? "derecha" : "izquierda"); this.rec = { t: 0.13, a }; } } } if (S.k === "pelea" && (S.t < 0 || d > 16)) a.susto = null; }
    if (S.rd > 0) { S.rd -= dt; const c = Math.cos(S.gi), n = Math.sin(S.gi), q = ax * c + az2 * n; az2 = az2 * c - ax * n; ax = q; } a.v = hacia(a.v || 0, v, 9, dt); if (a.v > 0.05) { const ox = a.x, oz = a.z; a.x += ax * a.v * dt; a.z += az2 * a.v * dt; w.F.separa(a, 0.27); const s = w.F.suelo(a.x, a.z, a.y + 0.6, 0.6); if (!s || w.T.agua(a.x, a.z) - s.y > 0.5) { a.x = ox; a.z = oz; if (S.g) S.g = 0; } else if (Math.hypot(a.x - ox, a.z - oz) < a.v * dt * 0.5) { if (S.g) S.g = Math.min(S.g, 0.1); else if (!(S.rd > 0.2)) { /* Algo le tapa el paso: le da la vuelta. */ S.nb = (S.nb || 0) + 1; if (S.nb % 5 === 1) S.la = Math.random() < 0.5 ? 1 : -1; S.gi = S.la * (1.1 + 0.25 * (S.nb % 5)); S.rd = 0.5; } } }
    const s = w.F.suelo(a.x, a.z, a.y + 0.65, 0.65); if (s) a.y = hacia(a.y, s.y, 16, dt); a.m.pos.set(a.x, a.y, a.z); const ru = v > 0.1 ? Math.atan2(ax, az2) : S.k === "huye" ? a.m.rumbo : Math.atan2(dx, dz); a.m.rumbo += giroCorto(a.m.rumbo, ru) * (1 - Math.exp(-11 * dt)); a.m.humor = S.k === "huye" ? "sorpresa" : "enojado"; a.m.paso(dt, { vel: a.v / (a.e || 1) }); if (!a.susto) a.m.humor = undefined;
  }
  /** Te pegan. */
  _recibes(a) { const m = this.m, d = m.lejosDe(a.x, a.z); if (d > 1.25 || m.sentado || this.tirado) return; const s = Math.sin(a.m.rumbo), c = Math.cos(a.m.rumbo); this.vida--; m.suena("golpe-puno", m.yo.x, m.yo.y + 1, m.yo.z, { volumen: 0.9, tono: 0.9 }); m.temblor = 0.5; m.nub.suelta("luz", m.yo.x, m.yo.y + 1.1, m.yo.z, 4, { esp: 0.1, k: 1.4 }); m.c.vx += s * 2.4; m.c.vz += c * 2.4; m.meta = null; if (this.vida <= 0) { this.tumbaYo([s * 3.4, 2, c * 3.4], { alto: 0.75, ko: 1.8 }); this._dice(a, "gana"); a.susto = { k: "huye", t: 2, es: 1.2 }; } else hazClip(m.m, "recibe"); }

  /* ═══════════ Un coche contra la gente ═══════════ */
  conCoche(c, dt) {
    const m = this.m, f = m.manejo.ficha(c), v = c.vR, s = Math.sin(c.a), k = Math.cos(c.a), V = [s * c.vl + k * c.vt, k * c.vl - s * c.vt], A = f.lar / 2 + 0.24, B = f.r + 0.2, toca = (x, y, z, e = 0) => { if (Math.abs(x - c.x) > 7 || Math.abs(z - c.z) > 7 || Math.abs(y - c.y) > 1.8) return null; const dx = x - c.x, dz = z - c.z, a = dx * s + dz * k, b = dx * k - dz * s; return Math.abs(a) < A + e && Math.abs(b) < B + e ? [a, b] : null; };
    for (const a of this.toda()) {
      if (a.m.rag || a.dentro) { continue; } const ni = this.nino(a), h = toca(a.x, a.y, a.z, ni ? 1.3 + v * 0.12 : 0); if (!h) { if (v > 5 && !a.susto && !a.hace?.al) { const q = toca(a.x + 0, a.y, a.z, 2.2), de = (a.x - c.x) * V[0] + (a.z - c.z) * V[1] > 0; if (q && de && Math.random() < dt * 5) a.susto = { k: "huye", t: 1.6, g: 1, a: Math.atan2(k * Math.sign(q[1] || 1), -s * Math.sign(q[1] || 1)) }; } continue; }
      const l = Math.sign(h[1] || 1); if (ni) { a.x += k * l * (B + 1.4 - Math.abs(h[1])); a.z -= s * l * (B + 1.4 - Math.abs(h[1])); a.susto = { k: "huye", t: 3, n: 1 }; this._dice(a, "nino"); continue; }
      if (v < 2.4) { const me = Math.abs(h[1]) > B - 0.35 || Math.abs(h[0]) < A - 0.5; if (me) { a.x += k * l * (B - Math.abs(h[1]) + 0.05); a.z -= s * l * (B - Math.abs(h[1]) + 0.05); } else { const q = Math.sign(h[0]); a.x += s * q * (A - Math.abs(h[0]) + 0.05); a.z += k * q * (A - Math.abs(h[0]) + 0.05); } if (!a.susto && c.mio && !(a.ya > U.uT.value)) { a.ya = U.uT.value + 4; this._dice(a, "golpe"); } continue; }
      this.atropella(a, V, v, c, h);
    }
    const o = m.pareja; if (o?.ve && !o.d?.coche && c.mio) { const h = toca(o.m.pos.x, o.m.pos.y, o.m.pos.z, 0.5 + v * 0.09); if (h && v > 0.6 && (h[0] * Math.sign(c.vl) > 0)) { c.vl *= Math.exp(-14 * dt); c.vt *= Math.exp(-8 * dt); if (!(this.av > U.uT.value)) { this.av = U.uT.value + 5; m.pista(`¡Cuidado con ${m.p.nombrePareja?.() || "tu amorcito"}!`); m.suena("mundo-chirrido", c.x, c.y, c.z, { volumen: 0.6 }); } } }
    for (const a of m.vida?.cerca?.(c.x, c.z, 6) || []) { const h = toca(a.x, a.y, a.z, a.r || 0.2); if (h && v > 2) m.vida.golpea?.(a, V[0] * 1.05, V[1] * 1.05, 1.5 + v * 0.18, c); } if (!c.mio && !m.sentado && !this.tirado && v > 2.6) { const h = toca(m.yo.x, m.yo.y, m.yo.z); if (h) this.teDio(c); }
  }
  atropella(a, V, v, c, h) { const m = this.m, q = Math.min(16, v), e = q / (v || 1); m.suena("pum", a.x, a.y + 0.8, a.z, { volumen: lim(0.4 + v * 0.06, 0.4, 1.1), tono: 0.85 }); m.suena("golpe-metal", a.x, a.y + 0.6, a.z, { volumen: 0.5, tono: 0.7 }); this.cae(a, [V[0] * e * ent(0.95, 1.15), 1.7 + q * 0.27, V[1] * e * ent(0.9, 1.1)], { alto: 0.1, ko: 2.2 + q * 0.16, coche: true, fuerza: 1.2 }); c.vl *= 1 - 75 / m.manejo.ficha(c).m; m.manejo.abolla(c, h[0] > 0 ? "x" : "y", Math.min(5, 1.6 + v * 0.16)); if (c.mio) { m.temblor = Math.max(m.temblor || 0, 0.5); m.robo?.crimen?.(0.6, a.x, a.z); this.testigos(a.x, a.z, 12); } }

  /* ═══════════ Cada cuadro ═══════════ */
  paso(dt, w) {
    if (!w.fijo) { if (this.T.length) { for (const t of this.T) { t.mo.rag = null; t.alFin?.(t); } this.T = []; } if (this.b) this.b.hidden = true; return; } const ve = !w.sentado && !w.c.nada && !w._cierra; if (this.b.hidden === ve) this.b.hidden = !ve; if (this.pen && (this.pen.t -= dt) <= 0) { const k = this.pen.k; this.pen = null; if (!w.sentado) this._da(k); } if (this.rec && (this.rec.t -= dt) <= 0) { const a = this.rec.a; this.rec = null; this._recibes(a); } if (this.vida < 5 && U.uT.value - this.ult > 6) this.vida = Math.min(5, this.vida + dt * 0.4);
    for (const t of this.T.slice()) { t.paso(dt); if (t.mo !== w.m && t.mo.rag) t.mo.paso(dt); if (t.fin) { this.T.splice(this.T.indexOf(t), 1); t.alFin?.(t); } }
    /* Los que bajaron de un coche (y los policías a pie) */
    for (const a of this.A.slice()) { const d = w.lejosDe(a.x, a.z); a.m.ver(d < 70); if (a.susto) this.actua(a, dt, w); else if (a.calma) a.calma(a, dt, w); else { a.v = hacia(a.v || 0, 1.1, 3, dt); a.g = (a.g || 0) - dt; if (a.g < 0) { a.g = ent(3, 7); a.ru = ent(-PI, PI); } const ox = a.x, oz = a.z; a.x += Math.sin(a.ru) * a.v * dt; a.z += Math.cos(a.ru) * a.v * dt; w.F.separa(a, 0.27); const s = w.F.suelo(a.x, a.z, a.y + 0.6, 0.6); if (!s || w.T.agua(a.x, a.z) - s.y > 0.3) { a.x = ox; a.z = oz; a.g = 0; } else a.y = hacia(a.y, s.y, 14, dt); a.m.pos.set(a.x, a.y, a.z); a.m.rumbo += giroCorto(a.m.rumbo, a.ru) * (1 - Math.exp(-5 * dt)); a.m.paso(dt, { vel: a.v }); } a.edad = (a.edad || 0) + dt; if ((d > 55 && a.edad > 6) || (d > 30 && a.edad > 90 && !a.susto)) { a.m.quitar(); this.A.splice(this.A.indexOf(a), 1); a.alIrse?.(); } }
  }
  soltar() { for (const a of this.A) a.m.quitar(); this.A = []; this.T = []; this.b?.remove(); }
}
void THREE;
export async function armar(m) { return new Golpes(m); }
