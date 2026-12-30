/**
 * EL ACABADO DE LAS COSAS (Fase 121): lo que hace que cada objeto se vea hecho de su material, con volumen y bien
 * iluminado, SIN dejar de ser pixel art. Se aplica a todas las cosas del catálogo (las dibujadas con vectores y las que
 * ya vienen en pixel), de frente y giradas, una sola vez por vista (luego se guarda).
 *
 *   1. De qué está hecho cada cuadrito (`materiales`): madera, tela, cuero, metal, vidrio, cerámica, planta, piedra,
 *      pantalla, lo que brilla (fuego, focos) o «pintado» (lo liso de color). En lo que viene en pixel se sabe por su
 *      paleta (cada letra es un material); en lo de vectores, por su color y por lo que es la cosa (un sofá es de tela,
 *      un lavabo de cerámica, una tele tiene pantalla).
 *   2. Sus partes (`reg`): los cuadritos juntos del mismo material y de color parecido (los tonos de una misma tabla
 *      son una sola parte). Así el veteado sigue de una orilla a la otra de la tabla y el acolchado es de todo el cojín.
 *   3. El acabado fino (`acabar`), en la rejilla del doble (2 del mundo por pixel, como los monitos): cada pixel sabe
 *      cuánto le falta a cada orilla de su parte (izquierda, derecha, arriba, abajo) y con eso se le pone:
 *        · su material: el veteado y las uniones de la madera (con algún nudo), el acolchado y las costuras de la tela
 *          (y sus pliegues si cuelga), el brillo y el desgaste del cuero, los reflejos y los filos de luz del metal, los
 *          brillos en diagonal del vidrio, el brillito de la cerámica, la luz y las sombras entre hojas, el granito de la
 *          piedra y el reflejo de las pantallas;
 *        · su volumen: el filo de luz arriba y a la izquierda (la luz de la casita viene de arriba a la izquierda), la
 *          orilla de abajo y de la derecha en sombra, y lo de abajo un poco más apagado;
 *        · la oclusión ambiental: lo que queda debajo de una parte que sobresale (la tapa de una mesa, el cojín sobre la
 *          base), las esquinas de adentro y, en lo girado, lo que queda detrás de algo más cercano.
 *      Todo en pocos tonos (escalones), nunca degradados ni borroso: siguen siendo cuadritos bien juntitos.
 */
import { PAL, rampa } from "./catalogo/pixel.js";

export const M = { NADA: 0, PINTADO: 1, MADERA: 2, TELA: 3, CUERO: 4, METAL: 5, VIDRIO: 6, CERAMICA: 7, PLANTA: 8, PIEDRA: 9, PANTALLA: 10, LUZ: 11, OSCURO: 12, LATON: 13, MADERA_PINTADA: 14 };

/* ── Qué es cada cosa ── */
const TEXTIL = /sofa|sillon|cojin|cama|almohada|puff|pouf|tapiz|cortina|alfombra|tapete|cobija|manta|hamaca|tienda|toalla|peluche|colchon|futon|banco_tapizado|orejero|edredon|sabana|ropa|cesta|canasta|camita|cojines|tumbona|silla_|sillita|mecedora|columpio|banca|puf/;
const CUERO = /cuero|masaje|chester|maleta|bota/;
const CERAMICA = /^ducha|inodoro|lavabo|lavamanos|tina|taza|plato|jarron|florero|maceta|tetera|bowl|vasija|ceramica|regadera|lavadero|fregadero|refri|lavadora|estufa|horno|micro|tostador|cafetera|licuadora|olla|bidet|jabon/;
const VIDRIOSO = /ventana|pecera|acuario|vaso|botella|frasco|espejo|vitrina|cristal|vidrio|lampara|foco|farol|candil|plafon|terrario/;
const PANTALLAS = /tele|monitor|laptop|compu|consola|pantalla|arcade|celular|tablet|rocola/;
const COLGANTE = /cortina|cobija|manta|toalla|tienda|sabana|mantel|bandera|hamaca|fuerte|tapiz_pared|edredon/;
/** Los muebles de madera pintada (un ropero lila, un buró blanco): bajo la pintura se adivina la veta. */
const MUEBLE_MADERA = /ropero|buro|tocador|comoda|vitrina|librero|estante|cajon|alacena|mueble|cuna|escritorio|repisa|mesa|banco|silla|puerta|closet|zapatero|baul|organizador|barra|gabinete|perchero|biombo|caballete|consola|piano|despensa/;
const PELUCHE = /peluche|osito|oso_|muneca|conejito|gatito|perrito|amigurumi|hamster|maneki/;
/** Lo que es planta de verdad (en lo demás, un verde es pintura: un dinosaurio de juguete no lleva hojas). */
const PLANTA = /planta|maceta|flor|arbol|arbusto|hoja|helecho|cactus|bonsai|suculenta|palmera|orquidea|lavanda|pothos|monstera|ficus|sansevieria|hierba|huerto|jardinera|enredadera|corona|macrame|seto|pasto|colgante|rosita|ramo|nopal|tulipan|girasol|lirio|bambu|musgo|terrario|macizo|fregadero|repisa|alacena|despensa|vitrina|librero|estante|frutero|tocador|ventana|pecera|acuario/;
const METALICO = /lampara|candelabro|reloj|marco|perchero|ventilador|estufa_lena|paraguero|reja|farol|bici|parrilla|olla|sarten|candil|tetera|refri|horno/;

