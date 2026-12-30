/**
 * LO NUEVO DE LA FASE 127: una pelota de cuero para jugar en la sala o en el patio. Es de verdad: se patea, se avienta,
 * bota en el piso, rebota en las paredes y los muebles, y rueda (vuelo.js).
 */
import { pix } from "./pixel.js";
import { rejilla } from "./fachada.js";

/** Qué hay en ese punto de la pelota (su dirección desde el centro): 0 un gajo de color, 1 uno claro, 2 la costura. */
export function gajoDe(x, y, z) {
  // Seis gajos alrededor de un polo que mira un poquito hacia arriba y a la derecha.
  const px = x * 0.8 - y * 0.6, py = x * 0.36 + y * 0.48 - z * 0.8, pz = x * 0.48 + y * 0.64 + z * 0.6;
  if (pz > 0.94 || pz < -0.94) return 2;
  const g = ((Math.atan2(py, px) / (Math.PI / 3)) % 6 + 6) % 6, borde = Math.abs(g - Math.round(g)) * Math.sqrt(1 - pz * pz);
  return borde < 0.085 ? 2 : Math.floor(g) % 2;
}
/** Una esfera en pixel: seis gajos de dos colores con su costura, luz arriba a la izquierda y su sombra abajo. */
const PELOTA = (() => {
  const N = 10, R = rejilla(N, N), c = (N - 1) / 2, L = [-0.52, -0.62, 0.59];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x - c) / 5, v = (y - c) / 5, d = u * u + v * v; if (d > 1.02) continue;
    const w = Math.sqrt(Math.max(0, 1 - d)), luz = u * L[0] + v * L[1] + w * L[2];
    const q = d < 0.98 ? gajoDe(u, v, w) : 0, costura = q === 2, claro = q === 1;
    const tono = luz > 0.78 ? 3 : luz > 0.36 ? 2 : luz > -0.02 ? 1 : 0;
    R.p(x, y, costura ? (tono > 1 ? "E" : "F") : claro ? ["F", "E", "D", "C"][tono] : ["(", ")", "[", "]"][tono]);
  }
  return R.p(3, 2, "#").filas();
})();
export const ITEMS = {
  pelota: pix({ n: "Pelota", cat: "jardin", colores: ["#c96a5b", "#ef8bb4", "#5a83c2", "#58b4a0", "#937ac8", "#e9c23c"], y: 590, al: "patear", portatil: true, torno: true, filas: PELOTA }),
};
