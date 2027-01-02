/**
 * (Fase 132) EL UMBRAL: al cruzar el portón no hay corte. La cámara de siempre mide igual que el patio, así que su jardín de verdad (con
 * sus plantas, sus cosas y su clima) se queda a la vista detrás del mundo, alineado al punto, y tu monito nada más sigue caminando.
 *   · Lo que está del portón para afuera lo dibuja el mundo; del portón para adentro, la casita (la pantalla del mundo ahí es transparente).
 *   · Si te alejas, el jardín se duerme y no gasta. Por arriba o por atrás de la casa se ve la casa de tres dimensiones.
 */
import { lim, hacia, esPixel } from "./base.js";
import { PATIO, K } from "./siempre.js";

/** La orilla de abajo del mapa del jardín, en metros del mundo; y la mitad de su ancho. */
export const ORILLA = 26.4, MEDIO = 15, X0 = 1200, Y0 = 452;
export const aMundo = (x, y) => [(x - X0) / 80, (y - Y0) / 45], aPatio = (x, z) => [x * 80 + X0, z * 45 + Y0];

export class Umbral {
  /** p: { vista (la ventanita del jardín que se desliza), todo (la escena completa, que se corre), k(), offY(), listo(), cerca(on) } */
  constructor(m, p) { this.m = m; this.p = p; this.k = 0; this.on = false; this.hacia = null; }
  get S() { return PATIO * this.p.k(); }
  get alto() { return (this._al ??= this.m.T.alto(0, ORILLA)); }
  /** El deslizado del jardín que corresponde a esta cámara (y al revés). */
  desliza() { const s = this.m.sie, k = this.p.k(), S = this.S; return [X0 * k - s.w / 2 + S * s.f.x, this.p.offY() + Y0 * k - s.hh / 2 + (this.alto - s.fv) * S]; }
  mira(sl, st) { const s = this.m.sie, k = this.p.k(), S = this.S; return [(sl + s.w / 2 - X0 * k) / S, this.alto + (this.p.offY() + Y0 * k - s.hh / 2 - st) / S]; }
  /** ¿Se alcanza a ver el jardín, y sin que se asome el cielo pintado que tiene arriba? */
  _toca() {
    const m = this.m, s = m.sie; if (!m.fijo || !esPixel() || m.dentroDe || m.prof > 0.3 || s.zp < 0.995 || Math.abs(s.k - 1) > 0.004) return false; const S = this.S, hz = s.hh / 2 / (S * K), zc = (this.alto - s.fv) / K, f = this.on ? 0.6 : 0;
    return Math.abs(s.f.x) < MEDIO + s.w / 2 / S + 0.5 && zc - hz < ORILLA + 3 && zc - hz > 0.2 - f;
  }
  paso(dt) {
    const m = this.m, t = this.p.listo() && this._toca(); this.on = t; this.k = this.ya ? 1 : hacia(this.k, t ? 1.02 : -0.02, 9, dt); if (this.k > 1) this.k = 1; if (this.k < 0) this.k = 0; const ve = t || this.k > 0; if (ve !== this.ve) { this.ve = ve; this.p.cerca(ve); m.raiz.classList.toggle("jardin", ve); if (!ve) this._limpia(); }
    for (const b of m.barda || []) b.on = ve && t; if (ve) this._alinea(); this._mascara();
  }
  /** Que el jardín quede justo donde el mundo dice: se desliza lo que se puede y lo demás se corre. */
  _alinea() {
    const v = this.p.vista, s = this.m.sie, [sl, st] = this.desliza(), a = lim(Math.round(sl), 0, Math.max(0, v.scrollWidth - v.clientWidth)), b = lim(Math.round(st), 0, Math.max(0, v.scrollHeight - v.clientHeight)); if (v.scrollLeft !== a) v.scrollLeft = a; if (v.scrollTop !== b) v.scrollTop = b;
    let x = v.scrollLeft - sl, y = v.scrollTop - st; const Z = s.z; if (Z !== 1) { const [zx, zy] = s.zc, cx = s.w / 2 + zx, cy = s.hh / 2 + zy; x = cx + (x - cx) * Z; y = cy + (y - cy) * Z; } const tr = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)${Z !== 1 ? ` scale(${Z.toFixed(4)})` : ""}`; if (tr !== this._tr) { this._tr = tr; const e = this.p.todo.style; e.transformOrigin = "0 0"; e.transform = tr; }
  }
  _limpia() { this._tr = ""; const e = this.p.todo.style; e.transform = e.transformOrigin = ""; }
  _mascara() { const s = this.m.sie, c = s.cam, M = this.m.px.un, q = c.q; if (!(this.k > 0)) { M.uMas.value.w = 0; return; } const SI = Math.sin(Math.atan(K)), CO = Math.cos(Math.atan(K)); M.uMas.value.set((-MEDIO - c.position.x) / q + c.w / 2, (MEDIO - c.position.x) / q + c.w / 2, -K * q * CO, this.k); /* (Fase 135) Un cuadrito antes de la orilla: así no queda una rayita clara entre el jardín y el mundo. */ M.uMasA.value = -c.near - (ORILLA - 0.085 - c.position.z) / CO + K * (c.h / 2) * q * CO; }
  /** Te pasas al mundo: la cámara empieza exactamente donde estaba la del jardín. */
  empieza(sl, st) { const s = this.m.sie, [x, v] = this.mira(sl, st); s.desde(x, v); this.k = 1; this.m._camara(0.0001, { cx: 0, cy: 0, zoom: 0 }); this.paso(0); }
  /** Regresas: la cámara va a donde la tendría el jardín; al llegar, avisa. */
  acaba(sl, st) { const [x, v] = this.mira(sl, st); this.m.sie.libre = false; this.m.sie.meta = [x, v]; return new Promise((r) => { const t0 = performance.now(), ve = () => { const s = this.m.sie; if (!this.m.vivo || performance.now() - t0 > 2200 || (Math.abs(s.f.x - x) < 0.01 && Math.abs(s.fv - v) < 0.01)) { s.meta = null; r(); } else requestAnimationFrame(ve); }; ve(); }); }
  suelta() { this.k = 0; this.on = this.ya = false; for (const b of this.m.barda || []) b.on = false; if (this.ve) { this.ve = false; this.p.cerca(false); this.m.raiz.classList.remove("jardin"); } this._limpia(); this.m.px.un.uMas.value.w = 0; }
}
