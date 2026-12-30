/**
 * (Fase 125) EL MONITO COMO MALLA 3D CON ESQUELETO (rigged mesh).
 *
 * Antes el cuerpo de bulto eran cubitos sueltos (cada uno pegado a UN hueso): al doblar un codo o una rodilla se abría
 * un hueco o se encimaban en escalones. Ahora es una malla de verdad:
 *
 *   · VÉRTICES: cada parte (torso o falda, brazos, piernas con su zapato) son anillos ovalados, uno por renglón del
 *     dibujo, unidos con triángulos y cerrados en las puntas. Su forma sale de la ropa que trae puesta.
 *   · UV: cada vértice sabe de qué cuadrito del dibujo salió, así que las rayas, el cierre, la bolsa y las agujetas
 *     siguen exactamente en su lugar al doblarse (de espaldas usa el dibujo de atrás de la ropa).
 *   · HUESOS: pelvis, torso, brazo y antebrazo, muslo, canilla y pie de cada lado. Se mueven con las mismas poses de
 *     siempre (monito3d.js): caminar, sentarse, dormir, bailar, abrazar…
 *   · PESOS: cerca de una articulación un vértice obedece a dos huesos a la vez (linear blend skinning): el codo, la
 *     rodilla, el hombro y la cintura se doblan como tela, sin huecos, y la falda se abre y se acomoda con los muslos.
 *   · MATERIAL: cada cuadrito sabe si es piel, tela, zapato o pelo (para la luz PBR del cuarto en 3D: motor3d.js).
 *
 * (Fase 126) ANATOMÍA y TELA CON PESO:
 *   · Los hombros, la cintura, el muslo, la rodilla, la pantorrilla, el tobillo, la muñeca y la mano tienen su grueso
 *     (`ancho`), no son tubos parejos.
 *   · La falda (y la orilla de cualquier prenda) cuelga: se retrasa cuando el cuerpo se mueve, se abre al bajar de un
 *     brinco y se acomoda sola (`faldaX`, `faldaZ`, `faldaV` de la pose: animador.js y andar.js).
 *
 * La malla se pinta en la misma rejilla de pixel art del monito (cada triángulo llena cuadritos, con su hondura y su
 * normal), así que sigue siendo pixel art y sirve igual en la casita que en el 3D.
 */
export const HUESOS = ["pelvis", "torso", "bi", "ai", "bd", "ad", "mi", "ci", "pi", "md", "cd", "pd"];
const HI = Object.fromEntries(HUESOS.map((h, i) => [h, i]));
/** De qué es cada cosa del monito (los mismos números que usa el motor PBR). */
export const MAT = { piel: 20, tela: 3, zapato: 21, pelo: 22, ojo: 23 };
const PARTES = [["t", ["t"]], ["bi", ["bi", "ai"]], ["bd", ["bd", "ad"]], ["pi", ["mi", "ci"]], ["pd", ["md", "cd"]]];
const LADOS = { t: 20, bi: 10, bd: 10, pi: 12, pd: 12 };
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const suave = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const HECHAS = new WeakMap();
/** La malla de un modelo (monito3d.js → modelo): se hace una vez por ropa. */
export function mallaDe(M) {
  let g = HECHAS.get(M.vox);
  if (!g) { g = armar(M); HECHAS.set(M.vox, g); }
  return g;
}

