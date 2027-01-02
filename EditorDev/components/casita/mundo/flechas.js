/**
 * (Fase 135) LAS FLECHAS PARA MANEJAR. Dos cruces de botones semitransparentes, dibujadas en pixel art:
 *   · Izquierda y derecha, para el pulgar izquierdo. Arriba (acelera) y abajo (frena y luego da reversa), para el derecho.
 *   · Se dejan apretadas, se combinan con todos los dedos que quieras, y sin despegar el dedo se puede resbalar de una a la otra.
 *   · Alrededor de cada flecha hay un margen que también cuenta: no hace falta atinarle al centro.
 *   · Si se maneja con teclado, control o ratón, también se encienden: siempre se ve qué se está pisando.
 */
import { el } from "./mando.js";

const L = 26;
/** La flecha, en 13 × 13, apuntando hacia arriba. */
const FL = ["......#......", ".....###.....", "....#####....", "...#######...", "..#########..", ".###########.", "....#####....", "....#####....", "....#####....", "....#####....", "....#####....", ".............", "............."];
const gira = (i, j, k) => (k === "gas" ? [i, j] : k === "freno" ? [i, 12 - j] : k === "iz" ? [j, i] : [j, 12 - i]);
const TINTA = { iz: ["#fff6ea", "#ffd9c2"], de: ["#fff6ea", "#ffd9c2"], gas: ["#c9f5d2", "#7fd99a"], freno: ["#ffd3c9", "#ff8f7d"] };

/** Una tecla: la placa (canto oscuro, filo de luz arriba, sombra abajo) y su flecha con contorno y dos tonos. */
function pinta(cv, k, on) {
  const g = cv.getContext("2d"), b = on ? 1 : 0, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }; g.clearRect(0, 0, L, L + 2);
  const placa = (y, h, c) => { R(3, y, L - 6, h, c); R(2, y + 1, 1, h - 2, c); R(L - 3, y + 1, 1, h - 2, c); R(1, y + 2, 1, h - 4, c); R(L - 2, y + 2, 1, h - 4, c); };
  if (!on) { g.fillStyle = "rgba(42,26,44,.42)"; R(3, L, L - 6, 1, g.fillStyle); R(2, L - 1, L - 4, 1, g.fillStyle); }
  /* el contorno */ const O = on ? "rgba(74,36,60,.95)" : "rgba(58,36,56,.72)"; R(3, b, L - 6, 1, O); R(3, L - 2 + b, L - 6, 1, O); R(0, 3 + b, 1, L - 7, O); R(L - 1, 3 + b, 1, L - 7, O); for (const [x, y] of [[2, 1], [1, 2], [L - 3, 1], [L - 2, 2], [2, L - 3], [1, L - 4], [L - 3, L - 3], [L - 2, L - 4]]) R(x, y + b, 1, 1, O);
  placa(1 + b, L - 3, on ? "rgba(232,118,146,.70)" : "rgba(255,246,236,.26)"); R(3, 1 + b, L - 6, 1, on ? "rgba(255,205,214,.75)" : "rgba(255,255,255,.55)"); R(2, 2 + b, 1, 2, on ? "rgba(255,205,214,.6)" : "rgba(255,255,255,.4)"); R(3, L - 4 + b, L - 6, 1, on ? "rgba(140,46,84,.55)" : "rgba(58,36,56,.22)");
  const ve = (i, j) => { if (i < 0 || j < 0 || i > 12 || j > 12) return false; const [a, c] = gira(i, j, k); return FL[c]?.[a] === "#"; }, ox = 6 + (k === "iz" ? 1 : k === "de" ? 1 : 0.5) | 0, oy = (k === "freno" ? 6 : 5) + b; const [c1, c2] = TINTA[k];
  for (let j = -1; j < 14; j++) for (let i = -1; i < 14; i++) { if (ve(i, j)) R(ox + i, oy + j, 1, 1, !ve(i, j + 1) || !ve(i + 1, j) ? c2 : c1); else if (ve(i + 1, j) || ve(i - 1, j) || ve(i, j + 1) || ve(i, j - 1)) R(ox + i, oy + j, 1, 1, "rgba(58,32,54,.9)"); }
}

const NOMBRE = { iz: "Dar vuelta a la izquierda", de: "Dar vuelta a la derecha", gas: "Acelerar", freno: "Frenar y dar reversa" };

export class Flechas {
  constructor() {
    this.v = { iz: false, de: false, gas: false, freno: false }; this.luz = { ...this.v }; this.T = {}; this.P = new Map();
    const tecla = (k) => { const cv = el("canvas", [], { width: L, height: L + 2, "aria-hidden": "true" }), b = el("div.mu-fl", [cv], { role: "button", tabindex: "-1", "aria-label": NOMBRE[k], title: NOMBRE[k] }); pinta(cv, k, false); this.T[k] = { b, cv, on: false }; return b; };
    this.izq = this._cruz("h", ["iz", "de"], tecla); this.der = this._cruz("v", ["gas", "freno"], tecla);
    this._fuera = () => this.suelta(); window.addEventListener("blur", this._fuera); document.addEventListener("visibilitychange", this._fuera);
  }
  _cruz(eje, ks, tecla) {
    const c = el(`div.mu-cruz.${eje === "h" ? "de-lado" : "de-alto"}`, ks.map(tecla));
    const cual = (e) => { const r = c.getBoundingClientRect(), q = eje === "h" ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height; return ks[q < 0.5 ? 0 : 1]; };
    const pon = (e) => { const k = cual(e); if (this.P.get(e.pointerId) !== k) { this.P.set(e.pointerId, k); this._junta(); try { if (e.pointerType === "touch") navigator.vibrate?.(8); } catch (x) { /* nada */ } } };
    c.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (e.button > 0) return; try { c.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } pon(e); });
    c.addEventListener("pointermove", (e) => { if (this.P.has(e.pointerId)) { e.preventDefault(); pon(e); } }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) c.addEventListener(n, (e) => { if (this.P.delete(e.pointerId)) this._junta(); });
    c.addEventListener("contextmenu", (e) => e.preventDefault()); c.addEventListener("touchstart", (e) => e.cancelable && e.preventDefault(), { passive: false }); return c;
  }
  _junta() { for (const k in this.v) this.v[k] = false; for (const k of this.P.values()) this.v[k] = true; this.ve(); }
  /** Lo que viene de otro lado (teclado, control): se enciende igual. */
  ve(o) { if (o) this.luz = o; for (const k in this.T) { const t = this.T[k], on = !!(this.v[k] || this.luz[k]); if (on !== t.on) { t.on = on; pinta(t.cv, k, on); } } }
  suelta() { this.P.clear(); this._junta(); this.ve({ iz: false, de: false, gas: false, freno: false }); }
  soltar() { window.removeEventListener("blur", this._fuera); document.removeEventListener("visibilitychange", this._fuera); }
}
