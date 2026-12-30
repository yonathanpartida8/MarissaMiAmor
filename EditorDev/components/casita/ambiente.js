/**
 * (Fase 130) EL AMBIENTE: lo que se oye cuando nadie hace nada. Son grabaciones reales que se encadenan sin costura (nunca se
 * oye dónde vuelven a empezar) y suben o bajan solas según dónde estás, la hora y el clima:
 *   · en la terraza, la ciudad a lo lejos; en el jardín, el barrio con sus pajaritos, o los grillos de noche;
 *   · adentro, lo de afuera llega tapadito, como a través de la ventana; la lluvia golpea el vidrio;
 *   · con tormenta, el viento sopla más fuerte; la chimenea y la fogata truenan bajito del lado donde están.
 * De vez en cuando pasa algo: un carro que cruza de un lado al otro, un perrito lejos, la campana de la iglesia, un avión muy
 * alto, un tren en la noche o un búho. Nunca dos seguidos ni a cada rato: el silencio también es parte.
 */
import { cuarto, enCuarto, inicioDe } from "./cuartos.js";
import { ESCENARIO, MAPA } from "./exterior.js";
import { sinMovimiento as reducido } from "../transiciones.js";

const LAZOS = ["ciudad", "ciudad-noche", "barrio", "noche", "lluvia", "lluvia-ventana", "ventarron", "fogata", "fuente"];
const azar = (a, b) => a + Math.random() * (b - a), FUERZA = { lluvia: 1, tormenta: 1.3, extra: 1.6 };

export class Ambiente {
  constructor(j) { this.j = j; this.b = {}; this.sig = performance.now() + azar(9000, 18000); this.ult = ""; this.id = setInterval(() => this.tic(), 900); }
  apagar() { clearInterval(this.id); for (const b of Object.values(this.b)) b.parar(0.4); this.b = {}; }

