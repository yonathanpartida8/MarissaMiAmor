/**
 * (Fase 114) SENTARSE Y ACOMODARSE DE VERDAD (y pararse), con el monito de bulto (monito3d.js).
 *
 * Antes, sentarse eran cuatro poses mezcladas con el mismo suavizado para todo el cuerpo: todo se movía a la vez, la
 * cadera viajaba en línea recta hasta el asiento (aunque el asiento del sofá queda MÁS ALTO que la cadera del monito
 * parado: se veía flotar hasta arriba) y al final quedaba tieso.
 *
 * Ahora es una PISTA por parte del cuerpo: cadera (lado, altura, hondura), cada pierna, cada brazo, el tronco, el ladeo,
 * la cabeza y la carita tienen sus propias llaves con su propio ritmo y suavizado (así unas partes empiezan antes y otras
 * terminan después: no se mueve todo junto). Y la física de lo que pasa:
 *   A. Prepararse: voltea a ver el asiento por encima del hombro, se inclina, dobla las rodillas (con los pies fijos en
 *      el piso: las piernas se calculan para que los pies no se resbalen) y lleva las manos atrás, al cojín.
 *   B. Si el asiento le queda alto (el sofá de la sala): se impulsa con las manos y las piernas, sube la cadera en arco
 *      por encima de la orilla del cojín (sin atravesarla) y baja hasta él; las piernas despegan cuando ya no alcanzan
 *      el piso. Si le queda bajo (una silla): baja la cadera hacia atrás con los pies fijos, inclinado para no caerse.
 *   C. El contacto: la cadera se hunde en el cojín un poquito de más y rebota tantito; el tronco y la cabeza siguen por
 *      inercia y regresan; las piernas que cuelgan se columpian y se calman; los ojitos se aprietan del sentón.
 *   D. Acomodarse: se recorre para atrás en dos jalones (pasando el peso de una pompa a la otra), la espalda se va
 *      recargando, cada mano llega a su pierna a su tiempo, una pierna se reacomoda y luego la otra, voltea tantito.
 *   E. La postura final (la de lugarEn: la cadera hundida, las corvas en la orilla, la espalda en el respaldo).
 * Pararse NO es lo mismo al revés: se recorre a la orilla, se inclina, se impulsa con las manos y baja; al tocar el
 * piso las rodillas amortiguan y luego se endereza.
 */

/** Los suavizados: l (parejo), io (arranca y llega despacio), o (arranca rápido y frena), i (arranca despacio y acelera). */
const SUAVE = {
  l: (u) => u,
  io: (u) => u * u * (3 - 2 * u),
  o: (u) => 1 - (1 - u) * (1 - u),
  i: (u) => u * u,
  oo: (u) => 1 - (1 - u) ** 3,
};
/** Una curva por llaves [ms, valor, suavizado del tramo que LLEGA a esa llave]. */
export function curva(llaves) {
  const L = llaves.filter(Boolean).sort((a, b) => a[0] - b[0]);
  return (t) => {
    if (t <= L[0][0]) return L[0][1];
    for (let i = 1; i < L.length; i++) {
      if (t > L[i][0]) continue;
      const [t0, v0] = L[i - 1], [t1, v1, e = "io"] = L[i], u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
      return v0 + (v1 - v0) * SUAVE[e](u);
    }
    return L[L.length - 1][1];
  };
}
const deg = (r) => (r * 180) / Math.PI;
/** La pierna para que la suela quede (adelante, abajo) cuadritos desde la cadera: [muslo, rodilla] (la rodilla al frente). */
export function ik(A, B, adel, abajo) {
  const d = Math.min(A + B - 0.01, Math.max(Math.abs(A - B) + 0.05, Math.hypot(adel, abajo)));
  const base = Math.atan2(adel, abajo);
  const a1 = Math.acos(Math.min(1, Math.max(-1, (A * A + d * d - B * B) / (2 * A * d))));
  const a2 = Math.acos(Math.min(1, Math.max(-1, (B * B + d * d - A * A) / (2 * B * d))));
  const m = base + a1, sh = base - a2;
  return [deg(m), deg(m - sh)];
}
const r1 = (v) => Math.round(v * 2) / 2, r2 = (v) => Math.round(v * 20) / 20;

