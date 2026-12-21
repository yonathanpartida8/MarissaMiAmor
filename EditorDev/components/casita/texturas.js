import { FONDO_3D, FRENTE_3D, PARED_3D, PISO as PISO_M, H as H_M, TECHO_ATRAS as TB, TECHO_FRENTE as TF } from "./cuartos.js";
/**
 * TEXTURAS EN PIXEL ART (Fase 57): los tapices de las paredes, los pisos, la lluvia y los charquitos, y lo de
 * enfrente de afuera (la cerca, la fachada de la casa, el caminito y el barandal de la terraza), dibujados
 * cuadrito por cuadrito en lienzos chiquitos y agrandados sin suavizar (un cuadrito = 3 del mundo, igual que
 * el fondo). Las texturas se hacen una vez y se guardan; lo de enfrente se redibuja sólo si cambia la hora.
 */
const PX = 3;
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mez = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const cla = (c, t) => mez(c, [255, 255, 255], t), osc = (c, k) => c.map((v, i) => Math.round(v * k * (i === 2 ? 1.02 : 1)));
const cache = new Map();

/** Un lienzo chiquito con su función para poner cuadritos (con transparencia opcional). */
function lienzo(w, h, cv = document.createElement("canvas")) {
  cv.width = w; cv.height = h;
  const c = cv.getContext("2d"), img = c.createImageData(w, h), d = img.data;
  const pon = (x, y, k, a = 255) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = a; };
  const caja = (x, y, ww, hh, k, a) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) pon(x + i, y + j, k, a); };
  const listo = () => { c.putImageData(img, 0, 0); return cv; };
  return { cv, pon, caja, listo };
}
const comoUrl = (k, w, h, dibujar) => {
  if (cache.has(k)) return cache.get(k);
  const L = lienzo(w, h); dibujar(L);
  const cv = L.listo();
  const r = { url: `url("${cv.toDataURL("image/png")}")`, w: w * PX, h: h * PX, cv, tw: w, th: h };
  cache.set(k, r);
  return r;
};
const css = (t) => ({ backgroundImage: t.url, backgroundSize: `${t.w}px ${t.h}px`, backgroundRepeat: "repeat" });

/* ═══ (Fase 74) LOS CUARTOS EN PIXEL DE VERDAD: tapices, pisos y lambrín dibujados con su relieve, en cuadritos de 4
 *  (los mismos que los muebles y los monitos, así todo el cuarto se ve del mismo pixel art). La luz viene de arriba
 *  a la izquierda: lo que sobresale tiene su filo claro arriba y su sombrita abajo a la derecha; lo hundido, al revés. ═══ */
const PXR = 4;
/** Un número fijo (0…1) por cuadrito, para que la variación (vetas, motitas, tono de cada tabla) no cambie nunca. */
const hsh = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const comoUrlR = (k, w, h, dibujar) => {
  if (cache.has(k)) return cache.get(k);
  const L = lienzo(w, h); dibujar(L);
  const cv = L.listo();
  const r = { url: `url("${cv.toDataURL("image/png")}")`, w: w * PXR, h: h * PXR, cv, tw: w, th: h };
  cache.set(k, r);
  return r;
};
/** Una figurita con su relieve: relleno, su brillito arriba a la izquierda y su sombrita abajo a la derecha. */
function figuraRelieve(pon, f, x, y, rel, luz, sombra) {
  const en = (i, j) => f[j]?.[i] === "X";
  f.forEach((fila, j) => [...fila].forEach((ch, i) => {
    if (ch !== "X") return;
    pon(x + i, y + j, !en(i - 1, j) || !en(i, j - 1) ? luz : rel);
    if (!en(i + 1, j + 1) && !en(i + 1, j) && !en(i, j + 1)) pon(x + i + 1, y + j + 1, sombra);
  }));
}
const FIG = {
  corazon: [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."],
  chico: [".X.X.", "XXXXX", ".XXX.", "..X.."],
  estrella: ["...X...", "..XXX..", "XXXXXXX", ".XXXXX.", ".XX.XX.", "X.....X"],
  brillo: [".X.", "XXX", ".X."],
  punto: [".XX.", "XXXX", "XXXX", ".XX."],
  flor: [".X.", "X.X", ".X."],
  // (Fase 117)
  florG: ["..X..", ".X.X.", "X.X.X", ".X.X.", "..X.."],
  hoja: [".X", "XX", "X."],
  nube: ["...XX....", ".XXXXX.X.", "XXXXXXXXX", ".XXXXXXX."],
};
/** (Fase 80) El tapiz tal cual (con su lienzo `cv`), para pintarlo también en el cuarto en 3D. */
export function texPared(color, patron) { return css(texParedR(color, patron)); }
export function texParedR(color, patron) {
  // (Fase 122) EL TAPIZ, MÁS FINO Y MÁS DE VERDAD: el mismo dibujo de cada tapiz, pero tono sobre tono (en relieve, como
  // papel gofrado, sin el contraste de caricatura de antes), en un lienzo del doble (48 × 48) con su papel: manchitas
  // grandes muy suaves (como yeso o papel hecho a mano, en tres tonos y escalones) y sus fibras. Así la pared no se ve
  // plana ni repetida y los dibujos se sienten bordados o impresos en el papel.
  return comoUrlR(claveTapiz(color, patron), 48, 48, ({ pon }) => {
    const B = rgb(color), L = cla(B, 0.2), L2 = cla(B, 0.34), D = osc(B, 0.965), D2 = osc(B, 0.93), S = osc(B, 0.9);
    const G = new Array(48 * 48).fill(null);
    // Lo que se dibuja en un módulo de 24 sale en los cuatro (con su papel distinto debajo).
    const ponM = (x, y, c) => { x = Math.round(x); y = Math.round(y); for (const [ox, oy] of [[0, 0], [24, 0], [0, 24], [24, 24]]) { const X = (((x + ox) % 48) + 48) % 48, Y = (((y + oy) % 48) + 48) % 48; G[Y * 48 + X] = c; } };
    const rel = (f, x, y, a = L, b = L2, c = D2) => figuraRelieve(ponM, f, x, y, a, b, c);
    if (patron === "liso") { for (const [x, y] of [[5, 5], [17, 17]]) rel(FIG.flor, x, y, cla(B, 0.08), cla(B, 0.16), D); }
    if (patron === "rayas") for (let y = 0; y < 24; y++) {
      // Una raya ancha satinada con su filo, una finita, y su sombrita (como papel con relieve).
      for (let x = 2; x < 8; x++) ponM(x, y, x === 2 ? L2 : x === 3 ? cla(B, 0.14) : cla(B, 0.1));
      ponM(8, y, S); ponM(14, y, D2); ponM(15, y, cla(B, 0.16));
      if (y % 8 === 4) { ponM(19, y, L2); ponM(20, y, L); ponM(19, y + 1, L); }   // puntitos bordados entre rayas
    }
    if (patron === "puntos") { for (const [x, y] of [[3, 3], [15, 15]]) rel(FIG.punto, x, y, cla(B, 0.14), L, S); for (const [x, y] of [[15, 4], [4, 16]]) ponM(x, y, L); }
    if (patron === "corazones") {
      // Corazoncitos tono sobre tono en celosía (como un damasco), unidos por puntitos.
      rel(FIG.chico, 3, 4); rel(FIG.chico, 15, 16);
      for (const [x, y] of [[11, 7], [9, 9], [11, 11], [13, 9], [23, 19], [21, 21], [23, 23], [1, 21]]) ponM(x, y, cla(B, 0.12));
    }
    if (patron === "estrellas") { rel(FIG.brillo, 4, 4, cla(B, 0.16), L2, D2); rel(FIG.brillo, 16, 15, cla(B, 0.12), L, D2); for (const [x, y] of [[20, 5], [9, 19], [13, 10], [2, 14]]) ponM(x, y, L); }
    if (patron === "ladrillo") {
      // Ladrillos de 12 × 6 cuadritos, cada uno de su tono, con su filo claro, su sombrita y la mezcla entre ellos.
      const M = cla(B, 0.5);
      for (let f = 0; f < 8; f++) for (let b = -1; b < 4; b++) {
        const x0 = b * 12 + (f % 2) * 6, y0 = f * 6, t = 0.93 + hsh(b + 5, f, 3) * 0.12, K = osc(B, t), KL = cla(K, 0.2), KS = osc(K, 0.9);
        for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) {
          const X = ((x0 + x) % 48 + 48) % 48, Y = y0 + y;
          G[Y * 48 + X] = y === 5 || x === 11 ? (hsh(X, Y, 4) < 0.3 ? osc(M, 0.95) : M) : y === 0 || x === 0 ? KL : y === 4 || x === 10 ? KS : hsh(X, Y, 9) < 0.1 ? osc(K, 0.93) : hsh(X, Y, 8) > 0.96 ? cla(K, 0.12) : K;
        }
      }
    }
    if (patron === "azulejo") {
      // Azulejos de 12 × 12 con su junta, su bisel, su vidriado que brilla en la esquina y una florecita en medio.
      const J = cla(B, 0.6);
      for (const [x0, y0] of [[0, 0], [12, 0], [0, 12], [12, 12]]) {
        for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) {
          const X = x0 + x, Y = y0 + y;
          if (x === 11 || y === 11) { ponM(X, Y, J); continue; }
          ponM(X, Y, x === 0 || y === 0 ? L2 : x === 10 || y === 10 ? D2 : (x === 2 && y < 5) || (y === 2 && x < 5) ? cla(B, 0.3) : B);
        }
        rel(FIG.flor, x0 + 4, y0 + 4, cla(B, 0.18), L2, D2);
      }
    }
    if (patron === "flores") {
      for (const [x, y] of [[3, 3], [15, 15]]) { rel(FIG.florG, x, y, cla(B, 0.14), L, D2); ponM(x + 2, y + 2, cla(mez(B, [255, 190, 120], 0.3), 0.1)); rel(FIG.hoja, x + 5, y + 4, mez(B, [120, 170, 120], 0.18), mez(B, [170, 210, 160], 0.22), D2); }
      for (const [x, y] of [[16, 5], [5, 17]]) ponM(x, y, L);
    }
    if (patron === "rombos") for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
      const u = Math.abs(((x + 6) % 12) - 6) + Math.abs((y % 12) - 6), cel = (Math.floor((x + 6) / 12) + Math.floor(y / 12)) % 2;
      if (u === 6) ponM(x, y, (y % 12) < 6 ? L : D2); else if (cel) ponM(x, y, cla(B, 0.08));
    }
    if (patron === "panal") for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
      const fx = (x + (Math.floor(y / 12) % 2) * 6) % 12, fy = y % 12, dx = Math.abs(fx - 6), dy = Math.abs(fy - 6);
      const borde = dy === 5 && dx <= 3 || (dx + Math.floor(dy / 2) === 6 && dy <= 5) || (dy === 6 && dx <= 3);
      if (borde) ponM(x, y, fy < 6 ? L : cla(B, 0.12)); else if (dy === 4 && dx <= 2) ponM(x, y, D);
    }
    if (patron === "nubes") { rel(FIG.nube, 2, 4, cla(B, 0.14), L, D2); rel(FIG.nube, 13, 15, cla(B, 0.1), cla(B, 0.2), D2); }
    if (patron === "cuadricula") for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { if (x % 8 === 0 || y % 8 === 0) ponM(x, y, x % 8 === 0 && y % 8 === 0 ? S : D2); else if (x % 8 === 1 || y % 8 === 1) ponM(x, y, cla(B, 0.1)); }
    if (patron === "madera") for (let x = 0; x < 48; x++) for (let y = 0; y < 48; y++) {
      // Tablas verticales de 6, cada una de su tono, con su ranura, su filo y su veta que sube ondulando.
      const t = Math.floor(x / 6), k = osc(B, 0.93 + hsh(t, 3, 21) * 0.08), fx = x % 6, ola = Math.round(Math.sin(y * 0.3 + t) * 0.8);
      G[y * 48 + x] = fx === 5 ? osc(B, 0.8) : fx === 0 ? cla(k, 0.22) : (fx === 2 + ola && hsh(t, y >> 2, 23) > 0.35) ? osc(k, 0.93) : hsh(x, y, 23) < 0.05 ? osc(k, 0.95) : k;
    }
    if (patron === "piedra") {
      const J = cla(B, 0.5), P = [[0, 0, 9, 6], [9, 0, 8, 5], [17, 0, 7, 7], [0, 6, 6, 7], [6, 6, 10, 6], [16, 7, 8, 6], [0, 13, 10, 5], [10, 12, 7, 7], [17, 13, 7, 6], [0, 18, 7, 6], [7, 19, 9, 5], [16, 19, 8, 5]];
      for (const [ox, oy] of [[0, 0], [24, 0], [0, 24], [24, 24]]) for (const [x0, y0, w, h] of P) {
        const k = osc(B, 0.88 + hsh(x0 + ox, y0 + oy, 5) * 0.14);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = ox + x0 + x, Y = oy + y0 + y; G[Y * 48 + X] = x === w - 1 || y === h - 1 ? J : x === 0 || y === 0 ? cla(k, 0.2) : x === w - 2 || y === h - 2 ? osc(k, 0.92) : hsh(X, Y, 6) < 0.08 ? osc(k, 0.94) : k; }
      }
    }
    if (patron === "ondas") for (let x = 0; x < 24; x++) { const y0 = Math.round(Math.sin((x / 24) * Math.PI * 2) * 2); for (const b of [5, 17]) { ponM(x, b + y0, L); ponM(x, b + y0 + 1, cla(B, 0.1)); ponM(x, b + y0 + 2, D2); } }
    if (patron === "cuadros") for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
      // Cuadritos de mantel (vichy): las bandas se cruzan y donde se encuentran se ve más oscuro, con su tejido.
      const bx = Math.floor(x / 6) % 2 === 0, by = Math.floor(y / 6) % 2 === 0, k = bx && by ? osc(B, 0.95) : bx || by ? B : cla(B, 0.4);
      ponM(x, y, (x + y) % 2 && (bx || by) ? mez(k, cla(B, 0.4), 0.18) : k);
    }
    // El papel: manchitas grandes muy suaves (en tres tonos, en escalones) y sus fibras, distintas en todo el lienzo.
    const ruido = (x, y) => {
      const gx = x / 12, gy = y / 12, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0, v = (a, b) => hsh(((a % 4) + 4) % 4, ((b % 4) + 4) % 4, 77) * 2 - 1;
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      return (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy;
    };
    for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) {
      let c = G[y * 48 + x] || B;
      const n = ruido(x, y) + (BAY[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.25;
      if (n > 0.42) c = cla(c, 0.035); else if (n < -0.42) c = osc(c, 0.972);
      const h = hsh(x, y, 7);
      if (!G[y * 48 + x]) { if (h < 0.045) c = osc(c, 0.96); else if (h > 0.982) c = cla(c, 0.1); else if (x % 3 === 0 && hsh(x, y >> 2, 71) < 0.12) c = osc(c, 0.982); }
      pon(x, y, c);
    }
  });
}

