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
import { GESTOS } from "./acciones.js";
import { menuMonito, hoja } from "./paneles.js";
import { NECESIDADES } from "./necesidades.js";
import { aPatio, ORILLA } from "./mundo/umbral.js";

const ESTILO = "editordev:mundo-estilo", VISTA = "editordev:mundo-vista", ESPERA = { sola: 5200, juntos: 550 }, GUARDA = (navigator.deviceMemory || 4) >= 6 ? 240000 : 75000, BASE = Date.UTC(2026, 0, 1) / 1000;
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
  /** (Fase 132) Desde dónde se ve: "siempre" (la cámara de la casita y el patio) o "atras" (detrás de tu monito). Se recuerda en este aparato. */
  vista() { try { return localStorage.getItem(VISTA) === "atras" ? "atras" : "siempre"; } catch (e) { return this._vi || "siempre"; } }
  _guardaVista(v) { this._vi = v; try { localStorage.setItem(VISTA, v); } catch (e) { /* nada */ } }
  async ponVista(v) { this._guardaVista(v); if (this.m) { if (this.ab) return this.m.ponVista(v); this.m.vista = v === "atras" ? "atras" : "siempre"; } return true; }
  /** Una sola vez: dónde se cambia cómo se ve el mundo. */
  _cuenta() { const k = ESTILO + "-aviso"; try { if (localStorage.getItem(k)) return; } catch (e) { return; } setTimeout(() => { const m = this.m; if (!this.ab || !m?.vivo) return; try { localStorage.setItem(k, "1"); } catch (e) { /* nada */ } m.aviso(m.estilo === "pixel" ? "El mundo, en pixel art" : "El mundo, realista", m.estilo === "pixel" ? "En su cuaderno lo pueden cambiar a Realista cuando quieran" : "En su cuaderno lo pueden cambiar a Pixel art cuando quieran"); }, 9000); }
  _nivel() { const n = nivel(leerGfx()); return Math.max(0, (n >= 3 ? 2 : n >= 1 ? 1 : 0) - (this.baja || 0)); }

  /** Caminar hasta el portón y salir. */
  ir() {
    const j = this.j, yo = j.yo, x0 = inicioDe("jardin"), o = ++yo.orden; j.cerrarMenu(); if (!hay3d()) return this._mirador(); this.prepara(); j._flecha(x0 + PORTON.x, PORTON.y - 8);
    j._caminar(yo, x0 + PORTON.x, PORTON.y - 8, () => { if (yo.orden === o && j.vivo) this.abrir(); }); j._mandarYo({ accion: "", mueble: "" });
  }
  _mirador() { const j = this.j; aviso("Para salir a caminar hace falta 3D (WebGL 2), y este navegador no lo trae prendido", 4600); j._globo(j.yo, "Hoy mejor nos quedamos en el jardín", 3200); }
  _velo(t, chico = false) { const i = el("i"), n = el("div.mu-carga" + (chico ? ".chica" : ""), { role: "status" }, [el("b", { text: t }), i]); this.j.raiz.append(n); void n.offsetWidth; n.classList.add("va"); return { n, va: (v) => i.style.setProperty("--va", v), quita: () => { n.classList.remove("va"); setTimeout(() => n.remove(), 520); } }; }

  /* ── (Fase 132) Cruzar sin corte ── */
  /** ¿La vista del jardín la lleva la cámara del mundo? (se ve desde afuera, o vas pasando el portón) */
  get pasa() { return !!(this._pasa || this.m?.umbral?.ve); }
  _jardin() { const j = this.j; return { vista: j.vistaN, todo: j.escena, k: () => j.k, offY: () => j.offY, listo: () => j.vistaCuarto === "jardin" && !j.editando, cerca: (on) => this._cerca(on) }; }
  /** El jardín despierta cuando se alcanza a ver desde afuera, y se duerme cuando ya no. */
  _cerca(on) { const j = this.j; j.raiz.classList.toggle("cerca", on); if (!this.ab) return; this._vive(on); if (on) { j._horaFuera = this.m.h; j._tiempo(); } }
  _vive(on) { const j = this.j; if (on) { j.animador?.prender(); j.capa?.prender(); j.viento?.prender(); if (j.raiz.classList.contains("lluvia-cv")) j.lluviaF?.prender(); } else { j.viento?.apagar(); j.lluviaF?.apagar(); j.capa?.parar(); j.animador?.apagar(); } }
  async _cruza() {
    const j = this.j, yo = j.yo, x0 = inicioDe("jardin"), o = yo.orden; this._abre = true; clearTimeout(this._tS); j.sonar("mundo-porton", { volumen: 0.8 }); j.cerrarHoja?.(); j.mensajes?.barra?.(false); let v = null, va = 0; const tv = setTimeout(() => { v = this._velo("Se abre el portón…", true); v.va(va); }, 260);
    try {
      if (!this.m) { const { Mundo } = await import("./mundo/index.js"); if (!j.vivo) return; this.son = new SonidoMundo(j.son); this.son.genero = [j.yo?.genero, j.suyo?.genero]; this.m = new Mundo(this._puente()); }
      await this.m.cargar((q) => { va = q; v?.va(q); }); if (!j.vivo || !this.m) return; const ahi = () => yo.orden === o && Math.abs(yo.gx - x0 - PORTON.x) < 130 && yo.y > PORTON.y - 130 && j.vistaCuarto === "jardin" && !j.editando && !yo.mueble; if (!ahi()) return; v?.va(1);
      const m = this.m, s = this.lej, h = s ? s.hora : num(j.horaDelDia?.() ?? 0.42) * 24; Object.assign(m.descubierto, this._lee()); m.raiz.classList.add("oculto"); await m.entrar({ x: 0, z: ORILLA + 0.14, rumbo: 0, hora: h }); m.mando.pausa(true); m.sinYo = false; clearTimeout(tv); v?.quita(); v = null; if (!j.vivo || !ahi()) { m.salir(); return; }
      // (Camina por debajo del arco hasta la orilla del jardín; de ahí en adelante lo lleva el mundo.)
      yo._cruza = true; await new Promise((r) => { const [, y] = aPatio(0, ORILLA + 0.1); j._caminar(yo, x0 + PORTON.x, y, r, false, true, { corre: false, pasos: 1 }); setTimeout(r, 2200); }); yo._cruza = false; if (!j.vivo || this.m !== m) return;
      this.ab = this._pasa = true; this._duerme(true, true); const L = j.vistaN; m.umbral.empieza(L.scrollLeft, L.scrollTop); m._pinta(); m.raiz.classList.remove("oculto"); this.barra(true); this._pasa = false; m.mando.pausa(false); m.irA(0, ORILLA + 2.5, { v: 2.1 }); this.desde = Date.now(); if (s) m.ponPareja(s); this.manda({}, true); this._cuenta();
      if (!this.vez) { this.vez = true; setTimeout(() => this.ab && this.m?.pista("Toca para caminar, como en casa · deja el dedo puesto y te sigue"), 1800); }
    } catch (e) { console.error("[mundo]", e); this._falla(); } finally { this._abre = this._pasa = false; yo._cruza = false; clearTimeout(tv); v?.quita(); this.m?.raiz?.classList.remove("oculto"); }
  }
  async _regresa() {
    const j = this.j, m = this.m, yo = j.yo, x0 = inicioDe("jardin"), L = j.vistaN; this._cierra = this._pasa = true; m.meta = null; m.mando.pausa(true); m.umbral.ya = true; m.raiz.classList.add("pasa"); const [x, y] = aPatio(m.yo.x, m.yo.z), min = (Date.now() - (this.desde || Date.now())) / 60000; this.ab = false; this._duerme(false, true); m.sinYo = true; m._cuadro0(0.001); m._pinta(); j._limpiarGestos?.(yo); yo._cruza = true; j._caminar(yo, x0 + x, y, null, true); j._camLibre = false;
    requestAnimationFrame(() => j._caminar(yo, x0 + PORTON.x, PORTON.y - 20, () => { yo._cruza = false; if (!j.vivo || this.ab) return; j._caminar(yo, x0 + PORTON.x, PORTON.y - 130); j._mandarYo({ accion: "", mueble: "", lleva: yo.lleva || "" }); }, false, true, { corre: false, pasos: 1 })); setTimeout(() => { yo._cruza = false; }, 2500);
    const k = j.k, sl = lim(PORTON.x * k - L.clientWidth / 2, 0, L.scrollWidth - L.clientWidth), st = lim((PORTON.y + 60) * k - L.clientHeight / 2, 0, L.scrollHeight - L.clientHeight); await m.umbral.acaba(sl, st); if (!j.vivo) return;
    this.barra(false); L.scrollLeft = sl; L.scrollTop = st; m.umbral.suelta(); m.raiz.classList.remove("pasa"); try { m.salir(); } catch (e) { console.error("[mundo]", e); } m.sinYo = false; this._cierra = this._pasa = false; j._pintado = false; j._alDeslizar(); this._alVolver(min);
  }
  /** Ya en casa: lo que llegó mientras tanto, la hora de verdad y el mundo guardadito un rato. */
  _alVolver(min) {
    const j = this.j, r = this._r; this._r = null; if (r) j._recibir(r, false); else j._pintarCasa(j.sync.casa()); if (this.lej) this.pareja({ c: "mundo", t: -1 }, true); if (min > 1) j.necesidades?.sumar?.("diversion", 2); if (j._horaFuera != null) setTimeout(() => { if (j.vivo && !this.ab) { j._horaFuera = null; j._tiempo(); } }, 2600); this._guardado();
  }
  // (Lo del mundo se guarda un ratito, por si vuelven a salir; luego se suelta para no gastar memoria.)
  _guardado() { clearTimeout(this._tS); this._tS = setTimeout(() => { if (!this.ab && !this._abre && this.m) { const m = this.m; this.m = null; try { m.soltar(); } catch (e) { /* nada */ } } }, GUARDA); }

  async abrir() {
    const j = this.j; if (this.ab || this._abre || this._cierra) return; if (!hay3d()) return this._mirador(); if (this.vista() === "siempre" && this.estilo() === "pixel" && j.vistaCuarto === "jardin" && Math.abs(j.yo.gx - inicioDe("jardin") - PORTON.x) < 90 && j.yo.y > PORTON.y - 90) return this._cruza(); this._abre = true; clearTimeout(this._tS); const v = this._velo("Se abre el portón…"); j.sonar("mundo-porton", { volumen: 0.8 }); j.cerrarHoja?.(); j.mensajes?.barra?.(false);
    try {
      await new Promise((r) => setTimeout(r, 330)); if (!this.m) { const { Mundo } = await import("./mundo/index.js"); if (!j.vivo) return; this.son = new SonidoMundo(j.son); this.son.genero = [j.yo?.genero, j.suyo?.genero]; this.m = new Mundo(this._puente()); }
      await this.m.cargar((q) => v.va(q)); if (!j.vivo || !this.m) return; v.va(1);
      this.ab = true; this._duerme(true); const s = this.lej, h = s ? s.hora : num(j.horaDelDia?.() ?? 0.42) * 24; Object.assign(this.m.descubierto, this._lee()); await this.m.entrar({ x: 0, z: 26.4, rumbo: 0, hora: h }); this.desde = Date.now(); if (s) this.m.ponPareja(s); this.manda({}, true); this._cuenta(); this.barra(this.m.fijo);
      if (!this.vez) { this.vez = true; setTimeout(() => this.ab && this.m?.pista(this.m.fijo ? "Toca para caminar, como en casa · deja el dedo puesto y te sigue" : matchMedia("(pointer: coarse)").matches ? "Lado izquierdo: caminar · Lado derecho: mirar" : "W A S D para caminar · Mayús para correr · arrastra para mirar"), 1500); }
    } catch (e) { console.error("[mundo]", e); this._falla(); } finally { this._abre = false; v.quita(); }
  }
  _puente() {
    const j = this.j; return {
      raiz: j.raiz, nivel: this._nivel(), estilo: this.estilo(), guardaEstilo: (v) => { this._est = v; try { localStorage.setItem(ESTILO, v); } catch (e) { /* nada */ } }, reducido: matchMedia("(prefers-reduced-motion: reduce)").matches, son: this.son, ropa: () => ({ ...j.yo.ropa }), ropaPareja: () => ({ ...j.suyo.ropa }), clima: () => this._clima(), guarda: (k, t) => this._guarda(k, t), lee: () => this._lee(), manda: (d) => this.manda(d), salir: () => this.cerrar(), foto: (u) => this._foto(u),
      jardin: this._jardin(), vista: this.vista(), guardaVista: (v) => this._guardaVista(v), cuadrito: () => 1.76 * (j.k || 0.875), barra: (on) => this.barra(on), tapa: () => this._tapa(), libre: (on) => j._enfocarB?.classList.toggle("ver", on), lugar: (t, h) => this._lugar(t, h), llena: (k, n) => j.necesidades?.sumar(k, n), menuYo: (p) => this._menuYo(p), menuSuyo: (p) => this._menuSuyo(p), nombrePareja: () => (j.solo ? "" : j.pareja),
      atras: () => this.atras(), iniciales: () => [j.yo?.nombre || "", j.pareja || ""].map((n) => (String(n).trim()[0] || "").toUpperCase()).filter(Boolean).join(" + "), fallo: (k) => { if (k === "contexto") { this.baja = (this.baja || 0) + 1; aviso("El teléfono se quedó sin memoria de video: volvimos a casa", 4200); this._falla(false); } },
    };
  }
  _clima() { const v = this.j.sync?.casa()?.cuartos?.jardin; return v?.clima || (v?.lluvia ? "lluvia" : "sol"); }
  _falla(dice = true) { this.fallas++; const m = this.m; this.m = null; if (this.ab) this._vuelve(); try { m?.soltar(); } catch (e) { /* nada */ } this.son?.apaga(); if (dice) aviso("No se pudo abrir el camino. Intenta otra vez en un ratito.", 3600); }

  /** Ya cruzaste de regreso: otra vez en el jardín, junto al portón. */
  async cerrar() {
    if (!this.ab || this._cierra) return; { const m = this.m; if (m?.umbral?.on && !m._camb && Math.abs(m.yo.x) < 2.2 && m.yo.z < ORILLA + 1.2) return this._regresa(); } this._cierra = true; const v = this._velo("De vuelta en casa"); await new Promise((r) => setTimeout(r, 380));
    const min = (Date.now() - (this.desde || Date.now())) / 60000; try { this.m?.salir(); } catch (e) { console.error("[mundo]", e); } this._vuelve(); if (min > 1) this.j.necesidades?.sumar?.("diversion", 2); this._cierra = false; requestAnimationFrame(() => v.quita());
    this._guardado();
  }
  _vuelve() {
    const j = this.j, x0 = inicioDe("jardin"); this.barra(false); this.m?.umbral?.suelta(); this.ab = false; j._horaFuera = null; this._duerme(false); if (!j.vivo) return; j._tiempo(); const yo = j.yo; j._limpiarGestos?.(yo); j._mostrarCuarto("jardin", x0 + PORTON.x, PORTON.y); j._caminar(yo, x0 + PORTON.x, PORTON.y - 14, null, true); const r = this._r; this._r = null; if (r) j._recibir(r, false); else j._pintarCasa(j.sync.casa());
    if (this.lej) this.pareja({ c: "mundo", t: -1 }, true); setTimeout(() => { if (j.vivo && !this.ab) { j._caminar(yo, x0 + PORTON.x, PORTON.y - 130); j._mandarYo({ accion: "", mueble: "", lleva: yo.lleva || "" }); } }, 260);
  }
  /** La casita se duerme (o despierta): nada de lo que se mueve en ella gasta mientras estás afuera. */
  _duerme(on, sigue = false) {
    const j = this.j; j.raiz.classList.toggle("afuera", on); j.yo?.n.classList.toggle("cruzo", on);
    if (on) { if (!sigue) this._vive(false); j.espejos?.apagar(); j.reacciones?.apagar(); j.detalles?.apagar(); j.platicas?.apagar(); j.polvo?.apagar(); j.vida?.apagar(); j.ambiente?.apagar(); clearTimeout(j._tRayo); }
    else { j.animador?.prender(); j.espejos?.prender(); j.reacciones?.prender(); j.detalles?.prender(); j.platicas?.prender(); j.polvo?.prender(); j.vida?.prender(); j.capa?.prender(); j.reviveAmbiente(); j.viento?.prender(); j._reparar?.(); }
  }
  soltar() { clearTimeout(this._tS); this.barra(false); this._pasa = false; this.ab = false; const m = this.m; this.m = null; try { m?.soltar(); } catch (e) { /* nada */ } this.son?.apaga(); }

  /** «Atrás»: cierra lo que esté abierto; dos veces seguidas, regresa a casa. */
  atras() {
    const j = this.j, m = this.m; if (j.cerrarMenu() || j.cerrarHoja()) return true; if (j.mensajes?.abierto()) { j.mensajes.barra(false); return true; } if (m?._cierra) { m._cierra(); return true; } if (m?.meta?.L) { m.meta = null; m.pista("Aquí nos quedamos"); return true; } if (Date.now() < (this._dos || 0)) { this._dos = 0; this.cerrar(); return true; }
    this._dos = Date.now() + 2800; m?.pista("Otra vez «atrás» para volver a casa"); return true;
  }

  /* ── (Fase 132) Lo de siempre de la casita, también afuera ── */
  /** La barra de arriba, las necesidades y «Ver a mi monito» se mudan al mundo (son los mismos botones) y al volver regresan a su lugar. */
  barra(on) {
    const j = this.j; if (!!on === !!this._bar) return; if (on) { const m = this.m; if (!m?.raiz) return; const c = (this._bar = el("div.mu-casa")); m.raiz.append(c); m.raiz.classList.add("con-casa"); c.append(j.hudN); if (j.necesidades?.n && j.necesidades.n.parentNode !== j.hudN) c.append(j.necesidades.n); c.append(j._enfocarB); this._enf = j._enfocarB.classList.contains("ver"); j._enfocarB.classList.remove("ver"); m._li = null; j._medir?.(); clearInterval(this._tN); let t0 = performance.now(); this._tN = setInterval(() => { const t = performance.now(), dt = Math.min(5, (t - t0) / 1000); t0 = t; if (this.ab && !document.hidden) { this._necesita(dt); if (this.m?.umbral?.ve) { const a = Math.floor(j._horaFuera ?? -1); j._horaFuera = this.m.h; if (Math.floor(this.m.h) !== a) j._tiempo(); } } }, 1000); this._lug = ""; }
    else { clearInterval(this._tN); const c = this._bar; this._bar = null; j.flashN.after(j.hudN); const n = j.necesidades?.n; if (n && n.parentNode !== j.hudN) j.hudN.after(n); j.basuraN.after(j._enfocarB); j._enfocarB.classList.remove("ver"); c.remove(); this.m?.raiz?.classList.remove("con-casa"); }
  }
  /** Un toque en el mundo con algo abierto encima: sólo lo cierra. */
  _tapa() { const j = this.j; if (j.cerrarMenu()) return true; if (j.panel) { j.cerrarHoja(); return true; } return false; }
  _lugar(t, h) { const j = this.j; if (!this._bar) return; const e = this.lej ? ` · ${j.pareja} anda aquí` : ""; if (this._lug === t + h + e) return; this._lug = t + h + e; if (j.nombreN.textContent !== t) { j.nombreN.textContent = t; j._ajustaNombre(); } j.estadoN.textContent = h + e; j.estadoN.classList.toggle("aqui", !!this.lej); }
  enfoca() { this.m?.sie?.centra(); this.j.sonar("whoosh", { volumen: 0.4 }); }
  cuaderno() { this.m?.cuaderno(); }
  /** Lo que dice tu monito (o el suyo) sale en su globito de afuera. */
  dice(quien, t) { const m = this.m; if (!m) return; const o = quien === this.j.suyo ? m.pareja : m.mia; if (o) m.digo(String(t), o); else m.aviso(String(t), this.j.pareja, "mensaje"); }
  _punto(p) { this.j._puntoMenu = p; }
  _menuYo(p) {
    const j = this.j, m = this.m, ops = GESTOS.filter(([k]) => k !== "brinca").map(([k, t]) => [k, t, () => m.gesto(k)]); ops.unshift(["decir", "Decir algo", () => j.mensajes.barra(true)], m.sentado ? ["brinca", "Pararme", () => m.sentar(null)] : ["sentarse", "Sentarme", () => m.gesto("sienta")], ["brinca", "Brincar", () => { m.mando.brinca = true; }], ["selfie", "Tomar una foto", () => m.foto()]); if (m.sabe("antorcha")) ops.unshift(["sol", m.antorcha ? "Guardar la antorcha" : "Prender la antorcha", () => m.prendeAntorcha()]); this._punto(p); menuMonito(j, j.yo, ops, "Tú");
  }
  _menuSuyo(p) {
    const j = this.j, m = this.m, o = m.pareja, junto = (k) => () => { const f = () => m.gesto(k); if (m.lejosDe(o.x, o.z) < 1.5) f(); else m.irA(o.x, o.z, { r: 1.05, cosa: { get x() { return o.x; }, get z() { return o.z; }, r: 2, de: o, hace: f } }); }; this._punto(p);
    menuMonito(j, j.suyo, [["decir", "Platicar", () => j.mensajes.barra(true)], ["abrazo", "Abrazar", junto("abrazo")], ["beso", "Besito", junto("beso")], ["saluda", "Saludar", () => m.gesto("saluda")], ["volado", "Beso volado", () => m.gesto("volado")], ["corazon", "Corazón", () => m.gesto("corazon")], ["baila", "Bailar juntos", junto("baila")], ["selfie", "Foto juntos", () => { m.gesto("selfie"); setTimeout(() => this.ab && m.foto(), 700); }]], `Con ${j.pareja}`);
  }
  /** Lo que sale en «Más» estando afuera. */
  opciones() {
    const m = this.m; return [["mapa", "El cuaderno y el mapa", () => this.cuaderno()], ["selfie", "Tomar una foto", () => m.foto()], m.sabe("antorcha") ? ["sol", m.antorcha ? "Guardar la antorcha" : "Prender la antorcha", () => m.prendeAntorcha()] : null, ["girar", "Ver desde atrás de mi monito", () => this.ponVista("atras")], ["jardin", "Volver a casa caminando", () => this.aCasa()]].filter(Boolean);
  }
  aCasa() { const m = this.m; if (m.prof > 0.3) return m.pista("Primero hay que salir de la cueva"); m.viaja(0, 22.6, "casa", 0.6); }
  /** «Acomodar»: los muebles están en casa; te lleva y te abre el cajón. */
  acomodar() {
    const j = this.j, chip = (t, f) => el("button.ca-chip", { type: "button", text: t, onClick: () => { j.cerrarHoja(); f(); } }); hoja(j, "Acomodar", el("div.ca-deco", {}, [el("p.ca-nota", { text: "Los muebles y las plantas se acomodan en su casa y en su jardín." }), el("div.ca-ops", {}, [chip("Ir al jardín y acomodar", async () => { await this.cerrar(); setTimeout(() => this.j.vivo && !this.ab && this.j._editar(true), 900); }), chip("Volver a casa caminando", () => this.aCasa())])]), "acomodar-afuera");
  }
  /** Cada segundo: las necesidades bajan igual que en casa, y se llenan con lo que haces afuera. */
  _necesita(dt) { const j = this.j, m = this.m, n = j.necesidades; if (!n || !m?.vivo) return; n.ticAfuera(dt, { sueno: m.sentado?.sueno ? 0.5 : 0, ducha: m.c.nada ? 1 : m.C.lluvia > 0.5 && !m.dentroDe ? 0.12 : 0, diversion: m.c.nada ? 0.4 : m.meta || m.c.vel > 0.5 ? 0.045 : 0 }, (t, k) => { if (!m.sentado && !m._cierra) { m.digo(t); if (k === "sueno") m.m.gesto("estira", { veces: 1 }); } }); }
  /** Tocaste una barrita: a dónde ir por eso. */
  ayuda(k) {
    const m = this.m, N = NECESIDADES.find((x) => x[0] === k), D = { hambre: [["la fonda", "fonda"], ["el café", "cafe"], ["la panadería", "panaderia"], ["la palapa", "palapa"]], sed: [["el café", "cafe"], ["la fonda", "fonda"], ["la palapa", "palapa"]], bano: [["la fonda", "fonda"], ["el café", "cafe"]], ducha: [["el lago", 0, -284, -118], ["el mar", 0, 128, 446]], sueno: [["la hamaca de la playa", "palapa", -10.5, 6.4]], diversion: [["la plaza", 0, 340, 8], ["el columpio del bosque", 0, -112, -193], ["la playa", 0, 130, 424], ["el lago", 0, -284, -118]] }[k] || []; let b = null, mi = 1e9;
    for (const [t, id, x, z] of D) { const e = id && m.lugarDe(id), P = e ? [e[0] + (x || 0), e[1] + (z || 0)] : id ? null : [x, z]; if (!P) continue; const d = m.lejosDe(P[0], P[1]); if (d < mi) { mi = d; b = [t, P]; } } const C = { hambre: "En el pueblo hay dónde comer", sed: "Un café, unos cocos…", bano: "Pídanlo prestado en la fonda o el café", ducha: "Un chapuzón", sueno: "Un descansito", diversion: "Algo que hacer" }[k]; if (!b) return aviso(N ? N[2] : "", 3000);
    const j = this.j; hoja(j, N ? N[1] : "", el("div.ca-deco", {}, [el("p.ca-nota", { text: C + "." }), el("div.ca-ops", {}, [el("button.ca-chip.on", { type: "button", text: `Caminar a ${b[0]}`, onClick: () => { j.cerrarHoja(); m.viaja(b[1][0], b[1][1], b[0], 1.6); } }), el("button.ca-chip", { type: "button", text: "Volver a casa", onClick: () => { j.cerrarHoja(); this.aCasa(); } })])]), "ayuda-afuera");
  }
  /** La hora que pongan en «El clima y la hora», también afuera. */
  ponHora(k) { const m = this.m, d = new Date(); if (m) m.horaMeta = { dia: 12, tarde: 18.4, noche: 21.8 }[k] ?? d.getHours() + d.getMinutes() / 60; }
  /** Dónde se ve tu monito (para la burbujita de escribir): un rectángulo de la pantalla. */
  cajaYo() { const m = this.m; if (!m?.fijo) return null; const P = m.sie.punto(m.yo, {}), u = m._uni(), R = m.raiz.getBoundingClientRect(); return { left: R.left + P.x - 0.5 * u, right: R.left + P.x + 0.5 * u, top: R.top + P.y - 2.1 * u, bottom: R.top + P.y, width: u, height: 2.1 * u }; }

  /* ── Tu monito, para tu amorcito ── */
  manda(d = {}, ya = false) {
    const j = this.j, m = this.m; if (!this.ab || !m) return; if (d.ropa) m.viste(d.ropa); const e = m.estado(), t = performance.now(), algo = d.dice || d.ev || d.ropa; if (!algo && !ya) { const min = this.lej ? ESPERA.juntos : ESPERA.sola; clearTimeout(this._tM); if (t - this.ult < min) { this._tM = setTimeout(() => this.manda({}, true), min - (t - this.ult) + 20); return; } } if (j.solo && !ya && !algo) return;
    this.ult = t; const g = Math.round((((e.rumbo * 180) / Math.PI) % 360 + 360) % 360), x = {}; for (const k of ["dice", "ev", "ropa"]) if (d[k]) x[k] = d[k];
    j.sync?.yo({ c: "mundo", x: lim(Math.round((e.x + 960) * 100) / 10, 0, 19200), y: lim(Math.round((e.z + 960) * 10) / 10, 0, 1920), mira: Math.sin(e.rumbo) < 0 ? -1 : 1, accion: e.sentado ? "sentado" : "", postura: "normal", lleva: e.antorcha ? "antorcha" : "", mueble: `m${g}.${Math.round(e.y * 2)}.${e.vel > 0.2 ? 1 : 0}.${Math.round(e.hora * 100)}${e.coche || ""}`, ...x });
  }
  _abreDato(p) { const par = String(p.mueble || "").slice(1).split("."), [g, y, v, h] = par.map(num), co = /^[0-9a-b][0-9a-f]{3}$/.test(par[4] || "") ? [["sedan", "sedan2", "guayin", "taxi", "pickup", "van", "camion", "compacto", "jeep", "vocho", "combi", "moto"][parseInt(par[4][0], 16)], "#" + par[4].slice(1).replace(/./g, "$&$&")] : null, mon = /^c00([0-2])$/.exec(par[4] || ""), ar = /^d([0-3])([01])([0-2])$/.exec(par[4] || ""); return { coche: co, monta: mon ? ["caballo", "yegua", "burro"][+mon[1]] : null, arma: ar ? [+ar[1], +ar[2], +ar[3]] : null, x: num(p.x) / 10 - 960, z: num(p.y) - 960, y: y / 2, rumbo: (g * Math.PI) / 180, vel: v, hora: lim(h / 100, 0, 24) % 24, antorcha: p.lleva === "antorcha", postura: p.accion === "sentado" ? "sentado" : "", alto: 0.42 }; }

  /** Lo que llega del servidor mientras andas afuera (la casita no se toca: se pone al día al volver). */
  recibir(r) {
    const j = this.j, m = this.m; this._r = r; if (r.voz?.length) j.voz?.recibir(r.voz); if (!m) return; const nuevos = this._lee(); for (const k in nuevos) if (!m.descubierto[k]) { m.descubierto[k] = nuevos[k]; m._lib?.classList.add("nuevo"); if (k === "antorcha" && m.btL) m.btL.hidden = false; }
    if (Array.isArray(r.msgs)) { const M = j.mensajes, antes = M.ult || 0; for (const q of r.msgs) if (+q.id > antes && !q.mio) { const t = String(q.texto || ""); if (q.tipo === "carta") this.son?.toca("carta-llega"); else this.son?.toca("mensaje-llega"); if (q.tipo !== "carta" && m.pareja?.ve && m.lejosDe(m.pareja.x, m.pareja.z) < 30) m.digo(t, m.pareja); else m.aviso(q.tipo === "carta" ? "Te dejó una cartita en el buzón" : t.length > 90 ? t.slice(0, 88) + "…" : t, j.pareja, "mensaje"); } M.callado = true; try { M.recibir(r.msgs, false); } finally { M.callado = false; } }
    j._parejaAqui = !!r.pareja_aqui; const p = r.pareja; if (!p) return; if (p.ropa && JSON.stringify(p.ropa) !== j.suyo._ropaVista) { const r0 = JSON.stringify(j.suyo.ropa); j.suyo.ropa = { ...j.suyo.ropa, ...p.ropa }; if (m.pareja && JSON.stringify(j.suyo.ropa) !== r0) m.visteA(j.suyo.ropa); }
    const va = p.c === "mundo" && r.pareja_aqui; if (va) { const e = this._abreDato(p), era = !!this.lej; this.lej = e; m.ponPareja(e); this._hora(e.hora); if (!era) { m.aviso(`${j.pareja} salió a caminar`, this._donde(e)); this.manda({}, true); } } else if (this.lej) { this.lej = null; m.ponPareja(null); m.aviso(r.pareja_aqui ? `${j.pareja} volvió a casa` : `${j.pareja} se fue a descansar`); }
    // (Fase 132) Si el jardín se alcanza a ver desde afuera, ahí también está al día: o anda en el jardín, o anda acá; nunca en los dos.
    { const s = j.suyo; s.n.classList.toggle("ausente", !r.pareja_aqui); if (va) { if (!s.fuera) { s.fuera = true; s.n.hidden = true; } } else { if (s.fuera) { s.fuera = false; if (!j.solo) s.n.hidden = false; j._caminar(s, inicioDe("jardin") + PORTON.x, PORTON.y - 10, null, true); } if (m.umbral?.ve) { const a = s.evAt; if (p.ev?.at) s.evAt = p.ev.at; j._mueveSuyo(p, false); if (a && p.ev?.at !== a && p.ev?.k === "gesto") j._evento?.(p.ev); } } }
    if (p.ev?.at && p.ev.at !== this.evAt) { const antes = this.evAt; this.evAt = p.ev.at; if (antes && va && p.ev.k === "gesto" && p.ev.t === "tiro" && m.pareja) m.armas?.tiroSuyo(); else if (antes && va && p.ev.k === "gesto" && m.pareja) { m.pareja.m.gesto(String(p.ev.t), { veces: 3 }); const D = Math.hypot(m.pareja.x - m.yo.x, m.pareja.z - m.yo.z); if (D < 2.4 && /abrazo|beso/.test(p.ev.t)) { m.m.gesto(String(p.ev.t), { veces: 2 }); this.son?.beso(); } } }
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
