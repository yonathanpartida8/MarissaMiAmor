import { sharp } from "./lib.mjs";
/** Rellena el color hacia lo transparente (para que las orillas no salgan negras) y deja el alfa en 3 como mínimo. */
export async function sangra(png, w, hh, { islas = 0, brillo = 1, flor = false, suelta = 0 } = {}) {
  const { data } = await sharp(png).resize(w, hh, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  if (suelta) {   // copas con la orilla suelta: se van hojitas completas (celdas de Voronoi), más hacia afuera
    const c = 11, R = (a, b, k) => { const s = Math.sin(a * 127.1 + b * 311.7 + k * 74.7) * 43758.5; return s - Math.floor(s); };
    for (let i = 0; i < w * hh; i++) { const x = i % w, y = (i / w) | 0, cx = Math.floor(x / c), cy = Math.floor(y / c); let m = 1e9, v = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const px = (cx + a + R(cx + a, cy + b, 1)) * c, py = (cy + b + R(cx + a, cy + b, 2)) * c, d = Math.abs(px - x) * (R(cx + a, cy + b, 4) + 0.5) + Math.abs(py - y); if (d < m) { m = d; v = R(cx + a, cy + b, 3); } } const rr = Math.hypot(x / w - 0.5, y / hh - 0.5) * 2; if (v < Math.min(0.93, 0.12 + rr * rr * suelta)) data[i * 4 + 3] = 0; }
  }
  if (islas) {   // fuera las hojitas sueltas que quedaron volando
    const vis = new Uint8Array(w * hh); for (let i = 0; i < w * hh; i++) { if (vis[i] || data[i * 4 + 3] < 60) continue; const P = [i]; vis[i] = 1; for (let k = 0; k < P.length; k++) { const p = P[k], x = p % w; for (const q of [x ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) if (q >= 0 && q < w * hh && !vis[q] && data[q * 4 + 3] >= 60) { vis[q] = 1; P.push(q); } } if (P.length < islas) for (const p of P) data[p * 4 + 3] = 0; }
  }
  if (brillo !== 1) for (let i = 0; i < w * hh * 4; i++) if (i % 4 !== 3) data[i] = Math.min(255, 255 * Math.pow(data[i] / 255, 1 / brillo) * 0.96);
  if (flor) for (let i = 0; i < w * hh; i++) {   // la jacaranda florida: casi todo morado, con hojitas verdes
    const x = i % w, y = (i / w) | 0, m = Math.sin(x * 0.043 + 1) * Math.sin(y * 0.051) + 0.6 * Math.sin(x * 0.11 + y * 0.09); if (m < -0.75) continue; const l = (data[i * 4] * 0.35 + data[i * 4 + 1] * 0.5 + data[i * 4 + 2] * 0.15) / 255, L2 = Math.min(1, 0.3 + l * 1.7); data[i * 4] = 255 * L2 * 0.7; data[i * 4 + 1] = 255 * L2 * 0.58; data[i * 4 + 2] = 255 * Math.min(1, L2 * 0.9);
  }
  const n = w * hh; let ok = new Uint8Array(n); for (let i = 0; i < n; i++) ok[i] = data[i * 4 + 3] > 60 ? 1 : 0;
  for (let k = 0; k < 24; k++) { const o2 = ok.slice(); for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (ok[i]) continue; let r = 0, g = 0, b = 0, c = 0; for (let d = 0; d < 8; d++) { const X = x + [-1, 1, 0, 0, -1, 1, -1, 1][d], Y = y + [0, 0, -1, 1, -1, -1, 1, 1][d]; if (X < 0 || Y < 0 || X >= w || Y >= hh) continue; const j = Y * w + X; if (!ok[j]) continue; r += data[j * 4]; g += data[j * 4 + 1]; b += data[j * 4 + 2]; c++; } if (c) { data[i * 4] = r / c; data[i * 4 + 1] = g / c; data[i * 4 + 2] = b / c; o2[i] = 1; } } ok = o2; }
  let r = 0, g = 0, b = 0, c = 0; for (let i = 0; i < n; i++) if (data[i * 4 + 3] > 128) { r += data[i * 4]; g += data[i * 4 + 1]; b += data[i * 4 + 2]; c++; }
  for (let i = 0; i < n; i++) { if (!ok[i] && c) { data[i * 4] = r / c; data[i * 4 + 1] = g / c; data[i * 4 + 2] = b / c; } data[i * 4 + 3] = Math.max(3, data[i * 4 + 3]); }
  return { png: await sharp(data, { raw: { width: w, height: hh, channels: 4 } }).png().toBuffer(), lum: c ? [r / c, g / c, b / c].map(Math.round) : null };
}