/* ── Los pisos ── */
const PISOS = {
  madera: ["#e6bf96", "#dcb288", "#b98a62", "#efcfaa"], clara: ["#f6dfc2", "#ecd2b2", "#d4b48f", "#fbead3"],
  duela: ["#d9a878", "#cf9c6b", "#9a6a46", "#e6b98b"],
};
export function texPiso(tipo) { return css(texPisoR(tipo)); }
export function texPisoR(tipo) {
  if (PISOS[tipo]) return (comoUrlR(`f|${tipo}|122`, 64, 16, ({ pon }) => {
    // Tablas de 4 cuadritos de ancho, de largos distintos y escalonadas: cada tabla de su tono, con su filo claro, la
    // rendija oscura entre tablas, vetas y de vez en cuando un nudito.
    const [a, b, s, g] = PISOS[tipo].map(rgb), tonos = [a, b, mez(a, b, 0.5), osc(a, 0.965)];
    const LARGOS = [[0, 22, 40], [10, 34, 52], [4, 28, 46], [16, 40, 58]];
    for (let fila = 0; fila < 4; fila++) {
      const y0 = fila * 4, cortes = LARGOS[fila];
      for (let x = 0; x < 64; x++) {
        const tabla = cortes.filter((c) => c <= x).length + fila * 5, k = tonos[Math.floor(hsh(tabla, fila, 11) * 4)];
        const junta = cortes.includes(x);
        for (let y = 0; y < 4; y++) {
          let c = k;
          // (Fase 122) La veta corre a lo largo de la tabla (rayitas que se cortan, no motitas sueltas), el filo de abajo
          // de cada tabla se redondea en sombra y el barniz brilla a ratos en su filo de arriba.
          const veta = hsh(Math.floor((x + tabla * 7) / 5), y, tabla) < 0.24, veta2 = hsh(Math.floor((x + tabla * 3) / 9), y + 9, tabla) < 0.12;
          if (y === 3) c = s;                                            // la rendija entre filas
          else if (junta) c = osc(s, 1.08);                              // la junta entre tablas
          else if (cortes.includes(x - 1)) c = cla(k, 0.2);              // el filo clarito junto a la junta
          else if (y === 0) c = hsh(x >> 3, fila, 51) > 0.8 ? cla(k, 0.26) : cla(k, 0.15);   // la luz (y el barniz) sobre el filo
          else if (veta) c = osc(k, 0.92);                               // vetas
          else if (veta2) c = osc(k, 0.88);
          else if (y === 2) c = osc(k, 0.975);                           // el filo de abajo, redondito
          else if (hsh(x, y0 + y, 17) > 0.975) c = g;
          if (tipo === "duela" && y === 1 && x % 12 === 6) c = osc(k, 0.8);   // los clavitos de la terraza
          pon(x, y0 + y, c);
        }
      }
      // Un nudito por fila (con su anillo).
      const nx = 6 + Math.floor(hsh(fila, 3, 19) * 50);
      pon(nx, y0 + 1, osc(a, 0.78)); pon(nx + 1, y0 + 1, osc(a, 0.86)); pon(nx - 1, y0 + 1, osc(a, 0.92)); pon(nx, y0 + 2, osc(a, 0.92));
    }
  }));
  if (tipo === "mosaico") return (comoUrlR("f|mosaico|122", 16, 16, ({ pon }) => {
    const A = rgb("#ffffff"), B = rgb("#dcefff"), G = rgb("#bcd3e6"), LA = rgb("#ffffff"), SA = rgb("#e8eef5"), LB = rgb("#eaf6ff"), SB = rgb("#c9e1f4");
    for (const [x0, y0, blanco] of [[0, 0, 1], [8, 8, 1], [8, 0, 0], [0, 8, 0]]) for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const X = x0 + x, Y = y0 + y;
      if (x === 7 || y === 7) { pon(X, Y, G); continue; }
      // (Fase 122) El vidriado brilla en su esquina de arriba (dos pixeles) y la junta tiene su hondura.
      pon(X, Y, x === 0 || y === 0 ? (blanco ? LA : LB) : x === 6 || y === 6 ? (blanco ? SA : SB) : (x === 1 && y === 1) || (x === 2 && y === 1) ? rgb("#ffffff") : blanco ? A : B);
      if (y === 7 && x < 7) pon(X, Y, rgb("#aec6da"));
      if (blanco && ((x === 3 && y >= 2 && y <= 4) || (y === 3 && x >= 2 && x <= 4))) pon(X, Y, x === 3 && y === 3 ? rgb("#ffd6e6") : LB);   // la florecita
    }
  }));
  if (tipo === "alfombra") return (comoUrlR("f|alfombra|122", 12, 12, ({ pon, caja }) => {
    const A = rgb("#f6c6d8"); caja(0, 0, 12, 12, A);
    // (Fase 122) Alfombra de pelo corto: su tejido, motitas de pelo más claro y un rombito tono sobre tono (sin corazones).
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { const h = hsh(x, y, 23); if ((x + y) % 2 === 0) pon(x, y, osc(A, 0.965)); if (h > 0.94) pon(x, y, cla(A, 0.16)); else if (h < 0.05) pon(x, y, osc(A, 0.93)); }
    for (const [x, y] of [[3, 1], [2, 2], [4, 2], [1, 3], [5, 3], [2, 4], [4, 4], [3, 5]]) pon(x, y, cla(A, 0.12));
    for (const [x, y] of [[9, 7], [8, 8], [10, 8], [9, 9]]) pon(x, y, osc(A, 0.94));
  }));
  if (tipo === "barro") return (comoUrlR("f|barro|122", 16, 12, ({ pon }) => {
    const A = rgb("#f0b49b"), G = rgb("#fbe0d2");
    for (let f = 0; f < 2; f++) for (let b = -1; b < 2; b++) {
      const x0 = b * 8 + (f % 2) * 4, y0 = f * 6, K = osc(A, 0.94 + hsh(b + 4, f, 29) * 0.1);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) {
        const X = ((x0 + x) % 16 + 16) % 16, Y = y0 + y;
        pon(X, Y, x === 7 || y === 5 ? G : x === 0 || y === 0 ? cla(K, 0.2) : x === 6 || y === 4 ? osc(K, 0.9) : hsh(X, Y, 31) < 0.09 ? osc(K, 0.93) : K);
      }
    }
  }));
  // Pasto (también lo de afuera): matitas claras y oscuras, que se repiten sin que se note.
  return (comoUrlR("f|pasto|122", 24, 16, ({ pon, caja }) => {
    const A = rgb("#8fd59e"), D = rgb("#6fbf84"), L = rgb("#b5e8bd");
    caja(0, 0, 24, 16, A);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 24; x++) if (hsh(x, y, 37) < 0.1) pon(x, y, osc(A, 0.95));
    for (const [x, y] of [[2, 3], [9, 1], [15, 6], [20, 2], [5, 11], [12, 13], [18, 10], [22, 14]]) { pon(x, y, D); pon(x + 1, y - 1, D); pon(x + 2, y, D); pon(x + 1, y, L); }
    for (const [x, y] of [[7, 7], [14, 3], [1, 14], [19, 8]]) { pon(x, y, [255, 214, 232]); pon(x, y + 1, D); }   // florecitas
  }));
}
/**
 * (Fase 74) EL LAMBRÍN de abajo de las paredes, con su zoclo: un pasamanos con su filo y su sombrita, tableros
 * hundidos (sombra arriba y a la izquierda, luz abajo y a la derecha, como molduras de verdad) y el zoclo con su
 * remate, su ranura y su orilla. Del color de la pared, aclarado (como madera pintada). 24 × 29 cuadritos: de
 * y = 316 a y = 432 del mundo.
 */
export const LAMBRIN_ARRIBA = 316, LAMBRIN_ALTO = 116;
export function texLambrin(color, estilo = "tablero") {
  // (Fase 117) Otros estilos: tablitas (machimbre) y azulejo; «ninguno» no se pide (no se dibuja lambrín).
  if (estilo === "tablitas" || estilo === "azulejo") return comoUrlR(claveLambrin(color, estilo), 24, 29, ({ pon }) => {
    const P = mez(rgb(color), [255, 252, 246], estilo === "azulejo" ? 0.5 : 0.62), PL = cla(P, 0.55), PD = osc(P, 0.92), PDD = osc(P, 0.82), LIN = osc(P, 0.7);
    for (let y = 0; y < 29; y++) for (let x = 0; x < 24; x++) {
      let c = P;
      if (y === 0) c = PL; else if (y === 1) c = P; else if (y === 2) c = PD; else if (y === 3) c = PDD;
      else if (y <= 21) {
        if (estilo === "tablitas") { const fx = x % 4; c = fx === 3 ? PDD : fx === 0 ? cla(P, 0.3) : y === 4 ? osc(P, 0.95) : hsh(x, y, 43) < 0.05 ? PD : P; }
        else { const fx = x % 6, fy = (y - 4) % 6; c = fx === 5 || fy === 5 ? cla(P, 0.6) : fx === 0 || fy === 0 ? cla(P, 0.35) : fx === 4 || fy === 4 ? PD : (fx + fy) % 7 === 0 ? cla(P, 0.18) : P; }
      }
      else if (y === 22) c = PL; else if (y === 23 || y === 24) c = P; else if (y === 25) c = PDD; else if (y === 26 || y === 27) c = PD; else c = LIN;
      pon(x, y, c);
    }
  });
  return comoUrlR(`lam|${color}|122`, 24, 29, ({ pon }) => {
    const P = mez(rgb(color), [255, 252, 246], 0.68), PL = cla(P, 0.55), PD = osc(P, 0.92), PDD = osc(P, 0.82), LIN = osc(P, 0.7);
    for (let y = 0; y < 29; y++) for (let x = 0; x < 24; x++) {
      let c = P;
      if (y === 0) c = PL; else if (y === 1) c = P; else if (y === 2) c = PD; else if (y === 3) c = PDD;          // el pasamanos
      else if (y <= 21) {
        const enT = x >= 3 && x <= 20 && y >= 6 && y <= 19;                                                    // el tablero hundido
        // (Fase 122) Tablero de verdad: el marco hundido y, dentro, el centro en relieve con su bisel (luz arriba y a la
        // izquierda, sombra abajo y a la derecha); y en los largueros, la veta de la madera bajo la pintura.
        const enC = x >= 6 && x <= 17 && y >= 9 && y <= 16;
        if (enT && enC) c = x === 6 || y === 9 ? PL : x === 17 || y === 16 ? PD : hsh(x, y, 41) < 0.04 ? osc(P, 0.97) : cla(P, 0.16);
        else if (enT) c = x === 3 || y === 6 ? PDD : x === 20 || y === 19 ? PL : x === 4 || y === 7 ? PD : x === 5 || y === 8 ? osc(P, 0.96) : cla(P, 0.06);
        else if (x === 23) c = PD;                                                                             // la junta entre tableros
        else if (x === 0) c = cla(P, 0.3);
        else if (hsh(x, y >> 2, 47) < 0.3 && y > 4) c = osc(P, 0.975);
        else if (y === 4) c = osc(P, 0.95);                                                                    // sombrita bajo el pasamanos
      }
      else if (y === 22) c = PL;                                                                               // el remate del zoclo
      else if (y === 23 || y === 24) c = P;
      else if (y === 25) c = PDD;                                                                              // su ranura
      else if (y === 26 || y === 27) c = PD;
      else c = LIN;                                                                                            // su orilla con el piso
      pon(x, y, c);
    }
  });
}
/**
 * (Fase 122) LA PENUMBRA DEL CUARTO: lo que hace que un cuarto se sienta íntimo y no un escenario plano. Los rincones
 * de los lados y del techo, y lo de enfrente del piso, quedan un poquito en sombra (en escalones de pixel con su orilla
 * tramada, nada borroso), como cuando la luz se junta en medio del cuarto. Se pinta una vez por ancho de cuarto.
 */
