/**
 * (Fase 132) LOS MONITOS DEL JARDÍN, EN EL MUNDO: con la cámara de siempre no se usa la versión de bulto, sino los mismísimos dibujos de
 * la casita (el mismo pincel, las mismas ocho direcciones, su pelo, su contorno y sus caritas), cuadrito por cuadrito. Cada cuadro se
 * pinta una vez y se guarda; por cuadro de pantalla se pinta uno nuevo a lo más (los demás siguen con el que tenían), como en el jardín.
 */
import { THREE, tela, malla } from "./base.js";
import { pintar, CEL, huesosEn } from "../monito3d.js";
import { resolver } from "../utiles3d.js";
import { YAW, GIRO_CENTRO } from "../animador.js";
import { TEXEL } from "./siempre.js";

const CP = CEL / 2, LW = 96, LH = 132, PX = 48, PY = 114, ANILLO = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"], GUARDA = new WeakMap(), TOPE = 420;
/**
 * Lo que se pinta de nuevo en este cuadro (tu monito va primero). (Fase 134) Ya no es siempre uno: según lo que de veras tarda este aparato en
 * pintar, caben de uno a tres; y el que va caminando tiene preferencia sobre el que está parado (si no, parecía que se arrastraba).
 */
export const PINCEL = { n: 0, max: 1, ms: 5, usa: 0, faltan: 0, antes: 0, abre() { this.n = 0; this.usa = 0; this.antes = this.faltan; this.faltan = 0; this.max = this.ms < 1.7 ? 3 : this.ms < 3.2 ? 2 : 1; } };
/* (Fase 134) Las gorras y gorritos, del color de cada quien (se dibujan rosas). */
const tine = (cv, T) => { const g = cv.getContext("2d", { willReadFrequently: true }); if (!g || !cv.width || !cv.height) return; const im = g.getImageData(0, 0, cv.width, cv.height), D = im.data, W = cv.width; let hay = false, x0 = 999, x1 = -1, y0 = 999, y1 = -1; for (let i = 0; i < D.length; i += 4) { const r = D[i], v = D[i + 1], b = D[i + 2]; if (D[i + 3] < 9 || r < 150 || r - v < 88 || b - v < 24) continue; const l = (r * 0.5 + v * 0.2 + b * 0.3) / 190; for (let k = 0; k < 3; k++) D[i + k] = Math.min(255, T[k] * l); hay = true; const p = i >> 2, x = p % W, y = (p / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (hay) g.putImageData(im, 0, 0); return hay ? [x0, y0, x1, y1] : null; };
/** (Fase 135) Lo que hace uniforme a un uniforme: cinturón con hebilla y funda, placa, radio en el hombro, letras en la espalda y escudo en la gorra. */
const PECHO = { S: 4, SE: 6, SW: 0, W: -3 }, RADIO = { S: -6, SE: -3, E: 0, SW: -7, N: 5, NE: 3, NW: 6 }, MEDIO = { S: 0, SE: 3, E: 5, NE: 3, N: 0, NW: -3, W: -5, SW: -3 }, LETRAS = ["111011101001", "101010101001", "111010101001", "100010101001", "100011101111"];
const uniforme = (im, dir, go) => {
  const cv = im.cv, g = cv.getContext("2d"), W = cv.width, H = cv.height, hx = Math.round(-im.x / CP), hy = Math.round(-im.y / CP), I = g.getImageData(0, 0, W, H), D = I.data, tela_ = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const i = (y * W + x) * 4; return D[i + 3] > 9 && D[i + 2] > D[i] + 14 && D[i + 2] > D[i + 1] + 8; }, pon = (x, y, c, ya) => { if (!ya && !tela_(x, y)) return; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; if (!D[i + 3]) return; D[i] = c >> 16; D[i + 1] = (c >> 8) & 255; D[i + 2] = c & 255; }, me = MEDIO[dir] ?? 0;

  for (let x = hx - 9; x <= hx + 9; x++) { pon(x, hy - 4, 0x2b2230); pon(x, hy - 3, 0x17131b); } if (!/N/.test(dir)) { pon(hx + me, hy - 4, 0xe6bd5a, D[((hy - 4) * W + hx + me) * 4 + 2] < 60); pon(hx + me + 1, hy - 4, 0xb0842f, D[((hy - 4) * W + hx + me + 1) * 4 + 2] < 60); } for (const s of [-5, 6]) { pon(hx + me + s, hy - 2, 0x17131b); pon(hx + me + s + 1, hy - 2, 0x17131b); pon(hx + me + s, hy - 1, 0x2b2230); }
  const p = PECHO[dir]; if (p != null) { const x = hx + p, y = hy - 16; if (tela_(x, y) && tela_(x + 1, y + 1)) { pon(x, y, 0xffe9a0); pon(x + 1, y, 0xe6bd5a); pon(x, y + 1, 0xe6bd5a); pon(x + 1, y + 1, 0xb0842f); } } const r = RADIO[dir]; if (r != null) { const x = hx + r, y = hy - 20; if (tela_(x, y + 1)) { pon(x, y, 0x17131b); pon(x + 1, y, 0x17131b); pon(x, y + 1, 0x3a3644); pon(x + 1, y + 1, 0x17131b); pon(x, y + 2, 0x17131b); pon(x + 1, y + 2, 0xd0483c); } }
  if (dir === "N" || dir === "NE" || dir === "NW") LETRAS.forEach((f, j) => { for (let i = 0; i < 12; i++) if (f[i] === "1") pon(hx + me - 6 + i, hy - 17 + j, 0xe8dfc8); });
  if (go) for (let y = Math.max(0, go[1] - 3); y <= Math.min(H - 1, go[3] + 3); y++) for (let x = Math.max(0, go[0] - 3); x <= Math.min(W - 1, go[2] + 3); x++) { const i = (y * W + x) * 4; if (D[i + 3] && D[i] - D[i + 1] > 42 && D[i + 2] - D[i + 1] > 8) { D[i] = 20; D[i + 1] = 20; D[i + 2] = 34; } } if (go && !/N/.test(dir)) { const x = Math.round((go[0] + go[2]) / 2) + Math.round(me * 0.9), y = Math.round(go[1] + (go[3] - go[1]) * 0.55); pon(x, y - 1, 0xffe9a0, 1); pon(x - 1, y, 0xe6bd5a, 1); pon(x, y, 0xfff3c8, 1); pon(x + 1, y, 0xe6bd5a, 1); pon(x, y + 1, 0xb0842f, 1); } g.putImageData(I, 0, 0);
};
const pinta = (M, q, dir, cara, hondo) => { const t = performance.now(), im = pintar(M, resolver(M, q, huesosEn), { clave: "mu", g: 0, yaw: YAW[dir], ancla: [0, 0, 0], ancla3d: "cadera", cel: CEL, cara, sinUrl: true, efimero: true, manos: true, pies: true, hondo }); const go = M._tinte && im.cv ? tine(im.cv, M._tinte) : null; if (M._uni && im.cv?.width) uniforme(im, dir, go); const ya = performance.now() - t; PINCEL.n++; PINCEL.ms += (Math.min(20, ya) - PINCEL.ms) * 0.08; if ((PINCEL.usa += ya) > 4) PINCEL.n = Math.max(PINCEL.n, PINCEL.max); /* (Fase 135) ya gastó su ratito de este cuadro */ return im; };
/** (Fase 134) Los cuadros de la marcha de cada quien, aparte y completos: M → "dirección|marcha|manos|cara" → [cuadro 0, 2, 4…]. */
const PASOS = new WeakMap();
/** Lo que no son grados: de a cuánto cambia. */
const DE_A = { cabezaX: 0.5, cabezaY: 0.5, peloX: 1, ladoX: 0.5, respira: 1, faldaX: 0.5, faldaZ: 0.5, faldaV: 0.25, melena: 1, hunde: 0.2, cabezaGiro: 15, uX: 0.1, uY: 0.1, uZ: 0.1, tX: 0.1, tY: 0.1, tZ: 0.1, agD: 0.05, agI: 0.05, mDX: 0.1, mDY: 0.1, mDZ: 0.1, mIX: 0.1, mIY: 0.1, mIZ: 0.1 };
const pareja = (p, paso) => { const r = {}; for (const k of Object.keys(p).sort()) { const v = p[k]; if (typeof v !== "number") { if (v != null) r[k] = v; continue; } const d = DE_A[k] ?? paso, q = Math.round(v / d) * d; if (q) r[k] = +q.toFixed(3); } return r; };
let geo = null;
const TONOS = { sombra: "c=vec3(.0025,.003,.005)+.004*uAmbA;", luz: "{ float ho=.62+.38*sin(vP.y*9.-uT*1.3)*texture2D(uRuido,vec2(vP.x+vP.z,vP.y)*.35-uT*.03).r; c=(alb*.35+vec3(.30,.40,.62))*.62*ho*(.35+.9*uNoche); }" };

/** (Fase 134) Lo hondo de cada cuadrito, como imagen (128 = a la altura de la cadera, 2.5 por cuadrito). */
const fondo = (im) => { const c = document.createElement("canvas"), W = (c.width = im.cv.width), H = (c.height = im.cv.height), D = new ImageData(W, H); for (let k = 0; k < W * H; k++) { const v = im.hz[k]; D.data[k * 4] = Math.max(1, Math.min(255, 128 + (v / CP) * 2.5)); D.data[k * 4 + 3] = 255; } c.getContext("2d").putImageData(D, 0, 0); return c; };
const cuadro = (im) => ({ hz: im.hz && fondo(im), cv: im.cv, x: Math.round(im.x / CP), y: im.y / CP, pie: Math.max(im.pieI?.[2] ?? -1e9, im.pieD?.[2] ?? -1e9) / CP, D: im.manoD, I: im.manoI });
/* (Fase 135) LAS HERIDAS EN LA ROPA. mar: { v, fla, L: [{ x, y, r, s }] }, en cuadritos desde la cadera (x para donde mira, y para arriba). */
const mancha = (g, mar, cx, cy, mira, an, W, H) => {
  const c = Math.cos(an), s = Math.sin(an); if (mar.L.length) { const im = g.getImageData(0, 0, W, H), D = im.data, pon = (x, y, k) => { const px = Math.round(cx + x * c - y * s), py = Math.round(cy + x * s + y * c); if (px < 0 || py < 0 || px >= W || py >= H) return; const i = (py * W + px) * 4; if (D[i + 3] < 128 || D[i] + D[i + 1] + D[i + 2] < 96) return; /* (ni afuera ni sobre el contorno) */ const l = Math.min(1.15, 0.5 + (D[i] + D[i + 1] + D[i + 2]) / 760); D[i] = k ? 196 * l : 138 * l; D[i + 1] = k ? 26 * l : 12 * l; D[i + 2] = k ? 38 * l : 26 * l; };
    for (const q of mar.L) { const r = q.r; for (let y = -Math.ceil(r); y <= Math.ceil(r) + (r > 1.6 ? 3 : 1); y++) for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) { const d = Math.hypot(x, y * (y > 0 ? 0.62 : 1)), n = ((x * 7 + y * 13 + q.s * 5) & 7) / 7; if (d <= r * (0.72 + 0.36 * n) && !(y > r && (x + q.s) & 1)) pon(q.x * mira + x, -q.y + y, d < r * 0.5); } } g.putImageData(im, 0, 0); }
  if (mar.fla) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = mar.fla === 2 ? "rgba(255,96,84,.46)" : "rgba(255,246,226,.5)"; g.fillRect(0, 0, W, H); g.restore(); }
}, MIRA = { S: 0.5, SE: 0.8, E: 1, NE: 0.8, N: -0.5, NW: -0.8, W: -1, SW: -0.8 };
export class Dibujado {
  constructor(M, un, { tono = "", sombra = true, hondo = false } = {}) {
    this.hondo = hondo; this.M = M; this.dir = "S"; this.k = ""; this.c = null; const cv = (this.cv = document.createElement("canvas")); cv.width = LW; cv.height = LH; this.g = cv.getContext("2d"); const t = (this.tx = new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    if (!geo) { geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); geo.setIndex([0, 1, 2, 2, 1, 3]); }
    this.un = { uDibu: { value: t }, uTam: { value: TEXEL.q }, uOsc: un.uOsc };
    // (Fase 134) Montado en la moto: cada cuadrito a su hondura de verdad (los pies y las manos, adelante o atrás del tanque según toque).
    if (hondo) { const c2 = (this.cz = document.createElement("canvas")); c2.width = LW; c2.height = LH; this.gz = c2.getContext("2d"); const q = (this.tz = new THREE.CanvasTexture(c2)); q.colorSpace = THREE.NoColorSpace; q.magFilter = q.minFilter = THREE.NearestFilter; q.generateMipmaps = false; this.un.uHz = { value: q }; }
    this.mat = tela({ nombre: "dibujado" + tono + (hondo ? "z" : ""), defs: hondo ? { HONDO: 1 } : {}, doble: true, hoja: true, sinFilo: true, hoyo: 0, uniforms: this.un, vpre: "uniform float uTam;",
      // (De pie sobre sus suelas; lo que el dibujo baja de la raya del piso —el pie de adelante— se acerca lo justo para que el piso no se lo coma.)
      vmun: `{ vec2 q=vec2(position.x*${LW}.,position.y*${LH}.-${LH - PY}.)*uTam;
#ifdef SOMBRA
 vec2 f=normalize(uSolD.xz+.0001); w=vec4(O+vec3(f.y,0.,-f.x)*q.x+vec3(0.,q.y,0.),1.);
#else
 w=vec4(O+vec3(q,0.)+uFijo.xyz*
#ifdef HONDO
 .02
#else
 (.06+max(0.,-q.y)/uFijo.y*1.1)
#endif
 ,1.);
#endif
 N=normalize(vec3(0.,.6,.45)+uSolD*.45); }`,
      fpre: "uniform sampler2D uDibu; uniform float uOsc;" + (hondo ? " uniform sampler2D uHz; uniform float uTam;" : ""), falb: "vec4 di=texture2D(uDibu,vUv); if(di.a<.5) discard; alb=di.rgb; ao=1.; dentro=uOsc; copa*=.55;", fpreS: "uniform sampler2D uDibu;", fsom: "if(texture2D(uDibu,vUv).a<.5) discard;", ffin: (TONOS[tono] || "") + (hondo ? "gl_FragDepth=gl_FragCoord.z-(texture2D(uHz,vUv).r*255.-128.)/2.5*uTam/uFijo.z/580.;" : "") });
    this.m = malla(geo, this.mat, { sombra }); this.m.frustumCulled = false; this.m.renderOrder = 3;
  }
  viste(M) { this.M = M; this.k = ""; this.c = null; }
  /** De ocho lados (y no brinca entre dos cuando va justo a la mitad). */
  _dir(rumbo) { const a = (((rumbo * 180) / Math.PI) % 360 + 360) % 360, i = ANILLO.indexOf(this.dir) * 45; let d = Math.abs(a - i); if (d > 180) d = 360 - d; if (d > 28) this.dir = ANILLO[Math.round(a / 45) % 8]; return this.dir; }
  /**
   * El cuadro que toca. p: pose; o: { cara, rumbo, anda, suelo (lo que dice el paso), sienta (alto del asiento en metros), aire, alza, esc, fino, primero }
   * Devuelve false si todavía no le tocó pintarse (se queda con el de antes).
   */
  pon(p, o) {
    const M = this.M, antes = this.dir, dir = this._dir(o.rumbo); let q = p; if (o.anda) { const g = GIRO_CENTRO[dir] || 0; if (g) q = { ...p, pelvis: (p.pelvis || 0) + g, torsion: (p.torsion || 0) + Math.round(g * 0.3) }; } q = pareja(q, o.fino ? 3 : 5);
    const k = (this.hondo ? "z" : "") + dir + "|" + o.cara + "|" + JSON.stringify(q); let G = GUARDA.get(M); if (!G) GUARDA.set(M, (G = new Map())); let c = G.get(k);
    if (!c) {
      if (!o.primero && PINCEL.antes && this.c && (this.pasa = (this.pasa || 0) + 1) < 14) { this.dir = antes; return false; }
      if (PINCEL.n >= PINCEL.max && this.c && !(o.primero && dir !== antes)) { this.dir = antes; return false; } this.pasa = 0; c = cuadro(pinta(M, q, dir, o.cara, this.hondo)); G.set(k, c); if (G.size > (o.fino ? TOPE : TOPE / 3)) G.delete(G.keys().next().value);
    } else { G.delete(k); G.set(k, c); }
    return this._pega(c, k, o);
  }
  /**
   * (Fase 134) LA MARCHA, sin patinar: m = el ciclo (cicloMarcha), i = el cuadro que toca según lo que de veras avanzó. Cada cuadro se pinta una sola
   * vez por dirección; si todavía no está, se usa el más cercano del mismo ciclo (nunca se queda congelado) y se van pintando los que faltan.
   */
  anda(m, i, o) {
    const M = this.M, dir = this._dir(o.rumbo); let W = PASOS.get(M); if (!W) PASOS.set(M, (W = new Map())); const k = dir + "|" + m.id + "|" + (o.porte?.k || "") + "|" + o.cara; let L = W.get(k); if (!L) { W.set(k, (L = { n: 0, c: new Array(m.N) })); if (W.size > 30) W.delete(W.keys().next().value); }
    const haz = (j) => { const q0 = m.cuadros[j].p, g = GIRO_CENTRO[dir] || 0, q = { ...q0, ...(o.porte?.p || {}), ...(g ? { pelvis: (q0.pelvis || 0) + g, torsion: (q0.torsion || 0) + Math.round(g * 0.3) } : {}) }; L.c[j] = cuadro(pinta(M, pareja(q, 4), dir, o.cara)); L.n++; };
    if (!L.c[i]) { if (PINCEL.n < PINCEL.max) haz(i); else PINCEL.faltan++; } else if (L.n < m.N / 2 && PINCEL.n < PINCEL.max) for (let d = 2; d < m.N; d += 2) { const j = (i + d) % m.N; if (!L.c[j]) { haz(j); break; } } else if (L.n < m.N / 2) PINCEL.faltan++;
    let j = i; if (!L.c[i]) { if (!L.n) return false; for (let d = 2; d <= m.N / 2; d += 2) { if (L.c[(i - d + m.N) % m.N]) { j = (i - d + m.N) % m.N; break; } if (L.c[(i + d) % m.N]) { j = (i + d) % m.N; break; } } }
    return this._pega(L.c[j], k + "|" + j, { suelo: (m.cuadros[j].suelo / o.cm) * 2, alza: 0, esc: o.esc });
  }
  /** Pone el cuadro en su lugar. */
  _pega(c, k, o) {
    const dir = this.dir, M = this.M; // ¿En qué renglón queda la cadera? (Sentado: a la altura del asiento; en el aire: donde va; si no, lo que haga falta para que las suelas toquen el piso.)
    const t = TEXEL.q * o.esc, hip = Math.round(o.sienta != null ? PY - o.sienta / t - 2.4 : PY - (o.aire ? (M.pie - M.cadera) * 2 : o.suelo != null ? o.suelo : c.pie)) - Math.round((o.alza || 0) * 2), x = PX + c.x, y = hip + Math.round(c.y); this.un.uTam.value = t; this.hip = hip;
    this.mano = { D: c.D && [(c.D[0] / CP) * t, (PY - hip - c.D[1] / CP) * t], I: c.I && [(c.I[0] / CP) * t, (PY - hip - c.I[1] / CP) * t], atras: /N/.test(dir) }; const mar = this.mar; this.u = [c, k, o]; const id = k + "|" + y + (mar ? "|" + mar.v + mar.fla : ""); if (id === this.k) return true; this.k = id; this.c = c; this.g.clearRect(0, 0, LW, LH); this.g.drawImage(c.cv, x, y); if (mar && (mar.fla || mar.L.length)) mancha(this.g, mar, PX, hip, MIRA[dir] ?? 1, 0, LW, LH); this.tx.needsUpdate = true; if (this.hondo && c.hz) { this.gz.clearRect(0, 0, LW, LH); this.gz.drawImage(c.hz, x, y); this.tz.needsUpdate = true; } return true;
  }
  /** El mismo cuadro otra vez (porque le salió una mancha o destella). */
  otra() { if (this.u && this.m.visible) this._pega(...this.u); }
  /** (Fase 133) Su dibujo de perfil (para cuando anda por los suelos): el cuadro ya pintado, o null si hay que esperar turno. */
  perfil(p, cara, dir) { const M = this.M, q = pareja(p, 8), k = "R" + dir + "|" + cara + "|" + JSON.stringify(q); let G = GUARDA.get(M); if (!G) GUARDA.set(M, (G = new Map())); let c = G.get(k); if (!c) { if (PINCEL.n >= PINCEL.max + 1) return null; const im = pinta(M, q, dir, cara); c = { cv: im.cv, x: Math.round(im.x / CP), y: Math.round(im.y / CP), k }; G.set(k, c); if (G.size > TOPE) G.delete(G.keys().next().value); } return c; }
  soltar() { this.tx.dispose(); this.tz?.dispose(); this.mat.dispose(); this.mat.sombra?.dispose(); }
}

