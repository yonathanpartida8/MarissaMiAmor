/**
 * LO QUE FALTABA POR DIBUJAR A MANO (Fase 124): el árbol del columpio, la parrilla, el farol, las luces y las guirnaldas,
 * las estrellas, el neón, el conejito, el perrito, la tortuga, el caballete con sus cuatro avances del cuadro, el corcho,
 * las toallas, el patito y la hielera. Todo cuadrito por cuadrito, con sus partes vivas (las mismas clases y el mismo
 * lugar) también en pixel: antes la copa, las colitas y los focos eran figuras lisas encima del pixel.
 */
import { pix } from "./pixel.js";
import { lienzo, hash } from "./lienzo.js";
import { conVivo } from "./cocina75.js";
import { F, pega, borde } from "./cositas124.js";

/** Cambia un grupo vivo del dibujo de antes por el suyo en pixel (lo demás queda igual). */
const cambia = (d, clase, nuevo) => ({ arte: (e, C) => d.arte(e, C).replace(new RegExp(`<g class="${clase}">[\\s\\S]*?</g>`), () => nuevo(e, C)) });
/** El dibujo de una capa suelta (para meterla en un dibujo de vectores). */
const suelta = (def) => pix(def).arte({}, def.color).replace(/^<svg[^>]*>/, `<g shape-rendering="crispEdges"${def.clase ? ` class="${def.clase}"` : ""}${def.en ? ` transform="translate(${def.en})"` : ""}>`).replace(/<\/svg>\s*$/, "</g>");

/* ═══ El árbol del columpio (68 × 91) ═══ */
const VERDE = { p: "#2c6650", q: "#4c9b72", r: "#69bf86", s: "#8bdaa8", t: "#bdf0cd" };
function troncoColumpio() {
  const L = lienzo(68, 91);
  // El tronco se abre abajo en raíces; la corteza, con sus vetas a lo largo.
  for (let y = 36; y <= 90; y++) {
    const b = y > 80 ? ((y - 80) / 10) ** 2 * 5 : 0, x0 = Math.round(30.5 - b), x1 = Math.round(38.5 + b);
    for (let x = x0; x <= x1; x++) { const t = (x - x0) / (x1 - x0), v = hash(x, Math.floor((y + x * 3) / 6)); L.pon(x, y, t < 0.14 ? "e" : t > 0.86 ? "b" : v > 0.8 ? "b" : v > 0.5 ? "c" : t < 0.45 ? "d" : "c"); }
  }
  L.elipse(34.5, 66, 2, 3, "2", "b"); L.pon(33, 64, "e"); L.pon(34, 63, "e");
  // La rama de la izquierda y la del columpio.
  for (let k = 0; k < 3; k++) { L.linea(31, 55 + k, 23, 50 + k, k === 0 ? "e" : k === 1 ? "d" : "b"); L.linea(38, 50 + k, 47, 44 + k * 0.7, k === 0 ? "e" : k === 1 ? "d" : "b"); }
  L.caja(44, 42, 59, 42, "e"); L.caja(44, 43, 60, 43, "d"); L.caja(44, 44, 59, 44, "b");
  for (const x of [46, 56]) { L.caja(x - 1, 42, x + 1, 42, "E"); L.caja(x - 1, 43, x + 1, 43, "D"); L.caja(x - 1, 44, x + 1, 44, "F"); }
  // Pastito al pie.
  for (const [x, f] of [[24, ["t..", "s.t", "rsr"]], [40, [".t.", "s.s", "rrs"]], [30, ["s.", "rs"]]]) pega(L, x, 91 - f.length, f);
  return L.filas();
}
/** Una copa de matas redondas: cada mata con su luz arriba, su sombra abajo y sus hojitas en la orilla. */
export function copa(w, h, bolas) {
  const L = lienzo(w, h);
  for (const [cx, cy, rx, ry] of bolas) for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, r = dx * dx + dy * dy, h1 = hash(x >> 1, (y + (x >> 1)) >> 1), h2 = hash((x + 40) >> 2, (y + 9) >> 1);
    if (r > 1 || (r > 0.88 && h1 > 0.6)) continue;
    const luz = -dx * 0.5 - dy * 0.85 + (h1 - 0.5) * 0.55 + (h2 - 0.5) * 0.35;
    L.pon(x, y, r > 0.84 && dy > 0.25 ? "p" : luz > 0.82 ? "t" : luz > 0.3 ? "s" : luz > -0.4 ? "r" : luz > -0.95 ? "q" : "p");
  }
  return L;
}
function copaColumpio() {
  const L = copa(68, 91, [[34, 26, 22, 22], [50, 30, 13, 13], [17.5, 29.5, 13, 13], [35, 36, 14, 11], [26, 20, 12, 11], [42, 17, 12, 12], [32, 12, 13, 11], [24, 34, 9, 8], [45, 32, 9, 8]]);
  for (const [x, y] of [[16, 22], [37, 14], [50, 32], [27, 34], [43, 22], [13, 34], [29, 7]]) { L.caja(x - 1, y - 1, x + 3, y + 3, "q", "rst"); pega(L, x, y - 2, ["..b.t", ".b.ts", "xxw..", "#xww.", "xwwv.", ".wv.."]); }
  return L.filas();
}
function columpio() {
  const L = lienzo(68, 91);
  for (let y = 44; y <= 74; y++) { L.pon(46, y, y % 3 ? "E" : "F"); L.pon(56, y, y % 3 ? "E" : "F"); }
  L.caja(43, 74, 59, 74, "J"); L.caja(43, 75, 59, 75, "I"); L.caja(43, 76, 59, 76, "H"); L.caja(44, 77, 58, 77, "G");
  for (const x of [46, 56]) { L.pon(x, 74, "k"); L.pon(x, 77, "F"); }
  return L.filas();
}