export function pintarPenumbra(cv, w, alto = 720) {
  const P = 6, W = Math.ceil(w / P), Hh = Math.ceil(alto / P);
  if (cv._w === w) return;
  cv._w = w; cv.width = W; cv.height = Hh;
  const c = cv.getContext("2d"), img = c.createImageData(W, Hh), d = img.data;
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const x = (i + 0.5) * P, y = (j + 0.5) * P, lado = Math.min(x, w - x), b = BAY[(j % 4) * 4 + (i % 4)] / 16;
    let a = 0;
    // (Los lados son las paredes de los rincones; arriba, sólo el techo; abajo, lo de enfrente del piso.)
    if (lado < 120) a = Math.max(a, (1 - lado / 120) * 0.26);
    if (y < 64) a = Math.max(a, (1 - y / 64) * 0.16);
    if (alto - y < 120) a = Math.max(a, (1 - (alto - y) / 120) * 0.18);
    if (lado < 120 && y < 120) a = Math.min(0.32, a + (1 - lado / 120) * (1 - y / 120) * 0.1);   // las esquinas, más hondas
    // En escalones (cuatro tonos), con su orilla apenas tramada.
    const q = a * 14 + (b - 0.5) * 0.3, k = Math.max(0, Math.min(4, Math.round(q)));
    const o = (j * W + i) * 4;
    d[o] = 46; d[o + 1] = 22; d[o + 2] = 44; d[o + 3] = Math.round(k * 0.075 * 255);
  }
  c.putImageData(img, 0, 0);
}

/* ── La lluvia: gotitas de 1 × 3, chuecas según el viento ── */
export function texLluvia(clima) {
  const n = { lluvia: 7, tormenta: 12, extra: 18 }[clima] || 7, inc = clima === "extra" ? 2 : 1;
  return comoUrl(`ll|${clima}`, 24, 24, ({ pon }) => {
    const K = [214, 230, 255];
    for (let i = 0; i < n; i++) {
      const x = (i * 7 + (i % 3) * 5) % 24, y = (i * 11 + (i % 4) * 3) % 24;
      for (let j = 0; j < 3 + (clima === "extra" ? 1 : 0); j++) pon((x - Math.floor(j / (3 - inc + 1)) + 24) % 24, (y + j) % 24, K, j === 0 ? 120 : 210);
    }
  });
}

/* ── Charquitos (del ancho del cuarto): dónde están (en el mundo) y su dibujo ── */
/** [x (fracción del cuarto), y (mundo), radio x, radio y]: los usa la lluvia (ondas) y para brincar en ellos. */
export const CHARCOS = [[0.2, 506, 39, 7], [0.62, 492, 51, 8], [0.86, 518, 30, 6], [0.4, 572, 45, 8], [0.75, 598, 33, 7], [0.28, 650, 42, 8], [0.66, 682, 36, 7]];
export const CHARCOS_ARRIBA = 470, CHARCOS_ALTO = 240;
export function texCharcos(ancho) {
  return comoUrl(`ch2|${ancho}`, Math.ceil(ancho / PX), CHARCOS_ALTO / PX, ({ pon }) => {
    const W = Math.ceil(ancho / PX), A = [150, 200, 255], L = [220, 240, 255], O = [110, 160, 220];
    for (const [fx, wy, wrx, wry] of CHARCOS) {
      const cx = fx * W, fy = (wy - CHARCOS_ARRIBA) / PX, rx = Math.round(wrx / PX), ry = wry / PX;
      for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x / rx) ** 2 + (y / ry) ** 2; if (d <= 1) pon(cx + x, fy + y, d > 0.7 ? O : A, d > 0.7 ? 170 : 140); }
      for (let x = -rx + 3; x < -rx + 7; x++) pon(cx + x, fy - 1, L, 220);
      pon(cx + rx - 4, fy + 1, L, 200);
    }
  });
}

/* ── Lo de enfrente de afuera: un lienzo del cuarto, desde y = ARRIBA hasta el piso ── */
export const FRENTE_ARRIBA = 120, FRENTE_ABAJO = 564;
export function pintarFrente(cv, { tipo, ancho, hora = "dia" }) {
  const W = Math.ceil(ancho / PX), H = Math.ceil((FRENTE_ABAJO - FRENTE_ARRIBA) / PX);
  const { pon, caja, listo } = lienzo(W, H, cv);
  const Y = (y) => Math.round((y - FRENTE_ARRIBA) / PX), X = (x) => Math.round(x / PX);
  const noche = hora === "noche";
  if (tipo === "terraza") {
    // El barandal: pasamanos, barrotes y zoclo.
    const C = rgb("#fff7ef"), S = rgb("#e5cdb8"), O = rgb("#b99a86");
    const y0 = Y(370);
    caja(0, y0, W, 3, C); for (let x = 0; x < W; x++) { pon(x, y0 - 1, O); pon(x, y0 + 3, S); pon(x, y0 + 4, O); }
    for (let x = 4; x < W; x += 16) { caja(x, y0 + 5, 3, 19, C); for (let y = y0 + 5; y < y0 + 24; y++) { pon(x - 1, y, O); pon(x + 2, y, S); pon(x + 3, y, O); } }
    caja(0, y0 + 24, W, 2, C); for (let x = 0; x < W; x++) pon(x, y0 + 26, O);
    return listo();
  }
  // La cerca de madera blanca (con su sombrita).
  const B = rgb("#ffffff"), S = rgb("#ead6df"), O = rgb("#b99aab");
  const cy = Y(376), alto = 24;
  for (const ry of [cy + 10, cy + 18]) { caja(0, ry, W, 3, B); for (let x = 0; x < W; x++) { pon(x, ry - 1, O); pon(x, ry + 2, S); pon(x, ry + 3, O); } }
  for (let x = 2; x < W; x += 15) {
    for (let y = cy + 2; y < cy + alto; y++) { caja(x, y, 7, 1, B); pon(x - 1, y, O); pon(x + 6, y, S); pon(x + 7, y, O); }
    for (let i = 0; i < 3; i++) { caja(x + i, cy + 2 - i, 7 - i * 2, 1, B); pon(x + i - 1, cy + 2 - i, O); pon(x + 7 - i, cy + 2 - i, O); }
    pon(x + 3, cy - 1, O);
  }
  // El caminito de piedras.
  const P = rgb("#f3e3d3"), PS = rgb("#d9c2ad");
  for (const [x, y, rx, ry] of [[ancho - 70, 478, 7, 2.6], [ancho - 108, 502, 8, 3], [ancho - 150, 532, 9, 3.2]]) {
    const cx = X(x), c2 = Y(y);
    for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -rx; i <= rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 <= 1) pon(cx + i, c2 + j, j > ry - 1.5 ? PS : P);
  }
  // La fachada de la casa (a la derecha): techo, tablitas, ventanas (prendidas de noche) y su sombra.
  const fx0 = X(ancho - 150), ft = Y(196), fb = Y(472), RO = rgb("#ff86b0"), RO2 = rgb("#f06c9b"), T1 = rgb("#ffd6e2"), T2 = rgb("#ffcbdb"), BO = rgb("#c9849f");
  for (let y = ft; y < fb; y++) for (let x = fx0; x < W; x++) pon(x, y, (y - ft) % 8 === 7 ? T2 : T1);
  for (let y = ft; y < fb; y++) { pon(fx0, y, BO); pon(fx0 + 1, y, [255, 240, 246]); }
  for (let i = 0; i < W - fx0 + 10; i++) { const y = ft - Math.round(i * 0.38); for (let j = y; j < ft; j++) pon(fx0 - 9 + i, j, RO); pon(fx0 - 9 + i, y - 1, BO); for (let k = 0; k < 3; k++) pon(fx0 - 9 + i, ft - k, RO2); }
  const vid = noche ? rgb("#ffe9a8") : rgb("#bfe6ff"), MB = rgb("#ffffff");
  const cx1 = X(ancho - 150 + 44), cy1 = Y(196 + 50);
  for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const d = i * i + j * j; if (d <= 81) pon(cx1 + i, cy1 + j, d <= 49 ? (i + j < -4 && !noche ? cla(vid, 0.5) : vid) : MB); }
  const vx = X(ancho - 16 - 40), vy = Y(196 + 34);
  for (let j = 0; j < 18; j++) for (let i = 0; i < 14; i++) { const arco = j < 4 && (i - 6.5) ** 2 + (j - 4) ** 2 > 36; if (arco) continue; pon(vx + i, vy + j, i < 2 || i > 11 || j > 15 || (j < 6 && (i - 6.5) ** 2 + (j - 6) ** 2 > 25) ? MB : vid); }
  for (let j = 2; j < 16; j++) pon(vx + 7, vy + j, MB);
  return listo();
}

/* ── (Fase 58) El carrito que pasa, el sol y la luna, en pixel ── */
export function texAuto(color = "#ff86b0") {
  return comoUrl(`auto|${color}`, 32, 14, ({ pon, caja }) => {
    const C = rgb(color), O = osc(C, 0.55), L = cla(C, 0.35), V = rgb("#cdeeff"), N = rgb("#3a2a35"), G = rgb("#d8d2dc");
    caja(8, 2, 13, 4, C); caja(2, 6, 28, 5, C);
    for (let x = 9; x < 21; x++) pon(x, 1, O);
    caja(10, 3, 5, 3, V); caja(16, 3, 4, 3, V); pon(15, 3, C); pon(10, 3, cla(V, 0.6));
    for (let x = 2; x < 30; x++) { pon(x, 5, x > 7 && x < 22 ? C : O); pon(x, 11, O); } for (let y = 6; y < 11; y++) { pon(1, y, O); pon(30, y, O); }
    for (let x = 3; x < 29; x++) pon(x, 6, L);
    pon(29, 7, [255, 243, 160]); pon(29, 8, [255, 243, 160]); pon(2, 8, [255, 120, 140]);
    for (const cx of [8, 23]) { caja(cx - 2, 10, 5, 4, N); caja(cx - 1, 11, 3, 2, G); pon(cx, 11, [255, 255, 255]); }
  });
}
/** (Fase 69) EL SOL, más lindo: un disco con su degradado a mano (centro casi blanco, orilla dorada), su brillito arriba
 *  a la izquierda, un halo de cuadritos que se desvanece y, aparte, dos juegos de rayos que se turnan (destellan).
 *  En la tarde es más grande y naranja, con las franjas de atardecer de abajo (como en los juegos retro). */
