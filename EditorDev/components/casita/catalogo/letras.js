/**
 * LETRITAS EN PIXEL (Fase 119): una letra de 3×5 cuadritos (como las de los juegos de antes), para que los letreros se
 * lean igual en la casita, en el 3D y en las miniaturas (una letra de verdad se desbarata al hacerse pixel).
 * Sólo mayúsculas, números y unos signos; lo demás se vuelve espacio. Las letras siempre se DIBUJAN (cuadritos), nunca
 * se meten como texto ni como HTML.
 */
const F = {
  A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"],
  D: ["##.", "#.#", "#.#", "#.#", "##."], E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."],
  G: [".##", "#..", "#.#", "#.#", ".##"], H: ["#.#", "#.#", "###", "#.#", "#.#"], I: ["###", ".#.", ".#.", ".#.", "###"],
  J: ["..#", "..#", "..#", "#.#", ".#."], K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
  // (La M, la N y la W más anchas: de 3 se confundían con la H.)
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"], N: ["#..#", "##.#", "#.##", "#..#", "#..#"], Ñ: ["####", "....", "##.#", "#.##", "#..#"],
  O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."], Q: [".#.", "#.#", "#.#", "##.", ".##"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], W: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
  X: ["#.#", "#.#", ".#.", "#.#", "#.#"], Y: ["#.#", "#.#", ".#.", ".#.", ".#."], Z: ["###", "..#", ".#.", "#..", "###"],
  0: ["###", "#.#", "#.#", "#.#", "###"], 1: [".#.", "##.", ".#.", ".#.", "###"], 2: ["##.", "..#", ".#.", "#..", "###"],
  3: ["##.", "..#", ".#.", "..#", "##."], 4: ["#.#", "#.#", "###", "..#", "..#"], 5: ["###", "#..", "##.", "..#", "##."],
  6: [".##", "#..", "###", "#.#", "###"], 7: ["###", "..#", ".#.", ".#.", ".#."], 8: ["###", "#.#", "###", "#.#", "###"],
  9: ["###", "#.#", "###", "..#", "##."],
  "!": ["#", "#", "#", ".", "#"], ".": [".", ".", ".", ".", "#"], ",": ["..", "..", "..", ".#", "#."], "-": ["...", "...", "###", "...", "..."],
  "?": ["##.", "..#", ".#.", "...", ".#."], ":": [".", "#", ".", "#", "."], "'": ["#", "#", ".", ".", "."],
  "♥": ["#.#", "###", "###", ".#.", "..."], " ": ["..", "..", "..", "..", ".."],
};
/** Lo que se puede escribir: sin acentos (menos la Ñ), en mayúsculas; lo que no hay, espacio. */
export const normalTexto = (t) => String(t ?? "").toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "Ñ");
/** Un texto en cuadritos: sus 5 filas (con `c` donde va la letra) y lo ancho. */
export function textoPx(t, c = "a") {
  const s = [...normalTexto(t)].map((ch) => F[ch] || F[" "]), filas = ["", "", "", "", ""];
  s.forEach((g, i) => { for (let y = 0; y < 5; y++) filas[y] += g[y].replace(/#/g, c) + (i < s.length - 1 ? "." : ""); });
  return { filas, ancho: filas[0].length };
}

/** (Fase 121) Renglones de texto como cuadritos de un dibujo de vectores: cada cuadrito mide `celda` (4 = uno de la
 *  rejilla pixel, así no se desbaratan al hacerse pixel). Centrados en `cx`, empezando en `y0`. */
export function letrasSvg(lineas, cx, y0, celda, color) {
  let s = "";
  lineas.forEach((t, n) => {
    const T = textoPx(t, "#"), x0 = Math.round((cx - (T.ancho * celda) / 2) / celda) * celda, y = y0 + n * 6 * celda;
    T.filas.forEach((f, j) => [...f].forEach((ch, i) => { if (ch === "#") s += `<rect x="${x0 + i * celda}" y="${y + j * celda}" width="${celda}" height="${celda}" fill="${color}"/>`; }));
  });
  return s;
}
