/**
 * EL PATIO Y OTRAS COSAS, REDONDAS DE VERDAD (Fase 124): la alberca, el trampolín, la fogata y la fuente eran un óvalo
 * pintado: de lado se volvían un bloque. Ahora tienen su orilla dibujada, su tapa (el agua, la lona, las cenizas) y dan
 * la vuelta completas. Y con ellas, en pixel cuadrito por cuadrito: la mesa de picnic, el camastro, el gnomo, el
 * trapeador con su cubeta, la aspiradora, la carretilla, la jardinera, la casita del perrito, la maquinita, el buzón y la
 * jaula del hámster.
 *
 * Miden lo mismo que antes y conservan sus colores, sus lugares para sentarse, lo que hacen y sus partes vivas.
 */
import { pix, PAL, rampa, rects } from "./pixel.js";
import { lienzo, hash, R } from "./lienzo.js";
import { svg } from "./arte.js";
import { conVivo } from "./cocina75.js";

/** Lo que mide el óvalo de una tapa redonda: 0 en el centro, 1 en la orilla (rx, rz en cuadritos). */
const ov = (u, z, W, D, rx, rz) => Math.hypot((u + 0.5 - W / 2) / rx, (z + 0.5 - D / 2) / rz);
const giroDe = (u, z, W, D) => Math.atan2((z + 0.5 - D / 2) / D, (u + 0.5 - W / 2) / W);

/* ═══ La alberca inflable (56 × 23): tres aros con sus lunares y el agua adentro ═══ */
const ALB = { W: 56, D: 30, y: 13 };
function alberca() {
  const L = lienzo(56, 23), y = ALB.y;
  for (let k = 0; k < 3; k++) {
    const a = y + k * 3;
    L.caja(0, a, 55, a, k ? "]" : "{"); L.caja(0, a + 1, 55, a + 1, "["); L.caja(0, a + 2, 55, a + 2, ")");
    L.caja(42, a + 1, 55, a + 1, ")", "["); L.caja(0, a + 1, 2, a + 1, ")", "["); L.caja(5, a + 1, 17, a + 1, "]", "["); for (const [x0, x1] of [[0, 3], [51, 55]]) { L.caja(x0, a, x1, a, "[", "{]"); }
  }
  // Los lunares del aro de en medio, y su válvula.
  for (let x = 6; x < 52; x += 7) { L.caja(x, y + 3, x + 1, y + 4, "#"); L.pon(x + 1, y + 4, "k"); }
  L.caja(4, 22, 51, 22, "("); L.caja(41, y + 7, 42, y + 7, "#"); L.pon(43, y + 7, "k");
  return L.filas();
}
function tapaAlberca(u, z, W, D, v, g = 0) {
  if (v !== ALB.y) return ")";
  const q = ov(u, z, W, D, 28, 15), i = ov(u, z, W, D, 24, 11), dz = g === 90 ? u + 0.5 - W / 2 : g === 270 ? W / 2 - u - 0.5 : g ? D / 2 - z - 0.5 : z + 0.5 - D / 2;
  if (i > 1) { const t = (1 - q) / Math.max(0.02, 1 - q + (i - 1)); return t < 0.18 ? "[" : t < 0.36 ? "]" : t < 0.66 ? "{" : t < 0.84 ? "]" : ")"; }
  // Atrás se ve la pared de adentro; adelante, la sombra de la orilla en el agua.
  if (dz > 0 && i > 0.8) return i > 0.9 ? "(" : ")";
  if (i > 0.86) return "R";
  // Ondas largas y tranquilas (a lo ancho de la alberca, aunque esté girada) y unos cuantos brillitos.
  const w = Math.sin(Math.hypot((u - 20) * 0.55, (z - 12) * 1.05) * 0.95);
  return w > 0.93 && hash(u >> 2, z) > 0.3 ? "Q" : w > 0.5 ? "P" : hash(u, z * 3) < 0.012 ? "#" : "S";
}
/** Un patito de hule (de 9 × 8 cuadritos). */
const PATITO = ["..????...", ".?!!!!!..", ".?!0!!UU.", ".?!!!!T..", "?!!!!!!!9", "!!??!!!99", "!!!!!!999", ".999999.."];
const OLAS = [[14, 6, 5], [24, 5, 7], [38, 7, 6], [10, 8, 4], [20, 9, 8], [33, 10, 6], [43, 9, 4]].map(([x, y, w]) => R(x * 4, y * 4, w * 4, 4, "#fff", ' opacity=".62"') + R((x + 1) * 4, y * 4 + 4, (w - 3) * 4, 4, "#fff", ' opacity=".3"')).join("");
/** Lo de enfrente de la alberca (tapa al que se baña): el agua de adelante y sus aros, con su curva. */
function frenteAlberca(e, C) {
  const F = alberca(), { W, D, y } = ALB, G = lienzo(56, 23), ag = [];
  for (let u = 0; u < W; u++) {
    const t = Math.min(1, Math.abs((u + 0.5 - 28) / 28)), z = (D / 2) * (1 - Math.sqrt(1 - t * t)), s = Math.floor(z * 0.36 + 0.2);
    for (let v = 22; v >= y; v--) if (F[v][u] !== ".") G.pon(u, v - s, F[v][u]);
    const ti = Math.abs((u + 0.5 - 28) / 24);
    if (ti < 1) { const zi = D / 2 - 11 * Math.sqrt(1 - ti * ti), si = Math.floor(zi * 0.36); G.pon(u, y - 1 - s, "{"); G.pon(u, y - si, ")", "."); if (y - si - 1 >= 9) ag.push([u, 9, 1, y - si - 9]); }
  }
  return svg(224, 92, `<g class="alb-frente" shape-rendering="crispEdges">${ag.map(([x, a, w, h]) => R(x * 4, a * 4, w * 4, h * 4, "#8fd8ff", ' opacity=".55"')).join("")}${rects(G.filas(), { ...PAL, ...rampa(C || "#8fd0ff") })}</g>`);
}

