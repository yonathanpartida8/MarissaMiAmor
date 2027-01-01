/**
 * (Fase 115) CAMINAR Y CORRER, HECHOS DESDE LOS PIES.
 *
 * Antes (Fase 113) caminar y correr eran ocho poses de ángulos escritos a mano, y cada cuadro se pegaba al piso por su
 * pixel más bajo. De lado o de tres cuartos el pie de adelante y el de atrás quedan a distinta hondura, así que el
 * «piso» brincaba de un pie al otro y el cuerpo subía y bajaba disparejo: parecía que renqueaba. Y como los ángulos no
 * venían de dónde pisa cada pie, el pie de apoyo se resbalaba tantito dentro del paso.
 *
 * Ahora cada cuadro sale de dónde están los PIES, como se anima de verdad:
 *   · El pie de apoyo queda FIJO en el piso: dentro del paso se recorre hacia atrás (respecto a la cadera) justo lo que
 *     avanza el cuerpo, y su punto fijo pasa del talón (al pisar, con la punta arriba) a todo el pie (plano) y a la
 *     bola del pie (el talón se despega y el tobillo empuja). El pie que va en el aire viaja en arco y despega la punta.
 *   · La cadera va a la altura que dejan las piernas (más baja con los pies abiertos, más alta al pasar uno junto al
 *     otro), con la rodilla tantito doblada al recibir el peso; muslo y rodilla salen de ahí (cinemática inversa).
 *   · La pelvis gira con el paso y el torso al revés (hombros contra caderas), el cuerpo se ladea y se recorre sobre
 *     la pierna que carga, los brazos se balancean al revés de las piernas con el codo un tiempo después (inercia), la
 *     cabeza sube y baja menos que el cuerpo y el pelo llega tarde a cada subida y bajada.
 *   · Correr es OTRA mecánica: menos tiempo en el piso, dos momentos en el aire, la cadera MÁS BAJA al cargar (amortigua)
 *     y más alta en el aire, la rodilla de atrás sube con el talón hacia la pompa y luego se adelanta, el torso más
 *     inclinado, los codos a 90° que bombean.
 *   · Entre caminar y correr hay un trote (la mezcla de los dos) para no cambiar de golpe.
 * (Fase 134) Pasos con más vida: el pie que va en el aire se despega de veras del piso (antes apenas 0.85 cuadritos: de frente
 * parecía que se arrastraba), pisa con el talón y empuja con la punta, los brazos y los hombros acompañan, y corriendo hay vuelo.
 * Cada ciclo es la distancia de dos pasos: el animador avanza la fase con lo que de veras avanzó el monito (así el pie
 * no se resbala aunque vaya frenando).
 */
import { ik } from "./sentarse.js";

const deg = (r) => (r * 180) / Math.PI, rad = (g) => (g * Math.PI) / 180;
const io = (u) => u * u * (3 - 2 * u);
const mix = (a, b, t) => a + (b - a) * t;
const r1 = (v) => Math.round(v * 2) / 2, r2 = (v) => Math.round(v * 20) / 20;

/** Las medidas de la pierna (en cuadritos del monito): muslo, canilla (rodilla → tobillo), alto del tobillo, talón y bola. */
export function medidasPierna(M) {
  const tob = M.pie - 1.6;
  return { A: M.rodilla - M.cadera, B: tob - M.rodilla, h: M.pie - tob, talon: 0.8, bola: 1.4, L: M.pie - M.cadera };
}

/** Las marchas: caminar, trotar (la mezcla) y correr. D: lo que avanza en un ciclo (dos pasos), en largos de pierna.
 *  (La pelvis gira poquito: gira toda la pierna sobre el centro del cuerpo, y más que eso movería el pie de apoyo.) */