export function texSol(tarde = false) {
  return comoUrl(`sol69|${tarde}`, 40, 40, ({ pon }) => {
    const C = 20, R = tarde ? 11 : 9;
    const ramp = (tarde ? ["#fff1c8", "#ffd27a", "#ffa25a", "#f2704f", "#d9534f"] : ["#fffdf0", "#fff3a6", "#ffe066", "#ffc845", "#f5a524"]).map(rgb);
    // Halo: cuadritos sueltos que se van desvaneciendo (sin difuminar: sigue siendo pixel).
    for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) {
      const d = Math.hypot(x, y);
      if (d > R + 0.5 && d < R + 7) { const t = (d - R) / 7, a = Math.round(120 * (1 - t) ** 1.6); if (a > 8 && ((x + y) % 2 === 0 || t < 0.35)) pon(C + x, C + y, ramp[1], a); }
    }
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
      const d = Math.hypot(x, y);
      if (d > R + 0.35) continue;
      // La luz viene de arriba a la izquierda: el degradado se corre hacia allá.
      const l = Math.hypot(x + R * 0.32, y + R * 0.32) / (R * 1.32);
      let k = l < 0.28 ? 0 : l < 0.52 ? 1 : l < 0.74 ? 2 : l < 0.92 ? 3 : 4;
      if (d > R - 0.8) k = 4;
      // Franjas de atardecer: en la mitad de abajo, rayitas del color del cielo (huecos) cada vez más gruesas.
      if (tarde && y > 1) { const fr = [3, 6, 8, 10]; if (fr.includes(y) || (y === 11)) continue; }
      pon(C + x, C + y, ramp[k]);
    }
    // El brillito.
    for (const [x, y] of [[-4, -5], [-5, -4], [-3, -5], [-5, -3], [-4, -4]]) pon(C + x, C + y, rgb("#ffffff"), 235);
  });
}
/** Los rayos del sol (dos juegos que se turnan: rectos y diagonales), para que destelle sin girar. */
export function texRayos(tarde = false, b = 0) {
  return comoUrl(`rayos69|${tarde}|${b}`, 40, 40, ({ pon }) => {
    const C = 20, R0 = tarde ? 13 : 11, K = rgb(tarde ? "#ffb26b" : "#ffd24a"), L = rgb(tarde ? "#ffd9a8" : "#fff2a8");
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + (b ? Math.PI / 8 : 0), largo = i % 2 ? 3 : 5;
      for (let r = R0; r < R0 + largo; r++) {
        const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r;
        pon(x, y, r === R0 ? L : K, Math.round(255 * (1 - (r - R0) / (largo + 1))));
      }
    }
  });
}
/** La fase de la luna HOY (0 = nueva, 0.5 = llena), con el mes lunar de 29.53 días contado desde una luna nueva conocida. */
export function faseLuna(fecha = new Date()) {
  const dias = (fecha.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5, m = 29.530588853;
  return (((dias % m) + m) % m) / m;
}
/** (Fase 69) LA LUNA, más linda: con sus cráteres (orilla oscura y centro claro), su sombra según la fase de hoy (lo que no
 *  le da el sol se ve tenue, como en la vida real: «luz de la Tierra») y un halo suave de cuadritos. */
export function texLuna(fase = faseLuna()) {
  // (Nunca casi toda oscura: a lo más un cuarto creciente/menguante gordito, para que siempre se vea bonita.)
  const q = Math.max(3, Math.min(13, Math.round(fase * 16) % 16));
  return comoUrl(`luna69|${q}`, 34, 34, ({ pon }) => {
    const C = 17, R = 9.5, f = q / 16;
    const A = rgb("#fff8dc"), B = rgb("#f2e4b3"), M = rgb("#dccb93"), O = rgb("#b9a875"), N = rgb("#7b7fae"), N2 = rgb("#9094c0");
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
      const d = Math.hypot(x, y);
      if (d > R + 0.5 && d < R + 6) { const t = (d - R) / 6, a = Math.round(70 * (1 - t) ** 2); if (a > 6 && (x + y) % 2 === 0) pon(C + x, C + y, A, a); }
    }
    // ¿Le da el sol? La sombra es una elipse que avanza de derecha a izquierda (hemisferio norte).
    const iluminado = (x, y) => {
      const yy = y / R, ancho = Math.sqrt(Math.max(0, 1 - yy * yy)), xx = x / R;
      const k = Math.cos(f * 2 * Math.PI);   // 1 nueva, -1 llena
      return f < 0.5 ? xx > k * ancho : xx < -k * ancho;
    };
    const craters = [[-3, -3, 2.2], [3, 2, 2.6], [-2, 4, 1.5], [4, -4, 1.3], [-5, 1, 1.1], [1, -1, 1]];
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
      const d = Math.hypot(x, y);
      if (d > R + 0.3) continue;
      let k = d > R - 1 ? M : (x + y) < -6 ? A : B;
      for (const [cx, cy, cr] of craters) { const dc = Math.hypot(x - cx, y - cy); if (dc <= cr) k = dc > cr - 0.9 && (x - cx) + (y - cy) > 0 ? O : M; }
      if (!iluminado(x, y)) k = d > R - 1 ? N2 : (x + y) % 3 === 0 ? N2 : N;
      pon(C + x, C + y, k);
    }
    for (const [x, y] of [[-5, -6], [-6, -5], [-4, -6]]) if (iluminado(x, y)) pon(C + x, C + y, rgb("#ffffff"), 220);
  });
}

/** (Fase 59) Nubecita pixel (tres formas), blanca con su sombra abajo y su brillito arriba. */
export function texNubePx(v = 0) {
  const B = [[[10, 9, 9, 5], [20, 6, 9, 6], [30, 8, 8, 5], [38, 10, 7, 4]], [[9, 9, 8, 4], [18, 7, 8, 5], [27, 9, 7, 4]], [[8, 10, 7, 4], [17, 7, 10, 6], [28, 6, 8, 6], [37, 9, 8, 5], [45, 11, 6, 3]]][v % 3];
  return comoUrl(`nube|${v % 3}`, 52, 16, ({ pon }) => {
    const A = rgb("#ffffff"), S = rgb("#e4dcf2"), L = rgb("#fffaff");
    for (let y = 0; y < 16; y++) for (let x = 0; x < 52; x++) {
      const dentro = B.some(([bx, by, rx, ry]) => ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2 <= 1) && y <= 13;
      if (!dentro) continue;
      const abajo = !B.some(([bx, by, rx, ry]) => ((x - bx) / rx) ** 2 + ((y + 2 - by) / ry) ** 2 <= 1) || y >= 12;
      const arriba = !B.some(([bx, by, rx, ry]) => ((x - bx) / rx) ** 2 + ((y - 2 - by) / ry) ** 2 <= 1);
      pon(x, y, abajo ? S : arriba ? L : A);
    }
  });
}
/** (Fase 59) Pajarito pixel con dos cuadros (alas arriba y abajo) para que aletee. */
export function texPajaro() {
  return comoUrl("pajaro", 14, 5, ({ pon }) => {
    const K = rgb("#4b3a52");
    for (const [x, y] of [[0, 0], [1, 1], [2, 2], [3, 2], [4, 1], [5, 0], [3, 3]]) pon(x, y, K);
    for (const [x, y] of [[0, 3], [1, 2], [2, 2], [3, 2], [4, 2], [5, 3], [3, 3]]) pon(7 + x, y, K);
  });
}

/** (Fase 59/60) La pared entre dos cuartos, en perspectiva (2.5D), de 80 × 180 cuadritos (todo el alto del mundo):
 *  · su cara de lado junto a la esquina (con el color de la pared del cuarto que se ve) y su orilla,
 *  · su base sobre el piso, que se abre hacia ti según dónde esté la cámara (`off`, en unidades del mundo),
 *  · y su puerta DE LADO, parada sobre la base (abierta o cerrada). `exterior`: la pared de la casa (más gruesa). */
export function pintarMuro3d(cv, off, { abierta = false, exterior = false, pared = "#ffe1ec" } = {}) {
  const L = lienzo(80, 180, cv), PISO_ = 108, HONDO = 72;
  const A = rgb(exterior ? "#f1e2d3" : "#fff6ee"), O = rgb(exterior ? "#c9ab93" : "#e3c9d4"), S = rgb("#5a2846");
  const W = rgb(pared), Wo = W.map((v) => Math.round(v * 0.8)), Wd = W.map((v) => Math.round(v * 0.68));
  const xEn = (t) => 40 + (off / 4) * t, yEn = (t) => PISO_ + HONDO * t;
  const grueso = exterior ? 1.6 : 1;
  // 1) La cara de lado de la pared, cerquita de la esquina (lo que hace que se vea en 3D).
  const tCara = 0.2, xa = 40, xb = xEn(tCara);
  if (Math.abs(xb - xa) >= 1) {
    const izq = Math.min(xa, xb), der = Math.max(xa, xb);
    for (let x = Math.floor(izq); x <= Math.ceil(der); x++) {
      const t = Math.abs(off) < 1 ? 0 : lim01((x - 40) / ((off / 4) || 1)) , ybajo = yEn(Math.min(tCara, t));
      for (let y = 0; y <= ybajo; y++) L.pon(x, y, (x + y) % 7 === 0 ? Wd : Wo);
    }
    for (let y = 0; y <= yEn(tCara); y++) L.pon(Math.round(xb), y, O);   // su orilla (el grueso de la pared)
  }
  // 2) La base sobre el piso.
  for (let y = PISO_; y < 180; y++) {
    const t = (y - PISO_) / (HONDO - 1), cx = xEn(t), m = (2 + Math.round(2.6 * t)) * grueso, a = Math.round(cx - m), b = Math.round(cx + m);
    for (let x = a; x <= b; x++) L.pon(x, y, x === a || x === b || y === 179 ? O : A);
    for (let i = 1; i <= 3; i++) L.pon(b + i, y, S, [70, 40, 18][i - 1]);
  }
  // 3) La puerta de lado (de t1 a t2 del fondo hacia ti), parada sobre la base.
  const t1 = 0.3, t2 = 0.56, alto = (t) => 38 * (0.92 + 0.3 * t);
  const MARCO = rgb(exterior ? "#8a5a44" : "#4a3346"), HOJA = rgb(exterior ? "#c98a62" : "#f2a7c3"), HOJA2 = rgb(exterior ? "#a8704f" : "#e38fb1");
  // (Aunque la veas casi de canto, la puerta siempre tiene su anchito para que se note que es puerta.)
  const dx0 = xEn(t2) - xEn(t1), dxP = (Math.sign(off) || 1) * Math.max(Math.abs(dx0), 8), xP = (t) => xEn(t1) + ((t - t1) / (t2 - t1)) * dxP;
  const pasos = Math.max(2, Math.round(Math.abs(dxP)) + 2);
  for (let i = 0; i <= pasos; i++) {
    const t = t1 + (t2 - t1) * (i / pasos), x = Math.round(xP(t)), yb = Math.round(yEn(t)), yt = Math.round(yb - alto(t));
    if (!abierta) for (let y = yt; y <= yb; y++) L.pon(x, y, i === 0 || i === pasos ? MARCO : (y - yt) % 9 === 0 ? HOJA2 : HOJA);
    else { L.pon(x, yt, MARCO); for (let y = yt + 1; y <= yb; y++) if (i === 0 || i === pasos) L.pon(x, y, MARCO); }
  }
  // La perilla, o (abierta) la hoja pegadita a la pared hacia el fondo.
  if (!abierta) { const t = t1 + (t2 - t1) * 0.78; L.pon(Math.round(xP(t)), Math.round(yEn(t) - alto(t) * 0.48), rgb("#ffd36e")); L.pon(Math.round(xP(t)), Math.round(yEn(t) - alto(t) * 0.48) + 1, rgb("#c9a040")); }
  else for (let y = Math.round(yEn(t1) - alto(t1)); y <= Math.round(yEn(t1)); y++) { L.pon(Math.round(xP(t1) - Math.sign(dxP) * 2), y, HOJA2); L.pon(Math.round(xP(t1) - Math.sign(dxP)), y, HOJA); }
  L.listo();
}
const lim01 = (v) => Math.max(0, Math.min(1, v));


/* ═══ (Fase 61) La cajita 3D de cada cuarto, en pixel art: las paredes de los lados con su tapiz EN PERSPECTIVA,
 *  el piso en perspectiva (las tablas se juntan hacia el fondo), zoclos en las tres paredes, la esquina con su
 *  sombrita, el corte de la pared adelante y las puertas DE LADO (en la pared de su lado, abiertas o cerradas).
 *  La pared de atrás es la de siempre (CSS); este lienzo pinta todo lo demás. Un cuadrito = 3 del mundo. ═══ */
