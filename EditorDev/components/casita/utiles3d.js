/**
 * (Fase 127) LO QUE TRAE EN LAS MANOS, DE BULTO Y DE VERDAD: la escoba, el rastrillo, el trapeador, la aspiradora, el
 * plumero, la regadera, el cucharón y el celular.
 *
 * Antes, al limpiar o cocinar el monito volvía a su dibujo plano: dos brazos girando con CSS y la escoba pegada con un giro
 * fijo. Ahora cada herramienta es una pieza 3D (conos, bolas y cajas con su color y su material) en el mismo espacio de
 * sus huesos y se pinta en la misma rejilla de pixel art que su cuerpo, con su hondura: pasa por delante o por detrás de
 * él como debe, se ve bien desde las ocho direcciones, en el espejo y en el cuarto en 3D, y le pega la misma luz.
 *
 *   · `resolver`: la pose dice dónde va la herramienta (las cerdas en el piso, la punta del palo) y los brazos se calculan
 *     solos para agarrarla (cinemática inversa de dos huesos: hombro y codo): las manos nunca se despegan del palo, ni en
 *     los cuadros de en medio.
 *   · `piezasDe`: de qué está hecha cada una en esa pose (las cerdas se doblan hacia el lado contrario de a donde barre,
 *     las tiras del trapeador se arrastran, el chorro de la regadera cae en curva).
 *   · `rasterizarPiezas`: las llena en la rejilla.
 *
 * Medidas en cuadritos del monito: x a la derecha del dibujo (su centro es 12.5), y hacia abajo, z hacia atrás.
 */
import { rampa } from "./cuerpo.js";
import { ik } from "./sentarse.js";