/* ═══ El trampolín (43 × 15): el colchón de la orilla, sus resortes, la lona y seis patas ═══ */
function trampolin() {
  const L = lienzo(43, 15);
  L.caja(1, 4, 41, 4, "{"); L.caja(0, 5, 42, 5, "["); L.caja(0, 6, 42, 6, ")"); L.caja(1, 7, 41, 7, "("); L.caja(2, 8, 40, 8, "i"); L.caja(2, 8, 12, 8, "j");
  for (let x = 6; x < 42; x += 8) { L.pon(x, 4, "["); L.pon(x, 5, ")"); L.pon(x, 6, "("); }
  for (const x of [2, 11, 30, 39]) { L.caja(x, 9, x, 14, "i"); L.caja(x + 1, 9, x + 1, 14, "h"); L.pon(x, 9, "g"); L.pon(x + 1, 9, "g"); L.caja(x, 14, x + 1, 14, "0"); L.pon(x, 11, "j"); }
  return L.filas();
}
const PATAS_T = [0, 1, 2, 3, 4, 5].map((k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)]);
const solidoT = (u, v, z, W, H, D) => (v < 9 ? null : PATAS_T.some(([c, s]) => Math.abs(u + 0.5 - W / 2 - c * (W / 2 - 2.5)) <= 1.05 && Math.abs(z + 0.5 - D / 2 - s * (D / 2 - 1.5)) <= 1.05));
function tapaTrampolin(u, z, W, D, v, g = 0) {
  if (v > 4) return v < 8 ? ")" : "i";
  const q = ov(u, z, W, D, W / 2, D / 2), a = giroDe(u, z, W, D), n = ((a / Math.PI) * 6 + 12) % 1;
  if (q > 0.8) return n < 0.07 ? ")" : q > 0.95 ? "]" : q > 0.86 ? "{" : "]";
  if (q > 0.7) return ((a / Math.PI) * 24 + 48) % 1 < 0.45 ? "j" : "%";
  // La lona, con su brillo tejido y la estrella del centro.
  const du = u + 0.5 - W / 2, dz = z + 0.5 - D / 2, lado = g % 180, x = lado ? dz : du, y = (lado ? (g === 90 ? du : -du) : g ? -dz : dz) * 0.62, r = Math.hypot(x / 6.2, y / 6.2), an = Math.atan2(y, x) - Math.PI / 2, pico = 0.42 + 0.58 * Math.pow(Math.abs(Math.cos(an * 2.5)), 1.6);
  if (r < pico) return r < pico - 0.3 ? "?" : "!";
  if (q > 0.64) return "&";
  return (u + z) % 4 === 0 && z % 2 ? "&" : hash(u, z) < 0.06 ? "h" : "%";
}

/* ═══ La fogata (29 × 22): el anillo de piedras, la leña en tipi y sus llamas ═══ */
function fogata() {
  const L = lienzo(29, 22);
  // Adentro, oscuro (el hueco entre los leños), y los leños recargados en tipi, cada uno con su filo de luz y su sombra.
  for (let y = 9; y <= 17; y++) { const w = Math.round((y - 8) * 0.95); L.caja(14 - w, y, 14 + w, y, "0"); }
  const leno = (x0, x1, y1) => { for (let y = y1; y <= 17; y++) { const x = Math.round(x1 + ((x0 - x1) * (y - y1)) / (17 - y1)); L.pon(x - 1, y, "e"); L.pon(x, y, (y * 5 + x0) % 7 === 0 ? "b" : "d"); L.pon(x + 1, y, "b"); L.pon(x + 2, y, "0", "ecdb"); } L.caja(x1 - 1, y1 - 1, x1 + 1, y1 - 1, "f"); L.pon(x1, y1 - 1, "e"); };
  leno(23, 15, 8); leno(5, 14, 8); leno(18, 13, 6); leno(11, 16, 6);
  for (const [x, c] of [[8, "T"], [14, "U"], [15, "V"], [21, "T"]]) L.pon(x, 17, c, "0");
  // Las piedras de la orilla, cada una con su luz, su cuerpo y su sombra.
  L.caja(1, 18, 27, 21, "h");
  [[1, 4, 0], [6, 5, 1], [12, 5, 0], [18, 4, 1], [23, 5, 0]].forEach(([x, w, k]) => { L.caja(x + 1, 18, x + w - 2, 18, "k"); L.caja(x, 19, x + w - 1, 20, "j"); L.caja(x, 19, x + 1, 19, "k"); L.caja(x + w - 1, 19, x + w - 1, 20, "i"); L.caja(x, 21, x + w - 1, 21, "i"); if (k) L.pon(x + 2, 20, "i"); });
  L.pon(1, 21, "."); L.pon(27, 21, "."); L.pon(1, 18, "."); L.pon(27, 18, ".");
  return L.filas();
}
function tapaFogata(u, z, W, D, v) {
  if (v < 18) return "e";
  const q = ov(u, z, W, D, W / 2 - 1, D / 2), a = giroDe(u, z, W, D), n = ((a / Math.PI) * 6 + 12), f = n % 1;
  if (q > 0.7) return f < 0.12 ? "g" : q > 0.93 ? "j" : q < 0.76 ? "i" : f < 0.4 ? "k" : (n | 0) % 3 ? "j" : "k";
  if (q > 0.6) return "g";
  const h = hash(u, z); return h < 0.1 ? "T" : h < 0.15 ? "U" : h < 0.4 ? "&" : h < 0.5 ? "h" : "%";
}
/** Las llamas: tres cuadros que se turnan (de abajo a arriba: naranja, ámbar y la lengüita clara). */
const llama = (k) => {
  const L = lienzo(29, 16), an = [3, 5, 6, 6, 6, 5, 5, 4, 3, 2, 1, 1][0];
  const forma = [[1, 2, 3, 4, 5, 6, 6, 6, 5, 4], [1, 1, 2, 4, 4, 5, 6, 6, 6, 4], [1, 2, 2, 3, 5, 5, 6, 6, 5, 4]][k], dx = [[1, 1, 0, 0, -1, -1, 0, 0, 0, 0], [-1, -1, -1, 0, 0, 1, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, -1, 0, 0, 0]][k];
  forma.forEach((w, i) => { const y = 3 + i, c = 14 + dx[i]; L.caja(c - w, y, c + w, y, "U"); L.pon(c - w, y, "T"); L.pon(c + w, y, "T"); if (i > 2) L.caja(c - w + 2, y, c + w - 2, y, "V"); if (i > 5) L.caja(c - w + 4, y, c + w - 4, y, "W"); });
  for (const [x, y] of [[[9, 2], [19, 4], [13, 0]], [[18, 1], [8, 5], [15, 1]], [[10, 4], [20, 2], [14, 1]]][k]) L.pon(x, y, "V");
  return an && L.filas();
};
const BRASAS = `<g class="brasas">${[[9, 13], [12, 14], [15, 13], [18, 14], [20, 13], [11, 12], [17, 12]].map(([x, y], i) => R(x * 4, y * 4, 8, 4, i % 2 ? "#ff8a3d" : "#ffb43c")).join("")}</g>`;
const FUEGO_F = `<g class="fuego">${[0, 1, 2].map((k) => `<g class="px3-${k + 1}">${rects(llama(k), PAL)}</g>`).join("")}</g>`;

