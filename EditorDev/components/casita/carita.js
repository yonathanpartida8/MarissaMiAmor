/**
 * (Fase 116) LA CARITA, PIXEL POR PIXEL (en la rejilla fina del monito: cuadritos de 2).
 *
 * Antes sólo la cara normal estaba en la rejilla fina; las demás (feliz, dormido, sorpresa, corazones, triste…) eran
 * cuadrotes del doble, encimados y, de lado, fuera de lugar. Ahora cada rasgo es un dibujito hecho a mano en su lugar,
 * de frente y de tres cuartos (de lado el de cerca completo y el de lejos angostito, como se ve en perspectiva):
 *   · Los ojos: el párpado de arriba grueso (más oscuro y largo hacia afuera), el iris en cuatro tonos (hondo arriba por
 *     la sombra del párpado, claro abajo), la pupila, el brillo grande y el chiquito (los dos del mismo lado en los dos
 *     ojos: la luz viene de arriba a la derecha) y, según la emoción, lo blanco del ojo, el párpado de abajo, lágrimas…
 *   · Las cejas: delgadas, del color del pelo más hondo; cada emoción las mueve (suben, se juntan, se caen).
 *   · La nariz (una sombrita; de lado, su bultito en la orilla), las chapitas suaves y, cuando toca, el sonrojo con sus
 *     rayitas y las lágrimas que bajan por los cachetes.
 *   · La boca: una forma distinta para cada emoción (no sólo cambia la boca: cambian ojos, cejas y boca juntos).
 * Cada pieza va en su grupo (`ojo-*`, `bo-*`, `ca-cejas*`, `ca-rubor`, `ca-lagrimas`): el dibujo de siempre las
 * prende y apaga con CSS y el monito de bulto escoge las de su carita (CARITAS, cssCarita).
 */

/* Las caritas: qué ojos, cejas, boca y extras lleva cada una. */
const DEF = {
  normal: { ojo: "n", ceja: "", boca: "n" },
  medio: { ojo: "m", ceja: "", boca: "n" },                       // parpadeo a la mitad (y entre una carita y otra)
  feliz: { ojo: "a", ceja: "f", boca: "a" },
  sonriente: { ojo: "f", ceja: "f", boca: "s", extra: ["rubor"] },
  enamorado: { ojo: "c", ceja: "f", boca: "a", extra: ["rubor"] },
  sorpresa: { ojo: "s", ceja: "s", boca: "o" },
  triste: { ojo: "t", ceja: "t", boca: "t" },
  enojado: { ojo: "e", ceja: "e", boca: "e" },
  avergonzado: { ojo: "v", ceja: "t", boca: "v", extra: ["rubor"] },
  dormido: { ojo: "z", ceja: "", boca: "z" },
  sonando: { ojo: "z", ceja: "", boca: "s", extra: ["rubor"] },   // (Fase 126) soñando bonito
  llorando: { ojo: "l", ceja: "t", boca: "l", extra: ["lagrimas"] },
  guino: { ojo: "g", ceja: "f", boca: "a" },
  besito: { ojo: "f", ceja: "f", boca: "b", extra: ["rubor"] },
  bostezo: { ojo: "z", ceja: "t", boca: "o" },
  habla: { ojo: "n", ceja: "", boca: "a" },
  come: { ojo: "n", ceja: "", boca: "o" },
  ojosD: { ojo: "d", ceja: "", boca: "n" }, ojosI: { ojo: "i", ceja: "", boca: "n" },   // (Fase 127) sólo los ojos voltean (a la derecha o a la izquierda de la pantalla)
};
export const CARITAS = Object.keys(DEF);
/** ¿Las dos caritas tienen los mismos ojos? (si no, al cambiar de una a otra los ojos pasan por la mitad) */
export const mismosOjos = (a, b) => (DEF[a]?.ojo ?? "n") === (DEF[b]?.ojo ?? "n");
const OJOS_CL = ["n", "m", "a", "f", "c", "s", "t", "e", "v", "z", "l", "g", "d", "i"].map((k) => "ojo-" + k);
const BOCAS_CL = ["n", "a", "s", "o", "t", "e", "v", "z", "l", "b"].map((k) => "bo-" + k);
const CEJAS_CL = ["ca-cejas", "ca-cejas-f", "ca-cejas-s", "ca-cejas-t", "ca-cejas-e"];
/** Lo que va escondido de entrada (todo lo que no es la carita normal). */
export const OCULTO_CARA = [...OJOS_CL.filter((c) => c !== "ojo-n"), ...BOCAS_CL.filter((c) => c !== "bo-n"), ...CEJAS_CL.filter((c) => c !== "ca-cejas"), "ca-rubor", "ca-lagrimas"].map((c) => "." + c).join(",");
/** El CSS que pone una carita (sobre lo de entrada). */
export function cssCarita(nombre) {
  const d = DEF[nombre];
  if (!d || nombre === "normal") return "";
  const fuera = [], dentro = [];
  if (d.ojo !== "n") { fuera.push(".ojo-n"); dentro.push(".ojo-" + d.ojo); }
  if (d.boca !== "n") { fuera.push(".bo-n"); dentro.push(".bo-" + d.boca); }
  if (d.ceja) { fuera.push(".ca-cejas"); dentro.push(".ca-cejas-" + d.ceja); }
  for (const x of d.extra || []) dentro.push(".ca-" + x);
  return (fuera.length ? `${fuera.join(",")}{display:none!important}` : "") + (dentro.length ? `${dentro.join(",")}{display:inline!important}` : "");
}

