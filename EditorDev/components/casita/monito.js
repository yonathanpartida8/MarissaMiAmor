/**
 * EL MONITO (Fase 57): un personajito en pixel art, de tres cuartos y viendo hacia adelante (como los de los
 * juegos de antes), hecho cuadrito por cuadrito en una rejilla de 25 × 41. Cada parte va en su grupo para que
 * camine, salude, se siente y ponga caritas (las clases de siempre: ca-pi, ca-pd, ca-bi, ca-bd, ca-cabeza,
 * ojo-n, ojo-f, ojo-z, ojo-c, ojo-g, ojo-s, bo-n, bo-a, bo-o, bo-t, bo-b…; ver casita.css).
 * El sombreado (luz de arriba a la derecha) y el contorno oscuro de cada parte se calculan solos, así que
 * para agregar ropa o un peinado basta con dibujar su forma.
 * Mide lo mismo que antes (100 × 170, pies en y = 166): un cuadrito = 4.
 *
 * (Fase 96) MÁS DETALLE, SIN DEJAR DE SER PIXEL: se diseña igual en la rejilla de 25 × 41 y al final cada parte se pasa
 * a una rejilla FINA del doble (cuadritos de 2) con un escalado de pixel art (Scale2x: las orillas en diagonal salen
 * redonditas, nada se emborrona). Ahí van los detalles que no cabían: el contorno más delgado, los ojitos con su
 * pupila y dos brillitos, la boquita, las cejas finas y los mechones del pelo. El cuarto en 3D sigue usando la rejilla
 * de siempre (un cuadrito = un cubito): monitoSVG(ropa, { fino: false }).
 * (Fase 96) EL PELO DE LOS CUATRO LADOS: cada peinado tiene su vista de lado (tres cuartos, a la derecha o reflejada a
 * la izquierda), de frente y de espaldas dibujadas para que coincidan: la cola alta es UNA cola (atrás, al centro), la
 * trenza UNA trenza, el chongo UN chongo arriba; de espaldas el pelo largo es una cortina entera, el afro, el bob, los
 * picos y el chinito conservan su forma, y el rapado se ve rapado (no calvo).
 */
export const PIELES = ["#fff0e6", "#ffe6d2", "#ffe0c8", "#f6d3b8", "#e8b896", "#c98e68", "#9a6644", "#6e4630"];
export const COLOR_PELO = ["#3a2a35", "#5a3b2e", "#8a5a3b", "#c2603a", "#d9a05b", "#f2d27a", "#e8e1d9", "#ff86b0", "#9b6be0", "#5b8fd9", "#2f2f3a", "#6fbfa0"];
export const COLOR_OJOS = ["#5a3b2e", "#2f2a35", "#3f8a4f", "#3f78c9", "#c08a3e", "#7d8a99", "#8a5ac8", "#d9487f"];
export const COLOR_ROPA = ["#ff8fb8", "#ff5c93", "#ffb3cf", "#c39bff", "#9b6be0", "#7aa7ff", "#86d6f2", "#6fd3a6", "#ffd36e", "#ff9e7a", "#ffffff", "#f3e3d3", "#cfd6de", "#4a5a8a", "#3a3f4a", "#3a2a35", "#8a2e3f"];
export const PEINADOS = [["largo", "Largo"], ["lacio", "Lacio"], ["ondulado", "Ondulado"], ["trenza", "Trenza"], ["coletas", "Coletas"], ["chongo", "Chongo"], ["cola", "Cola alta"], ["bob", "Bob"], ["afro", "Afro"], ["corto", "Corto"], ["picos", "Picos"], ["copete", "Copete"], ["chino", "Chinito"], ["rapado", "Rapado"]];
export const ARRIBAS = [["playera", "Playera"], ["tirantes", "Tirantes"], ["vestido", "Vestido"], ["sudadera", "Sudadera"], ["sueter", "Suéter"], ["blusita", "Blusita"], ["camisa", "Camisa"], ["rayas", "Rayitas"], ["chamarra", "Chamarra"], ["pijama", "Pijama"], ["overol", "Overol"]];
export const ABAJOS = [["pantalon", "Pantalón"], ["jeans", "Jeans"], ["deportivo", "Deportivo"], ["falda", "Falda"], ["short", "Short"]];
export const CALZADOS = [["tenis", "Tenis"], ["botas", "Botas"], ["flats", "Flats"]];
export const OJOS = [["redondos", "Redonditos"], ["grandes", "Grandotes"], ["pestanas", "Pestañitas"], ["puntitos", "Puntitos"]];
export const PECAS = [["no", "Sin pecas"], ["si", "Con pecas"]];
export const ACCESORIOS = [["ninguno", "Nada"], ["mono", "Moño"], ["diadema", "Diadema"], ["flores", "Flores"], ["pasador", "Pasador"], ["orejitas", "Orejitas"], ["gorra", "Gorra"], ["gorro", "Gorrito"], ["lentes", "Lentes"], ["corona", "Corona"], ["audifonos", "Audífonos"], ["bufanda", "Bufanda"], ["aretes", "Aretes"]];

/** La ropa de entrada, según lo que eligió en su perfil (mujer u hombre; si no, algo lindo para todos). */
export function ropaDe(genero) {
  if (genero === "Mujer") return { piel: PIELES[2], pelo: "cola", peloColor: "#2f2f3a", ojosColor: "#3f78c9", arriba: "tirantes", arribaColor: "#cfd6de", abajo: "pantalon", abajoColor: "#8a2e3f", zapatos: "#ffd36e", calzado: "tenis", ojos: "pestanas", pecas: "no", accesorio: "mono" };
  if (genero === "Hombre") return { piel: PIELES[3], pelo: "picos", peloColor: "#5b8fd9", ojosColor: "#3f8a4f", arriba: "tirantes", arribaColor: "#cfd6de", abajo: "deportivo", abajoColor: "#3a3f4a", zapatos: "#ffd36e", calzado: "tenis", ojos: "redondos", pecas: "no", accesorio: "ninguno" };
  return { piel: PIELES[3], pelo: "chino", peloColor: "#8a5a3b", ojosColor: "#5a3b2e", arriba: "sudadera", arribaColor: "#c39bff", abajo: "pantalon", abajoColor: "#4a5a8a", zapatos: "#ff5c93", calzado: "tenis", ojos: "grandes", pecas: "no", accesorio: "ninguno" };
}

/* ── Colores ── */
const seguro = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || "") ? c.toLowerCase() : d);
const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
/** Más oscuro, un poquito hacia el morado (las sombras se ven más bonitas que sólo grises). */
const osc = (h, k = 0.78) => { const [r, g, b] = rgb(h); return hex([r * k, g * k * 0.97, b * k + (1 - k) * 40]); };
/** La sombra de la piel: más cálida (hacia rosita), nunca grisácea. */
const sombraPiel = (h, t = 0.2) => { const [r, g, b] = rgb(h), w = [176, 92, 96]; return hex([r + (w[0] - r) * t, g + (w[1] - g) * t, b + (w[2] - b) * t]); };
const cla = (h, t = 0.3) => { const [r, g, b] = rgb(h); return hex([r + (255 - r) * t, g + (255 - g) * t, b + (255 - b) * t * 0.9]); };

/* ── La rejilla ── */
const U = 4, Y0 = 2, ANCHO = 25;
/** (Fase 96) ¿Se dibuja fino (cuadritos de 2)? Lo decide monitoSVG mientras arma un monito. */
let FINO = true, PLANO = false;
class Capa {
  /** f = 1: cuadritos de 4 (la rejilla de diseño); f = 2: la rejilla fina (cuadritos de 2). */
  constructor(f = 1) { this.m = new Map(); this.f = f; }
  static k(c, r) { return (r + 20) * 128 + c + 4; }
  pon(c, r, col) { const f = this.f; if (c < 0 || c >= ANCHO * f || r < -6 * f || r > 41 * f + 1) return this; this.m.set(Capa.k(c, r), [c, r, col]); return this; }
  hay(c, r) { return this.m.has(Capa.k(c, r)); }
  de(c, r) { return this.m.get(Capa.k(c, r))?.[2]; }
  quita(c, r) { this.m.delete(Capa.k(c, r)); return this; }
  fila(r, c0, c1, col) { for (let c = c0; c <= c1; c++) this.pon(c, r, col); return this; }
  caja(c0, r0, c1, r1, col) { for (let r = r0; r <= r1; r++) this.fila(r, c0, c1, col); return this; }
  /** Varias filas de una: [[fila, desde, hasta], …]. */
  filas(lista, col) { for (const [r, a, b] of lista) this.fila(r, a, b, col); return this; }
  ovalo(cx, cy, rx, ry, col, si = () => true) { for (let r = Math.floor(cy - ry); r <= Math.ceil(cy + ry); r++) for (let c = Math.floor(cx - rx); c <= Math.ceil(cx + rx); c++) if (((c - cx) / rx) ** 2 + ((r - cy) / ry) ** 2 <= 1.02 && si(c, r)) this.pon(c, r, col); return this; }
  cada(f) { for (const [c, r, col] of [...this.m.values()]) f(c, r, col); }
  /** Sombrea lo que es de `base`: el lado de atrás (izquierda) y abajo más oscuros; arriba a la derecha, luz. */
  sombrea(base, { o = osc(base), l = cla(base, 0.28), luz = true } = {}) {
    const es = (c, r) => this.hay(c, r);   // (sólo en la orilla de la figura, no junto a los dibujitos)
    const cambios = [];
    this.cada((c, r, col) => {
      if (col !== base) return;
      if (!es(c - 1, r) || !es(c, r + 1)) cambios.push([c, r, o]);
      else if (luz && !es(c, r - 1) && es(c + 1, r)) cambios.push([c, r, l]);
    });
    // (Fase 105) Lo de antes se guarda: en fino, el volumen (rampas de color) sustituye a esta sombra de orilla.
    this._antes ||= new Map();
    for (const [c, r, col] of cambios) { const k = Capa.k(c, r); if (!this._antes.has(k)) this._antes.set(k, this.de(c, r)); this.pon(c, r, col); }
    return this;
  }
}
/* ── (Fase 105) VOLUMEN CON COLOR ──
   Cada parte del cuerpo (piel, ropa, zapatos, pelo) se sombrea en la rejilla fina como un volumen redondo con la luz
   de arriba a la derecha: cinco tonos por color (sombra honda, sombra, base, luz y brillo) que no son negro ni gris,
   sino el mismo color corrido de tono —las sombras hacia el morado frío (en la piel, hacia el rosita cálido) y las
   luces hacia el dorado—, con un tramado de 2 × 2 entre tono y tono, oclusión donde una parte tapa a otra (la camisa
   bajo los brazos) y, en el pelo, su banda de brillo. */
