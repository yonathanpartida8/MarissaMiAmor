/**
 * (Fase 135) LAS HERIDAS. Sólo con la cámara de siempre.
 *   · Dónde te dan importa: la cabeza es gravísima, en la pierna cojeas y andas lento, en el brazo se te cae lo que traes.
 *   · Manchas: gotas, salpicones hacia donde iba el golpe, charcos que crecen y se secan, y huellas rojas de quien los pisa.
 *   · La ropa se mancha donde fue la herida (Monito.mancha) y con cada golpe el cuerpo destella.
 *   · Vidas: la barrita de quien está lastimado. · Cruces: la cruz con su veladora donde alguien se fue.
 *   · A los niños y a tu amorcito nunca les pasa nada.
 */
import { THREE, U, GLSL, viste, hacia, lim, AL_SOLTAR } from "./base.js";
import { Obra, M } from "./obra.js";
import { cercaDe } from "./trazo.js";
const ent = (a, b) => a + Math.random() * (b - a);
/** Con cuánto empieza cada quien. */
export const VIDA = 10;
/** Dónde le dieron: [nombre, por cuánto se multiplica, a qué altura (0 a 1)]. */
export const ZONAS = { cabeza: [2.7, 0.9], pecho: [1, 0.62], panza: [1.1, 0.46], brazo: [0.55, 0.6], pierna: [0.6, 0.2] };
export function zona(o = {}) { const r = Math.random(), c = o.cabeza ?? 0.11; return r < c ? "cabeza" : r < c + 0.19 ? "pierna" : r < c + 0.36 ? "brazo" : r < c + 0.56 ? "panza" : "pecho"; }

/* ═══════════ Manchas en el piso ═══════════ */
export class Manchas {
  constructor(E, n = 110) {
    this.n = n; this.L = []; const g = (this.g = new THREE.BufferGeometry()), I = [], at = (k, c) => { const a = new THREE.BufferAttribute(new Float32Array(n * 4 * c), c).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; for (let i = 0; i < n; i++) I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2); this.p = at("position", 3); this.q = at("q", 2); this.d = at("d", 4); this.e = at("e", 3); g.setIndex(I); g.setDrawRange(0, 0);
    this.m = new THREE.Mesh(g, viste(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -50, uniforms: { ...U }, vertexShader: "attribute vec2 q; attribute vec4 d; attribute vec3 e; varying vec2 vQ; varying vec4 vD; varying vec3 vE; void main(){ vQ=q; vD=d; vE=e; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }", fragmentShader: `${GLSL.COMUN} varying vec2 vQ; varying vec4 vD; varying vec3 vE; void main(){ vec2 c=(floor(vQ/.044)+.5)*.044, k2=vec2(dot(c,vE.xy)/vE.z,c.x*vE.y-c.y*vE.x); float a=atan(k2.y,k2.x), r=length(k2)/vD.z, s=vD.x, n=.66+.17*sin(a*3.+s)+.1*sin(a*5.-s*2.)+.07*sin(a*9.+s*5.); if(r>n||vD.y<trama(gl_FragCoord.xy)) discard; float se=vD.w; /* fresca: roja y con brillo; seca: cafecita */ vec3 k=mix(vec3(.47,.03,.06),vec3(.3,.015,.05),step(n*.72,r)); k=mix(k,k*vec3(.55,.8,.7)+vec3(.02,.01,.0),se); float az=fract(sin(dot(floor(c*22.),vec2(12.99,78.2))+s)*437.5); if(r<n*.5&&az>.86) k=mix(vec3(.66,.12,.14),k,se); if(se<.5&&vD.z>.2&&length(k2/vD.z-vec2(-.16,.2))<.1+.03*az) k=vec3(.86,.42,.42); gl_FragColor=vec4(k*(1.-.45*uNoche),1.); }` }))); this.m.frustumCulled = false; this.m.renderOrder = 3; this.m.visible = false; E.add(this.m);
  }
  /** r: radio · crece: hasta cuánto · seg: lo que dura · dir: [x, z] hacia dónde salpicó · largo: qué tan alargada · tarda: cuándo cae */
  pon(x, y, z, r, { crece = 0, seg = 40, dir = null, largo = 1, tarda = 0, paso = 0.22 } = {}) { if (this.L.length >= this.n) { const i = this.L.findIndex((o) => o.h < 0.3); this.L.splice(Math.max(0, i), 1); } const o = { x, y, z, r, h: crece || r, seg, t: -tarda, s: Math.random() * 6.28, dx: dir ? dir[0] : 1, dz: dir ? dir[1] : 0, la: largo, v: paso }; this.L.push(o); return o; }
  /** ¿Está pisando un charco? */
  pisa(x, z) { for (const o of this.L) if (o.h > 0.2 && o.t > 0 && o.t < 26 && Math.hypot(o.x - x, o.z - z) < o.r * 0.75) return true; return false; }
  paso(dt, T) {
    const L = this.L; this.m.visible = L.length > 0; if (!L.length) return; const P = this.p.array, D = this.d.array, Q = this.q.array, E = this.e.array; let j = 0; for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; o.t += dt; if (o.t > o.seg) { L.splice(i, 1); continue; } if (o.t > 0) o.r = hacia(o.r, o.h, o.v, dt); }
    for (const o of L) { if (o.t < 0) continue; const ex = Math.abs(o.dx) * o.la + Math.abs(o.dz), ez = Math.abs(o.dz) * o.la + Math.abs(o.dx), rx = o.r * ex, rz = o.r * ez, al = Math.min(1, (o.seg - o.t) / 5), se = lim((o.t - 12) / 20); for (let k = 0; k < 4; k++) { const sx = k === 1 || k === 2 ? 1 : -1, sz = k > 1 ? 1 : -1, x = o.x + sx * rx, z = o.z + sz * rz, h = T.alto(x, z), a = j * 12 + k * 3, b = j * 8 + k * 2, c = j * 16 + k * 4; P[a] = x; P[a + 1] = (Math.abs(h - o.y) < 0.35 ? Math.max(h, o.y - 0.1) : o.y) + 0.035; P[a + 2] = z; Q[b] = sx * rx; Q[b + 1] = sz * rz; D[c] = o.s; D[c + 1] = al; D[c + 2] = o.r; D[c + 3] = se; E[a] = o.dx; E[a + 1] = o.dz; E[a + 2] = o.la; } j++; }
    for (const a of [this.p, this.q, this.d, this.e]) a.needsUpdate = true; this.g.setDrawRange(0, j * 6);
  }
}

