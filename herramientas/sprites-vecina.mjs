#!/usr/bin/env node
/**
 * LOS SPRITES DE LUPITA, LA VECINA JARDINERA (Fase 108).
 *
 *   node herramientas/sprites-vecina.mjs [--hoja ruta.png]
 *
 * Genera EditorDev/assets/npc/lupita.png (el atlas: cuadros de 48 × 84, 16 por renglón) y
 * EditorDev/components/casita/vecina-datos.js (sus animaciones, como las del gatito: [se repite, [[cuadro, ms], …]]).
 * Con --hoja, además, una hoja de muestra en grande (para revisarla).
 *
 * CÓMO ESTÁ HECHA: no se rota una imagen. Lupita es un muñequito de volúmenes (esferas y elipsoides: la cabeza, el
 * sombrero de paja con su moño y su flor, la trenza, la blusa, el peto, la falda en rebanadas, los brazos, las botas y
 * la regadera) sobre un esqueleto con poses clave (caderas, rodillas, hombros, codos, cabeza). Cada cuadro se PINTA
 * de nuevo pixel por pixel en cada una de las ocho direcciones: por cada pixel se ve qué volumen queda más cerca, su
 * normal, y con la luz de arriba a la derecha se elige uno de los cinco tonos de su material (paletas hechas a mano,
 * corridas de tono); se limpian los pixeles sueltos, se pone el contorno oscuro (como el del gatito) y las líneas de
 * adentro donde una parte pasa enfrente de otra, y al final la carita (ojitos con brillo, parpadeo, chapitas y
 * boquita), el tejido de la paja, los mechones, las tablitas de la falda y la bolsita del peto.
 */
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 64, H = 84, PX = 32, PY = 80, COLS = 16;

/* ── La paleta (cinco tonos por material: sombra honda, sombra, base, luz, brillo) ── */
export const PAL = {
  piel: ["#8c4c43", "#c98068", "#f2b896", "#ffd8bb", "#fff0e2"],
  pelo: ["#3a1f1c", "#5c3226", "#84482f", "#ad6a43", "#cf9160"],
  paja: ["#6b4523", "#a5732f", "#d7a64c", "#f0cc78", "#fff0b4"],
  mono: ["#76243f", "#b23e66", "#e7698f", "#ff9dbf", "#ffd3e4"],
  blusa: ["#7d6c5f", "#b6a48d", "#ebdec4", "#fff7e3", "#ffffff"],
  vestido: ["#2c4636", "#486c54", "#6b9673", "#97c196", "#cbe6c1"],
  bota: ["#2b1b17", "#4b2e24", "#734636", "#986450", "#bd8a6b"],
  regadera: ["#1d4650", "#2d707c", "#4ba3a5", "#84cfc6", "#d1f4ea"],
  agua: ["#3d7fb8", "#5fa8e0", "#9fd6ff", "#d4efff", "#ffffff"],
  flor: ["#7a2a52", "#c2457e", "#ff7fb2", "#ffb3d4", "#ffe3ef"],
  centro: ["#7a5410", "#c08a1e", "#ffd34d", "#ffe78f", "#fff6cf"],
};
const CONTORNO = "#2e2226", INTERIOR = "#5b3b3a", OJO = "#2a1d2b", IRIS = "#5a3b2e", BLANCO = "#ffffff", BOCA = "#8a3040", LENGUA = "#e2607e", CHAPAS = "#ff9db0";

/* ── Matemáticas ── */
const rad = (d) => (d * Math.PI) / 180;
const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mx = (M, v) => [M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2], M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2], M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2]];
const mm = (A, B) => A.map((f) => [0, 1, 2].map((j) => f[0] * B[0][j] + f[1] * B[1][j] + f[2] * B[2][j]));
const RX = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
const RY = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
const RZ = (a) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** Adelante = hacia +z (hacia donde mira); un vector que apunta abajo, girado `a` grados hacia adelante. */
const ADEL = (a) => RX(-a);
function inversa(M) {
  const [[a, b, c], [d, e, f], [g, h, i]] = M, A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
  return [[A / det, -(b * i - c * h) / det, (b * f - c * e) / det], [B / det, (a * i - c * g) / det, -(a * f - c * d) / det], [C / det, -(a * h - b * g) / det, (a * e - b * d) / det]];
}
const tr = (M) => [[M[0][0], M[1][0], M[2][0]], [M[0][1], M[1][1], M[2][1]], [M[0][2], M[1][2], M[2][2]]];