/* ═══ La fuente (39 × 36): la pileta con sus gajos, la columna torneada y el plato de arriba ═══ */
const PAL_FUENTE = { k: "#f1f5fa", j: "#cfd8e6", i: "#b3bfd1", h: "#8c9ab2", g: "#66738d" };
function fuente() {
  const L = lienzo(39, 36), fila = (y, a, c) => { const b = 38 - a, w = b - a + 1; for (let x = a; x <= b; x++) { const t = (x - a) / w; L.pon(x, y, c || (t < 0.12 ? "j" : t < 0.3 ? "k" : t < 0.66 ? "j" : t < 0.86 ? "i" : "h")); } };
  // La pileta: el labio de arriba, la panza con sus gajos y su base.
  fila(27, 1, "k"); fila(28, 0); fila(29, 0, "i"); fila(30, 2); fila(31, 3); fila(32, 4); fila(33, 5); fila(34, 3); fila(35, 2, "h");
  for (let x = 4; x < 36; x += 4) for (let y = 30; y <= 33; y++) L.pon(x + (y > 32 && x < 19 ? 1 : 0) - (y > 32 && x > 19 ? 1 : 0), y, y === 30 ? "g" : "h", "jkih"); L.caja(4, 30, 34, 30, "h", "jki"); L.caja(6, 33, 32, 33, "h", "jki"); L.caja(3, 34, 12, 34, "k");
  // Musgo y una hojita en la piedra (lleva años ahí).
  for (const [x, y, c] of [[7, 29, "r"], [8, 29, "s"], [8, 30, "q"], [29, 31, "r"], [30, 31, "q"], [30, 32, "q"], [25, 34, "r"], [26, 34, "s"]]) L.pon(x, y, c);
  // La columna torneada.
  for (let y = 18; y <= 26; y++) fila(y, y === 21 || y === 22 ? 15 : y === 26 || y === 18 ? 15 : y === 20 || y === 23 ? 16 : 17); fila(24, 17); L.caja(15, 26, 23, 26, "i"); L.caja(16, 23, 22, 23, "i");
  // El plato de arriba y su boquilla.
  fila(13, 9, "k"); fila(14, 9); fila(15, 11); fila(16, 13, "i"); fila(17, 15, "h"); fila(12, 17); fila(11, 18, "k"); L.pon(20, 12, "h");
  return L.filas();
}
function tapaFuente(u, z, W, D, v, g = 0) {
  const r = Math.hypot(u + 0.5 - W / 2, ((z + 0.5 - D / 2) * W) / D), atras = g === 90 ? u + 0.5 > W / 2 : g === 270 ? u + 0.5 < W / 2 : g ? z + 0.5 < D / 2 : z + 0.5 > D / 2;
  if (v === 27) { if (r > 18) return "j"; if (r > 16.4) return "k"; if (r > 15) return atras ? "h" : "i"; if (r > 13.8 && atras) return "g"; if (r < 4.6) return "R"; const q = (r * 0.52) % 2; return q < 0.28 ? "Q" : q < 0.62 ? "P" : hash(u, z) < 0.05 ? "#" : "S"; }
  if (v === 13) { if (r > 8.6) return "k"; if (r > 7.4) return atras ? "h" : "j"; return r > 5.4 && r < 6.2 ? "Q" : hash(u, z) < 0.2 ? "P" : "S"; }
  return v === 11 ? "Q" : v > 27 ? "j" : "k";
}
const AGUA = `<g class="agua" shape-rendering="crispEdges" fill="none" stroke="#bfe8ff" stroke-width="4"><path d="M78 24V4M78 6h-8v4h-8v6h-8v8h-4v10M78 6h8v4h8v6h8v8h4v10"/><path d="M46 44v14h-4v30M110 44v14h4v30M62 50v36M94 50v36" opacity=".8"/></g>`;

