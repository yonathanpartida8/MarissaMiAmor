/**
 * (Fase 124) LAS PIELES: el costado y la espalda de cada cosa, dibujados cuadrito por cuadrito, para que se vea bonita y
 * con sentido por los cuatro lados (la parrilla de tubos atrás del refri, los ladrillos de la chimenea, los puertos de
 * la tele, el bastidor del lienzo…). volumen.js las hornea y girar.js las pone en cada cara.
 *
 * Cada cosa puede traer:
 *   · `lado(L, S, h)`     su costado: L es un lienzo de lo hondo × lo alto (x = 0 es ENFRENTE, x = L.W - 1 es atrás).
 *   · `derecha(L, S, h)`  el del otro lado, si es distinto (la cama: de un lado la cabecera, del otro los pies).
 *   · `atras(L, S, h)`    su espalda, vista desde atrás (x = 0 es la izquierda de quien la mira por atrás).
 *   · `encima` y `sueltas`  lo que está puesto encima, con su propio volumen (renglones de arriba o rectángulos).
 *   · `solido(u, v, z, W, H, D)`  qué parte es maciza (true/false; null = lo de siempre).
 *   · `dibujos: { 90, 180, 270 }`  dibujos completos por lado, para lo que no es ni caja ni redondo.
 *   · `pon`               lo que cambia en su ficha del catálogo (su forma, lo hondo).
 * S trae sus colores (α β γ δ ε el principal, κ λ μ ν ξ el segundo), sus franjas, `S.color(hex, material)`, y
 * `S.espejo`, `S.pedazo` y `S.silueta` para copiar de su propio frente.
 */
import { DIBUJOS } from "./lados.js";

const T = ["α", "β", "γ", "δ", "ε"], K = ["κ", "λ", "μ", "ν", "ξ"], RA = ["(", ")", "[", "]", "{"];
const NO = ["2", "3", "4", "4", "e"], MI = ["b", "c", "d", "e", "f"];

/* ── Piezas que se repiten ── */
const tornillos = (L, x0, y0, x1, y1, c = "h") => { for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) L.pon(x, y, c); };
const rejilla = (L, x0, y0, x1, n, c = "0", paso = 2) => { for (let i = 0; i < n; i++) L.caja(x0, y0 + i * paso, x1, y0 + i * paso, c); };
const cable = (L, x, y0, y1, c = "%") => { for (let y = y0; y <= y1; y++) L.pon(x + (((y >> 2) % 3) === 1 ? 1 : 0), y, c); };
/** Ladrillos con su junta, cada uno con su tono, filo de luz arriba y sombra abajo. */
function ladrillos(L, S, x0, y0, x1, y1) {
  const c = [S.color("#f2b49d", S.M.PIEDRA), S.color("#eaa38b", S.M.PIEDRA), S.color("#e2957c", S.M.PIEDRA)], luz = S.color("#fbcdb8", S.M.PIEDRA), so = S.color("#cd8069", S.M.PIEDRA), j = S.color("#b56f5b", S.M.PIEDRA);
  L.caja(x0, y0, x1, y1, j);
  for (let f = 0, y = y0; y <= y1; y += 5, f++) for (let x = x0 - (f % 2 ? 4 : 0), n = f * 3; x <= x1; x += 8, n++) {
    const a = Math.max(x0, x), b = Math.min(x1, x + 6), yb = Math.min(y1, y + 3); if (b < a) continue;
    L.caja(a, y, b, yb, c[(n * 7 + f) % 3]); L.caja(a, y, b, y, luz); if (yb > y) L.caja(a, yb, b, yb, so); if (x + 6 <= x1) L.caja(b, y, b, yb, so);
  }
}
/** Tapizado capitoné: rombos con su costura, el bullón con luz y el botón hundido. */
function capitone(L, x0, y0, x1, y1, [os, me, ba, lu], paso = 6) {
  L.caja(x0, y0, x1, y1, ba);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const a = x - x0, b = y - y0, p = (a + b) % paso === 0, q = (((a - b) % paso) + paso) % paso === 0;
    if (p && q) L.pon(x, y, os); else if (p || q) L.pon(x, y, me); else if ((a + b) % paso === 1 && b % 2 === 0) L.pon(x, y, lu);
  }
}
/** Tejas de madera (escamas) en hileras. */
function tejas(L, x0, y0, x1, y1, [os, me, ba, lu]) {
  L.caja(x0, y0, x1, y1, ba);
  for (let y = y0, f = 0; y <= y1; y += 3, f++) { L.caja(x0, y, x1, y, lu); L.caja(x0, y + 2, x1, y + 2, me); for (let x = x0 + (f % 2) * 2; x <= x1; x += 4) { L.pon(x, y + 1, me); L.pon(x, y + 2, os); } }
  L.caja(x0, y1, x1, y1, os);
}
/** Tablas verticales de una pared de madera. */
const tablas = (L, x0, y0, x1, y1, [os, me, ba, lu], paso = 5) => { L.caja(x0, y0, x1, y1, ba); for (let x = x0; x <= x1; x += paso) { L.caja(x, y0, x, y1, me); if (x + 1 <= x1) L.caja(x + 1, y0, x + 1, y1, lu); L.pon(x + 2, y0 + 1, os); L.pon(x + 2, y1 - 1, os); } };
/** Un pedazo de barra de cocina, un buró, un librero: tablero de lado y bastidor de atrás en su color principal. */
const franja = (S, l) => S.bandas.filter((b) => b.l === l).sort((a, b) => b.v1 - b.v0 - (a.v1 - a.v0))[0] || { v0: S.v0, v1: S.vPatas - 1 };
const ladoMadera = (L, S, h) => { for (const [l, t] of [["γ", T], ["μ", K]]) for (const b of S.bandas) { const y1 = Math.min(b.v1, S.vPatas - 1); if (b.l === l && y1 - b.v0 > 7) h.unTablero(L, L.W, b.v0, y1, t); } };
const atrasMadera = (L, S, h, op) => { for (const [l, t] of [["γ", T], ["μ", K]]) for (const b of S.bandas) { const y1 = Math.min(b.v1, S.vPatas - 1); if (b.l === l && y1 - b.v0 > 7) h.enteroAtras(L, S, t, b.v0, y1, op); } };
/** Un mueble de un solo cuerpo, aunque su orilla tenga franjas. */
const macizoLado = (t = T) => (L, S, h) => h.enteroLado(L, S, t);
const macizoAtras = (t = T, op) => (L, S, h) => h.enteroAtras(L, S, t, S.v0, S.vPatas - 1, op);
/** Los muebles de la cocina: la cubierta como está, el gabinete de tablero y, atrás, su bastidor con la toma de agua. */
const cocina = { encima: 9, zEncima: [0.42, 0.95], lado: ladoMadera, atras: atrasMadera };

/* ── Costados de asientos de madera ── */
const sillaLado = (y, { cojin = [], zR = 0.64, trav = 24, brazo = 0 } = {}) => (L, S) => {
  const w = L.W, z = Math.floor(w * zR);
  L.caja(0, 0, w - 1, S.H - 1, "c");
  // El respaldo: su larguero con filo de luz y su sombra atrás.
  L.caja(z, 0, w - 1, y, "d"); L.caja(z, 0, z, y, "e"); L.caja(w - 1, 0, w - 1, y, "b"); L.caja(z, 0, w - 1, 0, "f"); if (w - z > 4) L.caja(z + 2, 3, w - 3, y - 3, "c");
  if (brazo) { L.caja(0, brazo, z, brazo, "f"); L.caja(0, brazo + 1, z, brazo + 1, "e"); L.caja(0, brazo + 2, z, brazo + 2, "b"); L.caja(1, brazo + 3, 2, y, "d"); L.caja(3, brazo + 3, z - 1, y, "b"); }
  // El cojín con su vivo y su costura.
  for (const [a, b] of cojin.length ? [cojin] : []) { L.caja(0, a, w - 1, a, "{"); L.caja(0, a + 1, w - 1, b - 1, "["); L.caja(0, a + 1, w - 1, a + 1, "]"); L.caja(0, b, w - 1, b, ")"); for (let x = 2; x < w - 1; x += 4) L.pon(x, b - 1, ")"); }
  // El faldón y las patas con su travesaño.
  const f = (cojin[1] || y) + 1; L.caja(0, f, w - 1, f, "e"); L.caja(0, f + 1, w - 1, f + 1, "c"); L.caja(0, f + 2, w - 1, f + 2, "b");
  for (const x of [0, w - 2]) { L.caja(x, f + 3, x, S.H - 1, "d"); L.caja(x + 1, f + 3, x + 1, S.H - 1, "b"); L.caja(x, S.H - 1, x + 1, S.H - 1, "a"); }
  L.caja(2, trav, w - 3, trav, "c");
};
const patasSilla = (y, trav, hasta = 2) => (u, v, z, W, H, D) => (v > y ? v === trav || z < hasta || z >= D - hasta : null);

/* ── Lo de vidrio: se ve lo de adentro ── */
const vidrioLado = (L, S, y0, y1, u0, marco) => { const w = L.W; S.pedazo(L, 0, y0, w - 1, y1, u0); for (let y = y0; y <= y1; y++) { L.pon(0, y, marco[0]); L.pon(w - 1, y, marco[1]); } };

