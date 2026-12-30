/**
 * (Fase 127) MÁS MOVIMIENTOS, HECHOS A MANO: lo que antes seguía con el dibujo plano (barrer, rastrillar, trapear, aspirar,
 * sacudir, regar, cocinar, tocar el piano, bañarse, que lo cargues, el trampolín) y muchos nuevos (el golpe contra la
 * pared con su caída y su mareo, patear, tropezarse, el vals de los dos, el frío, el calor, el estornudo, el ritmo de la
 * música, ver el celular, bostezar tapándose la boca, rascarse la cabeza…).
 *
 * Cada uno con su preparación, su acción y su recuperación; el peso pasa de un pie al otro y la cintura gira con los
 * brazos. En los que llevan herramienta sólo se dice dónde va ella: los brazos se calculan (utiles3d.js).
 *
 * `ev`: algo que pasa justo en ese cuadro (el polvo que levanta la escoba, el sonido, la patada): lo hace index.js.
 */
/** El palo de largo `L` con lo de abajo en [x, y, z] y la punta inclinada `lx` a la derecha y `lz` hacia adelante. */
const palo = (k, [x, y, z], lx, lz, L, o = {}) => ({ util: k, uX: x, uY: y, uZ: z, tX: x + lx, tY: y + Math.sqrt(Math.max(1, L * L - lx * lx - lz * lz)), tZ: z + lz, ...o });
const mD = (x, y, z) => ({ mDX: x, mDY: y, mDZ: z }), mI = (x, y, z) => ({ mIX: x, mIY: y, mIZ: z });

