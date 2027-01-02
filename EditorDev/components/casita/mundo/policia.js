/**
 * (Fase 135) LA POLICÍA, CON CABEZA. Cada oficial tiene su pulso y su valor, y entre todos se reparten el trabajo:
 *   · Si no traes arma, te persiguen a pie (se cansan), te cierran el paso y te detienen; si te resistes, sacan la macana.
 *   · Si te ven armado, se bajan por el lado contrario, corren a cubrirse detrás de la patrulla (o de un coche, o de un árbol), se agachan,
 *     se asoman por turnos, tiran poquito y se vuelven a tapar. Los balazos que les pasan cerca los hacen agacharse.
 *   · Puntería: depende de su pulso, la distancia, si te mueves, si se mueven, si es de noche y cuánto llevan apuntando. El primero es de aviso.
 *   · Uno te rodea mientras otro lo cubre. Si te pierden de vista van a donde te vieron, buscan alrededor, se avisan, y si no, se regresan.
 *   · En la plaza hay un oficial haciendo su ronda.
 */
import { THREE, U, lim, mix, giroCorto } from "./base.js";
import { PORTE } from "./armeria.js";
import { TAMANO } from "./monito.js";
import { K, CUADRO } from "./siempre.js";

const PI = Math.PI, az = (L) => L[Math.floor(Math.random() * L.length)], ent = (a, b) => a + Math.random() * (b - a), _n = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2;
const DICE = {
  suelta: ["¡Suelta el arma!", "¡Arma al piso! ¡Ya!", "¡Policía! ¡Tírala!"], aviso: ["¡Es una advertencia!", "¡La próxima no es al aire!"], baja: ["¡Baje del vehículo!", "¡Apague el motor!", "¡Manos donde las vea!"], cubre: ["¡Me cubro!", "¡Atrás de la patrulla!", "¡A cubierto!"], recarga: ["¡Recargando!", "¡Cúbreme, recargo!"], rodea: ["¡Lo rodeo por acá!", "¡Voy por la derecha!", "¡Me voy por el otro lado!"], apoyo: ["¡Te cubro!", "¡Dale, yo te cubro!", "¡Ve, ve, ve!"],
  flanco: ["¡Me está rodeando!", "¡Cámbiate de lugar!"], busca: ["¿Para dónde se fue?", "¡Lo perdí de vista!", "¡Por aquí andaba!"], revisa: ["¡Revisa allá!", "Nada por aquí…", "¡Atento!", "Tiene que estar cerca."], ahi: ["¡Ahí está!", "¡Ya lo vi!", "¡Aquí, aquí!"], oi: ["¿Oíste eso?", "¡Por allá se oyó algo!"], alto: ["¡Alto! ¡Quieto ahí!", "¡Manos arriba!", "¡Ni un paso más!"], corre: ["¡Alto, policía!", "¡Párate ahí!", "¡No corras!"], mejor: ["Así está mejor.", "Tranquilito.", "Eso, con calma."], radio: ["Central, perdimos contacto.", "Seguimos buscando, cambio.", "Pido otra unidad, cambio."], fue: ["Se nos fue…", "Ya ni modo, vámonos.", "Sin novedad, central."], ronda: ["Buenas.", "Todo tranquilo por aquí.", "¿Qué tal la tarde?", "Con cuidado, ¿eh?"],
};

export class Policia {
  constructor(m, ar) { this.m = m; this.ar = ar; this.ult = null; this.sv = 99; this.tc = 0; this.tf = 4; this.tp = 0; this.tr = 3; this.gu = null; }
  todos() { return this.m.golpes.A.filter((a) => a.poli && !a.muerto); }
  _ficha(a) { return (a.po ||= { ha: lim(0.15 + Math.random() * 0.75), va: Math.random(), pie: ent(4.3, 5.2), e: "", t: 0, n: 8, mi: 0, es: 1, ve: false, lin: false, tv: Math.random() * 0.2, sus: 0, apoya: 0, pn: Math.floor(Math.random() * 9), lado: Math.random() < 0.5 ? -1 : 1 }); }
  habla(a, k, p = 1, seg = 1.9) { const m = this.m, t = U.uT.value; if (this._th > t || Math.random() > p || m.lejosDe(a.x, a.z) > 24) return; this._th = t + 1.5; const s = az(DICE[k]); a.m.habla = 1; m.globo((a.gl ||= { punto: (r) => a.m.punto(12, r), sube: 0.4 }), s, { seg }); m.p.son?.voz?.(10 + (a.i ?? 3), s, a.m.pos); }