const ARRIBA3D = -330, ABAJO3D = 800, PXC = 4;   // (Fase 74: cuadritos de 4, como los muebles)   // (hasta 800: abajo del cuarto se sigue viendo el piso)
const datosDe = (t) => { if (!t) return null; if (!t.datos) t.datos = t.cv.getContext("2d").getImageData(0, 0, t.tw, t.th).data; return t; };
const muestra = (t, u, v) => { const x = ((Math.floor(u) % t.tw) + t.tw) % t.tw, y = ((Math.floor(v) % t.th) + t.th) % t.th, i = (y * t.tw + x) * 4; return [t.datos[i], t.datos[i + 1], t.datos[i + 2]]; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** cfg: { w, pared: clave del tapiz, piso: clave del piso, izq/der: null o { puerta, abierta, exterior, cap } } */
export function pintarCaja(cv, cfg, soloPuertas = false) {
  const W = Math.ceil(cfg.w / PXC), HH = Math.ceil((ABAJO3D - ARRIBA3D) / PXC);
  let c = cv._c, img = cv._img;
  if (!img || cv.width !== W || cv.height !== HH || !soloPuertas) { cv.width = W; cv.height = HH; c = cv.getContext("2d"); img = c.createImageData(W, HH); cv._c = c; cv._img = img; }
  // (Fase 62) B: ancho al fondo; F: ancho enfrente (menos que el cuarto: a los lados queda el corte de la pared, que se dibuja aparte).
  const d = img.data, w = cfg.w, cx = w / 2, B = FONDO_3D, F = FRENTE_3D, L = cx - (w * B) / 2, Rr = cx + (w * B) / 2, FL = cx - (w * F) / 2;
  // (Fase 117) Cada pared de lado con su tapiz y su lambrín (o sin lambrín).
  const tf = datosDe(cache.get(cfg.piso));
  const tpI = datosDe(cache.get(cfg.paredI || cfg.pared)), tpD = datosDe(cache.get(cfg.paredD || cfg.pared));
  const tlDe = (k) => (k === "" ? null : datosDe(k ? cache.get(k) : null)), tlI = tlDe(cfg.lambrinI ?? cfg.lambrin), tlD = tlDe(cfg.lambrinD ?? cfg.lambrin);
  const MOL = cfg.moldura === "ancha" ? 1.45 : cfg.moldura === "no" ? 0 : 1;
  const ZOC = [255, 250, 247], ZOC2 = [232, 214, 222], LINEA = [120, 80, 105];
  const put = (i, j, k, f = 1, a = 255) => { const o = (j * W + i) * 4; d[o] = Math.min(255, k[0] * f); d[o + 1] = Math.min(255, k[1] * f); d[o + 2] = Math.min(255, k[2] * f); d[o + 3] = a; };
  // (Fase 62) La puerta, en la pared de su lado: de 0.24 a 0.58 de hondo y poquito más alta que el monito (160), con su marco claro,
  // su orilla, dos tableros hundidos, la manija del lado de enfrente y la rendija de abajo. Abierta: el pasillo oscurito.
  const U0 = 0.24, U1 = 0.58, HT = 160;   // (Fase 71: de tamaño normal; antes 0.16…0.66 y 186 de alto)
  const puertaEn = (lado, u, hgt) => {
    const p = lado < 0 ? cfg.izq : cfg.der;
    if (!p?.puerta || u < U0 || u > U1 || hgt > HT + 7) return null;
    const hx = /^#?([0-9a-f]{6})$/i.exec(p.color || ""), hn = hx ? parseInt(hx[1], 16) : 0;
    const ORILLA = p.exterior ? [140, 98, 76] : [178, 136, 158], MARCO = p.exterior ? [236, 214, 196] : [255, 247, 242], HOJA = hx ? [hn >> 16, (hn >> 8) & 255, hn & 255] : p.exterior ? [199, 136, 96] : [240, 163, 192];
    if (u < U0 + 0.008 || u > U1 - 0.008 || hgt > HT + 4) return ORILLA;
    if (u < U0 + 0.03 || u > U1 - 0.03 || hgt > HT - 3) return MARCO.map((v) => v * (hgt > HT - 3 ? 0.97 : 1));
    if (u < U0 + 0.038 || u > U1 - 0.038 || hgt > HT - 7) return ORILLA.map((v) => v * 0.9);
    const fu = (u - U0) / (U1 - U0);   // 0 al fondo … 1 enfrente
    // (Fase 63) Abriéndose poco a poco: la hoja gira hacia su bisagra (atrás) y se va viendo el pasillo oscurito.
    const ap = p.ap ?? (p.abierta ? 1 : 0);
    if (ap > 0) {
      const lim = 1 - 0.8 * ap;
      if (fu < lim) return HOJA.map((v) => v * (0.92 - 0.24 * ap + 0.1 * (fu / Math.max(0.05, lim))));
      const f = 0.4 + 0.32 * (hgt / HT); return [50 * f, 36 * f, 58 * f];
    }
    const ku = U1 - 0.078;
    if (Math.abs(u - ku) < 0.011 && Math.abs(hgt - 74) < 4) return [255, 214, 120];   // la manija
    if (Math.abs(u - ku) < 0.017 && Math.abs(hgt - 74) < 6.5) return [170, 116, 60];
    if (hgt < 4) return HOJA.map((v) => v * 0.62);                                     // la rendija de abajo
    let f = 0.88 + 0.14 * fu + 0.04 * (hgt / HT);
    const a = U0 + 0.075, b = U1 - 0.075, m = (a + b) / 2, en = (u0, u1, h0, h1) => u > u0 && u < u1 && hgt > h0 && hgt < h1;
    const arriba = en(a, m - 0.012, 88, HT - 20) || en(m + 0.012, b, 88, HT - 20), abajo = en(a, m - 0.012, 16, 76) || en(m + 0.012, b, 16, 76);
    if (arriba || abajo) { f *= 0.9; if (en(a, b, abajo ? 72 : HT - 24, abajo ? 76 : HT - 20)) f *= 1.12; }   // tablero hundido con su brillito arriba
    return HOJA.map((v) => v * f);
  };
  const pixel = (i, j) => {
    const X = (i + 0.5) * PXC, Y = ARRIBA3D + (j + 0.5) * PXC, b = BAY[(j % 4) * 4 + (i % 4)] / 16;
    // (Fase 62) El corte de la pared (enfrente, a los lados) va en otro lado, encima de los monitos: aquí queda vacío.
    if (X < FL || X > w - FL) return put(i, j, [0, 0, 0], 1, 0);
    // (Fase 71) EL TECHO: arriba de la pared de atrás y de las de los lados (la orilla de arriba de cada pared va de
    // TECHO_ATRAS, al fondo, a TECHO_FRENTE, enfrente). Tablitas claras en perspectiva y su moldura donde se juntan.
    let aoT = 0;   // (Fase 74) la sombrita que hace la moldura del techo sobre la pared (0…1)
    if (Y < TB + 30) {
      const se = Math.abs(X - cx) / (w / 2), u = se <= B ? 0 : Math.min(1, (se - B) / (F - B)), yT = TB + u * (TF - TB);
      if (Y < yT) {
        const t = Math.min(1, Math.max(0, (TB - Y) / (TB - TF))), sc = B + (F - B) * t, xl = cx + (X - cx) / sc;
        let f = 0.88 + 0.12 * t;
        if (yT - Y < 7) f *= 0.9;                                   // sombrita junto a la moldura
        // (Fase 122) Un techo de yeso cálido con sus vigas de madera clara (menos rayas que antes: se veía como una reja),
        // la luz en la cara de cada viga y su sombrita, y el yeso con sus manchitas suaves.
        const tabla = ((xl % 150) + 150) % 150;
        if (tabla < 3) return put(i, j, [196, 160, 136], f);                                 // la cara en sombra de la viga
        if (tabla < 9) return put(i, j, tabla < 5 ? [236, 204, 172] : [222, 186, 152], f);   // la viga (su filo con luz)
        if (tabla < 12) return put(i, j, [226, 210, 206], f);                                // la sombrita de la viga en el yeso
        const mancha = hsh(Math.floor(xl / 14), Math.floor(Y / 6), 91);
        return put(i, j, mancha > 0.8 ? [255, 250, 244] : mancha < 0.18 ? [244, 234, 228] : [250, 243, 237], f + (b - 0.5) * 0.03);
      }
      const m0 = Y - yT;
      // (Fase 74) La moldura con su perfil: su línea, el bocel clarito, la media caña en sombra, otro filo y su orilla.
      // (Fase 117) Fina, ancha o sin moldura (sólo la línea del techo).
      if (!MOL) { if (m0 < 2) return put(i, j, LINEA); if (m0 < 12) aoT = 1 - m0 / 12; }
      else {
        const m = m0 / MOL;
        if (m < 14) return put(i, j, m < 2 ? LINEA : m < 5 ? [255, 253, 250] : m < 8 ? [236, 222, 228] : m < 10 ? [250, 244, 246] : m < 12 ? [214, 194, 204] : [150, 120, 140], 1, m >= 12 ? 190 : 255);
        if (m < 30) aoT = 1 - (m - 14) / 16;
      }
    }
    if (Y >= PISO_M) {
      const t = (Y - PISO_M) / (H_M - PISO_M), s = B + (F - B) * Math.min(1, t), half = (w / 2) * s, ax = Math.abs(X - cx);
      if (ax <= half) {   // El piso.
        if (!tf) return put(i, j, [0, 0, 0], 1, 0);
        const xl = cx + (X - cx) / s, k = muestra(tf, xl / PXC, (Y - PISO_M) / PXC / s);
        let f = 0.84 + 0.16 * t;
        if (half - ax < 10) f *= 0.86 + (half - ax) / 70;   // sombrita junto a las paredes
        if (Y - PISO_M < 8) f *= 0.82 + (Y - PISO_M) / 45;  // y junto a la de atrás
        return put(i, j, k, f + (b - 0.5) * 0.03);
      }
    } else if (X >= L && X <= Rr) {
      // La pared de atrás se ve a través; sólo su esquina y la sombrita junto a ella.
      const e = Math.min(X - L, Rr - X);
      if (e < 1.6) return put(i, j, LINEA, 1, 150);
      // (Fase 74) Sombritas de rincón: junto a las esquinas y bajo la moldura, en escalones tramados (no un degradado).
      const ae = e < 18 ? 1 - e / 18 : 0, a = Math.max(ae * 52, aoT * 44);
      if (a > 0) { const esc = a > 34 ? 1 : a > 18 ? (b > 0.3 ? 0.72 : 0.5) : b > 0.55 ? 0.5 : 0; if (esc) return put(i, j, [60, 30, 50], 1, Math.round(a * esc)); }
      return put(i, j, [0, 0, 0], 1, 0);
    }
    // Las paredes de los lados.
    const lado = X < cx ? -1 : 1, se = Math.min(F, Math.max(B, (lado < 0 ? cx - X : X - cx) / (w / 2))), u = (se - B) / (F - B), Ye = PISO_M + u * (H_M - PISO_M);
    const hgt = (Ye - Y) / se;
    if (hgt < 0) return put(i, j, [0, 0, 0], 1, 0);
    const pu = puertaEn(lado, u, hgt);
    if (pu) return put(i, j, pu);
    let f = (lado < 0 ? 0.9 : 0.95) * (0.92 + 0.08 * u) * (1 - 0.1 * aoT);
    if (hgt < 1.8) return put(i, j, LINEA, 0.9);
    // (Fase 74) El lambrín con su zoclo también en las paredes de los lados (en perspectiva, como el de atrás).
    const tl = lado < 0 ? tlI : tlD, tp = lado < 0 ? tpI : tpD;
    if (tl && hgt < LAMBRIN_ALTO) return put(i, j, muestra(tl, (u * PARED_3D) / PXC, (LAMBRIN_ALTO - hgt) / PXC), f + 0.04);
    if (hgt < 14) return put(i, j, hgt > 12 ? ZOC2 : ZOC, f + 0.06);
    if (!tp) return put(i, j, [255, 225, 236], f);
    return put(i, j, muestra(tp, (u * PARED_3D) / PXC, -hgt / PXC), f + (b - 0.5) * 0.025);
  };
  if (!soloPuertas) { for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) pixel(i, j); c.putImageData(img, 0, 0); return; }
  // Sólo donde están las puertas (al abrirse o cerrarse): rapidito.
  for (const lado of [-1, 1]) {
    if (!(lado < 0 ? cfg.izq : cfg.der)?.puerta) continue;
    const xs = [U0 - 0.02, U1 + 0.02].map((u) => { const se = B + u * (F - B); return lado < 0 ? cx - se * w / 2 : cx + se * w / 2; });
    const i0 = Math.max(0, Math.floor(Math.min(...xs) / PXC) - 1), i1 = Math.min(W - 1, Math.ceil(Math.max(...xs) / PXC) + 1);
    const y1 = PISO_M + (U1 + 0.02) * (H_M - PISO_M), j0 = Math.max(0, Math.floor((PISO_M + (U0 - 0.02) * (H_M - PISO_M) - HT - 20 - ARRIBA3D) / PXC)), j1 = Math.min(HH - 1, Math.ceil((y1 - ARRIBA3D) / PXC) + 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) pixel(i, j);
    c.putImageData(img, 0, 0, i0, j0, i1 - i0 + 1, j1 - j0 + 1);
  }
}
/**
 * (Fase 118) Lo colgado en las paredes de los lados, en la cajita (en perspectiva): cada cosa entre sus dos puntas a lo
 * hondo (u0, u1: 0 al fondo … 1 enfrente) y su altura (hb: su orilla de abajo; h: lo que mide), del lado que va.
 */
