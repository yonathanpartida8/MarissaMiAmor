/** (Fase 131) LOS COCHES: junta sus piezas en carrocería, vidrios y llantas; todos comparten UN atlas de color.
 *  Uso: node coches.mjs <carpeta con los .glb> <carpeta de salida>. Los créditos: EditorDev/assets/mundo/CREDITOS.md */
import { leer, normales, juntar, soldar, bajar, caja, mover, acomoda, guardar, huella, sharp, webp, copia } from "./lib.mjs";
import { statSync } from "node:fs";
const [, , DE, A] = process.argv;
// largo: metros de verdad. frente: hacia dónde ve en el archivo (se busca con los faros). pint: material de la carrocería que se puede pintar.
const COCHES = {
  sedan: { f: "sedan80", largo: 4.95, pint: /^bodycolour$/ }, sedan2: { f: "sedanm", largo: 4.8, pint: /^Bodycolor$/ }, guayin: { f: "wagon", largo: 5.0, pint: /^Body$/ },
  taxi: { f: "taxi", largo: 4.95 }, pickup: { f: "pickup", largo: 4.9, pint: /body$/ }, van: { f: "van", largo: 4.9, pint: /^Body$/ }, camion: { f: "camion", largo: 6.2, pint: /^bodycolor$/ },
  compacto: { f: "compacto", largo: 3.1, pint: /_body$/ }, jeep: { f: "suv", largo: 4.4, pint: /^Bodycolor$/ }, vocho: { f: "vocho", largo: 4.05 }, combi: { f: "combi", largo: 4.4, sin: /^Ground$/ }, moto: { f: "moto", largo: 2.0 },
};
const CHICO = /badge|numberplate|glass|light|lamp/i, MEDIO = /interior|rim|wheel|tire|tier/i;
const COMUN = /^(UCB_BOTTOM|GEN4DR_INTERIOR|Numberplates(_dif)?|GENERIC_LIGHT_GLASS)$/;   // (la misma imagen, guardada otra vez en cada coche)
const TODO = {}, IM = new Map(), COLES = new Map();
for (const [k, d] of Object.entries(COCHES)) { let L = await leer(`${DE}/${d.f}.glb`); if (d.sin) L = L.filter((p) => !d.sin.test(p.mat.n)); TODO[k] = L; }
// Cada imagen distinta entra una vez (muchos coches comparten la de los cromos, el interior y las placas).
const usoUV = (L) => { let u = [1e9, 1e9, -1e9, -1e9]; for (const p of L) for (let i = 0; i < p.uv.length; i += 2) { u[0] = Math.min(u[0], p.uv[i]); u[1] = Math.min(u[1], p.uv[i + 1]); u[2] = Math.max(u[2], p.uv[i]); u[3] = Math.max(u[3], p.uv[i + 1]); } return u; };
for (const [k, L] of Object.entries(TODO)) for (const p of L) {
  const m = p.mat; p.vidrio = m.alfa === "BLEND" && /glass|clean/i.test(m.n) && !/light/i.test(m.n + p.nombre) && !/headlight|turn|brake|stop/i.test(p.nombre);
  if (COCHES[k].pint?.test(m.n) && !m.tex) { p.pint = true; continue; }
  if (!m.tex || p.vidrio) continue;
  p.im = COMUN.test(m.n) ? m.n.replace("_dif", "") : huella(m.tex); const grande = k === "vocho" || (k === "combi" && /Set/.test(m.n));
  const tam = k === "moto" || /Material_31/.test(m.n) ? 128 : CHICO.test(m.n) ? 128 : MEDIO.test(m.n) || /RO3|Emission/.test(m.n) ? 256 : 512, e = IM.get(p.im);
  if (!e) IM.set(p.im, { k: p.im, tex: m.tex, tam: grande ? 512 : tam, n: k + "/" + m.n }); else e.tam = Math.max(e.tam, grande ? 512 : tam);
}
// Los que no traen imagen: un cuadrito de su color.
for (const L of Object.values(TODO)) for (const p of L) if (!p.im && !p.pint && !p.vidrio) { const c = p.mat.col.slice(0, 3).map((v) => Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2))); p.im = "c" + c.join("_"); if (!COLES.has(p.im)) COLES.set(p.im, c); }
COLES.set("blanco", [255, 255, 255]);
const LADO = 2048, C = 16, at = acomoda([...IM.values(), ...[...COLES.keys()].map((k) => ({ k, tam: C }))], LADO, 4096);
const alto = at.usado <= 2048 ? 2048 : 4096;
console.log([...IM.values()].map((e) => e.n + ":" + e.tam).join(" "));
console.log("atlas", LADO, alto, "usado", at.usado, "imágenes", IM.size, "colores", COLES.size);
const capas = [];
for (const e of IM.values()) { const [x, y, t] = at.L[e.k]; capas.push({ input: await sharp(e.tex).resize(t, t, { kernel: "lanczos3" }).removeAlpha().png().toBuffer(), left: x, top: y }); }
for (const [k, c] of COLES) { const [x, y] = at.L[k]; capas.push({ input: { create: { width: C, height: C, channels: 3, background: { r: c[0], g: c[1], b: c[2] } } }, left: x, top: y }); }
const atlas = await sharp({ create: { width: LADO, height: alto, channels: 3, background: "#777" } }).composite(capas).png().toBuffer();
const color = await webp(sharp(atlas), 80); await sharp(color).toFile(`${A}/coches.webp`);
console.log("atlas webp", (color.length / 1e3) | 0, "k");
const mod1 = (v) => { const q = v - Math.floor(v); return q === 0 && v !== 0 ? 1 : q; };
const INFO = {};
for (const [k, L] of Object.entries(TODO)) {
  const d = COCHES[k];
  for (const p of L) {   // uv al atlas (adentro de su cuadro, con orillita)
    const [x, y, t] = at.L[p.im || "blanco"], o = 1.5, dentro = (() => { const u = usoUV([p]); return [Math.floor(u[0] + 1e-3), Math.floor(u[1] + 1e-3), u[2] - Math.floor(u[0] + 1e-3) <= 1.01, u[3] - Math.floor(u[1] + 1e-3) <= 1.01]; })();
    for (let i = 0; i < p.uv.length; i += 2) {
      let u = dentro[2] ? p.uv[i] - dentro[0] : mod1(p.uv[i]), v = dentro[3] ? p.uv[i + 1] - dentro[1] : mod1(p.uv[i + 1]); if (!IM.has(p.im)) u = v = 0.5;
      p.uv[i] = (x + o + Math.min(1, Math.max(0, u)) * (t - 2 * o)) / LADO; p.uv[i + 1] = (y + o + Math.min(1, Math.max(0, v)) * (t - 2 * o)) / alto;
    }
  }
  // A su medida, con el largo sobre z y las llantas en el piso.
  const T0 = juntar(L); let [a, b] = caja(T0.pos); const giro = b[0] - a[0] > b[2] - a[2] ? Math.PI / 2 : 0, esc = d.largo / Math.max(b[0] - a[0], b[2] - a[2]);
  const cx = -(a[0] + b[0]) / 2, cz = -(a[2] + b[2]) / 2, cy = -a[1];
  for (const p of L) mover(p, cx, cy, cz, esc, giro);
  // ¿Hacia dónde ve? Los faros van adelante (+z); el volante también queda en la mitad de adelante.
  const zDe = (re) => { let s = 0, n = 0; for (const p of L) if (re.test(p.nombre + " " + p.nodo + " " + p.mat.n)) for (let i = 2; i < p.pos.length; i += 3) { s += p.pos[i]; n++; } return n ? s / n : 0; };
  const pista = zDe(/headlight|bumper_?front|hood|windshield|sweeper|front_/i) - zDe(/tail|brakelight|stoplight|trunk|bumper_?rear|rear_|cargo/i);
  if (d.voltea ?? pista < 0) for (const p of L) mover(p, 0, 0, 0, 1, Math.PI);
  // Las llantas: por nombre o por material; si no, por componentes redondas abajo en las esquinas.
  const esLlanta = (p) => /wheel_?(f|r)|wheel_(front|rear)|^wheel/i.test(p.nombre.replace(/_rim|steering/gi, (s) => (/steer/i.test(s) ? "zz" : s))) && !/steering|well|arch/i.test(p.nombre) || (k === "combi" && p.mat.n === "Tire");
  const LL = L.filter(esLlanta), CU = L.filter((p) => !esLlanta(p) && !p.vidrio), VI = L.filter((p) => p.vidrio);
  INFO[k] = { llantas: LL.length, pista: +pista.toFixed(2) };
  // color de vértice: r = se pinta, g = qué luz es (0 nada, .25 faro, .5 calavera, .75 direccional), b = 1
  for (const p of L) { const n = p.nombre + " " + p.mat.n, z = p.pos.reduce((s, v, i) => (i % 3 === 2 ? s + v : s), 0) / (p.pos.length / 3); const luz = /turn/i.test(n) ? 0.75 : /tail|brake|stop/i.test(p.nombre) ? 0.5 : /headlight/i.test(p.nombre) || (/light/i.test(p.mat.n) && z > 0) ? 0.25 : /light/i.test(p.mat.n) ? 0.5 : 0; p.col = new Float32Array(p.pos.length); for (let i = 0; i < p.col.length; i += 3) { p.col[i] = p.pint ? 1 : 0; p.col[i + 1] = luz; p.col[i + 2] = 1; } }
  const M = [], S = (P) => soldar(juntar(P), 1e-4, 0.1, 1 / 8192);
  const cu = S(CU);
  // De lejos: sin interior, motor ni lo de abajo, y con las costuras de las normales soldadas (si no, al bajar triángulos se rompe).
  const LEJOS = CU.filter((p) => k === "vocho" || !/interior|seat|doorcard|dash|steering|gearknob|pedal|engine|brakes|inner|exhaust|suspension|transmission|axle|bottom_ucb|radio/i.test(p.nombre + " " + p.nodo)), lj = soldar(juntar(LEJOS.length ? LEJOS : CU), 2e-3, 9, 1 / 1024);
  lj.nor = normales(lj.pos, lj.idx);
  const l1 = bajar(lj, 3000, { uv: 0.5 }), l2 = bajar(l1, 900, { uv: 0.2 });
  M.push({ n: "cuerpo@0", m: bajar(cu, k === "moto" ? 14000 : 15000, { uv: 0.3 }), mat: "coche" }, { n: "cuerpo@1", m: l1, mat: "coche" }, { n: "cuerpo@2", m: l2, mat: "coche" });
  if (VI.length) { const v = S(VI); M.push({ n: "vidrio@0", m: v, mat: "coche" }); }
  // Una llanta derecha (sin la dirección girada) al centro: las cuatro son la misma.
  const R = [];
  if (LL.length) {
    const G = {}; for (const p of LL) { const c = caja(p.pos), x = (c[0][0] + c[1][0]) / 2, z = (c[0][2] + c[1][2]) / 2; (G[(x < 0 ? "i" : "d") + (z < 0 ? "t" : "f")] ||= []).push(p); }
    for (const [g, P] of Object.entries(G)) { const j = juntar(P), c = caja(j.pos); R.push({ g, x: (c[0][0] + c[1][0]) / 2, y: (c[0][1] + c[1][1]) / 2, z: (c[0][2] + c[1][2]) / 2, r: (c[1][1] - c[0][1]) / 2, m: j }); }
    const w = R.find((q) => q.g === "dt") || R[0], j = mover(copia(w.m), -w.x, -w.y, -w.z), q = soldar(j, 1e-4, 0.15, 1 / 4096);
    M.push({ n: "llanta@0", m: bajar(q, 1100, { uv: 0.3 }), mat: "coche" }, { n: "llanta@1", m: bajar(soldar(q, 2e-3, 9, 1 / 512), 260, { uv: 0.2 }), mat: "coche" });
  }
  if (process.env.V) console.log(k, M.map((q) => q.n + ":" + q.m.idx.length / 3 + "/" + q.m.pos.length / 3 + "/" + (q.m.col ? "c" : "-")).join(" "));
  const [q0, q1] = caja(juntar(L).pos);
  const ruta = `${A}/coches/${k}.glb`, tri = await guardar(ruta, M, { coche: {} }, { llantas: R.map(({ x, y, z, r }) => [x, y, z, r].map((v) => +v.toFixed(3))), caja: [...q0, ...q1].map((v) => +v.toFixed(2)) });
  console.log(k.padEnd(9), M.map((q) => q.n + ":" + q.m.idx.length / 3).join(" "), "llantas", R.map((q) => q.g + "@" + [q.x, q.y, q.z, q.r].map((v) => v.toFixed(2))).join(" "), JSON.stringify(INFO[k]), (statSync(ruta).size / 1e3 | 0) + "k");
}
