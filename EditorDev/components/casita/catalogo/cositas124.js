/**
 * LAS COSITAS (Fase 124): lo chiquito, lo de limpieza, lo de la pared, los tapetes y las macetas, que venían de dibujos
 * lisos y al hacerse pixel quedaban como manchitas. Ahora cada una está dibujada cuadrito por cuadrito, con su luz arriba a
 * la izquierda y su sombra abajo a la derecha: la tetera con su pico y su asa, el portarretrato con ustedes dos, los
 * libros con sus hojas y su listón, la escoba con sus popotes amarrados, el gatito enroscado en su canasta de mimbre…
 *
 * Miden lo mismo (a cuadrito cerrado), conservan sus colores, lo que hacen y sus partes vivas (las mismas clases).
 */
import { pix } from "./pixel.js";
import { lienzo, hash } from "./lienzo.js";
import { conVivo } from "./cocina75.js";

/** Filas de letras, emparejadas a lo ancho de la más larga. */
export const F = (...f) => { const w = Math.max(...f.map((s) => s.length)); return f.map((s) => s.padEnd(w, ".")); };
/** Pone un dibujito encima del lienzo. */
export const pega = (L, x, y, filas, si = null) => filas.forEach((f, j) => [...f].forEach((c, i) => c !== "." && L.pon(x + i, y + j, c, si)));
/** Encima de otras hojas, con su orilla oscura (para que se distinga una de otra). */
const hojaEncima = (L, x, y, filas, si = "qrst", c = "p") => { filas.forEach((f, j) => [...f].forEach((l, i) => { if (l === ".") return; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) L.pon(x + i + a, y + j + b, c, si); })); pega(L, x, y, filas); };
export const espejo = (filas) => filas.map((f) => [...f].reverse().join(""));
/** Lo vivo, con su contorno de un cuadrito (crece uno por lado: se pone en x − 1, y − 1). */
export function borde(filas, c = "p") {
  const w = filas[0].length, h = filas.length, en = (x, y) => (filas[y]?.[x] ?? ".") !== ".";
  return Array.from({ length: h + 2 }, (_, j) => Array.from({ length: w + 2 }, (_, i) => { const x = i - 1, y = j - 1; return en(x, y) ? filas[y][x] : en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1) ? c : "."; }).join(""));
}
/** Una florecita de 5 × 5: color claro, medio, oscuro y el centro. */
const flor = (a, b, c, m = "!") => [`.${a}.${b}.`, `${a}${a}${b}${b}${b}`, `.${b}${m}${c}.`, `${b}${b}${c}${c}${c}`, `.${b}.${c}.`];
const ROSA = flor("J", "I", "H"), LILA = flor("N", "M", "L", "?"), AMAR = flor("?", "!", "9", "U"), BLANCA = flor("#", "C", "E", "!");

