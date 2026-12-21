/**
 * (Fase 102) PULIR LO QUE MÁS SE VE. El sillón grande de la sala (lo primero que se ve en la casita) era un dibujo
 * de figuras que se veía borroso en pixel; ahora es pixel art de verdad, cuadrito por cuadrito y con detalle:
 * respaldo capitonado (sus botones y los pliegues en diamante), brazos enrollados con su espiral, dos cojines del
 * asiento con su ribete, un cojín decorativo con corazón, una mantita tejida con flecos sobre el brazo y patas
 * torneadas. Lo que hace no cambia (dos lugares para sentarse, sus colores).
 */
import { pix } from "./pixel.js";
import { lienzo, hash } from "./lienzo.js";

const BRAZO = 9;   // (el renglón de arriba de los brazos)
const sello = (L, x, y, filas) => filas.forEach((f, j) => [...f].forEach((c, i) => { if (c !== ".") L.pon(x + i, y + j, c); }));

function sillonGrande() {
  const L = lienzo(56, 31);
  // ── El marco del respaldo (redondito arriba).
  for (let y = 1; y <= 15; y++) for (let x = 5; x <= 50; x++) {
    if (y === 1 && (x < 9 || x > 46)) continue;
    if (y === 2 && (x < 7 || x > 48)) continue;
    L.pon(x, y, y === 1 ? "]" : y === 2 ? "{" : x <= 6 ? "]" : x >= 49 ? ")" : "[");
  }
  // ── Los dos cojines del respaldo, capitonados: pliegues en diamante y sus botones hundidos.
  for (const [x0, x1] of [[8, 27], [28, 47]]) {
    for (let y = 3; y <= 15; y++) for (let x = x0; x <= x1; x++) {
      const esquina = (y === 3 || y === 15) && (x === x0 || x === x1);
      if (esquina) continue;
      L.pon(x, y, y === 3 ? "{" : y === 4 ? "]" : x === x0 ? "]" : x === x1 ? ")" : y >= 14 ? ")" : "[");
    }
    // Los pliegues: el capitonado de verdad (Fase 122): botones en tresbolillo —tres arriba y dos abajo— unidos en
    // diamante por sus pliegues (antes eran tres botones que parecían una carita).
    const B = [[x0 + 4, 6], [x0 + 10, 6], [x0 + 16, 6], [x0 + 7, 10], [x0 + 13, 10]];
    for (const [ax, ay] of B) for (const [bx, by] of B) { if (ax >= bx || Math.abs(by - ay) !== 4 || Math.abs(bx - ax) > 4) continue; const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let t = 1; t < n; t++) { const px = Math.round(ax + ((bx - ax) * t) / n), py = Math.round(ay + ((by - ay) * t) / n); if (L.en(px, py) === "[") L.pon(px, py, (px + py) % 2 ? "]" : ")"); } }
    // (Y de los botones de arriba sube su pliegue hasta la orilla del cojín.)
    for (const [bx, by] of B.slice(0, 3)) for (let y = 4; y < by; y++) if (L.en(bx, y) === "[") L.pon(bx, y, y % 2 ? ")" : "[");
    // Los botones hundidos (con su brillito arriba y su sombra abajo).
    for (const [bx, by] of B) { L.pon(bx, by, "("); L.pon(bx + 1, by, "("); L.pon(bx, by - 1, "{"); L.pon(bx + 1, by + 1, ")"); L.pon(bx, by + 1, ")"); }
  }
  // ── El cojín decorativo (crema con rayitas y un corazón), recargado y un poco chueco.
  sello(L, 11, 7, [
    "..DCCCCCCD..", ".DC#CCCCCCD.", "DC#CCIICIICD", "DCCCIIIIIIDE", "DCCCCIIIIDCE", "DCCCCCIIDCCE", "DCCCCCCDCCCE", ".DCCCCCCCCE.", "..EEEEEEEE..",
  ]);
  // ── Los brazos enrollados: el rollo de arriba con su espiral en la cara, y el brazo. (Fase 103: a la altura del
  // codo de quien se sienta —6 cuadritos arriba del cojín—, para que de veras pueda recargar el brazo.)
  for (const [x0, izq] of [[0, true], [47, false]]) {
    for (let y = BRAZO; y <= 25; y++) for (let x = x0; x <= x0 + 8; x++) {
      const dx = x + 0.5 - (x0 + 4.5), r = Math.hypot(dx, y + 0.5 - (BRAZO + 3.5));
      if (y < BRAZO + 4 && r > 4.6) continue;
      const luz = izq ? dx < -2.4 : dx < -3.2, sombra = izq ? dx > 3.2 : dx > 2.4;
      L.pon(x, y, y <= BRAZO ? "{" : y === BRAZO + 1 && Math.abs(dx) < 3 ? "{" : luz ? "]" : sombra ? ")" : "[");
    }
    // La cara del rollo: un remolino (aro en sombra, su luz y el centro hundido).
    const cx = x0 + 4.5, cy = BRAZO + 3.5;
    for (let y = BRAZO; y <= BRAZO + 7; y++) for (let x = x0; x <= x0 + 8; x++) {
      const r = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      if (r > 3.6) continue;
      L.pon(x, y, r > 2.9 ? ")" : r < 1.1 ? "(" : x + 0.5 < cx && y + 0.5 < cy ? "{" : r < 2 ? ")" : "]");
    }
    // La costura de la orilla del brazo y su pliegue de abajo.
    for (let y = BRAZO + 7; y <= 24; y += 2) L.pon(izq ? x0 + 7 : x0 + 1, y, ")");
    L.caja(x0, 25, x0 + 8, 25, ")");
  }
  // ── La mantita tejida sobre el brazo derecho (rosita con rayas, puntos de tejido y flecos).
  for (let y = BRAZO; y <= BRAZO + 13; y++) for (let x = 46; x <= 53; x++) {
    if (y < BRAZO + 2 && (x < 47 || x > 52)) continue;
    const k = (y - BRAZO) % 6;
    L.pon(x, y, x === 53 ? "H" : k === 0 ? "J" : k === 3 ? "C" : x === 46 ? "J" : k === 4 && x % 2 ? "H" : "I");
  }
  for (const x of [47, 49, 51, 53]) { L.pon(x, BRAZO + 14, "J"); L.pon(x, BRAZO + 15, "I"); }
  // ── Los cojines del asiento: su tapa con brillo, su ribete y su cara de enfrente.
  for (const [x0, x1] of [[9, 27], [28, 46]]) {
    L.caja(x0 + 1, 15, x1 - 1, 15, "{");
    L.caja(x0, 16, x1, 16, "]");
    for (let y = 17; y <= 20; y++) for (let x = x0; x <= x1; x++) L.pon(x, y, x === x0 ? "]" : x === x1 ? ")" : y === 20 ? ")" : "[");
    L.caja(x0 + 1, 21, x1 - 1, 21, "(");
    const m = Math.floor((x0 + x1) / 2); L.pon(m, 18, "("); L.pon(m + 1, 18, ")");
  }
  for (let y = 15; y <= 21; y++) L.pon(28, y, "(");
  // ── El faldón de abajo con su ribete y sus botoncitos.
  L.caja(4, 22, 51, 22, "]"); L.caja(4, 23, 51, 25, "["); L.caja(4, 26, 51, 26, ")"); L.caja(5, 27, 50, 27, "(");
  L.caja(5, 24, 50, 24, ")"); L.caja(5, 23, 50, 23, "]");
  L.pon(4, 23, "]"); L.pon(51, 23, ")"); L.pon(51, 24, ")"); L.pon(51, 25, ")");
  // ── Las patas torneadas (con su anillito) y una de en medio.
  for (const x of [6, 26, 48]) {
    L.caja(x, 28, x + 1, 28, "d"); L.pon(x, 29, "e"); L.pon(x + 1, 29, "c"); L.caja(x, 30, x + 1, 30, "b");
    if (x !== 26) { L.pon(x - 1, 28, "c"); L.pon(x + 2, 28, "b"); }
  }
  // Unas motitas de luz en la tela (terciopelo).
  for (let y = 4; y <= 21; y++) for (let x = 6; x <= 49; x++) if (L.en(x, y) === "[" && hash(x, y) < 0.012) L.pon(x, y, "]");
  return L.filas();
}