/* ═══ La parrilla (27 × 30), el farol (14 × 46) ═══ */
export function parrilla() {
  const L = lienzo(27, 30);
  // Las patas de tubo, su repisa y sus ruedas.
  for (const [x0, x1] of [[8, 4], [18, 22]]) { L.linea(x0, 17, x1, 28, "h"); L.linea(x0 + 1, 17, x1 + 1, 28, x0 < 13 ? "i" : "g"); }
  L.caja(13, 18, 13, 28, "i"); L.caja(14, 18, 14, 28, "g");
  L.caja(6, 23, 20, 23, "j"); L.caja(6, 24, 20, 24, "h");
  L.elipse(4.5, 28, 2.4, 2.4, "&", "%"); L.pon(4, 27, "j"); L.elipse(22.5, 28, 2.4, 2.4, "&", "%"); L.pon(22, 27, "j"); L.caja(12, 29, 15, 29, "%");
  // La olla roja, con su brillo, su aro y su respiradero.
  for (let y = 9; y <= 18; y++) { const w = 12.4 * Math.sqrt(Math.max(0, 1 - ((y - 8) / 11) ** 2)); for (let x = 0; x < 27; x++) { const q = (x + 0.5 - 13.5) / w; if (Math.abs(q) > 1) continue; L.pon(x, y, q < -0.72 ? "x" : q < -0.5 ? "x" : q > 0.62 ? "v" : y > 16 ? "v" : "w"); } }
  L.caja(4, 10, 5, 13, "J"); L.pon(5, 14, "J"); L.caja(12, 13, 14, 13, "j"); L.caja(12, 14, 14, 14, "h"); L.caja(13, 15, 13, 15, "g");
  // La reja, con las brasas asomándose, y sus asas.
  L.elipse(13.5, 7, 13, 3.6, "%", "h"); L.elipse(13.5, 7, 11.6, 2.5, "0");
  for (let x = 3; x < 24; x++) for (let y = 5; y <= 8; y++) if (L.en(x, y) === "0") L.pon(x, y, x % 2 ? (y % 2 ? "i" : "h") : hash(x, y) > 0.55 ? "U" : hash(x, y) > 0.3 ? "T" : "0");
  for (let x = 1; x < 26; x++) { let y = 11; while (y > 6 && !"h%".includes(L.en(x, y))) y--; }
  L.caja(0, 8, 0, 11, "d"); L.caja(26, 8, 26, 11, "b");
  return L.filas();
}
const COMIDA = [{ clase: "comida", x: 5, y: 3, f: F("..?!!!!!...ddddd..", ".?!!n!!n9.edcddcb.", ".!!n!!n!9.dcddcdb.", "..99999...bbbbbb..") }, { clase: "vapor", x: 8, y: -5, pal: { "#": "rgba(255,255,255,.85)" }, f: [".#.....#..", "#.....#...", "#.....#...", ".#.....#..", "..#.....#.", ".#.....#..", "#.....#..."] }];
export function farol() {
  const L = lienzo(14, 46);
  L.caja(6, 0, 7, 0, "i"); L.pon(6, 1, "j"); L.pon(7, 1, "h"); L.caja(5, 2, 8, 2, "h"); L.pon(5, 2, "i"); L.caja(4, 3, 9, 3, "h"); L.pon(4, 3, "i"); L.caja(2, 4, 11, 4, "g"); L.caja(2, 4, 6, 4, "i"); L.caja(1, 5, 12, 5, "%"); L.caja(1, 5, 4, 5, "h");
  // El farol de vidrio (más angosto abajo), con su foco.
  for (let y = 6; y <= 13; y++) { const m = y > 11 ? 4 : y > 8 ? 3 : 2; for (let x = m; x <= 13 - m; x++) L.pon(x, y, x === m || x === 13 - m ? (x === m ? "h" : "g") : x === m + 1 ? "#" : y > 11 ? "o" : "?"); L.pon(6, y, y < 8 || y > 11 ? "h" : "W"); L.pon(7, y, y < 8 || y > 11 ? "g" : "W"); }
  L.caja(6, 8, 7, 11, "W"); L.caja(5, 9, 8, 10, "W"); L.caja(6, 9, 7, 10, "#");
  L.caja(4, 14, 9, 14, "h"); L.pon(4, 14, "i"); L.caja(5, 15, 8, 15, "g"); L.caja(4, 16, 9, 16, "h"); L.pon(4, 16, "j"); L.pon(9, 16, "g");
  // El poste, con sus anillos, y su pie.
  L.caja(6, 17, 6, 41, "i"); L.caja(7, 17, 7, 41, "g"); for (const y of [20, 30, 38]) { L.caja(5, y, 8, y, "h"); L.pon(5, y, "j"); L.caja(5, y + 1, 8, y + 1, "g"); }
  L.linea(3, 18, 6, 21, "h"); L.pon(3, 17, "i"); L.linea(10, 18, 7, 21, "g"); L.pon(10, 17, "h");
  L.caja(5, 42, 8, 42, "h"); L.pon(5, 42, "j"); L.caja(4, 43, 9, 43, "h"); L.caja(4, 43, 5, 43, "i"); L.caja(3, 44, 10, 44, "g"); L.caja(3, 44, 5, 44, "h"); L.caja(2, 45, 11, 45, "%");
  return L.filas();
}

