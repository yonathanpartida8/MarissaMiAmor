/**
 * (Fase 106) EL CUERPO DEL MONITO, CONSTRUIDO DE NUEVO (no retocado).
 *
 * Antes el cuerpo nacía de una figurita de 25 × 41 que luego se agrandaba al doble: por eso salía de bloques (escalones de
 * dos, brazos de tubo, manos de mitón, piernas rectas). Ahora se dibuja directo en la rejilla fina (50 × 84, cuadritos
 * de 2), renglón por renglón y con su anatomía:
 *   · cuello, trapecios que bajan al hombro, hombros redondos (deltoides), pecho, costillas que se angostan a la cintura
 *     y la cadera que se vuelve a abrir;
 *   · brazo con su bíceps, codo, antebrazo que se adelgaza hasta la muñeca y manos con pulgar, nudillos y deditos;
 *   · muslo, rodilla con su rótula, pantorrilla (más llenita afuera arriba y adentro abajo, como de verdad) y tobillo;
 *   · los pies dentro de su calzado: empeine, punta redonda, suela y talón.
 * Son TRES cuerpos que son el mismo: de frente, de espaldas (omóplatos, columna, la corva, talones) y de tres cuartos
 * mirando a la derecha (volteado es la izquierda): el pecho hacia adelante, la espalda y las pompas atrás, el brazo y la
 * pierna de lejos asomándose detrás del cuerpo.
 *
 * EL VOLUMEN: cada pixel tiene una normal que sale del ancho de su renglón (brazos y piernas son cilindros; el torso, un
 * óvalo más plano de frente), de cómo cambia ese ancho de un renglón al otro (lo que se ensancha hacia abajo mira hacia
 * arriba: el hombro, la pantorrilla, la punta del zapato) y de un relieve (los músculos y los pliegues de la tela). Se
 * ilumina con la luz de arriba a la derecha y se pasa a cinco tonos por color (sombra honda, sombra, base, luz y
 * brillo, corridos de tono) y al final se limpian los pixeles sueltos, para que queden manchas limpias como en el pixel
 * art hecho a mano. La ropa le hace sombra a lo que tapa (el dobladillo a la piel, la playera al pantalón, el pantalón
 * al tenis) y los brazos al torso. El contorno es selectivo: más claro del lado de la luz y, donde una parte pasa
 * encima de otra (el brazo sobre el pecho, un muslo junto al otro), una línea suave en vez de una negra.
 */
const N = 49;
const M = (x) => N - x;
const sim = (l) => l.map(([r, a]) => [r, a, M(a)]);
const espejo = (sp) => sp.map(([r, a, b]) => [r, M(b), M(a)]);
const mueve = (sp, dx) => sp.map(([r, a, b]) => [r, a + dx, b + dx]);
const entre = (sp, r0, r1) => sp.filter(([r]) => r >= r0 && r <= r1);
const fx = (v) => (typeof v === "function" ? v : () => v);
const ancho = (sp, da = 0, db = 0) => { const A = fx(da), B = fx(db); return sp.map(([r, a, b]) => [r, a - A(r, a, b), b + B(r, a, b)]); };

/* ── La anatomía (x = 0…49 con el centro entre 24 y 25; y = renglón: la cabeza llega al 27 y los pies al 81) ── */
// De frente y de espaldas (es parejo): el lado izquierdo del dibujo; el derecho es su espejo.
const TORSO_F = [...sim([[27, 22], [28, 22], [29, 21], [30, 19], [31, 17], [32, 16], [33, 16], [34, 16], [35, 16], [36, 16], [37, 16], [38, 16], [39, 17], [40, 17], [41, 17], [42, 18], [43, 18], [44, 18], [45, 18], [46, 18], [47, 17], [48, 17], [49, 16], [50, 16], [51, 16], [52, 16]]), [53, 17, 23], [53, 26, 32]];
const BRAZO_F = [[30, 16, 18], [31, 14, 18], [32, 13, 18], [33, 12, 18], [34, 12, 18], [35, 12, 17], [36, 12, 17], [37, 12, 16], [38, 12, 16], [39, 12, 15], [40, 12, 15], [41, 11, 15], [42, 11, 15], [43, 11, 15], [44, 10, 14], [45, 10, 14], [46, 10, 14], [47, 10, 13], [48, 10, 13], [49, 10, 12], [50, 10, 12]];
/* Las manos, pixel por pixel: «#» piel, «s» un surquito (entre los dedos, junto al pulgar), «h» un brillito (nudillos).
   De frente se ve el dorso de ladito y el pulgar hacia el cuerpo; de espaldas, el dorso con sus nudillos; de tres
   cuartos, el dorso y el pulgar hacia adelante. Los deditos acaban separados (el contorno los marca). */
const MANOS = {
  f: { x: 8, y: 51, d: ["..###.", ".#####", ".###h#", "####s#", "####s#", ".##s#.", "..#.#."] },
  a: { x: 8, y: 51, d: ["..###.", ".#####", ".#####", "##hhh#", "######", ".#s#s#", "..#.#."] },
  l: { x: 18, y: 51, d: [".####.", "#####.", "###h##", "####s#", "####s#", ".##s#.", "..#..."] },
};
const manoDe = (v, dx = 0, der = false) => { const m = MANOS[v], sp = [], marcas = []; m.d.forEach((fila, i) => { for (let j = 0; j < fila.length; j++) { const ch = fila[j]; if (ch === ".") continue; const x = der ? M(m.x + j) : m.x + j + dx; sp.push([m.y + i, x, x]); if (ch === "s") marcas.push([x, m.y + i, -2]); if (ch === "h") marcas.push([x, m.y + i, 1]); } }); return { sp, marcas }; };
const PIERNA_F = [[54, 16, 24], [55, 16, 24], [56, 16, 24], [57, 17, 24], [58, 17, 24], [59, 17, 23], [60, 17, 23], [61, 17, 23], [62, 18, 23], [63, 18, 23], [64, 18, 23], [65, 17, 23], [66, 17, 23], [67, 17, 23], [68, 18, 23], [69, 18, 23], [70, 18, 22], [71, 19, 22], [72, 19, 22], [73, 19, 22]];
const PIE_F = [[74, 18, 23], [75, 17, 23], [76, 16, 23], [77, 15, 23], [78, 15, 23], [79, 15, 23], [80, 15, 23], [81, 16, 22]];
const PIE_A = [[74, 18, 23], [75, 18, 23], [76, 17, 23], [77, 17, 23], [78, 17, 23], [79, 16, 23], [80, 16, 23], [81, 17, 22]];
// De tres cuartos (mirando a la derecha): la espalda a la izquierda y el pecho a la derecha; el brazo y la pierna de
// cerca (los de la derecha del monito) a la izquierda, y los de lejos corridos hacia adelante, medio tapados.
const TORSO_L = [[27, 21, 26], [28, 21, 26], [29, 20, 27], [30, 18, 28], [31, 17, 30], [32, 16, 31], [33, 16, 31], [34, 16, 32], [35, 16, 32], [36, 16, 32], [37, 16, 32], [38, 16, 31], [39, 17, 31], [40, 17, 31], [41, 17, 30], [42, 18, 30], [43, 18, 30], [44, 18, 30], [45, 18, 30], [46, 18, 31], [47, 17, 31], [48, 17, 31], [49, 16, 31], [50, 16, 31], [51, 16, 31], [52, 16, 31], [53, 17, 30]];
const BRAZO_L = [[30, 18, 21], [31, 17, 22], [32, 16, 22], [33, 16, 22], [34, 16, 22], [35, 16, 21], [36, 16, 21], [37, 17, 21], [38, 17, 21], [39, 17, 21], [40, 17, 21], [41, 17, 21], [42, 16, 21], [43, 16, 21], [44, 17, 22], [45, 17, 22], [46, 18, 22], [47, 18, 22], [48, 18, 21], [49, 19, 21], [50, 19, 21]];
const PIERNA_L = [[54, 16, 24], [55, 16, 24], [56, 16, 24], [57, 17, 24], [58, 17, 24], [59, 17, 23], [60, 17, 23], [61, 18, 23], [62, 18, 24], [63, 18, 24], [64, 18, 24], [65, 17, 23], [66, 16, 23], [67, 16, 23], [68, 17, 23], [69, 17, 22], [70, 18, 22], [71, 18, 22], [72, 19, 22], [73, 19, 22]];
const PIE_L = [[74, 18, 23], [75, 17, 24], [76, 17, 26], [77, 17, 27], [78, 16, 28], [79, 16, 28], [80, 16, 28], [81, 17, 27]];
const LEJOS_B = 12, LEJOS_P = 6;

/** El esqueleto de cada vista: dónde va cada parte. (En tres cuartos: bd y pd son los de cerca; bi y pi, los de lejos.) */
function geometria(v) {
  if (v === "l") return { torso: TORSO_L, bi: mueve(BRAZO_L, LEJOS_B), manoI: manoDe("l", LEJOS_B), bd: BRAZO_L, manoD: manoDe("l"), pi: mueve(PIERNA_L, LEJOS_P), pieI: mueve(PIE_L, LEJOS_P), pd: PIERNA_L, pieD: PIE_L };
  const pie = v === "a" ? PIE_A : PIE_F;
  return { torso: TORSO_F, bi: BRAZO_F, manoI: manoDe(v), bd: espejo(BRAZO_F), manoD: manoDe(v, 0, true), pi: PIERNA_F, pieI: pie, pd: espejo(PIERNA_F), pieD: espejo(pie) };
}