const hslDe = (h) => { const [r, g, b] = rgb(h).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let H = 0, Sa = 0; if (mx !== mn) { const d = mx - mn; Sa = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); H = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60; } return [H, Sa, l]; };
const deHsl = (H, Sa, L) => { H = (((H % 360) + 360) % 360) / 360; const q = L < 0.5 ? L * (1 + Sa) : L + Sa - L * Sa, p = 2 * L - q, f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return hex([f(H + 1 / 3), f(H), f(H - 1 / 3)].map((v) => v * 255)); };
const hacia = (h, meta, t) => h + ((((meta - h) % 360) + 540) % 360 - 180) * t;
const RAMPAS = new Map();
function rampaDe(col, tipo) {
  const key = col + tipo;
  if (RAMPAS.has(key)) return RAMPAS.get(key);
  let r = [col, col, col, col, col];
  // (La piel: su sombra rosita de siempre, más honda, y luces cremositas; nada de naranja.)
  if (tipo === "piel" && /^#[0-9a-f]{6}$/i.test(col)) r = [sombraPiel(col, 0.36), sombraPiel(col, 0.19), col, cla(col, 0.14), cla(col, 0.28)];
  else if (/^#[0-9a-f]{6}$/i.test(col)) {
    const [H0, Sa, L] = hslDe(col), piel = tipo === "piel", H = Sa < 0.06 && !piel ? 262 : H0;
    const frio = piel ? 345 : 262, calido = piel ? 32 : 46, k = L > 0.84 ? 1.25 : L < 0.22 ? 0.75 : 1, s0 = Sa < 0.06 && !piel ? 0.06 : Sa;
    const so = (dl, dh, ds) => deHsl(hacia(H, frio, dh), Math.min(1, s0 + ds), Math.max(0.03, L - dl * k));
    const lu = (dl, dh, ds) => deHsl(hacia(H, calido, dh), Math.max(0, Math.min(1, s0 + ds)), Math.min(0.97, L + dl * (L > 0.84 ? 0.4 : 1)));
    r = [so(0.24, 0.2, piel ? 0.1 : 0.05), so(0.12, 0.11, piel ? 0.07 : 0.03), col, lu(0.07, 0.07, -0.02), lu(0.14, 0.13, -0.05)];
  }
  RAMPAS.set(key, r);
  return r;
}
const BAYER = [[0, 2], [3, 1]];
function volumen(L2, { tipo = "tela", ao = null, arriba = 0.14, abajo = 0.18, piel = null } = {}) {
  const n = new Capa(2), hay = (c, r) => L2.hay(c, r);
  for (const [c, r, col] of L2.m.values()) {
    if (col[0] !== "#") { n.pon(c, r, col); continue; }
    let a = c, b = c, t = r, d = r;
    while (hay(a - 1, r)) a--; while (hay(b + 1, r)) b++; while (hay(c, t - 1)) t--; while (hay(c, d + 1)) d++;
    const w = b - a, nx = w ? (2 * (c - a)) / w - 1 : 0, nz = Math.sqrt(Math.max(0, 1 - nx * nx)), v = d > t ? (r - t) / (d - t) : 0.5;
    let I = w <= 1 ? 0.55 : 0.52 + 0.3 * nx + 0.2 * (nz - 0.55);
    I += arriba * (1 - v) * (1 - v) - abajo * v * v;
    // La oclusión: junto a lo que la tapa (un brazo sobre la camisa), más honda.
    if (ao) for (let k = 1; k <= 2; k++) if (ao.hay(c - k, r) || ao.hay(c + k, r)) { I -= k === 1 ? 0.24 : 0.13; break; }
    // El brillo del pelo: una banda cerca de la coronilla, cortada en mechoncitos.
    if (tipo === "pelo" && v > 0.1 && v < 0.2 && nx > -0.4 && (c + (r >> 1)) % 4 !== 0) I += 0.24;
    I += (BAYER[r & 1][c & 1] / 4 - 0.375) * (tipo === "pelo" ? 0.04 : 0.06);
    n.pon(c, r, rampaDe(col, piel?.includes(col) ? "piel" : tipo)[I < 0.17 ? 0 : I < 0.36 ? 1 : I < 0.66 ? 2 : I < 0.86 ? 3 : 4]);
  }
  return n;
}
/* (Fase 105) Retoques de forma en la rejilla fina (x, y = el doble de la de diseño). */
const pinta = (n, c, r, col) => { if (n.hay(c, r)) n.pon(c, r, col); };
/** La mano: la muñeca más delgadita, el pulgar del lado de adentro, los nudillos y los deditos. */
function manos(n, c0, dentro, piel) {
  const x0 = c0 * 2, X = (c) => (dentro > 0 ? x0 + c : x0 + 3 - c), P2 = sombraPiel(piel, 0.3);
  if (!n.hay(x0 + 1, 48) && !n.hay(x0 + 2, 48)) return;
  formaBrazo(n, c0, dentro);
  // La mano: más llenita que la muñeca, redondita abajo, con el pulgar hacia el cuerpo y los deditos.
  for (const r of [48, 49, 50]) for (let c = 0; c <= 3; c++) n.pon(X(c), r, piel);
  n.pon(X(4), 48, piel).pon(X(4), 49, piel).pon(X(4), 50, P2);
  n.pon(X(1), 48, cla(piel, 0.2)).pon(X(2), 48, cla(piel, 0.2));
  n.pon(X(1), 51, piel).pon(X(2), 51, P2).pon(X(3), 51, piel).quita(X(0), 51).pon(X(1), 50, P2);
}
/** La forma del brazo (piel y manga): el hombro redondito y el antebrazo que se adelgaza hacia la muñeca. */
function formaBrazo(n, c0, dentro) {
  const x0 = c0 * 2, X = (c) => (dentro > 0 ? x0 + c : x0 + 3 - c);   // (c: 0 = la orilla de afuera … 3 = la de adentro)
  n.quita(X(0), 30).quita(X(1), 30).quita(X(0), 31);
  for (const r of [44, 45, 46, 47]) n.quita(X(0), r);
}
/** Las piernas: la rodilla (su brillito sin pantalón) y la pantorrilla. */
function rodillas(n, c0, piel) { const x0 = c0 * 2; pinta(n, x0 + 3, 64, cla(piel, 0.26)); pinta(n, x0 + 4, 64, cla(piel, 0.18)); pinta(n, x0 + 2, 66, sombraPiel(piel, 0.22)); }
/** Los pliegues del pantalón: atrás de la rodilla y amontonados en el tobillo. */
function pliegues(n, c0, B) {
  const x0 = c0 * 2, o = osc(B, 0.8), l = cla(B, 0.2);
  for (const [c, r] of [[1, 62], [2, 63], [4, 64], [1, 69], [2, 70], [4, 69], [3, 71]]) if (n.de(x0 + c, r) === B) n.pon(x0 + c, r, o);
  for (const [c, r] of [[2, 62], [3, 63], [2, 69], [3, 70]]) if (n.de(x0 + c, r) === B) n.pon(x0 + c, r, l);
}
/** Los tenis: la puntita redonda, su raya de lado, la suela con su orilla y el talón. */
function tenis(n, c0, Z, calzado) {
  const x0 = c0 * 2;
  if (calzado !== "botas" && calzado !== "flats") { n.quita(x0 + 7, 76); for (let c = x0 + 1; c <= x0 + 4; c++) pinta(n, c, 78, cla(Z, 0.55)); pinta(n, x0 + 5, 77, cla(Z, 0.55)); }
  for (let c = x0; c <= x0 + 7; c++) if (n.hay(c, 81)) n.pon(c, 81, "#cfc6d8");
  pinta(n, x0, 79, osc(Z, 0.7));
}
/** El torso: los pliegues de la cintura y, con escote, las clavículas. */
function pecho(n, A, piel, B = null) {
  const o = osc(A, 0.86);
  // Los hombros siguen hasta el brazo y la cintura se redondea hacia la cadera.
  for (const c of [17, 32]) if (n.hay(c + (c < 24 ? 1 : -1), 31)) n.pon(c, 31, n.de(c + (c < 24 ? 1 : -1), 31));
  for (const r of [42, 43]) { n.quita(16, r); n.quita(33, r); }
  for (const [c, r] of [[18, 44], [19, 45], [20, 46], [31, 44], [30, 45], [29, 46], [24, 47], [25, 46]]) if (n.de(c, r) === A) n.pon(c, r, o);
  for (const [c, r] of [[20, 33], [21, 33], [22, 34], [27, 34], [28, 33], [29, 33]]) if (n.de(c, r) === piel) n.pon(c, r, sombraPiel(piel, 0.28));
  // La entrepierna del pantalón (donde se separan los muslos) y su costura.
  if (B) for (const [c, r] of [[24, 52], [25, 52], [24, 53], [25, 53], [23, 53], [26, 53]]) if (n.de(c, r) === B || n.de(c, r) === osc(B, 0.82)) n.pon(c, r, osc(B, 0.74));
}
/** (Fase 105) Marca una capa para que, en fino, lleve volumen (y sus retoques de forma: `pulir(capaFina)`). */
const vol = (L, op) => { L._vol = op; return L; };
/** El contorno de un grupo de capas: cada orilla, del color de lo que bordea pero mucho más oscuro. */
function contorno(capas, k = 0.42, sin = null) {
  const todo = new Map();
  for (const L of capas) for (const [key, v] of L.m) todo.set(key, v);
  const o = new Capa(capas[0]?.f || 1);
  // (Fase 97) Contorno con luz («selout»): arriba y a la izquierda (de donde viene la luz) un poco más clarito; abajo y
  // a la derecha, más hondo. Así la orilla también tiene volumen, como en el pixel art hecho a mano.
  for (const [, [c, r, col]] of todo) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const k2 = Capa.k(c + dc, r + dr);
    // (Fase 96) `sin`: lo que ya está pintado debajo (el pelo que cae no se marca encima de la nuca).
    if (!todo.has(k2) && !o.m.has(k2) && !(sin && sin.m.has(k2))) o.pon(c + dc, r + dr, osc(col, dr < 0 || dc < 0 ? Math.min(0.62, k + 0.16) : Math.max(0.3, k - 0.06)));
  }
  return o;
}
/** Una capa en SVG: cuadritos juntados por fila y (Fase 96) un solo trazo por color (pocos elementos aunque sea fino:
 *  el teléfono dibuja decenas de trazos en vez de miles de cuadritos), con los bordes nítidos. */
