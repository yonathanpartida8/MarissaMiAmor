#!/usr/bin/env node
/**
 * FLORECITA (Fase 110): la niña de pelo largo con su florecita en el pelo y su uniforme, de la hoja de sprites que
 * subiste (EditorDev/assets/munecos/fuente/florecita-hoja.png, 1536 × 1024, 175 cuadros).
 *
 *   node herramientas/sprites-florecita.mjs [--hoja ruta.png]
 *
 * La hoja viene dibujada a otra escala (y cada renglón un poquito más chico que el de arriba), así que aquí:
 *   1. Se separa cada cuadro (lo que no es transparente, pegadito) y se acomodan en renglones (por dónde pisan) y en
 *      orden de izquierda a derecha: «renglón.columna», como en la hoja.
 *   2. Cada animación se escala a su tamaño normal: de pie mide lo mismo que el muñeco (ALTO pixeles; cada pixel mide
 *      lo mismo que uno del monito), promediando los pixeles de la hoja (premultiplicados) y dejando cada pixel o lleno
 *      o vacío, como pixel art. Las que no son de pie (correr, sentada, dormida) usan la escala de las de pie de su
 *      renglón.
 *   3. Cada cuadro se pone en un cuadro de 64 × 100 con los pies (o lo que toca el piso) en (32, 94) y centrado por la
 *      cabeza (así no «brinca» de lado al caminar). Las direcciones que faltan se sacan en espejo.
 * Escribe EditorDev/assets/munecos/florecita.png y EditorDev/components/casita/florecita-datos.js.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { leerPng, atlas, hoja, trazos } from "./pixel3d.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 64, H = 100, PX = 32, PY = 94, COLS = 16, ALTO = 76;
const HOJA = leerPng(fs.readFileSync(path.join(RAIZ, "EditorDev/assets/munecos/fuente/florecita-hoja.png")));

/* ── 1. Separar los cuadros ── */
function separar({ w, h, rgba }) {
  const m = new Uint8Array(w * h), lab = new Int32Array(w * h).fill(-1), cs = [];
  for (let i = 0; i < w * h; i++) m[i] = rgba[i * 4 + 3] > 128 ? 1 : 0;
  for (let i = 0; i < w * h; i++) {
    if (!m[i] || lab[i] >= 0) continue;
    const st = [i]; lab[i] = cs.length; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
    while (st.length) {
      const k = st.pop(), X = k % w, Y = (k / w) | 0; n++;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
      for (const q of [k - 1, k + 1, k - w, k + w]) if (q >= 0 && q < w * h && m[q] && lab[q] < 0 && Math.abs((q % w) - X) <= 1) { lab[q] = cs.length; st.push(q); }
    }
    cs.push({ x0, y0, x1, y1, n });
  }
  let L = cs.filter((q) => q.n > 3), cambio = true;
  while (cambio) {
    cambio = false;
    for (let i = 0; i < L.length && !cambio; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j];
      if (a.x0 - 4 <= b.x1 && b.x0 - 4 <= a.x1 && a.y0 - 4 <= b.y1 && b.y0 - 4 <= a.y1) { a.x0 = Math.min(a.x0, b.x0); a.y0 = Math.min(a.y0, b.y0); a.x1 = Math.max(a.x1, b.x1); a.y1 = Math.max(a.y1, b.y1); a.n += b.n; L.splice(j, 1); cambio = true; break; }
    }
  }
  L = L.filter((q) => q.n > 300).map((q) => ({ x: q.x0, y: q.y0, w: q.x1 - q.x0 + 1, h: q.y1 - q.y0 + 1 }));
  L.sort((a, b) => a.y - b.y);
  const filas = [];
  for (const k of L) { const f = filas.find((f) => Math.abs(f.base - (k.y + k.h)) < 40); if (f) f.c.push(k); else filas.push({ base: k.y + k.h, c: [k] }); }
  const porId = {};
  filas.forEach((f, r) => { f.c.sort((a, b) => a.x - b.x); f.c.forEach((k, i) => (porId[`${r}.${i}`] = k)); });
  return porId;
}
const CAJAS = separar(HOJA);