/* ── Los dibujitos (ojo IZQUIERDO de la pantalla: su rabillo de afuera es la columna 0) ──
   L párpado/pestaña · l párpado suave · K iris hondo · D iris oscuro · I iris · C iris claro · P pupila · S blanco del ojo
   s párpado de abajo · k pliegue del párpado · W brillo · w brillito · T lágrima · t lágrima honda · H corazón.
   Filas 14 a 21 (el párpado de un ojo abierto va en la 16). */
const OJO = {
  n: [".....", ".....", "LLLLl", "LKKWK", "LDPPD", ".IPPI", ".wIIC", "..CC."],
  m: [".....", ".....", ".kkk.", "LLLLl", "LDPPD", ".wIIC", "..CC.", "....."],
  a: [".....", ".....", "LLLLl", "LKKWK", "LDPPD", ".wIIC", ".sss.", "....."],
  f: [".....", ".....", ".....", ".LLL.", "L...L", "l...l", ".....", "....."],
  c: [".....", ".....", "LLLLl", "LKHKH", "LDHHH", ".IIHI", ".wIIC", "..CC."],
  s: [".....", ".LLLl", "LKKWS", "LDPDS", "SCICS", ".SSS.", ".....", "....."],
  t: [".....", ".....", "...Ll", ".LLKK", "LDPWD", ".IPPI", ".wIIC", "..CC."],
  e: [".....", ".....", "L....", "LLL..", "LDPLl", ".IPWI", "..CC.", "....."],
  v: [".....", ".....", ".kkk.", "LLLLl", "LKKWD", "LPPIC", ".CC..", "....."],
  z: [".....", ".....", ".....", ".....", ".....", "L....", ".LLLl", "....."],
  l: [".....", ".....", "LLLLl", "LKKWK", "LDPPD", ".IPPW", ".TTT.", "....."],
  // (Fase 127) El iris hacia un lado y lo blanco del otro (d: hacia la nariz en este ojo; i: hacia afuera).
  d: [".....", ".....", "LLLLl", "LSKKW", "LSDPP", ".SIPP", ".SIIC", "..CC."],
  i: [".....", ".....", "LLLLl", "KKWKS", "DPPDS", "IPPIS", ".IICS", ".CC.."],
};
// Las cejas (izquierda de la pantalla; filas 11 a 15, justo arriba del párpado). B ceja · b ceja suave.
const CEJA = {
  "": [".....", ".....", ".BBB.", "B...b", "....."],
  f: [".....", ".BBB.", "B...b", ".....", "....."],
  s: [".BBB.", "B...B", ".....", ".....", "....."],
  t: [".....", "....B", "..BB.", "bB...", "....."],
  e: [".....", ".....", "bB...", ".BBB.", "...BB"],
};
// Las bocas de frente (columnas 21 a 28, filas 23 a 27). M línea · m orilla suave · O adentro · T lengua · W dientes.
const BOCA = {
  n: ["........", "........", "..m..m..", "...MM...", "........"],
  a: ["........", "..m..m..", "..MMMM..", "..MOTM..", "...MM..."],
  s: ["........", ".m....m.", ".MOOOOM.", "..MTTM..", "...MM..."],
  o: ["........", "........", "...MM...", "..MOOM..", "...MM..."],
  t: ["........", "........", "...MM...", "..m..m..", "........"],
  e: ["........", "........", "..mMMm..", "..M..M..", "........"],
  v: ["........", "........", "..M.M...", "...M.Mm.", "........"],
  z: ["........", "........", "........", "...Mm...", "........"],
  l: ["........", "...MM...", "..MOOM..", ".MOTTOM.", "..MMMM.."],
  b: ["........", "........", "....M...", "...M....", "....M..."],
};