function svgDe(L) {
  const u = U / (L.f || 1), filas = new Map(), porColor = new Map();
  for (const [c, r, col] of L.m.values()) { if (!filas.has(r)) filas.set(r, []); filas.get(r).push([c, col]); }
  for (const [r, l] of filas) {
    l.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < l.length;) {
      let j = i;
      while (j + 1 < l.length && l[j + 1][0] === l[j][0] + 1 && l[j + 1][1] === l[i][1]) j++;
      const col = l[i][1], d = `M${l[i][0] * u} ${Y0 + r * u}h${(j - i + 1) * u}v${u}h-${(j - i + 1) * u}z`;
      porColor.set(col, (porColor.get(col) || "") + d);
      i = j + 1;
    }
  }
  let s = "";
  for (const [col, d] of porColor) s += `<path fill="${col}" d="${d}"/>`;
  return s;
}
/**
 * (Fase 96) A la rejilla fina con Scale2x: cada cuadrito se vuelve 2 × 2 y sus esquinas toman el color de junto cuando
 * la orilla va en diagonal (lo vacío también cuenta como color: así la silueta se redondea sin perder lo pixel).
 */
const FINOS = new WeakMap();
function fino(L) {
  if (!FINO || !L || L.f === 2) return L;
  if (FINOS.has(L)) return FINOS.get(L);
  // (Fase 105) Con volumen: sin la sombra de orilla de antes (la sustituyen las rampas).
  const V = L._vol, L0 = L;
  if (V && L._antes?.size) { const c0 = new Capa(L.f); for (const [k, x] of L.m) c0.m.set(k, L._antes.has(k) ? [x[0], x[1], L._antes.get(k)] : x); L = c0; }
  const n0 = new Capa(2), de = (c, r) => L.de(c, r) ?? null, vistos = new Set();
  for (const [c0, r0] of L.m.values()) for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const c = c0 + dc, r = r0 + dr, k = Capa.k(c, r);
    if (vistos.has(k)) continue;
    vistos.add(k);
    const P = de(c, r), A = de(c, r - 1), B = de(c + 1, r), C2 = de(c - 1, r), D = de(c, r + 1);
    let e1 = P, e2 = P, e3 = P, e4 = P;
    if (C2 === A && C2 !== D && A !== B) e1 = A;
    if (A === B && A !== C2 && B !== D) e2 = B;
    if (D === C2 && D !== B && C2 !== A) e3 = C2;
    if (B === D && B !== A && D !== C2) e4 = D;
    const x = c * 2, y = r * 2;
    if (e1) n0.pon(x, y, e1);
    if (e2) n0.pon(x + 1, y, e2);
    if (e3) n0.pon(x, y + 1, e3);
    if (e4) n0.pon(x + 1, y + 1, e4);
  }
  let n = n0;
  // (`PLANO`: para el monito de bulto, que pone su propia luz: la forma sí, las rampas no.)
  if (V) { V.pulir?.(n); if (!PLANO) n = volumen(n, { ...V, ao: V.ao ? unir(V.ao.map(fino)) : null }); }
  FINOS.set(L0, n);
  return n;
}
/** (Fase 105) Varias capas finas en una (para la oclusión). */
function unir(capas) { const n = new Capa(2); for (const L of capas) if (L) for (const [k, x] of L.m) n.m.set(k, x); return n; }
/** (Fase 96) Los mechones (en la rejilla fina): rayitas más oscuras y destellos en lo que cae (y en la nuca, de la
 *  coronilla para abajo). Sólo por dentro (las orillas se quedan con su sombra). */
function mechones(L2, P, modo = "cae") {
  if (!FINO || L2.f !== 2) return L2;
  const n = new Capa(2), os = osc(P, 0.84), cl = cla(P, 0.22);
  for (const [c, r, col] of L2.m.values()) n.pon(c, r, col);
  for (const [c, r, col] of L2.m.values()) {
    if (col !== P || !(L2.hay(c - 1, r) && L2.hay(c + 1, r) && L2.hay(c, r - 1) && L2.hay(c, r + 1))) continue;
    if (modo === "cae" || (modo === "nuca" && r >= 8)) { if (c % 4 === 1 && r % 9 !== 0) n.pon(c, r, os); else if (c % 4 === 3 && r % 14 < 3) n.pon(c, r, cl); }
  }
  return n;
}
/**
 * (Fase 96) Detallitos de la ropa (en la rejilla fina): pliegues en la cintura y la costura del dobladillo de la
 * playera, los pliegues de la falda, la raya del pantalón y las agujetas de los tenis.
 */
function telaFina(L, col, { pliegues = false, dobladillo = false, falda = null, raya = null, agujetas = null } = {}) {
  if (!FINO) return L;
  const L2 = fino(L), n = new Capa(2), os = osc(col, 0.88), cl = cla(col, 0.32);
  for (const [c, r, x] of L2.m.values()) n.pon(c, r, x);
  for (const [c, r, x] of L2.m.values()) {
    if (x !== col) continue;
    const dentro = L2.de(c - 1, r) === col && L2.de(c + 1, r) === col;
    if (pliegues && dentro && r >= 41 && r <= 47 && (c + r) % 7 === 0) n.pon(c, r, os);
    if (dobladillo && dentro && c % 2 === 0) { const ab = L2.de(c, r + 2); if (ab !== undefined && ab !== col && L2.de(c, r + 1) === col) n.pon(c, r, cl); }
    if (falda && dentro && r >= falda[0] && r <= falda[1] && c % 4 === 0) n.pon(c, r, os);
    if (raya != null && c === raya && r >= 55 && r <= 70) n.pon(c, r, cl);
  }
  if (agujetas != null) for (const [dc, rr] of [[1, 74], [3, 74], [2, 75]]) if (L2.hay(agujetas + dc, rr)) n.pon(agujetas + dc, rr, "#ffffff");
  return n;
}
/** (Fase 96) Lo que se pinta: fino (si toca) y en SVG; y el contorno de varias capas, también fino. */
const S = (L) => svgDe(fino(L));
const Bd = (capas, sin = null) => svgDe(contorno(capas.map(fino), 0.42, sin && fino(sin)));
const SP = (L, P, modo) => svgDe(mechones(fino(L), P, modo));

/** (Fase 58) Una pierna en dos partes (muslo y canilla) para doblarla de verdad al sentarse. */
function piernaSVG(clase, capas, corte = 31) {
  capas = capas.map(fino);
  const borde = contorno(capas), parte = (L, f) => { const n = new Capa(L.f), l2 = (corte + 1) * L.f - 1; for (const [c, r, col] of L.m.values()) if (f(r, l2)) n.pon(c, r, col); return n; };
  const arriba = (r, l) => r <= l, abajo = (r, l) => r > l;
  return `<g class="${clase}"><g class="ca-muslo">${svgDe(parte(borde, arriba))}${capas.map((L) => svgDe(parte(L, arriba))).join("")}</g><g class="ca-canilla">${svgDe(parte(borde, abajo))}${capas.map((L) => svgDe(parte(L, abajo))).join("")}</g></g>`;
}
/** (Fase 69) El bracito en dos: el brazo y el antebrazo (con la mano y lo que carga), para que se doble el codo. */
function brazoSVG(clase, capas, extra = "", { attrs = "", antes = "", corte = 20 } = {}) {
  capas = capas.map(fino);
  const borde = contorno(capas), parte = (L, f) => { const n = new Capa(L.f), l2 = (corte + 1) * L.f - 1; for (const [c, r, col] of L.m.values()) if (f(r, l2)) n.pon(c, r, col); return n; };
  const arriba = (r, l) => r <= l, abajo = (r, l) => r > l;
  return `<g class="${clase}"${attrs}>${antes}<g class="ca-brazo-a">${svgDe(parte(borde, arriba))}${capas.map((L) => svgDe(parte(L, arriba))).join("")}</g><g class="ca-antebrazo">${svgDe(parte(borde, abajo))}${capas.map((L) => svgDe(parte(L, abajo))).join("")}${extra}</g></g>`;
}
const grupo = (clase, capas, extra = "", { borde = true, attrs = "", antes = "" } = {}) => `<g${clase ? ` class="${clase}"` : ""}${attrs}>${antes}${borde ? Bd(capas) : ""}${capas.map(S).join("")}${extra}</g>`;

/* ── La cara (filas 3–13) ── */
const CARA = [[3, 9, 15], [4, 8, 16], [5, 7, 17], [6, 7, 17], [7, 7, 17], [8, 7, 17], [9, 7, 17], [10, 7, 17], [11, 8, 17], [12, 9, 16], [13, 10, 15]];

