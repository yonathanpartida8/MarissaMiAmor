/**
 * (Fase 131) AFUERA: el puente entre la casita y el mundo de tres dimensiones.
 *   · Al fondo del jardín hay un portón. Caminas hasta él, se abre y sigues caminando: ya estás afuera (mundo/index.js). Para
 *     volver, regresas a pie por el mismo portón.
 *   · Mientras estás afuera, la casita se queda quieta (no se dibuja ni suena); al volver, se pone al día.
 *   · Tu amorcito: si también salió, lo ves caminar allá; si se quedó en casa, te llega lo que diga.
 *   · Lo que descubren se guarda en su casita (cada quien escribe lo suyo y se juntan solos).
 * Si el teléfono no puede con el 3D, el portón se queda como un mirador: nada truena.
 */
import { el, aviso } from "../ui.js";
import { nivel, leerGfx } from "./graficos.js";
import { PORTON } from "./exterior.js";
import { inicioDe } from "./cuartos.js";
import { SonidoMundo } from "./mundo/sonido.js";

const ESTILO = "editordev:mundo-estilo", ESPERA = { sola: 5200, juntos: 550 }, GUARDA = (navigator.deviceMemory || 4) >= 6 ? 240000 : 75000, BASE = Date.UTC(2026, 0, 1) / 1000;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), num = (v) => (Number.isFinite(+v) ? +v : 0);
let puede2 = null;
/** ¿Hay WebGL 2 de verdad? (Se prueba una vez.) */
function hay3d() { if (puede2 != null) return puede2; try { const g = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: false }); puede2 = !!g; g?.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) { puede2 = false; } return puede2; }

export class Afuera {
  constructor(j) { this.j = j; this.ab = false; this.m = null; this.lej = null; this.ult = 0; this.evAt = 0; this.dt = 0; this.fallas = 0; this._pre = false; }
  /** El calendario de lo que han descubierto: cada quien en su renglón. */
  _mio() { return String(this.j.yoUsuario) <= String(this.j.parejaUsuario) ? "a" : "b"; }
  _lee() { const v = this.j.sync?.casa()?.cuartos?.mundo || {}, o = {}; for (const f of ["a", "b"]) for (const q of String(v[f] || "").split(",")) { const [k, t] = q.split(":"); if (!/^[a-zA-Z0-9]{1,14}$/.test(k || "")) continue; const s = BASE + parseInt(t || "0", 36) * 60; if (Number.isFinite(s)) o[k] = Math.min(o[k] || Infinity, s); } return o; }
  _guarda(k, t) { const f = this._mio(), v = String(this.j.sync?.casa()?.cuartos?.mundo?.[f] || ""); if (("," + v).includes("," + k + ":")) return; this.j.sync.op({ o: "cuarto", k: "mundo", v: { [f]: (v ? v + "," : "") + k + ":" + Math.max(0, Math.round((t - BASE) / 60)).toString(36) } }); }

  /** ¿Ese punto del jardín ya es el portón? */
  enPorton(x, y) { return Math.abs(x - PORTON.x) < PORTON.medio && y > PORTON.y - 46; }
  /** Trae los archivos con calma (sin armar nada) cuando andas por el jardín: así el portón abre rápido. */
  prepara() { if (this._pre || this.fallas > 1 || navigator.connection?.saveData || !hay3d()) return; this._pre = true; import("./mundo/index.js").then((q) => q.adelanta?.(this.estilo())).catch(() => { this._pre = false; }); }
  /** Cómo se dibuja el mundo: "pixel" (como la casita) o "real". Se recuerda en este aparato. */
  estilo() { try { return localStorage.getItem(ESTILO) === "real" ? "real" : "pixel"; } catch (e) { return this._est || "pixel"; } }
  async ponEstilo(v) { if (this.ab && this.m) return this.m.ponEstilo(v); this._est = v; try { localStorage.setItem(ESTILO, v); } catch (e) { /* nada */ } if (this.m) { const m = this.m; this.m = null; clearTimeout(this._tS); try { m.soltar(); } catch (e) { /* nada */ } } return true; }
  /** Una sola vez: dónde se cambia cómo se ve el mundo. */
  _cuenta() { const k = ESTILO + "-aviso"; try { if (localStorage.getItem(k)) return; } catch (e) { return; } setTimeout(() => { const m = this.m; if (!this.ab || !m?.vivo) return; try { localStorage.setItem(k, "1"); } catch (e) { /* nada */ } m.aviso(m.estilo === "pixel" ? "El mundo, en pixel art" : "El mundo, realista", m.estilo === "pixel" ? "En su cuaderno lo pueden cambiar a Realista cuando quieran" : "En su cuaderno lo pueden cambiar a Pixel art cuando quieran"); }, 9000); }
  _nivel() { const n = nivel(leerGfx()); return Math.max(0, (n >= 3 ? 2 : n >= 1 ? 1 : 0) - (this.baja || 0)); }

