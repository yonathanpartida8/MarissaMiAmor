/**
 * (Fase 131) LOS CONTROLES DEL MUNDO. Teléfono: con el pulgar izquierdo caminas (al empujar hasta el fondo corres), con el derecho
 * volteas la cámara, con dos dedos la acercas; botones de brincar y de «hacer». Compu: WASD o flechas, Mayús corre, espacio brinca,
 * E hace, el ratón voltea y la rueda acerca. También control de juego. Un toquecito en el piso: camina hasta ahí.
 */
import { lim } from "./base.js";
const el = (c, h = [], a = {}) => { const [t, ...cl] = c.split("."), e = document.createElement(t || "div"); if (cl.length) e.className = cl.join(" "); for (const k in a) k === "on" ? Object.entries(a.on).forEach(([ev, f]) => e.addEventListener(ev, f)) : k in e && k !== "list" ? (e[k] = a[k]) : e.setAttribute(k, a[k]); for (const q of [].concat(h)) if (q != null) e.append(q); return e; };
export { el };
const svg = (d) => { const s = document.createElement("i"); s.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`; return s; };
export const ICONOS = { brinca: '<path d="M12 19V6M6.5 11.5 12 6l5.500 5.500"/>', hace: '<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11M11 10V5a1.500 1.500 0 0 1 3 0v6M14 10.500V6.500a1.500 1.500 0 0 1 3 0V14a6 6 0 0 1-6 6c-2.600 0-3.800-1.200-5-3.200L4 13.400c-.7-1.300 1-2.400 2-1.300L8 14"/>', libro: '<path d="M5 4.500h11a2.500 2.500 0 0 1 2.500 2.500v12.500H7.500A2.500 2.500 0 0 1 5 17zM5 17a2.500 2.500 0 0 1 2.500-2.500h11M9 8.500h5.500"/>', gesto: '<path d="M7 12.500 5.800 8.300a1.400 1.400 0 0 1 2.700-.8l1.200 3.700L8.900 5a1.400 1.400 0 0 1 2.700-.5l1 5.700.3-4.500a1.400 1.400 0 0 1 2.800.2v7.600l1.500-1.600c1.200-1 2.600.3 1.900 1.600l-3 4.700a5.500 5.500 0 0 1-9.700-1.500z"/>', habla: '<path d="M4.500 6.500a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H11l-4.500 4v-4a2 2 0 0 1-2-2z"/>', foto: '<path d="M4 8.500a2 2 0 0 1 2-2h2l1.300-2h5.400l1.300 2h2a2 2 0 0 1 2 2v8.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.500" r="3.500"/>', luz: '<path d="M12 3c3 3.500 4 5.200 4 7a4 4 0 0 1-8 0c0-1.200.6-2.300 1.500-3.300C10 8 11 8.500 11.500 8.500 12.500 7 12.300 5 12 3zM10 15h4l-1 6h-2z"/>', casa: '<path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10.500 19v-5h3v5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', sienta: '<path d="M7 4v9h9l1.500 7M7 13l-1 7M7 9h6"/>' };
export const boton = (k, txt, f, cl = "") => el("button.mu-b" + (cl ? "." + cl : ""), [svg(ICONOS[k] || ICONOS.hace), txt ? el("span", txt) : null], { type: "button", title: txt || k, "aria-label": txt || k, on: { click: (e) => { e.stopPropagation(); f(e); } } });

export class Mando {
  constructor(raiz, lienzo) {
    this.raiz = raiz; this.lz = lienzo; this.t = new Set(); this.palo = null; this.dedos = new Map(); this.cx = 0; this.cy = 0; this.zoom = 0; this.brinca = false; this.hace = false; this.toque = null; this.tactil = matchMedia?.("(pointer: coarse)")?.matches || "ontouchstart" in window; this.vivo = true; this._q = [];
    this.base = el("div.mu-palo", el("b")); this.base.hidden = true; raiz.append(this.base); this.pista = null; if (this.tactil) { this.pista = el("div.mu-palo.mu-palo-pista", el("b")); raiz.append(this.pista); }
    const on = (o, e, f, op) => { o.addEventListener(e, f, op); this._q.push(() => o.removeEventListener(e, f, op)); };
    on(lienzo, "pointerdown", (e) => this._baja(e)); on(lienzo, "pointermove", (e) => this._mueve(e)); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) on(lienzo, n, (e) => this._sube(e)); on(lienzo, "contextmenu", (e) => e.preventDefault());
    on(lienzo, "wheel", (e) => { e.preventDefault(); this.zoom += lim(e.deltaY / 100, -3, 3); }, { passive: false });
    const escribe = () => { const a = document.activeElement; return a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA"); };
    on(window, "keydown", (e) => { if (!this.vivo || escribe() || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) e.preventDefault(); if (e.repeat) return; this.t.add(k); if (k === " ") this.brinca = true; if (k === "e" || k === "Enter") this.hace = true; this.tecla?.(k); });
    on(window, "keyup", (e) => { this.t.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (e.key === "Shift") this.t.delete("Shift"); }); on(window, "blur", () => { this.t.clear(); this._suelta(); });
  }
  _suelta() { this.dedos.clear(); this.palo = null; this.base.hidden = true; if (this.pista) this.pista.hidden = false; }
  _baja(e) {
    if (!this.vivo) return; try { this.lz.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } const r = this.lz.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, tac = e.pointerType !== "mouse", d = { id: e.pointerId, x, y, x0: x, y0: y, t: performance.now(), m: 0, tac };
    if (tac && !this.palo && x < r.width * 0.45 && y > r.height * 0.3) { d.palo = true; this.palo = d; const R = this.base; R.hidden = false; R.style.transform = `translate(${x}px,${y}px)`; R.firstChild.style.transform = "translate(-50%,-50%)"; if (this.pista) this.pista.hidden = true; } this.dedos.set(e.pointerId, d); this.usa = true;
  }
  _mueve(e) {
    const d = this.dedos.get(e.pointerId); if (!d) return; const r = this.lz.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dx = x - d.x, dy = y - d.y; d.m += Math.abs(dx) + Math.abs(dy); d.x = x; d.y = y;
    if (d.palo) { const R = 52, ax = x - d.x0, ay = y - d.y0, l = Math.hypot(ax, ay); if (l > R * 1.7) { d.x0 += ax * (1 - (R * 1.7) / l); d.y0 += ay * (1 - (R * 1.7) / l); this.base.style.transform = `translate(${d.x0}px,${d.y0}px)`; } const k = Math.min(1, R / (l || 1)); this.base.firstChild.style.transform = `translate(calc(-50% + ${ax * k}px),calc(-50% + ${ay * k}px))`; return; }
    const o = [...this.dedos.values()].filter((q) => !q.palo); if (o.length === 2) { const [a, b] = o, l = Math.hypot(a.x - b.x, a.y - b.y); if (this._pel) this.zoom += (this._pel - l) / 40; this._pel = l; return; } this._pel = 0; const k = d.tac ? 0.0062 : 0.0046; this.cx += dx * k; this.cy += dy * k; this.ultCam = performance.now();
  }
  _sube(e) { const d = this.dedos.get(e.pointerId); if (!d) return; this.dedos.delete(e.pointerId); this._pel = 0; if (d === this.palo) { this.palo = null; this.base.hidden = true; if (this.pista) this.pista.hidden = false; } if (e.type === "pointerup" && d.m < 9 && performance.now() - d.t < 320) this.toque = { x: d.x, y: d.y }; }
  /** Lo que se pide este cuadro: x, y (−1..1, y = adelante), corre, brinca, hace, cx, cy (cámara), zoom, toque. */
  leer(dt) {
    const T = this.t; let x = 0, y = 0, corre = T.has("Shift"); if (T.has("a") || T.has("ArrowLeft")) x--; if (T.has("d") || T.has("ArrowRight")) x++; if (T.has("w") || T.has("ArrowUp")) y++; if (T.has("s") || T.has("ArrowDown")) y--; let f = x || y ? 1 : 0;
    if (this.palo) { const ax = (this.palo.x - this.palo.x0) / 52, ay = (this.palo.y - this.palo.y0) / 52, l = Math.hypot(ax, ay); if (l > 0.16) { x = ax / l; y = -ay / l; f = Math.min(1, (l - 0.1) / 0.8); corre = l > 1.05; } }
    let cx = this.cx, cy = this.cy, zoom = this.zoom, brinca = this.brinca, hace = this.hace; const gp = navigator.getGamepads?.()[0]; if (gp?.connected && gp.axes.length > 3) { const z = (v) => (Math.abs(v) < 0.17 ? 0 : v), gx = z(gp.axes[0]), gy = z(gp.axes[1]); if (gx || gy) { const l = Math.hypot(gx, gy); x = gx / l; y = -gy / l; f = Math.min(1, l); corre = gp.buttons[7]?.pressed || gp.buttons[10]?.pressed || corre; } if (z(gp.axes[2]) || z(gp.axes[3])) { cx += z(gp.axes[2]) * 2.6 * dt; cy += z(gp.axes[3]) * 1.9 * dt; this.ultCam = performance.now(); } const A = gp.buttons[0]?.pressed, X = gp.buttons[2]?.pressed; if (A && !this._ga) brinca = true; if (X && !this._gx) hace = true; this._ga = A; this._gx = X; }
    if (T.has("q")) { cx -= 1.9 * dt; } if (T.has("r")) { cx += 1.9 * dt; } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    const r = { x: x * f, y: y * f, f, corre, brinca, hace, cx, cy, zoom, toque: this.toque }; this.cx = this.cy = this.zoom = 0; this.brinca = this.hace = false; this.toque = null; if (f > 0.1 && this.pista && !this._visto) { this._visto = true; this.pista.classList.add("ya"); } return r;
  }
  pausa(v) { this.vivo = !v; if (v) { this.t.clear(); this._suelta(); } }
  soltar() { this._q.forEach((f) => f()); this.base.remove(); this.pista?.remove(); }
}
