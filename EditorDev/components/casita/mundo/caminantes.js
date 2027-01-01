/**
 * (Fase 133) LA GENTE QUE ANDA AFUERA (cámara de siempre): los que caminan por la orilla de la carretera, los que corren, los que pasean
 * a su perro, los vaqueros del rancho, los que ven el mar. Se paran, voltean, saludan, platican y se quitan de los coches… si alcanzan.
 */
import { hacia, giroCorto } from "./base.js";
import { Monito } from "./monito.js";
import { modelo } from "../monito3d.js";
import { alguien } from "./robo.js";
const PI = Math.PI, az = (L) => L[Math.floor(Math.random() * L.length)], ent = (a, b) => a + Math.random() * (b - a);
const DICEN = {
  camino: ["¡Buenas! ¿Van al pueblo? Todo derecho.", "Si van manejando, revisen la gasolina. Luego se quedan a medio camino.", "Hoy pasó un coche hecho la mocha…", "¿Ustedes son los de la casita? Qué bonito jardín.", "En el rancho ya nació un corderito.", "Cuando llueve salen los sapos. Un montón."],
  campo: ["Aquí el aire se respira distinto, ¿no?", "Si caminan despacito, los conejos ni se mueven.", "Mi abuelo sembraba todo esto.", "Ayer vi un águila. Enorme.", "Tengan cuidado con el toro. No le gusta que corran."],
  pueblo: ["¡Qué milagro verlos por acá!", "El pan sale a las ocho. No lleguen tarde.", "Ese perrito no es de nadie. Bueno, es de todos."],
  rancho: ["Los caballos son mansos: primero acarícienlos.", "¡Buenas! Por ahí anda el gallo, no le hagan caso.", "Al toro ni lo miren feo.", "Con confianza, pásenle a ver los borregos."],
  playa: ["Vengan al atardecer. Se los digo en serio.", "Encontré una estrella de mar así de grande.", "Mi pareja dice que el mar cura todo.", "Anden descalzos, se siente riquísimo."],
  puerto: ["Hoy picó bien la mojarra.", "Cuando prende el faro, todo se pone bonito.", "Los pelícanos ya me robaron dos pescados."],
  bosque: ["Muevan las ramas: luego hay sorpresas.", "No despierten al oso. Hablo en serio.", "Vi un venado con su cría, por allá.", "Si oyen un tecolote, no volteen… es broma."],
  sierra: ["¡Qué vista! Siéntense tantito.", "Arriba de las nubes, casi."],
  noche: ["¿Tan tarde y sin linterna?", "Qué noche tan estrellada.", "Váyanse con cuidado."], lluvia: ["¡Nos agarró la lluvia!", "Huele a tierra mojada. Mi favorito."], perro: ["Se llama Canela. Muerde… puros zapatos.", "¿Lo quieres acariciar? Es un pan.", "Él me saca a pasear a mí."], corre: ["¡Uf! Me faltan… tres kilómetros.", "¡Buenas! No puedo parar, se me enfría la pierna."], juntos: ["Cumplimos once años. Seguimos saliendo a caminar.", "Él dice que se sabe el camino. No se lo sabe."],
};
const GES = ["mira", "piensa", "estira", "suspiro", "platica", "saluda", "pesoI", "pelo"];
export class Caminantes {
  constructor(v) { this.v = v; this.m = v.m; this.P = v.P; this.t = 1; this.haz = 0; this.pl = null; const m = this.m; this.co = m.cosa({ x: 0, y: -99, z: 0, r: 2, alto: 1.5, de: true, txt: "Platicar", si: (w) => w.fijo && !w.sentado && !!this.pl && !w.golpes?.tirado, hace: () => this.platica(this.pl) }); }
  async _nace() { this.haz++; try { const ropa = alguien(), m = this.m, M = await modelo(ropa); if (m.muerto || !this.P) return; const mo = new Monito(m.E, M, { ropa, extra: true }), a = { m: mo, i: 20 + this.P.length * 3, x: 0, y: -99, z: 0, v: 0, e: 1, vm: 1.2, visto: false, fuera: true }; a.gl = { punto: (r) => mo.punto(12, r), sube: 0.4 }; mo.pos.set(0, -99, 0); mo.g.visible = false; this.P.push(a); } catch (e) { console.warn("caminantes", e); } this.haz--; }
  /** A dónde sigue caminando. */
  _sigue(a) { const v = this.v; for (let i = 0; i < 9; i++) { const g = a.ru + (i ? (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.5 : ent(-0.18, 0.18)), l = ent(4, 9) * (i > 4 ? 0.5 : 1), x = a.x + Math.sin(g) * l, z = a.z + Math.cos(g) * l, b = v.bio(x, z); if (b === "hondo" || b === "mar" || b === "patio") continue; if (v.piso(x, z, { r: 0.3, losa: true }) == null || v.piso(a.x + Math.sin(g) * l * 0.5, a.z + Math.cos(g) * l * 0.5, { r: 0.3, losa: true, calle: true }) == null) continue; a.ru = g; a.mx = x; a.mz = z; return true; } a.ru += PI; return false; }
  _pon(a, w) {
    const v = this.v, p = v._punto(v.n0 > 0, w); if (!p) return false; const b = v.bio(...p); if (!/camino|campo|rancho|playa|puerto|bosque|sierra|viejo|pueblo|agua/.test(b)) return false; if (Math.random() > ({ camino: 1, rancho: 0.7, playa: 0.9, puerto: 1, pueblo: 0.5, campo: 0.35, sierra: 0.4, bosque: 0.25, viejo: 0.12, agua: 0.3 }[b] || 0) * (1 - 0.65 * w.noche)) return false; const y = v.piso(...p, { r: 0.3, losa: true }); if (y == null) return false;
    Object.assign(a, { x: p[0], y, z: p[1], fuera: false, visto: true, susto: null, hp: 4, v: 0, est: "anda", t: 0, b, ge: 4, par: null, vel: ent(0.95, 1.3), corre: false, pe: null }); const r = Math.random(); a.ru = Math.random() < 0.6 ? Math.atan2(w.yo.x - a.x, w.yo.z - a.z) + ent(-0.5, 0.5) : ent(0, 6.28); if (r < 0.18 && b !== "bosque") { a.corre = true; a.vel = ent(2.5, 3); } else if (r < 0.42) { const q = v.pon(az(["perro", "perroB", "perroN", "chihua"]), a.x + 0.7, a.z + 0.3, { due: a }); if (q) a.pe = q; } else if (r < 0.6) { const o = this.P.find((q) => q !== a && q.fuera); if (o) { Object.assign(o, a, { m: o.m, gl: o.gl, i: o.i, par: a, x: a.x + 0.6, z: a.z + 0.25 }); o.m.pos.set(o.x, o.y, o.z); o.m.g.visible = true; a.junto = o; } } a.m.pos.set(a.x, a.y, a.z); a.m.g.visible = true; this._sigue(a); return true;
  }
  _quita(a) { a.fuera = true; a.visto = false; a.susto = null; a.m.g.visible = false; a.m.pos.set(0, -99, 0); a.x = 0; a.z = 0; a.y = -99; a.par = a.junto = null; if (a.pe) a.pe.due = null; if (this.pl === a) this.pl = null; }
  platica(a) { const m = this.m; if (!a || a.susto) return; const w = m, L = a.pe ? DICEN.perro : a.corre ? DICEN.corre : a.par || a.junto ? [...DICEN.juntos, ...(DICEN[a.b] || [])] : w.noche > 0.7 && Math.random() < 0.5 ? DICEN.noche : w.C.lluvia > 0.4 && Math.random() < 0.6 ? DICEN.lluvia : DICEN[a.b === "viejo" ? "bosque" : a.b === "agua" ? "campo" : a.b] || DICEN.camino, t = az(L.filter((q) => q !== a.dijo)); a.dijo = t; a.est = "para"; a.t = 3.5 + t.length * 0.05; a.mira = true; m.m.rumbo = Math.atan2(a.x - m.yo.x, a.z - m.yo.z); m.m.gesto("saluda"); a.m.habla = 1.5; a.m.gesto(Math.random() < 0.4 ? "saluda" : "platica"); m.globo(a.gl, t); m.p.son?.voz?.(a.i, t, a.m.pos); m.p.llena?.("diversion", 2); }
  paso(dt, w, vp) {
    const v = this.v, y = w.yo, n = w.nivel > 1 ? 6 : w.nivel ? 5 : 3, den = (w.dentroDe && !(w.prof > 0.3)) || w.prof > 0.3; if (this.P.length + this.haz < n && !this.haz) this._nace(); if ((this.t -= dt) < 0) { this.t = v.n0 > 0 ? 0.05 : 0.9; const viv = this.P.filter((a) => !a.fuera && !a.par).length; if (!den && viv < n - 2) { const a = this.P.find((q) => q.fuera); if (a) this._pon(a, w); } } let pl = null, mi = 1.9;
    for (const a of this.P) {
      if (a.fuera) continue; const dx = y.x - a.x, dz = y.z - a.z, d = Math.hypot(dx, dz), X = v.hx + 10, Z = v.hz + 12; if (Math.abs(dx) > X || Math.abs(dz) > Z || den) { this._quita(a); continue; } if (a.susto) { w.golpes?.actua(a, dt, w); if (!a.susto) { a.ru = Math.atan2(-dx, -dz); a.est = "anda"; this._sigue(a); } continue; } const ve = v.enVista(a.x, a.y, a.z, 1.5); a.m.g.visible = ve; if (d < mi && Math.abs(a.y - y.y) < 1.2) { mi = d; pl = a; }
      let vq = 0, ru = a.m.rumbo; a.t -= dt; if (a.par && !a.par.fuera && !a.par.susto) { const p = a.par, ex = p.x + Math.cos(p.m.rumbo) * 0.62 - a.x, ez = p.z - Math.sin(p.m.rumbo) * 0.62 - a.z, l = Math.hypot(ex, ez); if (l > 0.12) { vq = Math.min(l * 2.4, p.vel * 1.7); ru = l > 0.5 ? Math.atan2(ex, ez) : p.m.rumbo; } else ru = p.est === "para" ? Math.atan2(p.x - a.x, p.z - a.z) : p.m.rumbo; }
      else if (a.est === "anda") { const ex = a.mx - a.x, ez = a.mz - a.z, l = Math.hypot(ex, ez); ru = Math.atan2(ex, ez); vq = a.vel; if (l < 0.4 || a.at > 1.4) { a.at = 0; if (!a.corre && Math.random() < 0.42) { a.est = "para"; a.t = ent(2, 6); a.mira = false; if (Math.random() < 0.8) a.m.gesto(az(GES)); } else this._sigue(a); } }
      else if (a.t < 0) { a.est = "anda"; a.mira = false; if (!this._sigue(a)) a.t = 1; } else if (a.mira || (d < 2.6 && vp < 3)) { ru = Math.atan2(dx, dz); if (!a.sal && d < 2.4) { a.sal = true; a.m.gesto("saluda"); } }
      if (a.est === "anda" && !a.sal && d < 2.2 && !a.corre) { a.est = "para"; a.t = 2.4; a.mira = true; a.sal = true; a.m.gesto("saluda"); if (Math.random() < 0.6) { const t = w.noche > 0.6 ? "Buenas noches." : w.h < 12 ? "¡Buenos días!" : "¡Buenas tardes!"; w.globo(a.gl, t); } }
      a.v = hacia(a.v, vq, 7, dt); if (a.v > 0.03) { const ox = a.x, oz = a.z, r2 = a.par ? ru : a.m.rumbo; a.x += Math.sin(r2) * a.v * dt; a.z += Math.cos(r2) * a.v * dt; w.F.separa(a, 0.27); const s = w.F.suelo(a.x, a.z, a.y + 0.6, 0.6); if (!s || w.T.agua(a.x, a.z) - s.y > 0.35) { a.x = ox; a.z = oz; a.at = 9; } else a.y = hacia(a.y, s.y, 16, dt); if (Math.hypot(a.x - ox, a.z - oz) < a.v * dt * 0.4) a.at = (a.at || 0) + dt; if (d < 0.5 && d > 0.01 && !w.sentado) { a.x -= (dx / d) * (0.5 - d); a.z -= (dz / d) * (0.5 - d); } }
      if (a.pe && !a.pe.fin && a.pe.due === a && !a.pe.ko && !a.pe.sig && !/huye|ladra|sigue/.test(a.pe.est)) { const p = a.pe, ex = a.x + Math.cos(a.m.rumbo) * 0.8 + Math.sin(a.m.rumbo) * 0.5 - p.x, ez = a.z - Math.sin(a.m.rumbo) * 0.8 + Math.cos(a.m.rumbo) * 0.5 - p.z, l = Math.hypot(ex, ez); if (l > 0.7) { p.est = "va"; p.mx = p.x + ex; p.mz = p.z + ez; p.t = 2; } }
      a.m.pos.set(a.x, a.y, a.z); a.m.rumbo += giroCorto(a.m.rumbo, ru) * (1 - Math.exp(-8 * dt)); a.m.paso(dt, { vel: a.v });
    }
    this.pl = pl; if (pl) { this.co.x = pl.x; this.co.y = pl.y; this.co.z = pl.z; } else this.co.y = -99;
  }
  esconde() { for (const a of this.P) if (!a.fuera) this._quita(a); this.co.y = -99; }
  soltar() { this.esconde(); for (const a of this.P) a.m.soltar?.(); this.P.length = 0; this.P = null; }
}
