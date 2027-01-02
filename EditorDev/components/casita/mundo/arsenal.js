/**
 * (Fase 135) EL CINTURÓN: todas las armas a la mano. Se abre con el botón del arma (o con X) y todo se pone en cámara lenta mientras escoges.
 * Cada casilla trae el arma dibujada, su nombre y sus tiros; con teclado, del 1 al 0.
 */
export class Arsenal {
  constructor(A, lista) {
    this.A = A; this.ab = false; const m = A.m, d = (this.n = document.createElement("div")); d.className = "mu-cinto"; d.hidden = true; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Tus armas"); const r = document.createElement("div"); r.className = "mu-cinto-r"; d.append(r); d.addEventListener("pointerdown", (e) => { e.stopPropagation(); if (e.target === d) this.cierra(); }); for (const k of ["pointerup", "touchstart", "touchmove", "wheel"]) d.addEventListener(k, (e) => e.stopPropagation(), { passive: true });
    this.B = lista.map((a, i) => { const b = document.createElement("button"), c = document.createElement("canvas"), t = document.createElement("b"), s = document.createElement("small"), q = document.createElement("i"); b.type = "button"; b.className = "mu-cinto-b"; c.width = 70; c.height = 26; t.textContent = a.n; q.textContent = (i + 1) % 10; q.setAttribute("aria-hidden", "true"); b.append(c, t, s, q); b.addEventListener("click", () => { A.pon(i); this.cierra(); }); r.append(b); return { b, c, s, a, i }; }); m.hud.append(d); this._dibuja();
  }
  _dibuja() { const ar = this.A.ar; for (const { c, a } of this.B) { const g = c.getContext("2d"), [, , w, h] = ar.J[a.k].p.cuerpo; ar.entera(g, a.k, Math.round((70 - w) / 2), Math.max(0, 25 - h)); } }
  alterna() { this.ab ? this.cierra() : this.abre(); }
  abre() { if (this.ab) return; this.ab = true; const A = this.A; A.gat = false; A.m.lento = 0.22; this.n.hidden = false; this.pinta(); A.m.suena("whoosh", A.m.yo.x, A.m.yo.y + 1, A.m.yo.z, { volumen: 0.25, tono: 0.7 }); }
  pinta() { const A = this.A; for (const { b, s, a, i } of this.B) { const v = A.inv[a.k], on = i === A.sel; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); s.textContent = a.cab ? (v ? `${v.c} · ${v.r}` : "0") : a.s || ""; b.classList.toggle("vacia", !!a.cab && !(v?.c + v?.r)); b.setAttribute("aria-label", a.cab ? `${a.n}, ${v?.c || 0} en el arma y ${v?.r || 0} guardados` : a.n); } }
  cierra() { if (!this.ab) return; this.ab = false; this.n.hidden = true; this.A.m.lento = 0; }
  soltar() { this.cierra(); this.n.remove(); }
}
