/**
 * LA FACHADA (Fase 119): cosas para colgar por fuera de la casa —un farolito, la jardinera de la ventana, la corona de
 * la puerta, el letrero de bienvenida, la enredadera, el buzón y la tira de foquitos—, en el mismo pixel art de
 * `finos.js` (1 cuadrito = 4 del mundo, luz arriba a la izquierda). Son de la capa de la pared: en el cuarto en 3D, con
 * «Ver por fuera», se cuelgan en la cara de afuera de cualquier pared; en el patio, en la fachada; y adentro también se
 * pueden colgar.
 */
import { pix, E } from "./pixel.js";
import { textoPx } from "./letras.js";

/** Un lienzo de letras para dibujar con código (cuadrito por cuadrito) y sacar sus filas. */
export function rejilla(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill("."));
  const api = {
    p: (x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; return api; },
    r: (x, y, ww, hh, c) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) api.p(x + i, y + j, c); return api; },
    ver: (x, y) => g[y]?.[x],
    // (Sin las filas vacías de abajo: así su orilla de abajo es la de su dibujo.)
    filas: () => { const l = g.map((f) => f.join("")); while (l.length > 1 && /^\.+$/.test(l[l.length - 1])) l.pop(); return l; },
  };
  return api;
}
/** Una florecita de 3×3 (pétalos y su centro). */
const flor = (R, x, y, p, c) => R.p(x, y - 1, p).p(x - 1, y, p).p(x, y, c).p(x + 1, y, p).p(x, y + 1, p);

// ── El farolito de pared: su gancho, su techito de metal, el vidrio y la velita que titila ──
const FAROL = E([
  "....g", "...gh", "..ghi", "ghhhh", ".hPPP", ".hPQQ", ".hPQQ", ".hPQV", ".hPVW", ".hPUV",
  ".hPQm", ".hPQn", ".hPPP", "ghhhh", "..ghh", "...gh",
]);

// ── La jardinera de la ventana: su cajón (del color que escojas), hojitas y flores de colores ──
const JARDINERA = (() => {
  const R = rejilla(26, 11);
  R.r(0, 6, 26, 1, "{").r(0, 7, 26, 2, "[").r(0, 9, 26, 1, "(").p(0, 7, ")").p(0, 8, ")").p(25, 7, "(").p(25, 8, "(");
  for (let x = 3; x < 24; x += 5) R.p(x, 7, "]").p(x + 1, 7, "]");
  R.p(3, 10, ")").p(4, 10, "(").p(21, 10, ")").p(22, 10, "(");
  for (let x = 1; x < 25; x++) R.p(x, 5, "qrs"[x % 3]);
  for (let x = 1; x < 25; x++) if (x % 4 === 1) R.p(x, 4, "s"); else if (x % 4 === 3) R.p(x, 4, "r");
  [[3, "J", "!"], [8, "?", "9"], [13, "N", "?"], [18, "x", "?"], [23, "I", "#"]].forEach(([x, p, c], i) => { if (i % 2) R.p(x, 3, "q"); flor(R, x, i % 2 ? 1 : 2, p, c); });
  return R.filas();
})();

// ── La corona de la puerta: un aro de hojitas con frutitas rojas y su moño ──
const CORONA = (() => {
  const R = rejilla(16, 19);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = x - 7.5, dy = y - 7.5, d = Math.hypot(dx, dy);
    if (d < 4.3 || d > 7.7) continue;
    const luz = -(dx + dy) / d, k = ((x * 7 + y * 13) % 5);
    R.p(x, y, d > 7.1 || d < 4.8 ? (luz > 0.2 ? "q" : "p") : luz > 0.45 ? (k ? "s" : "t") : luz < -0.45 ? "q" : k === 1 ? "s" : "r");
  }
  for (const [x, y] of [[3, 3], [11, 2], [13, 7], [2, 9], [10, 12], [5, 13], [7, 1]]) R.p(x, y, "w").p(x + 1, y, "x");
  // El moño (abajo, al centro) y sus listones.
  R.r(4, 13, 3, 3, "w").r(9, 13, 3, 3, "w").p(4, 13, "x").p(9, 13, "x").p(6, 15, "v").p(11, 15, "v").r(7, 13, 2, 3, "u").p(7, 13, "v");
  R.p(6, 16, "w").p(6, 17, "w").p(5, 18, "v").p(9, 16, "w").p(9, 17, "w").p(10, 18, "v");
  return R.filas();
})();

// ── El letrero: una tabla de madera colgada de dos cadenitas, con sus letras talladas en pixel (se leen en todos
// lados: en la casita, en el 3D y en la miniatura) ──
export function letreroPx(texto) {
  const T = textoPx(texto, "a"), w = Math.max(20, T.ancho + 8), x0 = Math.floor((w - T.ancho) / 2), R = rejilla(w, 14);
  for (const x of [4, w - 5]) R.p(x, 0, "h").p(x, 1, "i").p(x, 2, "h").p(x, 3, "i");
  R.r(0, 4, w, 10, "d").r(1, 4, w - 2, 1, "f").r(0, 13, w, 1, "b").r(0, 4, 1, 10, "c").r(w - 1, 4, 1, 10, "b");
  for (let y = 5; y < 13; y++) for (let x = 1; x < w - 1; x++) if ((x * 5 + y * 11) % 17 === 0) R.p(x, y, "e");
  for (const x of [4, w - 5]) R.p(x, 5, "a");
  // Las letras, talladas (oscuras) sobre la madera lisa.
  R.r(1, 6, w - 2, 7, "d");
  T.filas.forEach((f, y) => [...f].forEach((ch, i) => { if (ch === "a") R.p(x0 + i, 7 + y, "a"); }));
  return R.filas();
}

