/**
 * LO NUEVO DE LA FASE 129: tres cosas que viven del viento (aire.js las mueve; viento.js dice cuánto).
 *   · El tendedero: la sábana, la camisa, el vestido, la toalla y los calcetines se inflan y ondean cada uno a su paso.
 *   · Las campanitas de viento: cinco tubos de latón que se tocan y suenan con las ráfagas (o si las tocas).
 *   · La veleta de corazón: busca de dónde viene el viento y cabecea con las ráfagas.
 */
import { pix } from "./pixel.js";
import { rejilla } from "./fachada.js";

/* ── El tendedero (58 × 42) ── */
const TENDEDERO = (() => {
  const W = 58, H = 42, R = rejilla(W, H), cuerda = (x) => 6 + Math.round(3.2 * Math.sin((Math.PI * (x - 4)) / (W - 9)));
  // Los dos postes de madera, con su cruceta, sus tornapuntas y su pasto al pie.
  for (const [x, s] of [[2, 1], [53, -1]]) {
    R.r(x, 2, 3, 38, "d"); for (let y = 2; y < 40; y++) { R.p(x, y, y % 7 === 3 ? "d" : "e").p(x + 2, y, "b"); if (y % 9 === 5) R.p(x + 1, y, "c"); if (y % 11 === 8) R.p(x + 1, y, "e"); }
    R.r(x - 1, 1, 5, 1, "f").r(x - 1, 2, 5, 1, "c"); R.r(x - 2, 5, 7, 2, "d").r(x - 2, 5, 7, 1, "e").p(x - 2, 6, "b").p(x + 4, 6, "b"); R.p(x + (s > 0 ? 3 : -1), 7, "c").p(x + (s > 0 ? 4 : -2), 7, "b").p(x + (s > 0 ? 3 : -1), 8, "b");
    for (const [a, b, c] of [[-2, 40, "r"], [-1, 39, "s"], [0, 40, "q"], [1, 40, "r"], [2, 40, "q"], [3, 39, "s"], [4, 40, "r"], [-1, 40, "q"], [3, 40, "q"], [0, 41, "p"], [1, 41, "p"], [2, 41, "p"], [3, 41, "q"], [-1, 41, "q"]]) R.p(x + a, b, c);
  }
  for (let x = 5; x < 53; x++) R.p(x, cuerda(x), x % 3 ? "E" : "F");
  // Una tela colgada: su alto, sus pliegues (más oscuros), su dobladillo; `f(u, v)` dice si hay tela y de qué letra.
  const tela = (x0, w, h, letras, f = null) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const u = (i + 0.5) / w, v = (j + 0.5) / h, q = f ? f(u, v, i, j) : 1; if (!q) continue; const pl = Math.sin(u * 9.5 + x0) + (v - 0.5) * 0.4; let z = i === 0 ? 3 : i === w - 1 ? 0 : pl > 0.5 ? 3 : pl > -0.45 ? 2 : 1; if (j === h - 1) z = Math.max(0, z - 1); if (j === 0) z = 1; R.p(x0 + i, cuerda(x0 + i) + 1 + j, typeof q === "string" ? q : letras[z]); } };
  const pinza = (x) => { const y = cuerda(x); R.p(x, y - 1, "f").p(x, y, "e").p(x, y + 1, "c"); };
  // La sábana de rayas (del color que escojas).
  tela(7, 14, 24, ["(", ")", "[", "]"], (u, v, i, j) => (j > 1 && j % 6 === 3 ? (i === 0 || i === 13 ? "E" : "C") : 1)); for (const x of [7, 13, 20]) pinza(x);
  // Una prenda dibujada letra por letra (cuelga siguiendo la cuerda).
  const prenda = (x0, l) => l.forEach((f, y) => [...f].forEach((c, x) => { if (c !== "." && c !== " ") R.p(x0 + x, cuerda(x0 + x) + 1 + y, c); }));
  // La camisa blanca, de los hombros: cuello, mangas sueltas, botones y su bolsita.
  prenda(22, [
    "..kkijjikj..", ".kk#kiikkkj.", "k#kk#ikkkkkj", "k#k##ki#kkji", "kkk##kk#kkji", "k#i##ki#ihji", "kki##kk#hhji", "k#i##ki#kiji", "kji##kk#kiii", "..j##ki#ki..", "..k##kk#ki..", "..k##ki#ki..", "..k#kkk#ki..", "..kk#ki#ji..", "..k##kk#ji..", "..jkkijjii..",
  ]); for (const x of [24, 31]) pinza(x);
  // El vestido lila: tirantes, cintura con su listón y falda con vuelo y florecitas.
  prenda(35, [
    "..N....M..", "..N....M..", ".NN.##.MM.", ".N#NNNMML.", ".NNNNNMML.", "..N#NNMM..", "..KLLLLK..", "..NNNNMM..", ".NN#NNMML.", ".NNNJNNMM.", ".N#NNNMML.", ".NNNNMNMM.", ".JNNNNMML.", "N#NNJNMMML", "NNNNNNMNML", "N#NNNNMMJL", "NNJNNMNMML", "N#NNNNNMML", "NNNNJNMMML", "MNMNMMMLML", ".L.LM.LL.L",
  ]); for (const x of [38, 41]) pinza(x);
  // Un par de calcetines rosas, cada uno de su pinza.
  for (const x of [46, 49]) { prenda(x, ["#J.", "JI.", "JI.", "#I.", "JI.", "JIH", "IIH"]); pinza(x); }
  return R.filas();
})();