/* ═══ La mesa de picnic (49 × 28): su mantel de cuadros, las tablas, las patas cruzadas y una banca de cada lado ═══ */
const MP = { t0: 6, t1: 42 };
function mesaPicnic() {
  const L = lienzo(49, 28);
  // El mantel (su caída con cuadros y su orilla de picos) y las tablas que asoman a los lados.
  L.caja(MP.t0, 9, MP.t1, 10, "e"); L.caja(MP.t0, 11, MP.t1, 11, "c"); L.caja(MP.t0, 12, MP.t1, 12, "b"); L.caja(MP.t0, 9, MP.t1, 9, "f");
  for (let x = 9; x <= 39; x++) for (let y = 9; y <= 14; y++) { const p = ((x - 9) >> 1) % 2, q = ((y - 9) >> 1) % 2; if (y === 14 && (x - 9) % 4 > 1) continue; L.pon(x, y, p && q ? "[" : p || q ? "]" : "#"); }
  for (let x = 9; x <= 39; x++) if ((x - 9) % 4 < 2) L.pon(x, 14, ")"); L.caja(9, 9, 9, 13, "k"); L.caja(39, 9, 39, 13, "(");
  // Las patas en cruz y el travesaño que carga las bancas.
  for (let y = 13; y <= 27; y++) { const a = Math.round(15 - (y - 13) * 0.42), b = 48 - a; for (const [x, s] of [[a, 1], [b - 2, -1]]) { L.pon(x, y, s > 0 ? "e" : "d", "."); L.pon(x + 1, y, "c", "."); L.pon(x + 2, y, "b", "."); } }
  L.caja(2, 21, 46, 21, "e", "."); L.caja(2, 22, 46, 22, "c", "."); L.caja(2, 23, 46, 23, "b", "."); for (const x of [12, 36]) { L.pon(x, 22, "h"); L.pon(x - 1, 22, "h"); }
  // Las bancas de las orillas.
  for (const x of [0, 39]) { L.caja(x, 17, x + 9, 17, "f"); L.caja(x, 18, x + 9, 18, "d"); L.caja(x, 19, x + 9, 19, "c"); L.caja(x, 20, x + 9, 20, "b"); L.pon(x + 2, 18, "c"); L.pon(x + 7, 18, "c"); for (const p of [x + 1, x + 7]) { L.caja(p, 21, p, 27, "d"); L.caja(p + 1, 21, p + 1, 27, "b"); L.caja(p, 27, p + 1, 27, "a"); } }
  for (let x = 0; x < 49; x++) if (L.en(x, 27) !== ".") L.pon(x, 27, "a");
  return L.filas();
}
function solidoMP(u, v, z, W, H, D) {
  if (v <= 14) return u >= MP.t0 && u <= MP.t1 && z >= 1 && z <= D - 2 && (v < 12 || (u >= 9 && u <= 39 ? z <= 1 || z >= D - 2 || v < 13 : true));
  const banca = u <= 9 || u >= 39;
  if (v >= 17 && v <= 20 && banca) return true;
  if (v >= 21 && v <= 23) return (z >= 2 && z <= 3) || (z >= D - 4 && z <= D - 3) || (banca && [1, 2, 7, 8, 40, 41, 46, 47].includes(u) && (z < 2 || z >= D - 2));
  if (banca && [1, 2, 7, 8, 40, 41, 46, 47].includes(u) && v > 23) return z < 2 || z >= D - 2;
  return (z >= 2 && z <= 3) || (z >= D - 4 && z <= D - 3);
}
function tapaMP(u, z, W, D, v) {
  if (v <= 14) { if (u >= 9 && u <= 39 && v < 12) { const p = ((u - 9) >> 1) % 2, q = ((z + 1) >> 1) % 2; return p && q ? "[" : p || q ? "]" : "#"; } return (z * 5 + (u >> 3)) % 23 === 0 ? "c" : z % 6 === 5 ? "b" : hash(u >> 2, z) < 0.18 ? "e" : "f"; }
  if (v === 17) return u % 5 === 4 ? "c" : hash(u, z >> 2) < 0.2 ? "e" : "f";
  return "d";
}

/* ═══ El camastro (40 × 19): el respaldo reclinado, su colchoneta de rayas y la toalla ═══ */
function camastro() {
  const L = lienzo(40, 19);
  for (let y = 1; y <= 9; y++) { const x = Math.round(1 + (y - 1) * 0.95); L.pon(x, y, "k"); L.pon(x + 1, y, "["); L.pon(x + 2, y, "]"); L.pon(x + 3, y, y % 3 ? "[" : "#"); L.pon(x + 4, y, ")"); } L.caja(1, 0, 4, 0, "k");
  for (let x = 11; x <= 38; x++) { const s = (x - 11) % 5 === 4; L.pon(x, 7, s ? "#" : "{"); L.pon(x, 8, s ? "#" : "["); L.pon(x, 9, s ? "k" : ")"); } L.pon(38, 7, "]"); L.pon(38, 8, ")");
  // La toalla doblada.
  L.caja(24, 5, 30, 5, "#"); L.caja(23, 6, 31, 6, "#"); L.caja(24, 6, 30, 6, "C"); L.caja(23, 7, 31, 7, "D"); L.caja(25, 5, 25, 7, "I"); L.caja(29, 5, 29, 7, "I");
  // El armazón blanco con sus patas.
  L.caja(2, 10, 38, 10, "#"); L.caja(1, 11, 39, 11, "k"); L.caja(2, 12, 38, 12, "j"); L.pon(5, 11, "i"); L.pon(20, 11, "i"); L.pon(35, 11, "i");
  for (const x of [4, 19, 34]) { L.caja(x, 13, x, 18, "k"); L.caja(x + 1, 13, x + 1, 18, "i"); L.caja(x, 18, x + 1, 18, "h"); }
  return L.filas();
}
const tapaCam = (u, z, W, D, v) => {
  if (v >= 10) return "k";
  if (v <= 9 && u <= 13 && v < 7) return z === 0 || z === D - 1 ? "k" : v % 3 === 0 ? "#" : z === 1 ? "{" : "]";
  if (v <= 6 && u >= 22) return z < 2 || z > D - 3 ? (u % 5 ? "{" : "#") : u === 25 || u === 29 ? "I" : hash(u, z) < 0.12 ? "D" : "#";
  return z === 0 || z === D - 1 ? "]" : (u - 11) % 5 === 4 ? "#" : z === 1 ? "{" : z === D - 2 ? "[" : "]";
};

/* ═══ El gnomo (13 × 19) ═══ */
const PIEL_G = { 1: "#ffd9c2", 2: "#e9b098", 3: "#ff9f96" };
const GNOMO = [
  "......]......", ".....][......", ".....][).....", "....]{[).....", "....]{[[)....", "...]{[[[)....", "...][[[[))...", "..]{[[[[[)...", "..)(((((((...",
  "...1013101...", "..#1#333#1#..", "..D#######D..", ".rD#######Dq.", ".rsD####DDrq.", ".rs3D##DD3qq.", ".qbbbbnobbbq.", ".qrrrrqrrrqq.", "..aab...aab..", ".aaab...aaaa.",
];