/* ═══ Encima de los muebles ═══ */
const FLORERO = F(
  "...JI.....",
  "..JI?I.?!.",
  ".NNIIH?!U9",
  "NM?ML.9!9.",
  ".MLsr.sr..",
  "..s.rsr.r.",
  "...srsrr..",
  "...rrsr...",
  "..kQPPPO..",
  "...QPSO...",
  "..#QPSSO..",
  ".#QPPSSRO.",
  ".QQPPSSRO.",
  ".QPPSSSRO.",
  "..OSSSRO..",
);
const VELAS = F(
  ".............",
  ".............",
  ".............",
  ".............",
  ".....#CD.....",
  ".....#CE.....",
  ".#CD.#DE.....",
  ".#DE.#CE.#CD.",
  ".#CE.#CE.#CE.",
  ".CCE.CCE.CDE.",
  "kkjjjjjjjjjjh",
  "ikkkkjjjjjiih",
  "..hiiiiiihh..",
);
const TAZA = F(
  ".{{{]]...",
  "{23dd3)..",
  "{]222[)]]",
  "{#]#][).)",
  "]###][).)",
  "][#][[))(",
  ".[[[))(..",
  "kkjjjjjih",
  ".ijjjiih.",
);
const LIBROS = F(
  "..AAAAAAAAAA.",
  ".zBDCCCCDCCwE",
  ".zzAAAAAAAAw.",
  "...IIIIIIIIx.",
  "..GJCDCCDCCDE",
  "..GHHHHHHHHH.",
  ".MMMMMMMMMMM.",
  "KNCCDCCCDCCDE",
  "KLLLLLLLLLLL.",
  ".KKKKKKKKKKK.",
);
const RETRATO = F(
  ".{{{{{{{{].",
  "{]]]]]]]]])",
  "{]PQQPPPP[)",
  "{]P33PP11[)",
  "{]33fP111[)",
  "{]3efPf11[)",
  "{]JJwIAA1[)",
  "{]JIIHAzz[)",
  "{][[[[[[[[)",
  ".)))))))))(",
  "..((...((..",
);
const LAMPARITA = F(
  "....n....",
  "...CJI...",
  "..CJJIH..",
  "..#JJIH..",
  ".CJJJIIH.",
  ".#JJJIIH.",
  "CJJJJIIIH",
  "HGHGHGHGH",
  "...onm...",
  "....n....",
  "...onm...",
  "..onnnm..",
  ".mnnnnml.",
);
const RADIO = F(
  "............k.",
  "...........h..",
  "..........h...",
  ".{{{{{{{{{{{].",
  "{]]]]]]]]]]]])",
  "{]&%&%[CCwCD[)",
  "{]%&%&[DCwDE[)",
  "{]&%&%[[[[[[[)",
  "{]%&%&[#k)#k))",
  "{][[[[[kj(kj()",
  ".))))))))))))(",
  "..((......((..",
);
const FRASCO = F(
  "...JIIH...",
  "..JJIIIH..",
  "..GHHHHG..",
  ".QQPPPPPO.",
  "Q#eedPdePO",
  "Q#e2edd2dO",
  "Q#ddeed2cO",
  "Qe2decdedO",
  "Qdec2ede2O",
  "Qeed2dcdcO",
  "Qc2dcc2dcO",
  ".OOOOOOOO.",
);
const TETERA = F(
  "......JH.....",
  ".....{]])....",
  "....{]]][)...",
  "]...(((((([[.",
  "{[.{#]]][))[)",
  "){]{]I]I[).()",
  ".)]{]III[).()",
  "..)]][I[[))).",
  "...][[[[))...",
  "....))))(....",
);
const DESPERTADOR = F(
  ".{]..ih..{].",
  "{][)jiih{][)",
  ")[)jhggh)[)(",
  "..{]]]][[)..",
  ".{]##C%CE[).",
  ".{]#CC%CD[).",
  "{]#CCC%CDD[)",
  "{]CCCC%%%D[)",
  "{][CCCCCDE[)",
  ".{[CCCCDE[).",
  "..)[DDDE[)..",
  "...)))))(...",
  "..gg....gg..",
);
const PECERITA = F(
  "...........",
  ".kkQQQQQPP.",
  "..OPPPPPO..",
  ".Q#QQQQPPO.",
  "Q#SSSSSSSPO",
  "Q#SSSSSSSSO",
  "QSSSSSSsSRO",
  "PSSSSSSrsRO",
  ".PSSSSsrRO.",
  "..DEIDEDF..",
  "...OOOOO...",
);
const MACETITA = F(
  "..........", "..........", "..........", "..........", "..........", "..........", "..........",
  ".88888776.",
  ".66666665.",
  "..887766..",
  "..877766..",
  "...76665..",
);
const HOJITAS = F(
  "....ts....",
  ".t..sr..t.",
  "tss.sr.tsr",
  ".tsrsrssr.",
  "..ssrqsr..",
  "tssrsqrssr",
  ".rrqrqqrr.",
  "..rqrqrq..",
);
const PASTEL = F(
  "..............",
  "..............",
  "...J..B...?...",
  "...I..A...!...",
  "..wIJwAwJw9w..",
  ".#JJJJJJJJIII.",
  ".JJ?JJBJJNJII.",
  ".JIJJIJJIJIIH.",
  ".DJDDIDDJDDIE.",
  ".DDDDDDDDDEEE.",
  ".IIIwIIIwIIHH.",
  ".DDDDDDDDEEEF.",
  "k##kkkkkkjjjji",
  "..ijjjjjjiih..",
);
const JUEGO_TE = F(
  "......JI..........",
  ".....JIIH.........",
  "....kkkkjj........",
  "k..#kkkkkjjjj.....",
  "kj.#kJkJkji..i....",
  ".kj#kJJJkji..i....",
  "..kkkkJkkjiii#kkj.",
  "...kkkkkkji.#JkJjj",
  "...jkkkjji..#JJJj.",
  "noooooooooooookkjm",
  "nnonnonnonnonnonnm",
  ".l............l...",
);
const ROSITA = F(
  "...xxw...",
  "..xwwxw..",
  ".xwvxwwv.",
  ".wxwwvwv.",
  ".wwvwwvu.",
  "..svvvu..",
  ".ts.r.s..",
  "..rsrsrr.",
  "....rrq..",
  "..QPPPO..",
  "..#PPSO..",
  ".#QPSSRO.",
  ".QPSSSRO.",
  "..OSSRO..",
);
const REGADERA = F(
  "................{])",
  "....{]]]).......][)",
  "...{)..([).....{[)(",
  "...]....[)....{])..",
  "..{).....)...{])...",
  "..{{{{]]]]).{])....",
  ".)))))))))((])..... ".trim(),
  "..{]][[[[[)[)......",
  "..{#][[[[[))(......",
  "..{#]#[#[[)).......",
  "..{#]###[[)).......",
  "..{]][#[[[)).......",
  "..{]][[[[[)).......",
  "..][[[[[[)))...... ".trim(),
  "...(((((((( .......".replace(" ", ""),
);
const REGADERA_J = F(
  "............{])",
  "...{]]).....][)",
  "..{)..[)...{[)(",
  "..]....)..{])..",
  ".{{{]]]]){])...",
  ".))))))))(])...",
  ".{#][[[[)[)....",
  ".{#]#[#[))(....",
  ".{]]###[))..... ".trim(),
  ".{]][#[[)).....",
  ".][[[[[)))..... ".trim(),
  "..(((((((......",
);