const rad = (g) => (g * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], menos = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const largo = (v) => Math.hypot(v[0], v[1], v[2]), uni = (v) => { const l = largo(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const entre = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ── Agarrar ── */
/** Dónde queda el piso (el pie más bajo) en esa pose. */
export function sueloDe(M, xr) {
  let y = -1e9;
  for (const [h, x] of [["ci", 10.5], ["cd", 14.5]]) for (const dz of [1.4, -2.4]) { const p = [x, M.pie, M.zc + dz]; xr(p, h); if (p[1] > y) y = p[1]; }
  return y;
}
const manoDe = (M, xr, der) => { const p = [der ? M.hxD ?? 18.5 : M.hxI ?? 6.5, (M.codo ?? M.hombro + 6) + (M.ante ?? 5), M.zc]; xr(p, der ? "ad" : "ai"); return p; };
/** Los ángulos del brazo para que su mano llegue a `meta` (hombro, codo y hacia dentro). */
export function alcanza(M, pose, meta, der, huesosEn) {
  const hx = der ? M.hxD ?? 18.5 : M.hxI ?? 6.5, sh = M.hombro, U = (M.codo ?? sh + 6) - sh, A = M.ante ?? 5, S = der ? "D" : "I";
  // Del mundo del cuerpo ya inclinado a como estaba derechito (el torso es rígido: se deshace girándolo al revés).
  const xr0 = huesosEn(M, pose), im = (p) => { const q = [...p]; xr0(q, "torso"); return q; };
  const o = im([hx, sh, M.zc]), ex = menos(im([hx + 1, sh, M.zc]), o), ey = menos(im([hx, sh - 1, M.zc]), o).map((v) => -v), ez = menos(im([hx, sh, M.zc + 1]), o);
  let t = menos(meta, o); t = [punto(t, ex), punto(t, ey), punto(t, ez)];
  let out = {};
  for (let k = 0; k < 3; k++) {
    const arriba = t[1] < 0 && Math.abs(t[2]) > Math.abs(t[0]), dy = Math.hypot(t[0], t[1]) * (arriba ? -1 : 1), a = arriba ? Math.atan2(t[0], -t[1]) : Math.atan2(-t[0], t[1]);
    // (`ik` dobla hacia atrás, como la rodilla; el codo, al revés: se voltea el frente.)
    const [m, c] = ik(U, A, t[2], dy);
    out = { ["brazo" + S]: Math.round(-m * 2) / 2, ["codo" + S]: Math.round(c * 2) / 2, ["junta" + S]: Math.round(deg(a) * (der ? 1 : -1) * 2) / 2 };
    const q = manoDe(M, huesosEn(M, { ...pose, ...out }), der), e = menos(meta, q);
    if (largo(e) < 0.12) break;
    t = [t[0] + punto(e, ex), t[1] + punto(e, ey), t[2] + punto(e, ez)];
  }
  return out;
}
/**
 * La pose con los brazos ya puestos en la herramienta. Lo que puede traer (en cuadritos, desde sus pies):
 *   uX, uY, uZ: dónde va lo de abajo (a su lado, qué tan alto y qué tan adelante); tX, tY, tZ: la punta de arriba
 *   agD, agI: en qué parte del palo va cada mano (0 abajo, 1 arriba)
 *   mDX, mDY, mDZ / mIX, mIY, mIZ: una mano a un lugar (altura desde el piso), traiga o no herramienta
 */
export function resolver(M, pose, huesosEn) {
  if (!pose.util && pose.mDX == null && pose.mIX == null) return pose;
  const suelo = sueloDe(M, huesosEn(M, pose)), en = (x, y, z) => [12.5 + (x || 0), suelo - (y || 0), M.zc - (z || 0)];
  let p = { ...pose, suelo0: suelo };
  if (pose.tY) {
    const B = en(pose.uX, pose.uY, pose.uZ), T = en(pose.tX, pose.tY, pose.tZ);
    if (pose.agD) p = { ...p, ...alcanza(M, p, entre(B, T, pose.agD), true, huesosEn) };
    if (pose.agI) p = { ...p, ...alcanza(M, p, entre(B, T, pose.agI), false, huesosEn) };
  }
  if (pose.mDX != null) p = { ...p, ...alcanza(M, p, en(pose.mDX, pose.mDY, pose.mDZ), true, huesosEn) };
  if (pose.mIX != null) p = { ...p, ...alcanza(M, p, en(pose.mIX, pose.mIY, pose.mIZ), false, huesosEn) };
  return p;
}

/**
 * Para los cuadros de en medio: deja las dos poses en los mismos términos. Si las dos agarran algo con la misma mano, se
 * mezcla a dónde va la mano (sigue pegada al palo todo el camino); si sólo una, se mezclan los ángulos ya calculados. Y
 * si cambia de herramienta (o la saca o la guarda), aparece ya en su lugar y las manos llegan a ella.
 */
const DE_UTIL = /^(util|utilC|zur|ol[XYZ]$|u[A-Z]|t[XYZ]$|bo[XZ]$|d[XYZ]$)/;
export function emparejar(M, a, b, huesosEn) {
  const tiene = (p) => p.util || p.mDX != null || p.mIX != null; if (!tiene(a) && !tiene(b)) return [a, b];
  const A = { ...resolver(M, a, huesosEn) }, B = { ...resolver(M, b, huesosEn) }, misma = a.util === b.util; delete A.suelo0; delete B.suelo0;
  for (const s of ["D", "I"]) {
    if ((a[`m${s}X`] != null && b[`m${s}X`] != null) || (misma && a["ag" + s] && b["ag" + s])) continue;
    for (const P of [A, B]) for (const x of [`m${s}X`, `m${s}Y`, `m${s}Z`, "ag" + s]) delete P[x];
  }
  if (!misma) { for (const x of Object.keys(A)) if (DE_UTIL.test(x)) delete A[x]; for (const x of Object.keys(B)) if (DE_UTIL.test(x)) A[x] = B[x]; }
  // (La muñeca por el camino corto: de 170 a -170 no da toda la vuelta.)
  for (const x of ["juntaI", "juntaD"]) if (A[x] != null && B[x] != null) { while (A[x] - B[x] > 180) A[x] -= 360; while (A[x] - B[x] < -180) A[x] += 360; }
  return [A, B];
}

/* ── Las piezas ── */
const MADERA = "#c98f5e", PAJA = "#f2cf6e", PAJA2 = "#d6a640", METAL = "#c9d6e0", BLANCO = "#f4f1f6", HULE = "#6b5a66";
/* (Los materiales del motor PBR: 2 madera, 3 tela, 5 metal, 6 vidrio, 8 planta, 10 pantalla, 1 pintado, 12 oscuro.) */
/** Un cono (o cilindro) de `a` a `b`. plano: qué tan aplastado (1 redondo); eje: hacia dónde es ancho; raya(t, s) → qué color. */
const cono = (a, b, ra, rb, col, mat = 1, o = {}) => ({ f: "c", a, b, ra, rb, cols: Array.isArray(col) ? col : [col], mat, ...o });
const bola = (c, r, col, mat = 1, o = {}) => ({ f: "b", c, r: Array.isArray(r) ? r : [r, r, r], cols: Array.isArray(col) ? col : [col], mat, ...o });
const caja = (c, x, y, z, col, mat = 1, o = {}) => ({ f: "q", c, x, y, z, cols: Array.isArray(col) ? col : [col], mat, ...o });
/** Un tubo por varios puntos (la manguera). */
const tubo = (ps, r, col, mat, o) => ps.slice(1).map((p, i) => cono(ps[i], p, r, r, col, mat, o));

const COLOR = { trapeador: "#8fd0ff", regadera: "#94dfbd", rastrillo: "#6fbf73" };   // (los de su dibujo en la mano)
/** Cada herramienta en su pose (después de `resolver`). */
export function piezasDe(M, pose, xr) {
  const k = pose.util; if (!k) return null;
  const suelo = pose.suelo0 ?? sueloDe(M, xr), en = (x, y, z) => [12.5 + (x || 0), suelo - (y || 0), M.zc - (z || 0)];
  const C = pose.utilC || COLOR[k] || "#ff9cbf", mD = manoDe(M, xr, !pose.zur), mI = manoDe(M, xr, false), B = en(pose.uX, pose.uY, pose.uZ), T = en(pose.tX, pose.tY, pose.tZ), eje = uni(menos(T, B)), F = pose.uF || 0, L = [];
  const atras = [(pose.uBX || 0), 0, -(pose.uBZ || 0)];   // (hacia dónde se arrastra lo de abajo)
  if (k === "escoba") {
    const c = mas(B, eje, 5.2), ancho = uni([1, 0, 0.35]);
    L.push(cono(mas(B, eje, 5), T, 0.5, 0.46, MADERA, 2), cono(mas(B, eje, 4.6), mas(B, eje, 6.4), 1.75, 1.2, C, 1, { plano: 0.62, eje: ancho }));
    L.push(cono(mas(B, atras), c, 3.1, 1.7, [PAJA, PAJA2], 8, { plano: 0.42, eje: ancho, raya: (t, s) => (Math.floor(s * 18) % 3 === 0 && t < 0.86 ? 1 : 0) }));
  } else if (k === "rastrillo") {
    const c = mas(B, eje, 3), lado = uni(cruz(eje, [0, 0, 1]));
    L.push(cono(c, T, 0.5, 0.46, MADERA, 2), cono(mas(c, lado, -4), mas(c, lado, 4), 0.5, 0.5, "#6fbf73", 5));
    for (let i = -3; i <= 3; i++) { const p = mas(c, lado, i * 1.25), q = [p[0] + atras[0] * 0.6 + lado[0] * i * 0.18, suelo - (pose.uY || 0), p[2] - 1.1 + atras[2] * 0.6]; L.push(cono(p, q, 0.36, 0.26, "#57a85f", 5)); }
  } else if (k === "trapeador") {
    const c = mas(B, eje, 4.4), lado = uni([1, 0, 0.3]);
    L.push(cono(c, T, 0.44, 0.44, METAL, 5), cono(mas(c, lado, -1.7), mas(c, lado, 1.7), 0.75, 0.75, C, 1));
    for (let i = -3; i <= 3; i++) { const p = mas(c, lado, i * 0.5), ab = 1 + Math.abs(pose.uBX || 0) * 0.12, m = [p[0] + lado[0] * i * 0.42 * ab + atras[0] * 0.45, (p[1] + suelo) / 2, p[2] - 0.2 + lado[2] * i * 0.4 + atras[2] * 0.45], q = [p[0] + lado[0] * i * 0.62 * ab + atras[0] * 1.15, suelo - (pose.uY || 0) - 0.2, p[2] + (i % 2 ? 0.7 : -0.7) + atras[2] * 1.15]; L.push(cono(p, m, 0.62, 0.66, BLANCO, 3), cono(m, q, 0.66, 0.56, i % 2 ? BLANCO : "#dfe3ef", 3)); }
  } else if (k === "aspiradora") {
    // El bote va atrasito de él, con sus ruedas; la manguera sale del bote y llega al tubo por la mano.
    const b = en(pose.boX ?? -8.5, 3.6, pose.boZ ?? -1.5), th = mas(T, eje, 0), rr = [4.6, 3.3, 3.4];
    L.push(bola(b, rr, C, 1, { brillo: 1 }), bola(mas(b, [0, -2.3, 0]), [2.6, 1.3, 1.9], "#a985e8", 1), bola(mas(b, [0, 0.1, -3.2]), [1.2, 1.2, 0.5], "#ffd9e8", 1));
    for (const [dx, dz] of [[-2.8, -2], [2.8, -2], [-2.8, 2], [2.8, 2]]) L.push(cono([b[0] + dx, suelo - 1.2, b[2] + dz - 0.5], [b[0] + dx, suelo - 1.2, b[2] + dz + 0.5], 1.25, 1.25, HULE, 12));
    const p0 = mas(b, [0, -3.2, 0]), p3 = th, p1 = mas(p0, [0.6, -6, 0]), p2 = mas(p3, [-2.4, 1, 1.2]), ps = Array.from({ length: 9 }, (_, i) => { const t = i / 8, u = 1 - t; return [0, 1, 2].map((q) => u * u * u * p0[q] + 3 * u * u * t * p1[q] + 3 * u * t * t * p2[q] + t * t * t * p3[q]); });
    L.push(...tubo(ps, 0.7, ["#c9a7ff", "#a985e8"], 1, { raya: (t) => (t < 0.5 ? 0 : 1) }));
    L.push(cono(mas(B, eje, 1.2), T, 0.55, 0.55, METAL, 5), caja(mas(B, [0, -0.7, 0]), [2.7, 0, 0], [0, 0.7, 0], [0, 0, 1.3], [HULE, C], 1, { raya: (u, v) => (v < 0.45 ? 1 : 0) }));
  } else if (k === "plumero") {
    const d = uni([pose.dX || 0, -(pose.dY ?? 1), -(pose.dZ || 0)]), a = mas(mD, d, -1.8), p = mas(mD, d, 5.4), lado = uni(Math.abs(d[1]) > 0.8 ? cruz(d, [0, 0, 1]) : cruz(d, [0, 1, 0])), otro = cruz(d, lado);
    L.push(cono(a, p, 0.46, 0.42, MADERA, 2));
    [[0, 0, 0, "#ff9cbf"], [1.5, 0.6, 0.6, "#ffd36e"], [-1.5, -0.4, 0.8, "#c9a7ff"], [0.5, -1.2, 1.8, "#8fd0ff"], [-0.8, 1.2, 2.2, "#ffb3cf"], [0.9, 0.5, 3.4, "#94dfbd"], [-0.3, -0.5, 4.2, "#ff9cbf"]].forEach(([u, v, h, c], i) => { const s = (i % 2 ? 1 : -1) * Math.sin(F * 6.283) * 0.55; L.push(bola(mas(mas(mas(p, lado, u * 0.95 + s), otro, v), d, h + 0.6), [1.75, 1.75, 1.75], c, 3)); });
  } else if (k === "regadera") {
    // Colgada de la mano por su asa; se inclina hacia adelante (`uG`, grados) y sale el chorro en curva.
    const g = rad(pose.uG || 0), fr = uni([pose.dX || 0, 0, -1]), aba = [0, 1, 0], u = mas(aba.map((v) => v * Math.cos(g)), fr, -Math.sin(g)), w = mas(fr.map((v) => v * Math.cos(g)), aba, Math.sin(g)), c = mas(mD, u, 4.6);
    const top = mas(c, u, -2.4), bot = mas(c, u, 2.4), pico0 = mas(mas(c, u, 1), w, 2.2), pico1 = mas(mas(c, u, -2.4), w, 6.8);
    L.push(cono(top, bot, 2.4, 2.8, C, 1, { brillo: 1 }), cono(mas(c, u, -2.7), mas(c, u, -2.3), 2.5, 2.5, C, 1), cono(pico0, pico1, 0.75, 0.6, C, 1), cono(pico1, mas(pico1, uni(menos(pico1, pico0)), 0.9), 0.8, 1.5, "#7ec9a5", 1));
    L.push(...tubo([mas(top, w, 1.9), mas(mas(top, u, -1.9), w, 1.1), mas(mas(top, u, -2.1), w, -0.9), mas(top, w, -2)], 0.42, "#5fb38a", 1));
    if (pose.uAgua) { const s = mas(pico1, uni(menos(pico1, pico0)), 1.4); for (let i = 0; i < 3; i++) for (let q = 0; q < 6; q++) { const t = (q + ((F * 3 + i * 0.37) % 1)) / 6, h = (suelo - s[1]) * t * t; if (h > suelo - s[1] - 0.3) continue; const x = mas(s, fr, 3.6 * t + 0.4 * i); L.push(bola([x[0] + (i - 1) * 0.8 * (0.6 + t), s[1] + h, x[2]], [0.34, 0.6, 0.34], q % 2 ? "#bfe8ff" : "#8fd0ff", 6)); } }
  } else if (k === "cucharon") {
    const p = en(pose.uX, pose.uY, pose.uZ), d = uni(menos(mD, p));
    L.push(cono(mas(p, d, 1), mas(mD, d, 1.6), 0.36, 0.42, MADERA, 2), bola(p, [1.15, 0.8, 1.15], MADERA, 2));
    if (pose.olY) {
      // La olla: su cuerpo, la orilla, lo que hierve adentro (con sus burbujitas) y las dos asas.
      const o = en(pose.olX, pose.olY, pose.olZ), h = [o[0], o[1] - 3.4, o[2]];
      L.push(cono(o, h, 3.1, 3.5, "#c2566a", 5, { brillo: 1 }), cono(h, [h[0], h[1] - 0.45, h[2]], 3.75, 3.75, "#a8455a", 5), cono([h[0], h[1] - 0.46, h[2]], [h[0], h[1] - 0.5, h[2]], 3.1, 3.1, "#e0954a", 1));
      for (const s of [-1, 1]) L.push(cono([h[0] + 3.4 * s, h[1] + 0.8, h[2]], [h[0] + 4.7 * s, h[1] + 0.6, h[2]], 0.42, 0.42, "#6b3a48", 12));
    }
    if (pose.uSal) for (let q = 0; q < 5; q++) { const t = (q + F * 2) % 5 / 5; L.push(bola([mI[0] + Math.sin(q * 2.3) * 0.7, mI[1] + 1 + t * 7, mI[2] - 0.6 + Math.cos(q * 1.9) * 0.5], 0.26, "#ffffff", 1)); }
  } else if (k === "celular") {
    // En la mano, con la pantalla hacia su cara.
    const c = mas(mD, [0, -1.3, -0.7]), al = uni([12.5 - c[0], M.cuello - 2 - c[1], M.zc - 4 - c[2]]), lado = uni(cruz([0, 1, 0], al)), arr = uni(cruz(al, lado));
    L.push(caja(c, mas([0, 0, 0], lado, 1.05), mas([0, 0, 0], arr, 1.9), mas([0, 0, 0], al, 0.28), ["#3b3346", "#bfe6ff", "#ff9cbf"], 1, { cara: (f, u, v) => (f === 4 && u > 0.12 && u < 0.88 && v > 0.1 && v < 0.9 ? (v > 0.62 && F > 0.5 ? 2 : 1) : 0), luzCara: 4 }));
  } else if (k === "espuma") {
    // (En la regadera) La espuma en el pelo: burbujas que crecen donde talla.
    const n0 = [12.5, M.cuello, M.zc + 0.5]; xr(n0, "t");
    [[-4.5, 14, 0, 2.2], [-1.5, 16, -1, 2.5], [2, 16.4, 0.4, 2.4], [5, 14.4, 0, 2.1], [0.4, 17.6, 0.6, 1.8], [-3.2, 16.6, 1.2, 1.7], [3.8, 16.8, -1, 1.6]].forEach(([x, y, z, r], i) => { const s = r * (0.86 + 0.16 * Math.sin((F + i * 0.31) * 6.283)); L.push(bola([n0[0] + x + (pose.cabezaX || 0), n0[1] - y + (pose.cabezaY || 0), n0[2] - 4.2 + z], s, i % 3 ? "#ffffff" : "#e9f4ff", 7, { brillo: 1 })); });
  }
  return L;
}

/* ── Llenarlas en la rejilla ── */
const RAMPAS = new Map();
const tonos = (hex) => { let r = RAMPAS.get(hex); if (!r) { r = rampa(hex, "tela").map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))); RAMPAS.set(hex, r); } return r; };
/** Los triángulos de una pieza: vértices [x, y, z, nx, ny, nz, u, v] y ternas; `cara` por terna (en las cajas). */
function mallaDePieza(q) {
  const V = [], I = [], K = [];
  if (q.f === "q") {
    const { c, x, y, z } = q;
    [[z, x, y, -1], [z, x, y, 1], [x, z, y, -1], [x, z, y, 1], [z, x, y, 1], [y, x, z, 1]].forEach(([n, a, b, s], f) => {
      // (caras: 0 atrás, 1 frente de z, 2 y 3 costados, 4 la de la pantalla, 5 abajo; la de arriba, con la 5 al revés)
      const base = V.length, N = uni(n).map((v) => v * s);
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push([...[0, 1, 2].map((i) => c[i] + n[i] * s * (f === 4 ? 1.02 : 1) + a[i] * u + b[i] * v), ...N, (u + 1) / 2, (v + 1) / 2]);
      I.push([base, base + 1, base + 2], [base, base + 2, base + 3]); K.push(f, f);
    });
    const b = V.length, N = uni(y).map((v) => -v); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push([...[0, 1, 2].map((i) => c[i] - y[i] + x[i] * u + z[i] * v), ...N, (u + 1) / 2, 1]); I.push([b, b + 1, b + 2], [b, b + 2, b + 3]); K.push(6, 6);
    return { V, I, K };
  }
  const n = q.f === "b" ? 9 : q.ra < 0.8 && q.rb < 0.8 ? 6 : 12;
  if (q.f === "b") {
    const m = 6, { c, r } = q;
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const t = (j / m) * Math.PI, s = (i / n) * Math.PI * 2, x = Math.sin(t) * Math.cos(s), y = -Math.cos(t), z = Math.sin(t) * Math.sin(s); V.push([c[0] + x * r[0], c[1] + y * r[1], c[2] + z * r[2], ...uni([x / r[0], y / r[1], z / r[2]]), i / n, j / m]); }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push([a, b, b + 1], [a, b + 1, a + 1]); }
    return { V, I, K };
  }
  const e = uni(menos(q.b, q.a)), pref = q.eje || (Math.abs(e[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]), u = uni(mas(pref, e, -punto(pref, e))), w = cruz(e, u), pl = q.plano ?? 1, H = largo(menos(q.b, q.a)) || 1, pend = (q.ra - q.rb) / H;
  for (const [p, r, t] of [[q.a, q.ra, 0], [q.b, q.rb, 1]]) for (let i = 0; i <= n; i++) { const s = (i / n) * Math.PI * 2, co = Math.cos(s), si = Math.sin(s); V.push([...mas(mas(p, u, r * co), w, r * pl * si), ...uni(mas(mas(u.map((v) => v * co), w, si / pl), e, pend)), i / n, t]); }
  for (let i = 0; i < n; i++) I.push([i, i + n + 1, i + n + 2], [i, i + n + 2, i + 1]);
  for (const [p, d, k0, t] of [[q.a, -1, 0, 0], [q.b, 1, n + 1, 1]]) { const c = V.length, N = e.map((v) => v * d); V.push([...p, ...N, 0.5, t]); for (let i = 0; i <= n; i++) V.push([...V[k0 + i].slice(0, 3), ...N, i / n, t]); for (let i = 0; i < n; i++) I.push([c, c + 1 + i, c + 2 + i]); }
  return { V, I, K };
}
/**
 * Pinta las piezas. `vista`: { aP(p) → [X, Y, Z] en la pantalla, aN(n) → la normal vista desde la cámara }.
 * `pon(k, Z, n, color, material)` por cada cuadrito que quedó más cerca que lo que había.
 */
