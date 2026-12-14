/**
 * (Fase 101) POCAS COSAS, PERO ÚTILES Y CON MUCHO DETALLE. En pixel con volumen (lienzo.js), cada una más grande
 * que los muebles de antes para que sus detalles se vean (cuadrito por cuadrito, con su luz arriba a la izquierda,
 * sus sombras y sus brillitos), y cada una hace algo de verdad en la casita:
 *
 *   · Despensa: sus repisas llenas (frascos de pasta, frijoles y galletas, cereal, latas, pan, aceite, frutas, huevos,
 *     miel y canastas). Tocándola, tu monito saca algo de comer (le baja el hambre al comérselo).
 *   · Garrafón de agua: el garrafón con sus burbujas, la llave fría y la caliente, conitos de papel. Tu monito se
 *     sirve un vaso y se lo toma (le quita la sed).
 *   · Robot aspiradora: tocándolo, recorre el cuarto y se lleva el polvito (lo mismo que barrer, pero solito).
 *   · Sillón reclinable con masaje: te sientas, sube el reposapiés y vibra. Ahí se descansa (sube el sueño) y se
 *     relaja (sube la diversión).
 */
import { pix } from "./pixel.js";
import { lienzo, hash } from "./lienzo.js";
import { sentado } from "./arte.js";

/** Estampa un dibujito de filas de letras ('.' no pinta). */
const sello = (L, x, y, filas) => filas.forEach((f, j) => [...f].forEach((c, i) => { if (c !== ".") L.pon(x + i, y + j, c); }));