/**
 * La pista para sentarse en un lugar medido (L de lugarEn con su `geo`), desde parado en S1 (la cadera, de espaldas
 * al asiento, junto a la orilla). Devuelve { dur, en(t) → [pose, ancla, "cadera", yaw, cara] }.
 */
export function pistaSentarse(M, L, cel, S1) {
  const Pf = L.pose, [xf, yf, zf] = L.ancla, g = L.geo, yaw = L.yaw || 0;
  const A = M.rodilla - M.cadera, B = M.pie - M.rodilla, alto = (M.pie - M.cadera) * cel;
  const [x0, y0, z0] = S1, piso = g.piso, sube = yf < y0 - 1.0 * cel;
  const pie = [x0, piso, z0];                                   // la suela, fija en el piso mientras alcance
  const v = (k, d = 0) => Pf[k] ?? d;
  const fin = 3300;
  // ── La cadera ──
  let hy, hz, tContacto;
  const yC = yf - 0.45 * cel;                                    // al tocar el cojín (luego se hunde)
  if (sube) {
    // Se agacha, se impulsa, sube en arco por encima de la orilla y cae en el cojín (un poco adelante de donde se queda).
    const apice = Math.min(yf - 1.9 * cel, g.asientoY - 2.4 * cel), zL = zf - 0.9 * cel;
    tContacto = 1080;
    hy = curva([[0, y0], [140, y0, "l"], [560, y0 + 1.6 * cel, "io"], [700, y0 - 0.2 * cel, "o"], [860, apice, "o"], [tContacto, yC, "i"]]);
    hz = curva([[0, z0], [140, z0, "l"], [560, z0 + 0.5 * cel, "io"], [660, z0 + 0.6 * cel, "l"], [800, z0 + 1.4 * cel, "io"], [1000, zL, "io"], [1500, zL, "l"], [1760, zL + 0.45 * cel, "io"], [1980, zL + 0.45 * cel, "l"], [2240, zf, "io"]]);
  } else {
    // Baja hacia atrás con los pies fijos (inclinado para no irse de espaldas) hasta el asiento.
    const zL = zf - 0.5 * cel;
    tContacto = 1100;
    hy = curva([[0, y0], [140, y0, "l"], [520, y0 + 0.8 * cel, "io"], [tContacto, yC, "io"]]);
    hz = curva([[0, z0], [140, z0, "l"], [520, z0 + 0.6 * cel, "io"], [tContacto, zL, "io"], [1700, zL, "l"], [2050, zf, "io"]]);
  }
  // El contacto: se hunde de más, rebota y se asienta; luego, al recorrerse, se alza tantito en cada jalón.
  const hyC = curva([[tContacto, 0], [tContacto + 80, 0.8 * cel, "o"], [tContacto + 220, 0.33 * cel, "io"], [tContacto + 360, 0.45 * cel, "io"]]);
  const jalon = sube ? curva([[1500, 0], [1630, -0.25 * cel, "o"], [1760, 0, "i"], [1980, 0, "l"], [2110, -0.2 * cel, "o"], [2240, 0, "i"]]) : curva([[1700, 0], [1870, -0.2 * cel, "o"], [2050, 0, "i"]]);
  const hx = curva([[0, x0], [1500, x0, "l"], [1680, x0 + 0.2 * cel, "io"], [2080, x0 - 0.15 * cel, "io"], [2400, xf, "io"]]);
  const cadera = (t) => {
    const y = t < tContacto ? hy(t) : yC + hyC(t) + jalon(t);
    return [hx(t), y, hz(t)];
  };
  // ── Las piernas: con el pie fijo en el piso mientras alcance (sin resbalar); luego, por llaves ──
  const piernaIK = (t) => { const H = cadera(t); return ik(A, B, -(pie[2] - H[2]) / cel, (pie[1] - H[1]) / cel); };
  let tSuelta = tContacto;
  if (sube) for (let t = 560; t <= tContacto; t += 10) { const H = cadera(t); if (Math.hypot(pie[1] - H[1], pie[2] - H[2]) / cel >= A + B - 0.03) { tSuelta = t; break; } }
  const [mS, kS] = piernaIK(tSuelta);
  const mF = v("muslo"), kF = v("rodilla"), mFD = v("musloD", mF), kFD = v("rodillaD", kF);
  const llavesPierna = (mFin, kFin, dt, reacomoda) => {
    const muslo = sube
      ? curva([[tSuelta, mS], [tSuelta + 120 + dt, 22, "o"], [900 + dt, 70, "io"], [tContacto + dt, mFin - 6, "io"], [tContacto + 120 + dt, mFin + 4, "o"], [1440 + dt, mFin, "io"], ...reacomoda.m])
      : curva([[tContacto, mS], [1500 + dt, mFin, "io"], ...reacomoda.m]);
    const rodilla = sube
      ? curva([[tSuelta, kS], [tSuelta + 120 + dt, 18, "o"], [900 + dt, 64, "io"], [tContacto + dt, kFin - 18, "io"], [tContacto + 100 + dt, kFin - 30, "o"], [tContacto + 240 + dt, kFin + 10, "io"], [tContacto + 380 + dt, kFin - 6, "io"], [tContacto + 520 + dt, kFin + 2, "io"], [tContacto + 640 + dt, kFin, "io"], ...reacomoda.k])
      : curva([[tContacto, kS], [1500 + dt, kFin, "io"], ...reacomoda.k]);
    return (t) => (t < tSuelta ? piernaIK(t) : [muslo(t), rodilla(t)]);
  };
  // Una pierna se reacomoda y luego la otra (la derecha alza tantito la canilla y la vuelve a dejar).
  const piernaI = llavesPierna(mF, kF, 0, { m: [[2650, mF, "l"], [2800, mF + 3, "io"], [2950, mF, "io"]], k: [[2650, kF, "l"], [2800, kF - 8, "io"], [2950, kF, "io"]] });
  const piernaD = llavesPierna(mFD, kFD, 70, { m: [[2300, mFD, "l"], [2480, mFD + 8, "io"], [2700, mFD, "io"]], k: [[2300, kFD, "l"], [2480, kFD - 16, "io"], [2700, kFD, "io"]] });
  // ── El tronco (aquí + es inclinarse al frente; en el esqueleto es al revés) y el ladeo ──
  const recl = v("tronco");
  const adelante = sube
    ? curva([[0, 0], [120, 0, "l"], [560, 16, "io"], [700, 24, "o"], [860, 10, "io"], [tContacto, 4, "io"], [tContacto + 90, 12, "o"], [tContacto + 240, -2, "io"], [tContacto + 380, 2, "io"], [1700, 0, "io"], [2600, -(recl + 3), "io"], [2950, -recl, "io"]])
    : curva([[0, 0], [120, 0, "l"], [520, 20, "io"], [850, 30, "io"], [tContacto, 10, "io"], [tContacto + 90, 14, "o"], [tContacto + 240, 0, "io"], [1800, 0, "l"], [2600, -(recl + 3), "io"], [2950, -recl, "io"]]);
  const ladeo = curva([[tContacto, 0], [tContacto + 80, -1, "o"], [tContacto + 220, 0.5, "io"], [tContacto + 360, 0, "io"], [1500, 0, "l"], [1600, 2.5, "io"], [1760, 0.5, "io"], [1960, -2.5, "io"], [2160, -0.5, "io"], [2400, v("ladeo"), "io"]]);
  // ── Los brazos: atrás al cojín (para impulsarse o apoyarse), aguantan el sentón y luego cada mano va a su pierna ──
  const brazo = (lado, dt, dtFin) => {
    const b = v("brazo" + lado, v("brazo")), c = v("codo" + lado, v("codo")), j = v("junta" + lado, v("junta"));
    const llegaFin = [[1760 + dtFin, b, "l"], [2160 + dtFin, b, "io"]];
    return {
      brazo: sube
        // (Las manos se quedan en el cojín mientras el cuerpo sube y pasa por encima de ellas: el brazo va de atrás a abajo.)
        ? curva([[0, 0], [200 + dt, 0, "l"], [520 + dt, -38, "o"], [700 + dt, -30, "io"], [880 + dt, -10, "io"], [tContacto + dt, -14, "io"], [tContacto + 100 + dt, -18, "o"], [1420 + dt, -12, "io"], [1760 + dtFin, -12, "l"], [2160 + dtFin, b, "io"]])
        : curva([[0, 0], [200 + dt, 0, "l"], [520 + dt, 24, "io"], [850 + dt, 34, "io"], [tContacto + dt, -12, "io"], [tContacto + 100 + dt, -16, "o"], ...llegaFin]),
      codo: sube
        ? curva([[0, 8], [520 + dt, 14, "o"], [700 + dt, 4, "o"], [880 + dt, 12, "io"], [tContacto + dt, 16, "io"], [tContacto + 100 + dt, 30, "o"], [1420 + dt, 18, "io"], [1760 + dtFin, 18, "l"], [2160 + dtFin, c, "io"]])
        : curva([[0, 8], [520 + dt, 30, "io"], [850 + dt, 34, "io"], [tContacto + dt, 14, "io"], [tContacto + 100 + dt, 26, "o"], [1760 + dtFin, 20, "io"], [2160 + dtFin, c, "io"]]),
      junta: curva([[0, -3], [520 + dt, -14, "io"], [tContacto + dt, -12, "io"], [1760 + dtFin, -12, "l"], [2160 + dtFin, j, "io"]]),
    };
  };
  const bI = brazo("I", 0, 0), bD = brazo("D", 70, 220);
  // ── La cabeza: voltea a ver el asiento, se queda atrás en el sentón, y ya sentado voltea tantito ──
  const giro = curva([[0, 0], [60, 0, "l"], [260, 34, "o"], [420, 34, "l"], [600, 0, "io"], [2450, 0, "l"], [2650, 10, "io"], [2950, 0, "io"]]);
  const cabY = curva([[600, 0], [700, 0.3, "o"], [860, -0.2, "io"], [tContacto, 0, "io"], [tContacto + 80, 0.6, "o"], [tContacto + 220, -0.2, "io"], [tContacto + 340, 0, "io"]]);
  const cabX = curva([[1500, 0], [1640, 0.4, "io"], [1960, -0.4, "io"], [2300, 0, "io"]]);
  const hunde = curva([[tContacto - 40, 0], [tContacto + 80, 1, "o"], [tContacto + 220, 0.5, "io"], [tContacto + 360, 0.6, "io"]]);
  const cara = (t) => (t >= tContacto - 20 && t < tContacto + 130 ? "dormido" : t >= tContacto + 130 && t < 1900 ? "feliz" : t >= 2620 && t < 2820 ? "dormido" : null);
  const en = (t) => {
    if (t >= fin) return [{ ...Pf, hunde: 0.6 }, [xf, yf, zf], "cadera", yaw, null];
    const [mI, kI] = piernaI(t), [mD, kD] = piernaD(t);
    const p = {
      ...Pf, muslo: r1(mI), rodilla: r1(kI), musloD: r1(mD), rodillaD: r1(kD),
      tronco: r1(-adelante(t)), ladeo: r1(ladeo(t)),
      brazoI: r1(bI.brazo(t)), codoI: r1(bI.codo(t)), juntaI: r1(bI.junta(t)), brazoD: r1(bD.brazo(t)), codoD: r1(bD.codo(t)), juntaD: r1(bD.junta(t)),
      cabezaGiro: r1(giro(t)), cabezaY: r2(cabY(t)), cabezaX: r2(cabX(t)), hunde: r2(hunde(t)),
    };
    // (Las de antes de llegar a la pose final, que no traiga la postura de lado/cruzada a medias.)
    if (t < 2400) { delete p.cruza; delete p.alzaD; delete p.abre; }
    const H = cadera(t);
    return [p, [r2(H[0]), r2(H[1]), r2(H[2])], "cadera", yaw, cara(t)];
  };
  return { dur: fin, en, sube, tContacto };
}