export function rasterizarPiezas(L, vista, OX, OY, cp, W, H, zb, LUZ, pon) {
  for (const q of L) {
    const { V, I, K } = mallaDePieza(q), S = V.map((v) => { const [X, Y, Z] = vista.aP([v[0], v[1], v[2]]); return [(X - OX) / cp, (Y - OY) / cp, Z, ...vista.aN([v[3], v[4], v[5]]), v[6], v[7]]; }), tn = q.cols.map(tonos);
    I.forEach(([ia, ib, ic], t) => {
      const a = S[ia], b = S[ib], c = S[ic], ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(ar) < 1e-6) return;
      const i0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]) - 0.5)), i1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]) - 0.5)), j0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]) - 0.5)), j1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1]) - 0.5));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = i + 0.5, y = j + 0.5, w0 = ((b[0] - x) * (c[1] - y) - (c[0] - x) * (b[1] - y)) / ar, w1 = ((c[0] - x) * (a[1] - y) - (a[0] - x) * (c[1] - y)) / ar, w2 = 1 - w0 - w1;
        if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
        const k = j * W + i, Z = w0 * a[2] + w1 * b[2] + w2 * c[2]; if (Z >= zb[k]) continue;
        const m = (n) => w0 * a[n] + w1 * b[n] + w2 * c[n], n = uni([m(3), m(4), m(5)]), u = m(6), v = m(7), cara = K[t] ?? 0;
        const T = tn[q.cara ? q.cara(cara, u, v) : q.raya ? q.raya(q.f === "c" ? v : u, q.f === "c" ? u : v) : 0] || tn[0], l = (n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2] + 0.6) / 1.6, prende = q.luzCara === cara && T !== tn[0];
        zb[k] = Z; pon(k, Z, n, T[prende ? 3 : q.brillo && l > 0.97 ? 4 : l < 0.4 ? 0 : l < 0.61 ? 1 : l < 0.87 ? 2 : l < 0.965 ? 3 : 4], prende ? 10 : q.mat);
      }
    });
  }
}
/** Hasta dónde llegan (para el tamaño de la imagen): sus extremos con su grueso. */
export function orillasDe(L, aP) {
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
  const pon = (p, r) => { const [X, Y] = aP(p); X0 = Math.min(X0, X - r); X1 = Math.max(X1, X + r); Y0 = Math.min(Y0, Y - r); Y1 = Math.max(Y1, Y + r); };
  for (const q of L) if (q.f === "c") { pon(q.a, q.ra); pon(q.b, q.rb); } else if (q.f === "b") pon(q.c, Math.max(...q.r)); else pon(q.c, largo(q.x) + largo(q.y) + largo(q.z));
  return { X0, X1, Y0, Y1 };
}
