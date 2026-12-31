/** (Fase 131) Las texturas que se repiten (Poly Haven, CC0), en tiras: suelo.webp y muro.webp (color, 512 por capa) y sus relieves
 *  sueloN/muroN (256 por capa: xy de la normal + oclusión). Uso: node texturas.mjs <carpeta tex> <salida> */
import { sharp } from "./lib.mjs"; import { existsSync, statSync } from "node:fs";
const [, , D, A] = process.argv;
// nombre: [textura, brillo, saturación, matiz]
const SUELO = [["leafy_grass", 0.86, 1.3, 14], ["sparse_grass", 1.25, 0.95, 4], ["forest_leaves_03", 1.25, 1, 0], ["forrest_ground_01", 0.8, 0.95, 6], ["rocky_trail", 0.98, 0.9, 0], ["rock_face_03", 0.95, 0.72, 0], ["coast_sand_01", 1.42, 1.05, -3], ["damp_beach_sand", 1.12, 0.95, -3], ["cobblestone_floor_08", 1, 0.9, 0], ["farm_soil", 1, 0.9, 0], ["mud_forest", 1.35, 0.9, 0], ["ganges_river_pebbles", 1, 0.85, 0]];
const MURO = [["white_plaster_02", 1.42, 0.45, 0], ["yellow_plaster", 1.32, 1.25, -4], ["red_plaster_weathered", 1.08, 1.05, 0], ["blue_plaster_weathered", 1.02, 0.95, 0], ["worn_plaster_wall", 1.2, 1, 0], ["clay_roof_tiles_02", 0.8, 0.78, 0], ["old_wood_floor", 1.3, 1.1, 0], ["brown_planks_03", 0.95, 1.1, 0], ["terracotta_floor_tiles", 1.5, 0.85, 4], ["rustic_stone_wall", 1.08, 0.85, 0], ["mossy_stone_wall", 1.25, 0.9, 0], ["brick_wall_10", 1.4, 1, 0], ["rusty_corrugated_iron", 1.15, 0.75, 0], ["weathered_plank_siding", 1.3, 1, 0], ["thatch_roof_angled", 1.5, 1.6, 0], ["concrete_floor_worn_001", 1.5, 1, 0], ["asphalt_02", 0.86, 0.7, 0], ["brick_pavement_02", 1.4, 0.8, 0], ["rock_face_03", 0.62, 0.5, 0], ["floor_tiles_06", 1.05, 0.9, 0], ["painted_plaster_wall", 1.08, 0.5, 0], ["wood_planks", 0.95, 0.9, 0]];
for (const [n, L] of [["suelo", SUELO], ["muro", MURO]]) {
  const t = 512, u = 256, C = [], N = [];
  for (let i = 0; i < L.length; i++) {
    const [f, b, s, h] = L[i]; C.push({ input: await sharp(`${D}/${f}_c.jpg`).resize(t, t).modulate({ brightness: b, saturation: s, hue: h }).toBuffer(), left: 0, top: i * t });
    const nn = await sharp(`${D}/${f}_n.jpg`).resize(u, u).removeAlpha().raw().toBuffer(), ao = existsSync(`${D}/${f}_a.jpg`) ? await sharp(`${D}/${f}_a.jpg`).resize(u, u).greyscale().raw().toBuffer({ resolveWithObject: true }) : null;
    for (let k = 0; k < u * u; k++) nn[k * 3 + 2] = ao ? ao.data[k * ao.info.channels] : 255; N.push({ input: await sharp(nn, { raw: { width: u, height: u, channels: 3 } }).png().toBuffer(), left: 0, top: i * u });
  }
  await sharp({ create: { width: t, height: t * L.length, channels: 3, background: "#777" } }).composite(C).webp({ quality: 74, effort: 5 }).toFile(`${A}/${n}.webp`);
  await sharp({ create: { width: u, height: u * L.length, channels: 3, background: "#777" } }).composite(N).webp({ quality: 80, effort: 5 }).toFile(`${A}/${n}N.webp`);
  console.log(n, L.length, statSync(`${A}/${n}.webp`).size / 1e3 | 0, statSync(`${A}/${n}N.webp`).size / 1e3 | 0);
}
process.exit(0);
