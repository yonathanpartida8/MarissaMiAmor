/**
 * (Fase 131) POR DÓNDE SE PISA Y CON QUÉ SE CHOCA: el terreno, las losas (puentes, pisos de las casas, muelles, escaleras), la
 * cueva (su piso y su techo), los troncos y las paredes. Todo va en una cuadrícula para preguntar sólo por lo de cerca.
 */
import { lim, mix } from "./base.js";
import { CUEVA } from "./trazo.js";

const C = 8, llave = (i, j) => (i + 512) * 1024 + (j + 512);
export class Fisica {
  constructor(T) { this.T = T; this.L = new Map(); this.B = new Map(); this.R = new Map(); this.cueva = null; }
  _mete(M, o, x0, z0, x1, z1) { o._m = M; for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) { const k = llave(i, j); let L = M.get(k); if (!L) M.set(k, (L = [])); L.push(o); } return o; }
  _saca(o) { for (const L of o._m.values()) { const i = L.indexOf(o); if (i >= 0) L.splice(i, 1); } }
  /** Un piso parejo o inclinado: centro x, z; giro; ancho (u) × fondo (v); y = alto en v=-fondo/2 … y2 en v=+fondo/2. */
  losa(x, z, giro, w, d, y, { y2 = y, mat = "madera", curva = 0 } = {}) { const c = Math.cos(giro), s = Math.sin(giro), r = Math.hypot(w, d) / 2; return this._mete(this.L, { x, z, c, s, w: w / 2, d: d / 2, y, y2, mat, curva }, x - r, z - r, x + r, z + r); }
  /** Una pared (caja girada) de y0 a y1. */
  caja(x, z, giro, w, d, y0 = -99, y1 = 999, o = {}) { const c = Math.cos(giro), s = Math.sin(giro), r = Math.hypot(w, d) / 2 + 0.6; return this._mete(this.B, { x, z, c, s, w: w / 2, d: d / 2, y0, y1, on: true, ...o }, x - r, z - r, x + r, z + r); }
  redondo(x, z, r, y0 = -99, y1 = 999, o = {}) { return this._mete(this.R, { x, z, r, y0, y1, on: true, ...o }, x - r - 0.6, z - r - 0.6, x + r + 0.6, z + r + 0.6); }
  quita(o) { if (o) this._saca(o); }
  /** (Fase 135) Lo redondo (árboles, postes) que hay cerca. */
  redondos(x, z, r) { const S = new Set(); for (let i = Math.floor((x - r) / C); i <= Math.floor((x + r) / C); i++) for (let j = Math.floor((z - r) / C); j <= Math.floor((z + r) / C); j++) for (const o of this.R.get(llave(i, j)) || []) if (o.on) S.add(o); return [...S]; }
  ponCueva(buf, inf) { const [X0, Z0, p, PX, PZ, y0, al, at = 40] = inf.bajo; this.cueva = { P: new Uint8Array(buf), X0, Z0, p, PX, PZ, y0, al, at }; }
  /** El piso de la cueva en (x, z), o null si hay pared. */
  bajo(x, z) { const q = this.cueva; if (!q) return null; const u = (x - q.X0) / q.p - 0.5, v = (z - q.Z0) / q.p - 0.5, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= q.PX - 1 || j >= q.PZ - 1) return null; const P = q.P, k = j * q.PX + i, a = u - i, b = v - j, w = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b], V = [P[k], P[k + 1], P[k + q.PX], P[k + q.PX + 1]]; let s = 0, t = 0; for (let e = 0; e < 4; e++) if (V[e]) { s += w[e] * V[e]; t += w[e]; } return t < 0.5 ? null : q.y0 + ((s / t - 1) / 254) * q.al; }
  techo(x, z) { const q = this.cueva; if (!q) return null; const i = Math.round((x - q.X0) / q.p - 0.5), j = Math.round((z - q.Z0) / q.p - 0.5); if (i < 0 || j < 0 || i >= q.PX || j >= q.PZ) return null; const v = q.P[q.PX * q.PZ + j * q.PX + i]; return v ? q.y0 + (v / 255) * q.at : null; }
  /** ¿Está abierto el cerro aquí? (las dos bocas de la cueva) */
  hoyo(x, z, y) { for (const [T, r] of HOYOS) { const [a, b] = T, dx = b[0] - a[0], dz = b[1] - a[1], dy = b[2] - a[2], k = lim(((x - a[0]) * dx + (z - a[1]) * dz + (y - a[2]) * dy) / (dx * dx + dz * dz + dy * dy)), ex = a[0] + dx * k - x, ez = a[1] + dz * k - z; if (ex * ex + ez * ez < r * r && Math.abs(a[2] + dy * k - y) < 3) return true; } return false; }
  /** El piso más alto que se alcanza desde y: { y, mat, dentro }. null = no hay por dónde. */
  suelo(x, z, y, sube = 0.55) {
    const T = this.T, so = this.sobre?.(x, z), h0 = T.alto(x, z), h = so != null && so > h0 - 0.3 ? Math.max(h0, so) : h0; let r = null, m = -1e9; const cu = z < -388 && x < 34 && x > -365 ? this.bajo(x, z) : null, ab = cu != null && this.hoyo(x, z, y);
    if (!ab && h <= y + Math.max(sube, 0.9)) { r = { y: h, mat: null, t: "tierra" }; m = h; }
    if (cu != null && cu <= y + sube && cu > m && (cu < h - 1.2 || ab)) { r = { y: cu, mat: "cueva", t: "cueva" }; m = cu; }
    const L = this.L.get(llave(Math.floor(x / C), Math.floor(z / C))); if (L) for (const o of L) { const dx = x - o.x, dz = z - o.z, u = dx * o.c - dz * o.s, v = dx * o.s + dz * o.c; if (Math.abs(u) > o.w || Math.abs(v) > o.d) continue; const t = (v / o.d + 1) / 2, q = mix(o.y, o.y2, t) + o.curva * 4 * t * (1 - t); if (q <= y + sube && q > m) { m = q; r = { y: q, mat: o.mat, t: "losa", o }; } }
    return r;
  }
  /** Saca un cuerpo redondo (x, z, r; de y a y+alto) de lo que choca. Devuelve lo que tocó. */
  separa(p, r, alto = 1.5) {
    let toco = null; for (let v = 0; v < 2; v++) { const k = llave(Math.floor(p.x / C), Math.floor(p.z / C)), A = this.R.get(k), B = this.B.get(k);
      if (A) for (const o of A) { if (!o.on || p.y + alto < o.y0 || p.y + 0.35 > o.y1) continue; const dx = p.x - o.x, dz = p.z - o.z, d2 = dx * dx + dz * dz, R = o.r + r; if (d2 >= R * R) continue; const d = Math.sqrt(d2) || 1e-4; p.x = o.x + (dx / d) * R; p.z = o.z + (dz / d) * R; toco = o; }
      if (B) for (const o of B) { if (!o.on || p.y + alto < o.y0 || p.y + 0.35 > o.y1) continue; const dx = p.x - o.x, dz = p.z - o.z, u = dx * o.c - dz * o.s, w = dx * o.s + dz * o.c, cu = lim(u, -o.w, o.w), cw = lim(w, -o.d, o.d); let eu = u - cu, ew = w - cw, d2 = eu * eu + ew * ew; if (d2 >= r * r) continue;
        let nu, nw; if (d2 > 1e-8) { const d = Math.sqrt(d2); nu = cu + (eu / d) * r; nw = cw + (ew / d) * r; } else { const a = o.w - Math.abs(u), b = o.d - Math.abs(w); if (a < b) { nu = Math.sign(u || 1) * (o.w + r); nw = w; } else { nu = u; nw = Math.sign(w || 1) * (o.d + r); } } p.x = o.x + nu * o.c + nw * o.s; p.z = o.z - nu * o.s + nw * o.c; toco = o; } }
    return toco;
  }
  /** Hasta dónde llega una línea de A a B sin toparse (0..1): para que la cámara no se meta en nada. */
  vista(ax, ay, az, bx, by, bz, { pasos = 22, colchon = 0.22, casas = true, dentro = false } = {}) {
    const T = this.T; for (let i = 1; i <= pasos; i++) { const t = i / pasos, x = ax + (bx - ax) * t, y = ay + (by - ay) * t, z = az + (bz - az) * t; let mal = false;
      if (dentro) { const f = this.bajo(x, z), h = this.techo(x, z); mal = f == null || h == null || y < f + colchon || y > h - colchon; if (mal && z > -404 && x > -80 && y > T.alto(x, z) + colchon) mal = false; if (mal && x < -200 && (z > -480 || x < -300) && y > T.alto(x, z) + colchon) mal = false; } else mal = y < T.alto(x, z) + colchon && !this.hoyo(x, z, y - 1);
      if (!mal && casas) { const B = this.B.get(llave(Math.floor(x / C), Math.floor(z / C))); if (B) for (const o of B) { if (!o.on || !o.tapa || y < o.y0 || y > o.y1) continue; const dx = x - o.x, dz = z - o.z; if (Math.abs(dx * o.c - dz * o.s) < o.w + 0.12 && Math.abs(dx * o.s + dz * o.c) < o.d + 0.12) { mal = true; break; } } }
      if (mal) return (i - 1) / pasos; }
    return 1;
  }
}
const HOYOS = [[[CUEVA.tuneles[0].p[0], CUEVA.tuneles[0].p[1]], 2.6], [[CUEVA.tuneles[2].p[4], CUEVA.tuneles[2].p[5]], 2.1], [[CUEVA.tuneles[10].p[6], CUEVA.tuneles[10].p[7]], 2.3]];

