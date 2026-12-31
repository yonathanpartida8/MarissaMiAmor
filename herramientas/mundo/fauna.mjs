/** (Fase 131) LOS ANIMALES con su esqueleto y su animación, aligerados. Uso: node fauna.mjs <carpeta glb> <salida> */
import { io, sharp, MeshoptSimplifier, MeshoptEncoder, caja } from "./lib.mjs"; import { statSync } from "node:fs";
import { weld, simplify, prune, dedup, resample, quantize, reorder } from "@gltf-transform/functions"; import { EXTMeshoptCompression, EXTTextureWebP } from "@gltf-transform/extensions";
const [, , DE, A] = process.argv;
const venado = (x, y, z, n) => { const f = y; return f < 0.16 ? [0.09, 0.07, 0.06] : n < -0.35 && f > 0.3 ? [0.62, 0.52, 0.4] : f > 0.86 ? [0.42, 0.34, 0.25] : [0.3 + 0.08 * Math.sin(x * 40) * Math.sin(z * 37), 0.185, 0.1]; };
const F = { venado: { f: "venado1", tri: 5200, tam: 0, pinta: venado }, zorro: { f: "zorro", tri: 5200, tam: 512 }, cabra: { f: "cabra", tri: 6000, tam: 512 }, delfin: { f: "delfin", tri: 4200, tam: 512 } };
for (const [k, d] of Object.entries(F)) {
  const doc = await io.read(`${DE}/${d.f}.glb`), r = doc.getRoot();
  for (const m of r.listMaterials()) { m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]).setAlphaMode("OPAQUE"); for (const e of m.listExtensions()) m.setExtension(e.extensionName, null); }
  for (const e of r.listExtensionsUsed()) if (!/mesh_quant/i.test(e.extensionName)) e.dispose();
  for (const t of r.listTextures()) { if (!t.listParents().some((p) => p.propertyType === "Material")) { t.dispose(); continue; } t.setImage(new Uint8Array(await sharp(Buffer.from(t.getImage())).resize(d.tam, d.tam, { fit: "fill" }).webp({ quality: 82 }).toBuffer())).setMimeType("image/webp"); }
  let tot = 0; for (const m of r.listMeshes()) for (const p of m.listPrimitives()) { for (const s of p.listSemantics()) if (/TANGENT|TEXCOORD_[1-9]|COLOR|JOINTS_1|WEIGHTS_1/.test(s)) p.setAttribute(s, null); if (d.pinta) p.setAttribute("TEXCOORD_0", null); for (const t of p.listTargets()) p.removeTarget(t); tot += (p.getIndices()?.getCount() || p.getAttribute("POSITION").getCount()) / 3;
    if (d.pinta) { const P = p.getAttribute("POSITION"), N = p.getAttribute("NORMAL"), n = P.getCount(), a = P.getMin([]), b = P.getMax([]), ej = b.map((v, i) => v - a[i]).indexOf(Math.max(...b.map((v, i) => v - a[i]))); const up = d.eje ?? (ej === 1 ? 1 : 2), c = new Float32Array(n * 3), e = [], q = []; for (let i = 0; i < n; i++) { P.getElement(i, e); N.getElement(i, q); c.set(d.pinta(e[0], (e[up] - a[up]) / (b[up] - a[up]), e[up === 1 ? 2 : 1], q[up]), i * 3); } p.setAttribute("COLOR_0", doc.createAccessor().setType("VEC3").setArray(c).setBuffer(r.listBuffers()[0])); console.log(k, "ejes", a.map((v) => v.toFixed(2)), b.map((v) => v.toFixed(2)), "arriba", up); } }
  if (r.listTextures().length) doc.createExtension(EXTTextureWebP).setRequired(true);
  await doc.transform(prune(), dedup(), resample(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, d.tri / tot), error: 0.02 }), prune(), reorder({ encoder: MeshoptEncoder }), quantize());
  doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  let t2 = 0; for (const m of r.listMeshes()) for (const p of m.listPrimitives()) t2 += p.getIndices().getCount() / 3;
  await io.write(`${A}/fauna/${k}.glb`, doc); console.log(k, tot | 0, ">", t2, (statSync(`${A}/fauna/${k}.glb`).size / 1e3) | 0, "k", r.listAnimations().map((a) => a.getName()));
}