/* ═══════════ La barrita de quien está lastimado ═══════════ */
export class Vidas {
  constructor(E) { const n = (this.n = 8), g = (this.g = new THREE.BufferGeometry()), I = []; for (let i = 0; i < n * 4; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); g.setAttribute("position", (this.p = new THREE.BufferAttribute(new Float32Array(n * 48), 3).setUsage(THREE.DynamicDrawUsage))); g.setAttribute("c", (this.c = new THREE.BufferAttribute(new Float32Array(n * 48), 3).setUsage(THREE.DynamicDrawUsage))); g.setIndex(I); g.setDrawRange(0, 0); this.L = new Map(); this.m = new THREE.Mesh(g, viste(new THREE.ShaderMaterial({ depthTest: false, side: THREE.DoubleSide, transparent: true, uniforms: {}, vertexShader: "attribute vec3 c; varying vec3 vC; void main(){ vC=c; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }", fragmentShader: "varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }" }))); this.m.frustumCulled = false; this.m.renderOrder = 40; this.m.visible = false; E.add(this.m); }
  /** Le bajó la vida a alguien: se asoma su barrita un ratito. */
  ve(a, antes) { const o = this.L.get(a); if (o) { o.t = 2.6; o.g = 0.35; } else { if (this.L.size >= this.n) this.L.delete(this.L.keys().next().value); this.L.set(a, { t: 2.6, v: antes / VIDA, g: 0.35 }); } }
  paso(dt, w, C) {
    const P = this.p.array, K = this.c.array; let n = 0; const q = (x, y, z, x0, x1, y0, y1, c) => { const i = n * 12; P.set([x + x0 * C, y + y0 * C, z, x + x1 * C, y + y0 * C, z, x + x0 * C, y + y1 * C, z, x + x1 * C, y + y1 * C, z], i); for (let k = 0; k < 4; k++) K.set(c, i + k * 3); n++; };
    for (const [a, o] of this.L) { o.t -= dt; if (o.g > 0) o.g -= dt; const v = a.muerto ? 0 : lim((a.hp ?? VIDA) / VIDA); if (!(o.g > 0)) o.v = hacia(o.v, v, 1.6, dt); if (o.t <= 0 || a.visto === false) { this.L.delete(a); continue; } const p = a.m.pos, x = Math.round(p.x / C) * C, y = Math.round((p.y + (a.m.rag ? 0.8 : 2.16 * (a.e || 1)) - p.z * 0.5625) / C) * C + p.z * 0.5625, z = p.z + 0.5, W = 20, mi = Math.round(v * W), an = Math.round(o.v * W); q(x, y, z, -11, 11, -1, 4, [0.055, 0.03, 0.06]); q(x, y, z, -10, -10 + an, 0, 3, [0.9, 0.8, 0.62]); if (mi) q(x, y, z, -10, -10 + mi, 0, 3, v > 0.6 ? [0.2, 0.6, 0.14] : v > 0.3 ? [0.9, 0.48, 0.08] : [0.72, 0.05, 0.08]); if (mi) q(x, y, z, -10, -10 + mi, 2, 3, v > 0.6 ? [0.45, 0.82, 0.32] : v > 0.3 ? [1, 0.72, 0.3] : [0.95, 0.25, 0.25]); }
    this.m.visible = n > 0; if (!n) return; this.p.needsUpdate = this.c.needsUpdate = true; this.g.setDrawRange(0, n * 6);
  }
}

