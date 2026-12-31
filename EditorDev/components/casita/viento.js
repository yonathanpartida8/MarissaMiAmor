/**
 * EL VIENTO (Fase 65; de verdad en la Fase 129): un solo viento para todo lo de afuera, que se ve llegar.
 *
 *   · Es un CAMPO: no sopla igual en todos lados. Hay una brisita que ondula por todo el jardín y ráfagas que entran por la
 *     izquierda y lo cruzan; se ven pasar por el pasto, llegan a un árbol y luego al siguiente. Cuándo sale cada una, qué
 *     tan fuerte y qué tan ancha es sale de la hora: los dos teléfonos sienten casi el mismo viento sin mandarse nada.
 *   · Con sol, brisa y una que otra ráfaga; con lluvia, más; con tormenta, fuerte y seguido.
 *   · Mueve el pasto (pasto.js), las copas hoja por hoja (copas.js), las hojas sueltas, las semillas y el humo (hojas.js),
 *     las olitas del agua (agua.js), lo colgado y las telas (aire.js), y el pelo y la ropa de los monitos.
 *   · Si tu monito (o tu amorcito) pasa detrás de un árbol, la copa se hace transparente para que se vean.
 *   · Un solo ciclo, sólo afuera y sólo lo que se ve; mide cuánto tarda y, si el teléfono va lento, baja sus cuadros. Con
 *     «menos movimiento» o con los gráficos al mínimo todo se dibuja, pero quieto.
 */
import { cuarto, inicioDe, enCuarto } from "./cuartos.js";
import { MAPA, MEDIDAS, T, tipoEn, rioY, hash } from "./exterior.js";
import { nivel } from "./graficos.js";

/** Cada clima: brisa, qué tan seguido hay ráfaga, y de cuánto a cuánto pega. */
const CLIMA = { sol: [0.2, 0.82, 0.36, 0.78], lluvia: [0.38, 0.86, 0.48, 0.88], tormenta: [0.64, 0.95, 0.62, 1.05], extra: [0.82, 1, 0.82, 1.25] };
const CADA = 6.5;
const sinMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Las ráfagas que andan cruzando en el segundo t: dónde va su frente, qué tan larga es y con qué fuerza. */
export function rafagas(t, clima = "sol") {
  const [, prob, a, b] = CLIMA[clima] || CLIMA.sol, l = [], K = Math.floor(t / CADA);
  for (let k = K - 2; k <= K; k++) {
    if (hash(k, 7, 311) > prob) continue;
    const s = t - (k + hash(k, 8, 311) * 0.7) * CADA; if (s < 0) continue;
    const v = 300 + hash(k, 9, 311) * 210, largo = 620 + hash(k, 10, 311) * 760, p = -160 + v * s; if (p - largo > MAPA.w) continue;
    l.push({ p, largo, f: a + (b - a) * hash(k, 11, 311), k, v });
  }
  return l;
}
/** El viento en un punto (0 = nada; 1 = fuerte), con la brisa y las ráfagas de ese momento. */
export function vientoEn(x, y, t, brisa, rs) {
  let f = brisa * (0.66 + 0.34 * Math.sin(x * 0.0061 - t * 0.85 + Math.sin(y * 0.008 + t * 0.21) * 1.7));
  for (const g of rs) {
    const u = (g.p - x - 52 * Math.sin(y * 0.0105 + g.k)) / g.largo; if (u <= 0 || u >= 1) continue;
    const e = u < 0.17 ? u / 0.17 : (1 - u) / 0.83; f += g.f * e * e * (3 - 2 * e) * (0.84 + 0.16 * Math.sin(x * 0.022 - t * 4.2 + y * 0.013));
  }
  return f;
}
/** Qué tan fuerte sopla en el segundo t (0 a 1), a media casita. */
export function fuerzaViento(t, clima = "sol") { return Math.min(1, vientoEn(1200, 800, t, (CLIMA[clima] || CLIMA.sol)[0], rafagas(t, clima))); }

