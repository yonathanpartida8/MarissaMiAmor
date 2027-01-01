/**
 * (Fase 133) LLEVARSE UN COCHE. Sólo con la cámara de siempre.
 *   · Estacionado: llegas a la puerta del chofer, le das de codazos al vidrio (primero se estrella, luego se cae hecho pedacitos), abres,
 *     te subes, juntas los cables hasta que da chispa y arranca. A veces suena la alarma y prende las intermitentes.
 *   · Con gente adentro: jalas al conductor, sale rodando y tú te subes con el motor andando. Unos se arrancan antes; otros se defienden.
 *   · Si alguien te vio, llaman a la patrulla: estrellitas arriba, te siguen por la carretera, se bajan y te llevan a dar una explicación.
 */
import { U, THREE, lim, mix, suave, hacia, giroCorto, tela, malla } from "./base.js";
import { Monito } from "./monito.js";
import { modelo } from "../monito3d.js";
import { hazClip } from "./golpes.js";
import { rgb } from "./trafico.js";

const PI = Math.PI, az = (L) => L[Math.floor(Math.random() * L.length)], ent = (a, b) => a + Math.random() * (b - a);
const sinAlarma = { vocho: 1, moto: 1, jeep: 1, combi: 1, camion: 1, pickup: 1 }, PIEL = ["#ffe0c8", "#f6d3b8", "#e8b896", "#c98e68", "#a86f4c"], TINTE = ["#1e1613", "#3a241c", "#5a3322", "#6b2f2a", "#4a4a52", "#8a4a2a"], TELA = ["#c9624a", "#4f6377", "#7a9c8b", "#d9a441", "#8c5a7d", "#3f5a7a", "#e7b6c0", "#5e7d4a", "#f2ede2", "#2f3b52"], ACC = ["ninguno", "ninguno", "gorra", "lentes", "aretes", "gorro", "bufanda"];
/** Una persona cualquiera (siempre con la ropa y los peinados de los monitos de siempre). */
export function alguien() { const f = Math.random() < 0.5, pelo = f ? az(["chongo", "trenza", "ondulado", "coletas", "largo"]) : az(["corto", "picos", "copete", "corto"]), ab = f && Math.random() < 0.5 ? "falda" : az(["jeans", "pantalon", "short", "jeans"]), c = az(TELA); return { piel: az(PIEL), pelo, peloColor: az(TINTE), ojosColor: "#3a2a22", arriba: f && ab === "falda" && Math.random() < 0.4 ? "vestido" : az(["camisa", "sueter", "chamarra", "rayas", "blusita", "overol"]), arribaColor: c, abajo: ab, abajoColor: az(["#2f3b52", "#5a5f6b", "#4a3a34", "#5a6fa0", "#3f5a7a"]), zapatos: "#3a2e2a", calzado: "tenis", ojos: f ? "pestanas" : "redondos", pecas: Math.random() < 0.15 ? "si" : "no", accesorio: az(ACC), acc: az(TELA) }; }
const POLI = { piel: "#c98e68", pelo: "corto", peloColor: "#1e1613", ojosColor: "#2a211d", arriba: "camisa", arribaColor: "#31466e", abajo: "pantalon", abajoColor: "#1f2b45", zapatos: "#161618", calzado: "tenis", ojos: "redondos", pecas: "no", accesorio: "gorra", acc: "#1f2b45" };
const DICEN = { baja: ["¡Oiga, mi coche!", "¡Ratero!", "¡No, no, no! ¡Bájate!", "¡Lo estoy pagando todavía!", "¡Ay, mamacita!"], zafa: ["¡Ni lo sueñes!", "¡Písale, písale!", "¡Quítate de ahí!"], alto: ["¡Alto ahí!", "¡Policía! ¡No te muevas!", "¡Oríllese a la orilla!", "¡Quieto!"], ya: ["A ver, acompáñame tantito.", "¿Y los papeles del coche?", "Ya estuvo bueno de paseo."], dueno: ["¿Ese no es mi coche?", "¡Llamen a la patrulla!", "¡Se lo están llevando!"] };

