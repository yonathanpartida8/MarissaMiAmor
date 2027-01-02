/**
 * (Fase 131) LOS MONITOS EN EL MUNDO: los mismos de siempre (su malla, sus huesos, sus poses y su ropa pixel por pixel), ahora de
 * cuerpo entero en 3D: la cabeza también es de bulto, con su carita y su peinado, y cambia de gesto y parpadea.
 */
import { THREE, U, tela, malla, lim, mix, suave, hacia, giroCorto } from "./base.js";
import { mallaDe, esqueleto } from "../malla.js";
import { huesosEn, mezclaPose, POSES, carasExtra, CEL } from "../monito3d.js";
import { cicloMarcha } from "../andar.js";
import { CLIPS } from "../animador.js";
import { Dibujado, Tirado } from "./dibujado.js";

/** (Fase 132) Con la cámara de siempre los monitos miden lo mismo que en el jardín (y cada cuadrito de su dibujo cae en uno de la pantalla). */
export const TAMANO = { v: 1, q: 0, k: 0.5625 };
export const CM = 0.0368, CW = 50, RH = 94;   // (lo que mide un cuadrito del monito en metros; su dibujo mide 50 × 94)
const CARAS = ["normal", "dormido", "feliz", "come", "medio", "sonriente", "enamorado", "sorpresa", "triste", "enojado", "avergonzado", "llorando", "guino", "besito", "bostezo", "habla", "ojosD", "ojosI"], COL = 8, FIL = 4, HECHOS = new WeakMap();

/** Los que no son de aquí: una silueta que no refleja nada, o alguien hecho de luz fría. */
const TONOS = { sombra: "c=vec3(.0025,.003,.005)+ri*.012*uAmbA;", luz: "{ float ho=.62+.38*sin(vP.y*9.-uT*1.3)*texture2D(uRuido,vec2(vP.x+vP.z,vP.y)*.35-uT*.03).r; c=(alb*.35+vec3(.30,.40,.62))*(.30+1.25*ri)*ho*(.35+.9*uNoche); }" };
/**
 * Lo de un modelo, que se hace una vez. (Fase 135) Con la cámara de siempre se ve su dibujo, no el bulto: el cuerpo en 3D y su hoja de caras
 * (unos 25 ms y más de medio mega por persona) se arman hasta que de veras se van a ver, con las otras cámaras.
 */
