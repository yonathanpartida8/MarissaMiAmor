/**
 * (Fase 100) MUEBLES NUEVOS, en el mismo pixel con volumen de los muebles de siempre (lienzo.js: cuadrito por
 * cuadrito, luz arriba a la izquierda y sombra abajo a la derecha), con lo que se mueve en cuadros (pixel.js:
 * px-a/px-b, px3-*, px4-*), lo que prende (px-on) y lo que hacen al tocarlos (acciones.js):
 *
 *   · Máquina de chicles: le das vuelta a la manija, cae un chicle a tu mano.
 *   · Carrito de palomitas: se prende, las palomitas brincan adentro del vidrio y te da tu bolsita.
 *   · Mecedora: te sientas y se mece contigo.
 *   · Acuario de medusas: medusas que laten y suben, burbujitas; de noche brilla. Tocándolo, brillan más.
 *   · Ventilador de pie: tres velocidades (las aspas giran más rápido) y el airecito sale.
 *   · Proyector de estrellas: prendido, el cuarto se llena de estrellitas.
 *   · Tipi: con sus foquitos; al tocarlo se prenden y te sientas en su cojín de la entrada.
 *   · Futbolito: tocarlo es jugar una partida (la pelotita vuela, ¡gol!).
 *   · Fuente de chocolate: se prende, corre el chocolate y te da una fresa con chocolate.
 *   · Lámpara de luna: cada toque cambia la fase (llena, media, creciente, apagada).
 */
import { pix } from "./pixel.js";
import { lienzo, hash } from "./lienzo.js";
import { sentado } from "./arte.js";

