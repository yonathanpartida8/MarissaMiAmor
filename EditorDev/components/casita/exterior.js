/**
 * EL EXTERIOR (Fase 64): un patio grande para explorar, dibujado en pixel art de verdad (cada pixel se pone con su
 * paleta, su tramado y sus orillas; no es un filtro encima).
 *
 *   · Mide como tres cuartos de largo y también es hondo: se explora para los lados y hacia abajo. Hay zonas:
 *     la entrada con su porche, la plaza con la fuente, el jardín de flores con su estanque, el huerto con sus
 *     árboles frutales, el río (con puente y con piedritas para cruzar) y el prado de abajo.
 *   · Los límites son naturales: espinas a la izquierda y abajo, un barranco a la derecha y la casa y el seto
 *     atrás. Nada de eso se pisa (la navegación lo sabe) ni se puede acomodar (al acomodar se ve en naranja).
 *   · La fachada de la casa tiene su puerta de verdad (lleva a la sala), ventanas que se prenden de noche y faroles.
 *   · El escenario (árboles, arbustos, rocas, la fuente y los letreros) está en el mundo con su hondura: el monito
 *     pasa por delante o por detrás; los árboles se mecen y sueltan hojitas (suciedad.js).
 *
 * Todo se dibuja una sola vez en lienzos chiquitos (3 del mundo = 1 pixel) que se agrandan sin suavizar.
 */
export const MAPA = { w: 2400, fondo: 452, frente: 1580, alto: 1640, arriba: 130, px: 3 };
/** (Fase 131) El portón del fondo: por ahí se sale caminando al mundo. */
export const PORTON = { x: 1200, y: 1584, medio: 58 };
export const FACHADA = { x0: 840, x1: 1560, puerta: 1200, techo: 58, pared: 206, base: 452 };

/* ── Tipos de terreno ── */
export const T = { PASTO: 0, TIERRA: 1, PIEDRA: 2, AGUA: 3, ORILLA: 4, PUENTE: 5, ESPINAS: 6, BARRANCO: 7, ROCA: 8, SETO: 9, PORCHE: 10, CASA: 11, PIEDRAS: 12, SURCOS: 13 };
const BLOQUEA = new Set([T.AGUA, T.ORILLA, T.ESPINAS, T.BARRANCO, T.ROCA, T.SETO, T.CASA]);

/* ── Ruido y azar con semilla (siempre igual en los dos teléfonos) ── */
export const hash = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export function ruido(x, y, esc, s = 0) {
  const fx = x / esc, fy = y / esc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty);
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayer = (i, j) => BAYER[(j & 3) * 4 + (i & 3)];

/* ── Los caminos (líneas que se recorren) ── */
const CAMINOS = [
  [[1090, 884], [900, 906], [700, 886], [520, 892]],
  [[520, 892], [330, 862], [205, 762], [172, 622], [262, 520]],
  [[520, 892], [452, 1000], [430, 1120]],
  [[430, 1290], [420, 1380], [600, 1424], [900, 1364], [1200, 1340]],
  [[1310, 884], [1500, 872], [1700, 866], [1900, 860], [2160, 850]],
  [[1830, 860], [1830, 632], [2210, 632]],
  [[1200, 975], [1200, 1150]],
  [[1200, 1258], [1200, 1340], [1500, 1380], [1850, 1362], [2200, 1334]],
  [[1200, 1340], [1194, 1440], [1200, 1640]],   // (Fase 131: el camino al portón)
];
const CAJAS = CAMINOS.map((l) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of l) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a - 60, b - 60, c + 60, d + 60]; });
function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
function distCaminos(x, y) {
  let m = 1e9;
  for (let k = 0; k < CAMINOS.length; k++) {
    const B = CAJAS[k];
    if (x < B[0] || x > B[2] || y < B[1] || y > B[3]) continue;
    const l = CAMINOS[k];
    for (let i = 1; i < l.length; i++) m = Math.min(m, distSeg(x, y, l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]));
  }
  return m;
}
export const rioY = (x) => 1205 + 28 * Math.sin(x / 210) + 14 * Math.sin(x / 97 + 1.3);
const rioAncho = (x) => 46 + 6 * Math.sin(x / 150);
const PIEDRAS_RIO = (() => { const l = []; for (let k = -2; k <= 2; k++) l.push([430 + (k % 2 ? 6 : -4), rioY(430) + k * 23]); return l; })();
export const bordeBarranco = (y, n = 0) => 2292 + 20 * Math.sin(y / 95) + 10 * Math.sin(y / 37) + n * 10;

let PROF = 0;   // (lo hondo del agua del último punto: para pintarla)
/** El terreno en (x, y) del patio (x desde la orilla izquierda del patio). */
export function terreno(x, y) {
  PROF = 0;
  const n = ruido(x, y, 26) - 0.5;
  if (y < MAPA.fondo) return x >= FACHADA.x0 && x <= FACHADA.x1 ? T.CASA : T.SETO;
  if (x < 64 + 16 * Math.sin(y / 70) + n * 16) return T.ESPINAS;
  if (y > 1500 && Math.abs(x - PORTON.x) < PORTON.medio + n * 10) return T.TIERRA;   // (Fase 131: por aquí se sale)
  if (y > 1552 + 16 * Math.sin(x / 90) + 9 * Math.sin(x / 31) + n * 14) return T.ESPINAS;
  const xr = bordeBarranco(y, n);
  if (x > xr + 26) return T.BARRANCO;
  if (x > xr) return T.ROCA;
  if (y < 471 + n * 8 && (x < FACHADA.x0 - 8 || x > FACHADA.x1 + 8)) return T.SETO;
  if (y < 504 && Math.abs(x - FACHADA.puerta) < 94) return T.PORCHE;
  // El río (con su puente y sus piedritas).
  const yr = rioY(x), hw = rioAncho(x), dr = Math.abs(y - yr);
  if (dr < hw + n * 7) {
    if (Math.abs(x - FACHADA.puerta) < 54) return T.PUENTE;
    for (const [sx, sy] of PIEDRAS_RIO) if (Math.hypot(x - sx, (y - sy) * 1.15) < 23) return T.PIEDRAS;
    PROF = Math.max(0, 1 - dr / hw);
    return dr < hw - 9 ? T.AGUA : T.ORILLA;
  }
  // El estanque del jardín de flores.
  const ep = ((x - 430) / 150) ** 2 + ((y - 700) / 66) ** 2 + n * 0.14;
  if (ep < 1) { PROF = 1 - ep; return ep < 0.8 ? T.AGUA : T.ORILLA; }
  // La plaza (con la fuente) y el caminito de piedra de la puerta.
  if (Math.hypot(x - 1200, (y - 862) * 1.25) < 120 + n * 8) return T.PIEDRA;
  if (Math.abs(x - 1200) < 40 + n * 5 && y < 862) return T.PIEDRA;
  if (distCaminos(x, y) < 30 + n * 9) return T.TIERRA;
  if (x > 1720 && x < 2064 && y > 952 && y < 1090) return T.SURCOS;
  // El seto entre la plaza y el huerto (con su hueco para el camino).
  if (Math.abs(x - 1650 - 10 * Math.sin(y / 50)) < 15 && y > 471 && y < 1112 && !(y > 796 && y < 934)) return T.SETO;
  return T.PASTO;
}
/** (Fase 65) El agua en (x, y): su hondura (0 a 1) si es agua; -1 si es orilla; -2 si es el puente o las piedritas; 0 si no. */
export function aguaEn(x, y) {
  const t = terreno(x, y);
  return t === T.AGUA ? 0.04 + PROF * 0.96 : t === T.ORILLA ? -1 : t === T.PUENTE || t === T.PIEDRAS ? -2 : 0;
}
/* La cuadrícula de tipos (6 del mundo por cuadrito) para lo que se pregunta mucho: caminar y acomodar. Se hace una vez. */
const G6 = 6, GY0 = MAPA.fondo - 12;
let REJ = null, RW = 0, RH = 0;
function rejilla() {
  if (REJ) return REJ;
  RW = Math.ceil(MAPA.w / G6); RH = Math.ceil((MAPA.alto - GY0) / G6);
  REJ = new Uint8Array(RW * RH);
  for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) REJ[j * RW + i] = terreno(i * G6 + G6 / 2, GY0 + j * G6 + G6 / 2);
  return REJ;
}
/** El tipo de terreno (rápido, de la cuadrícula). */
export function tipoEn(x, y) {
  if (y < MAPA.fondo) return x >= FACHADA.x0 && x <= FACHADA.x1 ? T.CASA : T.SETO;
  const g = rejilla(), i = Math.floor(x / G6), j = Math.floor((y - GY0) / G6);
  if (i < 0 || i >= RW || j >= RH) return T.ESPINAS;
  return g[j * RW + i];
}
export const pisable = (x, y) => !BLOQUEA.has(tipoEn(x, y));

