/**
 * DE LADO Y DE ESPALDAS, A MANO (Fase 124): lo que no es ni caja ni redondo (un gnomo, una bici, una guitarra, una
 * hamaca) trae su dibujo completo de cada lado, cuadrito por cuadrito. 90 = su lado izquierdo (su frente queda a la
 * derecha), 180 = su espalda, 270 = su lado derecho (si falta, es el izquierdo al revés).
 */
import { lienzo } from "./lienzo.js";
import { cubeta, mechas, tubo, rueda, FLOR } from "./patio124.js";
import { sombrilla } from "./cositas124.js";
import { parrilla, farol } from "./vivos124.js";

const con = (w, h, f) => { let r = null; return () => (r ||= (() => { const L = lienzo(w, h); f(L); return L.filas(); })()); };
/** Un poste de madera con su luz, su veta y su sombra. */
const poste = (L, x0, x1, y0, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.pon(x, y, x === x0 ? "e" : x === x1 ? "b" : (y * 7 + x * 3) % 11 === 0 ? "c" : "d"); };
/** Una llanta vista de canto: angosta, con sus dibujos de goma. */
const canto = (L, cx, y0, y1, w = 1) => { for (let y = y0; y <= y1; y++) { const o = y === y0 || y === y1 ? w - 1 : w; for (let x = cx - o; x <= cx + o; x++) L.pon(x, y, x === cx - o ? "&" : (y + x) % 2 ? "0" : "%"); } };

/* ── El osito de peluche ── */
const osoAtras = (L) => {
  const o = (cx, cy, rx, ry) => { L.elipse(cx, cy, rx, ry, "[", ")"); for (let y = Math.floor(cy - ry); y < cy; y++) for (let x = Math.floor(cx - rx); x < cx - rx * 0.2; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 0.66) L.pon(x, y, (x + y) % 2 ? "]" : "[", "["); };
  o(6, 6, 3.6, 3.6); o(22, 6, 3.6, 3.6); o(14, 24, 10.4, 7.4); o(14, 11.5, 8.4, 8); o(5, 28, 3.6, 3.2); o(23, 28, 3.6, 3.2); o(5.4, 21, 2.6, 4.2); o(22.6, 21, 2.6, 4.2);
  for (let y = 5; y < 29; y++) L.pon(14, y, y % 3 ? ")" : "(");                                   // la costura de la espalda
  L.elipse(14, 26, 2.8, 2.6, "]", ")"); L.pon(13, 25, "{"); L.pon(14, 25, "{");                    // su colita
  L.caja(7, 18, 20, 18, "H"); L.caja(7, 17, 20, 17, "I"); L.caja(12, 16, 13, 19, "I"); L.caja(15, 16, 16, 19, "I"); L.pon(14, 17, "J"); L.pon(14, 18, "H"); L.pon(12, 16, "J"); L.pon(16, 19, "H");   // el moño del listón
  L.caja(18, 29, 19, 30, "D"); L.pon(18, 30, "I");
};
const osoLado = (L) => {
  const o = (cx, cy, rx, ry) => { L.elipse(cx, cy, rx, ry, "[", ")"); for (let y = Math.floor(cy - ry); y < cy; y++) for (let x = Math.floor(cx - rx); x < cx - rx * 0.1; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 < 0.62) L.pon(x, y, (x + y) % 2 ? "]" : "[", "["); };
  o(3, 27, 2.2, 2.2); o(9, 23.5, 7.4, 7.6); o(15.6, 28.4, 5, 3); o(10, 11.5, 7.4, 8); L.elipse(17, 14, 3.4, 2.8, "]", ")"); L.caja(19, 12, 20, 13, "a"); L.pon(19, 12, "&"); L.pon(18, 15, "("); L.pon(17, 15, "(");
  o(8.5, 5, 3.2, 3.4); L.elipse(8.5, 5.4, 1.6, 1.8, "]"); L.caja(14, 9, 14, 10, "0"); L.pon(14, 9, "#"); L.pon(13, 13, "J"); L.pon(14, 13, "I"); L.pon(13, 14, "I");
  L.caja(5, 18, 14, 18, "H"); L.caja(5, 17, 14, 17, "I"); o(11.5, 22, 3, 4); L.elipse(18.6, 28.4, 1.8, 2.4, "]", ")"); L.pon(18, 28, "H");
};

