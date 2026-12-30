/**
 * (Fase 125) LAS TEXTURAS PBR DE LA CASITA (physically based rendering).
 *
 * Cada mueble, cada pared, cada piso y los monitos llevan, además de su color de siempre (el albedo: su dibujo, sin
 * tocarlo), los mapas que hacen que la luz los trate como lo que son:
 *
 *   · NORMAL    hacia dónde mira cada cuadrito: por qué cara se ve, lo redondo de su volumen, el bisel de cada parte
 *               (los cojines inflados, los cajones con su orilla) y el relieve fino de su material (la veta, el tejido).
 *   · RUGOSIDAD qué tan mate o pulido es: el vidriado y el metal brillan apretadito, la tela casi nada, la madera
 *               barnizada a medias (y menos en sus vetas).
 *   · METAL     lo metálico refleja la luz de su propio color (el latón, dorado).
 *   · EMISIÓN   lo que da su propia luz (focos, pantallas).
 *   · HONDURA   a qué distancia está cada cuadrito, para que unas cosas les den sombra a otras.
 *
 * Se guardan en dos imágenes RGBA de 8 bits, del mismo tamaño que su dibujo:
 *   a = [normal x, normal y, hondura alta, hondura baja]     b = [rugosidad, metal, emisión, material (0 = nada)]
 * La normal va en el espacio de la vista (x a la derecha, y hacia abajo; z sale sola: siempre ve hacia ti).
 * Las usa motor3d.js. (Fase 126) Encima del relieve del dibujo va el de su MATERIAL DE VERDAD, escaneado (materiales.js):
 * la veta del roble, el tejido del lino, el grano del cuero. Cada parte (cada cajón, cada cojín) agarra su propio pedazo.
 * `t` (128 = igual) es cuánto aclara u oscurece cada cuadrito ese material: en promedio, nada (no cambia el color).
 */
import { M, hsl } from "./acabado.js";
import { MAT } from "./malla.js";
import { materiales, lugarReal, REAL } from "./materiales.js";