// ── La enredadera: hojitas que bajan desde arriba en guías que se mecen, con unas florecitas ──
const ENREDADERA = (() => {
  const R = rejilla(20, 32);
  R.r(0, 0, 20, 2, "q").r(1, 0, 18, 1, "r");
  for (let x = 0; x < 20; x += 2) R.p(x, 2, "r");
  [[2, 26, 0], [6, 31, 1.3], [10, 22, 2.1], [14, 29, 0.6], [17, 18, 1.7]].forEach(([x0, largo, fase], g) => {
    for (let y = 2; y < largo; y++) {
      const x = Math.round(x0 + Math.sin(y * 0.42 + fase) * 1.2);
      R.p(x, y, "p");
      if ((y + g) % 3 === 0) { const l = (y + g) % 2 ? 1 : -1; R.p(x + l, y, "r").p(x + l * 2, y, "s").p(x + l, y - 1, "s").p(x + l * 2, y + 1, "q"); }
      if ((y + g * 2) % 9 === 4) R.p(x - 1, y + 1, "I").p(x, y + 1, "J");
    }
  });
  return R.filas();
})();

// ── El buzón: de metal (del color que escojas), con su ranura, una cartita asomándose y su banderita ──
const BUZON = (() => {
  const R = rejilla(13, 16);
  R.r(2, 1, 8, 1, "]").r(1, 2, 10, 12, "[").r(1, 2, 1, 12, "]").r(10, 2, 1, 12, ")").r(1, 13, 10, 1, "(").r(2, 1, 1, 1, "{").r(3, 1, 6, 1, "{");
  R.r(2, 2, 8, 1, "{");
  R.r(3, 5, 6, 1, "(").r(3, 6, 6, 1, "0");
  R.r(4, 3, 4, 2, "C").p(7, 3, "E").p(7, 4, "E").p(5, 4, "w").p(6, 4, "x");
  R.r(4, 9, 4, 2, "C").p(5, 9, "&").p(6, 10, "&");
  R.p(11, 3, "h").p(11, 4, "h").p(11, 5, "h").p(11, 6, "h").p(11, 7, "h").r(11, 3, 2, 2, "w").p(12, 4, "v");
  R.r(5, 14, 2, 2, "h").p(6, 15, "g");
  return R.filas();
})();

// ── La tira de foquitos de la fachada: dos columpios de cable con focos de colores que titilan ──
const LUCES = (() => {
  const R = rejilla(64, 11), focos = [], col = [["W", "?"], ["J", "I"], ["B", "A"], ["t", "s"], ["o", "n"]];
  for (let x = 0; x < 64; x++) {
    const y = 1 + Math.round(3.4 * Math.sin(Math.PI * ((x % 32) / 32)));
    R.p(x, y, "&");
    if (x % 5 === 2) {
      const [cla, osc] = col[((x / 5) | 0) % 5];
      R.p(x, y + 1, "g").p(x, y + 2, cla).p(x + 1, y + 2, cla).p(x, y + 3, osc).p(x + 1, y + 3, osc).p(x, y + 4, osc);
      focos.push([x, y + 2]);
    }
  }
  for (const x of [0, 31, 32, 63]) R.p(x, 0, "h").p(x, 1, "g");
  return { filas: R.filas(), focos };
})();

export const ITEMS = {
  farolito_pared: pix({
    n: "Farolito de pared", cat: "fachada", capa: "pared", y: 236, fuera: true,
    brilla: { x: 18, y: 32, r: 96, c: "#ffcf7a", siempre: true },
    filas: FAROL,
    capas: [
      { clase: "px-a", t: 0.5, p: [[4, 7, "W"], [4, 6, "Q"]] },
      { clase: "px-b", t: 0.5, p: [[4, 7, "V"], [4, 6, "W"], [3, 8, "W"]] },
    ],
  }),
  jardinera_ventana: pix({
    n: "Jardinera de ventana", cat: "fachada", capa: "pared", y: 322, fuera: true, al: "sacude",
    colores: ["#c4875c", "#ffffff", "#ef8bb4", "#58b4a0", "#5a83c2"],
    filas: JARDINERA,
  }),
  corona_puerta: pix({
    n: "Corona de la puerta", cat: "fachada", capa: "pared", y: 186, fuera: true,
    filas: CORONA,
  }),
  letrero_bienvenida: pix({
    n: "Letrero «Bienvenidos»", cat: "fachada", capa: "pared", y: 206, fuera: true,
    filas: letreroPx("Bienvenidos"),
  }),
  enredadera: pix({
    n: "Enredadera", cat: "fachada", capa: "pared", y: 162, fuera: true, al: "sacude",
    filas: ENREDADERA,
  }),
  buzon_pared: pix({
    n: "Buzón de pared", cat: "fachada", capa: "pared", y: 342, fuera: true,
    colores: ["#5a83c2", "#ef8bb4", "#58b4a0", "#c44a54", "#5a556e"],
    filas: BUZON,
  }),
  luces_fachada: pix({
    n: "Foquitos de fachada", cat: "fachada", capa: "pared", y: 104, fuera: true,
    brilla: { x: 128, y: 24, r: 170, c: "#ffe2a0", siempre: true },
    filas: LUCES.filas,
    capas: [
      { clase: "px-a", t: 0.8, p: LUCES.focos.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y, "#"]) },
      { clase: "px-b", t: 0.8, p: LUCES.focos.filter((_, i) => i % 2 === 1).map(([x, y]) => [x, y, "#"]) },
    ],
  }),
};
