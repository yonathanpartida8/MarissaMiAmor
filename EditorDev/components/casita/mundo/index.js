/**
 * (Fase 131) EL MUNDO: sales caminando por el portón del patio y sigues hasta donde quieras — el camino, el bosque, la cueva, el
 * pueblo, las carreteras y el mar — sin pantallas de por medio. Aquí vive el corazón: tu monito, la cámara, la hora, el clima, qué
 * se dibuja y qué se trae según por dónde andas. Cada región está en su archivo.
 */
import { THREE, U, LUCES, ponFina, ponEscala, lim, mix, suave, hacia, giroCorto, respira, bin, json, url, ESTILO, esPixel, ponEstilo, olvidaEstilo } from "./base.js";
import { Pantalla } from "./pixel.js";
import { SITIOS, PLANTADOS, orilla } from "./trazo.js";
import { Terreno } from "./terreno.js";
import { Cielo } from "./cielo.js";
import { Agua3D } from "./agua3d.js";
import { Plantas } from "./plantas.js";
import { Fisica, Cuerpo } from "./fisica.js";
import { Monito } from "./monito.js";
import { Mando, boton, el } from "./mando.js";
import { Halos, Aire, Nubecitas } from "./particulas.js";
import { olvidar } from "./utileria.js";
import { modelo } from "../monito3d.js";

/** Las regiones: qué archivo, desde dónde conviene traerla. (Se traen solas, en orden de lo cerca que estén.) */
const REGIONES = [
  ["patio", () => import("./patio3.js"), 0, 10], ["bosque", () => import("./bosque.js"), -200, -220], ["camino", () => import("./camino.js"), 60, 74], ["campo", () => import("./campo.js"), 172, -150], ["pueblo", () => import("./pueblo.js"), 340, 0], ["cueva", () => import("./cueva.js"), -60, -420], ["costa", () => import("./costa.js"), 60, 420],
  ["gente", () => import("./gente.js"), 340, 10, "pueblo"], ["trafico", () => import("./trafico.js"), 60, 80, "camino"], ["fauna", () => import("./fauna.js"), -120, -160, "bosque"], ["misterio", () => import("./misterio.js"), -260, -300, "cueva"],
];
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V3(), _b = V3(), _f = new THREE.Frustum(), _m = new THREE.Matrix4();

/** Trae al teléfono lo que hará falta (sin armar nada): mientras andas en el jardín. */
export function adelanta(estilo = "pixel") { for (const n of ["relieve.bin", "piso1.webp", "piso2.webp", "copa.bin", "siembra.bin", "cueva.json", "cueva.bin", ...(estilo === "pixel" ? ["px/suelo.webp", "px/muro.webp", "px/arboles.webp", "px/arboles.json", "px/matas.webp", "px/matas.json", "px/nubes.webp"] : ["suelo.webp", "sueloN.webp", "arboles.glb", "arboles.webp", "matas.webp", "matas.json"])]) fetch(url(n), { priority: "low" }).then((r) => r.arrayBuffer()).catch(() => { /* ya vendrá */ }); return true; }

export class Mundo {
  /** p: el puente con la casita { raiz, nivel, ropa, ropaPareja, clima, manda, guarda, lee, salir, son, nombre, nombrePareja, reducido } */
  constructor(p) { this.p = p; ESTILO.v = p.estilo === "real" ? "real" : "pixel"; this.nivel = p.nivel ?? 1; this.cosas = []; this.luces = []; this.reg = {}; this.listas = new Set(); this.h = 10; this.velH = 24 / 3600; this.dentroDe = null; this.prof = 0; this.zona = { bosque: 0, campo: 0, bruma: 0, tono: null, hondura: 0 }; this.descubierto = {}; this.burbujas = []; this.vivo = false; this.quieto = 0; this.antorcha = false; this.exp = 0.8; this.avisos = []; this.mov = 0; }