/**
 * (Fase 133) EL MONITO TIRADO: el mismo dibujo de perfil, girado alrededor de la cadera (de a 11°, sin suavizar) — para las caídas con
 * física. La cadera va donde diga la física; lo demás cuelga de ahí.
 */
const LT = 148, CT = LT / 2;
export class Tirado {
  constructor(un, { sombra = true } = {}) {
    const cv = (this.cv = document.createElement("canvas")); cv.width = cv.height = LT; this.g = cv.getContext("2d"); this.g.imageSmoothingEnabled = false; const t = (this.tx = new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; this.un = { uDibu: { value: t }, uTam: { value: TEXEL.q }, uAlto: { value: 0 }, uOsc: un.uOsc }; this.k = "";
    this.mat = tela({ nombre: "tirado", doble: true, hoja: true, sinFilo: true, hoyo: 0, uniforms: this.un, vpre: "uniform float uTam, uAlto;",
      vmun: `{ vec2 q=vec2(position.x*${LT}.,position.y*${LT}.-${CT}.)*uTam; q.y+=uAlto;
#ifdef SOMBRA
 vec2 f=normalize(uSolD.xz+.0001); w=vec4(O+vec3(f.y,0.,-f.x)*q.x+vec3(0.,q.y,0.),1.);
#else
 w=vec4(O+vec3(q,0.)+uFijo.xyz*(.12+max(0.,-q.y)/uFijo.y*1.1),1.);
#endif
 N=normalize(vec3(0.,.6,.45)+uSolD*.45); }`,
      fpre: "uniform sampler2D uDibu; uniform float uOsc;", falb: "vec4 di=texture2D(uDibu,vUv); if(di.a<.5) discard; alb=di.rgb; ao=1.; dentro=uOsc; copa*=.55;", fpreS: "uniform sampler2D uDibu;", fsom: "if(texture2D(uDibu,vUv).a<.5) discard;" }); this.m = malla(geo, this.mat, { sombra }); this.m.frustumCulled = false; this.m.renderOrder = 3;
  }
  /** c: el cuadro (Dibujado.perfil); an: cuánto va girado (radianes, + = hacia la derecha); alto: la cadera sobre el piso (metros). */
  pon(c, an, alto, esc) { const t = (this.un.uTam.value = TEXEL.q * esc); this.un.uAlto.value = Math.round(alto / TEXEL.q) * TEXEL.q; void t; const pa = Math.PI / 16, a = Math.round(an / pa), mar = this.mar, id = c.k + "|" + a + (mar ? "|" + mar.v + mar.fla : ""); this.u = [c, an, alto, esc]; if (id === this.k) return; this.k = id; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, LT, LT); g.translate(CT, CT); g.rotate(a * pa); g.drawImage(c.cv, c.x, c.y); if (mar && (mar.fla || mar.L.length)) { g.setTransform(1, 0, 0, 1, 0, 0); mancha(g, mar, CT, CT, c.k[1] === "W" ? -1 : 1, a * pa, LT, LT); } this.tx.needsUpdate = true; }
  otra() { if (this.u && this.m.visible) this.pon(...this.u); }
  soltar() { this.tx.dispose(); this.mat.dispose(); this.mat.sombra?.dispose(); }
}
