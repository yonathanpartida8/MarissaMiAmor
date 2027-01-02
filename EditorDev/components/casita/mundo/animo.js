/**
 * (Fase 135) CÓMO REACCIONA LA GENTE a lo que pasa. Cualquiera (del pueblo o de paso):
 *   · Si te ven hacer algo, uno saca el celular, se aparta y marca a la patrulla. Mientras marca lo puedes detener: entonces nadie llega.
 *   · Al que queda herido en el piso, a veces corre alguien a taparle la herida y lo salva.
 *   · Quien te vio se acuerda un rato: si te le acercas, se hace a un lado. Y si traes un arma en la mano, se ponen nerviosos.
 */
import { U } from "./base.js";
import { HABLA } from "./enseres.js";
import { PORTE } from "./armeria.js";

export class Animo {
  constructor(ar) { this.ar = ar; this.m = ar.m; this.lla = null; this.t = 0; }
  /** ¿Hay quien llame? Se le encarga a uno (el más apartado que se vea). */
  testigo() {
    const m = this.m, y = m.yo, G = m.golpes; if (!G || !m.fijo) return false; if (this.lla) return true; let b = null, mi = 0; for (const a of G.toda()) { if (a.poli || G.nino(a) || a.muerto || a.ago > 0 || a.m.rag || a.dentro || a.m.herido || a.hace?.al != null || a.visto === false || /manos|pelea|suelo|llama/.test(a.susto?.k)) continue; const d = Math.hypot(a.x - y.x, a.z - y.z); if (d > 1.6 && d < 15 && d > mi) { mi = d; b = a; } } if (!b) return false;
    b.m.brazos = null; b.m.agacha = 0; b.susto = { k: "llama", t: 99, m: 0, c: 0 }; this.lla = b; return true;
  }
  corta() { const m = this.m, R = m.robo; this.lla = null; if (R && R.q >= 1 && R.q < 3 && !R.pat.some((c) => !c.fuera)) { R.q = 0.85; m.pista("No alcanzaron a llamar a la patrulla"); } else if (R) R.tp = Math.min(R.tp, 5); }
  /** Lo que hace quien llama o quien auxilia (lo pregunta golpes.js). */
  actua(a, dt, w, d, dx, dz) {
    const S = a.susto, m = this.m, E = m.ens, ar = this.ar; if (S.k === "llama") {
      const fin = (s) => { a.hab = 0; if (a.m.porte === HABLA) a.m.porte = null; E?.calla(a); E?.da(a, S.ca || null); a.susto = s; a.m.humor = undefined; }; if (!S.ya && d < 7.5 && S.m < 2.6) { S.m += dt; return { v: 3.6, x: -dx / d, z: -dz / d }; }
      if (!S.ya) { S.ya = true; S.ca = a.ca && a.ca !== "celular" ? a.ca : null; E?.da(a, "celular"); ar._habla(a, "llama"); } a.hab = 1; a.m.porte = HABLA; E?.avisa(a, "marca", 0.3); S.c += dt; if ((S.h = (S.h ?? 2.4) - dt) < 0) { S.h = 9; ar._habla(a, "llama2"); }
      if (d < 1.9 || (ar.apu > 0 && ar.obj === a && d < 7)) { this.corta(); fin(d < 1.9 ? { k: "huye", t: 6, n: 1 } : { k: "manos", t: 3 }); return { v: 0 }; } if (S.c > 5.5) { this.lla = null; m.robo?.llegan?.(); fin({ k: "huye", t: 3 }); } return { v: 0, ru: Math.atan2(dx, dz) };
    }
    /* auxilia */ const q = S.q, fin = (s) => { a.m.agacha = 0; a.m.brazos = null; a.m.humor = undefined; E?.calla(a); a.susto = s; }; if (!q || !ar.M.includes(q) || !(q.a.ago > 0) || S.t < 0) { fin(null); return { v: 0 }; } if (ar.apu > 0 && d < 5) { q.aux = null; fin({ k: "huye", t: 6, n: 1 }); return { v: 0 }; }
    const x = q.t.x + S.la * 0.52 - a.x, z = q.t.z + 0.1 - a.z, l = Math.hypot(x, z); S.ag = true; if (l > 0.3 && !S.ya) return { v: Math.min(4.4, l * 3 + 0.6), x: x / l, z: z / l, ru: Math.atan2(x, z) }; if (!S.ya) { S.ya = true; S.c = 0; ar._habla(a, "auxilia"); } S.c += dt; q.a.ago = Math.max(q.a.ago, 3); a.m.agacha = 1; const k = Math.sin(U.uT.value * 7) * 6; a.m.brazos = { ...PORTE.duelo, brazoD: 40 + k, brazoI: 40 + k, codoD: 62, codoI: 62 }; a.m.cara("triste", 0.3); E?.avisa(q.a, "cura", 0.3); if (S.c > 5) { E?.calla(q.a); ar._salva(q, a); fin(null); } return { v: 0, ru: Math.atan2(q.t.x - a.x, 0.35) };
  }
  paso(dt, w, pie) {
    const ar = this.ar, G = w.golpes, E = w.ens, t = U.uT.value, y = w.yo; if (this.lla && this.lla.susto?.k !== "llama") { const a = this.lla; a.hab = 0; E?.calla(a); this.corta(); }
    if ((this.t -= dt) > 0) return; const d0 = 0.2 - this.t; this.t = 0.2;
    for (const q of ar.M) if (q.a.ago > 0 && !q.aux && !q.cura && q.e > 2.4) { q.bue ??= Math.random() < 0.6; if (q.bue && !(ar.apu > 0)) { let b = null, mi = 15; for (const a of G.toda()) { if (a.poli || a === q.a || G.nino(a) || a.muerto || a.ago > 0 || a.m.rag || a.m.herido || a.dentro || a.visto === false || a.hace?.al != null || (a.susto && a.susto.k !== "huye")) continue; const d = Math.hypot(a.x - q.t.x, a.z - q.t.z); if (d < mi) { mi = d; b = a; } } if (b) { q.aux = b; b.susto = { k: "auxilia", q, t: 18, la: b.x > q.t.x ? 1 : -1 }; } } }
    if (!pie) return; const ner = ar.temible && ar.sel > 0; for (const a of G.toda()) {
      if (a.teme > 0) a.teme -= d0; if (a.poli || a.susto || a.muerto || a.m.rag || a.hace?.al != null || a.visto === false || (a.dentro && a.dentro !== w.dentroDe)) continue; const d = Math.hypot(a.x - y.x, a.z - y.z); if (d > 5 || Math.abs(a.y - y.y) > 1.6) continue;
      if (a.teme > 0 && d < 3.8) { E?.avisa(a, "alerta", 0.8); ar._habla(a, "teme"); a.susto = { k: "huye", t: 2.4, es: 0.25 }; } else if (ner && !(a.ner > t)) { a.ner = t + 16; E?.avisa(a, "alerta", 0.9); a.m.cara("sorpresa", 1.2); if (Math.random() < 0.6) ar._habla(a, "guarda"); if (Math.random() < 0.4) a.susto = { k: "huye", t: 1.6, es: 0.6 }; }
    }
  }
  soltar() { this.lla = null; }
}
