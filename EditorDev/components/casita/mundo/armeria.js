/**
 * (Fase 135) LA ARMERÍA. Las armas están dibujadas cuadrito por cuadrito (herramientas/armas-pixel.py → px/armas.png) y aquí se levantan en
 * bulto: cada cuadrito del dibujo es un cubito del tamaño de un cuadrito del mundo, con el grosor que dice la hoja. De lado se ve el dibujo
 * tal cual; de frente o de espaldas, su lomo y su boca. Las piezas van sueltas: la corredera, el cargador, la bomba y los cartuchos se mueven.
 *   · EnMano: el arma en la mano de alguien (se guarda, se saca, apunta, patea, se recarga y se bombea, con las poses de sus brazos).
 *   · Tirados: los casquillos, cartuchos y cargadores que caen, rebotan y se quedan en el piso.
 *   · Estela: el arco que deja el bate. · Tarjeta: el arma y sus balas en la pantalla.
 */
import { THREE, json, imagen, tela, malla, lim, suave, U, AL_SOLTAR } from "./base.js";
import { CUADRO, K } from "./siempre.js";

const PI = Math.PI, C = CUADRO, PIEL = [246, 211, 184], ent = (a, b) => a + Math.random() * (b - a), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _c = new THREE.Color();
/** Los brazos según lo que se trae y lo que se hace. */
export const PORTE = {
  pistola: { k: "P", p: { brazoD: 88, codoD: 5, juntaD: 11, brazoI: 74, codoI: 40, juntaI: 17, tronco: -3 } }, pistolaT: { k: "T", p: { brazoD: 101, codoD: 12, juntaD: 11, brazoI: 86, codoI: 44, juntaI: 17, tronco: 3 } }, pistolaB: { k: "J", p: { brazoD: 34, codoD: 58, juntaD: 10, brazoI: 30, codoI: 76, juntaI: 16, tronco: -2 } },
  escopeta: { k: "E", p: { brazoD: 50, codoD: 76, juntaD: 10, brazoI: 80, codoI: 18, juntaI: 20, tronco: -5 } }, escopetaT: { k: "F", p: { brazoD: 40, codoD: 96, juntaD: 10, brazoI: 86, codoI: 34, juntaI: 20, tronco: 7 } }, escopetaL: { k: "L", p: { brazoD: 22, codoD: 78, juntaD: 4, brazoI: 42, codoI: 62, juntaI: 18 } },
  bate: { k: "B", p: { brazoD: 26, codoD: 104, juntaD: 2 } }, macana: { k: "M", p: { brazoD: 40, codoD: 96, juntaD: 4, brazoI: 34, codoI: 66, juntaI: 10, tronco: -4 } }, carga: { k: "R", p: { brazoD: 42, codoD: 74, juntaD: 12, brazoI: 48, codoI: 70, juntaI: 14, cabezaY: 0.7 } }, radio: { k: "D", p: { brazoI: 58, codoI: 132, juntaI: 6, cabezaY: 0.4 } }, senala: { k: "Q", p: { brazoI: 96, codoI: 6, juntaI: 2 } },
  /* (Fase 135) La metralleta con las dos manos, la resortera estirada y el treinta-treinta. */ subfusil: { k: "U", p: { brazoD: 62, codoD: 46, juntaD: 12, brazoI: 82, codoI: 14, juntaI: 18, tronco: -5 } }, resortera: { k: "S", p: { brazoD: 90, codoD: 2, juntaD: 8, brazoI: 82, codoI: 104, juntaI: 10, tronco: 2, cabezaY: 0.3 } }, resorteraB: { k: "s", p: { brazoD: 46, codoD: 50, juntaD: 8, brazoI: 40, codoI: 74, juntaI: 14 } }, machete: { k: "N", p: { brazoD: 20, codoD: 62, juntaD: 4 } },
  herida: { brazoI: 34, codoI: 112, juntaI: 15 }, brazoMalo: { brazoI: 30, codoI: 96, juntaI: 24, brazoD: 4, codoD: 12 }, guardia: { k: "G", p: { brazoI: 68, codoI: 120, juntaI: 8, brazoD: 62, codoD: 124, juntaD: 8, tronco: 3 } }, duelo: { brazoI: 58, codoI: 104, juntaI: 20, brazoD: 58, codoD: 104, juntaD: 20, cabezaY: 1.4, tronco: -16 },
  manos: { brazoI: 152, codoI: 24, juntaI: -6, brazoD: 152, codoD: 24, juntaD: -6 }, cubre: { brazoI: 140, codoI: 128, juntaI: 10, brazoD: 140, codoD: 128, juntaD: 10 },
};
const CADERA = { brazoD: -16, codoD: 62, juntaD: 7, brazoI: 8, codoI: 22 }, ESPALDA = { brazoD: 132, codoD: 116, juntaD: 4, brazoI: 12, codoI: 30 };
/* Recargar la pistola: el arma al pecho, la mano a la cadera por otro cargador, y para adentro. */
const PECHO = { brazoD: 50, codoD: 80, juntaD: 12, brazoI: 58, codoI: 64, juntaI: 15, cabezaY: 0.8, tronco: -2 }, BOLSA = { ...PECHO, brazoI: -10, codoI: 48, juntaI: 4 }, METE = { ...PECHO, brazoI: 38, codoI: 86, juntaI: 14 }, JALA = { ...PECHO, brazoI: 56, codoI: 82, juntaI: 15 };
/* El revólver: se abre el tambor, se sacuden los casquillos y se meten las balas de una en una. */ const ABRE = { brazoD: 54, codoD: 84, juntaD: 12, brazoI: 62, codoI: 78, juntaI: 15, cabezaY: 0.9, tronco: -2 }, VACIA = { ...ABRE, brazoD: 74, codoD: 66 };
/* Recargar la escopeta: uno por uno, por abajo. */
const E_BOLSA = { brazoD: 40, codoD: 78, juntaD: 8, brazoI: -6, codoI: 52, juntaI: 4, cabezaY: 0.8, tronco: -3 }, E_METE = { ...E_BOLSA, brazoI: 42, codoI: 74, juntaI: 15 };

