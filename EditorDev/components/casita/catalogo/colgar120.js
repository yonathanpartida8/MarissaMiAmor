/**
 * MÁS PARA COLGAR (Fase 120): el letrero con tu texto, cortinas sueltas, un espejo, la maceta de macramé, vinilos
 * (planitos, sin sombra), una cortina de foquitos y lo que cuelga del techo (móvil de estrellas, nubecitas, corazones y
 * banderines). Todo en el pixel art de siempre (1 cuadrito = 4 del mundo, luz arriba a la izquierda).
 *   · Lo que cambia su dibujo con su estado (`redibuja`: lo que dice el letrero, la cortina abierta o cerrada) se vuelve
 *     a dibujar al cambiar, aquí y con tu amorcito.
 *   · El texto del letrero SIEMPRE se dibuja con las letritas de pixel (letras.js): nunca entra como texto ni como HTML.
 */
import { PAL, rampa, rects, pix, PXL } from "./pixel.js";
import { rejilla } from "./fachada.js";
import { textoPx, normalTexto } from "./letras.js";

/** De filas a su dibujo (como `pix`, pero las filas pueden depender del estado). */
const svgPx = (filas, C, pal2) => {
  const W = Math.max(...filas.map((f) => f.length)), H = filas.length, pal = { ...PAL, ...(C ? rampa(C) : {}), ...(pal2 || {}) };
  return `<svg viewBox="0 0 ${W * PXL} ${H * PXL}" aria-hidden="true" shape-rendering="crispEdges">${rects(filas, pal)}</svg>`;
};
const MADERAS = ["#c4875c", "#ef8bb4", "#58b4a0", "#f3e5c8", "#937ac8", "#5a83c2"];
const TELAS = ["#ef8bb4", "#937ac8", "#5a83c2", "#58b4a0", "#e9c23c", "#f3e5c8"];