  /* ═══════════ Traer y armar ═══════════ */
  async cargar(avance = () => {}) {
    if (this._carga) return this._carga; this._carga = (async () => {
      const n = this.nivel, raiz = (this.raiz = el("div.mu", [], { role: "application", "aria-label": "El mundo de afuera" })), cv = (this.cv = document.createElement("canvas")); cv.className = "mu-lienzo"; raiz.append(cv); this.hud = el("div.mu-hud"); this.capa = el("div.mu-globos"); raiz.append(this.capa, this.hud);
      ponFina(n > 0); ponEscala(n > 0 ? 1 : 0.5); const R = (this.R = new THREE.WebGLRenderer({ canvas: cv, antialias: n > 0, powerPreference: "high-performance", stencil: false })); R.debug.checkShaderErrors = !!this.p.prueba; R.shadowMap.enabled = true; R.shadowMap.type = THREE.BasicShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.8; R.info.autoReset = false; this.px = new Pantalla(R); raiz.classList.toggle("px", esPixel());
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.perdido = true; this.p.fallo?.("contexto"); });
      this.E = new THREE.Scene(); this.nada = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); this.E.matrixWorldAutoUpdate = true; this.cam = new THREE.PerspectiveCamera(56, 1, 0.12, 2600); this.cm = { yaw: 0, pit: 0.22, dist: 5.2, real: 5.2, foco: V3(), v: V3() }; this.yo = V3(); avance(0.1);
      const T = (this.T = new Terreno()), P = (this.P = new Plantas()); const [, , inf, cu] = await Promise.all([T.cargar(n), P.cargar(n), json("cueva.json"), bin("cueva.bin")]); avance(0.55); if (this.muerto) return; this.infCueva = inf; T.armar(this.E, n); await respira();
      this.F = new Fisica(T); this.F.ponCueva(cu, inf); this.C = new Cielo(this.E, n); this.A = new Agua3D(this.E, T, n); await respira(); this.halos = new Halos(this.E, n > 0 ? 200 : 110); this.nub = new Nubecitas(this.E, n > 0 ? 220 : 120); this.aire = new Aire(this.E, n, T); avance(0.65);
      const pat = await REGIONES[0][1](); this.reg.patio = await pat.armar(this); this.listas.add("patio"); avance(0.75); for (const q of PLANTADOS) P.planta(...q); await P.armar(this.E, T, R); for (const [x, z, r] of P.choques) this.F.redondo(x, z, r); await respira(); avance(0.85);
      const ropa = this.p.ropa(); this.c = new Cuerpo(this.F); this.m = new Monito(this.E, await modelo(ropa), { ropa, extra: true }); this.mia = { m: this.m, c: this.c, txt: null }; this.descubierto = this.p.lee?.() || {}; this._hud(); this.mando = new Mando(raiz, cv); this.mando.pausa(true); this.mando.tecla = (k) => this._tecla(k); this._mide(); avance(0.95);
      this._ro = new ResizeObserver(() => this._mide()); return true;
    })(); return this._carga;
  }
  /** Se traen las regiones que faltan, de la más cerca a la más lejos, sin atorar el cuadro. */
  async _sigue() {
    if (this._tray) return; this._tray = true; try { for (;;) { if (this.muerto) return; const F = REGIONES.filter(([k, , , , antes]) => !this.listas.has(k) && (!antes || this.listas.has(antes))).sort((a, b) => Math.hypot(a[2] - this.yo.x, a[3] - this.yo.z) - Math.hypot(b[2] - this.yo.x, b[3] - this.yo.z)); if (!F.length) break; const [k, trae] = F[0]; this.listas.add(k); try { const q = await trae(); if (this.muerto) return; this.reg[k] = (await q.armar(this)) || {}; this._sombraYa = 3; } catch (e) { console.warn("región", k, e); this.p.fallo?.(k, e); } await new Promise((r) => setTimeout(r, 60)); } this.completo = true; } finally { this._tray = false; }
  }
  /** Entra al mundo: desde el portón (o donde se diga). */
  async entrar({ x = 0, z = 26.4, rumbo = 0, hora = null } = {}) {
    await this.cargar(); if (this.muerto) return; (this.p.donde || this.p.raiz).append(this.raiz); this._ro.observe(this.raiz); this._mide(); this.c.pon(x, this.T.alto(x, z), z); this.m.rumbo = rumbo; this.cm.yaw = rumbo + Math.PI; this.cm.pit = 0.2; this.cm.foco.set(x, this.c.y + 1.2, z); this.yo.set(x, this.c.y, z); if (hora != null) this.h = hora; this.zona.sitio = null; this.vivo = true; this.mando.pausa(false); this._salio = z > 24; this.t0 = 0; U.uT.value = U.uT.value || 10; this.C.clima = this._clima(); for (let i = 0; i < 24; i++) this.C.paso(0.5, this.h, this.yo, this.cam, this.zona); const pr = this.m.mat; this._cuadro0(0.016); try { await this.R.compileAsync(this.E, this.cam); } catch (e) { /* se compila al vuelo */ } this._pinta(); this.p.son?.entra?.(this); this._sigue(); this._raf ||= requestAnimationFrame((t) => this._cuadro(t)); this.raiz.classList.add("lista"); return true;
  }
  /** Sale (de vuelta al patio): se queda todo guardadito por si vuelves a salir. */
  salir() { this.vivo = false; if (this._raf) cancelAnimationFrame(this._raf); this._raf = 0; this.mando.pausa(true); this.m.suelta(); this.p.son?.sale?.(this); this.raiz.classList.remove("lista"); this.raiz.remove(); this._ro.disconnect(); this._cierra?.(); }
  soltar() { this.muerto = true; if (this.vivo) this.salir(); for (const k in this.reg) try { this.reg[k]?.soltar?.(); } catch (e) { /* nada */ } this.mando?.soltar(); this.E?.traverse((o) => { o.geometry?.dispose?.(); const L = [].concat(o.material || []); for (const m of L) { m.dispose?.(); } }); olvidar(); for (const k of ["uCopa", "uAlt", "uAltL", "uPiso1", "uPiso2", "uRuido"]) { U[k].value?.dispose?.(); U[k].value = null; } this.px?.soltar(); olvidaEstilo(); this.R?.dispose(); this.R?.forceContextLoss?.(); this.raiz?.remove(); }
  _mide() { const r = this.raiz.isConnected ? this.raiz.getBoundingClientRect() : { width: 800, height: 450 }; this.w = Math.max(2, r.width); this.hh = Math.max(2, r.height); this.prMax = Math.min(devicePixelRatio || 1, this.nivel > 1 ? 2 : this.nivel > 0 ? 1.5 : 1.15); this.pr = Math.min(this.pr || this.prMax, this.prMax); const st = this.cv.style; if (esPixel()) { const q = Pantalla.cuadritos(this.w, this.hh, devicePixelRatio || 1); this.R.setPixelRatio(1); this.R.setSize(q.w, q.h, false); this.px.mide(q.w, q.h); st.width = q.w * q.lado + "px"; st.height = q.h * q.lado + "px"; } else { this.R.setPixelRatio(this.pr); this.R.setSize(this.w, this.hh, false); st.width = st.height = ""; } this.cam.aspect = this.w / this.hh; this.cam.fov = this.cam.aspect < 0.8 ? 68 : 56; U.uCuad.value = (2 * Math.tan((this.cam.fov * Math.PI) / 360)) / this.cv.height; this.cam.updateProjectionMatrix(); }

  /* ═══════════ Para las regiones ═══════════ */
  /** Una luz (farol, foco, fogata). c: color, f: fuerza (número o función), noche: sólo cuando oscurece. */
  luz(x, y, z, { r = 9, c = [1, 0.68, 0.34], f = 1, noche = true, halo = 0.5, dentro = false } = {}) { const l = { x, y, z, r, c, f, noche, halo, dentro, on: true }; this.luces.push(l); return l; }
  /** Algo con lo que se puede hacer algo. */
  cosa(o) { this.cosas.push(o); return o; }
  quitaCosa(o) { const i = this.cosas.indexOf(o); if (i >= 0) this.cosas.splice(i, 1); }
  suelo(x, z, y = 999) { return this.F.suelo(x, z, y)?.y ?? this.T.alto(x, z); }
  suena(n, x, y, z, o) { return this.p.son?.en?.(n, x, y, z, o); }
  lejosDe(x, z) { return Math.hypot(x - this.yo.x, z - this.yo.z); }
  /** Un globito sobre alguien: `q` da su punto en el mundo. */
  globo(q, txt, { seg = 0, tono = "" } = {}) { if (q._glo) q._glo.quita(); const e = el("div.mu-globo" + (tono ? "." + tono : ""), el("span", txt)); this.capa.append(e); const g = { e, q, t: seg || 1.6 + txt.length * 0.062, quita: () => { g.t = -1; e.remove(); this.burbujas = this.burbujas.filter((b) => b !== g); if (q._glo === g) q._glo = null; } }; q._glo = g; this.burbujas.push(g); return g; }
  aviso(txt, sub = "", clase = "") { const e = el("div.mu-aviso" + (clase ? "." + clase : ""), [el("b", txt), sub ? el("small", sub) : null], { role: "status" }); this.hud.append(e); this.avisos.push(e); if (this.avisos.length > 2) this.avisos.shift().remove(); setTimeout(() => { e.classList.add("va"); setTimeout(() => { e.remove(); this.avisos = this.avisos.filter((q) => q !== e); }, 700); }, 3800); }
  /** Algo que se descubre (se guarda para los dos). */
  descubre(k, nombre, secreto = false) { if (this.descubierto[k]) return false; this.descubierto[k] = Math.floor(Date.now() / 1000); this.p.guarda?.(k, this.descubierto[k]); this.aviso(nombre, secreto ? "Encontraste un secreto" : "Lugar nuevo en su cuaderno", secreto ? "secreto" : ""); this.p.son?.descubre?.(secreto); this._lib?.classList.add("nuevo"); return true; }
  sabe(k) { return !!this.descubierto[k]; }
  /** Por dónde anda alguien (para contarlo con palabras). */
  sitioDe(x, z) { let s = null; for (const [, n, sx, sz, r, sec] of SITIOS) if (!sec && Math.hypot(sx - x, sz - z) < r + 24 && (!s || r < s[1])) s = [n, r]; return s ? s[0].replace(/^(El|La|Los|Las) /, (a) => a.toLowerCase()) : this.T?.pinta(x, z).bosque > 0.4 ? "el bosque" : "el campo"; }

  /* ═══════════ La pantalla ═══════════ */
  _hud() {
    this.btB = boton("brinca", "", () => { this.mando.brinca = true; }, "mu-brinca"); this.btB.title = "Brincar"; this.btB.setAttribute("aria-label", "Brincar"); this.btH = el("button.mu-hace", [boton("hace", "", () => {}).firstChild, el("span", "")], { type: "button", on: { click: (e) => { e.stopPropagation(); this.mando.hace = true; } } }); this.btH.hidden = true;
    this._lib = boton("libro", "Cuaderno", () => this.cuaderno()); this.btG = boton("gesto", "Gestos", () => this._gestos()); this.btD = boton("habla", "Decir", () => this._decir()); this.btF = boton("foto", "Foto", () => this.foto()); this.btL = boton("luz", "Antorcha", () => this.prendeAntorcha(), "mu-luz"); this.btL.hidden = !this.descubierto.antorcha;
    this.lugarT = el("div.mu-lugar", [el("b", ""), el("small", "")]); this.hud.append(this.lugarT, el("div.mu-arriba", [this._lib, this.btG, this.btD, this.btF, this.btL]), el("div.mu-abajo", [this.btH, this.btB]));
  }
  _tecla(k) { if (k === "c" || k === "m") this.cuaderno(); else if (k === "g") this._gestos(); else if (k === "t") { setTimeout(() => this._decir(), 0); } else if (k === "f") this.prendeAntorcha(); else if (k === "v") this.ponEstilo(this.estilo === "pixel" ? "real" : "pixel"); else if (k === "Escape") { if (this._cierra) this._cierra(); else this.p.atras?.(); } }
  _panel(cl, h) { this._cierra?.(); const e = el("div.mu-panel." + cl, h); const c = () => { e.remove(); this._cierra = null; this.mando.pausa(false); this.cv.focus?.(); }; e.append(boton("x", "Cerrar", c, "mu-x")); this.raiz.append(e); this._cierra = c; this.mando.pausa(true); return e; }
  async cuaderno() { const { abrir } = await import("./cuaderno.js"); this._lib.classList.remove("nuevo"); abrir(this); }
  _gestos() { if (this._cierra) return this._cierra(); const L = [["saluda", "Saludar"], ["baila", "Bailar"], ["volado", "Beso volado"], ["corazon", "Corazón"], ["abrazo", "Abrazar"], ["beso", "Besito"], ["aplaude", "Aplaudir"], ["rie", "Reír"], ["piensa", "Pensar"], ["estira", "Estirarse"], ["selfie", "Selfie"], ["sienta", "Sentarse"]]; const e = this._panel("mu-gestos", [el("div.mu-fila", L.map(([k, t]) => el("button.mu-chip", t, { type: "button", on: { click: () => { this._cierra?.(); this.gesto(k); } } })))]); return e; }
  _decir() { if (this._cierra) this._cierra(); const i = el("input", [], { type: "text", maxLength: 60, placeholder: "Dile algo…", "aria-label": "Decir algo", autocomplete: "off" }), f = el("form", [i, el("button.mu-chip", "Decir", { type: "submit" })], { on: { submit: (ev) => { ev.preventDefault(); const t = i.value.trim().slice(0, 60); this._cierra?.(); if (t) { this.digo(t); this.p.manda?.({ dice: t }); } } } }); this._panel("mu-decir", [f]); i.focus(); }
  digo(t, quien = this.mia) { quien.m.habla = 0.5 + t.length * 0.05; this.globo({ punto: (r) => quien.m.punto(12, r) }, t, { tono: quien === this.mia ? "mio" : "suyo" }); this.p.son?.voz?.(quien === this.mia ? 0 : 1, t, quien.m.pos); }
  gesto(k) { if (k === "sienta") { this.sentar(this.sentado ? null : { x: this.yo.x, y: this.yo.y, z: this.yo.z, alto: 0.02, libre: true }); return; } const v = { baila: 6, aplaude: 4, rie: 3, saluda: 3, piensa: 3 }[k] || 2; this.m.gesto(k, { veces: v }); this.p.manda?.({ ev: { k: "gesto", t: k } }); const o = this.pareja; if (o?.ve && Math.hypot(o.m.pos.x - this.yo.x, o.m.pos.z - this.yo.z) < 2.2 && /abrazo|beso/.test(k)) { const a = Math.atan2(o.m.pos.x - this.yo.x, o.m.pos.z - this.yo.z); this.m.rumbo = a; o.m.gesto(k, { veces: v }); this.p.son?.beso?.(); } }
  /** Sentarse en algo: { x, y, z, rumbo, alto }. */
  sentar(o) { if (!o) { if (this.sentado) { const s = this.sentado; this.sentado = null; if (s.sale) this.c.pon(s.sale[0], s.y, s.sale[1]); } return; } this.sentado = o; this.c.vx = this.c.vz = 0; this.c.x = o.x; this.c.z = o.z; if (o.y != null) this.c.y = o.y; if (o.rumbo != null) this.m.rumbo = o.rumbo; this.pista(o.pista || "Muévete para levantarte"); }
  pista(t) { if (this._pi) this._pi.remove(); const e = (this._pi = el("div.mu-pista", t)); this.hud.append(e); setTimeout(() => { if (this._pi === e) this._pi = null; e.remove(); }, 3600); }
  foto() { this._foto = true; }
  prendeAntorcha(v = !this.antorcha) { if (!this.descubierto.antorcha) return; this.antorcha = v; this.p.son?.antorcha?.(v); this.btL.classList.toggle("on", v); this.reg.cueva?.prende?.(v); this.p.manda?.(); }

  /* ═══════════ Cada cuadro ═══════════ */
  _cuadro(t) {
    this._raf = 0; if (!this.vivo || this.muerto) return; this._raf = requestAnimationFrame((q) => this._cuadro(q)); if (document.hidden || this.perdido) return; const cru = this.t0 ? (t - this.t0) / 1000 : 0.016; this.t0 = t; const dt = Math.min(0.05, Math.max(0.001, cru)); this._ritmo(cru);
    try { this._cuadro0(dt); this._pinta(); } catch (e) { if (!this._mal) { this._mal = 1; console.error("mundo", e); this.p.fallo?.("cuadro", e); } }
  }
  _ritmo(dt) { if (dt > 0.5 || this.p.fijo) return; this._su = (this._su || 0) + dt; this._nu = (this._nu || 0) + 1; if (this._su < 1.6) return; const ms = (this._su / this._nu) * 1000; this._su = this._nu = 0; this.ms = ms; const min = this.nivel > 1 ? 1 : 0.72, px = esPixel(); let p = this.pr; /* (En pixel art el lienzo ya es chiquito: el tamaño del cuadrito no se toca, sólo el detalle de lejos.) */ if (px) this._bien = 0; else if (ms > 24 && p > min) p = Math.max(min, p * (ms > 34 ? 0.82 : 0.9)); else if (ms < 17.6 && p < this.prMax) { if (++this._bien > 3) { p = Math.min(this.prMax, p * 1.08); this._bien = 0; } } else this._bien = 0; if (Math.abs(p - this.pr) > 0.01) { this.pr = p; this.R.setPixelRatio(p); this.R.setSize(this.w, this.hh, false); } this.cal = hacia(this.cal ?? 1, ms > 30 && (px || this.pr <= min + 0.01) ? 0.72 : 1, 0.5, 1); }
  _clima() { const c = this.p.clima?.() || "sol"; if (this.climaFijo) return this.climaFijo; if (c === "lluvia") return "lluvia"; if (c === "tormenta" || c === "extra") return "tormenta"; const k = Math.floor(Date.now() / 1000 / 540), q = Math.abs(Math.sin(k * 127.1) * 43758.5) % 1; return q < 0.52 ? "sol" : q < 0.68 ? "nublado" : q < 0.82 ? "viento" : q < 0.91 ? "niebla" : "llovizna"; }
  _cuadro0(dt) {
    U.uT.value += dt; this.h = (this.h + dt * this.velH) % 24; if (this.horaMeta != null) { const d = ((this.horaMeta - this.h + 36) % 24) - 12; if (d < 0.02) this.horaMeta = null; else this.h = (this.h + Math.min(d, dt * 1.1)) % 24; } if ((this._tc = (this._tc || 0) - dt) <= 0) { this._tc = 5; this.C.clima = this._clima(); } const q = this.mando.vivo ? this.mando.leer(dt) : { x: 0, y: 0, f: 0, cx: 0, cy: 0, zoom: 0 }; if (this.noche == null) this.noche = 0; this.noche = U.uNoche.value;
    this._mueve(dt, q); this._camara(dt, q); const y = this.yo; U.uYo.value.copy(y); this._zona(dt); this.C.techo = !!this.dentroDe || this.prof > 0.3; this.C.paso(dt, this.h, y, this.cam, this.zona);
    if (this.pareja) this._pareja(dt); this.halos.empieza(); for (const k in this.reg) { const r = this.reg[k]; if (r?.paso) r.paso(dt, this); } this._luces(dt); this.halos.acaba(); this.nub.paso(dt); this.aire.paso(dt, this.zona, this.noche, this.C.lluvia, Math.max(this.prof, this.dentroDe ? 1 : 0)); this._cosas(dt, q); this._globos(dt); this.p.son?.paso?.(dt, this); this._manda(dt);
  }
  _mueve(dt, q) {
    const c = this.c, cy = Math.cos(this.cm.yaw), sy = Math.sin(this.cm.yaw); let dx = q.x * cy - q.y * sy, dz = -q.x * sy - q.y * cy, f = Math.min(1, Math.hypot(q.x, q.y));
    if (q.toque) this._toque(q.toque); if (f > 0.08) this.meta = null; else if (this.meta) { const ex = this.meta.x - c.x, ez = this.meta.z - c.z, d = Math.hypot(ex, ez), pa = Math.hypot(c.x - (this.meta.ux ?? 1e9), c.z - (this.meta.uz ?? 1e9)); this.meta.t = (this.meta.t || 0) + dt; if (this.meta.t > 0.5) { this.meta.t = 0; if (pa < 0.12) d > 1.2 && (this.meta.mal = (this.meta.mal || 0) + 1); this.meta.ux = c.x; this.meta.uz = c.z; } if (d < (this.meta.r || 0.25) || this.meta.mal > 1) { const o = this.meta.cosa; this.meta = null; if (o && Math.hypot(o.x - c.x, o.z - c.z) < (o.r || 1.6) + 0.5) this._hacer(o); } else { dx = ex / d; dz = ez / d; f = 1; q = { ...q, corre: d > 7 }; } } else { dx = dz = 0; }
    if (this.sentado) { if ((f > 0.3 && !this.sentado.fijo) || q.brinca) { this.sentar(null); } else { this.m.pos.set(this.sentado.x, this.sentado.y, this.sentado.z); this.sentado.sigue?.(this.m, dt, q); this.yo.copy(this.m.pos); this.m.paso(dt, { vel: 0, sienta: this.sentado.alto ?? 0.45, antorcha: this.antorcha }); this.quieto += dt; return; } }
    const l = Math.hypot(dx, dz) || 1, casa = !!this.dentroDe; let v = f < 0.08 ? 0 : q.corre && !this.lento ? (casa ? 3.7 : this.prof > 0.5 ? 4.6 : 6.3) : mix(1.1, casa ? 2.3 : 3, f); const ho = c.hondo; if (c.nada) v = v > 0 ? (q.corre ? 2.5 : 1.6) : 0; else if (ho > 0.25) v *= mix(1, 0.45, lim((ho - 0.25) / 0.9)); if (this.F.T.alto && !c.aire && v > 0) { const n = this.T.normal(c.x, c.z, _a), su = -(n.x * dx + n.z * dz) / l; if (c.piso?.t === "tierra" && su > 0) v *= 1 - Math.min(0.45, su * 0.75); }
    // (La corriente del mar te regresa a la orilla si te vas muy adentro.)
    if (c.nada && c.z > 300) { const l2 = c.z - orilla(lim(c.x, -590, 590)); if (l2 > 34) { c.vz -= (l2 - 34) * 0.12 * dt * 6; if (l2 > 46) c.z -= (l2 - 46) * dt; if (!this._corr && l2 > 40) { this._corr = 1; this.pista("La corriente te regresa a la orilla"); } } else this._corr = 0; } else if (c.nada && this.T.rio) { const w = this.corriente?.(c.x, c.z); if (w) { c.x += w[0] * dt; c.z += w[1] * dt; } }
    c.brinco = c.zambulle = false; c.paso(dt, dx / l, dz / l, v, q.brinca && !this.lento); if (c.y < -40 || !isFinite(c.y + c.x + c.z)) c.pon(...(this.bien || [0, this.T.alto(0, 30), 30])); if (!c.aire && !c.nada && c.vel > 0.3 && (this._tb = (this._tb || 0) + dt) > 3) { this._tb = 0; this.bien = [c.x, c.y, c.z]; }
    const m = this.m, vr = c.vel; if (v > 0) { const a = Math.atan2(c.vx, c.vz); m.rumbo += giroCorto(m.rumbo, a) * (1 - Math.exp(-(c.nada ? 5 : 11) * dt)); this.quieto = 0; } else this.quieto += dt; m.pos.set(c.x, c.y, c.z); this.yo.set(c.x, c.y, c.z); if (vr > 0.6 && m.gest && !this.m.gest.sigue) m.suelta();
    m.vel = Math.min(vr, 7); m.paso(dt, { vel: v > 0 || vr > 0.25 ? m.vel : 0, aire: c.aire && (c.vy < -2.2 || c.vy > 0.4), vy: c.vy, nada: c.nada, antorcha: this.antorcha, agacha: this.agacha }); m.un.uOsc.value = hacia(m.un.uOsc.value, this.prof > 0 ? this.prof : this.dentroDe ? 0.55 : 0, 5, dt); this._pisadas(c, m, vr);
  }
  material() { const c = this.c, s = c.piso; if (c.hondo > 0.06) return "agua"; if (!s) return "pasto"; if (s.t !== "tierra") return s.mat || "madera"; const a = this.T.material(c.x, c.z); if (a === "pasto" || a === "hojas" || a === "tierra") { const v = this.via?.(c.x, c.z); if (v) return v; } return a === "arena" && c.y < 0.55 ? "arenaMojada" : a; }
  _pisadas(c, m, v) {
    if (c.zambulle) { this.p.son?.golpe?.("zambulle", c); this.nub.suelta("gota", c.x, c.y + 0.9, c.z, 14, { k: 1.4, vy: 1.2 }); } if (c.golpe > 2.4 && !c.nada) { this.p.son?.golpe?.("cae", c, this.material()); this.nub.suelta("polvo", c.x, c.y + 0.05, c.z, 5, { esp: 0.3 }); if (c.golpe > 9) { this.m.gesto("aterriza"); this.m.cara("sorpresa", 1); } } if (c.brinco) this.p.son?.golpe?.("brinca", c, this.material());
    if (m.piso && !c.aire && !c.nada && v > 0.4) { const k = this.material(); this.p.son?.paso1?.(k, c, v); if (k === "agua") { this.nub.suelta("gota", c.x, c.y + c.hondo + 0.02, c.z, v > 4 ? 8 : 4, { vy: v * 0.15 }); } else if (v > 4.4 && /tierra|arena$|pasto|hojas/.test(k) && this.C.lluvia < 0.3) this.nub.suelta(k === "arena" ? "arena" : k === "hojas" ? "hoja" : "polvo", c.x, c.y + 0.04, c.z, k === "hojas" ? 2 : 3, { esp: 0.12, osc: this.prof }); this.pisada = (this.pisada || 0) + 1; this.reg.costa?.huella?.(c, m, k, this.pisada & 1); }
    if (c.nada && v > 0.5 && Math.random() < 0.2) this.nub.suelta("estela", c.x, c.y + 1.02, c.z, 1, { k: 0.8 });
  }
  _camara(dt, q) {
    const C = this.cm, c = this.yo, casa = this.dentroDe, cu = this.prof > 0.12; C.yaw -= q.cx; C.pit = lim(C.pit + q.cy, casa ? 0.5 : -0.42, casa ? 1.2 : 1.25); C.dist = lim(C.dist + q.zoom * 0.7, 1.9, 9.5); if (casa) C.pit = hacia(C.pit, Math.max(C.pit, 0.78), 3, dt);
    // Al caminar, la cámara se acomoda sola atrás de ti (si no la estás moviendo tú).
    if (this.c.vel > 0.8 && !this.sentado && performance.now() - (this.mando.ultCam || 0) > 1100 && !this.p.fijo) { const a = giroCorto(C.yaw, this.m.rumbo + Math.PI), k = Math.sin(Math.abs(a)) * (this.mando.tactil ? 1.15 : 0.7); C.yaw += Math.sign(a) * Math.min(Math.abs(a), k * dt * Math.min(1.4, this.c.vel / 3)); C.pit = hacia(C.pit, casa ? 0.85 : cu ? 0.2 : 0.24, 0.35, dt); }
    const al = this.sentado ? 1 : this.c.nada ? 1.25 : 1.3; _a.set(c.x, c.y + al, c.z); if (C.foco.distanceToSquared(_a) > 60) C.foco.copy(_a); C.foco.x = hacia(C.foco.x, _a.x, 14, dt); C.foco.z = hacia(C.foco.z, _a.z, 14, dt); C.foco.y = hacia(C.foco.y, _a.y, this.c.aire ? 5 : 8, dt); const cp = Math.cos(C.pit), dir = _b.set(Math.sin(C.yaw) * cp, Math.sin(C.pit), Math.cos(C.yaw) * cp), D = casa ? Math.min(C.dist + 1, casa.lejos || 6.6) : cu ? Math.min(C.dist, 4.4) : C.dist; const o = this.F.vista(C.foco.x, C.foco.y, C.foco.z, C.foco.x + dir.x * D, C.foco.y + dir.y * D, C.foco.z + dir.z * D, { casas: !casa, dentro: cu || (this.yo.z < -392 && this.yo.z > -430 && Math.abs(this.yo.x + 61) < 6) }), d = Math.max(0.42, D * o); C.real = d < C.real ? hacia(C.real, d, 26, dt) : hacia(C.real, d, 3.4, dt);
    const cam = this.cam, tr = this.temblor || 0; cam.position.set(C.foco.x + dir.x * C.real, C.foco.y + dir.y * C.real, C.foco.z + dir.z * C.real); if (!cu && !casa) { const h = this.T.alto(cam.position.x, cam.position.z) + 0.2, w = this.T.agua(cam.position.x, cam.position.z); if (!this.F.hoyo(cam.position.x, cam.position.z, cam.position.y - 1)) cam.position.y = Math.max(cam.position.y, h, w > -90 ? w + 0.25 : -99); } if (tr > 0) { this.temblor = Math.max(0, tr - dt * 0.6); cam.position.x += (Math.random() - 0.5) * tr * 0.08; cam.position.y += (Math.random() - 0.5) * tr * 0.08; }
    cam.rotation.set(0, 0, 0); cam.lookAt(C.foco.x, C.foco.y + (casa ? -0.35 : 0.1), C.foco.z); cam.updateMatrixWorld(); this.m.un.uAlfa.value = suave(0.45, 1.25, C.real); this.m.g.visible = C.real > 0.5;
  }
  _zona(dt) {
    const y = this.yo, z = this.zona, b = this.T.sombraCopa(y.x, y.z), p = this.T.pinta(y.x, y.z), en = this.c.piso?.t === "cueva" && !this.sentado?.libre; let pr = 0; if (this.c.piso?.t === "cueva") pr = Math.min(suave(-403, -424, y.z) || 0, y.x < -170 ? suave(-207, -190, y.x) : 1); this.prof = hacia(this.prof, pr, 4, dt); if (this.prof < 0.002) this.prof = 0; U.uDentro.value = this.prof > 0.93 ? this.prof : 0;
    // (Un claro rodeado de árboles —las ruinas, la cabaña, el círculo— también es bosque: se miran los alrededores.)
    if ((this._ta = (this._ta || 0) - dt) < 0) { this._ta = 0.5; let q = 0; for (let i = 0; i < 12; i++) { const r = i & 1 ? 42 : 24, a = i * 0.5236; q += this.T.pinta(y.x + Math.cos(a) * r, y.z + Math.sin(a) * r).bosque; } this._claro = Math.max(suave(0.3, 0.62, q / 12), suave(80, 34, Math.hypot(y.x + 502, y.z + 500))); }
    z.bosque = hacia(z.bosque, Math.max(p.bosque, b * 0.8, this._claro || 0), 0.7, dt); z.campo = hacia(z.campo, 1 - p.bosque, 0.7, dt); // (Qué tan adentro del bosque: mientras más lejos de los caminos del sur, más hondo.)
    const ho = z.bosque * suave(-30, -330, y.z + Math.max(0, y.x + 60) * 0.8) ; z.hondura = hacia(z.hondura, this.prof > 0.2 ? 0 : ho, 0.4, dt); z.bruma = Math.max(z.extra || 0, z.bosque * (0.1 + 0.42 * z.hondura) + (y.x < -230 && y.x > -420 && y.z < -60 && y.z > -210 ? 0.16 : 0)); z.tono = z.hondura > 0.4 ? [mix(1, 0.8, z.hondura), mix(1, 0.94, z.hondura), 1] : null; this.exp = hacia(this.exp, 0.8 + this.prof * 0.34 + (this.dentroDe ? 0.1 : 0) + this.noche * (0.12 + 0.5 * z.bosque), 1.2, dt); this.R.toneMappingExposure = this.exp; U.uExpo.value = this.exp / 2.3;
    if ((this._ts = (this._ts || 0) - dt) < 0) { this._ts = 0.4; let s = null; for (const [k, n, sx, sz, r, sec] of SITIOS) { const d = Math.hypot(sx - y.x, sz - y.z); if (d < r && !(k === "bosque" && z.bosque < 0.3)) { this.descubre(k, n, !!sec); if (!s || r < s[1]) s = [n, r]; } } const t = this.dentroDe ? this.dentroDe.nombre : this.prof > 0.3 ? this.reg.cueva?.cuarto?.(y) || "La cueva" : s ? s[0] : z.hondura > 0.55 ? "Bosque profundo" : z.bosque > 0.4 ? "El bosque" : y.z > 372 ? "La costa" : Math.hypot(y.x - 340, y.z + 6) < 95 ? "Pueblo Luciérnaga" : "Campo abierto"; const h = Math.floor(this.h), mi = Math.floor((this.h % 1) * 60), ho2 = `${((h + 11) % 12) + 1}:${String(Math.floor(mi / 5) * 5).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`; if (this.lugarT.firstChild.textContent !== t) this.lugarT.firstChild.textContent = t; if (this.lugarT.lastChild.textContent !== ho2) this.lugarT.lastChild.textContent = ho2; }
  }
  _luces(dt) {
    const y = this.cm.foco, no = this.noche, L = []; for (const l of this.luces) { if (!l.on) continue; const f = (typeof l.f === "function" ? l.f(U.uT.value) : l.f) * (l.noche ? suave(0.3, 0.75, no) : 1); if (f < 0.02) continue; const d = Math.hypot(l.x - y.x, l.y - y.y, l.z - y.z); if (l.halo && d < 260 && !(l.dentro && this.dentroDe !== l.dentro && l.dentro !== true)) this.halos.pon(l.x, l.y, l.z, l.halo * (0.8 + d * 0.006), l.c[0], l.c[1], l.c[2], Math.min(1, f) * (0.75 + 0.25 * no)); if (d < 60 + l.r && !(l.dentro && l.dentro !== this.dentroDe && l.dentro !== true)) L.push([d - l.r * 0.5, l, f]); } L.sort((a, b) => a[0] - b[0]); const n = Math.min(this.nivel > 0 ? LUCES : 5, L.length), lz = L[n] ? L[n][0] : 1e3;
    for (let i = 0; i < n; i++) { const [d, l, f] = L[i], k = f * lim((lz - d) / 3); U.uLuz.value[i].set(l.x, l.y, l.z, l.r); U.uLuzC.value[i].set(l.c[0] * k * 1.7, l.c[1] * k * 1.7, l.c[2] * k * 1.7); } U.uLuzN.value = n;
  }
  /** Lo que se puede hacer aquí: lo más cerca y hacia donde ves. */
  _cosas(dt, q) {
    if ((this._tk = (this._tk || 0) - dt) <= 0 || q.hace) { this._tk = 0.12; const y = this.yo, rx = Math.sin(this.m.rumbo), rz = Math.cos(this.m.rumbo); let m = null, mi = 1e9; if (!this.sentado) for (const o of this.cosas) { const dx = o.x - y.x, dz = o.z - y.z, d = Math.hypot(dx, dz), r = o.r || 1.6; if (d > r || Math.abs((o.y ?? y.y) - y.y) > (o.alto || 2)) continue; if (o.si && !o.si(this)) continue; const w = d - 0.7 * ((dx * rx + dz * rz) / (d || 1)); if (w < mi) { mi = w; m = o; } } this.cerca = m; const t = m ? (typeof m.txt === "function" ? m.txt(this) : m.txt) : ""; if (t !== this._txt) { this._txt = t; this.btH.hidden = !t; this.btH.lastChild.textContent = this.mando.tactil ? t : `${t}  ·  E`; } }
    if (q.hace && this.cerca) this._hacer(this.cerca);
  }
  _hacer(o) { const a = Math.atan2(o.x - this.yo.x, o.z - this.yo.z); if (!o.sinVer && Math.hypot(o.x - this.yo.x, o.z - this.yo.z) > 0.2) this.m.rumbo = a; this._txt = null; this._tk = 0.25; try { o.hace(this, o); } catch (e) { console.warn("cosa", e); } }
  /** Un toquecito: a una cosa (va y la usa) o al piso (camina hasta ahí). */
  _toque({ x, y }) {
    let m = null, mi = 58; for (const o of this.cosas) { const d = Math.hypot(o.x - this.yo.x, o.z - this.yo.z); if (d > 22 || (o.si && !o.si(this))) continue; _a.set(o.x, (o.y ?? this.T.alto(o.x, o.z)) + 0.7, o.z).project(this.cam); if (_a.z > 1) continue; const px = (_a.x * 0.5 + 0.5) * this.w, py = (0.5 - _a.y * 0.5) * this.hh, e = Math.hypot(px - x, py - y); if (e < mi) { mi = e; m = o; } }
    if (m) { if (Math.hypot(m.x - this.yo.x, m.z - this.yo.z) < (m.r || 1.6)) return this._hacer(m); this.meta = { x: m.x, z: m.z, r: Math.max(0.5, (m.r || 1.6) * 0.75), cosa: m }; return; }
    _a.set((x / this.w) * 2 - 1, 1 - (y / this.hh) * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(); const o = this.cam.position; let t = 0.5; for (let i = 0; i < 90; i++) { t += 0.12 + t * 0.035; const px = o.x + _a.x * t, py = o.y + _a.y * t, pz = o.z + _a.z * t, s = this.F.suelo(px, pz, py + 0.8, 0.8); if (s && py <= s.y + 0.05) { this.meta = { x: px, z: pz }; this.nub.suelta("luz", px, s.y + 0.1, pz, 5, { esp: 0.12 }); return; } if (t > 60) return; }
  }
  _globos(dt) { for (const g of this.burbujas.slice()) { g.t -= dt; if (g.t <= 0) { g.quita(); continue; } g.q.punto ? g.q.punto(_a) : _a.copy(g.q); _a.y += g.q.sube ?? 0.42; const d = _a.distanceTo(this.cam.position); _a.project(this.cam); const v = _a.z < 1 && d < 26 && Math.abs(_a.x) < 1.15 && Math.abs(_a.y) < 1.2; g.e.style.display = v ? "" : "none"; if (v) { g.e.style.transform = `translate(-50%,-100%) translate(${((_a.x * 0.5 + 0.5) * this.w).toFixed(1)}px,${((0.5 - _a.y * 0.5) * this.hh).toFixed(1)}px) scale(${lim(1.25 - d * 0.03, 0.62, 1).toFixed(3)})`; g.e.style.opacity = Math.min(1, g.t * 4, lim((26 - d) / 5)); } } }

  /* ═══════════ Tu amorcito ═══════════ */
  async ponPareja(e) {
    // e: { x, z, y, rumbo, vel, antorcha, postura } o null si no anda por acá.
    if (!e) { if (this.pareja) { this.pareja.ve = false; this.pareja.m.ver(false); } return; } if (!this.pareja) { if (this._pp) return; this._pp = true; const r = this.p.ropaPareja(); const M = await modelo(r); if (this.muerto) return; const m = new Monito(this.E, M, { ropa: r, extra: true }); this.pareja = { m, x: e.x, z: e.z, y: e.y ?? this.T.alto(e.x, e.z), v: 0, ve: true, d: e }; m.pos.set(e.x, this.pareja.y, e.z); this._pp = false; this._sombraYa = 3; }
    const o = this.pareja; o.d = e; o.ve = true; if (Math.hypot(o.x - e.x, o.z - e.z) > 30) { o.x = e.x; o.z = e.z; o.y = e.y ?? this.T.alto(e.x, e.z); }
  }
  _pareja(dt) {
    const o = this.pareja, e = o.d; if (!o.ve) return; const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz), v = Math.min(7.5, d * 2.6 + (d > 0.05 ? 0.25 : 0)); o.v = hacia(o.v, d < 0.06 ? 0 : v, 8, dt); const k = d > 1e-3 ? Math.min(1, (o.v * dt) / d) : 0; o.x += dx * k; o.z += dz * k; const s = this.F.suelo(o.x, o.z, Math.max(o.y, e.y ?? -99) + 0.7, 1.2), w = this.T.agua(o.x, o.z); let y = s ? s.y : this.T.alto(o.x, o.z); const na = w > -90 && w - y > 1.12 && s?.t !== "losa" && s?.t !== "cueva"; if (na) y = w - 1.02; o.y = hacia(o.y, y, 12, dt); const m = o.m; m.pos.set(o.x, o.y, o.z); const a = d > 0.25 ? Math.atan2(dx, dz) : e.rumbo ?? m.rumbo; m.rumbo += giroCorto(m.rumbo, a) * (1 - Math.exp(-7 * dt)); m.paso(dt, { vel: o.v, nada: na, antorcha: e.antorcha, sienta: e.postura === "sentado" ? e.alto ?? 0.45 : null }); if (m.piso && o.v > 0.5) this.p.son?.paso1?.(s?.t === "tierra" ? this.T.material(o.x, o.z) : s?.mat || "madera", { x: o.x, y: o.y, z: o.z }, o.v, 0.6); const D = Math.hypot(o.x - this.yo.x, o.z - this.yo.z); m.ver(D < 160 && Math.abs(o.y - this.yo.y) < 60); m.un.uOsc.value = s?.t === "cueva" ? 1 : 0; if (D < 7) { m.mira(this.yo.x, this.yo.y + 1.4, this.yo.z); if (this.quieto > 0.6) this.m.mira(o.x, o.y + 1.4, o.z); else this.m.mira(); } else { m.mira(); if (!this._ojoM) this.m.mira(); }
  }
  estado() { return { x: this.yo.x, y: this.yo.y, z: this.yo.z, rumbo: this.m.rumbo, vel: this.c.vel, antorcha: this.antorcha, sentado: !!this.sentado, hora: this.h, dentro: this.prof > 0.2 }; }
  _manda(dt) { this._tm = (this._tm || 0) + dt; const mo = this.c.vel > 0.2; if (this._tm > (mo ? 0.45 : 4) || (this._mo && !mo && this._tm > 0.15)) { this._tm = 0; this._mo = mo; this.p.manda?.(); } }

  /* ═══════════ El estilo: pixel art o realista ═══════════ */
  get estilo() { return ESTILO.v; }
  /** Cambia cómo se ve todo, aquí mismo y sin volver a cargar el mundo. */
  async ponEstilo(v) {
    if (v === ESTILO.v || this._camb || this.muerto) return false; this._camb = true; this.raiz.classList.add("cambia"); let ok = false; try { await new Promise((r) => setTimeout(r, 260)); await ponEstilo(v, () => this.P.viste()); ok = true; this.p.guardaEstilo?.(v); } catch (e) { console.warn("estilo", e); this.aviso("No se pudo cambiar el estilo", "Revisa tu internet e intenta otra vez"); }
    if (this.muerto) return ok; this.raiz.classList.toggle("px", esPixel()); this._mide(); this._sombraYa = 4; try { await this.R.compileAsync(this.E, this.cam); } catch (e) { /* se compila al vuelo */ } this._camb = false; this.raiz.classList.remove("cambia"); this.p.son?.toca?.("ding"); return ok;
  }

  /* ═══════════ Dibujar ═══════════ */
  _pinta() {
    if (this._camb) return;
    const R = this.R, cam = this.cam, cu = this.prof > 0.93, cal = this.cal ?? 1; _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const af = !cu; this.T.visible !== undefined && (this.T.visible = af); this.T.ver(cam, _f, cal, af ? undefined : 0); this.P.ver(cam, this.yo, cal, af); this.A.ver(cam, cu); this.A.pozas.visible = this.prof > 0 || this.lejosDe(-60, -400) < 60; for (const k in this.reg) this.reg[k]?.ver?.(cam, cal, af, _f);
    this._n = (this._n || 0) + 1; const cada = this.nivel > 1 ? 1 : this.nivel > 0 ? 2 : 3; this.C.sol.shadow.autoUpdate = !cu; if (this._n % cada === 0 || this._sombraYa > 0) { R.shadowMap.needsUpdate = true; if (this._sombraYa > 0) this._sombraYa--; } R.info.reset(); if (esPixel()) this.px.pinta(this.E, cam); else R.render(this.E, cam);
    if (this._foto) { this._foto = false; this._guardaFoto(); }
  }
  _guardaFoto() { try { const u = esPixel() ? this.px.foto(this.cv) : this.cv.toDataURL("image/jpeg", 0.92); this.raiz.classList.add("flash"); setTimeout(() => this.raiz.classList.remove("flash"), 380); this.p.son?.foto?.(); this.p.foto?.(u); } catch (e) { this.aviso("No se pudo guardar la foto"); } }
}