  /** Caminar hasta el portón y salir. */
  ir() {
    const j = this.j, yo = j.yo, x0 = inicioDe("jardin"), o = ++yo.orden; j.cerrarMenu(); if (!hay3d()) return this._mirador(); this.prepara(); j._flecha(x0 + PORTON.x, PORTON.y - 8);
    j._caminar(yo, x0 + PORTON.x, PORTON.y - 8, () => { if (yo.orden === o && j.vivo) this.abrir(); }); j._mandarYo({ accion: "", mueble: "" });
  }
  _mirador() { const j = this.j; aviso("Para salir a caminar hace falta 3D (WebGL 2), y este navegador no lo trae prendido", 4600); j._globo(j.yo, "Hoy mejor nos quedamos en el jardín", 3200); }
  _velo(t) { const i = el("i"), n = el("div.mu-carga", { role: "status" }, [el("b", { text: t }), i]); this.j.raiz.append(n); void n.offsetWidth; n.classList.add("va"); return { n, va: (v) => i.style.setProperty("--va", v), quita: () => { n.classList.remove("va"); setTimeout(() => n.remove(), 520); } }; }

  async abrir() {
    const j = this.j; if (this.ab || this._abre) return; if (!hay3d()) return this._mirador(); this._abre = true; clearTimeout(this._tS); const v = this._velo("Se abre el portón…"); j.sonar("mundo-porton", { volumen: 0.8 }); j.cerrarHoja?.(); j.mensajes?.barra?.(false);
    try {
      await new Promise((r) => setTimeout(r, 330)); if (!this.m) { const { Mundo } = await import("./mundo/index.js"); if (!j.vivo) return; this.son = new SonidoMundo(j.son); this.son.genero = [j.yo?.genero, j.suyo?.genero]; this.m = new Mundo(this._puente()); }
      await this.m.cargar((q) => v.va(q)); if (!j.vivo || !this.m) return; v.va(1);
      this.ab = true; this._duerme(true); const s = this.lej, h = s ? s.hora : num(j.horaDelDia?.() ?? 0.42) * 24; Object.assign(this.m.descubierto, this._lee()); await this.m.entrar({ x: 0, z: 26.4, rumbo: 0, hora: h }); this.desde = Date.now(); if (s) this.m.ponPareja(s); this.manda({}, true); this._cuenta();
      if (!this.vez) { this.vez = true; setTimeout(() => this.ab && this.m?.pista(matchMedia("(pointer: coarse)").matches ? "Lado izquierdo: caminar · Lado derecho: mirar" : "W A S D para caminar · Mayús para correr · arrastra para mirar"), 1500); }
    } catch (e) { console.error("[mundo]", e); this._falla(); } finally { this._abre = false; v.quita(); }
  }
  _puente() {
    const j = this.j; return {
      raiz: j.raiz, nivel: this._nivel(), estilo: this.estilo(), guardaEstilo: (v) => { this._est = v; try { localStorage.setItem(ESTILO, v); } catch (e) { /* nada */ } }, reducido: matchMedia("(prefers-reduced-motion: reduce)").matches, son: this.son, ropa: () => ({ ...j.yo.ropa }), ropaPareja: () => ({ ...j.suyo.ropa }), clima: () => this._clima(), guarda: (k, t) => this._guarda(k, t), lee: () => this._lee(), manda: (d) => this.manda(d), salir: () => this.cerrar(), foto: (u) => this._foto(u),
      atras: () => this.atras(), iniciales: () => [j.yo?.nombre || "", j.pareja || ""].map((n) => (String(n).trim()[0] || "").toUpperCase()).filter(Boolean).join(" + "), fallo: (k) => { if (k === "contexto") { this.baja = (this.baja || 0) + 1; aviso("El teléfono se quedó sin memoria de video: volvimos a casa", 4200); this._falla(false); } },
    };
  }
  _clima() { const v = this.j.sync?.casa()?.cuartos?.jardin; return v?.clima || (v?.lluvia ? "lluvia" : "sol"); }
  _falla(dice = true) { this.fallas++; const m = this.m; this.m = null; if (this.ab) this._vuelve(); try { m?.soltar(); } catch (e) { /* nada */ } this.son?.apaga(); if (dice) aviso("No se pudo abrir el camino. Intenta otra vez en un ratito.", 3600); }