/* ── El pelo: la tapa de arriba (todos menos rapado/afro) y, por peinado, el fleco y lo de atrás ── */
function pelo(estilo, P) {
  const frente = new Capa(), atras = new Capa();
  const tapa = () => frente.filas([[0, 9, 14], [1, 7, 16], [2, 6, 17], [3, 5, 18], [4, 5, 18], [5, 5, 9], [6, 5, 9], [7, 6, 9], [8, 6, 8], [9, 6, 8], [10, 7, 8]], P);
  const fleco = (tipo = "normal") => {
    if (tipo === "recto") return frente.filas([[5, 10, 18], [6, 10, 17]], P);
    if (tipo === "picos") { frente.filas([[5, 10, 18]], P); for (const c of [10, 11, 13, 14, 16, 17]) frente.pon(c, 6, P); for (const c of [11, 14, 17]) frente.pon(c, 7, P); return frente; }
    if (tipo === "lado") { frente.filas([[5, 10, 18], [6, 10, 14], [7, 10, 12]], P); frente.pon(10, 8, P); return frente; }
    frente.filas([[5, 10, 18]], P); for (const c of [10, 11, 12, 15, 16]) frente.pon(c, 6, P); frente.pon(10, 7, P); frente.pon(15, 7, P);
    return frente;
  };
  const largo = (hasta, ancho = 4, onda = false) => {
    for (let r = 5; r <= hasta; r++) { const a = onda && r % 4 < 2 ? ancho - 1 : ancho; atras.fila(r, a, 10, P); }
    atras.fila(hasta + 1, ancho + 1, 9, P).fila(hasta + 2, ancho + 2, 8, P);
    atras.caja(13, 11, 16, 16, P);   // lo que cae detrás del hombro de enfrente
  };
  switch (estilo) {
    case "lacio": tapa(); fleco("recto"); largo(24, 4); atras.fila(26, 5, 10, P); break;
    case "ondulado": tapa(); fleco("lado"); largo(22, 4, true); break;
    case "trenza": tapa(); fleco("normal");
      for (let r = 9; r <= 23; r++) atras.fila(r, (r % 2) + 4, (r % 2) + 6, P);
      atras.pon(5, 24, "#ff86b0").pon(6, 24, "#ff86b0").pon(5, 25, P).pon(6, 26, P); break;
    case "coletas": tapa(); fleco("normal");
      atras.ovalo(4, 8, 2.2, 3.4, P).caja(3, 10, 5, 16, P).fila(17, 4, 4, P);
      atras.ovalo(18, 3, 2.2, 2.8, P).caja(18, 5, 20, 12, P).fila(13, 19, 19, P);
      atras.pon(5, 5, "#ff86b0").pon(17, 1, "#ff86b0"); break;
    case "chongo": tapa(); fleco("normal"); atras.ovalo(8, -2, 3, 2.4, P); frente.fila(0, 7, 9, "#ff86b0"); break;
    case "cola": tapa(); fleco("picos");
      atras.ovalo(5, 0, 2.5, 2, P).caja(2, 1, 5, 6, P).caja(1, 6, 4, 13, P).caja(2, 14, 3, 17, P).pon(2, 18, P);
      frente.pon(6, 1, "#c2336b").pon(6, 2, "#c2336b"); break;
    case "bob": tapa(); fleco("recto"); frente.caja(5, 5, 9, 13, P).fila(14, 6, 9, P).caja(16, 7, 18, 12, P); break;
    case "afro": frente.ovalo(12, 3, 9.4, 7, P, (c, r) => !(c >= 10 && c <= 18 && r >= 6)); fleco("normal"); break;
    case "corto": tapa(); fleco("normal"); break;
    case "picos": tapa(); frente.filas([[-1, 8, 9], [-2, 8, 8], [-1, 12, 13], [-2, 13, 13], [-1, 16, 16], [0, 15, 17], [2, 18, 18], [3, 19, 19]], P); fleco("picos"); frente.pon(4, 4, P).pon(4, 6, P); break;
    case "copete": tapa(); frente.filas([[-1, 11, 17], [-2, 13, 17], [-3, 15, 16], [0, 15, 18]], P); fleco("lado"); break;
    case "chino": {
      for (const [x, y] of [[8, 1], [11, 0], [14, 0], [17, 2], [6, 3], [5, 6], [6, 9], [18, 4], [10, 2], [13, 2]]) frente.ovalo(x, y, 2.2, 2.2, P, (c, r) => !(c >= 10 && r >= 6));
      for (const c of [10, 12, 14, 16]) frente.pon(c, 6, P);
      break;
    }
    case "rapado": frente.filas([[1, 8, 15], [2, 7, 16], [3, 6, 17], [4, 6, 17], [5, 6, 9], [6, 6, 9], [7, 6, 8], [8, 6, 8]], cla(P, 0.12)); break;
    default: tapa(); fleco("lado"); largo(21, 4);   // largo
  }
  // Sombra, luz y un brillito en la tapa.
  const base = estilo === "rapado" ? cla(P, 0.12) : P;
  frente.sombrea(base); atras.sombrea(base, { luz: false });
  if (estilo !== "rapado") for (const [c, r] of [[11, 2], [12, 1], [13, 1], [14, 1], [15, 2]]) if (frente.de(c, r)) frente.pon(c, r, cla(P, 0.32));
  // Mechones: rayitas más oscuras en lo largo de atrás.
  atras.cada((c, r, col) => { if (col === P && c % 3 === 1 && r > 8) atras.pon(c, r, osc(P, 0.86)); });
  return { frente, atras };
}

/** (Fase 96) Sin lo rosita (ligas y moños): para el chongo de frente, que lleva su liga al centro. */
function sinRosa(L) { const n = new Capa(L.f); for (const [c, r, col] of L.m.values()) if (col !== "#ff86b0" && col !== "#c2336b") n.pon(c, r, col); return n; }
/** (Fase 96) El pelo DE FRENTE: lo de enfrente reflejado (es parejo) y lo de atrás según el peinado; lo que de lado
 *  cuelga atrás (la trenza, la cola) de frente no se ve, y el chongo es uno solo, arriba al centro. */
function peloFrente(estilo, P, pf) {
  let frente = espejo(pf.frente, true), atras = espejo(pf.atras, false);
  if (estilo === "trenza") atras = new Capa();
  else if (estilo === "cola") { atras = new Capa(); frente.filas([[-1, 11, 13], [-2, 12, 13]], P); frente.sombrea(P); }
  else if (estilo === "chongo") {
    atras = new Capa();
    frente = espejo(sinRosa(pf.frente), true);
    frente.ovalo(12, -1.8, 2.6, 2.1, P); frente.sombrea(P);
    frente.fila(0, 10, 14, "#ff86b0").pon(12, -1, cla(P, 0.32)).pon(11, -2, cla(P, 0.32));
  }
  return { frente, atras };
}
/** (Fase 96) El pelo DE ESPALDAS: la nuca con el volumen del peinado y lo que cae sobre la espalda (entre los hombros).
 *  Coincide con el de lado: la cola y la trenza al centro, las coletas a los dos lados, el chongo arriba. */
function peloEspalda(estilo, P, piel) {
  const nuca = new Capa(), cae = new Capa(), PI = sombraPiel(piel, 0.1), ROSA = "#ff86b0";
  const base = estilo === "rapado" ? cla(P, 0.12) : P;
  // La cabeza de pelo corto: redondita, con su nuca de piel abajo (y la puntita del corte).
  const corta = (col = P) => {
    nuca.filas([[0, 9, 15], [1, 7, 17], [2, 6, 18], [3, 6, 18], [4, 6, 18], [5, 6, 18], [6, 6, 18], [7, 7, 17], [8, 7, 17], [9, 7, 17], [10, 7, 17], [11, 8, 16]], col);
    nuca.fila(12, 9, 15, PI).fila(13, 10, 14, PI).fila(12, 11, 13, col);
  };
  // El pelo largo: alrededor de la cabeza (más ancho que ella, sobre los hombros) y luego por la espalda.
  const cortina = (hasta, onda = false) => {
    nuca.filas([[0, 9, 15], [1, 7, 17], [2, 6, 18], [3, 5, 19], [4, 5, 19]], P);
    for (let r = 5; r <= 14; r++) { const o = onda && r % 4 >= 2 ? 1 : 0; nuca.fila(r, 5 + o, 19 - o, P); }
    for (let r = 15; r <= hasta; r++) { const o = onda && r % 4 >= 2 ? 1 : 0; cae.fila(r, 8 - o, 16 + o, P); }
  };
  switch (estilo) {
    case "lacio": cortina(25); cae.fila(26, 8, 16, P); break;
    case "ondulado": cortina(21, true); cae.fila(22, 9, 15, P); for (const c of [10, 11, 13, 14]) cae.pon(c, 23, P); break;
    case "bob": nuca.filas([[0, 9, 15], [1, 7, 17], [2, 6, 18], [3, 5, 19], [4, 5, 19]], P); for (let r = 5; r <= 13; r++) nuca.fila(r, 5, 19, P); nuca.fila(14, 6, 18, P); break;
    case "afro": nuca.ovalo(12, 3, 9.4, 7, P).filas([[10, 7, 17], [11, 8, 16]], P); nuca.fila(12, 9, 15, PI).fila(13, 10, 14, PI); break;
    case "trenza": corta(); cae.fila(11, 11, 13, P);
      for (let r = 12; r <= 24; r++) { if (r % 2) cae.pon(11, r, osc(P, 0.84)).pon(12, r, P).pon(13, r, P); else cae.pon(11, r, P).pon(12, r, P).pon(13, r, osc(P, 0.84)); }
      cae.fila(25, 11, 13, ROSA).fila(26, 11, 13, P).pon(12, 27, P); break;
    case "coletas": corta();
      for (const sx of [1, -1]) { const X = (c) => (sx > 0 ? c : 24 - c); const L = new Capa().ovalo(4, 8, 2.2, 3.4, P).caja(3, 10, 5, 16, P).fila(17, 4, 4, P); for (const [c, r, col] of L.m.values()) cae.pon(X(c), r, col); cae.pon(X(6), 5, ROSA).pon(X(6), 6, ROSA); }
      break;
    case "chongo": corta(); nuca.ovalo(12, -1.6, 3, 2.3, P).fila(0, 10, 14, ROSA); break;
    case "cola": corta(); nuca.fila(1, 11, 13, "#c2336b");
      // La cola baja desde la coronilla por en medio (con su orilla marcada sobre la cabeza) y se adelgaza.
      for (let r = 2; r <= 11; r++) cae.pon(11, r, osc(P, 0.8)).pon(12, r, P).pon(13, r, osc(P, 0.8));
      for (let r = 12; r <= 14; r++) cae.fila(r, 11, 13, P);
      cae.fila(15, 12, 13, P).fila(16, 12, 13, P).pon(12, 17, P); break;
    case "picos": corta(); nuca.filas([[-1, 8, 9], [-2, 8, 8], [-1, 11, 13], [-2, 12, 12], [-1, 15, 16], [-2, 16, 16], [2, 5, 5], [3, 4, 5], [2, 19, 19], [3, 19, 20]], P); break;
    case "copete": corta(); nuca.filas([[-1, 10, 14], [-2, 11, 13]], P); break;
    case "chino": corta(); for (const [x, y] of [[7, 2], [10, 0], [14, 0], [17, 2], [6, 5], [18, 5], [6, 8], [18, 8], [12, -1]]) nuca.ovalo(x, y, 2.2, 2.2, P, (c, r) => r <= 11); break;
    case "rapado": corta(base); break;
    case "corto": corta(); break;
    default: cortina(21); cae.fila(22, 9, 15, P); for (const c of [10, 12, 14]) cae.pon(c, 23, P);   // largo
  }
  nuca.sombrea(base); cae.sombrea(P, { luz: false });
  if (estilo !== "rapado") for (const [c, r] of [[10, 1], [11, 1], [12, 1], [13, 1], [14, 1], [9, 2], [15, 2]]) if (nuca.de(c, r) === P) nuca.pon(c, r, cla(P, 0.3));
  if (estilo === "chino") nuca.cada((c, r, col) => { if (col === P && (c + r * 2) % 4 === 0) nuca.pon(c, r, osc(P, 0.86)); });
  return { nuca, cae };
}

/* ── Los ojitos (con color) y las caritas ── */
const NEGRO = "#2a1d2b", BLANCO = "#ffffff", BOCA = "#b8325f";
function ojitos(estilo, I) {
  const n = new Capa();
  if (estilo === "grandes") n.caja(13, 8, 14, 8, NEGRO).caja(13, 9, 14, 9, I).pon(13, 10, BLANCO).pon(14, 10, osc(I, 0.7)).pon(16, 8, NEGRO).pon(16, 9, I).pon(16, 10, osc(I, 0.7));
  else if (estilo === "puntitos") n.pon(14, 8, NEGRO).pon(14, 9, NEGRO).pon(16, 8, NEGRO).pon(16, 9, NEGRO);
  else {
    n.fila(8, 13, 14, NEGRO).pon(13, 9, BLANCO).pon(14, 9, I).pon(13, 10, osc(I, 0.75)).pon(14, 10, I).pon(16, 8, NEGRO).pon(16, 9, I).pon(16, 10, osc(I, 0.75));
    if (estilo === "pestanas") n.pon(15, 7, NEGRO).pon(12, 8, NEGRO).pon(17, 7, NEGRO);
  }
  return n;
}
const C = (lista, col, f = 1) => { const L = new Capa(f); for (const [c, r] of lista) L.pon(c, r, col); return L; };
/**
 * (Fase 96) Un ojito en la rejilla fina: el párpado oscuro, el iris (más hondo arriba y con luz abajo), la pupila y dos
 * brillitos (el grande arriba y uno chiquito abajo). `ancho` 4 (de frente, o el de cerca de lado) o 2 (el de lejos).
 */