  /* ═══════════ Lo que ven ═══════════ */
  /** Hasta dónde te distinguen: de noche y entre los árboles, menos (salvo que traigas la antorcha o vayas en coche). */
  alcance() { const m = this.m, y = m.yo, no = U.uNoche.value, c = m.manejo?.c; return (c ? 36 : 22) * (m.antorcha || c ? 1 : mix(1, 0.62, no)) * mix(1, 0.6, lim((m.T.sombraCopa?.(y.x, y.z) || 0) * 1.4 - 0.3)); }
  /** Hasta dónde se ve en tu pantalla en esa dirección (en metros): nadie te tira desde donde no lo alcanzas a ver. */
  cuadro(dx, dz) { const s = this.m.sie, E = (s.B || 60) * (s.k || 1), l = Math.hypot(dx, dz) || 1; return Math.min((s.w / 2 / E) / Math.max(0.05, Math.abs(dx) / l), ((s.hh / 2 - 60) / E / K) / Math.max(0.05, Math.abs(dz) / l)); }
  lejos(dx, dz) { return lim(this.cuadro(dx, dz) - 0.9, 3.6, 8.5); }
  _linea(x, y, z, tx, tz, no) { const dx = tx - x, dz = tz - z, l = Math.hypot(dx, dz) || 1, A = this.ar; if (A.rayo(x, y, z, dx / l, dz / l, l)[1]) return 0; return A._coche(x, z, dx / l, dz / l, l, no) ? 1 : 2; }
  _mira(a, O, dt, d, dx, dz) {
    if ((O.tv -= dt) > 0) return; O.tv = 0.2; const w = this.m, y = w.yo, al = this.alcance(), de = Math.abs(giroCorto(a.m.rumbo, Math.atan2(dx, dz))) > 1.9 && d > 5 && !O.ve; /* por la espalda no te ven venir */ O.lin = false; const antes = O.ve; O.ve = false; if (d < al && !de) { const q = this._linea(a.x, a.y + 1.05 * TAMANO.v, a.z, y.x, y.z, [O.cu?.c, w.manejo?.c]); O.ve = q > 0; O.lin = q > 1; } if (O.ve) { this._visto(); if (!antes && O.e === "busca") { this.habla(a, "ahi"); this._avisa(a); } }
    O.pr = O.lin && this.ar._protege(a.x, a.z, y.x, y.z); O.co = O.lin && this.todos().some((b) => { if (b === a || b.m.agacha) return false; const u = ((b.x - a.x) * dx + (b.z - a.z) * dz) / d; return u > 0 && u < d && Math.abs(((b.x - a.x) * dz - (b.z - a.z) * dx) / d) < 0.5; });
  }
  _visto() { const y = this.m.yo, c = this.m.manejo?.c || this.m.c; this.sv = 0; const u = (this.ult ||= { x: 0, z: 0 }); u.x = y.x + lim((c.vx || 0) * 0.5, -4, 4); u.z = y.z + lim((c.vz || 0) * 0.5, -4, 4); }
  /** Uno te vio: los que andaban buscando se enteran. */
  _avisa(a) { for (const b of this.todos()) if (b !== a && b.po?.e === "busca") { b.po.e = ""; b.po.t = ent(0.2, 0.7); } }