export function pintarColgadoLado(cv, w, cosas) {
  const c = cv.getContext("2d"), cx = w / 2, B = FONDO_3D, F = FRENTE_3D;
  const pt = (lado, u, hgt) => { const se = B + u * (F - B), X = lado < 0 ? cx - se * w / 2 : cx + se * w / 2, Y = PISO_M + u * (H_M - PISO_M) - hgt * se; return [X / PXC, (Y - ARRIBA3D) / PXC]; };
  c.save(); c.imageSmoothingEnabled = false;
  for (const q of cosas) {
    if (!q.img) continue;
    // La cosa se pinta del lado de adentro: a la izquierda, de lo de enfrente (izquierda de la imagen) a lo del fondo.
    const [ua, ub] = q.lado < 0 ? [q.u1, q.u0] : [q.u0, q.u1];
    const tl = pt(q.lado, ua, q.hb + q.h), tr = pt(q.lado, ub, q.hb + q.h), bl = pt(q.lado, ua, q.hb);
    const iw = q.img.width || q.img.naturalWidth, ih = q.img.height || q.img.naturalHeight;
    if (!iw || !ih) continue;
    c.setTransform((tr[0] - tl[0]) / iw, (tr[1] - tl[1]) / iw, (bl[0] - tl[0]) / ih, (bl[1] - tl[1]) / ih, tl[0], tl[1]);
    if (q.f) { c.translate(iw, 0); c.scale(-1, 1); }
    c.globalAlpha = 0.97; c.drawImage(q.img, 0, 0, iw, ih);
  }
  c.restore();
}
/** La clave con la que se guardó el tapiz / el piso (para la cajita 3D). */
export const claveTapiz = (color, patron) => `p|${color}|${patron}|122`;
export const clavePiso = (tipo) => (PISOS[tipo] || ["mosaico", "alfombra", "barro"].includes(tipo) ? `f|${tipo}|122` : "f|pasto|122");
export const claveLambrin = (color, estilo = "tablero") => (estilo === "tablero" || !estilo ? `lam|${color}|122` : `lam|${color}|${estilo}|117`);
/** (Fase 117) La cara de afuera de las paredes: ladrillo, tablas (siding), piedra, estuco o liso, del color que elijas. */
export function texFachadaR(color, tipo) {
  if (tipo !== "tablas" && tipo !== "estuco" && tipo !== "liso") return texParedR(color, tipo === "piedra" ? "piedra" : "ladrillo");
  return comoUrlR(`x|${color}|${tipo}|117`, 24, 24, ({ pon }) => {
    const B = rgb(color);
    for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
      let c = B;
      if (tipo === "tablas") { const fy = y % 6; c = fy === 5 ? osc(B, 0.78) : fy === 4 ? osc(B, 0.9) : fy === 0 ? cla(B, 0.22) : hsh(x, y, 61) < 0.06 ? osc(B, 0.95) : B; }
      else if (tipo === "estuco") { const h = hsh(x, y, 67); c = h < 0.16 ? osc(B, 0.93) : h > 0.86 ? cla(B, 0.16) : B; }
      else { const h = hsh(x, y, 71); c = h < 0.05 ? osc(B, 0.96) : B; }
      pon(x, y, c);
    }
  });
}

/* ── (Fase 66) Sombras y luces en pixel (nada de degradados lisos) ── */
/** La sombrita pixel de algo del piso: un óvalo de `celdas` cuadritos de ancho (de 4 del mundo), con su centro más
 *  oscuro y la orilla tramada. `sol`: la verdosa de afuera de día. */
export function sombraPx(celdas, sol = false) {
  const w = Math.max(3, Math.min(90, Math.round(celdas))), h = Math.max(3, Math.min(7, Math.round(w / 6) + 2)), k = sol ? [36, 58, 40] : [70, 34, 60];
  return comoUrl("sombra" + w + (sol ? "s" : ""), w, h, (L) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = (i + 0.5 - w / 2) / (w / 2), dy = (j + 0.5 - h / 2) / (h / 2), r = dx * dx + dy * dy;
      if (r > 1) continue;
      const a = r < 0.3 ? (sol ? 92 : 78) : r < 0.65 ? (sol ? 58 : 48) : (i + j) % 2 ? (sol ? 30 : 24) : 0;
      if (a) L.pon(i, j, k, a);
    }
  });
}
/** El cono de luz de la lámpara del techo, en pixel: escalones de luz con trama (no un degradado liso). */
export function conoLuzPx() {
  const w = 60, h = 95;
  return comoUrl("cono", w, h, (L) => {
    for (let j = 0; j < h; j++) {
      const f = j / h, ancho = 6 + f * 24;
      for (let i = 0; i < w; i++) {
        const dx = Math.abs(i + 0.5 - w / 2) / ancho;
        if (dx > 1) continue;
        const v = (1 - f * 0.85) * (1 - dx * dx), b = BAY[(j % 4) * 4 + (i % 4)] / 16;
        const n = Math.floor(v * 4 + b * 0.9);
        if (n > 0) L.pon(i, j, [255, 243, 176], [0, 34, 58, 84, 100][Math.min(4, n)]);
      }
    }
  });
}

/* ═══ (Fase 71) EL SUBTERRÁNEO: lo de enfrente del piso (donde ya no se acomoda) es un corte de la tierra, como en una
 *  casita de muñecas sobre su terreno: la orilla del piso, capas de tierra, barro y roca, raíces, piedras, huesitos,
 *  gusanitos, cristales, un cráneo de dinosaurio y un gnomo enterrado. Cada cuarto el suyo (sale siempre igual: su
 *  semilla es su nombre). Un cuadrito = 4 del mundo, como los muebles. ═══ */
const CRANEO = [
  "...........oooooo.......",
  "........ooobbbbbbo......",
  "......oobbbbbbbbbboo....",
  "....oobbbbbbbbbbbbbbo...",
  "...obbbbbbbbbbbdddsbbo..",
  "..obbddbbbbbbbbddddsbbo.",
  ".obbbddbbbbbsbbbdddbbbo.",
  "obbbbbbbbbbbbssbbbbbbbo.",
  "otbtbtbtbtbtbbbbbbbbbo..",
  ".ododododododssssssso...",
  "..otbtbtbtbtbbbbbbbo....",
  "...obbbbbbbbbbbbbbo.....",
  "....oooooooooooooo......",
];
const GNOMO = [
  "......r....",
  ".....rr....",
  ".....rrR...",
  "....rrrR...",
  "....rrrrR..",
  "...rrrrrR..",
  "..rrrrrrrR.",
  "..ffffffff.",
  "..feffffef.",
  "..ffffnfff.",
  ".wwwffffwww",
  ".wwwwwwwwww",
  "..wwwwwwww.",
  "..bwwwwwwb.",
  ".bbbwwwwbbb",
  ".bbbbwwbbbb",
  "..bbbbbbbb.",
];
const HUESO = ["bb...bb", ".bbbbb.", "bb...bb"];
const PAL_SUB = { o: [96, 80, 62], b: [240, 229, 204], s: [208, 192, 160], d: [56, 42, 44], t: [255, 251, 242], r: [214, 66, 60], R: [158, 44, 48], f: [246, 204, 168], e: [44, 32, 44], n: [238, 150, 130], w: [246, 246, 246] };
PAL_SUB.b2 = [70, 112, 192];
export function texSubsuelo(k, wm) {
  const w = Math.max(40, Math.ceil(wm / 4)), h = 110;
  return comoUrl(`sub|${k}|${w}`, w, h, ({ pon, caja }) => {
    let sem = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const R = () => (sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0) / 4294967296;
    const fase = R() * 6, fase2 = R() * 6;
    const capa = (x, y) => {
      const l1 = 16 + Math.sin(x * 0.09 + fase) * 2, l2 = 38 + Math.sin(x * 0.06 + fase2) * 3, l3 = 46 + Math.sin(x * 0.07 + fase) * 2;
      return y < l1 ? [112, 78, 52] : y < l2 ? [96, 66, 47] : y < l3 ? [146, 94, 62] : [80, 62, 58];
    };
    const ocupado = new Uint8Array(w * h), marca = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h) ocupado[y * w + x] = 1; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = capa(x, y), b = BAY[(y % 4) * 4 + (x % 4)] / 16, r = R();
      let k2 = c;
      // En el cambio de capa, tramado (como en los juegos de antes).
      const c2 = capa(x, y + 2);
      if (c2 !== c && b > 0.5) k2 = c2;
      if (r < 0.035) k2 = cla(k2, 0.16); else if (r < 0.07) k2 = osc(k2, 0.78);
      pon(x, y, k2);
    }
    // La orilla del piso (el corte de la duela) y su sombrita.
    caja(0, 0, w, 1, [92, 60, 52]); caja(0, 1, w, 1, [176, 128, 92]); caja(0, 2, w, 1, [140, 98, 72]); caja(0, 3, w, 1, [70, 48, 40]);
    // Piedritas sueltas.
    for (let i = 0; i < w * 0.35; i++) { const x = Math.floor(R() * w), y = 5 + Math.floor(R() * (h - 8)); pon(x, y, [150, 142, 150]); pon(x + 1, y, [118, 112, 122]); pon(x, y - 1, [182, 176, 186]); }
    // Raíces que bajan del piso.
    for (let i = 0; i < Math.max(3, w / 30); i++) {
      let x = 2 + R() * (w - 4), y = 4;
      const largo = 6 + R() * 16;
      for (let t = 0; t < largo; t++) { pon(x, y, [158, 118, 84]); if (R() < 0.3) pon(x + (R() < 0.5 ? -1 : 1), y, [130, 96, 68]); x += R() < 0.33 ? -1 : R() < 0.5 ? 1 : 0; y += 1; }
    }
    // Un sprite (con su contorno de tierra oscura alrededor) donde haya lugar.
    const dibuja = (spr, x0, y0, pal = PAL_SUB) => {
      spr.forEach((fila, j) => [...fila].forEach((ch, i) => {
        if (ch === ".") return;
        const k3 = pal[ch]; if (!k3) return;
        pon(x0 + i, y0 + j, k3); marca(x0 + i, y0 + j);
      }));
      spr.forEach((fila, j) => [...fila].forEach((ch, i) => {
        if (ch === ".") return;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x0 + i + dx, yy = y0 + j + dy, f = spr[j + dy]?.[i + dx]; if ((f == null || f === ".") && !ocupado[yy * w + xx]) pon(xx, yy, osc(capa(xx, yy), 0.62)); }
      }));
    };
    const PAL_GNOMO = { ...PAL_SUB, b: PAL_SUB.b2 };
    const libre = (x0, y0, ww, hh) => { for (let y = y0 - 1; y < y0 + hh + 1; y++) for (let x = x0 - 1; x < x0 + ww + 1; x++) if (x < 0 || y < 4 || x >= w || y >= h || ocupado[y * w + x]) return false; return true; };
    const poner = (ww, hh, y0, y1, f, intentos = 30) => { for (let i = 0; i < intentos; i++) { const x = Math.floor(R() * (w - ww - 2)) + 1, y = Math.floor(y0 + R() * (y1 - y0)); if (libre(x, y, ww, hh)) { f(x, y); return true; } } return false; };
    // El cráneo de dinosaurio (a veces mirando al otro lado) y el gnomo enterrado.
    const espejo = (spr) => spr.map((f) => [...f].reverse().join(""));
    poner(24, 13, 8, 22, (x, y) => dibuja(R() < 0.5 ? CRANEO : espejo(CRANEO), x, y));
    poner(11, 17, 6, 14, (x, y) => dibuja(GNOMO, x, y, PAL_GNOMO));
    poner(24, 13, 52, 90, (x, y) => dibuja(R() < 0.5 ? CRANEO : espejo(CRANEO), x, y));   // otro fósil, más hondo
    // Piedras grandes (con su luz arriba a la izquierda).
    for (let n = 0; n < 6 + Math.floor(w / 45); n++) {
      const rx = 2 + Math.floor(R() * 5), ry = 1 + Math.floor(R() * 3);
      poner(rx * 2 + 1, ry * 2 + 1, 6, h - 10, (x0, y0) => {
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
          const q = (x / (rx + 0.5)) ** 2 + (y / (ry + 0.5)) ** 2; if (q > 1) continue;
          const borde = (x / (rx - 0.2)) ** 2 + (y / (ry - 0.2)) ** 2 > 1;
          pon(x0 + rx + x, y0 + ry + y, borde ? [70, 64, 76] : x + y < -1 ? [176, 170, 184] : x + y > 1 ? [104, 98, 112] : [138, 132, 146]); marca(x0 + rx + x, y0 + ry + y);
        }
      });
    }
    // Huesitos, cristalitos y gusanitos.
    for (let n = 0; n < 2; n++) poner(7, 3, 10, h - 6, (x, y) => dibuja(HUESO, x, y));
    poner(5, 5, 30, h - 8, (x, y) => { const C = R() < 0.5 ? [[255, 160, 200], [200, 90, 150], [255, 220, 236]] : [[150, 200, 255], [80, 130, 210], [220, 240, 255]]; for (const [dx, dy, t] of [[2, 0, 2], [1, 1, 0], [2, 1, 0], [3, 1, 1], [0, 2, 0], [1, 2, 0], [2, 2, 1], [3, 2, 1], [4, 2, 1], [1, 3, 1], [2, 3, 1], [3, 3, 1]]) { pon(x + dx, y + dy, C[t]); marca(x + dx, y + dy); } });
    for (let n = 0; n < 3; n++) poner(4, 2, 5, 40, (x, y) => { pon(x, y, [236, 140, 160]); pon(x + 1, y + 1, [236, 140, 160]); pon(x + 2, y + 1, [220, 120, 146]); pon(x + 3, y, [236, 140, 160]); pon(x + 3, y - 1, [60, 40, 44]); });
  });
}