/* ── La bici vista de atrás y de enfrente ── */
const biciAtras = (L) => {
  canto(L, 7, 9, 23); L.caja(5, 9, 5, 12, "{"); L.caja(9, 9, 9, 12, ")"); L.caja(5, 8, 9, 8, "["); L.caja(6, 9, 8, 10, "%"); L.caja(6, 11, 8, 12, "w"); L.pon(6, 11, "x");
  L.caja(7, 5, 7, 8, "i"); L.caja(4, 3, 10, 4, "b"); L.caja(4, 3, 9, 3, "c"); L.caja(5, 5, 9, 5, "a"); L.pon(5, 3, "d");
  L.caja(1, 1, 13, 1, "i"); L.caja(5, 1, 9, 1, "h"); L.caja(0, 1, 1, 2, "0"); L.caja(13, 1, 14, 2, "0"); L.pon(3, 2, "h"); L.pon(11, 2, "h");
  L.caja(4, 17, 4, 17, "h"); L.caja(2, 17, 3, 17, "0"); L.caja(10, 18, 10, 18, "h"); L.caja(11, 18, 12, 18, "0"); L.caja(5, 13, 5, 16, "["); L.caja(9, 13, 9, 16, ")"); L.pon(4, 16, "j"); L.pon(10, 16, "j");
};
const biciFrente = (L) => {
  canto(L, 7, 10, 23); L.caja(5, 10, 5, 16, "["); L.caja(9, 10, 9, 16, ")"); L.pon(4, 16, "j"); L.pon(10, 16, "j");
  L.caja(1, 1, 13, 1, "i"); L.caja(0, 1, 1, 2, "0"); L.caja(13, 1, 14, 2, "0"); L.caja(6, 1, 8, 2, "h");
  // La canastita de mimbre con sus flores, y el farito.
  for (let y = 4; y <= 9; y++) for (let x = 2 + (y > 8 ? 1 : 0); x <= 12 - (y > 8 ? 1 : 0); x++) L.pon(x, y, y === 4 ? "f" : (x + y) % 2 ? "e" : "c"); L.caja(3, 9, 11, 9, "b");
  L.caja(3, 3, 11, 3, "r"); L.pon(5, 3, "s"); L.pon(9, 3, "q"); for (const [x, y, c] of [[3, 2, "x"], [5, 1, "?"], [7, 2, "J"], [9, 1, "w"], [11, 2, "I"]]) { L.pon(x, y, c); L.pon(x - 1, y, c); L.pon(x, y - 1, c); }
  L.caja(6, 10, 8, 11, "W"); L.pon(7, 10, "#"); L.pon(8, 11, "V");
};

/* ── La carretilla: por la llanta y por los mangos ── */
const plantitas = (L, w) => { for (let x = 1; x < w - 1; x++) L.caja(x, 5 - (x % 3 === 0 ? 1 : 0), x, 8, x % 2 ? "r" : x % 3 ? "s" : "q"); FLOR(L, 3, 4, "!", "U"); FLOR(L, 7, 2, "N"); FLOR(L, 11, 4, "x"); FLOR(L, 14, 3, "#"); L.pon(5, 5, "J"); L.pon(9, 5, "?"); };
const cajaCarretilla = (L, w) => { for (let y = 8; y <= 14; y++) { const a = Math.floor((y - 8) * 0.34); for (let x = a; x < w - a; x++) { const t = (x - a) / (w - 2 * a - 1); L.pon(x, y, t < 0.08 ? "]" : t < 0.7 ? "[" : t < 0.93 ? ")" : "("); } } L.caja(0, 8, w - 1, 8, "{"); L.caja(0, 9, w - 1, 9, ")"); L.caja(3, 10, 8, 10, "]"); };
const carretillaNariz = (L) => {
  plantitas(L, 17); L.caja(3, 14, 3, 20, "i"); L.caja(13, 14, 13, 20, "h"); L.caja(2, 20, 4, 20, "g"); L.caja(12, 20, 14, 20, "g"); cajaCarretilla(L, 17);
  L.caja(5, 13, 5, 18, "d"); L.caja(11, 13, 11, 18, "b"); canto(L, 8, 13, 20); L.caja(6, 17, 6, 17, "j"); L.caja(10, 17, 10, 17, "j"); L.pon(4, 12, "("); L.pon(12, 12, "(");
};
const carretillaMangos = (L) => {
  plantitas(L, 17); canto(L, 8, 14, 20); cajaCarretilla(L, 17);
  for (const x of [2, 13]) { L.caja(x, 9, x, 16, "e"); L.caja(x + 1, 9, x + 1, 16, "c"); L.caja(x, 14, x + 1, 17, "%"); L.pon(x, 14, "h"); L.caja(x, 18, x + 1, 20, "h"); L.pon(x, 18, "i"); L.pon(x, 20, "g"); L.pon(x + 1, 20, "g"); }
  L.pon(8, 11, "("); L.pon(8, 13, "(");
};