/* ── Dónde va cada cosa ── */
const LUGAR = {
  f: { ojos: [[17, false], [28, true]], cejas: [[17, false], [28, true]], boca: 21, chapas: [[15, false], [30, true]], lagrimas: [[17, false], [32, true]], nariz: [[24, 22, "s"], [25, 21, "l"]] },
  // De tres cuartos (ve a la derecha): el ojo de cerca completo; el de lejos, angostito (tres columnas).
  l: { ojos: [[25, false], [32, true, [1, 3, 4]]], cejas: [[25, false], [32, true, [1, 3, 4]]], boca: 27, bocaQuita: [0], chapas: [[21, false]], lagrimas: [[25, false], [34, true]], nariz: [[35, 22, "s"], [36, 21, "p"]] },
};

const espejo = (map) => map.map((f) => [...f].reverse().join(""));
const columnas = (map, cs) => map.map((f) => cs.map((c) => f[c] || ".").join(""));

/** Los ojos según su estilo (grandotes: un renglón más de iris; puntitos: dos rayitas; pestañitas: su colita). */
function ojoDe(k, estilo) {
  let m = OJO[k].slice();
  if (estilo === "puntitos" && !["f", "z", "m"].includes(k)) {
    const p = k === "s" ? [".....", ".....", "..LL.", ".L..L", ".L..L", "..LL.", ".....", "....."] : k === "e" ? [".....", ".....", ".....", ".LL..", "..LL.", "..LL.", ".....", "....."] : k === "d" ? [".....", ".....", ".....", "...LL", "...LW", "...LL", ".....", "....."] : k === "i" ? [".....", ".....", ".....", "LL...", "LW...", "LL...", ".....", "....."] : [".....", ".....", ".....", "..LL.", "..LW.", "..LL.", ".....", "....."];
    return p;
  }
  if (estilo === "grandes" && !["f", "z", "m"].includes(k)) {
    // Un renglón más: el párpado sube uno y el iris de arriba se repite.
    const i = m.findIndex((f) => /L/.test(f));
    if (i > 0) { const iris = m[i + 1].replace(/[WH]/g, (x) => x).replace(/^L/, "L"); m = [...m.slice(1, i + 1), iris.replace(/W/g, "K"), ...m.slice(i + 1)]; }
  }
  if (estilo === "pestanas" && !["z"].includes(k)) {
    const i = m.findIndex((f) => /L/.test(f));
    if (i > 0) m[i - 1] = "L" + m[i - 1].slice(1);
  }
  return m;
}