/** Por material: [rugosidad, metal, emisión, relieve fino, bisel, ancho del bisel]. */
export const PROPS = {
  [M.NADA]: [0.7, 0, 0, 0.3, 0.25, 2], [M.PINTADO]: [0.52, 0, 0, 0.3, 0.45, 2], [M.MADERA]: [0.56, 0, 0, 0.8, 0.45, 2],
  [M.TELA]: [0.93, 0, 0, 0.6, 0.62, 5], [M.CUERO]: [0.42, 0, 0, 0.45, 0.6, 5], [M.METAL]: [0.27, 0.85, 0, 0.12, 0.6, 2],
  [M.VIDRIO]: [0.08, 0, 0.06, 0.08, 0.35, 2], [M.CERAMICA]: [0.16, 0, 0, 0.12, 0.55, 3], [M.PLANTA]: [0.6, 0, 0, 1, 0.5, 2],
  [M.PIEDRA]: [0.86, 0, 0, 1, 0.45, 2], [M.PANTALLA]: [0.12, 0, 1, 0.04, 0.1, 1], [M.LUZ]: [0.5, 0, 1, 0.1, 0.3, 2],
  [M.OSCURO]: [0.8, 0, 0, 0.2, 0.2, 1], [M.LATON]: [0.3, 0.9, 0, 0.12, 0.6, 2], [M.MADERA_PINTADA]: [0.46, 0, 0, 0.5, 0.45, 2],
  [MAT.piel]: [0.58, 0, 0, 0, 0, 0], [MAT.zapato]: [0.45, 0, 0, 0, 0, 0], [MAT.pelo]: [0.5, 0, 0, 0.7, 0, 0], [MAT.ojo]: [0.1, 0, 0, 0, 0, 0],
};
const propsDe = (m) => PROPS[m] || PROPS[1];
/** (Fase 126) El material escaneado de cada cosa: [cuál, cuánto se nota su tono, su relieve, cuánto cambia lo pulido, ¿con veta?]. */
export const ESCANEO = {
  [M.MADERA]: [REAL.roble, 1.25, 0.9, 1, 1], [M.MADERA_PINTADA]: [REAL.roble, 0.45, 0.6, 0.8, 1], [M.PINTADO]: [REAL.yeso, 0.5, 0.35, 0.6, 0],
  [M.TELA]: [REAL.terciopelo, 0.5, 0.5, 0.5, 0], [M.CUERO]: [REAL.cuero, 0.9, 0.9, 1, 0], [M.METAL]: [REAL.metal, 0.9, 0.7, 1, 1], [M.LATON]: [REAL.metal, 0.8, 0.6, 1, 1],
  [M.CERAMICA]: [REAL.marmol, 0.35, 0.2, 0.4, 0], [M.PIEDRA]: [REAL.tosco, 0.8, 1, 0.8, 0], [M.PLANTA]: [REAL.pasto, 0.3, 0.45, 0.5, 0],
};
const azar1 = (n) => { let h = Math.imul(n ^ 0x5bd1e995, 374761393); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const n8 = (v) => Math.round(lim(v, -1, 1) * 127) + 128;
/** La hondura (en medidas del mundo, contada desde el centro de la cosa) en dos bytes. */
const ZK = 16, Z0 = 32768;
const ponZ = (a, k, z) => { const v = lim(Math.round(z * ZK) + Z0, 0, 65535); a[k + 2] = v >> 8; a[k + 3] = v & 255; };
export const HONDURA_K = ZK;

/** Las normales de cada cuadrito según cuánto sube y baja su alto (h), con lo que toque de su cara. */
function escribir(a, b, k, nx, ny, z, ru, me, em, m) {
  const l = Math.hypot(nx, ny);
  if (l > 0.98) { nx *= 0.98 / l; ny *= 0.98 / l; }
  a[k] = n8(nx); a[k + 1] = n8(ny); ponZ(a, k, z);
  b[k] = lim(Math.round(ru * 255), 6, 255); b[k + 1] = lim(Math.round(me * 255), 0, 255); b[k + 2] = lim(Math.round(em * 255), 0, 255); b[k + 3] = m;
}

const HECHOS = new WeakMap(), HECHOS_VENTANA = new WeakMap();
/**
 * Los mapas PBR de una vista de girar.js: { W, H, a, b } (o null si todavía no se puede). `img` es su dibujo ya
 * terminado (el lienzo o la imagen), al doble de resolución que sus cuadritos.
 */
export function mapasDeVista(v, img) {
  if (!v || !img) return null;
  const llave = v.pbr || img, ya = HECHOS.get(llave);
  if (ya && ya.vm === materiales.v) return ya;
  const px = pixelesDe(img, v.pbr ? v.pbr.W * 2 : 0, v.pbr ? v.pbr.H * 2 : 0);
  if (!px) return null;
  const r = v.pbr ? deVolumen(px, v.pbr) : deImagen(px);
  r.vm = materiales.v;
  HECHOS.set(llave, r);
  return r;
}
/** Los mapas de cualquier imagen (una foto, un dibujo suelto): plana, con su orilla biselada. */
export function mapasDeImagen(img, mat = M.PINTADO, wm = 0, hm = 0, HECHO = HECHOS) {
  if (!img) return null;
  const ya = HECHO.get(img);
  if (ya) return ya;
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, W = wm ? Math.min(256, Math.max(1, Math.round(wm / 2))) : Math.min(256, w), H = hm ? Math.min(256, Math.max(1, Math.round(hm / 2))) : Math.min(256, h);
  const px = pixelesDe(img, W, H), r = px ? deImagen(px, mat) : deImagen({ W, H, d: new Uint8ClampedArray(W * H * 4).fill(255) }, mat);
  HECHO.set(img, r);
  return r;
}
/** (Fase 126) Una ventana: su marco es madera, sus cortinas (color C) son tela y lo demás es el vidrio, por donde entra la luz. */
export function mapasDeVentana(img, C, wm, hm) {
  const n = parseInt(String(C || "").slice(1), 16), [hc, sc] = Number.isFinite(n) ? hsl((n >> 16) & 255, (n >> 8) & 255, n & 255) : [-99, 0];
  return mapasDeImagen(img, (r, g, b, orilla, W, H) => {
    // (El cielo del atardecer también es naranja: el marco se conoce por estar en la orilla; el travesaño, por su café.)
    if (orilla(Math.max(1, Math.round(W * 0.055)), Math.max(1, Math.round(H * 0.08)))) return M.MADERA;
    const [h, s, l] = hsl(r, g, b), dh = Math.abs(((h - hc + 540) % 360) - 180);
    if ((sc > 0.1 ? s > 0.2 && dh < 14 : s > 0.22 && (h > 322 || h < 6)) && orilla(Math.round(W * 0.2), 0)) return M.TELA;   // (sin saber su color: rojas o rosas)
    return h >= 18 && h <= 44 && s >= 0.2 && l > 0.13 && l < 0.58 ? M.MADERA : M.VIDRIO;
  }, wm, hm, HECHOS_VENTANA);
}
let LZ = null;
export function pixelesDe(img, W, H) {
  W = W || img.naturalWidth || img.width; H = H || img.naturalHeight || img.height;
  if (!W || !H) return null;
  try {
    if (!LZ) LZ = document.createElement("canvas");
    if (LZ.width < W || LZ.height < H) { LZ.width = Math.max(LZ.width, W); LZ.height = Math.max(LZ.height, H); }
    const x = LZ.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H); x.drawImage(img, 0, 0, W, H);
    return { W, H, d: x.getImageData(0, 0, W, H).data };
  } catch (e) { return null; }   // (una foto de otro lado no se puede leer: va plana)
}
const luz = (d, k) => (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255;

function deVolumen({ W, H, d }, P) {
  const n = W * H, a = new Uint8Array(n * 4), b = new Uint8Array(n * 4), t = new Uint8Array(n).fill(128), rl = materiales.relieve, tn = materiales.tono, cel = (x, y) => (y >> 1) * P.W + (x >> 1);
  // Lo hondo, suavizado entre cuadritos (así lo redondo se siente redondo y no de escalones).
  const zs = new Float32Array(P.W * P.H);
  for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) {
    const q = y * P.W + x; if (!P.cara[q]) continue;
    let s = 0, w = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= P.W || Y >= P.H) continue;
      const t = Y * P.W + X; if (P.cara[t] !== P.cara[q] || Math.abs(P.z[t] - P.z[q]) > 200) continue;
      s += P.z[t]; w++;
    }
    zs[q] = s / w / 64;
  }
  // (Fase 126) Cada parte: qué tan ancha y alta es (la veta corre a lo largo) y de qué pedazo del material sale.
  const partes = new Map();
  if (rl) for (let y = 0; y < P.H; y++) for (let x = 0; x < P.W; x++) { const q = y * P.W + x; if (!P.cara[q]) continue; const k = P.cara[q] * 4096 + P.reg[q]; let r = partes.get(k); if (!r) partes.set(k, (r = [x, x, y, y])); if (x < r[0]) r[0] = x; if (x > r[1]) r[1] = x; if (y > r[3]) r[3] = y; }
  /** ¿Sigue la misma parte en ese cuadrito fino? (para el bisel) */
  const igual = (q, x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const t = cel(x, y); return P.cara[t] === P.cara[q] && P.reg[t] === P.reg[q] && Math.abs(P.z[t] - P.z[q]) < 180; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4;
    if (d[k + 3] < 200) continue;
    const q = cel(x, y), f = P.cara[q];
    if (!f) continue;   // (el contorno se llena después, con lo de junto)
    const m = P.mat[q] || 1, [ru, me, em, det, bis, an] = propsDe(m), arriba = f === 5;
    // Hacia dónde ve su cara, y lo redondo (de cómo cambia lo hondo de un lado a otro).
    let nx = 0, ny = arriba ? -0.94 : 0;
    const cx = x >> 1, cy = y >> 1, zq = zs[q];
    const dz = (X, Y) => { if (X < 0 || Y < 0 || X >= P.W || Y >= P.H) return null; const t = Y * P.W + X; return P.cara[t] === f && Math.abs(P.z[t] - P.z[q]) < 200 ? zs[t] - zq : null; };
    if (!arriba) {
      const r = dz(cx + 1, cy), l = dz(cx - 1, cy), u = dz(cx, cy - 1), o = dz(cx, cy + 1);
      nx += lim(((r ?? -(l ?? 0)) - (l ?? -(r ?? 0))) * 0.5, -1.6, 1.6) * 0.55;
      ny += lim(((o ?? -(u ?? 0)) - (u ?? -(o ?? 0))) * 0.5, -1.2, 1.2) * 0.4;
    }
    // El bisel de cada parte: junto a su orilla, la normal se abre hacia afuera (los cojines, más inflados).
    if (bis) {
      let bx = 0, by = 0;
      for (let e = 1; e <= an; e++) {
        const p = (1 - (e - 1) / an) / an * 1.7;
        if (!igual(q, x - e, y)) bx -= p; if (!igual(q, x + e, y)) bx += p;
        if (!igual(q, x, y - e)) by -= p; if (!igual(q, x, y + e)) by += p;
      }
      nx += lim(bx, -1, 1) * bis; ny += lim(by, -1, 1) * bis * (arriba ? 0.35 : 1);
    }
    // El relieve fino, de su propio dibujo (lo más claro está más alto).
    if (det) {
      const L0 = luz(d, k), en = (X, Y) => { if (!igual(q, X, Y)) return L0; const t = (Y * W + X) * 4; return d[t + 3] < 200 ? L0 : luz(d, t); };
      nx += lim(en(x - 1, y) - en(x + 1, y), -0.3, 0.3) * det * 1.5; ny += lim(en(x, y - 1) - en(x, y + 1), -0.3, 0.3) * det * 1.5;
    }
    const L = luz(d, k), brillo = me > 0.5 ? (0.5 - L) * 0.16 : (0.55 - L) * 0.12;
    let pule = 0; const es = rl && ESCANEO[m];
    if (es) {
      const kp = f * 4096 + P.reg[q], r = partes.get(kp), h1 = azar1(kp), parado = es[4] && r && r[3] - r[2] > (r[1] - r[0]) * 1.15;
      const u = parado ? y : x, v2 = parado ? x : y, i = lugarReal(es[0], u + (h1 & 127), v2 + ((h1 >> 8) & 127)), rx = (rl[i] - 128) / 127, ry = (rl[i + 1] - 128) / 127;
      nx += (parado ? ry : rx) * es[2]; ny += (parado ? rx : ry) * es[2] * (arriba ? 0.5 : 1); pule = ((rl[i + 2] - 128) / 127) * es[3] * 0.6;
      const lt = (tn[i] * 0.3 + tn[i + 1] * 0.59 + tn[i + 2] * 0.11) / 128; t[k >> 2] = lim(Math.round(128 * (1 + (lt - 1) * es[1])), 70, 200);
    }
    escribir(a, b, k, nx, ny, (P.z[q] / 64) * 4, ru + brillo + pule, me, em, m);
  }
  contorno(a, b, d, W, H);
  return { W, H, a, b, t: rl ? t : null };
}