/* ═══════════ Del dibujo al bulto ═══════════ */
const NEGRO = 0x1d1623;
export function bulto(D, W, H, [ax, ay, w, h], [mx, my]) {
  const P = [], N = [], L = [], I = [], en = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : D[((ay + y) * W + ax + x) * 4 + 3] ? ((ay + y) * W + ax + x) * 4 : -1), gr = (x, y) => { const q = en(x, y); return q < 0 ? 0 : Math.max(1, Math.round(D[q + H * W * 4] / 20)); }, hex = (x, y) => { const q = en(x, y); return q < 0 ? -1 : (D[q] << 16) | (D[q + 1] << 8) | D[q + 2]; }, izq = (g) => -(g >> 1), der = (g) => g - (g >> 1);
  const cara = (a, b, c, d, n, co, br = 1) => { const i = P.length / 3; for (const q of [a, b, c, d]) { P.push(q[0] * C, q[1] * C, q[2] * C); N.push(...n); _c.setHex(co, THREE.SRGBColorSpace); L.push(Math.min(1, _c.r * br), Math.min(1, _c.g * br), Math.min(1, _c.b * br)); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  /* El color de adentro más cercano (para el lomo y la boca, que no salgan negros de puro contorno). */ const adentro = (x, y, vx, vy) => { const c = hex(x, y); if (c !== NEGRO) return c; const o = hex(x + vx, y + vy); return o < 0 ? c : o; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; ) { const g = gr(x, y), c = hex(x, y); if (!g) { x++; continue; } let e = x + 1; while (e < w && gr(e, y) === g && hex(e, y) === c) e++; const z0 = x - mx, z1 = e - mx, t = my - y + 1, b = t - 1, a = izq(g), d = der(g); cara([d, b, z1], [d, b, z0], [d, t, z0], [d, t, z1], [1, 0, 0], c); cara([a, b, z0], [a, b, z1], [a, t, z1], [a, t, z0], [-1, 0, 0], c); x = e; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const g = gr(x, y); if (!g) continue; const z0 = x - mx, z1 = z0 + 1, t = my - y + 1, b = t - 1, a = izq(g), d = der(g);
    if (gr(x, y - 1) < g) { const c = adentro(x, y, 0, 1); if (g > 2) { cara([a, t, z1], [a + 1, t, z1], [a + 1, t, z0], [a, t, z0], [0, 1, 0], c, 0.34); cara([a + 1, t, z1], [d - 1, t, z1], [d - 1, t, z0], [a + 1, t, z0], [0, 1, 0], c, 1.22); cara([d - 1, t, z1], [d, t, z1], [d, t, z0], [d - 1, t, z0], [0, 1, 0], c, 0.34); } else cara([a, t, z1], [d, t, z1], [d, t, z0], [a, t, z0], [0, 1, 0], c, 1.05); }
    if (gr(x + 1, y) < g) cara([a, b, z1], [d, b, z1], [d, t, z1], [a, t, z1], [0, 0, 1], adentro(x, y, -1, 0), 0.62); if (gr(x - 1, y) < g) cara([d, b, z0], [a, b, z0], [a, t, z0], [d, t, z0], [0, 0, -1], adentro(x, y, 1, 0), 0.8);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(L, 3)); o.setIndex(I); return o;
}
/** Acomoda algo en la cuadrícula de la pantalla (para que cada cuadrito caiga en su cuadrito). */
export function encaja(o) { const p = o.position; p.x = Math.round(p.x / C) * C; p.y = Math.round((p.y - p.z * K) / C) * C + p.z * K; }
/** De lado, el dibujo plano y exacto; de frente o de espaldas, con todo su grosor. */
export function pon3(o, yaw, pit = 0, rol = 0) { o.rotation.set(pit, yaw, rol, "YXZ"); o.scale.x = lim(Math.abs(Math.cos(yaw)) * 1.7 - 0.12, 0.1, o.k === "pistola" || o.k === "revolver" ? 1.5 : 1.2); }

/** Qué clase de arma es cada una: P de mano, E larga, B para pegar, R resortera. */
export const CLASE = { pistola: "P", revolver: "P", subfusil: "P", escopeta: "E", rifle: "E", bate: "B", macana: "B", machete: "B", resortera: "R" };
const DEDOS_EN = { pistola: -4, revolver: -5, subfusil: -4, escopeta: -6, rifle: -7, resortera: 0 };
export class Armeria {
  constructor(J, D, W, hoja) {
    this.J = J; this.hoja = hoja; this.geo = {}; this.mat = tela({ nombre: "arma", uv: false, col: true, hoyo: 0, sinFilo: true, falb: "alb=vC; N=normalize(vec3(.1,.8,.6));" }); this.matF = tela({ nombre: "fuego", uv: false, col: true, hoyo: 0, sinFilo: true, sombra: false, sinSombra: true, falb: "alb=vec3(0.); emi=vC*1.35;" });
    for (const k of [...Object.keys(CLASE), "fuego"]) { const G = (this.geo[k] = {}); for (const n in J[k].p) { const [, , w, h] = J[k].p[n], m = k === "fuego" ? (n === "casquillo" ? [2, 1] : [0, (h / 2) | 0]) : n === "cartucho" ? [4, (h / 2) | 0] : n === "piedra" ? [2, 2] : n === "cargador" ? [J[k].mano[0] - J[k].mag[0], J[k].mano[1] - J[k].mag[1]] : J[k].mano; void w; G[n] = bulto(D, W, J._.h, J[k].p[n], m); } }
  }
  /** Un arma lista para la mano: sus piezas en g.pz. */
  crea(k) {
    const g = new THREE.Group(), J = this.J[k], pz = (g.pz = {}), en = (x, y) => [0, (J.mano[1] - y) * C, (x - J.mano[0]) * C]; g.k = k; for (const n in this.geo[k]) { const q = (pz[n] = malla(this.geo[k][n], this.mat, { sombra: n === "cuerpo" })); q.frustumCulled = false; g.add(q); if (n === "cartucho") { q.visible = false; q.position.set(...en(...J.carga)); } if (n === "piedra" || n === "liga1") q.visible = false; q.bas = q.position.clone(); }
    if (/[PE]/.test(CLASE[k])) { const b = en(...J.boca); g.fu = ["0", "1"].map((i) => { const q = malla(this.geo.fuego[(CLASE[k] === "E" ? "e" : "p") + i], this.matF, { sombra: false, recibe: false }); q.frustumCulled = false; q.visible = false; q.position.set(b[0], b[1], b[2] + C); g.add(q); return q; }); } g.ti = 9; g.boca = J.boca ? en(...J.boca) : null; return g;
  }
  /** Mueve una pieza a lo largo del cañón (o hacia abajo), de cuadrito en cuadrito. */
  mueve(g, n, z = 0, y = 0) { const q = g.pz[n]; if (q) { q.position.z = q.bas.z + Math.round(z) * C; q.position.y = q.bas.y + Math.round(y) * C; } }
  /** El fogonazo de un arma (ti: cuánto hace que disparó). */
  llama(g) { if (!g.fu) return; const e = CLASE[g.k] === "E" ? 1.35 : g.k === "subfusil" ? 0.7 : 1; g.fu[0].visible = g.ti < 0.042 * e; g.fu[1].visible = !g.fu[0].visible && g.ti < 0.085 * e; }
  /** Dónde quedó un punto del arma en el mundo. */
  punto(g, y, z, r = _w) { return r.set(0, y * C, z * C).applyQuaternion(_q.setFromEuler(g.rotation)).add(g.position); }
  /** Dibuja un arma completa, con todas sus piezas (para el cinturón). */
  entera(c, k, x, y) { const J = this.J[k]; for (const n of Object.keys(J.p)) { if (/cartucho|liga1|piedra|cargador/.test(n)) continue; this.dibuja(c, k, n, x, y); } if (k === "subfusil") { this.dibuja(c, k, "cargador", x + 18, y + 8); this.dibuja(c, k, "cuerpo", x, y); this.dibuja(c, k, "cerrojo", x, y); } return J.p.cuerpo; }
  /** Pinta una pieza de la hoja en la pantalla. */
  dibuja(c, k, n, x, y) { const [a, b, w, h] = this.J[k].p[n]; c.drawImage(this.hoja, a, b, w, h, x, y, w, h); }
}
let lista = null; AL_SOLTAR.add(() => { lista?.then((a) => a.soltar?.()).catch(() => {}); lista = null; dedosDe.clear(); });
export function armeria() { return (lista ||= (async () => { const [J, i] = await Promise.all([json("px/armas.json"), imagen("px/armas.png")]), W = i.width, H = i.height, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0); i.close?.(); return [J, g.getImageData(0, 0, W, H).data, W, cv]; })().catch((e) => { lista = null; throw e; })).then((q) => new Armeria(...q)); }