/* ── Las campanitas de viento (21 × 44): su aro, los hilos, cinco tubos separados y el corazón que los toca ── */
const CAMPANITAS = (() => {
  const R = rejilla(21, 44); R.p(10, 0, "o").p(9, 1, "n").p(11, 1, "m").p(10, 2, "m");
  for (let q = 0; q < 5; q++) R.p(9 - q, 3 + q, q & 1 ? "F" : "E").p(11 + q, 3 + q, q & 1 ? "E" : "F"); for (let y = 3; y < 8; y++) R.p(10, y, y & 1 ? "E" : "F");
  R.r(3, 8, 15, 1, "f").r(2, 9, 17, 1, "e").r(2, 10, 17, 1, "d").r(3, 11, 15, 1, "b").p(5, 9, "f").p(11, 10, "c").p(15, 9, "d").p(7, 10, "e");
  [13, 17, 19, 16, 11].forEach((l, q) => { const x = 2 + q * 4 - (q > 2 ? 1 : 0), y = 15; R.p(x + 1, 12, "E").p(x + 1, 13, "F").p(x + 1, 14, "E"); for (let j = 0; j < l - 1; j++) R.p(x, y + j, j < 1 ? "?" : "o").p(x + 1, y + j, j % 6 === 3 ? "?" : j < 1 ? "o" : "n").p(x + 2, y + j, "m"); R.p(x, y + l - 1, "m").p(x + 1, y + l - 1, "l").p(x + 2, y + l - 1, "l"); });
  // El corazón de tu color, que cuelga hasta abajo: es el que agarra el aire.
  for (let y = 34; y < 38; y++) R.p(10, y, y & 1 ? "E" : "F");
  [".[[.[[.", "[]#[[[)", "[][[[))", ".[[[)).", "..[))..", "...(..."].forEach((f, y) => [...f].forEach((c, x) => { if (c !== ".") R.p(7 + x, 37 + y, c); }));
  return R.filas();
})();