function deImagen({ W, H, d }, mat = M.PINTADO) {
  const varios = typeof mat === "function";   // (cada cuadrito, su material: mapasDeVentana)
  let [ru, me, em] = propsDe(varios ? M.PINTADO : mat), mt = varios ? M.PINTADO : mat || 1;
  const a = new Uint8Array(W * H * 4), b = new Uint8Array(W * H * 4), hay = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] >= 200;
  const MT = varios ? new Uint8Array(W * H) : null;
  if (varios) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hay(x, y)) { const k = (y * W + x) * 4; MT[y * W + x] = mat(d[k], d[k + 1], d[k + 2], (nx, ny) => !hay(x - nx, y) || !hay(x + nx, y) || !hay(x, y - ny) || !hay(x, y + ny), W, H); }
    // (Lo que quedó suelto toma el material de sus vecinos de arriba y abajo: la cortina y los travesaños salen parejos.)
    for (let v = 0; v < 3; v++) { const A = MT.slice(); for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const q = y * W + x; if (A[q] !== M.VIDRIO) continue;
      const ve = (o) => A[q - o], c = [ve(W), ve(-W), ve(2 * W), ve(-2 * W)], l = [ve(1), ve(-1), ve(2), ve(-2)];
      for (const m of [M.TELA, M.MADERA]) if (c.filter((n) => n === m).length >= 2 || (l.filter((n) => n === m).length >= (m === M.TELA ? 2 : 3))) { MT[q] = m; break; } } }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!hay(x, y)) continue;
    const k = (y * W + x) * 4, L0 = luz(d, k), en = (X, Y) => (hay(X, Y) ? luz(d, (Y * W + X) * 4) : L0);
    let nx = lim(en(x - 1, y) - en(x + 1, y), -0.3, 0.3) * 0.5, ny = lim(en(x, y - 1) - en(x, y + 1), -0.3, 0.3) * 0.5;
    for (let e = 1; e <= 2; e++) { const p = 0.32 / e; if (!hay(x - e, y)) nx -= p; if (!hay(x + e, y)) nx += p; if (!hay(x, y - e)) ny -= p; if (!hay(x, y + e)) ny += p; }
    if (varios) { mt = MT[y * W + x]; [ru, me, em] = propsDe(mt); }
    escribir(a, b, k, nx, ny, 0, ru, me, em, mt);
  }
  return { W, H, a, b };
}
/** El contorno (la rayita oscura de afuera) y los cuadritos afinados: lo mismo que su vecino. */
function contorno(a, b, d, W, H) {
  for (let v = 0; v < 3; v++) {
    const pon = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = y * W + x;
      if (b[q * 4 + 3] || d[q * 4 + 3] < 200) continue;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const t = Y * W + X; if (b[t * 4 + 3]) { pon.push(q, t); break; } }
    }
    if (!pon.length) break;
    for (let i = 0; i < pon.length; i += 2) { const q = pon[i] * 4, t = pon[i + 1] * 4; for (let c = 0; c < 4; c++) { a[q + c] = a[t + c]; b[q + c] = b[t + c]; } }
  }
}