export function caritaSVG(K, R, svgDe) {
  const { Capa, osc, cla, sombraPiel } = K, vista = R.vista === "l" ? "l" : "f", lugar = LUGAR[vista];
  const piel = R.piel, I = R.I, P = R.P, estilo = R.ojos || "redondos";
  const mezcla = (a, b, t) => { const x = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = x(a), B = x(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const PAL = {
    // (El iris: hondo y frío arriba, cálido y claro abajo, como si la luz entrara por abajo del ojo.)
    L: "#2a1d2b", l: mezcla("#2a1d2b", piel, 0.45), K: mezcla(osc(I, 0.3), "#2a1d3b", 0.3), D: osc(I, 0.62), I, C: mezcla(cla(I, 0.2), "#f0a070", 0.32), P: "#1a1220",
    S: "#f7f1f5", s: sombraPiel(piel, 0.38), k: sombraPiel(piel, 0.2), W: "#ffffff", w: mezcla(cla(I, 0.5), "#ffe0b8", 0.6), T: "#bfe6ff", t: "#7cc0f0", H: "#ffd3e6",
    B: osc(P, 0.72), b: mezcla(osc(P, 0.72), piel, 0.45),
    M: "#9a4458", m: mezcla("#9a4458", piel, 0.5), O: "#5e1c33", "Ţ": "#ff86a6",
  };
  const pinta = (n, map, x0, y0, pal = PAL, tr = {}) => { map.forEach((f, r) => [...f].forEach((ch, c) => { if (ch === ".") return; const col = tr[ch] ?? pal[ch]; if (col) n.pon(x0 + c, y0 + r, col); })); return n; };
  const grupo = (cls, n) => `<g class="${cls}">${svgDe(n)}</g>`;
  const out = [];

  // Los ojos: el de la izquierda tal cual; el de la derecha reflejado, con sus brillos del mismo lado que el otro
  // (la luz viene de un solo lado: un brillo de cada lado se ve bizco).
  const ojoCapa = (k) => {
    const n = new Capa(2), base = ojoDe(k === "g" ? "n" : k, estilo);
    for (const [x0, der, cols] of lugar.ojos) {
      let m = base;
      if (k === "g" && der) m = ojoDe("f", estilo);
      else if (k === "g") m = ojoDe("n", estilo);
      if ((k === "d" || k === "i") && der) m = ojoDe(k === "d" ? "i" : "d", estilo);   // (los dos ojos ven hacia el mismo lado)
      if (der) {
        const brillos = [];
        m.forEach((f, r) => [...f].forEach((ch, c) => { if (ch === "W" || ch === "w") brillos.push([c - 1, r, ch]); }));
        m = espejo(m.map((f) => f.replace(/[Ww]/g, "I")));
        brillos.forEach(([c, r, ch]) => { if (c >= 0 && /[KDICP]/.test(m[r][c])) m[r] = m[r].slice(0, c) + ch + m[r].slice(c + 1); });
        if (cols) m = columnas(m, cols);
      }
      pinta(n, m, x0, 14, PAL, { T: PAL.T });
      // Lágrima en la orilla de abajo (el tono hondo).
      if (k === "l") n.cada((c, r, col) => { if (col === PAL.T && r === 21) n.pon(c, r, PAL.t); });
    }
    return n;
  };
  out.push(`<g class="ca-ojos ojo-n">${svgDe(ojoCapa("n"))}</g>`);
  for (const k of ["m", "a", "f", "c", "s", "t", "e", "v", "z", "l", "g", "d", "i"]) out.push(grupo("ojo-" + k, ojoCapa(k)));

  // Las cejas.
  const cejaCapa = (k) => {
    const n = new Capa(2);
    for (const [x0, der, cols] of lugar.cejas) { let m = CEJA[k]; if (der) { m = espejo(m); if (cols) m = columnas(m, cols); } pinta(n, m, x0, 11); }
    return n;
  };
  out.push(grupo("ca-cejas", cejaCapa("")));
  for (const k of ["f", "s", "t", "e"]) out.push(grupo("ca-cejas-" + k, cejaCapa(k)));

  // La nariz y las chapitas (siempre), el sonrojo y las lágrimas (cuando toca).
  const nariz = new Capa(2);
  for (const [c, r, t] of lugar.nariz) nariz.pon(c, r, t === "s" ? sombraPiel(piel, 0.3) : t === "l" ? cla(piel, 0.12) : piel);
  const chapas = new Capa(2), rubor = new Capa(2), RS = "#f5a0b5", RF = mezcla(RS, piel, 0.55), RH = "#e46f8f";
  for (const [x0, der] of lugar.chapas) {
    const m1 = [".fRf.", "..f.."], m2 = [".h.h.", "hRhRh", ".RRR."], tr = { f: RF, R: RS, h: RH };
    pinta(chapas, der ? espejo(m1) : m1, x0, 22, PAL, tr);
    pinta(rubor, der ? espejo(m2) : m2, x0, 21, PAL, tr);
  }
  if (vista === "l") { chapas.pon(34, 22, RF); rubor.pon(34, 22, RS).pon(34, 21, RH); }
  // Las lágrimas bajan del rabillo de afuera por el cachete (de lado, la del ojo de lejos es una rayita).
  const lagrimas = new Capa(2);
  for (const [x0, der] of lugar.lagrimas) {
    const angosta = vista === "l" && der, m = angosta ? ["T", "t", "T", "t"] : [".T", "T.", "T.", ".t", ".T"];
    pinta(lagrimas, der && !angosta ? espejo(m) : m, angosta ? x0 : der ? x0 - 1 : x0 - 1, 21, PAL);
  }
  out.push(grupo("ca-nariz", nariz), grupo("ca-chapas", chapas), grupo("ca-rubor", rubor), grupo("ca-lagrimas", lagrimas));

  // Las bocas.
  for (const k of Object.keys(BOCA)) {
    const n = new Capa(2);
    let m = BOCA[k].map((f) => f.replace(/T/g, "Ţ"));
    if (lugar.bocaQuita) m = m.map((f) => [...f].filter((_, i) => !lugar.bocaQuita.includes(i)).join(""));
    pinta(n, m, lugar.boca, 23);
    // (De lado no se sale de la cara.)
    if (vista === "l") n.cada((c, r) => { if (c > 35) n.quita(c, r); });
    out.push(grupo("bo-" + k, n));
  }
  return out.join("");
}
/** (De lado) el bultito de la nariz en la orilla de la cara: un pixel más de piel (con su contorno). */
export function narizDeLado(K, piel) { return new K.Capa(2).pon(36, 21, piel); }
