/**
 * (Fase 131) EL OÍDO DEL MUNDO: todo suena de donde está.
 *   · Cada cosa tiene su lugar: se oye de su lado, más bajito y más apagada mientras más lejos (y nada si ya no se alcanza a oír).
 *   · Cada región tiene su aire: pájaros e insectos en el bosque, goteras en la cueva, olas en la playa, el murmullo del pueblo. No
 *     cambian de golpe: se van mezclando conforme caminas, y con la hora y la lluvia.
 *   · Los coches traen su motor, que sube y baja con la velocidad (y se agudiza cuando viene, y se agrava cuando se va).
 * Son grabaciones reales (../sonidos.js); aquí sólo se decide cuánto, de qué lado y qué tan lejos.
 */
import { lim, mix, suave } from "./base.js";
import { RIO, CASCADA, LAGO, orilla } from "./trazo.js";
import { MusicaMundo } from "./musica.js";
/** Cómo se llama cada cosa del mundo entre las grabaciones: [nombre, volumen, tono]. */
const ES = {
  "mundo-puerta": ["puerta-cuarto", 0.9], "mundo-puerta2": ["cerrar", 0.8, 0.86], "mundo-madera": ["golpe-madera", 0.8], "mundo-metal": ["golpe-metal", 0.7], "mundo-cristal": ["golpe-vidrio", 0.6], "mundo-prende": ["mundo-cerillo", 1], "mundo-apaga": ["soplar", 0.8],
  "mundo-columpio": ["mundo-molino", 0.9, 1.7], "mundo-gotera": ["mundo-gota", 0.7], "mundo-hojas": ["hojas", 1], "mundo-reja": ["mundo-reja", 1], "mundo-taza": ["mesa", 0.9], "mundo-toc": ["mundo-golpes", 0.8], "mundo-barre": ["barrer", 0.8], "mundo-choca": ["mundo-choque", 0.9], "pum": ["pum", 0.7], "mundo-arena": ["paso-arena", 1.4, 0.8], "mundo-pasohoja": ["paso-hojas", 1.1], "mundo-aire": ["mundo-suspiro", 1],
  "mundo-vals": ["", 0],
};
const PASO = { madera: "paso", piedra: "paso-duro", asfalto: "paso-duro", mosaico: "paso-duro", losa: "paso-duro", metal: "paso-duro", tela: "paso-alfombra", alfombra: "paso-alfombra", tierra: "pasto", pasto: "pasto", hojas: "paso-hojas", grava: "paso-grava", empedrado: "paso-duro", arena: "paso-arena", arenaMojada: "paso-arena", agua: "paso-agua", roca: "paso-duro", cueva: "paso-duro" };
/** De una voz, sus letras: [vocal, consonante antes]. */
function silabas(t, tope = 16) { const o = [], s = t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); let c = ""; for (const x of s) { if ("aeiou".includes(x)) { o.push([x, c]); c = ""; } else if (/[a-z]/.test(x)) c = (c + x).slice(-2); else { c = ""; if (/[,.!?…]/.test(x)) o.push(null); } if (o.length >= tope) break; } return o; }