/* ── La aspiradora ── */
const aspAtras = (L) => {
  tubo(L, [[6, 16], [4, 14], [3, 11], [3, 8], [3, 5]]); for (let y = 6; y < 15; y += 2) L.pon(3, y, "N"); L.realce(0, 1, 6, 4, "M", "N", "L"); L.caja(1, 5, 5, 5, "K");
  L.caja(10, 10, 16, 10, "h"); L.caja(9, 11, 9, 12, "h"); L.caja(17, 11, 17, 12, "h"); L.caja(10, 10, 13, 10, "i");
  for (let y = 12; y <= 22; y++) { const w = Math.round(8.2 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs((y - 17) / 5.6), 2.8)))); for (let x = 13 - w; x <= 13 + w; x++) L.pon(x, y, y < 14 ? "]" : y > 20 || x > 18 ? ")" : "["); }
  L.caja(8, 13, 13, 13, "{"); L.caja(5, 19, 21, 19, "(", "[)]"); L.caja(5, 20, 21, 20, "%", "[)("); L.caja(7, 14, 8, 17, "K", "[)]"); L.pon(7, 15, "N");
  for (let y = 15; y <= 18; y += 1) for (let x = 12; x <= 17; x++) L.pon(x, y, y % 2 ? "(" : ")"); L.pon(19, 17, "%"); L.linea(20, 17, 21, 22, "%"); L.linea(21, 22, 18, 25, "%");
  rueda(L, 8.5, 23, 2.6); rueda(L, 18.5, 23, 2.6);
};
const aspLado = (frente) => (L) => {
  if (!frente) { tubo(L, [[7, 12], [7, 8], [7, 4]]); for (let y = 5; y < 12; y += 2) L.pon(7, y, "N"); L.realce(5, 0, 10, 3, "M", "N", "L"); L.caja(6, 4, 9, 4, "K"); }
  for (let y = 11; y <= 22; y++) { const w = Math.round(6.4 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs((y - 17) / 6), 2.6)))); for (let x = 7 - w; x <= 7 + w; x++) L.pon(x, y, y < 13 ? "]" : y > 20 || x > 11 ? ")" : "["); }
  L.caja(4, 12, 7, 12, "{"); L.pon(2, 14, "{"); L.pon(2, 15, "{"); L.caja(1, 19, 13, 19, "(", "[)]"); L.caja(1, 20, 13, 20, "%", "[)("); L.caja(6, 9, 9, 10, "h"); L.caja(6, 9, 8, 9, "i");
  if (frente) { tubo(L, [[7, 15], [10, 12], [12, 8], [12, 4]]); L.realce(10, 0, 15, 3, "M", "N", "L"); L.elipse(7.5, 16.5, 2.8, 2.6, "L", "K"); L.elipse(7.5, 16.5, 1.4, 1.3, "K"); L.pon(6, 15, "N"); } else { for (let y = 15; y <= 18; y++) L.caja(5, y, 10, y, y % 2 ? "(" : ")"); }
  L.caja(0, 20, 2, 25, "0"); L.caja(0, 21, 0, 24, "&"); L.caja(13, 20, 15, 25, "0"); L.caja(13, 21, 13, 24, "&"); L.pon(1, 25, "%"); L.pon(14, 25, "%");
};

