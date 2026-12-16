#!/usr/bin/env node
/**
 * FLORECITA (Fases 110 y 112): la muñeca de pelo largo y ondulado, con su pasador en el pelo, su chamarrita y sus
 * tenis, de la hoja de sprites que subiste (EditorDev/assets/munecos/fuente/florecita-caminar.png, 1536 × 1024): cuatro
 * renglones (de frente, de lado hacia la derecha, de espaldas y de lado hacia la izquierda), cada uno con siete pasos de
 * caminar y, al final, sentadita. (La hoja de la Fase 110, florecita-hoja.png, se queda guardada en fuente/.)
 *
 *   node herramientas/sprites-florecita.mjs [--hoja ruta.png]
 *
 *   1. El fondo (oscuro y parejo) se quita rellenando desde las orillas con poca tolerancia (su contorno es más oscuro
 *      que el fondo, ahí se detiene) y se separa cada cuadro; se acomodan en renglones y columnas («renglón.columna»).
 *   2. Cada renglón es su propia animación. Para que el paso sea fluido: todos los cuadros con la MISMA escala (la
 *      del renglón: de pie mide ALTO pixeles, cada pixel como uno del monito), los pies siempre en el piso y centrados
 *      por la cabeza (así no tiembla de lado), el ciclo ordenado para que el último paso empalme con el primero y la
 *      paleta reducida a colores de pixel art.
 *   3. De ahí salen también: quieta (respira: el cuerpo baja un pixel y regresa), correr (los mismos pasos más rápido),
 *      brinco, saludito y bailecito (con sus saltitos), y sentadita en las cuatro direcciones.
 * Escribe EditorDev/assets/munecos/florecita.png y EditorDev/components/casita/florecita-datos.js.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { leerPng, atlas, hoja, trazos } from "./pixel3d.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 64, H = 100, PX = 32, PY = 94, COLS = 16, ALTO = 76;
const HOJA = quitarFondo(leerPng(fs.readFileSync(path.join(RAIZ, "EditorDev/assets/munecos/fuente/florecita-caminar.png"))));

/** Quita el fondo parejo: rellena desde las orillas todo lo que se parece al color del rincón (tolerancia chiquita). */
function quitarFondo(img, tol = 11) {
  const { w, h, rgba } = img, cuenta = new Map();
  // El color del fondo: el que más se repite en las orillas.
  for (let x = 0; x < w; x += 2) for (const y of [0, h - 1]) { const k = (y * w + x) * 4, c = (rgba[k] << 16) | (rgba[k + 1] << 8) | rgba[k + 2]; cuenta.set(c, (cuenta.get(c) || 0) + 1); }
  for (let y = 0; y < h; y += 2) for (const x of [0, w - 1]) { const k = (y * w + x) * 4, c = (rgba[k] << 16) | (rgba[k + 1] << 8) | rgba[k + 2]; cuenta.set(c, (cuenta.get(c) || 0) + 1); }
  const c0 = [...cuenta].sort((a, b) => b[1] - a[1])[0][0], f = [c0 >> 16, (c0 >> 8) & 255, c0 & 255], visto = new Uint8Array(w * h), pila = [];
  const parecido = (k) => Math.abs(rgba[k * 4] - f[0]) + Math.abs(rgba[k * 4 + 1] - f[1]) + Math.abs(rgba[k * 4 + 2] - f[2]) <= tol;
  for (let x = 0; x < w; x++) pila.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) pila.push(y * w, y * w + w - 1);
  while (pila.length) {
    const k = pila.pop();
    if (visto[k] || !parecido(k)) continue;
    visto[k] = 1; rgba[k * 4 + 3] = 0;
    const x = k % w;
    if (x > 0) pila.push(k - 1); if (x < w - 1) pila.push(k + 1); if (k >= w) pila.push(k - w); if (k < w * (h - 1)) pila.push(k + w);
  }
  return img;
}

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