/* ═══ (Fase 86) LA TIERRA DEBAJO DE LA CASITA EN 3D: la casita flota en el espacio sobre su pedazo de terreno, y sus
 *  costados son un corte de la tierra: el pasto, capas de tierra, barro, arena y roca, raíces, piedras y, enterrados,
 *  esqueletos de dinosaurio completos, cráneos, amonitas, un pez fósil, un cofre con monedas, una botella con su carta,
 *  el gnomo, gusanitos y cristales que brillan en la roca. Un cuadrito = 4 del mundo. Cada costado sale siempre igual
 *  (su semilla es su nombre); lo hondo se pierde en lo negro del espacio (eso lo pinta la vista 3D). ═══ */
export const TIERRA3D_PX = 170;
const AMONITA = [".ooooo.", "obbsbbo", "obsoobo", "obsbsbo", "obbsobo", ".obbbo.", "..ooo.."];
const PEZ = ["...oo....", "o.obbo.o.", "obsbsbobo", "obbbbbobo", "o.obbo.o.", "...oo...."];
const COFRE = ["..ccccc..", ".cCCCCCc.", "cCyCCCyCc", "ccccgcccc", "cCCCgCCCc", "cCCCCCCCc", "ccccccccc"];
const BOTELLA = [".oo.", ".gg.", ".gg.", "gggg", "gppg", "gphg", "gppg", "gggg"];
const PAL_TIERRA = { ...PAL_SUB, c: [110, 66, 38], C: [168, 108, 58], y: [255, 214, 92], g: [120, 190, 160], p: [255, 240, 222], h: [232, 82, 120] };

function esqueleto(pon, marca, x0, y0, tipo, mira, R) {
  // Un dinosaurio entero dibujado con su columna (una curva), vértebras, costillas, patas y cráneo.
  const px = new Map();
  const punto = (x, y, k) => { x = Math.round(x); y = Math.round(y); const key = x + "," + y; if (k === "s" || !px.has(key)) px.set(key, k); };
  const curva = (pts, n, cada) => {
    // pts: [[x,y],…] (Catmull-Rom); devuelve los puntos de la columna.
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let t = 0; t < 1; t += 1 / n) {
        const t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  let col, craneo, patas, cuerpo;
  if (tipo === "cuello") {   // cuello largo
    col = curva([[0, 9], [8, 7], [16, 4], [24, 3], [31, 4], [36, 0], [40, -6], [44, -10]], 10);
    cuerpo = [16, 31]; patas = [[19, 9], [29, 9]];
    craneo = [44, -10, 3, 2];
  } else {                   // el T-rex
    col = curva([[0, 2], [7, 3], [14, 5], [20, 5], [25, 3], [28, 1]], 10);
    cuerpo = [13, 24]; patas = [[16, 11]];
    craneo = [31, 0, 5, 3];
  }
  col.forEach(([x, y], i) => { punto(x, y, "b"); if (i % 6 === 0) punto(x, y - 1, "s"); });
  // Costillas (cuelgan del lomo, curvitas).
  for (let x = cuerpo[0]; x <= cuerpo[1]; x += 2) {
    const base = col.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m));
    const largo = 4 + Math.round(3 * Math.sin(((x - cuerpo[0]) / (cuerpo[1] - cuerpo[0])) * Math.PI));
    for (let t = 1; t <= largo; t++) punto(base[0] + (t > largo - 2 ? 1 : 0), base[1] + t, t === largo ? "s" : "b");
  }
  // Patas: muslo, espinilla y pata.
  for (const [x, alto] of patas) {
    const base = col.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m));
    for (let t = 1; t <= alto; t++) punto(base[0] + (t < alto / 2 ? t * 0.3 : alto * 0.15 - (t - alto / 2) * 0.25), base[1] + t, "b");
    const pie = base[1] + alto;
    for (let t = -1; t <= 2; t++) punto(base[0] + alto * 0.1 + t, pie, "s");
  }
  if (tipo !== "cuello") {   // bracitos del T-rex
    const b = col[Math.floor(col.length * 0.78)];
    punto(b[0] + 1, b[1] + 2, "b"); punto(b[0] + 2, b[1] + 3, "b"); punto(b[0] + 3, b[1] + 3, "s");
  }
  // El cráneo: un óvalo de hueso con su ojo, la mandíbula y (el T-rex) sus dientes.
  const [cx, cy, rx, ry] = craneo;
  for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.4)) ** 2 + (y / (ry + 0.4)) ** 2 <= 1) punto(cx + x, cy + y, y > 0 ? "s" : "b");
  punto(cx - Math.ceil(rx / 2), cy - 1, "d");
  if (tipo !== "cuello") for (let x = -rx + 1; x <= rx; x += 2) punto(cx + x, cy + ry + 1, "t");
  // Al dibujarlo: contorno de tierra oscura y luego el hueso.
  const lado = mira < 0;
  const W = Math.max(...[...px.keys()].map((k) => +k.split(",")[0]));
  const real = (k) => { const [x, y] = k.split(",").map(Number); return [x0 + (lado ? W - x : x), y0 + y]; };
  return { px, real, pinta: (capaDe) => {
    for (const k of px.keys()) { const [x, y] = real(k); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pon(x + dx, y + dy, osc(capaDe(x + dx, y + dy), 0.6)); }
    for (const [k, ch] of px) { const [x, y] = real(k); pon(x, y, PAL_SUB[ch] || PAL_SUB.b); marca(x, y); }
  } };
}

const cacheCv = new Map();
/** El pasto de arriba del terreno (un cuadrito de 16, se repite). */
export function texPasto3d() {
  if (cacheCv.has("pasto3d")) return cacheCv.get("pasto3d");
  const L = lienzo(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = hsh(x, y, 91), b = BAY[(y % 4) * 4 + (x % 4)] / 16;
    L.pon(x, y, v < 0.12 ? [134, 210, 110] : v < 0.2 ? [84, 156, 76] : v + b * 0.3 < 0.62 ? [110, 188, 94] : [98, 176, 86]);
  }
  for (const [x, y, k] of [[3, 4, [255, 196, 214]], [11, 12, [255, 244, 170]], [12, 3, [255, 255, 255]]]) L.pon(x, y, k);
  const r = { cv: L.listo(), tw: 16, th: 16 };
  cacheCv.set("pasto3d", r);
  return r;
}
/** El corte de tierra de un costado de la casita en 3D (sólo el lienzo, para usarlo de patrón). */
export function texTierra3d(k, wm) {
  const w = Math.max(40, Math.ceil(wm / 4)), h = TIERRA3D_PX, clave = `t3|${k}|${w}`;
  if (cacheCv.has(clave)) return cacheCv.get(clave);
  const L = lienzo(w, h), { pon, caja } = L;
  let sem = [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
  const R = () => (sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0) / 4294967296;
  const f1 = R() * 6, f2 = R() * 6, f3 = R() * 6;
  const capa = (x, y) => {
    const a = 22 + Math.sin(x * 0.08 + f1) * 2.5, b = 56 + Math.sin(x * 0.05 + f2) * 4, c = 64 + Math.sin(x * 0.07 + f3) * 2;
    const d = 104 + Math.sin(x * 0.045 + f1) * 5 + Math.sin(x * 0.13 + f2) * 1.5;
    return y < a ? [110, 76, 50] : y < b ? [94, 64, 46] : y < c ? [150, 104, 64] : y < d ? [78, 58, 54] : y < 140 ? [66, 58, 70] : [54, 48, 62];
  };
  const ocupado = new Uint8Array(w * h), marca = (x, y) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) ocupado[y * w + x] = 1; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = capa(x, y), b = BAY[(y % 4) * 4 + (x % 4)] / 16, r = hsh(x, y, sem & 1023);
    let k2 = c;
    const c2 = capa(x, y + 2);
    if (c2 !== c && b > 0.5) k2 = c2;
    if (r < 0.04) k2 = cla(k2, 0.14); else if (r < 0.08) k2 = osc(k2, 0.8);
    if (y >= 104 && hsh(x >> 2, y >> 1, 7) < 0.05) k2 = osc(k2, 0.7);   // grietas de la roca
    pon(x, y, k2);
  }
  // El pasto de arriba (con su orilla clarita) y la tierra húmeda de abajo de él.
  for (let x = 0; x < w; x++) {
    const v = hsh(x, 0, 3);
    caja(x, 0, 1, 2, v < 0.5 ? [116, 196, 98] : [98, 178, 86]);
    pon(x, 2, v < 0.3 ? [98, 178, 86] : [72, 140, 70]);
    pon(x, 3, [74, 54, 40]);
    if (v > 0.8) pon(x, 4, [74, 54, 40]);
  }
  // Raíces que bajan del pasto.
  for (let i = 0; i < Math.max(4, w / 22); i++) {
    let x = 2 + R() * (w - 4), y = 4;
    const largo = 8 + R() * 22;
    for (let t = 0; t < largo; t++) { pon(x, y, [160, 120, 84]); if (R() < 0.25) pon(x + (R() < 0.5 ? -1 : 1), y, [128, 94, 66]); x += R() < 0.33 ? -1 : R() < 0.5 ? 1 : 0; y += 1; }
  }
  // Piedritas sueltas (más en la capa de arena).
  for (let i = 0; i < w * 0.45; i++) { const x = Math.floor(R() * w), y = 6 + Math.floor(R() * (h - 10)); pon(x, y, [150, 142, 150]); pon(x + 1, y, [118, 112, 122]); pon(x, y - 1, [184, 178, 188]); }
  const libre = (x0, y0, ww, hh) => { for (let y = y0 - 1; y < y0 + hh + 1; y++) for (let x = x0 - 1; x < x0 + ww + 1; x++) if (x < 0 || y < 5 || x >= w || y >= h || ocupado[y * w + x]) return false; return true; };
  const poner = (ww, hh, y0, y1, f, intentos = 40) => { for (let i = 0; i < intentos; i++) { const x = Math.floor(R() * (w - ww - 2)) + 1, y = Math.floor(y0 + R() * (y1 - y0)); if (libre(x, y, ww, hh)) { f(x, y); return true; } } return false; };
  const dibuja = (spr, x0, y0, pal = PAL_TIERRA) => {
    spr.forEach((fila, j) => [...fila].forEach((ch, i) => { if (ch === ".") return; const k3 = pal[ch]; if (!k3) return; pon(x0 + i, y0 + j, k3); marca(x0 + i, y0 + j); }));
    spr.forEach((fila, j) => [...fila].forEach((ch, i) => {
      if (ch === ".") return;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x0 + i + dx, yy = y0 + j + dy, f = spr[j + dy]?.[i + dx]; if ((f == null || f === ".") && !ocupado[yy * w + xx]) pon(xx, yy, osc(capa(xx, yy), 0.62)); }
    }));
  };
  const espejo = (spr) => spr.map((f) => [...f].reverse().join(""));
  // Los dinosaurios enteros (uno de cuello largo y un T-rex; en lo ancho caben más).
  const dinos = Math.max(1, Math.round(w / 170));
  for (let n = 0; n < dinos; n++) {
    for (const tipo of ["cuello", "rex"]) {
      const ww = tipo === "cuello" ? 52 : 40, hh = tipo === "cuello" ? 32 : 24;
      poner(ww, hh, tipo === "cuello" ? 34 : 70, tipo === "cuello" ? 66 : 96, (x, y) => {
        const e = esqueleto(pon, marca, x + 2, y + (tipo === "cuello" ? 12 : 6), tipo, R() < 0.5 ? 1 : -1, R);
        e.pinta(capa);
      });
    }
  }
  // Cráneos sueltos, amonitas, un pez fósil, huesitos.
  poner(24, 13, 14, 50, (x, y) => dibuja(R() < 0.5 ? CRANEO : espejo(CRANEO), x, y));
  if (w > 120) poner(24, 13, 80, 130, (x, y) => dibuja(R() < 0.5 ? CRANEO : espejo(CRANEO), x, y));
  for (let n = 0; n < 2 + Math.floor(w / 90); n++) poner(7, 7, 56, 140, (x, y) => dibuja(R() < 0.5 ? AMONITA : espejo(AMONITA), x, y));
  for (let n = 0; n < 1 + Math.floor(w / 160); n++) poner(9, 6, 60, 120, (x, y) => dibuja(R() < 0.5 ? PEZ : espejo(PEZ), x, y));
  for (let n = 0; n < 3 + Math.floor(w / 70); n++) poner(7, 3, 10, h - 20, (x, y) => dibuja(HUESO, x, y));
  // El cofre con monedas regadas, la botella con su carta y el gnomo enterrado.
  // (No en todos los costados: así cada uno tiene sus sorpresas y no se repiten lado a lado.)
  const toca = [R(), R(), R()];
  if (toca[0] < 0.6) poner(14, 9, 66, 100, (x, y) => {
    dibuja(COFRE, x + 2, y + 1);
    for (const [dx, dy] of [[0, 7], [1, 8], [12, 7], [13, 8], [11, 8]]) { pon(x + dx, y + dy, [255, 214, 92]); marca(x + dx, y + dy); }
  });
  if (toca[1] < 0.6) poner(4, 8, 24, 56, (x, y) => dibuja(BOTELLA, x, y));
  if (toca[2] < 0.45) poner(11, 17, 6, 20, (x, y) => dibuja(GNOMO, x, y, { ...PAL_TIERRA, b: PAL_SUB.b2 }));
  // Gusanitos cerca del pasto.
  for (let n = 0; n < 3 + Math.floor(w / 80); n++) poner(4, 2, 6, 34, (x, y) => { pon(x, y, [236, 140, 160]); pon(x + 1, y + 1, [236, 140, 160]); pon(x + 2, y + 1, [220, 120, 146]); pon(x + 3, y, [236, 140, 160]); pon(x + 3, y - 1, [60, 40, 44]); });
  // Cristales en la roca (rosas y azules: brillan contra lo negro).
  for (let n = 0; n < 3 + Math.floor(w / 60); n++) poner(5, 5, 108, h - 12, (x, y) => {
    const C = R() < 0.5 ? [[255, 160, 210], [210, 90, 160], [255, 226, 242]] : [[150, 210, 255], [80, 140, 220], [226, 244, 255]];
    for (const [dx, dy, t] of [[2, 0, 2], [1, 1, 0], [2, 1, 2], [3, 1, 1], [0, 2, 0], [1, 2, 0], [2, 2, 1], [3, 2, 1], [4, 2, 1], [1, 3, 1], [2, 3, 1], [3, 3, 1]]) { pon(x + dx, y + dy, C[t]); marca(x + dx, y + dy); }
  });
  const r = { cv: L.listo(), tw: w, th: h };
  cacheCv.set(clave, r);
  if (cacheCv.size > 24) cacheCv.delete(cacheCv.keys().next().value);
  return r;
}

