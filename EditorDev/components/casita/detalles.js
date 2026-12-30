/**
 * (Fase 127) CADA COSITA CON SU DETALLE: lo que antes sólo daba un golpecito igual para todo ahora contesta a su modo. La
 * bola de nieve nieva, el reloj de arena se voltea, la cámara dispara, el perfume rocía, del vinilo salen mariposas…
 *
 * Cada detalle son cuadritos pintados en un lienzo del MISMO tamaño de pixel que el dibujo (con un margen alrededor), encima
 * de él: por eso se inclina, se escala y se voltea con la cosa, y el cuarto en 3D lo pinta igual (`dibuja3d`). Los colores
 * y lo que brilla salen del propio dibujo. Unos cuantos (el vapor de la taza, el difusor) también pasan solitos de vez en
 * cuando. Nada se guarda. Con «menos movimiento» o en Máximo rendimiento no hay partículas (el sonido sí).
 */
import { sinMovimiento } from "../transiciones.js";
import { nivel } from "./graficos.js";
import { enCuarto, inicioDe } from "./cuartos.js";

const az = (n, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const MX = 12, MA = 22, MB = 5;   // (margen del lienzo, en cuadritos: a los lados, arriba y abajo)

/* ── Los cuadritos. Cada uno recibe (p, q, t, u): p(x, y, color, alfa, ancho, alto) pinta; q = { W, H, S, s, col, x, y }
 *    (lo que mide el dibujo, sus datos, la semilla, su color y dónde lo tocaste); t en ms, u de 0 a 1. ── */
const CORAZON = [".#.#.", "#####", "#####", ".###.", "..#.."], NOTA = ["..##", "..#.", "..#.", "##..", "##.."];
const sello = (p, m, x, y, col, a) => m.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === "#") p(x + i, y + j, col, a); });
const vapor = (n = 3, col = "#fffaf4", x0 = 0.5, y0 = 0, alto = 13) => (p, q, t, u) => {
  for (let i = 0; i < n * 2; i++) {
    const v = (t / 1900 + i / (n * 2)) % 1, a = Math.sin(v * Math.PI) * 0.85 * Math.min(1, (1 - u) * 5) * Math.min(1, u * 6);
    const x = q.W * x0 + (az(i, q.s) - 0.5) * q.W * 0.3 + Math.sin(v * 5 + i * 1.9) * 1.7, y = q.H * y0 - v * alto, g = 1 + Math.round(v * 2);
    p(x - g / 2, y, col, a, g + 1, 2); p(x, y - 1, col, a * 0.7, g, 1); p(x + Math.sin(v * 9 + i), y + 2, col, a * 0.5, 1, 1);
  }
};
const rocio = (n = 26, dir = 1) => (p, q, t) => {
  for (let i = 0; i < n; i++) {
    const v = (t - i * 16) / (520 + az(i, q.s) * 420); if (v < 0 || v > 1) continue;
    const an = (az(i, 3) - 0.5) * 1.1 - 0.35, L = (1 - (1 - v) ** 2) * (9 + az(i, 7) * 10);
    p(q.W * 0.5 + dir * (2 + Math.cos(an) * L), q.H * 0.08 + Math.sin(an) * L + v * v * 4, i % 3 ? "#ffffff" : q.col, (1 - v) * 0.85);
  }
};
const petalos = (n = 9, dorado = false) => (p, q, t) => {
  for (let i = 0; i < n; i++) {
    const v = (t - i * 90) / (1500 + az(i, q.s) * 900); if (v < 0 || v > 1) continue;
    const x = q.W * (0.15 + az(i, 5) * 0.7) + Math.sin(v * 7 + i) * 3 + v * 3, y = q.H * (0.05 + az(i, 9) * 0.35) + v * q.H * 0.85, a = v > 0.8 ? (1 - v) * 5 : 1;
    p(x, y, dorado && i % 2 ? "#ffe08a" : q.col, a, Math.sin(v * 16 + i) > 0 ? 2 : 1, 1); p(x, y + 1, q.osc, a * 0.7);
  }
};
const brillos = (n = 6, col = "#fff6d8") => (p, q, t) => {
  for (let i = 0; i < n; i++) {
    const v = (t - i * 130) / 460; if (v < 0 || v > 1) continue;
    const b = q.S.vivos[Math.floor(az(i, q.s) * q.S.vivos.length)] || 0, x = b % q.W, y = (b / q.W) | 0, a = Math.sin(v * Math.PI), g = a > 0.6 ? 2 : 1;
    p(x, y, "#ffffff", a); for (let k = 1; k <= g; k++) { p(x - k, y, col, a * 0.8 / k); p(x + k, y, col, a * 0.8 / k); p(x, y - k, col, a * 0.8 / k); p(x, y + k, col, a * 0.8 / k); }
  }
};
/** Las lucecitas se prenden en ola, una tras otra (sobre lo que ya es luz en su dibujo). */
const ola = (vueltas = 3, col = "#fff2b8") => (p, q, t, u) => {
  const f = Math.sin(Math.min(1, u) * Math.PI) ** 0.5;
  for (const k of q.S.luces) { const x = k % q.W, y = (k / q.W) | 0, a = Math.max(0, Math.sin((x / q.W) * TAU - u * TAU * vueltas + y * 0.08)) ** 4; if (a > 0.08) { p(x, y, col, a * 0.9 * f); if (a > 0.7) { p(x - 1, y, col, 0.28 * f); p(x + 1, y, col, 0.28 * f); p(x, y - 1, col, 0.28 * f); p(x, y + 1, col, 0.28 * f); } } }
};
const nieve = (p, q, t, u) => {
  const R = q.W * 0.34, cx = q.W * 0.5 - 0.5, cy = q.W * 0.46, f = u > 0.85 ? (1 - u) / 0.15 : 1;
  for (let i = 0; i < 30; i++) {
    const r0 = Math.sqrt(az(i, q.s)) * R, an = az(i, 4) * TAU + Math.exp(-t / 900) * 9 * (0.4 + az(i, 8)), cae = Math.max(0, t - 500 - az(i, 2) * 1500) / 1000 * (3 + az(i, 6) * 2.5);
    let x = cx + Math.cos(an) * r0 + Math.sin(t / 420 + i) * 0.7, y = cy + Math.sin(an) * r0 + cae; const tope = cy + Math.sqrt(Math.max(0, R * R - (x - cx) ** 2)) * 0.8;
    y = Math.min(y, tope); if (Math.hypot(x - cx, y - cy) <= R + 0.5) p(x, y, "#ffffff", 0.95 * f);
  }
};
const arena = (p, q, t, u) => { for (let i = 0; i < 9; i++) { const v = (t / 620 + i / 9) % 1; p(q.W * 0.5 - 0.5 + (v > 0.75 ? (az(i, q.s) - 0.5) * (v - 0.75) * 14 : 0), q.H * (0.46 + v * 0.34), i % 2 ? "#f3cf86" : "#d9a85a", (t > 520 ? 1 : 0) * Math.min(1, (1 - u) * 6)); } };
const hojas = (n = 5) => (p, q, t) => {
  for (let i = 0; i < n; i++) {
    const v = (t - i * 110) / 1150; if (v < 0 || v > 1) continue;
    const x = q.W * 0.5 + (az(i, q.s) - 0.5) * q.W * 0.4 + Math.sin(v * 6 + i * 2) * 5, y = -2 - Math.sin(Math.min(1, v * 1.25) * Math.PI * 0.62) * 13 + v * 5, w = Math.abs(Math.cos(v * 9 + i)) > 0.4 ? 5 : 2, a = v > 0.75 ? (1 - v) * 4 : 1;
    p(x, y, "#fff8ea", a, w, 4); p(x, y + 4, "#c9ab86", a, w, 1); if (w > 3) { p(x + 1, y + 1, "#bda58f", a * 0.8, 3, 1); p(x + 1, y + 3, "#bda58f", a * 0.6, 2, 1); }
  }
};
const confeti = (n = 24) => (p, q, t) => {
  const C = ["#ff8fbe", "#ffe08a", "#9fd8f6", "#b9a2e8", "#ffffff"];
  for (let i = 0; i < n; i++) { const s = t / 1000 - az(i, 1) * 0.12; if (s < 0 || s > 1.5) continue; const x = q.W * 0.5 + (az(i, q.s) - 0.5) * 34 * Math.min(1, s * 2.4) + Math.sin(s * 9 + i) * 1.2, y = q.H * 0.15 - (13 + az(i, 5) * 9) * Math.sin(Math.min(1, s * 1.9) * Math.PI / 2) + Math.max(0, s - 0.45) ** 1.5 * 26; p(x, y, C[i % 5], s > 1.2 ? (1.5 - s) * 3 : 1, Math.sin(s * 18 + i) > 0 ? 2 : 1, 1); }
};
const corazones = (n = 3, col = "#ff7fab") => (p, q, t) => { for (let i = 0; i < n; i++) { const v = (t - i * 260) / 1300; if (v < 0 || v > 1) continue; sello(p, CORAZON, q.W * (0.25 + 0.5 * az(i, q.s)) + Math.sin(v * 5 + i) * 2 - 2, 2 - v * 15, i % 2 ? "#ffb3cf" : col, Math.sin(v * Math.PI) ** 0.6); } };
const notas = (n = 4) => (p, q, t) => { for (let i = 0; i < n; i++) { const v = (t - i * 300) / 1200; if (v < 0 || v > 1) continue; sello(p, NOTA, q.W * (0.2 + 0.6 * az(i, q.s)) + Math.sin(v * 6 + i) * 3, 1 - v * 15, i % 2 ? "#c9a2ff" : "#ff9cc4", Math.sin(v * Math.PI) ** 0.6); } };
const mariposas = (n = 4) => (p, q, t) => {
  for (let i = 0; i < n; i++) {
    const v = (t - i * 170) / 2300; if (v < 0 || v > 1) continue;
    const l = i % 2 ? 1 : -1, x = q.W * (0.3 + 0.4 * az(i, q.s)) + l * v * (8 + 9 * az(i, 3)) + Math.sin(v * 13 + i) * 2.4, y = q.H * (0.2 + 0.5 * az(i, 6)) - v * 17 + Math.cos(v * 17 + i) * 2, a = v > 0.8 ? (1 - v) * 5 : 1, ab = Math.sin(t / 52 + i * 2) > 0;
    p(x, y, "#4a2c40", a, 1, 3); if (ab) { p(x - 2, y - 1, q.col, a, 2, 2); p(x + 1, y - 1, q.col, a, 2, 2); p(x - 1, y + 1, q.osc, a); p(x + 1, y + 1, q.osc, a); } else { p(x - 1, y - 1, q.col, a, 1, 2); p(x + 1, y - 1, q.col, a, 1, 2); }
  }
};
const polvo = (n = 6) => (p, q, t) => { for (let i = 0; i < n; i++) { const v = t / (520 + az(i, 1) * 260); if (v > 1) continue; const l = i % 2 ? 1 : -1, g = 1 + Math.round(v * 2); p(q.W * 0.5 + l * (q.W * (0.2 + 0.3 * az(i, q.s)) + v * 5), q.H - 2 - v * 4 * az(i, 4), "#efe2d2", (1 - v) * 0.6, g + 1, g); } };
const anillos = (n = 3, col = "#e9fbff") => (p, q, t) => {
  const cx = q.x ?? q.W / 2, cy = q.y ?? q.H * 0.6;
  for (let i = 0; i < n; i++) { const v = (t - i * 240) / 1100; if (v < 0 || v > 1) continue; const r = 1 + v * Math.min(15, q.W * 0.3), k = Math.max(10, Math.round(r * 5)); for (let j = 0; j < k; j++) { const a = (j / k) * TAU, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.42); if (q.S.tiene(x, y)) p(x, y, Math.sin(a) < 0 ? "#5f9cc4" : col, (1 - v) * 0.85); } }
};
const barrido = (col = "#ffffff") => (p, q, t, u) => { const c = u * 1.5 - 0.25; for (let x = 0; x < q.W; x++) { const a = 1 - Math.abs(x / q.W - c) * 7; if (a <= 0) continue; for (let y = 0; y < q.H; y++) if (q.S.tiene(x, y)) p(x, y, col, a * 0.24); } };
const flash = (p, q, t) => {
  const x = q.W * 0.5, y = q.H * 0.35;
  for (const t0 of [0, 520]) { const v = (t - t0) / 240; if (v < 0 || v > 1) continue; const L = Math.round((1 - v) * 11), a = 1 - v; p(x - L, y, "#ffffff", a, L * 2 + 1, 1); p(x, y - L, "#ffffff", a, 1, L * 2 + 1); p(x - 2, y - 2, "#fff7da", a, 5, 5); for (let k = 1; k < L * 0.7; k++) for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) p(x + i * k, y + j * k, "#fff7da", a * 0.7); }
};
const foto = (p, q, t) => { const v = (t - 700) / 1500; if (v < 0 || v > 1) return; const x = q.W * 0.5 - 4 + v * 7, y = q.H * 0.2 - Math.sin(Math.min(1, v * 1.4) * Math.PI / 2) * 13, a = v > 0.8 ? (1 - v) * 5 : 1; p(x, y, "#fffaf2", a, 9, 11); p(x, y + 11, "#c9ab9a", a, 9, 1); p(x + 1, y + 1, v < 0.45 ? "#3f3440" : "#f7c6d6", a, 7, 7); if (v >= 0.45) sello(p, CORAZON, x + 2, y + 2, "#e4578c", a); };
const letras = (p, q, t) => { for (let i = 0; i < 7; i++) { const v = (t - i * 115) / 700; if (v < 0 || v > 1) continue; const x = q.W * (0.2 + 0.1 * i), y = -1 - v * 11, a = 1 - v; p(x, y, "#4a3140", a, 3, 1); p(x + (i % 3), y + 1, "#4a3140", a, 1, 3); if (i % 2) p(x, y + 3, "#4a3140", a, 3, 1); } };
const gis = (p, q, t, u) => { const n = 64, h = Math.min(n, t / 22), g = q.W * 0.0225, gy = q.H * 0.0215; for (let i = 0; i < h; i++) { const a = (i / n) * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); p(q.W * 0.5 - 0.5 + x * g, q.H * 0.5 + y * gy, i % 5 ? "#ffd3e2" : "#ffffff", u > 0.75 ? (1 - u) * 4 : 0.95); } if (t < 1200) for (let i = 0; i < 4; i++) p(q.W * (0.35 + 0.3 * az(i, Math.floor(t / 90))), q.H * 0.6 + ((t / 30 + i * 5) % 9), "#ffffff", 0.5); };
const humo = (p, q, t) => { for (let i = 0; i < 8; i++) { const v = (t - i * 90) / 1300; if (v < 0 || v > 1) continue; p(q.W * (0.3 + 0.4 * az(i, q.s)) + Math.sin(v * 8 + i) * 1.6, 1 - v * 15, "#d9ccd6", (1 - v) * 0.6, 1 + (v > 0.4), 2); } };
const chispas = (n = 12) => (p, q, t) => { for (let i = 0; i < n; i++) { const v = (t - az(i, 2) * 500) / 620; if (v < 0 || v > 1) continue; const a = az(i, q.s) * TAU, L = v * (6 + 7 * az(i, 5)); p(q.W * 0.5 + Math.cos(a) * L, q.H * 0.4 + Math.sin(a) * L + v * v * 4, i % 3 ? "#ffd76a" : "#fffbe6", 1 - v); } };
const gotas = (n = 7) => (p, q, t) => { for (let i = 0; i < n; i++) { const s = (t - i * 40) / 1000; if (s < 0 || s > 0.7) continue; p((q.x ?? q.W / 2) + (az(i, q.s) - 0.5) * 26 * s, (q.y ?? q.H * 0.5) - 24 * s + 52 * s * s, "#bfeaff", 1 - s, 1, 2); } };