  /** Ya cruzaste de regreso: otra vez en el jardín, junto al portón. */
  async cerrar() {
    if (!this.ab || this._cierra) return; this._cierra = true; const v = this._velo("De vuelta en casa"); await new Promise((r) => setTimeout(r, 380));
    const min = (Date.now() - (this.desde || Date.now())) / 60000; try { this.m?.salir(); } catch (e) { console.error("[mundo]", e); } this._vuelve(); this.j.necesidades?.sumar?.("diversion", Math.round(lim(min * 5, 2, 60))); this._cierra = false; requestAnimationFrame(() => v.quita());
    // (Lo del mundo se guarda un ratito, por si vuelven a salir; luego se suelta para no gastar memoria.)
    clearTimeout(this._tS); this._tS = setTimeout(() => { if (!this.ab && this.m) { const m = this.m; this.m = null; try { m.soltar(); } catch (e) { /* nada */ } } }, GUARDA);
  }
  _vuelve() {
    const j = this.j, x0 = inicioDe("jardin"); this.ab = false; this._duerme(false); if (!j.vivo) return; const yo = j.yo; j._limpiarGestos?.(yo); j._mostrarCuarto("jardin", x0 + PORTON.x, PORTON.y); j._caminar(yo, x0 + PORTON.x, PORTON.y - 14, null, true); const r = this._r; this._r = null; if (r) j._recibir(r, false); else j._pintarCasa(j.sync.casa());
    if (this.lej) this.pareja({ c: "mundo", t: -1 }, true); setTimeout(() => { if (j.vivo && !this.ab) { j._caminar(yo, x0 + PORTON.x, PORTON.y - 130); j._mandarYo({ accion: "", mueble: "", lleva: yo.lleva || "" }); } }, 260);
  }
  /** La casita se duerme (o despierta): nada de lo que se mueve en ella gasta mientras estás afuera. */
  _duerme(on) {
    const j = this.j; j.raiz.classList.toggle("afuera", on);
    if (on) { j.viento?.apagar(); j.lluviaF?.apagar(); j.capa?.parar(); j.animador?.apagar(); j.espejos?.apagar(); j.reacciones?.apagar(); j.detalles?.apagar(); j.platicas?.apagar(); j.polvo?.apagar(); j.vida?.apagar(); j.ambiente?.apagar(); clearTimeout(j._tRayo); }
    else { j.animador?.prender(); j.espejos?.prender(); j.reacciones?.prender(); j.detalles?.prender(); j.platicas?.prender(); j.polvo?.prender(); j.vida?.prender(); j.capa?.prender(); j.reviveAmbiente(); j.viento?.prender(); j._reparar?.(); }
  }
  soltar() { clearTimeout(this._tS); this.ab = false; const m = this.m; this.m = null; try { m?.soltar(); } catch (e) { /* nada */ } this.son?.apaga(); }