/* ── Los volúmenes ── */
/** Un elipsoide: centro, rotación y radios (en el espacio de Lupita: x derecha, y arriba, z hacia donde mira). */
const eli = (c, R, r, mat, g, extra = {}) => ({ c, A: mm(R, [[r[0], 0, 0], [0, r[1], 0], [0, 0, r[2]]]), mat, g, ...extra });
const esf = (c, r, mat, g, extra) => eli(c, I3, [r, r, r], mat, g, extra);
/** Un tubo redondeado de a a b (esferas en fila, del radio r0 al r1). */
function tubo(a, b, r0, r1, mat, g, lista, extra) {
  const n = Math.max(2, Math.ceil(Math.hypot(...resta(b, a)) / 0.9));
  for (let i = 0; i <= n; i++) { const t = i / n; lista.push(esf(suma(a, por(resta(b, a), t)), r0 + (r1 - r0) * t, mat, g, extra)); }
}

/* ── LUPITA en una pose ──
   p: { y, agacha, inclina, cabeza: [gira, cabeceo, ladeo], bi/bd: [adelante, afuera, codo], pi/pd: [adelante, rodilla],
        trenza, falda: [x, z], respira, ojos, boca, regadera, agua, sombrero } */
function armar(p) {
  const L = [], ag = p.agacha || 0;
  const cadera = [0, 26 + (p.y || 0) - ag * 7.5, (ag * 1.5)];
  // (Lo que apunta hacia arriba —el torso, la cabeza— se inclina hacia adelante con RX(+a).)
  const Rt = RX(p.inclina || 0), T = (v) => suma(cadera, mx(Rt, v));
  const resp = p.respira || 0;
  // El torso: la blusa, el cuello, el peto con sus tirantes y la falda en rebanadas que se mecen.
  L.push(eli(T([0, 10.4, 0]), Rt, [7.1 + resp * 0.25, 6.6 + resp * 0.35, 4.9 + resp * 0.2], "blusa", "torso"));
  L.push(eli(T([0, 17.2, 0.2]), Rt, [2.4, 2.4, 2.2], "piel", "torso"));
  L.push(eli(T([0, 9.2, 3.3]), mm(Rt, RX(-6)), [5.1, 4.4, 1.7], "vestido", "torso", { peto: true }));
  for (const s of [-1, 1]) tubo(T([s * 3.7, 12.6, 3.6]), T([s * 5.2, 15.4, 0.6]), 0.95, 0.95, "vestido", "torso", L);
  const [fx, fz] = p.falda || [0, 0];
  for (let i = 0; i <= 11; i++) {
    const t = i / 11, yy = 6.4 - t * 17.5, r = 6.0 + t * t * 4.6 + t * 0.9, rz = 4.6 + t * t * 3.6 + t * 0.6;
    L.push(eli(T([fx * t * t, yy, fz * t * t]), Rt, [r, 1.35, rz], "vestido", "falda", { falda: t }));
  }
  // Las piernas (la canilla y la botita; lo de arriba va bajo la falda).
  for (const [s, k] of [[-1, "pi"], [1, "pd"]]) {
    const [ad, rod] = p[k] || [0, 0], cad = suma(cadera, [s * 3.1, -1, 0]);
    const Rm = ADEL(ad), rodilla = suma(cad, mx(Rm, [0, -10, 0])), Rc = mm(Rm, ADEL(-rod)), tobillo = suma(rodilla, mx(Rc, [0, -10.5, 0]));
    tubo(rodilla, tobillo, 1.75, 1.45, "piel", k, L);
    tubo(suma(tobillo, mx(Rc, [0, 3.6, 0])), tobillo, 2.05, 2.05, "bota", k, L);
    L.push(eli(suma(tobillo, mx(Rc, [0, -1.4, 1.6])), mm(Rc, RX(4)), [2.45, 1.85, 3.5], "bota", k, { bota: true }));
  }
  // Los brazos: la manga abombada, el brazo, el codo, el antebrazo y la mano.
  const manos = {};
  for (const [s, k] of [[-1, "bi"], [1, "bd"]]) {
    const [ad, af, codo] = p[k] || [0, 0, 0], hombro = T([s * 7.4, 13.4, 0]);
    const Rb = mm(mm(Rt, ADEL(ad)), RZ(s * af)), c = suma(hombro, mx(Rb, [0, -6.2, 0])), Ra = mm(Rb, ADEL(codo)), m = suma(c, mx(Ra, [0, -5.4, 0]));
    L.push(eli(suma(hombro, mx(Rb, [0, -1.2, 0])), Rb, [3.3, 3.3, 3.2], "blusa", k));
    tubo(suma(hombro, mx(Rb, [0, -2.6, 0])), c, 1.85, 1.65, "piel", k, L);
    tubo(c, m, 1.65, 1.4, "piel", k, L);
    L.push(eli(suma(m, mx(Ra, [0, -1.6, 0.2])), Ra, [2.05, 2.25, 1.75], "piel", k, { mano: true }));
    manos[k] = { m: suma(m, mx(Ra, [0, -1.8, 0])), R: Ra };
  }
  // La cabeza (y todo lo que va en ella gira con ella).
  const [gira, cab, lad] = p.cabeza || [0, 0, 0], Rh = mm(mm(mm(Rt, RY(gira)), RX(cab)), RZ(lad));
  const C = T([0, 30.6, 0.4]), Hd = (v) => suma(C, mx(Rh, v)), RH = (R) => mm(Rh, R);
  const cabeza = eli(C, Rh, [12.2, 11.4, 11.4], "piel", "cabeza", { cara: true });
  L.push(cabeza);
  // El pelo: la nuca, los lados (cubren las orejitas), el fleco en mechones y la trenza que cae por el hombro izquierdo.
  L.push(eli(Hd([0, 2.2, -4.2]), RH(I3), [12.9, 11.4, 10.2], "pelo", "cabeza", { pelo: true }));
  for (const s of [-1, 1]) L.push(eli(Hd([s * 10.6, -1.6, -0.6]), RH(RZ(s * -8)), [2.7, 7.6, 5.0], "pelo", "cabeza", { pelo: true }));
  for (const [x, y, rx, ry, rz] of [[-6.6, 7.4, 4.2, 2.9, 3.0], [-1.6, 8.2, 4.2, 2.6, 3.0], [3.6, 7.9, 4.4, 2.8, 3.0], [8.2, 6.4, 3.2, 3.2, 2.7], [-9.6, 5.6, 2.8, 3.4, 2.7]]) L.push(eli(Hd([x, y, 8.0]), RH(RZ(x * -1.4)), [rx, ry, rz], "pelo", "cabeza", { pelo: true, fleco: true }));
  const tz = p.trenza || 0;
  let prev = Hd([-7.6, -6.4, -4.4]);
  for (let i = 0; i < 6; i++) {
    const sig = suma(prev, mx(RZ(tz * (0.6 + i * 0.12)), [-0.6 + i * 0.25, -3.1, 1.25 + i * 0.12]));
    L.push(esf(sig, 2.25 - i * 0.12, "pelo", "trenza", { trenza: i }));
    prev = sig;
  }
  L.push(esf(suma(prev, [0, -1.6, 0.2]), 1.25, "mono", "trenza"));
  L.push(esf(suma(prev, [0, -3.0, 0.3]), 1.35, "pelo", "trenza"));
  // El sombrero de paja: la copa con su listón rosita, el ala ancha (un poquito caída al frente) y su florecita.
  if (p.sombrero !== false) {
    L.push(eli(Hd([0, 9.6, -0.6]), RH(I3), [8.9, 5.6, 8.6], "paja", "sombrero", { copa: true }));
    L.push(eli(Hd([0, 7.2, 0.2]), RH(RX(7)), [16.2, 1.25, 15.2], "paja", "sombrero", { ala: true }));
    for (const [x, y, z, r, m] of [[6.6, 7.8, 5.4, 1.45, "flor"], [7.9, 8.6, 4.2, 1.45, "flor"], [7.7, 7.0, 3.9, 1.35, "flor"], [6.4, 8.9, 3.6, 1.35, "flor"], [7.2, 8.0, 4.6, 1.05, "centro"]]) L.push(esf(Hd([x, y, z]), r, m, "sombrero"));
  }
  // La regadera en la mano derecha (la boquita hacia adelante y para abajo, de lado a lado según `regadera` = inclinación).
  if (p.regadera != null) {
    // Su marco: el del torso, inclinada hacia adelante `regadera` grados (la boquilla baja y sale el agua).
    const { m } = manos.bd, Rr = mm(Rt, ADEL(p.regadera)), cuerpo = suma(m, mx(Rt, [-0.6, -0.4, 2.2]));
    L.push(eli(cuerpo, Rr, [3.4, 3.9, 3.6], "regadera", "regadera"));
    L.push(eli(suma(cuerpo, mx(Rr, [0, 3.6, 0])), Rr, [2.6, 0.9, 2.8], "regadera", "regadera"));
    const boquilla = suma(cuerpo, mx(Rr, [0, 4.2, 9.2]));
    tubo(suma(cuerpo, mx(Rr, [0, 0.4, 3.0])), boquilla, 0.9, 0.75, "regadera", "regadera", L);
    L.push(eli(boquilla, Rr, [1.7, 1.7, 0.9], "regadera", "regadera"));
    for (let i = 0; i <= 6; i++) { const a = rad(-30 + i * 40); L.push(esf(suma(cuerpo, mx(Rr, [0, 2.2 + Math.sin(a) * 3.2, -3.4 - Math.cos(a) * 2.2])), 0.62, "regadera", "regadera")); }
    // El agüita: gotitas que salen de la regadera y caen en arco hasta el piso.
    if (p.agua != null) {
      const dir = mx(Rr, [0, 0.35, 1]);
      for (let k = 0; k < 7; k++) {
        const u = (p.agua + k / 7) % 1, pos = suma(boquilla, suma(por(dir, 1.5 + u * 7), [((k * 5) % 3 - 1) * 0.6, -u * u * 26, 0]));
        if (pos[1] > 0.8) L.push(esf(pos, k % 2 ? 0.7 : 0.9, "agua", "agua"));
      }
    }
  }
  return L;
}