/* ═══ El trapeador con su cubeta (24 × 32) ═══ */
export function cubeta(L, x0, x1, y0, y1) {
  // La cubeta: su boca con agua y espuma, sus aros y su sombra.
  const c = (x0 + x1 + 1) / 2, r = (x1 - x0 + 1) / 2;
  for (let y = y0; y <= y1; y++) { const d = Math.round(((y - y0) / (y1 - y0)) * 2), a = x0 + d, b = x1 - d; for (let x = a; x <= b; x++) { const t = (x - a) / (b - a); L.pon(x, y, t < 0.08 ? "[" : t < 0.24 ? "{" : t < 0.36 ? "]" : t < 0.72 ? "[" : t < 0.9 ? ")" : "("); } }
  L.caja(x0 + 1, y0 + 4, x1 - 1, y0 + 4, ")", "[]{)"); L.caja(x0 + 2, y1 - 2, x1 - 2, y1 - 2, ")", "[]{)"); L.caja(x0 + 2, y1, x1 - 2, y1, "(");
  L.elipse(c, y0, r, 2.4, "[", ")"); L.elipse(c, y0, r - 1.4, 1.5, "P", "S");
  for (const [x, y] of [[-3, -1], [-2, -2], [0, -1], [1, -2], [2, -1], [3, 0], [-1, -2]]) L.pon(c + x, y0 + y, (x + y) % 2 ? "#" : "Q"); L.pon(c - 2, y0 - 3, "#");
}
export function mechas(L, x0, x1, y0, y1) { for (let x = x0; x <= x1; x++) { const k = (x - x0) % 3; for (let y = y0; y <= y1 - ((x * 7) % 3 === 0 ? 1 : 0); y++) L.pon(x, y, k === 0 ? "#" : k === 1 ? "D" : y > y1 - 3 ? "E" : "k"); } }
function trapeador() {
  const L = lienzo(24, 32);
  // El asa de la cubeta, levantada atrás.
  L.linea(2, 16, 4, 11, "h"); L.linea(4, 11, 11, 11, "h"); L.linea(11, 11, 13, 16, "h"); L.caja(6, 10, 9, 11, "d"); L.caja(6, 10, 9, 10, "e");
  cubeta(L, 1, 14, 17, 31);
  // El palo del trapeador, su pinza y sus mechas en el piso.
  for (let y = 0; y <= 22; y++) { const x = 21 - Math.floor(y / 9); L.pon(x, y, "e"); L.pon(x + 1, y, "c"); } L.caja(21, 0, 22, 1, "["); L.pon(22, 1, ")");
  L.caja(17, 22, 21, 22, "]"); L.caja(16, 23, 22, 23, "["); L.caja(16, 24, 22, 24, ")"); mechas(L, 15, 23, 25, 31);
  return L.filas();
}

/* ═══ La aspiradora (23 × 26) ═══ */
export function tubo(L, puntos) { for (let i = 1; i < puntos.length; i++) { const [a, b] = puntos[i - 1], [c, d] = puntos[i]; L.linea(a, b, c, d, "M"); L.linea(a + 1, b, c + 1, d, "L"); } for (const [x, y] of puntos) L.pon(x, y, "N"); }
export function rueda(L, cx, cy, r) { L.elipse(cx, cy, r, r, "&", "0"); L.elipse(cx, cy, r * 0.45, r * 0.45, "j"); L.pon(cx - 1, cy - r + 0.6, "h"); }
function aspiradora() {
  const L = lienzo(23, 26);
  // El tubo: sale de atrás, sube y acaba en su manguito con botón.
  tubo(L, [[16, 16], [18, 14], [19, 11], [19, 8], [19, 5]]); for (let y = 6; y < 15; y += 2) L.pon(19, y, "N"); L.realce(16, 1, 22, 4, "M", "N", "L"); L.caja(17, 5, 21, 5, "K"); L.pon(18, 2, "I"); L.pon(19, 2, "I");
  // El cuerpo redondito, con su asa, su defensa y su corazón.
  L.caja(6, 10, 12, 10, "h"); L.caja(5, 11, 5, 12, "h"); L.caja(13, 11, 13, 12, "h"); L.caja(6, 10, 9, 10, "i");
  for (let y = 12; y <= 22; y++) { const t = (y - 17) / 5.6, w = Math.round(8.2 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 2.8)))); for (let x = 9 - w; x <= 9 + w; x++) L.pon(x, y, y < 14 ? "]" : y > 20 ? ")" : x > 14 ? ")" : "["); }
  L.caja(4, 13, 9, 13, "{"); L.pon(3, 14, "{"); L.pon(3, 15, "{"); L.caja(1, 19, 17, 19, "(", "[)]"); L.caja(1, 20, 17, 20, "%", "[)("); L.caja(14, 14, 15, 17, "K", "[)]"); L.pon(14, 15, "N");
  ["H.H", "HHH", ".H."].forEach((f, j) => [...f].forEach((c, i) => c !== "." && L.pon(8 + i, 15 + j, c === "H" ? "(" : c))); L.pon(8, 15, ")");
  rueda(L, 4.5, 23, 2.6); rueda(L, 14.5, 23, 2.6);
  return L.filas();
}

/* ═══ La carretilla con flores (35 × 21) ═══ */
export const FLOR = (L, x, y, c, l = "V") => { L.pon(x, y - 1, c); L.pon(x - 1, y, c); L.pon(x + 1, y, c); L.pon(x, y + 1, c); L.pon(x, y, l); };
function carretilla() {
  const L = lienzo(35, 21);
  // Las hojas y las flores que asoman.
  for (let x = 5; x <= 24; x++) { const y = 6 - ((x * 5) % 3 === 0 ? 1 : 0); L.caja(x, y, x, 8, hash(x, 3) < 0.4 ? "s" : hash(x, 4) < 0.6 ? "r" : "q"); }
  for (const [x, y] of [[7, 5], [11, 3], [15, 5], [19, 3], [23, 5]]) L.caja(x, y, x, 7, "q");
  FLOR(L, 7, 4, "!", "U"); FLOR(L, 11, 2, "#"); FLOR(L, 15, 4, "x"); FLOR(L, 19, 2, "N"); FLOR(L, 23, 4, "I"); L.pon(9, 6, "J"); L.pon(17, 6, "?"); L.pon(21, 6, "#");
  // El mango de madera que sigue hasta la rueda.
  L.linea(9, 16, 33, 9, "c"); L.linea(9, 17, 33, 10, "b"); L.linea(24, 11, 33, 8, "d"); L.caja(31, 8, 34, 9, "%"); L.pon(31, 8, "h");
  // La caja: su labio, su chapa con luz y sombra y sus remaches.
  for (let y = 8; y <= 14; y++) { const a = 2 + Math.floor((y - 8) * 0.8), b = 26 - Math.floor((y - 8) * 0.55); for (let x = a; x <= b; x++) { const t = (x - a) / (b - a); L.pon(x, y, t < 0.06 ? "]" : t < 0.74 ? "[" : t < 0.94 ? ")" : "("); } }
  L.caja(1, 8, 27, 8, "{"); L.caja(1, 9, 27, 9, ")"); L.caja(5, 10, 13, 10, "]"); L.caja(7, 14, 23, 14, "("); for (const x of [6, 14, 22]) L.pon(x, 12, "(");
  // La llanta de enfrente y las patitas de atrás.
  L.caja(21, 15, 22, 20, "h"); L.caja(21, 15, 21, 19, "i"); L.caja(20, 20, 23, 20, "g"); rueda(L, 8.5, 17, 3.9); L.pon(8, 17, "k");
  return L.filas();
}