/* ── 2. Las animaciones: cada renglón, su animación ── */
const rango = (r, a, b) => Array.from({ length: b - a + 1 }, (_, i) => `${r}.${a + i}`);
const PASOS = { S: 0, E: 1, N: 2, W: 3 };
if (process.argv.includes("--cajas")) { for (const [id, k] of Object.entries(CAJAS)) console.log(id, k.x, k.y, k.w, k.h); process.exit(0); }
/** [se repite, ms por cuadro (o lista), ids, { espejo, alza: [pixeles hacia arriba por cuadro], respira, escala }] */
const ANIM = {};
for (const [d, r] of Object.entries(PASOS)) {
  const pasos = rango(r, 0, 6), base = `${r}.0`;
  ANIM[`camina_${d}`] = [1, 105, pasos];
  ANIM[`corre_${d}`] = [1, 72, pasos];
  ANIM[`quieto_${d}`] = [1, [900, 120, 700, 120], [base, base, base, base], { respira: [0, 1, 1, 0] }];
  ANIM[`sentada_${d}`] = [1, [1100, 900], [`${r}.7`, `${r}.7`], { respira: [0, 1], escala: pasos }];
}
const S0 = "0.0";
ANIM.brinca_S = [0, [80, 70, 70, 90, 70, 70, 120], Array(7).fill(S0), { alza: [0, 4, 8, 10, 8, 4, 0], respira: [1, 0, 0, 0, 0, 0, 1] }];
ANIM.saluda_S = [1, [140, 140, 140, 140], Array(4).fill(S0), { alza: [0, 2, 0, 2] }];
ANIM.baila_S = [1, 170, ["0.1", "0.0", "0.4", "0.0"], { alza: [0, 3, 0, 3], escala: rango(0, 0, 6) }];
ANIM.brinca_E = [0, [80, 70, 70, 90, 70, 70, 120], Array(7).fill("1.0"), { alza: [0, 4, 8, 10, 8, 4, 0], respira: [1, 0, 0, 0, 0, 0, 1] }];
ANIM.brinca_W = [0, [80, 70, 70, 90, 70, 70, 120], Array(7).fill("3.0"), { alza: [0, 4, 8, 10, 8, 4, 0], respira: [1, 0, 0, 0, 0, 0, 1] }];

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
/** Respira: lo de arriba de la cintura baja un pixel (la cabeza y los hombros), los pies quietos. */
function respirar(f) {
  let y0 = H, y1 = 0; f.forEach((c, i) => { if (c) { const y = Math.floor(i / W); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
  const corte = Math.round(y0 + (y1 - y0) * 0.55), g = f.slice();
  for (let y = corte; y > y0 - 1; y--) for (let x = 0; x < W; x++) g[y * W + x] = y - 1 >= 0 ? f[(y - 1) * W + x] : null;
  return g;
}
/** Sube el cuadro entero (un saltito). */
const alzar = (f, n) => f.map((_, i) => { const y = Math.floor(i / W) + n; return y < H ? f[y * W + (i % W)] : null; });
const cuadros = [], CLIPS = {}, falta = new Set();
for (const [nom, [loop, ms, ids, op = {}]] of Object.entries(ANIM)) {
  const renglon = ids[0].split(".")[0], ref = (op.escala || rango(renglon, 0, 6)).map((i) => CAJAS[i]?.h).filter(Boolean), s = ALTO / mediana(ref);
  const fr = [];
  ids.forEach((id, j) => {
    const k = CAJAS[id]; if (!k) { falta.add(id); return; }
    let f = enCuadro(escalar(k, s, !!op.espejo));
    if (op.respira?.[j]) f = respirar(f);
    if (op.alza?.[j]) f = alzar(f, op.alza[j]);
    fr.push([cuadros.length, Array.isArray(ms) ? ms[j] : ms]); cuadros.push(f);
  });
  CLIPS[nom] = [loop, fr];
}
if (falta.size) console.warn("Faltan cuadros:", [...falta].join(", "));

/* ── 4. Las cabezas solas para el monito de bulto (sentada o acostada en un mueble) ── */
const esPiel = (c) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return r > 190 && g > 140 && b > 120 && r > b; };
function barbilla(f) { let fila = -1; for (let y = 0; y < PY - ALTO * 0.5; y++) for (let x = 0; x < W; x++) { const c = f[y * W + x]; if (c && esPiel(c)) fila = Math.max(fila, y); } return fila; }
const f0 = cuadros[CLIPS.quieto_S[1][0][0]], BARB = barbilla(f0), corte = BARB + 4;
const soloCabeza = (f) => f.map((c, i) => (Math.floor(i / W) <= corte ? c : null));
const CAB = {};
for (const [vista, clip] of [["frente", "quieto_S"], ["tres", "quieto_E"], ["espalda34", "quieto_N"], ["espalda", "quieto_N"]]) { CAB[vista] = { normal: cuadros.length }; cuadros.push(soloCabeza(cuadros[CLIPS[clip][1][0][0]])); }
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
 *  desde las hojas que subiste (no se edita a mano). Sus colores son los suyos (no se pintan).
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
