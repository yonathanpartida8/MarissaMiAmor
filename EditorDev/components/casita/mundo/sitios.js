/**
 * (Fase 133) AYUDAS PARA LEVANTAR LUGARES: cada sitio junta su obra en pocas mallas que se apagan de lejos, con sus muebles, sus
 * letreros y sus casas (las puertas se abren solas y el techo se quita al entrar). Lo usan el Bosque Viejo (viejo.js) y los demás
 * lugares nuevos (lejos.js).
 */
import { THREE, esPixel } from "./base.js";
import { Obra, M, matObra, letrero } from "./obra.js";
import { levanta } from "./casa.js";
import { juego, Utiles } from "./utileria.js";
import { adornos } from "./adornos.js";
import { amuebla, luce, dibuja } from "./interiores.js";

/** Una bóveda o sombrero: anillos uno sobre otro. */
export function cupula(o, x, y, z, r, h, k, op = {}) { const n = op.pasos || 4; let a = 0; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, r0 = r * Math.cos(t0 * 1.571), r1 = r * Math.cos(t1 * 1.571), y0 = h * Math.sin(t0 * 1.571), y1 = h * Math.sin(t1 * 1.571); o.tubo(x, y + y0, z, r0, Math.max(0.01, r1), y1 - y0, k, { n: op.n || 12, tapa: i === n - 1, pie: 1, ...op, t: op.tt ? op.tt[Math.min(op.tt.length - 1, i)] : op.t }); a = r1; } return a; }
export const MADERA = [0.55, 0.42, 0.32], CAL = [1, 0.97, 0.92], dice = (w, t, seg = 5) => w.globo({ punto: (r) => w.m.punto(12, r) }, t, { seg });

