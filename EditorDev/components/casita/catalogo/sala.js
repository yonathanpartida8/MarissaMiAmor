/** La sala: sillones, tele, lámparas, libros, música, pecera y chimenea. */
import { svg, OL, OL2, tono, brillo, corazon, estrella, hoja, sentado, MADERA, MADERA_O, MADERA_C } from "./arte.js";

const PASTEL = ["#ff9cbf", "#c9a7ff", "#8fd0ff", "#ffd96b", "#94dfbd", "#ffb48a", "#f2f2f2"];

/**
 * (Fase 122) LO QUE PASA EN LA TELE, para los dos: un atardecer en el mar con una pareja sentada en el muelle, una
 * noche de estrellas sobre la ciudad y una chimenea encendida. En pixel (cuadritos de 2 del mundo, como lo fino de la
 * casita), con lo que se mueve en sus partes (las estrellas titilan, las flamas y el corazón respiran).
 */
function pantallaPx(dibujar) {
  const W = 63, H = 40, G = Array.from({ length: H }, () => Array(W).fill(null));
  const fuera = (x, y) => { const r = 4, cx = x < r ? r : x > W - 1 - r ? W - 1 - r : x, cy = y < r ? r : y > H - 1 - r ? H - 1 - r : y; return Math.hypot(x - cx, y - cy) > r + 0.2; };
  const p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H && !fuera(x, y)) G[y][x] = c; };
  const r = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c); };
  const capas = [];
  dibujar({ p, r, W, H, capa: (clase, f) => { const g = Array.from({ length: H }, () => Array(W).fill(null)), q = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H && !fuera(x, y)) g[y][x] = c; }; f(q); capas.push([clase, g]); } });
  const aSvg = (M) => { let t = ""; M.forEach((f, y) => { for (let x = 0; x < W;) { const c = f[x]; if (!c) { x++; continue; } let n = 1; while (f[x + n] === c) n++; t += `<rect x="${12 + x * 2}" y="${10 + y * 2}" width="${n * 2}" height="2" fill="${c}"/>`; x += n; } }); return t; };
  return aSvg(G) + capas.map(([clase, g]) => `<g class="${clase}">${aSvg(g)}</g>`).join("");
}
/** Bandas de cielo en escalones (con su orilla de un pixel tramada entre una y otra). */
const bandas = (r, p, cols, y0, alto, W) => { const h = alto / cols.length; cols.forEach((c, i) => { r(0, Math.round(y0 + i * h), W, Math.ceil(h) + 1, c); if (i) for (let x = i % 2; x < W; x += 2) p(x, Math.round(y0 + i * h) - 1, c); }); };
const CANAL_ATARDECER = pantallaPx(({ p, r, W, H, capa }) => {
  bandas(r, p, ["#2b1d3f", "#4a2a52", "#7a3a5e", "#b5536a", "#e07a6a", "#f2a26b"], 0, 24, W);
  // El sol a medio meterse, con su halo, y su reflejo en el agua.
  for (let y = 14; y < 25; y++) for (let x = 36; x < 52; x++) { const d = Math.hypot(x - 44, y - 24); if (d < 7) p(x, y, d < 5 ? "#ffe9c4" : "#ffd59a"); else if (d < 8.4 && (x + y) % 2) p(x, y, "#f7b27a"); }
  bandas(r, p, ["#5a3a5a", "#4a3050", "#3b2a4a", "#2e2240"], 24, 16, W);
  for (let y = 25; y < 40; y += 2) { const a = 2 + (y - 24) * 0.9; for (let x = Math.round(44 - a); x <= 44 + a; x++) if ((x * 7 + y * 3) % 5 < 2) p(x, y, y < 30 ? "#ffcf96" : "#e8996f"); }
  for (const [x, y, w] of [[6, 28, 5], [20, 32, 4], [54, 30, 5], [12, 36, 6]]) r(x, y, w, 1, "#7c4a6a");
  // El muelle y la pareja sentada en la orilla, cabeza con cabeza (en silueta, a contraluz).
  r(0, 27, 26, 2, "#1c1222"); for (const x of [3, 11, 19]) r(x, 29, 1, 8, "#1c1222");
  const S = "#1c1222";
  r(13, 22, 3, 5, S); r(14, 20, 2, 2, S); p(13, 21, S); r(12, 27, 2, 2, S); r(15, 27, 1, 2, S);          // ella (con su pelo largo)
  r(17, 21, 3, 6, S); r(17, 19, 3, 2, S); p(16, 23, S); r(18, 27, 2, 2, S);                               // él, recargado en ella
  capa("flota", (q) => { for (const [x, y] of [[15, 15], [16, 15], [18, 15], [19, 15], [15, 16], [16, 16], [17, 16], [18, 16], [19, 16], [16, 17], [17, 17], [18, 17], [17, 18]]) q(x, y, "#ff8fae"); q(16, 15, "#ffc1d1"); });
});
const CANAL_ESTRELLAS = pantallaPx(({ p, r, W, H, capa }) => {
  bandas(r, p, ["#0d1029", "#121636", "#181d44", "#202656", "#2a2f64"], 0, H, W);
  // La luna creciente con su luz y unas nubecitas delgadas.
  for (let y = 4; y < 16; y++) for (let x = 44; x < 56; x++) { const a = Math.hypot(x - 50, y - 10), b = Math.hypot(x - 53, y - 8); if (a < 5.2 && b > 4.4) p(x, y, a < 4 ? "#fff1c4" : "#e9d9a8"); else if (a < 6.6 && b > 4.4 && (x + y) % 2) p(x, y, "#3a3f78"); }
  r(30, 15, 14, 1, "#3a3f78"); r(34, 14, 6, 1, "#3a3f78"); r(6, 9, 12, 1, "#2f3470");
  // La ciudad dormida con sus ventanitas prendidas.
  const edif = [[0, 28, 7], [7, 24, 5], [12, 30, 6], [18, 22, 6], [24, 27, 8], [32, 25, 5], [37, 31, 7], [44, 23, 6], [50, 29, 6], [56, 26, 7]];
  for (const [x, y, w] of edif) { r(x, y, w, H - y, "#0a0b1e"); for (let j = y + 2; j < H - 1; j += 3) for (let i = x + 1; i < x + w - 1; i += 2) if (((i * 13 + j * 7) % 5) < 2) p(i, j, ((i + j) % 3) ? "#ffcf7a" : "#ffe9b0"); }
  capa("tilin", (q) => { for (const [x, y] of [[8, 4], [22, 7], [33, 3], [27, 12], [40, 9], [14, 14], [59, 15]]) { q(x, y, "#ffffff"); q(x - 1, y, "#8f95d0"); q(x + 1, y, "#8f95d0"); q(x, y - 1, "#8f95d0"); q(x, y + 1, "#8f95d0"); } });
  capa("tilin d2", (q) => { for (const [x, y] of [[4, 12], [18, 3], [37, 6], [61, 4], [25, 17]]) { q(x, y, "#ffe9a8"); } });
});
const CANAL_CHIMENEA = pantallaPx(({ p, r, W, H, capa }) => {
  r(0, 0, W, H, "#1a1016");
  // La chimenea de piedra con su repisa, el hogar oscurito y los leños.
  for (let y = 4; y < H; y++) for (let x = 8; x < 55; x++) { const piedra = ((Math.floor(x / 5) + Math.floor(y / 3)) % 2) ? "#5a4a4e" : "#6a585c"; p(x, y, x % 5 === 0 || y % 3 === 0 ? "#3e3034" : piedra); }
  r(5, 3, 53, 2, "#7a5a44"); r(5, 5, 53, 1, "#4a3428");
  for (let y = 14; y < H; y++) for (let x = 18; x < 45; x++) { const arco = y < 18 && Math.hypot(x - 31.5, (y - 18) * 1.6) > 13.5; if (!arco) p(x, y, y > 34 ? "#2a1612" : "#120a0c"); }
  r(20, 33, 24, 2, "#4a2b22"); r(22, 31, 20, 2, "#6b3d2a"); for (let x = 23; x < 41; x += 4) p(x, 32, "#8a5236");
  for (let x = 21; x < 43; x++) if (x % 3) p(x, 35, "#ff7a3a");
  // Las flamas (tres capas que respiran a destiempo) y el resplandor en el piso.
  const flama = (q, alto, c) => { for (let y = 0; y < alto; y++) { const w = Math.max(0, Math.round((alto - y) * 0.55 - (y < 2 ? 1 : 0))); for (const cx of [27, 32, 37]) for (let x = cx - w; x <= cx + w; x++) q(x, 30 - y, c); } };
  capa("tilin", (q) => flama(q, 12, "#ff8a3d"));
  capa("tilin d2", (q) => flama(q, 9, "#ffc24a"));
  capa("tilin d3", (q) => flama(q, 5, "#fff0a8"));
  r(8, H - 2, 47, 2, "#3a1e18");
});