function armar(M) {
  const X = [], Y = [], Z = [], NX = [], NY = [], NZ = [], B = [], W = [], idx = [], deT = [], tex = [];
  const hy = M.cadera, ky = M.rodilla, sh = M.hombro, codo = M.codo ?? sh + 6, tob = M.pie - 1.6;
  /** Los pesos de un vértice (hasta tres huesos), según su parte y su lugar en reposo. */
  const pesos = (p, x, y) => {
    if (p === "t") {
      if (y > hy + 0.25) {
        // La falda o la orilla larga: cuelga de la pelvis y, hacia abajo, sigue a los muslos (cada lado al suyo).
        const f = suave(hy, hy + 3.2, y) * 0.96, der = suave(10.9, 14.1, x);
        return [HI.pelvis, 1 - f, HI.mi, f * (1 - der), HI.md, f * der];
      }
      const f = suave(hy - 0.2, hy - 4.2, y);
      return [HI.torso, f, HI.pelvis, 1 - f, 0, 0];
    }
    if (p === "bi" || p === "bd") {
      const a = HI[p], b = HI[p === "bi" ? "ai" : "ad"], f = suave(codo - 1.1, codo + 1.1, y), t = (1 - suave(sh - 0.4, sh + 1.5, y)) * 0.45;
      return [a, (1 - f) * (1 - t), b, f, HI.torso, (1 - f) * t];
    }
    const d = p === "pd", m = HI[d ? "md" : "mi"], c = HI[d ? "cd" : "ci"], q = HI[d ? "pd" : "pi"];
    if (y > ky + 2.6) { const f = suave(tob - 0.7, tob + 0.5, y); return [c, 1 - f, q, f, 0, 0]; }
    const f = suave(ky - 1.35, ky + 1.35, y), t = (1 - suave(hy - 0.2, hy + 1.8, y)) * 0.4;
    return [m, (1 - f) * (1 - t), c, f, HI.pelvis, (1 - f) * t];
  };
  const vert = (p, x, y, z, nx, ny, nz) => {
    const w = pesos(p, x, y), l = Math.hypot(nx, ny, nz) || 1;
    X.push(x); Y.push(y); Z.push(z); NX.push(nx / l); NY.push(ny / l); NZ.push(nz / l);
    B.push(w[0], w[2], w[4]); W.push(w[1], w[3], w[5]);
    return X.length - 1;
  };
  PARTES.forEach(([p, hs], ip) => {
    // El dibujo de esa parte, cuadrito por cuadrito (medio cuadrito del monito), y lo hondo de cada renglón.
    const vox = M.vox.filter((v) => hs.includes(v.h)), col = new Map(), filas = new Map();
    for (const v of vox) {
      const r = Math.round(v.y * 2), c = Math.round(v.x * 2), k = r * 64 + c;
      if (!col.has(k)) col.set(k, v);
      let f = filas.get(r); if (!f) filas.set(r, (f = { cs: new Set(), z0: 1e9, z1: -1e9 }));
      f.cs.add(c); if (v.z < f.z0) f.z0 = v.z; if (v.z + v.s > f.z1) f.z1 = v.z + v.s;
    }
    tex.push({ p, col, atras: M.espaldaPx && p === "t" ? M.espaldaPx : null });
    const rs = [...filas.keys()].sort((a, b) => a - b), N = LADOS[p];
    // Los tramos de cada renglón (casi siempre uno) → anillos.
    const anillos = rs.map((r) => {
      const f = filas.get(r), cs = [...f.cs].sort((a, b) => a - b), L = [];
      let a = cs[0], b = cs[0];
      for (let i = 1; i <= cs.length; i++) { if (cs[i] === b + 1) { b = cs[i]; continue; } L.push({ r, a, b, cx: (a + b + 1) / 4, rx: (b - a + 1) / 4, cz: (f.z0 + f.z1) / 2, rz: (f.z1 - f.z0) / 2 }); a = b = cs[i]; }
      return L;
    });
    // Cada anillo con el de abajo que más se le encima.
    for (let i = 0; i < anillos.length; i++) for (const A of anillos[i]) {
      let m = null, q = 0;
      if (rs[i + 1] === rs[i] + 1) for (const D of anillos[i + 1]) { const s = Math.min(A.b, D.b) - Math.max(A.a, D.a); if (!D.arr && s >= q) { q = s; m = D; } }
      A.aba = m; if (m) m.arr = A;
    }
    // Suavizar tantito la silueta (sin tocar los cambios de verdad: el puño, la orilla de la falda, la suela).
    for (const L of anillos) for (const A of L) for (const k of ["cx", "rx", "cz", "rz"]) {
      const u = A.arr?.[k] ?? A[k], d = A.aba?.[k] ?? A[k];
      A[k + "s"] = Math.abs(u - A[k]) < 0.6 && Math.abs(d - A[k]) < 0.6 ? (u + 2 * A[k] + d) / 4 : A[k];
    }
    // Lo que el dibujo de frente no dice: la forma de perfil (el pecho, la cintura, el muslo, la pantorrilla) y un pelito
    // más de cuerpo parejo, para que de lado no se vea como una tabla.
    const perfil = (y) => {
      if (p === "t") { const pecho = Math.exp(-(((y - (sh + 4.2)) / 3.2) ** 2)), cintura = Math.exp(-(((y - (hy - 3.4)) / 2) ** 2)), cad = Math.exp(-(((y - hy) / 2.2) ** 2)); return [1.12 + 0.12 * pecho - 0.05 * cintura + 0.1 * cad, -0.3 * pecho + 0.12 * cad]; }
      if (p[0] === "p") { const muslo = 1 - suave(hy, ky + 1, y), pan = Math.exp(-(((y - (ky + 3)) / 2) ** 2)); return [1.06 + 0.2 * muslo + 0.08 * pan, 0.12 * pan]; }
      return [1.1 + 0.12 * (1 - suave(sh, codo, y)), 0];
    };
    // (Fase 126) Y de frente: el grueso de cada tramo (cuánto por lo que mide en el dibujo).
    const yFin = rs[rs.length - 1] * 0.5, lomo = (y, c, s) => Math.exp(-(((y - c) / s) ** 2));
    const ancho = (y) => {
      if (p === "t") return y > hy + 0.4 ? 1 : 1 + 0.035 * lomo(y, sh + 1.2, 1.4) - 0.075 * lomo(y, hy - 3.2, 1.9) + 0.02 * lomo(y, hy, 1.4);
      if (p[0] === "p") return y > tob - 0.2 ? 1 : 1 + 0.1 * lomo(y, hy + 2, 2.4) - 0.09 * lomo(y, ky, 1.1) + 0.09 * lomo(y, ky + 2.6, 1.6) - 0.15 * lomo(y, tob - 0.4, 1.3);
      return 1 + 0.13 * lomo(y, sh + 0.8, 1.5) - 0.07 * lomo(y, codo, 1) + 0.07 * lomo(y, codo + 1.7, 1.3) - 0.2 * lomo(y, yFin - 1.9, 0.75) + 0.1 * lomo(y, yFin - 0.5, 0.7);
    };
    const G0 = 0.2;
    const aro = (A, y, e, ny0) => {
      const [kz, dz] = perfil(y), an = ancho(y);
      const ini = X.length, u = A.arr || A, d = A.aba || A, pend = d === u ? 0 : -(d.rxs - u.rxs) / (((d.r - u.r) * 0.5) || 1);
      for (let s = 0; s < N; s++) {
        const t = (s / N) * Math.PI * 2, co = Math.cos(t), si = Math.sin(t);
        vert(p, A.cxs + (A.rxs * an + G0) * e * co, y, A.czs + dz + (A.rzs * kz + G0 * 0.6) * e * si, co / Math.max(0.5, A.rxs), ny0 + lim(pend, -1.2, 1.2) * 0.5 / Math.max(0.5, A.rxs), si / Math.max(0.5, A.rzs));
      }
      return ini;
    };
    const cinta = (a, b) => { for (let s = 0; s < N; s++) { const t = (s + 1) % N; idx.push(a + s, b + s, b + t, a + s, b + t, a + t); deT.push(ip, ip); } };
    const tapa = (a, A, y, ny) => { const c = vert(p, A.cxs, y, A.czs, 0, ny, 0); for (let s = 0; s < N; s++) { idx.push(a + s, c, a + ((s + 1) % N)); deT.push(ip); } };
    for (const L of anillos) for (const A of L) {
      if (A.arr) continue;
      // Desde la punta de arriba hasta la de abajo: tapa redondeada, anillos, tapa redondeada.
      let y = A.r * 0.5, ant = aro(A, y + 0.02, 0.72, -0.9);
      tapa(ant, A, y, -1);
      for (let q = A; q; q = q.aba) {
        const e = aro(q, q.r * 0.5 + 0.25, 1, 0);
        cinta(ant, e); ant = e;
        if (!q.aba) { y = q.r * 0.5 + 0.5; const f = aro(q, y - 0.02, 0.8, 0.9); cinta(ant, f); tapa(f, q, y, 1); }
      }
    }
  });
  // (Hasta dónde llega lo de arriba: si pasa de la cadera por mucho, es falda o vestido.)
  let bajo = hy; for (let i = 0; i < X.length; i++) if (B[i * 3] <= 1 && Y[i] > bajo) bajo = Y[i];
  const n = X.length, f32 = (a) => Float32Array.from(a);
  return { n, x: f32(X), y: f32(Y), z: f32(Z), nx: f32(NX), ny: f32(NY), nz: f32(NZ), b: Uint8Array.from(B), w: f32(W), idx: Uint16Array.from(idx), parte: Uint8Array.from(deT), tex, S: new Float32Array(n * 9), bajo, falda: bajo > hy + 2.4, hy, ky, sh, codo, tob };
}