/* ═══ Focos, estrellas y neón ═══ */
const FOCOS = [["J", "I", "H"], ["W", "V", "U"], ["Q", "B", "A"], ["t", "s", "r"], ["N", "M", "L"], ["8", "U", "T"], ["J", "I", "H"]];
const foquito = ([a, b, c]) => [".g.", "hgh", `${a}${b}${b}`, `#${b}${b}`, `${a}${b}${c}`, `.${c}.`];
/** El cablecito que cuelga entre dos puntas. */
const cable = (x0, y0, x1, y1, baja, c = "g") => { const r = [], n = x1 - x0; let ay = null; for (let x = x0; x <= x1; x++) { const t = (x - x0) / n, y = Math.round(y0 + (y1 - y0) * t + baja * 4 * t * (1 - t)); r.push([x, y, c]); if (ay != null && Math.abs(ay - y) > 1) for (let k = Math.min(ay, y) + 1; k < Math.max(ay, y); k++) r.push([x, k, c]); ay = y; } return r; };
const VACIO = (w, h) => Array(h).fill(".".repeat(w));
const alto = (cab, x) => cab.find((q) => q[0] === x)[1];
function guirnalda() {
  const cab = cable(0, 1, 59, 1, 5.6);
  return pix({ filas: VACIO(60, 15), capas: [{ clase: "hilo", p: [...cab, ...cab.filter(([x]) => x % 5 === 2).map(([x, y]) => [x, y, "i"])] }, { clase: "hilo", p: [[0, 0, "n"], [0, 1, "n"], [59, 0, "n"], [59, 1, "m"]] }, ...[5, 13, 21, 30, 39, 47, 54].map((x, i) => ({ clase: `foco f${i % 3}`, x: x - 1, y: alto(cab, x), f: foquito(FOCOS[i]) }))] });
}
const estrella = (n, [a, b, c]) => (n === 9 ? ["....a....", "...aab...", "...abb...", "aaaabbbbc", ".aabbbbc.", "..abbbc..", "..abbbc..", ".aabcbcc.", ".ac...cc."] : n === 7 ? ["...a...", "..aab..", "aaabbbc", ".abbbc.", ".abbbc.", ".ab.cc."] : ["..a..", "aabbc", ".abc.", ".a.c."]).map((f) => f.replace(/[abc]/g, (k) => ({ a, b, c })[k]));
function estrellas() {
  return pix({ filas: VACIO(28, 20), capas: [["tilin", 2, 2, 9, ["?", "!", "9"]], ["tilin d2", 18, 2, 7, ["J", "I", "H"]], ["tilin d3", 11, 12, 7, ["N", "M", "L"]]].map(([clase, x, y, n, c]) => ({ clase: clase + " vx", x, y, f: estrella(n, c) })) });
}
function estrellasLuz() {
  const cab = cable(1, 2, 36, 2, 4.4, "F");
  return pix({ filas: VACIO(38, 15), capas: [{ clase: "hilo", p: cab }, ...[[5, ["?", "!", "9"]], [11, ["J", "I", "H"]], [18, ["#", "?", "o"]], [24, ["N", "M", "L"]], [31, ["Q", "S", "R"]]].map(([x, c], i) => ({ clase: "foco", x: x - 3, y: alto(cab, x), f: ["...F...", ...estrella(7, c)], t: 0, d: i }))] });
}
function luces(v) {
  const L = lienzo(67, 50), cab = cable(3, 6, 63, 6, 8);
  for (const x of [1, 63]) {
    for (let y = 5; y <= 49; y++) for (let k = 0; k < 3; k++) L.pon(x + k, y, k === 0 ? "e" : k === 2 ? "b" : hash(x + k, y >> 2) > 0.6 ? "c" : "d");
    L.caja(x, 3, x + 2, 3, "f"); L.pon(x + 1, 2, "f"); L.caja(x, 4, x + 2, 4, "c"); L.caja(x, 6, x + 2, 6, "h"); L.pon(x, 6, "j");
    for (const y of [14, 40]) L.caja(x, y, x + 2, y, "c");
    pega(L, x - 1, 47, ["t...s", "s.ts.", "rsrrs"].map((f) => f.slice(0, 5)));
  }
  const xs = [8, 13, 18, 23, 28, 33, 38, 43, 48, 53, 58], c = [["#", "J", "I"], ["#", "Q", "B"], ["#", "t", "s"], ["#", "?", "V"]];
  const viejo = v.arte({}, null), luz = [...viejo.matchAll(/<circle class="luz"[^>]*>/g)].map((m) => m[0]).join("");
  return conVivo({ filas: L.filas(), capas: [{ clase: "hilo", p: cab }, ...xs.map((x, i) => ({ clase: `foco f${(i + 1) % 3}`, x: x - 1, y: alto(cab, x) + 1, f: [".g.", ...[`${c[i % 4][0]}${c[i % 4][1]}${c[i % 4][2]}`, `${c[i % 4][1]}${c[i % 4][1]}${c[i % 4][2]}`], `.${c[i % 4][2]}.`] }))], vivo: () => luz });
}
function neon() {
  const L = lienzo(35, 19), P = lienzo(35, 19);
  // La placa de acrílico, con sus cuatro tornillos y su cable.
  P.marco(0, 1, 34, 17, "i"); P.caja(1, 2, 33, 16, "&"); P.caja(1, 2, 33, 2, "h"); P.caja(1, 2, 1, 16, "h"); P.caja(1, 16, 33, 16, "%"); for (let k = 0; k < 6; k++) { P.pon(26 + k, 3 + 0, "h"); P.linea(20 + k, 3, 14 + k, 15, k === 2 ? "h" : "&"); }
  for (const [x, y] of [[2, 3], [32, 3], [2, 15], [32, 15]]) P.pon(x, y, "k");
  const c = "J";
  pega(L, 4, 6, [".JJ.JJ.", "J..J..J", "J.....J", ".J...J.", "..J.J..", "...J..."]);
  L.caja(14, 4, 14, 13, c); L.caja(14, 13, 17, 13, c); // L
  pega(L, 18, 8, [".JJ.", "J..J", "J..J", "J..J", "J..J", ".JJ."]); // o
  pega(L, 23, 8, ["J...J", "J...J", "J...J", ".J.J.", ".J.J.", "..J.."]); // v
  pega(L, 28, 8, [".JJ.", "J..J", "JJJJ", "J...", "J..J", ".JJ."].map((f) => f)); // e
  return pix({ filas: P.filas(), pal: { "~": "#e0457f" }, capas: [{ clase: "tubo", x: -1, y: -1, f: borde(L.filas(), "~") }] });
}

