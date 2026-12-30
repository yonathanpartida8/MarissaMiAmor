/**
 * (Fase 127) BAILAR PEGADITOS: «Bailar juntos» ya no son dos bailando cada quien por su lado. Se acercan, uno invita con
 * la mano y el otro hace su reverencia, se toman y dan vueltas de vals por el cuarto (un-dos-tres, subiendo y bajando),
 * a media canción uno le da la vuelta al otro por debajo de su brazo, y terminan abrazados.
 *
 * Los dos giran de verdad alrededor de un punto entre ellos: siempre viéndose (cada quien en la dirección que le toca de
 * las ocho), con la hondura del cuarto, y ese punto pasea despacito. Cada teléfono lo baila igual con el mismo aviso
 * (sale de una cuenta, no viaja cuadro por cuadro). Si alguien camina, se sienta o le tocan otro gesto, se sueltan.
 */
import { enCuarto, FONDO, frenteDe } from "./cuartos.js";

const zMono = (y) => Math.round(y) + 2;
const RADIO = 25, HONDO = 0.62, COMPAS = 760, VUELTA = 8, COMPASES = 14;
const dir8 = (dx, dy) => ["S", "SE", "E", "NE", "N", "NW", "W", "SW"][(Math.round(Math.atan2(dx, dy) / (Math.PI / 4)) + 8) % 8];

export class Vals {
  constructor(j) { this.j = j; this.b = null; }
  puede(a, b) { const j = this.j; return !!(a?._px?.M && b?._px?.M && a.n.classList.contains("px") && b.n.classList.contains("px") && !a.mueble && !b.mueble && enCuarto(a.gx).c === enCuarto(b.gx).c && !j.editando); }
  /** `a` invita a `b`. */
  empezar(a, b) {
    this.parar(false);
    const j = this.j, c = enCuarto(a.gx).c, cx = (a.gx + b.gx) / 2, cy = Math.max(FONDO + 40, Math.min(frenteDe(c) - 30, (a.y + b.y) / 2));
    const th0 = a.gx <= b.gx ? Math.PI : 0;   // (por dónde anda quien invita, visto desde en medio)
    const B = (this.b = { a, b, c, cx, cy, th0, t0: performance.now(), fase: "", oa: ++a.orden, ob: ++b.orden, i: -1 });
    for (const m of [a, b]) { j._limpiarGestos(m); clearTimeout(m.tc); clearInterval(m.tp); m._enRuta = false; m.n.classList.remove("camina", "corre"); }
    this._poner(B, th0, 0, 420);
    this._fase(B, "entra");
    const paso = () => { if (this.b !== B) return; this._tic(B); if (this.b === B) B.raf = setTimeout(paso, 66); };
    B.raf = setTimeout(paso, 430);
    j.animador?.siente(a, "enamorado", 1200); j.animador?.siente(b, "avergonzado", 900);
    j.sonar("juntos", { volumen: 0.7 });
  }
  _fase(B, f) {
    if (B.fase === f) return; B.fase = f;
    const [ga, gb] = f === "vuelta" ? ["g-vueltaa", "g-vueltab"] : ["g-valsa", "g-valsb"];
    for (const [m, g] of [[B.a, ga], [B.b, gb]]) { m.n.classList.remove("g-valsa", "g-valsb", "g-vueltaa", "g-vueltab"); m.n.classList.add(g); }
  }
  /** Los pone a los dos lados del centro, viéndose. */
  _poner(B, th, giroB, ms) {
    const j = this.j, x = Math.cos(th) * RADIO, y = Math.sin(th) * RADIO * HONDO;
    for (const [m, s] of [[B.a, 1], [B.b, -1]]) {
      m.gx = B.cx + x * s; m.y = B.cy + y * s; m.n.style.transitionDuration = ms / 1000 + "s"; m.n.style.transitionTimingFunction = "linear";
      j._ponerMono(m); m.n.style.zIndex = zMono(m.y);
      let dx = -x * s, dy = -Math.sin(th) * RADIO * s;
      if (s < 0 && giroB) { const c = Math.cos(giroB), q = Math.sin(giroB); [dx, dy] = [dx * c - dy * q, dx * q + dy * c]; }
      m._rumbo = dir8(dx, dy); m.mira = dx < 0 ? -1 : 1; m.n.classList.toggle("izq", dx < 0);
    }
  }
  _tic(B) {
    const j = this.j, { a, b } = B, t = performance.now() - B.t0 - 700;
    if (!j.vivo || a.orden !== B.oa || b.orden !== B.ob || a.mueble || b.mueble || a.n.classList.contains("cargado") || b.n.classList.contains("cargado")) return this.parar(false);
    if (t < 0) return;
    const n = t / COMPAS, i = Math.floor(n);
    if (n >= COMPASES) return this.parar(true);
    if (i !== B.i) { B.i = i; if (i % 2 === 0) j.particulas("nota", { gx: B.cx, y: B.cy - 150 }, 0, 0, 1); if (i % 4 === 3) j.particulas("corazon", { gx: B.cx, y: B.cy - 140 }, 0, 0, 1); }
    // En cada compás avanzan más al principio (el paso largo) y casi nada al final (juntan los pies).
    const u = n - i, e = i + 1 - Math.pow(1 - u, 2.2), vuelta = i === VUELTA || i === VUELTA + 1;
    const quietos = Math.max(0, Math.min(2, e - VUELTA)), th = B.th0 + (e - quietos) * (Math.PI / 4);
    B.cx += Math.cos(n * 0.5) * 0.5; B.cy += Math.sin(n * 0.8) * 0.2;
    this._fase(B, vuelta ? "vuelta" : "vals");
    this._poner(B, th, vuelta ? quietos * Math.PI : 0, 90);
  }
  /** Se sueltan: si terminó la canción, en abrazo. */
  parar(fin) {
    const B = this.b; if (!B) return; this.b = null; clearTimeout(B.raf);
    const j = this.j;
    for (const m of [B.a, B.b]) { m.n.classList.remove("g-valsa", "g-valsb", "g-vueltaa", "g-vueltab"); m._rumbo = null; m.n.style.transitionTimingFunction = ""; }
    if (!fin || !j.vivo) return;
    // Quedan de lado uno del otro y se abrazan.
    const s = B.a.gx <= B.b.gx ? -1 : 1;
    for (const [m, q] of [[B.a, s], [B.b, -s]]) { m.gx = B.cx + q * 22; m.y = B.cy; m.n.style.transitionDuration = ".25s"; j._ponerMono(m); m.n.style.zIndex = zMono(m.y); j._mirar(m, -q); }
    j._juntosHacer("abrazo", B.a, B.b);
    const c = enCuarto(j.yo.gx); j._mandarYo({ accion: "", mueble: "", c: c.c, x: Math.round(c.x), y: Math.round(j.yo.y) });
  }
}