/** Las matrices de los huesos en una pose (de reposo → a su lugar), sacadas de la cinemática de siempre (`xr`). */
export function esqueleto(M, xr) {
  const hz = M.zc, tob = M.pie - 1.6, sh = M.hombro, hy = M.cadera;
  const de = (h, y) => {
    const o = [12.5, y, hz], ps = [o, [13.5, y, hz], [12.5, y + 1, hz], [12.5, y, hz + 1]].map((p) => { const q = [...p]; xr(q, h); return q; });
    const [a, i, j, k] = ps, m = new Float64Array(12);
    for (let f = 0; f < 3; f++) { m[f] = i[f] - a[f]; m[3 + f] = j[f] - a[f]; m[6 + f] = k[f] - a[f]; m[9 + f] = a[f] - m[f] * o[0] - m[3 + f] * o[1] - m[6 + f] * o[2]; }
    return m;
  };
  return [de("pelvis", hy), de("torso", hy - 8), de("bi", sh), de("ai", sh + 6), de("bd", sh), de("ad", sh + 6), de("mi", hy), de("ci", M.rodilla), de("ci", tob + 1), de("md", hy), de("cd", M.rodilla), de("cd", tob + 1)];
}

/**
 * Pone la malla en su pose y la deja proyectada: por vértice X, Y (pantalla, en el mundo), Z (hondura) y su normal ya en
 * el espacio de la vista (x a la derecha, y hacia abajo, z hacia atrás). Devuelve la malla y sus orillas.
 */
