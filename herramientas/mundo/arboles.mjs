/** (Fase 131) LOS ÁRBOLES: de los escaneados de Poly Haven (CC0, millones de triángulos) a unos 2,500 de cerca y 500 de lejos.
 *  El tronco y las ramas se aligeran; las hojas se agrupan en racimos (k-medias) y cada racimo es una tarjeta con el racimo de
 *  verdad horneado del mismo árbol. Todo usa UNA imagen (arboles.webp): cada especie cuesta una sola llamada de dibujo. */
import { openSync, readSync, readFileSync, closeSync, statSync, writeFileSync } from "node:fs";
import { compacta, juntar, soldar, bajar, normales, guardar, sharp, caja, io } from "./lib.mjs"; import { horno } from "./horno.mjs"; import { sangra } from "./plantas-util.mjs";
const [, , PH, A, TMP] = process.argv, VER = process.env.VER;
let semilla = 7; const az = () => { semilla = (Math.imul(semilla, 1103515245) + 12345) & 0x7fffffff; return semilla / 0x7fffffff; };
/** Lee sólo lo que se pide de un gltf con su .bin aparte (hay de casi un giga). */
function abre(n) {
  const d = `${PH}/${n}`, j = JSON.parse(readFileSync(`${d}/${n}.gltf`)), fd = openSync(`${d}/${n}.bin`, "r"), CT = { 5126: [Float32Array, 4], 5125: [Uint32Array, 4], 5123: [Uint16Array, 2], 5121: [Uint8Array, 1] }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const acc = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], [T, b] = CT[a.componentType], c = NC[a.type], l = a.count * c * b, o = (v.byteOffset || 0) + (a.byteOffset || 0); if (v.byteStride && v.byteStride !== c * b) throw new Error("intercalado"); const u = new ArrayBuffer(l), w = new Uint8Array(u); let k = 0; while (k < l) k += readSync(fd, w, k, Math.min(l - k, 1 << 28), o + k) ; return new T(u); };
  const P = []; for (const no of j.nodes) if (no.mesh != null) for (const p of j.meshes[no.mesh].primitives) P.push({ nodo: no.name, mat: j.materials[p.material].name, tex: j.materials[p.material].pbrMetallicRoughness?.baseColorTexture?.index, n: j.accessors[p.indices].count / 3, lee: () => ({ pos: acc(p.attributes.POSITION), nor: acc(p.attributes.NORMAL), uv: p.attributes.TEXCOORD_0 == null ? new Float32Array(j.accessors[p.attributes.POSITION].count * 2).fill(0.5) : acc(p.attributes.TEXCOORD_0), idx: Uint32Array.from(acc(p.indices)), col: null }) });
  return { P, img: (t) => `${d}/${decodeURIComponent(j.images[j.textures[t].source].uri)}`, cierra: () => closeSync(fd) };
}
const LADO = 2048, CEL = 512;
// Especies: escala, cuántas tarjetas de cerca y de lejos, de qué tamaño, tipo de hoja; celdas del atlas: corteza (fila 0-1), racimos.
const ESP = {
  pino1: { f: "pine_tree_01", nodo: "_a_", con: true, esc: 1, N: [230, 64], t: 1.55, tr: 1100, cor: 0, hoj: 5 }, pino2: { f: "pine_tree_01", nodo: "_b_", con: true, esc: 1, N: [190, 54], t: 1.55, tr: 950, cor: 0, hoj: 5 }, pino3: { f: "pine_tree_01", nodo: "_c_", con: true, esc: 1.05, N: [215, 60], t: 1.55, tr: 1050, cor: 0, hoj: 5 },
  abeto1: { f: "fir_tree_01", nodo: "_a_", con: true, esc: 1.1, N: [270, 76], t: 1.7, tr: 900, cor: 1, hoj: 6 }, abeto2: { f: "fir_tree_01", nodo: "_b_", con: true, esc: 1, N: [220, 62], t: 1.7, tr: 800, cor: 1, hoj: 6 }, abeto3: { f: "fir_tree_01", nodo: "_c_", con: true, esc: 1, N: [120, 36], t: 1.7, tr: 800, cor: 1, hoj: 6 },
  viejo1: { f: "island_tree_02", nodo: ".", esc: 2.6, N: [130, 44], t: 2.3, tr: 1700, cor: 2, hoj: 7 }, viejo2: { f: "island_tree_01", nodo: ".", esc: 2.3, N: [140, 46], t: 2.3, tr: 1700, cor: 2, hoj: 7 }, viejo3: { f: "island_tree_03", nodo: ".", esc: 2.6, N: [90, 32], t: 2.0, tr: 1300, cor: 2, hoj: 7 },
  fresno: { f: "tree_small_02", nodo: ".", esc: 2.1, N: [140, 46], t: 2.0, tr: 1300, cor: 3, hoj: 8 }, jacaranda: { f: "jacaranda_tree", nodo: ".", esc: 0.62, N: [260, 80], t: 2.2, tr: 1700, cor: 4, hoj: 9 },
  seco1: { f: "island_tree_01", nodo: ".", esc: 2.5, N: [0, 0], t: 1, tr: 1900, cor: 2, hoj: 7, seco: true }, seco2: { f: "pine_tree_01", nodo: "_b_", con: true, esc: 0.95, N: [0, 0], t: 1, tr: 1100, cor: 0, hoj: 5, seco: true },
};
/** Quita los picos (triángulos larguísimos) que deja el aligerado brusco, y si el tronco no bajó lo suficiente, lo baja a la mala. */
const poda = (r, m, meta, tronco) => {
  if (tronco) { if (r.idx.length / 3 > meta * 1.8) r = bajar(m, meta, { uv: 0.02, brusco: true }); return r; }
  const c = caja(m.pos), lim = (c[1][1] - c[0][1]) * 0.13, L = [], d = (a, b) => Math.hypot(r.pos[a * 3] - r.pos[b * 3], r.pos[a * 3 + 1] - r.pos[b * 3 + 1], r.pos[a * 3 + 2] - r.pos[b * 3 + 2]);
  for (let i = 0; i < r.idx.length; i += 3) { const [a, b, e] = r.idx.slice(i, i + 3), l = [d(a, b), d(b, e), d(e, a)].sort((x, y) => x - y); if (l[2] < lim && l[0] < lim * 0.35) L.push(a, b, e); }
  return compacta({ ...r, idx: Uint32Array.from(L) });
};
const celda = (i) => [(i % 4) * CEL, (i >> 2) * CEL];
const SOLO = process.env.SOLO?.split(","), CAP = {}, MALLAS = {}, INFO = {}, porF = {};
for (const [k, e] of Object.entries(ESP)) if (!SOLO || SOLO.includes(k)) (porF[e.f] ||= []).push(k);
const tri = (v) => { const q = Math.abs(v) % 2; return q > 1 ? 2 - q : q; };
for (const [f, ks] of Object.entries(porF)) {
  const g = abre(f);
  for (const k of ks) {
    const e = ESP[k], re = new RegExp(e.nodo), P = g.P.filter((p) => re.test(p.nodo)), H = P.filter((p) => /leaves|twig/.test(p.mat)), T = P.filter((p) => !/leaves|twig/.test(p.mat));
    // ── Tronco y ramas ──
    const [cx, cy] = celda(e.cor), PT = [];
    for (const p of T) {
      const m = p.lee(), tronco = /trunk|island_tree_0\d$/.test(p.mat); if (/branches$/.test(p.mat) && !/dead/.test(p.mat) && p.n > 300e3) { /* ramitas finísimas: sólo la quinta parte más gruesa */ }
      if (tronco) CAP["c" + e.cor] ||= { ruta: g.img(p.tex), cel: e.cor };
      for (let i = 0; i < m.uv.length; i += 2) { const u = tronco ? Math.min(1, Math.max(0, m.uv[i])) : tri(m.uv[i]) * 0.3 + 0.35, v = tronco ? Math.min(1, Math.max(0, m.uv[i + 1])) : tri(m.uv[i + 1]) * 0.3 + 0.35; m.uv[i] = (cx + 3 + u * (CEL - 6)) / LADO; m.uv[i + 1] = (cy + 3 + v * (CEL - 6)) / LADO; }
      PT.push({ m, n: p.n, tronco });
    }
    for (const q of PT) { q.m = soldar(q.m, 1e-3, 9, q.tronco ? 1 / 1024 : 1 / 64); q.m.nor = normales(q.m.pos, q.m.idx); }
    const uneT = (tt, tb) => juntar(PT.map(({ m, tronco }) => poda(bajar(m, tronco ? tt : tb / Math.max(1, PT.filter((q) => !q.tronco).length), { uv: tronco ? 0.6 : 0.02, brusco: !tronco }), m, tronco ? tt : tb, tronco)));
    const t0 = uneT(e.tr * 0.6, e.tr * 0.4), t1 = uneT(e.tr * 0.16, e.tr * 0.08);
    // ── Hojas: centros de una muestra de triángulos ──
    const S = []; for (const p of H) { const m = p.lee(), paso = Math.max(1, Math.floor(m.idx.length / 3 / 50000)); for (let i = 0; i < m.idx.length / 3; i += paso) { const a = m.idx[i * 3] * 3; S.push(m.pos[a], m.pos[a + 1], m.pos[a + 2]); } p.m = m; }
    const ns = S.length / 3, todo = caja(new Float32Array(S)), eje = [0, 0]; { let s = 0; for (let i = 0; i < ns; i++) { eje[0] += S[i * 3]; eje[1] += S[i * 3 + 2]; s++; } eje[0] /= s; eje[1] /= s; } if (e.con) { eje[0] = 0; eje[1] = 0; }
    const grupos = (N) => {   // k-medias (con centros iniciales bien repartidos)
      const C = new Float32Array(N * 3), q = new Int32Array(ns), D = new Float32Array(ns).fill(1e9); let i0 = Math.floor(az() * ns);
      for (let c = 0; c < N; c++) { C.set(S.slice(i0 * 3, i0 * 3 + 3), c * 3); let mx = -1; for (let i = 0; i < ns; i++) { const d = (S[i * 3] - C[c * 3]) ** 2 + (S[i * 3 + 1] - C[c * 3 + 1]) ** 2 + (S[i * 3 + 2] - C[c * 3 + 2]) ** 2; if (d < D[i]) { D[i] = d; q[i] = c; } if (D[i] * (0.6 + 0.4 * az()) > mx) { mx = D[i]; i0 = i; } } }
      for (let it = 0; it < 5; it++) { const A2 = new Float64Array(N * 4); for (let i = 0; i < ns; i++) { let b = 1e9, bi = 0; for (let c = 0; c < N; c++) { const x = S[i * 3] - C[c * 3], y = S[i * 3 + 1] - C[c * 3 + 1], z = S[i * 3 + 2] - C[c * 3 + 2], d = x * x + y * y + z * z; if (d < b) { b = d; bi = c; } } q[i] = bi; A2[bi * 4] += S[i * 3]; A2[bi * 4 + 1] += S[i * 3 + 1]; A2[bi * 4 + 2] += S[i * 3 + 2]; A2[bi * 4 + 3]++; } for (let c = 0; c < N; c++) if (A2[c * 4 + 3]) for (let j = 0; j < 3; j++) C[c * 3 + j] = A2[c * 4 + j] / A2[c * 4 + 3]; }
      const R = Array.from({ length: N }, (_, c) => ({ c: [C[c * 3], C[c * 3 + 1], C[c * 3 + 2]], n: 0, r: 0 })); for (let i = 0; i < ns; i++) { const g2 = R[q[i]]; g2.n++; g2.r += (S[i * 3] - g2.c[0]) ** 2 + (S[i * 3 + 1] - g2.c[1]) ** 2 + (S[i * 3 + 2] - g2.c[2]) ** 2; } for (const g2 of R) g2.r = Math.sqrt(g2.r / Math.max(1, g2.n)); return R.filter((g2) => g2.n > 4);
    };
    const alto = todo[1][1], bajo = todo[0][1], RAD = Math.max(todo[1][0] - todo[0][0], todo[1][2] - todo[0][2]) / 2, [hx, hy] = celda(e.hoj);
    const tarjetas = (G, dobles, crece) => {
      const V = { pos: [], nor: [], uv: [], col: [], idx: [] };
      for (const q of G) {
        const [x, y, z] = q.c, dx = x - eje[0], dz = z - eje[1], dh = Math.hypot(dx, dz) || 1e-3, rx = dx / dh, rz = dz / dh, hh = (y - bajo) / (alto - bajo || 1), L = q.r * e.t * crece * (0.9 + az() * 0.25), fase = az(), sube = e.con ? -0.18 + hh * 0.75 : 0;
        // adentro de la copa y abajo, más oscuro
        const ao = Math.min(1, 0.42 + 0.35 * Math.min(1, dh / (RAD * (e.con ? Math.max(0.25, 1.05 - hh) : 0.8))) + 0.3 * hh);
        const pone = (U, W, N) => {   // U: hacia donde crece la rama (alto de la imagen); W: a lo ancho
          const b = V.pos.length / 3; for (const [a, c, u, v] of [[-1, -1, 0, 1], [1, -1, 1, 1], [1, 1, 1, 0], [-1, 1, 0, 0]]) {
            const X = x + (U[0] * c + W[0] * a) * L, Y = y + (U[1] * c + W[1] * a) * L, Z = z + (U[2] * c + W[2] * a) * L; V.pos.push(X, Y, Z);
            const ex = X - eje[0], ey = (Y - (bajo + (alto - bajo) * 0.35)) * 0.9, ez = Z - eje[1], el = Math.hypot(ex, ey, ez) || 1; let nx = ex / el + N[0] * 0.25, ny = ey / el + 0.25, nz = ez / el + N[2] * 0.25; const nl = Math.hypot(nx, ny, nz); V.nor.push(nx / nl, ny / nl, nz / nl);
            V.uv.push((hx + 5 + u * (CEL - 10)) / LADO, (hy + 5 + v * (CEL - 10)) / LADO); V.col.push(Math.min(1, 0.35 + 0.65 * (dh / RAD)), fase, Math.max(0.3, ao - (c < 0 && e.con ? 0.12 : 0))); }
          V.idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
        if (e.con) { const ul = Math.hypot(1, sube), U = [rx / ul, sube / ul, rz / ul], W = [-rz, 0, rx], ar = [-rx * sube / ul, 1 / ul, -rz * sube / ul]; const gi = (az() - 0.5) * 0.9, c = Math.cos(gi), s = Math.sin(gi), W2 = [W[0] * c + ar[0] * s, W[1] * c + ar[1] * s, W[2] * c + ar[2] * s], A2 = [ar[0] * c - W[0] * s, ar[1] * c - W[1] * s, ar[2] * c - W[2] * s]; pone(U, W2, A2); if (dobles) pone(U, A2, W2); }
        else { const a = az() * 6.283, U0 = [Math.sin(a) * 0.45 + rx * 0.35, 0.9, Math.cos(a) * 0.45 + rz * 0.35], ul = Math.hypot(...U0), U = U0.map((v) => v / ul), b = az() * 6.283; let W = [Math.cos(b), 0, Math.sin(b)]; const d = W[0] * U[0] + W[2] * U[2]; W = [W[0] - U[0] * d, -U[1] * d, W[2] - U[2] * d]; const wl = Math.hypot(...W); W = W.map((v) => v / wl); const N = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]]; pone(U, W, N); if (dobles) pone(U, N, W); }
      }
      return { pos: Float32Array.from(V.pos), nor: Float32Array.from(V.nor), uv: Float32Array.from(V.uv), col: Float32Array.from(V.col), idx: Uint32Array.from(V.idx) };
    };
    const G0 = e.seco ? [] : grupos(e.N[0]), G1 = e.seco ? [] : grupos(e.N[1]);
    // ── La imagen del racimo: una bolita de hojas de verdad de la orilla de la copa ──
    if (e.con) CAP["h" + e.hoj] ||= { ph: e.hoj === 5 ? ["pine_sapling_small", "_a_"] : ["fir_sapling", "Cylinder069"], cel: e.hoj, brillo: e.hoj === 5 ? 1.75 : 1.05 };
    if (!CAP["h" + e.hoj] && !e.seco) {
      const OR = G0.map((q) => ({ q, v: q.n / (q.r + 0.05) * (Math.hypot(q.c[0] - eje[0], q.c[2] - eje[1]) > RAD * (e.con ? 0.3 : 0.45) ? 1 : 0.2) * (q.c[1] > bajo + (alto - bajo) * 0.25 ? 1 : 0.4) })).sort((a, b) => b.v - a.v)[0].q, r = OR.r * (k === "jacaranda" ? 1.25 : 1.75), M = [];
      for (const p of [...H, ...T.filter((q) => !/trunk|island_tree_0\d$/.test(q.mat))]) { const m = p.m || p.lee(), L = []; for (let i = 0; i < m.idx.length; i += 3) { const a = m.idx[i] * 3; if ((m.pos[a] - OR.c[0]) ** 2 + (m.pos[a + 1] - OR.c[1]) ** 2 + (m.pos[a + 2] - OR.c[2]) ** 2 < r * r) L.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); } if (L.length) { M.push({ n: H.includes(p) ? "hoja" : "rama", m: compacta({ ...m, idx: Uint32Array.from(L) }), mat: H.includes(p) ? "hoja" : "rama", img: g.img(p.tex) }); } }
      const mats = {}; for (const q of M) mats[q.mat] = { tex: await sharp(q.img).webp({ quality: 95 }).toBuffer() };
      const ru = `${TMP}/racimo${e.hoj}.glb`; await guardar(ru, M, mats);
      const dx = OR.c[0] - eje[0], dz = OR.c[2] - eje[1], dl = Math.hypot(dx, dz) || 1;
      CAP["h" + e.hoj] = { glb: `racimo${e.hoj}.glb`, cel: e.hoj, esfera: [...OR.c, r], arriba: e.con ? [dx / dl, 0.1, dz / dl] : [0, 1, 0], mira: e.con ? [0.15, 1, 0.1] : [dx / dl, 0.15, dz / dl], tris: M.reduce((a, q) => a + q.m.idx.length / 3, 0) };
      console.log("  racimo", k, "r", r.toFixed(2), CAP["h" + e.hoj].tris);
    }
    const pinta = (t) => { t.col = new Float32Array(t.pos.length); for (let i = 0; i < t.pos.length; i += 3) { const d = Math.hypot(t.pos[i] - eje[0], t.pos[i + 2] - eje[1]); t.col[i] = Math.min(0.9, Math.max(0, (t.pos[i + 1] / alto) ** 1.6 * 0.25 + (t.pos[i + 1] > bajo ? (d / RAD) * 0.5 : 0))); t.col[i + 1] = 0; t.col[i + 2] = Math.min(1, 0.55 + 0.45 * Math.min(1, t.pos[i + 1] / 1.2)) * (t.pos[i + 1] > bajo + (alto - bajo) * 0.2 ? 0.62 : 1); } return t; };
    const m0 = e.seco ? pinta(t0) : juntar([pinta(t0), tarjetas(G0, true, 1)]), m1 = e.seco ? pinta(t1) : juntar([pinta(t1), tarjetas(G1, true, 1.12)]);
    for (const m of [m0, m1]) for (let i = 0; i < m.pos.length; i++) m.pos[i] *= e.esc;
    MALLAS[k] = [{ n: k + "@0", m: m0, mat: "arbol" }, { n: k + "@1", m: m1, mat: "arbol" }];
    const c = caja(m0.pos); INFO[k] = { alto: +c[1][1].toFixed(1), rad: +((c[1][0] - c[0][0] + c[1][2] - c[0][2]) / 4).toFixed(1), con: !!e.con };
    console.log(k, "tris", m0.idx.length / 3, m1.idx.length / 3, "tronco", t0.idx.length / 3, t1.idx.length / 3, JSON.stringify(INFO[k]));
    for (const p of H) p.m = null;
  }
  g.cierra();
}
// ── Las palmeras de la playa: tronco curvo con anillos y hojas largas que se doblan (la hoja se dibuja aquí) ──
CAP.c11 = { ruta: `${PH}/../tex/${"palm"}_c.jpg`, cel: 11, svg: null };
{
  const [hx, hy] = celda(10), [cx, cy] = celda(11), n = 26; let s = "";
  for (let i = 0; i < 74; i++) { const t = i / 73, y = 500 - t * 480, l = (26 + 205 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.86)) * (0.9 + az() * 0.16), c = 34 + 40 * (1 - t); for (const d of [-1, 1]) { const x1 = 256 + d * l, y1 = y - 34 - 60 * t + az() * 10, v = az() * 26; s += `<path d="M256 ${y + 4} Q${256 + d * l * 0.5} ${y - 26 - 30 * t} ${x1} ${y1} Q${256 + d * l * 0.5} ${y - 12 - 24 * t} 256 ${y - 5}Z" fill="rgb(${62 + v + 26 * t},${104 + v + 30 * t},${38 + v * 0.6})"/>`; } }
  s += `<path d="M250 512 L254 16 L258 16 L263 512Z" fill="#a39a5a"/>`;
  CAP.h10 = { cel: 10, buf: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${s}</svg>`) };
  let r = ""; for (let i = 0; i < 34; i++) { const y = i * 15.1; r += `<rect x="0" y="${y}" width="512" height="15.5" fill="rgb(${128 + az() * 26},${112 + az() * 22},${88 + az() * 18})"/><path d="M0 ${y + 13} Q128 ${y + 8 + az() * 8} 256 ${y + 13} T512 ${y + 13}" stroke="rgb(74,62,48)" stroke-width="3.4" fill="none"/>`; } for (let i = 0; i < 260; i++) r += `<rect x="${az() * 512}" y="${az() * 512}" width="1.6" height="${6 + az() * 14}" fill="rgba(60,48,36,.35)"/>`;
  CAP.c11 = { cel: 11, buf: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${r}</svg>`) };
  for (const [k, alto, curva, nh] of [["palma1", 9.4, 2.2, 17], ["palma2", 7.2, 3.1, 15]]) {
    const hace = (seg, lados, hojas, sh) => {
      const V = { pos: [], nor: [], uv: [], col: [], idx: [] }, eje = (t) => [curva * t * t, alto * t, 0], P = (p, q, u, v, c) => { V.pos.push(...p); V.nor.push(...q); V.uv.push(u / LADO, v / LADO); V.col.push(...c); };
      for (let i = 0; i <= seg; i++) for (let j = 0; j <= lados; j++) { const t = i / seg, a = (j / lados) * 6.2832, r = 0.17 * (1 - 0.38 * t) + 0.16 * Math.exp(-t * 16), [x, y, z] = eje(t), c = Math.cos(a), s2 = Math.sin(a); P([x + c * r, y, z + s2 * r], [c, 0.05, s2], cx + 4 + (j / lados) * 500, cy + 4 + ((t * 3.99) % 1) * 500, [t * t * 0.5, 0, 0.62 + 0.38 * Math.min(1, t * 6) - 0.3 * Math.max(0, t - 0.85) / 0.15]); }
      for (let i = 0; i < seg; i++) for (let j = 0; j < lados; j++) { const a = i * (lados + 1) + j, b = a + lados + 1; V.idx.push(a, b, a + 1, a + 1, b, b + 1); }
      const [tx, ty] = eje(1);
      for (let h2 = 0; h2 < hojas; h2++) { const a = h2 * 2.39996, piso = h2 / hojas, el0 = 1.15 - piso * 1.35, L = (3.1 + az() * 0.7) * (0.85 + 0.15 * (alto / 9)), an = 0.52, dx = Math.cos(a), dz = Math.sin(a), b0 = V.pos.length / 3; let x = tx, y = ty + 0.05, r = 0, e2 = el0, fase = az();
        for (let i = 0; i <= sh; i++) { const t = i / sh; if (i) { r += (Math.cos(e2) * L) / sh; y += (Math.sin(e2) * L) / sh; e2 -= 2.15 / sh; } const w = an * (0.75 + 0.45 * Math.sin(t * Math.PI)); for (const q of [-1, 0, 1]) { const ny = Math.max(0.2, Math.cos(e2)); P([tx + dx * r - dz * w * q, y - Math.abs(q) * w * 0.34, dz * r + dx * w * q], [dx * -Math.sin(e2) * 0.6 - dz * q * 0.35, ny, dz * -Math.sin(e2) * 0.6 + dx * q * 0.35], hx + 256 + q * 248, hy + 506 - t * 498, [0.45 + 0.55 * t, fase, 0.62 + 0.38 * t]); } }
        for (let i = 0; i < sh; i++) for (const q of [0, 1]) { const A2 = b0 + i * 3 + q, B = A2 + 3; V.idx.push(A2, B, A2 + 1, A2 + 1, B, B + 1); } }
      return { pos: Float32Array.from(V.pos), nor: Float32Array.from(V.nor), uv: Float32Array.from(V.uv), col: Float32Array.from(V.col), idx: Uint32Array.from(V.idx) };
    };
    MALLAS[k] = [{ n: k + "@0", m: hace(12, 9, nh, 6), mat: "arbol" }, { n: k + "@1", m: hace(4, 5, nh - 5, 3), mat: "arbol" }]; INFO[k] = { alto: alto + 2, rad: 3.4, con: false };
  }
}
// ── El atlas ──
const h = await horno({ tmp: TMP, ph: PH }), capas = [];
for (const c of Object.values(CAP)) { const [x, y] = celda(c.cel); if (c.buf) { const b = await sharp(c.buf).png().toBuffer(); capas.push({ input: c.cel === 10 ? (await sangra(b, 512, 512)).png : b, left: x, top: y }); continue; } if (c.ruta) { capas.push({ input: await sharp(c.ruta).resize(CEL, CEL).ensureAlpha().png().toBuffer(), left: x, top: y }); continue; }
  let q;
  if (c.ph) q = await h.hornea({ u: `/ph/${c.ph[0]}/${c.ph[0]}.gltf`, nodos: c.ph[1], w: CEL - 8, h: CEL - 8, ss: 2, solido: "bark|branches", estira: true });
  else { const lado = c.esfera[3]; q = await h.hornea({ u: `/tmp/${c.glb}`, w: CEL - 8, h: CEL - 8, ss: 2, esfera: c.esfera, mira: c.mira, arriba: c.arriba, solido: "rama", caja: [c.esfera[0] - lado, c.esfera[1] - lado, c.esfera[2] - lado, c.esfera[0] + lado, c.esfera[1] + lado, c.esfera[2] + lado], margen: 0.8 }); }
  capas.push({ input: (await sangra(q.png, CEL - 8, CEL - 8, { islas: 90, brillo: c.brillo || 1, flor: c.cel === 9, suelta: c.ph ? 0 : c.cel === 9 ? 1.15 : 0.9 })).png, left: x + 4, top: y + 4 }); }
await h.cierra();
const crudo = await sharp({ create: { width: LADO, height: LADO, channels: 4, background: { r: 60, g: 70, b: 40, alpha: 0.012 } } }).composite(capas).png().toBuffer();
await sharp(crudo).toFile(`${VER}/arboles.png`); await sharp(crudo).webp({ quality: 82, alphaQuality: 90, effort: 6, exact: true }).toFile(`${A}/arboles.webp`);
await guardar(`${A}/arboles.glb`, Object.values(MALLAS).flat(), { arbol: { alfa: "MASK" } }, { info: INFO });
console.log("arboles.glb", (statSync(`${A}/arboles.glb`).size / 1e3) | 0, "k  webp", (statSync(`${A}/arboles.webp`).size / 1e3) | 0, "k"); process.exit(0);