/* ═══ Los animalitos ═══ */
const PERRITO = F(
  "......................",
  "......................",
  "..............{{]]....",
  "............){{]]][)..",
  "...........))]{]]][)).",
  "..........()){]]]][))(",
  "..........())]]]]][)((",
  "..........()]%]]]%[)((",
  "..........()]%]]]%[)((",
  "..........()JJ{{{JJ)(.",
  "...........(]{%%%{[)..",
  "...{{{{]]]][({{%{{[...",
  "..{{]]]]]]]][IIIIIH...",
  ".{{]]]]]][]]]{HooH)...",
  ".{]]]]][[[]]]]{nn)....",
  ".]]][[[[[[[[]][[).....",
  ".][[)[[)))[[[[[)......",
  ".{])).[)..{]).[)......",
  ".{]).[[)..{]).[)......",
  ".{{])((...{{])((......",
);
const COLA = F(".{]..", "{][..", "{[)..", ".{[).", "..{[)", "...[)");
const CONEJITO = F(
  "................", "................", "................", "................", "................", "................", "................",
  "..{{{{{]]]......",
  ".{{{]]]]]][.....",
  ".{{%]]]]%][)....",
  ".{{%]]]]%][)....",
  ".{JJ]II]JJ[)....",
  "..{]]H]]][).....",
  ".{{{]]]][[[)....",
  "{{]]]]]]][[[)...",
  "{]]]{{]]]][[)#k.",
  "{]]{{]]]]][[)kkj",
  "{]]]]]]]][[))ij.",
  "]{{]][[{{][)....",
  ".{]])))){]])....",
);
const OREJAS = F("..{]...{]..", ".{]]).{]]).", ".{J]).{J]).", ".{I]).{I]).", ".{I]).{I]).", ".{I]).{I]).", ".{J]).{J]).", ".{J]).{J]).", "..{)...{)..");
const TORTUGA = F(
  ".....ttttss........",
  "...tttsqsssrr......",
  "..ttsqtttsqrrr.....",
  ".ttsqttsssrqrrq....",
  ".tsqstsssrrsqrq....",
  "ttqsssqrrrqrrqrq...",
  "tsqssrqqqqqrrqrq...",
  "sssqrrqrrrqrqqqp...",
  "qEDDDDDEEEEEEFFp...",
  "...FFFFFFFFFF......",
  "...................",
  "...................",
);