/* ── El escenario: árboles, arbustos, rocas, la fuente y los letreros (fijos, con hondura) ── */
export const ESCENARIO = [
  // Jardín de flores (izquierda) y el estanque.
  ["sauce", 262, 662], ["cerezo", 660, 566], ["cerezo", 150, 940], ["roble", 720, 1060], ["arbusto", 560, 600], ["arbusto", 330, 520],
  ["roca", 596, 770], ["roca", 330, 770], ["arbusto", 860, 600], ["cerezo", 420, 540],
  // La plaza.
  ["fuente", 1200, 880], ["cerezo", 1004, 768], ["cerezo", 1398, 768], ["arbusto", 1066, 990], ["arbusto", 1336, 990], ["letrero", 1292, 974],
  // El huerto.
  ["frutal", 1760, 566, 0], ["frutal", 1900, 566, 1], ["frutal", 2040, 566, 0], ["frutal", 2180, 566, 1],
  ["frutal", 1760, 712, 1], ["frutal", 1900, 712, 0], ["frutal", 2040, 712, 1], ["frutal", 2180, 712, 0],
  ["pino", 2234, 990], ["pino", 1700, 1070], ["arbusto", 2120, 1050],
  // Las orillas del río y el prado de abajo.
  ["abedul", 900, 1090], ["abedul", 1560, 1122], ["sauce", 660, 1294], ["roble", 900, 1466], ["roble", 1620, 1480], ["pino", 2150, 1470],
  ["pino", 330, 1476], ["arbusto", 1360, 1500], ["cerezo", 1000, 1284], ["roca", 1930, 1306], ["roca", 2040, 1508], ["letrero", 1252, 1316],
  ["abedul", 1640, 1300], ["arbusto", 560, 1500], ["roble", 170, 1400],
  // (Fase 131) El portón que da al camino.
  ["porton", PORTON.x, 1612],
].map(([k, x, y, v = 0], i) => ({ id: "e" + i, k, x, y, v }));
/** Lo que mide cada cosa del escenario y su «huella» en el piso (lo que no se pisa). */
// (Fase 65) Los árboles de verdad grandes: dos a tres veces lo alto de los monitos (el pino y el roble, más).
export const MEDIDAS = {
  roble: { w: 380, h: 500, hw: 30, hd: 15, hojas: "#6cbf6a" }, cerezo: { w: 320, h: 420, hw: 24, hd: 12, hojas: "#ffb3cc" },
  frutal: { w: 232, h: 296, hw: 20, hd: 11, hojas: "#7ccf6f" }, pino: { w: 236, h: 520, hw: 24, hd: 12, hojas: "#4f9a62" },
  abedul: { w: 220, h: 450, hw: 18, hd: 10, hojas: "#c9e36a" }, sauce: { w: 390, h: 420, hw: 28, hd: 14, hojas: "#9ed36f" },
  arbusto: { w: 96, h: 64, hw: 40, hd: 16 }, roca: { w: 90, h: 54, hw: 38, hd: 16 }, fuente: { w: 190, h: 170, hw: 80, hd: 34 },
  letrero: { w: 84, h: 120, hw: 8, hd: 6 }, porton: { w: 264, h: 282, hw: 0, hd: -4 },
};
export const ES_ARBOL = new Set(["roble", "cerezo", "frutal", "pino", "abedul", "sauce"]);
export function huellaEsc(e) { const m = MEDIDAS[e.k]; return { x0: e.x - m.hw, x1: e.x + m.hw, y0: e.y - m.hd, y1: e.y + 4 }; }

/** ¿Se puede poner algo aquí al acomodar? (sólo en el pasto, sin tocar caminos, agua, orillas ni el escenario) */
// (Fase 69) También en los caminos y el porche se pueden poner cosas (antes sólo en el pasto).
const PONIBLE = new Set([T.PASTO, T.TIERRA, T.PIEDRA, T.PIEDRAS, T.SURCOS, T.PORCHE]);
export function editable(x, y) {
  for (const [dx, dy] of [[0, 0], [-18, 0], [18, 0], [0, -10], [0, 10]]) if (!PONIBLE.has(tipoEn(x + dx, y + dy))) return false;
  for (const e of ESCENARIO) { const h = huellaEsc(e); if (x > h.x0 - 26 && x < h.x1 + 26 && y > h.y0 - 14 && y < h.y1 + 14) return false; }
  return y <= MAPA.frente - 20;
}

/* ═════════════ Pintar en pixel ═════════════ */
const hex = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const P = (...l) => l.map(hex);
const PAL = {
  pasto: P("#4f9a52", "#5eab5c", "#6dbb66", "#7fca74", "#93d886"), mata: P("#3f8746", "#a4e392"),
  tierra: P("#c9a06f", "#d6b07d", "#e2c191", "#b48a5c", "#efd6ad"),
  piedra: P("#c9c0d6", "#d8d0e3", "#e6e0ee", "#a99fb6", "#f4f0f8"),
  agua: P("#3b86c6", "#4b9bd6", "#5fb0e3", "#7cc6ef", "#b9e6fa", "#eefaff"),
  orilla: P("#d9c28d", "#e6d3a2", "#c8ad78"),
  puente: P("#b47a4b", "#c98f5c", "#daa572", "#7a4f33", "#e8bb8a"),
  espinas: P("#1c3829", "#27493a", "#335c40", "#437548", "#5f9558", "#6b4630", "#8d6244", "#e45d80", "#5a2f63"),
  roca: P("#9c8e84", "#b3a598", "#cbbfb2", "#7e7068", "#e0d6cb"),
  barranco: P("#8d7c84", "#75656f", "#5d5060", "#463c55", "#332c46", "#262038", "#a99aa0", "#c3b6b6"),
  seto: P("#215033", "#2f6b3c", "#3f8a4d", "#54a45b", "#74bf70", "#a4dd8c", "#ffc2d6", "#fff4f8"),
  porche: P("#d3a77b", "#e3b98f", "#a87a55", "#f0cfa6"),
  surcos: P("#8a5c3c", "#a37250", "#6a442c", "#6cc36a", "#9be08a"),
  flores: P("#ffffff", "#ffb3cf", "#ffe27a", "#c9a7ff", "#ff8fa8"),
};
function lienzo(cv, w, h) { cv.width = w; cv.height = h; const ctx = cv.getContext("2d"); const img = ctx.createImageData(w, h); return { ctx, img, d: img.data, w, h }; }
function pon(L, i, j, c, a = 255) { if (i < 0 || j < 0 || i >= L.w || j >= L.h) return; const o = (j * L.w + i) * 4; L.d[o] = c[0]; L.d[o + 1] = c[1]; L.d[o + 2] = c[2]; L.d[o + 3] = a; }
function oscurece(L, i, j, k) { if (i < 0 || j < 0 || i >= L.w || j >= L.h) return; const o = (j * L.w + i) * 4; L.d[o] *= k; L.d[o + 1] *= k; L.d[o + 2] *= k; }