/* ── El relieve (alturas): bultos de músculo y crestas (pliegues; si la altura es negativa, un surco) ── */
const clave = (c, r) => (r + 20) * 128 + c + 4;
const suma = (h, c, r, v) => { const k = clave(c, r); h.set(k, (h.get(k) || 0) + v); };
function bulto(h, cx, cy, rx, ry, a) {
  for (let r = Math.floor(cy - ry - 1); r <= Math.ceil(cy + ry + 1); r++) for (let c = Math.floor(cx - rx - 1); c <= Math.ceil(cx + rx + 1); c++) {
    const d = ((c + 0.5 - cx) / rx) ** 2 + ((r + 0.5 - cy) / ry) ** 2;
    if (d < 1) suma(h, c, r, a * (1 - d) * (1 - d));
  }
}
function cresta(h, x0, y0, x1, y1, a, w = 1) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
  for (let r = Math.floor(Math.min(y0, y1) - w - 1); r <= Math.ceil(Math.max(y0, y1) + w + 1); r++) for (let c = Math.floor(Math.min(x0, x1) - w - 1); c <= Math.ceil(Math.max(x0, x1) + w + 1); c++) {
    const px = c + 0.5, py = r + 0.5, t = Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L2)), d = Math.hypot(px - x0 - t * dx, py - y0 - t * dy);
    if (d < w) suma(h, c, r, a * (1 - (d / w) ** 2));
  }
}
const juntar = (...hs) => { const n = new Map(); for (const [h, k = 1] of hs) if (h) for (const [c, v] of h) n.set(c, (n.get(c) || 0) + v * k); return n; };
/** Un relieve para el lado izquierdo del dibujo, reflejado (para el derecho) si `der`. */
const lados = (der, f) => { const h = new Map(), X = der ? (x) => 50 - x : (x) => x; f({ b: (cx, cy, rx, ry, a) => bulto(h, X(cx), cy, rx, ry, a), c: (x0, y0, x1, y1, a, w) => cresta(h, X(x0), y0, X(x1), y1, a, w) }); return h; };

function relTorso(v) {
  const h = new Map(), b = (...a) => bulto(h, ...a), c = (...a) => cresta(h, ...a);
  if (v === "f") {
    b(20.6, 35.2, 4.2, 2.6, 0.55); b(29.4, 35.2, 4.2, 2.6, 0.55);   // pecho
    c(17.8, 38.2, 23.2, 39, -0.75, 1.1); c(32.2, 38.2, 26.8, 39, -0.75, 1.1);   // la sombrita bajo el pecho
    c(25, 33.5, 25, 38.5, -0.35);   // el esternón
    c(22.5, 30.6, 17.8, 31.6, 0.7, 0.9); c(27.5, 30.6, 32.2, 31.6, 0.7, 0.9);   // clavículas
    b(25, 43.8, 4.4, 3.6, 0.35);   // vientre
    c(19.2, 47.4, 21.4, 49.6, 0.45); c(30.8, 47.4, 28.6, 49.6, 0.45);   // la cadera
  } else if (v === "a") {
    b(20.5, 35, 3.6, 3, 0.45); b(29.5, 35, 3.6, 3, 0.45);   // omóplatos
    c(18, 37.8, 22.6, 39.4, -0.6); c(32, 37.8, 27.4, 39.4, -0.6);   // su orilla de abajo
    c(25, 31, 25, 47.5, -0.5, 1);   // la columna
    c(22.4, 41, 22.4, 47.5, 0.35, 1.3); c(27.6, 41, 27.6, 47.5, 0.35, 1.3);   // los lumbares
    b(21, 51.8, 4.3, 3.2, 0.7); b(29, 51.8, 4.3, 3.2, 0.7); c(25, 49.4, 25, 53.6, -0.6);   // las pompas
  } else {
    b(28.6, 35.2, 3.6, 2.6, 0.55); c(25.6, 38.6, 31.6, 38.2, -0.65, 1.1);   // el pecho, hacia adelante
    c(16.8, 37.6, 20.6, 38.8, -0.5);   // el omóplato de cerca
    b(28.6, 43.8, 3, 3.4, 0.4);   // el vientre
    b(18.6, 51.4, 3.1, 3.1, 0.8); c(16.4, 53.4, 20.4, 53.6, -0.5);   // la pompa
    c(23.5, 30.6, 28.6, 31.4, 0.55, 0.9);   // la clavícula
  }
  return h;
}
function relBrazo(v, der, mano = true) {
  return lados(der, ({ b, c }) => {
    if (v === "l") {
      // (De cerca, a la izquierda; el de lejos se corre con todo y relieve.)
      c(16.5, 37.4, 21.5, 36.8, -0.4); b(20.2, 39.4, 1.6, 2.4, 0.4); b(16.9, 42.8, 1.3, 1.2, 0.7); b(20.5, 45, 1.8, 2, 0.4);
      return;
    }
    c(12.4, 37.4, 16.4, 36.6, -0.4);   // donde termina el hombro
    if (v === "f") { b(14.3, 39.2, 1.7, 2.4, 0.4); c(14.6, 42.4, 15.8, 43.6, -0.6, 0.8); }   // bíceps y la sangría del codo
    else b(13.4, 42.6, 1.5, 1.3, 0.8);   // el codo, de espaldas
    b(12.4, 45, 1.9, 2, 0.4);   // el antebrazo
  });
}
function relPierna(v, der) {
  return lados(der, ({ b, c }) => {
    if (v === "f") { b(19.6, 57.6, 3.3, 3.5, 0.6); b(20.9, 62.2, 1.6, 1.4, 1); c(19.4, 64.3, 22.2, 64.3, -0.4); c(21.3, 65.6, 20.9, 71, 0.4); b(19.4, 72.6, 0.8, 0.8, 0.5); b(22.6, 72.4, 0.8, 0.8, 0.5); }
    else if (v === "a") { b(20.5, 57.6, 3.5, 3.8, 0.5); c(18.5, 63.5, 22.6, 63.5, -0.7, 0.9); b(19.2, 66.6, 2, 2.6, 0.9); b(22.1, 67.6, 1.8, 2.6, 0.8); c(20.8, 70, 20.8, 73.5, 0.3); }
    else { b(21.6, 57.6, 3, 3.5, 0.6); b(23.1, 62.6, 1.4, 1.4, 1); b(17.8, 66.6, 1.8, 2.5, 0.9); c(22.4, 65.6, 21.6, 71, 0.4); b(19.6, 72.6, 0.8, 0.8, 0.5); }
  });
}
function relPie(v, der, calzado) {
  return lados(der, ({ b, c }) => {
    if (calzado === "botas") { if (v === "l") { b(25.6, 77.6, 2.4, 2, 0.8); b(18, 77.6, 2, 2.2, 0.6); } else b(19.5, 77.8, 3.6, 2.4, 0.9); c(15, 79.6, 24, 79.6, 0.4); return; }
    if (v === "f") { b(19.4, 78, 4.2, 2.3, 1); c(15, 78.9, 24, 78.9, 0.45); }
    else if (v === "a") { b(20.5, 77.6, 3.6, 2.6, 0.9); c(16, 78.9, 24, 78.9, 0.45); }
    else { b(25.4, 77.6, 2.6, 2, 0.9); b(18.2, 77.4, 2, 2, 0.7); c(16, 78.9, 29, 78.9, 0.45); }
  });
}

/* ── Los trazos (pliegues y líneas del cuerpo dibujados como en el pixel art a mano): una línea de sombra (un tono
   menos) y, del lado de la luz, su orilla clarita (un tono más). Se dan para el lado izquierdo del dibujo; `der` los
   refleja y `dx` los corre (lo de lejos, en tres cuartos). ── */
function linea(x0, y0, x1, y1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1, p = []; for (let i = 0; i <= n; i++) p.push([Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n)]); return p; }
function trazos(lista, der = false, dx = 0) {
  const m = [];
  for (const [x0, y0, x1, y1, dt = -1, hl = 0] of lista) {
    const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0);
    for (const [x, y] of linea(x0, y0, x1, y1)) {
      const X = der ? M(x) : x + dx;
      m.push([X, y, dt]);
      if (hl) m.push(horiz ? [X, y - 1, hl] : [X + 1, y, hl]);
    }
  }
  return m;
}

/* ── Las rampas: cinco tonos por color, con más contraste que antes y corridos de tono (las sombras hacia el morado
   frío —en la piel, hacia el rosita—, las luces hacia el dorado). Lo muy claro (blanco, gris perla) tiene sombras
   más hondas; lo muy oscuro, luces más claras (si no, ni se notaría el volumen). ── */