/** Los clips (C: cuadro, P la pose; `brazos` como en animador.js). */
export function clips127({ C, brazos }) {
  const ambos = (b, c, j) => brazos([b, c, j], [b, c, j]);
  const K = {};
  /* ── Con herramienta ── */
  // Barrer: estira a un lado, jala las cerdas por el piso cruzando enfrente, levanta con un golpecito y regresa por arriba.
  const esc = (x, y, z, lx, o) => palo("escoba", [x, y, z], lx, -5, 28, { agD: 0.5, agI: 0.8, ...o });
  K.barrer = { entrada: [C({ ...esc(-2, 1.5, 6, 2, {}), tronco: 6, rodilla: 6, rodillaD: 6 }, 160), C({ ...esc(-7, 1, 7, 5, {}), tronco: 10, torsion: -10, ladeo: -3, rodilla: 12, rodillaD: 4 }, 170)],
    ciclo: [C({ ...esc(-7, 0, 7.5, 5, { uBX: 0.6 }), tronco: 12, torsion: -14, ladeo: -4, muslo: 10, rodilla: 18, rodillaD: 4, cabezaGiro: -10 }, 130, null, 0), { ...C({ ...esc(-1, 0, 8.6, 2.5, { uBX: -2.2 }), tronco: 14, torsion: -3, ladeo: -1, muslo: 8, rodilla: 13, musloD: 4, rodillaD: 8 }, 110), ev: "barre" },
      C({ ...esc(6, 0, 7.6, -1.5, { uBX: -3 }), tronco: 12, torsion: 12, ladeo: 4, musloD: 10, rodillaD: 17, rodilla: 4, cabezaGiro: 10 }, 120), C({ ...esc(8, 2, 6.8, -3, { uBX: 1.6 }), tronco: 9, torsion: 15, ladeo: 4, musloD: 8, rodillaD: 14, cabezaGiro: 10 }, 120),
      C({ ...esc(1.5, 3.4, 6.4, 1, { uBX: 0.8 }), tronco: 7, torsion: 2, rodilla: 6, rodillaD: 8 }, 130), C({ ...esc(-5, 2, 6.8, 4, { uBX: 1 }), tronco: 9, torsion: -10, ladeo: -3, rodilla: 12, rodillaD: 4 }, 120)],
    salida: [C({ ...esc(3, 0, 5, 0, {}), tronco: 3, cabezaY: -0.5 }, 220, "feliz")] };
  // Rastrillar: alcanza lejos, clava y jala hacia él dando un pasito atrás.
  const ras = (z, y, lz, o) => palo("rastrillo", [1, y, z], 0.5, lz, 30, { agD: 0.48, agI: 0.74, ...o });
  K.rastrillar = { entrada: [C({ ...ras(8, 3, -6, {}), tronco: 6 }, 170)],
    ciclo: [C({ ...ras(12, 2, -10, {}), tronco: 18, muslo: 24, rodilla: 20, musloD: -8, rodillaD: 6 }, 170), { ...C({ ...ras(12.5, 0, -10.5, { uBZ: 1 }), tronco: 20, muslo: 26, rodilla: 24, musloD: -8, rodillaD: 8 }, 110), ev: "barre" }, C({ ...ras(8, 0, -6, { uBZ: 1.6 }), tronco: 10, muslo: 14, rodilla: 16, musloD: 0, rodillaD: 12 }, 170), C({ ...ras(4.6, 0, -2.6, { uBZ: 1.8 }), tronco: -2, muslo: 4, rodilla: 10, musloD: 6, rodillaD: 20 }, 190), C({ ...ras(6.5, 3.4, -5, {}), tronco: 4, rodilla: 6, rodillaD: 8 }, 160)],
    salida: [C({ ...ras(5, 0, -3, {}), cabezaY: -0.5 }, 220, "feliz")] };
  // Trapear: un ocho en el piso, empujando con todo el cuerpo.
  const tra = (x, z, lx, o) => palo("trapeador", [x, 0, z], lx, -6, 28, { agD: 0.5, agI: 0.8, ...o });
  K.trapear = { entrada: [C({ ...tra(-1, 6, 1, {}), tronco: 8, rodilla: 8, rodillaD: 8 }, 180)],
    ciclo: [C({ ...tra(-5, 7, 4, { uBX: 1.6, uBZ: -0.6 }), tronco: 13, torsion: -12, ladeo: -3, muslo: 12, rodilla: 18, rodillaD: 4 }, 150), { ...C({ ...tra(-0.5, 11, 1, { uBX: -1.4, uBZ: -1.4 }), tronco: 19, muslo: 20, rodilla: 20, musloD: -4, rodillaD: 8 }, 140), ev: "trapea" }, C({ ...tra(5, 9, -2, { uBX: -2.2 }), tronco: 15, torsion: 12, ladeo: 3, musloD: 12, rodillaD: 18, rodilla: 4 }, 150),
      C({ ...tra(5, 5.6, -2, { uBZ: 1.4 }), tronco: 8, torsion: 10, ladeo: 3, musloD: 8, rodillaD: 16 }, 140), C({ ...tra(0, 4.8, 1, { uBX: 1.8, uBZ: 0.6 }), tronco: 7, rodilla: 10, rodillaD: 10 }, 130), C({ ...tra(-4.6, 5, 4, { uBX: 2, uBZ: 0.4 }), tronco: 9, torsion: -10, ladeo: -3, muslo: 8, rodilla: 16 }, 130)],
    // …y se limpia la frente con el brazo.
    salida: [C({ ...palo("trapeador", [-5, 0, 4], 1, -2, 28, { agI: 0.62 }), ...mD(1, 34, 6), tronco: -2 }, 260, "bostezo"), C({ ...palo("trapeador", [-5, 0, 4], 1, -2, 28, { agI: 0.62 }), ...mD(5, 33, 5.5), tronco: -2, cabezaX: -0.5 }, 260, "feliz")] };
  // Aspirar: empuja dando el paso y jala; la otra mano en la cintura. El bote lo sigue.
  const asp = (z, o) => ({ util: "aspiradora", uX: 3.4, uY: 0, uZ: z, tX: 4.6, tY: 15.2, tZ: z - 8.6 + (o.t || 0), agD: 1, ...mI(-6, 14.5, 0.5), ...o });
  K.aspirar = { entrada: [C({ ...asp(9, {}), tronco: 6 }, 160)],
    ciclo: [C({ ...asp(9, { boZ: -2 }), tronco: 8, muslo: 6, rodilla: 10, rodillaD: 8 }, 110), { ...C({ ...asp(13, { t: -0.4, boZ: -1.4 }), tronco: 16, muslo: 24, rodilla: 18, musloD: -8, rodillaD: 6 }, 150), ev: "aspira" }, C({ ...asp(16, { t: -1.6, boZ: -0.8 }), tronco: 21, muslo: 30, rodilla: 26, musloD: -14, rodillaD: 6, tobilloD: 10 }, 210), C({ ...asp(12.5, { t: -0.6, boZ: -1.2 }), tronco: 13, muslo: 18, rodilla: 18, musloD: -4, rodillaD: 10 }, 150), C({ ...asp(8, { boZ: -2 }), tronco: 4, muslo: 4, rodilla: 8, musloD: 4, rodillaD: 14 }, 180)],
    salida: [C({ ...asp(8, { boZ: -2 }), tronco: 0, cabezaY: -0.5 }, 200, "feliz")] };
  // Sacudir: el plumero con la muñeca, rapidito, de un lado al otro y subiendo; luego sopla el polvo que quedó.
  const plu = (x, y, z, dx, F, o) => ({ util: "plumero", ...mD(x, y, z), dX: dx, dY: 0.75, dZ: 0.7, uF: F, ...o });
  K.sacudir = { entrada: [C({ ...plu(5, 18, 6, 0.3, 0, {}), tronco: 2 }, 130)],
    ciclo: [C({ ...plu(7, 23, 8, 0.75, 0.25, {}), tronco: 6, torsion: 4, ladeo: 1 }, 95, "feliz"), { ...C({ ...plu(4, 23.6, 8.6, -0.5, 0.75, {}), tronco: 6, torsion: -5 }, 95, "feliz"), ev: "sacude" }, C({ ...plu(7.4, 25, 8, 0.75, 0.25, {}), tronco: 5, torsion: 5, ladeo: 1 }, 95, "feliz"), C({ ...plu(4.2, 26, 8.2, -0.5, 0.75, {}), tronco: 4, torsion: -5, tobilloI: 8, tobilloD: 8 }, 95, "feliz"), C({ ...plu(6.6, 24.4, 8, 0.6, 0.25, {}), tronco: 5, torsion: 3 }, 95), C({ ...plu(3.6, 22, 8.4, -0.6, 0.75, {}), tronco: 7, torsion: -5 }, 95)],
    salida: [C({ ...plu(9, 15, 3, 0.5, 0, {}), tronco: 10, cabezaY: 0.5 }, 260, "besito"), C({ ...plu(8, 14, 3, 0.4, 0, {}), tronco: 0 }, 200, "feliz")] };
  // Regar: levanta la regadera con las dos manos, la inclina y la mece sobre la planta mientras cae el agua.
  const reg = (x, y, z, g, F, o) => ({ util: "regadera", ...mD(x, y, z), ...mI(x - 5.4, y - 4.4, z + 1.6), uG: g, uF: F, ...o });
  K.regar = { entrada: [C({ ...reg(4.4, 13, 5.4, 0, 0, {}), tronco: 2 }, 180), C({ ...reg(3.6, 18, 7, 6, 0, {}), tronco: 3, rodilla: 4, rodillaD: 4 }, 170)],
    ciclo: [0, 1, 2, 3, 4, 5].map((i) => { const s = Math.sin((i / 6) * Math.PI * 2); const c = C({ ...reg(3.4 + s * 1.3, 18.6 + s * 0.2, 7.4, 34 + s * 3, i / 6, { uAgua: 1 }), tronco: 8, ladeo: s * 1.5, torsion: -s * 4, rodilla: 6, rodillaD: 6, cabezaY: 0.5 }, 130, i > 2 ? "feliz" : null); return i % 3 ? c : { ...c, ev: "riega" }; }),
    salida: [C({ ...reg(4, 16, 6.4, 4, 0, {}), tronco: 2 }, 200, "sonriente")] };
  // Cocinar: revuelve en círculos con el cucharón, prueba, piensa tantito, le echa sal y sigue.
  const olla = { olX: 1.2, olY: 24.6, olZ: 13.6 };   // (su olla, en la hornilla)
  const cu = (a, o = {}) => ({ util: "cucharon", ...olla, uX: 1.2 + Math.cos(a) * 1.7, uY: 27 + (o.sube || 0), uZ: 13.6 + Math.sin(a) * 1.7, ...mD(3.6 + Math.cos(a) * 1.5, 31 + (o.sube || 0) * 0.6, 7.6 + Math.sin(a) * 1.3), ...mI(-6, 14.5, 0.5), ...o });
  const vueltas = (n) => Array.from({ length: n }, (_, i) => { const a = (i / 6) * Math.PI * 2; const c = C({ ...cu(a), tronco: 6 + Math.sin(a) * 1.5, ladeo: Math.cos(a) * 1.2, rodilla: 3, rodillaD: 3, cabezaY: 0.5 }, 115); return i % 6 === 1 ? { ...c, ev: "revuelve" } : c; });
  K.cocina = { entrada: [C({ ...cu(0, { sube: 3 }), tronco: 2 }, 200)],
    ciclo: [...vueltas(18), C({ util: "cucharon", ...olla, uX: 1.4, uY: 29, uZ: 9.5, ...mD(4, 24, 6.2), ...mI(1, 23, 8), tronco: 5 }, 260), C({ util: "cucharon", ...olla, uX: 0.8, uY: 29.4, uZ: 7, ...mD(4.6, 25.4, 5.4), ...mI(0.6, 24, 7), tronco: 3, cabezaY: 0.5 }, 420, "besito"), C({ util: "cucharon", ...olla, uX: 2.6, uY: 26.6, uZ: 9, ...mD(5, 23, 5.6), ...mI(-6, 14.5, 0.5), tronco: -3, cabezaY: -0.5 }, 620, "sonriente"),
      ...vueltas(6), ...[0, 1, 2, 3].map((i) => C({ ...cu(0), ...mI(-1.6 + (i % 2) * 1.4, 32 + (i % 2), 9), uSal: 1, uF: i * 0.4, tronco: 5, cabezaGiro: -8 }, 150, "feliz")), ...vueltas(6)],
    salida: [C({ ...cu(0, { sube: 4 }), tronco: 0 }, 180, "feliz")] };
  // (En el asador, lo mismo pero sin olla.)
  const sinOlla = (L) => L.map((c) => ({ ...c, p: Object.fromEntries(Object.entries(c.p).filter(([k]) => !/^ol[XYZ]$/.test(k))) }));
  K.asa = { entrada: sinOlla(K.cocina.entrada), ciclo: sinOlla(K.cocina.ciclo), salida: sinOlla(K.cocina.salida) };
  /* ── Lo demás que seguía con el dibujo ── */
  // El piano: las manos se turnan sobre las teclas y el cuerpo se va con la música.
  const te = (a, b, xa, xb, o) => ({ ...mI(-4 + xa, 19.6 + a, 9.5), ...mD(4 + xb, 19.6 + b, 9.5), ...o });
  K.teclas = { entrada: [C({ ...te(1.6, 1.6, 0, 0, {}), tronco: 4 }, 110)],
    ciclo: [C({ ...te(-0.6, 1.8, 0, 0.8, {}), tronco: 7, ladeo: -2, cabezaY: 0.5 }, 130, "feliz"), C({ ...te(1.8, -0.6, 1.6, 0.8, {}), tronco: 6, ladeo: 1 }, 130, "feliz"), C({ ...te(-0.6, 1.6, 1.6, 2.2, {}), tronco: 7, ladeo: 2, cabezaY: 0.5 }, 130, "sonriente"), C({ ...te(1.6, -0.6, -0.6, 2.2, {}), tronco: 5, ladeo: -1 }, 130, "sonriente")],
    salida: [C({ ...te(3.4, 3.4, 0, 0, {}), tronco: 0, cabezaY: -0.5 }, 220, "sonriente")] };
  // La regadera: se talla el pelo con espuma, un brazo, el otro, y se enjuaga con la cara hacia el agua.
  const pelo = (i) => { const s = i % 2 ? 1 : -1; return C({ util: "espuma", uF: i / 6, ...mI(-5 + s * 0.9, 34 + s * 0.8, 2.6), ...mD(5 + s * 0.9, 34 - s * 0.8, 2.6), cabezaX: s * 0.5, ladeo: s * 1.5 }, 150, "dormido"); };
  K.ducha = { ciclo: [...[0, 1, 2, 3, 4, 5, 6, 7].map(pelo), ...[0, 1, 2, 3].map((i) => C({ util: "espuma", uF: i / 6, ...mI(-7.4, 15, 4.5), ...mD(-5.4 + (i % 2), 16.6 + (i % 2) * 5, 5.4), torsion: 8, ladeo: -2 }, 170, "sonriente")), ...[0, 1, 2, 3].map((i) => C({ util: "espuma", uF: i / 6, ...mD(7.4, 15, 4.5), ...mI(5.4 - (i % 2), 16.6 + (i % 2) * 5, 5.4), torsion: -8, ladeo: 2 }, 170, "sonriente")),
    C({ ...ambos(8, 40, -150), tronco: -6, cabezaY: -0.5 }, 420, "dormido"), C({ ...ambos(12, 60, -146), tronco: -7, cabezaY: -0.5, ladeo: 1 }, 420, "sonriente")] };
  // Lo traes cargando: cuelga de los hombros, patalea y se mece (el vaivén de verdad lo pone el dedo: `cuelga`).
  K.cuelga = { entrada: [C({ ...ambos(14, 20, -128), muslo: 30, rodilla: 40, musloD: 20, rodillaD: 30 }, 110, "sorpresa")],
    ciclo: [C({ ...ambos(10, 26, -132), muslo: 26, rodilla: 34, musloD: -8, rodillaD: 26, tobilloI: 18, tobilloD: 22 }, 150, "sorpresa"), C({ ...ambos(16, 22, -126), muslo: 8, rodilla: 28, musloD: 12, rodillaD: 30, tobilloI: 22, tobilloD: 20, cabezaX: 0.5 }, 140, "sorpresa"), C({ ...ambos(10, 26, -132), muslo: -8, rodilla: 26, musloD: 26, rodillaD: 34, tobilloI: 22, tobilloD: 18 }, 150, "feliz"), C({ ...ambos(16, 22, -126), muslo: 12, rodilla: 30, musloD: 8, rodillaD: 28, tobilloI: 20, tobilloD: 22, cabezaX: -0.5 }, 140, "feliz")] };
  // El trampolín: se hunde, sale disparado estirándose, arriba abre brazos y piernas, y cae amortiguando (un salto: 560 ms).
  K.trampolin = { ciclo: [C({ ...ambos(-24, 14, -8), muslo: 38, rodilla: 70, musloD: 38, rodillaD: 70, tronco: 10 }, 90, "feliz"), C({ ...ambos(16, 14, -150), tobilloI: 26, tobilloD: 26 }, 90, "feliz"), C({ ...ambos(4, 8, -104), muslo: 30, rodilla: 56, musloD: 30, rodillaD: 56, abre: 12 }, 150, "sonriente"), C({ ...ambos(4, 10, -122), muslo: 12, rodilla: 18, musloD: 12, rodillaD: 18, abre: 6 }, 130, "habla"), C({ ...ambos(10, 20, -60), muslo: 10, rodilla: 16, musloD: 10, rodillaD: 16 }, 100, "feliz")] };
  /* ── El golpe ── */
  // Contra la pared: choca con las manos por delante y se aplasta, rebota tambaleándose, cae sentado, ve estrellitas,
  // sacude la cabeza, se soba y se levanta.
  const suelo = { muslo: 112, musloD: 102, rodilla: 52, rodillaD: 38, abre: 8 };
  K.golpe = { entrada: [C({ ...ambos(66, 50, -8), tronco: 12, cabezaY: 0.5, muslo: 16, rodilla: 20 }, 70, "sorpresa"), { ...C({ ...ambos(58, 84, -30), tronco: 4, cabezaY: 0.5, rodilla: 10, rodillaD: 10 }, 120, "dormido"), ev: "pum" }, C({ ...ambos(30, 30, -84), tronco: -14, muslo: 30, rodilla: 18, musloD: -10, rodillaD: 16 }, 130, "sorpresa", 2), C({ ...ambos(-20, 20, -70), tronco: -16, musloD: 34, rodillaD: 22, muslo: -8, rodilla: 14 }, 140, "sorpresa"),
      { ...C({ ...ambos(-34, 10, -26), tronco: -12, ...suelo }, 160, "sorpresa"), ev: "cae" }, C({ ...ambos(-32, 12, -20), tronco: -6, ...suelo, rodilla: 48, cabezaY: 0.5 }, 260, "dormido"), { ...C({ ...ambos(-30, 14, -18), tronco: -4, ...suelo, cabezaX: 1, ladeo: 3 }, 300, "sorpresa"), ev: "estrellas" }, C({ ...ambos(-30, 14, -18), tronco: -4, ...suelo, cabezaX: -1, ladeo: -3 }, 300, "sorpresa"), C({ ...ambos(-30, 14, -18), tronco: -3, ...suelo, cabezaX: 0.5, ladeo: 2 }, 220, "dormido"),
      C({ ...brazos([-30, 14, -18], null), ...mD(3.6, 33.5, 5), tronco: 2, ...suelo, cabezaY: 0.5 }, 260, "avergonzado"), C({ ...brazos([-30, 14, -18], null), ...mD(2, 34, 5.4), tronco: 2, ...suelo, cabezaY: 0.5, cabezaX: 0.5 }, 200, "avergonzado"), C({ ...brazos([-30, 14, -18], null), ...mD(3.6, 33.5, 5), tronco: 2, ...suelo, cabezaY: 0.5 }, 220, "sonriente"),
      C({ ...ambos(20, 20, 0), tronco: 26, muslo: 74, rodilla: 110, tobilloI: -30, musloD: 60, rodillaD: 100, tobilloD: -34 }, 220), C({ ...ambos(26, 14, 2), tronco: 20, muslo: 40, rodilla: 62, tobilloI: -18, musloD: 34, rodillaD: 56, tobilloD: -18 }, 170), C({ tronco: 4, rodilla: 8, rodillaD: 8 }, 150)],
    ciclo: [C({ ...ambos(14, 24, 10), tronco: 5, cabezaY: 0.5 }, 200), C({ ...ambos(-10, 16, 10), tronco: 3 }, 180, "avergonzado"), C({}, 900, "avergonzado")] };
  // Contra la ventana: se queda pegado al vidrio, se resbala tantito, se despega y se soba la nariz.
  K.vidrio = { entrada: [C({ ...ambos(80, 40, -20), tronco: 10, muslo: 14, rodilla: 18 }, 70, "sorpresa"), { ...C({ ...ambos(64, 66, -58), tronco: 3, cabezaY: 0.5 }, 260, "dormido"), ev: "vidrio" }, C({ ...ambos(56, 74, -50), tronco: 4, cabezaY: 1, rodilla: 12, rodillaD: 12, muslo: 6, musloD: 6 }, 420, "dormido"), C({ ...ambos(30, 30, -60), tronco: -10, muslo: 18, rodilla: 12, musloD: -6, rodillaD: 10 }, 170, "sorpresa"), C({ ...brazos([6, 14, -6], null), ...mD(0.6, 31.4, 6.4), tronco: 5, cabezaY: 0.5 }, 300, "avergonzado"), C({ ...brazos([6, 14, -6], null), ...mD(1.6, 32, 6.2), tronco: 5, cabezaY: 0.5, cabezaX: 0.5 }, 240, "avergonzado"), C({ ...brazos([6, 14, -6], null), ...mD(0.6, 31.4, 6.4), tronco: 4 }, 300, "triste"), C(brazos(null, [24, 50, 0]), 160, "sonriente")],
    ciclo: [C({}, 900, "avergonzado")] };
  /* ── Con las cosas ── */
  // Patear: carga la pierna, la suelta con todo el cuerpo, la sigue y recupera el equilibrio.
  K.patea = { entrada: [C({ musloD: -22, rodillaD: 46, tobilloD: 14, rodilla: 10, tronco: 6, torsion: -8, ...brazos([26, 30, -16], [-24, 20, -10]) }, 130), C({ musloD: -36, rodillaD: 72, tobilloD: 18, rodilla: 14, muslo: 6, tronco: 10, torsion: -14, ...brazos([40, 30, -20], [-34, 24, -14]) }, 110), { ...C({ musloD: 34, rodillaD: 16, tobilloD: 6, rodilla: 8, tronco: -4, torsion: 10, ...brazos([-26, 20, -30], [30, 24, -30]) }, 80, "feliz"), ev: "patea" }, C({ musloD: 66, rodillaD: 10, tobilloD: 10, rodilla: 4, tobilloI: 14, tronco: -12, torsion: 14, ...brazos([-34, 16, -44], [36, 20, -44]) }, 170, "feliz"), C({ musloD: 30, rodillaD: 40, rodilla: 8, tronco: -3, torsion: 4, ...brazos([-10, 14, -34], [14, 18, -34]) }, 130, "feliz")],
    salida: [C({ rodilla: 10, rodillaD: 10, tronco: 4, ...ambos(6, 20, -10) }, 130, "sonriente")] };
  // Tropezarse: el pie se atora, se va de boca aleteando los brazos, da dos pasitos y se salva.
  K.tropieza = { entrada: [C({ tronco: 20, musloD: -26, rodillaD: 40, tobilloD: 24, muslo: 20, rodilla: 26, ...ambos(-30, 14, -50) }, 90, "sorpresa"), C({ tronco: 30, muslo: 48, rodilla: 40, musloD: -20, rodillaD: 30, ...ambos(60, 10, -70) }, 120, "sorpresa", 1), C({ tronco: 22, musloD: 44, rodillaD: 44, muslo: -14, rodilla: 24, ...ambos(-20, 20, -100) }, 120, "sorpresa"), C({ tronco: 12, muslo: 30, rodilla: 48, musloD: 26, rodillaD: 50, ...ambos(30, 30, -76) }, 150, "sorpresa"), C({ tronco: -6, rodilla: 10, rodillaD: 10, ...ambos(6, 24, -40) }, 180, "dormido"), C({ tronco: 2, ...brazos([4, 12, -4], null), ...mD(5.6, 35, 1.6) }, 380, "avergonzado")] };
  /* ── Estar quieto, según lo que pasa ── */
  // (Se abraza solito y se frota los brazos.)
  const abrazo = (a, o) => ({ ...mD(-2.4, 20.6 + a, 4), ...mI(2.4, 19 - a, 4.8), ...o });
  K.frio = { entrada: [C({ ...abrazo(0, {}), tronco: 5, cabezaY: 0.5 }, 200)], ciclo: [0, 1, 2, 3, 4, 5].map((i) => C({ ...abrazo(i % 2 ? 1.3 : -0.6, {}), tronco: 7, cabezaY: 0.5, cabezaX: i % 2 ? 0.5 : -0.5, ladeo: i % 2 ? 0.6 : -0.6, rodilla: 7, rodillaD: 7, muslo: 3, musloD: 3 }, i === 5 ? 320 : 95, i < 4 ? "triste" : "dormido")), salida: [C({ ...ambos(24, 60, 24), tronco: 3 }, 160)] };
  K.calor = { entrada: [C(brazos(null, [48, 110, -8]), 180, "bostezo")], ciclo: [0, 1, 2, 3, 4, 5].map((i) => C({ ...brazos([2, 10, -8], [54, 112 + (i % 2) * 14, i % 2 ? 8 : -22]), tronco: -4, cabezaY: -0.5, cabezaX: -0.5 }, 120, i < 3 ? "bostezo" : null)), salida: [C({ ...mD(0.6, 34, 5.8), tronco: 3 }, 260, "dormido"), C({ ...mD(4.6, 34, 4.6), tronco: 2 }, 220, "feliz")] };
  K.estornuda = { entrada: [C({ ...mD(4, 27, 6.4), tronco: -4, cabezaY: -0.5 }, 260, "bostezo"), C({ ...mD(3, 28.6, 6.4), tronco: -10, cabezaY: -1 }, 420, "bostezo"), { ...C({ ...mD(0.6, 27.6, 7.4), ...mI(-1.4, 26.6, 7.4), tronco: 24, cabezaY: 1, rodilla: 14, rodillaD: 14, muslo: 8, musloD: 8, peloY: 1 }, 170, "dormido"), ev: "achis" }, C({ ...mD(0.8, 28.6, 7), tronco: 16, cabezaY: 0.5, rodilla: 8, rodillaD: 8 }, 260, "dormido"), C({ ...mD(0.6, 31, 6.4), tronco: 4 }, 200, "avergonzado"), C({ ...mD(1.8, 31, 6.2), tronco: 4, cabezaX: 0.5 }, 200, "avergonzado"), C({ ...mD(0.6, 31, 6.4), tronco: 4 }, 200, "avergonzado")], salida: [C(brazos(null, [20, 40, 0]), 140, "sonriente")] };
  // (Fase 128) Le pica la nariz: se la talla con el dedo, arruga la cara y va agarrando aire…
  K.pica = { entrada: [C({ ...mD(1.4, 30.6, 6.6), tronco: 1 }, 170), C({ ...mD(0.7, 31.6, 7), tronco: 2, cabezaX: 0.5 }, 95, "medio"), C({ ...mD(-0.5, 31.4, 7), tronco: 2, cabezaX: -0.5 }, 95, "medio"), C({ ...mD(0.7, 31.6, 7), tronco: 2, cabezaX: 0.5 }, 95, "medio"), C({ ...mD(-0.5, 31.4, 7), tronco: 2, cabezaX: -0.5 }, 95, "medio"), C({ ...mD(1.6, 29, 6.6), tronco: -2, cabezaY: -0.5, respira: 0.6 }, 260, "bostezo"), C({ ...mD(2, 28.4, 6.6), tronco: 0, cabezaY: 0 }, 180, "medio"), C({ ...mD(2.4, 28, 6.6), tronco: -5, cabezaY: -0.5, respira: 1 }, 420, "bostezo")] };
  // Tose: el puño en la boca y dos sacudidas del pecho; luego se echa aire con la mano.
  const tos = (a, o) => ({ ...mD(1.2, 29.4 + a, 6.8), ...o });
  K.tose = { entrada: [C({ ...tos(0, {}), tronco: 2 }, 150, "medio"), { ...C({ ...tos(-0.8, {}), tronco: 15, cabezaY: 1, rodilla: 7, rodillaD: 7 }, 110, "dormido"), ev: "tose" }, C({ ...tos(0, {}), tronco: 6, cabezaY: 0 }, 210, "medio"), C({ ...tos(-0.8, {}), tronco: 17, cabezaY: 1, rodilla: 9, rodillaD: 9 }, 110, "dormido"), C({ ...tos(0, {}), tronco: 5 }, 220, "medio"), ...[0, 1, 2, 3].map((i) => C({ ...mD(i % 2 ? 1 : 6, 29.4, 7.6), tronco: -3, cabezaX: i % 2 ? 0.5 : 0 }, 110, "triste"))], salida: [C(brazos(null, [18, 36, 0]), 150)] };
  // Bosteza de verdad: se tapa la boca, los hombros suben, se le cierran los ojos y se talla uno.
  K.bosteza = { entrada: [C({ ...mD(3, 26, 6), tronco: -2 }, 240, "medio"), { ...C({ ...brazos([4, 16, -14], null), ...mD(1.2, 29.6, 6.4), tronco: -7, cabezaY: -1, respira: 1 }, 700, "bostezo"), ev: "bostezo" }, C({ ...brazos([4, 16, -14], null), ...mD(0.9, 30, 6.4), tronco: -8, cabezaY: -1, respira: 1, ladeo: 1 }, 420, "bostezo"), C({ ...mD(3.4, 32.6, 5.6), tronco: 3, cabezaY: 0.5 }, 220, "dormido"), C({ ...mD(2.4, 33, 5.8), tronco: 3, cabezaY: 0.5, cabezaX: 0.5 }, 200, "dormido"), C({ ...mD(3.4, 32.6, 5.6), tronco: 3 }, 220, "medio")], salida: [C(brazos(null, [20, 40, 0]), 180)] };
  // Con música: el pie marca el ritmo, la cabeza y los hombros se van con ella, y truena los dedos.
  K.ritmo = { entrada: [C({ ...ambos(14, 50, 2), rodilla: 4, rodillaD: 4 }, 160, "feliz")], ciclo: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const s = i < 4 ? 1 : -1, g = i % 2 === 0; const c = C({ ladeo: s * (g ? 3 : 1), rodilla: g ? 9 : 2, rodillaD: g ? 9 : 2, muslo: g ? 4 : 0, musloD: g ? 4 : 0, ...(g ? {} : s > 0 ? { tobilloD: -16 } : { tobilloI: -16 }), ...brazos(s > 0 ? [22, g ? 84 : 66, -6] : [10, 40, -4], s < 0 ? [22, g ? 84 : 66, -6] : [10, 40, -4]), cabezaY: g ? 0.5 : -0.5, cabezaX: s * 0.5, torsion: s * 5 }, 235, i % 4 === 2 ? "sonriente" : "feliz"); return g ? { ...c, ev: "ritmo" } : c; }), salida: [C(ambos(8, 26, 0), 150, "sonriente")] };
  // El celular: lo saca, lo ve con el pulgar bajando, le da risa algo y lo guarda.
  const cel = (x, y, z, F, o) => ({ util: "celular", ...mD(x, y, z), ...mI(x - 3.4, y - 1.2, z + 0.4), uF: F, ...o });
  K.celular = { entrada: [C({ ...brazos(null, [-14, 40, 4]) }, 220), C({ ...cel(3.4, 19, 5.6, 0, {}), tronco: 2 }, 220)], ciclo: [C({ ...cel(2.6, 21.4, 7, 0, {}), tronco: 4, cabezaY: 0.5 }, 700), C({ ...cel(2.6, 21.4, 7, 1, { mIY: 21.6 }), tronco: 4, cabezaY: 0.5 }, 260), C({ ...cel(2.6, 21.4, 7, 0, {}), tronco: 4, cabezaY: 0.5 }, 600), C({ ...cel(2.6, 21.6, 7, 1, {}), tronco: 2, cabezaY: 0 }, 480, "sonriente"), C({ ...cel(2.6, 21.2, 7, 1, {}), tronco: 4, cabezaY: 0.5, ladeo: 1 }, 360, "feliz")], salida: [C({ ...cel(4.6, 16, 3.6, 0, {}) }, 180), C(brazos(null, [-14, 36, 4]), 180)] };
  // Darse la vuelta: no gira como trompo; levanta un pie, lo pone hacia allá, y luego el otro.
  K.gira = { ciclo: [C({ muslo: 14, rodilla: 34, tobilloI: 8, ladeo: 2, ...brazos([6, 18, -8], [-6, 18, -8]), tronco: 3 }, 85), C({ rodilla: 6, rodillaD: 6, tronco: 2 }, 55), C({ musloD: 14, rodillaD: 34, tobilloD: 8, ladeo: -2, ...brazos([-6, 18, -8], [6, 18, -8]), tronco: 3 }, 85), C({ rodilla: 6, rodillaD: 6, tronco: 2 }, 55)] };
  K.rasca = { entrada: [C(brazos(null, [30, 80, -60]), 150)], ciclo: [0, 1, 2, 3].map((i) => C({ ...mD(6.6 + (i % 2) * 0.6, 35 - (i % 2) * 1.2, 1.2), ladeo: -1.5, cabezaX: 0.5, cabezaGiro: i > 1 ? -14 : 0 }, i === 3 ? 320 : 110)), salida: [C(brazos(null, [16, 40, -30]), 150)] };
  // Se emociona: puñitos al pecho y brinquitos.
  K.emociona = { entrada: [C({ ...ambos(40, 118, 26), rodilla: 14, rodillaD: 14, muslo: 6, musloD: 6 }, 120, "feliz")], ciclo: [C({ ...ambos(42, 124, 22), tobilloI: 16, tobilloD: 16 }, 110, "sonriente", 3), C({ ...ambos(40, 118, 26), rodilla: 16, rodillaD: 16, muslo: 8, musloD: 8, ladeo: 2 }, 110, "sonriente"), C({ ...ambos(42, 124, 22), tobilloI: 16, tobilloD: 16 }, 110, "sonriente", 3), C({ ...ambos(40, 118, 26), rodilla: 16, rodillaD: 16, muslo: 8, musloD: 8, ladeo: -2 }, 110, "sonriente")], salida: [C(ambos(16, 40, 6), 150, "feliz")] };
  /* ── El vals: los dos agarrados, un-dos-tres, dando vueltas (dónde va cada quien lo lleva vals.js) ── */
  const paso3 = (guia) => [0, 1, 2, 3, 4, 5].map((i) => { const t = i % 3, z = i < 3 ? 1 : -1, b = guia ? brazos([64, 58, 30], [74, 30, -36]) : brazos([70, 34, -34], [78, 50, 10]);
    const pier = t === 0 ? (z > 0 ? { muslo: 22, rodilla: 26, musloD: -10, rodillaD: 8, tobilloD: 10 } : { musloD: 22, rodillaD: 26, muslo: -10, rodilla: 8, tobilloI: 10 }) : t === 1 ? { muslo: 6, rodilla: 8, musloD: 6, rodillaD: 8, tobilloI: 12, tobilloD: 12 } : { rodilla: 2, rodillaD: 2, tobilloI: 14, tobilloD: 14 };
    const c = C({ ...b, ...pier, ladeo: z * (t === 0 ? 3 : 1.5), tronco: guia ? 2 : -3, cabezaGiro: guia ? 0 : 0, cabezaX: z * 0.5 }, t === 0 ? 300 : 230, i % 6 < 3 ? "enamorado" : "sonriente"); return t === 0 ? { ...c, ev: "vals" } : c; });
  K.valsA = { entrada: [C({ ...brazos([30, 40, 10], [60, 20, -20]), tronco: 10 }, 420, "enamorado")], ciclo: paso3(true), salida: [C({ ...ambos(40, 40, 10), tronco: 6 }, 260, "enamorado")] };
  K.valsB = { entrada: [C({ ...brazos([10, 20, -36], [10, 20, -36]), rodilla: 22, rodillaD: 22, muslo: 12, musloD: 6, tronco: 10 }, 420, "avergonzado")], ciclo: paso3(false), salida: [C({ ...ambos(44, 40, 10), tronco: 4 }, 260, "enamorado")] };
  // La vuelta: levanta el brazo y ella (o él) gira por debajo.
  K.vueltaA = { entrada: [C({ ...brazos([10, 20, -10], [20, 20, -140]), tronco: 0 }, 200, "enamorado")], ciclo: [C({ ...brazos([10, 20, -14], [16, 12, -152]), ladeo: -1 }, 200, "feliz"), C({ ...brazos([10, 20, -14], [22, 16, -148]), ladeo: 1 }, 200, "feliz")], salida: [C({ ...ambos(40, 30, 0) }, 180, "enamorado")] };
  K.vueltaB = { entrada: [C({ ...brazos([10, 60, 20], [16, 14, -150]), tobilloI: 14, tobilloD: 14 }, 160, "feliz")], ciclo: [C({ ...brazos([20, 70, 20], [12, 10, -156]), tobilloI: 18, tobilloD: 18, muslo: 14, rodilla: 34, faldaV: 1.5 }, 170, "sonriente"), C({ ...brazos([20, 70, 20], [12, 10, -156]), tobilloI: 18, tobilloD: 18, muslo: 20, rodilla: 44, faldaV: 1.5 }, 170, "sonriente")], salida: [C({ ...ambos(40, 30, 0) }, 180, "sonriente")] };
  return K;
}