/** (Fase 129) Follaje por manojitos: de cada cuadrito, su luz (0…1) dentro del manojo más de encima, y cuál manojo es. */
function manojo(i, j, r, sem) {
  const ci = Math.floor(i / r), cj = Math.floor(j / r); let luz = -1, id = 0, arr = -1e9;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const h = hash(ci + a, cj + b, sem), x = (ci + a + 0.5 + (h - 0.5) * 0.8) * r, y = (cj + b + 0.5 + (hash(ci + a, cj + b, sem + 1) - 0.5) * 0.8) * r, R = r * (0.72 + h * 0.3), dx = (i - x) / R, dy = (j - y) / R; if (dx * dx + dy * dy < 1 && y > arr) { arr = y; luz = Math.max(0, Math.min(1, 0.52 - dx * 0.26 - dy * 0.5)); id = h; } }
  return [luz, id];
}
/** El piso del patio (de y0 a alto). Devuelve la cuadrícula de tipos (para la máscara de lo que no se acomoda). */
/** (Se dibuja en pedacitos para no trabar la pantalla: `pausa` deja respirar entre uno y otro.) */
export async function pintarTerreno(cv, y0 = MAPA.fondo - 12, pausa = () => new Promise((r) => setTimeout(r, 0))) {
  const S = MAPA.px, W = Math.ceil(MAPA.w / S), H = Math.ceil((MAPA.alto - y0) / S), L = lienzo(cv, W, H);
  const tipos = new Uint8Array(W * H), prof = new Float32Array(W * H);
  for (let j = 0; j < H; j++) { for (let i = 0; i < W; i++) { const k = j * W + i; tipos[k] = terreno(i * S + 1.5, y0 + j * S + 1.5); prof[k] = PROF; } if (j % 24 === 23) await pausa(); }
  const t = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? -1 : tipos[j * W + i]);
  for (let j = 0; j < H; j++) { if (j % 40 === 39) await pausa(); for (let i = 0; i < W; i++) {
    const k = j * W + i, ty = tipos[k], x = i * S, y = y0 + j * S, b = bayer(i, j);
    const arriba = t(i, j - 1), abajo = t(i, j + 1), izq = t(i - 1, j), der = t(i + 1, j);
    let c;
    switch (ty) {
      case T.PASTO: {
        const v = ruido(x, y, 46) * 0.62 + ruido(x, y, 14, 3) * 0.38;
        let q = Math.max(0, Math.min(4, Math.floor(v * 4 + b - 0.25)));
        // Matitas: una V oscurita con la puntita clara, y florecitas sueltas (más en el prado).
        const ci = i >> 2, cj = j >> 2, hm = hash(ci, cj, 11);
        if (hm < 0.16 && (i & 3) === 1 && (j & 3) === 2) c = PAL.mata[0];
        else if (hm < 0.16 && (i & 3) === 1 && (j & 3) === 1) c = PAL.mata[1];
        else {
          c = PAL.pasto[Math.max(0, q - (b > 0.4 ? 1 : 0))];
        }
        // Orillita oscura donde empieza otra cosa (el pasto se asoma sobre la tierra).
        if (arriba >= 0 && arriba !== T.PASTO && arriba !== T.SURCOS) c = PAL.pasto[0];
        break;
      }
      case T.TIERRA: {
        const hp = hash(i, j, 21);
        c = hp < 0.05 ? PAL.tierra[3] : hp > 0.96 ? PAL.tierra[4] : PAL.tierra[Math.min(2, Math.floor(ruido(x, y, 20, 2) * 3 + b * 0.6))];
        if (arriba === T.PASTO || izq === T.PASTO || der === T.PASTO) c = PAL.tierra[3];
        if (abajo === T.PASTO && hash(i, j, 4) < 0.5) c = PAL.pasto[1];
        break;
      }
      case T.PIEDRA: {
        // Losetas en tabique (7×5) con su junta, su brillito arriba y su sombrita abajo.
        const fila = Math.floor(j / 5), off = fila % 2 ? 3 : 0, col = Math.floor((i + off) / 7), ii = (i + off) % 7, jj = j % 5;
        if (ii === 0 || jj === 0) c = PAL.piedra[3];
        else { const h = hash(col, fila, 9); c = jj === 1 ? PAL.piedra[4] : jj === 4 ? PAL.piedra[0] : PAL.piedra[h < 0.33 ? 0 : h < 0.7 ? 1 : 2]; }
        if (arriba === T.PASTO) c = PAL.pasto[0];
        break;
      }
      case T.AGUA: case T.ORILLA: {
        const p = prof[k];
        if (ty === T.ORILLA) { c = PAL.orilla[hash(i, j, 7) < 0.3 ? 2 : 1]; if (arriba === T.PASTO || izq === T.PASTO || der === T.PASTO) c = PAL.orilla[2]; if (abajo === T.AGUA) c = PAL.agua[5]; break; }
        let q = p > 0.62 ? 0 : p > 0.38 ? 1 : p > 0.2 ? 2 : 3;
        if (b > 0.75 && q < 3 && p < 0.7) q++;
        c = PAL.agua[q];
        // Olitas: rayitas claras que van de lado; brillitos sueltos.
        if (hash(i >> 3, j, 31) < 0.09 && (i & 7) < 4) c = PAL.agua[4];
        if (hash(i, j, 33) < 0.004) c = PAL.agua[5];
        if (arriba === T.ORILLA || arriba === T.PASTO) c = PAL.agua[4];
        if (izq === T.PUENTE || der === T.PUENTE || izq === T.PIEDRAS || abajo === T.PIEDRAS) c = PAL.agua[0];
        break;
      }
      case T.PUENTE: {
        const xx = x - (FACHADA.puerta - 54);
        if (xx < 9 || xx > 99) c = (j % 6 === 0) ? PAL.puente[4] : PAL.puente[3];     // el barandal con sus postes
        else c = j % 4 === 0 ? PAL.puente[3] : PAL.puente[hash(0, j >> 2, 41) < 0.5 ? 1 : 2];
        if ((j % 4 === 1) && xx >= 9 && xx <= 99) c = PAL.puente[4];
        break;
      }
      case T.PIEDRAS: { c = arriba !== T.PIEDRAS ? PAL.piedra[4] : abajo !== T.PIEDRAS ? PAL.piedra[3] : PAL.piedra[hash(i, j, 12) < 0.5 ? 1 : 0]; break; }
      case T.ESPINAS: {
        // Las zarzas: manojos de hojitas, las varas que se arquean con sus espinas, y una que otra mora.
        const [l, id] = manojo(i, j, 7, 81), pro = ruido(x, y, 34, 8), e = PAL.espinas; let z = l < 0 ? 0 : l * 4.2 + (id - 0.5) * 1.2 + (b - 0.5) * 0.9 - (pro < 0.4 ? 0.9 : 0); c = e[Math.max(0, Math.min(4, Math.round(z)))];
        const vara = Math.abs(((j + Math.sin(i * 0.13 + Math.floor(j / 23) * 2.1) * 6) % 23 + 23) % 23 - 11); if (vara < 0.7 && l < 0.62) c = e[(i + j) & 1 ? 5 : 6]; else if (vara < 1.6 && i % 6 === 0 && l < 0.5) c = e[6];
        const mi = i >> 1, mj = j >> 1; if (hash(mi, mj, 83) < 0.007 && l > 0.25) c = (i & 1) || (j & 1) ? e[hash(mi, mj, 84) < 0.5 ? 7 : 8] : hex("#ffd0de");
        if (arriba >= 0 && arriba !== T.ESPINAS) c = e[4]; if (abajo >= 0 && abajo !== T.ESPINAS) c = e[0];
        break;
      }
      case T.ROCA: { const v = ruido(x, y, 9, 4); c = PAL.roca[v < 0.3 ? 0 : v < 0.65 ? 1 : 2]; if (hash(i, j, 13) < 0.05) c = PAL.roca[3]; if (izq === T.PASTO || arriba === T.PASTO) c = PAL.roca[4]; break; }
      case T.BARRANCO: {
        // La caída: repisas de roca con sus grietas y matitas colgando; luego, lo hondo que se pierde en la neblina.
        const xr = bordeBarranco(y) + 26, dx = x - xr, B = PAL.barranco, on = ruido(x, y, 26, 61) * 26, capa = Math.floor((dx + on) / 15), den = ((dx + on) % 15 + 15) % 15;
        if (dx < 88) { let z = capa * 0.62 + (den < 3 ? -1.2 : den > 11 ? 1.1 : 0) + (hash(i >> 1, j >> 2, 62) - 0.5) * 0.9; if (ruido(x, y, 7, 63) > 0.74) z += 1.2; c = z < -0.6 ? B[7] : z < 0.1 ? B[6] : B[Math.max(0, Math.min(5, Math.round(z)))]; if (den < 3 && hash(i, j >> 1, 64) < 0.22 && dx < 60) c = PAL.pasto[hash(i, j, 65) < 0.5 ? 0 : 1]; }
        else { const n = ruido(x - y * 0.4, y, 60, 66), q = Math.min(5, 3.6 + (dx - 88) / 60 + (b - 0.5) - (n > 0.6 ? 1 : 0)); c = B[Math.round(Math.max(3, q))]; }
        break;
      }
      case T.SETO: {
        // El seto recortado: manojos con su luz arriba, hojitas claras en la orilla y florecitas de a cuatro pétalos.
        const [l, id] = manojo(i, j, 6, 71), e = PAL.seto; let z = l < 0 ? 0 : l * 4.6 + (id - 0.5) * 1.1 + (b - 0.5) * 0.9; if (hash(i, j, 72) < 0.1) z += 1; c = e[Math.max(0, Math.min(5, Math.round(z)))];
        const fi = Math.round(i / 11), fj = Math.round(j / 9), fh = hash(fi, fj, 73); if (fh < 0.16) { const fx = fi * 11 + ((fh * 60) | 0) % 3 - 1, fy = fj * 9, d = Math.abs(i - fx) + Math.abs(j - fy); if (d === 1) c = e[fh < 0.08 ? 6 : 7]; else if (d === 0) c = hex("#ffd76a"); }
        if (arriba >= 0 && arriba !== T.SETO && arriba !== T.CASA) c = e[hash(i, 0, 74) < 0.5 ? 5 : 4]; if (abajo >= 0 && abajo !== T.SETO) c = e[0];
        break;
      }
      case T.PORCHE: { c = j % 4 === 0 ? PAL.porche[2] : PAL.porche[hash(i >> 4, j >> 2, 3) < 0.5 ? 0 : 1]; if (j % 4 === 1) c = PAL.porche[3]; if (abajo >= 0 && abajo !== T.PORCHE) c = PAL.porche[2]; break; }
      case T.SURCOS: { const r = j % 5; c = r < 2 ? PAL.surcos[1] : r < 4 ? PAL.surcos[0] : PAL.surcos[2]; if (hash(i, j, 45) < 0.08) c = PAL.surcos[r < 2 ? 0 : 1]; break; }
      default: { c = hex("#cbbcc9"); }
    }
    pon(L, i, j, c);
    // Sombra suave de lo que está arriba (el seto y la casa) sobre el pasto.
    if ((ty === T.PASTO || ty === T.TIERRA || ty === T.PIEDRA) && y < 500 && (t(i, j - 3) === T.SETO || t(i, j - 3) === T.CASA)) oscurece(L, i, j, 0.86);
  } }
  // Las sombras del escenario en el piso (redonditas, hacia la izquierda: el sol está a la derecha).
  for (const e of ESCENARIO) {
    const m = MEDIDAS[e.k], rx = (ES_ARBOL.has(e.k) ? m.w * 0.36 : m.w * 0.5) / S, ry = rx * 0.32, cx = (e.x - 10) / S, cy = (e.y - y0 + 2) / S;
    for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) {
      const dd = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2;
      if (dd < 1 && (dd < 0.6 || bayer(i, j) > 0.5)) oscurece(L, i, j, 0.8);
    }
  }
  // (Fase 129) El tapete de pétalos bajo los cerezos y las hojitas bajo los demás.
  for (const e of ESCENARIO) if (ES_ARBOL.has(e.k) && e.k !== "pino") { const m = MEDIDAS[e.k], C = e.k === "cerezo" ? P("#ffc2d6", "#ffe1ea", "#f59dbb") : e.k === "abedul" ? P("#d7ec8f", "#f0c95c") : P("#8fb552", "#b99a48", "#5f9a4c"), n = e.k === "cerezo" ? 74 : 20; for (let q = 0; q < n; q++) { const a = hash(q, e.x, 91) * 6.283, r = Math.sqrt(hash(q, e.y, 92)), i = Math.round((e.x + Math.cos(a) * r * m.w * 0.56) / S), j = Math.round((e.y + 6 + Math.sin(a) * r * 44 - y0) / S), ty = t(i, j); if (ty === T.PASTO || ty === T.TIERRA || ty === T.PIEDRA) { pon(L, i, j, C[q % C.length]); if (q % 3 === 0 && t(i + 1, j) === ty) pon(L, i + 1, j, C[(q + 1) % C.length]); } } }
  // Nenúfares en el estanque (con su florecita).
  for (const [nx, ny, fl] of [[372, 690, 1], [468, 716, 0], [520, 684, 1], [344, 724, 0], [430, 668, 0]]) {
    const ci = Math.round(nx / S), cj = Math.round((ny - y0) / S);
    for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) if ((i * i) / 9 + (j * j) / 4 <= 1 && !(i > 0 && j === 0)) pon(L, ci + i, cj + j, j < 0 && i < 0 ? hex("#8fd06f") : hex("#5fae55"));
    if (fl) { pon(L, ci - 1, cj - 1, hex("#ffc2d6")); pon(L, ci, cj - 2, hex("#ff8fb0")); pon(L, ci - 2, cj - 2, hex("#ffc2d6")); }
  }
  L.ctx.putImageData(L.img, 0, 0);
  return { tipos, W, H, y0 };
}