const RAMPAS = new Map();
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, "0")).join("");
function hsl(h) { const [r, g, b] = rgb(h), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0, S = 0; if (mx !== mn) { const d = mx - mn; S = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; } return [H, S, l]; }
function deHsl(H, S, L) { H = (((H % 360) + 360) % 360) / 360; const q = L < 0.5 ? L * (1 + S) : L + S - L * S, p = 2 * L - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return hex([f(H + 1 / 3), f(H), f(H - 1 / 3)]); }
// (El corrimiento de tono, con tope: el amarillo se va al naranja en la sombra, no al rojo.)
const giro = (h, meta, t) => { const d = ((((meta - h) % 360) + 540) % 360) - 180; return h + Math.max(-90 * t, Math.min(90 * t, d * t)); };
export function rampa(col, tipo) {
  const k = col + tipo;
  if (RAMPAS.has(k)) return RAMPAS.get(k);
  let r = [col, col, col, col, col];
  if (tipo === "piel" && /^#[0-9a-f]{6}$/i.test(col)) {
    // La piel: su sombra rosita (nunca naranja ni gris) y luces cremositas.
    const c = rgb(col), mezcla = (w, t) => hex(c.map((x, i) => x + (w[i] - x) * t)), ROSA = [0.62, 0.33, 0.36], CREMA = [1, 0.97, 0.92];
    r = [mezcla(ROSA, 0.52), mezcla(ROSA, 0.3), col, mezcla(CREMA, 0.24), mezcla(CREMA, 0.48)];
  } else if (/^#[0-9a-f]{6}$/i.test(col)) {
    const [H0, S0, L] = hsl(col), piel = false, gris = S0 < 0.08 && !piel, H = gris ? 245 : H0, S = gris ? 0.1 : S0;
    const frio = piel ? 350 : 258, calido = piel ? 38 : 48;
    const claro = L > 0.78, oscuro = L < 0.3;
    const dS = piel ? [0.2, 0.1] : [0.07, 0.04];
    const so = (dl, t, ds) => deHsl(giro(H, frio, t), S > 0.6 ? S * (1 - ds * 2.4) : Math.min(1, S + ds), Math.max(0.05, L - dl));
    const lu = (dl, t, ds) => deHsl(giro(H, calido, t), Math.max(0, Math.min(1, S + ds)), Math.min(0.97, L + dl));
    const sh = piel ? [0.27, 0.13] : claro ? [0.34, 0.17] : oscuro ? [L * 0.42, L * 0.22] : [0.26, 0.13];
    // (Fase 116) El pelo oscuro con luces más claras: si no, todos sus mechones se juntaban en una sola mancha oscura.
    const lz = piel ? [0.06, 0.12] : claro ? [0.05, 0.1] : oscuro ? (tipo === "pelo" ? [0.13, 0.25] : [0.1, 0.19]) : [0.08, 0.15];
    r = [so(sh[0], 0.26, dS[0]), so(sh[1], 0.13, dS[1]), col, lu(lz[0], 0.08, -0.02), lu(lz[1], 0.15, -0.05)];
  }
  RAMPAS.set(k, r);
  return r;
}

/* ── La luz ── */
const LUZ = (() => { const v = [0.52, -0.5, 0.69], m = Math.hypot(...v); return v.map((x) => x / m); })();
const UMBRAL = [0.4, 0.61, 0.85, 0.95];
/**
 * Sombrea una capa (de un solo volumen) con su forma y su relieve. `forma`: "cil" (brazos, piernas), "ovalo" (el torso:
 * más plano de frente) o "plano". `encima`: lo que la tapa (le hace sombra justo debajo de su orilla). `ao`: lo que
 * tiene junto (los brazos junto al torso). `oclu(c, r)`: un factor más (el cuello bajo la barbilla, la entrepierna…).
 */
function luz(K, L, { forma = "cil", rel = null, encima = [], ao = null, oclu = null, piel = [], tipo = "tela", fijos = null, marcas = null } = {}) {
  const out = new K.Capa(2), tramos = new Map();
  for (const [c, r] of L.m.values()) { if (!tramos.has(r)) tramos.set(r, []); tramos.get(r).push(c); }
  for (const [r, cs] of tramos) { cs.sort((x, y) => x - y); const t = []; let a = cs[0]; for (let i = 1; i <= cs.length; i++) if (i === cs.length || cs[i] !== cs[i - 1] + 1) { t.push([a, cs[i - 1]]); a = cs[i]; } tramos.set(r, t); }
  const tramo = (c, r) => tramos.get(r)?.find(([a, b]) => c >= a && c <= b);
  const mitad = (c, r) => { const t = tramo(c, r); return t ? (t[1] - t[0] + 1) / 2 : null; };
  const H = (c, r) => rel?.get(clave(c, r)) || 0;
  const tonos = new Map();
  for (const [c, r, col] of L.m.values()) {
    if (col[0] !== "#" || fijos?.has(col)) continue;
    const [a, b] = tramo(c, r), R = (b - a + 1) / 2, cx = (a + b + 1) / 2, u = R >= 1 ? Math.max(-1, Math.min(1, (c + 0.5 - cx) / R)) : 0;
    let nx = forma === "ovalo" ? Math.sign(u) * Math.abs(u) ** 1.7 : forma === "plano" ? u * 0.4 : u * 0.92;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
    // (Lo que se ensancha o se angosta, medido en cinco renglones: así una falda que se abre de a poquito no sale rayada.)
    const Ra = mitad(c, r - 2) ?? mitad(c, r - 1) ?? R, Rb = mitad(c, r + 2) ?? mitad(c, r + 1) ?? R;
    let ny = Math.max(-0.7, Math.min(0.7, -(Rb - Ra) * 0.24));
    if (!L.hay(c, r - 1)) ny -= 0.38; else if (!L.hay(c, r - 2)) ny -= 0.12;
    if (!L.hay(c, r + 1)) ny += 0.3;
    nx += -(H(c + 1, r) - H(c - 1, r)) * 0.55; ny += -(H(c, r + 1) - H(c, r - 1)) * 0.55;
    const m = Math.hypot(nx, ny, nz) || 1, d = (nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]) / m;
    let k = 1;
    for (const E of encima) { if (E.hay(c, r)) continue; if (E.hay(c, r - 1)) { k *= 0.6; break; } if (E.hay(c, r - 2)) { k *= 0.84; break; } }
    if (ao) { if (ao.hay(c - 1, r) || ao.hay(c + 1, r)) k *= 0.7; else if (ao.hay(c - 2, r) || ao.hay(c + 2, r)) k *= 0.86; }
    if (oclu) k *= oclu(c, r) ?? 1;
    tonos.set(clave(c, r), [c, r, col, 0, ((d + 0.6) / 1.6) * k]);
  }
  // Se suaviza la luz (cada pixel con sus vecinos de su mismo color) antes de pasarla a tonos: así las manchas de luz y
  // sombra quedan como bandas limpias y no como ruido.
  for (const x of tonos.values()) {
    const [c, r, col] = x;
    let s = x[4] * 2, n = 2;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = tonos.get(clave(c + dc, r + dr)); if (y && y[2] === col) { s += y[4]; n++; } }
    x[5] = s / n;
  }
  for (const x of tonos.values()) { const I = x[5]; x[3] = I < UMBRAL[0] ? 0 : I < UMBRAL[1] ? 1 : I < UMBRAL[2] ? 2 : I < UMBRAL[3] ? 3 : 4; }
  // Sin pixeles sueltos: el que no se parece a ningún vecino (de su mismo color) toma el tono de la mayoría; el brillo
  // sólo donde hay luz junto.
  for (let vuelta = 0; vuelta < 2; vuelta++) for (const x of tonos.values()) {
    const [c, r, col, t] = x, cuenta = new Map();
    let mismo = 0, n = 0, luzJunto = false;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const y = tonos.get(clave(c + dc, r + dr));
      if (!y || y[2] !== col) continue;
      n++; if (y[3] === t) mismo++; else cuenta.set(y[3], (cuenta.get(y[3]) || 0) + 1);
      if (y[3] >= 3) luzJunto = true;
    }
    if (n >= 2 && !mismo) { let mejor = t, mx = 0; for (const [tt, q] of cuenta) if (q > mx || (q === mx && Math.abs(tt - t) < Math.abs(mejor - t))) { mejor = tt; mx = q; } x[3] = mejor; }
    if (x[3] === 4 && !luzJunto) x[3] = 3;
  }
  // Los surquitos y brillitos dibujados a mano (entre los dedos, los nudillos).
  if (marcas) for (const [c, r, dt] of marcas) { const x = tonos.get(clave(c, r)); if (x) x[3] = Math.max(0, Math.min(4, x[3] + dt)); }
  for (const [c, r, col] of L.m.values()) {
    const x = tonos.get(clave(c, r));
    out.pon(c, r, x ? rampa(col, piel.includes(col) ? "piel" : tipo)[x[3]] : col);
  }
  return out;
}
/** Varias capas ya sombreadas en una (la de después, encima). */
function junta(K, capas) { const n = new K.Capa(2); for (const L of capas) if (L) for (const [k, x] of L.m) n.m.set(k, x); return n; }
/**
 * El contorno selectivo: cada orilla, del color de junto mucho más oscuro (más clarito del lado de la luz: arriba y a la
 * derecha). Donde la orilla cae sobre otra parte (`bajo`), una línea suave; `suave(c, r)` puede quitarla ("no"). Lo
 * que está en `sin` no se marca (el pantalón de la cadera sigue en las piernas sin raya).
 */
function borde(K, L, { bajo = null, sin = null, suave = null, plano = false } = {}) {
  const o = new K.Capa(2);
  for (const [c, r, col] of L.m.values()) {
    if (col[0] !== "#") continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const c2 = c + dc, r2 = r + dr;
      if (L.hay(c2, r2) || o.hay(c2, r2) || sin?.hay(c2, r2)) continue;
      // (Para el monito de bulto, el contorno de siempre: así lo reconoce y lo quita al armar los cubitos.)
      if (plano) { o.pon(c2, r2, K.osc(col, dr < 0 || dc < 0 ? 0.58 : 0.36)); continue; }
      let k = dc > 0 || dr < 0 ? 0.55 : 0.36;
      if (bajo?.hay(c2, r2)) { const s = suave ? suave(c2, r2) : null; if (s === "no") continue; k = s === "fuerte" ? 0.5 : 0.7; }
      o.pon(c2, r2, K.osc(col, k));
    }
  }
  return o;
}