/* ═══ Escoba, rastrillo y plumero ═══ */
const PALO = (n, x, w) => Array.from({ length: n }, () => ".".repeat(x) + "ec" + ".".repeat(w - x - 2));
const ESCOBA = F(
  ".....{).....", ".....](.....",
  ...PALO(18, 5, 12),
  "....{[)(....",
  "....{[)(....",
  "...{][[)(...",
  "...?!n!n9...",
  "...!!n!nn...",
  "..?!n!!nn9..",
  "..{]][[[))..",
  "..?!n!!nn9..",
  "..{]][[[))..",
  ".?!!n!!n!n9.",
  ".!!n!!n!nn9.",
  ".!n!!n!!n9n.",
  "?!n!n!!n!n99",
  "!.!n.!n.n9.9",
);
const RASTRILLO = F(
  "......sq......", "......rq......",
  ...PALO(19, 6, 14),
  "......jh......",
  ".....sssq.....",
  "....ssrrrq....",
  "....sr.srq....",
  "...sr.ssrrq...",
  "...sr.sr.rq...",
  "..sr..sr..rq..",
  ".ssssrrrrrrrq.",
  ".srqqqqqqqqrq.",
  "sr..sr..rq..rq",
  "s...sr..rq...q",
  "sr...r..r...rq",
  ".q..q....q..q.",
);
const PLUMERO = F(
  "....tZZ....",
  "...tZZYY...",
  "..BZtZYYII.",
  ".BBAZZYJIIH",
  ".BABAYYIJIH",
  "?!BAAYIIHHN",
  "!?!BAYIHNMM",
  "!!!9AYHMNML",
  "9!!!9LMNMML",
  ".9!!9LMMML.",
  "..999LLLL..",
  "....jih....",
  "....ihg....",
  ...PALO(10, 5, 11),
  "....no.....",
  "....nm.....",
  ".....l.....",
);
const CUBETA = F(
  ".......##........",
  "....#k#QP#..#....",
  "...##k######k#...",
  "..#QP######QP##..",
  ".###P##k####k###.",
  ".{{]]##]]]]##]]).",
  "{))))#k)))))k))))",
  ")({]]]]]]]]]]))()",
  ").{#]][[[[[[[)).)",
  ".){#][QP[[[[[))) ".trim(),
  "..{#][PO[[QP[)). ".trim(),
  "..{]][[[[[PO[)) ".trim(),
  "...{][[[QP[[))...",
  "...{][[[[[[[))...",
  "...][[[[[[)))....",
  "....(((((((( ....".replace(" ", "."),
);

/* ═══ El gatito en su canasta (22 × 16) ═══ */
const CANASTA = F(
  "......j.....i.........",
  ".....jIj...jIi........",
  ".....jjkkkjjji........",
  "....jkkjijkjjji..hh...",
  "....kkkjjjjjjjijjiih..",
  "....kjjjjjjjjjjiijjih.",
  "...JjIjjwjjjIjjjjjiihH",
  "..CJJjk#jk#jjjj#kjihIH",
  "effeffeffeffeffeffefed",
  "c2dcdcdcdcdcdcdcdcdc2b",
  ".edbedbedbedbedbedbec.",
  ".bcdbcdbcdbcdbcdbcdbb.",
  ".edbedbedbedbedbedbec.",
  "..cdbcdbcdbcdbcdbcdb..",
  "..dbedbedbedbedbedcb..",
  "...bbbbbbbbbbbbbbba...",
);

/* ═══ La jaula del pajarito (19 × 41) ═══ */
function jaula() {
  const L = lienzo(19, 41);
  // El poste torneado y su pie.
  L.caja(8, 23, 8, 37, "d"); L.caja(9, 23, 9, 37, "c"); L.caja(10, 23, 10, 37, "b");
  for (const y of [25, 30, 35]) { L.caja(7, y, 11, y, "d"); L.pon(7, y, "e"); L.pon(11, y, "b"); L.caja(7, y + 1, 11, y + 1, "b"); }
  L.caja(6, 38, 12, 38, "d"); L.pon(6, 38, "e"); L.caja(4, 39, 14, 39, "c"); L.caja(4, 39, 6, 39, "d"); L.caja(3, 40, 15, 40, "b");
  // El aro para colgarla y la cúpula; adentro, el fondito claro para que se vea el pajarito.
  L.caja(8, 0, 10, 0, "o"); L.pon(8, 1, "n"); L.pon(10, 1, "m"); L.caja(8, 2, 10, 2, "n");
  const top = (x) => 3 + Math.round(6 * (1 - Math.sqrt(Math.max(0, 1 - ((x - 9) / 8.4) ** 2))));
  for (let x = 1; x <= 17; x++) { const y = top(x); L.caja(x, y, x, 20, "k"); for (let v = y; v <= 20; v++) if (x > 11 || v < y + 2) L.pon(x, v, v < y + 2 || x > 14 ? "j" : "k"); }
  // Los barrotes dorados.
  for (const [x, c] of [[1, "o"], [5, "n"], [13, "m"], [17, "m"]]) L.caja(x, top(x), x, 20, c);
  L.caja(9, 3, 9, 7, "n");
  for (let x = 1; x <= 17; x++) {
    const y = top(x), c = x < 7 ? "o" : x < 13 ? "n" : "m";
    L.pon(x, y, c); if (Math.abs(x - 9) > 5) { const n = top(x + (x < 9 ? 1 : -1)); for (let k = n; k < y; k++) L.pon(x, k, c); }
  }
  L.caja(1, 18, 17, 18, "n"); L.caja(1, 18, 5, 18, "o"); L.caja(13, 18, 17, 18, "m");
  // Su palito, el comedero con semillitas y el agua.
  L.caja(2, 16, 16, 16, "c"); L.caja(2, 16, 7, 16, "d");
  pega(L, 2, 18, ["9!9!", "HIIG", ".HG."]); pega(L, 14, 17, ["QP", "SR", "SR", "RO"]);
  // La charola.
  L.caja(0, 21, 18, 21, "o"); L.caja(7, 21, 18, 21, "n"); L.caja(0, 22, 18, 22, "m"); L.caja(1, 23, 17, 23, "l"); L.caja(14, 21, 18, 21, "m");
  return L.filas();
}
const PAJARO = F("...?!...", "..?!!!..", "..!0!!UU", ".?!I!!U.", "9!!!!!..", "99!9!!!.", ".999!!..", "..9.9...");