let VACIA = null; const LLENA = { t: -1e6 };
function hecho(M) {
  let h = HECHOS.get(M); if (h) return h; VACIA ||= new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(9, 3));
  const F = M.cabezas.frente.normal; let men = 0, fr = -1; for (let r = 0; r < RH; r++) { if (F[r * CW + 25] && r * 0.5 < M.cuello + 2) men = r; if (fr < 0) for (let c = 0; c < CW; c++) if (F[r * CW + c] || M.cabezas.espalda.normal[r * CW + c]) { fr = r; break; } }
  h = { geo: VACIA, tx: null, g: mallaDe(M), men: men * 0.5, alto: M.pie - (Math.max(0, fr) * 0.5 + 0.25), ranuras: {}, M, lleno: false, caras() {} }; HECHOS.set(M, h); return h;
}
function llena(h) {
  if (h.lleno) return h; const M = h.M, g = h.g, P = [], N = [], B = [], W = [], R = [], I = [], Q = []; const FR = { t: [0, 1], bi: [2, 2], bd: [3, 3], pi: [4, 4], pd: [5, 5] }, de = new Uint8Array(g.n); for (let i = 0; i < g.parte.length; i++) for (let k = 0; k < 3; k++) de[g.idx[i * 3 + k]] = g.parte[i];
  for (let i = 0; i < g.n; i++) { P.push(g.x[i], g.y[i], g.z[i]); Q.push(g.x[i], g.y[i]); N.push(g.nx[i], g.ny[i], g.nz[i]); B.push(g.b[i * 3], g.b[i * 3 + 1], g.b[i * 3 + 2]); W.push(g.w[i * 3], g.w[i * 3 + 1], g.w[i * 3 + 2]); R.push(...FR[g.tex[de[i]].p]); }
  for (let i = 0; i < g.idx.length; i += 3) I.push(g.idx[i], g.idx[i + 1], g.idx[i + 2]);
  /* La cabeza: un anillo por renglón de su dibujo (de frente y de espaldas juntos). */
  const F = M.cabezas.frente.normal, A = M.cabezas.espalda.normal, zc = M.zc, S = 22, fil = [], PI_ = M.pielRGB || [246, 211, 184]; const men = h.men * 2;
  for (let r = 0; r <= men; r++) { let a = 99, b = -1; for (let c = 0; c < CW; c++) if (F[r * CW + c] || A[r * CW + c]) { a = Math.min(a, c); b = Math.max(b, c); } if (b < 0) continue; const f = { y: r * 0.5 + 0.25, cx: (a + b + 1) / 4, rx: (b - a + 1) / 4 }; let i = 99, d = -1; for (let c = 0; c < CW; c++) { const v = F[r * CW + c]; if (v && Math.abs(v[0] - PI_[0]) + Math.abs(v[1] - PI_[1]) + Math.abs(v[2] - PI_[2]) < 105) { i = Math.min(i, c); d = Math.max(d, c); } }
    f.pc = d - i > 5 ? (i + d + 1) / 4 : null; f.pr = (d - i + 1) / 4; fil.push(f); }
  // (Con coletas, lo que cuelga a los lados no es cabeza: se hace aparte, en mechones.)
  const lados = []; if (M._pelo === "coletas") { const w = Math.max(...fil.map((f) => (f.pc != null ? f.pr : 0))) + 1.7; for (const f of fil) if (f.rx > w + 0.8) { for (const s of [-1, 1]) lados.push({ y: f.y, cx: f.cx + (s * (f.rx + w)) / 2, rx: (f.rx - w) / 2 + 0.2, s }); f.rx = w; } }
  for (let v = 0; v < 2; v++) { const u = fil.map((f) => ({ ...f })); fil.forEach((f, i) => { const a = u[Math.max(0, i - 1)], b = u[Math.min(u.length - 1, i + 1)]; f.rx = (a.rx + 2 * u[i].rx + b.rx) / 4; f.cx = (a.cx + 2 * u[i].cx + b.cx) / 4; }); }
  const mx = Math.max(...fil.map((f) => f.rx)), y0 = fil[0].y - 0.3, y1 = fil[fil.length - 1].y + 0.35, ym = mix(y0, y1, 0.47); for (const f of fil) { const t = f.y < ym ? (ym - f.y) / (ym - y0) : (f.y - ym) / (y1 - ym), n = f.y < ym ? 2.35 : 2.15, o = mx * (1 - Math.min(1, t) ** n) ** (1 / n) * (f.y < ym ? 0.97 : 0.95); f.r3 = f.y < ym ? mix(f.rx, o, t > 0.55 ? 0.9 : 0.55) : mix(f.rx, o, 0.75); f.c3 = mix(f.cx, 12.5, 0.6); }
  const vert = (x, y, z, nx, ny, nz, cab, ra, qx = x, qy = y) => { Q.push(qx, qy); const l = Math.hypot(nx, ny, nz) || 1; P.push(x, y, z); N.push(nx / l, ny / l, nz / l); B.push(12, 1, 0); W.push(cab, 1 - cab, 0); R.push(...ra); return P.length / 3 - 1; };
  const aro = (f, e, ny0, pend, y = f.y) => { const i0 = P.length / 3, rz = Math.min(f.r3 * 0.93, 8) * e, rx = f.r3 * e; for (let s = 0; s < S; s++) { const t = (s / S) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t), q = (v) => Math.sign(v) * Math.abs(v) ** 0.86; vert(f.c3 + rx * q(co), y, zc + 0.35 + rz * q(si) * (si < 0 ? 0.92 : 1), co / Math.max(rx, 1), ny0 + pend, si / Math.max(rz, 1), 1, [7, 6], f.cx + (f.rx - Math.min(1.2, f.rx * 0.13)) * q(co) * (1 - 0.06 * Math.abs(si)) * e, f.y); } return i0; };
  const cose = (a, b, n = S) => { for (let s = 0; s < n; s++) { const t = (s + 1) % n; I.push(a + s, b + s, b + t, a + s, b + t, a + t); } }, tapa = (a, f, y, ny, n = S) => { const c = vert(f.c3, y, zc + 0.35, 0, ny, 0, 1, [7, 6], f.cx, f.y); for (let s = 0; s < n; s++) I.push(a + s, c, a + ((s + 1) % n)); };
  let ant = aro(fil[0], 0.6, -0.5, 0, fil[0].y - 0.22); tapa(ant, fil[0], fil[0].y - 0.3, -1); fil.forEach((f, i) => { const u = fil[Math.max(0, i - 1)], d = fil[Math.min(fil.length - 1, i + 1)], p = -(d.r3 - u.r3) / Math.max(0.5, d.y - u.y) / Math.max(1.5, f.r3), e = aro(f, 1, 0, lim(p, -0.9, 0.9)); cose(ant, e); ant = e; }); { const f = fil[fil.length - 1], e = aro(f, 0.7, 0.5, 0, f.y + 0.22); cose(ant, e); tapa(e, f, f.y + 0.3, 1); }
  /* El pelo que cae abajo de la barbilla: por enfrente en mechones y por atrás como cortina. */
  for (const [D, atras] of [[F, 0], [A, 1]]) { const an = []; let prev = []; for (let r = men + 1; r < RH; r++) { const L = []; let a = -1; for (let c = 0; c <= CW; c++) { const hay = c < CW && D[r * CW + c]; if (hay && a < 0) a = c; else if (!hay && a >= 0) { if (c - a > 1) L.push({ y: r * 0.5 + 0.25, cx: (a + c) / 4, rx: (c - a) / 4 }); a = -1; } } for (const f of L) { const p = prev.find((q) => Math.abs(q.cx - f.cx) < q.rx + f.rx); f.arr = p && !p.aba ? p : null; if (f.arr) p.aba = f; an.push(f); } prev = L; }
    if (!atras) for (const s of [-1, 1]) { let p = null; for (const f of lados) if (f.s === s) { f.arr = p; if (p) p.aba = f; f.lado = 1; an.push(f); p = f; } }
    const n = 10, baj = men * 0.5; for (const f of an) { if (f.arr) continue; let u = null, ul = null; for (let q = f; q; q = q.aba) { const k = lim((q.y - baj) / 12), ca = 1 - suave(1, 13, q.y - baj), z = atras ? zc + mix(5.4, 3.3, suave(0, 0.5, k)) : zc - mix(3.4, 2.5, suave(0, 0.6, k)), z_ = q.lado ? zc + 0.5 : z, rz = q.lado ? Math.max(0.6, q.rx * 0.95) : atras ? 1.5 : Math.min(0.85, q.rx * 0.8), i0 = P.length / 3; for (let s = 0; s < n; s++) { const t = (s / n) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t); vert(q.cx + (q.rx + 0.1) * co, q.y - (u == null && !q.lado ? 4.5 : 0), z_ + rz * si, co / Math.max(0.6, q.rx), 0, si / rz, ca, atras ? [6, 6] : [26, 26]); } if (u != null) cose(u, i0, n); u = i0; ul = q; } const c = vert(ul.cx, ul.y + 0.5, P[u * 3 + 2], 0, 1, 0, 0, atras ? [6, 6] : [26, 26]); for (let s = 0; s < n; s++) I.push(u + s, c, u + ((s + 1) % n)); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute("hueso", new THREE.Uint8BufferAttribute(B, 3)); geo.setAttribute("peso", new THREE.Float32BufferAttribute(W, 3)); geo.setAttribute("dib", new THREE.Float32BufferAttribute(Q, 2)); geo.setAttribute("ranura", new THREE.Uint8BufferAttribute(R, 2));
  // (El monito se dibuja con la «y» hacia abajo y la hondura hacia atrás: al pasar al mundo se voltean las dos y el sentido se conserva.)
  { let s = 0; for (let i = 0; i < 600 && i < I.length; i += 3) { const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = [0, 1, 2].map((k) => P[b + k] - P[a + k]), w = [0, 1, 2].map((k) => P[c + k] - P[a + k]); s += (u[1] * w[2] - u[2] * w[1]) * N[a] + (u[2] * w[0] - u[0] * w[2]) * N[a + 1] + (u[0] * w[1] - u[1] * w[0]) * N[a + 2]; } if (s < 0) for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } }
  geo.setIndex(I); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 1.6);
  const cv = document.createElement("canvas"); cv.width = COL * CW; cv.height = FIL * RH; const tx = new THREE.CanvasTexture(cv); tx.flipY = false; tx.colorSpace = THREE.SRGBColorSpace; tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.anisotropy = 2;
  Object.assign(h, { geo, tx, cv, alto: M.pie - fil[0].y }); const ctx = (h.ctx = cv.getContext("2d")), TI = M._tinte; h.pon = (n, leer) => { const im = ctx.createImageData(CW, RH), D = im.data, hay = new Uint8Array(CW * RH); for (let r = 0; r < RH; r++) for (let c = 0; c < CW; c++) { let v = leer(r, c); if (!v) continue; if (TI && v[0] > 150 && v[0] - v[1] > 88 && v[2] - v[1] > 24 && (n > 5)) { const l = (v[0] * 0.5 + v[1] * 0.2 + v[2] * 0.3) / 190; v = TI.map((q) => Math.min(255, q * l)); } const o = (r * CW + c) * 4; D[o] = v[0]; D[o + 1] = v[1]; D[o + 2] = v[2]; D[o + 3] = 255; hay[r * CW + c] = 1; }
    // (La orilla se corre hacia afuera: así de lado no se ve lo vacío del dibujo.)
    for (let v = 1; v < 12; v++) { const L = []; for (let r = 0; r < RH; r++) for (let c = 0; c < CW; c++) { const k = r * CW + c; if (hay[k]) continue; for (const [dr, dc] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const a = r + dr, b = c + dc; if (a >= 0 && b >= 0 && a < RH && b < CW && hay[a * CW + b]) { L.push(k, a * CW + b); break; } } } for (let i = 0; i < L.length; i += 2) { for (let e = 0; e < 4; e++) D[L[i] * 4 + e] = D[L[i + 1] * 4 + e]; } for (let i = 0; i < L.length; i += 2) hay[L[i]] = 1; }
    ctx.putImageData(im, (n % COL) * CW, ((n / COL) | 0) * RH); };
  // (De los cachetes para abajo, enfrente va la pura cara: el pelo de atrás se queda atrás y no se ve como barba.)
  const limpia = (L) => { const esP = (v) => v && Math.abs(v[0] - PI_[0]) + Math.abs(v[1] - PI_[1]) + Math.abs(v[2] - PI_[2]) < 105, S_ = []; let u = null; for (let r = 0; r < RH; r++) { let a = 99, b = -1; for (let c = 0; c < CW; c++) if (esP(L[r * CW + c])) { a = Math.min(a, c); b = Math.max(b, c); } if (b - a > 7) u = [r, a + 1, b - 1]; S_[r] = u; }
    return (r, c) => { if (r > men + 1 || r < men - 11 || !S_[r]) return L[r * CW + c]; const [rr, a, b] = S_[r], k = c < a ? a : c > b ? b : c, v = L[rr * CW + k]; return k === c && rr === r ? v : esP(v) ? v : [PI_[0] * 0.95, PI_[1] * 0.92, PI_[2] * 0.92]; }; };
  g.tex.forEach((t, i) => { const [f, a] = FR[t.p]; h.pon(f, (r, c) => t.col.get(r * 64 + c)?.b); if (a !== f) h.pon(a, (r, c) => (t.atras?.get(r * 64 + c) || t.col.get(r * 64 + c))?.b); });
  // (Atrás y en los mechones sólo pelo: lo que sea piel toma el pelo de junto.)
  const esPiel = (v) => v && Math.abs(v[0] - PI_[0]) + Math.abs(v[1] - PI_[1]) + Math.abs(v[2] - PI_[2]) < 120, puroPelo = (L) => (r, c) => { const v = L[r * CW + c]; if (v && !esPiel(v)) return v; if (!v && !(c > 12 && c < 38 && r < men + 2)) return null; for (let k = 1; k < 26; k++) for (const q of c < 25 ? [c + k, c - k] : [c - k, c + k]) { const w = q >= 0 && q < CW && L[r * CW + q]; if (w && !esPiel(w)) return w; } for (let k = 1; k < 20 && r - k >= 0; k++) { const w = L[(r - k) * CW + c]; if (w && !esPiel(w)) return w; } return v; };
  h.pon(6, puroPelo(A)); h.pon(26, puroPelo(F)); h.caras = () => { CARAS.forEach((k, i) => { const L = M.cabezas.frente[k]; if (L && h.ranuras[k] == null) { const lim_ = limpia(L); h.pon(7 + i, (r, c) => lim_(r, c)); h.ranuras[k] = 7 + i; } }); tx.needsUpdate = true; }; h.caras();
  h.lleno = true; return h;
}
const PIEL = /* glsl */`attribute vec3 hueso, peso; attribute vec2 ranura, dib; uniform vec4 uH[39]; uniform vec4 uTela, uTela2;
void piel(inout vec3 p, inout vec3 n){ vec4 q=vec4(p,1.); vec3 P=vec3(0.), M=vec3(0.); for(int k=0;k<3;k++){ float w=k==0?peso.x:k==1?peso.y:peso.z; if(w<=0.) continue; int b=int(k==0?hueso.x:k==1?hueso.y:hueso.z)*3; P+=w*vec3(dot(uH[b],q),dot(uH[b+1],q),dot(uH[b+2],q)); M+=w*vec3(dot(uH[b].xyz,n),dot(uH[b+1].xyz,n),dot(uH[b+2].xyz,n)); }
 if(hueso.x<=1.&&p.y>uTela2.x){ float w=pow(clamp((p.y-uTela2.x)/max(.5,uTela2.y-uTela2.x),0.,1.),1.35)*uTela2.z; P.x+=w*(uTela.x+uTela.z*n.x); P.z+=w*(uTela.y+uTela.z*n.z); }
 p=vec3(P.x-12.5,uTela.w-P.y,-(P.z-uTela2.w))*${CM.toFixed(5)}; n=normalize(vec3(M.x,-M.y,-M.z)); }
`;