/* ── Pintar un cuadro ── */
const LUZ = unit([0.45, 0.58, 0.68]), UMBRAL = [0.38, 0.6, 0.84, 0.95], INCL = 11;
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function pintar(p, yaw) {
  const prims = armar(p), Rv = mm(RX(INCL), RY(yaw));
  // A la vista: girado (hacia dónde ve) e inclinado (la cámara un poquito desde arriba). Ejes: X derecha, U arriba, D hacia ti.
  for (const q of prims) {
    q.cv = mx(Rv, q.c); q.Av = mm(Rv, q.A); q.B = inversa(q.Av); q.w = [q.B[0][2], q.B[1][2], q.B[2][2]];
    q.ex = Math.hypot(...q.Av[0]); q.eu = Math.hypot(...q.Av[1]);
    if (q.cara) q.Rcara = q.Av;
  }
  const buf = new Array(W * H).fill(null);
  for (let row = 0; row < H; row++) for (let col = 0; col < W; col++) {
    const X = col + 0.5 - PX, U = PY - (row + 0.5);
    let mejor = null;
    for (const q of prims) {
      if (Math.abs(X - q.cv[0]) > q.ex || Math.abs(U - q.cv[1]) > q.eu) continue;
      const d0 = [X - q.cv[0], U - q.cv[1], -q.cv[2]], q0 = mx(q.B, d0), a = pto(q.w, q.w), b = 2 * pto(q0, q.w), c = pto(q0, q0) - 1, disc = b * b - 4 * a * c;
      if (disc < 0) continue;
      const D = (-b + Math.sqrt(disc)) / (2 * a);
      if (mejor && D <= mejor.D) continue;
      const ql = suma(q0, por(q.w, D)), n = unit(mx(tr(q.B), q.falda != null ? [ql[0], 0.12 + q.falda * 0.1, ql[2]] : ql));
      mejor = { D, q, ql, n };
    }
    if (!mejor) continue;
    const { q, ql, n } = mejor;
    let mat = q.mat;
    // Materiales con dibujito: el listón de la copa, la orilla de la falda, la suela de la bota.
    if (q.copa && ql[1] < -0.28 && ql[1] > -0.78) mat = "mono";
    let I = (pto(n, LUZ) + 0.6) / 1.6;
    if (q.falda != null && q.falda > 0.93) I -= 0.08;
    if (q.bota && ql[1] < -0.55) I -= 0.25;
    if (q.pelo && !q.fleco) I -= 0.04;
    // La carita lleva luz suave (de frente casi pareja): la sombra honda abajo se leía como barba.
    if (q.cara) I = 0.72 + (I - 0.72) * 0.5;
    buf[row * W + col] = { D: mejor.D, g: q.g, mat, t: I < UMBRAL[0] ? 0 : I < UMBRAL[1] ? 1 : I < UMBRAL[2] ? 2 : I < UMBRAL[3] ? 3 : 4, q, ql, n };
  }
  const en = (c, r) => (c < 0 || r < 0 || c >= W || r >= H ? null : buf[r * W + c]);
  // Sin pixeles sueltos (dentro de un mismo material).
  for (let vuelta = 0; vuelta < 2; vuelta++) for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x) continue;
    const v = [en(c + 1, r), en(c - 1, r), en(c, r + 1), en(c, r - 1)].filter((y) => y && y.mat === x.mat);
    if (v.length >= 3 && !v.some((y) => y.t === x.t)) { const cu = {}; for (const y of v) cu[y.t] = (cu[y.t] || 0) + 1; const t = +Object.entries(cu).sort((a, b) => b[1] - a[1])[0][0]; if (cu[t] >= 2) x.t = t; }
  }
  // Texturas: el tejido de la paja, los mechones del pelo, las tablitas de la falda.
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x) continue;
    if (x.mat === "paja" && (c * 2 + r * 3) % 7 === 0 && x.t > 0) x.t--;
    if (x.mat === "pelo" && !x.q.trenza && x.q.fleco !== true && (c + Math.floor(r / 2)) % 4 === 0 && x.t > 0 && x.t < 4) x.t--;
    if (x.q.trenza != null && (r % 3 === 0) && x.t > 0) x.t--;
    if (x.q.falda != null && x.q.falda > 0.35 && Math.abs(x.ql[0] * 9 + x.ql[2] * 2) % 3.2 < 0.55 && x.t > 1) x.t--;
  }
  const out = new Array(W * H).fill(null);
  for (let k = 0; k < W * H; k++) if (buf[k]) out[k] = PAL[buf[k].mat][buf[k].t];
  // La carita (sólo si esa parte de la cabeza mira hacia ti y no la tapa el pelo o el sombrero).
  const cab = prims.find((q) => q.cara);
  const aPantalla = (vLocal) => { const pv = suma(cab.cv, mx(cab.Av, vLocal)), nv = unit(mx(tr(cab.B), vLocal)); return { col: Math.floor(pv[0] + PX), row: Math.floor(PY - pv[1]), mira: nv[2], D: pv[2] }; };
  const enCara = (c, r) => { const x = en(c, r); return x && x.q === cab; };
  const pon = (c, r, col) => { if (c >= 0 && r >= 0 && c < W && r < H && enCara(c, r)) out[r * W + c] = col; };
  for (const s of [-1, 1]) {
    const o = aPantalla(unit([s * 0.42, -0.06, 0.9]));
    if (o.mira < 0.28) continue;
    const ancho = o.mira > 0.72 ? 3 : o.mira > 0.5 ? 2 : 1, x0 = o.col - (ancho === 3 ? 1 : ancho === 2 && s < 0 ? 1 : 0), y0 = o.row - 1;
    if (p.ojos === "cerrados") { for (let i = 0; i < ancho + 1; i++) pon(x0 - (s < 0 ? 1 : 0) + i, y0 + 2, OJO); }
    else if (p.ojos === "felices") { pon(x0, y0 + 1, OJO); pon(x0 + ancho - 1, y0 + 1, OJO); pon(x0 - 1 + (s > 0 ? 1 : 0) + Math.floor(ancho / 2), y0, OJO); if (ancho === 2) { pon(x0 - 1, y0 + 2, OJO); pon(x0 + 2, y0 + 2, OJO); } }
    else {
      // Párpado oscuro, el iris (más hondo arriba), su brillo grande y uno chiquito, y la pestañita de afuera.
      for (let i = 0; i < ancho; i++) { pon(x0 + i, y0 - 1, OJO); pon(x0 + i, y0, IRIS); pon(x0 + i, y0 + 1, IRIS); pon(x0 + i, y0 + 2, i === 0 || i === ancho - 1 ? OJO : "#3a2830"); }
      pon(x0 + (s < 0 ? 0 : ancho - 1), y0, BLANCO);
      if (ancho >= 2) pon(x0 + (s < 0 ? ancho - 1 : 0), y0 + 1, "#9a7058");
      if (ancho === 3) pon(x0 + 1, y0 + 1, "#3a2830");
      if (ancho >= 2) pon(s < 0 ? x0 - 1 : x0 + ancho, y0 - 1, OJO);
    }
    // Las chapitas.
    const ch = aPantalla(unit([s * 0.6, -0.34, 0.74]));
    if (ch.mira > 0.3) { pon(ch.col, ch.row, CHAPAS); if (ch.mira > 0.55) pon(ch.col + s, ch.row, CHAPAS); }
  }
  // La naricita (un puntito de sombra) y la boquita.
  const nz = aPantalla(unit([0, -0.24, 0.97]));
  if (nz.mira > 0.4) pon(nz.col, nz.row, PAL.piel[1]);
  const b = aPantalla(unit([0, -0.44, 0.9]));
  if (b.mira > 0.3) {
    if (p.boca === "abierta") { pon(b.col - 1, b.row, BOCA); pon(b.col, b.row, BOCA); pon(b.col - 1, b.row + 1, LENGUA); pon(b.col, b.row + 1, BOCA); }
    else if (p.boca === "o") { pon(b.col, b.row, BOCA); pon(b.col, b.row + 1, BOCA); }
    else { pon(b.col - 1, b.row, BOCA); pon(b.col + 1, b.row, BOCA); pon(b.col, b.row + 1, BOCA); }
  }
  // La bolsita del peto (de frente y de tres cuartos).
  const peto = prims.find((q) => q.peto);
  if (peto) {
    const pc = suma(peto.cv, mx(peto.Av, [0, -0.15, 1])), nv = unit(mx(tr(peto.B), [0, -0.15, 1]));
    if (nv[2] > 0.5) { const c0 = Math.round(pc[0] + PX), r0 = Math.round(PY - pc[1]); for (let i = -2; i <= 2; i++) { const x = en(c0 + i, r0); if (x && x.q === peto) out[r0 * W + c0 + i] = PAL.vestido[1]; } for (const i of [-2, 2]) { const x = en(c0 + i, r0 + 1); if (x && x.q === peto) out[(r0 + 1) * W + c0 + i] = PAL.vestido[1]; } }
  }
  // Las líneas de adentro: donde una parte queda enfrente de otra (un brazo sobre la falda, la trenza sobre el hombro).
  const linea = new Array(W * H).fill(false);
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const x = en(c, r); if (!x) continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = en(c + dc, r + dr); if (y && y.g !== x.g && y.D > x.D + 2.2) { linea[r * W + c] = true; break; } }
  }
  for (let k = 0; k < W * H; k++) if (linea[k]) out[k] = INTERIOR;
  // El contorno de afuera (como el del gatito: oscuro y parejo).
  const fin = out.slice();
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    if (out[r * W + c]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => { const cc = c + dc, rr = r + dr; return cc >= 0 && rr >= 0 && cc < W && rr < H && out[rr * W + cc]; })) fin[r * W + c] = CONTORNO;
  }
  return fin;
}