export const PIELES = {
  /* ═══ Sala ═══ */
  sofa: {
    atras(L, S) {
      const x1 = L.W - 1; L.caja(10, 5, x1 - 10, 5, "{"); L.caja(1, 14, 8, 14, "{"); L.caja(x1 - 8, 14, x1 - 1, 14, "{");
      for (const c of [14, 23, 28, 32, 41]) for (const y of [10, 16]) { const x = c + (y === 16 && c !== 28 ? 4 : 0); if (x < x1 - 9) { L.pon(x, y, "("); L.pon(x - 1, y - 1, ")"); L.pon(x + 1, y - 1, ")"); } }
      for (let x = 2; x < x1; x += 3) L.pon(x, 24, "n");
    },
    lado(L, S) { for (let x = 1; x < L.W - 1; x += 3) L.pon(x, 25, "n"); L.marco(3, 17, L.W - 3, 21, ")"); L.caja(4, 18, L.W - 4, 18, "{"); },
  },
  tele: {
    zv: 0.46,
    sueltas: [{ u: [0, 37], v: [0, 24], f: "caja", z: [0.46, 0.64],
      lado(L, Z) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "%"); L.caja(0, 0, 0, h - 1, "h"); L.caja(1, 0, 1, h - 1, "&"); L.caja(w - 1, 0, w - 1, h - 1, "0"); rejilla(L, 2, 5, w - 2, 5, "0", 3); L.pon(1, h - 3, "I"); },
      atras(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "%"); L.marco(1, 0, w - 2, h - 1, "&"); L.realce(5, 3, w - 6, h - 4, "&", "h", "%"); rejilla(L, 8, 5, w - 9, 3, "0"); tornillos(L, 14, 12, w - 15, 17, "i"); L.pon(14, 12, "i"); L.caja(7, 15, 11, 19, "%"); for (const [y, c] of [[16, "x"], [17, "!"], [18, "B"]]) { L.pon(8, y, c); L.pon(10, y, "i"); } L.caja(w - 12, 16, w - 8, 18, "0"); L.pon(w - 10, 17, "j"); L.caja(17, 13, 20, 13, "j"); } }],
    lado: ladoMadera,
    atras(L, S, h) { atrasMadera(L, S, h, { travesano: false }); L.caja(17, 31, 21, 33, "0"); cable(L, 27, 25, 32); },
  },
  consola: {
    perfil: [[0, 84, 0.42, 0.92]],
    sueltas: [{ u: [9, 14], v: [0, 1], z: [0.5, 0.7] }, { u: [22, 28], v: [0, 1], z: [0.5, 0.7] }, { u: [5, 32], v: [2, 20], f: "caja", z: [0.42, 0.92],
      lado(L, Z) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "τ"); L.caja(0, 0, 0, h - 1, "υ"); L.caja(1, 0, 2, h - 1, "τ"); L.caja(3, 0, 3, h - 1, "ρ"); L.caja(4, 1, w - 1, h - 3, "σ"); L.caja(4, 1, w - 1, 1, "τ"); rejilla(L, 5, 5, w - 2, 4, "ρ"); L.caja(w - 1, 3, w - 1, h - 3, "ρ"); L.caja(0, h - 2, w - 1, h - 1, "ρ"); },
      atras(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "τ"); L.marco(0, 0, w - 1, h - 2, "σ"); L.realce(4, 3, w - 5, h - 5, "σ", "υ", "ρ"); rejilla(L, 7, 5, w - 8, 3, "ρ"); L.caja(8, 11, 13, 13, "D"); L.caja(9, 12, 12, 12, "F"); L.caja(w - 11, 11, w - 8, 13, "%"); L.pon(w - 10, 12, "x"); L.pon(w - 9, 12, "!"); L.pon(4, 2, "h"); L.pon(w - 5, 2, "h"); } }],
    lado: ladoMadera, atras(L, S, h) { atrasMadera(L, S, h, { travesano: false }); L.caja(17, 25, 20, 27, "0"); cable(L, 25, 20, 26); },
  },
  librero: { lado: macizoLado(MI), atras: macizoAtras(MI) },
  librero_alto: { sueltas: [{ u: [10, 18], v: [0, 3], z: [0.3, 0.8] }], lado: macizoLado(MI), atras: macizoAtras(MI) },
  estante: { lado: macizoLado(MI), atras: macizoAtras(MI) },
  tocadiscos: {
    lado(L, S, h) { ladoMadera(L, S, h); const w = L.W; L.caja(0, 9, w - 1, 9, "J"); L.caja(0, 10, w - 1, 11, "I"); L.caja(0, 12, w - 1, 12, "H"); L.caja(6, 10, 9, 11, "n"); L.pon(7, 10, "o"); },
    atras(L, S, h) { const w = L.W; h.tablero(L, 1, 13, w - 2, 26, MI, { travesano: false }); L.caja(1, 9, w - 2, 9, "J"); L.caja(0, 10, w - 1, 11, "I"); L.caja(0, 12, w - 1, 12, "H"); L.caja(4, 10, 9, 11, "%"); L.pon(5, 10, "x"); L.pon(7, 10, "D"); L.pon(8, 11, "n"); L.caja(19, 10, 23, 10, "D"); cable(L, 6, 12, 18); },
  },
  chimenea: {
    pon: { forma: "caja" }, sueltas: [{ u: [3, 8], v: [0, 6], z: [0.06, 0.32] }, { u: [33, 39], v: [0, 6], z: [0.6, 0.94] },
      { u: [15, 28], v: [0, 6], f: "caja", z: [0.4, 0.52], lado(L) { L.caja(0, 0, L.W - 1, L.H - 1, "k"); L.caja(L.W - 1, 0, L.W - 1, L.H - 1, "j"); }, atras(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "E"); L.marco(0, 0, w - 1, h - 1, "D"); L.caja(5, 2, 6, h - 1, "F"); L.pon(2, 1, "n"); L.pon(w - 3, 1, "n"); } }],
    lado(L, S) { const w = L.W; ladrillos(L, S, 0, 11, w - 1, 43); L.caja(0, 7, w - 1, 7, "f"); L.caja(0, 8, w - 1, 9, "e"); L.caja(0, 10, w - 1, 10, "c"); L.caja(0, 44, w - 1, 45, S.color("#a3604e", S.M.PIEDRA)); },
    atras(L, S) { const w = L.W; ladrillos(L, S, 2, 11, w - 3, 43); L.caja(0, 7, w - 1, 7, "f"); L.caja(0, 8, w - 1, 9, "e"); L.caja(0, 10, w - 1, 10, "c"); L.caja(2, 44, w - 3, 45, S.color("#a3604e", S.M.PIEDRA)); L.caja(18, 28, 25, 34, "g"); L.realce(19, 29, 24, 33, "h", "i", "%"); L.pon(23, 31, "n"); },
  },
  pecera: {
    pon: { forma: "caja", hondo: 64, tapa: (u, z, W, D) => (z === 0 || z === D - 1 || u <= 2 || u >= W - 3 ? "k" : u > 8 && u < W - 9 && z > 4 && z < D - 5 ? (z === 5 ? "h" : "j") : (u + z) % 7 === 0 ? "#" : "Q") },
    lado(L, S, h) { const w = L.W; vidrioLado(L, S, 1, 22, 3, ["k", "j"]); L.caja(0, 1, w - 1, 2, "k"); L.caja(0, 22, w - 1, 22, "h"); h.unTablero(L, w, 23, 34, MI); L.caja(0, 23, w - 1, 23, "e"); L.pon(1, 24, "d"); },
    atras(L, S, h) { S.espejo(L, 0, 0, L.W - 1, 22); h.tablero(L, 3, 23, L.W - 4, 34, MI, { travesano: false }); L.caja(L.W - 8, 3, L.W - 6, 9, "%"); L.pon(L.W - 7, 5, "s"); cable(L, L.W - 7, 10, 26); },
  },
  bocina: {
    lado(L, S) { const w = L.W; L.caja(0, 0, w - 1, S.H - 1, "%"); L.caja(0, 1, 1, 30, "&"); L.marco(3, 3, w - 2, 28, "0"); L.caja(4, 4, w - 3, 4, "&"); L.realce(4, 12, w - 4, 15, "0", "0", "h"); L.caja(5, 13, w - 5, 14, "g"); L.caja(0, 31, w - 1, 31, "0"); },
    atras(L, S) { const w = L.W; S.silueta(L, "&", "%", 1); L.marco(2, 3, w - 3, 28, "0"); tornillos(L, 3, 4, w - 4, 27, "i"); L.elipse(w / 2, 9.5, 3.4, 3.4, "0", "h"); L.realce(4, 17, w - 5, 23, "&", "h", "0"); L.caja(6, 19, 7, 20, "x"); L.caja(9, 19, 10, 20, "0"); L.pon(6, 19, "J"); L.pon(9, 19, "i"); L.caja(6, 22, 10, 22, "D"); cable(L, 10, 24, 31, "0"); },
  },
  piano: {
    sueltas: [{ u: [11, 27], v: [0, 3], f: "caja", z: [0.55, 0.62], lado(L) { L.caja(0, 0, L.W - 1, L.H - 1, "D"); }, atras(L) { L.caja(0, 0, L.W - 1, L.H - 1, "C"); L.marco(0, 0, L.W - 1, L.H - 1, "D"); } }],
    lado(L, S) {
      const w = L.W, z = Math.floor(w * 0.42); L.caja(0, 4, w - 1, S.H - 1, "["); L.caja(z, 4, w - 1, 4, "]"); L.caja(z, 5, z, 14, "{"); L.marco(z + 2, 6, w - 3, 13, ")"); L.caja(z + 3, 7, w - 4, 12, "]"); L.caja(z + 3, 13, w - 3, 13, "{");
      L.caja(0, 15, w - 1, 15, "]"); L.caja(0, 16, w - 1, 20, "["); L.caja(0, 16, 1, 20, "{"); L.caja(0, 21, w - 1, 21, "("); L.marco(z + 2, 22, w - 3, 27, ")"); L.caja(z + 3, 23, w - 4, 26, "]"); L.caja(0, 28, w - 1, 28, ")");
      for (let y = 29; y < S.H; y++) { L.caja(0, y, 0, y, "]"); L.caja(1, y, 3, y, "["); L.caja(3, y, 3, y, ")"); L.caja(w - 6, y, w - 1, y, "["); L.caja(w - 1, y, w - 1, y, ")"); } L.caja(0, S.H - 2, w - 1, S.H - 1, "h");
    },
    atras(L, S, h) { const w = L.W; for (let v = 4; v <= 28; v++) L.caja(1, v, w - 2, v, "["); h.tablero(L, 1, 4, w - 2, 28, RA, { travesano: false, tablas: 99 }); for (let y = 8; y <= 24; y++) for (let x = 5; x <= w - 6; x++) L.pon(x, y, (x + y) % 2 ? "E" : "D"); L.marco(4, 7, w - 5, 25, "("); L.caja(4, 16, w - 5, 17, "["); L.caja(4, 16, w - 5, 16, "]"); for (let y = 29; y < S.H; y++) for (let x = 0; x < w; x++) if (L.en(x, y) !== ".") L.pon(x, y, y > S.H - 3 ? "h" : L.en(x - 1, y) === "." ? "]" : L.en(x + 1, y) === "." ? ")" : "["); },
  },

  /* ═══ Cocina ═══ */
  refri: {
    lado(L, S) {
      const w = L.W; L.caja(0, 0, w - 1, 46, "["); L.caja(0, 0, w - 1, 1, "{"); L.caja(0, 2, 1, 46, "]"); L.caja(2, 2, 2, 46, ")"); L.caja(0, 16, w - 1, 17, "("); L.caja(0, 18, 1, 18, "{"); L.caja(w - 1, 2, w - 1, 46, ")");
      L.marco(4, 4, w - 3, 14, ")"); L.caja(5, 5, w - 4, 13, "["); L.caja(5, 5, w - 4, 5, "{"); L.marco(4, 20, w - 3, 44, ")"); L.caja(5, 21, w - 4, 43, "["); L.caja(5, 21, w - 4, 21, "{"); L.caja(5, 22, 5, 42, "]");
      // Una notita con su imán y una foto de los dos.
      L.caja(6, 24, 9, 29, "C"); L.caja(6, 29, 9, 29, "E"); L.pon(7, 23, "H"); L.pon(8, 23, "I"); L.caja(7, 26, 8, 26, "B"); L.caja(7, 28, 9, 28, "B");
      L.caja(0, 47, w - 1, 51, ")"); L.caja(0, 47, w - 1, 47, "("); rejilla(L, 4, 49, w - 4, 1, "("); L.caja(0, 52, w - 1, 53, "0");
    },
    atras(L, S) {
      const w = L.W; S.silueta(L, ")", "[", 1, 0, 51); L.caja(1, 1, w - 2, 2, "{");
      // La parrilla de tubos (condensador), con su serpentín.
      L.caja(3, 6, w - 4, 34, "%"); for (let y = 7; y <= 33; y += 3) { L.caja(4, y, w - 5, y, "j"); L.caja(4, y + 1, w - 5, y + 1, "g"); } for (let y = 7, i = 0; y + 3 <= 33; y += 3, i++) L.caja(i % 2 ? 4 : w - 5, y, i % 2 ? 4 : w - 5, y + 3, "i"); for (let x = 7; x < w - 6; x += 4) L.caja(x, 6, x, 34, "h", "%g"); L.caja(3, 5, w - 4, 5, "("); L.caja(3, 35, w - 4, 35, "]");
      // El motor en su hueco, con su tubo de cobre y su cable.
      L.caja(3, 38, w - 4, 49, "0"); L.caja(3, 37, w - 4, 37, "("); L.elipse(9, 45, 4.6, 4, "g", "0"); L.elipse(9, 43, 3, 1.4, "h"); L.pon(7, 43, "j"); L.caja(14, 40, 14, 47, "m"); L.caja(14, 40, 19, 40, "n"); L.caja(19, 40, 19, 48, "n"); L.caja(10, 47, 14, 47, "m"); L.caja(16, 43, 17, 45, "h"); L.caja(6, 3, 10, 3, "D");
      cable(L, w - 5, 40, 52); L.caja(0, 50, w - 1, 51, "(");
    },
  },
  estufa: {
    lado(L, S, h) { const w = L.W, b = franja(S, "γ"); h.unTablero(L, w, b.v0 + 1, Math.min(b.v1, 31), T); L.caja(0, b.v0, 1, Math.min(b.v1, 31), "δ"); rejilla(L, 4, 26, w - 5, 2, "α"); },
    atras(L, S, h) { const w = L.W, b = franja(S, "γ"); h.chapa(L, 1, b.v0 + 1, w - 2, Math.min(b.v1, 31), T, { rejilla: false }); rejilla(L, 6, b.v0 + 6, 15, 4, "α"); L.caja(w - 11, 14, w - 6, 16, "D"); L.caja(w - 10, 15, w - 7, 15, "F"); L.caja(21, 20, 22, 30, "n"); L.caja(21, 20, 21, 30, "o"); L.caja(19, 24, 24, 25, "m"); L.pon(23, 23, "x"); L.pon(24, 23, "x"); },
  },
  fregadero: { ...cocina, encima: 9, zEncima: [0.6, 0.98], atras(L, S, h) { atrasMadera(L, S, h, { tablas: 7 }); L.caja(17, 19, 18, 27, "h"); L.caja(17, 19, 17, 27, "j"); L.caja(21, 19, 21, 27, "m"); L.pon(21, 22, "R"); L.pon(16, 22, "x"); } },
  barra_licuadora: cocina, barra_fruta: cocina,
  barra_cafe: {
    ...cocina, perfil: [[0, 36, 0.42, 0.95]],
    sueltas: [{ u: [9, 18], v: [0, 8], f: "caja", z: [0.42, 0.95],
      lado(L) { const w = L.W; L.caja(0, 0, w - 1, 8, "%"); L.caja(0, 0, w - 1, 0, "h"); L.caja(0, 1, w - 1, 1, "&"); L.caja(0, 3, w - 5, 7, "0"); L.caja(1, 4, w - 6, 7, "Q"); L.caja(1, 6, w - 6, 7, "4"); L.pon(1, 4, "#"); L.caja(w - 4, 2, w - 2, 6, "P"); L.caja(w - 4, 4, w - 2, 6, "S"); L.pon(w - 4, 2, "Q"); L.caja(0, 8, w - 1, 8, "g"); },
      atras(L) { const w = L.W; L.caja(0, 0, w - 1, 8, "%"); L.caja(0, 0, w - 1, 0, "h"); L.marco(1, 2, w - 2, 7, "&"); L.caja(3, 3, w - 4, 6, "S"); L.caja(3, 3, w - 4, 3, "Q"); L.pon(3, 4, "#"); } }],
  },
  barra_tostador: {
    ...cocina, perfil: [[0, 36, 0.42, 0.95]],
    sueltas: [{ u: [8, 20], v: [3, 8], f: "caja", z: [0.42, 0.95],
      lado(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "I"); L.caja(0, 0, w - 1, 0, "J"); L.caja(1, 2, 1, h - 2, "J"); L.caja(w - 1, 1, w - 1, h - 1, "H"); L.caja(0, h - 1, w - 1, h - 1, "h"); L.caja(4, 1, 4, 3, "g"); L.caja(3, 2, 5, 2, "j"); L.pon(4, 4, "W"); },
      atras(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "I"); L.caja(0, 0, w - 1, 0, "J"); rejilla(L, 3, 2, w - 4, 1, "H"); L.caja(0, h - 2, w - 1, h - 2, "j"); L.caja(0, h - 1, w - 1, h - 1, "h"); L.pon(w - 3, h - 2, "%"); } }],
  },
  barra_micro: {
    ...cocina, perfil: [[0, 36, 0.42, 0.95]],
    sueltas: [{ u: [4, 25], v: [0, 8], f: "caja", z: [0.42, 0.95],
      lado(L) { const w = L.W; L.caja(0, 0, w - 1, 8, "C"); L.caja(0, 0, w - 1, 0, "#"); L.caja(1, 1, 1, 7, "E"); L.caja(w - 1, 1, w - 1, 7, "D"); rejilla(L, 4, 2, w - 3, 3, "E"); L.caja(0, 8, w - 1, 8, "E"); },
      atras(L) { const w = L.W; L.caja(0, 0, w - 1, 8, "C"); L.caja(0, 0, w - 1, 0, "#"); L.realce(3, 2, w - 4, 7, "D", "C", "E"); rejilla(L, 5, 3, 11, 2, "F"); L.caja(14, 4, 17, 5, "k"); L.pon(15, 5, "h"); L.pon(4, 6, "h"); L.pon(w - 5, 6, "h"); L.caja(0, 8, w - 1, 8, "E"); L.pon(w - 6, 7, "%"); } }],
  },
  garrafon: {
    sueltas: [{ u: [1, 18], v: [0, 15], z: [0.02, 0.98] }],
    lado(L, S) { const w = L.W; L.caja(0, 16, w - 1, 43, "C"); L.caja(0, 16, w - 1, 16, "k"); L.caja(0, 17, w - 1, 17, "j"); L.caja(0, 18, 0, 43, "#"); L.caja(w - 1, 18, w - 1, 43, "D"); L.marco(2, 20, w - 3, 29, "E"); L.caja(3, 21, w - 4, 21, "#"); for (let y = 23; y < 29; y += 2) L.caja(4, y, w - 5, y, "F"); L.marco(2, 32, w - 3, 41, "E"); L.caja(3, 33, w - 4, 33, "#"); L.caja(0, 44, w - 1, 44, "h"); L.caja(0, 45, w - 1, 45, "g"); },
    atras(L, S) { const w = L.W; L.caja(1, 16, w - 3, 16, "k"); L.caja(1, 17, w - 2, 17, "j"); L.caja(1, 18, w - 3, 43, "C"); L.marco(1, 18, w - 3, 43, "D"); L.realce(3, 20, w - 5, 41, "D", "C", "E"); for (let y = 22; y <= 33; y += 2) L.caja(5, y, w - 7, y, "h"); L.caja(5, 36, 9, 38, "C"); L.caja(6, 37, 8, 37, "F"); L.pon(w - 7, 37, "R"); L.pon(w - 7, 39, "x"); tornillos(L, 4, 21, w - 6, 40, "i"); cable(L, w - 5, 39, 45); },
  },

  /* ═══ Recámara ═══ */
  cama: {
    lado(L, S) { const w = L.W; L.caja(0, 0, w - 1, 28, ")"); capitone(L, 2, 3, w - 3, 25, ["(", ")", "[", "]"]); L.caja(1, 0, w - 2, 0, "{"); L.caja(0, 1, w - 1, 1, "]"); L.caja(1, 2, w - 2, 2, ")"); L.caja(0, 27, w - 1, 27, ")"); L.caja(0, 28, w - 1, 28, "("); patasCama(L, S); },
    derecha(L, S) { const w = L.W; L.caja(0, 13, w - 1, 15, "]"); L.caja(0, 16, w - 1, 25, "["); for (let y = 16; y < 26; y++) for (let x = 0; x < w; x++) { if ((x + y) % 6 === 0 || (((x - y) % 6) + 6) % 6 === 0) L.pon(x, y, ")"); if ((x + y) % 6 === 3 && (((x - y) % 6) + 6) % 6 === 3) L.pon(x, y, "{"); } L.caja(0, 16, w - 1, 16, "{"); L.caja(0, 26, w - 1, 26, ")"); for (let x = 0; x < w; x++) L.pon(x, 27, x % 3 ? "#" : "C"); L.caja(0, 28, w - 1, 28, "c"); patasCama(L, S); },
    atras(L, S) { S.espejo(L); },
  },
  buro: { sueltas: [{ u: [0, 18], v: [0, 21], z: [0.4, 1] }], lado: ladoMadera, atras: atrasMadera },
  tocador: {
    sueltas: [{ u: [3, 5], v: [17, 23], z: [0.5, 0.75] }, { u: [26, 28], v: [19, 23], z: [0.5, 0.75] }, { u: [4, 24], v: [0, 23], f: "caja", z: [0.72, 0.9],
      lado(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "["); L.caja(0, 0, 0, h - 1, "{"); L.caja(1, 2, 1, h - 3, ")"); L.caja(w - 1, 0, w - 1, h - 1, ")"); L.caja(0, 0, w - 1, 0, "]"); for (let y = 5; y < h - 3; y += 5) L.pon(w > 2 ? 2 : 1, y, "("); },
      atras(L, Z) {
        // Su tablero de atrás: la forma del marco, con su orilla y su travesaño.
        const f = (y) => Z.fila[y + Z.v00], w = L.W; for (let y = 0; y < L.H; y++) { const r = f(y); if (!r) continue; const a = Z.u1 - r[1], b = Z.u1 - r[0]; L.caja(a, y, b, y, "["); L.pon(a, y, "]"); L.pon(b, y, ")"); if (b - a > 7) { L.pon(a + 2, y, ")"); L.pon(b - 2, y, "]"); } if (!f(y - 1)) L.caja(a, y, b, y, "{"); }
        L.caja(3, 9, w - 4, 11, "]"); L.caja(3, 9, w - 4, 9, "{"); L.caja(3, 11, w - 4, 11, ")"); L.pon(4, 10, "h"); L.pon(w - 5, 10, "h"); L.caja((w >> 1) - 1, 4, (w >> 1) + 1, 6, "n"); L.pon(w >> 1, 5, "m");
      } }],
    lado: ladoMadera, atras: atrasMadera,
  },
  ropero: { lado: macizoLado(), atras: macizoAtras() },
  baul: { lado(L, S) { const w = L.W; for (let y = 6; y < S.H; y++) L.caja(0, y, w - 1, y, "d"); L.caja(0, 7, w - 1, 8, "n"); L.caja(0, 7, w - 1, 7, "o"); L.caja(0, 9, w - 1, 9, "b"); for (let y = 13; y < S.H - 1; y += 4) L.caja(0, y, w - 1, y, "c"); L.caja(0, S.H - 1, w - 1, S.H - 1, "b"); for (const x of [0, w - 2]) { L.caja(x, 9, x + 1, S.H - 1, "n"); L.pon(x, 10, "o"); L.pon(x, 17, "l"); } L.caja(5, 11, 9, 11, "l"); L.caja(5, 12, 5, 13, "m"); L.caja(9, 12, 9, 13, "m"); L.caja(5, 14, 9, 14, "n"); },
    atras(L, S) { const w = L.W; for (let y = 6; y < S.H; y++) L.caja(0, y, w - 1, y, "d"); for (let y = 12; y < S.H - 1; y += 4) { L.caja(0, y, w - 1, y, "b"); L.caja(0, y + 1, w - 1, y + 1, "e"); } L.caja(0, 7, w - 1, 8, "n"); L.caja(0, 7, w - 1, 7, "o"); L.caja(0, 9, w - 1, 9, "b"); L.caja(0, S.H - 1, w - 1, S.H - 1, "b"); for (const x of [0, w - 2, 7, w - 9]) { L.caja(x, 9, x + 1, S.H - 1, "n"); L.pon(x, 11, "o"); L.pon(x + 1, 17, "l"); } for (const x of [7, w - 9]) L.realce(x - 1, 6, x + 2, 9, "n", "o", "m"); } },
  cajita: {
    pon: { forma: "caja", hondo: 40 },
    lado(L, S) { const w = L.W; for (let y = 1; y < S.H; y++) L.caja(0, y, w - 1, y, y < 8 ? "]" : "["); L.caja(0, 1, w - 1, 1, "{"); L.caja(0, 7, w - 1, 7, ")"); L.caja(0, 9, w - 1, 9, ")"); L.marco(1, 11, w - 2, 14, ")"); L.caja(2, 12, w - 3, 13, "]"); L.pon(w >> 1, 12, "o"); L.pon(w >> 1, 13, "n"); L.marco(1, 3, w - 2, 5, "["); L.caja(0, 15, w - 1, 15, "("); },
    atras(L, S) { const w = L.W; for (let y = 1; y < S.H; y++) L.caja(y === 1 ? 0 : 1, y, y === 1 ? w - 1 : w - 2, y, y < 8 ? "]" : "["); L.caja(0, 1, w - 1, 1, "{"); L.caja(1, 7, w - 2, 7, ")"); L.marco(3, 11, w - 4, 14, ")"); L.caja(1, 15, w - 2, 15, "("); for (const x of [3, w - 5]) { L.caja(x, 6, x + 1, 10, "n"); L.pon(x, 6, "o"); L.pon(x + 1, 10, "m"); } },
  },

  /* ═══ Baño ═══ */
  tina: {
    sueltas: [{ u: [5, 11], v: [2, 9], z: [0.36, 0.64] }, { u: [45, 46], v: [6, 9], z: [0.42, 0.6] }, { u: [55, 56], v: [6, 8], z: [0.42, 0.6] }, { u: [47, 54], v: [0, 9], z: [0.38, 0.62] }],
    lado(L, S) {
      const w = L.W; L.caja(0, 10, w - 1, 10, "{"); L.caja(0, 11, w - 1, 11, "]"); L.caja(0, 12, w - 1, 12, ")"); L.caja(0, 13, w - 1, 23, "["); L.caja(0, 13, 0, 24, "]"); L.caja(w - 2, 13, w - 1, 24, ")"); L.caja(3, 14, 3, 21, "{"); L.pon(5, 14, "{");
      for (let x = 0; x < w; x++) { L.pon(x, 16, x % 4 === 1 ? "J" : "I"); L.pon(x, 17, "H"); } L.caja(0, 24, w - 1, 25, ")"); L.caja(0, 26, w - 1, 26, "(");
      for (const x of [0, w - 3]) { L.caja(x, 27, x + 2, 29, "n"); L.pon(x, 27, "o"); L.pon(x, 29, "o"); L.pon(x + 2, 28, "m"); L.caja(x, 30, x + 2, 30, "l"); L.pon(x + 1, 30, "m"); }
    },
    atras(L, S) { S.espejo(L); const w = L.W; L.caja(20, 13, 36, 15, "["); L.caja(20, 18, 36, 22, "["); for (let x = 20; x <= 36; x++) { L.pon(x, 16, x % 4 === 1 ? "J" : "I"); L.pon(x, 17, "H"); } L.elipse(11, 20.5, 2.4, 2, "j", "h"); L.pon(10, 20, "k"); L.caja(11, 23, 12, 26, "i"); L.caja(11, 23, 11, 26, "k"); },
  },
  inodoro: {
    solido: (u, v, z) => (v < 12 ? z >= 6 : v <= 18 ? true : v <= 21 ? z >= v - 18 : v <= 26 ? z >= 3 && z <= 8 : z >= 2),
    lado(L, S) {
      L.caja(0, 0, 9, 28, "#"); L.caja(6, 0, 9, 0, "#"); L.caja(6, 1, 9, 1, "k"); L.caja(6, 2, 6, 11, "C"); L.caja(9, 2, 9, 11, "j"); L.caja(8, 2, 8, 11, "k"); L.caja(6, 11, 9, 11, "k");
      L.caja(0, 12, 9, 12, "J"); for (let x = 0; x < 10; x++) L.pon(x, 13, x % 3 ? "I" : "J"); L.caja(0, 14, 9, 14, "I"); L.caja(0, 15, 9, 15, "H"); L.caja(0, 16, 9, 16, "k"); L.caja(8, 17, 9, 21, "k"); L.caja(0, 18, 2, 18, "k"); L.caja(1, 19, 3, 19, "k"); L.caja(2, 20, 4, 21, "k"); L.caja(9, 17, 9, 21, "j");
      L.caja(3, 22, 3, 26, "C"); L.caja(7, 22, 8, 26, "k"); L.caja(5, 22, 5, 25, "k"); L.caja(2, 27, 9, 27, "k"); L.caja(2, 28, 9, 28, "j"); L.pon(4, 27, "n");
    },
    atras(L, S) { const w = L.W; S.silueta(L, "k", "#", 1); L.caja(4, 1, w - 5, 1, "k"); L.marco(5, 3, w - 6, 9, "k"); L.pon(5, 3, "C"); L.caja(1, 12, w - 2, 12, "J"); L.caja(1, 13, w - 2, 14, "I"); L.caja(1, 15, w - 2, 15, "H"); L.caja(4, 8, 5, 20, "j"); L.caja(4, 8, 4, 20, "k"); L.pon(3, 19, "n"); L.pon(4, 19, "o"); L.pon(5, 19, "n"); L.caja(8, 19, 12, 23, "k"); L.elipse(10.5, 21.5, 2.4, 2.2, "j", "i"); },
  },
  lavabo: { encima: 9, zEncima: [0.55, 0.92] },
  lavadora: {
    pon: { forma: "caja" },
    lado(L, S) { const w = L.W; L.caja(0, 1, w - 1, 28, S.color("#f1eff6", S.M.METAL)); L.caja(0, 1, w - 1, 1, "#"); L.caja(0, 2, 1, 28, "k"); L.caja(2, 7, 2, 28, S.color("#d6d2e2", S.M.METAL)); L.caja(0, 6, w - 1, 6, "j"); L.caja(w - 1, 2, w - 1, 28, S.color("#bdb8cc", S.M.METAL)); L.marco(4, 9, w - 3, 25, S.color("#d6d2e2", S.M.METAL)); L.caja(5, 10, w - 4, 10, "#"); L.caja(5, 11, 5, 24, "#"); L.caja(5, 25, w - 3, 25, S.color("#bdb8cc", S.M.METAL)); L.caja(0, 29, w - 1, 30, "h"); },
    atras(L, S) { const w = L.W; S.silueta(L, S.color("#d6d2e2", S.M.METAL), S.color("#f1eff6", S.M.METAL), 1); L.caja(3, 1, w - 4, 1, "#"); L.caja(2, 6, w - 3, 6, "j"); L.realce(4, 11, w - 5, 27, S.color("#d6d2e2", S.M.METAL), "#", S.color("#bdb8cc", S.M.METAL)); L.elipse(w / 2, 19.5, 5.6, 5.6, S.color("#d6d2e2", S.M.METAL), S.color("#bdb8cc", S.M.METAL)); L.elipse(w / 2, 19.5, 2.6, 2.6, S.color("#bdb8cc", S.M.METAL), "F"); tornillos(L, 5, 12, w - 6, 26, "i"); L.caja(5, 8, 6, 9, "x"); L.caja(9, 8, 10, 9, "A"); L.caja(5, 10, 5, 29, "i"); L.caja(6, 10, 6, 29, "h"); L.caja(9, 10, 9, 12, "i"); L.caja(8, 12, 8, 29, "h"); L.caja(w - 6, 8, w - 5, 8, "0"); cable(L, w - 6, 9, 29); L.caja(2, 29, w - 3, 30, "h"); },
  },

  /* ═══ Estudio y lo fino ═══ */
  escritorio: {
    sueltas: [{ u: [4, 7], v: [2, 9], z: [0.45, 0.72] }, { u: [16, 35], v: [9, 9], f: "caja", z: [0.3, 0.76], tapa: true, lado(L) { L.caja(0, 0, L.W - 1, 0, "j"); }, atras(L) { L.caja(0, 0, L.W - 1, 0, "i"); } },
      { u: [19, 34], v: [1, 8], f: "caja", z: [0.62, 0.72], lado(L) { L.caja(0, 0, L.W - 1, L.H - 1, "i"); L.caja(0, 0, 0, L.H - 1, "k"); }, atras(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "j"); L.caja(0, 0, w - 1, 0, "k"); L.caja(0, h - 1, w - 1, h - 1, "i"); L.caja(w - 1, 1, w - 1, h - 1, "i"); [[6, 3], [8, 3], [6, 4], [7, 4], [8, 4], [7, 5], [9, 3], [9, 4], [8, 5]].forEach(([x, y]) => L.pon(x, y, "I")); L.pon(6, 3, "J"); } }],
    lado(L, S, h) { const w = L.W; L.caja(0, 10, w - 1, 10, "f"); L.caja(0, 11, w - 1, 11, "e"); L.caja(0, 12, w - 1, 12, "c"); L.caja(0, 13, w - 1, S.H - 1, "d"); h.unTablero(L, w, 13, S.H - 2, MI); L.caja(0, S.H - 1, w - 1, S.H - 1, "a"); },
    atras(L, S, h) { const w = L.W; L.caja(0, 10, w - 1, 10, "f"); L.caja(0, 11, w - 1, 11, "e"); L.caja(0, 12, w - 1, 12, "c"); for (let v = 13; v < S.H; v++) for (let x = 0; x < w; x++) if (L.en(x, v) !== ".") L.pon(x, v, "d"); h.tablero(L, w - 14, 13, w - 3, S.H - 2, MI, { travesano: false, tablas: 4 }); L.caja(2, 13, 2, S.H - 1, "e"); L.caja(5, 13, 5, S.H - 1, "b"); L.caja(0, S.H - 1, w - 1, S.H - 1, "a"); L.elipse(20, 11.6, 1.4, 1, "0"); },
  },
  reloj_pendulo: {
    lado(L, S, h) { h.enteroLado(L, S, ["1", "2", "3", "4", "4"]); L.caja(0, 0, L.W - 1, 1, "n"); L.caja(0, 0, L.W - 1, 0, "o"); },
    atras(L, S, h) { S.silueta(L, "2", "3", 1); const a = Math.max(...S.a) + 1, W = L.W, x0 = Math.max(3, a), x1 = W - 1 - x0; L.realce(x0, 4, x1, 12, "2", "1", "4"); L.elipse(W / 2, 8.5, 2.2, 2.2, "n", "m"); L.pon(W >> 1, 8, "0"); L.realce(x0 + 1, 15, x1 - 1, S.H - 14, "2", "1", "4"); for (let x = x0 + 4; x < x1 - 1; x += 3) L.caja(x, 16, x, S.H - 15, "1"); L.realce(x0, S.H - 11, x1, S.H - 5, "3", "4", "2"); tornillos(L, x0, 14, x1, S.H - 13, "m"); },
  },
  rocola: {
    lado(L, S, h) { h.enteroLado(L, S, MI); const w = L.W; for (let y = 8; y < 17; y++) for (let x = 5; x < w - 5; x++) L.pon(x, y, (x + y) % 2 ? "%" : "h"); L.marco(4, 7, w - 5, 17, "n"); L.caja(4, 7, w - 5, 7, "o"); },
    atras(L, S, h) { S.silueta(L, "e", "d", 1); const w = L.W; h.tablero(L, 3, 10, w - 4, S.vPatas - 3, MI, { travesano: false, tablas: 7 }); rejilla(L, 8, 14, w - 9, 4, "a"); L.realce(8, 24, w - 9, 30, "g", "h", "0"); L.caja(9, 26, 11, 28, "%"); L.pon(10, 27, "x"); L.pon(13, 27, "!"); L.caja(9, 25, w - 10, 25, "D"); cable(L, w - 11, 29, S.vPatas); },
  },
  vitrina: {
    lado(L, S, h) {
      const w = L.W; for (let y = 0; y < S.vPatas; y++) L.caja(0, y, w - 1, y, y < 4 ? (y ? "3" : "4") : "4"); L.caja(0, 3, w - 1, 3, "2"); L.caja(0, 4, w - 1, 4, "n"); L.caja(2, 6, w - 3, 22, "D"); for (const y of [12, 17]) L.caja(2, y, w - 3, y, "3"); L.marco(2, 6, w - 3, 22, "2"); L.caja(3, 7, 3, 21, "C");
      L.caja(6, 8, 9, 10, "J"); L.pon(7, 9, "C"); L.pon(8, 9, "C"); L.caja(5, 14, 6, 16, "k"); L.caja(8, 14, 9, 16, "j"); L.pon(7, 15, "k"); L.pon(10, 15, "j"); L.caja(6, 19, 7, 21, "P"); L.pon(6, 18, "Q"); L.pon(9, 21, "I"); L.pon(10, 20, "H"); for (let i = 0; i < 4; i++) L.pon(9 - i + 1, 7 + i, "#", "DC"); L.caja(0, 24, w - 1, 24, "n"); L.caja(0, 25, w - 1, 25, "3"); h.unTablero(L, w, 25, 38, ["2", "3", "4", "4", "4"]); L.caja(0, 39, w - 1, 41, "2");
    },
    atras(L, S, h) { const w = L.W; h.enteroAtras(L, S, ["2", "3", "4", "4", "4"]); },
  },
  palomitas: {
    lado(L, S) {
      const w = L.W; for (let x = 0; x < w; x++) { const b = ((x / 3) | 0) % 2; L.pon(x, 0, "("); L.pon(x, 1, b ? "#" : "]"); L.caja(x, 2, x, 3, b ? "C" : "["); L.caja(x, 4, x, 5, b ? "D" : ")"); }
      L.caja(0, 6, w - 1, 21, ")"); S.pedazo(L, 2, 6, w - 3, 21, 6, 6); L.caja(0, 6, 0, 21, "]"); L.caja(1, 6, 1, 21, ")"); L.caja(w - 2, 6, w - 1, 21, "("); L.caja(2, 6, 2, 20, "Q");
      L.caja(0, 22, w - 1, 30, "["); L.caja(0, 22, w - 1, 22, "]"); L.realce(2, 24, w - 3, 29, ")", "(", "]"); L.caja(6, 26, w - 7, 26, "n"); L.caja(0, 31, w - 1, 31, "("); for (let y = 32; y < S.H; y++) { L.caja(0, y, 2, y, "h"); L.pon(0, y, "i"); L.pon(2, y, "g"); L.caja(w - 3, y, w - 1, y, "h"); L.pon(w - 1, y, "g"); } L.caja(0, 35, w - 1, 35, "k"); L.caja(0, S.H - 1, w - 1, S.H - 1, "g");
    },
    atras(L, S) { S.espejo(L); const w = L.W; L.caja(8, 7, 15, 11, "P"); L.caja(4, 22, w - 5, 30, "["); L.caja(2, 22, w - 3, 22, "]"); L.realce(4, 24, 12, 29, ")", "(", "]"); L.realce(13, 24, w - 5, 29, ")", "(", "]"); L.pon(11, 26, "n"); L.pon(14, 26, "n"); L.pon(11, 27, "m"); L.pon(14, 27, "m"); },
  },
  acuario_medusas: {
    lado(L, S, h) { const w = L.W; vidrioLado(L, S, 0, 28, 1, ["h", "g"]); L.caja(0, 0, w - 1, 0, "h"); const y = 13, m = (x, y0, c, d) => { L.caja(x, y0, x + 2, y0, d); L.caja(x - 1, y0 + 1, x + 3, y0 + 1, c); L.pon(x - 1, y0 + 2, c); L.pon(x + 1, y0 + 2, c); L.pon(x + 3, y0 + 2, c); L.pon(x, y0 + 3, c); L.pon(x + 2, y0 + 4, c); L.pon(x, y0 + 5, c); }; m(4, 5, "I", "J"); m(7, y, "M", "N"); L.caja(0, 29, w - 1, 29, "g"); h.unTablero(L, w, 30, 40, MI); L.caja(0, 30, w - 1, 30, "e"); L.caja(0, 41, w - 1, 42, "b"); },
    atras(L, S, h) { S.espejo(L, 0, 0, L.W - 1, 29); h.tablero(L, 0, 30, L.W - 1, 41, MI, { travesano: false, tablas: 5 }); L.caja(16, 33, 19, 37, "0"); L.pon(17, 34, "s"); cable(L, 18, 29, 34); },
  },
  futbolito: {
    sueltas: [{ u: [11, 31], v: [0, 2], f: "caja", z: [0.8, 0.95], si: (u, v) => v < 2 || (u > 12 && u < 21) || (u > 23 && u < 31), lado(L) { L.caja(0, 0, L.W - 1, L.H - 1, "i"); L.caja(0, 0, L.W - 1, 0, "k"); }, atras(L) { const w = L.W, h = L.H; L.caja(0, 0, w - 1, h - 1, "h"); L.marco(0, 0, w - 1, h - 1, "i"); } },
      ...[5, 10, 14, 18, 23, 27, 31, 36].map((u, i) => ({ u: [u, u + 2], v: [2, 6], z: [[0.1, 0.26], [0.5, 0.66], [0.72, 0.88], [0.3, 0.46], [0.6, 0.76], [0.16, 0.32], [0.42, 0.58], [0.76, 0.92]][i] }))],
    lado(L, S) { const w = L.W; L.caja(0, 7, w - 1, 7, "r"); L.caja(0, 8, w - 1, 8, "q"); L.caja(0, 9, w - 1, 9, "]"); L.caja(0, 10, w - 1, 17, "["); L.caja(0, 10, 0, 17, "]"); L.caja(w - 1, 10, w - 1, 17, ")"); L.realce(5, 11, w - 6, 15, "0", "(", "]"); for (let x = 6; x < w - 6; x += 2) { L.pon(x, 12, "k"); L.pon(x, 14, "k"); L.pon(x + 1, 13, "j"); } L.caja(0, 18, w - 1, 18, "("); for (const x of [0, w - 3]) { L.caja(x, 19, x + 2, 27, "h"); L.caja(x, 19, x, 26, "i"); L.caja(x + 2, 19, x + 2, 27, "g"); L.caja(x, 27, x + 2, 27, "g"); } L.caja(3, 23, w - 4, 23, "i"); },
  },
  maletas: {
    sueltas: [{ u: [5, 10], v: [0, 1], f: "caja", z: [0.42, 0.58], lado(L) { L.caja(0, 0, L.W - 1, 1, "n"); }, atras(L) { L.caja(0, 0, L.W - 1, 1, "n"); } }],
    lado(L, S) { const w = L.W; L.caja(0, 2, w - 1, 7, "d"); L.caja(0, 2, w - 1, 2, "e"); L.caja(0, 6, w - 1, 6, "b"); L.caja(0, 7, w - 1, 7, "c"); for (const x of [2, w - 3]) { L.caja(x, 2, x, 7, "b"); L.pon(x, 4, "n"); } L.caja(5, 4, w - 6, 4, "b"); L.pon(5, 5, "c"); L.pon(w - 6, 5, "c"); L.caja(0, 8, w - 1, 9, "u"); L.caja(0, 10, w - 1, 17, "v"); L.caja(0, 10, w - 1, 10, "w"); L.caja(0, 13, w - 1, 13, "u"); L.caja(0, 17, w - 1, 17, "u"); for (const [x, y] of [[0, 11], [w - 1, 11], [0, 16], [w - 1, 16]]) L.pon(x, y, "m"); L.caja(4, 14, w - 5, 14, "m"); L.pon(4, 15, "l"); L.pon(w - 5, 15, "l"); L.caja(0, 18, w - 1, 19, "l"); },
    atras(L, S) { S.espejo(L); const w = L.W; L.caja(6, 4, 11, 6, "d"); L.caja(5, 11, 12, 15, "v"); L.caja(1, 13, w - 2, 13, "u"); for (const x of [4, w - 6]) { L.caja(x, 3, x + 1, 6, "b"); L.caja(x, 11, x + 1, 16, "u"); L.pon(x, 5, "n"); L.pon(x, 13, "n"); } L.caja(7, 11, 9, 12, "D"); L.pon(8, 12, "F"); },
  },
  estufa_lena: { sueltas: [{ u: [7, 15], v: [0, 13], z: [0.34, 0.7] }],
    lado(L, S) { const w = L.W, y1 = S.vPatas - 1; L.caja(0, 14, w - 1, 14, "i"); L.caja(0, 15, w - 1, 15, "h"); L.caja(0, 16, w - 1, y1, "h"); L.caja(0, 16, 0, y1, "i"); L.caja(w - 1, 16, w - 1, y1, "g"); L.realce(2, 18, w - 3, 26, "h", "g", "i"); L.caja(4, 20, w - 5, 24, "g"); for (let x = 5; x < w - 5; x += 2) L.caja(x, 20, x, 24, "%"); L.realce(2, 28, w - 3, y1 - 2, "h", "g", "i"); for (let x = 1; x < w; x += 4) L.pon(x, 17, "m"); L.caja(0, y1, w - 1, y1, "g"); L.caja(0, y1 + 1, w - 1, S.H - 1, "g"); L.caja(0, y1 + 1, 0, S.H - 1, "h"); },
    atras(L, S) { const w = L.W, y1 = S.vPatas - 1; for (let y = 14; y <= y1; y++) for (let x = 0; x < w; x++) if (L.en(x, y) !== ".") L.pon(x, y, "h"); L.caja(2, 14, w - 3, 14, "i"); L.marco(4, 16, w - 5, y1, "g"); L.realce(6, 18, w - 7, 31, "h", "i", "g"); for (let y = 21; y <= 28; y += 2) L.caja(8, y, w - 9, y, "0"); tornillos(L, 7, 19, w - 8, 30, "m"); },
  },
  mueble_bajo: { lado: ladoMadera, atras: atrasMadera },

  /* ═══ Asientos ═══ */
  silla: { solido: patasSilla(20, 24), lado: sillaLado(14, { cojin: [15, 18], trav: 24 }), atras(L, S) { S.espejo(L); const w = L.W; L.caja(0, 15, w - 1, 15, "]"); L.caja(0, 16, w - 1, 17, "["); L.caja(0, 18, w - 1, 18, ")"); L.caja(0, 19, w - 1, 19, "d"); } },
  silla_madera: { solido: patasSilla(15, 20), lado: sillaLado(9, { cojin: [10, 13], trav: 20 }), atras(L, S) { S.espejo(L); const w = L.W; L.caja(1, 10, w - 2, 10, "]"); L.caja(0, 11, w - 1, 12, "["); L.caja(0, 13, w - 1, 13, ")"); } },
  mecedora: {
    lado(L, S) { sillaLado(13, { cojin: [14, 17], trav: 23, brazo: 11 })(L, S); const w = L.W; for (let y = 1; y < 11; y++) L.pon(w - 2, y, y % 3 ? "H" : "I"); L.caja(0, 27, w - 1, 27, "d"); L.caja(0, 28, w - 1, 28, "b"); L.caja(0, 29, w - 1, 29, "a"); L.pon(0, 27, "e"); },
    solido: (u, v, z, W, H, D) => (v > 19 ? v === 23 || v >= 27 || z < 2 || z >= D - 2 : null),
    atras(L, S) { S.espejo(L); const w = L.W; for (let y = 13; y <= 17; y++) L.caja(1, y, w - 2, y, y === 13 ? "d" : y === 17 ? "b" : "c"); },
  },
  banca: {
    lado(L, S) { const w = L.W, z = Math.floor(w * 0.64); L.caja(0, 0, w - 1, S.H - 1, "h"); L.caja(z, 0, z, 10, "i"); L.caja(w - 1, 0, w - 1, 10, "g"); for (const y of [2, 7]) { L.caja(z + 1, y, w - 2, y + 2, "8"); L.caja(z + 1, y, w - 2, y, "f"); L.caja(z + 1, y + 2, w - 2, y + 2, "7"); L.pon(z + 2, y + 1, "7"); } L.caja(0, 11, w - 1, 13, "8"); L.caja(0, 11, w - 1, 11, "f"); for (let x = 4; x < w; x += 5) L.caja(x, 11, x, 13, "6"); L.caja(0, 14, w - 1, 14, "g"); L.caja(0, 15, w - 1, 17, "h"); L.caja(0, 15, w - 1, 15, "i"); L.elipse(w / 2, 17.5, 3.6, 2.4, "g", "i"); L.caja(0, 18, 0, S.H - 1, "i"); },
    atras(L, S) { S.espejo(L); },
  },
  /* ═══ Jardín y mascotas ═══ */
  casita_perro: {
    pon: { forma: "caja", hondo: 78 }, ladera: true,
    lado(L, S) { const w = L.W, m = S.deFrente(5, 20), md = S.deFrente(27, 20); tejas(L, 0, 0, w - 1, 13, ["(", ")", "[", "]"]); tablas(L, 0, 14, w - 1, 27, [md, md, m, S.deFrente(6, 15)], 4); L.caja(0, 14, w - 1, 14, md); L.caja(0, 27, w - 1, 27, md); const x = (w >> 1) - 4; L.caja(x, 16, x + 8, 23, "c"); L.caja(x, 16, x + 8, 16, "f"); L.caja(x, 16, x, 23, "e"); L.caja(x + 1, 17, x + 7, 22, "S"); L.pon(x + 1, 18, "Q"); L.pon(x + 2, 17, "Q"); L.pon(x + 5, 18, "Q"); L.pon(x + 6, 17, "Q"); L.caja(x + 1, 22, x + 7, 22, "O"); L.caja(x + 4, 17, x + 4, 22, "c"); L.caja(x + 1, 19, x + 7, 19, "c"); L.caja(x - 1, 24, x + 9, 24, "H"); L.caja(x, 25, x + 8, 25, "G"); for (let i = 0; i < 9; i += 2) { L.pon(x + i, 23, i % 4 ? "I" : "s"); } },
    derecha(L, S) { PIELES.casita_perro.lado(L, S); },
    atras(L, S) { S.espejo(L, 0, 0, L.W - 1, 13); const w = L.W, m = S.deFrente(5, 20), md = S.deFrente(27, 20); tablas(L, 3, 14, w - 4, 27, [md, md, m, S.deFrente(6, 15)], 5); L.caja(3, 14, w - 4, 14, md); L.caja(3, 27, w - 4, 27, md); L.elipse(w / 2, 20.5, 4, 4, "S", "c"); L.caja(w / 2, 17, w / 2, 23, "c"); L.caja(12, 20, 19, 20, "c"); L.pon(14, 18, "Q"); [[13, 6], [14, 6], [17, 6], [18, 6]].forEach(([x, y]) => L.pon(x, y, ")")); },
  },
  hamster: {
    pon: { forma: "caja", hondo: 60 },
    solido: (u, v, z, W, H, D) => (v < 2 ? z >= D / 2 - 2 && z < D / 2 + 2 : null),
    lado(L, S) { const w = L.W; L.caja(0, 0, w - 1, 1, "i"); L.caja(0, 2, w - 1, 16, "Q"); L.caja(0, 13, w - 1, 16, "D"); for (let x = 1; x < w - 1; x += 2) L.pon(x, 13 + (x % 3 ? 1 : 0), "E"); L.caja(2, 9, 6, 9, "J"); L.caja(6, 9, 6, 13, "I"); L.caja(w - 5, 5, w - 3, 11, "S"); L.caja(w - 5, 5, w - 3, 6, "k"); for (let x = 0; x < w; x += 3) { L.caja(x, 2, x, 16, "j"); } L.caja(w - 1, 2, w - 1, 16, "h"); L.caja(0, 2, w - 1, 2, "k"); L.caja(0, 7, w - 1, 7, "i"); L.caja(0, 17, w - 1, 17, "]"); L.caja(0, 18, w - 1, 18, "["); L.caja(0, 19, w - 1, 19, "["); L.caja(0, 20, w - 1, 20, ")"); },
    atras(L, S) { S.espejo(L); },
  },
  buzon: {
    color: "#ff86b0", pon: { forma: "caja", hondo: 56 }, solido: (u, v, z, W, H, D) => (v < 15 ? null : Math.abs(z + 0.5 - D / 2) <= 1.5),
    lado(L, S) { const w = L.W; for (let y = 0; y < 15; y++) L.caja(0, y, w - 1, y, y < 3 ? "]" : y < 9 ? "[" : ")"); L.caja(0, 1, w - 1, 1, "{"); L.caja(1, 4, 1, 13, ")"); L.caja(2, 4, 2, 12, "]"); L.caja(w - 2, 3, w - 2, 13, ")"); L.caja(0, 13, w - 1, 13, "("); L.caja(5, 6, w - 5, 9, "C"); L.pon(6, 7, "I"); L.pon(8, 7, "I"); L.caja(6, 8, 8, 8, "I"); L.caja(5, 9, w - 5, 9, "E"); L.caja(0, 15, w - 1, S.H - 1, "d"); const c = (w >> 1) - 1; L.caja(c, 15, c, S.H - 1, "e"); L.caja(c + 2, 15, c + 2, S.H - 1, "b"); },
    atras(L, S) { const w = L.W; S.silueta(L, ")", "[", 1, 0, 14); L.realce(5, 4, w - 5, 11, "[", ")", "{"); L.caja(6, 5, w - 6, 5, ")"); L.pon(w - 7, 8, "n"); L.pon(w - 7, 9, "m"); L.caja(1, 13, w - 2, 13, "("); for (let y = 15; y < S.H; y++) for (let x = 0; x < w; x++) if (L.en(x, y) !== ".") L.pon(x, y, L.en(x - 1, y) === "." ? "e" : L.en(x + 1, y) === "." ? "b" : "d"); },
  },
  farolitos: { sueltas: [{ u: [0, 7], v: [0, 11], z: [0.02, 0.4] }, { u: [12, 18], v: [0, 11], z: [0.32, 0.7] }, { u: [24, 30], v: [0, 11], z: [0.62, 1] }] },
  jardinera: {
    pon: { forma: "caja", tapa: (u, z, W, D) => (z <= 1 ? "e" : z >= D - 2 || u <= 1 || u >= W - 2 ? "d" : (u * 7 + z * 3) % 11 === 0 ? "c" : (u + z * 5) % 7 === 0 ? "a" : "b") }, encima: 10, zEncima: [0.36, 0.66],
    lado(L, S, h) { const w = L.W; L.caja(0, 10, w - 1, 16, "d"); L.caja(0, 10, w - 1, 10, "e"); L.caja(0, 13, w - 1, 13, "b"); L.caja(0, 14, w - 1, 14, "e"); L.caja(0, 16, w - 1, 16, "b"); for (const x of [0, w - 2]) { L.caja(x, 10, x + 1, 16, "c"); L.caja(x, 10, x, 16, "e"); L.pon(x + 1, 11, "h"); L.pon(x + 1, 15, "h"); } },
    atras(L, S) { const w = L.W; L.caja(1, 10, w - 2, 16, "d"); L.caja(1, 10, w - 2, 10, "e"); L.caja(1, 13, w - 2, 13, "b"); L.caja(1, 14, w - 2, 14, "e"); L.caja(1, 16, w - 2, 16, "b"); for (const x of [1, 11, 20, w - 3]) { L.caja(x, 10, x + 1, 16, "c"); L.caja(x, 10, x, 16, "e"); L.pon(x + 1, 11, "h"); L.pon(x + 1, 15, "h"); } },
  },
  mesa_picnic: {
    lado(L, S) { const w = L.W; L.caja(0, 9, w - 1, 9, "f"); L.caja(0, 10, w - 1, 11, "d"); L.caja(0, 12, w - 1, 12, "b"); for (let x = 3; x < w; x += 4) L.caja(x, 9, x, 12, "c"); L.caja(0, 13, w - 1, 16, "c"); L.caja(0, 17, w - 1, 17, "f"); L.caja(0, 18, w - 1, 18, "d"); L.caja(0, 19, w - 1, 19, "c"); L.caja(0, 20, w - 1, 20, "b"); for (const x of [3, 11, 16]) L.pon(x, 18, "c"); L.caja(0, 21, w - 1, 27, "c"); for (const x of [0, w - 2]) { L.caja(x, 21, x, 27, "d"); L.caja(x + 1, 21, x + 1, 27, "b"); L.caja(x, 27, x + 1, 27, "a"); } for (const x of [2, w - 4]) { L.caja(x, 21, x, 27, "c"); L.caja(x + 1, 21, x + 1, 27, "b"); } },
    atras(L, S) { S.espejo(L); },
  },
  arcade: {
    zv: 0.27,
    lado(L, S) {
      const w = L.W; L.caja(0, 0, w - 1, 46, "["); L.caja(0, 47, w - 1, 47, "h"); L.caja(0, 48, w - 1, 48, "0"); L.caja(0, 1, w - 1, 1, "{");
      // Su calcomanía: una franja que baja en diagonal, un corazón y unas estrellitas de ocho bits.
      for (let y = 9; y < 47; y++) for (let x = 3; x < w; x++) { const t = x + Math.floor(y * 0.42); if (t > 20 && t <= 23) L.pon(x, y, "M"); else if (t > 23 && t <= 25) L.pon(x, y, "J"); else if (t > 25) L.pon(x, y, ")"); }
      [".HH.HH.", "HJIHIIH", "HIIIIIH", ".HIIIH.", "..HIH..", "...H..."].forEach((f, j) => [...f].forEach((c, i) => c !== "." && L.pon(8 + i, 12 + j, c))); for (const [x, y] of [[6, 24], [16, 9], [5, 36]]) { L.pon(x, y, "?"); L.pon(x - 1, y, "!"); L.pon(x + 1, y, "!"); L.pon(x, y - 1, "!"); L.pon(x, y + 1, "!"); }
      L.caja(w - 1, 2, w - 1, 46, "("); L.caja(0, 2, w - 1, 2, "]"); L.caja(2, 7, w - 2, 7, ")"); for (let y = 8; y < 22; y++) { L.pon(2, y, "]"); L.pon(3, y, "]"); L.pon(4, y, "]"); L.pon(5, y, "["); } L.caja(0, 22, 0, 26, "{"); L.caja(3, 29, 3, 46, "]");
    },
    derecha(L, S) { PIELES.arcade.lado(L, S); },
    atras(L, S) { const w = L.W; S.silueta(L, ")", "[", 1); L.caja(2, 1, w - 3, 1, "{"); L.realce(4, 5, w - 5, 27, "[", ")", "{"); tornillos(L, 5, 6, w - 6, 26, "i"); rejilla(L, 7, 9, w - 8, 5, "("); L.caja(7, 21, 13, 24, "D"); L.caja(8, 22, 12, 22, "F"); L.caja(8, 23, 10, 23, "F"); L.pon(15, 22, "x"); L.realce(4, 31, w - 5, 44, "[", ")", "{"); rejilla(L, 7, 34, w - 8, 3, "("); L.caja(14, 40, 17, 42, "0"); L.pon(15, 41, "s"); cable(L, 16, 42, 48); L.caja(2, 47, w - 3, 47, "h"); },
  },
  fogata: { sueltas: [{ u: [0, 28], v: [0, 17], z: [0.1, 0.9] }] },
  cesta_mimbre: { pon: { forma: "redondo", hondo: 52 } },
  ventilador_pie: { atras(L, S) { S.espejo(L); L.elipse(9, 8.5, 4.4, 4.4, "h", "g"); L.elipse(9, 8.5, 3, 3, "[", ")"); L.caja(8, 6, 9, 6, "{"); for (let y = 8; y <= 10; y++) L.caja(8, y, 10, y, y % 2 ? "[" : "("); L.caja(8, 13, 9, 20, "h"); cable(L, 9, 38, 41); } },
  /* ═══ Lo que sólo se ve de frente y de espaldas ═══ */
  caballete: { atras(L, S) { const w = L.W, E1 = S.color("#efe2cb", S.M.TELA), E2 = S.color("#dccaa9", S.M.TELA); S.espejo(L); L.caja(5, 5, w - 4, 25, "d"); L.caja(5, 5, w - 4, 5, "e"); L.caja(5, 6, 5, 25, "e"); L.caja(w - 4, 6, w - 4, 25, "b"); L.caja(7, 7, w - 6, 23, E1); L.caja(7, 7, w - 6, 7, E2); L.caja(7, 14, w - 6, 15, "d"); L.caja(7, 14, w - 6, 14, "e"); L.caja(7, 16, w - 6, 16, E2); for (let y = 8; y < 24; y += 3) { L.pon(6, y, "h"); L.pon(w - 5, y, "h"); } L.caja(11, 0, 13, 39, "c", "dbce" + E1 + E2 + S.letra(20)); L.caja(11, 1, 11, 38, "d"); L.caja(13, 1, 13, 38, "b"); L.caja(12, 1, 12, 38, "c"); L.pon(12, 6, "n"); L.pon(12, 14, "n"); } },
  guitarra: { atras(L, S) { S.espejo(L, 0, 0, L.W - 1, 13); S.silueta(L, ")", "[", 1, 14, 26); const c = L.W >> 1; L.caja(c, 15, c, 25, ")"); L.caja(c - 1, 15, c - 1, 25, "]"); L.pon(c - 1, 14, "n"); L.pon(c, 13, "4"); L.pon(c - 1, 13, "4"); L.pon(5, 21, "{"); L.pon(5, 20, "{"); } },
};
for (const [k, p] of Object.entries(DIBUJOS)) PIELES[k] = { ...PIELES[k], ...p };
function patasCama(L, S) { const w = L.W; for (const x of [0, w - 3]) { L.caja(x, 29, x + 2, S.H - 1, "c"); L.caja(x, 29, x, S.H - 1, "d"); L.caja(x + 2, 29, x + 2, S.H - 1, "b"); L.caja(x, S.H - 1, x + 2, S.H - 1, "a"); } }