/* ═══ La jardinera (33 × 18): sus tablas con vetas, las escuadras y la tierra ═══ */
function jardinera() {
  const L = lienzo(33, 18);
  L.caja(1, 10, 31, 10, "f"); L.caja(1, 11, 31, 12, "e"); L.caja(1, 13, 31, 13, "b"); L.caja(1, 14, 31, 14, "f"); L.caja(1, 15, 31, 15, "d"); L.caja(1, 16, 31, 16, "b");
  for (const [x, y, w] of [[6, 11, 4], [17, 12, 5], [25, 11, 3], [9, 15, 5], [20, 15, 4]]) L.caja(x, y, x + w, y, "d"); for (const [x, y] of [[13, 12], [23, 15]]) L.pon(x, y, "c");
  for (const x of [1, 15, 30]) { L.caja(x, 10, x + 1, 16, "c"); L.caja(x, 10, x, 16, "d"); L.pon(x, 10, "e"); L.pon(x + 1, 11, "h"); L.pon(x + 1, 15, "h"); }
  for (const x of [3, 28]) L.caja(x, 17, x + 1, 17, "a");
  return L.filas();
}

/** Lo sembrado: brotes, matitas con botón o ya floreando (según su etapa). */
function floresJardinera(et) {
  const L = lienzo(33, 11), c = ["I", "!", "N", "#", "x", "B", "J"];
  for (let i = 0; i < 7; i++) {
    const x = 4 + i * 4, y = 10 - 2 - et * 2 - (i % 2);
    for (let k = y; k <= 9; k++) L.pon(x, k, k % 2 ? "r" : "q");
    if (!et) { L.pon(x - 1, y, "s"); L.pon(x + 1, y, "t"); L.pon(x, y - 1, "s"); L.pon(x - 1, 9, "r"); }
    else { L.pon(x - 1, 8, "s"); L.pon(x + 1, 7, "s"); L.pon(x + 1, 9, "r"); L.pon(x - 2, 7, "t"); if (et === 1) { L.pon(x, y, c[i]); L.pon(x, y - 1, c[i]); L.pon(x - 1, y, "s"); } else FLOR(L, x, y, c[i], c[i] === "!" ? "U" : "V"); }
  }
  return L.filas();
}

/* ═══ La casita del perrito (32 × 29): sus tejas, el frente de tablas y su letrero con hueso ═══ */
function casitaPerro() {
  const L = lienzo(32, 29);
  // Las paredes de tablas.
  L.caja(3, 13, 28, 27, "e"); for (let y = 15; y <= 27; y += 3) L.caja(3, y, 28, y, "c"); for (let y = 16; y <= 27; y += 3) L.caja(3, y, 28, y, "f"); for (const [x, y] of [[6, 14], [22, 17], [25, 23], [7, 20], [5, 26], [24, 26]]) L.pon(x, y, "c"); L.caja(27, 13, 28, 27, "d", "ef"); L.caja(3, 27, 28, 27, "b"); L.caja(2, 28, 29, 28, "h"); L.caja(2, 28, 15, 28, "i");
  // El techo a dos aguas: el frontón y su orilla de tejas.
  for (let y = 1; y <= 13; y++) { const a = Math.round(15.5 - (y - 1) * 1.22), b = 31 - a; if (y > 3) L.caja(a + 2, y, b - 2, y, "f", ".ef"); for (let k = 0; k < 3; k++) { L.pon(a + k, y, k === 0 ? "]" : k === 1 ? "[" : ")"); L.pon(b - k, y, k === 0 ? "(" : k === 1 ? ")" : "["); } }
  L.caja(14, 1, 17, 1, "{"); L.caja(0, 13, 3, 14, "["); L.caja(0, 14, 3, 14, ")"); L.caja(28, 13, 31, 14, ")"); L.caja(28, 14, 31, 14, "("); for (let y = 8; y < 13; y += 2) L.caja(9 - (y - 8), y, 22 + (y - 8), y, "e", "f");
  // El letrero con su hueso.
  L.caja(11, 7, 20, 10, "d"); L.caja(11, 7, 20, 7, "e"); L.caja(11, 10, 20, 10, "b"); L.caja(14, 8, 17, 9, "C"); for (const [x, y] of [[13, 8], [13, 9], [18, 8], [18, 9]]) L.pon(x, y, "#"); L.pon(14, 9, "D"); L.pon(17, 9, "D");
  // La puerta en arco, con su marco y su tapetito.
  for (let y = 16; y <= 27; y++) { const w = y < 20 ? [3, 5, 6, 6][y - 16] : 6; L.caja(15 - w, y, 16 + w, y, "c"); L.pon(15 - w, y, "d"); L.pon(16 + w, y, "b"); if (y > 16) { const q = y < 20 ? [0, 3, 4, 5][y - 16] : 5; L.caja(15 - q + 1, y, 16 + q - 1, y, y < 21 ? "0" : "%"); } }
  L.caja(11, 27, 20, 27, "H"); L.caja(12, 26, 19, 26, "I");
  return L.filas();
}