/** Los dedos que cierran sobre la empuñadura, del color de su piel. */
const DEDOS = ["ssss.", "ddddd", "sssss", "ddddd", ".ssss", "..dd."], dedosDe = new Map();
function dedos(piel) { const c = piel.join(); let g = dedosDe.get(c); if (!g) { const D = new Uint8ClampedArray(5 * 12 * 4); DEDOS.forEach((f, y) => { for (let x = 0; x < 5; x++) if (f[x] !== ".") { const i = (y * 5 + x) * 4, k = f[x] === "s" ? 1 : 0.8; D.set([piel[0] * k, piel[1] * (k * k * 0.1 + k * 0.9), piel[2] * k, 255], i); D.set([100, 100, 100, 255], i + 5 * 6 * 4); } }); dedosDe.set(c, (g = bulto(D, 5, 6, [0, 0, 5, 6], [2, 2]))); } return g; }

/* ═══════════ Lo que cae: casquillos, cartuchos y cargadores ═══════════ */
export class Tirados {
  constructor(m, ar, n = 22) { this.m = m; this.ar = ar; this.n = n; this.L = []; this.li = []; }
  suelta(k, x, y, z, vx, vy, vz) { let o = this.li.pop(); if (!o) { if (this.L.length >= this.n) o = this.L.shift(); else { o = { me: malla(this.ar.geo.fuego.casquillo, this.ar.mat, { sombra: false }) }; o.me.scale.x = 0.1; this.m.E.add(o.me); } } o.me.geometry = k === "casquillo" ? this.ar.geo.fuego.casquillo : k === "piedra" ? this.ar.geo.resortera.piedra : k === "cargadorS" ? this.ar.geo.subfusil.cargador : this.ar.geo[k === "cargador" ? "pistola" : "escopeta"][k]; o.me.visible = true; Object.assign(o, { k, x, y, z, vx, vy, vz, g: (Math.random() * 4) | 0, vg: /^carg/.test(k) ? 5 : 16, a: 0, t: 0, n: 0, piso: this.m.F.suelo(x, z, y + 0.2, 2)?.y ?? this.m.T.alto(x, z) }); this.L.push(o); }
  paso(dt) {
    for (let i = this.L.length - 1; i >= 0; i--) { const o = this.L[i]; o.t += dt; if (o.t > 16) { o.me.visible = false; this.li.push(o); this.L.splice(i, 1); continue; } if (o.n < 3) { o.vy -= 11 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.vg * dt; if (o.y < o.piso + 0.02) { o.y = o.piso + 0.02; o.n++; if (o.n === 1) this.m.suena?.(/^carg/.test(o.k) ? "golpe-metal" : o.k === "piedra" ? "golpe-madera" : "casquillo", o.x, o.y, o.z, { volumen: /^carg/.test(o.k) ? 0.25 : o.k === "piedra" ? 0.2 : 0.32, tono: o.k === "cartucho" ? 0.75 : ent(0.95, 1.15) }); o.vy = -o.vy * 0.34; o.vx *= 0.5; o.vz *= 0.5; if (o.n > 2) o.a = Math.round(o.a / PI) * PI; } o.me.position.set(o.x, o.y, o.z); encaja(o.me); o.me.rotation.set((Math.round((o.a / PI) * 2) * PI) / 2, PI / 2, 0, "YXZ"); } else if (o.t > 15) o.me.visible = Math.sin(o.t * 40) > 0; }
  }
  soltar() { for (const o of [...this.L, ...this.li]) this.m.E.remove(o.me); this.L = []; this.li = []; }
}
/* ═══════════ El arco del bate ═══════════ */
export class Estela {
  constructor(E, mat) { const n = (this.n = 9), g = new THREE.BufferGeometry(), I = [], V = []; for (let i = 0; i < n; i++) { V.push(i / (n - 1), 0, i / (n - 1), 1); if (i) I.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); } g.setAttribute("position", (this.p = new THREE.BufferAttribute(new Float32Array(n * 6), 3).setUsage(THREE.DynamicDrawUsage))); g.setAttribute("q", new THREE.Float32BufferAttribute(V, 2)); g.setIndex(I); this.H = []; this.m = new THREE.Mesh(g, mat); this.m.frustumCulled = false; this.m.visible = false; E.add(this.m); }
  pon(a, b) { this.H.unshift([a.x, a.y, a.z, b.x, b.y, b.z, 0]); if (this.H.length > this.n) this.H.pop(); }
  paso(dt) { const H = this.H; for (const h of H) h[6] += dt; while (H.length && H[H.length - 1][6] > 0.11) H.pop(); this.m.visible = H.length > 1; if (!this.m.visible) return; const A = this.p.array; for (let i = 0; i < this.n; i++) { const h = H[Math.min(i, H.length - 1)]; A.set(h.slice(0, 6), i * 6); } this.p.needsUpdate = true; }
}