/* ── (Fase 103) Su volumen, dibujado a mano (como los de vistas.js): de lado, los brazos van de enfrente hasta atrás
   (y tapan la cadera y los muslos de quien está sentado), el cojín del asiento ocupa lo de enfrente y el respaldo
   —sus cojines y el marco— lo de atrás. Renglones: los mismos de su dibujo de frente; z de 0 (enfrente) a 23. ── */
const ASIENTO = 15, RES = 13, MARCO = 17, D = 24;
function abajo(v, z) {
  if (v >= 28) return z === 1 || z === 2 || z === 21 || z === 22 ? (v === 28 ? "d" : v === 29 ? "c" : "b") : null;
  if (v >= 22) return v === 22 ? "]" : v >= 26 ? ")" : "[";
  return undefined;
}
function respaldoDe(v, z) {
  if (v >= 3 && z >= RES && z < MARCO) return v === 3 ? "{" : v === 4 ? "]" : z === RES ? "]" : "[";
  if (z < MARCO) return null;
  if (v === 1) return z > MARCO && z < D - 1 ? "]" : null;
  if (v === 2) return "{";
  return z === D - 1 ? ")" : "[";
}
const VISTAS_SOFA = {
  D, brazos: 9,
  lado(v, z) {
    const a = abajo(v, z); if (a !== undefined) return a;
    if (v >= BRAZO) {
      if (v === BRAZO) return z >= 1 && z <= D - 2 ? "{" : null;
      return v === BRAZO + 1 ? "]" : z === D - 1 ? ")" : "[";
    }
    return v >= 1 ? respaldoDe(v, z) : null;
  },
  centro(v, z) {
    const a = abajo(v, z); if (a !== undefined) return a;
    if (v >= ASIENTO && z < RES) return v === ASIENTO ? (z ? "{" : null) : v === ASIENTO + 1 ? "]" : v >= 20 ? ")" : "[";
    return v >= 1 ? respaldoDe(v, z) : null;
  },
  atras(u, v) {
    if (v >= 28) return null;
    if (v >= 22) return v === 22 ? "]" : v >= 26 ? ")" : "[";
    if ((u < 9 || u >= 47) && v >= BRAZO) return v <= BRAZO + 1 ? "]" : "[";
    if (v <= 2) return "]";
    return u === 27 || u === 28 ? ")" : v >= 20 ? ")" : "[";
  },
};

/** Los redibujos (se aplican sobre el catálogo en index.js; lo que hace cada cosa se queda igual). */
export const MUEBLES102 = {
  sofa: () => ({ ...pix({ filas: sillonGrande(), hondo: 96 }), vistas: VISTAS_SOFA }),
};
