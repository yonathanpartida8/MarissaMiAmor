/** (Fase 131) LAS MATAS Y LAS RAMAS: hornea plantas escaneadas (Poly Haven, CC0) a dos imágenes con transparencia:
 *  matas.webp (2048 × 1024: 32 plantas) y ramas.webp (1024 × 1024: los racimos de hojas con que se arman los árboles). */
import { horno } from "./horno.mjs"; import { sharp } from "./lib.mjs"; import { sangra } from "./plantas-util.mjs"; import { writeFileSync } from "node:fs";
const [, , PH, A] = process.argv, h = await horno({ ph: PH }), U = (n) => `/ph/${n}/${n}.gltf`;
const M = [   // [clave, modelo, nodos, alto real en metros, opciones]
  ["helecho1", "fern_02", "fern_02_b", 0.62, { el: 0.35 }], ["helecho2", "fern_02", "fern_02_c", 0.55, { el: 0.35 }], ["mata1", "shrub_01", ".", 0.7, { corte: [0.13, 0.215] }], ["mata2", "shrub_01", ".", 0.62, { corte: [0.785, 0.215] }],
  ["espiga1", "shrub_03", "shrub_03_a", 0.75], ["espiga2", "shrub_03", "shrub_03_b", 0.66], ["ortiga1", "nettle_plant", "tall_a", 0.6], ["ortiga2", "nettle_plant", "medium_a", 0.42],
  ["teresita1", "periwinkle_plant", "_01_", 0.55], ["teresita2", "periwinkle_plant", "_03_", 0.42], ["celi1", "celandine_01", "_c_", 0.24, { el: 0.3 }], ["celi2", "celandine_01", "_a_", 0.24, { el: 0.3 }],
  ["gazania1", "flower_gazania", "_h_", 0.38, { el: 0.3 }], ["gazania2", "flower_gazania", "_g_", 0.36, { el: 0.3, ang: 1 }], ["azul1", "flower_heliophila", "medium", 0.45, { el: 0.15 }], ["azul2", "flower_heliophila", "small", 0.36, { el: 0.15 }],
  ["ursinia1", "flower_ursinia", "_a_", 0.24, { el: 0.3 }], ["ursinia2", "flower_ursinia", "_b_", 0.2, { el: 0.3 }], ["zacate1", "grass_medium_02", "_e$", 0.62], ["zacate2", "grass_medium_02", "_d$", 0.5],
  ["zacate3", "grass_medium_01", "tall_a", 0.5], ["zacate4", "grass_medium_01", "mid_a", 0.36], ["zacate5", "grass_medium_01", "large_a", 0.3], ["zacate6", "grass_medium_02", "_c$", 0.4],
  ["arbusto1", "searsia_lucida", "Cube070|Cube07$", 1.7], ["arbusto2", "searsia_lucida", "Cube068", 1.3], ["arbusto3", "searsia_lucida", "Cube069", 1.1], ["abetito", "fir_sapling", "Cylinder(_1)?$", 1.5],
  ["pinito", "pine_sapling_small", "_a_", 1.4], ["hierba1", "weed_plant_02", "_a_", 0.16, { el: 0.6 }], ["diente", "dandelion_01", "_c_", 0.2, { el: 0.35 }], ["mata3", "shrub_04", ".", 0.6, { corte: [0.5, 0.2] }],
];
const capas = [], F = [];
for (let i = 0; i < M.length; i++) {
  const [k, m, nodos, alto, o = {}] = M[i], x = (i % 8) * 256, y = (i >> 3) * 256, q = await h.hornea(o.corte ? { u: U(m), nodos, w: Math.round(248 / o.corte[1]), h: 260, ss: 2 } : { u: U(m), nodos, w: 248, h: 248, ...o });
  if (o.corte) { const im = sharp(q.png), g = await im.metadata(), an = Math.round(g.width * o.corte[1]); q.png = await sharp(await im.extract({ left: Math.round(g.width * o.corte[0]), top: 0, width: Math.min(an, g.width - Math.round(g.width * o.corte[0])), height: g.height }).toBuffer()).resize(496, 496, { fit: "contain", position: "bottom", background: "#0000" }).png().toBuffer(); }
  const s = await sangra(q.png, 248, 248);
  capas.push({ input: s.png, left: x + 4, top: y + 8 }); F.push([k, alto]); if (!s.lum) console.log("VACÍA", k);
}
const atlas = sharp({ create: { width: 2048, height: 1024, channels: 4, background: { r: 70, g: 80, b: 40, alpha: 0.012 } } }).composite(capas.map((c) => ({ ...c, blend: "over" })));
const crudo = await atlas.png().toBuffer(); await sharp(crudo).toFile(process.env.VER + "/matas.png"); await sharp(crudo).webp({ quality: 82, alphaQuality: 90, effort: 6, exact: true }).toFile(A + "/matas.webp");
writeFileSync(A + "/matas.json", JSON.stringify(F));
await h.cierra(); console.log("listas", F.length); process.exit(0);