function ojoFino(n, x, y, I, ancho, estilo) {
  const os = osc(I, 0.66), K = osc(I, 0.36), cl = cla(I, 0.42), mini = cla(I, 0.82);
  if (estilo === "puntitos") { const x0 = x + (ancho > 2 ? 1 : 0); n.caja(x0, y + 1, x0 + 1, y + 4, NEGRO).pon(x0, y + 1, "#6a5470"); return n; }
  const alto = estilo === "grandes" ? 8 : 6, y0 = y + 6 - alto, x1 = x + ancho - 1, yb = y0 + alto - 1;
  n.fila(y0, x, x1, NEGRO);
  for (let r = y0 + 1; r <= yb; r++) n.fila(r, x, x1, I);
  n.fila(y0 + 1, x, x1, os);
  if (ancho >= 4) { n.caja(x + 1, y0 + 2, x + 2, yb - 2, K); n.quita(x, yb).quita(x1, yb).fila(yb, x + 1, x + 2, cl); n.pon(x, y0 + 1, BLANCO).pon(x + 1, y0 + 1, BLANCO).pon(x, y0 + 2, BLANCO).pon(x1, yb - 1, mini); }
  else { n.caja(x + 1, y0 + 2, x + 1, yb - 2, K); n.quita(x1, yb).pon(x, yb, cl); n.pon(x, y0 + 1, BLANCO).pon(x1, yb - 1, mini); }
  return n;
}
/** (Fase 96) Los ojitos finos, de frente y de lado (con sus pestañitas si las lleva). */
function ojosFinosF(estilo, I) {
  const n = new Capa(2);
  ojoFino(n, 18, 16, I, 4, estilo); ojoFino(n, 28, 16, I, 4, estilo);
  if (estilo === "pestanas") n.pon(17, 16, NEGRO).pon(16, 15, NEGRO).pon(32, 16, NEGRO).pon(33, 15, NEGRO);
  return n;
}
function ojosFinosL(estilo, I) {
  const n = new Capa(2);
  ojoFino(n, 26, 16, I, 4, estilo); ojoFino(n, 32, 16, I, 2, estilo);
  if (estilo === "pestanas") n.pon(25, 16, NEGRO).pon(24, 15, NEGRO).pon(34, 16, NEGRO).pon(35, 15, NEGRO);
  return n;
}
function caritas(r, P, I, piel) {
  const ceja = osc(P, 0.8);
  const g = (cls, ...capas) => `<g class="${cls}">${capas.map(S).join("")}</g>`;
  // (Fase 96) Fino: cejas delgaditas, los ojitos con pupila y brillitos y una boquita sonriente.
  const F = FINO;
  return [
    g("ca-cejas", F ? C([[26, 14], [27, 13], [28, 13], [29, 13], [32, 13], [33, 13]], ceja, 2) : C([[13, 7], [14, 7], [16, 7]], ceja)),
    g("ca-cejas-e", C([[13, 6], [14, 7], [16, 7], [17, 6]], ceja)),
    g("ca-ojos ojo-n", F ? ojosFinosL(r.ojos, I) : ojitos(r.ojos, I)),
    g("ojo-f", C([[13, 9], [14, 8], [15, 9], [16, 8], [17, 9]], NEGRO)),
    g("ojo-z", C([[13, 9], [14, 9], [16, 9]], NEGRO)),
    g("ojo-c", C([[12, 8], [14, 8], [12, 9], [13, 9], [14, 9], [13, 10], [16, 8], [16, 9]], "#ff4d8d"), C([[12, 8]], "#ffc2d6")),
    g("ojo-g", C([[13, 9], [14, 9]], NEGRO), C([[16, 8]], NEGRO), C([[16, 9]], I)),
    g("ojo-s", C([[13, 8], [14, 8], [13, 9], [13, 10], [14, 10], [16, 8], [16, 10]], BLANCO), C([[14, 9], [16, 9]], NEGRO)),
    F ? g("bo-n", C([[30, 24], [33, 24], [31, 25], [32, 25]], BOCA, 2), C([[28, 22], [29, 23]], sombraPiel(piel, 0.26), 2)) : g("bo-n", C([[15, 12], [16, 12]], BOCA), C([[14, 11]], sombraPiel(piel, 0.3))),
    g("bo-a", C([[15, 12], [16, 12]], "#7d1f42"), C([[15, 13]], "#ff6f9c")),
    g("bo-o", C([[15, 12], [15, 13]], "#7d1f42")),
    g("bo-t", C([[14, 13], [15, 12], [16, 12]], BOCA)),
    g("bo-b", C([[15, 12]], BOCA), C([[16, 12], [17, 11], [17, 12]], "#ff5c93")),
  ].join("");
}

/* ── (Fase 60) La carita DE FRENTE: los dos ojitos iguales, la boquita en medio y sus chapitas ── */
const CARA_F = [[3, 9, 15], [4, 8, 16], [5, 7, 17], [6, 7, 17], [7, 7, 17], [8, 7, 17], [9, 7, 17], [10, 7, 17], [11, 8, 16], [12, 9, 15], [13, 10, 14]];
function ojitosF(estilo, I) {
  const n = new Capa();
  for (const c0 of [9, 14]) {
    if (estilo === "grandes") n.pon(c0, 7, NEGRO).pon(c0 + 1, 7, NEGRO).caja(c0, 8, c0 + 1, 9, I).pon(c0, 8, NEGRO).pon(c0 + 1, 8, NEGRO).pon(c0, 9, BLANCO).pon(c0, 10, osc(I, 0.7)).pon(c0 + 1, 10, I);
    else if (estilo === "puntitos") n.pon(c0 + (c0 < 12 ? 1 : 0), 8, NEGRO).pon(c0 + (c0 < 12 ? 1 : 0), 9, NEGRO);
    else {
      // Arriba el párpado oscuro, en medio el brillito y el color, abajo el color más hondo.
      n.fila(8, c0, c0 + 1, NEGRO).pon(c0, 9, BLANCO).pon(c0 + 1, 9, I).pon(c0, 10, osc(I, 0.72)).pon(c0 + 1, 10, I);
      if (estilo === "pestanas") n.pon(c0 < 12 ? c0 - 1 : c0 + 2, 8, NEGRO).pon(c0 < 12 ? c0 - 1 : c0 + 2, 7, NEGRO);
    }
  }
  return n;
}
function caritasF(r, P, I, piel) {
  const ceja = osc(P, 0.8);
  const g = (cls, ...capas) => `<g class="${cls}">${capas.map(S).join("")}</g>`;
  const F = FINO;
  return [
    g("ca-cejas", F ? C([[18, 14], [19, 13], [20, 13], [21, 13], [28, 13], [29, 13], [30, 13], [31, 14]], ceja, 2) : C([[9, 7], [10, 6], [14, 6], [15, 7]], ceja)),
    g("ca-cejas-e", C([[9, 6], [10, 7], [14, 7], [15, 6]], ceja)),
    g("ca-ojos ojo-n", F ? ojosFinosF(r.ojos, I) : ojitosF(r.ojos, I)),
    g("ojo-f", C([[8, 9], [9, 8], [10, 8], [11, 9], [13, 9], [14, 8], [15, 8], [16, 9]], NEGRO)),
    g("ojo-z", C([[9, 9], [10, 9], [14, 9], [15, 9]], NEGRO), C([[9, 10], [15, 10]], sombraPiel(piel, 0.3))),
    g("ojo-c", C([[8, 8], [10, 8], [8, 9], [9, 9], [10, 9], [9, 10], [14, 8], [16, 8], [14, 9], [15, 9], [16, 9], [15, 10]], "#ff4d8d"), C([[8, 8], [14, 8]], "#ffc2d6")),
    g("ojo-g", C([[9, 9], [10, 9]], NEGRO), C([[14, 8], [15, 8]], NEGRO), C([[14, 9]], BLANCO), C([[15, 9]], I)),
    g("ojo-s", C([[9, 8], [10, 8], [9, 10], [10, 10], [8, 9], [14, 8], [15, 8], [14, 10], [15, 10], [16, 9]], BLANCO), C([[10, 9], [14, 9]], NEGRO)),
    F ? g("bo-n", C([[22, 24], [27, 24], [23, 25], [24, 25], [25, 25], [26, 25]], BOCA, 2), C([[24, 26], [25, 26]], "#ff8fae", 2)) : g("bo-n", C([[11, 12], [13, 12]], BOCA), C([[12, 13]], BOCA)),
    g("bo-a", C([[11, 12], [12, 12], [13, 12]], "#7d1f42"), C([[12, 13]], "#ff6f9c")),
    g("bo-o", C([[12, 12], [12, 13]], "#7d1f42")),
    g("bo-t", C([[11, 13], [12, 12], [13, 13]], BOCA)),
    g("bo-b", C([[12, 12]], BOCA), C([[13, 12], [12, 13]], "#ff5c93")),
  ].join("");
}
/** Las cosas de la cabeza, de frente: casi todas son la mitad de tres cuartos reflejada; unas van aparte. */
function accesorioF(k, P) {
  const a = new Capa(), ROSA = "#9b6be0", ORO = "#ffd84d";
  if (k === "lentes") { for (const c0 of [8, 13]) a.fila(7, c0, c0 + 3, NEGRO).fila(11, c0, c0 + 3, NEGRO).caja(c0, 8, c0, 10, NEGRO).caja(c0 + 3, 8, c0 + 3, 10, NEGRO); a.pon(12, 8, NEGRO).pon(7, 8, NEGRO).pon(17, 8, NEGRO); return a; }
  if (k === "aretes") return a.pon(6, 11, ORO).pon(18, 11, ORO);
  if (k === "audifonos") return a.filas([[-1, 9, 15], [0, 7, 8], [0, 16, 17], [1, 6, 6], [1, 18, 18]], ROSA).caja(5, 7, 7, 11, "#c39bff").caja(17, 7, 19, 11, "#c39bff").pon(7, 8, cla("#c39bff", 0.4)).pon(17, 8, cla("#c39bff", 0.4));
  return espejo(accesorio(k, P), !["mono", "orejitas"].includes(k));
}
/** (Fase 96) Los lentes en la rejilla fina: el armazón delgadito (no tapa los ojitos), el puente, las patitas y un
 *  brillito en cada mica. De frente, o de tres cuartos (la mica de lejos, angostita). */