  /** «Atrás»: cierra lo que esté abierto; dos veces seguidas, regresa a casa. */
  atras() {
    const m = this.m; if (m?._cierra) { m._cierra(); return true; } if (Date.now() < (this._dos || 0)) { this._dos = 0; this.cerrar(); return true; }
    this._dos = Date.now() + 2800; m?.pista("Otra vez «atrás» para volver a casa"); return true;
  }

  /* ── Tu monito, para tu amorcito ── */
  manda(d = {}, ya = false) {
    const j = this.j, m = this.m; if (!this.ab || !m) return; const e = m.estado(), t = performance.now(), algo = d.dice || d.ev || d.ropa; if (!algo && !ya) { const min = this.lej ? ESPERA.juntos : ESPERA.sola; clearTimeout(this._tM); if (t - this.ult < min) { this._tM = setTimeout(() => this.manda({}, true), min - (t - this.ult) + 20); return; } } if (j.solo && !ya && !algo) return;
    this.ult = t; const g = Math.round((((e.rumbo * 180) / Math.PI) % 360 + 360) % 360), x = {}; for (const k of ["dice", "ev", "ropa"]) if (d[k]) x[k] = d[k];
    j.sync?.yo({ c: "mundo", x: lim(Math.round((e.x + 600) * 100) / 10, 0, 12000), y: lim(Math.round((e.z + 600) * 16) / 10, 0, 1920), mira: Math.sin(e.rumbo) < 0 ? -1 : 1, accion: e.sentado ? "sentado" : "", postura: "normal", lleva: e.antorcha ? "antorcha" : "", mueble: `m${g}.${Math.round(e.y * 2)}.${e.vel > 0.2 ? 1 : 0}.${Math.round(e.hora * 100)}`, ...x });
  }
  _abreDato(p) { const [g, y, v, h] = String(p.mueble || "").slice(1).split(".").map(num); return { x: num(p.x) / 10 - 600, z: num(p.y) / 1.6 - 600, y: y / 2, rumbo: (g * Math.PI) / 180, vel: v, hora: lim(h / 100, 0, 24) % 24, antorcha: p.lleva === "antorcha", postura: p.accion === "sentado" ? "sentado" : "", alto: 0.42 }; }