const hex = (h) => { const n = parseInt(String(h).replace("#", ""), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
/** El color de cada letra de la paleta del pixel art → su material. */
const MAT_LETRA = (() => {
  const m = new Map(), pon = (letras, mat) => { for (const l of letras) if (PAL[l]) m.set(hex(PAL[l]).join(","), mat); };
  pon("abcdef1234", M.MADERA); pon("ghijk", M.METAL); pon("lmno", M.LATON); pon("pqrst", M.PLANTA);
  pon("OPQRS", M.VIDRIO); pon("TUVW", M.LUZ); pon("5678", M.CERAMICA); pon("0%&", M.OSCURO);
  pon("uvwxyzABXYZ9!?CDEFGHIJKLMN", M.PINTADO); pon("#", M.LUZ);
  return m;
})();
const TELA_LETRA = new Set("uvwxCDEFGHIJKLMNyzAB".split("").map((l) => PAL[l] && hex(PAL[l]).join(",")).filter(Boolean));

export function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn;
  if (!dd) return [0, 0, l];
  const s = l > 0.5 ? dd / (2 - mx - mn) : dd / (mx + mn);
  let h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
  return [h * 60, s, l];
}
/** Cómo es la cosa (para decidir de qué es cada color). */
export function rasgos(d) {
  const k = d.k || "";
  return {
    cuelga: COLGANTE.test(k), textil: TEXTIL.test(k) || PELUCHE.test(k) || !!d.lugares?.some((l) => l.pose === "sentado" || l.pose === "acostado"), peluche: PELUCHE.test(k),
    cuero: CUERO.test(k), espejo: /espejo|tocador/.test(k), ceramica: CERAMICA.test(k) || d.cat === "bano", vidrio: VIDRIOSO.test(k), pantalla: PANTALLAS.test(k),
    metalico: METALICO.test(k), pixel: !!d.pixel, madera: MUEBLE_MADERA.test(k), planta: PLANTA.test(k) || d.cat === "plantas" || d.cat === "jardin" || d.cat === "rio",
  };
}
/** El material de un color de una cosa (`R`: sus rasgos; `rampaC`: los colores de su rampa si se puede pintar). */
export function materialDe(r, g, b, R, rampaC) {
  const key = r + "," + g + "," + b;
  if (R.pixel) {
    if (rampaC?.has(key)) return R.textil ? (R.cuero ? M.CUERO : M.TELA) : R.ceramica ? M.CERAMICA : M.PINTADO;
    const m = MAT_LETRA.get(key);
    if (m != null) {
      if (m === M.PINTADO && R.textil && TELA_LETRA.has(key)) return R.cuero ? M.CUERO : M.TELA;
      if (m === M.MADERA && R.cuero) return M.CUERO;
      if (m === M.MADERA && R.peluche) return M.TELA;
      if (m === M.OSCURO && R.pantalla) return M.PANTALLA;
      if (m === M.PLANTA && !R.planta) return M.PINTADO;
      return m;
    }
  }
  const [h, s, l] = hsl(r, g, b);
  // (Fase 126) El azulito clarísimo de un espejo es su vidrio, no un foco (por eso los espejos no reflejaban).
  if (R.espejo && ((h >= 175 && h <= 225 && l > 0.78) || l > 0.985)) return M.VIDRIO;
  if (l > 0.93 && s > 0.6) return M.LUZ;
  if (l < 0.2) return R.pantalla ? M.PANTALLA : M.OSCURO;
  if (h >= 65 && h <= 170 && s > 0.2 && l < 0.82 && R.planta) return M.PLANTA;
  if (s < 0.16 || (s < 0.24 && h > 215 && h < 290 && l < 0.8)) {
    if (l > 0.82) return R.ceramica ? M.CERAMICA : R.textil ? M.TELA : M.PINTADO;
    return R.pantalla && l < 0.32 ? M.PANTALLA : M.METAL;
  }
  if (h >= 180 && h <= 215 && l > 0.58 && (R.vidrio || s > 0.35)) return M.VIDRIO;
  if (h >= 14 && h <= 46 && s >= 0.18 && s <= 0.75 && l >= 0.28 && l <= 0.8) return R.cuero ? M.CUERO : R.peluche ? M.TELA : M.MADERA;
  if (h >= 38 && h <= 56 && s > 0.45 && l > 0.42 && l < 0.75 && R.metalico) return M.LATON;
  if (h >= 48 && h <= 62 && s > 0.8 && l > 0.6) return M.LUZ;
  if (R.textil) return R.cuero ? M.CUERO : M.TELA;
  if (R.ceramica && l > 0.55) return M.CERAMICA;
  return M.PINTADO;
}
/**
 * El material y la parte de cada cuadrito (cw × ch, RGBA con alfa 0 o 255): { mat, reg }.
 * `C`: el color elegido de la cosa (para reconocer su rampa).
 */
export function materiales(d, out, cw, ch, C, fijos = null) {
  const N = cw * ch, mat = new Uint8Array(N), reg = new Int32Array(N).fill(-1), R = rasgos(d);
  let rampaC = null;
  if (d.pixel && C) { rampaC = new Set(Object.values(rampa(C)).map((t) => hex(t).join(","))); rampaC.add(hex(C).join(",")); }
  const memo = new Map(fijos || []);   // (Fase 124: `fijos`, los materiales que ya se saben, por color)
  for (let q = 0; q < N; q++) {
    const k = q * 4;
    if (out[k + 3] !== 255) continue;
    const key = (out[k] << 16) | (out[k + 1] << 8) | out[k + 2];
    let m = memo.get(key);
    if (m == null) { m = materialDe(out[k], out[k + 1], out[k + 2], R, rampaC); if (m === M.PINTADO && R.madera && !R.textil) m = M.MADERA_PINTADA; memo.set(key, m); }
    mat[q] = m;
  }
  // Las partes: mismo material y color parecido (los tonos de una misma pieza se juntan; un cojín de otro color, no).
  const dif = (a, b) => Math.abs(out[a] - out[b]) + Math.abs(out[a + 1] - out[b + 1]) + Math.abs(out[a + 2] - out[b + 2]);
  let n = 0;
  for (let q = 0; q < N; q++) {
    if (reg[q] >= 0 || out[q * 4 + 3] !== 255) continue;
    const id = n++, pila = [q];
    reg[q] = id;
    while (pila.length) {
      const p = pila.pop(), i = p % cw, j = (p / cw) | 0;
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
        if (a < 0 || b < 0 || a >= cw || b >= ch) continue;
        const t = b * cw + a;
        if (reg[t] >= 0 || out[t * 4 + 3] !== 255 || mat[t] !== mat[p]) continue;
        if (dif(t * 4, p * 4) > (mat[p] === M.PINTADO || mat[p] === M.TELA ? 70 : 110)) continue;
        reg[t] = id; pila.push(t);
      }
    }
  }
  return { mat, reg, n, R };
}

