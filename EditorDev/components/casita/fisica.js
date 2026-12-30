/**
 * LA FÍSICA DE LAS COSAS (Fase 68): que lo que pasa tenga consecuencias (y se pueda arreglar).
 *
 *   · Lo de vidrio (vasos, copas, jarrones, frascos) y la talavera se rompen si se caen: quedan pedacitos en el
 *     piso (y un charquito si traían agua o jugo). Los pedacitos se barren con la escoba (o se aspiran) y el
 *     charquito se seca solito en unos minutos. Si tu monito pisa cerca de los vidrios, te avisa.
 *   · Al caminar, lo chiquito que hay en el piso por donde pasa se patea y rueda un poquito; si va trotando, lo
 *     frágil se rompe y lo alto se cae de lado.
 *   · Si tu monito se avienta corriendo contra la pared (tocas la pared desde lejos): ¡pum! Se cimbra el cuarto, lo
 *     colgado se chuequea (y si ya estaba chueco, se cae), lo que está encima de los muebles cerquita se tambalea y
 *     a veces se cae, y lo que se vuelca (sillas, lámparas, el perchero) se va de lado.
 *   · Lo que se cayó se levanta: lo tocas y tu monito va, se agacha y lo pone donde estaba (lo colgado, otra vez
 *     derechito en su lugar).
 *   · Todo lo decide el teléfono de quien lo hizo y se guarda en la casa: tu amorcito ve lo mismo.
 */
import { cuarto, inicioDe, enCuarto, FONDO, PISO, H, frenteDe } from "./cuartos.js";
import { vibrar } from "../../integraciones/plataforma.js";
import { volar, en } from "./vuelo.js";
import { esfera, giros } from "./rodar.js";

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const azar = (a, b) => a + Math.random() * (b - a);
const elige = (l) => l[Math.floor(Math.random() * l.length)];
const sinMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const copia = (o) => JSON.parse(JSON.stringify(o));
/**
 * (Fase 127) LO QUE ES PARTE DE LA CASA (las ventanas): va empotrado en la pared. No se enchueca, no se cae, no se daña ni
 * se rompe, pase lo que pase; así que tampoco hay nada que arreglarle. Si le pegan, su vidrio vibra y ya.
 */
export const firme = (d) => !!d && (!!d.rayo || !!d.fijo || !!d.codigo?.ventana || !!d.codigo?.fijo);
/** Lo que le hubiera quedado de un golpe de antes: se le quita (y si se había caído, regresa a su lugar). O null si está bien. */
export function sanar(o, d) {
  const e = o.e || {};
  if (!firme(d) || !(+e.chueco || e.tirado || e.dano || e.de || e.pose || e.ang)) return null;
  const n = copia(o), de = String(e.de || "").split("|").map(Number);
  for (const k of ["chueco", "tirado", "dano", "de", "pose", "ang"]) delete n.e[k];
  if (de.length === 2 && de.every(Number.isFinite)) [n.x, n.y] = de;
  else if (n.y > PISO - 6) n.y = Math.min(PISO - 40, d.y ?? 300);
  return n;
}
/** Lo chiquito y ligero que se patea al pasar. */
const ligero = (d) => d.capa === "piso" && !d.mascota && !d.larga && d.w <= 90 && (d.portatil || d.h <= 70);

/**
 * (Fase 96) LA CAÍDA Y EL VUELO, SIMULADOS DE VERDAD: gravedad, rebotes que pierden fuerza según el material (lo pesado
 * casi no rebota, lo blandito rebota y se aplasta), el golpe le quita velocidad de lado, fricción en el piso, lo redondo
 * rueda (gira según lo que avanza y su tamaño) y lo demás da una vueltita en el aire y se asienta tambaleándose. Se
 * calcula entero al soltarlo (en pasitos de 1/240 s) y se anima con keyframes: corre igual en cualquier teléfono y no
 * cuesta nada mientras se ve. Regresa los cuadros (cada 1/40 s), cuánto dura y cuándo pegó en el piso (para el sonido).
 */
export function trayecto({ alto = 0, vx = 0, toss = 0, material = "normal", redondo = false, ancho = 60, giro = null } = {}) {
  const G = 2300, e = { pesado: 0.1, blando: 0.5, vidrio: 0.26, normal: 0.33 }[material] ?? 0.33;
  const roce = redondo ? 0.14 : material === "blando" ? 0.7 : 0.5, radio = Math.max(8, ancho / 2);
  const blandura = material === "blando" ? 1 : material === "pesado" ? 0.32 : 0.6;
  const dt = 1 / 240, cuadros = [], golpes = [];
  let t = 0, x = 0, y = -Math.max(0, alto), vy = -toss, v = vx, rot = 0, vr = redondo ? 0 : giro ?? lim(vx * 0.4, -260, 260), enPiso = false;
  let sy = 1, vsy = 0, sig = 0;
  for (let paso = 0; paso < 240 * 3; paso++) {
    if (!enPiso) vy += G * dt;
    x += v * dt; y += vy * dt;
    if (y >= 0 && !enPiso) {
      y = 0;
      const imp = vy;
      golpes.push({ t, fuerza: imp });
      vsy -= Math.min(7.5, imp / 170) * blandura;          // se aplasta según el golpe y lo blandito
      v *= redondo ? 0.9 : 0.55;                             // el golpe le quita velocidad de lado
      if (!redondo) vr = vr * -0.5 - rot * 6;                // lo que venía girando se tambalea al asentarse
      vy = -imp * e;
      if (vy > -70) { vy = 0; enPiso = true; }
    }
    if (enPiso) { y = 0; v -= Math.sign(v) * Math.min(Math.abs(v), roce * G * dt); }
    // El giro: lo redondo rueda; lo demás gira poquito en el aire y luego un resorte lo regresa derechito.
    if (redondo) rot += ((v * dt) / radio) * 57.2958;
    else if (!golpes.length) rot = lim(rot + vr * dt, -24, 24);
    else { vr += (-300 * rot - 16 * vr) * dt; rot += vr * dt; }
    // El aplastado (un resorte que regresa a 1 con su rebotito).
    vsy += (-900 * (sy - 1) - 24 * vsy) * dt; sy = lim(sy + vsy * dt, 0.72, 1.18);
    t += dt;
    if (t >= sig) { cuadros.push({ t, x, y, rot: redondo ? rot : rot, sy, sx: 1 + (1 - sy) * 0.62 }); sig += 1 / 40; }
    const quieto = enPiso && Math.abs(v) < 4 && Math.abs(sy - 1) < 0.004 && Math.abs(vsy) < 0.06 && (redondo || (Math.abs(rot) < 0.4 && Math.abs(vr) < 2));
    if (quieto && golpes.length && t > golpes[0].t + 0.12) break;
  }
  cuadros.push({ t, x, y: 0, rot: redondo ? rot : 0, sy: 1, sx: 1 });
  return { dur: t, cuadros, golpes };
}
/**
 * (Fase 96) Los cuadros de un trayecto como keyframes: `mov` (lo que se mueve y se aplasta: el objeto entero, desde
 * su base) y `giro` (lo que gira: su dibujo; lo redondo sobre su centro, lo demás sobre su base). Empieza en (x0, y0)
 * —donde lo soltaste, relativo a donde se queda— y siempre termina en su lugar (0, 0).
 */
export function cuadrosDe(tr, { x0 = 0, y0 = 0, redondo = false, s = 1 } = {}) {   // (Fase 127: `s`, lo chiquito que se ve al fondo; antes crecía al caer)
  const T = tr.dur || 1, xf = tr.cuadros[tr.cuadros.length - 1]?.x || 0, t1 = Math.max(0.01, tr.golpes[0]?.t || T);
  const mov = [], giro = [];
  tr.cuadros.forEach((c, i) => {
    const offset = i === tr.cuadros.length - 1 ? 1 : Math.min(0.9999, c.t / T);
    const avance = Math.abs(xf) > 1 ? lim(c.x / xf, 0, 1) : Math.min(1, c.t / t1);
    const xx = Math.abs(xf) > 1 ? x0 + c.x * (-x0 / xf) : x0 * (1 - avance), yy = c.y + y0 * (1 - avance);
    mov.push({ offset, transformOrigin: "50% 100%", translate: `${xx.toFixed(1)}px ${yy.toFixed(1)}px`, scale: `${(c.sx * s).toFixed(3)} ${(c.sy * s).toFixed(3)}` });
    giro.push({ offset, rotate: `${c.rot.toFixed(1)}deg` });
  });
  return { mov, giro };
}