/* ═══ (Fase 72) LA PUERTA EN PIXEL: su marco (con moldura y un corazoncito) y su hoja del color del cuarto (tableros,
 *  ventanita de corazón y perilla de latón). Un cuadrito = 4 del mundo; la hoja sigue abriéndose en 3D. ═══ */
export function texPuerta(color = "#f2b1c6") {
  const C = /^#?([0-9a-f]{6})$/i.test(color || "") ? rgb(color.startsWith("#") ? color : "#" + color) : [242, 177, 198];
  const f = (k) => osc(C, k), cl = (t) => cla(C, t);
  const marco = comoUrl("pmarco121", 21, 42, ({ pon, caja }) => {
    const O = [150, 110, 130], L = [255, 250, 246], M = [240, 226, 230], S = [206, 182, 194], S2 = [226, 208, 216];
    caja(0, 0, 21, 3, M); caja(0, 0, 21, 1, O); caja(0, 1, 21, 1, L);
    caja(0, 3, 2, 39, L); caja(19, 3, 2, 39, S); for (let y = 0; y < 42; y++) { pon(0, y, O); pon(20, y, O); }
    caja(2, 2, 17, 1, S);
    // (Fase 121) La moldura del marco: su ranura a lo largo, los bloquecitos de las esquinas y su sombra donde entra la hoja.
    for (let y = 4; y < 41; y++) { pon(1, y, y % 6 === 0 ? M : L); pon(19, y, y % 6 === 0 ? S2 : S); }
    caja(0, 0, 2, 3, S2); caja(19, 0, 2, 3, S2); pon(0, 0, O); pon(20, 0, O); pon(1, 1, L); pon(19, 1, L);
    for (let x = 2; x < 19; x++) pon(x, 2, x % 2 ? S : S2);
    for (const [x, y] of [[9, 1], [11, 1], [9, 2], [10, 2], [11, 2], [10, 3]]) pon(x, y > 2 ? 2 : y, [236, 120, 160]);
    pon(10, 1, [255, 170, 200]);
  });
  const hoja = comoUrl("phoja121|" + C.join(","), 17, 39, ({ pon, caja }) => {
    caja(0, 0, 17, 39, C);
    // (Fase 121) La madera pintada: su veta se adivina debajo de la pintura (a lo largo de los largueros y travesaños).
    for (let y = 1; y < 38; y++) for (let x = 1; x < 16; x++) {
      const h = ((x * 73856093) ^ (y * 19349663)) >>> 0, larguero = x < 3 || x > 13;
      if (larguero ? (y + (x * 5)) % 7 === 0 && h % 3 : (x + ((y * 3) >> 1)) % 11 === 0 && h % 4) pon(x, y, f(0.95));
    }
    for (let y = 0; y < 39; y++) { pon(0, y, f(0.62)); pon(16, y, f(0.62)); pon(1, y, cl(0.18)); pon(15, y, f(0.88)); }
    caja(0, 0, 17, 1, f(0.62)); caja(0, 38, 17, 1, f(0.5));
    // El travesaño de abajo, un poco gastado de tanto abrir y cerrar (más oscurito y con su filo de luz).
    caja(1, 36, 15, 2, f(0.9)); caja(1, 36, 15, 1, f(0.94));
    const tablero = (y0, y1) => {
      caja(3, y0, 11, y1 - y0 + 1, cl(0.08));
      for (let x = 3; x <= 13; x++) { pon(x, y0, f(0.82)); pon(x, y1, cl(0.22)); }
      for (let y = y0; y <= y1; y++) { pon(3, y, f(0.82)); pon(13, y, cl(0.22)); }
    };
    tablero(3, 17); tablero(21, 35);
    // La ventanita de corazón (vidrio claro) en el tablero de arriba.
    const cor = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
    cor.forEach((fila, j) => [...fila].forEach((ch, i) => { if (ch === "X") pon(5 + i, 7 + j, j < 2 && i < 3 ? [255, 250, 252] : [255, 228, 240]); }));
    // (Fase 121) Las bisagras de metal (con su brillito) del lado izquierdo.
    for (const y0 of [5, 31]) { caja(0, y0, 2, 3, [176, 170, 190]); pon(0, y0, [236, 234, 244]); pon(1, y0 + 2, [120, 114, 136]); pon(1, y0 + 1, [204, 200, 216]); }
    // La perilla con su placa (y su ojito de la cerradura), con brillo y sombrita en la hoja.
    caja(13, 18, 2, 6, [222, 184, 110]); pon(13, 18, [255, 236, 170]); pon(14, 23, [170, 116, 60]); pon(15, 19, f(0.78)); pon(15, 20, f(0.8)); pon(15, 21, f(0.84));
    pon(13, 19, [255, 220, 130]); pon(14, 19, [214, 160, 70]); pon(13, 20, [214, 160, 70]); pon(14, 20, [170, 116, 60]); pon(12, 19, [255, 244, 200]);
    pon(13, 22, [92, 62, 48]); pon(14, 22, [120, 84, 60]);
  });
  return { marco: marco.url, hoja: hoja.url, marcoCv: marco.cv, hojaCv: hoja.cv };
}

/**
 * (Fase 96) EL SOL QUE ENTRA POR LA VENTANA, EN PIXEL: un haz tenue en el aire (sobre la pared) y, donde pega en el
 * piso, el charco de luz con la sombrita de la cruz de la ventana; en escalones y con su orilla tramada (como lo demás
 * de la casita), cayendo en diagonal (el sol viene de arriba a la izquierda). De día cálido, en la tarde naranja y de
 * noche la luz de la luna (azulita y suave). `w`: el ancho de la ventana; `yf`: dónde empieza el piso (desde arriba del
 * rayo, en pixeles del mundo). Regresa las tres imágenes y la forma del haz (para que el polvito flote sólo ahí).
 */
const RAYOS = new Map();
export function rayoVentana(w, yf) {
  const W = Math.max(8, Math.round((w * 2) / 4)), Hh = 75, f = Math.max(2, Math.min(70, Math.round(yf / 4))), k = W + "|" + f + "|97b";
  if (RAYOS.has(k)) return RAYOS.get(k);
  const gl = (w * 0.06) / 4, gr = (w * 0.86) / 4, pend = 0.36, largo = Math.max(8, Math.round((w * 0.55) / 4));
  // (Fase 97) Más bonito: el haz entra por los dos vidrios (con la sombra del marco de en medio), con dos rayitas más
  // brillantes a lo largo, se apaga tramado hacia abajo; en el piso, los cuatro vidrios con la cruz, un centro más
  // caliente y la orilla tramada.
  const hacer = (col, fuerza, centro) => {
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = Hh;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(W, Hh), d = img.data;
    for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
      const xl = gl + j * pend, xr = gr + j * pend, x = i + 0.5;
      if (x < xl || x > xr) continue;
      const u = (x - xl) / Math.max(1, xr - xl), tablero = (i + j) % 2;
      let a, c = col;
      if (j < f) {
        const t = j / f;
        a = 0.34 - t * 0.16;
        if (Math.abs(u - 0.5) < 0.05) a *= 0.4;                                   // el marco de en medio
        else if (Math.abs(u - 0.22) < 0.035 || Math.abs(u - 0.74) < 0.035) a += 0.07; // las rayitas de luz
        if (t > 0.5 && tablero) a *= 0.55;                                       // se apaga tramado
      } else if (j < f + largo) {
        const t = (j - f) / largo, v = t;
        a = 0.72 - t * 0.26;
        if (Math.abs(u - 0.5) < 0.05 || Math.abs(v - 0.5) < 0.06) a *= 0.46;   // la cruz de la ventana
        else if (u > 0.2 && u < 0.8 && v > 0.15 && v < 0.85) { a += 0.06; c = centro; }   // el centro, más calientito
        if ((u < 0.07 || u > 0.93 || v > 0.9) && tablero) a *= 0.4;              // la orilla tramada
      } else continue;
      if (x - xl < 1 || xr - x < 1) a *= 0.6;
      a = Math.round(Math.max(0, a) * fuerza * 20) / 20;
      const o = (j * W + i) * 4;
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = Math.round(255 * Math.min(1, a));
    }
    ctx.putImageData(img, 0, 0);
    return `url("${cv.toDataURL()}")`;
  };
  const pc = (v) => ((v / W) * 100).toFixed(1) + "%";
  const r = { dia: hacer([255, 242, 196], 1, [255, 232, 164]), tarde: hacer([255, 186, 126], 1.0, [255, 160, 96]), noche: hacer([176, 196, 255], 0.55, [200, 214, 255]),
    forma: `polygon(${pc(gl)} 0, ${pc(gr)} 0, ${pc(gr + Hh * pend)} 100%, ${pc(gl + Hh * pend)} 100%)` };
  RAYOS.set(k, r);
  if (RAYOS.size > 40) RAYOS.delete(RAYOS.keys().next().value);
  return r;
}