/* ═════════════ LA DESPENSA (36 × 58) ═════════════ */
/** Un frasco de vidrio con su tapa de madera, lo de adentro (dos tonos) y su etiqueta. */
function frasco(L, x, y, w, h, a, b, etiqueta = "C") {
  L.caja(x + 1, y, x + w - 2, y, "d"); L.caja(x, y + 1, x + w - 1, y + 1, "c"); L.pon(x, y + 1, "d"); L.pon(x + w - 1, y + 1, "b");
  for (let j = y + 2; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const orilla = i === x || i === x + w - 1 || j === y + h - 1;
    L.pon(i, j, orilla ? (i === x ? "Q" : "O") : j === y + 2 ? "Q" : hash(i, j) < 0.45 ? a : b);
  }
  // El brillo del vidrio y la etiqueta.
  for (let j = y + 3; j < y + h - 2; j++) L.pon(x + 1, j, "#");
  const ey = y + Math.floor(h / 2);
  L.caja(x + 2, ey, x + w - 2, ey + 1, etiqueta); L.pon(x + 3, ey, "F"); if (w > 5) L.pon(x + w - 3, ey + 1, "F");
}
/** Una lata con su anillo de arriba, su etiqueta (dos colores) y su sombra a la derecha. */
function lata(L, x, y, c1, c2) {
  L.caja(x, y, x + 3, y, "k"); L.pon(x + 3, y, "j");
  for (let j = y + 1; j <= y + 4; j++) { L.pon(x, j, j === y + 1 || j === y + 4 ? "j" : c1); L.pon(x + 1, j, j === y + 1 || j === y + 4 ? "j" : c1); L.pon(x + 2, j, j === y + 2 ? c2 : j === y + 1 || j === y + 4 ? "i" : c1); L.pon(x + 3, j, "h"); }
  L.pon(x + 1, y + 2, "#"); L.caja(x, y + 5, x + 3, y + 5, "h");
}
function despensa() {
  const L = lienzo(36, 58);
  // El mueble: corona con su moldura, costados y zoclo (del color elegido).
  L.caja(0, 0, 35, 0, "{"); L.caja(0, 1, 35, 1, "]"); for (let x = 1; x <= 34; x += 2) L.pon(x, 2, "["); for (let x = 0; x <= 35; x += 2) L.pon(x, 2, ")"); L.caja(0, 3, 35, 3, "(");
  for (let y = 4; y <= 51; y++) { L.pon(0, y, "]"); L.pon(1, y, "["); L.pon(2, y, ")"); L.pon(33, y, "]"); L.pon(34, y, "["); L.pon(35, y, "("); }
  L.caja(0, 52, 35, 52, "]"); L.caja(0, 53, 35, 55, "["); L.caja(0, 56, 35, 56, ")"); L.caja(0, 57, 35, 57, "("); L.caja(2, 54, 33, 54, ")");
  // Por dentro: tablas de nogal con sus juntas, una tira de luz cálida arriba y su resplandor.
  for (let y = 4; y <= 51; y++) for (let x = 3; x <= 32; x++) L.pon(x, y, (x - 3) % 6 === 5 ? "2" : y <= 6 ? "4" : hash(x, y) < 0.05 ? "2" : "3");
  for (let x = 4; x <= 31; x++) L.pon(x, 4, x % 3 ? "?" : "W");
  // Las repisas (su tapa clara, su canto y su sombrita en el fondo).
  for (const y of [17, 29, 41]) { L.caja(3, y, 32, y, "e"); L.caja(3, y + 1, 32, y + 1, "d"); L.caja(3, y + 2, 32, y + 2, "2"); L.pon(3, y + 1, "c"); }
  // ── Repisa de arriba: pasta, frijoles, el cereal y el frasco de galletas con corazón.
  frasco(L, 4, 8, 6, 9, "!", "?");
  frasco(L, 11, 10, 5, 7, "6", "5");
  sello(L, 17, 6, [
    "xxxxxx.", "w!!!!!v", "wwwwwwv", "wCCCCCv", "wC!?!Cv", "wCAAACv", "wCzAzCv", "wCCCCCv", "ww#wwwv", "wwwwwwv", "vvvvvvv",
  ]);
  frasco(L, 25, 9, 7, 8, "4", "e", "J");
  sello(L, 27, 13, ["I.I", "III", ".I."]);
  // ── Repisa de en medio: latas en pirámide, la canasta de pan y dos botellas.
  lata(L, 6, 18, "w", "#"); lata(L, 4, 23, "s", "#"); lata(L, 9, 23, "A", "?");
  sello(L, 15, 21, [
    "...eeeee...", "..e44444e..", ".e434343e..", ".4444444d..", "87878787878", "78787878787", "87878787878", ".7777777.6.",
  ].map((f) => f.slice(0, 10)));
  sello(L, 25, 18, [".c.", ".q.", ".q.", "qrr", "rtr", "rtr", "DDD", "DFD", "rrq", "rrq", "qqq"]);
  sello(L, 29, 20, [".c.", ".v.", "vwv", "vxv", "CCC", "CFC", "vwv", "vwv", "uvu"]);
  // ── Repisa de abajo: el frutero (manzanas, naranja, plátanos), los huevos y la miel.
  sello(L, 4, 33, [
    "..c.......c.", ".wwx.!!!.www", "wwxwU!99Uwwx", "wwwVUU9VUwwx", "NNNNNNNNNNNN", ".MMMMMMMMMM.", "..LLLLLLLL..", "...MMMMMM...",
  ]);
  sello(L, 17, 34, ["EEEEEEEEE", ".#C.#C.#C", "CDCCDCCDC", "DEDDEDDED", "EEEEEEEEE", "FEFEFEFEF", ".FFFFFFF."]);
  sello(L, 27, 32, ["..d..", "w#w#w", "#w#w#", "c!!!c", "!?!!9", "!!?!9", "!!!99", "99999", ".999."]);
  // ── Abajo: dos canastas de mimbre (papas y cebollas; baguettes), con su agarradera.
  for (const [x0, x1] of [[4, 17], [18, 31]]) {
    for (let y = 44; y <= 51; y++) for (let x = x0; x <= x1; x++) L.pon(x, y, y === 44 ? (x % 2 ? "8" : "7") : (x + y) % 2 ? "7" : y % 3 === 0 ? "8" : "6");
    const c = Math.floor((x0 + x1) / 2); L.caja(c - 1, 46, c + 1, 47, "2"); L.pon(c - 1, 46, "1");
    L.caja(x0, 51, x1, 51, "5");
  }
  return L.filas();
}
/** La tira de luz: titila suavecito. */
const LUZ_DESPENSA = [{ clase: "px-a", t: 2.4, p: [[8, 4, "#"], [20, 4, "#"], [29, 4, "#"]] }, { clase: "px-b", t: 2.4, p: [[14, 4, "#"], [25, 4, "#"]] }];

