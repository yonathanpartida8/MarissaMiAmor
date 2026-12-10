// Genera los sonidos del editor: UN archivo por interacción, con su nombre, en assets/sonidos-editor/.
//   node herramientas/sonidos-editor.mjs            (sobrescribe los <nombre>.wav de la lista)
//   node herramientas/sonidos-editor.mjs tocar-boton zoom-acercar   (sólo esos)
// Fase 26: sonidos de interfaz PROFESIONALES, como los de un sistema operativo o una app de trabajo:
//   · las interacciones son toques táctiles: un contacto cortito y la resonancia de un material
//     suave (polímero, madera mate o metal suave) que se apaga enseguida; casi sin nota;
//   · lo que se abre o se desliza es aire limpio y filtrado (sin temblores);
//   · sólo los avisos (guardar, listo, error, publicar, Detallitos) llevan tono: un piano eléctrico
//     suave (FM), todos en re mayor para que combinen; nunca más de dos o tres notas;
//   · cortos, bajitos y con una sala muy discreta. Cada uno con su propia figura (no hay dos iguales).
// Cada uno sale en TRES versiones (nombre.wav, nombre-2.wav, nombre-3.wav) que el editor turna sin
// repetir la última: las de fábrica, a otro tono; las reacciones, con su propia figura.
// (Los que suben por la escala al repetirse —elegir, imán, colocar…— van en una sola versión.)
// Fase 89: la mayoría ya NO son toquecitos parecidos: cada interacción tiene su instrumento (gotita,
// marimba, kalimba, campanita, cajita de música, cuerda, arpa, resorte, cristal, papel, viento…).
// WAV mono 16 bits a 24 000 Hz.
import { writeFileSync, mkdirSync } from "node:fs";
const SR = 24000, DIR = new URL("../assets/sonidos-editor/", import.meta.url).pathname;
let semilla = 11;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);

// Re mayor (pentatónica): todo combina con todo.
const N = { D3: 146.83, Fs3: 185, G3: 196, A3: 220, B3: 246.94, Cs4: 277.18, D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392, A4: 440, B4: 493.88, Cs5: 554.37, D5: 587.33, E5: 659.26, Fs5: 739.99, A5: 880, B5: 987.77, D6: 1174.66 };
// El tono de la versión que se está haciendo (1 = la original).
let T = 1;
const lienzo = (dur) => new Float32Array(Math.round(SR * dur));
const cola = (i, n) => (i > n - 48 ? (n - i) / 48 : 1);

// Materiales para los toques: [proporción, volumen, cuánto más rápido se apaga].
const MATERIAL = {
  polimero: [[1, 1, 1], [1.73, 0.32, 1.5], [2.91, 0.12, 2.2], [4.6, 0.05, 3]],
  madera: [[1, 1, 1], [2.11, 0.38, 1.7], [3.7, 0.14, 2.6], [5.3, 0.05, 3.4]],
  metal: [[1, 1, 1], [2.76, 0.22, 0.8], [5.4, 0.08, 1.2]],
};

/** Ruido filtrado con un pasa-banda que se mueve (contactos, aire, papel). */
function aire(m, ini, dur, vol, { f0 = 1200, f1 = 2400, q = 1.1, forma = (x) => 0.5 - 0.5 * Math.cos(2 * Math.PI * x), am = 0 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n, f = Math.min(SR * 0.45, f0 * Math.sqrt(T) * Math.pow(f1 / f0, x));
    const w = (2 * Math.PI * f) / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w);
    const ent = azar() * 2 - 1;
    const y = (al * ent - al * x2 + 2 * c * y1 - (1 - al) * y2) / (1 + al);
    x2 = x1; x1 = ent; y2 = y1; y1 = y;
    let env = forma(x);
    if (am) env *= 0.6 + 0.4 * Math.sin(2 * Math.PI * am * (i / SR));
    m[i0 + i] += y * env * vol;
  }
}
/**
 * Un toque táctil: un contacto de ruido cortísimo y la resonancia del material (modos que se
 * apagan solos). `f` es su tono base; `caida`, qué tan seco; `contacto`, cuánto se oye el roce.
 */
function toque(m, ini, f, vol, { material = "polimero", caida = 45, contacto = 0.3 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(0.5 * SR));
  for (const [p, a, k] of MATERIAL[material]) {
    const ff = f * T * p;
    if (ff > SR * 0.42) continue;
    let fase = azar() * 6.28;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      fase += (2 * Math.PI * ff) / SR;
      m[i0 + i] += Math.sin(fase) * a * Math.min(1, t / 0.0006) * Math.exp(-t * caida * k) * cola(i, n) * vol;
    }
  }
  if (contacto) aire(m, ini, 0.006, vol * contacto * 3, { f0: f * 2.2, f1: f * 1.6, q: 0.8, forma: (x) => (1 - x) ** 2 });
}
/**
 * Un tono de piano eléctrico suave (FM): brilla un instante al empezar y queda redondo.
 * `ataque` largo = entra despacito; `glide` = se desliza a esa proporción.
 */