/* ── La ropa ── */
const MANGA = { playera: 38, rayas: 38, overol: 38, vestido: 34, tirantes: 0, blusita: 0 };
const DOBLADILLO = { tirantes: 46, playera: 47, rayas: 47, pijama: 47, overol: 47, blusita: 45, camisa: 48, chamarra: 48, sueter: 48, sudadera: 50, vestido: 46 };
const HOLGADA = new Set(["playera", "rayas", "pijama", "camisa", "sudadera", "chamarra", "sueter", "overol"]);

/** El escote: ¿se ve la piel en (c, r)? (d: lo que se aleja del centro, de frente.) */
function escote(arriba, v) {
  const d = (c) => Math.abs(c + 0.5 - 25);
  if (v === "l") {
    if (arriba === "tirantes" || arriba === "blusita") return (c, r) => r <= 29 || (r <= 33 && !((c >= 18 && c <= 20) || (c >= 27 && c <= 28 && r >= 31))) || (r === 34 && c >= 22 && c <= 28) || (r === 35 && c >= 24 && c <= 28) || (r === 36 && c >= 25 && c <= 27);
    if (arriba === "camisa" || arriba === "chamarra") return (c, r) => r <= 29 || (r === 30 && c >= 23 && c <= 27) || (r === 31 && c >= 25 && c <= 27) || (r === 32 && c === 26);
    return (c, r) => r <= 29 || (r === 30 && c >= 22 && c <= 26) || (r === 31 && c >= 23 && c <= 26);
  }
  const espalda = v === "a";
  if (arriba === "tirantes" || arriba === "blusita") {
    const tira = (c) => d(c) >= 3.5 && d(c) <= 5.5;
    if (espalda) return (c, r) => r <= 29 || (r <= 33 && !tira(c)) || (r === 34 && (d(c) <= 3.5 || d(c) >= 7.5)) || (r === 35 && (d(c) <= 2.5 || d(c) >= 8.5));
    return (c, r) => r <= 29 || (r <= 32 && !tira(c)) || (r === 33 && (d(c) <= 2.5 || d(c) >= 6.5)) || (r === 34 && (d(c) <= 2.5 || d(c) >= 7.5)) || (r === 35 && (d(c) <= 1.5 || d(c) >= 8.5)) || (r === 36 && d(c) <= 0.5);
  }
  if (espalda) return (c, r) => r <= 29;
  if (arriba === "camisa" || arriba === "chamarra") return (c, r) => r <= 29 || (r === 30 && d(c) <= 2.5) || (r === 31 && d(c) <= 1.5) || (r === 32 && d(c) <= 0.5);
  return (c, r) => r <= 29 || (r === 30 && d(c) <= 2.5) || (r === 31 && d(c) <= 1.5);
}

/**
 * Arma el cuerpo vestido de una vista: { torso, bi, bd, pi, pd }, cada uno { capa, borde } en la rejilla fina.
 * R: { piel, A, B, Z, arriba, abajo, calzado, accesorio, plano }.
 */