export class Robo {
  constructor(m) {
    this.m = m; this.S = null; this.al = []; this.q = 0; this.es = 0; this.oc = 0; this.pat = []; this.tp = 0; this.cz = null; this.R = m.reg.trafico; this.pu = null; m.robo = this;
    /* La puerta de un coche que se puede tomar: la más cercana. */
    this.co = m.cosa({ x: 0, y: -99, z: 0, r: 1.5, alto: 2, sinVer: true, txt: () => this.txt(), si: (w) => w.fijo && !w.sentado && !!this.cz && !w.golpes?.tirado, hace: () => this.toma(this.cz) });
    this.cb = m.cosa({ x: 0, y: -99, z: 0, r: 1.5, alto: 2, txt: "Echarle la gasolina del bidón", si: (w) => w.fijo && !w.sentado && w.manejo?.bidon && !!this.cz, hace: () => { const c = this.cz; if (c) m.manejo.vacia(c); } });
    const cv = (this.cv = document.createElement("canvas")); cv.width = 65; cv.height = 13; cv.className = "mu-estre"; cv.hidden = true; cv.setAttribute("role", "img"); m.hud.append(cv); const b = (this.ba = document.createElement("div")); b.className = "mu-barra"; b.hidden = true; b.append(document.createElement("i")); m.capa.append(b);
  }
  /* ═══════════ Qué coche y qué se le puede hacer ═══════════ */
  /** Una puerta, por fuera (ld: 1 = la del chofer, −1 = la otra): se usa la que te quede cerca. */
  puerta(c, f = 0, ld = c.ld || 1) { const s = Math.sin(c.a), k = Math.cos(c.a), w = (c.o.w * this.R.ES() + 0.42 + f) * ld, l = c.k === "moto" ? -0.1 : 0.12; return [c.x + s * l + k * w, c.z + k * l - s * w]; }
  _cerca() {
    const m = this.m, y = m.yo; let b = null, mi = 1.75; for (const c of m.manejo?.todos || []) { if (c.ocupa || c.esPat && !c.solo) continue; const va = Math.abs(c.v || 0); if (!c.quieto && va > 2.6) continue; if (Math.abs(c.y - y.y) > 1.4) continue; for (const ld of [1, -1]) { const P = this.puerta(c, 0, ld), d = Math.hypot(P[0] - y.x, P[1] - y.z) + (ld < 0 ? 0.05 : 0); if (d < mi) { mi = d; b = c; c.ld = ld; } } } this.cz = b; if (b) { if (this._conGente(b) && !b.jin) this._chofer(b); const P = this.puerta(b); this.co.x = P[0]; this.co.z = P[1]; this.co.y = b.y; const s = Math.sin(b.a), k = Math.cos(b.a), w = (b.o.w * 1.14 + 0.4) * (b.ld || 1), a = b.o.l0 * 0.62; this.cb.x = b.x + s * a + k * w; this.cb.z = b.z + k * a - s * w; this.cb.y = b.y; } else this.co.y = this.cb.y = -99;
  }
  txt() { const c = this.cz; if (!c) return ""; const mo = c.k === "moto"; if (this._conGente(c)) return mo ? "Tumbarlo de la moto" : "Bajar al conductor"; if (c.mia || c.abierto) return mo ? "Subirse a la moto" : "Subirse y manejar"; return mo ? "Llevarse la moto" : c._ro > 1 ? "Abrir por la ventana rota" : "Romper el vidrio y llevárselo"; }
  _conGente(c) { return !c.quieto && !c.solo && !c.mia; }