/* ═══ El caballete (25 × 41) y sus cuatro avances ═══ */
function caballete() {
  const L = lienzo(25, 41);
  // Las tres patas y la perilla.
  L.caja(12, 27, 13, 38, "b"); L.pon(12, 38, "a"); L.pon(13, 38, "a");
  for (let y = 2; y <= 40; y++) { const a = Math.round(11 - ((y - 2) / 38) * 8.5), b = 24 - a; L.pon(a, y, "e"); L.pon(a + 1, y, "c"); L.pon(b - 1, y, "d"); L.pon(b, y, "b"); }
  L.caja(11, 0, 13, 0, "e"); L.caja(11, 1, 13, 4, "d"); L.caja(11, 1, 11, 4, "e"); L.caja(13, 1, 13, 4, "b"); L.pon(12, 3, "o");
  // El lienzo, con su bastidor.
  L.caja(3, 5, 21, 26, "C"); L.caja(3, 5, 21, 5, "#"); L.caja(21, 5, 21, 26, "E"); L.caja(3, 26, 21, 26, "E"); L.caja(3, 5, 3, 26, "#");
  // La repisa: godete con pinturas, pincel y un trapito.
  L.caja(1, 27, 23, 27, "f"); L.caja(1, 28, 23, 28, "d"); L.caja(1, 29, 23, 29, "b"); L.caja(15, 25, 21, 26, "k"); L.caja(15, 26, 21, 26, "j"); for (const [x, c] of [[16, "w"], [18, "A"], [20, "!"]]) L.pon(x, 25, c);
  L.linea(4, 26, 9, 24, "d"); L.pon(9, 24, "j"); L.pon(10, 24, "I"); L.pon(11, 23, "I");
  L.caja(4, 33, 20, 33, "d"); L.caja(4, 34, 20, 34, "b");
  return L.filas();
}
const cielo = (L, cs) => cs.forEach((c, y) => L.caja(0, y, 16, y, c));
const cuadroP = (f) => { const L = lienzo(17, 19); f(L); return L.filas().slice(0, 18); };
const P0 = cuadroP((L) => { for (const [x, y] of [[3, 4], [4, 3], [6, 3], [7, 4], [8, 6], [6, 8], [4, 8], [2, 6], [2, 14], [4, 12], [6, 11], [8, 13], [10, 14], [12, 12], [14, 11], [11, 5], [13, 5], [12, 7]]) L.pon(x, y, "i"); for (const [x, y] of [[5, 2], [2, 5], [8, 5], [5, 9], [3, 13], [7, 12], [9, 14], [13, 11], [11, 13]]) L.pon(x, y, "j"); });
const colinas = (L, a, b, c, y0) => { for (let x = 0; x < 17; x++) { const y = Math.round(y0 - 1.6 * Math.sin((x + 1) * 0.55)); L.caja(x, y, x, 18, b); L.pon(x, y, a); if (hash(x, 4) > 0.6) L.pon(x, y + 2, c); } };
const P1 = cuadroP((L) => { cielo(L, ["B", "B", "B", "S", "S", "Q", "Q", "Q", "Q", "Q", "Q", "Q"]); L.caja(3, 3, 7, 3, "#"); L.caja(2, 4, 8, 4, "k"); colinas(L, "t", "s", "t", 11); for (let x = 0; x < 17; x++) for (let y = 13; y < 18; y++) if (hash(x, y) > (18 - y) / 6) L.pon(x, y, "C"); });
const P2 = cuadroP((L) => { cielo(L, ["M", "N", "N", "J", "J", "8", "8", "?", "?", "?", "?", "?"]); L.elipse(12, 6.5, 2.6, 2.6, "W", "V"); pega(L, 3, 3, ["#.#", "###", ".#."]); colinas(L, "s", "r", "t", 11); colinas(L, "r", "q", "s", 14); for (const [x, y, c] of [[2, 15, "I"], [6, 16, "#"], [9, 15, "I"], [13, 16, "?"], [15, 14, "I"]]) { L.pon(x, y, c); L.pon(x, y + 1, "p"); } });
/** Ustedes dos: ella de cabello largo, él de cabello negro, y su corazón. */
const P3 = cuadroP((L) => {
  cielo(L, ["J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J", "J"]); for (let x = 0; x < 17; x += 4) for (let y = 1; y < 18; y += 4) L.pon(x + ((y >> 2) % 2) * 2, y, "#");
  pega(L, 7, 1, ["w.w", "wwx", ".w."].map((f) => f));
  pega(L, 1, 4, ["..333..", ".33343.", ".3fff33", "33%f%33", "33ffe33", "33JfI33", "33.f.33", ".IIIII3", "IIJIIIH", "IJIIIIH", "IIIIIHH", "IIIIIHH", "IIIIIHH", "IIIIIHH"]);
  pega(L, 9, 4, [".1111..", "111111.", "1eeee1.", ".%ee%..", ".eedde.", ".edvde.", "..dd...", ".AABAA.", "ABAAAAz", "ABAAAAz", "AAAAAzz", "AAAAAzz", "AAAAAzz", "AAAAAzz"]);
});