/* ── El letrero con tu texto ── */
/** Lo que se guarda: sin cosas raras y cortito (24 letras). */
export const limpiarTexto = (t) => String(t ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
/** El texto en renglones de hasta `n` letras (máximo tres; lo que no quepa se queda fuera). */
export function partirTexto(t, n = 12, maxAncho = 46) {
  // (Fase 121: se mide lo que de veras ocupa —la M y la W son más anchas—, no sólo cuántas letras son.)
  const cabe = (x) => x.length <= n && textoPx(x).ancho <= maxAncho, out = [];
  let cur = "";
  for (const w0 of normalTexto(t).split(/\s+/).filter(Boolean)) {
    let w = w0;
    while (w.length) {
      if (cabe(cur ? cur + " " + w : w)) { cur = cur ? cur + " " + w : w; w = ""; }
      else if (!cur) { let k = w.length; while (k > 1 && !cabe(w.slice(0, k))) k--; out.push(w.slice(0, k)); w = w.slice(k); }
      else { out.push(cur); cur = ""; }
    }
  }
  if (cur) out.push(cur);
  return out.slice(0, 3);
}
const LW = 52, LH = 25;
function letreroTuyo(tx) {
  const R = rejilla(LW, LH);
  for (const x of [6, LW - 7]) R.p(x, 0, "h").p(x, 1, "i").p(x, 2, "h").p(x, 3, "i");
  R.r(0, 4, LW, LH - 4, "[").r(1, 4, LW - 2, 1, "{").r(0, 4, 1, LH - 4, ")").r(LW - 1, 4, 1, LH - 4, "(").r(0, LH - 1, LW, 1, "(");
  R.r(1, LH - 2, LW - 2, 1, ")");
  for (const x of [6, LW - 7]) R.p(x, 5, "(");
  const L = partirTexto(tx);
  L.forEach((linea, i) => {
    const T = textoPx(linea, "("), x0 = Math.floor((LW - T.ancho) / 2), y0 = [12, 9, 6][L.length - 1] + i * 6;
    T.filas.forEach((f, y) => [...f].forEach((ch, x) => { if (ch === "(") R.p(x0 + x, y0 + y, "("); }));
  });
  return R.filas();
}

/* ── Las cortinas sueltas (para enmarcar una ventana): abiertas, recogidas a los lados; cerradas, juntas ── */
function cortinas(cerrada) {
  const W = 46, H = 48, R = rejilla(W, H);
  const tela = (x, x0) => { const k = (x - x0) % 4; return k === 0 ? ")" : k === 2 ? "]" : "["; };
  for (let y = 3; y < H - 1; y++) {
    let a, b;
    if (cerrada) { a = 22 + Math.round(Math.sin(y * 0.5) * 0.6); b = a + 1; }
    else { const wv = y < 28 ? 10 - (y - 3) * 0.14 : y <= 30 ? 6 : 6 + (y - 30) * 0.22; a = 1 + Math.round(wv); b = W - 2 - Math.round(wv); }
    for (let x = 1; x <= a; x++) R.p(x, y, tela(x, 1));
    for (let x = b; x <= W - 2; x++) R.p(x, y, tela(x, b));
    R.p(1, y, "(").p(W - 2, y, "(");
    if (y === H - 2) { for (let x = 1; x <= a; x++) R.p(x, y, "("); for (let x = b; x <= W - 2; x++) R.p(x, y, "("); }
  }
  if (!cerrada) for (const [x0, x1] of [[1, 7], [W - 8, W - 2]]) { R.r(x0, 28, x1 - x0 + 1, 2, "{"); R.r(x0, 30, x1 - x0 + 1, 1, ")"); }
  R.r(0, 1, W, 1, "d").r(0, 2, W, 1, "c").r(0, 0, 2, 4, "e").r(W - 2, 0, 2, 4, "e").p(1, 3, "b").p(W - 2, 3, "b");
  for (let x = 3; x < W - 3; x += 3) R.p(x, 3, "n");
  return R.filas();
}

/* ── Formas ── */
const corazon = (R, cx, cy, s, c) => {
  for (let y = -s; y <= s; y++) for (let x = -s; x <= s; x++) {
    const u = x / s * 1.15, v = -y / s * 1.15 + 0.25, f = (u * u + v * v - 1) ** 3 - u * u * v * v * v;
    if (f <= 0) R.p(cx + x, cy + y, c);
  }
};
const estrella5 = (R, cx, cy, c, cc) => { R.p(cx, cy - 2, c).r(cx - 2, cy - 1, 5, 1, c).r(cx - 1, cy, 3, 1, c).p(cx - 1, cy + 1, c).p(cx + 1, cy + 1, c).p(cx, cy, cc || c); };
const nube = (R, x, y, w) => { R.r(x + 1, y, w - 2, 1, "#").r(x, y + 1, w, 2, "#").r(x + 1, y + 3, w - 2, 1, "Q").p(x + 2, y - 1, "#").p(x + 3, y - 1, "#").p(x + w - 4, y - 1, "#"); };
/** El florón del techo y su hilito hasta la fila `hasta`. */
const delTecho = (R, cx, hasta) => { R.r(cx - 2, 0, 5, 1, "k").r(cx - 1, 1, 3, 1, "i"); for (let y = 2; y <= hasta; y++) R.p(cx, y, "&"); };

/* ── El espejo ovalado: su marco (del color que escojas), el vidrio y un reflejo que pasa ── */
const ESPEJO = (() => {
  const W = 20, H = 28, R = rejilla(W, H), cx = 9.5, cy = 15, rx = 9.4, ry = 12.4, vid = [];
  R.p(9, 0, "h").p(10, 0, "h").p(9, 1, "i").p(10, 1, "i");
  for (let y = 2; y < H; y++) for (let x = 0; x < W; x++) {
    const d = ((x + 0.5 - cx - 0.5) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
    if (d > 1) continue;
    if (d > 0.7) R.p(x, y, d > 0.9 ? "(" : x + y < 22 ? "{" : "]");
    else { R.p(x, y, x + y > 28 ? "P" : "Q"); vid.push([x, y]); }
  }
  const raya = (k) => vid.filter(([x, y]) => { const s = x + y - k; return s === 0 || s === 1; }).map(([x, y]) => [x, y, "#"]);
  return { filas: R.filas(), capas: [{ clase: "px-a", t: 1.6, p: raya(14) }, { clase: "px-b", t: 1.6, p: raya(20) }] };
})();

/* ── La maceta de macramé: sus nudos, la maceta de barro y la planta que se derrama ── */
const MACRAME = (() => {
  const W = 18, H = 40, R = rejilla(W, H);
  R.r(7, 0, 4, 1, "E").p(6, 1, "E").p(11, 1, "E").r(7, 2, 4, 1, "F");
  for (let y = 3; y <= 15; y++) { const t = (y - 3) / 12; for (const x of [9 - t * 6, 9 + t * 6, 9 - t * 2.5, 9 + t * 2.5]) R.p(Math.round(x), y, y % 4 === 0 ? "F" : "D"); }
  for (const y of [7, 11]) { R.r(5 + (y === 7 ? 2 : 0), y, y === 7 ? 4 : 8, 1, "E"); }
  for (let x = 4; x <= 13; x++) R.p(x, 16, "s");
  R.p(5, 15, "r").p(7, 14, "s").p(9, 13, "t").p(11, 14, "s").p(12, 15, "r").p(8, 15, "q").p(10, 15, "q");
  R.r(3, 17, 12, 1, "8").r(3, 18, 12, 4, "7").r(4, 22, 10, 1, "6").r(5, 23, 8, 1, "5").p(3, 18, "6").p(14, 18, "6");
  for (let x = 5; x <= 12; x += 3) R.p(x, 19, "8");
  for (const [x0, l, f] of [[3, 16, 0], [6, 11, 1.4], [12, 14, 2.2], [15, 9, 0.7]]) {
    for (let k = 0; k < l; k++) {
      const y = 18 + k, x = Math.round(x0 + Math.sin(k * 0.5 + f));
      if (y >= H) break;
      if (y > 23 || x < 3 || x > 14) R.p(x, y, "q");
      if (k % 3 === 1) R.p(x - 1, y, "s").p(x + 1, y + 1, "r");
    }
  }
  return R.filas();
})();

/* ── Vinilos: planitos, de un solo tono por figura (como recortados), sin sombra ── */
const VINILOS = {
  corazones: (() => { const R = rejilla(24, 20); corazon(R, 7, 7, 6, "I"); corazon(R, 17, 5, 4, "J"); corazon(R, 18, 14, 4, "H"); corazon(R, 6, 16, 3, "J"); corazon(R, 12, 15, 2, "I"); return R.filas(); })(),
  mariposas: (() => {
    const R = rejilla(30, 20);
    const mariposa = (cx, cy, a, b) => { for (const s of [-1, 1]) { for (let y = -3; y <= 0; y++) for (let x = 1; x <= 4; x++) if ((x - 2.2) ** 2 / 6 + (y + 1.4) ** 2 / 3 <= 1) R.p(cx + s * x, cy + y, a); for (let y = 1; y <= 3; y++) for (let x = 1; x <= 3; x++) if ((x - 1.6) ** 2 / 3 + (y - 1.6) ** 2 / 2.4 <= 1) R.p(cx + s * x, cy + y, b); } for (let y = -2; y <= 3; y++) R.p(cx, cy + y, "%"); R.p(cx - 1, cy - 4, "%").p(cx + 1, cy - 4, "%"); };
    mariposa(7, 6, "N", "M"); mariposa(20, 9, "B", "A"); mariposa(11, 15, "J", "I");
    return R.filas();
  })(),
  rama: (() => {
    const R = rejilla(44, 16);
    for (let x = 0; x < 44; x++) { const y = 10 - Math.round(Math.sin((x / 43) * Math.PI) * 4); R.p(x, y, "3"); if (x % 5 === 2) { const s = x % 10 === 2 ? -1 : 1; R.p(x, y + s, "r").p(x + 1, y + s, "r").p(x + 1, y + s * 2, "s"); } }
    const pajaro = (x, y) => { R.r(x, y, 4, 2, "z").p(x + 4, y, "z").p(x - 1, y - 1, "z").p(x + 1, y - 1, "z").p(x + 3, y + 2, "!"); };
    pajaro(12, 4); pajaro(28, 3);
    return R.filas();
  })(),
  luna: (() => {
    const R = rejilla(28, 24);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 20; x++) { const a = (x - 10) ** 2 + (y - 12) ** 2 <= 81, b = (x - 14) ** 2 + (y - 9) ** 2 <= 70; if (a && !b) R.p(x, y, "?"); }
    estrella5(R, 20, 4, "!"); estrella5(R, 24, 15, "?"); estrella5(R, 15, 20, "!"); R.p(25, 7, "?").p(19, 12, "?").p(4, 2, "!");
    return R.filas();
  })(),
};

/* ── La cortina de foquitos: hilos que bajan con focos que titilan (de noche alumbran) ── */
const CORTINA_LUZ = (() => {
  const W = 48, H = 36, R = rejilla(W, H), a = [], b = [];
  R.r(0, 1, W, 1, "&").p(0, 0, "h").p(W - 1, 0, "h");
  for (let x = 2, i = 0; x < W; x += 4, i++) {
    const largo = 22 + ((i * 7) % 4) * 4;
    for (let y = 2; y < largo; y++) R.p(x, y, "&");
    for (let y = 5, k = 0; y < largo; y += 5, k++) { R.p(x, y, "o").p(x, y + 1, "n"); ((i + k) % 2 ? a : b).push([x, y, "#"]); }
  }
  return { filas: R.filas(), capas: [{ clase: "px-a", t: 0.9, p: a }, { clase: "px-b", t: 0.9, p: b }] };
})();

/* ── Lo que cuelga del techo ── */
const MOVIL = (() => {
  const R = rejilla(31, 36);
  delTecho(R, 15, 6);
  R.r(3, 7, 25, 1, "d").r(3, 8, 25, 1, "c").p(15, 7, "e");
  [[5, 16, "!", "?"], [15, 24, "N", "#"], [25, 13, "J", "#"], [10, 30, "B", "#"], [21, 31, "?", "!"]].forEach(([x, y, c, cc]) => { for (let k = 9; k < y - 2; k++) R.p(x, k, "&"); estrella5(R, x, y, c, cc); });
  return R.filas();
})();
const NUBES = (() => {
  const R = rejilla(30, 36);
  R.r(0, 0, 30, 1, "k").r(1, 1, 28, 1, "i");
  [[4, 10], [14, 20], [24, 14]].forEach(([x, y], i) => { for (let k = 2; k < y; k++) R.p(x, k, "&"); nube(R, x - 4, y, 9); for (let k = 0; k < 2 + i; k++) R.p(x - 2 + k * 2, y + 6 + (k % 2) * 2, "S"); });
  return R.filas();
})();
const CORAZONES = (() => {
  const R = rejilla(25, 40);
  R.r(0, 0, 25, 1, "k").r(1, 1, 23, 1, "i");
  [[4, [9, 19, 29], "I"], [12, [13, 24, 35], "J"], [20, [8, 18], "H"]].forEach(([x, ys, c]) => { const ult = ys[ys.length - 1]; for (let k = 2; k < ult; k++) R.p(x, k, "&"); ys.forEach((y, i) => corazon(R, x, y, 3, i % 2 ? "J" : c)); });
  return R.filas();
})();
const BANDERINES_TECHO = (() => {
  const R = rejilla(64, 22), C = ["I", "?", "B", "s", "N", "x"];
  for (const x of [0, 63]) { R.r(x === 0 ? 0 : 61, 0, 3, 1, "k"); }
  for (let x = 0; x < 64; x++) R.p(x, 1 + Math.round(Math.sin((x / 63) * Math.PI) * 7), "&");
  for (let i = 0; i < 10; i++) {
    const x0 = 3 + i * 6, y0 = 2 + Math.round(Math.sin(((x0 + 2) / 63) * Math.PI) * 7), c = C[i % C.length];
    for (let k = 0; k < 6; k++) { const m = Math.max(0, 2 - Math.floor(k / 2)); for (let x = x0 + (2 - m); x <= x0 + 2 + m; x++) R.p(x, y0 + k, c); }
  }
  return R.filas();
})();

const techo = (n, filas) => pix({ n, cat: "techo", capa: "pared", techo: true, al: "mece", filas });
const vinilo = (n, filas) => pix({ n, cat: "deco", capa: "pared", vinilo: true, y: 220, filas });

export const ITEMS = {
  letrero_tuyo: {
    n: "Letrero con tu texto", cat: "deco", capa: "pared", w: LW * PXL, h: LH * PXL, y: 196, pixel: true, al: "letrero", colores: MADERAS,
    texto: "Nuestro hogar", redibuja: ["tx"],
    arte: (e, C) => svgPx(letreroTuyo(e?.tx ?? "Nuestro hogar"), C || MADERAS[0]),
  },
  cortinas_sueltas: {
    n: "Cortinas", cat: "deco", capa: "pared", w: 46 * PXL, h: 48 * PXL, y: 300, pixel: true, al: "cortinas", colores: TELAS, redibuja: ["cerrada"],
    arte: (e, C) => svgPx(cortinas(!!e?.cerrada), C || TELAS[0]),
  },
  espejo_ovalado: pix({ n: "Espejo ovalado", cat: "deco", capa: "pared", y: 232, colores: ["#d9a845", "#ef8bb4", "#fffaf0", "#58b4a0"], filas: ESPEJO.filas, capas: ESPEJO.capas }),
  macrame: pix({ n: "Maceta de macramé", cat: "deco", capa: "pared", y: 250, al: "sacude", filas: MACRAME }),
  vinilo_corazones: vinilo("Vinilo de corazones", VINILOS.corazones),
  vinilo_mariposas: vinilo("Vinilo de mariposas", VINILOS.mariposas),
  vinilo_rama: vinilo("Vinilo de rama con pajaritos", VINILOS.rama),
  vinilo_luna: vinilo("Vinilo de luna y estrellas", VINILOS.luna),
  cortina_foquitos: pix({ n: "Cortina de foquitos", cat: "deco", capa: "pared", y: 200, brilla: { x: 96, y: 60, r: 170, c: "#ffe2a0", siempre: true }, filas: CORTINA_LUZ.filas, capas: CORTINA_LUZ.capas }),
  movil_estrellas: techo("Móvil de estrellas", MOVIL),
  nubes_colgantes: techo("Nubecitas colgantes", NUBES),
  corazones_colgantes: techo("Corazones colgantes", CORAZONES),
  banderines_techo: techo("Banderines del techo", BANDERINES_TECHO),
};