export const ITEMS = {
  sofa: {
    n: "Sillón grande", cat: "sala", w: 220, h: 124, colores: PASTEL,
    lugares: [sentado(-39, -62), sentado(39, -62)],
    arte: (e, C) => svg(220, 124, `
      <rect x="12" y="14" width="196" height="72" rx="32" fill="${C}" ${OL}/>
      <rect x="28" y="22" width="164" height="14" rx="7" fill="#fff" opacity=".25"/>
      ${corazon(110, 46, 1.2, tono(C, 0.85))}
      <rect x="40" y="34" width="36" height="30" rx="12" fill="${tono(C, 1.4)}" ${OL2} transform="rotate(-12 58 49)"/>
      <rect x="146" y="34" width="36" height="30" rx="12" fill="${tono(C, 1.25)}" ${OL2} transform="rotate(10 164 49)"/>
      <rect x="2" y="48" width="44" height="62" rx="20" fill="${tono(C, 0.9)}" ${OL}/>
      <rect x="174" y="48" width="44" height="62" rx="20" fill="${tono(C, 0.9)}" ${OL}/>
      ${brillo(8, 54, 30, 8, 4)}${brillo(180, 54, 30, 8, 4)}
      <rect x="34" y="62" width="74" height="34" rx="14" fill="${tono(C, 1.18)}" ${OL}/>
      <rect x="112" y="62" width="74" height="34" rx="14" fill="${tono(C, 1.18)}" ${OL}/>
      ${brillo(40, 66, 62, 7, 4)}${brillo(118, 66, 62, 7, 4)}
      <rect x="16" y="92" width="188" height="20" rx="10" fill="${tono(C, 0.8)}" ${OL}/>
      <rect x="28" y="108" width="12" height="15" rx="4" fill="${MADERA_O}"/><rect x="180" y="108" width="12" height="15" rx="4" fill="${MADERA_O}"/>`),
  },
  sillon: {
    n: "Sillita", cat: "sala", w: 120, h: 118, colores: ["#c9a7ff", "#ff9cbf", "#ffd96b", "#94dfbd", "#8fd0ff"],
    lugares: [sentado(0, -58)],
    arte: (e, C) => svg(120, 118, `
      <path d="M18 70V30a30 30 0 0 1 30-28h24a30 30 0 0 1 30 28v40z" fill="${C}" ${OL}/>
      <path d="M30 26a20 20 0 0 1 20-14h20" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round" fill="none"/>
      ${[30, 50, 70, 90].map((x) => `<circle cx="${x}" cy="44" r="2.6" fill="${tono(C, 0.75)}"/>`).join("")}
      <rect x="2" y="50" width="30" height="54" rx="14" fill="${tono(C, 0.88)}" ${OL}/>
      <rect x="88" y="50" width="30" height="54" rx="14" fill="${tono(C, 0.88)}" ${OL}/>
      <rect x="24" y="58" width="72" height="34" rx="14" fill="${tono(C, 1.2)}" ${OL}/>${brillo(30, 62, 60, 7, 4)}
      <rect x="10" y="90" width="100" height="16" rx="8" fill="${tono(C, 0.8)}" ${OL}/>
      <path d="M20 104l-4 13M100 104l4 13" stroke="${MADERA_O}" stroke-width="6" stroke-linecap="round"/>`),
  },
  mesita: {
    n: "Mesita", cat: "sala", w: 150, h: 70, y: 548, al: "mesa", superficie: [[30, 26], [120, 26]],
    arte: () => svg(150, 70, `
      <path d="M58 10c0-8 6-10 10-10s10 2 10 10l-3 14h-14z" fill="#8fd0ff" ${OL2}/>
      <path d="M68 2c-4-6-1-12 4-12" stroke="#57b884" stroke-width="2.5" fill="none"/>${corazon(73, -12, 0.7, "#ff5c93")}
      <g class="adorno"><rect x="92" y="14" width="34" height="10" rx="3" fill="#ffb48a" ${OL2}/><rect x="96" y="6" width="28" height="9" rx="3" fill="#c9a7ff" ${OL2}/></g>
      <ellipse cx="75" cy="27" rx="73" ry="9" fill="${MADERA}" ${OL}/>${brillo(20, 22, 90, 4, 2)}
      <rect x="10" y="30" width="130" height="10" rx="4" fill="${MADERA_O}"/>
      <path d="M22 38l-6 30M128 38l6 30M48 40l-2 24M102 40l2 24" stroke="${MADERA_O}" stroke-width="7" stroke-linecap="round"/>`),
  },
  tele: {
    n: "Tele", cat: "sala", w: 150, h: 156, al: "tele",
    arte: () => svg(150, 156, `
      <rect x="6" y="108" width="138" height="44" rx="8" fill="${MADERA}" ${OL}/>
      <rect x="14" y="116" width="58" height="28" rx="5" fill="${MADERA_C}" ${OL2}/><rect x="78" y="116" width="58" height="28" rx="5" fill="${MADERA_C}" ${OL2}/>
      <circle cx="43" cy="130" r="3" fill="${MADERA_O}"/><circle cx="107" cy="130" r="3" fill="${MADERA_O}"/>
      <rect x="66" y="96" width="18" height="14" fill="#7d6a78"/>
      <rect x="4" y="2" width="142" height="98" rx="14" fill="#4f4458" ${OL}/>
      <rect x="12" y="10" width="126" height="80" rx="9" class="pantalla" fill="#2d2838"/>
      <g class="canal c1">${CANAL_ATARDECER}</g>
      <g class="canal c2">${CANAL_ESTRELLAS}</g>
      <g class="canal c3">${CANAL_CHIMENEA}</g>
      <path d="M20 16l20 0-18 26z" fill="#fff" opacity=".12"/>
      <circle cx="130" cy="95" r="2.2" class="led" fill="#ff5c93"/>`),
  },
  lampara: {
    n: "Lámpara", cat: "sala", w: 64, h: 196, al: "luz", luz: true,
    arte: () => svg(64, 196, `
      <path class="luz" d="M10 62L-38 196h140L54 62z" fill="#fff3b0" opacity=".38"/>
      <rect x="29" y="58" width="6" height="128" rx="3" fill="#b39a8a"/>
      <ellipse cx="32" cy="188" rx="24" ry="7" fill="#9c8577" ${OL2}/>
      <path d="M10 62L20 8h24l10 54z" fill="#ffe08a" ${OL}/>
      <path d="M20 14l-5 40" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
      <path d="M10 62h44" stroke="#f0b94a" stroke-width="4"/>`),
  },
  librero: {
    n: "Librero", cat: "sala", w: 132, h: 204, al: "libro",
    arte: () => {
      const libros = (y, xs) => xs.map(([x, w, h, c]) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" ${OL2}/><rect x="${x + 2}" y="${y - h + 6}" width="${w - 4}" height="3" fill="#fff" opacity=".45"/>`).join("");
      return svg(132, 204, `
        <rect x="4" y="4" width="124" height="196" rx="8" fill="${MADERA}" ${OL}/>
        <rect x="12" y="12" width="108" height="180" rx="4" fill="${MADERA_O}"/>
        ${[60, 112, 164].map((y) => `<rect x="10" y="${y}" width="112" height="8" fill="${MADERA}"/>`).join("")}
        ${libros(60, [[16, 12, 40, "#ff86b0"], [29, 10, 34, "#ffd96b"], [40, 14, 44, "#8fd0ff"], [55, 10, 38, "#c9a7ff"]])}
        <path d="M80 60c-2-14 6-22 12-26 6 4 14 12 12 26z" fill="#7fd29b" ${OL2}/><rect x="84" y="50" width="16" height="10" rx="3" fill="#ffb48a"/>
        ${libros(112, [[16, 14, 40, "#94dfbd"], [31, 11, 32, "#ff9cbf"], [70, 12, 42, "#ffb48a"], [83, 10, 36, "#8fd0ff"], [94, 14, 40, "#ffd96b"]])}
        <path d="M44 112l20-30 4 3-18 27z" fill="#c9a7ff" ${OL2}/>
        ${libros(164, [[16, 12, 36, "#c9a7ff"], [29, 14, 42, "#ff86b0"], [44, 10, 30, "#94dfbd"]])}
        <circle cx="90" cy="150" r="12" fill="#ffd0e2" ${OL2}/>${corazon(90, 151, 0.8, "#ff5c93")}
        <rect x="10" y="190" width="10" height="10" fill="${MADERA_O}"/><rect x="112" y="190" width="10" height="10" fill="${MADERA_O}"/>`);
    },
  },
  tocadiscos: {
    n: "Tocadiscos", cat: "sala", w: 112, h: 120, al: "musica", musica: "baile",
    arte: () => svg(112, 120, `
      <rect x="6" y="46" width="100" height="70" rx="8" fill="${MADERA}" ${OL}/>
      <rect x="14" y="56" width="40" height="52" rx="6" fill="#6b5a66"/>${[64, 72, 80, 88, 96].map((y) => `<rect x="18" y="${y}" width="32" height="3" rx="1.5" fill="#8a7a86"/>`).join("")}
      <circle cx="80" cy="74" r="6" fill="${MADERA_C}" ${OL2}/><circle cx="80" cy="94" r="6" fill="${MADERA_C}" ${OL2}/>
      <rect x="2" y="30" width="108" height="20" rx="6" fill="#ff9cbf" ${OL}/>
      <g class="disco"><ellipse cx="48" cy="30" rx="34" ry="9" fill="#3a2f40"/><ellipse cx="48" cy="30" rx="22" ry="5.5" fill="none" stroke="#5a4c62" stroke-width="1.5"/><ellipse cx="48" cy="30" rx="8" ry="2.6" fill="#ff5c93"/></g>
      <path d="M96 22l-6 6-20 4" stroke="#b39a8a" stroke-width="4" stroke-linecap="round" fill="none"/><circle cx="96" cy="22" r="5" fill="#b39a8a"/>
      <g class="notas"><path d="M30 14v-14l10-3v12" stroke="#ff5c93" stroke-width="3" fill="none"/><circle cx="27" cy="14" r="4" fill="#ff5c93"/><circle cx="37" cy="10" r="4" fill="#ff5c93"/><path class="d2" d="M70 8v-12" stroke="#c9a7ff" stroke-width="3"/><circle class="d2" cx="67" cy="8" r="4" fill="#c9a7ff"/></g>`),
  },
  pecera: {
    n: "Pecera", cat: "sala", w: 124, h: 142, al: "pecera",
    arte: () => svg(124, 142, `
      <rect x="14" y="92" width="96" height="48" rx="6" fill="${MADERA}" ${OL}/><rect x="22" y="100" width="80" height="30" rx="4" fill="${MADERA_C}" ${OL2}/>
      <rect x="4" y="6" width="116" height="88" rx="12" fill="#bfe8ff" ${OL}/>
      <rect x="10" y="22" width="104" height="66" rx="8" fill="#7cc8f0" opacity=".7"/>
      <path d="M10 80q14-8 26 0t28 0 26 0 24 0v8H10z" fill="#ffe0a8"/>
      <path d="M26 82c-6-14 4-28-2-40M34 82c4-12-4-22 2-34M96 82c-4-12 6-20 0-32" stroke="#57b884" stroke-width="5" stroke-linecap="round" fill="none"/>
      <g class="pez1"><path d="M0 0c8-8 22-8 28 0-6 8-20 8-28 0zM28 0l10-7v14z" fill="#ff9e5a" transform="translate(44 44)"/><circle cx="64" cy="42" r="2" fill="#3a2a35"/></g>
      <g class="pez2"><path d="M0 0c6-6 16-6 20 0-4 6-14 6-20 0zM20 0l8-5v10z" fill="#ff86b0" transform="translate(66 64)"/><circle cx="80" cy="63" r="1.6" fill="#3a2a35"/></g>
      <g class="burbu"><circle cx="40" cy="36" r="3" fill="#fff" opacity=".8"/><circle cx="46" cy="28" r="2" fill="#fff" opacity=".8"/><circle cx="88" cy="40" r="2.5" fill="#fff" opacity=".8"/></g>
      <path d="M14 14h96" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/><path d="M110 22v40" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`),
  },
  chimenea: {
    n: "Chimenea", cat: "sala", w: 176, h: 182, al: "fuego",
    arte: () => {
      const ladrillos = Array.from({ length: 6 }, (_, f) => Array.from({ length: 6 }, (_, i) => { const x = 12 + i * 26 + (f % 2) * 13; return `<rect x="${x}" y="${44 + f * 20}" width="${Math.max(0, Math.min(23, 164 - x))}" height="17" rx="3" fill="${(i + f) % 3 ? "#f2b49d" : "#eaa38b"}"/>`; }).join("")).join("");
      return svg(176, 182, `
        <rect x="8" y="40" width="160" height="140" rx="6" fill="#e59d86" ${OL}/>
        ${ladrillos}
        <path d="M44 180v-64a44 44 0 0 1 88 0v64z" fill="#3b2c36" ${OL}/>
        <g class="brasas"><ellipse cx="88" cy="168" rx="36" ry="8" fill="#ff8a3d" opacity=".5"/></g>
        <path d="M58 172l60-10M62 162l56 10" stroke="#8a5a3b" stroke-width="9" stroke-linecap="round"/>
        <g class="fuego"><path d="M88 166c-22-4-24-26-10-40 0 12 8 12 8 4 0-14 8-22 14-28-2 14 12 20 10 38-1 14-10 24-22 26z" fill="#ff8a3d"/><path d="M88 166c-12-2-14-14-6-22 2 8 8 6 8 0 6 4 10 10 8 16-2 4-5 6-10 6z" fill="#ffd96b"/></g>
        <rect x="0" y="28" width="176" height="16" rx="5" fill="${MADERA}" ${OL}/>${brillo(8, 31, 120, 4, 2)}
        <rect x="18" y="6" width="10" height="22" rx="3" fill="#fff6ea" ${OL2}/><path d="M23 6c-3-4 0-8 0-8s3 4 0 8z" fill="#ffb84a" class="vela"/>
        <rect x="64" y="2" width="44" height="26" rx="4" fill="#fff" ${OL2}/>${corazon(86, 15, 0.9, "#ff5c93")}
        <path d="M140 28c-4-10 2-20 10-22 4 8 2 18-4 22z" fill="#7fd29b" ${OL2}/><rect x="138" y="20" width="16" height="9" rx="2" fill="#c9a7ff"/>`);
    },
  },
  alfombra: {
    n: "Alfombra", cat: "sala", capa: "alfombra", w: 270, h: 52, y: 556, colores: ["#ffd0e2", "#e3d6ff", "#cdeeff", "#fff0b8", "#d4f3e3"],
    arte: (e, C) => svg(270, 52, `
      <ellipse cx="135" cy="26" rx="132" ry="24" fill="${C}" ${OL}/>
      <ellipse cx="135" cy="26" rx="110" ry="17" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="8 8"/>
      <ellipse cx="135" cy="26" rx="70" ry="9" fill="${tono(C, 0.92)}"/>${corazon(135, 26, 0.9, "#fff")}`),
  },
};