const MARCHAS = {
  camina: { D: 1.78, duty: 0.56, alza: 2.1, rodillaApoyo: 0.995, adelante: 0.5, carga: 0.5, inclina: 4, brazo: 26, codo: [10, 40], junta: [-4, 5], torsion: 9, pelvis: 2.2, ladeo: 1.9, lado: 0.45, golpe: 0, vuelo: 0, cabeza: 0.5, pelo: 0.9, hs: 20, toe: -42 },
  corre: { D: 2.6, duty: 0.35, alza: 5.7, rodillaApoyo: 0.995, adelante: 0.38, carga: 1.7, inclina: 15, brazo: 47, codo: [72, 108], junta: [-3, 10], torsion: 14, pelvis: 3.2, ladeo: 1, lado: 0.18, golpe: 1, vuelo: 1.5, cabeza: 0.55, pelo: 1.9, hs: 7, toe: -52 },
};
/** El trote: la mitad entre caminar y correr. */
function marcha(e) {
  if (e <= 0) return MARCHAS.camina;
  if (e >= 1) return MARCHAS.corre;
  const a = MARCHAS.camina, b = MARCHAS.corre, o = {};
  for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? a[k].map((x, i) => mix(x, b[k][i], e)) : mix(a[k], b[k], e);
  return o;
}

/** Gira (f, arriba) por th radianes. */
const rot = (f, u, th) => [f * Math.cos(th) - u * Math.sin(th), f * Math.sin(th) + u * Math.cos(th)];

/**
 * Un ciclo de N cuadros para la energía e (0 caminar, 0.5 trotar, 1 correr). Cada cuadro: { p (la pose, en grados del
 * esqueleto), suelo (lo que hay de la cadera al piso, en el mundo), pies [izq, der] en el piso, vuelo, pelo }.
 * zancada: más larga de frente y de espaldas (el dibujo aplana lo hondo más que el cuarto: con la misma zancada el pie
 * se tendría que mover rapidísimo para no resbalarse).
 */