/* ═══════════ Donde alguien se fue: una cruz, cempasúchil y su veladora ═══════════ */
let CRUZ = null; AL_SOLTAR.add(() => { CRUZ?.dispose?.(); CRUZ = null; });
export class Cruces {
  constructor(m, mat) { this.m = m; this.mat = mat; this.L = []; }
  pon(x, z) {
    const m = this.m; for (const id in m.vias || {}) { /* (si fue en la carretera, a la orilla) */ const V = m.vias[id], c = cercaDe(V.L, x, z), r = V.ancho / 2 + 0.9; if (c.d < r) { const p = V.L[c.i], a = x - p[0], b = z - p[1], l = Math.hypot(a, b) || 1; x = p[0] + (a / l) * r; z = p[1] + (b / l) * r; break; } } const y = m.F.suelo(x, z, m.T.alto(x, z) + 1, 1)?.y ?? m.T.alto(x, z); if (m.T.agua(x, z) > y) return; if (this.L.some((c) => Math.hypot(c.x - x, c.z - z) < 1.2)) return;
    const o = new Obra(), b = [0.86, 0.82, 0.74]; o.caja(0, 0, 0, 0.07, 0.62, 0.05, M.tablones, { t: b }); o.caja(0, 0.36, 0.002, 0.34, 0.07, 0.05, M.tablones, { t: b }); o.caja(0, 0, 0.02, 0.44, 0.07, 0.24, M.color, { t: [0.55, 0.5, 0.46] }); for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283; o.caja(Math.cos(a) * 0.19, 0.06, 0.03 + Math.sin(a) * 0.1, 0.07, 0.06, 0.07, M.color, { t: i % 3 ? [0.95, 0.5, 0.06] : [0.98, 0.72, 0.12] }); } o.caja(0.11, 0.07, 0.1, 0.07, 0.13, 0.07, M.color, { t: [0.9, 0.86, 0.78] }); o.caja(0.11, 0.1, 0.136, 0.05, 0.06, 0.004, M.color, { t: [0.75, 0.14, 0.2] }); const me = o.malla(this.mat); me.position.set(x, y, z); m.E.add(me); if (this.L.length > 3) m.E.remove(this.L.shift().me); this.L.push({ x, y, z, me, t: 0 }); m.nub.suelta("luz", x, y + 0.3, z, 4, { esp: 0.2 });
  }
  paso(dt, w) { const t = U.uT.value; for (let i = this.L.length - 1; i >= 0; i--) { const c = this.L[i]; c.t += dt; const d = w.lejosDe(c.x, c.z); c.me.visible = d < 60; if (d < 40) { const f = 0.8 + 0.2 * Math.sin(t * 9 + i) * Math.sin(t * 5.3); w.halos.pon(c.x + 0.11, c.y + 0.26, c.z + 0.12, 0.5 + 0.25 * U.uNoche.value, 1, 0.62, 0.22, 0.75 * f); w.halos.pon(c.x + 0.11, c.y + 0.24, c.z + 0.13, 0.12, 1, 0.92, 0.6, f); } if (c.t > 240 && d > 26) { w.E.remove(c.me); this.L.splice(i, 1); } } }
  soltar() { for (const c of this.L) this.m.E.remove(c.me); this.L = []; }
}

/* ═══════════ Un salpicón ═══════════ */
/** x, y, z: dónde le dieron · s, c: hacia dónde iba · f: qué tan fuerte (1 normal, 2 mucho) */
export function salpica(m, man, x, y, z, s, c, f = 1) {
  m.nub.suelta("sangre", x, y, z, Math.round(5 + 7 * f), { esp: 0.06, vx: s * (1.2 + f), vz: c * (1.2 + f), vy: 0.35 + 0.35 * f }); const g = m.F.suelo(x, z, y + 0.3, 1.8)?.y; if (g == null) return; for (let i = 0; i < 2 + Math.round(f * 2.6); i++) { const d = ent(0.18, 0.55 + 0.75 * f), l = ent(-0.28, 0.28) * d; man.pon(x + s * d + c * l, g, z + c * d - s * l, ent(0.045, 0.1) * (1 + 0.25 * f), { dir: [s, c], largo: 1 + d * 1.5, tarda: 0.05 + d * 0.16, seg: ent(30, 46) }); }
}
/** Las huellas de quien pisó sangre: a cada pasito, una más clara. */
export function huellas(man, a, x, y, z, ru, vel) { if (man.pisa(x, z)) a._hu = 9; if (!(a._hu > 0) || vel < 0.4) return; const d = Math.hypot(x - (a._hx ?? -99), z - (a._hz ?? -99)); if (d < 0.36) return; a._hx = x; a._hz = z; a._hu--; a._hl = -(a._hl || 1); const s = Math.sin(ru), c = Math.cos(ru), l = 0.07 * a._hl; man.pon(x + c * l, y, z - s * l, 0.035 + 0.004 * a._hu, { dir: [s, c], largo: 1.7, seg: 12 + a._hu * 1.6 }); }
