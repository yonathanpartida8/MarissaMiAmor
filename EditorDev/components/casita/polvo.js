/**
 * EL POLVO SE SIENTE (Fase 128): cuando la casa está sucia, a los monitos les pica la nariz… ¡y estornudan!
 *
 *   · Mientras más polvito haya en el cuarto (suciedad.js), más seguido: les cosquillea la nariz (se la tallan, «a… a…»),
 *     se echan para atrás y ¡achís!: las pelusitas de cerca salen volando y se levanta una nubecita; a veces van dos.
 *     Parados, sentados en el sillón o acostados. Su amorcito dice «¡Salud!», dan las gracias y se dan cuenta de que hay
 *     que barrer. El gatito se asusta (y él también estornuda).
 *   · Barrer o sacudir con mucho polvo lo levanta: tosen y se tapan la boca. Con todo limpio, ya no estornuda nadie.
 *   · El tuyo se ve igual en el teléfono de tu amorcito (se manda como cualquier gesto).
 */
import { cuarto, enCuarto } from "./cuartos.js";
import { sinMovimiento as reducido } from "../transiciones.js";
import { nivel } from "./graficos.js";

const elige = (l) => l[Math.floor(Math.random() * l.length)];
const LLENO = 6;   // (las pelusitas que caben en un cuarto)