  /* ═══════════ Los pasos ═══════════ */
  toma(c) {
    const m = this.m; if (!c || this.S || m.sentado) return; const P = this.puerta(c), gente = this._conGente(c); c.ocupa = true; c.espera = Math.max(c.espera || 0, 3); this.S = { c, f: gente ? "jala" : c.mia || c.abierto ? "abre" : "vidrio", t: 0, n: 0, de: [m.yo.x, m.yo.z] }; if (c.k === "moto" && !gente) this.S.f = "sube"; m.meta = null;
    const s = (m.sentado = { x: m.yo.x, y: m.yo.y, z: m.yo.z, firme: true, fijo: true, pie: true, sale: P.slice(), sigue: (mo, dt, q) => this._anda(mo, dt, q, s) }); m.btH.hidden = true; m._txt = null; m.c.vx = m.c.vz = 0;
  }
  _fuera(cancela = true) { const S = this.S, m = this.m; if (!S) return; this.S = null; S.c.ocupa = false; this.ba.hidden = true; this._cierraP(S.c); if (cancela) { m.sentado = null; m.m.brazos = null; m.c.pon(m.yo.x, m.F.suelo(m.yo.x, m.yo.z, S.c.y + 0.8)?.y ?? S.c.y, m.yo.z); m._txt = null; } }
  /** Un paso de la escena (lo llama quien está «sentado» ahí). */
  _anda(mo, dt, q, s) {
    const S = this.S, m = this.m; if (!S) { m.sentado = null; return; } const c = S.c, moto = c.k === "moto"; S.t += dt; const P = this.puerta(c), hx = Math.sin(c.a), hz = Math.cos(c.a), cara = Math.atan2(c.x - P[0], c.z - P[1]), gol = (k, n) => { hazClip(mo, k, { veces: n || 1 }); };
    if (S.f !== "sube" && S.f !== "cables") { const k = 1 - Math.exp(-14 * dt); s.x = mix(s.x, P[0], k); s.z = mix(s.z, P[1], k); s.y = m.F.suelo(s.x, s.z, c.y + 0.7, 0.7)?.y ?? c.y; mo.pos.set(s.x, s.y, s.z); mo.rumbo += giroCorto(mo.rumbo, cara) * k; s.sale = [s.x, s.z]; }
    const ld = c.ld || 1, vent = () => [c.x + hx * 0.15 + Math.cos(c.a) * c.o.w * 1.1 * ld, c.y + c.o.h * 0.88, c.z + hz * 0.15 - Math.sin(c.a) * c.o.w * 1.1 * ld];
    if (S.f === "vidrio") {
      if (q.brinca || (S.t > 0.5 && Math.hypot(q.x, q.y) > 0.6)) return this._fuera(); if (c._ro > 1) { S.f = "abre"; S.t = 0; return; } if (S.t > 0.25 && !S.go) { S.go = true; gol("codazo"); S.pg = 0.19; } if (S.go && (S.pg -= dt) < 0 && !S.ya) { S.ya = true; S.n++; const [x, y, z] = vent(); m.temblor = 0.35; if (S.n < 2 && c._ro !== 1) { c.roto(1); m.suena("golpe-vidrio", x, y, z, { volumen: 1, tono: 0.85 }); m.nub.suelta("luz", x, y, z, 6, { esp: 0.2 }); } else { c.roto(2); m.suena("vidrio", x, y, z, { volumen: 1 }); m.nub.suelta("chispa", x, y, z, 6, { esp: 0.25 }); m.nub.suelta("vidrio", x, y, z, 26, { esp: 0.35, vx: Math.cos(c.a) * 0.9 * ld, vz: -Math.sin(c.a) * 0.9 * ld, vy: 0.8 }); if (!sinAlarma[c.k] && Math.random() < 0.65) this.alarma(c, 1); this.crimen(0.3, x, z); m.descubre("vidrio", "El vidrio que no debiste", "logro"); S.f = "abre"; S.t = -0.28; S.go = false; } } if (S.ya && S.t > 0.72) { S.t = 0.2; S.go = S.ya = false; } return;
    }
    if (S.f === "jala") {
      if (!S.go) { S.go = true; if (moto) { gol("derecha"); S.fin = 0.16; } else { hazClip(mo, "jala", { veces: 1 }); this._abreP(c); m.suena("mundo-puerta", s.x, s.y + 1, s.z, { volumen: 0.8 }); S.fin = 0.66; if (!c.esPat && Math.random() < 0.18 && !c.nozafa) { S.zafa = true; S.fin = 0.45; } } }
      if (S.t > S.fin && !S.ya) { S.ya = true; const V = [Math.cos(c.a) * ld, -Math.sin(c.a) * ld]; if (S.zafa) { this._globo(c, az(DICEN.zafa)); c.huye = 9; c.nozafa = true; c.espera = 0; c.ocupa = false; m.suena("mundo-chirrido", c.x, c.y, c.z, { volumen: 0.8 }); this.S = null; this._cierraP(c); this.crimen(0.4, c.x, c.z); m.sentado = null; m.golpes?.tumbaYo([V[0] * 1.6, 1.2, V[1] * 1.6], { alto: 0.6 }); return; }
        this._saca(c, V, moto); this.crimen(moto ? 0.8 : 1, c.x, c.z); m.descubre("bajalo", "«Necesito tu coche»", "logro"); this.R.suelto(c); c.solo = true; c.vl = c.v || 0; c.v = 0; S.t = 0; S.f = "sube"; S.go = false; S.pr = true; }
      return;
    }
    if (S.f === "abre") { if (S.t < 0) return; if (!S.go) { S.go = true; mo.gesto("toca"); this._abreP(c); m.suena("mundo-puerta", s.x, s.y + 1, s.z, { volumen: 0.8 }); } if (S.t > 0.42) { S.f = "sube"; S.t = 0; S.go = false; } return; }
    if (S.f === "sube") {
      if (!S.go) { S.go = true; if (moto) m.suena("sentar", s.x, s.y + 0.6, s.z, { volumen: 0.8 }); S.a = [s.x, s.y, s.z]; S.r0 = mo.rumbo; if (!c.libre) { c.solo = true; this.R.suelto(c); m.manejo.ficha(c); } } const k = suave(0, 1, lim(S.t / 0.42)), e = this.R.ES(), lx = moto ? 0 : c.o.w * 0.42 * e, x = c.x + Math.cos(c.a) * lx, z = c.z - Math.sin(c.a) * lx, y = c.y + (moto ? 0.34 : 0.12); s.x = mix(S.a[0], x, k); s.z = mix(S.a[2], z, k); s.y = mix(S.a[1], y, k) + Math.sin(k * PI) * 0.16; s.pie = k < 0.55; s.alto = mix(0.55, moto ? 0.5 : 0.36, k); s.abre = k; mo.pos.set(s.x, s.y, s.z); mo.rumbo = S.r0 + giroCorto(S.r0, c.a) * k;
      if (S.t > 0.5) { this._cierraP(c, true); if (S.pr || c.mia || c.llaves) return this._listo(c, !S.pr); S.f = "cables"; S.t = 0; S.go = false; S.p = 0; m.pista(m.mando.tactil ? "Toca rápido para juntar los cables" : "Dale a E para juntar los cables más rápido"); } return;
    }
    if (S.f === "cables") {
      if (!S.go) { S.go = true; hazClip(mo, "cables", { veces: 99 }); this.ba.hidden = false; } const toca = q.toque || q.brinca || q.hace || (m.mando.dedos.size && !S.de2); S.de2 = m.mando.dedos.size > 0; if (Math.hypot(q.x, q.y) > 0.7 && S.t > 0.4) { m.pista("Lo dejaste"); return this._fuera(); } S.p += dt / 2.9 + (toca ? 0.11 : 0); if ((S.ch = (S.ch || 0) - dt) < 0 || toca) { S.ch = ent(0.18, 0.5); m.nub.suelta("chispa", c.x + Math.cos(c.a) * 0.3 + hx * 0.5, c.y + 0.75, c.z - Math.sin(c.a) * 0.3 + hz * 0.5, toca ? 7 : 3, { esp: 0.12, vy: 0.6 }); m.suena("clic", c.x, c.y + 0.8, c.z, { volumen: 0.6, tono: 1.2 + Math.random() * 0.6 }); }
      const p = m._enPantalla({ x: mo.pos.x, y: mo.pos.y + 2.35, z: mo.pos.z }); this.ba.style.transform = `translate(${Math.round(p.x - 36)}px, ${Math.round(p.y)}px)`; this.ba.firstChild.style.width = Math.round(lim(S.p) * 100) + "%"; if (S.p >= 1) { this.ba.hidden = true; mo.suelta(); m.suena("mundo-arranca", c.x, c.y + 0.6, c.z, { volumen: 0.9, tono: c.T?.son || 1 }); this.crimen(0.35, c.x, c.z); return this._listo(c, false); }
    }
  }
  _listo(c, suena) { const m = this.m, pr = !c.mia; this.S = null; c.ocupa = false; c.abierto = true; c.apagado = !(c.tanque == null || c.tanque > 0) || c.ahogado || (c.dano || 0) >= 1; if (suena && !c.apagado) m.suena("mundo-arranca", c.x, c.y + 0.6, c.z, { volumen: 0.8, tono: c.T?.son || 1 }); m.sentado = null; m.m.suelta(); this.ba.hidden = true; m.manejo.subir(c); if (c.apagado && c.tanque <= 0) m.pista("No tiene gasolina"); else if (pr) m.descubre("robado", "Un coche que no era suyo", "logro"); if (c.esPat) { c.esPat = false; m.descubre("patrulla", "Se llevaron la patrulla", "logro"); this.crimen(2, c.x, c.z); } }
  /** Quién viene manejando (se prepara desde que te acercas, para que salga al instante). */
  _chofer(c) { if (c.chofer) return c.chofer; const ropa = c.esPat ? POLI : alguien(); return (c.chofer = { ropa, mo: modelo(ropa) }); }
  /** Sale volando quien venía manejando. */
  async _saca(c, V, moto) {
    const m = this.m, jin = c.jin, P = this.puerta(c, 0.35), { ropa, mo: pm } = jin ? {} : this._chofer(c), M3 = jin ? null : await pm; c.chofer = null; if (m.muerto) return; const mo = jin || new Monito(m.E, M3, { ropa, extra: true }); c.jin = null; mo.brazos = null; const a = { m: mo, i: 3 + Math.floor(Math.random() * 7), x: P[0], z: P[1], y: m.F.suelo(P[0], P[1], c.y + 0.8, 0.8)?.y ?? c.y, e: 1, v: 0, poli: c.esPat || undefined }; if (moto) { a.x = c.x - V[0] * 0.9; a.z = c.z - V[1] * 0.9; V = [-V[0], -V[1]]; } mo.pos.set(a.x, a.y, a.z); mo.rumbo = Math.atan2(V[0], V[1]); mo.ver(true); m.golpes.A.push(a); m.golpes.cae(a, [V[0] * 2.9, 1.5, V[1] * 2.9], { alto: 0.7, ko: 1.1 }); m.golpes._dice(a, "golpe"); setTimeout(() => { if (!m.muerto) this._globoA(a, az(DICEN.baja)); }, 500);
  }
  _globoA(a, t) { if (this.m.lejosDe(a.x, a.z) < 26) this.m.globo((a.gl ||= { punto: (r) => (a.m.rag ? r.set(a.m.pos.x, a.m.pos.y + 0.7, a.m.pos.z) : a.m.punto(12, r)), sube: 0.4 }), t, { seg: 2.6 }); }
  _globo(c, t) { if (this.m.lejosDe(c.x, c.z) < 30) this.m.globo((c.gl ||= { punto: (r) => r.set(c.x, c.y + 2, c.z) }), t, { seg: 2.6 }); }