  /* ═══════════ Moverse sin atravesar coches ═══════════ */
  _coches(x, z, r) { const M = this.m.manejo, L = []; for (const c of M?.todos || []) if (!c.fuera && Math.abs(c.x - x) < r && Math.abs(c.z - z) < r) { const f = M.ficha(c); L.push({ c, s: Math.sin(c.a), k: Math.cos(c.a), l: f.lar / 2, r: f.r }); } return L; }
  _cruza(q, x0, z0, x1, z1, e = 0) { const { c, s, k } = q, a0 = (x0 - c.x) * s + (z0 - c.z) * k, b0 = (x0 - c.x) * k - (z0 - c.z) * s, da = (x1 - x0) * s + (z1 - z0) * k, db = (x1 - x0) * k - (z1 - z0) * s; let t0 = 0, t1 = 1; for (const [o, d, h] of [[a0, da, q.l + e], [b0, db, q.r + e]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(o) > h) return false; continue; } const u = (-h - o) / d, v = (h - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } return t1 > t0 + 1e-3; }
  /** Por dónde irse: si hay un coche en medio, por la esquina que quede más cerca. */
  _rodeo(a, x, z) { for (const q of this._coches(a.x, a.z, 8)) { if (!this._cruza(q, a.x, a.z, x, z, 0.3)) continue; let b = null, mi = 1e9; for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = u * (q.l + 0.55), r = v * (q.r + 0.55), px = q.c.x + q.s * l + q.k * r, pz = q.c.z + q.k * l - q.s * r, di = Math.hypot(px - a.x, pz - a.z); if (di < 0.3) continue; const t = di + Math.hypot(px - x, pz - z) + (this._cruza(q, a.x, a.z, px, pz, 0.24) ? 6 : 0) + (this._dentro(px, pz, q.c) ? 20 : 0); if (t < mi) { mi = t; b = [px, pz]; } } if (b) return b; } return [x, z]; }
  _dentro(x, z, no = null) { return this._coches(x, z, 5).some((q) => { if (q.c === no) return false; const dx = x - q.c.x, dz = z - q.c.z; return Math.abs(dx * q.s + dz * q.k) < q.l + 0.24 && Math.abs(dx * q.k - dz * q.s) < q.r + 0.24; }); }
  _va(a, x, z, v) { const p = this._rodeo(a, x, z), ex0 = p[0] - a.x, ez0 = p[1] - a.z, l0 = Math.hypot(ex0, ez0) || 1e-3, y = this.m.yo, px = a.x - y.x, pz = a.z - y.z, dp = Math.hypot(px, pz) || 1e-3, re = a.susto?.k === "tira" && dp < 3.4 ? (3.4 - dp) * 0.7 : 0, ex = ex0 / l0 + (px / dp) * re, ez = ez0 / l0 + (pz / dp) * re, l = Math.hypot(ex, ez) || 1e-3, lf = Math.hypot(x - a.x, z - a.z); return { v: Math.min(v, 0.5 + lf * 5), x: ex / l, z: ez / l, l: lf }; }
  _saca(a) { for (const q of this._coches(a.x, a.z, 5)) { const dx = a.x - q.c.x, dz = a.z - q.c.z, u = dx * q.s + dz * q.k, v = dx * q.k - dz * q.s, L = q.l + 0.2, R = q.r + 0.2; if (Math.abs(u) >= L || Math.abs(v) >= R) continue; let nu = u, nv = v; if (L - Math.abs(u) < R - Math.abs(v)) nu = Math.sign(u || 1) * L; else nv = Math.sign(v || 1) * R; a.x = q.c.x + q.s * nu + q.k * nv; a.z = q.c.z + q.k * nu - q.s * nv; } }
  _pisa(x, z, y) { const m = this.m, s = m.F.suelo(x, z, y + 0.6, 0.9); if (!s || m.T.agua(x, z) - s.y > 0.2) return false; const p = { x, z, y: s.y }; m.F.separa(p, 0.25, 1.2); return Math.hypot(p.x - x, p.z - z) < 0.12; }

  /* ═══════════ Dónde cubrirse ═══════════ */
  /** { x, z: agachado; px, pz: asomado; c: el coche, si es uno } */
  _cubierta(a, max = 15) {
    const y = this.m.yo, ot = this.todos().filter((b) => b !== a && b.po?.cu).map((b) => b.po.cu); let b = null, mi = 1e9; const pon = (o, x, z, extra) => { const t = Math.hypot(x - a.x, z - a.z); if (t > max) return; const dy = Math.hypot(x - y.x, z - y.z), cu = this.cuadro(x - y.x, z - y.z); if (dy < 3 || dy > 19 || (a.po.malo && U.uT.value < a.po.malo[2] && Math.hypot(a.po.malo[0] - x, a.po.malo[1] - z) < 1)) return; const s = t + extra + Math.abs(dy - Math.min(8, cu - 0.6)) * 0.35 + Math.max(0, dy - cu + 0.3) * 2.6 + (this._junto(a, x, z) < 2.8 ? 7 : 0); if (s >= mi || ot.some((q) => Math.hypot(q.x - x, q.z - z) < 1)) return; if (!this._pisa(x, z, a.y) || this._dentro(x, z, o.c)) return; mi = s; b = { px: x, pz: z, ...o, x, z }; };
    for (const q of this._coches(a.x, a.z, max + 3)) { const c = q.c; if (c.mio || c.k === "moto" || (c.v || 0) > 0.7) continue; for (const [u, v] of [[0.55, 1], [-0.55, 1], [0.55, -1], [-0.55, -1], [1, 0], [-1, 0]]) { const l = u * (v ? q.l : q.l + 0.5), r = v * (q.r + 0.5), x = c.x + q.s * l + q.k * r, z = c.z + q.k * l - q.s * r; if (this._cruza(q, y.x, y.z, x, z, -0.1)) pon({ c }, x, z, c.esPat ? 0 : c.quieto || c.solo || c.apagado ? 1 : 3.5); } }
    for (const o of this.m.F.redondos?.(a.x, a.z, Math.min(9, max)) || []) { if (o.r < 0.14 || o.r > 1 || o.y1 < a.y + 1.3) continue; const d = Math.hypot(o.x - y.x, o.z - y.z) || 1, ux = (o.x - y.x) / d, uz = (o.z - y.z) / d, l = o.r + 0.36, s = (a.po.lado || 1) * (o.r + 0.42); pon({ px: o.x + ux * l * 0.6 + uz * s, pz: o.z + uz * l * 0.6 - ux * s, tr: true }, o.x + ux * l, o.z + uz * l, 3.2); } return b;
  }
  /** Qué tan cerca de ti pasaría si se fuera derecho para allá. */
  _junto(a, x, z) { const y = this.m.yo, dx = x - a.x, dz = z - a.z, l = dx * dx + dz * dz || 1, k = lim(((y.x - a.x) * dx + (y.z - a.z) * dz) / l); return Math.hypot(a.x + dx * k - y.x, a.z + dz * k - y.z); }
  _tapado(a, O) { const c = O.cu, y = this.m.yo; if (!c) return false; if (c.tr) return this._linea(y.x, y.y + 1, y.z, c.x, c.z) < 2; const q = this._coches(c.c.x, c.c.z, 1).find((q) => q.c === c.c); return !!q && this._cruza(q, y.x, y.z, c.x, c.z, -0.1); }

  /* ═══════════ Repartirse ═══════════ */
  _ordena(dt, L) {
    if ((this.tc -= dt) > 0) return; this.tc = 0.6; this.tf -= 0.6; const q = this.m.robo?.q || 0; if (this.tf > 0 || L.length < 2 || q < 2) return; const V = L.filter((a) => a.susto?.k === "tira" && a.po); if (V.length < 2 || !V.some((a) => a.po.ve) || V.some((a) => a.po.e === "flanquea")) return; const c = V.filter((a) => /cubre|libre/.test(a.po.e) && !(a.po.rec > 0)).sort((a, b) => b.po.va - a.po.va)[0]; if (!c) return;
    const y = this.m.yo, ot = V.filter((a) => a !== c), me = Math.atan2(ot.reduce((s, a) => s + a.x - y.x, 0), ot.reduce((s, a) => s + a.z - y.z, 0)), aa = Math.atan2(c.x - y.x, c.z - y.z), sg = Math.sign(giroCorto(me, aa)) || c.po.lado; for (const g of [1.5, 1.2, -1.5, 1.9, -1.2]) { const t = me + sg * g, r = this.lejos(Math.sin(t), Math.cos(t)), x = y.x + Math.sin(t) * r, z = y.z + Math.cos(t) * r; if (!this._pisa(x, z, c.y)) continue; c.po.fl = [x, z]; c.po.e = "flanquea"; c.po.t = 6.5; c.po.cu = null; this.habla(c, "rodea"); const b = ot.find((a) => a.po.ve) || ot[0]; b.po.apoya = 2.6; if (b.po.e === "cubre" && !(b.po.rec > 0)) b.po.t = 0; setTimeout(() => this.m.vivo && !b.muerto && this.habla(b, "apoyo", 0.8), 900); break; } this.tf = ent(6, 11);
  }
  _turnos(a) { const q = this.m.robo?.q || 0; let n = 0; for (const b of this.todos()) if (b !== a && b.po?.e === "asoma") n++; return n < [1, 1, 1, 2, 2, 3][Math.min(5, Math.floor(q))]; }

  /* ═══════════ Con la pistola afuera ═══════════ */
  tira(a, dt, w, d, dx, dz) {
    const A = this.ar, O = this._ficha(a), S = a.susto, R = w.robo, q = R?.q || 0, yo = w.manejo?.c; if (q < 1 || A.muerto || !A.letal()) { A._arma(a, null); a.m.porte = null; a.m.agacha = 0; O.e = ""; O.cu = null; if (q >= 1 && !A.muerto) this.habla(a, "mejor"); a.susto = { k: "arresta", t: 60, pe: 0.8 }; return { v: 0 }; }
    A._arma(a, "pistola"); this._mira(a, O, dt, d, dx, dz); O.t -= dt; if (O.apoya > 0) O.apoya -= dt; a.m.cara("enojado", 0.4); const al = Math.atan2(dx, dz); O.sus = Math.max(0, O.sus - dt * 0.7); O.mi = lim(O.mi + (O.ve && O.e === "asoma" ? dt * (0.35 + O.ha * 0.6) : -dt * 0.4)); if (yo && !O.ve && d > 30) O.e = "regresa";
    if (!O.e) { if (O.t > 0) return { v: 0, ru: al }; O.e = "saca"; O.t = 0.42; if (!S.av) { S.av = 1; this.habla(a, yo ? "baja" : "suelta"); } }
    if (O.e === "saca") { a.m.agacha = 0; a.m.porte = O.t > 0.2 ? PORTE.pistolaB : PORTE.pistola; if (O.t < 0) this._decide(a, O); return { v: 0, ru: al }; }
    if (!O.ve && this.sv > 2.6 && O.e !== "busca" && O.e !== "regresa") { O.e = "busca"; O.pt = null; O.cu = null; O.pa = 0; this.habla(a, "busca", 0.7); }
    if (O.e === "busca") return this._busca(a, O, dt, w); if (O.e === "regresa") return this._regresa(a, O, dt, d);
    if (O.e === "corre") { /* a cubrirse */ const c = O.cu; a.m.agacha = 0; a.m.porte = PORTE.pistolaB; if (!c || O.t < 0 || (c.c && (c.c.v || 0) > 1)) { if (c) O.malo = [c.x, c.z, U.uT.value + 9]; O.cu = null; O.e = "libre"; O.t = 0.4; return { v: 0 }; } const r = this._va(a, c.x, c.z, 4.7); if (r.l < 0.34) { O.e = "cubre"; O.t = ent(0.5, 1.3) + (1 - O.va) * 0.5; } return r; }
    if (O.e === "flanquea") { const f = O.fl; a.m.agacha = 0; a.m.porte = PORTE.pistolaB; const r = this._va(a, f[0], f[1], 4.5); if (r.l < 0.8 || O.t < 0 || (O.sus > 0.9 && O.va < 0.6)) this._decide(a, O); return r; }
    if (O.e === "cubre") {
      const c = O.cu; if (!c) { this._decide(a, O); return { v: 0 }; } a.m.agacha = c.tr ? 0 : 1; a.m.porte = O.rec > 0 ? PORTE.carga : PORTE.pistolaB; const r = this._va(a, c.x, c.z, 2.6); if (O.rec > 0) { if ((O.rec -= dt) <= 0) { O.n = 8; w.suena("recarga", a.x, a.y + 1, a.z, { volumen: 0.4 }); O.t = Math.max(O.t, 0.4); } } else if (O.n <= 0) { O.rec = ent(1.6, 2.3) - O.ha * 0.4; this.habla(a, "recarga", 0.6); if (a.am) A.ar.punto(a.am, -6, -1, _p), A.tir.suelta("cargador", _p.x, _p.y, _p.z, 0, 0, 0.1); }
      if ((O.tt = (O.tt || 0) - dt) < 0) { O.tt = 0.45; O.des = this._tapado(a, O) ? 0 : (O.des || 0) + 1; if (O.des > 2 && this.sv < 1) { O.des = 0; this.habla(a, "flanco", 0.6); this._decide(a, O); return { v: 0 }; } } if (O.t < 0 && !(O.rec > 0) && O.sus < 0.5 && !w.golpes.tirado && this._turnos(a)) { O.e = "asoma"; O.t = 0.34 + (1 - O.ha) * 0.4; O.ti = O.apoya > 0 ? 3 : 1 + Math.floor(Math.random() * 2.4); O.mi = 0.12 + O.ha * 0.25; O.fa = 0; } return { v: r.l > 0.25 ? r.v : 0, x: r.x, z: r.z, ru: al };
    }
    if (O.e === "asoma") { /* se levanta (o sale a un lado del árbol), apunta, tira poquito y se tapa */
      const c = O.cu; a.m.agacha = 0; a.m.porte = a.am?.ti < 0.12 ? PORTE.pistolaT : PORTE.pistola; let r = { v: 0 }; if (c) { r = this._va(a, c.px, c.pz, 3); if (r.l < 0.2) r.v = 0; } if (O.sus > 0.8 && O.va < 0.85) { O.e = c ? "cubre" : "libre"; O.t = ent(1.1, 2.2); return { ...r, v: 0, ru: al }; }
      if (O.t < 0) { const fu = d > this.cuadro(dx, dz) + 0.5; if (fu) O.fa = 9; if (O.lin && !fu && !O.pr && !O.co && d < 21 && !w.golpes.tirado && !w._au && !w._cierra) { this._dispara(a, O, d, dx, dz, q, yo); O.t = ent(0.36, 0.62) * (q >= 4 ? 0.8 : 1); if (--O.ti <= 0 || O.n <= 0) { O.e = c ? "cubre" : "libre"; O.t = ent(1.1, 2.7) * (1.35 - O.va * 0.5) * (1 - q * 0.06); O.ma = ent(0.5, 1.2); } } else { O.t = 0.3; if (++O.fa > 2) { O.fa = 0; if (fu) { O.cu = null; O.e = "libre"; O.t = 0.6; O.td = 2.2; } else if (c && Math.random() < 0.5) { O.e = "cubre"; O.t = ent(0.6, 1.4); } else this._decide(a, O, true); } } } return { ...r, ru: al };
    }
    /* Sin dónde cubrirse: se mueve de lado, se hinca, tira, y otra vez; y sigue buscando con qué taparse. */
    O.cu = null; if ((O.td = (O.td || 1) - dt) < 0) { O.td = 1.4; const c = d < this.cuadro(dx, dz) + 2 ? this._cubierta(a, 9) : null; if (c) { O.cu = c; O.e = "corre"; O.t = 1.4 + Math.hypot(c.x - a.x, c.z - a.z) / 2.6; this.habla(a, "cubre", 0.4); return { v: 0, ru: al }; } } if (O.n <= 0 && !(O.rec > 0)) { O.rec = ent(1.7, 2.3); this.habla(a, "recarga", 0.6); } if (O.rec > 0) { if ((O.rec -= dt) <= 0) { O.n = 8; w.suena("recarga", a.x, a.y + 1, a.z, { volumen: 0.4 }); } a.m.agacha = 0; a.m.porte = PORTE.carga; return { v: 1.6, x: -dx / d, z: -dz / d, ru: al }; }
    const le = this.lejos(dx, dz); if (O.t < 0 && O.ve && d < le + 1.2 && this._turnos(a)) { O.e = "asoma"; O.t = 0.4 + (1 - O.ha) * 0.35; O.ti = 1 + Math.floor(Math.random() * 2); O.mi = 0.1 + O.ha * 0.2; O.fa = 0; O.lado *= Math.random() < 0.5 ? -1 : 1; } a.m.agacha = 0; a.m.porte = PORTE.pistolaB; const D = le - (a.i % 3) * 0.4 - O.va * 0.6, rx = d > D + 1.5 ? 0.9 : d < D - 2 ? -0.9 : 0, sx = dx / d, sz = dz / d; let x = sx * rx - sz * O.lado, z = sz * rx + sx * O.lado; for (const b of this.todos()) if (b !== a) { const ex = a.x - b.x, ez = a.z - b.z, e = Math.hypot(ex, ez) || 0.01; if (e < 1.8) { x += (ex / e) * (1.9 - e) * 1.5; z += (ez / e) * (1.9 - e) * 1.5; } } const l = Math.hypot(x, z) || 1; return { v: d > D + 4 ? 4 : 2.5, x: x / l, z: z / l, ru: al };
  }
  _decide(a, O, otra = false) { const c = this._cubierta(a, otra ? 9 : 15); if (c && !(otra && O.cu && Math.hypot(c.x - O.cu.x, c.z - O.cu.z) < 0.6)) { O.cu = c; O.e = "corre"; O.t = 1.4 + Math.hypot(c.x - a.x, c.z - a.z) / 2.6; this.habla(a, "cubre", 0.35); } else { O.cu = null; O.e = "libre"; O.t = ent(0.5, 1.1); O.td = 1.4; } }
  /** Un tiro. Lo que se abre depende de su pulso, la distancia, tu movimiento, el suyo, la luz y cuánto lleva apuntando. */
  _dispara(a, O, d, dx, dz, q, yo) {
    const m = this.m, A = this.ar, c = yo || m.c, vx = yo ? yo.vl * Math.sin(yo.a) : c.vx, vz = yo ? yo.vl * Math.cos(yo.a) : c.vz, la = Math.abs(vx * dz - vz * dx) / d, av = !O.avi && q < 3; O.avi = true; O.n--; const s = (0.034 + 0.085 * (1 - O.ha)) * (1 + d / 14) * (1 + lim(la / 3.2) * 1.1 + lim(la / 12) * 0.8) * ((a.v || 0) > 0.6 ? 1.7 : 1) * (1.55 - 0.75 * O.mi) * mix(1, 1.28, U.uNoche.value) * (O.apoya > 0 ? 1.6 : 1) * (A.hp < 30 ? 1.25 : 1); let an = Math.atan2(dx, dz) + _n() * s; if (av) an += (Math.random() < 0.5 ? -1 : 1) * ent(0.3, 0.55); O.mi *= 0.6; this.tiros = (this.tiros || 0) + 1;
    a.m.rumbo += giroCorto(a.m.rumbo, Math.atan2(dx, dz)); const p = a.m.punto(5, _p), sn = Math.sin(an), cs = Math.cos(an), L = 13 * CUADRO, ox = p.x + sn * L, oy = p.y + 5 * CUADRO, oz = p.z + cs * L, y = a.y + 1.05 * TAMANO.v; if (a.am) a.am.ti = 0; m.suena("pistola", a.x, a.y + 1, a.z, { volumen: 0.85, tono: ent(0.9, 1) }); A._fogon(ox, oy, oz, sn, cs, "pistola"); A.fg.g = () => a.am; A.fg.b = A.ar.J.pistola; A.ruido = 0; A._bala(a.x, y, a.z, sn, cs, 22, 5 + q * 0.6, a, [ox, oy, oz]); A.tir.suelta("casquillo", p.x, p.y + 0.1, p.z + 0.06, -cs * ent(0.6, 1.2), ent(1.8, 2.5), ent(0.1, 0.6)); A.susto(a.x, a.z, 14); if (av) this.habla(a, "aviso", 0.8);
  }

  /* ═══════════ Buscar y regresar ═══════════ */
  _busca(a, O, dt, w) {
    const u = this.ult || { x: a.x, z: a.z }, t = U.uT.value; if (O.ve) { O.e = ""; O.t = ent(0.1, 0.4); return { v: 0 }; } a.m.agacha = 0; if (a.am) a.m.porte = PORTE.pistolaB; /* si corres cerca, te oyen */ const y = w.yo, dy = Math.hypot(y.x - a.x, y.z - a.z); if (dy < 11 && (w.c.vel > 3.6 || A_(this).ruido > 0.5) && !(this.to > t) && !w.sentado) { this.to = t + 3; u.x = y.x + ent(-2.5, 2.5); u.z = y.z + ent(-2.5, 2.5); O.pt = null; O.pa = 0; this.habla(a, "oi", 0.8); }
    if (O.pa > 0) { O.pa -= dt; if (O.ra) a.m.porte = PORTE.radio; if (O.pa <= 0) O.ra = false; return { v: 0, ru: (O.rb ?? a.m.rumbo) + Math.sin(t * 1.9 + O.pn) * 1.15 }; }
    if (!O.pt) { const ix = this.todos().indexOf(a), n = O.pn++; if (!O.fui && ix === 0) O.pt = [u.x, u.z, 3.8]; else for (let i = 0; i < 7; i++) { const g = (n + i) * 2.399 + ix * 2, r = 3 + ((n * 0.37 + i * 0.2) % 1) * 8, x = u.x + Math.sin(g) * r, z = u.z + Math.cos(g) * r; if (this._pisa(x, z, a.y)) { O.pt = [x, z, O.fui ? 2.1 : 3.6]; break; } } O.fui = true; O.tb = 7; if (!O.pt) { O.pa = 1; return { v: 0 }; } }
    O.tb -= dt; const r = this._va(a, O.pt[0], O.pt[1], O.pt[2]); if (r.l < 0.7 || O.tb < 0) { O.pt = null; O.pa = ent(1, 2.2); O.rb = a.m.rumbo; O.ra = Math.random() < 0.3; this.habla(a, O.ra ? "radio" : "revisa", 0.45); } if (U.uNoche.value > 0.5) { const s = Math.sin(a.m.rumbo), c = Math.cos(a.m.rumbo); w.halos.pon(a.x + s * 1.9, a.y + 0.15, a.z + c * 1.9, 1.5, 1, 0.95, 0.78, 0.3); } return r;
  }
  /** Te fuiste lejos: corre a su patrulla y se sube. */
  _regresa(a, O, dt, d) { const c = a.pa, R = this.m.robo; a.m.agacha = 0; a.m.porte = null; if (!c || c.fuera || c.solo || d < 20) { O.e = ""; return { v: 0 }; } const P = R.puerta(c), r = this._va(a, P[0], P[1], 5); if (r.l < 0.6) { a.fue = true; this.m.suena("mundo-puerta2", a.x, a.y + 1, a.z, { volumen: 0.5 }); } return r; }

  /* ═══════════ A pie, sin arma ═══════════ */
  arresta(a, dt, w, d, dx, dz) {
    const A = this.ar, O = this._ficha(a), yo = w.manejo?.c, re = A.resiste() && !yo, q = w.robo?.q || 0; this._mira(a, O, dt, d, dx, dz); O.t -= dt; if (!/busca|regresa/.test(O.e)) O.e = ""; if (d > 34 && a.pa) O.e = "regresa"; if (O.e === "regresa") { A._arma(a, null); return this._regresa(a, O, dt, d); } if (!O.ve && this.sv > 1.8 && d > 2.5) { if (O.e !== "busca") { O.e = "busca"; O.pt = null; O.pa = 0; O.fui = false; this.habla(a, "busca", 0.7); } A._arma(a, null); a.m.porte = null; return this._busca(a, O, dt, w); } O.e = "";
    const L = this.todos().filter((b) => b.susto?.k === "arresta").sort((p, r) => w.lejosDe(p.x, p.z) - w.lejosDe(r.x, r.z)), ix = L.indexOf(a), qu = (yo ? yo.vR : w.c.vel) < 0.6; A._arma(a, re ? "macana" : ix > 0 && q >= 2 ? "pistola" : null); const cer = d < (yo ? 3 : 1.4) || w.golpes.tirado; a.m.porte = re ? PORTE.macana : ix > 0 && q >= 2 ? (qu && d < 6 ? PORTE.pistola : PORTE.pistolaB) : null; if (cer && (ix <= 0 || re)) return null;
    /* Los demás te cierran el paso o se quedan cuidando. */ const aa = Math.atan2(-dx, -dz); let x = w.yo.x, z = w.yo.z; if (ix > 0) { const g = aa + (ix % 2 ? 1 : -1) * (qu ? 1.1 : 0.7), r = qu ? 2.3 : 1.2, ve = qu ? 0 : 0.5; x += Math.sin(g) * r + (w.c.vx || 0) * ve; z += Math.cos(g) * r + (w.c.vz || 0) * ve; } else if (!qu) { x += lim((w.c.vx || 0) * d * 0.1, -3, 3); z += lim((w.c.vz || 0) * d * 0.1, -3, 3); }
    if (qu && !re && d < 6.5 && ix === 0 && !yo) { a.m.porte = PORTE.senala; this.habla(a, "alto", 0.5); const r = this._va(a, x, z, 1.9); return { ...r, ru: Math.atan2(dx, dz) }; } if (!qu) this.habla(a, "corre", 0.01); const r = this._va(a, x, z, O.pie * (O.es < 0.12 ? 0.68 : 1)); O.es = lim(O.es + (r.v > 3 ? -dt * 0.06 : dt * 0.14)); if (ix > 0 && r.l < 0.5) return { v: 0, ru: Math.atan2(dx, dz) }; return r;
  }

  /* ═══════════ Cada cuadro ═══════════ */
  paso(dt, w) {
    const L = this.todos(); this.sv += dt; this._guardia(dt, w, L); if (!L.length && (w.robo?.q || 0) < 1) { this.ult = null; return; } this._ordena(dt, L); for (const a of L) { if (a.m.rag) { if (a.po) { a.po.e = ""; a.po.cu = null; } continue; } this._saca(a); if (a.fue || (a.pa && w.lejosDe(a.x, a.z) > 80)) { this.ar._arma(a, null); a.m.quitar(); const G = w.golpes.A; G.splice(G.indexOf(a), 1); } }
    /* Las patrullas también ven. */ if ((this.tp -= dt) < 0) { this.tp = 0.3; const al = this.alcance() * 1.35, y = w.yo; for (const c of w.robo?.pat || []) if (!c.fuera && !c.solo && Math.hypot(c.x - y.x, c.z - y.z) < al && !this.ar.rayo(...this._ojos(c, y))[1]) { this._visto(); break; } }
  }
  _ojos(c, y) { const dx = y.x - c.x, dz = y.z - c.z, l = Math.hypot(dx, dz) || 1; return [c.x, c.y + 1.3, c.z, dx / l, dz / l, l]; }
  /** ¿Te perdieron de vista? (cuenta para que se cansen de buscarte) */
  perdido() { return this.sv > 3.5; }
  /** Te pasó cerca un balazo de él: se agacha. */
  zumba(x, z, dx, dz, t) { for (const a of this.todos()) { const px = a.x - x, pz = a.z - z, u = px * dx + pz * dz; if (u > 0 && u < t + 1.5 && Math.abs(px * dz - pz * dx) < 1 && a.po) { a.po.sus = Math.min(1.6, a.po.sus + 0.75); a.po.mi *= 0.4; } } }

  /* ═══════════ El de la ronda ═══════════ */
  async _guardia(dt, w, L) {
    if ((this.tr -= dt) > 0) return; this.tr = 2; const P = w.lugarDe?.("iglesia"), g = this.gu; if (!P || !w.fijo) return; const d = Math.hypot(P[0] - w.yo.x, P[1] - w.yo.z); if (g) { if (!w.golpes.A.includes(g)) this.gu = null; else if (d > 110 && !g.susto) { this.ar._arma(g, null); g.m.quitar(); w.golpes.A.splice(w.golpes.A.indexOf(g), 1); this.gu = null; } return; } if (d > 85 || d < 26 || L.length || (w.robo?.q || 0) >= 1 || this._tr || this.gt > U.uT.value) return; this._tr = true;
    const pu = [[0, 3], [-9, 8], [-4, 17], [8, 14], [11, 5]].map(([x, z]) => [P[0] + x, P[1] + z]).filter(([x, z]) => this._pisa(x, z, w.T.alto(x, z))); if (pu.length > 2) { const a = await w.robo.oficial(pu[0][0], pu[0][1], PI, (b, t, q) => this._ronda(b, t, q)); if (a) { a.rp = pu; a.ri = 0; a.rt = 2; this.gu = a; } } this._tr = false;
  }
  _ronda(a, dt, w) {
    const q = w.robo?.q || 0, d = w.lejosDe(a.x, a.z); if (q >= 1 && d < 34) { a.susto = { k: "arresta", t: 60, es: 0.4, pe: 0.5 }; this.gt = U.uT.value + 120; return; } let v = 0, ru = null, x = 0, z = 0; a.rt -= dt; if (a.rt > 0) { a.v = 0; ru = (a.rb ?? a.m.rumbo) + Math.sin(U.uT.value * 0.8 + a.i) * 0.9; a.m.porte = a.rr ? PORTE.radio : null; if (d < 3.2) { ru = Math.atan2(w.yo.x - a.x, w.yo.z - a.z); if (!(a.rs > U.uT.value)) { a.rs = U.uT.value + 30; this.habla(a, "ronda"); a.m.gesto("saluda"); } } } else { a.m.porte = null; const p = a.rp[a.ri % a.rp.length], r = this._va(a, p[0], p[1], 1.15); v = r.v; x = r.x; z = r.z; if (r.l < 0.5) { a.ri++; a.rt = ent(3, 8); a.rb = a.m.rumbo; a.rr = Math.random() < 0.25; } } this.mueve(a, dt, w, v, x, z, ru);
  }
  mueve(a, dt, w, v, x, z, ru = null) { a.v = (a.v || 0) + (v - (a.v || 0)) * (1 - Math.exp(-5 * dt)); a.x += x * a.v * dt; a.z += z * a.v * dt; w.F.separa(a, 0.27); const s = w.F.suelo(a.x, a.z, a.y + 0.6, 0.6); if (s) a.y += (s.y - a.y) * (1 - Math.exp(-14 * dt)); a.m.pos.set(a.x, a.y, a.z); a.m.rumbo += giroCorto(a.m.rumbo, ru ?? Math.atan2(x, z)) * (1 - Math.exp(-(ru != null ? 4 : 8) * dt)); a.m.paso(dt, { vel: a.v }); }
  /** Cuando ya no te buscan: un vistazo, aviso por radio, y de vuelta a la patrulla. */
  calma(a, dt, w, c) {
    if ((w.robo?.q || 0) >= 1) { a.fi = null; a.susto = { k: "arresta", t: 60, pe: 0.5 }; return; } a.m.agacha = 0; this.ar._arma(a, null); a.fi ??= ent(1.2, 2.6); if (a.fi > 0) { if (!a.fd) { a.fd = true; this.habla(a, "fue", 0.7); } a.fi -= dt; a.m.porte = a.i & 1 ? PORTE.radio : null; this.mueve(a, dt, w, 0, 0, 0, a.m.rumbo + Math.sin(U.uT.value * 1.6) * 0.3); return; } a.m.porte = null; const P = w.robo.puerta(c), r = this._va(a, P[0], P[1], 1.7); if (r.l < 0.7 || c.fuera) { a.m.quitar(); const L = w.golpes.A; L.splice(L.indexOf(a), 1); return; } this.mueve(a, dt, w, r.v, r.x, r.z);
  }
  /** De quién hay que estar pendiente: hacia dónde queda el pleito (metros: a un lado, y hacia arriba de la pantalla). */
  pelea() { const y = this.m.yo, t = U.uT.value; let x = 0, v = 0, n = 0; for (const a of this.m.golpes.toda()) { if (a.muerto || a.m.rag || !/tira|arresta|pelea/.test(a.susto?.k) || a.po?.e === "busca") continue; const dx = a.x - y.x, dz = a.z - y.z, d = Math.hypot(dx, dz); if (d > 15 || (a.susto.k === "arresta" && d > 8)) continue; const p = 1 / (3 + d); x += dx * p; v += -dz * K * p; n += p; } if (n) { this.pt = t; return { x: x / n, v: v / n }; } return t - (this.pt ?? -9) < 1.2 ? { x: 0, v: 0 } : null; }
}
const A_ = (p) => p.ar, _p = new THREE.Vector3();