function fm(m, ini, f, vol, { ratio = 1, indice = 1.3, caida = 6, caidaIndice = 16, dur = 0.7, ataque = 0.004, glide = 1, vib = 0 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  let fc = azar() * 6.28, fmod = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, x = i / n, ff = f * T * Math.pow(glide, x) * (1 + vib * Math.sin(2 * Math.PI * 5 * t));
    fc += (2 * Math.PI * ff) / SR;
    fmod += (2 * Math.PI * ff * ratio) / SR;
    const I = indice * Math.exp(-t * caidaIndice);
    m[i0 + i] += Math.sin(fc + I * Math.sin(fmod)) * Math.min(1, t / ataque) * Math.exp(-t * caida) * cola(i, n) * vol;
  }
}
/** Un golpecito grave (algo que se asienta). */
function asiento(m, ini, vol, f0 = 170, f1 = 90, dur = 0.06) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  let fase = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n;
    fase += (2 * Math.PI * f0 * T * Math.pow(f1 / f0, Math.sqrt(x))) / SR;
    m[i0 + i] += Math.sin(fase) * Math.min(1, i / 24) * Math.exp(-x * 5) * cola(i, n) * vol;
  }
}
// Aire limpio que sube o baja (paneles que se abren, hojas, deslizar).
const soplo = (m, ini, dur, vol, f0, f1, q = 1) => aire(m, ini, dur, vol, { f0, f1, q });
// Un clic de contacto, solo (interruptores, teclas, seguros).
const clic = (m, ini, vol, f = 3200) => aire(m, ini, 0.008, vol, { f0: f, f1: f * 0.8, q: 1.2, forma: (x) => (1 - x) ** 3 });

/** Una sala muy discreta (sólo para que no suene «de computadora»). */
function sala(m, mezcla, tam = 1) {
  const d = [0.0297, 0.0371, 0.0411, 0.0437].map((s) => Math.round(s * tam * SR)), g = 0.7;
  const sal = new Float32Array(m.length);
  for (const L of d) { const b = new Float32Array(L); let k = 0; for (let i = 0; i < m.length; i++) { const v = b[k]; b[k] = m[i] + v * g; sal[i] += v; k = (k + 1) % L; } }
  for (let i = 0; i < m.length; i++) m[i] = m[i] * (1 - mezcla * 0.4) + sal[i] * mezcla * 0.22;
}
function terminar(m, pico, { reverb = 0.06, tam = 1 } = {}) {
  if (reverb) sala(m, reverb, tam);
  let y = 0;
  for (let i = 0; i < m.length; i++) { y += (m[i] - y) * 0.8; m[i] = y; }
  let x1 = 0, y1 = 0;
  for (let i = 0; i < m.length; i++) { const v = m[i] - x1 + 0.995 * y1; x1 = m[i]; y1 = v; m[i] = v; }
  let max = 0;
  for (const v of m) max = Math.max(max, Math.abs(v));
  const k = max ? pico / max : 1, f = Math.round(SR * 0.006);
  for (let i = 0; i < m.length; i++) m[i] *= k * (i > m.length - f ? (m.length - i) / f : 1);
  return m;
}
function wav(m) {
  const n = m.length, b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, m[i])) * 32767), 44 + i * 2);
  return b;
}
const SALA = { reverb: 0.14, tam: 1.2 };
const SALA_GRANDE = { reverb: 0.22, tam: 1.6 };
const P = "polimero", W = "madera", MET = "metal";

/* ── Fase 89: una orquestita de juguete ─────────────────────────────────────────
   Antes casi todo era el mismo «toquecito» de ~1000 Hz y se confundían. Ahora cada
   interacción tiene SU instrumento y SU figura: gotita, burbuja, marimba, kalimba,
   campanita, cajita de música, cuerda, arpa, resorte, cristal, papel, viento, cremallera,
   tambor suave… Así se reconoce cada cosa con los ojos cerrados. */