/* ═══ El corcho (32 × 24), las toallas, el patito y la hielera ═══ */
function corcho() {
  const L = lienzo(32, 24);
  L.caja(0, 0, 31, 23, "d"); L.caja(0, 0, 31, 0, "f"); L.caja(0, 0, 0, 23, "e"); L.caja(1, 1, 30, 1, "e"); L.caja(31, 0, 31, 23, "b"); L.caja(0, 23, 31, 23, "b"); L.caja(1, 22, 30, 22, "c"); L.caja(30, 1, 30, 22, "c");
  for (let y = 2; y <= 21; y++) for (let x = 2; x <= 29; x++) L.pon(x, y, y === 2 || x === 2 ? "c" : hash(x, y) > 0.9 ? "c" : hash(x, y * 3) > 0.88 ? "e" : "8");
  const sombra = (x, y, w, h) => L.caja(x + 1, y + 1, x + w, y + h, "7");
  // Una foto de ustedes, un atardecer, una notita, un boleto y una estrella.
  sombra(4, 4, 8, 9); pega(L, 4, 4, ["CCCwCCCC", "CPPPPPPC", "CP3PP1PC", "C33P11PC", "C3fPe1PC", "CJIIAAPC", "CIIIAAzC", "CCCCCCCC", "CCCCCCCE"]);
  sombra(14, 3, 8, 8); pega(L, 14, 3, ["CCCACCCC", "CNNNNNNC", "CJJ??JJC", "C8????8C", "CRRSSRRC", "CRSSRRRC", "CCCCCCCC", "CCCCCCCE"]);
  sombra(24, 5, 5, 6); pega(L, 24, 5, ["??x??", "?iii?", "?????", "?ii??", "?????", "!!!!9"]);
  sombra(4, 15, 11, 5); pega(L, 4, 15, ["JJJJJMJJJJJ", "JGGGJJJGGGJ", "J.JJJwJwJJJ".replace(".", "G"), "JGGJJwwwJGJ", "IIIIIIwIIII"]);
  sombra(18, 13, 9, 7); pega(L, 18, 13, ["ttttwtttt", "tttt?tttt", "tt?????tt", "ttt???ttt", "ttt?t?tts", "tttttttss", "sssssssss"]);
  // El hilito rojo que une las fotos.
  for (const [x, y] of [[8, 5], [10, 6], [12, 6], [15, 5]]) L.pon(x, y, "w", "78eCc");
  return L.filas();
}
function toallas() {
  const L = lienzo(22, 27);
  L.caja(0, 1, 21, 1, "k"); L.caja(0, 2, 21, 2, "i"); L.caja(0, 3, 21, 3, "h"); for (const x of [0, 20]) { L.caja(x, 0, x + 1, 4, "j"); L.caja(x + 1, 0, x + 1, 4, "h"); L.pon(x, 0, "k"); }
  // Dos toallas dobladas sobre el tubo: la larga y la chica, con sus pliegues, su cenefa y su fleco.
  const toalla = (x0, x1, y1, claro) => {
    for (let y = 1; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = (x - x0) / (x1 - x0), pl = Math.sin(x * 1.1 + (claro ? 1 : 0)); L.pon(x, y, y === 1 ? "{" : x === x0 ? (claro ? "{" : "]") : x === x1 ? ")" : pl > 0.55 ? (claro ? "{" : "]") : pl < -0.7 && y > 4 ? (claro ? "[" : ")") : claro ? "]" : "["); }
    L.caja(x0, 2, x1, 2, claro ? "{" : "]"); L.caja(x0, 4, x1, 4, claro ? "[" : ")");
    for (const y of [y1 - 5, y1 - 3]) L.caja(x0, y, x1, y, "#"); L.caja(x0, y1 - 4, x1, y1 - 4, claro ? "[" : ")"); for (let x = x0 + 1; x < x1; x += 2) L.pon(x, y1 - 4, "#");
    for (let x = x0; x <= x1; x++) L.pon(x, y1 + 1, (x - x0) % 2 ? "." : claro ? "[" : ")");
  };
  toalla(2, 11, 25, false); L.caja(11, 5, 11, 20, "("); toalla(11, 19, 18, true);
  return L.filas();
}
const PATITO = F(
  "......????...",
  ".....??!!!!..",
  "....??!%#!!..",
  "....?!!%%!UU.",
  "....?!!!!UUUU",
  "?...!I!!!TT..",
  "??.?!!!!!9...",
  "?!?!!??!!!9..",
  "?!!!?!!!9!!9.",
  "!!!!!999!!!9.",
  "9!!!!!!!!!99.",
  ".9!!!!!!!99..",
  "..99999999...",
);
function hielera() {
  const L = lienzo(22, 16);
  L.caja(1, 6, 20, 14, "["); L.caja(1, 6, 20, 6, ")"); L.caja(1, 7, 20, 7, "]"); L.caja(1, 7, 1, 14, "{"); L.caja(20, 7, 20, 14, ")"); L.caja(18, 8, 19, 14, ")", "[]");
  L.caja(1, 10, 20, 12, "C"); L.caja(1, 10, 20, 10, "#"); L.caja(1, 12, 20, 12, "j"); L.caja(18, 10, 20, 12, "j"); L.caja(2, 15, 19, 15, "("); L.caja(1, 14, 20, 14, ")");
  // El cierre, su copo de nieve, el desagüe y las asas.
  L.caja(9, 6, 12, 8, "j"); L.caja(9, 6, 12, 6, "k"); L.caja(12, 6, 12, 8, "h"); L.pon(10, 8, "h"); L.pon(11, 8, "h");
  pega(L, 3, 9, ["R.R.R", ".RRR.", "RRRRR", ".RRR.", "R.R.R"].map((f) => f.replace(/R/g, "S"))); L.pon(5, 11, "#");
  L.caja(16, 13, 17, 13, "j"); L.caja(0, 8, 0, 11, "i"); L.caja(21, 8, 21, 11, "h");
  return L.filas();
}
const TAPA_H = F(".....kkkkkkkkkkkk.....", "....kk..........ih....", "....k............h....", "#################kkkjj", "#CCCCCCCCCCCCCkkkkjjji", "iiiiiiiiiiiiiiiiihhhhh");