/* ═════════════ EL GARRAFÓN DE AGUA (20 × 46) ═════════════ */
function garrafon() {
  const L = lienzo(20, 46);
  // El garrafón (de cabeza): su fondo redondo arriba, sus costillas, el agua con su luz y su cuello.
  for (let y = 0; y <= 13; y++) for (let x = 1; x <= 18; x++) {
    const r = y < 3 ? Math.abs(x + 0.5 - 10) > 8.6 - (3 - y) * 1.7 : false;
    if (r) continue;
    const orilla = x === 1 || x === 18 || y === 0 || (y < 3 && Math.abs(x + 0.5 - 10) > 7.2 - (3 - y) * 1.7);
    L.pon(x, y, orilla ? (x > 12 ? "R" : "S") : y % 4 === 2 ? "Q" : x <= 4 ? "Q" : x >= 15 ? "S" : "P");
  }
  for (let y = 3; y <= 12; y++) { L.pon(3, y, "#"); if (y % 2) L.pon(4, y, "#"); }
  L.pon(15, 2, "#"); L.pon(14, 3, "#");
  // La calcomanía (una gotita).
  sello(L, 8, 6, [".A.", "AAA", "ABA", ".A."]);
  for (let y = 14; y <= 15; y++) for (let x = 7; x <= 12; x++) L.pon(x, y, x === 7 ? "S" : x === 12 ? "R" : "P");
  // El cuerpo (blanco): el collar, el panel con el hueco de las llaves, las dos llaves y la charolita.
  L.caja(3, 16, 16, 16, "k"); L.caja(2, 17, 17, 17, "j"); L.pon(2, 17, "k");
  for (let y = 18; y <= 43; y++) for (let x = 2; x <= 17; x++) L.pon(x, y, x === 2 ? "#" : x >= 16 ? (x === 17 ? "j" : "k") : "C");
  L.caja(4, 19, 15, 29, "&"); L.caja(4, 19, 15, 19, "%"); L.caja(5, 20, 14, 20, "0"); for (let y = 20; y <= 29; y++) { L.pon(4, y, "%"); L.pon(15, y, "i"); }
  // Las llaves: fría (azul) y caliente (roja), con su palanquita y su boquilla.
  for (const [x, a, b] of [[6, "A", "B"], [11, "w", "x"]]) { L.caja(x, 21, x + 2, 22, a); L.pon(x, 21, b); L.caja(x + 1, 23, x + 1, 24, "j"); L.pon(x + 1, 25, "h"); L.caja(x, 20, x + 2, 20, "i"); }
  // La charolita con su rejilla.
  for (let x = 5; x <= 14; x++) { L.pon(x, 28, x % 2 ? "j" : "h"); L.pon(x, 29, "i"); }
  // Los conitos de papel a un lado.
  for (let y = 19; y <= 29; y++) { L.pon(17, y, y % 2 ? "C" : "D"); L.pon(18, y, y % 2 ? "D" : "E"); }
  L.pon(17, 30, "E"); L.pon(18, 18, "k");
  // Las lucecitas (encendido y calentando) y la plaquita.
  L.pon(7, 31, "s"); L.pon(8, 31, "t"); L.pon(11, 31, "w"); L.pon(12, 31, "x");
  L.caja(6, 33, 13, 33, "E"); L.caja(7, 33, 12, 33, "F");
  // La puertita de abajo con sus rejillas, y las patitas.
  L.caja(4, 35, 15, 42, "D"); L.caja(4, 35, 15, 35, "E"); L.caja(15, 35, 15, 42, "E");
  for (const y of [37, 39, 41]) L.caja(6, y, 13, y, "F");
  L.pon(13, 38, "i");
  L.caja(3, 44, 4, 45, "g"); L.caja(15, 44, 16, 45, "g"); L.caja(2, 44, 17, 44, "h");
  return L.filas();
}
/** Burbujas que suben en el garrafón (tres cuadros) y el chorrito mientras te sirves. */
const BURBUJAS_GARRAFON = [[[6, 11], [12, 9], [9, 4]], [[6, 8], [13, 6], [9, 12]], [[7, 5], [12, 12], [10, 8]]].map((f, i) => ({ clase: `px3-${i + 1}`, t: 1.6, p: f.flatMap(([x, y]) => [[x, y, "Q"], [x + 1, y, "#"]]) }));
const CHORRITO = [{ clase: "chorro px-a", t: 0.3, p: [[7, 26, "B"], [7, 27, "S"], [12, 26, "B"]] }, { clase: "chorro px-b", t: 0.3, p: [[7, 26, "S"], [7, 27, "B"], [12, 27, "B"]] }];