  /* ── La puerta que se abre ── */
  _abreP(c) {
    if (c.k === "moto") return; if (!this.pu) { const g = (this.pu = new THREE.Group()); this.pun = { uCol: { value: rgb("#888888") } }; const q = (hu) => { const ge = new THREE.PlaneGeometry(0.92, 1.04); ge.rotateY(PI / 2); ge.translate(0, 0.52, -0.46); return malla(ge, tela({ nombre: hu ? "huecoC" : "puertaC", uv: false, doble: true, uniforms: this.pun, vpre: "varying vec3 vL;", vloc: "vL=p;", fpre: "varying vec3 vL; uniform vec3 uCol;", falb: hu ? "alb=vec3(.014,.012,.016); ao=.6;" : "alb=uCol; float vx=vL.z; if(vL.y>.56){ if(vx>-.06||vx<-.86||vL.y>.98) alb*=.5; else discard; } else { if(vL.y>.47) alb*=1.2; if(vx<-.70&&vx>-.84&&abs(vL.y-.44)<.035) alb=vec3(.5); if(vL.y<.08) alb*=.45; }" }), { sombra: false }); }; this.ph = q(true); this.ho = new THREE.Group(); this.ho.add(q(false)); g.add(this.ph, this.ho); }
    const o = c.o; c.cu.add(this.pu); this.pc = c; this.pu.visible = true; this.pun.uCol.value.copy(c.un.uPint.value).multiplyScalar(0.84); const ld = (this.pl = c.ld || 1); this.pu.position.set(o.w * 0.97 * ld, o.h * 0.24, 0.62); this.pu.scale.set(1, (o.h * 0.68) / 1.04, 1.05); this.pa = this.pa || 0; this.pm = 1.15;
  }
  _cierraP(c, son = false) { if (!this.pu || this.pc !== c) return; this.pm = 0; if (son) this.m.suena("mundo-puerta2", c.x, c.y + 1, c.z, { volumen: 0.8 }); }