  /** Cuánto de cada cosa ahora mismo: [volumen, qué tan claro se oye (1 = ahí mismo, 0 = detrás de todo), lado]. */
  mezcla() {
    const j = this.j, k = j.vistaCuarto || j.cuartoActual, c = cuarto(k), cl = j.climaActual(), F = FUERZA[cl] || 0, seco = F ? 0.25 : 1, n = j.esNoche(), M = {};
    const t = c.terraza, jar = c.mapa, va = (a, v, luz, pan = 0) => { M[a] = [v, luz, pan]; };
    va(n ? "ciudad-noche" : "ciudad", (t ? 1 : jar ? 0.34 : 0.3) * (F ? 0.6 : 1), t ? 1 : jar ? 0.56 : 0.54);
    if (n) va("noche", (jar ? 1 : t ? 0.3 : 0.12) * seco, jar ? 1 : t ? 0.86 : 0.6); else va("barrio", (jar ? 1 : t ? 0.36 : 0.2) * seco, jar ? 1 : t ? 0.85 : 0.58);
    if (F) {
      if (c.afuera) va("lluvia", 0.62 * F, 1); else { va("lluvia-ventana", 0.62 * F, 0.8); va("lluvia", 0.12 * F, 0.45); }
      if (cl !== "lluvia") va("ventarron", (cl === "extra" ? 1 : 0.55) * (c.afuera ? 1 : 0.42), c.afuera ? 1 : 0.5);
    }
    let fu = 0, lado = 0;
    for (const r of j.objs?.values() || []) if (r.o.c === k && /^(chimenea|fogata)$/.test(r.o.t) && r.o.e?.on) { const p = j.panDe(r.gx); const v = p == null ? 0.25 : 1 - Math.abs(p) * 0.4; if (v > fu) { fu = v; lado = (p || 0) * 0.7; } }
    if (fu) va("fogata", fu, 0.9, lado);
    // (La fuente del jardín: más clara mientras más cerca la tienes en la pantalla, y de su lado.)
    const f = jar && ESCENARIO.find((e) => e.k === "fuente"), w = j.vistaN;
    if (f && w?.clientWidth && j.k) { const dx = f.x - (w.scrollLeft + w.clientWidth / 2) / j.k, dy = f.y - ((w.scrollTop + w.clientHeight / 2) / j.k - MAPA.arriba), z = Math.max(0, 1 - Math.hypot(dx, dy) / 620); if (z > 0.02) va("fuente", z * z, 0.55 + 0.45 * z, Math.max(-0.7, Math.min(0.7, dx / 500))); }
    return M;
  }
  tic() {
    const j = this.j; if (!j.vivo || document.hidden) return;
    const s = j.son, calla = s.callado || s.pref.ambiente === false; s.lugar(j.vistaCuarto);
    const M = calla ? {} : this.mezcla();
    for (const n of LAZOS) {
      const m = M[n], b = this.b[n];
      if (m && m[0] > 0.004) { if (!b) this.b[n] = s.bucle(n, { volumen: m[0], brillo: m[1], pan: m[2], entra: 2.5, espacio: n === "fogata" }); else { b.nivel(m[0], m[1], 0.9); b.pan(m[2]); b._0 = 0; } }
      else if (b) { b.nivel(0, undefined, 0.9); if ((b._0 = (b._0 || 0) + 1) > 12) { b.parar(0.6); delete this.b[n]; } }   // (lo que ya no toca se suelta: no gasta)
    }
    if (calla || j.editando) return;
    const t = performance.now(); if (t < this.sig) return;
    this.sig = t + azar(16000, 44000); this.algo();
  }
  /** Pasa algo allá afuera. */
  algo() {
    const j = this.j, c = cuarto(j.vistaCuarto), n = j.esNoche(), cl = j.climaActual(), F = FUERZA[cl] || 0;
    const v = c.terraza ? 1 : c.mapa ? 0.8 : 0.3, lejos = c.afuera ? 0.1 : 0.62, P = [["auto", F ? 0 : n ? 2 : 4], ["auto-mojado", F ? 4 : 0], ["perro-lejos", F ? 0.3 : 2], ["avion", F ? 0 : 1.4], ["campana-lejos", F || n ? 0 : 1], ["tren-lejos", n ? 1.4 : 0.2], ["buho", n && !F && c.mapa ? 2 : 0],
      ["pio", !n && !F && c.afuera ? 3 : 0], ["pajaritos", !n && !F && c.mapa ? 3 : 0], ["grillo", n && !F && c.mapa ? 2.5 : 0]].filter((x) => x[1] > 0 && x[0] !== this.ult);
    let r = Math.random() * P.reduce((a, x) => a + x[1], 0), q = P[0][0]; for (const x of P) { r -= x[1]; if (r <= 0) { q = x[0]; break; } } this.ult = q;
    const lado = Math.random() < 0.5 ? -1 : 1, cruza = /^(auto|avion|tren)/.test(q), op = { volumen: v * azar(0.75, 1), lejos, canal: "ambiente", pan: cruza ? -0.85 * lado : azar(-0.7, 0.7), eco: 0 };
    if (cruza) op.pan2 = 0.85 * lado; j.sonar(q, op);
    // (El carrito que se ve pasar en el jardín va con su sonido.)
    if (q.startsWith("auto")) { const a = j.cuartosN.get("jardin")?.querySelector(".ca-auto"); if (a && !reducido()) setTimeout(() => { a.classList.remove("pasa"); void a.offsetWidth; a.classList.add("pasa"); }, 2600); }
  }
}

/** ¿De qué lado de la pantalla está? (−0.8 izquierda … 0.8 derecha; null si ni se ve) */
export function panDe(j, gx) {
  if (!Number.isFinite(gx)) return 0; const c = enCuarto(gx).c; if (c !== j.vistaCuarto) return null; if (j.vista3d?.abierta) return 0;
  const v = j.vistaN; if (!v?.clientWidth) return 0; const px = ((gx - inicioDe(c)) * j.k - v.scrollLeft) / v.clientWidth;
  return px < -0.45 || px > 1.45 ? null : Math.max(-0.8, Math.min(0.8, (px - 0.5) * 1.3));
}