/* ═════════════ EL ROBOT ASPIRADORA (22 × 9) ═════════════ */
function robot() {
  const L = lienzo(22, 9);
  // La tapa (un disco visto un poquito desde arriba), oscura y brillosa, con su franja del color elegido.
  for (let y = 0; y <= 4; y++) for (let x = 0; x <= 21; x++) {
    const r = ((x + 0.5 - 11) / 11) ** 2 + ((y + 0.5 - 4.5) / 4.5) ** 2;
    if (r > 1) continue;
    L.pon(x, y, r > 0.82 ? "[" : r > 0.7 ? ")" : x < 9 && y < 3 ? "&" : "%");
  }
  for (const [x, y] of [[5, 1], [6, 1], [7, 1], [4, 2], [8, 0], [9, 0]]) L.pon(x, y, "i");
  // El botón de en medio con su aro de luz.
  L.caja(10, 1, 12, 2, "g"); L.pon(10, 1, "h"); L.pon(11, 2, "B"); L.pon(12, 1, "A");
  // El costado: la defensa (con su sensor negro al frente), sus rendijas y las ruedas.
  L.caja(0, 5, 21, 6, "h"); L.caja(0, 5, 21, 5, "j"); L.pon(0, 5, "i"); L.pon(21, 5, "g"); L.pon(21, 6, "g");
  L.caja(8, 5, 13, 6, "0"); L.pon(9, 5, "&"); L.caja(1, 6, 2, 6, "i");
  L.caja(1, 7, 20, 7, "g"); L.caja(3, 8, 5, 8, "0"); L.caja(16, 8, 18, 8, "0");
  return L.filas();
}
/** Los cepillos de las esquinas giran (dos cuadros) y la luz se pone verde mientras limpia. */
const ROBOT_VIVO = [
  { clase: "cepillo px-a", t: 0.2, p: [[0, 8, "j"], [2, 8, "j"], [19, 8, "j"], [21, 8, "j"]] },
  { clase: "cepillo px-b", t: 0.2, p: [[1, 8, "k"], [20, 8, "k"]] },
  { clase: "luz-limpia", p: [[11, 2, "s"], [12, 1, "t"], [10, 2, "r"]] },
];