  /* ═══════════ La alarma ═══════════ */
  alarma(c, p = 1) { if (c.alarma > 0 || sinAlarma[c.k] || c.mia || Math.random() > p) return; c.alarma = 14; this.al.push(c); this.crimen(0.35, c.x, c.z); }
  _alarmas(dt) {
    const m = this.m; let ce = null, mi = 60; for (const c of this.al.slice()) { c.alarma -= dt; const on = Math.sin(U.uT.value * 9) > 0; c.parpa = on ? 1 : 0; if (c.alarma <= 0 || c.mio) { c.alarma = 0; c.parpa = 0; this.al.splice(this.al.indexOf(c), 1); continue; } const d = m.lejosDe(c.x, c.z); if (d < mi) { mi = d; ce = c; } } this._bucle("al", "mundo-alarma", ce && { x: ce.x, y: ce.y, z: ce.z }, 0.85);
  }
  /** Un sonido que se queda sonando de donde está. */
  _bucle(k, n, p, v) { const s = this.m.p.son; if (!p || !s?.s || s.s.callado) { if (this["_" + k]) { this["_" + k].parar(0.3); this["_" + k] = null; } return; } const [q, pan, l] = s._de(p.x, p.y, p.z, 120); const b = (this["_" + k] ||= s.s.bucle(n, { volumen: 0, canal: "ambiente", entra: 0.15 })); b?.nivel(v * q, 1 - l * 0.6, 0.12); b?.pan?.(pan); }

  /* ═══════════ Las estrellas ═══════════ */
  /** Algo malo que hiciste. Cuenta más si te vieron. */
  crimen(q, x, z) { const m = this.m; let v = 0; for (const a of m.golpes?.toda() || []) if (!a.m.rag && Math.hypot(a.x - x, a.z - z) < 26) v++; for (const c of this.R.C) if (Math.hypot(c.x - x, c.z - z) < 34) v++; for (const c of this.pat) if (Math.hypot(c.x - x, c.z - z) < 50) v += 3; const g = q * (v ? 1 + Math.min(0.5, v * 0.1) : 0.3), e0 = Math.floor(this.q); this.q = Math.min(5.4, this.q + g); this.oc = 0; if (Math.floor(this.q) > e0) { this.ve = 1; if (e0 === 0) { m.pista("Alguien llamó a la patrulla"); this.tp = Math.max(this.tp, 4); } m.p.son?.toca?.("nop", { volumen: 0.4 }); } }
  choque(o, g) { if (o.esPat) this.crimen(0.5, o.x, o.z); else if (g > 4) this.crimen(0.2, o.x, o.z); }
  pita(c) { const g = this.m.golpes; for (const a of g?.toda() || []) if (!a.susto && !a.hace?.al && Math.hypot(a.x - c.x, a.z - c.z) < 7 && Math.random() < 0.6) a.susto = { k: "huye", t: 1.4 }; }
  reclama(o) { this._globo(o, az(["¡Oiga, mi pintura!", "¿Qué le pasa?", "¡Deje mi coche!"])); if (Math.random() < 0.5) { o.huye = 7; o.espera = 0; } this.crimen(0.15, o.x, o.z); }
  _pintaE() {
    const g = this.cv.getContext("2d"), n = Math.floor(this.q), t = U.uT.value, es = this._esc; this.cv.hidden = n < 1; if (n < 1) return; this.cv.setAttribute("aria-label", `Te buscan: ${n} de 5`); g.clearRect(0, 0, 65, 13); const F = ["0000110000", "0000110000", "0001111000", "1111111111", "0111111110", "0011111100", "0011111100", "0111001110", "0110000110"]; for (let i = 0; i < 5; i++) { const on = i >= 5 - n, par = es && Math.sin(t * 7) < 0, x = i * 13 + 1; for (let k = 0; k < 2; k++) { g.fillStyle = k ? (on && !par ? (this.ve > 0 && Math.sin(t * 20) > 0 ? "#ffffff" : "#ffd35c") : "rgba(255,243,220,.28)") : "#4a3346"; for (let y = 0; y < 9; y++) for (let q = 0; q < 10; q++) if (F[y][q] === "1") { if (k) g.fillRect(x + q, y + 2, 1, 1); else if (on) g.fillRect(x + q - 1, y + 1, 3, 3); } } }
  }