export function cuerpoVista(K, R, v) {
  const { Capa, osc, cla, sombraPiel } = K, plano = !!R.plano;
  const G = geometria(v), lado = v === "l", atras = v === "a";
  const { piel, A, B, Z, arriba, calzado } = R, BLANCO = "#ffffff", HUESO = "#f4f1f6";
  const vestido = arriba === "vestido", overol = arriba === "overol";
  const abajo = vestido ? "" : overol ? "pantalon" : R.abajo;
  const pantalon = ["pantalon", "jeans", "deportivo"].includes(abajo), short = abajo === "short", falda = abajo === "falda";
  const pieles = [piel, sombraPiel(piel, 0.1)];
  const capaDe = (sp, col, si = null) => { const L = new Capa(2); for (const [r, a, b] of sp) for (let c = a; c <= b; c++) if (!si || si(c, r)) L.pon(c, r, col); return L; };
  const sombrea = (L, op) => (plano ? L : luz(K, L, { piel: pieles, ...op }));
  // Lo que se ve de frente (para los dibujitos: botones, cierre…): en tres cuartos se corre a la derecha y se angosta.
  const X = (x) => (lado ? Math.round(27.5 + (x - 24.5) * 0.6) : x);
  const ponX = (L, x, r, col) => { const c = X(x); if (L.hay(c, r)) L.pon(c, r, col); };

  /* ── LAS PIERNAS (y los pies) ── */
  const pierna = (sp, pie, der) => {
    const cerca = lado ? der : true;   // (en tres cuartos, la de la derecha del monito queda de cerca: pd)
    const capas = [];
    const pielL = capaDe(sp, piel);
    const relP = relPierna(v, der && !lado);
    const relL = lado && !der ? (() => { const h = new Map(); for (const [k, x] of relPierna(v, false)) h.set(k + LEJOS_P, x); return h; })() : relP;
    // La tela: el pantalón (recto desde la rodilla; el deportivo se ajusta a la pantorrilla y cierra con su puño en el
    // tobillo) o el short.
    let tela = null;
    if (pantalon) {
      const xs = sp.filter(([r]) => r >= 62), a0 = Math.min(...xs.map(([, a]) => a)), b0 = Math.max(...xs.map(([, , b]) => b));
      const fuera = (a, b) => (lado || !der ? [a - 1, b] : [a, b + 1]);
      const recto = sp.map(([r, a, b]) => (r < 62 ? [r, a, b] : abajo === "deportivo" ? (r >= 71 ? [r, ...fuera(...(lado ? [a, b] : [a, b]))] : [r, ...fuera(a, b)]) : [r, a0, b0]));
      if (calzado !== "botas" && abajo !== "deportivo") recto.push([74, a0, b0]);
      tela = capaDe(recto, B);
      if (calzado === "botas") for (const [c, r] of [...tela.m.values()]) if (r >= 66) tela.quita(c, r);
      // La raya del deportivo, por la costura de afuera; los jeans, su costura clarita y las rodillas gastadas.
      for (const [r, a, b] of recto) {
        if (!tela.hay(a, r)) continue;
        const fueraX = lado ? a + 2 : der ? b - 1 : a + 1;
        if (abajo === "deportivo" && r <= 70) tela.pon(fueraX, r, BLANCO);
        if (abajo === "jeans" && r % 2 === 0) tela.pon(fueraX, r, cla(B, 0.32));
        if (abajo === "jeans" && r >= 59 && r <= 64) for (let c = a + 2; c <= b - 2; c++) if ((c + r) % 3) tela.pon(c, r, cla(B, 0.12));
        if (abajo === "deportivo" && r >= 71) for (let c = a; c <= b; c++) if (c % 2) tela.pon(c, r, osc(B, 0.86));
      }
    } else if (short) {
      tela = capaDe(sp.filter(([r]) => r <= 59).map(([r, a, b]) => [r, a - (r >= 57 && !lado ? (der ? 0 : 1) : 0), b + (r >= 57 && (der || lado) ? 1 : 0)]), B);
      for (const [c, r] of [...tela.m.values()]) if (r === 59) tela.pon(c, r, osc(B, 0.84));
    }
    // Los pliegues (trazos): en la entrepierna, sobre y tras la rodilla, y amontonados en el tobillo.
    const dxL = lado && !der ? LEJOS_P : 0, derT = der && !lado;
    const plT = v === "f" ? [[23, 55, 20, 58, -1, 1], [22, 54, 19, 56, -1, 0], [18, 61, 21, 60, -1, 1], [19, 63, 22, 63, -1, 0]] : v === "a" ? [[17, 56, 22, 57, -1, 1], [18, 62, 22, 63, -1, 1], [19, 64, 22, 64, -1, 0]] : [[22, 55, 19, 58, -1, 1], [16, 62, 19, 64, -1, 1], [17, 65, 19, 65, -1, 0]];
    if (abajo === "deportivo") plT.push(...(v === "l" ? [[17, 68, 20, 69, -1, 1], [18, 70, 21, 69, -1, 1]] : [[17, 68, 20, 69, -1, 1], [19, 70, 22, 69, -1, 1]]));
    else if (pantalon) plT.push([17, 69, 22, 70, -1, 1], [17, 72, 22, 71, -1, 1]);
    else if (short) plT.length = Math.min(plT.length, v === "a" ? 1 : 2);
    const marcasTela = trazos(plT, derT, dxL);
    // La piel: la rótula con su brillito y su sombrita abajo (cuando se ve).
    const marcasPiel = trazos(v === "f" ? [[20, 62, 21, 62, 1], [19, 64, 22, 64, -1]] : v === "a" ? [[19, 63, 22, 63, -1]] : [[22, 62, 23, 62, 1], [18, 64, 21, 64, -1]], derT, dxL);
    // El calzado.
    const zap = calzadoDe(K, R, v, pie, der, sp);
    const relZ = (() => { const h = relPie(v, der && !lado, calzado); if (lado && !der) { const n = new Map(); for (const [k, x] of h) n.set(k + LEJOS_P, x); return n; } return h; })();
    // La entrepierna y lo de adentro del muslo, más hondo.
    const adentro = (c, r) => { const t = sp.find(([rr]) => rr === r); if (!t || r > 57 || lado) return 1; const i = der ? c - t[1] : t[2] - c; return i <= 1 ? (r <= 55 ? 0.7 : 0.84) : 1; };
    capas.push(sombrea(pielL, { forma: "cil", rel: relL, encima: [tela, zap].filter(Boolean), oclu: adentro, marcas: marcasPiel }));
    if (tela) capas.push(sombrea(tela, { forma: "cil", rel: juntar([relL, 0.25]), oclu: adentro, tipo: "tela", marcas: marcasTela }));
    capas.push(sombrea(zap, { forma: "cil", rel: relZ, encima: tela ? [tela] : [], tipo: "zapato", fijos: new Set([BLANCO]) }));
    let capa = junta(K, capas);
    if (!cerca) capa = lejos(K, capa);
    return capa;
  };

  /* ── LOS BRAZOS ── */
  const brazo = (sp, mano, der) => {
    const cerca = lado ? der : true;
    const pielL = capaDe([...sp, ...mano.sp], piel);
    let rel = relBrazo(v, der && !lado);
    if (lado && !der) { const n = new Map(); for (const [k, x] of rel) n.set(k + LEJOS_B, x); rel = n; }
    const hasta = MANGA[arriba] ?? 50;
    let manga = null;
    if (hasta) {
      const larga = hasta >= 50, fuera = (r) => (r >= 33 && (larga ? r <= 47 : true) ? 1 : 0), dentro = (r) => (!larga && r >= hasta - 2 ? 1 : 0);
      const m = sp.filter(([r]) => r <= hasta).map(([r, a, b]) => (lado ? [r, a - fuera(r), b + dentro(r)] : der ? [r, a - dentro(r), b + fuera(r)] : [r, a - fuera(r), b + dentro(r)]));
      manga = capaDe(m, A);
      // El dobladillo (manga corta) o el puño (manga larga); rayas, pijama.
      for (const [c, r] of [...manga.m.values()]) {
        if (r === hasta && !larga) manga.pon(c, r, osc(A, 0.88));
        if (larga && r >= 48) manga.pon(c, r, arriba === "sudadera" || arriba === "sueter" ? (c % 2 ? osc(A, 0.84) : A) : arriba === "pijama" ? BLANCO : osc(A, 0.86));
        if (arriba === "rayas" && (r === 33 || r === 36)) manga.pon(c, r, cla(A, 0.7));
        if (arriba === "pijama" && r < 48 && (c * 3 + r * 5) % 11 === 0) manga.pon(c, r, BLANCO);
      }
    }
    // Los pliegues de la manga (en el codo, si es larga) y la sangría del codo en la piel.
    const dxB = lado && !der ? LEJOS_B : 0, derB = der && !lado;
    const plM = lado ? (hasta >= 50 ? [[17, 41, 21, 42, -1, 1], [17, 44, 21, 44, -1, 1], [18, 47, 21, 47, -1, 0]] : [[17, 36, 20, 35, -1, 1]]) : hasta >= 50 ? [[12, 41, 15, 42, -1, 1], [11, 44, 14, 44, -1, 1], [10, 47, 13, 47, -1, 0]] : [[13, 36, 16, 35, -1, 1]];
    const plP = lado ? [[20, 42, 21, 43, -1]] : v === "f" ? [[14, 42, 15, 43, -1]] : [[12, 42, 13, 42, 1]];
    const capas = [sombrea(pielL, { forma: "cil", rel, encima: manga ? [manga] : [], marcas: [...mano.marcas, ...trazos(plP, derB, dxB)] })];
    if (manga) capas.push(sombrea(manga, { forma: "cil", rel: juntar([rel, 0.4]), tipo: "tela", marcas: trazos(plM, derB, dxB) }));
    let capa = junta(K, capas);
    if (!cerca) capa = lejos(K, capa);
    return capa;
  };

  /* ── EL TORSO (con el cuello, la cadera y lo que traiga puesto) ── */
  const torso = (brazos) => {
    const T = G.torso, pielL = capaDe(T, piel), capas = [];
    const hem = DOBLADILLO[arriba] ?? 47, esc = escote(arriba, v);
    const [aPecho, bPecho] = (() => { const t = T.filter(([r]) => r >= 33 && r <= 37); return [Math.min(...t.map(([, a]) => a)), Math.max(...t.map(([, , b]) => b))]; })();
    // La cadera: pantalón, short (o la falda, que se abre).
    let cad = null;
    if (pantalon || short) cad = capaDe(entre(T, 47, 53), B);
    if (falda || vestido) {
      const r0 = vestido ? 46 : 45, r1 = vestido ? 63 : 59, sp = [];
      for (let r = r0; r <= r1; r++) { const k = Math.floor(Math.max(0, r - (r0 + 2)) / 3), base = T.find(([rr]) => rr === Math.min(r, 52)) || T[T.length - 1]; sp.push([r, Math.min(base[1], 17) - k + (lado ? 1 : 0), Math.max(base[2], 32) + k - (lado ? 1 : 0)]); }
      cad = capaDe(sp, vestido ? A : B);
      // Las tablitas: surcos que se abren hacia el dobladillo, y el dobladillo con su luz.
      for (const [c, r] of [...cad.m.values()]) if (r === r1) cad.pon(c, r, cla(vestido ? A : B, 0.25));
    }
    // La prenda de arriba: holgada (cae recta desde el pecho) o pegadita.
    const holgada = HOLGADA.has(arriba);
    const spTop = entre(T, 29, Math.min(hem, 53)).map(([r, a, b]) => (holgada && r >= 38 ? [r, Math.min(a, aPecho + 1), Math.max(b, bPecho - 1)] : [r, a, b]));
    if (arriba === "sudadera") for (const t of spTop) if (t[0] >= 49) { t[1] += 1; t[2] -= 1; }
    const top = capaDe(spTop, A, (c, r) => !esc(c, r));
    detallesArriba(K, R, v, top, X, ponX, { hem, holgada });
    if (cad && (pantalon || short)) detallesCadera(K, R, v, cad, X, ponX, abajo);
    // Relieves: la anatomía (pecho, omóplatos…) se nota bajo la tela; los pliegues van como trazos.
    const rel = relTorso(v);
    const cuello = (c, r) => (r <= 27 ? 0.55 : r === 28 ? 0.72 : r === 29 ? 0.88 : 1);
    const ambos = (l) => [...trazos(l), ...(lado ? [] : trazos(l, true))];
    capas.push(sombrea(pielL, { forma: "ovalo", rel, encima: [top, cad].filter(Boolean), ao: brazos, oclu: cuello, marcas: ambos(PIEL_T[v]) }));
    if (cad) capas.push(sombrea(cad, { forma: "ovalo", rel: juntar([rel, 0.3]), encima: [top], ao: brazos, tipo: "tela", marcas: falda || vestido ? trazos(tablas(v, vestido ? 46 : 45, vestido ? 63 : 59)) : ambos(CADERA[v]) }));
    capas.push(sombrea(top, { forma: "ovalo", rel: juntar([rel, 0.4]), ao: brazos, tipo: "tela", oclu: cuello, marcas: ambos(plieguesArriba(v, arriba)) }));
    // La bufanda.
    if (R.accesorio === "bufanda") {
      const bu = new Capa(2), RO = "#ff5c93", RO2 = "#ff9cbf";
      const sp = lado ? [[28, 19, 27], [29, 19, 28], [30, 19, 28], [31, 20, 27]] : [[28, 19, 30], [29, 18, 31], [30, 18, 31], [31, 19, 30]];
      for (const [r, a, b] of sp) bu.fila(r, a, b, RO);
      if (!atras) { const x0 = lado ? 25 : 27; for (let r = 32; r <= 40; r++) bu.fila(r, x0, x0 + 2, RO); for (const c of [x0, x0 + 2]) bu.pon(c, 41, RO2); }
      else { for (let r = 32; r <= 36; r++) bu.fila(r, 20, 22, RO); }
      for (const [c, r] of [...bu.m.values()]) if ((c + r) % 4 === 0) bu.pon(c, r, RO2);
      capas.push(sombrea(bu, { forma: "cil", tipo: "tela", fijos: new Set([RO2]) }));
    }
    return junta(K, capas);
  };

  // Primero los brazos (le hacen sombra al torso), luego lo demás.
  const capaBI = brazo(G.bi, G.manoI, false), capaBD = brazo(G.bd, G.manoD, true);
  const brazos = lado ? capaBD : junta(K, [capaBI, capaBD]);
  const capaT = torso(brazos);
  const capaPI = pierna(G.pi, G.pieI, false), capaPD = pierna(G.pd, G.pieD, true);
  // Los contornos.
  const piernas = junta(K, [capaPI, capaPD]);
  const tela = pantalon || short;
  return {
    torso: { capa: capaT, borde: borde(K, capaT, { plano, sin: tela ? piernas : null, bajo: lado ? capaBI : null }) },
    bi: { capa: capaBI, borde: borde(K, capaBI, { plano, bajo: lado ? null : capaT, suave: (c, r) => (r <= 32 ? "no" : null) }) },
    bd: { capa: capaBD, borde: borde(K, capaBD, { plano, bajo: capaT, suave: (c, r) => (r <= 32 ? "no" : null) }) },
    pi: { capa: capaPI, borde: borde(K, capaPI, { plano }) },
    pd: { capa: capaPD, borde: borde(K, capaPD, { plano, bajo: capaPI }) },
  };
}

