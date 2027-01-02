/**
 * (Fase 135) LO QUE LA GENTE TRAE EN LA MANO. Dibujado cuadrito por cuadrito (herramientas/enseres-pixel.py → px/enseres.png) y levantado en
 * bulto igual que las armas: azadón, escoba, canasta, ramo, celular, café, la bolsa del mandado, la caña de pescar, binoculares, periódico…
 * Cada cosa con su postura al andar y su postura al usarla; si se asustan la sueltan, y si se defienden… con eso se defienden.
 * También van aquí los avisos sobre la cabeza (ya te vio, está marcando) y las sombrillas de cuando llueve.
 */
import { THREE, json, imagen, malla, lim, AL_SOLTAR, U } from "./base.js";

import { armeria, bulto, encaja, pon3, frente } from "./armeria.js";
import { Obra, M } from "./obra.js";

const PI = Math.PI, ent = (a, b) => a + Math.random() * (b - a), _v = new THREE.Vector3();
/** Las posturas de los brazos (k: la letra con la que se guardan sus cuadros). */
const P = {
  hombro: { k: "e1", p: { brazoD: 36, codoD: 116, juntaD: 4 } }, palo: { k: "e2", p: { brazoD: 34, codoD: 48, juntaD: 4, brazoI: 30, codoI: 62, juntaI: 12 } }, cesto: { k: "e3", p: { brazoD: 24, codoD: 88, juntaD: 3 } }, ramo: { k: "e4", p: { brazoD: 32, codoD: 92, juntaD: 10 } },
  pantalla: { k: "e5", p: { brazoD: 38, codoD: 88, juntaD: 12, cabezaY: 1 } }, oido: { k: "e6", p: { brazoD: 58, codoD: 138, juntaD: 2, cabezaY: 0.3 } }, taza: { k: "e7", p: { brazoD: 22, codoD: 92, juntaD: 8 } }, trago: { k: "e8", p: { brazoD: 62, codoD: 118, juntaD: 12, cabezaY: -0.5 } },
  cuelga: { k: "e9", p: { brazoD: 3, codoD: 8, juntaD: -2 } }, abraza: { k: "ea", p: { brazoD: 38, codoD: 74, juntaD: 14, brazoI: 38, codoI: 74, juntaI: 14, tronco: 4 } }, lee: { k: "eb", p: { brazoD: 44, codoD: 76, juntaD: 12, brazoI: 44, codoI: 76, juntaI: 12, cabezaY: 0.8 } }, pesca: { k: "ec", p: { brazoD: 46, codoD: 44, juntaD: 12, brazoI: 34, codoI: 72, juntaI: 16, tronco: -2 } },
  baston: { k: "ed", p: { brazoD: 20, codoD: 14, juntaD: 2, tronco: -4 } }, luz: { k: "ee", p: { brazoD: 34, codoD: 40, juntaD: 4 } }, ojos: { k: "ef", p: { brazoD: 72, codoD: 112, juntaD: 10, brazoI: 72, codoI: 112, juntaI: 10 } }, remienda: { k: "eg", p: { brazoD: 40, codoD: 66, juntaD: 14, brazoI: 46, codoI: 60, juntaI: 16, cabezaY: 1, tronco: -4 } }, sombrilla: { k: "eh", p: { brazoD: 34, codoD: 96, juntaD: 6 } },
};
export const HABLA = P.oido;
/** po/pit: cómo lo trae al andar (pit: qué tan echado hacia adelante) · us/upit: cómo lo usa · come: de cuando en cuando le da un trago o una mordida · pega: sirve para defenderse · br: sigue el brazo al trabajar. */
const ES = {
  azadon: { po: P.hombro, pit: -0.95, br: 1, pega: 1.7 }, escoba: { po: P.palo, pit: 0.06, br: 2, pega: 1.1 }, canasta: { po: P.cesto }, hongos: { po: P.cesto }, ramo: { po: P.ramo, pit: 0.2 }, celular: { po: P.cuelga, pit: 0.2, us: P.pantalla, upit: -0.3 }, cafe: { po: P.taza, come: P.trago }, elote: { po: P.taza, come: P.trago }, taco: { po: P.taza, come: P.trago },
  bolsa: { po: P.cuelga, mece: 1 }, cubeta: { po: P.cuelga, mece: 1 }, lena: { po: P.abraza, cen: true }, cana: { po: P.hombro, pit: -0.75, us: P.pesca, upit: 0 }, periodico: { po: P.cuelga, pit: 0.9, us: P.lee, upit: -0.25, gira: true, cen: true }, baston: { po: P.baston, paso: 1, pega: 1.4 }, linterna: { po: P.luz, pit: 0.16, luz: 1 }, camara: { po: P.cesto, us: P.ojos, cen: true }, binoculares: { po: P.cesto, us: P.ojos, cen: true }, red: { po: P.cuelga, us: P.remienda, cen: true }, libro: { po: P.cuelga, pit: 0.3, us: P.pantalla, upit: -0.5 }, sombrilla: { po: P.sombrilla },
};
let lista = null, GEO = {}; AL_SOLTAR.add(() => { for (const k in GEO) for (const n in GEO[k]) GEO[k][n].dispose?.(); GEO = {}; lista = null; for (const k in SOM) SOM[k].geometry?.dispose(); for (const k in SOM) delete SOM[k]; });
const carga = () => (lista ||= (async () => { const [J, i, ar] = await Promise.all([json("px/enseres.json"), imagen("px/enseres.png"), armeria()]), W = i.width, H = i.height, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(i, 0, 0); i.close?.(); return { J, D: g.getImageData(0, 0, W, H).data, W, mat: ar.mat }; })().catch((e) => { lista = null; throw e; }));
/** Las sombrillas (las mismas del pueblo). */
const SOM = {}, TELA = [[0.5, 0.08, 0.1], [0.09, 0.2, 0.36], [0.1, 0.27, 0.17], [0.5, 0.33, 0.06], [0.28, 0.12, 0.32]];
export function sombrilla(i, mat) { const k = i % 5; if (!SOM[k]) { const o = new Obra(), t = TELA[k]; o.tubo(0, -0.1, 0, 0.012, 0.012, 1.02, M.fierro, { t: [0.15, 0.15, 0.16], n: 6 }); for (let a = 0; a < 8; a++) { const p = (q, r, y) => [Math.cos((q * PI) / 4) * r, y, Math.sin((q * PI) / 4) * r]; for (const [r1, y1, r2, y2] of [[0.62, 0.64, 0.42, 0.82], [0.42, 0.82, 0.02, 0.93]]) { const A = p(a, r1, y1), B = p(a + 1, r1, y1), D = p(a + 1, r2, y2), F = p(a, r2, y2), s = t.map((v) => v * (a & 1 ? 1 : 1.25)); o.cara(B, A, F, D, M.tela, { t: s }); o.cara(A, B, D, F, M.tela, { t: s.map((v) => v * 0.6) }); } } SOM[k] = o.malla(mat); } return SOM[k].clone(); }