  /* ═══════════ Las patrullas ═══════════ */
  async _manda() {
    if (this._tp) return; this._tp = true; const m = this.m, c = await this.R.hace("sedan", "#1b2a4d", { solo: true }); this._tp = false; if (m.muerto) return; c.un.uBlanco.value = 1; c.esPat = true; c.libre = true; c.T = { son: 1.05 }; c.tanque = 1; c.quieto = false; c.nue = true; const g = new THREE.Group(), mk = (x, col) => { const un = { uC: { value: rgb(col) }, uB: { value: 0 } }, e = malla(new THREE.BoxGeometry(0.46, 0.14, 0.24), tela({ nombre: "torreta", uv: false, uniforms: un, fpre: "uniform vec3 uC; uniform float uB;", falb: "alb=uC*.6; emi=uC*3.2*uB;" }), { sombra: false }); e.un = un; e.position.set(x, 0, 0); g.add(e); return e; }; c.tR = mk(0.27, "#e02a2a"); c.tA = mk(-0.27, "#2a5ae0"); g.position.set(0, c.o.h + 0.06, -0.15); c.cu.add(g); m.manejo.ficha(c); this.pat.push(c); m.manejo.pat = this.pat; this._coloca(c);
  }
  /** Sale por alguna carretera de por aquí, fuera de la vista. */
  _coloca(c) { const m = this.m, y = m.yo, L = []; for (const id in m.vias) for (let s = 10; s < m.vias[id].largo - 10; s += 16) { const p = m.enVia(id, s), d = Math.hypot(p.x - y.x, p.z - y.z); if (d > 62 && d < 130) L.push([id, s]); } if (!L.length) { const q = m.manejo._cam(y.x, y.z); L.push(null); c.x = q.x; c.z = q.z; c.a = 0; } const e = az(L); if (e) { const p = m.enVia(e[0], e[1], 1.5); c.x = p.x; c.z = p.z; c.a = Math.abs(giroCorto(p.a, Math.atan2(y.x - p.x, y.z - p.z))) < PI / 2 ? p.a : p.a + PI; } c.y = m.T.alto(c.x, c.z) + 0.3; c.vl = 8; c.vt = c.w = c.vy = 0; c.dano = 0; c.un.uAbo.value.set(0, 0, 0, 0); c.apagado = false; c.solo = false; c.ofi = 0; c.ruta = null; c.g.visible = false; c.va = 0; }
  /** Lo que hace el chofer de la patrulla. */
  maneja(c, dt) {
    const m = this.m, y = m.yo, M = m.manejo, yo = M.c, d = Math.hypot(y.x - c.x, y.z - c.z); c.va += dt; if (this.q < 1) { /* se van */ if (d > 90) { c.fuera = true; return { gas: 0, freno: 1, dir: 0 }; } const q = (c.ir ||= (() => { const a = Math.atan2(c.x - y.x, c.z - y.z); return M._cam(c.x + Math.sin(a) * 140, c.z + Math.cos(a) * 140); })()); return this._porRuta(c, q.x, q.z, 11, dt); } c.ir = null; if (c.apagado || c.dano >= 1) { if (!c.ofi && d < 30) this._oficial(c); return { gas: 0, freno: 1, dir: 0 }; }
    const v2 = yo ? yo.vR : 0; if (d < (yo ? 7.5 : 11) && v2 < 2.5) { c.cer = (c.cer || 0) + dt; if (c.v < 1.2 && c.cer > 0.5 && !c.ofi) this._oficial(c); return { gas: 0, freno: 1, dir: 0 }; } c.cer = 0; if (c.ofi) { if (d > 34 || (yo && v2 > 5)) { c.ofi = Math.max(0, c.ofi - dt); } else return { gas: 0, freno: 1, dir: 0 }; }
    if (d < 46) { const k = yo ? lim(d / 16, 0, 1.4) : 0, tx = y.x + (yo ? Math.sin(yo.a) * yo.vl * k : 0), tz = y.z + (yo ? Math.cos(yo.a) * yo.vl * k : 0); c.ruta = null; return M.hacia(c, tx, tz, yo ? Math.max(9, v2 + 5 + this.q) : 6 + d * 0.16, dt); } return this._porRuta(c, y.x, y.z, 15 + this.q * 2.6, dt);
  }
  _porRuta(c, x, z, v, dt) { const M = this.m.manejo; c.tr = (c.tr || 0) - dt; if (!c.ruta || (c.tr < 0 && Math.hypot(c.rx - x, c.rz - z) > 30)) { c.tr = 2.5 + Math.random(); c.rx = x; c.rz = z; if ((this.tru || 0) < U.uT.value) { this.tru = U.uT.value + 0.7; c.ruta = this.m.ruta.lejos(c.x, c.z, x, z) || [[x, z]]; } else c.ruta ||= [[x, z]]; } const R = c.ruta; while (R.length > 1 && Math.hypot(R[0][0] - c.x, R[0][1] - c.z) < 8 + c.v * 0.3) R.shift(); const p = R[Math.min(R.length - 1, c.v > 9 ? 1 : 0)]; return M.hacia(c, p[0], p[1], v, dt); }
  /** Se baja el oficial. */
  async _oficial(c) { c.ofi = 12; const m = this.m, dl = (l) => { const q = this.puerta(c, 0.1, l); return Math.hypot(q[0] - m.yo.x, q[1] - m.yo.z); }; c.ld = dl(1) < dl(-1) ? 1 : -1; const P = this.puerta(c, 0.1); if (m.golpes.A.filter((a) => a.poli).length >= 3) return; const M3 = await modelo(POLI); if (m.muerto) return; const mo = new Monito(m.E, M3, { ropa: POLI, extra: true }), a = { m: mo, i: 4, x: P[0], z: P[1], y: m.F.suelo(P[0], P[1], c.y + 0.8, 0.8)?.y ?? c.y, e: 1, v: 0, poli: true, hp: 5, susto: { k: "arresta", t: 60, es: 0.3, pe: 0.5 }, calma: (b, dt, w) => this._calma(b, dt, w, c) }; mo.pos.set(a.x, a.y, a.z); mo.rumbo = c.a; m.golpes.A.push(a); m.suena("mundo-puerta", a.x, a.y + 1, a.z, { volumen: 0.6 }); this._globoA(a, az(DICEN.alto)); }
  _calma(a, dt, w, c) { if (this.q >= 1) { a.susto = { k: "arresta", t: 60, pe: 0.5 }; return; } const P = this.puerta(c), d = Math.hypot(P[0] - a.x, P[1] - a.z); if (d < 0.8 || c.fuera) { a.m.quitar(); const L = w.golpes.A; L.splice(L.indexOf(a), 1); return; } const ax = (P[0] - a.x) / d, az2 = (P[1] - a.z) / d; a.v = hacia(a.v || 0, 1.6, 4, dt); a.x += ax * a.v * dt; a.z += az2 * a.v * dt; w.F.separa(a, 0.27); const s = w.F.suelo(a.x, a.z, a.y + 0.6, 0.6); if (s) a.y = hacia(a.y, s.y, 14, dt); a.m.pos.set(a.x, a.y, a.z); a.m.rumbo += giroCorto(a.m.rumbo, Math.atan2(ax, az2)) * (1 - Math.exp(-8 * dt)); a.m.paso(dt, { vel: a.v }); }
  /** Un oficial está junto a ti: si te quedas ahí, te agarra. */
  alcanza(a, d, dt) { const m = this.m, yo = m.manejo?.c; if (this.q < 1) { a.susto = null; return; } if (yo ? d > 2.6 || yo.vR > 1.6 : d > 1.15) { a.ag = Math.max(0, (a.ag || 0) - dt); return; } a.ag = (a.ag || 0) + Math.max(dt, 0.016) * (m.golpes.tirado ? 1.6 : 1); if (a.ag > 0.4 && !a.dj) { a.dj = true; this._globoA(a, az(DICEN.ya)); } if (a.ag > 1.25) this.detenido(a); }
  detenido() {
    if (this._de) return; this._de = true; const m = this.m, c = m.manejo.c; m.ausente(() => {
      this._de = false; this.S && this._fuera(); if (c) m.manejo.bajar({ arrestado: true }); if (m.golpes.tirado) { for (const t of m.golpes.T.slice()) if (t.mo === m.m) { m.golpes.T.splice(m.golpes.T.indexOf(t), 1); m.m.rag = null; t.alFin?.(t); } } m.sentado = null; this.q = 0; for (const a of m.golpes.A) a.m.quitar(); m.golpes.A.length = 0; for (const p of this.pat) p.fuera = true; if (c) { /* el coche se va al corralón */ const q = m.lugarDe("taller2"), n = (this.nc = ((this.nc || 0) + 1) % 4); if (q) { c.x = q[0] + 7 + n * 3.4; c.z = q[1] + 7; c.y = m.T.alto(c.x, c.z) + 0.2; c.a = 0.2; c.vl = c.vt = c.w = 0; c.apagado = true; c.solo = true; } }
      const P = m.lugarDe("iglesia") || [332, 92], z = P[1] + 3; m.c.pon(P[0], m.suelo(P[0], z), z); m.yo.set(P[0], m.c.y, z); m.m.pos.copy(m.yo); m.sie.salta(m.yo); m.aviso("Te detuvieron", c ? "Multa, sermón y te sueltan. El coche quedó en el deshuesadero." : "Multa, sermón y te sueltan."); m.descubre("detenido", "Una noche en la delegación", "logro"); m.p.llena?.("diversion", -12); });
  }