/* ═══ La lumbre de la chimenea y la ropa de la lavadora ═══ */
const LUMBRE = [
  F("......U......", ".....UU...U..", ".U...UVU.UU..", ".UU.UUVU.UU..", "..U.UVVUUUU..", ".UUUUVVVUVU..", ".UVUVVWVVVUU.", "UUVVVWWVVVVU.", "UVVVWWWWVVVU.", "UVVWWWWWWVVUU", "UVVWW##WWVVVU", ".UVW####WWVU.", ".UVVW##WWVVU.", "..UVVWWWVVU.."),
  F("...U.........", "...UU...U....", "...UVU..UU...", "U..UVUU.UVU..", "UU.UVVU.UVU..", ".UUUVVVUUVUU.", ".UVVVWVVVVVU.", ".UVVWWWVVVVU.", "UUVVWWWWVVVUU", "UVVWWWWWWVVVU", "UVVW###WWWVVU", ".UVWW###WWVU.", ".UVVWW#WWVVU.", "..UVVWWWVVU.."),
  F(".......U.....", ".U....UU.....", ".UU..UVU...U.", "..UU.UVVU.UU.", "..UVUUVVUUVU.", ".UUVUVVVUVVU.", ".UVVVVWVVVU..", "UUVVWWWVVVUU.", "UVVVWWWWVVVU.", "UVWWWWWWWVVUU", "UVVWW###WWVVU", ".UVWW###WWVU.", ".UVVWW#WWVVU.", "..UVVWWWVVU.."),
];
const lumbre = `<g class="fuego">${LUMBRE.map((f, i) => suelta({ filas: f, clase: `px3-${i + 1}`, en: "62 112" })).join("")}</g>`;
const ROPA = F("....IIII....", "..JIIIIHH?..", ".JIIIIHH?!!.", ".JIII#H?!!!.", "BBIIH#?!!!9A", "BBBH##?!!9AA", "QBBA###99AAA", "QBBAM##NMMAz", ".BAMNNNMMMz.", ".AMNNNMMMMz.", "..MNNMMMLL..", "....MMLL....");