/* ── La guitarra de canto y por atrás ── */
const guitarraLado = (L) => {
  L.caja(4, 0, 5, 2, "n"); L.pon(4, 0, "o"); L.caja(3, 0, 3, 0, "k"); L.caja(3, 2, 3, 2, "k"); for (let y = 3; y <= 14; y++) { L.pon(4, y, "2"); L.pon(5, y, "3"); if (y % 3 === 0) L.pon(5, y, "k"); }
  for (let y = 14; y <= 27; y++) { const a = y < 16 ? 3 : y < 19 ? 2 : y < 21 ? 3 : 1, b = 6; for (let x = a; x <= b; x++) L.pon(x, y, x === a ? "]" : x === b ? "f" : x === b - 1 ? "e" : "["); } L.caja(2, 27, 6, 27, ")"); L.caja(7, 16, 7, 26, "k"); L.pon(7, 25, "0"); L.pon(7, 24, "2");
  L.linea(3, 25, 1, 32, "h"); L.linea(6, 26, 9, 32, "i"); L.caja(1, 32, 2, 32, "g"); L.caja(8, 32, 9, 32, "g"); L.linea(3, 29, 7, 29, "h");
};
/* ── El caballete de lado: el lienzo inclinado, su repisa con pinceles y la pata de atrás ── */
const caballeteLado = (L) => {
  L.linea(8, 2, 1, 39, "c"); L.linea(9, 2, 2, 39, "b"); L.pon(1, 39, "a"); L.pon(2, 39, "a");
  L.linea(8, 1, 13, 39, "e"); L.linea(9, 1, 14, 39, "d"); L.linea(10, 2, 15, 39, "b"); L.caja(13, 39, 15, 39, "a");
  for (let y = 5; y <= 25; y++) { const x = 10 + Math.round((y - 5) * 0.13); L.pon(x, y, "D"); L.pon(x + 1, y, y % 3 ? "C" : "k"); L.pon(x + 2, y, "#"); }
  L.caja(9, 26, 17, 26, "e"); L.caja(9, 27, 17, 27, "b"); L.pon(17, 25, "e"); L.pon(15, 24, "w"); L.pon(15, 25, "j"); L.pon(16, 23, "I"); L.pon(16, 24, "d"); L.pon(16, 25, "d"); L.linea(4, 28, 12, 28, "h"); L.pon(8, 28, "n");
};
/* ── La lámpara de arco, con su pantalla hacia ti ── */
const arcoLado = (cerca) => (L) => {
  L.caja(8, 4, 8, 52, "3"); L.caja(9, 4, 9, 52, "2"); for (let y = 6; y < 52; y += 9) L.pon(8, y, "4"); L.caja(7, 3, 10, 4, "3"); L.caja(8, 2, 9, 2, "4");
  L.elipse(9, 53, 6.4, 2.4, "3", "2"); L.caja(5, 52, 10, 52, "4");
  const y0 = cerca ? 11 : 8; L.caja(8, 4, 9, y0, "4"); L.caja(7, y0 - 1, 10, y0 - 1, "n");
  for (let y = 0; y < 6; y++) { const w = [2, 3, 5, 6, 7, 7][y]; for (let x = 9 - w; x < 9 + w; x++) L.pon(x, y0 + y, x < 9 - w * 0.4 ? "?" : x > 8 + w * 0.5 ? "9" : "!"); } L.caja(2, y0 + 5, 15, y0 + 5, "o"); L.caja(6, y0 + 6, 11, y0 + 6, "W"); L.caja(7, y0 + 7, 10, y0 + 7, "?");
};
/* ── La hamaca de punta: el poste, sus cuerdas y la tela que cuelga ── */
const hamacaLado = (L) => {
  poste(L, 9, 11, 0, 33); L.caja(9, 0, 11, 0, "f"); L.caja(9, 5, 11, 7, "E"); L.caja(9, 5, 11, 5, "D"); L.caja(9, 7, 11, 7, "F");
  for (const [a, b] of [[10, 3], [10, 6], [10, 14], [10, 17]]) L.linea(a, 7, b, 16, "E");
  for (let x = 2; x <= 18; x++) { const t = Math.abs(x - 10) / 8, y = 15 + Math.round((1 - t * t) * 7); L.caja(x, y - 2, x, y - 2, "{"); L.caja(x, y - 1, x, y + 1, x % 4 === 0 ? "#" : "["); L.pon(x, y + 2, ")"); if (x % 2 === 0) { L.pon(x, y + 3, "J"); L.pon(x, y + 4, "#"); } }
  L.caja(9, 26, 11, 33, "d"); L.caja(9, 26, 9, 33, "e"); L.caja(11, 26, 11, 33, "b"); L.caja(8, 33, 12, 33, "a");
};
/* ── Las lucecitas de punta: el poste con el cable que baja y sus foquitos ── */
const lucesLado = (L) => { poste(L, 5, 7, 2, 49); L.caja(5, 2, 7, 2, "f"); L.caja(5, 1, 7, 1, "e"); L.caja(4, 5, 8, 5, "h"); L.pon(6, 5, "j"); L.linea(6, 6, 6, 12, "h"); for (const [x, y, c] of [[3, 7, "V"], [9, 9, "I"], [4, 12, "B"], [8, 14, "s"]]) { L.linea(6, y - 2, x, y - 1, "h"); L.caja(x, y, x, y, "h"); L.caja(x - 1, y + 1, x + 1, y + 2, c); L.pon(x - 1, y + 1, "#"); L.pon(x, y + 3, c); } L.caja(4, 49, 8, 49, "a"); };
/* ── La escalera de cobijas, recargada, vista de canto ── */
const escaleraLado = (L) => {
  L.linea(9, 0, 4, 23, "e"); L.linea(10, 0, 5, 23, "c"); L.linea(11, 1, 6, 23, "b"); L.caja(4, 23, 6, 23, "a");
  for (const [y, x, h, c] of [[4, 6, 6, ["{", "]", "[", ")"]], [12, 4, 8, ["J", "I", "H", "G"]]]) { L.caja(x, y, x + 7, y, c[0]); L.caja(x - 1, y + 1, x + 1, y + h, c[1]); L.caja(x + 1, y + 1, x + 1, y + h, c[2]); L.caja(x + 6, y + 1, x + 8, y + h - 2, c[2]); L.caja(x + 8, y + 1, x + 8, y + h - 2, c[3]); for (let k = x - 1; k <= x + 1; k += 2) L.pon(k, y + h + 1, c[3]); for (let k = x + 6; k <= x + 8; k += 2) L.pon(k, y + h - 1, c[3]); L.caja(x - 1, y + 3, x + 1, y + 3, c[0]); L.caja(x + 6, y + 3, x + 8, y + 3, c[1]); }
};
/* ── El biombo de canto: sus tres hojas en zigzag ── */
const biomboLado = (L) => {
  for (let k = 0; k < 3; k++) {
    const x0 = k * 5, a = k % 2 ? 1 : 0;
    for (let i = 0; i < 6; i++) { const x = x0 + i, y0 = 2 + (a ? 5 - i : i) * 0.4, y1 = 38 - (a ? i : 5 - i) * 0.4, m = i === 0 || i === 5; for (let y = Math.round(y0); y <= Math.round(y1); y++) L.pon(x, y, m ? (i ? "b" : "e") : y < y0 + 1 ? "e" : y > y1 - 1 ? "c" : a ? "I" : "J"); if (!m) for (let y = Math.round(y0) + 4; y < y1 - 4; y += 8) { if (i === 2) { L.caja(x, y, x, y + 5, "r"); L.pon(x, y, "H"); } if (i === 3) { L.pon(x, y + 1, "H"); L.pon(x, y + 3, "s"); } } }
    L.pon(x0 + (a ? 5 : 0), 39, "a");
  }
};
/* ── El ventilador de lado: la jaula de canto, su motor atrás ── */
const ventiladorLado = (L) => {
  L.caja(7, 18, 8, 38, "j"); L.caja(8, 18, 8, 38, "h"); L.caja(6, 26, 9, 28, "["); L.caja(6, 26, 9, 26, "{"); L.caja(9, 27, 9, 28, ")"); L.pon(10, 27, "0");
  L.caja(2, 6, 7, 11, "["); L.caja(2, 6, 7, 6, "{"); L.caja(2, 11, 7, 11, ")"); L.caja(1, 7, 1, 10, "]"); for (let y = 8; y <= 10; y++) L.pon(3, y, "("); for (let y = 8; y <= 10; y++) L.pon(5, y, "("); L.caja(6, 12, 9, 18, "["); L.caja(9, 12, 9, 18, ")"); L.caja(5, 17, 10, 20, "["); L.caja(5, 17, 10, 17, "{"); L.caja(5, 20, 10, 20, ")");
  for (let y = 0; y <= 16; y++) { const w = 3.4 * Math.sqrt(Math.max(0, 1 - ((y - 8) / 8.6) ** 2)), a = Math.round(10 - w), b = Math.round(10 + w); L.caja(a, y, b, y, y % 2 ? "h" : "g"); L.pon(a, y, "i"); L.pon(b, y, "j"); L.pon(10, y, "k"); }
  L.caja(13, 7, 14, 9, "]"); L.pon(14, 9, ")");
  L.elipse(8, 39.5, 6.6, 2.6, "[", ")"); L.caja(4, 38, 9, 38, "]");
};