/** Lo de lejos (en tres cuartos), un poquito más apagado: así se siente la hondura. */
function lejos(K, L) { const n = new K.Capa(2); for (const [c, r, col] of L.m.values()) n.pon(c, r, col[0] === "#" ? K.osc(col, 0.9) : col); return n; }

/** El calzado de una pierna (en la rejilla fina). */
function calzadoDe(K, R, v, pie, der, pierna) {
  const { Capa, osc, cla } = K, Z = R.Z, L = new Capa(2), BLANCO = "#ffffff", MEDIA = "#f4f1f6", SUELA = "#d9d0e2", lado = v === "l";
  const izq = lado ? false : !der;   // (de frente/espaldas, la del lado izquierdo del dibujo)
  const ref = (x) => (izq || lado ? x : M(x));
  const x0 = Math.min(...pie.map(([, a]) => a)), x1 = Math.max(...pie.map(([, , b]) => b));
  if (R.calzado === "botas") {
    for (const [r, a, b] of pierna) if (r >= 65) L.fila(r, a - (r <= 66 ? 1 : 0), b + (r <= 66 ? 1 : 0), Z);
    for (const [r, a, b] of pie) L.fila(r, a, b, r >= 80 ? osc(Z, 0.55) : Z);
    for (const [c, r] of [...L.m.values()]) if (r <= 66) L.pon(c, r, cla(Z, 0.22));
    return L;
  }
  if (R.calzado === "flats") {
    for (const [r, a, b] of pie) if (r >= 76) L.fila(r, a + (r === 76 ? 1 : 0), b - (r === 76 ? 1 : 0), r === 81 ? osc(Z, 0.6) : Z);
    if (v === "f") { L.pon(ref(19), 77, cla(Z, 0.5)).pon(ref(20), 77, cla(Z, 0.35)); }
    if (lado) L.pon(25, 77, cla(Z, 0.5));
    return L;
  }
  // Los tenis: el cuerpo del color, la suela blanca con su orilla y el piso gris; agujetas al frente, de lado el
  // empeine con sus agujetas y una franja; de espaldas, el talón con su lengüeta.
  for (const [r, a, b] of pie) L.fila(r, a, b, r >= 79 ? (r === 81 ? SUELA : MEDIA) : Z);
  if (v === "f") {
    for (const [x, r] of [[19, 74], [22, 74], [20, 75], [21, 75], [19, 76], [22, 76], [20, 77], [21, 77]]) L.pon(ref(x), r, BLANCO);
    L.pon(ref(20), 74, cla(Z, 0.4)).pon(ref(21), 74, cla(Z, 0.4));
  } else if (v === "a") {
    for (const r of [74, 75]) { L.pon(ref(20), r, cla(Z, 0.45)); L.pon(ref(21), r, cla(Z, 0.45)); }
    for (let x = x0; x <= x1; x++) if (L.hay(x, 78)) L.pon(x, 78, osc(Z, 0.9));
  } else {
    const d = pie[0][1] - 18;   // (lo corrido: el de lejos)
    for (const [x, r] of [[21, 75], [22, 75], [22, 76], [23, 76], [23, 77], [24, 77]]) L.pon(x + d, r, BLANCO);
    for (const [x, r] of [[18, 77], [19, 77], [20, 76], [21, 77], [22, 78], [23, 78]]) if (L.de(x + d, r) === Z) L.pon(x + d, r, cla(Z, 0.55));
  }
  return L;
}

