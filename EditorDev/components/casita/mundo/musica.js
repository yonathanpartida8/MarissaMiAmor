/**
 * (Fase 134) LA MÚSICA POR LUGARES Y LOS PREGONES. Las canciones de siempre no se tocan (el vals del kiosco sigue siendo de don Julián, y
 * mientras suena, las demás se callan). Cada canción nueva sale de algo que se ve: el organillero, la marimba y el mariachi de la plaza, la
 * rocola de la fonda, el radio de la gasolinera, la fiesta del rancho, la palapa, el puerto y el camposanto. Nunca suenan dos a la vez: la
 * que toca más cerca sube y la otra se va. Y por las calles, a su hora: el gas, el afilador, los camotes, las nieves.
 */
import { lim, mix } from "./base.js";
const az = (L) => L[Math.floor(Math.random() * L.length)];
/* k: canción · x, z: de dónde sale · r: hasta dónde se oye · v: qué tan fuerte · h: a qué horas [de, a] · q: quién la toca (si hay que verlo) · ll: también si llueve */
export const FUENTES = [
  { k: "mexico-organillo", x: 347, z: 14.5, r: 52, v: 0.75, h: [10, 14.5], q: "organillo" }, { k: "mexico-marimba", x: 333, z: 14.5, r: 52, v: 0.8, h: [14.5, 18], q: "marimba" }, { k: "mexico-son", x: 333, z: 14.5, r: 60, v: 0.9, h: [19, 23.5], q: "mariachi" },
  { k: "mexico-bolero", x: 319, z: 24, r: 24, v: 0.62, h: [17, 25.5], ll: 1, den: "fonda" }, { k: "mexico-norteno", x: 126, z: 46, r: 24, v: 0.5, h: [7, 21], ll: 1 }, { k: "mexico-norteno", x: 658, z: 22, r: 44, v: 0.62, h: [6.5, 16], ll: 1 }, { k: "mexico-banda", x: 640, z: 24, r: 66, v: 0.85, h: [17, 24.5], q: "fiesta" },
  { k: "mexico-jarocho", x: 92, z: 402, r: 46, v: 0.78, h: [9.5, 20.5], ll: 1 }, { k: "mexico-danzon", x: 756, z: 378, r: 56, v: 0.75, h: [11, 25], ll: 1 }, { k: "mexico-cempasuchil", x: 306, z: -73, r: 34, v: 0.7, h: [18, 30.5], ll: 1 },
];
/** ¿Estamos en su hora? (Las que pasan de las 24 siguen en la madrugada.) */
export const enHora = ([a, b], h) => (h >= a && h < b) || (b > 24 && h < b - 24);
export const ESTACIONES = [["La Luciérnaga · sones y marimba", ["mexico-son", "mexico-marimba"]], ["La Ranchera · norteñas", ["mexico-norteno", "mexico-banda"]], ["Radio Bolero · para los dos", ["mexico-bolero", "mexico-danzon"]], ["La Jarocha · del puerto", ["mexico-jarocho", "mexico-danzon"]], ["Fiesta del pueblo · banda", ["mexico-banda", "mexico-son"]]];
/* Los que pasan por el pueblo: [sonido, horas, volumen, qué tan seguido (s)] */
const PASAN = [["pregon-gas", [7, 11.5], 0.75, 85], ["campanilla", [12, 18], 0.5, 60], ["afilador", [13, 17.5], 0.6, 110], ["silbato-camotes", [18.5, 23], 0.55, 90]];