/* ═══ Macetas ═══ */
function maceta() {
  const L = lienzo(14, 17);
  L.caja(3, 10, 10, 10, "b");
  pega(L, 1, 11, F("{{{]]]]]]]))", "))))((((((((", ".{#]][[[[)).", ".{#][[[[[)).", "..{][[[[))..", "...(((((((.."));
  return L.filas();
}
function floresMaceta() {
  const L = lienzo(14, 11);
  L.linea(3, 5, 5, 10, "r"); L.linea(7, 6, 7, 10, "s"); L.linea(11, 4, 9, 10, "q");
  pega(L, 1, 7, ["ts..", ".ssr", "..sr"]); pega(L, 9, 7, ["..ts", "ssr.", "rq.."]);
  pega(L, 1, 1, ROSA); pega(L, 9, 0, LILA); pega(L, 5, 4, AMAR);
  return L.filas();
}
function colganteMaceta() {
  const L = lienzo(20, 31);
  // La argolla, los dos cordones y la maceta de barro.
  L.caja(9, 0, 10, 0, "o"); L.pon(9, 1, "n"); L.pon(10, 1, "m");
  L.linea(9, 2, 3, 11, "E"); L.linea(10, 2, 16, 11, "F");
  pega(L, 3, 11, F("88888888777776", "66666666666655", ".888877777766.", ".8887d777766..", "..888777766...", "..888777666...", "...76666655..."));
  return L.filas();
}
function colganteHojas() {
  const L = lienzo(20, 31);
  // Las guías que caen, con sus hojitas de un lado y del otro.
  const guia = (pts, c) => { for (let i = 1; i < pts.length; i++) L.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); };
  guia([[3, 11], [2, 17], [3, 24]], "q"); guia([[13, 12], [12, 19], [13, 29]], "r"); guia([[16, 11], [17, 18], [16, 26]], "q");
  const hoja = (x, y, izq) => pega(L, x + (izq ? -2 : 1), y, izq ? ["ts", "sr"] : ["ts", "sr"]);
  for (const [x, ys] of [[3, [14, 18, 22]], [12, [19, 23, 27]], [16, [15, 19, 23]]]) ys.forEach((y, i) => { hoja(x, y, i % 2 === 0); hoja(x, y + 2, i % 2 === 1); });
  // La copa: hojas anchas que se asoman por la orilla.
  for (const [x, y, d] of [[1, 9, 0], [14, 9, 1], [5, 7, 0], [10, 7, 1], [7, 9, 0]]) hojaEncima(L, x, y, d ? [".tss.", "tssrr", "ssrrq", ".rqq."] : [".tss.", "ttssr", "ssrqr", ".rqr."]);
  return L.filas();
}
const HOJA_M = F(
  "....tts....",
  "..tttsssr..",
  ".tttssrssr.",
  "ttpssrssprr",
  ".ttsspssrrq",
  "ttpsrrssprq",
  ".tsspsrrrq.",
  "..sspsrpq..",
  "...srsrq...",
  "....rrq....",
);
function monstera() {
  const L = lienzo(26, 33);
  // Los tallos y las hojas: primero las de atrás (más oscuras), luego las de enfrente, cada una con su orilla.
  L.linea(5, 17, 12, 24, "q"); L.linea(20, 17, 14, 24, "q"); L.linea(13, 9, 13, 24, "r"); L.linea(8, 10, 12, 24, "q"); L.linea(18, 10, 14, 24, "q");
  const atras = HOJA_M.map((f) => f.replace(/s/g, "r").replace(/t/g, "s"));
  pega(L, 0, 13, atras); pega(L, 15, 13, espejo(atras)); hojaEncima(L, 7, 0, atras);
  hojaEncima(L, 0, 4, HOJA_M); hojaEncima(L, 15, 4, espejo(HOJA_M)); hojaEncima(L, 7, 10, HOJA_M);
  // La maceta.
  pega(L, 4, 23, F("{{{{]]]]]]]]]]])))", "{]]]]]][[[[[[[[)))", "))))))((((((((((((", ".{#]][[[[[[[[[)).", ".{#]][[[[[[[[[)).", ".{#][[[[[[[[[[)).", "..{]][[[[[[[[))..", "..{][[[[[[[[)))..", "..][[[[[[[[))))..", "...((((((((((((.."));
  return L.filas();
}
/** Una mata de hojas: matas redondas con su luz, su sombra y sus hojitas. */
function arbusto() {
  const L = lienzo(33, 22), bolas = [[7, 14, 7, 7], [25.5, 14, 7, 7], [16.5, 9.5, 9.5, 9], [12, 15, 7.5, 6.5], [21, 15.5, 7.5, 6]];
  L.caja(2, 17, 30, 20, "q");
  for (const [cx, cy, rx, ry] of bolas) for (let y = 0; y < 21; y++) for (let x = 0; x < 33; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, r = dx * dx + dy * dy, h = hash(x >> 1, (y + (x >> 1)) >> 1);
    if (r > 1 || (r > 0.86 && h > 0.62)) continue;
    const luz = -dx * 0.55 - dy * 0.8 + (h - 0.5) * 0.7;
    L.pon(x, y, r > 0.8 && dy > 0.1 ? "q" : luz > 0.72 ? "t" : luz > 0.22 ? "s" : luz > -0.42 ? "r" : "q");
  }
  for (let x = 2; x < 31; x++) { L.pon(x, 21, x % 3 ? "p" : "q"); if (x % 4 === 1) L.pon(x, 20, "p"); }
  for (const [x, y, f] of [[8, 7, ROSA], [17, 3, AMAR], [23, 9, ROSA], [14, 12, LILA], [4, 13, BLANCA], [25, 15, AMAR], [18, 16, BLANCA]]) { L.caja(x + 1, y + 1, x + 4, y + 4, "q", "rst"); pega(L, x, y, f); }
  return L.filas();
}
function floresSuelo() {
  const L = lienzo(26, 20);
  L.elipse(13, 17.6, 12.6, 2.4, "b"); for (let x = 2; x < 24; x++) { L.pon(x, 17, hash(x, 3) > 0.5 ? "c" : "b", "b"); if (hash(x, 9) > 0.7) L.pon(x, 18, "a", "b"); }
  // Tres matas de hojas largas.
  for (const x of [2, 10, 18]) pega(L, x, 11, F("..t..", "t.s.t", "s.sr.r", "sssrsr", "ssrrrq", ".srqr.", ".rrqq."));
  return L.filas();
}
const enFlor = (etapa) => {
  const L = lienzo(26, 18), xs = [4, 12, 20], c = [[ROSA, "I"], [AMAR, "!"], [LILA, "M"]];
  xs.forEach((x, i) => {
    const alto = etapa === 2 ? [3, 1, 2][i] : etapa === 1 ? [6, 5, 6][i] : 9;
    L.caja(x, alto + 2, x, 14, "r"); L.pon(x + 1, 10, "s");
    if (etapa === 2) pega(L, x - 2, alto - 1, c[i][0]);
    else if (etapa === 1) pega(L, x - 1, alto, [`.${c[i][1]}.`, `${c[i][1]}${c[i][1]}${i === 0 ? "H" : i === 1 ? "9" : "L"}`, "srq"]);
    else pega(L, x - 1, alto, [".t.", "tsr", ".r."]);
  });
  return L.filas();
};

