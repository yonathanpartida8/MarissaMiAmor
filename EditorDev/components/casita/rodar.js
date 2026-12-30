/**
 * (Fase 127) LA PELOTA RUEDA COMO ESFERA: mientras se mueve, cada cuadrito busca qué parte de la pelota le toca según
 * cuánto y hacia dónde ha rodado (una matriz de giro que se arma con su propio recorrido, sin resbalar). Los gajos dan la
 * vuelta y se esconden atrás, pero la luz se queda en su lugar: antes giraba el dibujo entero, con todo y su brillo.
 * Se arma de atrás para adelante, así que al pararse queda justo como su dibujo de siempre (no brinca).
 */
import { gajoDe } from "./catalogo/cosas127.js";
import { colorDe } from "./catalogo/index.js";
import { PAL, rampa } from "./catalogo/pixel.js";

const hex = (h) => { const q = String(h).match(/^rgba?\(([^)]+)/); if (q) return q[1].split(/[ ,]+/).slice(0, 3).map(Number); const n = parseInt(String(h).replace("#", ""), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const por = (A, B) => { const R = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return R; };
/** El giro de rodar (mx, mz) sobre una esfera de radio `ro`, al revés (para ir de regreso). */
function atras(mx, mz, ro) {
  const L = Math.hypot(mx, mz); if (L < 1e-6) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  // eje = arriba × hacia dónde va, con arriba = (0, −1, 0)
  const kx = -mz / L, kz = mx / L, a = -L / ro, c = Math.cos(a), s = Math.sin(a), t = 1 - c;
  return [t * kx * kx + c, -s * kz, t * kx * kz, s * kz, c, -s * kx, t * kx * kz, s * kx, t * kz * kz + c];
}
/** Cómo va girada en cada cuadro del vuelo. */
export function giros(sim, ro) {
  const C = sim.cuadros, Q = new Array(C.length); Q[C.length - 1] = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  for (let i = C.length - 2; i >= 0; i--) Q[i] = por(atras(C[i + 1].x - C[i].x, (C[i + 1].y - C[i].y) * 1.6, ro), Q[i + 1]);
  return Q;
}
const leer = (im) => { const c = document.createElement("canvas"); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0); return x.getImageData(0, 0, c.width, c.height); };
/** Prepara la pelota de `r` para rodar: { cv, pinta(giro) }, o null si su dibujo todavía no está listo. */
export function esfera(r, plano = false) {
  const arte = r.n?.querySelector(":scope > .ca-obj-arte"), im = arte?.querySelector(":scope > img.ca-plana"), luz = arte?.querySelector(":scope > .ca-pbr");
  if (!im?.complete || !im.naturalWidth) return null;
  let D; try { D = leer(im); } catch (e) { return null; }
  const { width: W, height: H, data: p } = D; let a = W, b = -1, c0 = H, d0 = -1;
  // (Su contorno y su tamaño de verdad, en los cuadritos de su dibujo.)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 200) { a = Math.min(a, x); b = Math.max(b, x); c0 = Math.min(c0, y); d0 = Math.max(d0, y); }
  if (b < a) return null;
  const cx = (a + b) / 2, cy = (c0 + d0) / 2, ra = Math.max(3, Math.min(b - a, d0 - c0) / 2 + 0.5), C = colorDe(r.d, r.o.e), R = rampa(C), tonos = [[R["("], R[")"], R["["], R["]"]], [PAL.F, PAL.E, PAL.D, PAL.C]].map((l) => l.map(hex)), costura = hex(PAL.F);
  // Cuánta luz le llega ahí (lo que pintó la luz del cuarto contra su color de siempre).
  const f = [1, 1, 1];
  if (!plano && luz?.width === W && luz.height === H) { try { const q = luz.getContext("2d").getImageData(0, 0, W, H).data, S = [0, 0, 0], T = [0, 0, 0]; for (let k = 0; k < q.length; k += 4) if (q[k + 3] > 200 && p[k + 3] > 200) for (let i = 0; i < 3; i++) { S[i] += q[k + i]; T[i] += p[k + i]; } for (let i = 0; i < 3; i++) if (T[i]) f[i] = S[i] / T[i]; } catch (e) { /* sin luz */ } }
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.className = "ca-bola"; cv.setAttribute("aria-hidden", "true"); cv.style.cssText = im.style.cssText;
  const x2 = cv.getContext("2d"), out = x2.createImageData(W, H), o = out.data, pts = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = (y * W + x) * 4; if (p[k + 3] < 40) continue;
    const u = (x - cx) / ra, v = (y - cy) / ra, d = u * u + v * v;
    if (d > 0.86) { for (let i = 0; i < 3; i++) o[k + i] = Math.min(255, p[k + i] * f[i]); o[k + 3] = p[k + 3]; continue; }   // (su orilla no cambia)
    const w = Math.sqrt(1 - d), l = u * -0.52 + v * -0.62 + w * 0.59; pts.push(k, u, v, w, l > 0.78 ? 3 : l > 0.36 ? 2 : l > -0.02 ? 1 : 0); o[k + 3] = 255;
  }
  return { cv, pinta(Q) {
    for (let i = 0; i < pts.length; i += 5) {
      const k = pts[i], u = pts[i + 1], v = pts[i + 2], w = pts[i + 3], t = pts[i + 4];
      const g = gajoDe(Q[0] * u + Q[3] * v + Q[6] * w, Q[1] * u + Q[4] * v + Q[7] * w, Q[2] * u + Q[5] * v + Q[8] * w), c = g === 2 ? (t > 1 ? tonos[1][1] : costura) : tonos[g][t];
      o[k] = Math.min(255, c[0] * f[0]); o[k + 1] = Math.min(255, c[1] * f[1]); o[k + 2] = Math.min(255, c[2] * f[2]);
    }
    x2.putImageData(out, 0, 0);
  } };
}