export const DIBUJOS = {
  // La sombrilla, la parrilla y el farol son redondos: de cada lado, su mismo dibujo.
  parrilla: { pon: { ya34: true, hondo: 84 }, dibujos: { 180: parrilla, 90: parrilla, 270: parrilla } },
  farol: { pon: { ya34: true, hondo: 48 }, dibujos: { 180: farol, 90: farol, 270: farol } },
  sombrilla: { pon: { ya34: true, hondo: 128 }, dibujos: { 180: sombrilla, 90: sombrilla, 270: sombrilla } },
  gnomo: { pal: { 1: "#ffd9c2", 2: "#e9b098", 3: "#ff9f96" }, dibujos: {
    180: () => ["......[......", "......[].....", ".....[[].....", ".....)[{]....", "....)[[{]....", "....)[[[{]...", "...))[[[[]...", "...)[[[[[{]..", "...(((((((]..", "...DDDDDDD...", "..DD#D#DDDD..", "..qrrDDDrrs..", ".qqrrrqrrrsr.", ".qqrrrqrrrrr.", ".q3rrrqrrr3r.", ".bbbbbbbbbbb.", ".qqrrrqrrrrr.", "..baa...baa..", ".aaaa...aaaa."],
    90: () => [".............", "...].........", "...][).......", "...][[)......", "....][[).....", "....]{[[)....", "...]{[[[[)...", "...][[[[[))..", "..)((((((((..", "...DD110113..", "...D#111 1#..".replace(" ", "3"), "...rD#1####..", "..rsrD#####..", "..rsrrD####..", "..rsr3DD##...", "..qbbbbbbnb..", "..qrrrrrrq...", "...aabbbb....", "...aaaaaaa..."],
  } },
  osito_gigante: { pon: { ya34: true, hondo: 84 }, dibujos: { 180: con(28, 32, osoAtras), 90: con(22, 32, osoLado) } },
  trapeador: { dibujos: {
    180: con(24, 32, (L) => { for (let y = 0; y <= 22; y++) { const x = 2 + Math.floor(y / 9); L.pon(x - 1, y, "e"); L.pon(x, y, "c"); } L.caja(1, 0, 2, 1, "["); mechas(L, 0, 8, 25, 31); L.caja(2, 22, 6, 22, "]"); L.caja(1, 23, 7, 23, "["); L.caja(1, 24, 7, 24, ")"); L.linea(10, 16, 12, 11, "h"); L.linea(12, 11, 19, 11, "h"); L.linea(19, 11, 21, 16, "h"); L.caja(14, 10, 17, 11, "d"); L.caja(14, 10, 17, 10, "e"); cubeta(L, 9, 22, 17, 31); L.caja(14, 22, 17, 25, "#"); L.caja(14, 25, 17, 25, "D"); L.pon(15, 23, "H"); L.pon(16, 23, "H"); L.pon(15, 24, "I"); }),
    90: con(17, 32, (L) => { L.caja(12, 0, 12, 22, "e"); L.caja(13, 0, 13, 22, "c"); L.caja(12, 0, 13, 1, "["); L.linea(8, 9, 8, 16, "h"); L.caja(7, 9, 9, 10, "d"); mechas(L, 11, 16, 26, 30); cubeta(L, 1, 14, 17, 31); }),
    270: con(17, 32, (L) => { L.linea(9, 9, 9, 16, "h"); L.caja(8, 9, 10, 10, "d"); cubeta(L, 2, 15, 16, 29); for (let y = 0; y <= 23; y++) { L.pon(8, y, "e"); L.pon(9, y, "c"); } L.caja(8, 0, 9, 1, "["); L.caja(7, 22, 10, 22, "]"); L.caja(6, 23, 11, 23, "["); L.caja(6, 24, 11, 24, ")"); mechas(L, 5, 12, 25, 31); }),
  } },
  aspiradora: { dibujos: { 180: con(23, 26, aspAtras), 90: con(16, 26, aspLado(false)), 270: con(16, 26, aspLado(true)) } },
  carretilla: { dibujos: { 90: con(17, 21, carretillaNariz), 270: con(17, 21, carretillaMangos), 180: con(35, 21, (L) => {
    for (let x = 10; x <= 29; x++) { const y = 6 - ((x * 5) % 3 === 0 ? 1 : 0); L.caja(x, y, x, 8, x % 2 ? "r" : x % 3 ? "s" : "q"); } FLOR(L, 11, 4, "I"); FLOR(L, 15, 2, "N"); FLOR(L, 19, 4, "x"); FLOR(L, 23, 2, "#"); FLOR(L, 27, 4, "!", "U"); L.pon(25, 6, "J"); L.pon(17, 6, "?");
    L.linea(25, 16, 1, 9, "c"); L.linea(25, 17, 1, 10, "b"); L.linea(10, 11, 1, 8, "d"); L.caja(0, 8, 3, 9, "%"); L.pon(0, 8, "h");
    for (let y = 8; y <= 14; y++) { const b = 32 - Math.floor((y - 8) * 0.8), a = 8 + Math.floor((y - 8) * 0.55); for (let x = a; x <= b; x++) { const t = (x - a) / (b - a); L.pon(x, y, t < 0.06 ? "]" : t < 0.7 ? "[" : t < 0.94 ? ")" : "("); } } L.caja(7, 8, 33, 8, "{"); L.caja(7, 9, 33, 9, ")"); L.caja(11, 10, 19, 10, "]"); L.caja(11, 14, 27, 14, "("); for (const x of [12, 20, 28]) L.pon(x, 12, "(");
    L.caja(12, 15, 13, 20, "h"); L.caja(12, 15, 12, 19, "i"); L.caja(11, 20, 14, 20, "g"); rueda(L, 26.5, 17, 3.9); L.pon(26, 17, "k");
  }) } },
  bici: { dibujos: { 90: con(15, 24, biciAtras), 270: con(15, 24, biciFrente) } },
  guitarra: { dibujos: { 90: con(11, 33, guitarraLado) } },
  caballete: { dibujos: { 90: con(18, 40, caballeteLado) } },
  lampara_arco: { pal: { 1: "#4c4149", 2: "#6d5f62", 3: "#94827f", 4: "#b5a39b", 9: "#d6ae5c", "!": "#f3d27c", "?": "#fdebb6", o: "#fff3cf", W: "#fffbe6" }, dibujos: { 90: con(18, 56, arcoLado(false)), 270: con(18, 56, arcoLado(true)) } },
  hamaca: { deFrente: true, dibujos: { 90: con(21, 34, hamacaLado) } },
  luces: { deFrente: true, dibujos: { 90: con(12, 50, lucesLado) } },
  escalera_mantas: { dibujos: { 90: con(17, 24, escaleraLado) } },
  biombo: { dibujos: { 90: con(16, 40, biomboLado) } },
  ventilador_pie: { dibujos: { 90: con(16, 42, ventiladorLado) } },
};