export function cicloMarcha(M, cel, e = 0, N = 16, zancada = 1) {
  const G0 = marcha(e), m = medidasPierna(M), { A, B, h, talon, bola, L } = m;
  const corre = e >= 0.75, D = G0.D * L * zancada, duty = G0.duty, S = D * duty;   // S: lo que el pie de apoyo se recorre en su apoyo
  /** Dónde va el tobillo (adelante, arriba del piso) y el ángulo del pie (+ punta arriba) para la fase u de una pierna. */
  const pie = (u) => {
    u = ((u % 1) + 1) % 1;
    if (u < duty) {
      const s = u / duty, ref = S * (G0.adelante - s);   // (corriendo pisa más cerca del cuerpo y empuja más atrás)
      // El pie: al pisar con la punta arriba (gira sobre el talón), luego plano, luego despega el talón (gira sobre la bola).
      const hs = G0.hs, toe = G0.toe, k1 = corre ? 0.14 : 0.12, k2 = corre ? 0.46 : 0.6;
      const phi = s < k1 ? hs * (1 - io(s / k1)) : s < k2 ? 0 : toe * Math.pow((s - k2) / (1 - k2), 1.4);
      let a;
      if (phi > 0) { const [f, up] = rot(talon, h, rad(phi)); a = [ref - talon + f, up]; }
      else if (phi < 0) { const [f, up] = rot(-bola, h, rad(phi)); a = [ref + bola + f, up]; }
      else a = [ref, h];
      return { f: a[0], up: a[1], phi, apoyo: true, s };
    }
    // En el aire: de donde despegó a donde va a pisar, en arco.
    const v = (u - duty) / (1 - duty), a0 = pie(duty - 1e-6), a1 = pie(1e-6 + 1);
    let f, up;
    if (corre || e > 0.4) {
      // Corriendo: el talón sube hacia la pompa (la rodilla se dobla mucho) y luego la rodilla jala al pie adelante.
      const P0 = [a0.f, a0.up], P1 = [a0.f - 0.12 * L, a0.up + G0.alza * 0.95], P2 = [a1.f + 0.22 * L, a1.up + G0.alza * 0.7], P3 = [a1.f, a1.up];
      const t = v, q = 1 - t;
      f = q * q * q * P0[0] + 3 * q * q * t * P1[0] + 3 * q * t * t * P2[0] + t * t * t * P3[0];
      up = q * q * q * P0[1] + 3 * q * q * t * P1[1] + 3 * q * t * t * P2[1] + t * t * t * P3[1];
    } else {
      const w = (1 - Math.cos(Math.PI * v)) / 2;
      f = mix(a0.f, a1.f, w);
      up = mix(a0.up, a1.up, v) + G0.alza * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.8)), 1.2);
    }
    const phi = v < 0.5 ? mix(a0.phi, 4, io(v / 0.5)) : mix(4, a1.phi, io((v - 0.5) / 0.5));
    return { f, up, phi, apoyo: false, v };
  };
  // La altura de la cadera sobre el piso en cada fase: lo que alcancen las piernas de apoyo (rodilla tantito doblada)…
  const maxCadera = (a) => a.up + Math.sqrt(Math.max(0, Math.pow((A + B) * G0.rodillaApoyo, 2) - a.f * a.f));
  const alto0 = (A + B) * 0.985 + h;
  const muestras = 4 * N, Gm = [];
  for (let i = 0; i < muestras; i++) {
    const u = i / muestras, pa = pie(u), pb = pie(u + 0.5);
    let G = Math.min(alto0, ...[pa, pb].filter((p) => p.apoyo).map(maxCadera));
    // …y al recibir el peso, la rodilla se dobla un poco más (amortigua): caminando poquito, corriendo mucho.
    for (const p of [pa, pb]) if (p.apoyo) G -= G0.carga * Math.sin(Math.PI * Math.min(1, p.s / (corre ? 1 : 0.55)));
    // En el aire (corriendo): sube en parábola entre que despega y que vuelve a pisar.
    if (!pa.apoyo && !pb.apoyo) G = NaN;
    Gm.push(G);
  }
  // Rellenar el vuelo con una parábola (entre el despegue y el aterrizaje) y suavizar (sin picos).
  for (let i = 0; i < muestras; i++) {
    if (!Number.isNaN(Gm[i])) continue;
    let a = i; while (Number.isNaN(Gm[(a - 1 + muestras) % muestras])) a--;
    let b = i; while (Number.isNaN(Gm[(b + 1) % muestras])) b++;
    const g0 = Gm[(a - 1 + muestras) % muestras], g1 = Gm[(b + 1) % muestras], n = b - a + 2;
    for (let k = a; k <= b; k++) { const t = (k - a + 1) / n; Gm[(k + muestras) % muestras] = mix(g0, g1, t) + 4 * G0.vuelo * t * (1 - t); }
  }
  const Gs = Gm.map((_, i) => (Gm[(i - 1 + muestras) % muestras] + 2 * Gm[i] + Gm[(i + 1) % muestras]) / 4);
  const Gmed = Gs.reduce((x, y) => x + y, 0) / muestras;
  const Gen = (u) => Gs[Math.round((((u % 1) + 1) % 1) * muestras) % muestras];
  const cuadros = [];
  for (let i = 0; i < N; i++) {
    const u = i / N, pI = pie(u), pD = pie(u + 0.5), G = Gen(u);
    const pierna = (p) => {
      const [mu, ro] = ik(A, B, p.f, G - p.up);
      const sh = mu - ro;   // la canilla (+ hacia adelante)
      return { muslo: mu, rodilla: ro, tobillo: sh - p.phi };
    };
    const lI = pierna(pI), lD = pierna(pD);
    // Brazos: al revés de las piernas, un poquito después (inercia); el codo, todavía después y más doblado al frente.
    const w = 2 * Math.PI * (u - 0.04), adel = -Math.cos(w);   // +1: el brazo izquierdo (del dibujo) adelante
    const wc = 2 * Math.PI * (u - 0.1), adC = -Math.cos(wc);
    const bI = G0.brazo * adel, bD = -G0.brazo * adel;
    const cI = mix(G0.codo[0], G0.codo[1], (1 + adC) / 2), cD = mix(G0.codo[0], G0.codo[1], (1 - adC) / 2);
    const jI = mix(G0.junta[0], G0.junta[1], Math.max(0, adel)), jD = mix(G0.junta[0], G0.junta[1], Math.max(0, -adel));
    // Cadera y torso: la pelvis con la pierna que va adelante, los hombros al revés; ladeo y peso sobre la que carga.
    const pel = G0.pelvis * Math.cos(2 * Math.PI * u), tor = -G0.torsion * Math.cos(2 * Math.PI * (u - 0.03));
    const carga = -Math.sin(2 * Math.PI * (u - 0.06));   // -1: carga la izquierda
    // El torso: inclinado según la energía, un poco más al impulsarse que al caer.
    const imp = Math.sin(4 * Math.PI * (u - duty * 0.75));
    const inclina = G0.inclina + (corre ? 1.6 : 0.6) * imp;
    // La cabeza sube y baja menos que el cuerpo (y llega tantito después); el pelo llega todavía más tarde.
    const Gatras = Gen(u - 1 / N), cabY = G0.cabeza * (Gatras - Gmed) * 0.9;
    const vel = Gen(u - 1.5 / N) - Gen(u - 2.5 / N);
    const peloY = Math.max(-1, Math.min(1, Math.round((vel * (corre ? 9 : 6)) / 1)));
    const p = {
      muslo: r1(lI.muslo), rodilla: r1(lI.rodilla), tobilloI: r1(lI.tobillo),
      musloD: r1(lD.muslo), rodillaD: r1(lD.rodilla), tobilloD: r1(lD.tobillo),
      brazoI: r1(bI), codoI: r1(cI), juntaI: r1(jI), brazoD: r1(bD), codoD: r1(cD), juntaD: r1(jD),
      tronco: r1(-inclina), ladeo: r1(G0.ladeo * carga), ladoX: r2(-G0.lado * carga), pelvis: r1(pel), torsion: r1(tor),
      cabezaY: r2(cabY), peloY, rodar: 0,
      // (Fase 126) La falda y la orilla de la ropa: se quedan atrás, se mecen con la cadera (un poquito después) y se
      // abren al caer; la melena se mece al revés del paso.
      faldaX: r2(-(0.35 + 0.35 * e) * Math.sin(2 * Math.PI * (u - 0.2))), faldaZ: r2(0.35 + 0.75 * e + (0.12 + 0.2 * e) * Math.sin(4 * Math.PI * (u - 0.1))), faldaV: r2(Math.max(0, -vel) * (1.2 + e) + 0.12 * e),
      melena: Math.round((0.9 + 1.1 * e) * Math.sin(2 * Math.PI * (u - 0.22))),
    };
    cuadros.push({ p, suelo: G * cel, pies: [pI.apoyo, pD.apoyo], vuelo: !pI.apoyo && !pD.apoyo, alto: G, pelo: G0.pelo, u });
  }
  return { N, D: D * cel, cuadros, Gmed, e };
}