/* ═════════════ EL SILLÓN RECLINABLE CON MASAJE (32 × 36) ═════════════ */
function reclinable() {
  const L = lienzo(32, 36);
  // El respaldo: tres rollos acolchonados (cada uno con su luz arriba, su pliegue abajo y sus puntadas).
  for (let y = 0; y <= 20; y++) for (let x = 5; x <= 26; x++) {
    if (y === 0 && (x < 8 || x > 23)) continue;
    if (y === 1 && (x < 6 || x > 25)) continue;
    const k = y % 7;
    L.pon(x, y, k === 0 ? "]" : k === 1 ? "{" : k === 5 ? ")" : k === 6 ? "(" : x === 5 ? "]" : x === 26 ? ")" : "[");
  }
  for (const y of [3, 10, 17]) for (let x = 8; x <= 23; x += 3) L.pon(x, y, "(");
  // Los brazos: acolchonados y redondos, con su cara de enfrente y su pliegue.
  for (const [x0, luz] of [[0, true], [25, false]]) {
    for (let y = 12; y <= 28; y++) for (let x = x0; x <= x0 + 6; x++) {
      if (y === 12 && (x === x0 || x === x0 + 6)) continue;
      const borde = x === x0 ? (luz ? "]" : "[") : x === x0 + 6 ? (luz ? "[" : "(") : null;
      L.pon(x, y, y === 12 ? "{" : y === 13 ? "]" : y >= 22 ? (y === 22 ? ")" : x === x0 + 3 ? "]" : "[") : borde || "[");
    }
    L.caja(x0 + 1, 22, x0 + 5, 22, ")"); for (let y = 23; y <= 27; y++) L.pon(x0 + 3, y, ")");
  }
  // El control remoto en el brazo derecho (con sus botoncitos de colores y su cable).
  sello(L, 26, 10, ["%%%%", "%ws%", "%A!%", "&&&&"]); L.pon(30, 14, "&"); L.pon(31, 15, "&");
  // El asiento.
  L.caja(7, 19, 24, 19, "{"); L.caja(6, 20, 25, 23, "["); L.caja(6, 24, 25, 24, ")"); L.pon(6, 20, "]"); L.pon(25, 21, ")");
  for (let x = 9; x <= 22; x += 4) L.pon(x, 21, "(");
  // El faldón y las patitas de madera.
  L.caja(1, 29, 30, 31, "("); L.caja(1, 29, 30, 29, ")"); for (let x = 2; x <= 29; x += 3) L.pon(x, 30, "%");
  L.caja(2, 32, 29, 32, "%");
  for (const x of [3, 27]) { L.caja(x, 33, x + 1, 35, "c"); L.pon(x + 1, 33, "b"); L.pon(x, 35, "a"); L.pon(x + 1, 35, "a"); }
  return L.filas();
}
/** El reposapiés (sólo con alguien sentado) y las ondas del masaje. */
const RECLINABLE_VIVO = [
  { clase: "reposapies", r: [[7, 25, 18, 1, "{"], [6, 26, 20, 3, "["], [6, 29, 20, 1, ")"], [7, 30, 2, 2, "%"], [23, 30, 2, 2, "%"]] },
  { clase: "masaje px-a", t: 0.5, p: [[3, 6, "J"], [2, 7, "J"], [3, 8, "J"], [28, 6, "J"], [29, 7, "J"], [28, 8, "J"]] },
  { clase: "masaje px-b", t: 0.5, p: [[2, 5, "I"], [1, 7, "I"], [2, 9, "I"], [29, 5, "I"], [30, 7, "I"], [29, 9, "I"]] },
];

/** Las cosas nuevas (se suman al catálogo en index.js). */
export const MUEBLES101 = {
  despensa: pix({
    n: "Despensa", cat: "cocina", al: "despensa", colores: ["#f3e5c8", "#bfe6d4", "#c8b6ef", "#ffc6dc", "#dcaa74"], hondo: 56, forma: "caja",
    filas: despensa(), capas: LUZ_DESPENSA,
  }),
  garrafon: pix({ n: "Garrafón de agua", cat: "cocina", al: "garrafon", hondo: 52, forma: "caja", filas: garrafon(), capas: [...BURBUJAS_GARRAFON, ...CHORRITO] }),
  robot_aspiradora: pix({
    n: "Robot aspiradora", cat: "limpieza", al: "robot", colores: ["#5a83c2", "#ef8bb4", "#58b4a0", "#e9c23c", "#937ac8"], hondo: 76, torno: true, y: 600,
    filas: robot(), capas: ROBOT_VIVO,
  }),
  sillon_masaje: pix({
    n: "Sillón reclinable con masaje", cat: "sala", colores: ["#a0634a", "#5a83c2", "#937ac8", "#ef8bb4", "#58b4a0", "#4e4a5c"], hondo: 88,
    lugares: [sentado(0, -64)], descansa: true, filas: reclinable(), capas: RECLINABLE_VIVO,
  }),
};