export class SonidoMundo {
  constructor(s) { this.s = s; this.L = {}; this.M = []; this.w = null; this.calma = 0; this.av = 6; this.kio = null; this.vz = null; this.lug = ""; this.mus = new MusicaMundo(this); }
  /** (Fase 134) El radio del coche. */
  radio(k) { return this.mus.radio(k); }
  toca(n, o = {}) { this.s.sonar(n, o); }
  /** De dónde viene un punto: [cuánto llega, de qué lado, qué tan lejos]. */
  _de(x, y, z, al = 42) {
    const c = this.w?.cam?.position; if (!c) return [1, 0, 0]; const cm = this.w.cm.yaw, yo = this.w.yo, dx = x - yo.x, dz = z - yo.z, dy = y - yo.y, d = Math.hypot(dx, dy, dz); if (d > al) return [0, 0, 1]; const l = dx * Math.cos(cm) - dz * Math.sin(cm);
    return [Math.min(1, (1 - d / al) ** 1.4 * 1.6 / (1 + d * 0.05)), d < 1 ? 0 : lim((l / d) * Math.min(1, d / 5), -1, 1) * 0.85, lim((d - 7) / al, 0, 1)];
  }
  en(n, x, y, z, { volumen = 1, tono = 1, lejos = null, eco = 1 } = {}) {
    const e = ES[n] || [n, 1]; if (!e[0]) return; const g = /campana|vals|claxon|chirrido|lobo|bocina|balazo|sirena/.test(n), q = lejos ? [0.55, 0, 0.75] : this._de(x, y, z, g ? 190 : /gaviota|cuervo|aleteo|frenoaire|pistola|escopeta|grito|molino|golpes|tarareo|procesion|rama|lamento|vaca|caballo|borrego|choca|choque|arranca/.test(n) ? 80 : 38); if (q[0] < 0.015) return;
    this.toca(e[0], { volumen: volumen * e[1] * q[0], tono: tono * (e[2] || 1), pan: q[1], lejos: q[2], eco: eco * (this.w?.prof > 0.3 ? 2.4 : 1) });
  }

  /* ── Entrar y salir ── */
  entra(w) { this.w = w; this.s.precargar?.(); }
  sale() { this.apaga(); }
  apaga() { for (const k in this.L) { this.L[k].parar(0.8); } this.L = {}; for (const m of this.M) m.b.parar(0.3); this.M = []; this.motorMio(0, 0, false); this.bocina(false); this.mus.calla(); this.vz?.parar(0.6); this.vz = null; this.w = null; }
  calla(seg = 8) { this.calma = Math.max(this.calma, seg); }