/* ═══════════ El arma en la mano ═══════════ */
export class EnMano {
  constructor(m, ar, { tirados = null, estela = null } = {}) { this.m = m; this.ar = ar; this.tir = tirados; this.est = estela; this.k = null; this.sig = null; this.g = null; this.sw = -1; this.ti = 9; this.R = null; this.bo = -1; this.ba = 0; this.pi = 1.15; this.q = {}; this.po = { k: "W", q: this.q }; this.piel = PIEL; this.vacia = false; this.ocup = false; }
  /** Cambia de arma: guarda la que traes y saca la otra (ya: sin escena). */
  cambia(k, ya = false) { k = k === "punos" ? null : k; if (k === this.sig && (this.k === k || this.sw >= 0)) return; this.sig = k; this.R = null; this.bo = -1; if (ya) { this._toma(k); this.sw = -1; } else this.sw = this.k ? 0 : 0.13; }
  _toma(k) { if (this.g) { this.m.E.remove(this.g); this.g = null; } this.k = k; this.ti = 9; if (k) { this.g = this.ar.crea(k); this.de = malla(dedos(this.piel), this.ar.mat, { sombra: false }); this.de.frustumCulled = false; this.de.position.z = (DEDOS_EN[k] ?? -2) * C; this.cl = CLASE[k]; this.g.add(this.de); this.m.E.add(this.g); this.pi = this.cl === "P" ? 1.5 : -2; } }
  tiro() { this.ti = 0; this.R = null; if (this.g) this.g.ti = 0; if (this.cl === "E") this.bo = 0; else if ((this.k === "pistola" || this.k === "subfusil") && this.g && this.tir) this._bota("casquillo", 4, this.k === "pistola" ? 6 : 9); this.gi = (this.gi || 0) + 1; }
  _bota(k, y, z, ab = false) { const g = this.g, p = this.ar.punto(g, y, z), c = Math.cos(g.rotation.y), s = Math.sin(g.rotation.y); this.tir.suelta(k, p.x, p.y, p.z + 0.06, ab ? s * 0.2 : -s * ent(0.7, 1.3) - c * ent(0.5, 1), ab ? 0 : ent(1.9, 2.7), ab ? 0 : ent(0.2, 0.8)); }
  /** Empieza a recargar (en la escopeta, un cartucho). */
  carga(dur) { this.R = { t: 0, d: dur, e: 0 }; }
  /** v: 0 de derecha, 1 de revés, 2 de arriba para abajo. */
  batazo(v = 0, dur = 0.36) { this.ba = this.bD = dur; this.bv = v; }
  quita() { this._toma(null); this.sig = null; this.sw = -1; }
  /** @param o { ve, ap: apuntando, baja: sin postura (nadando, sentado…) } */
  paso(dt, mo, o) {
    const a = this.ar; this.piel = mo.M?.pielRGB || PIEL; if (this.sw >= 0) { this.sw += dt; if (this.sw >= 0.14 && this.k !== this.sig) this._toma(this.sig); if (this.sw > 0.25) this.sw = -1; } this.ti += dt; const k = this.k, g = this.g, ti = this.ti; if (g) g.ti += dt; let T = null, pit = 1.2, ya = 0, v = 22, mag = 0, hay = true, cor = 0;
    if (this.sw >= 0) { const ca = this.cl === "P" || this.cl === "R" || k === "macana"; T = k ? (ca ? CADERA : ESPALDA) : null; pit = ca ? 1.5 : -2.1; v = 26; }
    else if (k === "revolver") { /* martillo y tambor; al recargar se abre, tira los seis casquillos y se vuelve a cerrar */
      const R = this.R; let ta = 0, ma = ti < 0.06 ? 1 : ti < 0.3 ? 0 : o.ap ? -1 : 0;
      if (R) { const t = (R.t += dt) / R.d; ma = -1; if (t < 0.12) { T = ABRE; pit = -0.5; ta = t / 0.12; } else if (t < 0.3) { T = VACIA; pit = -1.15; ta = 1; if (R.e === 0 && t > 0.18) { R.e = 1; if (this.tir && g) for (let i = 0; i < 6; i++) this._bota("casquillo", -3, 0, true); } } else if (t < 0.84) { const n = ((t - 0.3) / 0.54) * 3; T = n % 1 < 0.5 ? BOLSA : METE; pit = 0.25; ta = 1; if (Math.floor(n * 2) !== R.nn) { R.nn = Math.floor(n * 2); if (R.nn % 2) this._clic(0.4, 1.3 + 0.1 * R.nn); } } else { T = JALA; pit = -0.3; ta = lim((0.94 - t) / 0.08); if (ta <= 0 && R.e === 1) { R.e = 2; this._clic(0.65, 0.95); } } if (t >= 1) this.R = null; }
      else if (o.ap) { const r = lim(1 - ti / 0.24); T = r > 0.35 ? PORTE.pistolaT.p : PORTE.pistola.p; pit = -0.62 * r; v = r > 0 ? 42 : 20; } else if (o.listo) { T = PORTE.pistolaB.p; pit = 0.75; } if (g) { a.mueve(g, "martillo", ma); a.mueve(g, "tambor", 0, -Math.round(ta * 5)); }
    } else if (k === "subfusil") {
      const R = this.R; let ce = this.vacia ? -4 : ti < 0.045 ? -5 : ti < 0.07 ? -2 : 0, sm = 0, haS = true;
      if (R) { const t = (R.t += dt) / R.d; pit = -0.3; if (R.e === 0 && t > 0.16) { R.e = 1; if (this.tir && g) this._bota("cargadorS", -6, 6, true); } haS = R.e === 0; if (t < 0.18) T = PECHO; else if (t < 0.44) T = BOLSA; else if (t < 0.74) { T = METE; const u = lim((t - 0.5) / 0.2); haS = t > 0.47; sm = Math.round((1 - u * u) * 11); if (u >= 1 && R.e === 1) { R.e = 2; this._clic(0.55, 0.85); } } else { T = JALA; haS = true; const u = (t - 0.76) / 0.16; if (u > 0 && u < 1) ce = -Math.round(Math.sin(u * PI) * 5); if (u >= 1) { if (R.e === 2) { R.e = 3; this._clic(0.6, 1.1); } ce = 0; } } if (t >= 1) this.R = null; }
      else if (o.ap) { const r = lim(1 - ti / 0.09); T = PORTE.subfusil.p; pit = -0.1 * r - 0.03 * Math.sin((this.gi || 0) * 2.4); v = 34; } else { T = PORTE.pistolaB.p; pit = 0.7; } if (g) { a.mueve(g, "cerrojo", ce); a.mueve(g, "cargador", 0, -sm); g.pz.cargador.visible = haS; }
    } else if (k === "resortera") { /* estira la liga, suelta y las ligas tiemblan */
      const R = this.R, t = R ? (R.t += dt) / R.d : 1; if (R && t >= 1) this.R = null; const es = o.ap && ti > 0.16 && t > 0.3; T = o.ap || R ? { ...PORTE.resortera.p, codoI: es ? 104 : 40, brazoI: es ? 82 : 86 } : PORTE.resorteraB.p; pit = 0; v = ti < 0.16 ? 46 : 18; if (g) { g.pz.liga1.visible = es; g.pz.liga0.visible = !es; a.mueve(g, "liga0", ti < 0.2 ? Math.round(Math.sin(ti * 90) * 1.4) : 0); }
    } else if (k === "pistola") {
      const R = this.R; cor = ti < 0.05 ? 3 : ti < 0.085 ? 2 : this.vacia ? 3 : 0;
      if (R) { const t = (R.t += dt) / R.d; pit = -0.42; if (R.e === 0 && t > 0.14) { R.e = 1; if (this.tir && g) this._bota("cargador", -6, -1, true); } hay = R.e === 0; if (t < 0.18) T = PECHO; else if (t < 0.44) T = BOLSA; else if (t < 0.72) { T = METE; const u = lim((t - 0.5) / 0.19); hay = t > 0.47; mag = Math.round((1 - u * u) * 9); if (u >= 1 && R.e === 1) { R.e = 2; this._clic(0.5, 1); } } else { T = JALA; hay = true; const u = (t - 0.74) / 0.16; if (u > 0 && u < 1) cor = Math.round(Math.sin(u * PI) * 3); if (u >= 1) { if (R.e === 2) { R.e = 3; this._clic(0.6, 1.35); } cor = 0; } } if (t >= 1) this.R = null; }
      else if (o.ap) { const r = lim(1 - ti / 0.17); T = r > 0.35 ? PORTE.pistolaT.p : PORTE.pistola.p; pit = -0.36 * r; v = r > 0 ? 40 : 20; } else if (o.listo) T = PORTE.pistolaB.p, pit = 0.75;
    } else if (this.cl === "E") {
      const R = this.R; let ba = 0; if (this.bo >= 0) { this.bo += dt; const t = this.bo; if (t > 0.24 && t < 0.56) { ba = t < 0.36 ? (t - 0.24) / 0.12 : t < 0.42 ? 1 : 1 - (t - 0.42) / 0.14; if (t > 0.34 && !this.bota) { this.bota = true; this._clic(0.55, k === "rifle" ? 1.1 : 0.7, "recarga"); if (this.tir && g) this._bota(k === "rifle" ? "casquillo" : "cartucho", 3, 6); } } if (t > 0.58) { this.bo = -1; this.bota = false; } }
      if (R) { const t = (R.t += dt) / R.d, u = lim((t - 0.5) / 0.36); T = t < 0.38 ? E_BOLSA : E_METE; pit = -0.3; if (g) { g.pz.cartucho.visible = t > 0.42 && t < 0.9; a.mueve(g, "cartucho", -3 + u * 5, -7 + u * 7); } if (u >= 1 && !R.e) { R.e = 1; this._clic(0.5, ent(0.85, 1)); } }
      else if (o.ap || this.bo >= 0) { const r = lim(1 - ti / 0.24); T = r > 0.3 ? PORTE.escopetaT.p : PORTE.escopeta.p; pit = -0.34 * r; v = r > 0 ? 36 : 20; if (ba) T = { ...T, brazoI: T.brazoI - 16 * ba, codoI: T.codoI + 22 * ba }; if (!o.ap) pit -= 0.25; } else { T = PORTE.escopetaL.p; pit = -0.52; ya = 0.5; } if (g) { if (k === "rifle") a.mueve(g, "palanca", -2 * ba, -5 * ba); else a.mueve(g, "bomba", -6 * ba); if (!R) g.pz.cartucho.visible = false; }
    } else if (k === "bate") { T = PORTE.bate.p; pit = -1.15; ya = 0.35; } else if (k === "machete") { T = PORTE.machete.p; pit = -0.7; ya = 0.25; } else if (k === "macana") { T = PORTE.macana.p; pit = -0.9; ya = 0.2; }
    if (this.cl === "P" && !o.ap && !this.R && this.sw < 0) ya = -0.6 * Math.abs(Math.cos(mo.rumbo)); /* de frente o de espaldas: las dos manos juntas */ if (T && o.ap && T.brazoI > 40 && Math.abs(Math.cos(mo.rumbo)) > 0.8) T = { ...T, juntaD: T.juntaD + 13, juntaI: T.juntaI + 9 }; if (o.baja) T = null; this.ocup = this.sw >= 0 || !!this.R || ti < 0.3 || this.bo >= 0; const e = 1 - Math.exp(-v * dt), Q = this.q; if (T) for (const n in T) { const c = (Q[n] ||= { v: T[n], w: 0 }); c.v += (T[n] - c.v) * e; c.w += (1 - c.w) * e; } for (const n in Q) if (!T || !(n in T)) { Q[n].w -= Q[n].w * e; if (Q[n].w < 0.02) delete Q[n]; } mo.porte = Object.keys(Q).length ? this.po : null; if (this.ocup && mo._td > 0.03) mo._td = 0.03;
    if (!g) return; this.pi += (pit - this.pi) * (1 - Math.exp(-(v + 4) * dt)); g.visible = !!o.ve; if (!g.visible) return; if (k === "pistola") { a.mueve(g, "corredera", -cor); a.mueve(g, "cargador", -Math.round(mag * 0.35), -mag); g.pz.cargador.visible = hay; } a.llama(g); mo.punto(5, g.position); frente(g, mo, (o.ap || this.R) && this.cl !== "B");
    if (this.ba > 0) { const s = 1 - (this.ba -= dt) / (this.bD || 0.36), bv = this.bv || 0, q = s < 0.16 ? 1.5 + s * 2.5 : s < 0.5 ? 1.9 - 3.7 * suave(0, 1, (s - 0.16) / 0.34) : -1.8 + 0.5 * (s - 0.5); if (bv === 2) pon3(g, mo.rumbo + 0.12, s < 0.2 ? -1.9 - s * 2 : s < 0.48 ? -2.3 + 3 * suave(0, 1, (s - 0.2) / 0.28) : 0.7 - 0.9 * (s - 0.48)); else pon3(g, mo.rumbo + (bv ? -q : q), s < 0.6 ? 0.06 : -0.5 * (s - 0.6)); this.pi = -0.5; encaja(g); if (this.est && s > 0.14 && s < 0.56) { const J = a.J[k], L = J.boca[0] - J.mano[0]; this.est.pon(a.punto(g, 0, L * 0.62, _v).clone(), a.punto(g, 0, L, _w)); } return; }
    pon3(g, mo.rumbo + ya, Math.round(this.pi * 14) / 14); encaja(g);
  }
  _clic(v, t, n = "clic") { const y = this.g?.position; if (y) this.m.suena?.(n, y.x, y.y, y.z, { volumen: v, tono: t }); }
}
/** De frente, el arma se dibuja encima del cuerpo (y al centro, entre las dos manos). */
export function frente(o, mo, ap) { const c = Math.cos(mo.rumbo); if (c < 0.25) return; if (ap && c > 0.72) { mo.punto(3, _w); o.position.x = (o.position.x + _w.x) / 2; } o.position.z += 0.3; o.position.y += 0.3 * K; }