/** Los mapas de un cuadro del monito (de su malla: monito3d.js ya trae la normal, el material y lo hondo). */
export function mapasMonito(px, G, zb, W, H, telas = null, tejido = 1) {
  const rl = materiales.relieve, tn = materiales.tono, t = rl ? new Uint8Array(W * H).fill(128) : null;
  const a = new Uint8Array(W * H * 4), b = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x, k = q * 4, m = G.mat[q];
    if (px[k + 3] < 200 || !m) continue;
    const [ru, me, em, det] = propsDe(m);
    let nx = G.nor[q * 3] / 127, ny = G.nor[q * 3 + 1] / 127;
    if (m === MAT.piel && ny < -0.12) ny = -0.12;   // (el cuello queda bajo la barbilla: no le pega la luz de arriba)
    if (det) {
      const L0 = luz(px, k), en = (X, Y) => { const t = Y * W + X; return X < 0 || Y < 0 || X >= W || Y >= H || G.mat[t] !== m ? L0 : luz(px, t * 4); };
      nx += lim(en(x - 1, y) - en(x + 1, y), -0.3, 0.3) * det; ny += lim(en(x, y - 1) - en(x, y + 1), -0.3, 0.3) * det;
    }
    // (Fase 126) El tejido de su ropa (mezclilla, lino, tejido de punto…) y el cuero del zapato, escaneados.
    let pule = 0;
    if (rl && (m === MAT.tela || m === MAT.zapato)) {
      const i = lugarReal(m === MAT.zapato ? REAL.cuero : REAL[telas?.[G.tela[q] === 1 ? "arriba" : "abajo"]] ?? REAL.lino, G.uv[q * 2], G.uv[q * 2 + 1]);
      nx += ((rl[i] - 128) / 127) * 0.5 * tejido; ny += ((rl[i + 1] - 128) / 127) * 0.5 * tejido; pule = ((rl[i + 2] - 128) / 127) * 0.3;
      t[q] = lim(Math.round(128 + ((tn[i] * 0.3 + tn[i + 1] * 0.59 + tn[i + 2] * 0.11) - 128) * 0.7 * tejido), 84, 176);
    }
    escribir(a, b, k, nx, ny, zb[q] > 1e8 ? 0 : zb[q], ru + pule, me, em, m);
  }
  contorno(a, b, px, W, H);
  return { W, H, a, b, px, t };
}