/* ── Las animaciones (poses clave por cuadro) ── */
const BASE = { y: 0, inclina: 0, cabeza: [0, 0, 0], bi: [0, 10, 8], bd: [0, 10, 8], pi: [0, 0], pd: [0, 0], trenza: 0, falda: [0, 0], respira: 0, ojos: "abiertos", boca: "sonrisa" };
const P = (o) => ({ ...BASE, ...o });
const ANIM = {
  // Quieta: respira (se infla tantito el pecho y suben los hombros), la trenza se mece y parpadea una vez.
  quieta: { dirs: "todas", loop: 1, ms: [220, 160, 140, 160, 110, 240], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const s = Math.sin((i / 6) * Math.PI * 2); return P({ y: s > 0.5 ? 0 : 0, respira: (s + 1) / 2, bi: [0, 10 + s, 8 + s * 2], bd: [0, 10 + s, 8 + s * 2], trenza: s * 3, cabeza: [0, s * 1.5, 0], ojos: i === 4 ? "cerrados" : "abiertos" }); }) },
  // Camina: pisa con el talón, baja al recibir el peso, pasa sobre la pierna (sube) y empuja; brazos al revés de las
  // piernas con el codo suelto, la cabeza y la trenza llegan tantito después, la falda se mece.
  camina: { dirs: "todas", loop: 1, ms: [95, 95, 95, 95, 95, 95, 95, 95], cuadros: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const f = (i / 8) * Math.PI * 2, s = Math.sin(f), c = Math.cos(f);
    const pierna = (ph) => { const a = Math.sin(ph); return [a * 24, Math.max(0, Math.sin(ph + Math.PI / 2)) * 34 + 4]; };
    return P({ y: -Math.abs(c) * 1.3 + 0.6, inclina: 3, pi: pierna(f), pd: pierna(f + Math.PI), bi: [-s * 26, 9, 14 + Math.max(0, -s) * 18], bd: [s * 26, 9, 14 + Math.max(0, s) * 18], cabeza: [0, 2 + Math.cos(f * 2 - 0.6) * 1.5, s * 2], trenza: Math.sin(f - 0.9) * 9, falda: [Math.sin(f - 0.5) * 0.9, Math.cos(f * 2) * 0.6 + 0.5] });
  }) },
  // Saluda: alza el brazo derecho y mueve la mano de lado a lado, con los ojitos felices.
  // (De lado, con el brazo de cerca: el de lejos quedaría detrás de la cabeza.)
  saluda: { dirs: ["S", "SE", "SW", "E", "W"], loop: 1, ms: [110, 90, 90, 90, 90, 110], cuadros: (d) => [0, 1, 2, 3, 4, 5].map((i) => { const s = Math.sin((i / 6) * Math.PI * 2), lado = d === "E" || d === "W", alza = lado ? [128 + s * 10, 26, 46 - s * 18] : [22, 124 + s * 16, 38 - s * 10], baja = [0, 12, 10], cerca = /E/.test(d) ? "bi" : "bd"; return P({ [cerca]: alza, [cerca === "bi" ? "bd" : "bi"]: baja, cabeza: [0, -2, -s * 3], ojos: i === 2 || i === 3 ? "felices" : "abiertos", boca: "abierta", trenza: -s * 3, respira: 0.6 }); }) },
  // Riega: la regadera inclinada sale agüita en arco; ella se inclina tantito y la mira.
  riega: { dirs: "todas", loop: 1, ms: [110, 110, 110, 110, 110, 110], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const s = Math.sin((i / 6) * Math.PI * 2); return P({ inclina: 8, bd: [46 + s * 3, 14, 38], bi: [6, 16, 22], regadera: 34 + s * 4, agua: i / 6, cabeza: [0, 10, 0], trenza: 4 + s * 2, respira: (s + 1) / 2 }); }) },
  // Platica: mueve las manos al hablar, asiente y abre y cierra la boquita.
  platica: { dirs: ["S", "SE", "SW"], loop: 1, ms: [130, 120, 140, 120, 130, 150], cuadros: [0, 1, 2, 3, 4, 5].map((i) => { const s = Math.sin((i / 6) * Math.PI * 2), c = Math.cos((i / 6) * Math.PI * 2); return P({ bi: [34 + s * 12, 20, 70 + c * 18], bd: [22 - s * 10, 16, 52 - c * 14], cabeza: [s * 6, c * 3, s * 3], boca: i % 2 ? "abierta" : i === 4 ? "o" : "sonrisa", ojos: i === 3 ? "felices" : "abiertos", respira: (c + 1) / 2 }); }) },
  // Huele flores: se agacha, se inclina, huele con los ojitos cerrados y se vuelve a parar.
  huele: { dirs: ["S", "SE", "SW", "E", "W"], loop: 0, ms: [110, 110, 160, 260, 260, 200, 120, 110], cuadros: [0, 0.45, 0.85, 1, 1, 0.85, 0.45, 0].map((a, i) => P({ agacha: a * 0.3, inclina: a * 27, pi: [a * 10, a * 16], pd: [a * 10, a * 16], bi: [a * 30, 10, 18 + a * 20], bd: [a * 46, 12, 30 + a * 40], cabeza: [0, a * 14, 0], ojos: i >= 3 && i <= 5 ? "cerrados" : "abiertos", boca: i >= 3 && i <= 5 ? "o" : "sonrisa", trenza: a * 6 })) },
  // Brinca de gusto: se encoge, salta con los brazos arriba y cae (con su apachurradito).
  brinca: { dirs: ["S", "SE", "SW"], loop: 0, ms: [90, 80, 70, 90, 80, 90, 120], cuadros: [
    P({ agacha: 0.35, pi: [10, 22], pd: [10, 22], bi: [10, 20, 30], bd: [10, 20, 30], ojos: "felices" }),
    P({ agacha: 0.15, y: 3, bi: [10, 120, 20], bd: [10, 120, 20], ojos: "felices", boca: "abierta", trenza: -6 }),
    P({ y: 8, bi: [6, 150, 16], bd: [6, 150, 16], pi: [12, 26], pd: [-6, 14], ojos: "felices", boca: "abierta", trenza: -10, falda: [0, -0.6] }),
    P({ y: 9, bi: [6, 156, 12], bd: [6, 156, 12], pi: [14, 30], pd: [-4, 18], ojos: "felices", boca: "abierta", trenza: 8, falda: [0, 0.8] }),
    P({ y: 4, bi: [8, 110, 18], bd: [8, 110, 18], ojos: "felices", boca: "abierta", trenza: 6 }),
    P({ agacha: 0.3, pi: [10, 22], pd: [10, 22], bi: [6, 24, 20], bd: [6, 24, 20], ojos: "felices", trenza: -4 }),
    P({ ojos: "felices" }),
  ] },
};
const DIRS = { S: 0, SE: 45, E: 90, NE: 135, N: 180, NW: 225, W: 270, SW: 315 };