/* ═══ La maquinita de arcade (23 × 49): su marquesina, la pantalla hundida, la palanca y la puerta de monedas ═══ */
function arcade() {
  const L = lienzo(23, 49);
  L.caja(2, 1, 20, 47, "["); L.caja(2, 1, 2, 47, "]"); L.caja(3, 1, 3, 47, "{"); L.caja(19, 1, 20, 47, ")"); L.caja(20, 1, 20, 47, "(");
  // La marquesina prendida, con su estrella y sus rayitos.
  L.caja(1, 1, 21, 1, "{"); L.caja(1, 2, 21, 6, ")"); L.marco(1, 2, 21, 6, "("); L.caja(3, 3, 19, 5, "L"); L.caja(3, 3, 19, 3, "M");
  for (const [x, y, c] of [[11, 3, "?"], [10, 4, "!"], [11, 4, "?"], [12, 4, "!"], [9, 4, "!"], [13, 4, "!"], [10, 5, "9"], [12, 5, "9"], [5, 4, "I"], [6, 4, "I"], [7, 4, "J"], [15, 4, "J"], [16, 4, "I"], [17, 4, "I"]]) L.pon(x, y, c); L.caja(2, 7, 20, 7, "%");
  // El marco de la pantalla (hundida, en sombra).
  L.caja(3, 8, 19, 21, "%"); L.caja(3, 8, 19, 8, "0"); L.caja(3, 8, 3, 21, "0"); L.caja(19, 9, 19, 21, "&"); L.caja(4, 21, 19, 21, "&"); L.caja(4, 9, 18, 20, "0");
  // El tablero de controles que sale: la palanca, los botones y sus calcomanías.
  L.caja(1, 22, 21, 22, "{"); L.caja(0, 23, 22, 25, "]"); L.caja(0, 26, 22, 26, "["); L.caja(0, 27, 22, 27, ")"); L.caja(1, 28, 21, 28, "("); L.caja(6, 24, 9, 25, "g"); L.caja(7, 22, 7, 24, "h"); L.caja(6, 20, 8, 21, "w"); L.pon(6, 20, "x"); L.pon(8, 21, "v");
  for (const [x, y, a, b] of [[13, 24, "!", "9"], [16, 23, "B", "A"], [19, 24, "I", "H"]]) { L.caja(x, y, x + 1, y, a); L.caja(x, y + 1, x + 1, y + 1, b); }
  // La puerta de monedas, la rejilla y el zoclo.
  L.realce(5, 32, 17, 41, ")", "[", "("); L.caja(7, 34, 8, 37, "0"); L.pon(7, 35, "!"); L.pon(8, 35, "9"); L.caja(11, 34, 15, 34, "("); L.caja(11, 36, 15, 36, "("); L.caja(11, 38, 15, 39, "0"); L.caja(11, 39, 15, 39, "&"); L.pon(16, 33, "n"); L.pon(6, 40, "n");
  for (let x = 4; x < 19; x += 2) L.pon(x, 44, "("); for (let x = 5; x < 19; x += 2) L.pon(x, 45, "("); L.caja(2, 47, 20, 47, "h"); L.caja(2, 48, 5, 48, "0"); L.caja(17, 48, 20, 48, "0");
  return L.filas();
}

/** Su perfil: la marquesina asoma, la pantalla va metida y recostada, los controles salen y abajo se remete. */
const solidoArcade = (u, v, z) => { const lado = u <= 2 || u >= 20; if (v <= 7) return z >= 2; if (v <= 21) return z >= (lado ? Math.max(2, 5 - (v - 8) * 0.24) : 5); if (v <= 28) return z >= Math.max(0, (v - 26)); return z >= 3; };
const tapaArcade = (u, z, W, D, v) => (v <= 2 ? (z === D - 1 || u === 1 || u === 21 ? "[" : z >= 5 && z <= 8 && u > 5 && u < 17 && u % 2 ? "(" : "]") : v >= 22 && v <= 25 ? (u === 0 || u === 22 ? "[" : z < 1 ? "{" : "]") : v <= 21 ? "&" : "[");