  /* ── El aire de cada lugar ── */
  _aire(w) {
    const y = w.yo, z = w.zona, n = w.noche, B = {}, p = lim(w.prof * 1.4, 0, 1), d = w.dentroDe ? 0.3 : 1, ll = w.C.lluvia, luz = w.dentroDe ? 0.55 : 1, fu = 1 - p, vi = w.C.viento ?? 0.4, b = lim(z.bosque ?? 0, 0, 1), sh = this.calma > 0 ? 0 : 1, va = (k, v, l = luz, pan = 0) => { if (v > (B[k]?.[0] || 0)) B[k] = [v, l, pan]; };
    const mar = y.z - orilla(lim(y.x, -950, 950)), cm = suave(-150, -4, mar), alto = lim(1 - (y.y - 1) / 60, 0.25, 1); va("mundo-olas", cm * cm * 1.05 * fu * d * alto, luz * mix(0.55, 1, cm)); va("mundo-mar", suave(-330, -40, mar) * 0.6 * fu * d * alto, luz * 0.7);
    va("mundo-bosque", b * (1 - n) * (1 - ll * 0.7) * fu * d * sh * mix(1, 0.35, z.hondura || 0), luz); va("barrio", (1 - b) * (1 - cm) * (1 - n) * 0.62 * (1 - ll) * fu * d * sh, luz * 0.9); va("noche", n * (1 - cm * 0.8) * (1 - ll * 0.8) * fu * d * sh * mix(0.9, 0.55, b), luz);
    va("mundo-insectos", b * suave(0.3, 0.9, n) * (1 - ll) * fu * d * sh * 0.9, luz); va("brisa", (0.16 + b * 0.75) * (0.35 + vi) * fu * d, luz * 0.9); va("ventarron", Math.max(suave(34, 74, y.y) * 0.4, z.hondura > 0.75 ? 0.22 * n : 0, ll > 0.7 ? 0.5 : 0) * fu * d, luz * 0.8); va("lluvia", ll * 0.85 * fu * (w.dentroDe ? 0.25 : 1), luz); if (w.dentroDe && ll) va("lluvia-ventana", ll * 0.7, 0.8);
    va("mundo-cueva", p * 1.1, 1); const pl = Math.hypot(y.x - 340, y.z + 10); va("mundo-pueblo", suave(120, 40, pl) * mix(1, 0.3, n) * (1 - ll * 0.6) * fu * d * 0.95, luz * 0.85);
    let rd = 1e9, rx = 0, rz = 0; for (const r of RIO) { const q = Math.hypot(r[0] - y.x, r[1] - y.z) - r[3]; if (q < rd) { rd = q; rx = r[0]; rz = r[1]; } } if (rd < 42) { const e = this._de(rx, y.y, rz, 60); va("arroyo", (1 - Math.max(0, rd) / 42) ** 1.6 * 0.85 * fu * d, luz * mix(0.6, 1, 1 - rd / 42), e[1] * 0.7); }
    const cd = Math.hypot(y.x - CASCADA.x, y.z - CASCADA.z); if (cd < 120) va("mundo-cascada", (1 - cd / 120) ** 2 * 1.2 * mix(1, 0.6, p), mix(0.5, 1, 1 - cd / 120), this._de(CASCADA.x, y.y, CASCADA.z, 200)[1]);
    const ld = Math.hypot((y.x - LAGO.x) / (LAGO.rx + 30), (y.z - LAGO.z) / (LAGO.rz + 30)); if (ld < 1.4) va("mundo-ranas", suave(1.4, 0.8, ld) * suave(0.35, 0.8, n) * (1 - ll * 0.4) * d * sh, luz); if (w.antorcha) va("mundo-antorcha", 0.55, 1);
    return B;
  }
  paso(dt, w) {
    this.w = w; if (this.calma > 0) this.calma -= dt; if ((this._t = (this._t || 0) - dt) > 0) return; this._t = 0.25; const mudo = this.s.callado || this.s.pref?.ambiente === false; const B = mudo ? {} : this._aire(w), pz = w.reg.pueblo && !mudo ? Math.hypot(w.yo.x - 340, w.yo.z + 8) : 99; if (pz < 50 && !w.dentroDe) { /* (Fase 134) el mercado de la plaza, por la mañana; y el comal de la taquería, en la noche */ const me = lim(1 - Math.abs(w.h - 11.5) / 4) * lim((50 - pz) / 30) * (1 - w.C.lluvia), co = w.comal?.on ? lim(1 - Math.hypot(w.yo.x - w.comal.x, w.yo.z - w.comal.z) / 11) : 0; if (me > 0.02) B.mercado = [me * 0.55, 0.8, 0]; if (co > 0.02) B.comal = [co * 0.8, 1, this._de(w.comal.x, w.yo.y, w.comal.z, 14)[1]]; } const l = w.prof > 0.3 ? "cueva" : w.dentroDe ? "sala" : "jardin"; if (l !== this.lug) { this.lug = l; this.s.lugar(l); }
    for (const k of new Set([...Object.keys(B), ...Object.keys(this.L)])) { const m = B[k], q = this.L[k]; if (m && m[0] > 0.006) { if (!q) this.L[k] = this.s.bucle(k, { volumen: m[0], brillo: m[1], pan: m[2], entra: 2, espacio: k === "arroyo" || k === "mundo-cascada" }); else { q.nivel(m[0], m[1], 0.7); q.pan(m[2]); q._0 = 0; } } else if (q) { q.nivel(0, undefined, 0.6); if ((q._0 = (q._0 || 0) + 1) > 24) { q.parar(0.5); delete this.L[k]; } } }
    this.mus.paso(0.25, w, mudo); if (this.vz && w.reg.pueblo) { const e = this._vals ? [1, 0, 0] : this._de(340, w.yo.y, -8, 75); this.vz.nivel(e[0] * (this._vals ? 1 : 0.8), 1 - e[2] * 0.5, 0.5); this.vz.pan(e[1] * 0.6); if (!this._vals && !this.kio) { this.vz.parar(1.2); this.vz = null; } }
    if (!mudo && this.calma <= 0 && (this.av -= 0.25) < 0) { this.av = 7 + Math.random() * 16; this._algo(w); }
  }
  /** De vez en cuando, algo por ahí. */
  _algo(w) {
    if (w.prof > 0.3) { this.toca("mundo-gota", { volumen: 0.35, pan: Math.random() * 1.6 - 0.8, lejos: 0.4 + Math.random() * 0.4, eco: 3 }); return; } if (w.dentroDe) return; const n = w.noche > 0.5, b = w.zona.bosque || 0, mar = w.yo.z - orilla(lim(w.yo.x, -950, 950)) > -90, p = Math.random() * 1.6 - 0.8, h = w.zona.hondura || 0, L = [];
    if (mar && !n) L.push("mundo-gaviota", "mundo-gaviota"); if (b > 0.4) L.push(...(n ? ["buho", "mundo-rama", h > 0.4 ? "mundo-lobo" : "buho"] : ["pio", "pajaritos", "mundo-cuervo", h > 0.4 ? "mundo-rama" : "pio"])); else if (!mar) L.push(...(n ? ["perro-lejos", "grillo"] : ["pio", "perro-lejos", "pajaritos"])); if (w.C.lluvia > 0.7) L.length = 0;
    const k = L[Math.floor(Math.random() * L.length)]; if (k) this.toca(k, { volumen: /lobo/.test(k) ? 0.8 : 0.5, pan: p, lejos: /lobo/.test(k) ? 0.35 : 0.15 + Math.random() * 0.4, canal: "ambiente", eco: 0.3 });
  }