/* ═══ Cojín, globo y bote del patio ═══ */
const COJIN = F(
  "{].............[)",
  "]]{{{{{{]]]]]][))",
  ".{{#]]]]]]]]][[).",
  ".{#]]##]##]]][[).",
  "..{]]#####]][[)..",
  "..{]]]###]][[[)..",
  "..{]]]]#]]][[[)..",
  ".{]]]]]]]][[[[)).",
  ".]][[[[[[[[[[))).",
  "]))))))))))))))))",
  "[)..((((((((((.)(",
);
const GLOBO = F(
  "....{]]]....",
  "..{{]]]][[..",
  ".{##]]][[[).",
  ".{#]]]][[[).",
  "{##]]][[[[))",
  "{#]]]][[[[))",
  "{]]]][[[[[))",
  "{]]]][[[[[))",
  "{]]][[[[[)))",
  ".]][[[[[)))." ,
  ".][[[[[[)))." ,
  "..[[[[[)))..",
  "..][[[)))...",
  "...[[)))(...",
  "....[))(....",
  ".....)(.....",
  "....{[)(....",
);
const LISTON = F(".....F......", ".....F......", "....F.......", "....F.......", "....F.......", ".....F......", "......F.....", "......F.....", "......F.....", ".....F......", "....F.......", "....F.......", "....F.......", ".....F......", "......F.....", "......F.....", ".....F......");
function botePatio() {
  const L = lienzo(18, 23);
  L.caja(7, 0, 10, 0, "]"); L.pon(6, 1, "]"); L.pon(11, 1, "("); L.caja(7, 1, 10, 1, "("); L.pon(6, 2, ")"); L.pon(11, 2, "(");
  L.caja(4, 2, 13, 2, "{"); L.caja(9, 2, 13, 2, "]"); L.caja(2, 3, 15, 3, "]"); L.caja(2, 3, 5, 3, "{"); L.caja(1, 4, 16, 4, "["); L.caja(12, 4, 16, 4, ")"); L.caja(0, 5, 17, 5, ")"); L.caja(0, 5, 5, 5, "["); L.caja(1, 6, 16, 6, "(");
  for (let y = 7; y <= 21; y++) {
    const m = y > 17 ? 3 : y > 11 ? 2 : 2;
    for (let x = m; x < 18 - m; x++) { const s = (x - 2) % 3; L.pon(x, y, x < m + 1 ? "{" : x > 16 - m ? "(" : s === 0 ? "]" : s === 1 ? (x > 11 ? ")" : "[") : x > 11 ? "(" : ")"); }
  }
  // Los dos aros que lo abrazan, sus asas y la base.
  for (const y of [9, 17]) { const m = y > 17 ? 3 : 2; L.caja(m, y, 17 - m, y, "["); L.caja(m, y, m + 3, y, "{"); L.caja(12, y, 17 - m, y, ")"); L.caja(m, y + 1, 17 - m, y + 1, "("); }
  L.caja(0, 11, 0, 13, "i"); L.pon(1, 11, "j"); L.pon(1, 13, "h"); L.caja(17, 11, 17, 13, "h"); L.pon(16, 11, "i"); L.pon(16, 13, "g");
  L.caja(3, 22, 14, 22, "(");
  // Una hojita asomada.
  pega(L, 12, 1, ["..ts", ".ssr", "sr.."]);
  return L.filas();
}