/* ── La veleta (31 × 50): la flecha con su corazón (gira), la cruz de los vientos y su poste de hierro ── */
const VELETA = (() => {
  const R = rejilla(31, 50), c = 15, y0 = 15;
  // La flecha: asta delgada, punta ancha y cola de plumas partida.
  R.r(4, y0, 21, 1, "n").r(4, y0 + 1, 21, 1, "l"); for (let q = 0; q < 6; q++) for (let y = -(5 - q); y <= 5 - q; y++) R.p(25 + q, y0 + y, y < 0 ? (y === -(5 - q) ? "?" : "o") : y === 0 ? "o" : y === 5 - q ? "l" : "m");
  for (let q = 0; q < 7; q++) for (let a = 1; a < 5; a++) R.p(q + (4 - a) - 2 + 1, y0 - a, a === 4 || q === 0 ? "?" : (q + a) & 1 ? "o" : "n").p(q + (4 - a) - 2 + 1, y0 + a, a === 4 ? "l" : (q + a) & 1 ? "n" : "m");
  [".[[[.[[[.", "[]##[[[[)", "[]#[[[[[)", "[[][[[[))", "[[[[[[)))", ".[[[[[)).", "..[[[))..", "...[))...", "....(...."].forEach((f, y) => [...f].forEach((k, x) => { if (k !== ".") R.p(c - 4 + x, y0 - 11 + y, k); })); R.p(c, y0 - 2, "o").p(c, y0 - 1, "n");
  // El eje con su bola de latón y la cruz de los cuatro vientos, con sus puntas redondas.
  for (let y = y0 + 2; y < 24; y++) R.p(c, y, "j").p(c + 1, y, "h"); R.r(c - 1, 23, 4, 1, "o").r(c - 2, 24, 6, 2, "n").r(c - 1, 26, 4, 1, "m").p(c - 1, 24, "?").p(c, 24, "o").p(c + 3, 25, "l").p(c + 2, 26, "l");
  R.r(c - 9, 29, 20, 1, "i").r(c - 9, 30, 20, 1, "g"); for (const x of [c - 11, c + 10]) R.r(x, 28, 3, 3, "n").p(x, 28, "?").p(x + 1, 28, "o").p(x + 2, 30, "l").p(x + 1, 30, "m"); for (let q = 0; q < 4; q++) R.p(c - 3 + q, 31 + q, "h").p(c + 4 - q, 31 + q, "g");
  for (let y = 27; y < 45; y++) R.p(c, y, "j").p(c + 1, y, "h"); for (const s of [-1, 1]) for (const [a, b] of [[1, 41], [2, 42], [3, 42], [4, 41], [4, 40], [3, 39], [2, 40], [1, 38], [2, 37], [3, 36], [3, 35]]) R.p(s < 0 ? c - a : c + 1 + a, b, s < 0 ? "i" : "h");
  R.r(c - 4, 44, 10, 1, "k").r(c - 5, 45, 12, 2, "j").r(c - 7, 47, 16, 3, "i").r(c - 7, 47, 6, 1, "j").r(c + 4, 45, 3, 2, "i").r(c + 5, 47, 4, 3, "h").r(c - 6, 49, 14, 1, "h").p(c - 3, 46, "i").p(c + 1, 48, "h").p(c - 6, 49, "r").p(c - 5, 48, "s").p(c - 4, 49, "r").p(c + 6, 48, "s").p(c + 7, 49, "q");
  return R.filas();
})();
/* ── El montón de hojas secas (38 × 17): hoja por hoja, con su luz arriba ── */
const MONTON = (() => {
  const W = 38, H = 17, R = rejilla(W, H), az = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), T = [["!", "n", "m"], ["8", "7", "6"], ["x", "w", "v"], ["o", "9", "l"], ["e", "d", "b"]], alto = (x) => { const u = (x - W / 2 + 0.5) / (W / 2 - 1); return Math.abs(u) > 1 ? 0 : Math.pow(1 - u * u, 0.62) * 13 + Math.sin(x * 1.1) * 0.8; };
  for (let x = 0; x < W; x++) { const a = Math.round(alto(x)); for (let q = 0; q < a; q++) R.p(x, H - 2 - q, q < 2 ? "5" : (x * 7 + q * 3) % 5 < 2 ? "5" : "6"); }
  const hojas = []; for (let n = 0; n < 150; n++) { const x = Math.floor(az() * W), a = alto(x); if (a < 1.5) continue; hojas.push([x, H - 2 - Math.floor(az() * a), T[Math.floor(az() * 5)], Math.floor(az() * 4)]); }
  // (De arriba para abajo: las de enfrente tapan a las de atrás; más claras mientras más arriba y a la izquierda.)
  hojas.sort((a, b) => a[1] - b[1]); const F = [[[0, 0, 0], [1, 0, 0], [2, 0, 1], [1, 1, 1], [2, 1, 2]], [[1, 0, 0], [0, 1, 0], [1, 1, 1], [2, 1, 2]], [[0, 0, 0], [0, 1, 1], [1, 1, 1], [1, 2, 2]], [[1, 0, 0], [2, 0, 1], [0, 1, 0], [1, 1, 2]]];
  for (const [x, y, c, f] of hojas) for (const [a, b, t] of F[f]) { const yy = y + b - 1, xx = x + a - 1, h = H - 2 - yy; if (yy > H - 1 || h > alto(xx) + 1) continue; R.p(xx, yy, c[Math.min(2, t + (h < 3 ? 1 : 0))]); }
  for (const [x, y, c] of [[1, 16, "7"], [2, 16, "n"], [35, 16, "w"], [36, 15, "x"], [31, 16, "m"], [6, 16, "v"], [18, 2, "o"], [19, 1, "7"]]) R.p(x, y, c);
  return R.filas();
})();
export const ITEMS = {
  monton_hojas: pix({ n: "Montón de hojas", cat: "jardin", y: 560, al: "hojarasca", junto: { dx: 0, dy: 10 }, pie: 0.6, fondo: 16, forma: "plano", hondo: 16, filas: MONTON }),
  tendedero: pix({ n: "Tendedero", cat: "jardin", colores: ["#8fb8e8", "#ef8bb4", "#8fcfb0", "#f0c36a", "#b9a2e6"], y: 560, al: "tender", pie: 0.2, fondo: 14, forma: "plano", hondo: 14, filas: TENDEDERO }),
  campanitas_viento: pix({ n: "Campanitas de viento", cat: "terraza", capa: "pared", colores: ["#e0607e", "#5a83c2", "#58b4a0", "#937ac8", "#e9c23c"], y: 200, al: "campanitas", filas: CAMPANITAS }),
  veleta: pix({ n: "Veleta de corazón", cat: "jardin", colores: ["#d8516b", "#5a83c2", "#58b4a0", "#937ac8", "#e9c23c"], y: 560, al: "veleta", pie: 0.12, fondo: 12, forma: "plano", hondo: 10, filas: VELETA }),
};