/* ── Cómo se mueve: [momento, ancho, alto, giro, sube, de lado], como en reacciones.js ── */
const M = {
  tiembla: { ms: 620, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.12, 1, 1, 6, -3, 2], [0.28, 1, 1, -7, -4, -2], [0.44, 1, 1, 6, -3, 2], [0.6, 1, 1, -5, -2, -1], [0.8, 1.02, 0.97, 1.5, 0, 0], [1, 1, 1, 0, 0, 0]] },
  brinca: { ms: 620, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.16, 1.07, 0.9, 0, 0, 0], [0.42, 0.96, 1.06, 2.5, -13, 0], [0.66, 1.07, 0.92, 0, 0, 0], [0.82, 0.99, 1.02, -1, -3, 0], [1, 1, 1, 0, 0, 0]] },
  camina: { ms: 1700, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.12, 1, 1, 7, -3, 4], [0.24, 1, 1, -7, 0, 8], [0.36, 1, 1, 7, -3, 12], [0.48, 1, 1, 0, 0, 14], [0.6, 1, 1, -7, -3, 10], [0.72, 1, 1, 7, 0, 6], [0.86, 1, 1, -7, -3, 2], [1, 1, 1, 0, 0, 0]] },
  rueda: { ms: 1500, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.3, 1, 1, -1.5, 0, 16], [0.42, 1.01, 0.99, 1, 0, 18], [0.8, 1, 1, 1, 0, -3], [1, 1, 1, 0, 0, 0]] },
  pendulo: { ms: 1500, pie: "50% 0%", c: [[0, 1, 1, 0, 0, 0], [0.13, 1, 1, 5, 0, 0], [0.33, 1, 1, -4, 0, 0], [0.53, 1, 1, 2.8, 0, 0], [0.72, 1, 1, -1.6, 0, 0], [0.88, 1, 1, 0.7, 0, 0], [1, 1, 1, 0, 0, 0]] },
  mece: { ms: 1700, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.14, 1, 1, 4.6, 0, 0], [0.34, 1, 1, -3.6, 0, 0], [0.54, 1, 1, 2.3, 0, 0], [0.74, 1, 1, -1.2, 0, 0], [1, 1, 1, 0, 0, 0]] },
  cabecea: { ms: 1300, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.16, 1, 1, 6, 0, 0], [0.34, 1, 1, -5, 0, 0], [0.52, 1, 1, 5, 0, 0], [0.7, 1, 1, -4, 0, 0], [1, 1, 1, 0, 0, 0]] },
  voltea: { ms: 900, pie: "50% 50%", c: [[0, 1, 1, 0, 0, 0], [0.12, 1, 1, -9, -4, 0], [0.62, 1, 1, 190, -9, 0], [0.8, 1.03, 0.97, 178, 0, 0], [1, 1, 1, 180, 0, 0]], gira: true },
  infla: { ms: 760, pie: "50% 100%", c: [[0, 1, 1, 0, 0, 0], [0.14, 1.1, 0.78, 0, 0, 0], [0.4, 0.95, 1.09, 0, -2, 0], [0.66, 1.03, 0.97, 0, 0, 0], [1, 1, 1, 0, 0, 0]] },
  onda: { ms: 700, pie: "50% 50%", c: [[0, 1, 1, 0, 0, 0], [0.25, 1.02, 0.96, 0, 0, 0], [0.55, 0.99, 1.03, 0, 0, 0], [1, 1, 1, 0, 0, 0]] },
};
const V = (...L) => L.map(([ms, n, volumen = 0.4, op = {}]) => [ms, n, { volumen, ...op }]);
/** Qué hace cada cosa: [cuál, { ms, pinta: [cuadritos], m: movimiento, s: sonidos, cara, solo: cada cuánto pasa solito }] */
const DETALLE = [
  [/^(taza|taza_cafe|tetera|juego_te)$/, { ms: 3600, pinta: [vapor(3)], s: V([0, "mesa", 0.35], [90, "cafe", 0.2]), cara: "sonriente", solo: 1 }],
  [/^difusor$/, { ms: 3800, pinta: [vapor(5, "#efe6ff", 0.5, 0, 18)], s: V([0, "regadera", 0.12]), cara: "sonriente", solo: 1 }],
  [/^perfumes$/, { ms: 1500, pinta: [rocio(28, 1), brillos(4)], m: M.tiembla, s: V([0, "regar", 0.25], [420, "campanita", 0.14]), cara: "enamorado" }],
  [/^(vaso_agua|vaso_jugo|copa|jarron_vidrio|botecito_cucharas|especiero)$/, { ms: 1000, pinta: [brillos(4)], m: M.cabecea, s: V([0, "campanita", 0.22, { tono: 1.35 }], [260, "campanita", 0.1, { tono: 1.6 }]) }],
  [/^bola_nieve$/, { ms: 5200, pinta: [nieve], m: M.tiembla, s: V([60, "telescopio", 0.4], [900, "telescopio", 0.25, { tono: 0.84 }]), cara: "sorpresa" }],
  [/^reloj_arena$/, { ms: 4600, pinta: [arena], m: M.voltea, s: V([0, "whoosh", 0.2], [640, "tok", 0.25], [900, "hojas", 0.12]) }],
  [/^maneki$/, { ms: 1500, pinta: [chispas(16), brillos(5, "#ffe08a")], m: M.cabecea, s: V([0, "campanita", 0.4], [240, "ding", 0.2], [480, "campanita", 0.25, { tono: 1.2 }]), cara: "feliz" }],
  [/^robotito$/, { ms: 1700, pinta: [notas(3)], m: M.camina, s: V([0, "consola", 0.25], [820, "consola", 0.18, { tono: 1.3 }]), cara: "feliz" }],
  [/^dino$/, { ms: 1700, pinta: [polvo(8)], m: M.camina, s: V([0, "guau", 0.35, { tono: 0.45 }], [420, "tok", 0.2, { tono: 0.6 }], [820, "tok", 0.2, { tono: 0.6 }]), cara: "sorpresa" }],
  [/^(carrito|carretilla)$/, { ms: 1500, pinta: [polvo(6)], m: M.rueda, s: V([0, "hojas", 0.2, { tono: 0.7 }], [600, "tok", 0.2]) }],
  [/^camara_foto$/, { ms: 2300, pinta: [flash, foto], m: M.infla, s: V([0, "interruptor", 0.5], [120, "clic", 0.35], [700, "hoja", 0.3]), cara: "guino", ambos: true }],
  [/^maquina_escribir$/, { ms: 1600, pinta: [letras], m: M.onda, s: V(...[0, 115, 230, 345, 460, 575, 690].map((t, i) => [t, "tic", 0.5, { tono: 0.8 + 0.07 * (i % 3) }]), [900, "ding", 0.25]) }],
  [/^joyero$/, { ms: 2000, pinta: [brillos(9), notas(4)], m: M.onda, s: V([0, "clic", 0.25], [160, "piano", 0.22, { nota: 84 }], [440, "piano", 0.2, { nota: 88 }], [720, "piano", 0.2, { nota: 91 }], [1000, "piano", 0.2, { nota: 88 }], [1280, "piano", 0.22, { nota: 96 }]), cara: "enamorado" }],
  [/^caracolas$/, { ms: 1700, pinta: [gotas(6), brillos(3)], m: M.onda, s: V([0, "agua", 0.35, { tono: 0.55 }], [700, "agua", 0.2, { tono: 0.5 }]), cara: "sonriente" }],
  [/^(cubo_colores|frutero)$/, { ms: 700, pinta: [polvo(4)], m: M.brinca, s: V([0, "levantar", 0.3], [410, "tok", 0.3]) }],
  [/^(libros_pila|libros_fila|libro_abierto|calendario|corcho)$/, { ms: 1700, pinta: [hojas(5)], m: M.onda, s: V([0, "libro", 0.5], [340, "hoja", 0.2]) }],
  [/^(cojin)$/, { ms: 1500, pinta: [petalosBlancos], m: M.infla, s: V([0, "poof", 0.22, { tono: 0.8 }]) }],
  [/^(luces|farolitos|guirnalda|guirnalda_foquitos|cortina_foquitos|luces_fachada|estrellas_luz|farolito_pared|arbolito|banderines)$/, { ms: 2600, pinta: [ola(3)], s: V([0, "telescopio", 0.35], [600, "telescopio", 0.2, { tono: 1.12 }]), cara: "sonriente" }],
  [/^(lampara_nube|estrellas|velas)$/, { ms: 2200, pinta: [ola(2), brillos(5)], m: M.onda, s: V([0, "telescopio", 0.3]), cara: "sonriente" }],
  [/^pastel_cumple$/, { ms: 2000, pinta: [confeti(30), humo], m: M.infla, s: V([0, "viento", 0.2, { tono: 1.6 }], [160, "regalito", 0.4], [420, "aplauso", 0.25]), cara: "feliz", ambos: true }],
  [/^(pay|panquecito)$/, { ms: 3000, pinta: [vapor(3)], m: M.infla, s: V([0, "mesa", 0.3]), cara: "feliz", solo: 0.4 }],
  [/^(fotos|portarretrato|guirnalda_foto|poster|vinilo_corazones|letrero|pizarra_pareja)$/, { ms: 2100, pinta: [corazones(4)], m: M.pendulo, s: V([0, "beso", 0.22], [260, "hoja", 0.2]), cara: "enamorado" }],
  [/^pizarra_amor$/, { ms: 3600, pinta: [gis], s: V([0, "pincel", 0.4], [420, "pincel", 0.35], [840, "pincel", 0.3]), cara: "enamorado" }],
  [/^cuadro_gatito$/, { ms: 1500, pinta: [corazones(2)], m: M.pendulo, s: V([0, "miau", 0.25, { tono: 1.2 }]), cara: "sonriente" }],
  [/^(cuadro|cuadro_paisaje|cuadro_bodegon|platos_pared|macrame_pared|letrero_bienvenida|repisa|repisa_madera|repisa_frasco|espejo_sol|espejo_redondo|espejo_ovalado|toallero|plato_deco)$/, { ms: 1500, pinta: [brillos(3)], m: M.pendulo, s: V([0, "tok", 0.22, { tono: 1.3 }]) }],
  [/^(vinilo_mariposas)$/, { ms: 2900, pinta: [mariposas(7)], s: V([0, "crecer", 0.25]), cara: "sorpresa" }],
  [/^(vinilo_luna)$/, { ms: 1700, pinta: [brillos(10, "#fff2c4")], s: V([0, "telescopio", 0.4]), cara: "enamorado" }],
  [/^(corona_flores|corona_puerta)$/, { ms: 2600, pinta: [petalos(10, true)], m: M.pendulo, s: V([0, "hojas", 0.35]), cara: "sonriente" }],
  [/^(ficus|suculenta|bonsai|helecho_colgante|sansevieria|palmera_interior|orquidea|lavanda|cactus_flor|pothos|vinilo_rama|macizo|arbusto|camino_flores|camino_flores_v)$/, { ms: 2600, pinta: [petalos(9)], m: M.mece, s: V([0, "hojas", 0.45], [380, "hojas", 0.2, { tono: 1.2 }]) }],
  [/^(rio|rio_v|rio_curva|rio_curva_a|laguito|bebedero)$/, { ms: 1700, pinta: [anillos(3), gotas(8)], s: V([0, "charco", 0.35]), solo: 0.8 }],
  [/^(alfombra|tapete|tapete_redondo|alfombra_rayas)$/, { ms: 900, pinta: [barrido(), polvo(8)], m: M.onda, s: V([0, "hojas", 0.25, { tono: 0.6 }]) }],
  [/^(camino_tierra|camino_tierra_v|camino_piedritas|camino_piedritas_v|camino_ladrillo|camino_ladrillo_v|camino_madera|camino_madera_v|puentecito|puentecito_h)$/, { ms: 800, pinta: [polvo(8)], s: V([0, "paso", 0.6], [170, "paso2", 0.6]) }],
  [/^(hongo_casita|cerquita|letrerito|sombrilla)$/, { ms: 1700, pinta: [brillos(6, "#ffe08a"), polvo(4)], m: M.mece, s: V([0, "pop", 0.35], [180, "tok", 0.2]), cara: "sonriente" }],
  [/^pajarera$/, { ms: 2200, pinta: [petalosBlancos, notas(3)], m: M.mece, s: V([0, "pio", 0.5], [520, "pio", 0.35, { tono: 1.15 }]), cara: "sorpresa" }],
  [/^casita_perro$/, { ms: 900, pinta: [polvo(6)], m: M.brinca, s: V([0, "guau", 0.4]), cara: "feliz" }],
  [/^platito_gatito$/, { ms: 1000, pinta: [brillos(3)], m: M.cabecea, s: V([0, "frasco", 0.4], [200, "campanita", 0.15]), gato: true }],
  [/^(maletas|cesta_mimbre|buzon_pared)$/, { ms: 700, pinta: [polvo(5)], m: M.brinca, s: V([0, "buzon", 0.4], [410, "tok", 0.25]) }],
  [/^(biombo|perchero|paraguero|escalera_mantas)$/, { ms: 1700, pinta: [polvo(4)], m: M.mece, s: V([0, "ropero", 0.2], [260, "tok", 0.15]) }],
  [/^(alacena|estante|vitrina|mueble_bajo|mesita_redonda)$/, { ms: 1200, pinta: [brillos(5)], s: V([0, "abrir", 0.3], [220, "campanita", 0.12, { tono: 1.4 }]) }],
];
function petalosBlancos(p, q, t) { for (let i = 0; i < 7; i++) { const v = (t - i * 70) / (1100 + az(i, q.s) * 500); if (v < 0 || v > 1) continue; const x = q.W * 0.5 + (az(i, 5) - 0.5) * (q.W * 0.7 + v * 14) + Math.sin(v * 8 + i) * 2, y = q.H * 0.2 - Math.sin(Math.min(1, v * 2) * Math.PI / 2) * 9 + v * v * (q.H * 0.7 + 8), a = v > 0.8 ? (1 - v) * 5 : 0.95; p(x, y, "#fffdf8", a, 3, 1); p(x + 1, y + 1, "#e6d8dc", a, 2, 1); } }
const memo = new Map();
export const detalleDe = (k) => { if (!memo.has(k)) memo.set(k, DETALLE.find(([re]) => re.test(k))?.[1] || null); return memo.get(k); };