export function posar(M, pose, xr, V) {
  const g = mallaDe(M), S = g.S, H = esqueleto(M, xr), re = pose.respira || 0, hy = M.cadera, sh = M.hombro;
  const { cel, ax, ay, az, cy, sy, co, si, E, ancla } = V;
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
  // (Fase 126) La tela que cuelga: cuánto se va de lado, hacia atrás y cuánto se abre (en cuadritos, en la orilla).
  const fx = pose.faldaX || 0, fz = pose.faldaZ || 0, fv = pose.faldaV || 0, vuela = fx || fz || fv, y0f = g.falda ? hy - 0.4 : hy - 3, kf = g.falda ? 1 : 0.3, mov = Math.min(1, Math.abs(fx) + Math.abs(fz) * 0.6);
  for (let i = 0; i < g.n; i++) {
    const x = g.x[i]; let y = g.y[i], z = g.z[i];
    // (Respirar: el pecho sale y los hombros suben; la cadera se queda. Es un «morph» antes de los huesos.)
    if (re && g.b[i * 3] <= 1) { const w = lim((hy - 1 - y) / Math.max(1, hy - 1 - sh), 0, 1); y -= re * 0.5 * w; z -= re * 0.4 * Math.sin(Math.PI * w); }
    let px = 0, py = 0, pz = 0, qx = 0, qy = 0, qz = 0, tx = 0, ty = 0, tz = 0;
    for (let k = 0; k < 3; k++) {
      const w = g.w[i * 3 + k]; if (!w) continue;
      const m = H[g.b[i * 3 + k]], a = g.nx[i], b = g.ny[i], c = g.nz[i];
      px += w * (m[0] * x + m[3] * y + m[6] * z + m[9]); py += w * (m[1] * x + m[4] * y + m[7] * z + m[10]); pz += w * (m[2] * x + m[5] * y + m[8] * z + m[11]);
      qx += w * (m[0] * a + m[3] * b + m[6] * c); qy += w * (m[1] * a + m[4] * b + m[7] * c); qz += w * (m[2] * a + m[5] * b + m[8] * c);
      tx += w * m[3]; ty += w * m[4]; tz += w * m[5];
    }
    if (vuela && g.b[i * 3] <= 1 && g.y[i] > y0f) {
      const w = Math.pow(lim((g.y[i] - y0f) / Math.max(0.5, g.bajo - y0f), 0, 1), 1.35) * kf, an = Math.atan2(g.nz[i], g.nx[i]), ola = Math.sin(an * 3 + fx * 2.4 + fz * 1.7) * 0.32 * mov;
      px += w * (fx + (fv + ola) * g.nx[i]); pz += w * (fz + (fv + ola) * g.nz[i]); py -= w * Math.abs(fv) * 0.35;
    }
    // Del monito al mueble y del mueble a la vista.
    const lx = (px - ax) * cel, ly = (py - ay) * cel, lz = (pz - az) * cel, wx = lx * cy - lz * sy + ancla[0], wy = ly + ancla[1], wz = lx * sy + lz * cy + ancla[2];
    const A = wx * co - wz * si, D = wx * si + wz * co, Yp = wy - D * E, ux = qx * cy - qz * sy, uz = qx * sy + qz * cy, nx = ux * co - uz * si, nz = ux * si + uz * co, l = Math.hypot(nx, qy, nz) || 1, o = i * 9, vx = tx * cy - tz * sy, vz = tx * sy + tz * cy;
    S[o] = A; S[o + 1] = Yp; S[o + 2] = D; S[o + 3] = nx / l; S[o + 4] = qy / l; S[o + 5] = nz / l;
    S[o + 6] = vx * co - vz * si; S[o + 7] = ty; S[o + 8] = vx * si + vz * co;   // (hacia dónde quedó «abajo»: para los pliegues)
    if (A < X0) X0 = A; if (A > X1) X1 = A; if (Yp < Y0) Y0 = Yp; if (Yp > Y1) Y1 = Yp;
  }
  return { g, X0, X1, Y0, Y1 };
}