/**
 * Del último cuadro andando a estar quieto: termina de poner el pie que iba en el aire junto al otro, el cuerpo sigue
 * tantito hacia adelante por inercia (y si venía corriendo, primero se frena echándose para atrás y doblando las
 * rodillas), los brazos se pasan un poquito y se acomodan, y el pelo se va hacia adelante y regresa.
 */
export function frenar(M, cel, ultimo, quieto, corre) {
  const p0 = ultimo.p, q = quieto;
  const k = (t, extra = {}) => {
    const o = {};
    for (const key of new Set([...Object.keys(p0), ...Object.keys(q)])) {
      const a = p0[key] ?? 0, b = q[key] ?? (key === "tobilloI" || key === "tobilloD" ? 0 : 0);
      o[key] = typeof a === "number" && typeof b === "number" ? a + (b - a) * t : b;
    }
    return { ...o, ...extra };
  };
  const pasos = [];
  if (corre) pasos.push({ p: k(0.35, { tronco: 6, rodilla: (p0.rodilla + 30) / 2 + 10, rodillaD: (p0.rodillaD + 30) / 2 + 10, peloX: 1, peloY: 1, faldaZ: -0.9, faldaV: 0.3, melena: 0 }), ms: 90 });
  pasos.push({ p: k(0.6, { tronco: -5, peloX: 1, faldaZ: -0.7, faldaX: 0.2, melena: 1, brazoI: (p0.brazoI || 0) * 0.3 + 8, brazoD: (p0.brazoD || 0) * 0.3 + 8 }), ms: 90 });
  pasos.push({ p: k(0.88, { faldaZ: 0.4, faldaX: -0.2, faldaV: 0, melena: -1, tronco: -2, rodilla: 6, rodillaD: 6, brazoI: -4, brazoD: -4 }), ms: 100 });
  pasos.push({ p: k(1, { faldaZ: -0.15, faldaX: 0, melena: 0, tronco: 1, brazoI: 2, brazoD: 2 }), ms: 110 });
  return pasos.map((x) => ({ ...x, p: Object.fromEntries(Object.entries(x.p).map(([a, b]) => [a, typeof b === "number" ? Math.round(b * 2) / 2 : b])) }));
}