export class Polvo {
  constructor(j) { this.j = j; this.t = 0; this.ult = new Map(); this.global = 0; this.queja = -1e9; this.antes = new Map(); }
  prender() { clearInterval(this.t); this.t = setInterval(() => { try { this._tic(); } catch (e) { /* nada */ } }, 5000); }
  apagar() { clearInterval(this.t); }
  /** Qué tan lleno de polvo está el cuarto (0 a 1). Afuera, nada. */
  nivel(c) { return cuarto(c).afuera ? 0 : Math.min(1, (this.j.suciedad?.todo(c).filter((p) => p.f.polvo).length || 0) / LLENO); }
  _libre(m) {
    const n = m?.n; if (!n || n.hidden || m._3dOcupado || m._levantando || m._dialogo) return false;
    return !/\b(camina|cargado|limpiando|choca|bailando|comiendo|tocando|come73|mastica|muerde)\b|\bg-/.test(n.className) && ["", "sentado", "dormido"].includes(m.accion || "");
  }
  _tic() {
    const j = this.j; if (!j.vivo || document.hidden || j.editando || j.traes?.activo) return;
    const c = j.vistaCuarto, q = this.nivel(c), ahora = performance.now();
    // La luz con polvo flotando (más mientras más sucio).
    j.escena?.style.setProperty("--polvo", q.toFixed(2)); this._motas(q);
    // (Fase 129) Afuera no hay polvo, pero sí polen: con sol y viento, cerca de las flores, de repente pica la nariz.
    if (cuarto(c).mapa && ahora - this.global > 30000 && (j.climaActual?.() || "sol") === "sol" && !j.esNoche?.() && (j.viento?.f || 0) > 0.3) {
      const m = j.yo; if (m && enCuarto(m.gx).c === c && this._libre(m) && ahora - (this.ult.get(m) || -1e9) > 150000 && Math.random() < 0.035) this.estornudar(m, 0.35, true); return;
    }
    if (q < 0.3 || ahora - this.global < 16000) return;
    for (const m of [j.yo, j.suyo]) {
      // (Del monito de tu amorcito, sólo cuando anda solito en tu pantalla: si está conectado, estornuda desde su teléfono.)
      if (!m || (m === j.suyo && (j.solo || j._parejaAqui)) || enCuarto(m.gx).c !== c || !this._libre(m)) continue;
      if (ahora - (this.ult.get(m) || -1e9) < 42000 || Math.random() > 0.05 + q * 0.09) continue;
      this.estornudar(m, q); return;
    }
  }
  /** Le pica la nariz y estornuda (uno, o dos si hay mucho polvo). */
  async estornudar(m, q = this.nivel(enCuarto(m.gx).c), polen = false) {
    const j = this.j, ahora = performance.now(); this.ult.set(m, ahora); this.global = ahora;
    const sigue = () => j.vivo && !m.n.hidden && !m.n.classList.contains("camina") && !m.n.classList.contains("cargado");
    if (m.accion !== "dormido") {
      if (!m.accion) j.gesto(m, "pica", m === j.yo);
      j._globo(m, elige(["A… a… a…", "Mmm… me pica la nariz", "A… ah…"]), 900, { como: "piensa", tal: true });
      await j.esperar(m.accion ? 900 : 1250); if (!sigue()) return;
    }
    this._achu(m); await j.esperar(2100);
    if (q > 0.7 && Math.random() < 0.4 && sigue()) { this._achu(m); await j.esperar(2000); }
    if (sigue() && m.accion !== "dormido" && performance.now() - this.queja > 90000) {
      this.queja = performance.now(); await j.esperar(1100); if (!sigue()) return;
      await j._globo(m, elige(polen ? ["Es el polen… pero qué bonito está", "Tantas flores me hacen cosquillas en la nariz"] : q > 0.6 ? ["Cuánto polvo… hay que barrer", "Ya le toca su barrida a este cuarto", "Hay polvo hasta en el aire"] : ["Es el polvito… hay que barrer", "Ay, este polvo"]), 2800);
    }
  }
  /** El estornudo: de pie es su gesto; sentado o acostado, con su monito de bulto. */
  _achu(m) {
    const j = this.j;
    if (!m.accion) { j.gesto(m, "estornuda", m === j.yo); return; }
    if (m === j.yo) j._mandarYo({ ev: { k: "gesto", t: "estornuda" } });
    this.sentado(m);
  }
  /** Sentado o acostado: se echa para atrás, y ¡achís! con todo el cuerpo. */
  async sentado(m) {
    const j = this.j, S = m._3d, B = m._3dBase, ev = () => j.reacciones?.delClip(m, "achis");
    if (!S || !B || m._3dOcupado || reducido() || nivel(j.gfx) < 1) { ev(); return; }
    const tk = m._t3, sigue = () => m._t3 === tk && m._3d === S && j.vivo, [P, A, a3, y] = B, q = (o) => { const p = { ...P }; for (const k in o) p[k] = (P[k] ?? 0) + o[k]; return p; }, ac = m.accion === "dormido" ? 0.45 : 1;
    m._3dOcupado = true;
    try {
      m._cara3d = "bostezo"; if (!(await j._reproducir3d(m, [[P, A, a3, y, 160], [q({ tronco: 7 * ac, cabezaY: -0.5, respira: 1 }), A, a3, y, 420], [q({ tronco: 11 * ac, cabezaY: -1, respira: 1 }), A, a3, y, 0]], sigue))) return;
      m._cara3d = "dormido"; ev();
      if (!(await j._reproducir3d(m, [[q({ tronco: 11 * ac, cabezaY: -1 }), A, a3, y, 60], [q({ tronco: -22 * ac, cabezaY: 1, brazo: 30 * ac, codo: 30 * ac }), A, a3, y, 210], [q({ tronco: -13 * ac, cabezaY: 0.5, brazo: 22 * ac, codo: 26 * ac }), A, a3, y, 240], [P, A, a3, y, 0]], sigue))) return;
    } finally { if (m._3d === S) { m._3dOcupado = false; m._cara3d = null; if (sigue()) j._cuadro3d(m, P, A, a3, y); } }
  }
  /** (Justo al estornudar.) Las pelusitas de cerca salen volando, y el que esté cerquita dice salud. */
  achis(m) {
    const j = this.j, c = enCuarto(m.gx).c, lado = m.mira || 1, q = this.nivel(c), dentro = m.accion === "dormido";
    j._globo(m, elige(["¡Achís!", "¡Aaachís!", "¡Achú!"]), 1100, { tal: true, como: "grito", bajito: false });
    if (q) { this.soplar(m.gx + 40 * lado, m.y, lado); j.particulas("polvo", { gx: m.gx + 46 * lado, y: m.y - 8 }, 0, 0, 3 + Math.round(q * 5)); }
    setTimeout(() => j.vivo && j.gatitos?.achis(c, m.gx, m.y, q), 180);
    const o = j.reacciones?._otro(m); if (!o || !j.reacciones._juntos(m, o, 460)) return;
    setTimeout(async () => {
      if (!j.vivo) return; if (o.accion !== "dormido") j.animador?.mirar(o, m.gx, 2200);
      else if (!o._3d?.L.sentado && performance.now() > (o._despierto || 0)) { j._globo(o, elige(["Mmm… salud…", "Mmm… ¿qué pasó?"]), 1500, { bajito: true }); return; }   // (medio dormido)
      await j._globo(o, "¡Salud!", 1500);
      if (j.vivo && Math.random() < 0.6 && !dentro) { await j.esperar(260); if (j.vivo && !m._dialogo && !m.n.classList.contains("g-estornuda")) j._globo(m, elige(["Gracias, mi amor", "Gracias, corazón", "Ay, gracias"]), 1700); }
    }, 760);
  }
  /** Un soplido: las pelusitas de junto brincan, ruedan y se vuelven a asentar (siguen ahí hasta que las barras). */
  soplar(gx, y, lado = 1, R = 150) {
    const j = this.j; if (reducido()) return;
    for (const p of j.suciedad?.todo(j.vistaCuarto) || []) {
      const n = j.suciedad.nodos.get(p.id), d = Math.hypot(p.gx - gx, (p.y - y) * 1.6); if (!n || d > R) continue;
      const f = 1 - d / R, dx = lado * (16 + 34 * f), al = 10 + 26 * f;
      n.animate([{ translate: "0 0", rotate: "0deg" }, { translate: `${dx * 0.55}px ${-al}px`, rotate: `${lado * 160}deg`, offset: 0.32 }, { translate: `${dx}px 0`, rotate: `${lado * 300}deg`, offset: 0.62 }, { translate: `${dx * 1.05}px -3px`, offset: 0.7 }, { translate: `${dx * 0.9}px 0`, rotate: `${lado * 330}deg`, offset: 0.78 }, { translate: "0 0", rotate: `${lado * 360}deg` }], { duration: 2600, easing: "ease-out" });
    }
  }
  /** Al barrer o sacudir con mucho polvo: se levanta, y a veces le da tos. (Lo llama reacciones.js, a cada escobazo.) */
  levanta(m) {
    const j = this.j, q = this.nivel(enCuarto(m.gx).c), n = j.suciedad?.todo(j.vistaCuarto).filter((p) => p.f.polvo && Math.hypot(p.gx - m.gx, (p.y - m.y) * 1.6) < 130).length || 0; if (!n) return;
    j.particulas("polvo", { gx: m.gx + 30 * (m.mira || 1), y: m.y - 26 }, 0, -10, 1 + n); m._tragaPolvo = q;
  }
  /** Al terminar de limpiar: si tragó polvo, tose; y si el cuarto quedó como espejo, se les nota. */
  async termino(m, c, idas) {
    const j = this.j, traga = m._tragaPolvo || 0; m._tragaPolvo = 0;
    if (traga > 0.4 && Math.random() < 0.55) { await j.esperar(350); if (!j.vivo || m.n.classList.contains("camina") || m.accion) return; j.gesto(m, "tose", m === j.yo); await j.esperar(1500); }
    if (!idas || !j.vivo || this.nivel(c) > 0) return;
    const o = j.reacciones?._otro(m); for (const x of [m, o]) if (x && enCuarto(x.gx).c === c) j.animador?.siente(x, "feliz", 2400);
    if (o && j.reacciones._juntos(m, o, 460)) { await j.esperar(1500); if (j.vivo && !o._dialogo) j._globo(o, elige(["Quedó preciosa la casa", "Qué rico se respira ahora", "Te quedó increíble, mi amor"]), 2400); }
  }
  /** Las motitas flotando en el cuarto, más mientras más sucio (sólo de «Equilibrado» para arriba). */
  _motas(q) {
    const j = this.j, E = j.escena; if (!E) return; let n = this.motas;
    const hay = q > 0.3 && nivel(j.gfx) >= 2 && !reducido() && !j.vista3d?.abierta;
    if (!hay) { if (n) { n.classList.remove("ver"); } return; }
    if (!n?.isConnected) { n = this.motas = document.createElement("div"); n.className = "ca-motas"; n.setAttribute("aria-hidden", "true"); for (let i = 0; i < 14; i++) { const b = document.createElement("i"); b.style.cssText = `left:${(i * 37 + 11) % 100}%;top:${20 + ((i * 53) % 66)}%;animation-delay:${-((i * 1.7) % 11)}s;animation-duration:${9 + (i % 5) * 2}s`; n.append(b); } E.append(n); void n.offsetWidth; }
    n.classList.add("ver"); [...n.children].forEach((b, i) => { b.hidden = i >= 4 + q * 10; });
  }
}
