/** (Fase 131) LAS NUBES EN PIXEL ART: ocho cúmulos gorditos de panza plana, en cuatro tonos (el color se lo pone el cielo según la hora).
 *  Uso: node pixel-nubes.mjs <salida> */
import { sharp } from "./lib.mjs"; import { hash } from "./pixel-lib.mjs";
const A = process.argv[2], W = 144, H = 52, C = 2, F = 4, D = Buffer.alloc(W * C * H * F * 4);
for (let n = 0; n < 8; n++) {
  const an = [132, 104, 120, 78, 138, 60, 92, 110][n], al = [40, 32, 46, 26, 34, 20, 38, 28][n], L = [], x0 = W / 2, base = H - 4; // bolas: las del centro más altas
  const nb = Math.round(an / 9); for (let i = 0; i < nb; i++) { const u = (i + 0.5) / nb, x = x0 + (u - 0.5) * an * 0.86, env = Math.sin(Math.PI * Math.min(1, Math.max(0, u * (0.86 + 0.2 * hash(n, 1, 7))))) ** 0.8, t = al * (0.3 + 0.7 * env) * (0.72 + 0.4 * hash(i, n, 3)), r = Math.max(5, Math.min(t * 0.55, 7 + 9 * hash(i, n, 4))); for (let y = base - 3; y > base - t + r * 0.6; y -= r * 0.8) L.push([x + (hash(i, y | 0, n) - 0.5) * 5, y, r * (0.85 + 0.3 * hash(i, y | 0, n + 9))]); L.push([x, base - t + r, r]); }
  const pan = (x) => base - Math.round(2.2 * Math.abs(Math.sin(x * 0.11 + n) + 0.6 * Math.sin(x * 0.29 + n * 2)) + 3 * Math.max(0, Math.abs(x - x0) / (an / 2) - 0.72) * 4); const hay = (x, y) => y <= pan(x) && L.some(([a, b, r]) => (x - a) ** 2 + ((y - b) * 1.12) ** 2 < r * r);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!hay(x, y)) continue; let mz = -9, q = null; for (const [a, b, r] of L) { const e = r * r - (x - a) ** 2 - ((y - b) * 1.12) ** 2; if (e > 0) { const z = Math.sqrt(e) / 9 + b * 0.012; if (z > mz) { mz = z; q = [(x - a) / r, ((y - b) * 1.12) / r]; } } }
    const luz = -q[1] * 0.72 - q[0] * 0.34 + (1 - (y - (base - al)) / al) * 0.42, ori = !hay(x, y - 1) || !hay(x - 1, y), pz = (pan(x) - y) / al + 0.05 * Math.sin(x * 0.37 + n); let t = luz > 0.28 ? 255 : luz > -0.12 ? 200 : luz > -0.5 ? 150 : 90; if (ori) t = 255; if (pz < 0.055) t = Math.min(t, 90); else if (pz < 0.17) t = Math.min(t, 150); else if (pz < 0.3) t = Math.min(t, 200); const k = (((n / C) | 0) * H + y) * W * C * 4 + ((n % C) * W + x) * 4; D[k] = D[k + 1] = D[k + 2] = t; D[k + 3] = 255; }
}
await sharp(D, { raw: { width: W * C, height: H * F, channels: 4 } }).webp({ lossless: true, effort: 6 }).toFile(A + "/nubes.webp"); process.exit(0);