/**
 * El MAPA DE NORMALES de la ropa: los pliegues, en el lugar de la tela (se mueven con ella). La cintura y las axilas de
 * lo de arriba, las mangas en el codo y en el puño, el pantalón en la rodilla y sobre el zapato, y las tablas de la
 * falda. Los del codo y la rodilla se marcan más mientras más doblados.
 */
const FO = [0, 0], gau = (d, s) => Math.exp(-((d / s) ** 2));
function arrugas(g, p, u, v, D) {
  let a = 0, b = 0;
  if (p === "t") {
    const du = u - 12.5, s = du < 0 ? -1 : 1, q = Math.abs(du);
    if (v > g.hy + 0.4) { const k = suave(g.hy, g.hy + 4, v); a = 0.75 * k * Math.sin(u * 2.35 + v * 0.12); }
    else {
      const ci = gau(v - (g.hy - 1.6), 2.1), ax = gau(v - (g.sh + 3.6), 2.6) * suave(1.2, 4, q);
      b = 0.62 * ci * Math.sin((v + q * 0.28) * 3.1) + 0.42 * ax * Math.sin((v - g.sh + q * 0.95) * 2.6);
      a = 0.3 * ax * s * Math.sin((v - g.sh + q * 0.95) * 2.6) + 0.22 * ci * Math.sin(u * 1.7);
    }
  } else if (p[0] === "b") {
    const cd = Math.min(1, (D[p === "bi" ? "codoI" : "codoD"] || 0) / 70), k = gau(v - g.codo, 1.9) * (0.4 + 0.75 * cd), pu = gau(v - (g.codo + 3.4), 1.1) * 0.4;
    b = (k + pu) * Math.sin(v * 3.6 + u * 1.1);
  } else {
    const rd = Math.min(1, (D[p === "pi" ? "rodI" : "rodD"] || 0) / 70), k = gau(v - g.ky, 1.8) * (0.28 + 0.75 * rd), ba = v < g.tob ? gau(v - (g.tob - 1), 1.5) * 0.6 : 0, ing = gau(v - (g.hy + 1), 1.4) * 0.34;
    if (v > g.tob + 0.2) return null;
    b = (k + ba) * Math.sin(v * 3.3 + u * 0.9) + ing * Math.sin((v + Math.abs(u - 12.5) * 0.6) * 3);
    a = 0.12 * Math.sin(u * 2.2 + v * 0.4);
  }
  FO[0] = a; FO[1] = b;
  return FO;
}