/* ── El acabado fino ── */
const PASOS = [0.74, 0.8, 0.86, 0.92, 0.96, 1, 1.05, 1.1, 1.17, 1.26];
const escalon = (k) => { let m = PASOS[0], dm = 9; for (const p of PASOS) { const dd = Math.abs(p - k); if (dd < dm) { dm = dd; m = p; } } return m; };
const hash = (x, y, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/**
 * Acaba la imagen fina (RGBA de W × H) con lo que se sabe de cada pixel: `info(x, y)` → null (vacío o contorno) o
 * { m: material, r: parte, z: hondura (o null), f: cara (1 enfrente, 3/4 lados, 5 arriba; o 1) }.
 * `ver(x, y)`: ¿es un pixel de la cosa (no el contorno ni vacío)?
 */
export function acabar(px, W, H, info, opts = {}) {
  const cuelga = !!opts.cuelga;
  const N = W * H, mat = new Uint8Array(N), reg = new Int32Array(N).fill(-1), zz = new Float32Array(N).fill(1e9), cara = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x;
    if (px[q * 4 + 3] !== 255) continue;
    const I = info(x, y);
    if (!I) continue;
    mat[q] = I.m; reg[q] = I.r * 8 + (I.f || 1); cara[q] = I.f || 1; if (I.z != null) zz[q] = I.z;
  }
  // Lo que le falta a cada orilla de su parte (L, R a la izquierda y derecha; U, D arriba y abajo).
  const L = new Uint16Array(N), R = new Uint16Array(N), U = new Uint16Array(N), D = new Uint16Array(N);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) { const q = y * W + x; L[q] = reg[q] >= 0 && x > 0 && reg[q - 1] === reg[q] ? L[q - 1] + 1 : 0; }
    for (let x = W - 1; x >= 0; x--) { const q = y * W + x; R[q] = reg[q] >= 0 && x < W - 1 && reg[q + 1] === reg[q] ? R[q + 1] + 1 : 0; }
  }
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < H; y++) { const q = y * W + x; U[q] = reg[q] >= 0 && y > 0 && reg[q - W] === reg[q] ? U[q - W] + 1 : 0; }
    for (let y = H - 1; y >= 0; y--) { const q = y * W + x; D[q] = reg[q] >= 0 && y < H - 1 && reg[q + W] === reg[q] ? D[q + W] + 1 : 0; }
  }
  const K = new Float32Array(N).fill(1), BR = new Uint8Array(N);   // BR: brillo frío (metal, vidrio): hacia el blanco
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x, m = mat[q];
    if (reg[q] < 0 || m === M.LUZ || m === M.NADA) continue;
    const l = L[q], r = R[q], u = U[q], dn = D[q], ancho = l + r + 1, alto = u + dn + 1, fx = ancho > 1 ? l / (ancho - 1) : 0.5, fy = alto > 1 ? u / (alto - 1) : 0.5;
    const e = Math.min(l, r, u, dn), rid = reg[q] >> 3, chico = ancho < 4 || alto < 4, arriba = cara[q] === 5;
    let k = 1;
    // El volumen de cualquier parte: filo de luz arriba y a la izquierda, sombra abajo y a la derecha.
    if (!chico) {
      if (u === 0) k *= m === M.OSCURO || m === M.PANTALLA ? 1.08 : 1.1;
      else if (dn === 0) k *= 0.86;
      else if (l === 0) k *= 1.04;
      else if (r === 0) k *= 0.92;
    }
    switch (m) {
      case M.MADERA_PINTADA: {
        // La madera pintada: la veta apenas se adivina bajo la pintura y las uniones de las tablas sí se notan.
        if (chico || ancho < 8 || alto < 8) break;
        const horiz = arriba || ancho >= alto, s = horiz ? y : x, t = horiz ? x : y, sd = rid * 7;
        const ola = Math.round(1.2 * Math.sin(t * 0.17 + sd));
        if ((((s + ola) % 6) + 6) % 6 === 0 && hash(t >> 2, s, sd) > 0.3) k *= 0.96;
        if (fy > 0.86 && alto > 10) k *= 0.95;
        break;
      }
      case M.MADERA: {
        if (chico) break;
        const horiz = arriba || ancho >= alto, s = horiz ? y : x, t = horiz ? x : y, sd = rid * 7;
        // El veteado: líneas que ondulan, cortadas a ratos, y alguna veta clara.
        const ola = Math.round(1.3 * Math.sin(t * 0.19 + sd) + 0.7 * Math.sin(t * 0.061 + sd * 1.7));
        const fase = ((s + ola) % 5 + 5) % 5;
        if (fase === 0 && hash(t >> 2, s, sd) > 0.18) k *= 0.88;
        else if (fase === 2 && hash(t >> 3, s, sd + 3) < 0.3) k *= 1.06;
        // Las uniones entre tablas (en lo ancho) y su filito de luz.
        const largo = horiz ? ancho : alto, pos = horiz ? l : u;
        if (largo > 34 && (horiz ? alto : ancho) > 5) { const P = 26 + ((rid * 5) % 9), w = pos % P; if (w === 0 && pos > 3 && largo - pos > 3) k *= 0.8; else if (w === 1 && pos > 3) k *= 1.06; }
        // Un nudo de vez en cuando en las tablas grandes.
        if (ancho > 14 && alto > 8) {
          const nx = Math.floor(ancho * (0.25 + 0.5 * hash(rid, 1))), ny = Math.floor(alto * (0.3 + 0.4 * hash(rid, 2))), dx = (l - nx) / 2.2, dy = u - ny, dd = dx * dx + dy * dy;
          if (hash(rid, 3) < 0.55) { if (dd < 1.1) k *= 0.8; else if (dd < 2.6) k *= 0.9; }
        }
        break;
      }
      case M.TELA: case M.CUERO: {
        if (chico) break;
        // El acolchado: la orilla se redondea (en sombra), el centro de arriba agarra luz y lo de abajo se apaga.
        if (e === 1 && dn <= 2) k *= 0.92;
        else if (e >= 3 && fy < 0.42 && fx > 0.12 && fx < 0.75) k *= 1.05;
        if (fy > 0.8 && e >= 1 && alto > 8) k *= 0.94;
        // (Fase 122) El tejido: una sarga finita (en diagonal) que se ve al acercarse, sólo adentro de las partes grandes.
        if (m === M.TELA && e >= 3 && ancho > 12 && alto > 8 && (x + 2 * y) % 6 === 0) k *= 0.96;
        // La costura: puntadas a dos pixeles de la orilla.
        if (ancho > 16 && alto > 12 && e === 2 && (l + u + r + dn) % 3 === 0) k *= m === M.CUERO ? 0.84 : 0.88;
        // Lo que cuelga (una cortina, una cobija) hace pliegues.
        if (cuelga && alto > ancho * 1.3 && alto > 14) { const p = (x + Math.round(Math.sin(y * 0.15 + rid) * 1.2)) % 7; if (p === 0) k *= 0.88; else if (p === 1) k *= 1.06; }
        if (m === M.CUERO) {
          if (fy > 0.1 && fy < 0.24 && fx > 0.14 && fx < 0.62 && (x + y) % 2 === 0) k *= 1.12;   // su brillo
          if (hash(x >> 1, y >> 1, rid) < 0.02 && e >= 3) k *= 0.9;                             // su desgaste
        }
        break;
      }
      case M.METAL: case M.LATON: {
        if (ancho < 3 && alto < 3) break;
        const vert = alto >= ancho * 0.6, f = vert ? fx : fy;
        // Reflejo fuerte y otro suave; el lado contrario, en sombra (se ve duro).
        if (f > 0.16 && f < 0.3) { k *= 1.24; BR[q] = 1; }
        else if (f >= 0.3 && f < 0.38) k *= 1.08;
        else if (f > 0.76) k *= 0.86;
        if (u === 0 && !chico) { k *= 1.08; BR[q] = 1; }
        break;
      }
      case M.VIDRIO: {
        if (chico) break;
        // Brillos en diagonal (sólo en su mitad de arriba a la izquierda), su filo de luz y su orilla en sombra.
        const dg = (l + u) % 13;
        if (fx + fy < 1.05 && (dg === 3 || dg === 4)) { k *= 1.26; BR[q] = 1; }
        else if (fx + fy < 1.2 && dg === 6) { k *= 1.1; BR[q] = 1; }
        if (r === 0 || dn === 0) k *= 0.9;
        break;
      }
      case M.PANTALLA: {
        if (ancho < 8 || alto < 6) break;
        const dg = (l + u) % 17;
        if (fx + fy < 0.9 && (dg === 2 || dg === 3)) { k *= 1.6; BR[q] = 1; }
        else if (fx + fy < 0.9 && dg === 5) { k *= 1.3; BR[q] = 1; }
        break;
      }
      case M.CERAMICA: {
        if (chico) break;
        // Un brillito redondo arriba a la izquierda y lo de abajo un poquito más apagado (superficie lisa).
        const cx = ancho * 0.28, cy = alto * 0.24, dd = Math.hypot(l - cx, (u - cy) * 1.2), rr = Math.max(1.2, Math.min(ancho, alto) * 0.09);
        if (dd < rr) { k *= 1.24; BR[q] = 1; } else if (dd < rr * 2.2) k *= 1.08;
        if (fy > 0.82 && alto > 8) k *= 0.95;
        break;
      }
      case M.PLANTA: {
        // Hoja por hoja: la orilla de arriba de cada mancha de verde agarra luz, abajo se hunde, y entre hojas sombritas.
        if (u === 0 && dn > 0) k *= 1.08;
        if (ancho > 5 && alto > 5 && hash(x >> 1, y >> 1, rid) < 0.1) k *= 0.86;
        else if (ancho > 5 && alto > 5 && hash(x, y, rid + 9) > 0.93) k *= 1.08;
        break;
      }
      case M.PIEDRA: {
        if (chico) break;
        const hh = hash(x, y, rid);
        if (hh < 0.1) k *= 0.9; else if (hh > 0.95) k *= 1.08;
        break;
      }
      case M.PINTADO: {
        if (chico) break;
        if (fy > 0.86 && alto > 10) k *= 0.95;
        break;
      }
      default: break;
    }
    K[q] = k;
  }
  // La oclusión ambiental (en todos los materiales).
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x;
    if (reg[q] < 0 || mat[q] === M.LUZ) continue;
    let k = 1;
    // Debajo de una parte que sobresale (más ancha que esta): su sombra encima de esta.
    if (U[q] <= 1 && y - U[q] - 1 >= 0) {
      const qa = (y - U[q] - 1) * W + x;
      if (reg[qa] >= 0 && reg[qa] !== reg[q] && L[qa] + R[qa] > L[q] + R[q] + 2 && mat[qa] !== M.LUZ) k *= U[q] === 0 ? 0.8 : 0.9;
    }
    // Las esquinas de adentro (arriba y a un lado, otra parte).
    if (U[q] === 0 && (L[q] === 0 || R[q] === 0) && y > 0) {
      const lado = L[q] === 0 ? q - 1 : q + 1, ar = q - W;
      if (reg[ar] >= 0 && reg[ar] !== reg[q] && reg[lado] >= 0 && reg[lado] !== reg[q]) k *= 0.88;
    }
    // Lo que queda detrás de algo más cercano (en lo girado: el asiento detrás del brazo, el fondo del librero).
    if (zz[q] < 1e8) {
      let tapa = false;
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [-1, -1], [1, -1]]) {
        const a = x + dx, b = y + dy;
        if (a < 0 || b < 0 || a >= W || b >= H) continue;
        const t = b * W + a;
        if (reg[t] >= 0 && zz[t] < zz[q] - 2.2) { tapa = true; break; }
      }
      if (tapa) k *= 0.86;
    }
    K[q] *= k;
  }
  // Se pinta, en escalones (pocos tonos, como pixel art).
  for (let q = 0; q < N; q++) {
    if (reg[q] < 0) continue;
    const k = escalon(K[q]);
    if (k === 1) continue;
    const o = q * 4;
    if (k < 1) { px[o] *= k; px[o + 1] *= k * 0.985; px[o + 2] = px[o + 2] * k + (1 - k) * 26; }
    else {
      const t = k - 1, w = BR[q] ? [255, 255, 255] : [255, 250, 238];
      px[o] += (w[0] - px[o]) * t; px[o + 1] += (w[1] - px[o + 1]) * t; px[o + 2] += (w[2] - px[o + 2]) * t;
    }
  }
}

/** (Fase 121) La sombra pixel de lo colgado en la pared: su silueta corrida abajo y a la derecha, sin desenfocar. */
export function sombraPared(px, W, H, dx = 2, dy = 2) {
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[(y * W + x) * 4 + 3] > 200;
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const q = (y * W + x) * 4;
    if (px[q + 3]) continue;
    if (!op(x - dx, y - dy)) continue;
    const borde = !op(x - dx - 1, y - dy - 1);
    px[q] = 74; px[q + 1] = 36; px[q + 2] = 64; px[q + 3] = borde ? 46 : 70;
  }
}