/* ═══════════ La tarjeta de la pantalla ═══════════ */
const L3 = { 0: "111101101101111", 1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001", 5: "111100111001111", 6: "111100111101111", 7: "111001010010010", 8: "111101111101111", 9: "111101111001111" }, AN = 70, AL = 42;
export class Tarjeta {
  constructor(hud, ar) { this.ar = ar; const c = (this.cv = document.createElement("canvas")); c.width = AN; c.height = AL; c.className = "mu-arma"; c.hidden = true; c.setAttribute("role", "img"); hud.append(c); this.c = c.getContext("2d"); this.t = 9; this.cl = ""; }
  cambia() { this.t = 0; }
  /** s: { k, n: nombre, v: { c, r }, cab, en: EnMano, ve } */
  paso(dt, s) {
    const ve = s.ve && s.k !== "punos"; if (this.cv.hidden === ve) this.cv.hidden = !ve; if (!ve) return; this.t += dt; const en = s.en, ti = en.ti, R = en.R, t = R ? R.t / R.d : -1, gr = (s.k === "pistola" || s.k === "revolver") && (this.t < 2.2 || R || ti < 0.5), ent0 = Math.round((1 - suave(0, 1, this.t / 0.22)) * 30), p = s.k === "pistola" || s.k === "subfusil" ? (R ? (t < 0.14 ? 0 : t < 0.47 ? 99 : Math.round(lim(1 - (t - 0.5) / 0.19) * 14)) : 0) : 0, co = s.k === "pistola" ? (ti < 0.05 ? 7 : ti < 0.1 ? 4 : R && t > 0.74 && t < 0.9 ? Math.round(Math.sin(((t - 0.74) / 0.16) * PI) * 7) : en.vacia && !(R && t > 0.9) ? 7 : 0) : 0, re = s.k === "revolver" && R ? (t < 0.12 ? t / 0.12 : t < 0.86 ? 1 : lim((0.94 - t) / 0.08)) : 0, ma = s.k === "revolver" ? (ti < 0.06 ? 2 : ti > 0.3 && ti < 1.5 ? -2 : 0) : 0, li = s.k === "resortera" && ti > 0.16 && en.g?.pz.liga1?.visible, bo = en.bo > 0.24 && en.bo < 0.56 ? Math.round(Math.sin(((en.bo - 0.24) / 0.32) * PI) * 7) : 0, sa = ti < 0.06 ? 2 : ti < 0.12 ? 1 : 0, cae = s.v && ti < 0.22 ? Math.round(ti * 40) : 0;
    const cl = [s.k, s.v?.c, s.v?.r, gr, ent0, p, co, bo, sa, cae, re, ma, li, s.v && !s.v.c && Math.sin(U.uT.value * 8) > 0].join(); if (cl === this.cl) return; this.cl = cl; const g = this.c, a = this.ar; g.clearRect(0, 0, AN, AL); const ab = AL - 9;
    if (s.k === "pistola") { if (gr) { const x = AN - 51 + ent0 + sa, y = ab - 31; if (p < 30) a.dibuja(g, "pistolaG", "cargador", x + 1 - Math.round(p * 0.3), y + 7 + p); a.dibuja(g, "pistolaG", "cuerpo", x, y); a.dibuja(g, "pistolaG", "corredera", x - co, y); } else { const x = AN - 24 + ent0, y = ab - 15; a.dibuja(g, s.k, "cuerpo", x, y); a.dibuja(g, s.k, "corredera", x - (en.vacia ? 3 : 0), y); } }
    else if (s.k === "revolver") { if (gr) { const x = AN - 53 + ent0 + sa, y = ab - 31; a.dibuja(g, "revolverG", "martillo", x + ma, y); a.dibuja(g, "revolverG", "cuerpo", x, y); a.dibuja(g, "revolverG", "tambor", x, y + Math.round(re * 9)); } else { const x = AN - 26 + ent0, y = ab - 15; for (const n of ["martillo", "cuerpo", "tambor"]) a.dibuja(g, s.k, n, x, y); } }
    else if (s.k === "subfusil") { const x = AN - 43 + ent0 + sa, y = ab - 25; if (p < 30) a.dibuja(g, s.k, "cargador", x + 18, y + 8 + p); a.dibuja(g, s.k, "cuerpo", x, y); a.dibuja(g, s.k, "cerrojo", x - (ti < 0.05 || en.vacia ? 4 : 0), y); }
    else if (s.k === "rifle") { const x = AN - 69 + ent0 + sa, y = ab - 19; a.dibuja(g, s.k, "palanca", x - (bo ? 2 : 0), y + Math.round(bo * 0.7)); a.dibuja(g, s.k, "cuerpo", x, y); }
    else if (s.k === "resortera") { const x = AN - 30 + ent0, y = ab - 24; a.dibuja(g, s.k, "cuerpo", x, y); a.dibuja(g, s.k, li ? "liga1" : "liga0", x, y); }
    else if (s.k === "machete" || s.k === "macana") a.dibuja(g, s.k, "cuerpo", AN - (s.k === "machete" ? 51 : 36) + ent0, AL - 16);
    else if (s.k === "escopeta") { const x = AN - 67 + ent0 + sa, y = ab - 20; a.dibuja(g, s.k, "cuerpo", x, y); a.dibuja(g, s.k, "bomba", x - bo, y); } else a.dibuja(g, s.k, "cuerpo", AN - 61 + ent0, AL - 14);
    if (!s.v) return; const pi = CLASE[s.k] === "P" || s.k === "rifle", dos = s.cab > 12, fi = dos ? Math.ceil(s.cab / 2) : s.cab, w = pi ? 3 : 5, r = String(s.v.r), xr = AN - r.length * 4 - 1, x0 = xr - 4 - fi * w; /* balas que quedan, y las de la bolsa */ g.fillStyle = "rgba(29,22,35,.62)"; g.fillRect(x0 - 2, AL - 8, fi * w + 3, 8); g.fillRect(xr - 2, AL - 8, r.length * 4 + 3, 8);
    if (dos) for (let i = 0; i < s.cab; i++) { /* la metralleta: dos hileras */ const x = x0 + (i % fi) * w, y = AL - 7 + ((i / fi) | 0) * 4, on = i < s.v.c; g.fillStyle = on ? "#f8dc80" : "#403e52"; g.fillRect(x, y, 1, on ? 3 : 1); if (on) { g.fillStyle = "#cf9a3c"; g.fillRect(x + 1, y + 1, 1, 2); } } else if (s.k === "resortera") { const on = s.v.c; g.fillStyle = on ? "#b6bfcb" : "#403e52"; g.fillRect(x0, AL - 6, 4, 4); if (on) { g.fillStyle = "#e6ecea"; g.fillRect(x0 + 1, AL - 6, 2, 1); } } else for (let i = 0; i < s.cab; i++) { const on = i < s.v.c, x = x0 + i * w, y = AL - 7; if (on || (i === s.v.c && cae > 0 && cae < 7)) { const d = on ? 0 : -cae; if (pi) { g.fillStyle = "#f8dc80"; g.fillRect(x, y + 2 + d, 1, 4); g.fillStyle = "#cf9a3c"; g.fillRect(x + 1, y + 2 + d, 1, 4); g.fillStyle = "#e6ecea"; g.fillRect(x, y + d, 1, 2); g.fillStyle = "#b6bfcb"; g.fillRect(x + 1, y + 1 + d, 1, 1); } else { g.fillStyle = "#e2604a"; g.fillRect(x, y + d, 2, 4); g.fillStyle = "#b93532"; g.fillRect(x + 2, y + d, 2, 4); g.fillStyle = "#f8dc80"; g.fillRect(x, y + 4 + d, 2, 2); g.fillStyle = "#cf9a3c"; g.fillRect(x + 2, y + 4 + d, 2, 2); } } else { g.fillStyle = !s.v.c && Math.sin(U.uT.value * 8) > 0 ? "#b93532" : "#403e52"; g.fillRect(x, y + 5, w - 1, 1); } }
    g.fillStyle = s.v.r ? "#fff3dc" : "#e2604a"; [...r].forEach((q, j) => { const f = L3[q]; for (let i = 0; i < 15; i++) if (f[i] === "1") g.fillRect(xr + j * 4 + (i % 3), AL - 6 + ((i / 3) | 0), 1, 1); });
  }
  soltar() { this.cv.remove(); }
}