/* ═══ La hamaca (53 × 34): los postes, las cuerdas, la tela a rayas y sus flecos ═══ */
const curva = (x, y0, hondo) => { const t = (x - 8.5) / 35; return y0 + hondo * 4 * t * (1 - t); };
function hamaca() {
  const L = lienzo(53, 34);
  for (const x of [1, 49]) {
    for (let y = 3; y <= 32; y++) for (let k = 0; k < 3; k++) L.pon(x + k, y, k === 0 ? "e" : k === 2 ? "b" : hash(x + k, y >> 2) > 0.62 ? "c" : "d");
    L.caja(x, 2, x + 2, 2, "f"); L.pon(x + 1, 1, "f"); L.caja(x, 33, x + 2, 33, "a"); L.caja(x, 6, x + 2, 8, "E"); L.caja(x, 6, x + 2, 6, "D"); L.caja(x, 8, x + 2, 8, "F");
    pega(L, x - 1, 32, ["t...s", "sr.rs"]);
  }
  for (const m of [0, 1]) for (const [x, y] of [[8, 16], [10, 15], [12, 15]]) L.linea(m ? 49 : 3, 7, m ? 52 - x : x, y, y === 16 ? "F" : "D");
  // El fondo de la tela (lo de atrás, en sombra).
  for (let x = 8; x <= 44; x++) { const a = Math.round(curva(x, 14.4, 2.6)), b = Math.round(curva(x, 15.6, 8)); L.caja(x, a, x, b, ")"); L.pon(x, a, "]"); L.pon(x, a + 1, "["); if (Math.floor(x / 3) % 2) L.caja(x, a + 2, x, b, "("); }
  return L.filas();
}
function telaHamaca(e, C) {
  const L = lienzo(53, 34);
  for (let x = 8; x <= 44; x++) {
    const a = Math.round(curva(x, 15.6, 3.6)), b = Math.round(curva(x, 16, 9)), blanca = Math.floor((x + 1) / 3) % 2;
    for (let y = a; y <= b; y++) L.pon(x, y, y === a ? (blanca ? "#" : "{") : y >= b - 1 && b - a > 2 ? (blanca ? "E" : ")") : x > 36 ? (blanca ? "D" : "[") : x < 18 ? (blanca ? "#" : "]") : blanca ? "C" : "[");
    if (x % 2 === 0 && x > 10 && x < 43) { L.pon(x, b + 1, "D"); L.pon(x, b + 2, blanca ? ")" : "D"); }
  }
  for (const x of [7, 45]) L.caja(x, 15, x, 16, "E");
  return pix({ filas: borde(L.filas(), "(") }).arte(e, C).replace(/<svg[^>]*>/, '<svg viewBox="0 0 212 136" aria-hidden="true" shape-rendering="crispEdges"><g transform="translate(-4 -4)">').replace("</svg>", "</g></svg>");
}

const p = (filas, extra = {}) => () => pix({ filas, ...extra });
export const VIVOS124 = {
  arbol: () => pix({ filas: troncoColumpio(), pal: VERDE, capas: [{ clase: "columpio", f: columpio() }, { clase: "copa vx", f: copaColumpio() }] }),
  parrilla: () => pix({ filas: parrilla(), capas: COMIDA }),
  farol: (v) => conVivo({ filas: farol() }, v.arte),
  guirnalda, estrellas, estrellas_luz: estrellasLuz, luces, neon,
  perrito: p(PERRITO, { capas: [{ clase: "cola vx", x: 0, y: 6, f: COLA }, { clase: "lengua", p: [[15, 11, "I"], [16, 11, "H"], [15, 12, "I"], [16, 12, "H"], [15, 13, "H"]] }] }),
  conejito: p(CONEJITO, { capas: [{ clase: "orejas vx", x: 1, y: 0, f: OREJAS }] }),
  tortuga: p(TORTUGA, { pal: { 1: "#94dfbd", 2: "#5fa88a", 3: "#c4f5de", 4: "#2f6b58" }, capas: [{ clase: "patas vx", x: 0, y: 2, f: F("...................", "...............311..", "..............311%1.", "..............111%1.", "..............1111I.", "...............211..", "...................", "..311.....311.......", "..111.....111.......", "..222.....222.......") }] }),
  caballete: p(caballete(), { capas: [P0, P1, P2, P3].map((f, i) => ({ clase: "p" + i, x: 4, y: 6, f })) }),
  corcho: () => pix({ filas: corcho() }), toallero: () => pix({ filas: toallas() }), patito: p(PATITO),
  hielera: () => pix({ filas: hielera(), capas: [{ clase: "tapa", x: 0, y: 1, f: TAPA_H }] }),
  hamaca: () => ({ ...pix({ filas: hamaca() }), frente: telaHamaca }),
  chimenea: (v) => cambia(v, "fuego", () => lumbre),
  lavadora: (v) => cambia(v, "tambor", () => suelta({ filas: ROPA, clase: "tambor", en: "25 52" })),
  lavabo: (v) => ({ arte: (e, C) => v.arte(e, C).replaceAll("#b39a8a", "#a9a6c0") }),
};