/* ── Los detalles de la ropa de arriba (escotes, tirantes, capucha, botones, estampados) ── */
function detallesArriba(K, R, v, T, X, ponX, { hem }) {
  const { osc, cla } = K, A = R.A, B = R.B, BLANCO = "#ffffff", HUESO = "#f4f1f6", lado = v === "l", atras = v === "a";
  const enT = (c, r, col) => { if (T.hay(c, r)) T.pon(c, r, col); };
  const filaT = (r, a, b, col) => { for (let c = a; c <= b; c++) enT(c, r, col); };
  const bordeAbajo = (col) => { for (const [c, r] of [...T.m.values()]) if (r === hem) T.pon(c, r, col); };
  switch (R.arriba) {
    case "playera": case "rayas": case "pijama": case "sueter": case "overol": {
      // El cuello redondo con su ribete.
      for (const [c, r] of [...T.m.values()]) if (r <= 32 && (!T.hay(c, r - 1) && T.hay(c, r + 1))) { const cx = lado ? 24 : 25; if (Math.abs(c + 0.5 - cx) <= (lado ? 4 : 4.5)) T.pon(c, r, osc(A, 0.88)); }
      if (R.arriba === "sueter") { bordeAbajo(osc(A, 0.84)); for (const [c, r] of [...T.m.values()]) if (r === hem - 1 && c % 2) T.pon(c, r, osc(A, 0.84)); }
      else bordeAbajo(osc(A, 0.9));
      if (R.arriba === "rayas") for (const [c, r] of [...T.m.values()]) { const orilla = !T.hay(c - 2, r) || !T.hay(c + 2, r); if ((r - (orilla ? 1 : 0)) % 3 === 0 && r >= 33 && r < hem) T.pon(c, r, cla(A, 0.7)); }
      if (R.arriba === "pijama") { for (const [c, r] of [...T.m.values()]) if (r >= 33 && r < hem && (c * 3 + r * 5) % 11 === 0) T.pon(c, r, BLANCO); if (!atras) for (const r of [35, 39, 43]) ponX(T, 24.5, r, BLANCO); }
      if (!atras && (R.arriba === "playera" || R.arriba === "sueter")) {
        const col = R.arriba === "sueter" ? BLANCO : cla(A, 0.55), cx = lado ? 27 : 24;
        for (const [dx, r] of [[-2, 36], [-1, 36], [2, 36], [3, 36], [-2, 37], [-1, 37], [0, 37], [1, 37], [2, 37], [3, 37], [-1, 38], [0, 38], [1, 38], [2, 38], [0, 39], [1, 39]]) {
          const x = lado ? cx + Math.round(dx * 0.7) : cx + dx;
          enT(x, r, col);
        }
      }
      if (R.arriba === "overol") {
        // El peto y los tirantes del overol (de espaldas, cruzados), con sus botones dorados y su bolsita.
        if (atras) { for (let r = 30; r <= 40; r++) { const t = Math.round((r - 30) * 0.45); for (const x of [19 + t, 30 - t]) { enT(x, r, B); enT(x + 1, r, B); } } for (let r = 41; r <= hem; r++) filaT(r, 18, 31, B); }
        else if (lado) { for (let r = 30; r <= 37; r++) { enT(19, r, B); enT(20, r, B); enT(29, r, B); } for (let r = 38; r <= hem; r++) filaT(r, 20, 31, B); enT(20, 38, "#ffd36e"); enT(29, 38, "#ffd36e"); filaT(40, 24, 29, osc(B, 0.8)); }
        else { for (let r = 30; r <= 37; r++) { enT(20, r, B); enT(21, r, B); enT(28, r, B); enT(29, r, B); } for (let r = 38; r <= hem; r++) filaT(r, 20 - (r >= 44 ? 1 : 0), 29 + (r >= 44 ? 1 : 0), B); enT(20, 38, "#ffd36e"); enT(29, 38, "#ffd36e"); filaT(40, 22, 27, osc(B, 0.8)); for (let r = 41; r <= 43; r++) { enT(22, r, osc(B, 0.86)); enT(27, r, osc(B, 0.86)); } }
      }
      break;
    }
    case "tirantes": bordeAbajo(osc(A, 0.88)); break;
    case "blusita": {
      // Olanes arriba y abajo.
      for (const [c, r] of [...T.m.values()]) { if (!T.hay(c, r - 1) && r >= 33 && c % 2) T.pon(c, r, cla(A, 0.45)); if (r === hem && c % 2 === 0) T.pon(c, r, cla(A, 0.45)); }
      if (!atras) ponX(T, 24.5, 34, cla(A, 0.5));
      break;
    }
    case "camisa": {
      // El cuello blanco (de picos al frente), la tira de botones y el dobladillo.
      if (atras) filaT(29, 20, 29, BLANCO), filaT(30, 20, 29, BLANCO), filaT(34, 18, 31, osc(A, 0.9));
      else if (lado) { for (const [x, r] of [[22, 29], [23, 29], [24, 30], [21, 30], [22, 30], [23, 31], [24, 31], [25, 31], [27, 30], [28, 30], [28, 31]]) enT(x, r, BLANCO); for (let r = 32; r < hem; r++) enT(27, r, osc(A, 0.86)); for (const r of [35, 39, 43]) enT(27, r, BLANCO); }
      else { for (const [x, r] of [[20, 29], [21, 29], [22, 29], [20, 30], [21, 30], [22, 30], [21, 31], [22, 31], [22, 32]]) { enT(x, r, BLANCO); enT(M(x), r, BLANCO); } for (let r = 33; r < hem; r++) { enT(24, r, osc(A, 0.86)); } for (const r of [35, 39, 43]) enT(25, r, BLANCO); }
      bordeAbajo(osc(A, 0.88));
      break;
    }
    case "sudadera": {
      // La capucha: alrededor del cuello de frente (con sus cordones) y, de espaldas, caída sobre la espalda.
      const CA = osc(A, 0.86);
      if (atras) { for (const [r, a, b] of [[29, 19, 30], [30, 18, 31], [31, 18, 31], [32, 18, 31], [33, 19, 30], [34, 19, 30], [35, 20, 29], [36, 21, 28], [37, 22, 27], [38, 23, 26]]) filaT(r, a, b, CA); for (let r = 31; r <= 36; r++) { enT(24, r, osc(A, 0.74)); enT(25, r, osc(A, 0.74)); } }
      else if (lado) { for (const [r, a, b] of [[29, 18, 21], [30, 17, 21], [31, 17, 22], [32, 17, 21], [33, 18, 20], [30, 26, 28], [31, 25, 28]]) filaT(r, a, b, CA); for (let r = 32; r <= 37; r++) enT(26, r, BLANCO); enT(26, 38, "#d8d2dc"); filaT(42, 24, 30, osc(A, 0.8)); for (let r = 43; r <= 47; r++) enT(24, r, osc(A, 0.82)); }
      else {
        for (const [r, a, b] of [[29, 19, 21], [30, 19, 21], [31, 20, 22], [32, 21, 23]]) { filaT(r, a, b, CA); filaT(r, M(b), M(a), CA); }
        for (let r = 33; r <= 38; r++) { enT(22, r, BLANCO); enT(27, r, BLANCO); }
        enT(22, 39, "#d8d2dc"); enT(27, 39, "#d8d2dc");
        filaT(42, 20, 29, osc(A, 0.8)); for (let r = 43; r <= 47; r++) { enT(19 + (r - 43 > 1 ? 0 : 1), r, osc(A, 0.82)); enT(30 - (r - 43 > 1 ? 0 : 1), r, osc(A, 0.82)); }
      }
      for (const [c, r] of [...T.m.values()]) if (r >= 49) T.pon(c, r, c % 2 ? osc(A, 0.84) : A);
      break;
    }
    case "chamarra": {
      // Abierta: la playerita blanca de adentro, el cierre a cada lado y las solapas.
      if (atras) { filaT(29, 20, 29, osc(A, 0.84)); filaT(30, 19, 30, osc(A, 0.84)); }
      else if (lado) { for (let r = 30; r <= hem; r++) for (let x = 25; x <= 28; x++) enT(x, r, HUESO); for (let r = 31; r <= hem; r++) enT(24, r, "#d8d2dc"); for (const [r, a, b] of [[29, 19, 23], [30, 19, 22], [31, 20, 22], [32, 21, 23]]) filaT(r, a, b, cla(A, 0.18)); }
      else {
        for (let r = 30; r <= hem; r++) for (let x = 22; x <= 27; x++) enT(x, r, HUESO);
        for (let r = 31; r <= hem; r++) { enT(21, r, "#d8d2dc"); enT(28, r, "#d8d2dc"); }
        for (const [r, a, b] of [[29, 18, 21], [30, 18, 20], [31, 19, 21], [32, 20, 21]]) { filaT(r, a, b, cla(A, 0.18)); filaT(r, M(b), M(a), cla(A, 0.18)); }
        ponX(T, 24.5, 34, "#ff86b0");
      }
      bordeAbajo(osc(A, 0.86));
      break;
    }
    case "vestido": {
      for (const [c, r] of [...T.m.values()]) if (r === hem) T.pon(c, r, osc(A, 0.8));
      if (!atras) ponX(T, 24.5, 31, BLANCO);
      else for (let r = 31; r < hem; r++) enT(25, r, cla(A, 0.3));
      break;
    }
  }
}
/** Pretina, cierre, bolsas y cordones del pantalón (en la cadera). */
function detallesCadera(K, R, v, L, X, ponX, abajo) {
  const { osc, cla } = K, B = R.B, lado = v === "l", atras = v === "a";
  for (const [c, r] of [...L.m.values()]) {
    if (r === 48) L.pon(c, r, osc(B, 0.82));
    if (abajo === "deportivo" && r === 47 && c % 2) L.pon(c, r, osc(B, 0.86));
  }
  if (abajo === "deportivo") {
    // La raya sigue por la cadera y, de frente, los cordones.
    for (let r = 47; r <= 53; r++) { const t = (lado ? TORSO_L : TORSO_F).find(([rr]) => rr === r); if (!t) continue; if (lado) L.pon(t[1] + 2, r, "#ffffff"); else { L.pon(t[1] + 1, r, "#ffffff"); L.pon(t[2] - 1, r, "#ffffff"); } }
    if (!atras) for (const [x, r] of [[23, 49], [23, 50], [26, 49], [26, 50], [26, 51]]) ponX(L, x, r, "#ffffff");
  }
  if (abajo === "jeans") {
    if (!atras) { ponX(L, 24.5, 47, "#ffd36e"); for (let r = 49; r <= 52; r++) ponX(L, 23.5 + (r >= 52 ? 1 : 0), r, cla(B, 0.3)); if (!lado) for (const [x, r] of [[18, 49], [19, 50], [20, 51], [31, 49], [30, 50], [29, 51]]) L.pon(x, r, cla(B, 0.3)); }
    else for (const [x0, x1] of [[18, 22], [27, 31]]) { for (let x = x0; x <= x1; x++) L.pon(x, 49, cla(B, 0.3)); for (let r = 50; r <= 52; r++) { L.pon(x0, r, cla(B, 0.3)); L.pon(x1, r, cla(B, 0.3)); } }
  }
  if (abajo === "pantalon" && !atras) for (let r = 49; r <= 52; r++) ponX(L, 24.5, r, osc(B, 0.84));
}
/* Los pliegues y líneas del torso, como trazos (para el lado izquierdo; se reflejan al otro, salvo en tres cuartos). */
const PIEL_T = { f: [[18, 31, 22, 30, 1], [24, 30, 24, 30, -1]], a: [[24, 31, 24, 34, -1]], l: [[24, 30, 28, 31, 1]] };
const CADERA = { f: [[24, 49, 24, 52, -1], [23, 51, 21, 53, -1, 1]], a: [[20, 52, 23, 53, -1, 1], [24, 49, 24, 53, -1]], l: [[27, 49, 29, 53, -1], [17, 52, 21, 53, -1, 1]] };
function plieguesArriba(v, arriba) {
  const pegada = ["tirantes", "blusita", "vestido"].includes(arriba), gorda = ["sudadera", "chamarra"].includes(arriba);
  if (v === "f") return pegada ? [[18, 38, 22, 39, -1], [19, 44, 21, 45, -1, 1]] : gorda ? [[17, 37, 21, 42, -1, 1], [19, 46, 23, 47, -1, 1], [18, 43, 20, 44, -1, 1]] : [[17, 38, 20, 41, -1, 1], [19, 45, 22, 46, -1, 1]];
  if (v === "a") return pegada ? [[18, 38, 22, 39, -1], [19, 44, 22, 46, -1, 1]] : [[18, 39, 21, 42, -1, 1], [19, 45, 22, 46, -1, 1]];
  return pegada ? [[26, 38, 30, 38, -1], [18, 43, 21, 45, -1, 1]] : [[18, 39, 21, 43, -1, 1], [27, 39, 29, 41, -1, 1], [19, 45, 22, 47, -1, 1]];
}
/** Las tablitas de la falda (o del vestido): surcos que se abren hacia el dobladillo. */
function tablas(v, r0, r1) {
  // (Pocas y que se abren: muchas juntas se veían de cuadritos.)
  const xs = v === "l" ? [20, 26] : [18, 24, 31];
  return xs.map((x) => [x, r0 + 6, Math.round(x + (x - 24.5) * 0.3), r1 - 1, -1, 0]);
}

/* ── (Fase 106) EL PELO CON CAPAS ──
   El pelo ya no es una masa con una banda de brillo: sobre la cabeza es una esfera (luz de arriba a la derecha) y lo
   que cuelga, un cilindro; encima, mechones que salen de la coronilla (o bajan derechito, en lo largo), cada uno un
   poquito más claro u oscuro que su vecino (así se ven las capas), con su rayita de sombra entre uno y otro; el brillo
   (el «anillo» de luz) cortado mechón por mechón, las puntas que caen sobre la frente más hondas y lo de adentro (lo
   que queda bajo otra capa) más oscuro. */