/* ═══ El buzón (16 × 34) y la jaula del hámster (25 × 22) ═══ */
function buzon() {
  const L = lienzo(16, 34);
  // El poste con su ménsula.
  L.caja(6, 14, 6, 33, "e"); L.caja(7, 14, 8, 33, "d"); L.caja(9, 14, 9, 33, "b"); for (const y of [18, 24, 29]) L.pon(7, y, "c"); L.caja(4, 15, 11, 15, "c"); L.pon(5, 16, "c"); L.pon(10, 16, "b"); L.caja(5, 32, 10, 33, "r"); L.pon(5, 32, "s"); L.pon(10, 33, "q"); L.pon(4, 33, "r"); L.pon(11, 33, "s");
  // El buzón de lámina: su arco, la tapa con su jaladera y el corazón.
  for (let y = 0; y <= 14; y++) { const w = y < 4 ? [4, 5, 6, 7][y] : 7; L.caja(7 - w, y, 8 + w, y, y === 0 ? "{" : "["); L.pon(7 - w, y, "]"); L.pon(8 + w, y, ")"); }
  L.caja(1, 4, 1, 12, "]"); L.caja(14, 4, 14, 13, ")"); for (let y = 2; y <= 12; y++) { const w = y < 5 ? [4, 5, 6][y - 2] : 6; L.pon(8 - w, y, ")"); L.pon(7 + w, y, "{"); } L.caja(5, 2, 10, 2, ")"); L.caja(2, 12, 13, 12, ")"); L.caja(0, 13, 15, 13, ")"); L.caja(0, 14, 15, 14, "(");
  L.caja(7, 3, 8, 4, "n"); L.pon(7, 3, "o"); ["#.#", "###", ".#."].forEach((f, j) => [...f].forEach((c, i) => c === "#" && L.pon(6 + i + (i > 0 ? 0 : 0), 7 + j, "#"))); L.pon(9, 7, "#"); L.pon(9, 8, "k"); L.pon(7, 7, "[");
  return L.filas();
}
const PAL_HAM = { 1: "#f2b45a", 2: "#c98838", 3: "#fff4e0", 4: "#ffd79a" };
function hamster() {
  const L = lienzo(25, 22), C = "D";
  // Adentro: el fondo claro, el aserrín, su camita y el bebedero.
  for (let y = 2; y <= 16; y++) { const a = y < 7 ? [6, 4, 3, 2, 2][y - 2] : 1; L.caja(a, y, 24 - a, y, "Q"); if (y > 13) for (let x = a; x <= 24 - a; x++) L.pon(x, y, hash(x, y) < 0.3 ? "E" : hash(x, y) < 0.5 ? "C" : C); }
  L.caja(18, 5, 20, 11, "P"); L.caja(18, 5, 20, 6, "I"); L.caja(18, 7, 18, 11, "#"); L.caja(19, 12, 19, 13, "j");
  // El hamstercito (asoma junto a su rueda).
  L.elipse(10, 14.4, 3.4, 2.3, "1", "2"); L.elipse(12.5, 12.6, 2, 1.9, "1"); L.caja(9, 15, 11, 15, "3"); L.pon(13, 12, "0"); L.pon(12, 10, "J"); L.pon(14, 13, "I"); L.pon(9, 13, "4"); L.pon(10, 12, "4");
  // Los barrotes, su arco y el gancho.
  for (let x = 1; x <= 23; x += 3) { const a = x < 3 || x > 21 ? 7 : x < 6 || x > 18 ? 4 : 2; for (let y = a; y <= 16; y++) if (!(x > 6 && x < 15 && y > 10)) L.pon(x, y, "j"); }
  L.caja(7, 1, 17, 1, "k"); L.caja(5, 2, 7, 2, "j"); L.caja(17, 2, 19, 2, "j"); L.caja(3, 3, 5, 3, "j"); L.caja(19, 3, 21, 3, "i"); L.pon(2, 4, "j"); L.pon(22, 4, "i"); L.pon(1, 5, "j"); L.pon(1, 6, "j"); L.pon(23, 5, "i"); L.pon(23, 6, "i"); L.caja(11, 0, 13, 0, "i"); L.pon(12, 1, "h"); L.caja(1, 7, 23, 7, "i"); L.caja(1, 7, 8, 7, "k");
  // La charola de abajo.
  L.caja(0, 17, 24, 17, "J"); L.caja(0, 18, 24, 19, "I"); L.caja(1, 20, 23, 20, "H"); L.caja(0, 18, 0, 19, "J"); L.caja(24, 18, 24, 19, "H"); for (let x = 4; x < 22; x += 4) L.pon(x, 19, "J"); L.caja(2, 21, 4, 21, "h"); L.caja(20, 21, 22, 21, "h");
  return L.filas();
}

/* ═══ Las lucecitas del jardín (31 × 12): tres farolitos de camino con su techito, su vidrio y su estaca ═══ */
function farolitos() {
  const L = lienzo(31, 12);
  for (const x of [3, 15, 27]) { L.caja(x, 6, x, 11, "h"); L.pon(x, 6, "j"); L.caja(x - 1, 11, x + 1, 11, "r"); L.pon(x - 1, 11, "s"); L.caja(x - 1, 0, x + 1, 0, "i"); L.caja(x - 2, 1, x + 2, 1, "h"); L.pon(x - 2, 1, "i"); L.caja(x - 1, 2, x + 1, 5, "?"); L.pon(x + 1, 3, "V"); L.pon(x + 1, 4, "V"); L.pon(x - 1, 2, "#"); L.caja(x - 2, 5, x + 2, 5, "g"); L.pon(x - 2, 5, "h"); }
  return L.filas();
}

/** Los redibujos: k → función que recibe lo de antes (para conservar lo vivo) y regresa lo nuevo. */
export const PATIO124 = {
  alberca: () => ({ ...pix({ filas: alberca(), tapa: tapaAlberca, hondo: 120, forma: "redondo", solido: null }), lugares: [{ dx: -46, dy: 22, pose: "banando", z: 1 }, { dx: 46, dy: 22, pose: "banando", z: 1 }], arte: (e, C) => pix({ filas: alberca() }).arte(e, C).replace(/<\/svg>\s*$/, `<g class="ola">${OLAS}</g><g class="patito-a">${rects(PATITO, PAL, 37, 1)}</g></svg>`), frente: frenteAlberca }),
  trampolin: () => pix({ filas: trampolin(), tapa: tapaTrampolin, hondo: 100, forma: "redondo", solido: solidoT }),
  fogata: () => { const p = pix({ filas: fogata(), tapa: tapaFogata, hondo: 100, forma: "redondo" }), a = p.arte; p.arte = (e, C) => a(e, C).replace(/<\/svg>\s*$/, BRASAS + FUEGO_F + "</svg>"); return p; },
  fuente: () => { const p = pix({ filas: fuente(), pal: PAL_FUENTE, tapa: tapaFuente, palTapa: PAL_FUENTE, hondo: 108, forma: "redondo" }), a = p.arte; p.arte = (e, C) => a(e, C).replace(/<\/svg>\s*$/, AGUA + "</svg>"); return p; },
  mesa_picnic: () => pix({ filas: mesaPicnic(), tapa: tapaMP, forma: "caja", solido: solidoMP, hondo: 80 }),
  camastro: (v) => { const f = v.frente; return { ...pix({ filas: camastro(), tapa: tapaCam, forma: "caja", hondo: 60 }), frente: f }; },
  farolitos: (v) => conVivo({ filas: farolitos() }, v.arte),
  gnomo: () => pix({ filas: GNOMO, pal: PIEL_G, ya34: true, hondo: 24 }),
  trapeador: () => pix({ filas: trapeador(), ya34: true, hondo: 52 }),
  aspiradora: () => pix({ filas: aspiradora(), ya34: true, hondo: 56 }),
  carretilla: () => pix({ filas: carretilla(), ya34: true, hondo: 60 }),
  jardinera: () => pix({ filas: jardinera(), extra: (e) => [{ f: floresJardinera(e?.etapa | 0) }] }),
  casita_perro: (v) => conVivo({ filas: casitaPerro() }, v.arte),
  arcade: (v) => conVivo({ filas: arcade(), forma: "caja", hondo: 76, solido: solidoArcade, tapa: tapaArcade }, v.arte),
  buzon: (v) => conVivo({ filas: buzon(), pal: rampa("#ff86b0") }, v.arte),
  hamster: (v) => conVivo({ filas: hamster(), pal: PAL_HAM }, v.arte),
};