export class Viento {
  constructor(j) { this.j = j; this.f = 0; this.raf = 0; this._ultimo = 0; this._n = 0; this.activo = false; this.t = 0; this.brisa = 0; this.rs = []; this.costo = 0; this.cada = 45; this._antes = new Map(); }
  /** El viento en (x, y) del cuarto que se ve. */
  en(x, y) { return vientoEn(x, y, this.t, this.brisa, this.rs); }
  prender() {
    if (this.raf || this.j.afuera?.ab) return;   // (Fase 77: ya anda; Fase 131: afuera, la casita descansa)
    const paso = (ms) => { this.raf = 0; let sigue = true; try { sigue = this._cuadro(ms); } catch (e) { if (!this._fallo) { this._fallo = true; console.error("[viento]", e); } } if (sigue) this.raf = requestAnimationFrame(paso); };   // (un detallito que falle no detiene el viento)
    this.raf = requestAnimationFrame(paso);
  }
  apagar() { cancelAnimationFrame(this.raf); this.raf = 0; clearTimeout(this._tQ); this._quieto(); }
  /** Todo de vuelta a su lugar (al salir, o con «menos movimiento»). */
  _quieto() {
    if (!this.activo) return;
    this.activo = false; this.f = 0; this._son?.parar(); this._son = null; for (const m of [this.j.yo, this.j.suyo]) if (m) m._aire = 0, m._piso = "";
    this.j.raiz?.classList.remove("viento-js");
    for (const { n } of this.j.patio?.esc.values() || []) n.classList.remove("tapa");
    this.j.aire?.quieto(); this.j.patio?.hojas?.vacia(); this.j.patio?.bichos?.quieta();
  }
  /** Lo que se ve del cuarto (en su mundo), con un poquito de más. */
  _vista(c, m = 0) {
    const v = this.j.vistaN, k = this.j.k, arriba = cuarto(c)?.mapa ? MAPA.arriba : 0;
    return { L: v.scrollLeft / k - m, R: (v.scrollLeft + v.clientWidth) / k + m, T: v.scrollTop / k - arriba - m, B: (v.scrollTop + v.clientHeight) / k - arriba + m };
  }
  /** Quién anda por el jardín ahorita: dónde está de verdad, a qué velocidad va y qué tan ancho pisa. */
  gente(c, x0, dt) {
    const j = this.j, l = [], pon = (id, gx, y, r, z, peso = 1, m = null) => {
      const x = gx - x0, a = this._antes.get(id), vx = a && dt > 0 ? (x - a.x) / dt : 0, vy = a && dt > 0 ? (y - a.y) / dt : 0;
      this._antes.set(id, { x, y }); l.push({ id, x, y, r, z, peso, m, vx: Math.abs(vx) > 900 ? 0 : vx, vy: Math.abs(vy) > 900 ? 0 : vy });
    };
    for (const m of [j.yo, j.suyo]) {
      if (!m || m.n.hidden || (m === j.suyo && j.solo)) continue;
      const q = j.luz2d?._donde(m) || { gx: m.gx, y: m.y }; if (enCuarto(q.gx).c !== c || m.n.classList.contains("cargado")) continue;
      if (m.mueble && !m.n.classList.contains("camina")) continue;
      // Lo que le toca del viento (para su pelo y su ropa: animador.js) y qué pisa (para sus pasos).
      const w = this.en(q.gx - x0, q.y), an = m.n.classList.contains("camina"); m._aire = Math.max(0, Math.min(3, Math.round(w * 2.7 - 0.35 + (an ? 0 : Math.sin(this.t * 4.6 + q.gx * 0.01) * Math.min(0.7, w))))); if (cuarto(c).mapa) m._piso = tipoEn(q.gx - x0, q.y) === T.PASTO ? "pasto" : "";
      pon(m.quien, q.gx, q.y, 24, parseInt(m.n.style.zIndex, 10) || Math.round(q.y) + 2, 1, m);
    }
    for (const r of j.objs.values()) {
      if (r.o.c !== c) continue;
      const p = r.d.k === "gatito" ? r._gatoPos : r.d.k === "vecina" ? r._vecinaPos : null;
      if (p) { pon(r.o.id, p[0], p[1], r.d.k === "gatito" ? 17 : 22, Math.round(p[1]) + 1, r.d.k === "gatito" ? 0.7 : 1); continue; }
      if (r._vuelo || /pelota|balon/.test(r.d.k)) { const q = j.fisica?.donde(r) || { x: r.gx, y: r.o.y }; if (!(q.z > 26)) pon(r.o.id, q.x, q.y, Math.max(14, r.d.w * 0.4), Math.round(q.y) + 1, 0.8); }
    }
    return l;
  }
  /** Un cuadro. Regresa false cuando ya no hay que seguir (adentro, con la pestaña escondida o sin movimiento): el bucle
   *  se detiene y se vuelve a prender al salir al patio (Fase 77: antes daba vueltas siempre, también adentro). */
  _cuadro(ms) {
    const j = this.j;
    if (!j.vivo || !j.raiz) return false;
    if (ms - this._ultimo < this.cada - 6) return true;
    if (document.hidden) return false;
    this._ultimo = ms;
    const c = j.vistaCuarto, cu = c && cuarto(c);
    if (!cu?.afuera) { this._quieto(); return false; }
    // (Fase 79: acomodando tampoco: los árboles se quedan quietos mientras pones y arrastras cosas.)
    const para = sinMov() || nivel(j.gfx) < 1 || j.editando;
    if (para) { this._quieto(); this._foto(c, cu); clearTimeout(this._tQ); this._tQ = setTimeout(() => { if (j.vivo && !this.raf) this.prender(); }, 260); return false; }
    if (!this.activo) { this.activo = true; j.raiz.classList.add("viento-js"); this._antes.clear(); this._tAnt = 0; }
    const i0 = performance.now(), t = Date.now() / 1000, clima = j.climaActual?.() || "sol", cuadro = ++this._n;
    this.t = t; this.brisa = (CLIMA[clima] || CLIMA.sol)[0]; this.rs = rafagas(t, clima);
    const dt = this._tAnt ? Math.min(0.25, Math.max(0, t - this._tAnt)) : 0; this._tAnt = t;
    const x0 = inicioDe(c), V = this._vista(c), f = (this.f = Math.min(1.3, this.en((V.L + V.R) / 2, (V.T + V.B) / 2)));
    if (cu.mapa && j.patio) this._patio(c, x0, V, t, dt, f, cuadro);
    else for (const m of [j.yo, j.suyo]) if (m) m._piso = "";
    if (!cu.mapa && cuadro % 2 === 0) this.gente(c, x0, dt);
    j.aire?.cuadro(c, x0, V, t, dt, this);
    if (cuadro % 6 === 0) this._suena(cu, V, f);
    // Lo que tardó: si se lleva más de la cuarta parte de su tiempo, va más despacio (de 22 hasta 9 cuadros por segundo).
    this.costo += ((performance.now() - i0) - this.costo) * 0.08; this.cada = Math.max(nivel(j.gfx) >= 3 ? 38 : 45, Math.min(110, this.costo * 4.2));
    return true;
  }
  _haz(f) { try { f(); } catch (e) { if (!this._fallo) { this._fallo = true; console.error("[viento]", e); } } }
  /** El viento y el agua se oyen según lo que tienes en la pantalla. */
  _suena(cu, V, f) {
    const j = this.j; if (!j.son?.aire) return; if (!this._son || (this._son.mudo && this._n % 60 === 0)) this._son = j.son.aire();
    const x = (V.L + V.R) / 2, y = (V.T + V.B) / 2, cerca = (d, r) => Math.max(0, 1 - d / r); let agua = 0;
    if (cu.mapa) { const r = x < 2280 ? Math.abs(y - rioY(x)) : 1e9; agua = Math.max(cerca(r, 420), cerca(Math.hypot(x - 1200, y - 960), 380) * 0.8); }
    this._son.nivel(Math.min(1, f), cu.mapa ? 1 : 0.55, agua * agua);
  }
  /** El patio grande: pasto, copas, hojas sueltas y agua. */
  _patio(c, x0, V, t, dt, f, cuadro) {
    const j = this.j, p = j.patio, gente = this.gente(c, x0, dt);
    // (Cada parte por su lado: si una falla, el resto del jardín sigue vivo.)
    this._haz(() => p.hojas?.cuadro(V, t, dt, this, gente));
    this._haz(() => p.pasto?.cuadro(V, dt, t, this, gente, p.hojas?.listo ? (b, v) => p.hojas.piso(b, v) : null));
    this._haz(() => this._frentes(c, x0, V, gente, cuadro));
    this._haz(() => p.copas?.cuadro(V, t, dt, this, cuadro));
    this._haz(() => p.bichos?.cuadro(V, t, dt, this, gente));
    // Detrás de la copa no se pierde nadie: se hace transparente. (Fase 127: tampoco la pelota ni lo que vaya volando.)
    if (cuadro % 5 === 0) {
      const monos = gente.map((g) => [g.x, g.y]); for (const m of [j.yo, j.suyo]) if (m && !m.n.hidden && m.mueble && enCuarto(m.gx).c === c) monos.push([m.gx - x0, m.prof ?? m.y]);
      for (const { e, n } of p.esc.values()) { if (!MEDIDAS[e.k].hojas && e.k !== "porton") continue; const m = MEDIDAS[e.k], tapa = monos.some(([x, y]) => y < e.y - 2 && y > e.y - m.h * 0.92 && Math.abs(x - e.x) < m.w * 0.4); if (n.classList.contains("tapa") !== tapa) n.classList.toggle("tapa", tapa); }
    }
    // El agua (más despacito: ~12 cuadros por segundo).
    if (cuadro % 2 === 0) p.agua?.cuadro(t, Math.min(1, f));
  }
  /** El pasto que queda delante de cada quien, de los troncos y de los muebles. */
  _frentes(c, x0, V, gente, cuadro) {
    const j = this.j, p = j.patio, pa = p.pasto; if (!pa?.listo) return;
    const vivos = new Set(); for (const g of gente) { pa.frente(g.id, g.x, g.y, g.r * 2 + 8, g.z); vivos.add(g.id); }
    const ve = (x, y, w) => x + w > V.L && x - w < V.R && y > V.T - 20 && y - 70 < V.B; let q = 0;
    for (const { e } of p.esc.values()) { const m = MEDIDAS[e.k]; if (e.k === "fuente" || !ve(e.x, e.y, m.hw + 20)) continue; vivos.add(e.id); if (q++ % 4 === cuadro % 4 || !pa.frentes.has(e.id)) pa.frente(e.id, e.x, e.y - 3, m.hw * 2 + 12, Math.round(e.y) + 1); }
    for (const r of j.objs.values()) {
      if (r.o.c !== c || r.d.capa !== "piso" || r._gatoPos || r._vecinaPos || r._vuelo || r.o.id === j.arrastrandoId || !ve(r.o.x, r.o.y, r.d.w / 2)) continue;
      vivos.add(r.o.id); if (q++ % 4 === cuadro % 4 || !pa.frentes.has(r.o.id)) pa.frente(r.o.id, r.o.x, r.o.y - 3, Math.min(420, r.d.w * 0.86), (parseInt(r.n.style.zIndex, 10) || Math.round(r.o.y)) + 3);
    }
    if (cuadro % 12 === 0) pa.recoge(vivos);
  }
  /** Sin movimiento: se dibuja lo mismo, pero quieto (y sólo si la vista se movió o algo cambió de lugar). */
  _foto(c, cu) {
    const j = this.j, p = j.patio; if (!cu.mapa || !p) return;
    const V = this._vista(c), clave = `${V.L | 0}|${V.T | 0}|${V.R | 0}|${V.B | 0}|${j.gfx}|${!!p.pasto?.listo}|${j.editando ? 1 : 0}`; if (clave === this._claveFoto && p.pasto?.listo && !p.pasto.v?.nuevo) return; this._claveFoto = clave;
    p.pasto?.cuadro(V, 0, 0, null, []); p.copas?.quietas(V);
    if (p.pasto?.listo && !j.editando) { this._antes.clear(); this._frentes(c, inicioDe(c), V, [], 0); } else p.pasto?.recoge(new Set());
  }
}
