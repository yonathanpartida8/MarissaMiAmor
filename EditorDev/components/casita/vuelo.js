/**
 * (Fase 127) EL VUELO EN TRES DIMENSIONES de lo que avientas o pateas: a lo ancho, a lo hondo y a lo alto del cuarto.
 *
 * Antes, lo aventado ya tenía decidido dónde iba a caer (un arco dibujado hasta ahí): atravesaba muebles y paredes. Ahora
 * se simula entero al soltarlo, en pasitos de 1/240 s, y donde se queda es donde de verdad paró:
 *   · gravedad y tiro según la velocidad de tu dedo (en px por segundo, medida en los últimos instantes);
 *   · choca con las paredes, el techo, la pared de atrás y con cada mueble como la caja que es: de lado rebota; por arriba
 *     le bota encima y, si ahí hay dónde apoyarse (una mesa, un buró), se queda; si no (un respaldo), se resbala al piso;
 *   · rebota según su material, el golpe le quita vuelo de lado, en el piso frena con su roce y lo redondo rueda;
 *   · le pasa su impulso a lo chiquito que se encuentra y rebota en los monitos.
 * Devuelve los cuadros (cada 1/40 s), sus golpes (cuándo, qué tan fuerte y contra qué) y dónde quedó. Es una cuenta: no
 * cuesta nada mientras se ve, y los dos teléfonos guardan el mismo lugar.
 *
 * Medidas: x en el mundo; y es la línea del piso (lo hondo vale 1.6 veces más, como lo ve la cámara); z es la altura.
 */
export const K_HONDO = 1.6, G = 2300;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Con cuánto rebota y cuánto se aplasta cada material. */
const BOTE = { pelota: 0.72, blando: 0.46, vidrio: 0.24, normal: 0.34, pesado: 0.1 }, BLANDURA = { pelota: 0.85, blando: 1, vidrio: 0.25, normal: 0.55, pesado: 0.3 };