/** Partes que suenan juntas y se apagan solas: [proporción, volumen, cuánto más rápido se apaga]. */
function modos(m, ini, f, vol, parciales, { caida = 8, ataque = 0.002, dur = 1.2 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  for (const [p, a, k] of parciales) {
    const ff = f * T * p;
    if (ff > SR * 0.42 || n <= 0) continue;
    let fase = azar() * 6.28;
    for (let i = 0; i < n; i++) {
      const t = i / SR;
      fase += (2 * Math.PI * ff) / SR;
      m[i0 + i] += Math.sin(fase) * a * Math.min(1, t / ataque) * Math.exp(-t * caida * k) * cola(i, n) * vol;
    }
  }
}
const marimba = (m, ini, f, vol, op = {}) => modos(m, ini, f, vol, [[1, 1, 1], [3.93, 0.32, 3.2], [9.4, 0.08, 6]], { caida: 9, ...op });
const kalimba = (m, ini, f, vol, op = {}) => modos(m, ini, f, vol, [[1, 1, 1], [5.4, 0.28, 4.5], [8.9, 0.06, 7]], { caida: 5, ataque: 0.003, ...op });
const glock = (m, ini, f, vol, op = {}) => modos(m, ini, f, vol, [[1, 1, 1], [2.76, 0.3, 1.6], [5.4, 0.12, 2.6]], { caida: 4, ...op });
const campana = (m, ini, f, vol, op = {}) => modos(m, ini, f, vol, [[0.5, 0.35, 0.6], [1, 1, 1], [1.19, 0.45, 1.3], [1.71, 0.3, 1.7], [2, 0.22, 2], [2.74, 0.16, 2.4], [3.76, 0.08, 3]], { caida: 2.6, dur: 1.8, ...op });
const cristal = (m, ini, f, vol, op = {}) => modos(m, ini, f, vol, [[1, 1, 1], [2.32, 0.4, 1.8], [4.25, 0.15, 3]], { caida: 14, dur: 0.4, ...op });
const bloque = (m, ini, f, vol, op = {}) => modos(m, ini, f, vol, [[1, 1, 1], [1.5, 0.45, 1.4], [2.5, 0.2, 2]], { caida: 26, dur: 0.25, ...op }); // bloque de madera hueco
const cajita = (m, ini, f, vol, op = {}) => fm(m, ini, f, vol, { ratio: 3.5, indice: 1.1, caidaIndice: 9, caida: 4.2, dur: 0.9, ...op }); // cajita de música

/** Una gotita / burbuja: un tono que sube rápido (gota) o despacito (burbuja). `baja` la hace al revés. */
function gota(m, ini, f, vol, { dur = 0.07, sube = 2.4, baja = false } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  let fase = 0;
  for (let i = 0; i < n; i++) {
    const x = i / n, k = baja ? Math.pow(sube, 1 - x) / sube : Math.pow(sube, x);
    fase += (2 * Math.PI * f * T * k) / SR;
    m[i0 + i] += Math.sin(fase) * Math.min(1, i / 30) * Math.pow(1 - x, 1.6) * vol;
  }
}
/** Una cuerda pulsada (Karplus-Strong): guitarrita o arpa. */
function cuerda(m, ini, f, vol, { dur = 0.9, brillo = 0.5, apagar = 0.996 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  const L = Math.max(2, Math.round(SR / (f * T)));
  const buf = new Float32Array(L);
  for (let i = 0; i < L; i++) buf[i] = (azar() * 2 - 1) * (1 - brillo * 0.5);
  let k = 0, prev = 0;
  for (let i = 0; i < n; i++) {
    const v = buf[k], sig = buf[(k + 1) % L];
    buf[k] = apagar * (brillo * v + (1 - brillo) * 0.5 * (v + sig));
    const y = v * 0.7 + prev * 0.3; prev = v;
    m[i0 + i] += y * cola(i, n) * vol;
    k = (k + 1) % L;
  }
}
/** Un resorte («boing»): tono que tiembla y baja. */
function resorte(m, ini, f, vol, { dur = 0.4, temblor = 16, cuanto = 0.35 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  let fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, x = i / n;
    const ff = f * T * (1 - 0.35 * x) * (1 + cuanto * Math.sin(2 * Math.PI * temblor * t) * Math.exp(-t * 7));
    fase += (2 * Math.PI * ff) / SR;
    m[i0 + i] += (Math.sin(fase) + 0.25 * Math.sin(2 * fase)) * Math.min(1, t / 0.004) * Math.exp(-t * 6) * cola(i, n) * vol;
  }
}
/** Un silbidito o un «pío»: un tono puro que se desliza, con vibrato. */
function silbo(m, ini, f0, f1, vol, { dur = 0.2, vib = 0.012, ataque = 0.02 } = {}) {
  const i0 = Math.round(ini * SR), n = Math.min(m.length - i0, Math.round(dur * SR));
  let fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, x = i / n;
    fase += (2 * Math.PI * f0 * T * Math.pow(f1 / f0, x) * (1 + vib * Math.sin(2 * Math.PI * 6 * t))) / SR;
    m[i0 + i] += Math.sin(fase) * Math.min(1, t / ataque) * Math.pow(1 - x, 0.8) * vol;
  }
}
/** Papel: muchos crujiditos (arrugar, pasar una hoja, barajar). */
function papel(m, ini, dur, vol, { n = 10, f0 = 2400, f1 = 5200, cola: c = 1 } = {}) {
  for (let i = 0; i < n; i++) {
    const t = ini + (i / n) * dur + azar() * (dur / n);
    aire(m, t, 0.006 + azar() * 0.012, vol * (0.5 + azar() * 0.5) * (1 - (c ? i / n * 0.5 : 0)), { f0: f0 + azar() * (f1 - f0), f1: f0 + azar() * (f1 - f0), q: 1.4, forma: (x) => (1 - x) ** 2 });
  }
}
/** Una cremallera / trinquete: clics cada vez más rápidos y agudos. */
function trinquete(m, ini, dur, vol, { n = 8, f0 = 1800, f1 = 3600 } = {}) {
  for (let i = 0; i < n; i++) { const x = i / (n - 1); clic(m, ini + dur * Math.pow(x, 0.8), vol * (0.7 + 0.3 * x), f0 * Math.pow(f1 / f0, x)); }
}
/** Un corcho / pop: un golpe de aire con un tono que cae. */
function pop(m, ini, vol, f = 520) {
  aire(m, ini, 0.012, vol * 1.4, { f0: 1800, f1: 900, q: 0.9, forma: (x) => (1 - x) ** 3 });
  gota(m, ini, f, vol, { dur: 0.06, sube: 2.2, baja: true });
}
/** Brillitos: notas de cristal al azar, arriba. */
function brillitos(m, ini, dur, vol, notas, n = 6) {
  for (let i = 0; i < n; i++) cristal(m, ini + (i / n) * dur + azar() * 0.02, notas[Math.floor(azar() * notas.length)] * 2, vol * (1 - i / (n * 1.6)), { caida: 9 });
}
/** Arpa: una escalerita de cuerdas. */
const arpa = (m, ini, notas, paso, vol, op = {}) => notas.forEach((f, i) => cuerda(m, ini + i * paso, f, vol * (1 - i * 0.06), { dur: 0.9, brillo: 0.55, ...op }));

// nombre → [duración, (m, v) => …, pico, final]. El pico es el volumen relativo: lo frecuente, más bajito.
const SON = {
  // — Tocar y elegir (lo que más suena: cortito y bajito) —
  "tocar-boton": [0.09, (m) => gota(m, 0, 880, 0.7, { dur: 0.06, sube: 2.2 }), 0.24], // una gotita «plip»
  "seleccionar-elemento": [0.4, (m) => marimba(m, 0, N.D5, 0.7), 0.3], // marimba (sube por la escala)
  "seleccionar-varios": [0.45, (m) => { marimba(m, 0, N.D5, 0.5); marimba(m, 0.03, N.A5, 0.45); }, 0.3],
  deseleccionar: [0.1, (m) => gota(m, 0, 620, 0.6, { dur: 0.07, sube: 1.8, baja: true }), 0.2], // «blup» que baja
  "elegir-herramienta": [0.5, (m) => kalimba(m, 0, N.A4, 0.7), 0.28], // kalimba
  "menu-mantener": [0.36, (m) => silbo(m, 0, 500, 1100, 0.5, { dur: 0.32, ataque: 0.12 }), 0.24], // silbidito que se infla
  deslizador: [0.06, (m) => cristal(m, 0, 2600, 0.5, { caida: 60, dur: 0.05 }), 0.12], // «tic» de cristal
  "arrastrar-pintura": [0.34, (m) => { gota(m, 0, 340, 0.4, { dur: 0.1, sube: 1.5 }); soplo(m, 0.04, 0.28, 0.5, 450, 1100, 0.8); }, 0.16], // pincel que se moja y empieza
  "pincel-roce": [0.2, (m) => soplo(m, 0, 0.18, 0.5, 800, 1300, 1.6), 0.11], // cerdas mojadas (fsh suave)
  "soltar-objeto": [0.2, (m) => { asiento(m, 0, 0.7, 150, 70, 0.09); bloque(m, 0.004, 420, 0.25); }, 0.32], // «toc» grave que se asienta
  "iman-pegar": [0.3, (m) => { clic(m, 0, 0.6, 4200); glock(m, 0.002, N.B5 * 2, 0.4, { caida: 9, dur: 0.3 }); }, 0.22], // «tink» metálico
  "mover-hoja": [0.3, (m) => soplo(m, 0, 0.28, 0.6, 180, 420, 0.7), 0.14], // viento grave
  "girar-objeto": [0.24, (m) => trinquete(m, 0, 0.2, 0.5, { n: 7, f0: 1600, f1: 2600 }), 0.2], // trinquete
  "cambiar-tamano": [0.28, (m) => { gota(m, 0, 260, 0.5, { dur: 0.24, sube: 2.2 }); soplo(m, 0, 0.2, 0.12, 400, 900, 1.4); }, 0.2], // globito que se infla
  "zoom-acercar": [0.3, (m) => { silbo(m, 0, 400, 1400, 0.35, { dur: 0.18, ataque: 0.01, vib: 0 }); glock(m, 0.15, N.A5, 0.25, { dur: 0.15 }); }, 0.22],
  "zoom-alejar": [0.3, (m) => { silbo(m, 0, 1400, 400, 0.35, { dur: 0.18, ataque: 0.01, vib: 0 }); glock(m, 0.15, N.D5, 0.25, { dur: 0.15 }); }, 0.22],
  "zoom-paso": [0.05, (m) => clic(m, 0, 0.6, 3000), 0.12],
  "colocar-objeto": [0.24, (m) => { pop(m, 0, 0.6, 600); gota(m, 0.05, 900, 0.35, { dur: 0.09, sube: 1.6 }); }, 0.3], // «pop» de pegatina (sube por la escala)
  duplicar: [0.3, (m) => { gota(m, 0, 700, 0.5, { dur: 0.1, sube: 1.7 }); gota(m, 0.09, 1050, 0.45, { dur: 0.1, sube: 1.7 }); }, 0.26], // dos burbujas
  "borrar-objeto": [0.36, (m) => { papel(m, 0, 0.2, 0.45, { n: 12, f0: 1600, f1: 4200 }); soplo(m, 0.12, 0.2, 0.3, 1400, 300, 1); }, 0.26], // papel que se arruga y se va
  agrupar: [0.6, (m) => arpa(m, 0, [N.D4, N.A4, N.D5], 0.05, 0.5), 0.28], // arpa que sube
  desagrupar: [0.6, (m) => arpa(m, 0, [N.D5, N.A4, N.D4], 0.05, 0.5), 0.28], // arpa que baja
  "ordenar-capas": [0.2, (m) => { bloque(m, 0, 900, 0.5); bloque(m, 0.07, 1200, 0.45); }, 0.22], // bloquecitos de madera
  bloquear: [0.3, (m) => { clic(m, 0, 0.6, 2400); modos(m, 0.03, 320, 0.45, [[1, 1, 1], [2.6, 0.4, 1.5]], { caida: 16, dur: 0.25 }); }, 0.28], // candado que cierra (clanc)
  desbloquear: [0.3, (m) => { clic(m, 0, 0.5, 3400); glock(m, 0.04, N.Fs5 * 2, 0.35, { dur: 0.25 }); }, 0.26], // candado que abre (tin)
  ocultar: [0.3, (m) => { silbo(m, 0, 1500, 500, 0.3, { dur: 0.26, ataque: 0.01, vib: 0 }); soplo(m, 0, 0.24, 0.2, 2000, 600, 1.2); }, 0.18], // se esfuma
  mostrar: [0.4, (m) => { soplo(m, 0, 0.18, 0.2, 600, 2000, 1.2); brillitos(m, 0.1, 0.2, 0.3, [N.D5, N.Fs5, N.A5], 3); }, 0.2], // aparece con brillitos
  "dibujar-trazo": [0.2, (m) => { aire(m, 0, 0.14, 0.5, { f0: 2600, f1: 3400, q: 2.2, am: 26 }); clic(m, 0.15, 0.3, 5200); }, 0.1], // lápiz que raya y levanta
  borrador: [0.26, (m) => { silbo(m, 0, 1150, 1350, 0.35, { dur: 0.08, vib: 0.06, ataque: 0.005 }); silbo(m, 0.12, 1250, 1050, 0.3, { dur: 0.09, vib: 0.06, ataque: 0.005 }); }, 0.14], // goma que rechina (ñic-ñic)
  "elegir-color": [0.4, (m) => { gota(m, 0, 420, 0.5, { dur: 0.12, sube: 1.5 }); glock(m, 0.05, N.Fs5, 0.25, { dur: 0.3 }); }, 0.26], // gota de pintura
  "aplicar-efecto": [0.7, (m) => { soplo(m, 0, 0.2, 0.2, 800, 2400, 1); brillitos(m, 0.05, 0.45, 0.4, [N.D5, N.E5, N.Fs5, N.A5, N.B5], 7); }, 0.26, SALA], // varita mágica
  "aplicar-animacion": [0.45, (m) => resorte(m, 0, 330, 0.6, { dur: 0.42 }), 0.26], // «boing»
  fotograma: [0.12, (m) => { clic(m, 0, 0.6, 2200); clic(m, 0.05, 0.45, 1600); aire(m, 0.005, 0.05, 0.12, { f0: 1500, f1: 900 }); }, 0.18], // obturador
  "escribir-texto": [0.1, (m) => { clic(m, 0, 0.6, 3600); asiento(m, 0.002, 0.3, 240, 160, 0.04); }, 0.14], // máquina de escribir
  deshacer: [0.24, (m) => silbo(m, 0, 900, 420, 0.5, { dur: 0.2, ataque: 0.008, vib: 0 }), 0.22], // cinta que rebobina
  rehacer: [0.24, (m) => silbo(m, 0, 420, 900, 0.5, { dur: 0.2, ataque: 0.008, vib: 0 }), 0.22],
  // — Guardar y avisos —
  guardar: [0.7, (m) => { cajita(m, 0, N.A5, 0.3, { dur: 0.3 }); cajita(m, 0.11, N.D6, 0.3, { dur: 0.5 }); }, 0.28, SALA], // cajita de música
  "listo-exito": [1, (m) => [N.D5, N.Fs5, N.A5, N.D6].forEach((f, i) => campana(m, i * 0.08, f, 0.25, { dur: 0.9 })), 0.32, SALA], // campanitas que suben
  "aviso-error": [0.4, (m) => { bloque(m, 0, 220, 0.6, { caida: 14 }); bloque(m, 0.13, 208, 0.6, { caida: 12 }); }, 0.3], // «bonk bonk» grave y suave
  // — Menús —
  "abrir-menu": [0.36, (m) => { papel(m, 0, 0.12, 0.25, { n: 5, f0: 1800, f1: 3000 }); kalimba(m, 0.1, N.D5, 0.4, { dur: 0.25 }); }, 0.22],
  "cerrar-menu": [0.32, (m) => { papel(m, 0, 0.1, 0.25, { n: 4, f0: 1500, f1: 2600 }); kalimba(m, 0.08, N.A4, 0.4, { dur: 0.22 }); }, 0.2],
  // El cajón de recursos: un cajón de madera que se abre y un acorde de marimba.
  "abrir-recursos": [0.6, (m) => { aire(m, 0, 0.18, 0.4, { f0: 300, f1: 500, q: 1.5, am: 30 }); marimba(m, 0.16, N.D4, 0.35); marimba(m, 0.16, N.Fs4, 0.3); marimba(m, 0.16, N.A4, 0.3); }, 0.26, SALA],
  "cerrar-recursos": [0.32, (m) => { aire(m, 0, 0.14, 0.4, { f0: 500, f1: 300, q: 1.5, am: 30 }); asiento(m, 0.13, 0.5, 130, 70, 0.08); }, 0.24],
  "bajar-hoja": [0.3, (m) => { soplo(m, 0, 0.2, 0.4, 900, 350, 0.9); cuerda(m, 0.14, N.D4, 0.3, { dur: 0.25 }); }, 0.16],
  "subir-hoja": [0.3, (m) => { soplo(m, 0, 0.2, 0.4, 350, 900, 0.9); cuerda(m, 0.14, N.A4, 0.3, { dur: 0.25 }); }, 0.16],
  atras: [0.3, (m) => { kalimba(m, 0, N.A4, 0.45, { dur: 0.15 }); kalimba(m, 0.07, N.E4, 0.45, { dur: 0.22 }); }, 0.22], // dos notas que bajan
  "interruptor-encender": [0.12, (m) => { clic(m, 0, 0.5, 3400); silbo(m, 0.008, 900, 1600, 0.3, { dur: 0.06, ataque: 0.004, vib: 0 }); }, 0.22],
  "interruptor-apagar": [0.12, (m) => { clic(m, 0, 0.5, 2600); silbo(m, 0.008, 1300, 700, 0.3, { dur: 0.06, ataque: 0.004, vib: 0 }); }, 0.2],
  "probar-pagina": [0.9, (m) => { soplo(m, 0, 0.3, 0.3, 250, 1200, 0.9); [N.D5, N.A5, N.D6].forEach((f, i) => cajita(m, 0.22 + i * 0.09, f, 0.18, { dur: 0.5 })); }, 0.28, SALA], // telón que se abre
  // — Páginas —
  "pagina-nueva": [0.4, (m) => { papel(m, 0, 0.16, 0.4, { n: 9, f0: 1800, f1: 4200 }); cristal(m, 0.15, 2350, 0.25); }, 0.22], // hoja nueva con su brillito
  "pagina-duplicar": [0.45, (m) => { papel(m, 0, 0.12, 0.4, { n: 7 }); papel(m, 0.15, 0.12, 0.4, { n: 7 }); }, 0.22], // dos hojas
  "pagina-cambiar": [0.24, (m) => { papel(m, 0, 0.12, 0.35, { n: 6, f0: 1400, f1: 3000 }); soplo(m, 0.02, 0.18, 0.25, 600, 1500, 0.9); }, 0.18], // pasar la hoja
  "pagina-borrar": [0.4, (m) => { aire(m, 0, 0.26, 0.6, { f0: 3000, f1: 900, q: 0.8, am: 70 }); asiento(m, 0.24, 0.25, 140, 80, 0.07); }, 0.24], // papel que se rompe
  "pagina-reordenar": [0.36, (m) => { soplo(m, 0, 0.1, 0.3, 1200, 600, 1.2); bloque(m, 0.1, 1050, 0.4); soplo(m, 0.16, 0.1, 0.3, 600, 1200, 1.2); bloque(m, 0.26, 1400, 0.35); }, 0.2], // tarjetitas que se acomodan
  // — Música —
  reproducir: [0.8, (m) => { silbo(m, 0, 220, 440, 0.25, { dur: 0.16, ataque: 0.01, vib: 0 }); campana(m, 0.12, N.D4, 0.3, { dur: 0.6 }); }, 0.24], // disco que arranca y «bong» tibio
  pausar: [0.3, (m) => cuerda(m, 0, N.A3, 0.5, { dur: 0.25, apagar: 0.97 }), 0.22], // cuerda apagada
  // — Publicar —
  publicar: [1.3, (m) => { soplo(m, 0, 0.36, 0.25, 400, 1800, 0.9); [N.D5, N.Fs5, N.A5, N.D6].forEach((f, i) => campana(m, 0.25 + i * 0.07, f, 0.18)); brillitos(m, 0.5, 0.5, 0.2, [N.D5, N.A5], 5); }, 0.32, SALA_GRANDE],
  // — Fase 20 y 22: menús, la pareja, Detallitos y el gatito —
  brillo: [0.6, (m) => brillitos(m, 0, 0.3, 0.5, [N.Fs5, N.A5, N.B5], 4), 0.24, SALA], // destellos
  "girar-tarjeta": [0.4, (m) => { soplo(m, 0, 0.14, 0.35, 900, 2200, 1.1); bloque(m, 0.13, 760, 0.45); cristal(m, 0.16, 2350, 0.2); }, 0.22], // se voltea y cae «tac» con brillito
  "abrir-sobre": [0.6, (m) => { aire(m, 0, 0.12, 0.45, { f0: 2600, f1: 1200, q: 0.9, am: 60 }); kalimba(m, 0.14, N.D5, 0.3, { dur: 0.3 }); kalimba(m, 0.2, N.A5, 0.3, { dur: 0.4 }); }, 0.24], // se rasga y «ta-da»
  latido: [0.45, (m) => { asiento(m, 0, 0.9, 110, 55, 0.13); asiento(m, 0.19, 0.7, 100, 50, 0.15); }, 0.42, { reverb: 0.04 }],
  "vincular-pareja": [1.8, (m) => { arpa(m, 0, [N.D4, N.Fs4, N.A4, N.D5, N.Fs5, N.A5, N.D6], 0.06, 0.3, { dur: 1.2 }); campana(m, 0.45, N.D5, 0.2); fm(m, 0, N.D4, 0.1, { dur: 1.4, caida: 2, ataque: 0.05 }); }, 0.36, SALA_GRANDE], // arpa larga y campana
  desvincular: [1, (m) => [N.A4, N.Fs4, N.D4].forEach((f, i) => campana(m, i * 0.16, f, 0.22, { dur: 0.7 })), 0.3, SALA],
  "tecla-codigo": [0.08, (m) => { aire(m, 0, 0.005, 0.3, { f0: 3000, f1: 2000 }); modos(m, 0, 1320, 0.35, [[1, 1, 1], [3, 0.3, 1], [5, 0.15, 1]], { caida: 40, dur: 0.06 }); }, 0.16], // pitido retro
  "coleccion-abrir": [1, (m) => [N.A5, N.Fs5, N.D6, N.A5].forEach((f, i) => cajita(m, i * 0.13, f, 0.2, { dur: 0.5 })), 0.28, SALA], // melodía de cajita
  "detallito-abrir": [0.8, (m) => { arpa(m, 0, [N.D4, N.Fs4, N.A4, N.D5, N.Fs5], 0.035, 0.35, { dur: 0.6 }); brillitos(m, 0.18, 0.2, 0.15, [N.D5, N.A5], 2); }, 0.26, SALA],
  // Fase 30-34 · los mensajitos (cada uno con su instrumento).
  "mensaje-enviar": [0.6, (m) => { soplo(m, 0, 0.22, 0.25, 500, 3000, 0.8); silbo(m, 0.08, 900, 2000, 0.25, { dur: 0.16, vib: 0 }); }, 0.24, SALA], // «fiuu» que sale volando
  "mensaje-llega": [0.9, (m) => { glock(m, 0, N.Fs5, 0.4, { dur: 0.5 }); glock(m, 0.15, N.D5, 0.4, { dur: 0.7 }); }, 0.3, SALA], // «din-don»
  "teclado-letra": [0.06, (m) => { clic(m, 0, 0.32, 4600); toque(m, 0.001, 1400, 0.25, { material: P, caida: 130, contacto: 0.3 }); }, 0.14],
  "teclado-espacio": [0.1, (m) => { clic(m, 0, 0.25, 2000); asiento(m, 0.002, 0.4, 200, 140, 0.05); }, 0.16], // tecla grande, más grave
  "teclado-borrar": [0.1, (m) => { clic(m, 0, 0.28, 3500); clic(m, 0.04, 0.22, 3000); }, 0.15], // doble tic
  "audio-grabar": [0.4, (m) => { kalimba(m, 0, N.A4, 0.35, { dur: 0.12 }); kalimba(m, 0.08, N.E5, 0.4, { dur: 0.3 }); }, 0.24, SALA],
  "audio-listo": [0.4, (m) => { kalimba(m, 0, N.E5, 0.35, { dur: 0.12 }); kalimba(m, 0.08, N.A4, 0.4, { dur: 0.3 }); }, 0.24, SALA],
  "audio-play": [0.3, (m) => cuerda(m, 0, N.D5, 0.45, { dur: 0.28 }), 0.16],
  "mensaje-menu": [0.2, (m) => gota(m, 0, 300, 0.6, { dur: 0.14, sube: 1.6 }), 0.22], // burbuja grande
  "mensaje-editar": [0.3, (m) => { papel(m, 0, 0.12, 0.4, { n: 5, f0: 4000, f1: 6500 }); glock(m, 0.12, N.B5, 0.15, { dur: 0.2 }); }, 0.2],
  "mensaje-borrar": [0.4, (m) => { aire(m, 0, 0.16, 0.5, { f0: 260, f1: 160, q: 0.8, forma: (x) => (1 - x) ** 1.4 }); gota(m, 0.03, 500, 0.35, { dur: 0.16, sube: 2.4, baja: true }); }, 0.24], // «puf»: una nubecita
  "sticker-crear": [0.9, (m) => { arpa(m, 0, [N.D5, N.Fs5, N.A5], 0.07, 0.35); brillitos(m, 0.22, 0.35, 0.2, [N.D5, N.A5], 3); }, 0.28, SALA],
  favorito: [0.5, (m) => { cristal(m, 0, N.Fs5 * 2, 0.4, { caida: 6 }); cristal(m, 0.07, N.B5 * 2, 0.4, { caida: 5 }); }, 0.24, SALA], // estrellita de cristal
  "sticker-pegar": [0.32, (m) => { aire(m, 0, 0.09, 0.55, { f0: 3200, f1: 1400, q: 1.2, forma: (x) => (1 - x) ** 1.5 }); pop(m, 0.08, 0.4, 420); }, 0.26], // se despega y se pega
  // El gatito del menú, si lo tocas: ronronea bajito.
  "gatito-ronroneo": [1.6, (m) => {
    const am = 22 + azar() * 6, f = (x) => Math.sin(Math.PI * x) ** 1.4;
    aire(m, 0, 0.7, 1, { f0: 150, f1: 200, q: 1.6, am, forma: f });
    aire(m, 0.8, 0.74, 0.9, { f0: 165, f1: 140, q: 1.6, am: am * 1.05, forma: f });
  }, 0.36, { reverb: 0.03 }],
  // — La abejita (su voz, su hola, su adiós…) y el huevito de pascua —
  "abejita-habla": [0.08, (m) => fm(m, 0, N.B4, 0.3, { dur: 0.06, caida: 30, indice: 0.8, glide: 1.04 }), 0.18],
  "abejita-hola": [0.3, (m) => { fm(m, 0, N.A4, 0.25, { dur: 0.1, caida: 20 }); fm(m, 0.08, N.D5, 0.25, { dur: 0.18, caida: 12 }); }, 0.24],
  "abejita-adios": [0.32, (m) => { fm(m, 0, N.D5, 0.25, { dur: 0.1, caida: 20 }); fm(m, 0.09, N.A4, 0.25, { dur: 0.2, caida: 11 }); }, 0.24],
  "abejita-feliz": [0.3, (m) => { fm(m, 0, N.E5, 0.24, { dur: 0.1, caida: 20 }); fm(m, 0.07, N.A5, 0.22, { dur: 0.18, caida: 12 }); }, 0.24],
  "abejita-susto": [0.2, (m) => { soplo(m, 0, 0.08, 0.3, 900, 2600, 1.2); toque(m, 0.05, 1600, 0.3, { material: MET, caida: 60, contacto: 0 }); }, 0.22],
  "abejita-zumbido": [0.6, (m) => aire(m, 0, 0.55, 1, { f0: 220, f1: 250, q: 6, am: 34, forma: (x) => Math.sin(Math.PI * x) }), 0.16],
  "secreto-interferencia": [0.6, (m) => { for (let i = 0; i < 8; i++) aire(m, i * 0.06 + azar() * 0.02, 0.04, 0.6, { f0: 800 + azar() * 3000, f1: 700 + azar() * 3000, q: 0.9, forma: (x) => (1 - x) ** 2 }); }, 0.2],
  "secreto-campanita": [0.9, (m) => fm(m, 0, N.Fs5, 0.25, { dur: 0.8, caida: 4, ratio: 3.5, indice: 0.9, caidaIndice: 6 }), 0.24, SALA_GRANDE],
};

// Reacciones a una página de tu amorcito (Fase 29): más largas y bonitas — piano eléctrico tibio
// sobre un colchón suave que entra despacito, con su eco de sala; nada de brillitos agudos.
// Cada una con TRES figuras distintas (v = 0, 1, 2).
const colchon = (m, ini, notas, vol, dur = 1.6, ataque = 0.28) => notas.forEach((f) => fm(m, ini, f, vol, { dur, ataque, caida: 1.4, indice: 0.35, caidaIndice: 3 }));
const rodar = (m, ini, notas, paso, vol, op = {}) => notas.forEach((f, i) => fm(m, ini + i * paso, f, vol, { dur: 1.5, caida: 2.4, ...op }));
const SON_REACCION = {
  // Te amo: un latido suave y un acorde de amor que se abre nota a nota.
  "reaccion-te-amo": [2.2, (m, v) => {
    const ac = [[N.D4, N.Fs4, N.A4, N.Cs5], [N.G4, N.B4, N.D5, N.Fs5], [N.A3, N.Cs4, N.E4, N.A4]][v];
    asiento(m, 0, 0.45, 120, 62, 0.11); asiento(m, 0.17, 0.32, 110, 58, 0.12);
    rodar(m, 0.3, ac, 0.085, 0.17);
    colchon(m, 0.3, [ac[0] / 2, ac[2] / 2], 0.07, 1.7);
    fm(m, 0.72, ac[3] * 2, 0.07, { dur: 1, caida: 3.5, indice: 0.5 });
  }, 0.46, SALA_GRANDE],
  // Me encantó: tres notas que suben y quedan cantando, con un airecito que sube.
  "reaccion-me-encanto": [1.9, (m, v) => {
    const ns = [[N.D5, N.Fs5, N.A5], [N.A4, N.Cs5, N.E5], [N.Fs4, N.A4, N.D5]][v];
    soplo(m, 0, 0.42, 0.18, 500, 2200, 0.9);
    ns.forEach((f, i) => fm(m, 0.06 + i * 0.11, f, 0.2, { dur: i === 2 ? 1.4 : 0.5, caida: i === 2 ? 2.2 : 6, vib: i === 2 ? 0.005 : 0 }));
    colchon(m, 0.1, [ns[0] / 2, ns[2] / 2], 0.06, 1.4);
  }, 0.44, SALA_GRANDE],
  // Lloré: una melodía tierna que baja, con su temblorcito, sobre un acorde grave.
  "reaccion-llore": [2.3, (m, v) => {
    const ns = [[N.A5, N.Fs5, N.E5, N.D5], [N.Fs5, N.E5, N.Cs5, N.B4], [N.E5, N.D5, N.B4, N.A4]][v];
    ns.forEach((f, i) => fm(m, i * 0.2, f, 0.17, { dur: i === 3 ? 1.4 : 0.5, caida: i === 3 ? 2 : 4.5, vib: 0.008 }));
    colchon(m, 0.05, [[N.B3, N.D4, N.Fs4], [N.Fs3, N.A3, N.Cs4], [N.Fs3, N.B3, N.D4]][v], 0.07, 2);
  }, 0.4, { reverb: 0.3, tam: 1.9 }],
  // Abrazo: un acorde grave y tibio que crece despacio y te envuelve.
  "reaccion-abrazo": [2.2, (m, v) => {
    const ac = [[N.D3, N.A3, N.D4, N.Fs4], [N.G3, N.D4, N.G4, N.B4], [N.A3, N.E4, N.A4, N.Cs5]][v];
    colchon(m, 0, ac, 0.12, 2, 0.4);
    asiento(m, 0.38, 0.35, 95, 55, 0.14);
    fm(m, 0.5, ac[3], 0.1, { dur: 1.4, caida: 2.2, indice: 0.6 });
  }, 0.44, SALA_GRANDE],
  // Beso: un besito (aire cortito), una nota que sube y un acorde que queda.
  "reaccion-beso": [1.5, (m, v) => {
    const [a, b] = [[N.D5, N.A5], [N.E5, N.B5], [N.A4, N.Fs5]][v];
    aire(m, 0, 0.05, 0.4, { f0: 2200, f1: 3200, q: 2, forma: (x) => (1 - x) ** 2 });
    fm(m, 0.04, a, 0.18, { dur: 0.22, caida: 9, glide: b / a });
    rodar(m, 0.2, [a, b], 0.06, 0.15, { dur: 1.1, caida: 3 });
  }, 0.42, SALA],
  // Me reí: notitas que rebotan, juguetonas pero suaves.
  "reaccion-risa": [1.2, (m, v) => {
    [[N.D5, N.Fs5, N.E5, N.A5, N.Fs5], [N.A4, N.Cs5, N.B4, N.E5, N.D5], [N.Fs5, N.A5, N.E5, N.D5, N.Fs5]][v]
      .forEach((f, i) => fm(m, i * 0.085, f, 0.18, { dur: i === 4 ? 0.6 : 0.12, caida: i === 4 ? 5 : 20 }));
  }, 0.38, SALA],
  "reaccion-quitar": [0.5, (m, v) => {
    soplo(m, 0, 0.22, 0.35, 1600, 500, 1);
    toque(m, 0.16, [800, 740, 860][v], 0.35, { caida: 55, contacto: 0.15 });
  }, 0.24],
};
const PROPIAS = new Set(Object.keys(SON_REACCION));
Object.assign(SON, SON_REACCION);
// Los que suben por la escala al repetirse (o marcan escalones): con una versión basta.
const UNA_SOLA = new Set(["seleccionar-elemento", "seleccionar-varios", "colocar-objeto", "iman-pegar", "duplicar", "ordenar-capas", "fotograma", "zoom-paso", "deslizador"]);
// Las tres versiones de las de fábrica: el original, un tono arriba y un tono abajo.
const TONOS = [1, 1.1225, 0.8909];

mkdirSync(DIR, { recursive: true });
// Fase 34: los de Mensajitos viven en su propia carpeta (assets/sonidos-mensajitos/).
const DIR_CHAT = DIR.replace("sonidos-editor", "sonidos-mensajitos");
const DE_CHAT = new Set(["mensaje-enviar", "mensaje-llega", "sticker-pegar", "teclado-letra", "teclado-espacio", "teclado-borrar", "audio-grabar", "audio-listo", "audio-play", "mensaje-menu", "mensaje-editar", "mensaje-borrar", "sticker-crear", "favorito"]);
mkdirSync(DIR_CHAT, { recursive: true });
const solo = process.argv.slice(2);
let total = 0, cuantos = 0;
for (const [nombre, [dur, hacer, pico, fin]] of Object.entries(SON)) {
  const versiones = UNA_SOLA.has(nombre) ? 1 : 3;
  for (let v = 0; v < versiones; v++) {
    semilla = 11 + v * 7919 + nombre.length * 31;
    T = PROPIAS.has(nombre) ? 1 : TONOS[v];
    const m = lienzo(dur + 0.08 + (fin?.reverb > 0.1 ? 0.25 : 0));
    hacer(m, v);
    const b = wav(terminar(m, pico, fin));
    if (solo.length && !solo.includes(nombre)) continue;
    writeFileSync((DE_CHAT.has(nombre) ? DIR_CHAT : DIR) + nombre + (v ? "-" + (v + 1) : "") + ".wav", b);
    total += b.length; cuantos++;
  }
}
T = 1;
console.log(`${cuantos} archivos · ${(total / 1024).toFixed(0)} KB en assets/sonidos-editor/`);