/** La máscara naranja de lo que no se puede acomodar (se ve sólo al acomodar). */
export function pintarNoEditable(cv, y0 = MAPA.fondo - 12) {
  const S = MAPA.px * 2, W = Math.ceil(MAPA.w / S), H = Math.ceil((MAPA.alto - y0) / S), L = lienzo(cv, W, H);
  const N = [255, 150, 60], B = [255, 214, 160];
  const ok = new Uint8Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) ok[j * W + i] = editable(i * S + S / 2, y0 + j * S + S / 2) ? 1 : 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (ok[j * W + i]) continue;
    const borde = (i > 0 && ok[j * W + i - 1]) || (i < W - 1 && ok[j * W + i + 1]) || (j > 0 && ok[(j - 1) * W + i]) || (j < H - 1 && ok[(j + 1) * W + i]);
    if (borde) pon(L, i, j, B, 235);
    else if (((i + j) & 3) < 2) pon(L, i, j, N, 120);
    else pon(L, i, j, N, 50);
  }
  L.ctx.putImageData(L.img, 0, 0);
}

/** El paisaje de atrás: cielo con nubes, montañas a lo lejos, lomas, el bosque y la cerca blanca. */
export function pintarPanorama(cv, hora = "dia", clima = "sol") {
  const S = MAPA.px, y0 = -MAPA.arriba, y1 = MAPA.fondo + 6, W = Math.ceil(MAPA.w / S), H = Math.ceil((y1 - y0) / S), L = lienzo(cv, W, H);
  const nub = clima !== "sol";
  const CIELO = { dia: nub ? ["#8fa9c6", "#b3c6d9", "#d5e0ea"] : ["#6fb8ef", "#9ad2fa", "#d2efff"], tarde: ["#f39ab3", "#ffbfae", "#ffe0b0"], noche: ["#1a1d48", "#2b2d62", "#45427e"] }[hora];
  const C3 = CIELO.map(hex);
  const MONTE = { dia: P("#9fb4de", "#b9c9ea", "#f4f7ff"), tarde: P("#c99ac4", "#e0b3cc", "#ffeef3"), noche: P("#3b3f74", "#4a4d86", "#8f93c9") }[hora];
  const LOMA = { dia: P("#86c98b", "#9ad69a", "#72b97b"), tarde: P("#b8b08a", "#cfc29a", "#a39a7a"), noche: P("#2f4c56", "#3a5b62", "#27404a") }[hora];
  const BOSQ = { dia: P("#3f8650", "#4f9a5e", "#62b06d", "#2f6b3c"), tarde: P("#6f7a52", "#828c5e", "#99a06c", "#56603f"), noche: P("#1f3a3c", "#284848", "#335656", "#172d30") }[hora];
  const NUBE = { dia: nub ? P("#e9eef3", "#c7d1dc") : P("#ffffff", "#dbe9f6"), tarde: P("#fff1ea", "#f3bfc6"), noche: P("#555a8c", "#43467a") }[hora];
  for (let j = 0; j < H; j++) {
    const f = j / H, b0 = Math.min(2, Math.floor(f * 2.2 + 0.0001));
    for (let i = 0; i < W; i++) {
      const g = f * 2.2 - b0, c = g > 0.6 && bayer(i, j) < (g - 0.6) * 2.5 ? C3[Math.min(2, b0 + 1)] : C3[b0];
      pon(L, i, j, c);
    }
  }
  // Estrellitas de noche.
  if (hora === "noche") for (let k = 0; k < 160; k++) { const i = Math.floor(hash(k, 1, 51) * W), j = Math.floor(hash(k, 2, 51) * H * 0.55); pon(L, i, j, hash(k, 3, 51) < 0.2 ? [255, 240, 190] : [230, 234, 255]); }
  // Nubes de pixel (gorditas, con su panza más oscura).
  for (let k = 0; k < 9; k++) {
    const cx = hash(k, 7, 52) * W, cy = 8 + hash(k, 8, 52) * H * 0.32, ancho = 18 + hash(k, 9, 52) * 26;
    for (let b = 0; b < 5; b++) {
      const bx = cx + (b - 2) * ancho * 0.28, by = cy - (b === 2 ? 4 : b % 2 ? 2 : 0), r = ancho * (b === 2 ? 0.32 : 0.24);
      for (let j = Math.floor(by - r); j <= by + r * 0.6; j++) for (let i = Math.floor(bx - r); i <= bx + r; i++) if ((i - bx) ** 2 + ((j - by) * 1.5) ** 2 < r * r) pon(L, i, j, j > by + r * 0.2 ? NUBE[1] : NUBE[0]);
    }
  }
  // Montañas a lo lejos (con nieve en la punta) y luego las lomas.
  for (let i = 0; i < W; i++) {
    const x = i * S, alt = (xx) => 40 + 190 * ruido(xx, 0, 320, 61) ** 1.4 + 56 * ruido(xx, 0, 96, 62) + 12 * ruido(xx, 0, 26, 65);
    const alto = alt(x), cae = alt(x + S) < alto, top = Math.floor((340 - alto - y0) / S), nieve = Math.max(0, (alto - 150) * 0.1);
    for (let j = Math.max(0, top); j < H; j++) { const prof = j - top; pon(L, i, j, prof < nieve + ruido(x, 9, 30, 63) * 2 ? MONTE[2] : (cae ? bayer(i, j) < 0.7 : prof > 16 && bayer(i, j) < 0.35) ? MONTE[1] : MONTE[0]); }
    const loma = 372 - 34 * ruido(x, 0, 180, 64), tl = Math.floor((loma - y0) / S);
    for (let j = Math.max(0, tl); j < H; j++) pon(L, i, j, j === tl ? LOMA[1] : (j - tl) > 6 && bayer(i, j) < 0.4 ? LOMA[2] : LOMA[0]);
  }
  // El bosque de atrás: copitas redondas y pinos, en dos filas.
  for (let fila = 0; fila < 2; fila++) for (let k = 0; k < 90; k++) {
    const x = (k / 90) * MAPA.w + hash(k, fila, 71) * 26, base = (fila ? 452 : 424) - y0, pino = hash(k, fila, 72) < 0.35;
    const r = (fila ? 18 : 13) + hash(k, fila, 73) * 8, cx = x / S, cy = (base - r * 1.6) / S, rr = r / S;
    const col = fila ? BOSQ : [BOSQ[3], BOSQ[0], BOSQ[1], BOSQ[3]];
    if (pino) { for (let j = 0; j < rr * 3.2; j++) { const half = (j / (rr * 3.2)) * rr * 1.1; for (let i = Math.floor(cx - half); i <= cx + half; i++) pon(L, i, Math.floor(cy - rr * 1.6 + j), i < cx - half * 0.3 ? col[1] : col[0]); } }
    else for (let j = Math.floor(cy - rr); j <= cy + rr * 1.6; j++) for (let i = Math.floor(cx - rr); i <= cx + rr; i++) { const d = (i - cx) ** 2 + (j - cy) ** 2; if (d < rr * rr || (j > cy && Math.abs(i - cx) < rr * 0.9)) pon(L, i, j, d < rr * rr * 0.4 && i < cx && j < cy ? col[2] : j > cy + rr * 0.6 ? col[3] : col[1]); }
  }
  // La cerca blanca (sólo donde no está la casa), con sus postes picudos y su sombrita.
  const blanco = hora === "noche" ? P("#8b8fb8", "#6a6e98", "#4b4f78") : P("#ffffff", "#e7dbe4", "#c9b8c6");
  const fy0 = Math.floor((392 - y0) / S), fy1 = Math.floor((446 - y0) / S);
  for (let i = 0; i < W; i++) {
    const x = i * S;
    if (x > FACHADA.x0 - 14 && x < FACHADA.x1 + 14) continue;
    const pi = i % 8;
    for (let j = fy0; j <= fy1; j++) {
      const poste = pi >= 1 && pi <= 5, punta = j - fy0 < 3 && Math.abs(pi - 3) > j - fy0, riel = j === fy0 + 5 || j === fy0 + 11;
      if (poste && !punta) pon(L, i, j, pi === 5 ? blanco[1] : blanco[0]);
      else if (riel) pon(L, i, j, blanco[1]);
      if (poste && j === fy1) pon(L, i, j, blanco[2]);
    }
  }
  L.ctx.putImageData(L.img, 0, 0);
  return { arriba: CIELO[0] };
}

