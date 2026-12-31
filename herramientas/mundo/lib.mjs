/** (Fase 131) Lo común para preparar los modelos del mundo: leer un glb/gltf, juntarlo en mallas planas, bajarle triángulos,
 *  meter sus texturas en un atlas y guardarlo comprimido (meshopt + webp). Se corre en la compu; no se publica. */
import { NodeIO, Document } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression, EXTTextureWebP } from "@gltf-transform/extensions";
import { quantize, reorder } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import { MeshoptDecoder, MeshoptEncoder } from "meshopt-viejo";   // (el compresor de la 0.22 es el que entiende gltf-transform)
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
const calla = console.debug; console.debug = (...a) => (/prune/.test(a[0]) ? 0 : calla(...a));
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
export { sharp, MeshoptEncoder, MeshoptSimplifier };
export const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

const apli = (m, x, y, z, w) => [m[0] * x + m[4] * y + m[8] * z + m[12] * w, m[1] * x + m[5] * y + m[9] * z + m[13] * w, m[2] * x + m[6] * y + m[10] * z + m[14] * w];
export const huella = (b) => createHash("md5").update(b).digest("hex").slice(0, 10);

/** Todas las piezas de un modelo, ya en su lugar (sin nodos): [{ nodo, nombre, mat, pos, nor, uv, col, idx }] */
export async function leer(ruta) {
  const doc = await io.read(ruta), L = [];
  for (const n of doc.getRoot().listNodes()) {
    const me = n.getMesh(); if (!me) continue;
    const M = n.getWorldMatrix(), det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]);
    let ruta2 = n.getName(); for (let p = n.getParentNode?.(); p; p = p.getParentNode?.()) ruta2 = p.getName() + "/" + ruta2;
    for (const p of me.listPrimitives()) {
      const P = p.getAttribute("POSITION"), N = p.getAttribute("NORMAL"), U = p.getAttribute("TEXCOORD_0"), C = p.getAttribute("COLOR_0"), n0 = P.getCount();
      const pos = new Float32Array(n0 * 3), nor = new Float32Array(n0 * 3), uv = new Float32Array(n0 * 2), col = C ? new Float32Array(n0 * 3) : null, e = [];
      for (let i = 0; i < n0; i++) {
        P.getElement(i, e); pos.set(apli(M, e[0], e[1], e[2], 1), i * 3);
        if (N) { N.getElement(i, e); const v = apli(M, e[0], e[1], e[2], 0), l = Math.hypot(...v) || 1; nor.set([v[0] / l, v[1] / l, v[2] / l], i * 3); }
        if (U) { U.getElement(i, e); uv.set([e[0], e[1]], i * 2); }
        if (C) { C.getElement(i, e); col.set([e[0], e[1], e[2]], i * 3); }
      }
      let idx = p.getIndices() ? new Uint32Array(p.getIndices().getArray()) : Uint32Array.from({ length: n0 }, (_, i) => i);
      if (det < 0) { idx = idx.slice(); for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } }
      const m = p.getMaterial(), tex = (t) => (t ? Buffer.from(t.getImage()) : null);
      L.push({ nodo: n.getName(), ruta: ruta2, nombre: me.getName(), pos, nor: N ? nor : normales(pos, idx), uv, col, idx, mat: m ? { n: m.getName(), col: m.getBaseColorFactor(), tex: tex(m.getBaseColorTexture()), mr: tex(m.getMetallicRoughnessTexture()), nm: tex(m.getNormalTexture()), met: m.getMetallicFactor(), rug: m.getRoughnessFactor(), alfa: m.getAlphaMode() } : { n: "", col: [1, 1, 1, 1], tex: null, met: 0, rug: 0.8, alfa: "OPAQUE" } });
    }
  }
  return L;
}
export function normales(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k] += x; n[k + 1] += y; n[k + 2] += z; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
/** Junta varias piezas en una malla (cada una puede traer su `col` y su `uv` ya acomodados). */
export function juntar(L) {
  const nv = L.reduce((a, p) => a + p.pos.length / 3, 0), ni = L.reduce((a, p) => a + p.idx.length, 0), hay = L.some((p) => p.col);
  const r = { pos: new Float32Array(nv * 3), nor: new Float32Array(nv * 3), uv: new Float32Array(nv * 2), col: hay ? new Float32Array(nv * 3).fill(1) : null, idx: new Uint32Array(ni) };
  let v = 0, k = 0;
  for (const p of L) { r.pos.set(p.pos, v * 3); r.nor.set(p.nor, v * 3); r.uv.set(p.uv, v * 2); if (p.col) r.col.set(p.col, v * 3); for (let i = 0; i < p.idx.length; i++) r.idx[k + i] = p.idx[i] + v; v += p.pos.length / 3; k += p.idx.length; }
  return r;
}
export const caja = (pos) => { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { if (pos[i + k] < a[k]) a[k] = pos[i + k]; if (pos[i + k] > b[k]) b[k] = pos[i + k]; } return [a, b]; };
export const mover = (m, dx, dy, dz, s = 1, giro = 0) => { const c = Math.cos(giro), q = Math.sin(giro); for (let i = 0; i < m.pos.length; i += 3) { const x = (m.pos[i] + dx) * s, y = (m.pos[i + 1] + dy) * s, z = (m.pos[i + 2] + dz) * s; m.pos[i] = x * c + z * q; m.pos[i + 1] = y; m.pos[i + 2] = -x * q + z * c; const nx = m.nor[i], nz = m.nor[i + 2]; m.nor[i] = nx * c + nz * q; m.nor[i + 2] = -nx * q + nz * c; } return m; };
export const copia = (m) => ({ ...m, pos: m.pos.slice(), nor: m.nor.slice(), uv: m.uv.slice(), col: m.col?.slice() || null, idx: m.idx.slice() });
/** Quita los vértices que ya nadie usa. */
export function compacta(m) {
  const mapa = new Int32Array(m.pos.length / 3).fill(-1); let n = 0; const idx = new Uint32Array(m.idx.length);
  for (let i = 0; i < m.idx.length; i++) { const v = m.idx[i]; if (mapa[v] < 0) mapa[v] = n++; idx[i] = mapa[v]; }
  const r = { ...m, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), col: m.col ? new Float32Array(n * 3) : null, idx };
  for (let v = 0; v < mapa.length; v++) { const q = mapa[v]; if (q < 0) continue; for (let k = 0; k < 3; k++) { r.pos[q * 3 + k] = m.pos[v * 3 + k]; r.nor[q * 3 + k] = m.nor[v * 3 + k]; if (r.col) r.col[q * 3 + k] = m.col[v * 3 + k]; } r.uv[q * 2] = m.uv[v * 2]; r.uv[q * 2 + 1] = m.uv[v * 2 + 1]; }
  return r;
}
/** Suelda vértices iguales (misma posición, normal parecida y uv). */
export function soldar(m, ep = 1e-4, en = 0.12, eu = 1 / 4096) {
  const H = new Map(), n = m.pos.length / 3, mapa = new Uint32Array(n);
  for (let v = 0; v < n; v++) {
    const k = [m.pos[v * 3] / ep, m.pos[v * 3 + 1] / ep, m.pos[v * 3 + 2] / ep, m.nor[v * 3] / en, m.nor[v * 3 + 1] / en, m.nor[v * 3 + 2] / en, m.uv[v * 2] / eu, m.uv[v * 2 + 1] / eu, m.col ? m.col[v * 3] * 9 : 0, m.col ? m.col[v * 3 + 1] * 9 : 0].map(Math.round).join();
    const q = H.get(k); if (q == null) { H.set(k, v); mapa[v] = v; } else mapa[v] = q;
  }
  const L = []; for (let i = 0; i < m.idx.length; i += 3) { const a = mapa[m.idx[i]], b = mapa[m.idx[i + 1]], c = mapa[m.idx[i + 2]]; if (a !== b && b !== c && a !== c) L.push(a, b, c); }
  return compacta({ ...m, idx: Uint32Array.from(L) });
}
/** Baja a `tris` triángulos cuidando la silueta, las normales y las uv. `brusco`: si no llega, corta por cuadrícula. */
export function bajar(m, tris, { brusco = false, err = 1, uv = 1, orilla = false } = {}) {
  const meta = Math.max(3, Math.round(tris) * 3); if (m.idx.length <= meta) return copia(m);
  const nv = m.pos.length / 3, na = m.col ? 8 : 5, at = new Float32Array(nv * na);
  for (let v = 0; v < nv; v++) { at.set([m.nor[v * 3], m.nor[v * 3 + 1], m.nor[v * 3 + 2], m.uv[v * 2], m.uv[v * 2 + 1]], v * na); if (m.col) at.set([m.col[v * 3], m.col[v * 3 + 1], m.col[v * 3 + 2]], v * na + 5); }
  const W = m.col ? [0.4, 0.4, 0.4, uv, uv, 0.6, 0.6, 0.6] : [0.4, 0.4, 0.4, uv, uv];
  let [idx] = MeshoptSimplifier.simplifyWithAttributes(m.idx, m.pos, 3, at, na, W, null, meta, err, orilla ? ["LockBorder"] : []);
  if (idx.length > meta * 1.25) { [idx] = MeshoptSimplifier.simplify(m.idx, m.pos, 3, meta, err); }
  if (brusco && idx.length > meta * 1.25) for (const k of [1, 1.4, 2, 3]) { const [q] = MeshoptSimplifier.simplifySloppy(m.idx, m.pos, 3, null, Math.min(m.idx.length, Math.round((meta * k) / 3) * 3), err); if (q.length > meta * 0.4) { if (q.length < idx.length) idx = q; break; } }
  return compacta({ ...m, idx });
}
/** Acomoda imágenes cuadradas en un atlas (repisas). E: [{ k, tam }] → { lado, L: {k: [x,y,tam]} } */
export function acomoda(E, lado, alto = lado) {
  const L = {}; let x = 0, y = 0, h = 0;
  for (const e of [...E].sort((a, b) => b.tam - a.tam)) { if (x + e.tam > lado) { x = 0; y += h; h = 0; } if (y + e.tam > alto) throw new Error("no cabe en el atlas: " + e.k); L[e.k] = [x, y, e.tam]; x += e.tam; h = Math.max(h, e.tam); }
  return { lado, alto, L, usado: y + h };
}
/** Guarda mallas en un glb comprimido. mallas: [{ n, m, mat }]; mats: { nombre: { tex, nm, alfa, corte } } (tex: webp/jpg Buffer) */
export async function guardar(ruta, mallas, mats = {}, extras = null) {
  mkdirSync(dirname(ruta), { recursive: true });
  const doc = new Document(), buf = doc.createBuffer(), es = doc.createScene(), M = {}, T = new Map();
  doc.createExtension(EXTTextureWebP).setRequired(true);
  const tex = (b) => { if (!b) return null; const k = huella(b); if (!T.has(k)) T.set(k, doc.createTexture(k).setImage(new Uint8Array(b)).setMimeType("image/webp")); return T.get(k); };
  for (const [k, d] of Object.entries(mats)) { const m = (M[k] = doc.createMaterial(k).setMetallicFactor(d.met ?? 0).setRoughnessFactor(d.rug ?? 0.9)); if (d.tex) m.setBaseColorTexture(tex(d.tex)); if (d.nm) m.setNormalTexture(tex(d.nm)); if (d.mr) m.setMetallicRoughnessTexture(tex(d.mr)); if (d.alfa) m.setAlphaMode(d.alfa).setAlphaCutoff(d.corte ?? 0.5); if (d.doble) m.setDoubleSided(true); if (d.col) m.setBaseColorFactor(d.col); }
  let tris = 0;
  for (const { n, m, mat } of mallas) {
    const p = doc.createPrimitive().setIndices(doc.createAccessor().setType("SCALAR").setArray(m.pos.length / 3 < 65536 ? Uint16Array.from(m.idx) : m.idx).setBuffer(buf));
    p.setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(m.pos).setBuffer(buf)); p.setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(m.nor).setBuffer(buf)); p.setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(m.uv).setBuffer(buf));
    if (m.col) p.setAttribute("COLOR_0", doc.createAccessor().setType("VEC3").setArray(m.col).setBuffer(buf));
    if (mat) p.setMaterial(M[mat]);
    tris += m.idx.length / 3;
    es.addChild(doc.createNode(n).setMesh(doc.createMesh(n).addPrimitive(p)));
  }
  if (extras) es.setExtras(extras);
  await doc.transform(reorder({ encoder: MeshoptEncoder }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12, quantizeColor: 8 }));
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  await io.write(ruta, doc);
  return tris;
}
export const webp = (s, q = 78) => s.webp({ quality: q, alphaQuality: 90, effort: 6 }).toBuffer();