export async function sitio(m) {
  const mat = (m.obra ||= await matObra()), T = m.T, Y = (x, z) => T.alto(x, z), [aH, jr, jb, ji, jp, jc] = await Promise.all([adornos(), ...["rocas", "bosque", "interior", "pueblo", "costa"].map(juego)]), uR = new Utiles(m, ji, { dentro: 0.35, clave: "cab" }), R = new Utiles(m, jr, { musgo: 0.75, ama: 14 }), B = new Utiles(m, jb, { musgo: 0.4, clave: "bosque" }), I = new Utiles(m, ji, { dentro: 0.35, clave: "cab" }), P = new Utiles(m, jp), C = new Utiles(m, jc), D = [R, B, I, P, C, uR], MA = [], casas = [], S = { THREE, m, mat, T, Y, R, B, I, P, C, jr, jb, ji, jp, jc, MA, casas };
  /** Mete una obra al mundo (con lo que mide, para apagarla de lejos). */
  S.mete = (o, lejos = 200) => { if (o.vacia) return null; const me = o.malla(mat); me.matrixAutoUpdate = false; m.E.add(me); const b = me.geometry.boundingSphere; MA.push({ me, x: b.center.x, z: b.center.z, r: b.radius, lejos }); return me; };
  S.suelto = (me, x, z, r = 2, lejos = 150) => { m.E.add(me); MA.push({ me, x, z, r, lejos }); return me; };
  S.letra = (txt, w, h, x, y, z, g = 0, o = {}) => { const l = letrero(txt, w, h, o); l.position.set(x, y, z); l.rotation.y = g; return S.suelto(l, x, z, w, 130); };
  S.pon = (D2, k, x, z, g = 0, e = 1, dy = 0) => D2.firme(k, x, Y(x, z) + dy, z, g, e);
  S.cosa = (x, z, r, txt, hace, o = {}) => m.cosa({ x, y: o.y ?? Y(x, z), z, r, txt, hace, ...o });
  /** Un poste con sus tablas (el ángulo: 0 al este, 90 al norte, 180 al oeste, 270 al sur). */
  S.poste = (x, z, L) => { const y = Y(x, z), o = new Obra(); o.en(x, y, z); o.tubo(0, -0.4, 0, 0.075, 0.06, 2.5, M.tablones, { t: MADERA, n: 7 }); m.F.redondo(x, z, 0.12); L.forEach(([txt, a], i) => { const yy = 1.95 - i * 0.36, g = (a * Math.PI) / 180, w = 0.5 + txt.length * 0.062; o.en(0, yy, 0, g); o.caja(w / 2, 0, 0, w, 0.26, 0.15, M.tablones, { t: [0.82, 0.62, 0.45], sin: "" }); for (const s of [1, -1]) o.tri(...(s > 0 ? [[w, 0, 0.075], [w + 0.2, 0.13, 0], [w, 0.26, 0.075]] : [[w + 0.2, 0.13, 0], [w, 0, -0.075], [w, 0.26, -0.075]]), M.tablones, { t: [0.82, 0.62, 0.45] }); o.fin(); for (const s of [1, -1]) { const c = Math.cos(g), n = Math.sin(g), u = w / 2, v = 0.082 * s; S.letra(txt, w - 0.1, 0.2, x + u * c + v * n, y + yy + 0.13, z - u * n + v * c, g + (s < 0 ? Math.PI : 0), { fondo: "#a87d57", tinta: "#2e1c10", borde: "", alto: 72 }); } }); o.fin(); S.mete(o, 120); };
  /** Una cerca de palos de punto a punto. */
  S.cerca = (L, { h = 1.15, t = MADERA, cada = 2.2, rieles = [0.45, 0.95], choca = true } = {}) => { const o = new Obra(); for (let i = 0; i < L.length - 1; i++) { const [x0, z0] = L[i], [x1, z1] = L[i + 1], l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / cada)); for (let k = 0; k <= n; k++) { const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n, y = Y(x, z); o.tubo(x, y - 0.4, z, 0.08, 0.065, h + 0.4, M.tablones, { t, n: 6 }); if (k < n) { const a = x0 + ((x1 - x0) * (k + 1)) / n, b = z0 + ((z1 - z0) * (k + 1)) / n, y2 = Y(a, b); for (const q of rieles) o.viga([x, y + q, z], [a, y2 + q, b], 0.06, 0.11, M.tablones, { t }); } } if (choca) m.F.caja((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0), l, 0.2, Math.min(Y(x0, z0), Y(x1, z1)) - 1, Math.max(Y(x0, z0), Y(x1, z1)) + h); } return S.mete(o, 190); };
  /** Una casa de las de SUELTOS, con sus muebles [[modelo, x, z, giro, tamaño, sobre qué]…] y su luz. */
  S.casa = (def, op, muebles = [], n = -1) => { const c = levanta(m, def, mat, op); casas.push(c); (m.casas ||= []).push(c); MA.push({ me: c.G, x: def.x, z: def.z, r: Math.max(def.w, def.d), lejos: 260 }); if (n >= 0) amuebla(m, c, def, n, aH, { uI: I, uP: P, uR }, mat, dice); for (const [k, x, z, g = 0, e = 1, dy = 0] of muebles) { const Q = ji.info[k] ? I : jp.info[k] ? P : jb.info[k] ? B : C, [X, Z] = c.mundo(x, z); dy ? Q.pon(k, X, c.piso + dy, Z, g + c.gi, e) : Q.firme(k, X, c.piso, Z, g + c.gi, e); } const [lx, lz] = c.mundo(0, 0); if (n < 0 || c.gr) m.luz(lx, c.piso + 2.4, lz, { r: 9, f: 1.2, c: [1, 0.74, 0.46], noche: false, halo: 0, dentro: c }); const [px, pz] = c.mundo((op.px || 0) + 1.1, def.d / 2 + 0.35); m.luz(px, c.piso + 2.1, pz, { r: 7, f: 0.9, halo: 0.45 }); return c; };
  /** Algo para sentarse. */
  S.silla = (x, z, rumbo, alto = 0.47, txt = "Sentarse") => S.cosa(x, z, 1.2, txt, (w) => w.sentar({ x, y: Y(x, z), z, rumbo, alto }), { si: (w) => !w.sentado });
  /** El catalejo: la cámara se va a ver lejos y regresa. */
  S.catalejo = (x, z, vistas) => { const y = Y(x, z); S.cosa(x, z, 1.5, "Mirar por el catalejo", (w) => { if (w._mira) return; const V = vistas[(w._cat = ((w._cat ?? -1) + 1) % vistas.length)]; w.m.gesto("asoma", { veces: 2 }); dice(w, V[2], 4.6); if (!w.fijo) return; const K = 0.5625, v = w.T.alto(V[0], V[1]) + 1 - V[1] * K, f = w.sie, x0 = f.f.x, v0 = f.fv; let t = 0; w._mira = { paso(dt) { t += dt; const k = Math.min(1, t / 1.1), q = Math.min(1, Math.max(0, (t - 4.6) / 1)), e = k * k * (3 - 2 * k) * (1 - q * q * (3 - 2 * q)), L = Math.hypot(V[0] - x0, v - v0), s = Math.min(1, 46 / L); f.meta = [x0 + (V[0] - x0) * s * e, v0 + (v - v0) * s * e]; if (t > 5.7) { f.meta = null; w._mira = null; } } }; }, { y }); };
  S.listo = () => { for (const d of D) d.listo(); return S; };
  S.paso = (dt, w) => { w._mira?.paso && !w._miraN && (w._miraN = 1, w._mira.paso(dt)); w._miraN = 0; for (const c of casas) { const di = w.lejosDe(c.x, c.z); if (di > 60) { if (c.ador?.visible) luce(c, false); continue; } luce(c, c.en || di < 14); c.abre(dt, w.gentes ? w.gentes() : [w.yo]); const en = c.contiene(w.yo.x, w.yo.z) && Math.abs(w.yo.y - c.piso) < 1.5; if (en !== !!c.en) { c.pon(en); for (const d of [I, P, uR]) d.R.ult.set(1e9, 0, 0); w.dentroDe = en ? c : w.dentroDe === c ? null : w.dentroDe; } } };
  S.ver = (cam, cal, af) => { const x = cam.position.x, z = m.fijo ? m.yo.z : cam.position.z; for (const q of MA) q.me.visible = af && Math.hypot(x - q.x, z - q.z) - q.r < q.lejos * cal; for (const d of D) { d.muestra(af && (d !== uR || !dibuja())); d.ver(cam, cal); } };
  return S;
}
export { THREE, Obra, M, letrero };
