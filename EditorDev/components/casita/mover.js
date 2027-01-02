/**
 * (Fase 135) CÓMO MUEVES A TU MONITO. Tres modos, los que quieras: tocar el lugar (el de siempre), una palanca en la pantalla o arrastrar el
 * dedo y que te siga. En la compu, además, WASD o las flechas (con Mayús corre). Se guarda en el teléfono y vale en la casita, en el jardín y
 * en el mundo de afuera (allá lo lleva mundo/mando.js).
 * Aquí se camina con el mismo paso de siempre (_caminar): se le va diciendo por dónde seguir, en tramos que se encadenan sin detenerse, y
 * si algo estorba se desliza por la orilla. Empujando contra una puerta (o el portón), la cruza.
 */
import { el } from "../ui.js";
import { enCuarto, inicioDe, cuarto, FONDO, frenteDe } from "./cuartos.js";
import { PORTON } from "./exterior.js";
const LLAVE = "casita-mover";
export const MODOS = [["toca", "Tocar", "Tocas el lugar y camina solito hasta ahí, rodeando lo que haya."], ["palanca", "Palanca", "Una palanca en la esquina: la empujas poquito y camina; hasta la orilla, corre."], ["arrastra", "Seguir tu dedo", "Pones el dedo, lo arrastras y tu monito lo va siguiendo. Más lejos, más rápido."]];
export const modo = () => { try { const k = localStorage.getItem(LLAVE); return MODOS.some((m) => m[0] === k) ? k : "toca"; } catch (e) { return "toca"; } };
export function ponModo(k) { try { localStorage.setItem(LLAVE, k); } catch (e) { /* sin guardado: sólo por ahora */ } dispatchEvent(new CustomEvent("ca-mover", { detail: k })); }
/** Lo que se dice al salir, según cómo se mueve. */
export const consejo = () => ({ toca: "Toca para caminar, como en casa · deja el dedo puesto y te sigue", palanca: "Empuja la palanca para caminar · hasta la orilla, corre", arrastra: "Arrastra el dedo y tu monito te sigue · más lejos, más rápido" })[modo()];
const R = 50, TEC = { w: [0, -1], ArrowUp: [0, -1], s: [0, 1], ArrowDown: [0, 1], a: [-1, 0], ArrowLeft: [-1, 0], d: [1, 0], ArrowRight: [1, 0] }, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** La palanca: el fondo y su perilla (dibujadas en casita.css). al(x, y, f): hacia dónde y qué tanto (0 a 1), o al(null) al soltarla. */
export function palanca(al) {
  const b = el("b"), n = el("div.ca-palo", { "aria-hidden": "true" }, [el("i"), b]); let id = null, x0 = 0, y0 = 0;
  const mueve = (e) => { let x = e.clientX - x0, y = e.clientY - y0; const l = Math.hypot(x, y), k = l > R ? R / l : 1; x *= k; y *= k; b.style.transform = `translate(${x}px,${y}px)`; n.classList.toggle("corre", l > R * 0.96); if (l < 9) al(0, 0, 0); else al(x / (l * k), y / (l * k), Math.min(1, l / R)); };
  const fin = (e) => { if (e.pointerId !== id) return; id = null; b.style.transform = ""; n.classList.remove("usa", "corre"); al(null); };
  n.addEventListener("pointerdown", (e) => { if (id != null) return; e.preventDefault(); e.stopPropagation(); id = e.pointerId; try { n.setPointerCapture(id); } catch (x) { /* nada */ } const r = n.getBoundingClientRect(); x0 = r.left + r.width / 2; y0 = r.top + r.height / 2; n.classList.add("usa"); mueve(e); });
  n.addEventListener("pointermove", (e) => { if (e.pointerId === id) mueve(e); }); for (const v of ["pointerup", "pointercancel", "lostpointercapture"]) n.addEventListener(v, fin); for (const v of ["touchstart", "contextmenu"]) n.addEventListener(v, (e) => e.preventDefault(), { passive: false });
  return { n, suelta: () => { if (id != null) fin({ pointerId: id }); } };
}
export class Andar {
  constructor(j) {
    this.j = j; this.v = null; this.dd = null; this.te = new Set(); this.d = null; this.tm = 0; this.P = palanca((x, y, f) => { this.v = x == null ? null : [x, y, f]; this._corre(); }); j.raiz.append(this.P.n); this._q = [];
    const on = (o, e, f) => { o.addEventListener(e, f); this._q.push(() => o.removeEventListener(e, f)); }; on(window, "ca-mover", () => this.ver()); on(window, "blur", () => this.para());
    on(window, "keydown", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === "Shift") this.mayus = true; if (!TEC[k] || !this.puede() || e.ctrlKey || e.metaKey || e.altKey || e.target?.closest?.("input, textarea, select, [contenteditable], .ca-hoja, .ca-menu, .ca-cajon")) return; e.preventDefault(); if (!e.repeat) { this.te.add(k); this._corre(); } });
    on(window, "keyup", (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (k === "Shift") this.mayus = false; this.te.delete(k); }); this.ver();
  }
  ver() { this.k = modo(); this.j.raiz.classList.toggle("con-palanca", this.k === "palanca"); if (this.k !== "palanca") this.P.suelta(); if (this.k !== "arrastra") this.dd = null; }
  puede() { const j = this.j; return j.vivo && !j.editando && !j.afuera?.ab && !j.afuera?._abre && !j._congelado && !j.raiz.classList.contains("vista3d-quieta") && !j.vista3d?.abierta; }
  /** El dedo (modo «seguir tu dedo»): dónde va en la pantalla; null al levantarlo. */
  dedo(x, y) { this.dd = x == null ? null : [x, y]; if (this.dd) this._corre(); }
  para() { this.v = this.dd = null; this.te.clear(); this.P.suelta(); }
  soltar() { this.para(); cancelAnimationFrame(this.rq); this._q.forEach((f) => f()); this.P.n.remove(); }
  /** Hacia dónde se pide: [x, y, corre, hasta dónde] con y en distancia de pantalla. */
  _pide() {
    if (this.v) return this.v[2] > 0 ? [this.v[0], this.v[1], this.v[2] > 0.95, 1e9] : null; const j = this.j, m = j.yo;
    if (this.dd) { const p = j._xy({ clientX: this.dd[0], clientY: this.dd[1] }), x = p.X - m.gx, y = (p.y - m.y) * 1.6, l = Math.hypot(x, y); return l < 20 ? null : [x / l, y / l, l > 250, l]; }
    let x = 0, y = 0; for (const k of this.te) { x += TEC[k][0]; y += TEC[k][1]; } const l = Math.hypot(x, y); return l ? [x / l, y / l, !!this.mayus, 1e9] : null;
  }
  _corre() { if (!this.rq) this.rq = requestAnimationFrame((t) => this._tic(t)); }
  _tic(t) {
    this.rq = 0; const j = this.j, m = j.yo; if (!m || !this.puede()) { this.para(); this.d = null; return; } const hay = this.v || this.dd || this.te.size; if (!hay) { this._frena(); return; } this._corre(); if (t - this.tm < 55) return; this.tm = t;
    if (m._cruzando || m._levantando) return; if (m._paso && !m._paso.ms) m._paso = null; const q = this._pide(); if (!q) { this._frena(); return; }
    /* Sentado o acostado: primero se para, hacia ese lado. */ if (m.mueble) { if (!this.par) { this.par = true; m.orden++; j.cerrarMenu?.(); const [lx, ly] = j.nav.libre(enCuarto(m.gx).c, m.gx + q[0] * 70, m.y + 20 + q[1] * 30); j._caminar(m, lx, ly); j._mandarYo({ accion: "", mueble: "" }); } return; } this.par = false;
    const [x, y] = this._aqui(m), c = enCuarto(x).c; if (this._puerta(c, x, y, q)) return;
    const S = this._tramo(c, x, y, q); if (!S) { if (this.d) this._frena(true); return; }
    const [dx, dy, l, corre] = S, d = this.d, falta = d ? d.fin - performance.now() : 0; if (d && d.corre === corre && dx * d.dx + dy * d.dy > 0.985 && falta > 190 && !(q[3] < 1e8 && l < falta * 0.1)) return;
    if (!d) { m.orden++; j.cerrarMenu?.(); j._camLibre = false; m._enRuta = false; m.tkPuerta = (m.tkPuerta || 0) + 1; } j._dondeVa(m); const gx = m.gx + dx * l, gy = m.y + (dy * l) / 1.6; this.via = { corre, pasos: 0, arranco: !!d }; m.meta = { gx, y: gy }; j._caminar(m, gx, gy, null, false, true, this.via, false); this.d = { dx, dy, corre, fin: m.llega };
    if (!d || t - (this.tman || 0) > 700) { this.tman = t; j._mandarYo({ accion: "", mueble: "" }); }
  }
  /** Dónde va ahorita (sin mover nada). */
  _aqui(m) { const P = m._paso; if (!P || !P.ms) return [m.gx, m.y]; const a = [m.gx, m.y], r = [0, 0]; this.j._dondeVa(m); r[0] = m.gx; r[1] = m.y; m._paso = P; m.gx = a[0]; m.y = a[1]; return performance.now() - P.t0 >= P.ms ? a : r; }
  _libre(c, x, y) { const x0 = inicioDe(c); return x > x0 + 20 && x < x0 + cuarto(c).w - 20 && y >= FONDO && y <= frenteDe(c) && this.j.nav.libreEn(c, x, y); }
  /** Hasta dónde se puede seguir derecho (o deslizándose por la orilla de lo que estorba). */
  _tramo(c, x, y, [dx, dy, corre, hasta]) {
    const va = (a, b) => { let l = 0; const ya = this._libre(c, x, y); for (let k = 10; k <= 260; k += 10) { if (k > hasta + 10) break; if (this._libre(c, x + a * k, y + (b * k) / 1.6)) l = k; else if (ya || k > 40) break; } return l; };
    let l = va(dx, dy); if (l >= 10) return [dx, dy, l, corre]; for (const g of [0.5, -0.5, 0.95, -0.95, 1.35, -1.35]) { const a = dx * Math.cos(g) - dy * Math.sin(g), b = dx * Math.sin(g) + dy * Math.cos(g); l = va(a, b); if (l >= 20) return [a, b, Math.min(l, 50), corre]; } return null;
  }
  /** ¿Va empujando contra una puerta? La cruza y, del otro lado, sigue. */
  _puerta(c, x, y, [dx, dy]) {
    const j = this.j, m = j.yo; for (const p of j.puertasN?.de(c) || []) { if (p.quitada) continue; const q = j.puertasN.pie(p), ax = q.hx - x, ay = (q.hy - y) * 1.6, l = Math.hypot(ax, ay) || 1, al = q.lado ? Math.abs(y - q.gy || y - q.y) : Math.abs(x - q.gx); if (l > 74 || al > 36 || (ax * dx + ay * dy) / l < 0.72) continue; if (q.lado ? q.lado * dx < 0.6 : p.pared !== "obj" && dy > -0.6) continue; j._dondeVa(m); this.d = null; m.orden++; j._caminarAPuerta(m, p); j._mandarYo({ accion: "", mueble: "" }); m._cruzando = true; setTimeout(() => { if (m._cruzando && !m.n.classList.contains("camina") && !m.n.classList.contains("entra")) m._cruzando = false; }, 2600); return true; }
    if (c === "jardin" && dy > 0.6 && Math.abs(x - inicioDe("jardin") - PORTON.x) < PORTON.medio && y > PORTON.y - 42) { j._dondeVa(m); this.d = null; this.para(); j.afuera.ir(); return true; } return false;
  }
  _frena(choca) {
    const j = this.j, m = j.yo; this.par = false; if (!this.d) return; const d = this.d; this.d = null; j._dondeVa(m); const c = enCuarto(m.gx).c, l = choca ? 0 : d.corre ? 26 : 16, gx = m.gx + d.dx * l, gy = m.y + (d.dy * l) / 1.6, ok = l && this._libre(c, gx, gy); m.meta = { gx: ok ? gx : m.gx, y: ok ? gy : m.y }; j._caminar(m, m.meta.gx, m.meta.y, null, false, true, { corre: d.corre, pasos: 0, arranco: true }, true); j._mandarYo({ accion: "", mueble: "" });
  }
}