/** La fachada de la casa: techo de tejitas, paredes de tablitas, ventanas con jardinera, faroles y el marco de la puerta.
 *  (Fase 119) `acabado(i, j)`: el color de cada cuadrito de la pared con el acabado que escogiste (ladrillo, tablas…). */
export function pintarFachada(cv, hora = "dia", acabado = null) {
  const S = MAPA.px, x0 = FACHADA.x0 - 24, x1 = FACHADA.x1 + 24, y0 = FACHADA.techo - 8, y1 = FACHADA.base + 18;
  const W = Math.ceil((x1 - x0) / S), H = Math.ceil((y1 - y0) / S), L = lienzo(cv, W, H);
  const noche = hora === "noche", tarde = hora === "tarde";
  const TEJA = P("#e25f7f", "#ef7f98", "#f59db1", "#b9425f", "#7a2b45"), PARED = P("#ffd9e4", "#f6c4d3", "#fff3f7", "#e7aec1");
  const MARCO = P("#ffffff", "#eedce5", "#c7aebb"), VIDRIO = noche ? P("#ffd27a", "#ffe9a8", "#f7b85a") : tarde ? P("#ffc7a8", "#ffe2cf", "#f0a58f") : P("#9fd6ff", "#d8f1ff", "#78bdf0");
  const BASE = P("#cbbcc9", "#b5a5b4", "#ddd1db"), CONTORNO = hex("#6b3550"), MENTA = P("#9ad8c0", "#7cc3a9"), JARD = P("#b47a4b", "#8f5c38");
  const X = (x) => Math.floor((x - x0) / S), Y = (y) => Math.floor((y - y0) / S);
  const rect = (xa, ya, xb, yb, c) => { for (let j = Y(ya); j < Y(yb); j++) for (let i = X(xa); i < X(xb); i++) pon(L, i, j, typeof c === "function" ? c(i, j) : c); };
  // Paredes (tablitas horizontales con su rayita) y las esquinas blancas.
  rect(FACHADA.x0, FACHADA.pared, FACHADA.x1, FACHADA.base - 18, acabado || ((i, j) => (j % 5 === 0 ? PARED[3] : j % 5 === 1 ? PARED[2] : PARED[bayer(i, j) < 0.12 ? 1 : 0])));
  rect(FACHADA.x0, FACHADA.pared, FACHADA.x0 + 15, FACHADA.base - 18, MARCO[0]); rect(FACHADA.x1 - 15, FACHADA.pared, FACHADA.x1, FACHADA.base - 18, MARCO[1]);
  rect(FACHADA.x0, FACHADA.base - 18, FACHADA.x1, FACHADA.base, (i, j) => (j === Y(FACHADA.base - 18) ? BASE[2] : (i + (j % 2) * 3) % 6 === 0 ? BASE[1] : BASE[0]));
  // El techo: tejitas en escamas, con su alero y el frontón en medio (con su ventanita redonda).
  const cx = (FACHADA.x0 + FACHADA.x1) / 2;
  for (let j = Y(FACHADA.techo + 70); j < Y(FACHADA.pared + 6); j++) {
    const y = y0 + j * S, f = (y - (FACHADA.techo + 70)) / (FACHADA.pared + 6 - FACHADA.techo - 70), ext = 4 + f * 20;
    for (let i = X(FACHADA.x0 - ext); i < X(FACHADA.x1 + ext); i++) { const fila = Math.floor(j / 3), ii = (i + (fila % 2) * 2) % 4; const v = hash(Math.floor((i + (fila % 2) * 2) / 4), fila, 47); pon(L, i, j, j === Y(FACHADA.techo + 70) ? TEJA[2] : j % 3 === 2 ? TEJA[3] : ii === 0 ? (j % 3 ? TEJA[3] : TEJA[0]) : j % 3 === 0 ? (v < 0.16 ? TEJA[1] : TEJA[2]) : v < 0.16 ? TEJA[0] : v > 0.9 ? TEJA[2] : TEJA[1]); }
  }
  for (let j = Y(FACHADA.techo); j < Y(FACHADA.techo + 92); j++) {
    const y = y0 + j * S, half = ((y - FACHADA.techo) / 92) * 210;
    for (let i = X(cx - half); i < X(cx + half); i++) pon(L, i, j, Math.abs(i - X(cx)) > (half / S) - 2 ? TEJA[4] : j % 3 === 2 ? TEJA[3] : TEJA[1]);
  }
  for (let j = Y(FACHADA.techo + 18); j < Y(FACHADA.techo + 92); j++) { const y = y0 + j * S, half = ((y - FACHADA.techo - 18) / 74) * 150; for (let i = X(cx - half); i < X(cx + half); i++) pon(L, i, j, acabado ? acabado(i, j) : j % 5 === 0 ? PARED[3] : PARED[0]); }
  const vr = 22 / S, vcx = X(cx), vcy = Y(FACHADA.techo + 66);
  for (let j = vcy - 9; j <= vcy + 9; j++) for (let i = vcx - 9; i <= vcx + 9; i++) { const d = Math.hypot(i - vcx, j - vcy); if (d < vr + 2) pon(L, i, j, d > vr ? MARCO[0] : (i === vcx || j === vcy) ? MARCO[1] : (i - vcx) < -(j - vcy) ? VIDRIO[1] : VIDRIO[0]); }
  // La chimenea de ladrillo.
  rect(1440, FACHADA.techo + 40, 1488, FACHADA.techo + 110, (i, j) => ((j % 3 === 0) || ((i + (Math.floor(j / 3) % 2) * 2) % 5 === 0) ? hex("#a85a5a") : hex("#d27a72")));
  rect(1434, FACHADA.techo + 34, 1494, FACHADA.techo + 44, hex("#8c4a4a"));
  // Las ventanas (dos de cada lado), con postigos menta y su jardinera de flores.
  // (Fase 129) La sombra del alero en la pared, y la de las esquinas: la casa deja de verse plana.
  for (let i = X(FACHADA.x0); i < X(FACHADA.x1); i++) for (let j = Y(FACHADA.pared + 6), q = 0; q < 7; j++, q++) if (q < 4 || (q < 6 && bayer(i, j) < 0.5) || bayer(i, j) < 0.25) oscurece(L, i, j, q < 2 ? 0.76 : 0.87);
  for (let j = Y(FACHADA.pared + 6); j < Y(FACHADA.base - 18); j++) { oscurece(L, X(FACHADA.x0 + 15), j, 0.86); oscurece(L, X(FACHADA.x1 - 15) - 1, j, 0.93); oscurece(L, X(FACHADA.x1) - 1, j, 0.88); }
  const TELA = P("#fff6ee", "#f0dccf", "#d9bdb4"), HOJA = P("#2f6b45", "#458a50", "#67ac5e", "#98cd74"), JAR = P("#5e3a25", "#7d4e30", "#a56c42", "#c58c5a", "#dfae78"), SOMB = (x0, y0, x1, y1, k) => { for (let j = Y(y0); j < Y(y1); j++) for (let i = X(x0); i < X(x1); i++) oscurece(L, i, j, k); };
  for (const vx of [928, 1056, 1344, 1472]) {
    const a = vx - 36, b = vx + 36, t = 262, u = 352, ia = X(a), ib = X(b), jt = Y(t), ju = Y(u);
    SOMB(b + 14, t + 3, b + 17, u + 3, 0.86); SOMB(a - 14, u, a - 6, u + 3, 0.86); SOMB(b + 6, u, b + 17, u + 3, 0.86);
    // Los postigos: su marco, las tablillas con luz arriba y sombra abajo, y sus bisagras.
    for (const [p, q] of [[a - 14, a], [b, b + 14]]) rect(p, t, q, u, (i, j) => { const o = i === X(p) || i === X(q) - 1, y = j - jt; return y === 0 ? hex("#c4efdd") : j === ju - 1 ? hex("#58947e") : o ? (i === X(p) ? hex("#b4e6d2") : MENTA[1]) : y % 15 === 14 ? MENTA[0] : y % 3 === 0 ? hex("#b4e6d2") : y % 3 === 1 ? MENTA[0] : hex("#68ad94"); });
    for (const y of [t + 12, u - 15]) { pon(L, ia - 1, Y(y), hex("#5a556e")); pon(L, ib, Y(y), hex("#5a556e")); }
    // El marco blanco, con su canto y su repisa.
    rect(a, t, b, u, (i, j) => (i === ib - 1 || j === ju - 1 ? MARCO[2] : MARCO[0]));
    const ga = X(a + 6), gb = X(b - 6), gt = Y(t + 6), gu = Y(u - 6), mx = X(vx), my = Y((t + u) / 2);
    for (let j = gt; j < gu; j++) for (let i = ga; i < gb; i++) {
      const d = (i - ga) - (j - gt), lado = Math.min(i - ga, gb - 1 - i), y = j - gt, abre = 3.2 + 3.4 * Math.pow(y / (gu - gt), 1.7) - (y > (gu - gt) * 0.62 ? 2.2 : 0);
      let c = j > gu - 4 ? VIDRIO[2] : d > 2 && d < 6 ? VIDRIO[1] : d === 8 ? VIDRIO[1] : VIDRIO[0];
      // Las cortinas, recogidas a los lados, con sus pliegues y su olán arriba.
      if (y < 3) c = TELA[y === 2 ? 2 : (i + (y > 0 ? 1 : 0)) % 4 === 0 ? 1 : 0]; else if (lado < abre) c = TELA[lado % 3 === 2 ? 1 : lado + 1 > abre ? 2 : 0];
      if (i === mx || j === my) c = MARCO[i === mx && j !== my ? 0 : 1]; else if (i === mx + 1 || j === my + 1) c = c.map((q) => q * 0.86);
      if (j === gt || i === ga) c = c.map((q) => q * 0.78);
      pon(L, i, j, c);
    }
    if (noche) for (let j = gt; j < gu; j++) for (let i = ga; i < gb; i++) { const o = (j * L.w + i) * 4; L.d[o] = Math.min(255, L.d[o] * 1.02); L.d[o + 2] *= 0.82; }
    // La jardinera: su labio, las tablas con veta, las ménsulas y la sombra que deja en la pared.
    SOMB(a - 3, u + 20, b + 9, u + 26, 0.82);
    rect(a - 6, u, b + 6, u + 21, (i, j) => { const y = j - ju, x = i - X(a - 6); return y === 0 ? JAR[4] : y === 1 ? JAR[3] : y === 2 ? JAR[0] : y === 6 ? JAR[0] : i === X(b + 6) - 1 ? JAR[1] : x === 0 ? JAR[3] : hash(i >> 2, j, 33) < 0.2 ? JAR[1] : y === 3 ? JAR[3] : JAR[2]; });
    for (const x of [a + 6, b - 9]) { rect(x, u + 21, x + 3, u + 30, JAR[1]); rect(x, u + 21, x + 3, u + 24, JAR[0]); }
    // Las flores: un macizo que asoma, y ramitas que cuelgan por enfrente.
    const f0 = X(a - 5), f1 = X(b + 5), F = [P("#ff9fc0", "#ffd3e2", "#d9668f"), P("#ffffff", "#ffffff", "#d8cfe0"), P("#b39be6", "#dccffa", "#7f66bd"), P("#ff7f8e", "#ffb9bd", "#c44a5e")];
    for (let i = f0; i < f1; i++) { const al = 2 + Math.round(2.2 * hash(i >> 1, vx, 41) + 1.4 * Math.sin((i - f0) * 0.55 + vx)); for (let q = 0; q <= al; q++) { const [l] = manojo(i, ju - q, 4, 91); pon(L, i, ju - q, HOJA[l < 0 ? 0 : Math.max(q === 0 ? 0 : 1, Math.min(3, Math.round(l * 3.4)))]); } const cu = hash(i, vx, 42) < 0.4 ? 2 + Math.floor(hash(i, vx, 43) * 5) : hash(i, vx, 42) < 0.6 ? 1 : 0; for (let q = 1; q <= cu; q++) pon(L, i, ju + q, HOJA[q === cu ? 3 : (q + i) % 2 ? 2 : 1]); }
    for (let k = 0; k < 9; k++) { const c = F[Math.floor(hash(k, vx, 44) * 4)], fi = f0 + 1 + Math.round(k * (f1 - f0 - 3) / 8), fj = ju - 2 - Math.round(hash(k, vx, 45) * 2) + (k % 4 === 2 ? 4 : 0); for (const [x, y, z] of [[0, -1, 1], [-1, 0, 0], [1, 0, 2], [0, 1, 2]]) pon(L, fi + x, fj + y, c[z]); pon(L, fi, fj, hex("#ffd75e")); }
  }
  // El marco de la puerta, su toldito de olanes, el numerito y los faroles de los lados.
  const px0 = FACHADA.puerta - 60, px1 = FACHADA.puerta + 60;
  rect(px0, 246, px1, FACHADA.base, MARCO[0]); rect(px0 + 6, 252, px1 - 6, FACHADA.base, hex("#7b4d5f"));
  // El quicio, con su sombra por dentro.
  for (let j = Y(252); j < Y(FACHADA.base); j++) { oscurece(L, X(px0 + 6), j, 0.72); oscurece(L, X(px0 + 6) + 1, j, 0.86); oscurece(L, X(px1 - 6), j, 0.84); } for (let i = X(px0 + 6); i < X(px1 - 6); i++) for (let q = 0; q < 5; q++) oscurece(L, i, Y(252) + q, 0.66 + q * 0.07);
  // El toldito de rayas: cada gajo con su luz, su olán redondito y la sombra que echa.
  for (let i = X(px0 - 16); i < X(px1 + 16); i++) for (let q = 0; q < 3; q++) if (i < X(px0) || i >= X(px1)) oscurece(L, i + 1, Y(248) + q, 0.84);
  const jt = Y(222), jo = Y(240), CR = P("#ffffff", "#f3e6ec", "#d9c4cf"), RO = [TEJA[2], TEJA[1], TEJA[0]];
  for (let j = jt; j < Y(248) + 1; j++) for (let i = X(px0 - 16); i < X(px1 + 16); i++) { const q = i - X(px0 - 16), ii = q % 5, y = j - jt, C = Math.floor(q / 5) % 2 ? CR : RO, bajo = [1, 2, 3, 2, 1][ii]; if (j > jo - 1 + bajo) continue; pon(L, i, j, y === 0 ? CR[0] : j === jo - 1 ? C[2] : j >= jo ? (j === jo - 1 + bajo ? C[2] : C[1]) : y < 3 ? C[0] : ii === 4 || y > 4 ? C[1] : C[0]); }
  // Los faroles: su gancho de hierro, el techito, el vidrio con su armazón y la velita.
  const HI = P("#2c2430", "#51455a", "#8a7d94");
  for (const lx of [px0 - 26, px1 + 12]) {
    const c = X(lx + 7), y0f = Y(294), prende = noche || tarde, V = prende ? P("#ffe9a0", "#ffd36e", "#f2ab4a") : P("#fdf6dc", "#efe2b4", "#d3c08c"), p = (x, y, k) => pon(L, c + x, y0f + y, k);
    for (let y = 1; y < 16; y++) for (let x = 4; x < 6; x++) oscurece(L, c + x, y0f + y, 0.86);
    p(0, 0, HI[1]); p(-1, 1, HI[1]); p(0, 1, HI[2]); p(1, 1, HI[0]); for (let x = -2; x <= 2; x++) p(x, 2, x < 0 ? HI[2] : HI[1]); for (let x = -3; x <= 3; x++) p(x, 3, x === 3 ? HI[0] : HI[1]);
    for (let y = 4; y < 13; y++) for (let x = -2; x <= 2; x++) p(x, y, Math.abs(x) === 2 ? HI[x < 0 ? 1 : 0] : y === 8 && !prende ? V[1] : x === -1 ? V[0] : x === 1 ? V[2] : y > 6 && y < 10 ? (prende ? hex("#fffbe6") : V[0]) : V[1]); p(0, 10, hex("#f7efe2")); p(0, 11, hex("#e5d6c2")); p(0, 12, hex("#e5d6c2"));
    for (let x = -3; x <= 3; x++) p(x, 13, x < 0 ? HI[1] : HI[0]); for (let x = -1; x <= 1; x++) p(x, 14, HI[0]); p(0, 15, HI[1]);
    if (noche) for (let j = Y(286); j < Y(350); j++) for (let i = X(lx - 18); i < X(lx + 32); i++) { const d = Math.hypot(i - c, (j - Y(318)) * 0.85); if (d < 8 && d > 5 && bayer(i, j) < 0.3) pon(L, i, j, hex("#ffe7a8")); }
  }
  // Matas de hortensias al pie de la casa (a los lados del porche): hojas grandes y sus bolas de florecitas.
  for (let k = 0; k < 10; k++) {
    const bx = k < 5 ? 870 + k * 50 : 1330 + (k - 5) * 50, by = FACHADA.base - 6, r = 20 + (k % 3) * 3, C = k % 2 ? P("#5f83c4", "#7fa6e4", "#a3c4f6", "#d3e4ff") : P("#c65a86", "#ee87ad", "#ffafca", "#ffdbe7"), VE = P("#285c3d", "#3f824c", "#5fa65b", "#8cc673");
    for (let j = Y(by - r * 1.2); j < Y(by + 9); j++) for (let i = X(bx - r - 4); i < X(bx + r + 4); i++) { const dx = ((i - X(bx)) * S) / (r + 3), dy = ((j - Y(by - r * 0.3)) * S) / (r * 0.95), d = Math.hypot(dx, dy) + (hash(i, j, 82) - 0.5) * 0.16; if (d > 1) continue; const [l, id] = manojo(i, j, 4, 83 + k); pon(L, i, j, VE[l < 0 ? 0 : Math.max(0, Math.min(3, Math.round(l * 3.2 + (id - 0.5) - dy * 0.7)))]); }
    for (let q = 0; q < 5; q++) { const an = -2.75 + q * 0.58 + (hash(q, k, 84) - 0.5) * 0.3, R = q % 2 ? 0.42 : 0.68, ci = X(bx) + (Math.cos(an) * r * R) / S, cj = Y(by - r * 0.4) + (Math.sin(an) * r * R) / S, rr = 2.7 + hash(q, k, 85) * 0.7; for (let j = Math.floor(cj - rr); j <= cj + rr; j++) for (let i = Math.floor(ci - rr); i <= ci + rr; i++) { const x = (i - ci) / rr, y = (j - cj) / rr; if (x * x + y * y > 1) continue; const l = 1.7 - x * 0.9 - y * 1.3 + ((i + j) % 2 ? 0.45 : -0.35); pon(L, i, j, C[Math.max(0, Math.min(3, Math.round(l)))]); } }
  }
  // Contorno oscurito de la silueta (pixel art: una rayita alrededor de todo).
  const a = new Uint8Array(W * H);
  for (let q = 0; q < W * H; q++) a[q] = L.d[q * 4 + 3] > 0 ? 1 : 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (a[j * W + i]) continue;
    if ((i > 0 && a[j * W + i - 1]) || (i < W - 1 && a[j * W + i + 1]) || (j > 0 && a[(j - 1) * W + i])) pon(L, i, j, CONTORNO);
  }
  L.ctx.putImageData(L.img, 0, 0);
  return { left: x0, top: y0, width: W * S, height: H * S };
}