export class MusicaMundo {
  constructor(son) { this.o = son; this.s = son.s; this.act = null; this.sal = []; this.rad = null; this.tp = 20 + Math.random() * 25; this.nom = ""; }
  /** ¿Se puede oír a quien la toca? Los que se ven avisan en m.toca[q]. */
  _vale(f, w, h) { return enHora(f.h, h) && (f.ll || w.C.lluvia < 0.35) && (!f.q || !!w.toca?.[f.q]); }
  paso(dt, w, mudo) {
    for (const q of this.sal.slice()) if ((q.t -= dt) < 0) { q.b.parar(0.2); this.sal.splice(this.sal.indexOf(q), 1); } const R = this.rad; if (mudo || this.s.pref?.musica === false) { this._cambia(null); R?.b.nivel(0, 1, 0.3); return; }
    if (R) { R.b.nivel(R.v, 0.72, 0.4); if ((R.t -= dt) < 0) { R.i = (R.i + 1) % R.L.length; R.t = 95; R.b.parar(1.4); R.b = this.s.bucle(R.L[R.i], { volumen: R.v, canal: "musica", entra: 1.6, brillo: 0.72 }); } }
    /* La de por aquí */ let me = null, mg = 0.02; const y = w.yo, vals = this.o.vz ? 1 : 0; if (w.prof < 0.3) for (const f of FUENTES) { const d = Math.hypot(f.x - y.x, f.z - y.z); if (d > f.r || !this._vale(f, w, w.h)) continue; const ad = f.den && w.dentroDe?.id === f.den, e = this.o._de(f.x, y.y, f.z, f.r), g = (ad ? 1 : (1 - d / f.r) ** 1.25) * f.v * (w.dentroDe && !ad ? 0.3 : 1) * (vals && Math.hypot(f.x - 340, f.z + 8) < 90 ? 0 : 1) * (R ? 0.22 : 1) * (this.act?.f === f ? 1.25 : 1); if (g > mg) { mg = g; me = { f, g: this.act?.f === f ? g / 1.25 : g, p: ad ? 0 : e[1] * 0.6, br: w.dentroDe && !ad ? 0.4 : mix(0.95, 0.55, lim(d / f.r)) }; } }
    if ((me?.f || null) !== (this.act?.f || null)) this._cambia(me); if (this.act && me) { this.act.b.nivel(me.g * 0.85, me.br, 0.5); this.act.b.pan(me.p); }
    /* Los pregones, por alguna calle */ if ((this.tp -= dt) < 0) { this.tp = 16; const pl = Math.hypot(y.x - 340, y.z - 8); if (pl < 120 && w.C.lluvia < 0.4 && !w.dentroDe && !R && this.o.calma <= 0) { const L = PASAN.filter((p) => enHora(p[1], w.h)); if (L.length) { const p = az(L), c = az([[300, -10], [380, -10], [340, 44], [330, 62], [350, 52]]); this.o.en(p[0], c[0] + Math.random() * 12 - 6, y.y, c[1], { volumen: p[2], lejos: true }); this.tp = p[3] * (0.75 + Math.random() * 0.6); this.ult = p[0]; } } }
  }
  _cambia(me) { if (this.act) { this.act.b.nivel(0, undefined, 0.7); this.sal.push({ b: this.act.b, t: 2.6 }); this.act = null; } if (me) this.act = { f: me.f, b: this.s.bucle(me.f.k, { volumen: me.g * 0.85, canal: "musica", brillo: me.br, pan: me.p, entra: 1.6 }) }; }
  /** El radio del coche: 0 apagado, 1…5 la estación. Devuelve cómo se llama. */
  radio(k) { this.rad?.b.parar(0.4); this.rad = null; const E = ESTACIONES[k - 1]; if (!E || this.s.callado) return E?.[0] || ""; const i = Math.floor(Math.random() * E[1].length); this.s.sonar("interruptor", { volumen: 0.4 }); this.rad = { L: E[1], i, t: 95, v: 0.5, b: this.s.bucle(E[1][i], { volumen: 0.5, canal: "musica", entra: 0.7, brillo: 0.72 }) }; return E[0]; }
  calla() { this._cambia(null); for (const q of this.sal) q.b.parar(0.5); this.sal = []; this.rad?.b.parar(0.4); this.rad = null; }
}