/* ── Las superficies grandes: pisos y paredes (se repiten) ── */
/** Cómo es cada piso y cada tapiz: [rugosidad, relieve, cuánto cambia la rugosidad con lo oscuro]. */
const PISO = { madera: [0.36, 1.5, 0.5], clara: [0.34, 1.4, 0.5], duela: [0.62, 1.6, 0.3], mosaico: [0.13, 1.2, 1.6], alfombra: [0.97, 1.1, 0], barro: [0.72, 1.5, 0.3], pasto: [0.95, 1.6, 0] };
const TAPIZ = { azulejo: [0.16, 1.1, 1.4], madera: [0.5, 1.4, 0.4], ladrillo: [0.92, 1.8, 0], piedra: [0.88, 1.8, 0], lambrin: [0.42, 1.5, 0.2], fachada: [0.86, 1.6, 0] };
const SUPER = new Map();
/** Los mapas de una textura que se repite: el normal de su relieve y su rugosidad. */
export function mapasSuperficie(clave, cv, tipo, clase = "piso") {
  let r = SUPER.get(clave);
  if (r) return r;
  const px = pixelesDe(cv, cv.width, cv.height);
  if (!px) return null;
  const { W, H, d } = px, [ru, rel, var2] = (clase === "piso" ? PISO[tipo] : TAPIZ[tipo]) || (clase === "piso" ? PISO.madera : [0.82, 0.9, 0]);
  const a = new Uint8Array(W * H * 4), b = new Uint8Array(W * H * 4), L = (x, y) => luz(d, ((((y % H) + H) % H) * W + (((x % W) + W) % W)) * 4);
  let media = 0; for (let q = 0; q < W * H; q++) media += luz(d, q * 4); media /= W * H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4, v = L(x, y);
    const nx = lim(L(x - 1, y) - L(x + 1, y), -0.35, 0.35) * rel, ny = lim(L(x, y - 1) - L(x, y + 1), -0.35, 0.35) * rel;
    escribir(a, b, k, nx, ny, 0, ru + Math.max(0, media - v) * var2, 0, 0, 1);
  }
  r = { W, H, a, b };
  SUPER.set(clave, r);
  if (SUPER.size > 40) SUPER.delete(SUPER.keys().next().value);
  return r;
}