/** Los cuadritos de una letra pintados de otra (para «prendido»). */
const recolor = (filas, de, a) => filas.flatMap((f, y) => [...f].map((c, x) => (de.includes(c) ? [x, y, typeof a === "function" ? a(x, y, c) : a] : null)).filter(Boolean));
/** Un corazoncito de 5 × 4. */
const corazon = (L, x, y, c, luz = null) => { for (const [dx, dy] of [[1, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [2, 2], [3, 2], [2, 3]]) L.pon(x + dx, y + dy, c); if (luz) L.pon(x + 1, y + 1, luz); };

/* ═════════════ MÁQUINA DE CHICLES (18 × 34): el globo de vidrio lleno de chicles, su tapa, la placa de la moneda,
   la manija, la salida y su poste cromado. ═════════════ */
const CHICLES = ["w", "I", "!", "A", "s", "M", "U", "#"], LUZ_CHICLE = { w: "x", I: "J", "!": "?", A: "B", s: "t", M: "N", U: "V", "#": "#" };
function chicles() {
  const L = lienzo(18, 34);
  // La tapa redondita con su botoncito.
  L.caja(8, 0, 9, 0, "]"); L.caja(6, 1, 11, 1, "["); L.pon(6, 1, "]"); L.pon(11, 1, ")"); L.caja(4, 2, 13, 2, ")"); L.pon(4, 2, "["); L.caja(5, 2, 7, 2, "[");
  // El globo de vidrio (con su orilla) y los chicles adentro, en bolitas de 2 × 2 con su brillito.
  L.elipse(9, 9.6, 7.7, 7.2, "Q", "O");
  for (let y = 5; y <= 16; y++) for (let x = 2; x <= 15; x++) {
    if (((x + 0.5 - 9) / 6.5) ** 2 + ((y + 0.5 - 9.9) / 6.1) ** 2 > 1 || y < 6) continue;
    const c = CHICLES[Math.floor(hash(x >> 1, y >> 1) * CHICLES.length)];
    L.pon(x, y, x % 2 === 0 && y % 2 === 0 ? LUZ_CHICLE[c] : c);
  }
  // El brillo del vidrio (un arco arriba a la izquierda).
  for (const [x, y] of [[4, 5], [4, 6], [5, 4], [6, 3], [7, 3], [3, 7]]) L.pon(x, y, "#");
  // El collar cromado.
  L.caja(3, 16, 14, 17, "j"); L.caja(3, 17, 14, 17, "i"); L.pon(3, 16, "k"); L.pon(14, 16, "h"); L.pon(14, 17, "h");
  // El cuerpo (del color elegido), un poco más ancho abajo.
  L.caja(4, 18, 13, 18, "["); L.caja(3, 19, 14, 27, "[");
  for (let y = 18; y <= 27; y++) { L.pon(y === 18 ? 4 : 3, y, "]"); L.pon(y === 18 ? 13 : 14, y, ")"); }
  L.caja(4, 27, 13, 27, ")");
  // La placa de la moneda (con su ranura) y la manija (va en sus capas, para que gire).
  L.realce(6, 19, 11, 21, "j", "k", "h"); L.caja(8, 20, 9, 20, "g");
  L.elipse(9, 23.5, 1.6, 1.6, "i", "h");
  // La salida del chicle, con su tapita.
  L.caja(7, 25, 10, 26, "g"); L.caja(7, 25, 10, 25, "h"); L.pon(10, 26, "%");
  // El poste cromado y la base.
  for (let y = 28; y <= 31; y++) { L.pon(8, y, "k"); L.pon(9, y, "i"); }
  L.caja(5, 31, 12, 31, "]"); L.caja(4, 32, 13, 32, "["); L.caja(3, 33, 14, 33, ")"); L.pon(4, 32, "]"); L.pon(13, 32, ")");
  return L.filas();
}
const MANIJA = [
  { clase: "manija-a", p: [[6, 23, "j"], [7, 23, "k"], [11, 23, "i"], [12, 23, "h"], [5, 23, "w"], [13, 23, "v"]] },
  { clase: "manija-b", p: [[9, 21, "j"], [9, 22, "k"], [9, 25, "i"], [9, 26, "h"], [9, 20, "w"]] },
  { clase: "px-a", t: 1.7, p: [[12, 7, "#"], [6, 12, "#"]] },
  { clase: "px-b", t: 1.7, p: [[10, 10, "#"], [13, 12, "#"]] },
];

/* ═════════════ CARRITO DE PALOMITAS (26 × 40): toldo a rayas, la vitrina con su olla colgando y el montón de
   palomitas, el cuerpo con su letrero de bolsita y las ruedas con rayos. ═════════════ */
function palomitas() {
  const L = lienzo(26, 40);
  // El toldo a rayas (del color elegido y crema), con su orilla de olanes.
  L.caja(3, 0, 22, 0, "(");
  for (let y = 1; y <= 4; y++) for (let x = 1; x <= 24; x++) { const r = Math.floor((x - 1) / 3) % 2 === 0; L.pon(x, y, r ? (y === 1 ? "]" : y === 4 ? ")" : "[") : y === 1 ? "#" : y === 4 ? "D" : "C"); }
  for (let x = 1; x <= 24; x++) if ((x - 1) % 3 !== 2) L.pon(x, 5, Math.floor((x - 1) / 3) % 2 === 0 ? ")" : "D");
  // Los postes y la vitrina.
  for (let y = 6; y <= 21; y++) { L.pon(2, y, ")"); L.pon(3, y, "("); L.pon(22, y, ")"); L.pon(23, y, "("); for (let x = 4; x <= 21; x++) L.pon(x, y, x <= 6 ? "Q" : "P"); }
  for (const [x, y] of [[5, 8], [6, 7], [5, 9], [19, 17], [20, 16]]) L.pon(x, y, "#");
  // La olla que cuelga (con su tapa, su varilla y su manivela).
  L.caja(12, 6, 13, 6, "h"); L.caja(10, 7, 15, 7, "j"); L.caja(9, 8, 16, 11, "i"); L.caja(9, 8, 9, 11, "j"); L.caja(16, 8, 16, 11, "h"); L.caja(10, 11, 15, 11, "h");
  L.pon(17, 9, "h"); L.pon(18, 9, "g"); L.pon(18, 10, "w");
  // El montón de palomitas (blancas y con mantequilla).
  for (let y = 13; y <= 20; y++) { const w = Math.min(8.4, (y - 12) * 1.7); for (let x = 4; x <= 21; x++) { if (Math.abs(x + 0.5 - 13) > w) continue; const h = hash(x, y); L.pon(x, y, h < 0.22 ? "?" : h < 0.5 ? "D" : h < 0.58 ? "!" : "C"); } }
  for (let x = 4; x <= 21; x++) L.pon(x, 21, "E");
  // El cuerpo (del color elegido) con su tablero y su letrero: una bolsita de palomitas.
  L.realce(1, 22, 24, 31, "[", "]", "(");
  L.hundido(5, 23, 20, 30, ")", "(", "]");
  for (let y = 26; y <= 29; y++) for (let x = 10; x <= 15; x++) L.pon(x, y, (x - 10) % 2 ? "w" : "#");
  L.caja(9, 25, 16, 25, "C"); for (const x of [9, 11, 13, 15]) L.pon(x, 24, "C"); L.pon(10, 24, "?"); L.pon(14, 24, "?"); L.pon(12, 24, "D");
  // Las ruedas con sus rayos y la patita de en medio.
  for (const cx of [5.5, 20.5]) {
    L.elipse(cx, 35.5, 4, 4, "h", "g");
    for (let i = -3; i <= 3; i++) { L.pon(cx + i - 0.5, 35, "i"); L.pon(cx - 0.5, 35 + i, "i"); }
    L.pon(cx - 0.5, 35, "k"); L.pon(cx - 1.5, 33, "j");
  }
  for (let y = 32; y <= 38; y++) L.pon(12, y, "c"), L.pon(13, y, "b");
  L.caja(11, 39, 14, 39, "a");
  return L.filas();
}
/** Las palomitas que brincan adentro de la vitrina (tres cuadros). */
const BRINCAN = [[[8, 12], [15, 10], [18, 13]], [[10, 10], [14, 13], [7, 15]], [[12, 12], [17, 11], [9, 9]]].map((f, i) => ({ clase: `px-on px3-${i + 1}`, t: 0.6, p: f.flatMap(([x, y]) => [[x, y, "#"], [x + 1, y, "C"], [x, y + 1, "D"]]) }));

/* ═════════════ MECEDORA (18 × 30): copete curvo, husos torneados, una mantita tejida en el respaldo, el cojín del
   color elegido, brazos y sus balancines. ═════════════ */
function mecedora() {
  const L = lienzo(18, 30);
  // El copete curvo y los postes.
  L.caja(5, 0, 12, 0, "e"); L.caja(3, 1, 14, 1, "d"); L.pon(3, 1, "e"); L.caja(2, 2, 15, 2, "c"); L.caja(3, 2, 14, 2, "d");
  for (let y = 1; y <= 16; y++) { L.pon(2, y, "d"); L.pon(3, y, "c"); L.pon(14, y, "d"); L.pon(15, y, "b"); }
  L.pon(2, 1, "e");
  // Los husos (con su anillito torneado) y el travesaño.
  for (const x of [5, 7, 10, 12]) for (let y = 3; y <= 12; y++) L.pon(x, y, y === 7 ? "f" : y === 8 ? "c" : "e");
  L.caja(4, 13, 13, 13, "c"); L.caja(4, 3, 13, 3, "c");
  // La mantita tejida en el respaldo (rosa con rayitas y flecos).
  for (let y = 2; y <= 9; y++) for (let x = 9; x <= 14; x++) if (x - 9 >= (y - 2) * 0.35) L.pon(x, y, y % 3 === 0 ? "J" : (x + y) % 2 ? "I" : "H");
  for (const x of [10, 12, 14]) L.pon(x, 10, "J");
  // Los brazos.
  L.caja(0, 11, 3, 11, "e"); L.caja(0, 12, 3, 12, "c"); L.caja(14, 11, 17, 11, "d"); L.caja(14, 12, 17, 12, "b");
  for (let y = 13; y <= 17; y++) { L.pon(0, y, "d"); L.pon(17, y, "b"); }
  // El cojín (del color elegido) con sus botones, sobre el asiento de madera.
  L.caja(2, 14, 15, 14, "{"); L.caja(1, 15, 16, 16, "["); L.caja(1, 17, 16, 17, ")"); L.pon(1, 15, "]"); L.pon(16, 15, ")"); L.pon(16, 16, ")");
  L.pon(5, 15, ")"); L.pon(12, 15, ")"); L.pon(8, 16, "("); L.pon(9, 16, ")");
  L.caja(1, 18, 16, 18, "c"); L.caja(1, 19, 16, 19, "b");
  // Las patas y el travesaño de abajo.
  for (const x of [2, 14]) for (let y = 20; y <= 26; y++) { L.pon(x, y, "d"); L.pon(x + 1, y, "b"); }
  L.caja(4, 23, 13, 23, "c");
  // Los balancines (se ven las puntas curvas).
  for (const x0 of [0, 12]) { L.caja(x0 + 1, 27, x0 + 4, 27, "c"); L.caja(x0, 28, x0 + 5, 28, "b"); L.pon(x0, 27, "d"); L.pon(x0 + 5, 27, "a"); L.caja(x0 + 1, 29, x0 + 4, 29, "a"); }
  return L.filas();
}

/* ═════════════ ACUARIO DE MEDUSAS (24 × 44): el tanque de agua azul profundo con arena, coral y plantitas, su tapa
   con luz, y el mueblecito de abajo. Las medusas laten y suben (tres cuadros). ═════════════ */
function acuario() {
  const L = lienzo(24, 44);
  // La tapa con su tira de luz.
  L.caja(0, 0, 23, 0, "h"); L.caja(0, 1, 23, 1, "g"); L.caja(3, 1, 20, 1, "B");
  // El agua (más clara arriba), con su tramado entre tonos.
  for (let y = 2; y <= 28; y++) for (let x = 1; x <= 22; x++) {
    const t = (y - 2) / 26, d = (x + y) % 2;
    L.pon(x, y, t < 0.3 ? (t > 0.22 && d ? "z" : "A") : t < 0.66 ? (t > 0.58 && d ? "y" : "z") : "y");
  }
  // Rayitos de luz que bajan del foco.
  for (let y = 2; y <= 12; y++) { if (y % 2) continue; L.pon(6 + (y >> 2), y, "B"); L.pon(15 + (y >> 2), y, "A"); }
  // La arena, el coral y las plantitas.
  for (let x = 1; x <= 22; x++) { L.pon(x, 27, hash(x, 27) < 0.5 ? "D" : "E"); L.pon(x, 28, hash(x, 28) < 0.4 ? "E" : "F"); }
  for (const [x, y, c] of [[4, 24, "x"], [5, 23, "x"], [4, 25, "w"], [5, 25, "w"], [6, 24, "x"], [3, 23, "I"], [6, 22, "I"], [18, 25, "M"], [19, 24, "N"], [20, 25, "M"], [19, 26, "L"]]) L.pon(x, y, c);
  for (const x of [9, 10, 15]) for (let y = 21 + (x % 3); y <= 26; y++) L.pon(x + (y % 2), y, y % 3 ? "r" : "s");
  // El marco del vidrio.
  for (let y = 0; y <= 29; y++) { L.pon(0, y, "h"); L.pon(23, y, "g"); }
  L.caja(0, 29, 23, 29, "g"); L.pon(1, 2, "B"); for (let y = 3; y <= 8; y++) L.pon(1, y, "B");
  // El mueblecito de madera con dos puertitas.
  L.realce(0, 30, 23, 41, "d", "e", "b");
  L.hundido(2, 32, 10, 40, "c", "b", "d"); L.hundido(13, 32, 21, 40, "c", "b", "d");
  L.pon(9, 36, "n"); L.pon(14, 36, "n");
  L.caja(1, 42, 22, 42, "b"); L.caja(1, 43, 3, 43, "a"); L.caja(20, 43, 22, 43, "a");
  return L.filas();
}
/** Una medusa: su campana (latiendo: ancha o alta) y sus tentáculos que ondulan. */
function medusa(x, y, ancha, c1, c2) {
  const p = [];
  const camp = ancha ? ["..c11c..", ".c1111c.", "c111111c"] : ["...cc...", "..c11c..", ".c1111c.", ".c1111c."];
  camp.forEach((f, j) => [...f].forEach((ch, i) => { if (ch !== ".") p.push([x + i, y + j, ch === "c" ? c1 : c2]); }));
  const y0 = y + camp.length;
  for (const [dx, n] of [[2, 4], [4, 5], [5, 3]]) for (let k = 0; k < n; k++) p.push([x + dx + (ancha ? (k % 2) : -(k % 2)), y0 + k, k % 2 ? c1 : "J"]);
  p.push([x + 2, y + 1, "#"]);
  return p;
}
const MEDUSAS = [0, 1, 2].map((i) => ({
  clase: `medusa px3-${i + 1}`, t: 1.9,
  p: [...medusa(3, 5 - i, i !== 1, "I", "J"), ...medusa(13, 12 - i, i === 1, "M", "N"), ...medusa(7, 15 - (i === 2 ? 1 : 0) - i, i === 0, "x", "J")],
}));
const BURBUJAS = [
  { clase: "px-a", t: 1.2, p: [[19, 20, "B"], [18, 15, "B"], [19, 9, "B"], [5, 18, "B"]] },
  { clase: "px-b", t: 1.2, p: [[18, 18, "B"], [19, 13, "B"], [18, 6, "B"], [6, 14, "B"]] },
];

/* ═════════════ VENTILADOR DE PIE (18 × 42): la rejilla redonda, las aspas (del color elegido), el motor, el poste
   con su perilla y la base. Prendido, las aspas giran (cuatro cuadros) más rápido con cada velocidad. ═════════════ */
const AC = 9, AY = 8.5;
function aspas(ang) {
  const p = [], vistos = new Set();
  for (const a0 of [0, 120, 240]) {
    const a = ((ang + a0) * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
    for (let r = 1.4; r <= 6.2; r += 0.35) {
      const w = 1.6 * Math.sin((Math.PI * (r - 1.2)) / 5.2) + 0.5;
      for (let t = -w; t <= w; t += 0.4) {
        const x = Math.floor(AC + dx * r - dy * t), y = Math.floor(AY + dy * r + dx * t), k = x + "," + y;
        if (vistos.has(k)) continue;
        vistos.add(k);
        p.push([x, y, t < -w * 0.3 ? "]" : t > w * 0.4 ? ")" : "["]);
      }
    }
  }
  p.push([8, 8, "k"], [9, 8, "j"], [8, 9, "j"], [9, 9, "i"]);
  return p;
}
function ventilador() {
  const L = lienzo(18, 42);
  // La rejilla: el aro, un aro de en medio y sus rayos.
  L.elipse(AC, AY, 8.6, 8.6, ".", "i");
  for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++) {
    const r = Math.hypot(x + 0.5 - AC, y + 0.5 - AY);
    if (Math.abs(r - 5.2) < 0.45 || (r < 8 && r > 2 && (Math.abs(x + 0.5 - AC) < 0.5 || Math.abs(y + 0.5 - AY) < 0.5))) L.pon(x, y, "j");
  }
  // El motor (del color elegido) y el cuello.
  L.caja(6, 17, 11, 20, "["); L.pon(6, 17, "]"); L.caja(6, 18, 6, 20, "]"); L.caja(11, 17, 11, 20, ")"); L.caja(7, 20, 10, 20, ")");
  L.pon(9, 18, "W");
  L.caja(8, 21, 9, 21, "h");
  // El poste con su perilla.
  for (let y = 22; y <= 37; y++) { L.pon(8, y, "k"); L.pon(9, y, "i"); }
  L.caja(7, 26, 10, 28, "["); L.pon(7, 26, "]"); L.caja(10, 26, 10, 28, ")"); L.pon(8, 27, "#");
  // La base redonda.
  L.elipse(9, 39.6, 8.2, 2.4, "[", ")"); for (let x = 3; x <= 8; x++) L.pon(x, 38, "]"); L.caja(2, 41, 15, 41, "(");
  return L.filas();
}
const ASPAS = [
  { clase: "px-off", p: aspas(15) },
  ...[0, 30, 60, 90].map((a, i) => ({ clase: `px-on aspa px4-${i + 1}`, p: aspas(a) })),
];

/* ═════════════ PROYECTOR DE ESTRELLAS (12 × 11): la cúpula (del color elegido) con estrellitas caladas sobre su
   base de madera. Prendido, las estrellitas brillan y el cuarto se llena de estrellas. ═════════════ */
const HOYOS = [[3, 3], [7, 2], [5, 5], [8, 5], [2, 6], [6, 1], [9, 3], [4, 7], [7, 7]];
function proyector() {
  const L = lienzo(12, 11);
  for (let y = 0; y <= 7; y++) for (let x = 0; x <= 11; x++) { const r = ((x + 0.5 - 6) / 5.8) ** 2 + ((y + 0.5 - 8) / 8) ** 2; if (r <= 1) L.pon(x, y, x < 4 && y < 5 ? "]" : x > 8 ? ")" : "["); }
  for (const [x, y] of HOYOS) L.pon(x, y, "(");
  L.pon(3, 1, "{"); L.pon(2, 2, "{");
  L.caja(0, 8, 11, 8, "e"); L.caja(0, 9, 11, 9, "d"); L.caja(1, 10, 10, 10, "b"); L.pon(9, 9, "w");
  return L.filas();
}
const ESTRELLITAS = [
  { clase: "px-on", p: HOYOS.map(([x, y]) => [x, y, "W"]) },
  { clase: "px-on px-a", t: 1.1, p: HOYOS.filter((_, i) => i % 2).map(([x, y]) => [x, y, "#"]) },
  { clase: "px-on px-b", t: 1.1, p: HOYOS.filter((_, i) => !(i % 2)).map(([x, y]) => [x, y, "#"]) },
];

/* ═════════════ TIPI (34 × 46): sus palos cruzados arriba, la lona crema con su franja de zigzag y triangulitos, la
   entrada con la cortina amarrada, el cojín (del color elegido) y los foquitos por la orilla. ═════════════ */
const AX = 17, AYT = 7;
function tipi() {
  const L = lienzo(34, 46);
  const izq = (y) => AX - ((y - AYT) / (45 - AYT)) * 15, der = (y) => AX + ((y - AYT) / (45 - AYT)) * 15;
  // La lona.
  for (let y = AYT; y <= 45; y++) for (let x = Math.ceil(izq(y)); x <= Math.floor(der(y)); x++) L.pon(x, y, x > der(y) - 2 ? "E" : x > AX + 5 ? "D" : "C");
  // La franja de zigzag y los triangulitos.
  for (let y = 31; y <= 33; y++) for (let x = 0; x < 34; x++) if (L.en(x, y) !== ".") L.pon(x, y, (x + (y - 31) * 1) % 4 < 2 ? "I" : "H");
  for (let x = 0; x < 34; x++) if (L.en(x, 34) !== "." && x % 4 === 1) L.pon(x, 34, "H");
  for (let x = 0; x < 34; x++) if (L.en(x, 23) !== "." && x % 3 !== 2) L.pon(x, 23, x % 6 < 3 ? "A" : "Z");
  // La entrada (oscura por dentro, más clarita en la orilla) y la cortina amarrada a un lado.
  for (let y = 22; y <= 45; y++) { const w = ((y - 22) / 23) * 6.5; for (let x = Math.ceil(AX - w); x <= Math.floor(AX + w); x++) L.pon(x, y, Math.abs(x + 0.5 - AX) > w - 1 ? "&" : "%"); }
  for (let y = 26; y <= 42; y++) { const x = Math.floor(AX - ((y - 22) / 23) * 6.5) - 1; L.pon(x, y, "D"); L.pon(x - 1, y, y % 3 ? "C" : "E"); }
  L.pon(9, 34, "w"); L.pon(10, 34, "x"); L.pon(9, 35, "w");
  // Los palos que se cruzan arriba.
  for (const [x0, x1] of [[12, 20], [22, 14], [17, 17]]) L.linea(x0, 0, x1 + (x1 - x0) * 0.1, 9, x0 === x1 ? "d" : "c");
  L.linea(AX, AYT, 2, 45, "c"); L.linea(AX, AYT, 32, 45, "b");
  L.caja(16, 6, 18, 7, "b"); L.pon(16, 6, "c");
  // Los banderines de colores.
  for (let x = 13; x <= 21; x++) L.pon(x, 17 + (x === 17 ? 1 : 0), "F");
  [["I", 13], ["!", 16], ["A", 19]].forEach(([c, x]) => { const y = 18 + (x === 16 ? 1 : 0); L.pon(x, y, c); L.pon(x + 1, y, c); L.pon(x, y + 1, c); L.pon(x + 1, y + 1, c); L.pon(x + (x === 19 ? 1 : 0), y + 2, c); });
  // El cojín de la entrada.
  L.elipse(AX, 43.3, 5.4, 1.9, "[", ")"); L.caja(13, 42, 20, 42, "]"); L.pon(17, 43, "(");
  // Los foquitos (apagados) por la orilla.
  for (let y = 12; y <= 44; y += 4) { L.pon(Math.round(izq(y)), y, "j"); L.pon(Math.round(der(y)), y, "j"); }
  return L.filas();
}
const FOQUITOS_TIPI = (() => {
  const izq = (y) => AX - ((y - AYT) / (45 - AYT)) * 15, der = (y) => AX + ((y - AYT) / (45 - AYT)) * 15, a = [], b = [];
  const COL = ["W", "J", "B", "?"];
  let i = 0;
  for (let y = 12; y <= 44; y += 4) for (const x of [Math.round(izq(y)), Math.round(der(y))]) { const c = COL[i % COL.length]; (i % 2 ? a : b).push([x, y, c]); (i % 2 ? b : a).push([x, y, "V"]); i++; }
  return [{ clase: "px-on px-a", t: 0.9, p: a }, { clase: "px-on px-b", t: 0.9, p: b }];
})();

/* ═════════════ FUTBOLITO (42 × 28): el marcador de cuentas arriba, los jugadores de los dos equipos asomando, la
   caja (del color elegido) con su escudo, las barras con sus mangos y las patas. Jugando, la pelotita vuela. ═════════════ */
function futbolito() {
  const L = lienzo(42, 28);
  // El marcador de cuentas.
  L.caja(11, 1, 30, 1, "j"); L.pon(11, 1, "h"); L.pon(30, 1, "h");
  for (const x of [13, 15, 17]) { L.caja(x, 0, x + 1, 2, "w"); L.pon(x, 0, "x"); }
  for (const x of [24, 26, 28]) { L.caja(x, 0, x + 1, 2, "A"); L.pon(x, 0, "B"); }
  // Los jugadores que asoman (rojos y azules, alternados), con su carita y su camiseta.
  [5, 10, 14, 18, 23, 27, 31, 36].forEach((x, i) => { const rojo = i % 2 === 0, c = rojo ? "w" : "A", s = rojo ? "v" : "z"; L.caja(x, 3, x + 1, 4, "8"); L.pon(x, 3, "7"); L.pon(x + 1, 4, "7"); L.caja(x, 5, x + 1, 6, c); L.pon(x + 1, 6, s); L.pon(x, 2, "b"); L.pon(x + 1, 2, "b"); });
  // La caja: su orilla de arriba (se ve la cancha) y el costado.
  L.caja(2, 7, 39, 7, "r"); L.caja(2, 8, 39, 8, "q"); for (const x of [10, 21, 31]) L.pon(x, 7, "#");
  L.realce(2, 9, 39, 18, "[", "]", "(");
  // Las porterías en las puntas.
  L.caja(0, 10, 2, 14, ")"); L.caja(1, 11, 2, 13, "%"); L.caja(39, 10, 41, 14, ")"); L.caja(39, 11, 40, 13, "%");
  // El escudo de en medio: una pelotita en un círculo.
  L.elipse(21, 13.5, 3.2, 3.2, "C", "D"); L.caja(20, 13, 21, 14, "0"); L.pon(19, 12, "#"); L.pon(22, 15, "0");
  // Los mangos de las barras, que asoman hacia ti (con su barrita cromada y su anillo).
  [6, 11, 16, 26, 31, 36].forEach((x, i) => { const y = i % 2 ? 11 : 14; L.pon(x, y - 1, "j"); L.pon(x + 1, y - 1, "i"); L.caja(x, y, x + 1, y + 2, "0"); L.pon(x, y, "&"); L.pon(x, y + 1, "&"); L.pon(x + 1, y + 2, "%"); });
  // Las patas y su travesaño.
  for (const x of [4, 36]) for (let y = 19; y <= 26; y++) { L.pon(x, y, "h"); L.pon(x + 1, y, "g"); }
  L.caja(4, 23, 37, 23, "h"); L.caja(5, 23, 36, 23, "i");
  for (const x of [3, 35]) L.caja(x, 27, x + 3, 27, "g");
  return L.filas();
}
const PELOTITA = [[8, 4], [16, 2], [25, 3], [33, 5]].map(([x, y], i) => ({ clase: `balon px4-${i + 1}`, t: 0.8, p: [[x, y, "#"], [x + 1, y, "k"], [x, y + 1, "k"], [x + 1, y + 1, "i"]] }));

/* ═════════════ FUENTE DE CHOCOLATE (14 × 28): tres pisos cromados, el chocolate que cae en cortina (tres cuadros),
   la charola de abajo con fresitas y su base con lucecita. ═════════════ */
function fuente() {
  const L = lienzo(14, 28);
  L.caja(6, 0, 7, 0, "k"); L.caja(6, 1, 7, 2, "j"); L.pon(7, 2, "i");
  // Los pisos (platos) cromados y el chocolate en cada uno.
  for (const [y, a, b] of [[3, 4, 9], [10, 2, 11], [18, 0, 13]]) { L.caja(a, y, b, y, "k"); L.caja(a, y + 1, b, y + 1, "i"); L.pon(b, y + 1, "h"); L.caja(a + 1, y, b - 1, y, "3"); L.pon(a + 1, y, "4"); }
  // La columna de en medio.
  for (let y = 5; y <= 9; y++) L.pon(6, y, "j"), L.pon(7, y, "i");
  for (let y = 12; y <= 17; y++) L.pon(6, y, "j"), L.pon(7, y, "i");
  // La charola de abajo con su chocolate y dos fresitas en la orilla.
  L.caja(1, 19, 12, 20, "i"); L.caja(2, 19, 11, 19, "3"); L.caja(2, 21, 11, 21, "h");
  for (const x0 of [0, 12]) { L.pon(x0, 17, "w"); L.pon(x0 + 1, 17, "w"); L.pon(x0, 16, "s"); L.pon(x0 + 1, 18, "v"); L.pon(x0, 18, "3"); }
  // La base con su perilla y su lucecita.
  for (let y = 22; y <= 24; y++) L.pon(6, y, "j"), L.pon(7, y, "i");
  L.caja(2, 25, 11, 26, "j"); L.caja(2, 26, 11, 26, "h"); L.pon(2, 25, "k"); L.pon(9, 25, "w");
  L.caja(1, 27, 12, 27, "g");
  return L.filas();
}
/** La cortina de chocolate (de cada plato al de abajo), con su brillo que baja. */
const CHOCO = [0, 1, 2].map((i) => {
  const p = [];
  for (const [y0, y1, a, b] of [[5, 9, 4, 9], [12, 17, 2, 11]]) for (let y = y0; y <= y1; y++) for (const x of [a, a + 1, b - 1, b]) p.push([x, y, (y + i) % 3 === 0 ? "4" : (y + i) % 3 === 1 ? "3" : "2"]);
  return { clase: `px-on px3-${i + 1}`, t: 0.75, p };
});

/* ═════════════ LÁMPARA DE LUNA (16 × 24): la luna con sus cráteres sobre su aro de madera. Cada fase es una sombra
   encima (llena: sin sombra; media: la mitad; creciente: casi toda). ═════════════ */
function luna() {
  const L = lienzo(16, 24);
  for (let y = 0; y <= 15; y++) for (let x = 0; x <= 15; x++) {
    const dx = x + 0.5 - 8, dy = y + 0.5 - 8, r = Math.hypot(dx, dy);
    if (r > 7.6) continue;
    L.pon(x, y, r > 6.8 ? (dx > 0 ? "F" : "E") : dx + dy < -5 ? "C" : dx + dy > 6 ? "E" : "D");
  }
  for (const [cx, cy, rr] of [[5, 6, 1.6], [10, 4, 1.1], [9.5, 10, 2], [4.5, 11, 1], [12, 8, 0.9]]) for (let y = 0; y <= 15; y++) for (let x = 0; x <= 15; x++) { const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (r <= rr) L.pon(x, y, r > rr - 0.7 && x + 0.5 < cx ? "F" : "E"); }
  // El aro de madera, el tallito y la base.
  for (const [x, y] of [[2, 14], [3, 15], [4, 16], [13, 14], [12, 15], [11, 16]]) L.pon(x, y, "c");
  L.caja(5, 16, 10, 16, "d"); L.caja(5, 17, 10, 17, "b");
  for (let y = 18; y <= 20; y++) L.pon(7, y, "d"), L.pon(8, y, "b");
  L.caja(3, 21, 12, 21, "e"); L.caja(2, 22, 13, 22, "d"); L.caja(2, 23, 13, 23, "b");
  return L.filas();
}
const FILAS_LUNA = luna();
const FASES = [
  // Prendida: la luna se ilumina.
  { clase: "px-on", p: recolor(FILAS_LUNA, "CDEF", (x, y, c) => ({ C: "#", D: "?", E: "W", F: "!" })[c]) },
  // Media luna: la mitad derecha en sombra.
  { clase: "fase-2", p: recolor(FILAS_LUNA, "CDEF?W!#", (x, y) => (x >= 8 ? (x === 8 && y % 2 ? "E" : "F") : null)).filter((q) => q[2]) },
  // Creciente: sólo una uñita a la izquierda.
  { clase: "fase-3", p: recolor(FILAS_LUNA, "CDEF", (x, y) => (Math.hypot(x + 0.5 - 10.5, y + 0.5 - 7.5) < 7.2 ? "F" : null)).filter((q) => q[2]) },
];

const COLORES_BRILLANTES = ["#e8505b", "#ef8bb4", "#5a83c2", "#58b4a0", "#e9c23c", "#937ac8"];
const COLORES_SUAVES = ["#ffc6dc", "#c8b6ef", "#bfe6ff", "#bfe6d4", "#ffe2a8"];

/** Los muebles nuevos (se suman al catálogo en index.js). (Fase 101: el carrito de palomitas y el tipi ya no salen en
 *  Acomodar —«oculto»—; los que ya estaban puestos siguen funcionando.) */
export const MUEBLES100 = {
  maquina_chicles: pix({ n: "Máquina de chicles", cat: "cocina", al: "chicles", colores: COLORES_BRILLANTES, torno: true, filas: chicles(), capas: MANIJA }),
  palomitas: pix({
    n: "Carrito de palomitas", cat: "oculto", al: "palomitas", colores: ["#e8505b", "#ef8bb4", "#5a83c2", "#58b4a0"], hondo: 64, forma: "caja",
    brilla: { x: 52, y: 52, r: 130, c: "#ffe9a8", propio: "on" },
    filas: palomitas(), capas: [{ clase: "px-on", p: recolor(palomitas(), "P", (x, y) => ((x + y) % 5 ? "?" : "Q")) }, ...BRINCAN],
  }),
  mecedora: pix({ n: "Mecedora", cat: "sala", colores: COLORES_SUAVES, hondo: 64, lugares: [sentado(0, -64)], filas: mecedora() }),
  acuario_medusas: pix({
    n: "Acuario de medusas", cat: "sala", al: "medusas", hondo: 56, forma: "caja",
    brilla: { x: 48, y: 56, r: 150, c: "#9fb8ff", siempre: true },
    filas: acuario(), capas: [...MEDUSAS, ...BURBUJAS],
  }),
  ventilador_pie: pix({ n: "Ventilador de pie", cat: "sala", al: "ventilador", colores: ["#bfe6ff", "#ffc6dc", "#bfe6d4", "#ffe2a8", "#c8b6ef"], hondo: 40, filas: ventilador(), capas: ASPAS }),
  proyector_estrellas: pix({
    n: "Proyector de estrellas", cat: "recamara", al: "estrellas", colores: ["#937ac8", "#5a83c2", "#ef8bb4", "#58b4a0"], torno: true, cielo: true,
    brilla: { x: 24, y: 18, r: 120, c: "#c9b6ff", propio: "on" },
    filas: proyector(), capas: ESTRELLITAS,
  }),
  tipi: pix({
    n: "Tipi", cat: "oculto", al: "tipi", colores: COLORES_BRILLANTES, hondo: 120, torno: true,
    // (Es un cono: redondo por todos lados. Se sienta en su cojín del suelo, en la entrada; no encima de la lona.)
    lugares: [{ ...sentado(0, -16), suelo: true }],
    brilla: { x: 68, y: 120, r: 170, c: "#ffd9a0", propio: "on" },
    filas: tipi(), capas: FOQUITOS_TIPI,
  }),
  futbolito: pix({ n: "Futbolito", cat: "estudio", al: "futbolito", colores: ["#58b4a0", "#5a83c2", "#e8505b", "#e9c23c"], hondo: 76, forma: "mesa", pata: 2, filas: futbolito(), capas: PELOTITA }),
  fuente_chocolate: pix({ n: "Fuente de chocolate", cat: "cocina", al: "chocolate", torno: true, filas: fuente(), capas: CHOCO }),
  lampara_luna: pix({ n: "Lámpara de luna", cat: "recamara", al: "luna", torno: true, brilla: { x: 32, y: 32, r: 150, c: "#fff1b8", propio: "on" }, filas: FILAS_LUNA, capas: FASES }),
};