/**
 * La pista para pararse (desde como está sentado ahorita: P0 en H0) hasta parado en S1. No es sentarse al revés:
 * se recorre a la orilla, se inclina, se apoya en las manos y baja (o se levanta con los pies fijos, si el asiento es
 * bajo); al tocar el piso, las rodillas amortiguan y luego se endereza.
 */
export function pistaPararse(M, L, cel, S1, P0, H0) {
  const g = L.geo, yaw = L.yaw || 0;
  const A = M.rodilla - M.cadera, B = M.pie - M.rodilla;
  const [x1, y1, z1] = S1, piso = g.piso, sube = H0[1] < y1 - 1.0 * cel;
  const v = (k, d = 0) => P0[k] ?? d;
  const zOrilla = g.frenteZ + 1.6 * cel;                         // la cadera cerca de la orilla (para bajar)
  const fin = sube ? 1700 : 1800;
  let hy, hz, tPiso;
  if (sube) {
    tPiso = 960;
    hy = curva([[0, H0[1]], [130, H0[1] - 0.25 * cel, "o"], [260, H0[1], "i"], [330, H0[1], "l"], [450, H0[1] - 0.2 * cel, "o"], [580, H0[1], "i"], [680, H0[1] - 0.3 * cel, "o"], [tPiso, y1 + 1.2 * cel, "i"], [tPiso + 90, y1 + 2.0 * cel, "o"], [1450, y1, "io"]]);
    hz = curva([[0, H0[2]], [260, (H0[2] + zOrilla) / 2, "io"], [330, (H0[2] + zOrilla) / 2, "l"], [580, zOrilla, "io"], [680, zOrilla - 0.3 * cel, "io"], [tPiso, z1, "io"]]);
  } else {
    tPiso = 0;
    hy = curva([[0, H0[1]], [420, H0[1], "l"], [600, H0[1] - 0.2 * cel, "o"], [1250, y1, "io"]]);
    hz = curva([[0, H0[2]], [380, zOrilla, "io"], [1250, z1, "io"]]);
  }
  const cadera = (t) => [x1 + (H0[0] - x1) * (1 - Math.min(1, t / 900)), hy(t), hz(t)];
  const pie = [x1, piso, z1];
  const piernaIK = (t) => { const H = cadera(t); return ik(A, B, -(pie[2] - H[2]) / cel, (pie[1] - H[1]) / cel); };
  const [mP, kP] = sube ? piernaIK(tPiso) : [0, 0];
  // Las piernas: en el aire, se estiran hacia el piso; al tocarlo, con el pie fijo (amortigua y se endereza).
  const pierna = (dt) => {
    if (!sube) {
      // Primero mete los pies (debajo de las rodillas) y luego se levanta con ellos fijos.
      const m0 = v("muslo"), k0 = v("rodilla");
      const tIK = 600, [mI, kI] = piernaIK(tIK), m = curva([[0, m0], [tIK + dt, mI, "io"]]), k = curva([[0, k0], [tIK + dt, kI, "io"]]);
      return (t) => (t < tIK + dt ? [m(t), k(t)] : piernaIK(t));
    }
    // (Las piernas se estiran hacia el piso justo a como las va a necesitar al tocarlo: sin brinco al apoyarse.)
    const m = curva([[0, v("muslo")], [600 + dt, v("muslo") - 10, "io"], [tPiso, mP, "io"]]);
    const k = curva([[0, v("rodilla")], [600 + dt, v("rodilla") - 6, "io"], [tPiso, kP, "io"]]);
    return (t) => (t < tPiso ? [m(t), k(t)] : piernaIK(t));
  };
  const pI = pierna(0), pD = pierna(60);
  const recl = v("tronco");
  const adelante = sube
    ? curva([[0, -recl], [420, -recl * 0.2, "io"], [600, 14, "io"], [700, 22, "o"], [tPiso, 12, "io"], [tPiso + 90, 20, "o"], [1450, -3, "io"], [fin, 0, "io"]])
    : curva([[0, -recl], [420, 6, "io"], [700, 30, "io"], [1100, 16, "io"], [1450, -3, "io"], [fin, 0, "io"]]);
  const ladeo = curva([[0, v("ladeo")], [130, 2.5, "io"], [300, 0.5, "io"], [450, -2.5, "io"], [620, 0, "io"]]);
  const brazo = (lado, dt) => {
    const b0 = v("brazo" + lado, v("brazo")), c0 = v("codo" + lado, v("codo")), j0 = v("junta" + lado, v("junta"));
    return sube
      ? { brazo: curva([[0, b0], [200 + dt, b0, "l"], [460 + dt, -14, "io"], [700 + dt, -30, "io"], [tPiso, 10, "io"], [tPiso + 120, 26, "o"], [1500, 0, "io"]]),
          codo: curva([[0, c0], [460 + dt, 14, "io"], [700 + dt, 4, "o"], [tPiso + 120, 30, "o"], [1500, 8, "io"]]),
          junta: curva([[0, j0], [460 + dt, -12, "io"], [tPiso + 120, -6, "io"], [1500, -3, "io"]]) }
      : { brazo: curva([[0, b0], [500 + dt, 34, "io"], [900 + dt, 30, "io"], [1400, 0, "io"]]),
          codo: curva([[0, c0], [500 + dt, 56, "io"], [900 + dt, 20, "io"], [1400, 8, "io"]]),
          junta: curva([[0, j0], [500 + dt, 8, "io"], [1400, -3, "io"]]) };
  };
  const bI = brazo("I", 0), bD = brazo("D", 80);
  const cabY = curva([[tPiso, 0], [tPiso + 90, 0.5, "o"], [tPiso + 260, 0, "io"]]);
  const giro = curva([[0, v("cabezaGiro")], [200, 0, "io"]]);
  const en = (t) => {
    const [mI, kI] = pI(t), [mD, kD] = pD(t), H = cadera(Math.min(t, fin));
    const p = {
      muslo: r1(mI), rodilla: r1(kI), musloD: r1(mD), rodillaD: r1(kD), tronco: r1(-adelante(t)), ladeo: r1(ladeo(t)),
      brazoI: r1(bI.brazo(t)), codoI: r1(bI.codo(t)), juntaI: r1(bI.junta(t)), brazoD: r1(bD.brazo(t)), codoD: r1(bD.codo(t)), juntaD: r1(bD.junta(t)),
      cabezaY: r2(cabY(t)), cabezaGiro: r1(giro(t)), rodar: 0, hunde: t < 300 ? 0.6 : 0,
    };
    return [p, [r2(H[0]), r2(H[1]), r2(H[2])], "cadera", yaw, null];
  };
  // (Cuándo deja de pesar en el asiento: al bajarse de él, o al empezar a levantarse si el asiento es bajo.)
  return { dur: fin, en, tDespega: sube ? 700 : 600 };
}