/* ═══ En la pared ═══ */
/** Un marco con volumen (de w × h, grueso g) y su marialuisa. */
function marco(L, w, h, g, luz = "{", medio = "]", base = "[", sombra = ")", fondo = "(") {
  L.caja(0, 0, w - 1, h - 1, base);
  for (let k = 0; k < g; k++) {
    const c = k === 0 ? [luz, sombra] : k === g - 1 ? [sombra, luz] : [medio, base];
    L.caja(k, k, w - 1 - k, k, c[0]); L.caja(k, k, k, h - 1 - k, c[0]); L.caja(k, h - 1 - k, w - 1 - k, h - 1 - k, c[1]); L.caja(w - 1 - k, k, w - 1 - k, h - 1 - k, c[1]);
  }
  for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) L.pon(x, y, fondo);
}
function cuadro() {
  const L = lienzo(24, 22);
  marco(L, 24, 22, 3);
  L.caja(3, 3, 20, 18, "C"); L.caja(3, 3, 20, 3, "E"); L.caja(3, 3, 3, 18, "E");
  // El atardecer: cielo, sol, corazón de nubes, montañas y su lago.
  const cielo = ["B", "B", "N", "N", "J", "J", "?", "?"];
  for (let y = 5; y <= 12; y++) L.caja(5, y, 18, y, cielo[y - 5]);
  pega(L, 6, 5, [".J.J.", "JJJII", "JJIIH", ".JIH.", "..H.."].map((f) => f.replace(/H/g, "w").replace(/I/g, "x")));
  pega(L, 13, 8, [".#?.", "#??!", "??!!", ".!!."]);
  for (let x = 5; x <= 18; x++) { const a = Math.round(12 - 2.4 * Math.abs(Math.sin((x - 3) * 0.42))), b = Math.round(14 - 1.6 * Math.abs(Math.sin((x + 2) * 0.5))); L.caja(x, a, x, 16, "M"); L.pon(x, a, "N"); L.caja(x, b, x, 16, "r"); L.pon(x, b, "s"); }
  L.caja(5, 16, 18, 16, "q"); L.caja(9, 15, 14, 16, "S"); L.caja(10, 15, 12, 15, "?"); L.pon(11, 16, "?");
  return L.filas();
}
function repisa() {
  const L = lienzo(40, 18);
  // La tabla, con su veta y sus dos ménsulas.
  L.caja(0, 13, 39, 13, "f"); L.caja(0, 14, 39, 14, "e"); L.caja(0, 15, 39, 15, "c"); for (let x = 1; x < 39; x++) if (hash(x >> 2, 5) > 0.55) L.pon(x, 14, "d"); L.pon(39, 13, "d"); L.pon(39, 14, "c");
  for (const x of [5, 32]) { L.caja(x, 16, x + 2, 16, "c"); L.caja(x, 17, x + 1, 17, "b"); L.pon(x, 16, "d"); }
  // Libros parados (y uno recostado).
  const libro = (x, y, w, a, b, c, t = "n") => { L.caja(x, y, x + w - 1, 12, b); L.caja(x, y, x, 12, a); L.caja(x + w - 1, y, x + w - 1, 12, c); L.caja(x, y + 2, x + w - 1, y + 2, t); L.caja(x, 11, x + w - 1, 11, t); };
  libro(2, 5, 3, "J", "I", "H"); libro(5, 6, 2, "B", "B", "A", "k"); libro(7, 4, 3, "?", "!", "9", "w"); libro(10, 7, 2, "N", "M", "L", "k");
  L.linea(12, 6, 14, 12, "s"); L.linea(13, 6, 15, 12, "r"); L.linea(14, 7, 16, 12, "q"); L.pon(13, 8, "o"); L.pon(14, 8, "o");
  // La plantita.
  pega(L, 17, 3, F("...ts...", ".ts.srt.", "tss.srsr", ".ssrsrr.", "..srrq..", ".888776.", "..8776..", "..8766..", "..7666..", "..6665.."));
  // El retrato con el corazón, y una velita con su taza.
  pega(L, 27, 5, F("ooonnnn", "o#CCCDm", "oCwCwDm", "nCwwwDm", "nCCwDEm", "nDDDDEm", "mmmmmml", ".l...l."));
  pega(L, 35, 8, F(".V..", ".W..", "NMML", "NMML", ".LK."));
  return L.filas();
}
function calendario() {
  const L = lienzo(19, 23);
  L.caja(0, 2, 18, 21, "C"); L.caja(18, 8, 18, 21, "E"); L.caja(0, 21, 18, 21, "E"); L.caja(1, 22, 17, 22, "F");
  L.caja(0, 2, 18, 7, "I"); L.caja(0, 2, 18, 2, "J"); L.caja(0, 2, 0, 7, "J"); L.caja(0, 7, 18, 7, "H"); L.caja(18, 3, 18, 7, "H");
  for (const x of [4, 13]) { L.caja(x, 0, x + 1, 3, "j"); L.caja(x + 1, 0, x + 1, 3, "h"); L.pon(x, 0, "k"); L.caja(x, 4, x + 1, 4, "G"); }
  // El mes en letritas y los días, con el de ustedes marcado con un corazón.
  L.caja(6, 5, 12, 5, "#"); L.pon(8, 5, "I"); L.pon(11, 5, "I");
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const x = 2 + c * 2 + (c > 3 ? 1 : 0), y = 10 + r * 3; if (r === 0 && c < 2) continue; L.pon(x, y, c === 0 ? "x" : "i"); L.pon(x, y + 1, c === 0 ? "J" : "j"); }
  L.caja(8, 14, 14, 18, "C"); pega(L, 9, 14, ["w.w", "wwx", "www", ".v."]);
  return L.filas();
}
function reloj() {
  const L = lienzo(19, 19);
  L.elipse(9.5, 9.5, 9.5, 9.5, "I"); 
  for (let y = 0; y < 19; y++) for (let x = 0; x < 19; x++) {
    const dx = x + 0.5 - 9.5, dy = y + 0.5 - 9.5, r = Math.hypot(dx, dy); if (r > 9.5) continue;
    const l = -dx - dy;
    if (r > 7.2) L.pon(x, y, r > 8.6 ? (l > 5 ? "J" : l < -5 ? "G" : "H") : l > 3 ? "J" : l < -4 ? "H" : "I");
    else L.pon(x, y, r > 6.4 ? (l > 2 ? "E" : "D") : l > 4 ? "D" : "C");
  }
  for (let h = 0; h < 12; h++) { const a = (h * Math.PI) / 6, m = h % 3 === 0; L.pon(9 + Math.sin(a) * 5.4, 9 - Math.cos(a) * 5.4, m ? "G" : "i"); if (m) L.pon(9 + Math.sin(a) * 4.6, 9 - Math.cos(a) * 4.6, "H"); }
  return L.filas();
}