/* (Fase 134) Cada quien camina a su manera: los mayores encorvados y con los brazos cortitos, los niños brincando, el que trae prisa echado para adelante,
   y el que está herido cojea, se agarra la panza y se ladea cada que carga la pierna mala. */
const MODOS = {
  mayor: (p) => { p.tronco -= 9; p.cabezaY = (p.cabezaY || 0) + 0.3; for (const k of ["brazoI", "brazoD"]) p[k] = p[k] * 0.55 + 4; p.codoI += 12; p.codoD += 12; p.torsion *= 0.5; },
  nino: (p, u) => { p.brazoI *= 1.25; p.brazoD *= 1.25; p.juntaI -= 5; p.juntaD -= 5; p.ladeo *= 1.6; p.cabezaY = (p.cabezaY || 0) - 0.35 * Math.abs(Math.sin(2 * Math.PI * u)); },
  prisa: (p) => { p.tronco -= 5; p.codoI += 22; p.codoD += 22; p.brazoI *= 1.1; p.brazoD *= 1.1; },
  tranquilo: (p) => { p.tronco += 2; p.brazoI *= 0.72; p.brazoD *= 0.72; p.ladeo *= 1.3; },
  herido: (p, u) => { const mala = Math.max(0, Math.sin(2 * Math.PI * (u + 0.03))); p.tronco -= 11 + 7 * mala; p.ladeo += 5 * mala; p.ladoX = (p.ladoX || 0) + 0.5 * mala; p.cabezaY = (p.cabezaY || 0) + 0.8 * mala; p.brazoI = 30; p.codoI = 104; p.juntaI = 16; p.brazoD = p.brazoD * 0.5 - 6 * mala; p.codoD = 18 + 22 * mala; p.torsion = p.torsion * 0.4 + 5; p.rodillaD += 6; p.musloD += 3; },
};
function conModo(m, k) { const f = MODOS[k]; if (f) m.cuadros.forEach((c, i) => { f(c.p, i / m.N); for (const q in c.p) if (typeof c.p[q] === "number") c.p[q] = Math.round(c.p[q] * 20) / 20; }); return m; }
const mov = matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
const MANOS = { antorcha: { k: "a", p: { brazoD: 74, codoD: 44, juntaD: -10 } }, carga: { k: "c", p: { brazoI: 46, brazoD: 46, codoI: 62, codoD: 62, juntaI: 9, juntaD: 9 } } };
/** Un monito vivo en el mundo. */
export class Monito {
  constructor(escena, M, { ropa = null, extra = false, sombra = true, tono = "", fino = false } = {}) {
    this.tono = tono; this.fino = fino; this._sombra = sombra; this._td = 0;
    this.escena = escena; this.esc = 1; if (ropa) { M._pelo = ropa.pelo; M._uni = ropa.uni; if (ropa.acc) M._tinte = [1, 3, 5].map((i) => parseInt(ropa.acc.slice(i, i + 2), 16)); } this.h = hecho(M); this.M = M; this.pos = new THREE.Vector3(); this.rumbo = 0; this.vel = 0; this.fase = Math.random(); this.t = Math.random() * 20; this.pose = { ...POSES.parado }; this.peso = { anda: 0, corre: 0, aire: 0, nada: 0, sienta: 0, agacha: 0 }; this.gest = null; this.caraN = "normal"; this._parp = 1 + Math.random() * 3; this.cab = { g: 0, i: 0, og: 0, oi: 0 }; this.pierde = 0; this.brazos = null;
    this.uH = Array.from({ length: 39 }, () => new THREE.Vector4()); const g = this.h.g; this.un = { uH: { value: this.uH }, uTela: { value: new THREE.Vector4(0, 0, 0, M.pie) }, uTela2: { value: new THREE.Vector4(g.falda ? g.hy - 0.4 : g.hy - 3, g.bajo, g.falda ? 1 : 0.3, M.zc) }, uCara: { value: 7 }, uDib: { value: this.h.tx }, uOsc: { value: 0 }, uAlfa: { value: 1 } };
    this.mat = tela({ nombre: "monito", uv: false, hoyo: 0, uniforms: this.un, vpre: PIEL + "varying vec3 vR; varying vec2 vS;", vloc: "vR=vec3(dib,n.z); vS=ranura; piel(p,n);", vmun: "\n#ifndef SOMBRA\n if(uFijo.w>.5) w.y+=(w.z-O.z)*uHoyo.z;\n#endif\n", fpre: "varying vec3 vR; varying vec2 vS; uniform sampler2D uDib; uniform float uCara,uOsc,uAlfa;",
      falb: `if(uAlfa<.999&&azar21(floor(gl_FragCoord.xy))>uAlfa) discard; float ra=vR.z>.02?vS.y:vS.x; if(vS.x>6.5&&vS.x<7.5&&vR.z<=.02) ra=uCara; ra=floor(ra+.5); vec2 q=vR.xy*2., sz=vec2(${COL * CW}.,${FIL * RH}.); vec2 u=(vec2(mod(ra,${COL}.),floor(ra/${COL}.))*vec2(${CW}.,${RH}.)+clamp(q,vec2(.6),vec2(${CW}.-.6,${RH}.-.6)))/sz; alb=textureGrad(uDib,u,dFdx(q)/sz,dFdy(q)/sz).rgb; ao=.86+.14*N.y; dentro=uOsc; copa*=.75; trans=.0;`,
      ffin: "float ri=pow(1.-max(dot(N,haciaOjo(vP)),0.),3.); c+=alb*ri*(uAmbA*.7+uSolC*.10*gSom)*(1.-dentro);" + (TONOS[tono] || "") });
    this.m = malla(this.h.geo, this.mat, { sombra }); this.m.frustumCulled = false; const di = new THREE.MeshDistanceMaterial(); di.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uH: this.un.uH, uTela: this.un.uTela, uTela2: this.un.uTela2 }); s.vertexShader = s.vertexShader.replace("void main() {", PIEL + "void main() {").replace("#include <begin_vertex>", "vec3 transformed=position; vec3 nq=normal; piel(transformed,nq);"); }; di.customProgramCacheKey = () => "monito"; this.m.customDistanceMaterial = di;
    this.g = new THREE.Group(); this.g.add(this.m); escena.add(this.g); this.marchas = {}; if (extra) carasExtra(M, ropa, { calma: !fino }).then(() => this.h.caras()).catch(() => {}); this.paso(0.016, {});
  }
  marcha(e) { const k = e < 0.25 ? 0 : e < 0.75 ? 0.5 : 1, md = this.herido ? "herido" : this.modo || "", id = k + md; return (this.marchas[id] ||= Object.assign(conModo(cicloMarcha(this.M, CM, k, 16, md === "herido" ? 0.86 : k ? 1.22 : 1.06), md), { id })); }
  /** Un gesto de los de siempre (saluda, baila, piensa…). Los que tienen ciclo se repiten `veces`. */
  gesto(k, { veces = 1, sigue = false } = {}) { const c = CLIPS[k]; if (!c) return false; this.gest = { k, c, f: "entrada", i: 0, t: 0, veces, sigue, w: this.gest ? this.gest.w : 0, fin: false }; return true; }
  suelta() { if (this.gest) this.gest.sigue = false, this.gest.veces = 0; }
  cara(k, seg = 2) { this._cara = { k, t: seg }; }
  mira(x, y, z) { if (x == null) { this.ojos = null; return; } this.ojos = [x, y, z]; }
  _clip(dt) {
    const g = this.gest; if (!g) return null; let L = g.c[g.f] || []; while (!L.length || g.i >= L.length) { g.i = 0; if (g.f === "entrada") g.f = "ciclo"; else if (g.f === "ciclo") { if (g.c.ciclo?.length && (g.sigue || --g.veces > 0)) { /* otra vuelta */ } else g.f = "salida"; } else { g.fin = true; break; } L = g.c[g.f] || []; if (g.fin) break; }
    if (g.fin) { g.w = hacia(g.w, 0, 9, dt); if (g.w < 0.03) this.gest = null; return g; }
    const q = L[g.i], ms = Math.max(60, q.ms || 140); if (!g.de) g.de = g.a || { ...POSES.parado, ...q.p }; g.a = g.a0 !== q ? (g.a0 = q, g.des = g.pose || { ...POSES.parado }, { ...POSES.parado, ...q.p }) : g.a; g.t += dt * 1000; const t = lim(g.t / ms); g.pose = mezclaPose(g.des, g.a, t * t * (3 - 2 * t)); g.alza = mix(g.alza || 0, (q.alza || 0) / CEL, 1 - Math.exp(-14 * dt)); if (q.cara) g.cara = q.cara; if (g.t >= ms) { g.t = 0; g.i++; } g.w = hacia(g.w, 1, 12, dt); return g;
  }
  /** Avanza la animación. e: { vel (m/s), aire (bool), vy, nada, sienta (alto del asiento o null), agacha, antorcha, lejos } */
  paso(dt, e = {}) {
    if (this.rag && TAMANO.q) return this._trapo(dt); if (this.tir?.m.visible) { this.tir.m.visible = false; this._di = null; }
    this.t += dt; const P = (this._pe ||= { ...this.peso }), M = this.M, vel = e.vel ?? this.vel; P.anda = hacia(P.anda, vel > 0.12 && !e.sienta ? 1 : 0, 11, dt); P.corre = hacia(P.corre, vel > 4 ? 1 : vel > 2.3 ? 0.5 : 0, 7, dt); P.aire = hacia(P.aire, e.aire ? 1 : 0, e.aire ? 16 : 12, dt); P.nada = hacia(P.nada, e.nada ? 1 : 0, 6, dt); P.sienta = hacia(P.sienta, e.sienta != null && e.sienta !== false ? 1 : 0, 7, dt); P.agacha = hacia(P.agacha, e.agacha || this.agacha ? 1 : 0, 9, dt);
    const di = TAMANO.q > 0; for (const k in P) this.peso[k] = di && !this.fino ? (k === "corre" ? (P[k] > 0.75 ? 1 : P[k] > 0.25 ? 0.5 : 0) : P[k] > 0.5 ? 1 : 0) : P[k]; return this._figura(dt, e, vel, di); }
  _figura(dt, e, vel, di) {
    const P = this.peso, M = this.M, m = this.marcha(P.corre), pasoA = Math.floor(this.fase * 2); this.fase = (this.fase + ((vel * dt) / (m.D * TAMANO.v)) * (this.herido ? 1 - 0.5 * Math.sin(2 * Math.PI * this.fase) : 1) + 1) % 1; this.piso = Math.floor(this.fase * 2) !== pasoA && vel > 0.3;
    const re = Math.sin(this.t * 1.7) * 0.5 + 0.5; let p = { ...POSES.parado, brazo: 2 + re * 1.5, codo: 9 + re * 3, junta: -1, tronco: 0.6 * Math.sin(this.t * 0.6), ladoX: 0.35 * Math.sin(this.t * 0.43), ladeo: 0.9 * Math.sin(this.t * 0.43), respira: re * 0.55, faldaX: 0.12 * Math.sin(this.t * 1.1), melena: 0 }, baja = 0;
    if (P.anda > 0.01) { const cu = this.fino ? 1 : 2, f = di ? (Math.round((this.fase * m.N) / cu) * cu) % m.N : this.fase * m.N, i = f | 0, a = m.cuadros[i % m.N], b = m.cuadros[(i + 1) % m.N], q = mezclaPose(a.p, b.p, f - i); p = P.anda > 0.99 ? q : mezclaPose(p, q, P.anda); baja = (M.pie - M.cadera - mix(a.alto, b.alto, f - i)) * P.anda; }
    if (P.agacha > 0.01) p = mezclaPose(p, { ...p, muslo: 62, rodilla: 74, musloD: 62, rodillaD: 74, tobillo: 10, tronco: -22, brazo: 24, codo: 30 }, P.agacha);
    if (P.aire > 0.01) { const s = lim((e.vy ?? 0) / 5, -1, 1); p = mezclaPose(p, { ...POSES.parado, muslo: mix(34, 52, s * 0.5 + 0.5), rodilla: mix(26, 70, s * 0.5 + 0.5), musloD: mix(12, 26, s * 0.5 + 0.5), rodillaD: mix(20, 46, s * 0.5 + 0.5), brazo: s > 0 ? 40 : 22, juntaI: -26 - 16 * (1 - s), juntaD: -26 - 16 * (1 - s), codo: 34, tronco: -6, faldaV: s < 0 ? 0.9 : 0.2 }, P.aire); }
    if (P.nada > 0.01) { const f = this.t * (vel > 0.3 ? 5.2 : 2.4), s = Math.sin(f), c = Math.cos(f); p = mezclaPose(p, { ...POSES.parado, muslo: 10 + 22 * Math.sin(f * 1.4), rodilla: 26 + 14 * Math.cos(f * 1.4), musloD: 10 - 22 * Math.sin(f * 1.4), rodillaD: 26 - 14 * Math.cos(f * 1.4), brazoI: 96 + 46 * s, brazoD: 96 - 46 * s, codoI: 24 + 18 * c, codoD: 24 - 18 * c, juntaI: -14, juntaD: -14, tronco: -26, ladeo: 6 * s }, P.nada); }
    if (P.sienta > 0.01) p = mezclaPose(p, { ...POSES.sentado, respira: re * 0.5, tronco: 4 + Math.sin(this.t * 0.5), ladeo: Math.sin(this.t * 0.37) * 1.2 }, P.sienta);
    let ga = 0; const g = this._clip(dt); if (g?.pose) { p = mezclaPose(p, P.sienta > 0.5 || P.anda > 0.5 ? { ...g.pose, muslo: p.muslo, rodilla: p.rodilla, musloD: p.musloD ?? p.muslo, rodillaD: p.rodillaD ?? p.rodilla, tobillo: p.tobillo, tobilloI: p.tobilloI, tobilloD: p.tobilloD } : g.pose, g.w); ga = (g.alza || 0) * g.w; }
    if (e.antorcha) { p.brazoD = mix(p.brazoD ?? p.brazo, 74 + 3 * Math.sin(this.t * 2.1), 0.92); p.codoD = mix(p.codoD ?? p.codo ?? 0, 44, 0.92); p.juntaD = -10; } if (e.carga) { p.brazoI = p.brazoD = 46; p.codoI = p.codoD = 62; p.juntaI = p.juntaD = 9; }
    if (this.herido && P.anda < 0.5 && P.aire < 0.3 && P.nada < 0.3 && !(P.sienta > 0.3) && !g && !this.porte) { /* (Fase 134) Herido y parado: encorvado, con la mano en la herida y respirando fuerte. */ const ja = Math.sin(this.t * 4.2); p = { ...p, tronco: (p.tronco || 0) - 13 - 2.5 * ja, cabezaY: (p.cabezaY || 0) + 1 + 0.35 * ja, brazoI: 32, codoI: 106, juntaI: 17, brazoD: -4 + 2 * ja, codoD: 14, torsion: (p.torsion || 0) + 4, muslo: (p.muslo || 0) + 5, rodilla: (p.rodilla || 0) + 9, ladeo: (p.ladeo || 0) + 3 }; }
    if (this.porte && !(g && !g.fin && g.w > 0.4)) { const Q = this.porte.q; if (Q) for (const k in Q) { /* (Fase 135) brazos que van llegando a su postura */ const b = p[k] ?? p[DE_CUAL[k]] ?? 0; p[k] = b + (Q[k].v - b) * Q[k].w; } else Object.assign(p, this.porte.p); } if (this.brazos) Object.assign(p, this.brazos); if (this.monta && di) { /* (Fase 134) montado en la moto: su postura sale de la moto (moto.js) */ p = { ...this.monta.p, respira: re * 0.5 }; ga = 0; } this.pose = p;
    // La cabeza: mira hacia donde se le pide (o se distrae tantito), con su propio tiempo.
    const C = this.cab; let og = 0, oi = 0; if (this.ojos) { const dx = this.ojos[0] - this.pos.x, dz = this.ojos[2] - this.pos.z, d = Math.hypot(dx, dz); const a = giroCorto(this.rumbo, Math.atan2(dx, dz)); if (Math.abs(a) < 2.1) { og = lim(a, -1.05, 1.05); oi = lim(Math.atan2(this.ojos[1] - this.pos.y - 1.35, d), -0.5, 0.6); } } else if (vel < 0.2) { og = 0.35 * Math.sin(this.t * 0.31) * Math.sin(this.t * 0.17 + 1) ; oi = 0.06 * Math.sin(this.t * 0.4); }
    C.g = hacia(C.g, og, 6, dt); C.i = hacia(C.i, oi, 6, dt); this._huesos(p, baja, ga, e);
    // La carita: la del momento, la del gesto o la suya; y parpadea.
    this._parp -= dt; if (this._parp < -0.13) this._parp = 1.8 + Math.random() * 3.6; let k = this._cara?.k || (g && !g.fin && g.cara) || this.humor || "normal"; if (this._cara && (this._cara.t -= dt) <= 0) this._cara = null; if (this.habla > 0) { this.habla -= dt; if (Math.sin(this.t * 19) > 0) k = "come"; } else if (this._parp < 0 && (k === "normal" || k === "sonriente")) k = this._parp < -0.03 && this._parp > -0.1 ? "dormido" : "medio"; this.un.uCara.value = this.h.ranuras[k] ?? this.h.ranuras.normal ?? 7;
    this._dibuja(dt, p, k, e, m, ga); this.g.position.copy(this.pos); this.g.scale.setScalar(TAMANO.v * this.esc); if (TAMANO.q) { const q = TAMANO.q, g = this.g.position; g.x = Math.round(g.x / q) * q; g.y = Math.round((g.y - g.z * TAMANO.k) / q) * q + g.z * TAMANO.k; } this.g.rotation.set(P.nada * 0.95, TAMANO.q || TAMANO.v > 1 ? deFrente(this.rumbo) : this.rumbo, 0, "YXZ");
  }
  /** (Fase 133) Por los suelos: la física dice la pose, cuánto va girado y a qué altura trae la cadera (this.rag: { p, an, alto, dir, cara }). */
  _trapo(dt) {
    const r = this.rag; this.t += dt; if (!this.dib) { this.dib = new Dibujado(this.M, this.un, { tono: this.tono, sombra: this._sombra }); this.dib.mar = this.mar; this.g.add(this.dib.m); } if (!this.tir) { this.tir = new Tirado(this.un, { sombra: this._sombra }); this.tir.mar = this.mar; this.g.add(this.tir.m); this.tir.m.visible = false; } this._di = null; const q = TAMANO.q, g = this.g.position; g.copy(this.pos); g.x = Math.round(g.x / q) * q; g.y = Math.round((g.y - g.z * TAMANO.k) / q) * q + g.z * TAMANO.k; this.g.scale.setScalar(TAMANO.v * this.esc); this.g.rotation.set(0, 0, 0); if (!this.g.visible) return;
    if ((this._td -= dt) <= 0 || !this.tir.m.visible) { const c = this.dib.perfil(r.p, r.cara || "sorpresa", r.dir); if (c) { this._cT = c; this._td = 0.05; } } if (this._cT) { this.tir.pon(this._cT, r.an, r.alto, this.esc); this.tir.m.visible = true; this.dib.m.visible = this.m.visible = false; }
  }
  /** (Fase 135) Arma el cuerpo de bulto si hace falta: el tuyo en el acto; los demás, de uno en uno para que no se trabe. */
  _bulto() { if (!this.h.lleno) { if (!this.fino && performance.now() - LLENA.t < 20) return false; llena(this.h); LLENA.t = performance.now(); } this.m.geometry = this.h.geo; this.un.uDib.value = this.h.tx; return true; }
  /** (Fase 132) Con la cámara de siempre, el mismo dibujo del jardín en la pose de ahorita (a unos 14 cuadros por segundo). */
  _dibuja(dt, p, cara, e, m, alza) {
    const si = TAMANO.q > 0; if (!si && !(this.h.lleno && this.m.geometry === this.h.geo) && !this._bulto()) { this.m.visible = false; if (this.dib) this.dib.m.visible = false; this._di = null; return; } if (si !== this._di) { this._di = si; if (si && !this.dib) { this.dib = new Dibujado(this.M, this.un, { tono: this.tono, sombra: this._sombra }); this.dib.mar = this.mar; this.g.add(this.dib.m); } if (this.dib) this.dib.m.visible = si; this.m.visible = !si; this._td = 0; } if (!si || !this.g.visible) return;
    const P = this.peso; if (!this.fino && P.anda > 0.5 && P.sienta < 0.5 && P.aire < 0.5 && P.nada < 0.5 && !this.gest && !this.brazos) { /* (Fase 134) Los vecinos andando: el cuadro que toca, siempre. */ if (this.dib.anda(m, (Math.round((this.fase * m.N) / 2) * 2) % m.N, { cara: this.habla > 0 ? cara : this.humor || "normal", rumbo: this.rumbo, porte: e.antorcha ? MANOS.antorcha : e.carga ? MANOS.carga : this.porte, esc: this.esc, cm: CM })) { this._td = 0; return; } }
    const MO = this.monta; if (!!MO !== !!this.dib.hondo) { const o = this.dib; this.dib = this._dO || new Dibujado(this.M, this.un, { tono: this.tono, sombra: this._sombra, hondo: !!MO }); this.dib.mar = this.mar; if (!this._dO) this.g.add(this.dib.m); this._dO = o; o.m.visible = false; this.dib.m.visible = true; this.dib.dir = o.dir; this._td = 0; }
    if ((this._td -= dt) > 0) return; if (MO) { const ok = this.dib.pon({ ...p, cabezaGiro: (p.cabezaGiro || 0) - (Math.abs(this.cab.g) > 0.3 ? (this.cab.g * 180) / Math.PI : 0) }, { cara, rumbo: this.rumbo, sienta: MO.alto, alza: 0, esc: this.esc, fino: true, primero: this.fino }); this._td = ok ? 0.04 : 0; return; }
    const an = P.anda > 0.5 && P.sienta < 0.5 && P.aire < 0.5 && P.nada < 0.5, c = an ? m.cuadros[Math.round(this.fase * m.N) % m.N] : null, giro = (p.cabezaGiro || 0) - (this.cab.g * 180) / Math.PI;
    const ok = this.dib.pon({ ...p, cabezaGiro: Math.abs(giro) < 9 ? 0 : giro, ...(an && c.pelo ? { peloX: Math.round(-Math.sin(this.rumbo) * c.pelo) } : {}) }, { cara, rumbo: this.rumbo, anda: an, suelo: c ? (c.suelo / CM) * 2 : null, sienta: P.sienta > 0.5 ? (e.sienta === true ? 0.45 : e.sienta || 0.45) : null, aire: P.aire > 0.5 || P.nada > 0.5, alza, esc: this.esc, fino: this.fino, primero: this.fino }); this._td = ok ? (this.fino ? (an ? 0.045 : 0.068) : 0.11) : 0;
  }
  _huesos(p, baja, alza, e) {
    const M = this.M, H = esqueleto(M, huesosEn(M, p)), T = H[1], C = this.cab, ny = this.h.men + 0.6, nz = M.zc; let dy = 0;
    // Los pies siempre en el piso: se baja el cuerpo lo que haga falta (caminando ya lo dice la marcha).
    if (this.peso.sienta > 0.5) { const hy = H[0][1] * 12.5 + H[0][4] * M.cadera + H[0][7] * M.zc + H[0][10]; dy = M.pie - hy - ((e.sienta === true ? 0.45 : e.sienta || 0.45) / (CM * TAMANO.v)) - 1.2; dy = Math.max(dy, 0) ; } else if (this.peso.nada > 0.5) dy = 0; else if (this.peso.aire > 0.6) dy = 0; else { let b = -1e9; for (const k of [8, 11]) for (const z of [M.zc - 1.6, M.zc + 1]) { const y = H[k][1] * (k === 8 ? 10.5 : 14.5) + H[k][4] * M.pie + H[k][7] * z + H[k][10]; b = Math.max(b, y); } dy = M.pie - b; }
    dy -= alza; for (let i = 0; i < 12; i++) { const m = H[i]; for (let r = 0; r < 3; r++) this.uH[i * 3 + r].set(m[r], m[3 + r], m[6 + r], m[9 + r] + (r === 1 ? dy : 0)); }
    const cy = Math.cos(-C.g + ((p.cabezaGiro || 0) * Math.PI) / 180), sy = Math.sin(-C.g + ((p.cabezaGiro || 0) * Math.PI) / 180), ci = Math.cos(C.i), si = Math.sin(C.i), la = 0.03 * Math.sin(this.t * 0.5), cl = Math.cos(la), sl = Math.sin(la);
    // Cabeza = torso · (cuello + giro). Matriz de giro R (columna por columna): primero inclina, luego voltea y ladea.
    const R = [cy * cl, sl, sy * cl, -sl * ci + sy * si * 0, ci * cl, -si, -sy * ci, si, cy * ci], ox = 12.5 + (p.cabezaX || 0), oy = ny + (p.cabezaY || 0); const tr = [ox - (R[0] * 12.5 + R[3] * ny + R[6] * nz), oy - (R[1] * 12.5 + R[4] * ny + R[7] * nz), nz - (R[2] * 12.5 + R[5] * ny + R[8] * nz)];
    for (let r = 0; r < 3; r++) { const a = T[r], b = T[3 + r], c = T[6 + r]; this.uH[36 + r].set(a * R[0] + b * R[1] + c * R[2], a * R[3] + b * R[4] + c * R[5], a * R[6] + b * R[7] + c * R[8], a * tr[0] + b * tr[1] + c * tr[2] + T[9 + r] + (r === 1 ? dy : 0)); }
    this.un.uTela.value.set(p.faldaX || 0, p.faldaZ || 0, p.faldaV || 0, M.pie);
  }
  /** Dónde quedó un punto del cuerpo (en el mundo). hueso: 3 = mano izquierda, 5 = mano derecha, 12 = cabeza. */
  punto(hueso, r = new THREE.Vector3()) {
    if (this._di && hueso !== 12 && this.dib.mano) { const q = this.dib.mano, a = hueso === 5 ? q.D : q.I; if (a) return r.set(this.pos.x + a[0], this.pos.y + a[1], this.pos.z + (q.atras ? -0.1 : 0.1)); }
    const M = this.M, i = hueso * 3, q = hueso === 12 ? [12.5, this.h.men - 14, M.zc] : [hueso === 5 ? M.hxD : M.hxI, M.codo + M.ante, M.zc], a = this.uH, d = (v) => v.x * q[0] + v.y * q[1] + v.z * q[2] + v.w; r.set((d(a[i]) - 12.5) * CM, (M.pie - d(a[i + 1])) * CM, -(d(a[i + 2]) - M.zc) * CM); return r.multiplyScalar(TAMANO.v * this.esc).applyAxisAngle(ARR, TAMANO.v > 1 ? deFrente(this.rumbo) : this.rumbo).add(this.pos);
  }
  /** Cambiarse de ropa sin dejar de existir. */
  viste(M, ropa, extra) { this.M = M; this.dib?.viste(M); this._dO?.viste(M); if (ropa) M._pelo = ropa.pelo; this.h = hecho(M); this.m.geometry = this.h.geo; this.un.uDib.value = this.h.tx; this._di = null; const g = this.h.g; this.un.uTela2.value.set(g.falda ? g.hy - 0.4 : g.hy - 3, g.bajo, g.falda ? 1 : 0.3, M.zc); this.marchas = {}; if (extra) carasExtra(M, ropa).then(() => this.h.caras()).catch(() => {}); }
  /** (Fase 135) Le sale sangre en la ropa. donde: cabeza, pecho, panza, brazo o pierna · r: qué tanto. */
  mancha(donde, r = 2.2) { const M = (this.mar ||= { v: 0, fla: 0, L: [] }), y = { cabeza: 31, pecho: 15, panza: 7, brazo: 12, pierna: -9 }[donde] ?? 12, x = donde === "brazo" ? 7 : donde === "cabeza" ? 5 : 1; if (M.L.length > 7) M.L.shift(); M.L.push({ x: x + Math.round(Math.random() * 6 - 3), y: y + Math.round(Math.random() * 6 - 3), r, s: (Math.random() * 8) | 0 }); M.v++; this._mar(); }
  /** El destello del golpe (1 blanco, 2 rojizo; 0 lo apaga). */
  destella(k = 1) { const M = (this.mar ||= { v: 0, fla: 0, L: [] }); if (M.fla === k) return; M.fla = k; this._mar(); }
  limpia() { const M = this.mar; if (!M || !(M.L.length || M.fla)) return; M.L.length = 0; M.fla = 0; M.v++; this._mar(); }
  _mar() { for (const q of [this.dib, this._dO, this.tir]) if (q) { q.mar = this.mar; q.otra(); } }
  ver(v) { this.g.visible = v; }
  quitar() { this.escena.remove(this.g); this.mat.dispose(); this.mat.sombra?.dispose(); this.dib?.soltar(); this._dO?.soltar(); this.tir?.soltar(); }
}
const ARR = new THREE.Vector3(0, 1, 0), DE_CUAL = { brazoD: "brazo", brazoI: "brazo", codoD: "codo", codoI: "codo", juntaD: "junta", juntaI: "junta" };
/** Como en el jardín: de lado se ve de tres cuartos (a 68°), para que siempre se le vea la carita. */
const deFrente = (r) => { const a = giroCorto(0, r), q = Math.abs(a), m = Math.PI / 2; return Math.sign(a) * (q < m ? q * 0.756 : 0.756 * m + (q - m) * 1.244); };