export class Enseres {
  constructor(m) { this.m = m; this.H = null; this.caidos = []; this.av = new Map(); carga().then((h) => !m.muerto && (this.H = h)).catch((e) => console.warn("enseres", e)); }
  geo(k, n = "cuerpo") { const H = this.H, j = H.J[k], g = (GEO[k] ||= {}); return (g[n] ||= bulto(H.D, H.W, H.J._.h, j.p[n], n === "cuerpo" ? j.mano : [j.p[n][2] >> 1, j.p[n][3]])); }
  /** Le da algo (o null: con las manos vacías). */
  da(a, k) { if (a.ca === k && (!k || a.to)) return; this.quita(a); a.ca = k || null; if (!k) return; if (k === "sombrilla") { if (!this.m.obra) return; a.to = sombrilla(a.i, this.m.obra); } else { if (!this.H) return; a.to = malla(this.geo(k), this.H.mat, { sombra: true }); } a.to.frustumCulled = false; a.to.k = k; a.to.visible = false; a.com = ent(3, 9); this.m.E.add(a.to); a.m.porte = ES[k].po; }
  quita(a) { if (a.to) { this.m.E.remove(a.to); a.to = null; } if (a.m.porte && Object.values(P).includes(a.m.porte)) a.m.porte = null; }
  /** Del susto, se le cae. */
  tira(a) { const o = a.to; if (!o) return; a.to = null; a.ca = null; if (Object.values(P).includes(a.m.porte)) a.m.porte = null; if (!o.visible || this.caidos.length > 5) { this.m.E.remove(o); return; } const s = Math.sin(a.m.rumbo); this.caidos.push({ o, t: 0, vx: s * 0.5 + ent(-0.5, 0.5), vy: 1.3, vz: ent(0, 0.5), va: ent(3, 6) * (Math.random() < 0.5 ? 1 : -1), n: 0, piso: this.m.F.suelo(o.position.x, o.position.z, o.position.y + 0.2, 2.5)?.y ?? a.y }); this.m.suena(/cafe|canasta|hongos|ramo|bolsa|periodico/.test(o.k) ? "golpe-suave" : "golpe-madera", a.x, a.y, a.z, { volumen: 0.3, tono: 1.2 }); }
  /** ¿Trae algo con que defenderse? */
  filo(a) { return a.to && ES[a.to.k]?.pega; }
  /** usa: lo está usando · pelea: lo trae en guardia · golpe: 0–1 del tajo. */
  paso(a, dt, { usa = false, vel = 0, golpe = -1, pelea = false, sin = false } = {}) {
    if (a.ca && !a.to && (this.H || a.ca === "sombrilla") && !sin) { const k = a.ca; a.ca = null; this.da(a, k); } const o = a.to, mo = a.m; if (!o) return; o.visible = mo.g.visible && !mo.rag && !sin; if (!o.visible) return; const E = ES[o.k], t = U.uT.value, g = mo.gest && !mo.gest.fin;
    let po = usa && E.us ? E.us : E.po, pit = (usa && E.upit != null ? E.upit : E.pit) || 0; if (a.hab > 0 && o.k === "celular") { po = P.oido; pit = 0.12; } if (E.come && !pelea && (a.com -= dt) < 0) { po = E.come; pit = -0.5; if (a.com < -1) a.com = ent(5, 11); } if (!pelea && !a.susto) mo.porte = po;
    mo.punto(5, o.position); if (E.cen && (usa || o.k === "lena")) { mo.punto(3, _v); o.position.x = (o.position.x + _v.x) / 2; o.position.y = (o.position.y + _v.y) / 2; } if (o.k === "sombrilla") { o.rotation.set(0.05, mo.rumbo, 0.09 * Math.sin(t * 1.3 + a.i)); return; }
    if (E.mece) pit += 0.16 * Math.sin((mo.fase || 0) * PI * 2) * lim(vel); if (E.paso && vel > 0.1) pit += 0.3 * Math.sin((mo.fase || 0) * PI * 2); if (E.br && usa && g && mo.pose) { const q = (mo.pose.brazoD ?? mo.pose.brazo ?? 0) + (mo.pose.codoD ?? mo.pose.codo ?? 0) * 0.5; pit = E.br === 1 ? lim(2 - (q - 50) * 0.03, -1.1, 2.1) : 0.25 + 0.35 * Math.sin(t * 6); } if (pelea) pit = golpe >= 0 ? -1.3 + 3 * lim(golpe * 2) : -0.5;
    o._p = (o._p ?? pit) + (pit - (o._p ?? pit)) * (1 - Math.exp(-(pelea ? 40 : 14) * dt)); frente(o, mo, false); const gi = E.gira && usa ? PI / 2 : 0; pon3(o, mo.rumbo + gi, Math.round(o._p * 14) / 14); encaja(o); if (E.luz && this.m.noche > 0.4) { const s = Math.sin(mo.rumbo), c = Math.cos(mo.rumbo); this.m.halos.pon(o.position.x + s * 0.25, o.position.y, o.position.z + c * 0.25 + 0.05, 0.9, 1, 0.86, 0.55, 0.75); this.m.halos.pon(o.position.x + s * 1.1, a.y + 0.12, o.position.z + c * 1.1, 1.9, 1, 0.8, 0.45, 0.3); }
  }
  /** El aviso sobre la cabeza: k = alerta | marca | cura, durante seg segundos. */
  avisa(a, k, seg) { if (!this.H) return; let o = this.av.get(a); if (o && o.k !== k) { this.m.E.remove(o.me); o = null; } if (!o) { const me = malla(this.geo("avisos", k), this.H.mat, { sombra: false }); me.frustumCulled = false; me.renderOrder = 6; me.rotation.y = PI / 2; this.m.E.add(me); this.av.set(a, (o = { k, me, t0: 0 })); } o.t = seg; }
  calla(a) { const o = this.av.get(a); if (o) { this.m.E.remove(o.me); this.av.delete(a); } }
  /** Lo que se cayó y los avisos. */
  sigue(dt) {
    for (const [a, o] of this.av) { o.t -= dt; o.t0 += dt; if (o.t <= 0 || a.visto === false || a.muerto || !a.m.g.visible) { this.calla(a); continue; } const p = a.m.pos, al = 2.26 * (a.e || 1) + (o.t0 < 0.16 ? 0.2 * Math.sin((o.t0 / 0.16) * PI) : o.k === "marca" ? 0.03 * Math.sign(Math.sin(o.t0 * 9)) : 0); o.me.position.set(p.x, p.y + al, p.z + 0.45); encaja(o.me); }
    for (let i = this.caidos.length - 1; i >= 0; i--) { const q = this.caidos[i], o = q.o; q.t += dt; if (q.t > 24) { this.m.E.remove(o); this.caidos.splice(i, 1); continue; } if (q.n > 2) continue; q.vy -= 10 * dt; o.position.x += q.vx * dt; o.position.y += q.vy * dt; o.position.z += q.vz * dt; if (o.k === "sombrilla") { o.rotation.z += q.va * 0.3 * dt; } else o.rotation.x += q.va * dt; if (o.position.y < q.piso + 0.06) { o.position.y = q.piso + 0.06; q.vy = -q.vy * 0.3; q.vx *= 0.5; q.vz *= 0.5; q.va *= 0.5; q.n++; if (q.n > 2 && o.k !== "sombrilla") { const v = Math.cos(o.rotation.y) < 0 ? -1 : 1; o.rotation.x = /azadon|escoba|cana|baston|ramo|elote|cafe/.test(o.k) ? (PI / 2) * v : Math.round(o.rotation.x / PI) * PI; } } encaja(o); }
  }
  soltar() { for (const q of this.caidos) this.m.E.remove(q.o); this.caidos.length = 0; for (const o of this.av.values()) this.m.E.remove(o.me); this.av.clear(); }
}