/* ═══ Los tapetes ═══ */
/** Un tapete ovalado, de aros tejidos: cada aro mide dos cuadritos a lo ancho y uno a lo alto (se ve acostado en el piso). */
function ovalado(w, h, aro) {
  const L = lienzo(w, h), rx = w / 2, ry = h / 2, n = Math.floor(ry);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let k = -1; while (k < n && ((x + 0.5 - rx) / (rx - (k + 1) * 2.4)) ** 2 + ((y + 0.5 - ry) / (ry - (k + 1) * 0.92)) ** 2 <= 1) k++;
    if (k >= 0) L.pon(x, y, aro(k, x, y));
  }
  return L;
}
function alfombra() {
  const L = ovalado(67, 13, (k, x, y) => (k === 0 ? (y > 6 ? ")" : "[") : k === 1 ? "{" : k === 2 ? (x % 4 < 2 ? "#" : "[") : k === 3 ? "[" : (x + y * 2) % 6 === 0 ? "{" : "]"));
  pega(L, 30, 3, F(".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."));
  for (const x of [21, 43]) pega(L, x, 5, [".#.", "#[#", ".#."]);
  return L.filas();
}
function tapeteRedondo() {
  return ovalado(58, 12, (k, x, y) => (k === 0 ? (y > 5 ? ")" : "[") : k === 1 ? "{" : k === 2 ? "[" : k === 3 ? ((x >> 1) % 2 ? "#" : "]") : k === 4 ? "]" : "{")).filas();
}
function tapete() {
  const L = lienzo(33, 9);
  L.caja(2, 0, 30, 8, "["); L.caja(1, 1, 31, 7, "["); L.caja(0, 2, 32, 6, "[");
  L.caja(2, 0, 30, 0, "{"); L.caja(2, 8, 30, 8, ")"); L.caja(0, 6, 1, 6, ")"); L.caja(31, 6, 32, 6, ")"); L.caja(1, 7, 31, 7, ")");
  L.caja(2, 1, 30, 7, "]"); for (let x = 2; x <= 30; x += 2) { L.pon(x, 1, "["); L.pon(x, 7, "["); }
  for (const x of [3, 10, 17, 24]) pega(L, x + 0.5, 2, ["##.##", "#####", ".###.", "..#.."]);
  for (const x of [9, 16, 23]) { L.pon(x, 3, "["); L.pon(x, 5, "["); }
  return L.filas();
}

/* ═══ La sombrilla (41 × 53): ocho gajos con sus ondas, el poste y su base de piedra ═══ */
export function sombrilla() {
  const L = lienzo(41, 53);
  // El poste y sus varillas.
  L.caja(19, 14, 19, 50, "k"); L.caja(20, 14, 20, 50, "j"); L.caja(21, 14, 21, 50, "i"); L.caja(18, 24, 22, 24, "j"); L.caja(18, 25, 22, 25, "h"); L.caja(18, 40, 22, 40, "j"); L.caja(18, 41, 22, 41, "h");
  L.linea(12, 18, 18, 23, "i"); L.linea(28, 18, 22, 23, "h");
  // La base de piedra.
  L.caja(16, 49, 24, 49, "j"); L.caja(14, 50, 26, 50, "i"); L.caja(14, 50, 18, 50, "j"); L.caja(13, 51, 27, 51, "h"); L.caja(14, 52, 26, 52, "g");
  // La lona: cada gajo se abre desde la punta.
  const Y0 = 2, Y1 = 16, an = [-1.02, -0.76, -0.46, -0.155, 0.155, 0.46, 0.76, 1.02];
  for (let y = Y0; y <= Y1; y++) {
    const t = (y - Y0) / (Y1 - Y0), w = 20 * Math.pow(t, 0.62) + 0.7;
    for (let x = 0; x < 41; x++) {
      const q = (x - 20) / w; if (Math.abs(q) > 1) continue;
      let g = 0; while (g < 6 && q > an[g + 1]) g++;
      const en = (q - an[g]) / (an[g + 1] - an[g]), blanco = g % 2 === 1, costura = en < 0.12 / Math.max(0.3, t);
      const s = -q * 0.62 + (0.5 - en) * 0.5;
      L.pon(x, y, blanco ? (s > 0.1 ? "#" : s > -0.5 ? "C" : "D") : costura && t > 0.3 ? "{" : s > 0.18 ? "]" : s > -0.62 ? "[" : ")");
      // Las ondas de la orilla.
      if (y === Y1) { const h = en > 0.12 && en < 0.88 ? (en > 0.28 && en < 0.72 ? 2 : 1) : 0; for (let k = 1; k <= h; k++) L.pon(x, y + k, blanco ? (k === h ? "E" : "D") : k === h ? "(" : ")"); }
    }
  }
  L.caja(0, Y1, 40, Y1, ")", "[]"); L.caja(0, Y1, 40, Y1, "D", "#C");
  pega(L, 19, 0, ["{])", "[)("]);
  return L.filas();
}