  /** Lo que llega del servidor mientras andas afuera (la casita no se toca: se pone al día al volver). */
  recibir(r) {
    const j = this.j, m = this.m; this._r = r; if (r.voz?.length) j.voz?.recibir(r.voz); if (!m) return; const nuevos = this._lee(); for (const k in nuevos) if (!m.descubierto[k]) { m.descubierto[k] = nuevos[k]; m._lib?.classList.add("nuevo"); if (k === "antorcha" && m.btL) m.btL.hidden = false; }
    if (Array.isArray(r.msgs)) { const M = j.mensajes, antes = M.ult || 0; for (const q of r.msgs) if (+q.id > antes && !q.mio) { const t = String(q.texto || ""); if (q.tipo === "carta") this.son?.toca("carta-llega"); else this.son?.toca("mensaje-llega"); m.aviso(q.tipo === "carta" ? "Te dejó una cartita en el buzón" : t.length > 90 ? t.slice(0, 88) + "…" : t, j.pareja, "mensaje"); } M.callado = true; try { M.recibir(r.msgs, false); } finally { M.callado = false; } }
    j._parejaAqui = !!r.pareja_aqui; const p = r.pareja; if (!p) return; if (p.ropa && JSON.stringify(p.ropa) !== j.suyo._ropaVista && !m.pareja) { j.suyo.ropa = { ...j.suyo.ropa, ...p.ropa }; }
    const va = p.c === "mundo" && r.pareja_aqui; if (va) { const e = this._abreDato(p), era = !!this.lej; this.lej = e; m.ponPareja(e); this._hora(e.hora); if (!era) { m.aviso(`${j.pareja} salió a caminar`, this._donde(e)); this.manda({}, true); } } else if (this.lej) { this.lej = null; m.ponPareja(null); m.aviso(r.pareja_aqui ? `${j.pareja} volvió a casa` : `${j.pareja} se fue a descansar`); }
    if (p.ev?.at && p.ev.at !== this.evAt) { const antes = this.evAt; this.evAt = p.ev.at; if (antes && va && p.ev.k === "gesto" && m.pareja) { m.pareja.m.gesto(String(p.ev.t), { veces: 3 }); const D = Math.hypot(m.pareja.x - m.yo.x, m.pareja.z - m.yo.z); if (D < 2.4 && /abrazo|beso/.test(p.ev.t)) { m.m.gesto(String(p.ev.t), { veces: 2 }); this.son?.beso(); } } }
    if (p.dt && p.dt !== this.dt) { const antes = this.dt; this.dt = p.dt; if (antes && p.dice) { if (va && m.pareja && m.lejosDe(m.pareja.x, m.pareja.z) < 40) m.digo(String(p.dice), m.pareja); else m.aviso(String(p.dice), va ? `${j.pareja}, a lo lejos` : `${j.pareja}, desde la casa`, "mensaje"); } }
  }
  /** Los dos viven la misma hora: el que va atrás alcanza al que va adelante (suavecito). */
  _hora(h) { const m = this.m, d = ((h - m.h + 36) % 24) - 12; if (d > 0.12) m.horaMeta = h; }
  _donde(e) { const S = this.m?.sitioDe?.(e.x, e.z); return S ? `Anda por ${S}` : ""; }

  /** Tu amorcito anda afuera y tú en la casita: su monito sale por el portón (devuelve true si no hay más que hacer aquí). */
  pareja(p, primera) {
    const j = this.j, m = j.suyo, x0 = inicioDe("jardin"); if (p.c === "mundo" && (j._parejaAqui || p.t === -1)) {
      if (p.t !== -1) this.lej = this._abreDato(p); if (!m.fuera) { m.fuera = true; const quita = () => { if (m.fuera) { m.n.hidden = true; j._estado(); } }; if (!primera && !m.mueble && j._visible?.(m) && j.vistaCuarto === "jardin") { j._caminar(m, x0 + PORTON.x, PORTON.y - 6, quita); setTimeout(quita, 9000); } else { quita(); j._caminar(m, x0 + PORTON.x, PORTON.y - 6, null, true); } if (!primera && !this.ab) aviso(`${j.pareja} salió a caminar por el portón del jardín`, 3600); } else j._estado();
      if (p.ev?.at) m.evAt = p.ev.at; if (p.dt && p.dt !== m.dt) { if (!primera && p.dice) aviso(`${j.pareja}, desde afuera: «${String(p.dice)}»`, 4200); m.dt = p.dt; } return true;
    }
    this.lej = null; if (m.fuera) { m.fuera = false; if (!j.solo) m.n.hidden = false; j._caminar(m, x0 + PORTON.x, PORTON.y - 10, null, true); j._estado(); } return false;
  }

  /** La foto: a compartir en el teléfono, o a tus descargas. */
  async _foto(u) {
    try {
      const b = await (await fetch(u)).blob(), n = `nuestro-mundo-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-")}.${b.type === "image/png" ? "png" : "jpg"}`, f = new File([b], n, { type: b.type || "image/jpeg" }); if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e?.name === "AbortError") return; } }
      const a = el("a", { href: URL.createObjectURL(b), download: n }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); this.m?.aviso("Foto guardada", "En tus descargas");
    } catch (e) { this.m?.aviso("No se pudo guardar la foto"); }
  }
}