/** Llena los cuadritos: por cada uno, el triángulo más cercano: `pon(k, Z, nx, ny, nz, voxel, y en reposo)`. */
export function rasterizarMalla(g, OX, OY, cp, W, H, zb, pon, dobla = {}) {
  const S = g.S, I = g.idx;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 9, b = I[t + 1] * 9, c = I[t + 2] * 9;
    const ax = (S[a] - OX) / cp, ay = (S[a + 1] - OY) / cp, bx = (S[b] - OX) / cp, by = (S[b + 1] - OY) / cp, cx = (S[c] - OX) / cp, cy = (S[c + 1] - OY) / cp;
    const ar = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(ar) < 1e-6) continue;
    const i0 = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 0.5)), i1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx) - 0.5)), j0 = Math.max(0, Math.floor(Math.min(ay, by, cy) - 0.5)), j1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy) - 0.5));
    const T = g.tex[g.parte[t / 3]], va = I[t], vb = I[t + 1], vc = I[t + 2];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = i + 0.5, y = j + 0.5, w0 = ((bx - x) * (cy - y) - (cx - x) * (by - y)) / ar, w1 = ((cx - x) * (ay - y) - (ax - x) * (cy - y)) / ar, w2 = 1 - w0 - w1;
      if (w0 < -1e-4 || w1 < -1e-4 || w2 < -1e-4) continue;
      const k = j * W + i, Z = w0 * S[a + 2] + w1 * S[b + 2] + w2 * S[c + 2];
      if (Z >= zb[k]) continue;
      // Su cuadrito del dibujo (UV): el lugar en reposo; si justo ahí no hay (la orilla), el de junto.
      const u = w0 * g.x[va] + w1 * g.x[vb] + w2 * g.x[vc], v = w0 * g.y[va] + w1 * g.y[vb] + w2 * g.y[vc], zr = w0 * g.nz[va] + w1 * g.nz[vb] + w2 * g.nz[vc];
      const r = Math.floor(v * 2), q = Math.floor(u * 2);
      let vx = null;
      for (const [dr, dc] of CERCA) { vx = T.col.get((r + dr) * 64 + q + dc); if (vx) break; }
      if (!vx) continue;
      zb[k] = Z;
      let nx = w0 * S[a + 3] + w1 * S[b + 3] + w2 * S[c + 3], ny = w0 * S[a + 4] + w1 * S[b + 4] + w2 * S[c + 4], nz = w0 * S[a + 5] + w1 * S[b + 5] + w2 * S[c + 5];
      const F = vx.piel ? null : arrugas(g, T.p, u, v, dobla);
      if (F) {
        // (El mapa de normales de la tela, en su base: «abajo» de la tela y su través.)
        const bx2 = w0 * S[a + 6] + w1 * S[b + 6] + w2 * S[c + 6], by2 = w0 * S[a + 7] + w1 * S[b + 7] + w2 * S[c + 7], bz2 = w0 * S[a + 8] + w1 * S[b + 8] + w2 * S[c + 8];
        const tx = by2 * nz - bz2 * ny, ty = bz2 * nx - bx2 * nz, tz = bx2 * ny - by2 * nx;
        nx += F[0] * tx + F[1] * bx2; ny += F[0] * ty + F[1] * by2; nz += F[0] * tz + F[1] * bz2;
      }
      const l = Math.hypot(nx, ny, nz) || 1;
      pon(k, Z, nx / l, ny / l, nz / l, vx, v, T.atras && zr > 0.15 ? T.atras.get(r * 64 + q) || null : null, u, T.p);
    }
  }
}
const CERCA = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [0, -2], [0, 2], [-1, -1], [-1, 1], [1, -1], [1, 1], [-2, 0], [2, 0], [0, -3], [0, 3]];