/* ═════════════ Los dibujos del escenario (pixel, con su contorno y su luz de arriba a la izquierda) ═════════════ */
const SPRITES = new Map();
function silueta(L, mask, W, H, C, contorno) {
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (mask[j * W + i]) continue;
    if ((i > 0 && mask[j * W + i - 1]) || (i < W - 1 && mask[j * W + i + 1]) || (j > 0 && mask[(j - 1) * W + i]) || (j < H - 1 && mask[(j + 1) * W + i])) pon(L, i, j, contorno);
  }
}
/** El dibujo de una piedra, la fuente o un letrero (los árboles y arbustos: copas.js). */
export function spriteEsc(k, v = 0) {
  const clave = k + v;
  if (SPRITES.has(clave)) return SPRITES.get(clave);
  const m = MEDIDAS[k], S = MAPA.px, W = Math.ceil(m.w / S), H = Math.ceil(m.h / S), cx = W / 2, cv = document.createElement("canvas"), L = lienzo(cv, W, H);
  {
    const mk = new Uint8Array(W * H), pinta = (i, j, c) => { i = Math.round(i); j = Math.round(j); if (i < 0 || j < 0 || i >= W || j >= H) return; pon(L, i, j, c); mk[j * W + i] = 1; };
    if (k === "roca") {
      // (Fase 129) Dos piedras con sus caras planas (la luz de arriba a la izquierda), sus grietas, liquen y musgo arriba.
      const pal = P("#5d535c", "#7a6f78", "#988d95", "#b6acb0", "#d6cfd0", "#efeae8"), musgo = P("#4b7f45", "#6aa656", "#98cd74");
      const piedra = (bx, by, rx, ry, s) => { for (let j = Math.floor(by - ry); j <= Math.min(H - 1, by + ry * 0.8); j++) for (let i = Math.floor(bx - rx); i <= bx + rx; i++) {
        const dx = (i - bx) / rx, dy = (j - by) / ry, an = Math.atan2(dy, dx), borde = 1 + 0.1 * Math.sin(an * 3 + s) + 0.07 * Math.sin(an * 7 + s * 2), d = Math.hypot(dx, dy) / borde; if (d > 1) continue;
        const cara = Math.floor((an + Math.PI + s) / 1.05), l = -Math.cos((cara + 0.5) * 1.05 - Math.PI - s) * 0.42 - Math.sin((cara + 0.5) * 1.05 - Math.PI - s) * 0.62; let z = d < 0.46 ? 3.4 - dy * 2.2 - dx * 1.2 : 2.5 + l * 2.6; z += (hash(i >> 1, j, 9 + s) - 0.5) * 0.9 + (bayer(i, j) - 0.5) * 0.6;
        if (Math.abs(dx * 0.8 + dy * 0.5 - 0.22 + Math.sin(j * 0.9) * 0.06) < 0.035 && dy > -0.35) z = 0; const verde = dy < -0.32 + ruido(i, j, 5, s) * 0.55 - 0.18 && j < by; pinta(i, j, verde ? musgo[z > 3.6 ? 2 : z > 2 ? 1 : 0] : pal[Math.max(0, Math.min(5, Math.round(z)))]);
      } };
      piedra(cx + W * 0.2, H * 0.68, W * 0.25, H * 0.32, 3); piedra(cx - W * 0.13, H * 0.58, W * 0.31, H * 0.46, 1);
      for (let q = 0; q < 5; q++) { const i = Math.round(cx - W * 0.3 + hash(q, 1, 77) * W * 0.55), j = Math.round(H * (0.5 + hash(q, 2, 77) * 0.3)); if (mk[j * W + i]) { pinta(i, j, hex("#d9c66a")); if (mk[j * W + i + 1]) pinta(i + 1, j, hex("#b9a24c")); } }
    } else if (k === "fuente") {
      // (Fase 129) De cantera labrada: el pilón con su labio y sus gajos, la columna torneada, el plato y su remate (el agua
      // que cae es de verdad: bichos.js).
      const pal = P("#6f6480", "#8f849f", "#b0a6bd", "#cfc7da", "#e6e0ee", "#fbf8fd"), agua = P("#2f7fbd", "#4a9bd4", "#6fb9e6", "#a4dbf6", "#e3f7ff"), M2 = P("#5c9150", "#7fb765");
      const luz = (u) => 4.3 - Math.abs(u + 0.42) * 3.1, tono = (z) => pal[Math.max(0, Math.min(5, Math.round(z)))], cy = H * 0.74, rx = W * 0.475, ry = H * 0.17, hon = H * 0.17;
      for (let j = Math.floor(cy); j <= Math.min(H - 1, cy + ry + hon); j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const u = (i + 0.5 - cx) / rx; if (Math.abs(u) > 0.985) continue; const y0 = cy + ry * Math.sqrt(1 - u * u); if (j < y0 - 1 || j > y0 + hon) continue; const v = (j - y0) / hon, gajo = Math.abs(((Math.asin(u) / Math.PI + 0.5) * 13) % 1 - 0.5); let z = luz(u) - (v < 0.2 ? -0.8 : v > 0.82 ? 0.2 : 0.4 + (gajo > 0.4 ? 1.6 : gajo < 0.14 ? -0.5 : 0)) + (hash(i, j, 21) - 0.5) * 0.7; if (v > 0.24 && v < 0.32) z -= 1.5; pinta(i, j, v > 0.7 && hash(i >> 1, j, 22) < 0.3 ? M2[z > 2.4 ? 1 : 0] : tono(z)); }
      for (let j = Math.floor(cy - ry); j <= cy + ry; j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const u = (i + 0.5 - cx) / rx, v = (j + 0.5 - cy) / ry, d = u * u + v * v; if (d > 1) continue; if (d > 0.72) { pinta(i, j, tono((v < 0 ? 3.1 : 4.6) - u * 1.1 + (d > 0.93 ? (v < 0 ? 0.9 : -0.6) : 0) + (d < 0.78 ? (v < 0 ? -1.6 : 0.7) : 0) + (hash(i, j, 23) - 0.5) * 0.6)); continue; }
        const o = Math.sin(d * 26 + u * 2) * 0.5 + (hash(i >> 2, j, 24) - 0.5) * 0.9; pinta(i, j, agua[Math.max(0, Math.min(4, Math.round(1.6 + o - v * 1.2 - (v < -0.45 ? 1 : 0))))]); }
      const col = [[0.7, 0.115], [0.655, 0.13], [0.63, 0.075], [0.56, 0.06], [0.5, 0.085], [0.46, 0.095], [0.42, 0.075], [0.36, 0.052], [0.3, 0.06], [0.27, 0.1]];
      for (let j = Math.floor(H * 0.24); j < H * 0.74; j++) { const f = j / H; let a = 0.06; for (let q = 1; q < col.length; q++) if (f <= col[q - 1][0] && f >= col[q][0]) a = col[q][1] + (col[q - 1][1] - col[q][1]) * ((f - col[q][0]) / (col[q - 1][0] - col[q][0])); if (f > 0.7) a = 0.135; const r = W * a; for (let i = Math.floor(cx - r); i < cx + r; i++) { const u = (i + 0.5 - cx) / r; pinta(i, j, tono(luz(u) + (hash(i, j, 25) - 0.5) * 0.5 - (f < 0.33 ? 1 : 0) - ([0.63, 0.46, 0.3].some((q) => Math.abs(f - q) < 0.008) ? 1.6 : 0))); } }
      const py = H * 0.225, pr = W * 0.2, pq = H * 0.048;
      for (let j = Math.floor(py - pq); j <= py + pq * 2.4; j++) for (let i = Math.floor(cx - pr); i < cx + pr; i++) { const u = (i + 0.5 - cx) / pr, v = (j + 0.5 - py) / pq; if (u * u + v * v < 1) pinta(i, j, u * u + v * v > 0.6 ? tono(v < 0 ? 3.4 : 4.8 - u) : agua[v < 0 ? 2 : 3]); else if (v > 0 && v < 2.4 * Math.sqrt(Math.max(0, 1 - u * u)) && Math.abs(u) < 1) pinta(i, j, tono(luz(u) - v * 0.8)); }
      for (let j = Math.floor(H * 0.15); j < py; j++) { const r = 1.4 + Math.abs(Math.sin((j / H) * 40)) * 1.2; for (let i = Math.floor(cx - r); i < cx + r; i++) pinta(i, j, tono(luz((i + 0.5 - cx) / r))); }
    } else if (k === "letrero") {
      // (Fase 129) Poste de rama con su corteza, y tres tablas con veta, clavos y su dibujito; hiedra abajo.
      const mad = P("#4a2f22", "#6e4630", "#94623f", "#b98453", "#d8a870", "#efcb98");
      for (let j = Math.floor(H * 0.08); j < H; j++) { const o = Math.round(Math.sin(j * 0.17) * 0.7); for (let i = -3; i < 3; i++) pinta(cx + i + o, j, mad[Math.max(0, [2, 4, 3, 2, 1, 0][i + 3] - (hash(i, j >> 2, 41) < 0.25 ? 1 : 0))]); }
      const dib = { flor: ["#ff9fc0", "#ffe27a"], fruta: ["#ff5f5f", "#7fc26a"], agua: ["#8fd0ff", "#e8f8ff"] };
      for (const [f, dir, cual, inc] of [[0.12, 1, "fruta", 0.05], [0.31, -1, "flor", -0.04], [0.5, 1, "agua", -0.03]]) {
        const j0 = Math.floor(H * f), a = dir > 0 ? cx - 6 : 1, b = dir > 0 ? W - 1 : cx + 6;
        for (let i = Math.floor(a); i < b; i++) for (let q = 0; q < 8; q++) { const e = dir > 0 ? b - 1 - i : i - a; if (e < 4 && Math.abs(q - 3.5) > e + 0.6) continue; const j = j0 + q + Math.round((i - cx) * inc), veta = hash(i >> 3, q, 42 + j0) < 0.3; pinta(i, j, mad[q === 0 ? 5 : q === 7 ? 1 : veta ? 2 : q < 3 ? 4 : 3]); }
        for (const x of [cx - 2, cx + 1]) pinta(x, j0 + 2, hex("#3a3440")); const mx = Math.round(dir > 0 ? cx + W * 0.24 : cx - W * 0.24), my = j0 + 3 + Math.round((mx - cx) * inc), [A, B] = dib[cual].map(hex);
        if (cual === "flor") { for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pinta(mx + x, my + y, A); pinta(mx, my, B); } else if (cual === "fruta") { for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pinta(mx + x, my + y, A); pinta(mx + 1, my - 1, B); } else for (const [x, y] of [[-2, 0], [-1, 1], [0, 0], [1, 1], [2, 0]]) pinta(mx + x, my + y, A);
      }
      for (let q = 0; q < 26; q++) { const j = H - 1 - Math.floor(hash(q, 1, 43) ** 1.5 * H * 0.42), i = cx - 1 + Math.sin(j * 0.5) * 3 + (hash(q, 2, 43) - 0.5) * 2; pinta(i, j, hex(["#4f9a4c", "#6fb85f", "#93d57c"][q % 3])); }
    }
    else if (k === "porton") {
      // (Fase 131) Dos pilares de cantera con su farolito, un arco de madera con tejas y las dos hojas abiertas hacia afuera;
      // una bugambilia se trepó por un lado.
      const pie = P("#4c4350", "#6b6070", "#8b8090", "#aba0ac", "#c9c0c6", "#e6dfe0"), mad = P("#3d2619", "#5d3a26", "#7f5235", "#a26e47", "#c48e60", "#e2b685"), teja = P("#6d2f22", "#94432d", "#b85c3c", "#d57c54", "#efa679"), a0 = 9, a1 = 20, b0 = W - 21, b1 = W - 10;
      // Las hojas del portón (tablas con su Z), en escorzo.
      for (const [x0, x1, d] of [[a1 + 1, a1 + 12, 1], [b0 - 12, b0 - 1, -1]]) for (let i = x0; i <= x1; i++) { const f = d > 0 ? (i - x0) / (x1 - x0) : (x1 - i) / (x1 - x0), y0 = Math.round(H * 0.46 + f * 5 - Math.sin(f * 3.1) * 3), y1 = Math.round(H * 0.93 + f * 4), tabla = Math.floor(f * 4), orilla = (f * 4) % 1 < 0.2; for (let j = y0; j <= y1; j++) { const v = (j - y0) / (y1 - y0), tr = Math.abs(v - 0.14) < 0.045 || Math.abs(v - 0.84) < 0.045, z = Math.abs(v - (0.2 + f * 0.6)) < 0.05; pinta(i, j, tr || z ? mad[4 - (hash(i, j >> 1, 61) < 0.3 ? 1 : 0)] : orilla ? mad[0] : mad[(tabla + (hash(i, j >> 2, 62) < 0.3 ? 1 : 0)) % 2 + 1]); } pinta(i, y0 - 1, mad[4]); if (f < 0.35) for (const v of [0.14, 0.84]) pinta(i, Math.round(y0 + v * (y1 - y0)), hex("#2c2630")); }
      // Los pilares, piedra por piedra.
      for (const [x0, x1, s] of [[a0, a1, 1], [b0, b1, 2]]) { for (let j = Math.floor(H * 0.3); j < H; j++) for (let i = x0; i <= x1; i++) { const fila = Math.floor(j / 6), corre = (fila & 1) * 4, col = Math.floor((i - x0 + corre) / 7), junta = j % 6 === 0 || (i - x0 + corre) % 7 === 0, lado = (i - x0) / (x1 - x0), q = hash(col, fila, 63 + s); let z = junta ? 1 : 3.2 + (q - 0.5) * 1.8 - lado * 1.5 + (j % 6 === 1 ? 0.8 : 0) + (bayer(i, j) - 0.5) * 0.7; if (!junta && j > H * 0.86 && hash(i, j, 64) < 0.35) { pinta(i, j, hex(q > 0.5 ? "#5f8f4c" : "#7dad5e")); continue; } pinta(i, j, pie[Math.max(0, Math.min(5, Math.round(z)))]); }
        for (let i = x0 - 2; i <= x1 + 2; i++) for (let j = 0; j < 4; j++) pinta(i, Math.floor(H * 0.3) - 1 - j, pie[j === 3 ? 5 : j === 0 ? 1 : 4 - (i > (x0 + x1) / 2 ? 1 : 0)]); }
      // El arco: viga, canecillos y su tejadito.
      const yv = Math.floor(H * 0.215); for (let i = a0 - 3; i <= b1 + 3; i++) { for (let j = 0; j < 5; j++) pinta(i, yv + j, mad[j === 0 ? 5 : j === 4 ? 1 : hash(i >> 2, j, 65) < 0.3 ? 2 : 3]); if ((i - a0) % 7 === 0) for (let j = 5; j < 8; j++) { pinta(i, yv + j, mad[2]); pinta(i + 1, yv + j, mad[1]); } }
      for (let r = 0; r < 4; r++) for (let i = a0 - 7 + r; i <= b1 + 7 - r; i++) { const u = (i + r * 2) % 5, y = yv - 1 - r * 3; for (let j = 0; j < 3; j++) pinta(i, y - j, teja[Math.max(0, Math.min(4, (u === 0 ? 0 : u === 1 ? 3 : u === 2 ? 4 : u === 3 ? 2 : 1) - (j === 0 ? 1 : 0) - (hash(i / 5, r, 66) < 0.25 ? 1 : 0)))]); }
      for (let i = a0 - 3; i <= b1 + 3; i++) { pinta(i, yv - 13, teja[i % 6 < 2 ? 4 : 3]); pinta(i, yv - 12, teja[1]); }
      // Los farolitos.
      for (const x of [a1 + 5, b0 - 5]) { for (let j = 0; j < 4; j++) pinta(x, yv + 5 + j, hex("#2c2630")); for (let j = 0; j < 8; j++) for (let i = -3; i <= 3; i++) { const o = j === 0 || j === 7 || Math.abs(i) === 3; if (j === 0 && Math.abs(i) > 2) continue; pinta(x + i, yv + 9 + j, o ? hex("#2c2630") : hex(Math.abs(i) < 2 && j > 2 && j < 6 ? "#fff3c4" : "#ffc765")); } }
      // La bugambilia (y la hiedra del otro lado).
      for (let q = 0; q < 230; q++) { const t = hash(q, 1, 67), en = hash(q, 2, 67), x = t < 0.55 ? b1 + 1 - en * 9 : b1 - 2 - (t - 0.55) * 62, y = t < 0.55 ? H * (0.98 - t * 1.45) + (en - 0.5) * 6 : yv + 2 + Math.sin(t * 40) * 3 + (en - 0.5) * 8, f = hash(q, 3, 67); if (x < a1 + 14) continue; const c = f < 0.42 ? ["#3f7a3d", "#5a9a4c", "#83bd62"][q % 3] : ["#b52a72", "#d9458d", "#f277ae", "#ffb3d2"][q % 4]; pinta(x, y, hex(c)); if (f > 0.3) pinta(x + 1, y, hex(c)); if (f > 0.6) pinta(x, y + 1, hex(c)); }
      for (let q = 0; q < 70; q++) { const t = hash(q, 1, 68), x = a0 - 1 + hash(q, 2, 68) * 7 + Math.sin(t * 20) * 2, y = H * (0.99 - t * 0.5); pinta(x, y, hex(["#3f7a3d", "#5a9a4c", "#83bd62"][q % 3])); pinta(x + 1, y, hex(["#5a9a4c", "#3f7a3d", "#6fae57"][q % 3])); }
    }
    silueta(L, mk, W, H, null, hex("#3a2c38"));
  }
  L.ctx.putImageData(L.img, 0, 0); const out = cv.toDataURL();
  SPRITES.set(clave, out);
  return out;
}


/** Lo que había la primera vez en el jardín de 700 (Fase 63), y a dónde se va en el patio grande. */
export const MUDANZA = { ja0: [790, 800], ja1: [970, 650], ja2: [1050, 540], ja3: [1350, 540], ja4: [1300, 690], ja5: [1110, 700], ja7: [1480, 660], ja8: [1530, 600] };