export function volar({ x, y, z = 0, vx = 0, vy = 0, vz = 0, radio = 14, alto = 40, mu = 0.45, e = 0.35, redondo = false, material = "normal", caja, techo = 1e9, muebles = [], otros = [], gente = [], sube = true, rompe = 0, max = 5, terreno = null }) {
  const dt = 1 / 240, bote = BOTE[material] ?? 0.34, blandura = BLANDURA[material] ?? 0.55;
  let X = x, Y = y * K_HONDO, Z = Math.max(0, z), VX = vx, VY = vy * K_HONDO, VZ = vz, t = 0, sig = 1 / 40;
  let rot = 0, vr = redondo ? 0 : lim(vx * 0.35, -240, 240), sy = 1, vsy = 0, enPiso = Z <= 0 && vz <= 0, suelo = 0, sobre = null, toco = false, roto = null;
  const cuadros = [{ t: 0, x, y, z: Z, suelo: 0, rot: 0, sy: 1, zi: y }], golpes = [], choques = [], toques = [], ya = new Set();
  const x0 = caja.x0 + radio, x1 = caja.x1 - radio, y0 = caja.y0 * K_HONDO + radio * 0.5, y1 = caja.y1 * K_HONDO - radio * 0.5;
  const golpe = (fuerza, en, q = {}) => { golpes.push({ t, fuerza, en, x: X, y: Y / K_HONDO, z: Z, ...q }); if (rompe && fuerza > rompe && !roto) roto = { t, x: X, y: Y / K_HONDO, z: Z, suelo }; };
  const pared = (n, v, en) => { golpe(v, en); if (!redondo) vr = -vr * 0.6 + (Math.random() - 0.5) * 60; };
  for (let paso = 0; paso < 240 * max; paso++) {
    // Lo que tiene debajo: el piso o la tapa del mueble que está pisando.
    suelo = 0; sobre = null;
    for (const h of muebles) if (X > h.x0 - 2 && X < h.x1 + 2 && Y > h.y0 * K_HONDO - 2 && Y < h.y1 * K_HONDO + 2 && Z >= h.alto - 6 && h.alto > suelo) { suelo = h.alto; sobre = h; }
    if (Z > suelo + 0.5) enPiso = false;
    if (!enPiso) VZ -= G * dt;
    X += VX * dt; Y += VY * dt; Z += VZ * dt;
    if (Z <= suelo) {
      Z = suelo;
      if (!enPiso) {
        const imp = -VZ;
        if (imp > 40) { golpe(imp, sobre ? sobre.id : "piso"); toco = true; vsy -= Math.min(7.5, imp / 170) * blandura; }
        VX *= redondo ? 0.94 : 0.62; VY *= redondo ? 0.94 : 0.62;
        if (!redondo) vr = vr * -0.5 - rot * 6;
        // (Fase 129) En el jardín: el pasto amortigua el bote y el agua casi se lo come.
        const te = terreno && !sobre ? terreno(X, Y / K_HONDO) : 1; if (te < 0.5) { VX *= te; VY *= te; }
        VZ = imp * bote * te;
        if (VZ < 62) { VZ = 0; enPiso = true; }
      } else VZ = 0;
    }
    if (enPiso) {
      const v = Math.hypot(VX, VY), baja = mu * G * dt * (terreno && !sobre ? 1 / terreno(X, Y / K_HONDO) : 1), f = baja >= v ? 0 : (v - baja) / v; VX *= f; VY *= f;
      // Encima de algo donde no se puede quedar (el respaldo de un sillón): se resbala por enfrente.
      if (sobre && (!sube || !sobre.apoya)) { VY += 1500 * dt + mu * G * dt; VX += (X > (sobre.x0 + sobre.x1) / 2 ? 1 : -1) * 90 * dt; }
    }
    if (Z + alto > techo && VZ > 0) { Z = techo - alto; golpe(VZ, "techo"); VZ = -VZ * bote; }
    // Las paredes del cuarto (y la orilla de enfrente, que no deja que se salga).
    if (X < x0) { X = x0; if (VX < 0) { pared(1, -VX, "izq"); VX = -VX * Math.max(e, bote * 0.8); VY *= 0.85; } }
    else if (X > x1) { X = x1; if (VX > 0) { pared(1, VX, "der"); VX = -VX * Math.max(e, bote * 0.8); VY *= 0.85; } }
    if (Y < y0) { Y = y0; if (VY < 0) { pared(1, -VY / K_HONDO, "atras"); VY = -VY * Math.max(e, bote * 0.8); VX *= 0.85; } }
    else if (Y > y1) { Y = y1; if (VY > 0) { pared(1, VY / K_HONDO, "frente"); VY = -VY * e; VX *= 0.85; } }
    // Los muebles: cada uno es una caja; de lado, rebota (sale por la normal).
    for (const h of muebles) {
      if (Z >= h.alto - 6) continue;
      const hy0 = h.y0 * K_HONDO, hy1 = h.y1 * K_HONDO, cx = lim(X, h.x0, h.x1), cy = lim(Y, hy0, hy1), dx = X - cx, dy = Y - cy, d = Math.hypot(dx, dy);
      if (d >= radio) continue;
      let nx, ny;
      if (d > 1e-6) { nx = dx / d; ny = dy / d; }
      else { const L = [[X - h.x0, -1, 0], [h.x1 - X, 1, 0], [hy1 - Y, 0, 1]].sort((a, b) => a[0] - b[0])[0]; [, nx, ny] = L; }   // (adentro: sale por un lado o por enfrente, nunca atrás)
      if (d > 1e-6) { X = cx + nx * radio; Y = cy + ny * radio; } else { X += nx * 6; Y += ny * 6; }
      const vn = VX * nx + VY * ny;
      if (vn < 0) { if (-vn > 30) golpe(-vn, h.id); const r2 = Math.max(e, bote * 0.7); VX -= (1 + r2) * vn * nx; VY -= (1 + r2) * vn * ny; VX *= 0.9; VY *= 0.9; }
    }
    // Lo chiquito del piso: le pasa su impulso.
    if (Z < 34) for (const o of otros) {
      if (ya.has(o.id)) continue;
      const dx = o.x - X, dy = o.y * K_HONDO - Y, d = Math.hypot(dx, dy), r2 = radio + o.radio; if (d >= r2 || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, vn = VX * nx + VY * ny; if (vn <= 0) continue;
      const j = ((1 + e) * vn) / 2; VX -= j * nx; VY -= j * ny; ya.add(o.id); choques.push({ id: o.id, t, vx: j * nx, vy: (j * ny) / K_HONDO });
    }
    // Un monito en el camino: rebota en él (y él se entera).
    for (const g of gente) {
      if (ya.has(g.id) || Z > g.alto || t < (g.desde || 0)) continue;
      const dx = X - g.x, dy = Y - g.y * K_HONDO, d = Math.hypot(dx, dy); if (d >= radio + 13 || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, vn = VX * nx + VY * ny; if (vn >= -60) continue;
      ya.add(g.id); toques.push({ id: g.id, t, fuerza: -vn, z: Z }); VX -= 1.35 * vn * nx; VY -= 1.35 * vn * ny; VZ += 60;
    }
    // Lo redondo gira con lo que avanza; lo demás da su vueltita en el aire y un resorte lo endereza al asentarse.
    if (redondo) rot += ((Math.hypot(VX, VY * 0.4) * dt) / Math.max(6, radio)) * 57.2958 * (VX >= 0 ? 1 : -1);
    else if (!toco || !enPiso) rot = lim(rot + vr * dt, -38, 38);
    else { vr += (-300 * rot - 16 * vr) * dt; rot += vr * dt; }
    vsy += (-900 * (sy - 1) - 24 * vsy) * dt; sy = lim(sy + vsy * dt, 0.7, 1.2);
    t += dt;
    if (t >= sig) { cuadros.push({ t, x: X, y: Y / K_HONDO, z: Z, suelo, rot, sy, zi: sobre ? Math.max(sobre.zi, Y / K_HONDO) : Y / K_HONDO }); sig += 1 / 40; }
    if (roto) break;
    if (enPiso && Math.hypot(VX, VY) < 5 && Math.abs(sy - 1) < 0.005 && (redondo || (Math.abs(rot) < 0.5 && Math.abs(vr) < 3)) && (!sobre || (sube && sobre.apoya))) break;
  }
  // (Si se acabó el tiempo en el aire o en un respaldo, termina en el piso.)
  const queda = roto ? null : sobre && sube && sobre.apoya && Z <= suelo + 1 ? sobre : null;
  cuadros.push({ t: t + 1 / 60, x: X, y: Y / K_HONDO, z: roto ? Z : queda ? suelo : 0, suelo: queda ? suelo : 0, rot: redondo || roto ? rot : 0, sy: 1, zi: queda ? queda.zi : Y / K_HONDO });
  return { cuadros, dur: t + 1 / 60, x: X, y: Y / K_HONDO, z: queda ? suelo : 0, sobre: queda, golpes, choques, toques, roto };
}
/** Cómo va en el instante `t` (segundos): entre un cuadro y el que sigue. */
export function en(sim, t) {
  const C = sim.cuadros; if (t >= sim.dur) return null;
  let i = Math.min(C.length - 2, Math.max(0, Math.floor(t * 40))); while (i > 0 && C[i].t > t) i--; while (i < C.length - 2 && C[i + 1].t <= t) i++;
  const a = C[i], b = C[i + 1], u = lim((t - a.t) / Math.max(1e-4, b.t - a.t), 0, 1), m = (k) => a[k] + (b[k] - a[k]) * u;
  return { x: m("x"), y: m("y"), z: m("z"), rot: m("rot"), sy: m("sy") };
}