  /* ── Tus pasos y golpes ── */
  paso1(mat, c, v, vol = 1) { const e = this.w ? this._de(c.x, c.y, c.z, 30) : [1, 0, 0]; if (e[0] < 0.03) return; const k = PASO[mat] || "paso-duro"; this.toca(k, { volumen: vol * e[0] * (v > 4.4 ? 1.05 : v < 1.6 ? 0.5 : 0.78), tono: v > 4.4 ? 1.06 : 1, pan: e[1] * 0.8, lejos: e[2], eco: this.w?.prof > 0.3 ? 2.6 : 0.5 }); if (mat === "tierra" && v > 1) this.toca("paso-grava", { volumen: vol * e[0] * 0.28, pan: e[1], lejos: e[2] }); }
  golpe(k, c, mat, pos) {
    if (k === "zambulle") return this.toca("mundo-chapuzon", { volumen: 0.8 }); if (k === "cae") { this.toca(PASO[mat] || "paso-duro", { volumen: lim(c.golpe / 7, 0.4, 1.3), tono: 0.8 }); if (c.golpe > 8) this.toca("pum", { volumen: 0.5 }); return; } if (k === "brinca") return this.toca("brinco", { volumen: 0.4 });
    if (k === "paso" && pos) { const e = this._de(pos.x, pos.y, pos.z, 20); if (e[0] > 0.04) this.toca(PASO[mat] || "paso-duro", { volumen: 0.4 * e[0], pan: e[1], lejos: e[2] }); }
  }
  /** Los tres motores más cercanos: suben con la velocidad y pasan de largo de verdad (Doppler). */
  motores(L, dt, w) {
    if ((this._tm = (this._tm || 0) - dt) > 0) return; this._tm = 0.1; if (this.s.callado) L = []; L = L.filter((c) => c.d < 62 && w.prof < 0.4 && !c.fijo);
    for (const m of this.M.slice()) if (!L.includes(m.c)) { m.b.nivel(0, undefined, 0.25); if (++m.z > 12) { m.b.parar(0.3); this.M.splice(this.M.indexOf(m), 1); } } else m.z = 0;
    for (const c of L) { let m = this.M.find((q) => q.c === c); if (!m) { if (this.M.length > 4) continue; m = { c, z: 0, d0: c.d, b: this.s.bucle("mundo-motor", { volumen: 0, canal: "ambiente", entra: 0.3 }) }; this.M.push(m); } const e = this._de(c.x, c.y, c.z, 62), a = lim((m.d0 - c.d) / 0.1, -26, 26); m.d0 = c.d; m.b.nivel(e[0] * (0.42 + Math.min(1, c.v / 13) * 0.75) * (w.dentroDe ? 0.35 : 1), (w.dentroDe ? 0.4 : 0.62) + 0.35 * (1 - e[2]), 0.12); m.b.pan(e[1]); m.b.tono?.((c.T?.son || 1) * (0.72 + Math.min(1.1, c.v / 14) * 0.62) * (343 / (343 - a)), 0.15); }
  }