/**
 * (Fase 123) EL DESLIZAMIENTO DE VERDAD (lo que se patea o sale empujado por el piso): se simula en el plano del piso
 * (lo hondo vale 1.6 veces más que lo ancho, como lo ve la cámara), en pasitos de 1/240 s:
 *   · fricción de Coulomb según el material (lo redondo rueda y casi no frena; lo blandito frena enseguida);
 *   · choca de verdad contra las paredes del cuarto y contra la huella de cada mueble (círculo contra rectángulo: se
 *     saca por la normal, rebota con su coeficiente de restitución y pierde algo de lo que llevaba de lado);
 *   · si choca con otra cosita ligera, le pasa su impulso (conservando el momento, con su restitución): esa sale
 *     también, y la primera sigue con lo que le quedó;
 *   · lo redondo gira según lo que avanza (rueda sin resbalar).
 * Regresa los cuadros (cada 1/40 s, en el mundo), dónde se queda, sus golpes y a quién le pegó (y cuándo y con qué).
 */
const K_HONDO = 1.6, G_PISO = 2300;

/**
 * (Fase 123) LO QUE CUELGA SE MECE COMO PÉNDULO DE VERDAD (antes eran cuadros fijos: siempre el mismo vaivén, igual de
 * fuerte cerca que lejos). La ecuación del péndulo amortiguado, θ'' = −ω²·sen θ − 2ζω·θ', integrada en pasitos de 1/240 s
 * (Euler semi-implícito, estable) y muestreada a 60 cuadros por segundo para la animación:
 *   · ω sale de la gravedad del juego (la misma de las caídas) y de lo largo de lo que cuelga: lo largo se mece lento,
 *     lo corto rápido. Un foco en su cable es un péndulo simple (ω² = g/L); un cuadro en su clavo, uno físico (una placa
 *     que gira cerca de su orilla de arriba: ω² ≈ 1.6·g/alto).
 *   · ζ es el roce: en el aire casi nada (el foco sigue un rato), contra la pared mucho (el cuadro se calma enseguida).
 *   · Lo que está parado (encima de un mueble) no es péndulo: se tambalea sobre su base como un resorte de giro duro.
 * Devuelve [[segundos, grados], …] hasta que se calma.
 */
export function oscilacion({ w, z, th0 = 0, v0 = 0, pendulo = true, max = 7 }) {
  const dt = 1 / 240, R = Math.PI / 180, out = [[0, th0]];
  let th = th0 * R, v = v0 * R, t = 0, calma = 0;
  while (t < max) {
    for (let k = 0; k < 4; k++) { const a = -w * w * (pendulo ? Math.sin(th) : th) - 2 * z * w * v; v += a * dt; th += v * dt; t += dt; }
    out.push([t, th / R]);
    if (Math.abs(th / R) < 0.12 && Math.abs(v / R) < 3) { if (++calma > 3) break; } else calma = 0;
  }
  out.push([t + 1 / 60, 0]);
  return out;
}
/** Gira un dibujo con esos cuadros alrededor de su punto de apoyo (`pivote`, en fracciones de su caja), SUMADO a como
 *  ya está (chueco o no). El giro se hace alrededor del pivote con su traslado exacto: x' = p + R(x − p). */