/** Lo que dice el dibujo: qué cuadritos tiene, cuáles son luz, cuáles los más vivos y de qué color es. */
const leidos = new WeakMap();
function leer(im) {
  const W = im.naturalWidth || im.width, H = im.naturalHeight || im.height, q0 = leidos.get(im); if (q0 && q0.src === im.src) return q0;
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }); let D;
  try { x.drawImage(im, 0, 0); D = x.getImageData(0, 0, W, H).data; } catch (e) { return null; }
  const luces = [], vivos = [], cubo = new Map();
  for (let k = 0, i = 0; k < W * H; k++, i += 4) {
    if (D[i + 3] < 200) continue;
    const r = D[i], g = D[i + 1], b = D[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (l > 176 && r > 214 && g > 168) luces.push(k); if (l > 118) vivos.push(k);
    // (Su color: el más encendido que más se repite; en las plantas con flor, el de la flor y no el verde.)
    if (mx - mn > 54 && l > 90 && l < 226) { const h = (r >> 5) + "," + (g >> 5) + "," + (b >> 5), v = cubo.get(h) || [0, 0, 0, 0]; const w = g >= mx ? 0.35 : 1; v[0] += w; v[1] += r * w; v[2] += g * w; v[3] += b * w; cubo.set(h, v); }
  }
  let m = [1, 226, 170, 190]; for (const v of cubo.values()) if (v[0] > m[0]) m = v;
  const C = [m[1] / m[0], m[2] / m[0], m[3] / m[0]], css = (f) => `rgb(${C.map((v) => Math.round(lim(v * f, 0, 255))).join(",")})`;
  const S = { src: im.src, W, H, luces: luces.length > 900 ? luces.filter((_, i) => i % 3 === 0) : luces, vivos: vivos.length ? vivos : [0], col: css(1.08), osc: css(0.72), tiene: (a, b) => a >= 0 && b >= 0 && a < W && b < H && D[((b | 0) * W + (a | 0)) * 4 + 3] > 120 };
  leidos.set(im, S); return S;
}