/** Un cuerpo que camina, corre, brinca, cae y nada. */
export class Cuerpo {
  constructor(F, { radio = 0.28, alto = 1.5 } = {}) { this.F = F; this.r = radio; this.alto = alto; this.x = 0; this.y = 0; this.z = 0; this.vx = 0; this.vz = 0; this.vy = 0; this.piso = null; this.aire = false; this.nada = false; this.hondo = 0; this.coyote = 0; this.golpe = 0; }
  pon(x, y, z) { this.x = x; this.y = y; this.z = z; this.vx = this.vz = this.vy = 0; const s = this.F.suelo(x, z, y + 1, 1); if (s) this.y = s.y; this.piso = s; this.aire = false; }
  /** Camina hacia (dx, dz) a `v` m/s. brinca: true el cuadro en que se pide. */
  paso(dt, dx, dz, v, brinca) {
    const F = this.F, ac = this.aire ? 4 : this.nada ? 3 : v > 0 ? 11 : 13, k = 1 - Math.exp(-ac * dt); this.vx += (dx * v - this.vx) * k; this.vz += (dz * v - this.vz) * k; this.golpe = 0; const ant = [this.x, this.z], vel = Math.hypot(this.vx, this.vz), n = Math.max(1, Math.ceil((vel * dt) / 0.2));
    for (let i = 0; i < n; i++) { const x = this.x, z = this.z, sx = (this.vx * dt) / n, sz = (this.vz * dt) / n; if (!this._prueba(x + sx, z + sz)) if (!this._prueba(x + sx, z) && !this._prueba(x, z + sz)) { const g = this._resbala(sx, sz); if (!g) { this.vx *= 0.3; this.vz *= 0.3; } } this.tope = F.separa(this, this.r, this.alto); }
    // (El mundo termina en el mar y en los cerros: antes de la orilla ya cuesta avanzar.)
    const M = 948; this.x = lim(this.x, -M, M); this.z = lim(this.z, -M, M);
    const s = F.suelo(this.x, this.z, this.y, this.aire ? 0.35 : 0.6); this.piso = s; const agua = this._agua(s), fondo = s ? s.y : F.T.alto(this.x, this.z); this.hondo = agua > -90 ? Math.max(0, agua - Math.max(fondo, this.y)) : 0;
    const flota = agua > -90 && agua - fondo > 1.12; if (flota && this.y < agua - 0.9) { if (!this.nada) { this.golpe = Math.max(this.golpe, -this.vy); this.nada = true; this.zambulle = true; } this.aire = false; this.vy += ((agua - 1.02 - this.y) * 9 - this.vy * 4.5) * dt; this.y += this.vy * dt; if (brinca) this.vy = 1.8; }
    else { if (this.nada && !flota) { this.nada = false; this.vy = 0; } this.nada = false; if (!this.aire) { this.coyote = 0.12; const h = fondo; if (!s || this.y - h > 0.6) { this.aire = true; } else this.y += (h - this.y) * (1 - Math.exp(-(h > this.y ? 22 : 26) * dt)); this.vy = 0; } else this.coyote -= dt;
      if (brinca && this.coyote > 0) { this.vy = 4.7; this.aire = true; this.coyote = 0; this.brinco = true; }
      if (this.aire) { this.vy = Math.max(-32, this.vy - 13.5 * dt); this.y += this.vy * dt; const h = s ? s.y : -999; if (this.vy <= 0 && this.y <= h) { this.golpe = -this.vy; this.y = h; this.aire = false; this.vy = 0; } } }
    this.vel = Math.hypot(this.x - ant[0], this.z - ant[1]) / Math.max(dt, 1e-3); return this;
  }
  _agua(s) { if (s?.t === "losa") return -99; if (s?.t === "cueva") { for (const [ax, az, rx, rz, ay] of CUEVA.agua) if (Math.hypot((this.x - ax) / rx, (this.z - az) / rz) < 1.12 && s.y < ay) return ay; return -99; } return this.F.T.agua(this.x, this.z); }
  /** ¿Se puede pisar ahí? (no muy empinado, no un paredón) */
  _prueba(x, z) { const F = this.F, s = F.suelo(x, z, this.y, this.aire ? 0.45 : 0.55); if (!s) return false; const en = this.piso?.y ?? this.y; if (s.t === "cueva") { const h = F.techo(x, z); if (h != null && h - s.y < 1.35) return false; } if (s.t === "tierra" && !this.nada) { const d = Math.hypot(x - this.x, z - this.z), sub = s.y - Math.max(en, this.y - 0.2); if (sub > 0.02 && sub / Math.max(d, 0.01) > 1.15 && F.T.normal(x, z).y < 0.66) return false; } this.x = x; this.z = z; return true; }
  _resbala(sx, sz) { const l = Math.hypot(sx, sz); if (l < 1e-5) return false; for (const a of [0.6, -0.6, 1.1, -1.1]) { const c = Math.cos(a), s = Math.sin(a); if (this._prueba(this.x + (sx * c - sz * s) * 0.7, this.z + (sx * s + sz * c) * 0.7)) return true; } return false; }
}