const azar = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
export function peloFino(K, L, P, { pieles = [], cx = 25, cy = 13.5, R = 13.5, cuelga = false, mechas = 9 } = {}) {
  const out = new K.Capa(2), NO = new Set(["#ff86b0", "#c2336b", ...pieles]);
  const esPelo = (col) => col && col[0] === "#" && !NO.has(col);
  const hay = (c, r) => esPelo(L.de(c, r));
  const tramos = new Map();
  for (const [c, r, col] of L.m.values()) if (esPelo(col)) { if (!tramos.has(r)) tramos.set(r, []); tramos.get(r).push(c); }
  const tramo = (c, r) => { const cs = tramos.get(r); let a = c, b = c; while (cs.includes(a - 1)) a--; while (cs.includes(b + 1)) b++; return [a, b]; };
  const tonos = new Map(), yc = cy - R * 0.96;
  for (const [c, r, col] of L.m.values()) {
    if (!esPelo(col)) { out.pon(c, r, col); continue; }
    const x = c + 0.5, y = r + 0.5, dx = (x - cx) / R, dy = (y - cy) / R, d2 = dx * dx + dy * dy;
    let nx, ny, nz, banda;
    if (!cuelga && d2 < 0.98 && y < cy + R * 0.55) { nx = dx; ny = dy; nz = Math.sqrt(1 - d2); banda = Math.atan2(x - cx, y - yc) * mechas; }
    else { const [a, b] = tramo(c, r), u = b > a ? (2 * (x - a)) / (b - a + 1) - 1 : 0; nx = u * 0.9; ny = 0.12; nz = Math.sqrt(Math.max(0, 1 - nx * nx)); banda = x / 2.3 + Math.sin(y * 0.3) * 0.45; }
    const m = Math.hypot(nx, ny, nz) || 1;
    let I = ((nx * LUZ[0] + ny * LUZ[1] + nz * LUZ[2]) / m + 0.6) / 1.6;
    const i = Math.floor(banda), fr = banda - i, h = azar(i);
    I += (h - 0.5) * 0.26;   // cada mechón, su tono (Fase 116: más distinto del de junto)
    if (fr < 0.2 && L.hay(c, r - 1) && L.hay(c, r + 1)) I -= 0.17;   // la rayita entre mechones
    // El brillo: un anillo sobre la cabeza, cortado por mechones.
    if (!cuelga && d2 < 0.98 && dy > -0.72 && dy < -0.38 && dx > -0.55 && h > 0.3 && fr > 0.22) I += 0.24 + (dx > 0 ? 0.06 : 0);
    // Las puntas (lo que no tiene pelo abajo) y lo de adentro, más hondos.
    if (!hay(c, r + 1)) I -= y > cy - R * 0.4 ? 0.16 : 0.06;
    else if (!hay(c, r + 2)) I -= 0.05;
    tonos.set((r + 20) * 128 + c + 4, [c, r, I]);
  }
  const t = new Map();
  for (const [k, [c, r, I]] of tonos) t.set(k, [c, r, I < 0.36 ? 0 : I < 0.58 ? 1 : I < 0.82 ? 2 : I < 0.95 ? 3 : 4]);
  // Sin pixeles sueltos.
  for (const x of t.values()) {
    const [c, r, q] = x, cuenta = new Map(); let mismo = 0, n = 0;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = t.get((r + dr + 20) * 128 + c + dc + 4); if (!y) continue; n++; if (y[2] === q) mismo++; else cuenta.set(y[2], (cuenta.get(y[2]) || 0) + 1); }
    if (n >= 3 && !mismo) { let mejor = q, mx = 0; for (const [tt, k] of cuenta) if (k > mx) { mejor = tt; mx = k; } x[2] = mejor; }
  }
  const ramp = rampa(P, "pelo");
  for (const [c, r, q] of t.values()) out.pon(c, r, ramp[q]);
  return out;
}
/** La sombra que el pelo (el fleco, lo de los lados) le hace a la cara: la piel justo debajo, más rosita y honda. */
export function sombraDelPelo(K, cara, pelo, piel) {
  const n = new K.Capa(2), s1 = K.sombraPiel(piel, 0.3), s2 = K.sombraPiel(piel, 0.16);
  for (const [c, r, col] of cara.m.values()) {
    const p1 = pelo.hay(c, r - 1), p2 = pelo.hay(c, r - 2) || pelo.hay(c - 1, r - 1) || pelo.hay(c + 1, r - 1);
    n.pon(c, r, col === piel || col === K.sombraPiel(piel) ? (p1 ? s1 : p2 ? s2 : col) : col);
  }
  return n;
}

/* ── (Fase 106) SENTADO, EN DIBUJO (lo que se ve mientras llega el monito de bulto, o si no puede) ──
   De frente: los muslos vienen hacia ti (arriba les da la luz), las rodillas redondas, la sombra que hacen sobre la
   canilla que cuelga y los zapatos de frente. De lado (tres cuartos): el muslo derechito sobre el asiento hasta la
   rodilla, la canilla que baja con su pantorrilla atrás y el zapato de lado; la pierna de lejos, detrás y más apagada. */
const MUSLO_S = [[54, 16, 24], [55, 16, 24], [56, 16, 24], [57, 16, 24], [58, 17, 24], [59, 17, 23], [60, 18, 23]];
const CANILLA_S = [[61, 18, 23], [62, 17, 23], [63, 17, 23], [64, 17, 23], [65, 18, 23], [66, 18, 22], [67, 19, 22], [68, 19, 22], [69, 19, 22]];
const MUSLO_SL = [[53, 17, 27], [54, 16, 28], [55, 16, 29], [56, 16, 29], [57, 17, 29], [58, 19, 29]];
const CANILLA_SL = [[59, 24, 29], [60, 24, 29], [61, 24, 29], [62, 24, 28], [63, 24, 28], [64, 25, 28], [65, 25, 28], [66, 25, 28], [67, 25, 28], [68, 26, 28], [69, 26, 28]];
export function cuerpoSentado(K, R) {
  const { Capa, osc, sombraPiel } = K, plano = !!R.plano;
  const { piel, A, B, arriba } = R, BLANCO = "#ffffff";
  const vestido = arriba === "vestido", overol = arriba === "overol";
  const abajo = vestido ? "" : overol ? "pantalon" : R.abajo;
  const pantalon = ["pantalon", "jeans", "deportivo"].includes(abajo), short = abajo === "short", falda = abajo === "falda" || vestido, K2 = vestido ? A : B;
  const pieles = [piel, sombraPiel(piel, 0.1)];
  const capaDe = (sp, col) => { const L = new Capa(2); for (const [r, a, b] of sp) L.fila(r, a, b, col); return L; };
  const sombrea = (L, op) => (plano ? L : luz(K, L, { piel: pieles, ...op }));
  const abajoDe = (sp, dy) => sp.map(([r, a, b]) => [r + dy, a, b]);
  /** Una pierna sentada: muslo, canilla y pie (ya colocados), con su ropa. `regazo`: el muslo va aparte (de frente). */
  const pierna = (muslo, canilla, pie, v, der, { soloMuslo = false, sinMuslo = false, lejana = false } = {}) => {
    const sp = [...(sinMuslo ? [] : muslo), ...(soloMuslo ? [] : canilla)];
    const pielL = capaDe(sp, piel);
    let tela = null;
    if (pantalon) tela = capaDe(sp, B);
    else if (short) tela = capaDe(soloMuslo || !sinMuslo ? (v === "l" ? muslo.map(([r, a, b]) => [r, a, Math.min(b, 25)]) : muslo.filter(([r]) => r <= 57)) : [], B);
    else if (falda && !sinMuslo) tela = capaDe(v === "l" ? muslo.filter(([r]) => r <= 56).map(([r, a, b]) => [r, a - 1, Math.min(b, 26)]) : muslo.filter(([r]) => r <= 58).map(([r, a, b]) => [r, a - 1, b + 1]), K2);
    if (tela && abajo === "deportivo") for (const [r, a, b] of sp) if (v === "f" ? r >= 59 : r <= 58) tela.pon(v === "f" ? (der ? b - 1 : a + 1) : a + 3, r, BLANCO);
    // (El calzado se arma en su lugar de siempre —parado— y se sube a donde quedan los pies sentado.)
    const subir = (L, dy) => { const n = new Capa(2); for (const [c, r, col] of L.m.values()) n.pon(c, r + dy, col); return n; };
    const dyP = pie[pie.length - 1][0] - 81;
    const zap = soloMuslo ? null : subir(calzadoDe(K, R, v, abajoDe(pie, -dyP), der && v !== "l", abajoDe(canilla, -dyP)), dyP);
    // La luz: arriba de los muslos (que miran al techo) y la sombra que hace la rodilla sobre la canilla.
    const m = v === "f" ? [[16, 54, 24, 54, 1], [17, 55, 24, 55, 1], [18, 61, 23, 61, -2], [18, 62, 23, 62, -1]] : [[17, 53, 27, 53, 1], [16, 54, 28, 54, 1], [24, 59, 28, 59, -1]];
    const marcas = trazos(m, der && v === "f", lejana ? 2 : 0);
    const capas = [sombrea(pielL, { forma: "cil", encima: [tela, zap].filter(Boolean), marcas })];
    if (tela) capas.push(sombrea(tela, { forma: "cil", tipo: "tela", marcas }));
    if (zap) capas.push(sombrea(zap, { forma: "cil", tipo: "zapato", encima: tela ? [tela] : [], fijos: new Set([BLANCO]) }));
    let capa = junta(K, capas);
    if (lejana) capa = lejos(K, capa);
    return capa;
  };
  const conBorde = (capa, op = {}) => ({ capa, borde: borde(K, capa, { plano, ...op }) });
  // De frente.
  const pieF = abajoDe(PIE_F, -4);
  const regazo = junta(K, [pierna(MUSLO_S, CANILLA_S, pieF, "f", false, { soloMuslo: true }), pierna(espejo(MUSLO_S), espejo(CANILLA_S), espejo(pieF), "f", true, { soloMuslo: true })]);
  const spI = pierna(MUSLO_S, CANILLA_S, pieF, "f", false, { sinMuslo: true }), spD = pierna(espejo(MUSLO_S), espejo(CANILLA_S), espejo(pieF), "f", true, { sinMuslo: true });
  // De lado.
  const pieL = abajoDe(mueve(PIE_L, 7), -4);
  const cerca = pierna(MUSLO_SL, CANILLA_SL, pieL, "l", true);
  const lejosP = pierna(mueve(MUSLO_SL, 2).map(([r, a, b]) => [r - 1, a, b]), mueve(CANILLA_SL, 2), mueve(pieL, 2), "l", false, { lejana: true });
  return { regazo: conBorde(regazo), spI: conBorde(spI), spD: conBorde(spD, { bajo: spI }), cerca: conBorde(cerca, { bajo: lejosP }), lejos: conBorde(lejosP) };
}