export class Detalles {
  constructor(j) { this.j = j; this.act = new Map(); this.raf = 0; this.t = 0; this.prox = 0; }
  prender() { clearInterval(this.t); this.t = setInterval(() => { try { this._solitos(); } catch (e) { /* un detallito no tumba la casita */ } }, 1500); }
  apagar() { clearInterval(this.t); cancelAnimationFrame(this.raf); this.raf = 0; for (const a of this.act.values()) a.cv.remove(); this.act.clear(); }
  get puede() { return !sinMovimiento() && nivel(this.j.gfx) >= 1; }
  get moviendo() { return this.act.size > 0; }
  /** Lo tocaron. `mio`: lo toqué yo (se le avisa a mi amorcito, que ve y oye lo mismo). Regresa si tenía su detalle. */
  toca(r, mio = true, X = null) {
    const D = r?.d && detalleDe(r.d.k), j = this.j; if (!D || !r.n?.isConnected) return false;
    if (mio && !j.solo) j._mandarYo({ ev: { k: "detalle", t: String(r.o.id) } });
    if (r.o.c === j.vistaCuarto) for (const [ms, n, op] of D.s || []) setTimeout(() => j.vivo && j.sonar(n, mio ? op : { ...op, volumen: op.volumen * 0.7 }), ms);
    if (D.m) j.reacciones?.responde(r, 1, D.m); else j.reacciones?.responde(r, 0.6);
    this._pon(r, D, X);
    if (D.ambos) for (const m of [j.yo, j.suyo]) if (m && !m.n.hidden && enCuarto(m.gx).c === r.o.c) { j.animador?.mirar(m, r.gx, 1200); j.animador?.siente(m, D.cara, 1600); }
    if (D.gato && mio) j.gatitos?.come(r);
    return true;
  }
  cara(k) { return detalleDe(k)?.cara; }
  _pon(r, D, X = null, f = 1) {
    if (!this.puede || !D.pinta?.length || r._vuelo) return;
    const im = r.n.querySelector(":scope > .ca-obj-arte > :is(img.ca-plana, img.ca-girado)"); if (!im?.complete || !im.naturalWidth || !im.offsetWidth) return;
    const S = leer(im); if (!S) return;
    this.act.get(r.o.id)?.cv.remove();
    const cv = document.createElement("canvas"), e = im.offsetWidth / S.W; cv.width = S.W + MX * 2; cv.height = S.H + MA + MB; cv.className = "ca-detalle"; cv.setAttribute("aria-hidden", "true");
    Object.assign(cv.style, { left: im.offsetLeft - MX * e + "px", top: im.offsetTop - MA * e + "px", width: cv.width * e + "px", height: cv.height * e + "px" });
    im.parentElement.append(cv);
    let x = null, y = null; if (X) { const B = im.getBoundingClientRect(); if (B.width) { x = ((X.x - B.left) / B.width) * S.W; y = ((X.y - B.top) / B.height) * S.H; if (r.o.f) x = S.W - x; if (!S.tiene(x, y)) x = y = null; } }
    if (x == null && f < 1) { const k = S.vivos[Math.floor(Math.random() * S.vivos.length)]; x = k % S.W; y = (k / S.W) | 0; }   // (solito: en cualquier parte)
    this.act.set(r.o.id, { r, D, cv, c: cv.getContext("2d"), q: { W: S.W, H: S.H, S, s: Math.random() * 90, col: S.col, osc: S.osc, x, y }, t0: performance.now(), ult: 0, f });
    if (!this.raf) this.raf = requestAnimationFrame((t) => this._cuadro(t));
  }
  _cuadro(t) {
    this.raf = 0; if (!this.j.vivo) return;
    for (const [id, a] of this.act) {
      const T = t - a.t0, u = T / a.D.ms;
      if (u >= 1 || !a.cv.isConnected) { a.cv.remove(); this.act.delete(id); continue; }
      if (t - a.ult < 48) continue; a.ult = t;   // (a unos 20 cuadros por segundo, como los sprites)
      const c = a.c; c.clearRect(0, 0, a.cv.width, a.cv.height);
      const p = (x, y, col, al = 1, w = 1, h = 1) => { if (al <= 0.02) return; c.globalAlpha = Math.min(1, al * a.f); c.fillStyle = col; c.fillRect(Math.round(x) + MX, Math.round(y) + MA, w, h); };
      for (const f of a.D.pinta) f(p, a.q, Math.max(0, T), lim(u, 0, 1));
    }
    if (this.j.vista3d?.abierta) this.j.vista3d.sucio = true;
    if (this.act.size) this.raf = requestAnimationFrame((q) => this._cuadro(q));
  }
  /** En el cuarto en 3D: encima de su dibujo, que mide w × h y empieza en (x, y). */
  dibuja3d(ctx, r, x, y, w, h) {
    const a = this.act.get(r.o.id); if (!a) return;
    const ex = w / a.q.W, ey = h / a.q.H, s = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    ctx.drawImage(a.cv, x - MX * ex, y - MA * ey, a.cv.width * ex, a.cv.height * ey); ctx.imageSmoothingEnabled = s;
  }
  /** Solitos, de vez en cuando: el vapor de la taza, la niebla del difusor, una ondita en el agua. */
  _solitos() {
    const j = this.j, t = performance.now(); if (!j.vivo || document.hidden || j.editando || !this.puede || t < this.prox || this.act.size > 2) return;
    this.prox = t + 2600 + Math.random() * 3600;
    const v = j.vistaN, k = j.k || 1, X0 = inicioDe(j.vistaCuarto), L = [];
    for (const r of j.objs.values()) { if (r.o.c !== j.vistaCuarto || (r.o.e?.dano | 0) || r.n.hidden || this.act.has(r.o.id)) continue; const D = detalleDe(r.d.k); if (!D?.solo || (v && r.v && (r.v.x - X0 < v.scrollLeft / k - 60 || r.v.x - X0 > (v.scrollLeft + v.clientWidth) / k + 60))) continue; if (Math.random() < D.solo) L.push([r, D]); }
    if (L.length) { const [r, D] = L[Math.floor(Math.random() * L.length)]; this._pon(r, { ...D, pinta: [D.pinta[0]] }, null, 0.72); }
  }
}