/**
 * La vida sentado: respira (el pecho y los hombros, no todo el cuerpo), voltea, mueve las manos, columpia los pies (o
 * los mueve en el piso), se ladea y se acomoda tantito, parpadea; cada cosa con su propio ritmo y al azar (nada se
 * repite igual). `colgando`: si los pies cuelgan. Devuelve una función (ms) → lo que se le suma a la pose y a la cadera.
 */
export function vidaSentado(colgando, cel, azar = Math.random) {
  const ent = (a, b) => a + azar() * (b - a);
  // Respirar: inhalar (más rápido) y exhalar (más lento), cada respiro de su largo.
  let rT0 = 0, rDur = ent(3200, 4400), rIn = 0.42;
  // Las cosas que pasan de vez en cuando: [cuándo empieza, cuánto dura, de, a] por canal.
  const ev = { cab: null, cabX: null, cabY: null, mI: null, mD: null, pies: null, lad: null, tro: null, cad: null, parp: null };
  const prox = { cab: ent(2500, 5000), cabX: ent(1200, 3000), cabY: ent(5000, 9000), mI: ent(3000, 7000), mD: ent(5000, 11000), pies: ent(2500, 6000), lad: ent(6000, 10000), tro: ent(4000, 8000), cad: ent(9000, 15000), parp: ent(1600, 4200) };
  const val = { cab: 0, cabX: 0, cabY: 0, mI: [0, 0], mD: [0, 0], lad: 0, tro: 0, cad: 0 };
  const io = (u) => u * u * (3 - 2 * u);
  const pasa = (k, t, dur, a, b) => { ev[k] = { t0: t, dur, a, b }; };
  const valor = (k, t) => {
    const e = ev[k];
    if (!e) return val[k];
    const u = Math.min(1, (t - e.t0) / e.dur), mix = (x, y) => x + (y - x) * io(u);
    const r = Array.isArray(e.a) ? e.a.map((x, i) => mix(x, e.b[i])) : mix(e.a, e.b);
    if (u >= 1) { val[k] = e.b; ev[k] = null; }
    return r;
  };
  return (t) => {
    // Respirar.
    if (t - rT0 > rDur) { rT0 = t; rDur = ent(3200, 4600); rIn = ent(0.36, 0.46); }
    const u = (t - rT0) / rDur, respira = u < rIn ? io(u / rIn) : 1 - io((u - rIn) / (1 - rIn));
    // Lo de vez en cuando (cada cosa a su tiempo).
    // Voltear a ver a un lado (de tres cuartos) y regresar; y entre tanto, la cabeza se ladea o se mueve tantito.
    if (t > prox.cab && !ev.cab) { const a = val.cab, b = a ? 0 : azar() < 0.5 ? -30 : 28; pasa("cab", t, ent(280, 460), a, b); prox.cab = t + (b ? ent(1200, 2600) : ent(4500, 9000)); }
    if (t > prox.cabX && !ev.cabX) { const a = val.cabX, b = a ? 0 : azar() < 0.5 ? -0.5 : 0.5; pasa("cabX", t, ent(300, 600), a, b); prox.cabX = t + ent(1800, 4200); }
    if (t > prox.cabY && !ev.cabY) { pasa("cabY", t, ent(300, 500), val.cabY, val.cabY ? 0 : 0.5); prox.cabY = t + ent(3000, 9000); }
    if (t > prox.mI && !ev.mI) { const b = val.mI[0] || val.mI[1] ? [0, 0] : [ent(-6, 6), ent(-12, 12)]; pasa("mI", t, ent(500, 900), val.mI, b); prox.mI = t + ent(5000, 11000); }
    if (t > prox.mD && !ev.mD) { const b = val.mD[0] || val.mD[1] ? [0, 0] : [ent(-6, 6), ent(-12, 12)]; pasa("mD", t, ent(500, 900), val.mD, b); prox.mD = t + ent(6000, 13000); }
    if (t > prox.lad && !ev.lad) { pasa("lad", t, ent(900, 1500), val.lad, val.lad ? 0 : (azar() < 0.5 ? -1 : 1) * ent(0.8, 1.6)); prox.lad = t + ent(7000, 12000); }
    if (t > prox.tro && !ev.tro) { pasa("tro", t, ent(1200, 2000), val.tro, val.tro ? 0 : ent(-2, 2)); prox.tro = t + ent(6000, 11000); }
    if (t > prox.cad && !ev.cad) { pasa("cad", t, ent(500, 800), val.cad, val.cad ? 0 : (azar() < 0.5 ? -1 : 1) * 0.18 * cel); prox.cad = t + ent(10000, 18000); }
    // Los pies: colgando se columpian un ratito (y se calman); en el piso, un golpecito con la punta.
    if (t > prox.pies && !ev.pies) { ev.pies = { t0: t, dur: colgando ? ent(1800, 3000) : ent(500, 800), amp: colgando ? ent(6, 10) : 5, per: ent(620, 820), lado: azar() < 0.5 }; prox.pies = t + ent(4000, 9000); }
    let pI = 0, pD = 0;
    if (ev.pies) {
      const e = ev.pies, s = t - e.t0;
      if (s > e.dur) ev.pies = null;
      else if (colgando) { const amor = Math.sin((Math.PI * s) / e.dur), w = (2 * Math.PI * s) / e.per; pI = e.amp * amor * Math.sin(w); pD = e.amp * amor * Math.sin(w + Math.PI * 0.85); }
      else { const v = -e.amp * Math.sin((Math.PI * s) / e.dur); if (e.lado) pI = v; else pD = v; }
    }
    // Parpadear (de vez en cuando, dos seguidos).
    let cara = null;
    if (t > prox.parp) { if (!ev.parp) ev.parp = { t0: t, dos: azar() < 0.2 }; const s = t - ev.parp.t0; if (s < 130 || (ev.parp.dos && s > 260 && s < 390)) cara = "dormido"; else if (s > (ev.parp.dos ? 400 : 140)) { ev.parp = null; prox.parp = t + ent(2200, 6000); } }
    const mI = valor("mI", t), mD = valor("mD", t);
    return {
      respira: Math.round(respira * 2) / 2,
      cabezaGiro: Math.round(valor("cab", t)), cabezaX: Math.round(valor("cabX", t) * 2) / 2, cabezaY: Math.round(valor("cabY", t) * 2) / 2,
      brazoI: Math.round(mI[0]), codoI: Math.round(mI[1]), brazoD: Math.round(mD[0]), codoD: Math.round(mD[1]),
      rodillaI: Math.round(pI), rodillaD: Math.round(pD), ladeo: Math.round(valor("lad", t) * 2) / 2, tronco: Math.round(valor("tro", t) * 2) / 2,
      x: Math.round(valor("cad", t) * 10) / 10, cara,
    };
  };
}