function lentesFinos(deFrente) {
  const a = new Capa(2), M = "#3a2a40", BR = "rgba(255,255,255,.6)";
  const mica = (x0, x1) => { a.fila(14, x0, x1, M).fila(22, x0, x1, M); for (let y = 15; y <= 21; y++) a.pon(x0, y, M).pon(x1, y, M); };
  if (deFrente) { mica(16, 23); mica(26, 33); a.pon(24, 16, M).pon(25, 16, M).pon(15, 16, M).pon(14, 16, M).pon(34, 16, M).pon(35, 16, M); a.pon(21, 15, BR).pon(22, 16, BR).pon(31, 15, BR).pon(32, 16, BR); }
  else { mica(24, 31); mica(32, 35); for (let x = 18; x <= 23; x++) a.pon(x, 16, M); a.pon(29, 15, BR).pon(30, 16, BR).pon(34, 15, BR); }
  return a;
}
/** Refleja la mitad de una capa (la derecha o la izquierda) para que quede igualita de los dos lados. */
function espejo(L, der = true) {
  const n = new Capa();
  for (const [c, rr, col] of L.m.values()) if (der ? c >= 12 : c <= 12) n.pon(c, rr, col).pon(24 - c, rr, col);
  return n;
}

/* ── Accesorios (en la cabeza; la bufanda va en el cuello) ── */
function accesorio(k, P) {
  const a = new Capa(), ROSA = "#ff5c93", ROSA2 = "#ff9cbf", ORO = "#ffd84d";
  switch (k) {
    case "mono": a.filas([[0, 5, 5], [1, 5, 6], [2, 5, 5]], ROSA).filas([[0, 9, 9], [1, 8, 9], [2, 9, 9]], ROSA).pon(7, 1, ROSA2); break;
    case "diadema": a.fila(3, 7, 9, ROSA).fila(2, 10, 15, ROSA).pon(16, 3, ROSA).pon(13, 1, ROSA2).pon(14, 1, ROSA2).pon(13, 0, ROSA2); break;
    case "flores": for (const [c, r, col] of [[7, 2, ROSA2], [9, 1, ORO], [11, 0, "#c39bff"], [13, 0, "#86d6f2"], [15, 1, ROSA2], [17, 3, ORO]]) a.pon(c, r, col); break;
    case "pasador": a.pon(16, 4, ORO).pon(17, 4, ORO).pon(16, 3, cla(ORO, 0.5)); break;
    case "orejitas": a.filas([[-3, 6, 6], [-2, 6, 7], [-1, 6, 8], [0, 6, 9]], P).filas([[-3, 16, 16], [-2, 15, 16], [-1, 14, 16], [0, 13, 16]], P).pon(7, -1, ROSA2).pon(15, -1, ROSA2); break;
    case "gorra": a.filas([[-1, 9, 14], [0, 7, 16], [1, 6, 17], [2, 5, 18], [3, 5, 19]], ROSA).fila(4, 15, 21, osc(ROSA, 0.8)).pon(12, -2, BLANCO); break;
    case "gorro": a.filas([[-1, 9, 14], [0, 7, 16], [1, 6, 17], [2, 5, 18]], ROSA2).filas([[3, 5, 18], [4, 5, 18]], ROSA).ovalo(12, -2.6, 1.6, 1.4, BLANCO); for (const c of [7, 10, 13, 16]) a.pon(c, 1, osc(ROSA2, 0.86)); break;
    case "lentes": a.fila(7, 12, 15, NEGRO).fila(10, 12, 15, NEGRO).pon(12, 8, NEGRO).pon(12, 9, NEGRO).pon(15, 8, NEGRO).pon(15, 9, NEGRO).fila(7, 16, 17, NEGRO).fila(10, 16, 17, NEGRO).pon(17, 8, NEGRO).pon(17, 9, NEGRO).fila(8, 9, 11, NEGRO); break;
    case "corona": a.fila(0, 9, 15, ORO).filas([[-1, 9, 9], [-1, 12, 12], [-1, 15, 15], [-2, 9, 9], [-2, 12, 12], [-2, 15, 15]], ORO).pon(12, 0, "#ff4d8d").pon(10, 0, cla(ORO, 0.5)); break;
    case "audifonos": a.filas([[-1, 9, 14], [0, 7, 8], [0, 15, 16], [1, 6, 6], [1, 17, 17]], "#9b6be0").caja(7, 7, 9, 11, "#c39bff").pon(9, 8, cla("#c39bff", 0.4)); break;
    case "aretes": a.pon(9, 11, ORO); break;
  }
  return a;
}