export function mecer(arte, cuadros, pivote) {
  if (!arte || !cuadros || cuadros.length < 3 || sinMov()) return null;
  const W = arte.offsetWidth, H = arte.offsetHeight, [ox, oy] = getComputedStyle(arte).transformOrigin.split(" ").map(parseFloat);
  const dx = pivote[0] * W - (ox || 0), dy = pivote[1] * H - (oy || 0), T = cuadros[cuadros.length - 1][0];
  const kf = cuadros.map(([t, g]) => {
    const a = (g * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return { offset: Math.min(1, t / T), rotate: g.toFixed(2) + "deg", translate: `${(dx - (c * dx - s * dy)).toFixed(2)}px ${(dy - (s * dx + c * dy)).toFixed(2)}px` };
  });
  arte._mece?.cancel();
  arte._mece = arte.animate(kf, { duration: T * 1000, easing: "linear", composite: "add" });
  return arte._mece;
}
/** El vaivén de algo colgado del techo (un foco, una planta, un móvil) por un empujón de `fuerza` grados de amplitud
 *  (con signo: hacia dónde sale). */
export function mecerColgado(n, fuerza, r = null) {
  const arte = n?.querySelector?.(":scope > .ca-obj-arte") || n;
  if (!arte?.offsetHeight) return null;
  const L = Math.max(24, arte.offsetHeight * 0.62), w = Math.sqrt(G_PISO / L);
  const K = oscilacion({ w, z: 0.07, v0: fuerza * w });
  // (Fase 127) Su luz va con él: el resplandor se mece como el foco (L·sen θ a los lados y un poquito hacia arriba).
  if (r?.glow && !r.glow.hidden && K.length > 2 && !sinMov()) {
    const T = K[K.length - 1][0], l = arte.offsetHeight * 0.8;
    try { r.glow._mece?.cancel(); r.glow._mece = r.glow.animate(K.map(([t, g]) => { const a = (g * Math.PI) / 180; return { offset: Math.min(1, t / T), translate: `${(-Math.sin(a) * l).toFixed(1)}px ${(-(1 - Math.cos(a)) * l).toFixed(1)}px` }; }), { duration: T * 1000, easing: "linear" }); } catch (e) { /* nada */ }
  }
  return mecer(arte, K, [0.5, 0]);
}
export function deslizar({ x, y, vx, vy, radio = 16, mu = 0.45, e = 0.35, caja, obstaculos = [], otros = [], redondo = false }) {
  const dt = 1 / 240, cuadros = [{ t: 0, x, y, rot: 0 }], golpes = [], choques = [], tocados = new Set();
  let X = x, Y = y * K_HONDO, VX = vx, VY = vy * K_HONDO, t = 0, sig = 1 / 40, rot = 0;
  const x0 = caja.x0 + radio, x1 = caja.x1 - radio, y0 = caja.y0 * K_HONDO + radio * 0.5, y1 = caja.y1 * K_HONDO - radio * 0.5;
  for (let paso = 0; paso < 240 * 3; paso++) {
    const v = Math.hypot(VX, VY);
    if (v < 5) break;
    // Fricción: le quita μ·g·dt de rapidez (sin pasarse de cero ni cambiar de dirección).
    const baja = mu * G_PISO * dt, f = baja >= v ? 0 : (v - baja) / v;
    VX *= f; VY *= f;
    X += VX * dt; Y += VY * dt;
    if (redondo) rot += (Math.hypot(VX, VY) * dt / Math.max(6, radio)) * 57.3 * (VX >= 0 ? 1 : -1);
    // Las paredes del cuarto.
    if (X < x0) { X = x0; if (VX < 0) { golpes.push({ t, fuerza: -VX }); VX = -VX * e; VY *= 0.85; } }
    else if (X > x1) { X = x1; if (VX > 0) { golpes.push({ t, fuerza: VX }); VX = -VX * e; VY *= 0.85; } }
    if (Y < y0) { Y = y0; if (VY < 0) { golpes.push({ t, fuerza: -VY / K_HONDO }); VY = -VY * e; VX *= 0.85; } }
    else if (Y > y1) { Y = y1; if (VY > 0) { golpes.push({ t, fuerza: VY / K_HONDO }); VY = -VY * e; VX *= 0.85; } }
    // Los muebles (su huella en el piso): círculo contra rectángulo.
    for (const h of obstaculos) {
      const cx = Math.max(h.x0, Math.min(X, h.x1)), cy = Math.max(h.y0 * K_HONDO, Math.min(Y, h.y1 * K_HONDO)), dx = X - cx, dy = Y - cy, d = Math.hypot(dx, dy);
      if (d >= radio) continue;
      let nx, ny;
      if (d > 1e-6) { nx = dx / d; ny = dy / d; }
      else { // (el centro quedó adentro: sale por el lado más cercano)
        const izq = X - h.x0, der = h.x1 - X, arr = Y - h.y0 * K_HONDO, aba = h.y1 * K_HONDO - Y, m = Math.min(izq, der, arr, aba);
        [nx, ny] = m === izq ? [-1, 0] : m === der ? [1, 0] : m === arr ? [0, -1] : [0, 1];
      }
      X = cx + nx * radio; Y = cy + ny * radio;
      const vn = VX * nx + VY * ny;
      if (vn < 0) { golpes.push({ t, fuerza: -vn }); VX -= (1 + e) * vn * nx; VY -= (1 + e) * vn * ny; VX *= 0.9; VY *= 0.9; }
    }
    // Las otras cositas ligeras: le pasa su impulso (masas parecidas) y ésa sale también.
    for (const o of otros) {
      if (tocados.has(o.id)) continue;
      const dx = o.x - X, dy = o.y * K_HONDO - Y, d = Math.hypot(dx, dy), r2 = radio + o.radio;
      if (d >= r2 || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, vn = VX * nx + VY * ny;
      if (vn <= 0) continue;
      const j = (1 + e) * vn / 2;   // impulso por unidad de masa (las dos pesan parecido)
      VX -= j * nx; VY -= j * ny;
      choques.push({ id: o.id, t, vx: j * nx, vy: (j * ny) / K_HONDO });
      tocados.add(o.id);
      X -= nx * (r2 - d); Y -= ny * (r2 - d);
    }
    t += dt;
    if (t >= sig) { cuadros.push({ t, x: X, y: Y / K_HONDO, rot }); sig += 1 / 40; }
  }
  cuadros.push({ t, x: X, y: Y / K_HONDO, rot });
  return { cuadros, dur: t, x: X, y: Y / K_HONDO, golpes, choques };
}
/** El roce de cada cosa con el piso (μ): lo redondo rueda, lo blandito se frena, lo de vidrio resbala. */
export function friccionDe(d) {
  if (d.torno || /pelota|bola|balon|naranja|manzana|dona|rueda/.test(d.k)) return { mu: 0.1, e: 0.55, redondo: true };
  if (/cojin|almohada|peluche|osito|puff|pouf|cobija|toalla|ropa|cesta|canasta|tapete/.test(d.k)) return { mu: 0.85, e: 0.18 };
  if (d.fragil === "vidrio") return { mu: 0.3, e: 0.3 };
  if (d.pesado) return { mu: 0.7, e: 0.1 };
  return { mu: 0.45, e: 0.32 };
}

const e0Tirado = (r) => r.o.e?.pose === "suelo";

/** Gira un dibujo con esos cuadros SUMADOS a como ya está, alrededor de `eje`. (Fase 127: el eje va aparte y no se suma: al
 *  sumarse quedaba al doble de lejos, y lo que caía o rodaba se salía de su lugar a media vuelta.) */
export function girarCon(arte, K, ms, eje) {
  if (!arte) return;
  arte.animate([{ transformOrigin: eje }, { transformOrigin: eje }], { duration: ms });
  arte.animate(K, { duration: ms, easing: "linear", composite: "add" });
}
export class Fisica {
  constructor(j) { this.j = j; this.patadas = new Map(); this.avisos = new Set(); }
  apagar() { for (const t of this.patadas.values()) clearTimeout(t); this.patadas.clear(); }

  /** ¿Se rompe si cae de esta altura? (jugando, cualquier caidita; acomodando, sólo de alto) */
  seRompe(d, cayo, jugando = true) {
    if (!d.fragil || firme(d)) return false;
    const tope = d.fragil === "vidrio" ? (jugando ? 26 : 120) : (jugando ? 50 : 170);
    return cayo > tope;
  }
  /** Se hace pedacitos: los vidrios (y su charquito) se quedan en el piso hasta que los barran. */
  romper(r, gx = r.gx, y = r.o.y) {
    const j = this.j, d = r.d, c = r.o.c;
    if (!j.objs.has(r.o.id) || firme(d)) return;
    const yy = lim(y, FONDO + 6, frenteDe(c) - 6), xx = lim(gx, inicioDe(c) + 20, inicioDe(c) + cuarto(c).w - 20);
    this.pedazos(r);   // (Fase 90: su propio dibujo se parte y sale volando antes de quedar en vidrios)
    j.sync.op({ o: "quita", id: r.o.id });
    j._pintarCasa(j.sync.casa());
    j.suciedad?.dejar(c, d.fragil || "vidrio", xx, yy);
    if (d.derrame) j.suciedad?.dejar(c, "charco-" + d.derrame, xx + 12, yy + 6);
    j.sonar("vidrio");
    vibrar([16, 24, 12]);
    j.particulas("chispa", { gx: xx, y: yy - 8 }, 0, 0, 6);
    if (d.derrame) j.particulas("agua", { gx: xx, y: yy - 4 }, 0, 0, 4);
    j._mandarYo({ ev: { k: "rompe", x: Math.round(xx - inicioDe(c)), y: Math.round(yy) } });
    const yo = j.yo;
    if (enCuarto(yo.gx).c === c && !yo.mueble && Math.hypot(yo.gx - xx, (yo.y - yy) * 1.6) < 420) {
      j._mirar(yo, xx < yo.gx ? -1 : 1);
      j.gesto(yo, "sorpresa", false);
      j._globo(yo, elige(["¡Ay, se rompió!", "¡Upsi! Hay que barrer los vidrios", "¡Cuidado, hay vidrios!"]), 2400);
    }
  }

  /**
   * (Fase 90) Se parte: su MISMO dibujo se corta en pedacitos (como un vidrio que estalla desde donde pegó: abajo, en el
   * piso), que salen volando, caen con su peso, rebotan una vez y se apagan. Luego quedan los vidrios de siempre.
   */
  pedazos(r) {
    const n = r.n;
    if (sinMov() || !n?.isConnected || !n.parentNode) return;
    const W = r.d.w, H = r.d.h, N = Math.max(5, Math.min(9, Math.round((W + H) / 28)));
    const cx = 50 + azar(-12, 12), cy = 70 + azar(-8, 10);
    // Hasta dónde llega un rayo desde el golpe (en % de la caja) y las esquinas que caen entre dos rayos.
    const borde = (a) => { const dx = Math.cos(a), dy = Math.sin(a), tx = dx > 1e-6 ? (100 - cx) / dx : dx < -1e-6 ? -cx / dx : Infinity, ty = dy > 1e-6 ? (100 - cy) / dy : dy < -1e-6 ? -cy / dy : Infinity, t = Math.min(tx, ty); return [cx + dx * t, cy + dy * t]; };
    const esquinas = [[100, 100], [0, 100], [0, 0], [100, 0]].map(([x, y]) => ({ x, y, a: (Math.atan2(y - cy, x - cx) + Math.PI * 2) % (Math.PI * 2) }));
    const angs = Array.from({ length: N }, (_, i) => ((i + azar(-0.3, 0.3)) / N) * Math.PI * 2).sort((a, b) => a - b);
    const z = (parseInt(n.style.zIndex, 10) || 0) + 1;
    for (let i = 0; i < N; i++) {
      const a0 = angs[i], a1 = i + 1 < N ? angs[i + 1] : angs[0] + Math.PI * 2;
      const pts = [[cx, cy], borde(a0)];
      for (const e of esquinas) for (const aa of [e.a, e.a + Math.PI * 2]) if (aa > a0 && aa < a1) pts.push([e.x, e.y]);
      pts.push(borde(a1));
      const p = n.cloneNode(true);
      p.querySelectorAll("iframe").forEach((f) => f.remove());
      p.classList.remove("codigo-vivo", "sel", "toque", "aparece", "se-mueve");
      p.classList.add("ca-pedazo");
      p.removeAttribute("data-id"); p.removeAttribute("role"); p.removeAttribute("aria-label"); p.setAttribute("aria-hidden", "true");
      p.style.zIndex = z;
      p.style.clipPath = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
      n.parentNode.insertBefore(p, n.nextSibling);
      // Sale hacia su lado (y un poquito para arriba), cae al piso con su peso, rebota y se apaga.
      const mid = (a0 + a1) / 2, vx = Math.cos(mid) * azar(26, 70) * (W > 120 ? 1.4 : 1), sube = -azar(26, 64) - Math.max(0, -Math.sin(mid)) * 30;
      const px = pts.reduce((s2, q) => s2 + q[0], 0) / pts.length, py = pts.reduce((s2, q) => s2 + q[1], 0) / pts.length;
      const yPiso = ((100 - py) / 100) * H * 0.9 + azar(-3, 6), giro = azar(-260, 260);
      p.style.transformOrigin = `${px.toFixed(1)}% ${py.toFixed(1)}%`;
      const g = (yPiso - sube * 0.55) / (0.55 * 0.55), K = [];
      for (const u of [0, 0.12, 0.25, 0.4, 0.55, 0.66, 0.76, 0.86, 1]) {
        const ut = Math.min(u, 0.55), yb = u <= 0.55 ? sube * ut + g * ut * ut : yPiso - (u < 0.76 ? Math.sin(((u - 0.55) / 0.21) * Math.PI) * Math.min(14, H * 0.08) : 0);
        K.push({ translate: `${(vx * Math.min(u, 0.8) * 1.25).toFixed(1)}px ${yb.toFixed(1)}px`, rotate: `${(giro * Math.min(u, 0.8)).toFixed(0)}deg`, opacity: u < 0.74 ? 1 : Math.max(0, 1 - (u - 0.74) / 0.26), offset: u });
      }
      try { const an = p.animate(K, { duration: azar(820, 1050), easing: "linear", fill: "forwards" }); an.onfinish = () => p.remove(); } catch (e) { /* nada */ }
      setTimeout(() => p.remove(), 1400);
    }
    // El golpe se ve: un destellito blanco donde pegó.
    this.j.particulas("chispa", { gx: r.gx, y: r.o.y - 6 }, 0, 0, 3);
  }

  /** (Al caminar) Lo chiquito del piso por donde va a pasar tu monito: se patea cuando llega a él. */
  tramo(m, x0, y0, x1, y1, s, corre) {
    const j = this.j;
    if (m !== j.yo || j.editando || s <= 0.15) return;
    const c = enCuarto(x0).c, dx = x1 - x0, dy = (y1 - y0) * 1.6, L = Math.hypot(dx, dy);
    if (L < 10) return;
    for (const r of j.objs.values()) {
      if (r.o.c !== c || !ligero(r.d) || r.o.id === j.arrastrandoId || j._esEncima(r)) continue;
      const px = r.gx - x0, py = (r.o.y - y0) * 1.6, u = (px * dx + py * dy) / (L * L);
      if (u <= 0.04 || u > 1.04) continue;
      if (Math.abs(px * dy - py * dx) / L > Math.max(14, r.d.w * 0.42)) continue;
      clearTimeout(this.patadas.get(r.o.id));
      this.patadas.set(r.o.id, setTimeout(() => { this.patadas.delete(r.o.id); this.patear(r.o.id, dx / L, dy / L / 1.6, corre); }, Math.max(0, u * s * 1000 - 50)));
    }
  }
  /**
   * (Fase 123) Lo patea (o le pegan): sale con la rapidez del golpe (`v0`, o la del paso de tu monito) y se desliza de
   * verdad (deslizar): frena con su roce, rebota en paredes y muebles, empuja a lo ligero de junto (que sale con su
   * parte del impulso) y se anima con esos mismos cuadros. Donde se queda es lo que se guarda (tu amorcito lo ve igual).
   */
  patear(id, ux, uy, corre, v0 = null) {
    const j = this.j, r = j.objs.get(id);
    if (!r || !j.vivo || j.editando) return;
    // (Fase 127) Lo redondo (una pelota, una manzana) sale volando bajito, bota y rueda; choca con todo (vuelo.js).
    if (!e0Tirado(r) && friccionDe(r.d).redondo && !sinMov()) {
      const v = v0 ?? (corre ? 560 : 330), L = Math.hypot(ux, uy * K_HONDO) || 1, bota = /pelota|balon/.test(r.d.k) ? 0.62 : 0.3;
      j.sonar("tok", { volumen: 0.5 });
      this.volarObj(r, { x: r.gx, y: r.o.y, vx: (ux / L) * v, vy: (uy / L) * v, vz: v > 160 ? v * bota : 0, quien: v0 == null ? j.yo : null });
      return;
    }
    if (corre && r.d.fragil && v0 == null) { this.romper(r, r.gx + ux * 22, r.o.y + uy * 22); return; }
    const c = r.o.c, x0 = inicioDe(c), cu = cuarto(c), F = friccionDe(r.d), rapidez = v0 ?? (corre ? 430 : 250);
    const L = Math.hypot(ux, uy * K_HONDO) || 1, vx = (ux / L) * rapidez, vy = ((uy * K_HONDO) / L) * rapidez / K_HONDO;
    const caja = { x0: x0 + 6, x1: x0 + cu.w - 6, y0: FONDO + 6, y1: frenteDe(c) - 22 };
    const obstaculos = cu.mapa ? [] : j._huellasOtros(r);
    const otros = [...j.objs.values()].filter((q) => q !== r && q.o.c === c && ligero(q.d) && q.o.id !== j.arrastrandoId && !j._esEncima(q)).map((q) => ({ id: q.o.id, x: q.gx, y: q.o.y, radio: Math.max(8, q.d.w * 0.36) }));
    const sim = deslizar({ x: r.gx, y: r.o.y, vx, vy, radio: Math.max(8, r.d.w * 0.36), mu: F.mu, e: F.e, caja, obstaculos, otros, redondo: F.redondo });
    let gx = sim.x, y = sim.y;
    if (cu.mapa) [gx, y] = j.nav.libre(c, gx, y);
    const e = { ...(r.o.e || {}) };
    // Trotando, lo alto (un jarrón, una lámpara) se cae de lado.
    if (corre && r.d.h > r.d.w * 1.25 && !e.pose) { e.pose = "suelo"; e.ang = ux >= 0 ? 90 : -90; }
    const desde = j._vista(r.gx, r.o.y);
    j.sync.op({ o: "pon", obj: { ...copia(r.o), x: Math.round(gx - x0), y: Math.round(y), e } });
    j._pintarCasa(j.sync.casa());
    const rn = j.objs.get(id);
    if (rn && !sinMov() && sim.dur > 0.05) {
      this._quieto(rn);
      // Los cuadros de la simulación, como desplazamientos desde donde se quedó (en la perspectiva de la casita).
      const fin = j._vista(gx, y), T = sim.dur;
      const K = sim.cuadros.map((q) => { const v = j._vista(q.x, q.y); return { offset: Math.min(1, q.t / T), translate: `${(v.x - fin.x).toFixed(1)}px ${(v.y - fin.y).toFixed(1)}px` }; });
      K[K.length - 1].offset = 1; K[K.length - 1].translate = "0px 0px";
      try {
        rn.n.animate(K, { duration: T * 1000, easing: "linear" });
        if (F.redondo) girarCon(rn.n.querySelector(":scope > .ca-obj-arte"), sim.cuadros.map((q) => ({ offset: Math.min(1, q.t / T), rotate: `${(q.rot - sim.cuadros[sim.cuadros.length - 1].rot).toFixed(1)}deg` })), T * 1000, "50% 50%");
      } catch (er) { /* sin animación: ya quedó en su lugar */ }
      void desde;
    }
    if (rn && e.pose === "suelo") j._volcar(rn);
    j.sonar("tok", { volumen: 0.6 });
    j.particulas("polvo", { gx: r.gx, y: r.o.y }, 0, 0, 2);
    // Cada choque suena (más quedito si fue suave).
    for (const g of sim.golpes.slice(0, 3)) if (g.fuerza > 60) setTimeout(() => j.vivo && j.sonar("tok", { volumen: Math.min(0.5, g.fuerza / 900) }), g.t * 1000);
    // Lo que le pegó sale con su parte del impulso (si fue suficiente para moverlo).
    for (const ch of sim.choques) {
      const v = Math.hypot(ch.vx, ch.vy * K_HONDO);
      if (v > 40) setTimeout(() => this.patear(ch.id, ch.vx / v, ch.vy / v, false, v), ch.t * 1000);
    }
  }

  /** (Fase 127) Tu monito va por la pelota y la patea: se acomoda atrás de ella (del lado de donde le quede más cancha
   *  enfrente), y sale en el cuadro justo en que su pie le pega. Si la pelota se mueve antes, la sigue. */
  async patearla(id) {
    const j = this.j, m = j.yo, r = j.objs.get(id); if (!r || m.n.classList.contains("cargado")) return;
    const c = r.o.c, x0 = inicioDe(c), cw = cuarto(c).w, juntos = j.suyo && !j.solo && !j.suyo.n.hidden && enCuarto(j.suyo.gx).c === c && !j.suyo.mueble ? j.suyo : null;
    // Hacia tu amorcito si anda por ahí; si no, hacia el lado con más cancha.
    const lado = juntos && Math.abs(juntos.gx - r.gx) > 70 ? Math.sign(juntos.gx - r.gx) : r.gx - x0 > cw / 2 ? -1 : 1;
    const orden = ++m.orden, ax = lim(r.gx - lado * 30, x0 + 24, x0 + cw - 24), ay = lim(r.o.y - 1, FONDO + 8, frenteDe(c) - 6);
    if (m.mueble) j._pose(m, "");
    if (Math.hypot(m.gx - ax, (m.y - ay) * 1.6) > 10) await new Promise((ok) => { j._caminar(m, ax, ay, ok); setTimeout(ok, 6000); });
    if (!j.vivo || m.orden !== orden) return;
    const q = j.objs.get(id); if (!q || q.o.c !== c) return;
    if (Math.hypot(q.gx - m.gx, (q.o.y - m.y) * 1.6) > 64) { if ((this._persigue = (this._persigue || 0) + 1) < 3) return this.patearla(id); this._persigue = 0; return; }
    this._persigue = 0; j._mirar(m, q.gx >= m.gx ? 1 : -1); m.n.classList.add("lado");
    const pega = () => {
      if (!pega.ya && j.vivo) { pega.ya = true; const p = j.objs.get(id); if (!p) return;
        const hy = juntos ? lim((juntos.y - p.o.y) / Math.max(80, Math.abs(juntos.gx - p.gx)), -0.5, 0.5) : azar(-0.12, 0.12), v = azar(520, 720);
        this.volarObj(p, { x: p.gx, y: p.o.y, vx: (p.gx >= m.gx ? 1 : -1) * v, vy: hy * v, vz: azar(260, 470), quien: m }); j.sonar("pum", { volumen: 0.25 }); }
    };
    m._pega = pega; j.gesto(m, "patea"); setTimeout(() => { m._pega = null; pega(); }, 420);
  }

  /* ═══ (Fase 127) El vuelo en 3D (vuelo.js) ═══ */
  /** Los muebles del cuarto como cajas: su huella en el piso, qué tan altos son y si encima se puede quedar algo. */
  _cajas(c, menos) {
    const j = this.j, L = [];
    for (const q of j.objs.values()) {
      if (q === menos || q.o.c !== c || q.d.capa !== "piso" || q.d.mascota || q.d.portatil || q.o.id === j.arrastrandoId) continue;
      const h = j.nav.huella(q); if (!h) continue;
      const t = q.d.topes ? Math.min(...q.d.topes) : q.d.tope, girado = !!j._giro(q.d, q.o);
      L.push({ id: q.o.id, x0: h.x0, x1: h.x1, y0: h.y0, y1: h.y1, alto: Math.max(20, t != null ? q.d.h - t : q.d.h * (/sofa|sillon|cama|puff|futon|camastro|banca/.test(q.d.k) ? 0.55 : 0.94)), apoya: t != null && !girado, zi: (parseInt(q.n.style.zIndex, 10) || q.o.y) + 1 });
    }
    return L;
  }
  /** Lo aventaste con el dedo: `v` = [a lo ancho, hacia abajo] en px por segundo. Regresa false si fue muy despacito. */
  aventar(r, v) {
    const j = this.j, d = r.d, c = r.o.c, rapidez = Math.hypot(v[0], v[1]);
    if (rapidez < 170 || !r.v || d.capa !== "piso" || d.larga || d.tira || sinMov()) return false;
    // De dónde sale: a la hondura donde estaba parado; lo que subiste el dedo es altura.
    const y0 = lim(Math.max(r.o.y, r.v.y > r.o.y ? r.v.y : 0), FONDO + 10, frenteDe(c) - 8), P = j._vista(r.gx, y0), s = P.s, z = Math.max(0, (y0 - r.v.y) / s);
    this.volarObj(r, { x: j.desdeVista(r.v.x, y0), y: y0, z, vx: lim(v[0] * 0.9, -1300, 1300), vy: lim(v[1] * 0.22, -260, 260), vz: lim(-v[1] * 0.8, -700, 1050), dedo: true });
    return true;
  }
  /** Lo echa a volar desde (x, y, z) con esa velocidad, lo guarda donde se queda y lo anima con sus golpes. */
  volarObj(r, { x, y, z = 0, vx = 0, vy = 0, vz = 0, dedo = false, quien = null, ver = false }) {
    const j = this.j, d = r.d, id = r.o.id, c = r.o.c, X0 = inicioDe(c), cu = cuarto(c), F = friccionDe(d), pelota = /pelota|balon/.test(d.k);
    const blandito = F.mu > 0.8, material = pelota ? "pelota" : blandito ? "blando" : d.fragil === "vidrio" ? "vidrio" : d.pesado ? "pesado" : "normal";
    const muebles = cu.mapa ? [...this._cajas(c, r).filter((q) => Math.abs(q.x0 - x) < 1100), ...(j.patio?.cajas(x) || [])] : this._cajas(c, r), radio = Math.max(8, Math.min(30, d.w * 0.36));
    const otros = [...j.objs.values()].filter((q) => q !== r && q.o.c === c && ligero(q.d) && q.o.id !== j.arrastrandoId && !j._esEncima(q)).map((q) => ({ id: q.o.id, x: q.gx, y: q.o.y, radio: Math.max(8, q.d.w * 0.36) }));
    const gente = [j.yo, j.suyo].filter((m) => m && !m.n.hidden && !m.mueble && enCuarto(m.gx).c === c).map((m) => ({ id: m === j.yo ? "yo" : "suyo", x: m.gx, y: m.y, alto: 128 * (m.alto || 1), desde: m === quien ? 0.6 : dedo ? 0.1 : 0 }));
    const sim = volar({ x, y, z, vx, vy, vz, radio, alto: d.h, mu: F.mu, e: F.e, redondo: !!F.redondo, material, muebles, otros, gente, terreno: cu.mapa ? (X, Y) => j.patio?.blando(X, Y) ?? 1 : null, sube: d.h <= 120 && d.tope == null && !d.topes && !d.superficie,
      caja: { x0: X0 + 6, x1: X0 + cu.w - 6, y0: FONDO + 4, y1: frenteDe(c) - 26 }, techo: cu.afuera ? 1e9 : 470, rompe: d.fragil && !firme(d) ? (d.fragil === "vidrio" ? 390 : 620) : 0 });
    // (Lo aventó tu amorcito: aquí sólo se ve; dónde quedó ya llegó guardado.)
    if (ver) { if (!sinMov()) { this._quieto(r); this._animaVuelo(r, sim, !!F.redondo); } this._suenaVuelo(r, { ...sim, choques: [] }, material, c, true); if (F.redondo) j.gatitos?.tras(r, sim, false); return; }
    // Donde quedó: en el piso, o en la tapa de un mueble (a la hondura donde paró).
    let gx = sim.x, yy = sim.y;
    const M = sim.sobre && j.objs.get(sim.sobre.id);
    if (M) { const a = j._apoyo(gx, M.o.y - M.d.h + (M.d.topes ? Math.min(...M.d.topes) : M.d.tope), id); if (a && a.r === M) { const u = lim((sim.y - sim.sobre.y0) / Math.max(1, sim.sobre.y1 - sim.sobre.y0), 0, 1); yy = a.yb + (a.y - a.yb) * u; } }
    else if (cu.mapa) [gx, yy] = j.nav.libre(c, gx, yy);
    const e = { ...(r.o.e || {}) }; if (e.pose && !d.larga) { delete e.pose; delete e.ang; }
    j.sync.op({ o: "pon", obj: { ...copia(r.o), x: Math.round(gx - X0), y: Math.round(yy), e } });
    j._pintarCasa(j.sync.casa());
    const rn = j.objs.get(id); if (!rn) return;
    this._quieto(rn);
    if (!quien || quien === j.yo) j._mandarYo({ ev: { k: "vuela", t: [vx + 2000, vy + 2000, vz + 2000, z].map((n) => Math.max(0, Math.round(n)).toString(36).padStart(3, "0")).join("") + id.slice(0, 12) } });
    if (!sinMov()) this._animaVuelo(rn, sim, !!F.redondo);
    this._suenaVuelo(rn, sim, material, c);
    if (F.redondo && !sim.roto && ligero(d)) j.gatitos?.tras(rn, sim, true);
    if (sim.roto) setTimeout(() => { if (j.vivo && j.objs.has(id)) { rn.n.getAnimations?.().forEach((a) => a.cancel()); this.romper(rn, sim.roto.x, sim.roto.y); } }, sim.roto.t * 1000);
  }
  /** Tu amorcito aventó o pateó algo: se simula aquí con lo mismo (sale de donde estaba) y se ve volar igual. */
  vueloDe(t) {
    const j = this.j, n = [0, 3, 6, 9].map((i) => parseInt(String(t).slice(i, i + 3), 36)), id = String(t).slice(12); if (!id || n.some((q) => !Number.isFinite(q))) return;
    let k = 0;
    const va = () => {   // (el aviso y dónde quedó pueden llegar en cualquier orden)
      if (!j.vivo) return; const r = [...j.objs.values()].find((q) => q.o.id.startsWith(id)), a = r?._antes;
      if (!r || r.o.c !== j.vistaCuarto) return; if (!a || performance.now() - a.t > 2500) { if (k++ < 12) setTimeout(va, 90); return; }
      r._antes = null; this.volarObj(r, { x: a.gx, y: lim(a.y, FONDO + 6, frenteDe(r.o.c) - 8), z: n[3], vx: lim(n[0] - 2000, -1400, 1400), vy: lim(n[1] - 2000, -500, 500), vz: lim(n[2] - 2000, -800, 1100), quien: j.suyo, ver: true });
    };
    va();
  }
  /** Sin el resbaloncito de siempre al cambiar de lugar (su movimiento ya va en la simulación). */
  _quieto(r) { for (const n of [r.n, r.fr]) { if (!n) continue; clearTimeout(r.tm); n.classList.remove("se-mueve"); n.getAnimations?.().forEach((a) => { if (a.transitionProperty) a.finish(); }); } }
  /** Los cuadros del vuelo como keyframes: el objeto (con su sombra) va por el piso y su dibujo sube, gira y se aplasta. */
  _animaVuelo(r, sim, redondo) {
    const j = this.j, V = r.v, T = sim.dur, sf = V.s || 1, C = sim.cuadros, fin = C[C.length - 1], piso = [], aire = [];
    // La pelota rueda como esfera (rodar.js); lo demás redondo gira su dibujo.
    const arte = r.n.querySelector(":scope > .ca-obj-arte"), bola = /pelota|balon/.test(r.d.k) ? esfera(r, !!j.vista3d?.abierta) : null;
    const de = (q) => { const f = lim(q.y, PISO, H), p = j._vista(q.x, q.y, f); return [p.x, p.y - q.suelo * p.s, p.s]; }, [ex, ey] = (([a, b]) => [V.x - a, V.y - b])(de(fin));
    for (const q of C) {
      const u = q === fin ? 1 : Math.min(0.9999, q.t / T), [px, py, ps] = de(q), k = u * u, sx = 1 + (1 - q.sy) * 0.6;
      piso.push({ offset: u, transformOrigin: "50% 100%", zIndex: Math.round(q === fin ? parseInt(r.n.style.zIndex, 10) || q.zi : q.zi), translate: `${(px + ex * k - V.x).toFixed(1)}px ${(py + ey * k - V.y).toFixed(1)}px`, scale: `${(ps * sx).toFixed(3)} ${(ps * q.sy).toFixed(3)}` });
      aire.push({ offset: u, translate: `0px ${(-(q.z - q.suelo)).toFixed(1)}px`, rotate: `${(bola ? 0 : redondo ? q.rot - fin.rot : q.rot).toFixed(1)}deg` });
    }
    void sf;
    try {
      const a = r.n.animate(piso, { duration: T * 1000, easing: "linear" });
      girarCon(arte, aire, T * 1000, redondo ? "50% 50%" : "50% 100%");
      // (El 3D y quien quiera saber dónde va ahorita lo leen de aquí.)
      const S = (r._vuelo = { sim, t0: performance.now(), a }); this.volando = (this.volando || 0) + 1; r.n.classList.add("vuela");
      r.n.querySelectorAll(".ca-bola").forEach((n) => n.remove()); r._bola = bola;
      if (bola) {
        const Q = giros(sim, r.d.w / 2); let ant = -1; bola.pinta(Q[0]); arte.append(bola.cv); r.n.classList.add("rueda-bola");
        const rueda = () => {
          if (r._vuelo !== S) { bola.cv.remove(); return; }
          const i = Math.min(C.length - 1, Math.max(0, C.findIndex((q) => q.t > (performance.now() - S.t0) / 1000) - 1)); if (i !== ant) { ant = i; bola.pinta(Q[i]); }
          requestAnimationFrame(rueda);
        };
        requestAnimationFrame(rueda);
      }
      setTimeout(() => { this.volando--; if (r._vuelo === S) { r._vuelo = null; r._bola = null; r.n.classList.remove("vuela", "rueda-bola"); bola?.cv.remove(); } if (j.vista3d) j.vista3d.sucio = true; }, T * 1000 + 30);
    } catch (e) { /* sin animación: ya quedó en su lugar */ }
  }
  /** Por dónde va ahorita algo que vuela ({x, y, z, rot}), o null. */
  donde(r) { const S = r._vuelo; return S ? en(S.sim, (performance.now() - S.t0) / 1000) : null; }
  /** Cada golpe del vuelo suena, levanta polvo y mueve lo que tocó: el mueble, los cuadros, el vidrio, los focos, un monito. */
  _suenaVuelo(r, sim, material, c, ver = false) {
    const j = this.j, luego = (t, f) => setTimeout(() => j.vivo && f(), t * 1000), ya = new Set();
    const son = { pelota: "boing", blando: "boing", vidrio: "campanita", pesado: "pum", normal: "tok" }[material];
    let n = 0;
    for (const g of sim.golpes) {
      const f = Math.min(1, g.fuerza / 900); if (f < 0.09 || n++ > 12) continue;
      luego(g.t, () => {
        j.sonar(material === "pelota" && f < 0.5 ? "tok" : son, { volumen: Math.max(0.1, 0.5 * f) });
        if (g.en.startsWith?.("esc:")) j.patio?.golpe(g.en.slice(4), f, g.z);
        else if (g.en === "piso") { if (cuarto(c).mapa && j.patio?.cae(g.x, g.y, f, r.d.w * 0.6)) return; if (f > 0.25) j.particulas("polvo", { gx: g.x, y: g.y }, 0, 0, f > 0.6 ? 3 : 1); }
        else if (g.en === "atras") this._golpePared(g, c, f, ver);
        else if (g.en !== "izq" && g.en !== "der" && g.en !== "frente" && g.en !== "techo") {
          const q = j.objs.get(g.en); if (!q) return;
          if (f > 0.12) j.reacciones?.responde(q, Math.min(1, 0.4 + f));
          // Lo que está encima de ese mueble se tambalea (y si le diste fuerte, se cae).
          for (const w of [...j.objs.values()]) if (w !== r && w.d.capa === "piso" && j._esEncima(w) && j._encima(w.gx, w.o.y, w.o.id)?.r === q) { this._tiembla(w, (w.gx >= g.x ? 1 : -1) * 5 * f); if (!ver && f > 0.55 && Math.random() < 0.4) this._tirarDe(w.o.id, q); }
        }
      });
    }
    const piso1 = sim.golpes.find((g) => g.en === "piso"); if (piso1 && piso1.fuerza > 300 && !ver) luego(piso1.t, () => this.aterrizo({ o: { ...r.o, y: piso1.y }, gx: piso1.x, d: r.d }));
    for (const ch of sim.choques) { const v = Math.hypot(ch.vx, ch.vy * K_HONDO); if (v > 40) luego(ch.t, () => this.patear(ch.id, ch.vx / v, ch.vy / v, false, v)); }
    for (const q of sim.toques) luego(q.t, () => this._leDio(q.id === "yo" ? j.yo : j.suyo, q, r));
    // Los focos y lo que cuelga: si pasa rozándolos, se mecen.
    for (const L of j.objs.values()) {
      if (L.o.c !== c || !L.d.techo || !L.v) continue;
      const q = sim.cuadros.find((k) => { const p = j._vista(k.x, k.y), py = p.y - k.z * p.s - r.d.h * 0.5 * p.s; return Math.abs(p.x - L.v.x) < (L.d.w * 0.4 + r.d.w * 0.4) && py > L.v.y - L.d.h * 0.5 && py < L.v.y + 6; });
      if (q && !ya.has(L)) { ya.add(L); luego(q.t, () => { mecerColgado(L.n, (sim.cuadros[Math.min(sim.cuadros.length - 1, sim.cuadros.indexOf(q) + 2)].x >= q.x ? 1 : -1) * 9, L); j.sonar("campanita", { volumen: 0.2 }); }); }
    }
  }
  /** Pegó en la pared de atrás a cierta altura: si ahí hay un cuadro, se chuequea; si es la ventana, su vidrio suena. */
  _golpePared(g, c, f, ver = false) {
    const j = this.j, p = j._vista(g.x, g.y), py = p.y - g.z * p.s;
    for (const q of j.objs.values()) {
      if (q.o.c !== c || q.d.capa !== "pared" || q.d.techo || q.o.e?.tirado || !q.v) continue;
      const s = q.v.s || 1; if (Math.abs(p.x - q.v.x) > (q.d.w * s) / 2 + 8 || py > q.v.y + 8 || py < q.v.y - q.d.h * s - 8) continue;
      if (firme(q.d)) { this.vibra(q, 0.35 + 0.65 * f); return; }
      const ch = +q.o.e?.chueco || 0, lado = p.x >= q.v.x ? 1 : -1, nuevo = lim(Math.round(ch + lado * (2 + 7 * f)), -14, 14);
      if (ver) { this._tiembla(q, lado * 4 * f); return; }
      this._columpioPared(q, ch, nuevo, lado * 6 * f); j.estado(q.o, { chueco: nuevo }); return;
    }
    if (f > 0.3) j.particulas("polvo", { gx: g.x, y: g.y - g.z }, 0, 0, 2);
  }
  /** Le pegó a un monito: en la cabeza se soba, en las piernas brinca; y voltea a ver de dónde vino. */
  _leDio(m, q, r) {
    const j = this.j; if (!m || !j.vivo) return;
    const fuerte = q.fuerza > 420, donde = q.z > 84 ? "cabeza" : "cuerpo";
    j.animador?.mirar(m, r.gx, 1500); j.reacciones?.pega?.(m, donde, fuerte);
    j.sonar(fuerte ? "auch" : "pop", { volumen: 0.5 }); if (m === j.yo) vibrar(fuerte ? 22 : 10);
    if (!m.n.classList.contains("camina")) j.gesto(m, donde === "cabeza" ? "rasca" : "sorpresa", false);
    if (fuerte || Math.random() < 0.4) j._globo(m, elige(donde === "cabeza" ? ["¡Mi cabeza!", "¡Oye!", "Auch…"] : ["¡Ey!", "¡Uy!", "¡Cuidado!"]), 1500);
  }
  /** (Fase 71) Lo que aventaste cae: lo chiquito de junto sale rodando un poquito para afuera (como en la vida real). */
  aterrizo(r) {
    const j = this.j;
    for (const q of [...j.objs.values()]) {
      if (q === r || q.o.c !== r.o.c || !ligero(q.d) || q.o.id === j.arrastrandoId) continue;
      const dx = q.gx - r.gx, dy = q.o.y - r.o.y, d = Math.hypot(dx, dy * 1.6);
      // (Fase 123: con un empujón que depende de qué tan cerca cayó, no siempre el mismo.)
      if (d > 2 && d < 54) setTimeout(() => this.patear(q.o.id, dx / d, dy / d, false, 120 + (54 - d) * 5), 90);
    }
  }
  /** Al llegar: si corría hacia la pared, ¡pum!; si hay vidrios cerquita, te avisa. */
  llegar(m, embiste) {
    const j = this.j, c = enCuarto(m.gx).c;
    if (embiste && !cuarto(c).afuera && !m.mueble) return this.chocar(m);
    if (m !== j.yo) return;
    const v = j.suciedad?.vidriosCerca(c, m.gx, m.y, 46);
    if (v && !this.avisos.has(v.id)) {
      this.avisos.add(v.id);
      j.gesto(m, "sorpresa", false);
      j.sonar("auch", { volumen: 0.7 });
      j._globo(m, "¡Auch! Hay vidrios: tráete la escoba", 2600);
    }
  }
  /** ¡Pum! contra la pared. */
  chocar(m) {
    const j = this.j, c = enCuarto(m.gx).c;
    j.sonar("pum");
    if (m === j.yo) vibrar(34);
    // (Fase 127) ¿Fue contra el vidrio de la ventana? (yendo para la pared de atrás, enfrente de ella)
    const rumbo = m._px?.dir || "N", vidrio = /N/.test(rumbo) ? [...j.objs.values()].find((r) => r.o.c === c && r.d.capa === "pared" && firme(r.d) && Math.abs(r.gx - m.gx) < r.d.w * 0.46 && r.o.y > 300) : null;
    m._rumbo = rumbo; m._vidrio = !!vidrio; m._golpes = (m._golpes | 0) + 1;
    m.n.classList.remove("choca"); void m.n.offsetWidth; m.n.classList.add("choca");
    clearTimeout(m._tChoca);
    m._tChoca = setTimeout(() => { m.n.classList.remove("choca"); m._rumbo = null; }, !m.n.classList.contains("px") || sinMov() ? 950 : vidrio ? 2300 : 3500);
    j.particulas("chispa", { gx: m.gx, y: m.y - 120 }, 0, 0, 4);
    if (!sinMov()) j.mundo.animate([{ translate: "0 0" }, { translate: "4px 0" }, { translate: "-4px 1px" }, { translate: "2px 0" }, { translate: "0 0" }], { duration: 300, easing: "ease-out", composite: "add" });
    if (m !== j.yo) return;
    j._globo(m, elige(vidrio ? ["¡Ay! No vi el vidrio", "Qué limpia está la ventana…", "¡Auch, mi nariz!"] : ["¡Auch!", "¡Ay, la pared!", "Uy, qué golpazo"]), 1800);
    j._mandarYo({ ev: { k: "choca", t: "pared" } });   // (Fase 128: con su seña, para que no se confunda con «chócalas»)
    const bx = m.gx;
    for (const r of [...j.objs.values()]) {
      if (r.o.c !== c || r.d.mascota || r.o.id === j.arrastrandoId) continue;
      const dx = Math.abs(r.gx - bx), e = r.o.e || {};
      // (Fase 71) Los focos del techo se mecen colgados de su cable (no se chuequean ni se caen).
      // (Fase 123) …con su péndulo de verdad: más fuerte mientras más cerca del golpe y alejándose de él.
      const lado = r.gx >= bx ? 1 : -1;
      if (r.d.techo) { if (dx < 420) mecerColgado(r.n, lado * 8 * Math.exp(-dx / 260), r); continue; }
      // (Fase 127) La ventana es de la casa: aguanta. Sólo vibra su vidrio (más fuerte mientras más cerca le pegaste).
      if (firme(r.d)) { if (dx < 320) this.vibra(r, Math.exp(-dx / 170)); continue; }
      // Lo colgado se chuequea; si ya estaba muy chueco, se cae.
      if (r.d.capa === "pared" && !e.tirado && dx < 220) {
        const ch = +e.chueco || 0, nuevo = lim(Math.round(ch + (Math.random() < 0.5 ? -1 : 1) * azar(3, 8)), -14, 14);
        if (Math.abs(ch) >= 7 && Math.random() < 0.65) { this._tiembla(r, lado * 5 * Math.exp(-dx / 220)); this._descolgar(r); }
        else { this._columpioPared(r, ch, nuevo, lado * 5 * Math.exp(-dx / 220)); j.estado(r.o, { chueco: nuevo }); }
        continue;
      }
      // Lo que está encima de un mueble pegado a la pared se tambalea y a veces se cae.
      const sop = r.d.capa === "piso" && j._esEncima(r) ? j._encima(r.gx, r.o.y, r.o.id)?.r : null;
      if (sop && dx < 240 && sop.o.y < FONDO + 110) {
        this._tiembla(r, lado * 4 * Math.exp(-dx / 240));
        if (Math.random() < 0.42) setTimeout(() => this._tirarDe(r.o.id, sop), azar(120, 520));
        continue;
      }
      // Lo que se vuelca (sillas, lámparas, el perchero) se va de lado.
      if (r.d.volcable && !e.pose && dx < 160 && r.o.y < FONDO + 90 && Math.random() < 0.6) setTimeout(() => this._tumbar(r.o.id, r.gx >= bx ? 1 : -1), azar(80, 300));
    }
  }
  /**
   * (Fase 127) El vidrio de una ventana vibra: un temblor cortito y rapidísimo que se apaga solo (una onda amortiguada, no
   * cuadros fijos), un destello que lo cruza y su «tin». No cambia nada de cómo está: ni se guarda ni se manda.
   */
  vibra(r, f = 1) {
    const j = this.j, arte = r.n.querySelector(":scope > .ca-obj-arte");
    if (!arte || r.o.c !== j.vistaCuarto) return;
    j.sonar("campanita", { volumen: Math.min(0.5, 0.12 + 0.34 * f) });
    j.reacciones?.brillito(r);
    if (sinMov()) return;
    const A = 2.6 * f, K = [], N = 22;
    for (let i = 0; i <= N; i++) { const u = i / N, a = A * Math.exp(-4.2 * u) * Math.sin(u * Math.PI * 13); K.push({ offset: u, translate: `${a.toFixed(2)}px ${(a * 0.35).toFixed(2)}px` }); }
    for (const n of [arte, r.fr?.querySelector(":scope > .ca-obj-arte")]) try { n?.animate(K, { duration: 520, composite: "add" }); } catch (e) { /* nada */ }
    if (f > 0.45) j.particulas("polvo", { gx: r.gx, y: r.o.y - r.d.h * 0.96 }, 0, 0, 3);   // (el polvito que se sacude del marco)
  }
  /** (Fase 123) Se tambalea sobre su base (un resorte de giro duro y con mucho roce), `fuerza` grados hacia un lado. */
  _tiembla(r, fuerza = 4) {
    const arte = r.n.querySelector(":scope > .ca-obj-arte");
    if (!arte) return;
    const w = Math.sqrt((G_PISO * 3) / Math.max(30, arte.offsetHeight || 60));
    mecer(arte, oscilacion({ w, z: 0.3, v0: fuerza * w, pendulo: false, max: 2 }), [0.5, 1]);
  }
  /** (Fase 123) Lo colgado en la pared se mece en su clavo (péndulo físico con el roce de la pared) y se queda en su
   *  nueva inclinación: el vaivén sale de donde estaba (sin brincar) y se calma en la nueva. */
  _columpioPared(r, antes, nuevo, fuerza) {
    const arte = r.n.querySelector(":scope > .ca-obj-arte");
    if (!arte || sinMov()) return;
    const w = Math.sqrt((1.6 * G_PISO) / Math.max(24, arte.offsetHeight || 60));
    arte.style.transition = "none";   // (la transición de su inclinación la hace el péndulo)
    const a = mecer(arte, oscilacion({ w, z: 0.2, th0: antes - nuevo, v0: fuerza * w }), [0.5, 0.06]);
    const fin = () => { arte.style.transition = ""; };
    if (a) a.finished.then(fin, fin); else fin();
  }
  /** Se cae de encima del mueble al piso de enfrente (y si es frágil, se rompe). */
  _tirarDe(id, sop) {
    const j = this.j, r = j.objs.get(id);
    if (!r || !j.vivo) return;
    const c = r.o.c, x0 = inicioDe(c), y = lim(sop.o.y + azar(12, 26), FONDO + 8, frenteDe(c) - 8), gx = lim(r.gx + azar(-22, 22), x0 + 20, x0 + cuarto(c).w - 20);
    const cayo = y - r.o.y;
    if (this.seRompe(r.d, cayo, true)) {
      j.sync.op({ o: "pon", obj: { ...copia(r.o), x: Math.round(gx - x0), y: Math.round(y) } });
      j._pintarCasa(j.sync.casa());
      const rn = j.objs.get(id);
      if (rn) j._caer(rn, cayo, 0, () => this.romper(j.objs.get(id) || rn, gx, y));
      return;
    }
    const e = { ...(r.o.e || {}), de: `${Math.round(r.o.x)}|${Math.round(r.o.y)}` };
    if (r.d.h > r.d.w * 1.2) { e.pose = "suelo"; e.ang = Math.random() < 0.5 ? 90 : -90; }
    j.sync.op({ o: "pon", obj: { ...copia(r.o), x: Math.round(gx - x0), y: Math.round(y), e } });
    j._pintarCasa(j.sync.casa());
    const rn = j.objs.get(id);
    if (rn) { j._caer(rn, cayo, 0); if (e.pose) setTimeout(() => j.vivo && j._volcar(rn), 260); }
    j.sonar("soltar", { volumen: 0.7 });
  }
  /** Se va de lado (y se queda así hasta que lo levanten). */
  _tumbar(id, lado) {
    const j = this.j, r = j.objs.get(id);
    if (!r || !j.vivo || r.o.e?.pose) return;
    j.sync.op({ o: "pon", obj: { ...copia(r.o), e: { ...(r.o.e || {}), pose: "suelo", ang: lado < 0 ? -90 : 90 } } });
    j._pintarCasa(j.sync.casa());
    const rn = j.objs.get(id);
    if (rn) j._volcar(rn);
    setTimeout(() => j.vivo && j.sonar("soltar", { volumen: 0.8 }), 420);
  }
  /** Lo colgado se cae al piso (y si es frágil, se rompe). */
  _descolgar(r) {
    if (firme(r.d)) return;
    const j = this.j, c = r.o.c, x0 = inicioDe(c), y = FONDO + 12, cayo = y - r.o.y;
    if (r.d.fragil) { this.romper(r, r.gx, y); return; }
    j.sync.op({ o: "pon", obj: { ...copia(r.o), y, e: { ...(r.o.e || {}), tirado: true, chueco: 0, de: `${Math.round(r.o.x)}|${Math.round(r.o.y)}` } } });
    j._pintarCasa(j.sync.casa());
    const rn = j.objs.get(r.o.id);
    if (rn) j._caer(rn, cayo, 0);
    setTimeout(() => j.vivo && j.sonar("soltar", { volumen: 0.8 }), 300);
    void x0;
  }

  /** ¿Se cayó (o se chueó) y se puede levantar? */
  levantable(r) {
    const e = r.o.e || {};
    if (r.d.larga || firme(r.d)) return false;
    return e.pose === "suelo" || !!e.de || (r.d.capa === "pared" && Math.abs(+e.chueco || 0) >= 2);
  }
  /** Tu monito va, se agacha y lo pone donde estaba (lo colgado, derechito en su lugar). */
  async levantar(r) {
    const j = this.j, id = r.o.id, m = j.yo;
    if (!(await j.irJunto({ id }))) return;
    const q = j.objs.get(id);
    if (!q || !j.vivo) return;
    const orden = m.orden;
    m.n.classList.add("recoge");
    j.sonar("levantar");
    await j.esperar(620);
    m.n.classList.remove("recoge");
    if (m.orden !== orden || !j.objs.has(id)) return;
    const e = { ...(q.o.e || {}) }, de = String(e.de || "");
    for (const k of ["pose", "ang", "de", "tirado", "chueco"]) delete e[k];
    let x = q.o.x, y = q.o.y;
    if (de) { const [a, b] = de.split("|").map(Number); if (Number.isFinite(a) && Number.isFinite(b)) { x = a; y = b; } }
    j.sync.op({ o: "pon", obj: { ...copia(q.o), x, y, e } });
    j._pintarCasa(j.sync.casa());
    const rn = j.objs.get(id);
    if (rn) j.particulas("brillo", { gx: rn.gx, y: rn.o.y - rn.d.h / 2 }, 0, 0, 5);
    j._globo(m, elige(["Listo, en su lugar", "Ya quedó derechito", "Como nuevo"]), 1800);
    j.necesidades?.sumar("diversion", 1);
  }
}