/* ── 2. Las animaciones: qué cuadros de la hoja (renglón.columna), en qué dirección y con qué escala ── */
const rango = (r, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${r}.${a + i}`);
/** { clip: [se repite, ms, ids, { espejo, escala: ids de las de pie de referencia }] } */
const ANIM = {
  quieto_S: [1, 150, rango(0, 0, 9)], quieto_N: [1, 150, rango(0, 10, 19)],
  quieto_SW: [1, 160, rango(1, 0, 9)], quieto_SE: [1, 160, rango(1, 15, 19)],
  quieto_W: [1, 160, rango(1, 0, 9)], quieto_E: [1, 160, rango(1, 15, 19)],
  quieto_NE: [1, 160, rango(4, 10, 14)], quieto_NW: [1, 160, rango(4, 10, 14), { espejo: true }],
  camina_S: [1, 95, rango(4, 0, 9)], camina_N: [1, 120, ["1.10", "1.12", "1.13", "1.14"]],
  camina_W: [1, 95, rango(2, 0, 9)], camina_E: [1, 95, rango(2, 10, 19)],
  camina_SW: [1, 95, rango(3, 0, 9)], camina_SE: [1, 105, rango(3, 15, 19)],
  camina_NE: [1, 105, rango(4, 10, 14)], camina_NW: [1, 105, rango(4, 10, 14), { espejo: true }],
  corre_E: [1, 80, rango(6, 0, 4), { escala: rango(6, 15, 17) }], corre_W: [1, 80, rango(6, 5, 9), { escala: rango(6, 15, 17) }],
  corre_SE: [1, 80, rango(6, 0, 4), { escala: rango(6, 15, 17) }], corre_SW: [1, 80, rango(6, 5, 9), { escala: rango(6, 15, 17) }],
  saluda_S: [1, 120, rango(7, 10, 14)],
  platica_S: [1, 140, rango(6, 10, 14), { escala: rango(6, 15, 17) }],
  piensa_S: [1, 260, rango(8, 15, 17), { escala: rango(8, 15, 17) }],
  brinca_S: [0, 90, rango(7, 3, 9), { escala: rango(7, 10, 14) }],
  baila_S: [1, 120, [...rango(7, 3, 9), ...rango(7, 3, 9).reverse().slice(1, -1)], { escala: rango(7, 10, 14) }],
  recoge_S: [0, 110, [...rango(8, 0, 2), "8.2", ...rango(8, 0, 2).reverse()], { escala: rango(8, 15, 17) }],
  sentarse_S: [0, 120, rango(6, 15, 19), { escala: rango(6, 15, 17) }],
  sentada_S: [1, 220, rango(8, 10, 14), { escala: rango(8, 15, 17) }],
  duerme_S: [1, 600, ["8.18", "8.19"], { escala: rango(8, 15, 17) }],
};

/* ── 3. Escalar y acomodar cada cuadro ── */
const mediana = (v) => { const s = [...v].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
function escalar(k, s, espejo) {
  const ow = Math.max(1, Math.round(k.w * s)), oh = Math.max(1, Math.round(k.h * s)), out = new Array(ow * oh).fill(null), N = 4;
  for (let oy = 0; oy < oh; oy++) for (let ox = 0; ox < ow; ox++) {
    let a = 0, r = 0, g = 0, b = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const sx = Math.min(k.w - 1, Math.floor(((ox + (i + 0.5) / N) / ow) * k.w)), sy = Math.min(k.h - 1, Math.floor(((oy + (j + 0.5) / N) / oh) * k.h));
      const q = ((k.y + sy) * HOJA.w + k.x + sx) * 4, al = HOJA.rgba[q + 3] / 255;
      a += al; r += HOJA.rgba[q] * al; g += HOJA.rgba[q + 1] * al; b += HOJA.rgba[q + 2] * al;
    }
    if (a / (N * N) < 0.5) continue;
    const hx = (v) => Math.round(v / a).toString(16).padStart(2, "0");
    out[oy * ow + (espejo ? ow - 1 - ox : ox)] = "#" + hx(r) + hx(g) + hx(b);
  }
  // Sin pixeles sueltos (un pixel solito, sin vecinos).
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const i = y * ow + x; if (out[i] && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < ow && Y < oh && out[Y * ow + X]; })) out[i] = null; }
  return { ow, oh, px: out };
}
function enCuadro({ ow, oh, px }) {
  const f = new Array(W * H).fill(null);
  let pie = 0, sx = 0, n = 0;
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) if (px[y * ow + x]) { pie = Math.max(pie, y); if (y < oh * 0.35) { sx += x; n++; } }
  const cx = n ? sx / n : ow / 2, dx = Math.round(PX - cx), dy = PY - pie;
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const c = px[y * ow + x], X = x + dx, Y = y + dy; if (c && X >= 0 && Y >= 0 && X < W && Y < H) f[Y * W + X] = c; }
  return f;
}
const cuadros = [], CLIPS = {}, falta = new Set();
for (const [nom, [loop, ms, ids, op = {}]] of Object.entries(ANIM)) {
  const ref = (op.escala || ids).map((i) => CAJAS[i]?.h).filter(Boolean), s = ALTO / mediana(ref);
  const fr = [];
  for (const id of ids) { const k = CAJAS[id]; if (!k) { falta.add(id); continue; } fr.push([cuadros.length, ms]); cuadros.push(enCuadro(escalar(k, s, !!op.espejo))); }
  CLIPS[nom] = [loop, fr];
}
if (falta.size) console.warn("Faltan cuadros:", [...falta].join(", "));

/* ── 4. Las cabezas solas para el monito de bulto (sentada o acostada en un mueble) ── */
const esPiel = (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r > 190 && g > 140 && b > 120 && r > b; };
function barbilla(f) { let fila = -1; for (let y = 0; y < PY - ALTO * 0.5; y++) for (let x = 0; x < W; x++) { const c = f[y * W + x]; if (c && esPiel(c)) fila = Math.max(fila, y); } return fila; }
const f0 = cuadros[CLIPS.quieto_S[1][0][0]], BARB = barbilla(f0), corte = BARB + 4;
const soloCabeza = (f) => f.map((c, i) => (Math.floor(i / W) <= corte ? c : null));
const CAB = {};
for (const [vista, clip] of [["frente", "quieto_S"], ["tres", "quieto_SE"], ["espalda34", "quieto_NE"], ["espalda", "quieto_N"]]) { CAB[vista] = { normal: cuadros.length }; cuadros.push(soloCabeza(cuadros[CLIPS[clip][1][0][0]])); }
/* ── 5. Paleta de pixel art: la hoja viene con degradados suaves; se reduce a PALETA colores (k-medias), así se ve como
   lo demás del juego y el atlas pesa mucho menos. ── */
const PALETA = 48, rgbDe = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
{
  const todos = []; for (const f of cuadros) for (const c of f) if (c) todos.push(rgbDe(c));
  let C = Array.from({ length: PALETA }, (_, i) => todos[Math.floor(((i + 0.5) / PALETA) * todos.length * 0.9973) % todos.length].slice());
  const cerca = (v) => { let m = 0, d = 1e9; for (let k = 0; k < C.length; k++) { const e = (v[0] - C[k][0]) ** 2 * 0.3 + (v[1] - C[k][1]) ** 2 * 0.59 + (v[2] - C[k][2]) ** 2 * 0.11; if (e < d) { d = e; m = k; } } return m; };
  for (let it = 0; it < 12; it++) {
    const S = C.map(() => [0, 0, 0, 0]);
    for (let i = 0; i < todos.length; i += 3) { const v = todos[i], k = cerca(v); S[k][0] += v[0]; S[k][1] += v[1]; S[k][2] += v[2]; S[k][3]++; }
    C = C.map((c, k) => (S[k][3] ? [S[k][0] / S[k][3], S[k][1] / S[k][3], S[k][2] / S[k][3]] : todos[(k * 7919) % todos.length].slice()));
  }
  const hx = (v) => "#" + v.map((x) => Math.round(x).toString(16).padStart(2, "0")).join(""), memo = new Map();
  for (const f of cuadros) for (let i = 0; i < f.length; i++) if (f[i]) { if (!memo.has(f[i])) memo.set(f[i], hx(C[cerca(rgbDe(f[i]))])); f[i] = memo.get(f[i]); }
}
const A = atlas(cuadros, W, H, COLS);
fs.writeFileSync(path.join(RAIZ, "EditorDev/assets/munecos/florecita.png"), A.png);
fs.writeFileSync(path.join(RAIZ, "EditorDev/components/casita/florecita-datos.js"), `/** (Fase 110) Florecita: sus animaciones en el atlas assets/munecos/florecita.png (cuadros de ${W} × ${H}, ${COLS} por
 *  renglón; los pies en (${PX}, ${PY}); cada pixel mide 2 como el monito). Hecho por herramientas/sprites-florecita.mjs
 *  desde la hoja que subiste (no se edita a mano). Sus colores son los suyos (no se pintan).
 *  CLIPS: por animación y dirección, [se repite, [[cuadro, milisegundos], …]]. QUIETO: su primer cuadro de frente, en
 *  trazos por color. CABEZAS: su cabeza sola para el monito de bulto y la fila de su barbilla. */
export const CUADRO = { w: ${W}, h: ${H}, x: ${PX}, y: ${PY}, cols: ${COLS}, ancho: ${A.AW}, alto: ${A.AH} };
export const CLIPS = ${JSON.stringify(CLIPS)};
export const QUIETO = ${JSON.stringify(trazos(cuadros[CLIPS.quieto_S[1][0][0]], W, H))};
export const CABEZAS = ${JSON.stringify({ ...CAB, barbilla: BARB })};
`);
console.log(`Florecita: ${cuadros.length} cuadros, ${Object.keys(CLIPS).length} animaciones, atlas ${A.AW} × ${A.AH}, ${(A.png.length / 1024).toFixed(0)} KB, barbilla ${BARB}`);
const ih = process.argv.indexOf("--hoja");
if (ih > 0 && process.argv[ih + 1]) {
  const filas = Object.values(CLIPS).map(([, fr]) => fr.map(([i]) => cuadros[i]).slice(0, 12));
  fs.writeFileSync(process.argv[ih + 1], hoja(filas, W, H, 2));
}