/* ── PNG (sin dependencias) ── */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function png(w, h, rgba) {
  const fila = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) { fila[y * (w * 4 + 1)] = 0; rgba.copy(fila, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4); }
  const trozo = (tipo, datos) => { const l = Buffer.alloc(4); l.writeUInt32BE(datos.length); const td = Buffer.concat([Buffer.from(tipo), datos]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), trozo("IHDR", ih), trozo("IDAT", zlib.deflateSync(fila, { level: 9 })), trozo("IEND", Buffer.alloc(0))]);
}

/* ── Armar el atlas ── */
const cuadros = [], CLIPS = {};
for (const [nom, a] of Object.entries(ANIM)) {
  const dirs = a.dirs === "todas" ? Object.keys(DIRS) : a.dirs;
  for (const d of dirs) {
    const fr = [];
    (typeof a.cuadros === "function" ? a.cuadros(d) : a.cuadros).forEach((pose, i) => { fr.push([cuadros.length, a.ms[i]]); cuadros.push(pintar(pose, DIRS[d])); });
    CLIPS[`${nom}_${d}`] = [a.loop, fr];
  }
}
const filas = Math.ceil(cuadros.length / COLS), AW = COLS * W, AH = filas * H, rgba = Buffer.alloc(AW * AH * 4);
cuadros.forEach((f, i) => {
  const ox = (i % COLS) * W, oy = Math.floor(i / COLS) * H;
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const col = f[r * W + c]; if (!col) continue; const [R, G, B] = hex2rgb(col), k = ((oy + r) * AW + ox + c) * 4; rgba[k] = R; rgba[k + 1] = G; rgba[k + 2] = B; rgba[k + 3] = 255; }
});
const dirAtlas = path.join(RAIZ, "EditorDev/assets/npc");
fs.mkdirSync(dirAtlas, { recursive: true });
fs.writeFileSync(path.join(dirAtlas, "lupita.png"), png(AW, AH, rgba));
// Su dibujo quieto (de frente, el primer cuadro) como trazos por color, para el catálogo y el cuarto en 3D.
const quieto = {}, f0 = cuadros[CLIPS.quieta_S[1][0][0]];
for (let r = 0; r < H; r++) for (let c = 0; c < W;) { const col = f0[r * W + c]; if (!col) { c++; continue; } let e = c + 1; while (e < W && f0[r * W + e] === col) e++; quieto[col] = (quieto[col] || "") + `M${c} ${r}h${e - c}v1h-${e - c}z`; c = e; }
fs.writeFileSync(path.join(RAIZ, "EditorDev/components/casita/vecina-datos.js"), `/** (Fase 108) Lupita, la vecina jardinera: sus animaciones en el atlas assets/npc/lupita.png (cuadros de ${W} × ${H},
 *  ${COLS} por renglón; los pies en (${PX}, ${PY})). Hecho por herramientas/sprites-vecina.mjs (no se edita a mano).
 *  CLIPS: por animación y dirección, [se repite, [[cuadro, milisegundos], …]]. PALETA_VESTIDO: los tonos de su vestido
 *  (para pintarlo de otro color). QUIETO: su primer cuadro de frente, como trazos por color. */
export const CUADRO = { w: ${W}, h: ${H}, x: ${PX}, y: ${PY}, cols: ${COLS}, ancho: ${AW}, alto: ${AH} };
export const CLIPS = ${JSON.stringify(CLIPS)};
export const PALETA_VESTIDO = ${JSON.stringify(PAL.vestido)};
export const QUIETO = ${JSON.stringify(quieto)};
`);
console.log(`Lupita: ${cuadros.length} cuadros, ${Object.keys(CLIPS).length} animaciones, atlas ${AW} × ${AH}`);