/* ═══ El póster (24 × 32) y el micrófono (15 × 40) ═══ */
function poster() {
  const L = lienzo(24, 32);
  L.caja(0, 0, 23, 31, "["); L.caja(0, 0, 23, 0, "{"); L.caja(0, 0, 0, 31, "{"); L.caja(23, 0, 23, 31, ")"); L.caja(0, 31, 23, 31, "("); L.marco(2, 2, 21, 29, "]");
  // El disco, con sus surcos y su brillo, y la etiqueta de corazón.
  for (let y = 4; y < 20; y++) for (let x = 4; x < 20; x++) { const dx = x + 0.5 - 12, dy = y + 0.5 - 12, r = Math.hypot(dx, dy); if (r > 7.9) continue; const b = Math.abs(Math.atan2(dy, dx) + 2.3) < 0.32 || Math.abs(Math.atan2(dy, dx) - 0.84) < 0.32; L.pon(x, y, r > 3.4 ? (b ? "h" : Math.round(r) % 2 ? "%" : "&") : r > 2.6 ? "H" : "I"); }
  pega(L, 10, 10, ["#.#.".slice(0, 3), "###", ".#."]);
  // Notitas, las letras y sus estrellas.
  pega(L, 17, 3, [".##", ".#.", "##."]); pega(L, 4, 4, ["#", "#"]);
  pega(L, 3, 21, [".#..#...#.###.##.", "#.#.##.##.#.#.#.#", "###.#.#.#.#.#.##.", "#.#.#...#.#.#.#.#", "#.#.#...#.###.#.#"]);
  L.caja(6, 27, 17, 27, "{"); for (const [x, y] of [[1, 1], [22, 1], [1, 30], [22, 30]]) L.pon(x, y, "k");
  return L.filas();
}
const MICRO = F(
  ".........kji...",
  "........kjiih..",
  "........jkihh..",
  "........kjigh..",
  "........ihihg..",
  "........nommm..",
  ".......nn%&%...",
  ".......%&%%....",
  "......%&%%.....",
  "......%&%......",
  ".....hj%.......",
  ".....jih.......",
  ...Array.from({ length: 9 }, () => "......jh......."),
  ".....kjih......",
  ".....ihhg......",
  ...Array.from({ length: 13 }, () => "......jh......."),
  ".....kjih......",
  "....jiihhg.....",
  "...jiihhhgg....",
  "..iihhhhgggg...",
  "..g%%%%%%%%g...",
);

const VELITA = [".V.", ".VV", "VWU", "UWU", ".%."];
const p = (filas, extra = {}) => () => pix({ filas, ...extra });

export const COSITAS124 = {
  florero: p(FLORERO), taza: p(TAZA), libros_pila: p(LIBROS), portarretrato: p(RETRATO), frasco: p(FRASCO), tetera: p(TETERA), despertador: p(DESPERTADOR), juego_te: p(JUEGO_TE), rosita: p(ROSITA),
  velas: () => ({ ...pix({ filas: VELAS, capas: [[1, 1], [5, -1], [9, 2]].map(([x, y]) => ({ clase: "vela", x, y, f: VELITA })) }), brilla: { x: 24, y: 8, r: 60, c: "#ffcf7a", siempre: true } }),
  lamparita: p(LAMPARITA, { capas: [{ clase: "luz", pal: { L: "rgba(255,243,176,.34)", l: "rgba(255,243,176,.2)" }, f: F(".........", ".........", ".........", ".........", ".........", ".........", ".........", ".........", ".LLLLLLL.", ".LLLLLLL.", "lLLLLLLLl", "lLLLLLLLl", "lLLLLLLLl") }] }),
  radio: (v) => conVivo({ filas: RADIO }, v.arte, [], 0, -2),
  pecerita: (v) => conVivo({ filas: PECERITA }, v.arte),
  planta_chica: p(MACETITA, { capas: [{ clase: "hojas vx", f: HOJITAS }] }),
  pastel_cumple: () => ({ ...pix({ filas: PASTEL, capas: [[3, 0], [6, 0], [10, 0]].map(([x, y]) => ({ clase: "vela", x: x - 1, y: y - 2, f: [".V.", "VWU", ".U."] })) }), brilla: { x: 28, y: 2, r: 50, c: "#ffcf7a", siempre: true } }),
  regadera: p(REGADERA), regadera_j: p(REGADERA_J), escoba: p(ESCOBA), rastrillo: p(RASTRILLO), plumero: p(PLUMERO), cubeta_jabon: p(CUBETA),
  canasta_gatito: p(CANASTA, { pal: { c: "#a0634a", d: "#c4875c", e: "#dfac7c", f: "#f3cfa0", b: "#83503d", i: "#a49fb8", j: "#c6c1d6", k: "#dedbe9", h: "#7d7894" }, capas: [{ clase: "ojitos", p: [[6, 5, "g"], [7, 5, "g"], [10, 5, "g"], [11, 5, "g"]] }] }),
  pajarito: () => pix({ filas: jaula(), capas: [{ clase: "pajaro vx", x: 5, y: 8, f: PAJARO }] }),
  maceta: () => pix({ filas: maceta(), capas: [{ clase: "hojas vx", f: floresMaceta() }] }),
  colgante: () => pix({ filas: colganteMaceta(), capas: [{ clase: "hojas vx", f: colganteHojas() }] }),
  monstera: () => pix({ filas: monstera() }), arbusto: () => pix({ filas: arbusto() }),
  flores: () => pix({ filas: floresSuelo(), capas: [0, 1, 2].map((n) => ({ clase: `e${n} vx`, f: enFlor(n) })) }),
  cojin: p(COJIN), globo: p(F(...Array(34).fill("............")), { capas: [{ clase: "flota", f: [...Array(17).fill("............"), ...LISTON] }, { clase: "flota vx", f: GLOBO }] }),
  bote_patio: () => pix({ filas: botePatio() }),
  cuadro: () => pix({ filas: cuadro() }), repisa: () => pix({ filas: repisa() }), calendario: () => pix({ filas: calendario() }), reloj: (v) => conVivo({ filas: reloj() }, v.arte, [], -1, -1),
  alfombra: () => pix({ filas: alfombra() }), tapete_redondo: () => pix({ filas: tapeteRedondo() }), tapete: () => pix({ filas: tapete() }),
  sombrilla: () => pix({ filas: sombrilla() }), poster: () => pix({ filas: poster() }), microfono: p(MICRO),
};
