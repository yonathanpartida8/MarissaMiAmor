/** (Fase 131) LAS COSAS DEL MUNDO: rocas, bosque, pueblo, interiores y costa. Cada grupo queda en UN glb + UNA imagen (se carga
 *  cuando te acercas a esa región). Cada objeto trae dos niveles de detalle (@0 y @1).
 *  Uso: node cosas.mjs <carpeta poly haven> <carpeta glb> <salida> [grupo,…]   (los créditos: EditorDev/assets/mundo/CREDITOS.md) */
import { leer, juntar, soldar, bajar, normales, caja, mover, acomoda, guardar, huella, sharp, webp, compacta } from "./lib.mjs";
import { statSync, existsSync } from "node:fs";
const [, , PH, GLB, A, cuales] = process.argv;
// t: lado de su imagen en el atlas · tri: [cerca, lejos] · esc: escala · alto: a esta altura en metros · nodo: sólo esos nodos · sep: cada nodo es otra cosa
// piso: qué tanto se entierra · luz: material que brilla de noche · pinta(x,y,z) → color (para los que no traen imagen) · sin: materiales que no van
const faro = (x, y, z) => { const r = Math.hypot(x, z); return y > 0.885 ? "#b3372f" : y > 0.785 && r < 0.045 ? "#ffe9a8" : y > 0.775 ? "#2f3338" : y > 0.62 && y < 0.7 && r > 0.105 ? "#b3372f" : y < 0.012 ? "#8f8a80" : "#f1ece0"; };
const G = {
  rocas: { lado: 2048, C: {
    musgoA: { f: "rock_moss_set_01", sep: true, t: 512, tri: [900, 160] }, musgoB: { f: "rock_moss_set_02", sep: true, t: 512, tri: [900, 160] }, bola: { f: "boulder_01", t: 256, tri: [900, 160] }, nama2: { f: "namaqualand_boulder_02", t: 256, tri: [900, 160] }, nama5: { f: "namaqualand_boulder_05", t: 256, tri: [900, 160] },
    roca7: { f: "rock_07", t: 256, tri: [800, 140] }, roca9: { f: "rock_09", t: 256, tri: [800, 140] }, playa1: { f: "coast_rocks_05", t: 512, tri: [1400, 260] }, playa2: { f: "coast_land_rocks_02", t: 512, tri: [1800, 320] },
    risco1: { f: "namaqualand_cliff_01", t: 512, tri: [2600, 420] }, risco2: { f: "namaqualand_cliff_02", t: 512, tri: [3400, 520] }, risco3: { f: "rock_face_01", t: 256, tri: [1500, 260] }, costaRisco: { f: "coastal_cliff_01", t: 1024, tri: [6000, 900] } } },
  bosque: { lado: 2048, C: {
    tronco1: { f: "dead_tree_trunk", t: 512, tri: [1400, 260] }, tronco2: { f: "dead_tree_trunk_02", t: 512, tri: [1400, 260] }, tocon1: { f: "tree_stump_01", t: 256, tri: [1100, 200] }, tocon2: { f: "tree_stump_02", t: 256, tri: [1100, 200] }, raices: { f: "pine_roots", t: 256, tri: [1500, 260] }, raizA: { f: "root_cluster_01", t: 256, tri: [1100, 200] }, raizB: { f: "root_cluster_02", t: 256, tri: [1100, 200] },
    ramaS: { f: "dry_branches_medium_01", t: 256, tri: [700, 140] }, fogata: { f: "stone_fire_pit", t: 256, tri: [1500, 260] }, farolito: { f: "wooden_lantern_01", t: 256, tri: [1500, 200], luz: /glass|paper/i }, quinque: { f: "vintage_oil_lamp", t: 256, tri: [1400, 200], luz: /glass/i },
    oxidado: { g: "oxidado", sep: true, largo: 4.6, t: 512, tri: [2900, 420] }, camper: { g: "bus", alto: 3.1, sin: /Grass/, t: 1024, tri: [16000, 2200], corta: true }, iglesia: { g: "iglesia2", alto: 17, noN: /^Plane/, t: 1024, tri: [13500, 1800] } } },
  pueblo: { lado: 2048, C: {
    fuente: { g: "fuente", ancho: 6.4, t: 512, tri: [7500, 1100] }, kiosco: { g: "kiosco1", ancho: 8.6, t: 512, tri: [5000, 900] }, farola: { f: "street_lamp_01", t: 256, tri: [2600, 260], luz: /glass|bulb/ }, faroles: { f: "street_lamp_02", t: 256, tri: [1500, 180], luz: /glass|bulb/ }, banca: { f: "painted_wooden_bench", t: 256, tri: [630, 200] }, picnic: { f: "wooden_picnic_table", t: 256, tri: [1400, 260] },
    mesaT: { f: "outdoor_table_chair_set_01", t: 256, tri: [3600, 420] }, barrilA: { f: "wine_barrel_01", t: 256, tri: [1100, 160] }, barrilB: { f: "Barrel_01", t: 128, tri: [800, 140] }, jardinera: { f: "planter_box_01", t: 256, tri: [1200, 180] }, maceta: { f: "planter_pot_clay", t: 128, tri: [700, 120] }, planta: { f: "potted_plant_04", t: 256, tri: [2600, 420] },
    caja1: { f: "wooden_crate_01", t: 256, tri: [900, 120] }, caja2: { f: "wooden_crate_02", t: 256, tri: [900, 120] }, canasta1: { f: "wicker_basket_01", t: 256, tri: [1400, 160] }, canasta2: { f: "wicker_basket_02", t: 256, tri: [1400, 160] }, manzana: { f: "food_apple_01", t: 128, tri: [420, 40] }, aguacate: { f: "food_avocado_01", t: 128, tri: [300, 30] }, platanos: { f: "bananas", t: 128, tri: [500, 60] }, limon: { f: "food_lime_01", t: 64, tri: [260, 30] }, camote: { f: "sweet_potato", t: 128, tri: [300, 30] },
    diablito: { f: "hand_truck", t: 128, tri: [1500, 200] }, pizarron: { f: "standing_chalkboard_01", t: 256, tri: [900, 160] }, basurero: { f: "metal_trash_can", t: 128, tri: [1100, 160] }, caballo: { f: "horse_statue_01", t: 256, tri: [3000, 500] }, cubeta: { f: "wooden_bucket_01", t: 128, tri: [900, 120] }, regadera: { f: "watering_can_metal_01", t: 128, tri: [1100, 160] }, molino: { g: "molino", alto: 17, t: 512, tri: [12000, 1700], sepAspas: true } } },
  interior: { lado: 2048, C: {
    mesa1: { f: "WoodenTable_01", t: 256, tri: [950, 160] }, mesa3: { f: "WoodenTable_03", t: 256, tri: [1500, 200] }, silla1: { f: "WoodenChair_01", t: 256, tri: [1600, 220] }, silla2: { f: "painted_wooden_chair_01", t: 128, tri: [724, 160] }, gabinete: { f: "painted_wooden_cabinet", t: 256, tri: [1500, 200] }, repisas: { f: "painted_wooden_shelves", t: 256, tri: [524, 140] }, mesa2: { f: "painted_wooden_table", t: 256, tri: [600, 120] }, buro: { f: "painted_wooden_nightstand", t: 128, tri: [470, 100] },
    cama: { f: "GothicBed_01", t: 512, tri: [4500, 600] }, comoda: { f: "GothicCommode_01", t: 256, tri: [1500, 200] }, sofa: { f: "Sofa_01", t: 256, tri: [1700, 240] }, sillon: { f: "ArmChair_01", t: 256, tri: [1700, 240] }, taburete: { f: "Ottoman_01", t: 128, tri: [700, 120] }, carrito: { f: "CoffeeCart_01", t: 512, tri: [5500, 700] }, librero: { f: "wooden_bookshelf_worn", t: 256, tri: [1800, 240] }, exhibidor: { f: "wooden_display_shelves_01", t: 256, tri: [1500, 200] },
    libros: { f: "book_encyclopedia_set_01", t: 256, tri: [1500, 160] }, cuerno: { f: "croissant", t: 128, tri: [260, 40] }, pastel: { f: "carrot_cake", t: 128, tri: [1000, 120] }, jarron1: { f: "ceramic_vase_01", t: 128, tri: [700, 100] }, jarron3: { f: "ceramic_vase_03", t: 128, tri: [700, 100] }, jarronA: { f: "antique_ceramic_vase_01", t: 256, tri: [900, 120] }, estufa: { f: "barrel_stove", t: 256, tri: [2600, 320] }, relojM: { f: "mantel_clock_01", t: 256, tri: [1800, 200] }, relojP: { f: "vintage_grandfather_clock_01", t: 256, tri: [2400, 300] },
    cuadro1: { f: "hanging_picture_frame_01", t: 256, tri: [500, 60] }, cuadro2: { f: "fancy_picture_frame_01", t: 256, tri: [938, 100] }, candil: { f: "lantern_chandelier_01", t: 256, tri: [2600, 300], luz: /glass|bulb/i }, banquito: { f: "wooden_stool_01", t: 128, tri: [900, 140] }, mesaR: { f: "round_wooden_table_01", t: 256, tri: [1200, 200] }, te: { f: "tea_set_01", t: 256, tri: [3000, 300] }, olla: { f: "brass_pot_01", t: 128, tri: [700, 100] }, herramientas: { f: "metal_toolbox", t: 256, tri: [1500, 200] }, carroH: { f: "tool_cart", t: 256, tri: [2600, 320] }, ajedrez: { f: "chess_set", t: 256, tri: [5000, 500] }, brujula: { f: "seadogs_compass", t: 256, tri: [1500, 200] } } },
  costa: { lado: 2048, C: {
    muelleA: { f: "modular_wooden_pier", nodo: "section_01$", t: 256, tri: [2600, 420] }, muelleB: { f: "modular_wooden_pier", nodo: "section_02$", t: 256, tri: [2600, 420] }, galeon: { f: "dutch_ship_medium", t: 512, tri: [15000, 2600], corta: true }, faro: { g: "faro1", alto: 34, pinta: faro, sin: /Wireframe1/, t: 16, tri: [11000, 1500] }, lancha1: { g: "lancha1", largo: 5.2, t: 512, tri: [4500, 600] }, lancha2: { g: "lancha2", largo: 6.4, t: 256, tri: [6000, 800] }, lancha3: { g: "lancha3", largo: 3.6, t: 256, tri: [3500, 500] },
    salvavidas: { f: "lifebuoy", t: 128, tri: [900, 140] }, concha: { f: "lambis_shell", t: 256, tri: [900, 120] }, cofre: { f: "treasure_chest", t: 512, tri: [4500, 600] }, tortuga: { g: "tortuga", largo: 1.1, t: 256, tri: [3200, 400] }, farolM: { f: "Lantern_01", t: 256, tri: [2200, 260], luz: /glass|bulb/i } } },
};
const mod1 = (v) => { const q = v - Math.floor(v); return q === 0 && v !== 0 ? 1 : q; };
for (const [g, D] of Object.entries(G)) {
  if (cuales && !cuales.split(",").includes(g)) continue;
  const IM = new Map(), CO = new Map(), OB = [], LADO = D.lado;
  for (const [k, d] of Object.entries(D.C)) {
    let L = await leer(d.f ? `${PH}/${d.f}/${d.f}.gltf` : `${GLB}/${d.g}.glb`); if (d.nodo) L = L.filter((p) => new RegExp(d.nodo).test(p.ruta)); if (d.noN) L = L.filter((p) => !d.noN.test(p.nodo)); if (d.sin) L = L.filter((p) => !d.sin.test(p.mat.n));
    if (!L.length) throw new Error("sin piezas " + k);
    const T = {}; if (d.sep) for (const p of L) (T[p.nodo] ||= []).push(p); else if (d.sepAspas) for (const p of L) (T[/Fan_00[3678]/.test(p.nodo) ? "aspas" : "torre"] ||= []).push(p); else T.x = L;
    let i = 0; const ns = Object.keys(T);
    for (const n of ns) OB.push({ k: ns.length > 1 ? (d.sepAspas ? (n === "aspas" ? k + "Aspas" : k) : k + ++i) : k, d, L: T[n], TODO: L });
    for (const p of L) { const m = p.mat; if (d.pinta) continue;
      const u = [1e9, 1e9, -1e9, -1e9]; for (let q = 0; q < p.uv.length; q += 2) { u[0] = Math.min(u[0], p.uv[q]); u[1] = Math.min(u[1], p.uv[q + 1]); u[2] = Math.max(u[2], p.uv[q]); u[3] = Math.max(u[3], p.uv[q + 1]); }
      const a0 = Math.floor(u[0] + 2e-3), b0 = Math.floor(u[1] + 2e-3), s = Math.max(1, Math.ceil(u[2] - a0 - 0.02)), t = Math.max(1, Math.ceil(u[3] - b0 - 0.02)); p.rep = [a0, b0, Math.min(3, s), Math.min(3, t), s, t];
      if (m.tex && !/eye/.test(m.n)) { p.im = huella(m.tex) + "_" + p.rep.slice(2, 4); const e = IM.get(p.im), tam = Math.min(d.t, 1024) / (L.filter((q) => q.mat.tex).length > 6 && d.t > 256 && !/camper/.test(k) ? 1 : 1); if (!e) IM.set(p.im, { k: p.im, tex: m.tex, tam, rep: p.rep, alfa: m.alfa !== "OPAQUE" }); }
      else { const c = m.col.slice(0, 3).map((v) => Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2))); p.im = "c" + c.join("_"); CO.set(p.im, c); } }
  }
  for (const o of OB) if (o.d.pinta) for (const c of ["#b3372f", "#ffe9a8", "#2f3338", "#8f8a80", "#f1ece0"]) CO.set(c, [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  let E = [...IM.values(), ...[...CO.keys()].map((k) => ({ k, tam: 16 }))], at, baja = 1;
  for (;;) { try { at = acomoda(E, LADO); break; } catch { baja *= 0.5; const gr = Math.max(...E.map((e) => e.tam)); console.log(g, "no cabe: bajo una de", gr); const v = [...E].filter((e) => e.tam === gr).sort((a, b) => (a.bajada || 0) - (b.bajada || 0))[0]; v.tam /= 2; v.bajada = 1; } }
  const capas = [];
  for (const e of IM.values()) { const [x, y, t] = at.L[e.k], [, , s, r] = e.rep; let b = await sharp(e.tex).resize(Math.round(t / s), Math.round(t / r), { fit: "fill", kernel: "lanczos3" }).ensureAlpha().png().toBuffer();
    if (s * r > 1) b = await sharp({ create: { width: Math.round(t / s) * s, height: Math.round(t / r) * r, channels: 4, background: "#0000" } }).composite([{ input: b, tile: true, gravity: "northwest" }]).resize(t, t, { fit: "fill" }).png().toBuffer();
    if (!e.alfa) b = await sharp(b).removeAlpha().ensureAlpha().png().toBuffer(); else { const { data, info } = await sharp(b).raw().toBuffer({ resolveWithObject: true }); for (let i = 3; i < data.length; i += 4) data[i] = Math.max(3, data[i]); b = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer(); }
    capas.push({ input: b, left: x, top: y }); }
  for (const [k, c] of CO) { const [x, y] = at.L[k]; capas.push({ input: { create: { width: 16, height: 16, channels: 4, background: { r: c[0], g: c[1], b: c[2], alpha: 1 } } }, left: x, top: y }); }
  const alto = at.usado <= 1024 ? 1024 : 2048; const crudo = await sharp({ create: { width: LADO, height: alto, channels: 4, background: { r: 110, g: 105, b: 95, alpha: 1 } } }).composite(capas).png().toBuffer();
  await sharp(crudo).webp({ quality: 80, alphaQuality: 85, effort: 5, exact: true }).toFile(`${A}/${g}.webp`);
  const M = [], INFO = {};
  for (const o of OB) {
    const { k, d, L, TODO } = o;
    // escala: con todo el modelo, para que las partes separadas sigan juntas
    const T0 = caja(Float32Array.from(TODO.flatMap((p) => { const c = caja(p.pos); return [...c[0], ...c[1]]; }))), an = T0[1][0] - T0[0][0], al = T0[1][1] - T0[0][1], la = T0[1][2] - T0[0][2];
    const uno = d.sep ? caja(Float32Array.from(L.flatMap((p) => { const c = caja(p.pos); return [...c[0], ...c[1]]; }))) : T0, lg = Math.max(uno[1][0] - uno[0][0], uno[1][2] - uno[0][2]);
    const esc = d.esc || (d.alto ? d.alto / al : d.ancho ? d.ancho / Math.max(an, la) : d.largo ? d.largo / lg : 1), giro = d.largo && !d.nogira && uno[1][0] - uno[0][0] > uno[1][2] - uno[0][2] ? Math.PI / 2 : 0;
    const P = [];
    for (let p of L) {
      p = { ...p, pos: p.pos.slice(), nor: p.nor.slice(), uv: p.uv.slice(), idx: p.idx.slice() };
      if (d.pinta) { const n = p.idx.length, q = { ...p, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), uv: new Float32Array(n * 2), idx: Uint32Array.from({ length: n }, (_, i) => i) }; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { q.pos[i * 3 + j] = p.pos[p.idx[i] * 3 + j]; q.nor[i * 3 + j] = p.nor[p.idx[i] * 3 + j]; }
        for (let i = 0; i < n; i += 3) { let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { x += q.pos[(i + j) * 3] / 3; y += q.pos[(i + j) * 3 + 1] / 3; z += q.pos[(i + j) * 3 + 2] / 3; } const c = d.pinta((x - (T0[0][0] + T0[1][0]) / 2) / al, (y - T0[0][1]) / al, (z - (T0[0][2] + T0[1][2]) / 2) / al), [ax, ay] = at.L[c]; for (let j = 0; j < 3; j++) { q.uv[(i + j) * 2] = (ax + 8) / LADO; q.uv[(i + j) * 2 + 1] = (ay + 8) / alto; } } p = q; }
      else { const [x, y, t] = at.L[p.im], m = 1, [a0, b0, s, r, S, R] = p.rep, tex = IM.has(p.im); for (let i = 0; i < p.uv.length; i += 2) { let u = p.uv[i] - a0, v = p.uv[i + 1] - b0; u = tex ? (S > 3 ? mod1(u / 3) : u / s) : 0.5; v = tex ? (R > 3 ? mod1(v / 3) : v / r) : 0.5; p.uv[i] = (x + m + Math.min(1, Math.max(0, u)) * (t - 2 * m)) / LADO; p.uv[i + 1] = (y + m + Math.min(1, Math.max(0, v)) * (t - 2 * m)) / alto; } }
      const luz = d.luz?.test(p.mat.n) ? 1 : 0; p.col = new Float32Array(p.pos.length); for (let i = 0; i < p.col.length; i += 3) { p.col[i] = luz; p.col[i + 1] = 0; p.col[i + 2] = 1; }
      P.push(p);
    }
    let m = juntar(P); mover(m, -(uno[0][0] + uno[1][0]) / 2, -(d.f === "modular_wooden_pier" ? 0 : uno[0][1]), -(uno[0][2] + uno[1][2]) / 2, esc, giro); m = soldar(m, 1e-4, 0.12, 1 / 8192);
    const c = caja(m.pos), H = c[1][1] - c[0][1];
    if (!d.luz) for (let i = 0; i < m.pos.length; i += 3) m.col[i + 2] = 0.72 + 0.28 * Math.min(1, (m.pos[i + 1] - c[0][1]) / Math.max(0.25, H * 0.3));   // sombrita de contacto abajo
    // Las piedras escaneadas traen millones de triángulos con costuras: se sueldan sin mirar la normal.
    const denso = m.idx.length / 3 > d.tri[0] * 12, b0 = denso ? (() => { const q = soldar(m, 1e-3, 9, 1 / 2048); q.nor = normales(q.pos, q.idx); return q; })() : m;
    let m0 = bajar(b0, d.tri[0], { uv: 0.6 }); if (m0.idx.length / 3 > d.tri[0] * 1.7) m0 = bajar(soldar(b0, 1e-3, 9, 1 / 512), d.tri[0], { uv: 0.1, brusco: !!d.corta || m0.idx.length / 3 > d.tri[0] * 3 });
    const base = soldar(m0, 2e-3, 9, 1 / 256); base.nor = normales(base.pos, base.idx); let m1 = bajar(base, d.tri[1], { uv: 0.15, brusco: true });
    M.push({ n: k + "@0", m: m0, mat: "cosa" }, { n: k + "@1", m: m1, mat: "cosa" }); INFO[k] = [...c[0], ...c[1]].map((v) => +v.toFixed(2)); o.t = [m.idx.length / 3, m0.idx.length / 3, m1.idx.length / 3];
  }
  await guardar(`${A}/${g}.glb`, M, { cosa: { alfa: "MASK" } }, { info: INFO });
  console.log("==", g, "glb", (statSync(`${A}/${g}.glb`).size / 1e3) | 0, "k webp", (statSync(`${A}/${g}.webp`).size / 1e3) | 0, "k atlas", at.usado, "\n", OB.map((o) => `${o.k}:${o.t.join(">")} ${INFO[o.k].slice(3).map((v, i) => (v - INFO[o.k][i]).toFixed(1)).join("×")}`).join(" | "));
}
process.exit(0);