/** El monito en SVG (100 × 170; los pies en y = 166). (Fase 96) `{ fino: false }`: en la rejilla de siempre (el 3D). */
export function monitoSVG(r0, op = {}) {
  const antes = FINO, antesP = PLANO;
  FINO = op.fino !== false; PLANO = !!op.plano;
  try { return armarMonito(r0); } finally { FINO = antes; PLANO = antesP; }
}
function armarMonito(r0) {
  const r = { ...ropaDe(""), ...r0 };
  const piel = seguro(r.piel, PIELES[2]), P = seguro(r.peloColor, "#5a3b2e"), I = seguro(r.ojosColor, "#5a3b2e");
  const A = seguro(r.arribaColor, "#ff8fb8"), B = seguro(r.abajoColor, "#7aa7ff"), Z = seguro(r.zapatos, "#3a2a35");
  const piel2 = sombraPiel(piel);
  const vestido = r.arriba === "vestido", overol = r.arriba === "overol";
  const abajo = vestido ? "" : overol ? "pantalon" : r.abajo;
  const tela = ["pantalon", "jeans", "deportivo"].includes(abajo);

  /* Piernas (con su zapato): cada una en su grupo para que se muevan al caminar. */
  const pierna = (c0) => {
    const L = new Capa(), ropa = new Capa(), zap = new Capa();
    L.caja(c0, 27, c0 + 2, 36, piel);
    if (tela) ropa.caja(c0, 27, c0 + 2, r.calzado === "botas" ? 33 : 36, B);
    if (abajo === "short") ropa.caja(c0, 27, c0 + 2, 29, B);
    if (abajo === "jeans") for (let rr = 28; rr <= 35; rr += 2) ropa.pon(c0 + 2, rr, cla(B, 0.35));
    if (abajo === "jeans" && r.calzado !== "botas") ropa.fila(36, c0, c0 + 2, cla(B, 0.25));
    if (abajo === "deportivo") for (let rr = 27; rr <= 35; rr++) ropa.pon(c0 + 2, rr, rr % 2 ? "#ffffff" : cla(B, 0.7));
    if (r.calzado === "botas") { zap.caja(c0, 33, c0 + 2, 39, Z).pon(c0 + 3, 38, Z).pon(c0 + 3, 39, Z).fila(33, c0, c0 + 2, cla(Z, 0.3)).fila(40, c0, c0 + 3, osc(Z, 0.6)); }
    else if (r.calzado === "flats") { zap.fila(38, c0, c0 + 3, Z).fila(39, c0, c0 + 3, Z).fila(40, c0, c0 + 3, osc(Z, 0.7)).pon(c0 + 2, 38, cla(Z, 0.45)); }
    else { zap.fila(37, c0, c0 + 2, Z).fila(38, c0, c0 + 3, Z).fila(39, c0, c0 + 3, Z).fila(40, c0, c0 + 3, "#f4f1f6").pon(c0 + 2, 37, BLANCO).pon(c0 + 3, 39, cla(Z, 0.3)); }
    L.sombrea(piel, { o: piel2, luz: false }); ropa.sombrea(B, { luz: false }); zap.sombrea(Z);
    // (Fase 105) Con volumen y su forma: rodilla, pliegues del pantalón y los tenis con suela.
    vol(L, { tipo: "piel", pulir: (n) => rodillas(n, c0, piel) }); vol(ropa, { tipo: "tela", pulir: (n) => pliegues(n, c0, B) }); vol(zap, { tipo: "zapato", arriba: 0.2, pulir: (n) => tenis(n, c0, Z, r.calzado) });
    // (Fase 96) La raya del pantalón y las agujetas de los tenis (en fino).
    return [L, telaFina(ropa, B, { raya: tela0 ? c0 * 2 + 3 : null }), telaFina(zap, Z, { agujetas: r.calzado === "tenis" || !r.calzado ? c0 * 2 : null })];
  };
  const tela0 = ["pantalon", "deportivo"].includes(abajo);
  const pi = pierna(9), pd = pierna(13);

  /* (Fase 59) Sentado de frente, como en Toca: el regazo (los muslos hacia ti), las rodillas, las canillas que
     cuelgan y los zapatos de frente. Se dibuja aparte y sólo se ve al sentarse (ya no se doblan ni se achican las patas). */
  const faldita = abajo === "falda" || vestido, K = vestido ? A : B;
  const canillaSentada = (c0, lado) => {
    const L = new Capa(), ropa = new Capa(), zap = new Capa(), t0 = lado < 0 ? c0 - 1 : c0, t1 = t0 + 3;
    L.caja(c0, 31, c0 + 2, 35, piel);
    if (tela) ropa.caja(c0, 31, c0 + 2, r.calzado === "botas" ? 32 : 35, B);
    if (abajo === "deportivo") for (let rr = 31; rr <= 35; rr++) ropa.pon(lado < 0 ? c0 : c0 + 2, rr, rr % 2 ? "#ffffff" : cla(B, 0.7));
    if (r.calzado === "botas") zap.caja(c0, 33, c0 + 2, 37, Z).fila(33, c0, c0 + 2, cla(Z, 0.3)).fila(37, t0, t1, Z).fila(38, t0, t1, osc(Z, 0.6));
    else if (r.calzado === "flats") zap.fila(36, c0, c0 + 2, Z).fila(37, t0, t1, Z).fila(38, t0, t1, osc(Z, 0.7));
    else { if (!tela) ropa.fila(35, c0, c0 + 2, BLANCO); zap.fila(36, c0, c0 + 2, Z).fila(37, t0, t1, Z).fila(38, t0, t1, "#f4f1f6").pon(c0 + 1, 36, cla(Z, 0.4)); }
    L.sombrea(piel, { o: piel2, luz: false });
    if (tela) ropa.sombrea(B, { luz: false });
    zap.sombrea(Z);
    // La rodilla le hace sombrita a la canilla (así se ve que dobla).
    (tela ? ropa : L).fila(31, c0, c0 + 2, tela ? osc(B, 0.72) : piel2);
    return [L, ropa, zap];
  };
  const regazo = () => {
    const L = new Capa(), ropa = new Capa();
    // Los muslos vienen hacia ti: más anchos abajo; arriba les da la luz; las rodillas, dos bolitas.
    L.filas([[27, 8, 16], [28, 7, 17], [29, 7, 17]], piel).fila(30, 7, 10, piel).fila(30, 14, 17, piel);
    if (tela || abajo === "short") {
      ropa.filas([[27, 8, 16], [28, 7, 17], [29, 7, 17]], B);
      if (tela) ropa.fila(30, 7, 10, B).fila(30, 14, 17, B);
      ropa.sombrea(B, { luz: false });
      ropa.fila(27, 9, 15, cla(B, 0.3)).fila(28, 8, 16, cla(B, 0.14)).pon(12, 29, osc(B, 0.66)).pon(12, 28, osc(B, 0.8));
      if (abajo === "jeans") ropa.pon(9, 29, cla(B, 0.35)).pon(15, 29, cla(B, 0.35));
      if (abajo === "short") ropa.fila(29, 7, 11, osc(B, 0.86)).fila(29, 13, 17, osc(B, 0.86));
    } else if (faldita) {
      ropa.filas([[27, 7, 17], [28, 6, 18], [29, 6, 18], [30, 6, 18]], K);
      ropa.sombrea(K, { luz: false });
      ropa.fila(27, 8, 16, cla(K, 0.28)).fila(28, 7, 17, cla(K, 0.14)).fila(30, 6, 18, cla(K, 0.32));
    }
    L.sombrea(piel, { o: piel2, luz: false });
    if (!tela && !faldita) { L.fila(27, 9, 15, cla(piel, 0.2)).pon(12, 29, piel2); }
    if (!tela) L.pon(8, 30, cla(piel, 0.3)).pon(15, 30, cla(piel, 0.3));   // brillito de las rodillas
    return [L, ropa];
  };
  const sienta = `<g class="ca-sienta">${grupo("ca-sp-i", canillaSentada(8, -1))}${grupo("ca-sp-d", canillaSentada(14, 1))}${grupo("ca-regazo", regazo())}</g>`;
  /* (Fase 65) Sentado DE LADO: el muslo hacia adelante sobre el asiento, la rodilla, la canilla que baja y el zapato
     de punta; la pierna de atrás un poquito más oscura y corrida (así se ve la hondura). Mira a la derecha; volteado,
     a la izquierda. Los muslos quedan en las mismas filas que de frente (27–29): el asiento queda justo debajo. */
  const piernaLado = (dc, lejos) => {
    const L = new Capa(), ropa = new Capa(), zap = new Capa(), k = lejos ? 0.84 : 1, Bk = lejos ? osc(B, 0.86) : B, pk = lejos ? piel2 : piel, Zk = lejos ? osc(Z, 0.86) : Z;
    // Muslo (de la cadera a la rodilla) y canilla (de la rodilla al tobillo).
    L.caja(9 + dc, 27, 16 + dc, 29, pk).caja(14 + dc, 30, 16 + dc, 35, pk);
    if (tela) { ropa.caja(9 + dc, 27, 16 + dc, 29, Bk).caja(14 + dc, 30, 16 + dc, r.calzado === "botas" ? 32 : 35, Bk); ropa.fila(27, 9 + dc, 15 + dc, cla(Bk, 0.25)); }
    else if (abajo === "short") ropa.caja(9 + dc, 27, 13 + dc, 29, Bk).fila(27, 9 + dc, 13 + dc, cla(Bk, 0.25));
    else if (faldita) ropa.caja(8 + dc, 26, 15 + dc, 29, lejos ? osc(K, 0.86) : K).fila(29, 8 + dc, 15 + dc, cla(K, 0.3));
    if (abajo === "deportivo" && !lejos) for (let c = 9; c <= 15; c++) ropa.pon(c + dc, 29, c % 2 ? "#ffffff" : cla(B, 0.7));
    if (r.calzado === "botas") zap.caja(14 + dc, 33, 16 + dc, 37, Zk).fila(37, 14 + dc, 18 + dc, Zk).fila(38, 14 + dc, 18 + dc, osc(Zk, 0.6)).fila(33, 14 + dc, 16 + dc, cla(Zk, 0.3));
    else if (r.calzado === "flats") zap.fila(36, 14 + dc, 17 + dc, Zk).fila(37, 14 + dc, 18 + dc, Zk).fila(38, 14 + dc, 18 + dc, osc(Zk, 0.7));
    else zap.fila(36, 14 + dc, 17 + dc, Zk).fila(37, 14 + dc, 18 + dc, Zk).fila(38, 14 + dc, 18 + dc, "#f4f1f6").pon(17 + dc, 36, cla(Zk, 0.4));
    L.sombrea(pk, { o: sombraPiel(pk, 0.25), luz: false });
    if (tela || abajo === "short") ropa.sombrea(Bk, { luz: false });
    zap.sombrea(Zk);
    // La rodilla dobla: su sombrita en la esquina.
    (tela ? ropa : L).pon(15 + dc, 30, tela ? osc(Bk, 0.72) : sombraPiel(pk, 0.3));
    void k;
    return [L, ropa, zap];
  };
  const sientaLado = `<g class="ca-sienta-lado">${grupo("ca-sl-lejos", piernaLado(-1, true))}${grupo("ca-sl-cerca", piernaLado(0, false))}</g>`;

  /* Brazos (manga + brazo + mano). */
  const manga = { playera: 18, rayas: 18, overol: 18, vestido: 16, tirantes: 0, blusita: 0 }[r.arriba] ?? 23;
  const brazo = (c0, cuchara = false) => {
    const L = new Capa(), M = new Capa();
    L.caja(c0, 16, c0 + 1, 24, piel).pon(c0 + (c0 < 12 ? 1 : 0), 15, piel).caja(c0, 25, c0 + 1, 25, piel);
    if (manga) { M.caja(c0, 16, c0 + 1, manga, A).pon(c0 + (c0 < 12 ? 1 : 0), 15, A); if (manga === 23) M.fila(23, c0, c0 + 1, osc(A, 0.85)); if (r.arriba === "rayas") M.fila(17, c0, c0 + 1, cla(A, 0.7)); if (r.arriba === "pijama") M.pon(c0, 19, BLANCO); }
    L.sombrea(piel, { o: piel2, luz: false }); M.sombrea(A);
    L.pon(c0 + 1, 25, piel2);
    // (Fase 105) Con volumen: la mano con su pulgar y sus deditos; la manga, redondita.
    vol(L, { tipo: "piel", pulir: (n) => manos(n, c0, c0 < 12 ? 1 : -1, piel) }); vol(M, { tipo: "tela", arriba: 0.22, pulir: (n) => formaBrazo(n, c0, c0 < 12 ? 1 : -1) });
    let cu = "";
    if (cuchara) { const k = new Capa(); k.pon(c0 + 2, 23, "#d8d2dc").pon(c0 + 2, 22, "#d8d2dc").pon(c0 + 2, 21, "#ece8ef").pon(c0 + 3, 21, "#ece8ef").pon(c0 + 2, 20, "#ece8ef"); cu = `<g class="ca-cuchara">${svgDe(contorno([k]))}${svgDe(k)}</g>`; }
    return [L, M, cu];
  };
  const bi = brazo(6), bd = brazo(17, true);

  /* El torso con su ropa (y cadera, falda o vestido). (Fase 96) También de espaldas: sin lo que va enfrente (el
     dibujito de la playera, los botones, el cierre, el escote), con su capucha o el cuello de la camisa. */
  const D = new Capa();
  const torso = (espalda) => {
    const T = new Capa();
    // (Fase 105) Hombros anchos y la cintura más angostita: el brazo se separa del cuerpo abajo.
    const torsoF = [[15, 9, 15], ...[16, 17, 18, 19, 20, 21].map((rr) => [rr, 8, 16]), [22, 9, 15], [23, 9, 15], [24, 9, 15]];
    T.filas(torsoF, A);
    // Cadera.
    if (abajo && abajo !== "falda") T.filas([[25, 9, 15], [26, 9, 15]], B).fila(25, 9, 15, osc(B, 0.82));
    if (abajo === "falda") T.filas([[25, 9, 15], [26, 8, 16], [27, 8, 16], [28, 7, 17], [29, 7, 17]], B).fila(29, 7, 17, cla(B, 0.3));
    if (abajo === "short") T.pon(12, 26, osc(B, 0.8));
    if (abajo === "jeans" && !espalda) T.pon(12, 25, "#ffd36e");
    if (vestido) { T.filas([[25, 8, 16], [26, 8, 16], [27, 7, 17], [28, 7, 17], [29, 6, 18], [30, 6, 18], [31, 6, 18]], A); T.fila(24, 9, 15, osc(A, 0.8)); T.fila(31, 6, 18, cla(A, 0.35)); }
    const piel3 = (c, rr) => T.pon(c, rr, piel);
    if (espalda) {
      switch (r.arriba) {
        case "tirantes": T.fila(15, 9, 15, piel); for (const c of [9, 10, 14, 15]) piel3(c, 16); T.pon(10, 15, A).pon(14, 15, A); break;
        case "blusita": T.fila(15, 9, 15, piel); T.fila(16, 9, 15, piel); T.pon(10, 16, A).pon(14, 16, A); break;
        case "camisa": T.fila(15, 10, 14, BLANCO); break;
        case "sudadera": T.caja(9, 15, 15, 17, osc(A, 0.86)).fila(15, 10, 14, osc(A, 0.74)); T.fila(24, 9, 15, osc(A, 0.82)); break;
        case "overol": T.caja(9, 19, 15, 24, B); T.caja(9, 15, 9, 18, B); T.caja(15, 15, 15, 18, B); break;
      }
    } else switch (r.arriba) {
      case "tirantes": T.fila(15, 9, 15, piel); for (const c of [9, 10, 14, 15]) piel3(c, 16); T.pon(10, 15, A).pon(14, 15, A); break;
      case "blusita": T.fila(15, 9, 15, piel); T.fila(16, 9, 15, piel); T.pon(10, 16, A).pon(14, 16, A); for (let c = 9; c <= 15; c += 2) T.pon(c, 24, cla(A, 0.5)); break;
      case "playera": case "rayas": case "pijama": case "sueter": T.pon(12, 15, piel).pon(11, 15, osc(A, 0.85)).pon(13, 15, osc(A, 0.85)); break;
      case "vestido": T.pon(12, 15, piel); T.pon(11, 15, BLANCO).pon(13, 15, BLANCO); break;
      case "camisa": T.pon(11, 15, BLANCO).pon(13, 15, BLANCO).pon(12, 15, piel).pon(10, 16, BLANCO).pon(14, 16, BLANCO); for (let rr = 17; rr <= 23; rr++) T.pon(12, rr, osc(A, 0.85)); for (const rr of [18, 20, 22]) T.pon(12, rr, BLANCO); break;
      case "sudadera": T.fila(15, 9, 10, osc(A, 0.8)).pon(12, 15, piel); T.pon(11, 16, BLANCO).pon(13, 16, BLANCO).pon(11, 17, BLANCO).pon(13, 17, BLANCO); T.caja(10, 20, 14, 22, osc(A, 0.88)); T.fila(24, 9, 15, osc(A, 0.82)); break;
      case "chamarra": T.caja(11, 15, 13, 24, "#f4f1f6"); T.pon(12, 15, piel); for (let rr = 16; rr <= 24; rr++) { T.pon(10, rr, osc(A, 0.82)); T.pon(14, rr, osc(A, 0.82)); } T.pon(12, 19, "#ff86b0"); break;
      case "overol": T.pon(12, 15, piel); T.caja(9, 19, 15, 24, B); T.caja(9, 15, 9, 18, B); T.caja(15, 15, 15, 18, B); T.pon(9, 19, "#ffd36e").pon(15, 19, "#ffd36e"); T.caja(11, 20, 13, 21, osc(B, 0.86)); break;
    }
    if (r.arriba === "rayas") for (const rr of [17, 19, 21, 23]) T.fila(rr, 8, 16, cla(A, 0.7));
    if (r.arriba === "sueter") { T.fila(24, 9, 15, osc(A, 0.82)); if (!espalda) for (const [c, rr] of [[11, 18], [13, 18], [11, 19], [12, 19], [13, 19], [12, 20]]) T.pon(c, rr, BLANCO); }
    if (r.arriba === "pijama") for (const [c, rr] of [[10, 17], [14, 19], [11, 22], [15, 23], [9, 20]]) T.pon(espalda ? 24 - c : c, rr, BLANCO);
    if (r.arriba === "playera" && !espalda) for (const [c, rr] of [[11, 19], [13, 19], [11, 20], [12, 20], [13, 20], [12, 21]]) T.pon(c, rr, cla(A, 0.55));
    T.sombrea(A); if (abajo) T.sombrea(B, { luz: false });
    // (Fase 105) Con volumen, la sombra de los brazos encima y sus pliegues.
    vol(T, { tipo: "tela", ao: [bi[0], bi[1], bd[0], bd[1]], piel: [piel, piel2], pulir: (n) => pecho(n, A, piel, abajo && abajo !== "falda" ? B : null) });
    // (Fase 96) La tela en fino: pliegues en la cintura, la costura del dobladillo y los pliegues de la falda.
    let T2 = telaFina(T, A, { dobladillo: !vestido, falda: vestido ? [54, 62] : null });
    if (abajo === "falda") T2 = telaFina(T2, B, { falda: [52, 58] });
    return T2;
  };
  const T2 = torso(false), TA = torso(true);
  // El cuello y, si hay, la bufanda.
  D.caja(11, 14, 13, 14, piel2);
  if (r.accesorio === "bufanda") { D.filas([[14, 9, 15], [15, 9, 15]], "#ff5c93").caja(14, 16, 15, 20, "#ff5c93"); for (const c of [10, 12, 14]) D.pon(c, 15, "#ff9cbf"); D.pon(14, 20, "#ff9cbf"); }

  /* La cabeza: cara, orejita, pelo y accesorio. */
  const cara = new Capa().filas(CARA, piel);
  // Sombrita debajo del fleco y del lado de atrás; la nariz y los cachetes.
  for (const [c, rr] of [[10, 6], [11, 6], [12, 7], [15, 7], [16, 6], [17, 6], [8, 11], [9, 12], [10, 13], [17, 10]]) cara.pon(c, rr, piel2);
  cara.pon(17, 9, sombraPiel(piel, 0.12)).pon(12, 11, "#ffa3bd").pon(17, 11, "#ffa3bd");
  if (r.pecas === "si") for (const [c, rr] of [[11, 11], [13, 11], [16, 11]]) cara.pon(c, rr, sombraPiel(piel, 0.42));
  const oreja = new Capa().pon(9, 8, piel).pon(9, 9, piel2).pon(9, 10, piel).pon(10, 9, sombraPiel(piel, 0.32));
  const { frente, atras } = pelo(r.pelo, P);
  const VP = { tipo: "pelo", arriba: 0.2, abajo: 0.24, piel: [piel, piel2, sombraPiel(piel, 0.1)] };
  vol(frente, VP); vol(atras, VP);
  // (El pelo no tapa los ojitos ni la boca.)
  for (const [c, rr] of [[13, 8], [14, 8], [13, 9], [14, 9], [13, 10], [14, 10], [16, 8], [16, 9], [16, 10], [15, 12], [16, 12]]) frente.quita(c, rr);
  const acc = r.accesorio === "bufanda" ? new Capa() : accesorio(r.accesorio, P);
  // (Fase 60) La cabeza DE FRENTE: la carita simétrica, las dos orejitas, el pelo reflejado y mechones a los lados.
  const caraF = new Capa().filas(CARA_F, piel);
  for (const [c, rr] of [[8, 11], [16, 11], [9, 12], [15, 12], [10, 13], [14, 13], [7, 10], [17, 10]]) caraF.pon(c, rr, piel2);
  caraF.pon(12, 10, sombraPiel(piel, 0.12)).pon(9, 11, "#ffa3bd").pon(15, 11, "#ffa3bd").pon(10, 11, cla("#ffa3bd", 0.35)).pon(14, 11, cla("#ffa3bd", 0.35));
  caraF.pon(11, 4, cla(piel, 0.22)).pon(12, 4, cla(piel, 0.22));
  if (r.pecas === "si") for (const [c, rr] of [[9, 12], [11, 11], [13, 11], [15, 12]]) caraF.pon(c, rr, sombraPiel(piel, 0.42));
  const orejaF = new Capa().caja(6, 8, 6, 10, piel).pon(6, 9, piel2).caja(18, 8, 18, 10, piel).pon(18, 9, piel2);
  const pf = pelo(r.pelo, P), PF = peloFrente(r.pelo, P, pf), frenteF = PF.frente, atrasF = PF.atras;
  vol(frenteF, VP); vol(atrasF, VP);
  if (!["rapado", "afro", "chino"].includes(r.pelo)) { const L2 = new Capa().filas([[5, 6, 7], [6, 6, 7], [7, 6, 7], [8, 6, 6]], P); L2.sombrea(P); for (const [c, rr, col] of L2.m.values()) frenteF.pon(c, rr, col).pon(24 - c, rr, col); }
  for (const c of [9, 10, 14, 15]) for (let rr = 8; rr <= 10; rr++) frenteF.quita(c, rr);
  for (const c of [11, 12, 13]) frenteF.quita(c, 12).quita(c, 13);
  const accF = r.accesorio === "bufanda" ? new Capa() : accesorioF(r.accesorio, P);
  // (Fase 63) De espaldas: la nuca, sus orejitas, lo que cae por la espalda y lo que traiga en la cabeza (moño,
  // gorrito…). Sin carita. (Fase 96) Con la forma de su peinado (antes era una bolita igual para todos) y sin lentes.
  const PE = peloEspalda(r.pelo, P, piel), accA = r.accesorio === "lentes" ? new Capa() : accF;
  vol(PE.nuca, VP); vol(PE.cae, VP);
  // (Fase 96) Fino, los lentes van delgaditos (y sin contorno, que los haría gruesos otra vez).
  const lentes = FINO && r.accesorio === "lentes", accL = lentes ? lentesFinos(false) : acc, accFL = lentes ? lentesFinos(true) : accF;
  const sombra = new Capa();
  for (let c = 6; c <= 18; c++) sombra.pon(c, 41, "rgba(60,30,50,.16)");
  for (let c = 8; c <= 16; c++) sombra.pon(c, 41, "rgba(60,30,50,.24)");
  // (Fase 63) La sombra de contacto: justo debajo de los pies (no se corre con la luz), para que se vea parado en el piso.
  const contacto = new Capa();
  for (let c = 8; c <= 16; c++) contacto.pon(c, 41, c === 8 || c === 16 ? "rgba(50,24,42,.22)" : "rgba(50,24,42,.4)");

  return `<svg viewBox="0 0 100 170" class="ca-mono-svg pixel-mono" shape-rendering="crispEdges" aria-hidden="true">
    <g class="ca-sombra">${svgDe(sombra)}</g><g class="ca-contacto">${svgDe(contacto)}</g>
    <g class="ca-pelo-tras">${atras.m.size ? `<g class="ca-pelo-atras ca-lado-solo">${Bd([atras])}${SP(atras, P, "cae")}</g>` : ""}${atrasF.m.size ? `<g class="ca-pelo-atras ca-frente-solo">${Bd([atrasF])}${SP(atrasF, P, "cae")}</g>` : ""}</g>
    ${piernaSVG("ca-pi", pi)}${piernaSVG("ca-pd", pd)}${sienta}${sientaLado}
    ${grupo("ca-torso-f", [T2, D])}${grupo("ca-atras-solo ca-torso-a", [TA, D])}
    ${brazoSVG("ca-bi", bi.slice(0, 2), bi[2], { attrs: ' style="transform-origin:28px 64px"' })}
    ${brazoSVG("ca-bd", bd.slice(0, 2), bd[2] + '<g class="ca-mano-cosa"></g>', { attrs: ' style="transform-origin:72px 64px"', antes: '<g class="ca-mano-larga"></g>' })}
    <g class="ca-cabeza"><g class="ca-lado-solo">${Bd(lentes ? [cara, frente, oreja] : [cara, frente, oreja, acc])}${S(cara)}${S(oreja)}${caritas(r, P, I, piel)}${SP(frente, P, "tapa")}${S(accL)}</g><g class="ca-atras-solo">${Bd([PE.nuca, orejaF, accA])}${S(orejaF)}${SP(PE.nuca, P, r.pelo === "chino" || r.pelo === "afro" ? "tapa" : "nuca")}${PE.cae.m.size ? `<g class="ca-pelo-cae">${Bd([PE.cae], PE.nuca)}${SP(PE.cae, P, "cae")}</g>` : ""}${S(accA)}</g><g class="ca-frente-solo ca-cara-f">${Bd(lentes ? [caraF, frenteF, orejaF] : [caraF, frenteF, orejaF, accF])}${S(caraF)}${S(orejaF)}${caritasF(r, P, I, piel)}${SP(frenteF, P, "tapa")}${S(accFL)}</g></g>
  </svg>`;
}