// Tira de todos los cuadros de unas animaciones (para revisar el movimiento): --tira ruta.png clip1,clip2
const it = process.argv.indexOf("--tira");
if (it > 0 && process.argv[it + 2]) {
  const E = 3, nombres = process.argv[it + 2].split(","), maxF = Math.max(...nombres.map((n) => CLIPS[n][1].length)), HW = maxF * W * E, HH = nombres.length * H * E, h = Buffer.alloc(HW * HH * 4);
  for (let k = 0; k < HW * HH; k++) { h[k * 4] = 226; h[k * 4 + 1] = 214; h[k * 4 + 2] = 198; h[k * 4 + 3] = 255; }
  nombres.forEach((n, fi) => CLIPS[n][1].forEach(([ci], j) => { const f = cuadros[ci]; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const col = f[r * W + c]; if (!col) continue; const rgb = hex2rgb(col); for (let a = 0; a < E; a++) for (let b = 0; b < E; b++) { const k = ((fi * H * E + r * E + a) * HW + j * W * E + c * E + b) * 4; h[k] = rgb[0]; h[k + 1] = rgb[1]; h[k + 2] = rgb[2]; } } }));
  fs.writeFileSync(process.argv[it + 1], png(HW, HH, h));
}
// Hoja de muestra (para revisar): un cuadro de cada animación en cada dirección, en grande.
const i = process.argv.indexOf("--hoja");
if (i > 0 && process.argv[i + 1]) {
  const E = 3, sel = Object.entries(CLIPS), cw = W * E, chh = H * E, cols = 8, rows = Math.ceil(sel.length / cols);
  const HW = cols * cw, HH = rows * chh, h = Buffer.alloc(HW * HH * 4);
  for (let k = 0; k < HW * HH; k++) { h[k * 4] = 233; h[k * 4 + 1] = 223; h[k * 4 + 2] = 230; h[k * 4 + 3] = 255; }
  sel.forEach(([, [, fr]], n) => {
    const f = cuadros[fr[Math.min(fr.length - 1, 2)][0]], ox = (n % cols) * cw, oy = Math.floor(n / cols) * chh;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const col = f[r * W + c]; if (!col) continue; const rgb = hex2rgb(col); for (let a = 0; a < E; a++) for (let b = 0; b < E; b++) { const k = ((oy + r * E + a) * HW + ox + c * E + b) * 4; h[k] = rgb[0]; h[k + 1] = rgb[1]; h[k + 2] = rgb[2]; } }
  });
  fs.writeFileSync(process.argv[i + 1], png(HW, HH, h));
  console.log("hoja:", process.argv[i + 1]);
}