  /** (Fase 133) Tu motor: sube y baja con las vueltas. */
  /** (Fase 134) La bocina suena mientras la aprietes. */
  bocina(on, n = "bocina-auto", tono = 1) { if (!on) { this.bo?.parar(0.07); this.bo = null; return; } if (this.s.callado || this.bo) return; this.bo = this.s.bucle(n, { volumen: 0.62, canal: "ambiente", entra: 0.015 }); this.bo?.tono?.(tono, 0.01); }
  motorMio(vol, tono, on, k = "mundo-motor") { if (!on || (this.mm && this.mk !== k)) { this.mm?.parar(0.35); this.mm = null; if (!on) return; } if (this.s.callado) return; this.mk = k; this.mm ||= this.s.bucle(k, { volumen: 0, canal: "ambiente", entra: 0.2 }); this.mm?.nivel(vol, 0.95, 0.08); this.mm?.tono?.(tono, 0.07); }
  /* ── Voces ── */
  voz(q, t, pos) {
    if (!t) return; const e = pos && q !== 0 ? this._de(pos.x, pos.y + 1, pos.z, 24) : [1, 0, 0]; if (e[0] < 0.05) return; const el = this.genero?.[q] ?? null, gr = q === 0 ? el === "Mujer" : q === 1 ? el !== "Hombre" : q === 11 ? true : q === 13 ? false : (q * 7) % 3 !== 0, ro = q > 1 ? 0.88 + ((q * 13) % 9) * 0.035 : 1, hz = (gr ? 218 : 124) * ro, S = silabas(t), aire = q === 11 || q === 13 ? 0.7 : 0.05; let en = 0;
    S.forEach((s, i) => { if (!s) { en += 130; return; } const u = i / Math.max(1, S.length - 1), k = 1 + 0.09 * Math.sin(i * 1.7 + q) - 0.08 * u + (t.trim().endsWith("?") && u > 0.75 ? 0.22 : 0); this.s.silaba({ v: s[0], con: s[1], hz: hz * k, hz2: hz * k * (u > 0.85 ? 0.9 : 1.02), ms: 88, volumen: 0.62 * e[0], timbre: gr ? 1.08 : 0.94, aire, pan: e[1] * 0.7, en }); en += 102 + (i % 4 === 3 ? 34 : 0); });
  }
  descubre(sec) { this.toca(sec ? "telescopio" : "ding", { volumen: 0.8 }); }
  beso() { this.toca("beso", { volumen: 0.8 }); }
  foto() { this.toca("interruptor", { volumen: 0.8 }); }
  antorcha(v) { this.toca(v ? "mundo-cerillo" : "soplar", { volumen: 0.7 }); }
  /** La música del kiosco (cuando toca Julián) y el vals del final. */
  kiosco(on) { this.kio = on; if (on && !this.vz) this.vz = this.s.bucle("mundo-vals", { volumen: 0, canal: "musica", entra: 1.2, desde: 0 }); }
  vals(on) { this._vals = on; if (on) { this.vz?.parar(0.4); this.vz = this.s.bucle("mundo-vals", { volumen: 1, canal: "musica", entra: 1.6, desde: 0 }); } else if (this.vz && !this.kio) { this.vz.parar(2); this.vz = null; } }
}