  /* ═══════════ Cada cuadro ═══════════ */
  paso(dt, w) {
    if (!w.fijo) { if (this.S) this._fuera(); this.cv.hidden = true; if (this.q) this.q = 0; this._bucle("al"); this._bucle("si"); return; } if ((this.tk = (this.tk || 0) - dt) < 0) { this.tk = 0.12; if (!w.sentado) this._cerca(); else this.cz = null; this._pintaE(); } this._alarmas(dt); if (this.ve > 0) this.ve -= dt; if (this.pu?.visible) { const e = (this.pm - this.pa) * (1 - Math.exp(-9 * dt)); this.pa += e; this.ho.rotation.y = -this.pa * (this.pl || 1); if (!this.pm && this.pa < 0.03) { this.pa = 0; this.pu.visible = false; this.pu.removeFromParent(); } }
    /* ¿Te ven? */ const yo = w.manejo?.c; let ven = 1e9; for (const c of this.pat) ven = Math.min(ven, Math.hypot(c.x - w.yo.x, c.z - w.yo.z)); for (const a of w.golpes?.A || []) if (a.poli) ven = Math.min(ven, Math.hypot(a.x - w.yo.x, a.z - w.yo.z) * 1.4); const bos = w.T.sombraCopa?.(w.yo.x, w.yo.z) || 0, al = w.dentroDe || w.prof > 0.3 ? 10 : mix(58, 24, lim(bos)); if (this.q >= 1) { this._esc = ven > al; this.oc = ven > al ? this.oc + dt : 0; if (this.oc > 14) { this.q = Math.max(0, this.q - dt / 5); if (this.q < 1) { this.q = 0; w.pista("Ya te perdieron"); w.descubre("escape", "Se les escaparon", "logro"); } } } else { this.q = Math.max(0, this.q - dt * 0.02); this._esc = false; } void yo;
    const n = this.q < 1 ? 0 : this.q < 2 ? 1 : this.q < 4 ? 2 : 3; if (this.q >= 1 && (this.tp -= dt) < 0) { this.tp = 5; if (this.pat.filter((c) => !c.fuera).length < n) { const li = this.pat.find((c) => c.fuera); if (li) { li.fuera = false; this._coloca(li); } else this._manda(); } else { const c = this.pat.find((q) => !q.fuera && Math.hypot(q.x - w.yo.x, q.z - w.yo.z) > 190); if (c) this._coloca(c); } }
    let ce = null, mi = 130; const t = U.uT.value; for (const c of this.pat) { const on = !c.fuera && !c.solo && this.q >= 1; if (c.fuera) { c.g.visible = false; c.x = 0; c.z = 940; c.vl = 0; c.duerme = true; c.y = -50; continue; } const a = on && Math.sin(t * 11) > 0, b = on && !a; c.tR.un.uB.value = a ? 1 : 0; c.tA.un.uB.value = b ? 1 : 0; const d = w.lejosDe(c.x, c.z); if (on && d < 60) { const s = Math.sin(c.a), k = Math.cos(c.a), l = a ? 0.3 : -0.3; w.halos.pon(c.x + k * l, c.y + c.o.h * 1.14 + 0.15, c.z - s * l, 1.5, a ? 1 : 0.15, 0.15, a ? 0.12 : 1, 0.8); } if (on && d < mi) { mi = d; ce = c; } } this._bucle("si", "mundo-sirena", ce, 0.7);
  }
  ver() {}
  soltar() { this._bucle("al"); this._bucle("si"); this.cv.remove(); this.ba.remove(); for (const c of this.pat) this.m.E.remove(c.g); }
}
export async function armar(m) { return new Robo(m); }
