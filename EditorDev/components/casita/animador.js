/**
 * (Fase 113) EL ANIMADOR DE PIXEL DE LOS MONITOS DE SIEMPRE.
 *
 * Antes, el monito clásico era un dibujo SVG cuyas piernas, brazos y cabeza se giraban con CSS (127 reglas de
 * animación): al girar pixel art con CSS se emborrona, todos los movimientos eran senos de la misma forma, los pies se
 * resbalaban (el ciclo de caminar duraba 0.8 s fijos, caminara rápido o lento), sólo había tres vistas (de frente, de
 * lado y de espaldas; la izquierda era un espejo con la luz al revés) y los giros eran instantáneos.
 *
 * Ahora cada cuadro se DIBUJA en pixel art desde el esqueleto del monito de bulto (monito3d.js: el mismo modelo con su
 * ropa, peinado, colores y caritas, el mismo que se sienta y se acuesta), con poses diseñadas a mano:
 *   · Ocho direcciones de verdad (la luz siempre del mismo lado, nada de espejos), y al voltear pasa por las de en medio.
 *   · Cada acción tiene su ENTRADA (preparación y anticipación), su CICLO y su SALIDA (recuperación); entre una y otra,
 *     transiciones: arrancar (pasa el peso a un pie), frenar (se asienta y los brazos siguen tantito), etc.
 *   · Caminar y correr (Fase 115, andar.js): cada cuadro sale de dónde pisan los pies (el de apoyo fijo en el piso, del
 *     talón a la bola del pie; el otro en arco), con la cadera a la altura que dejan las piernas, pelvis y torso que
 *     giran al revés, peso sobre la pierna que carga, brazos y codos con su retraso, cabeza y pelo con inercia; correr
 *     tiene otra mecánica (menos apoyo, momentos en el aire, amortigua). La fase avanza con lo que de veras avanzó.
 *   · Quieto: respira (los hombros suben y bajan), parpadea a ratos distintos, de vez en cuando pasa el peso a un pie o
 *     voltea a ver a un lado.
 *   · Los gestos (saludar, bailar, brincar, besito, beso volado, corazón, aplaudir, reír, guiñar, sorpresa, pensar,
 *     estirarse, tristecito, enojadito) y lo de juntos (abrazo, chócalas, de la manita, selfie, cosquillas, besito,
 *     empujar el columpio: se voltean a ver de tres cuartos y usan la mano del lado del otro), y
 *     recoger, comer y platicar: cada uno con su intención, su ritmo y su carita.
 *   · (Fase 126) ENTRE POSE Y POSE ya no brinca: hay cuadros de en medio, y no van parejos (los brazos se pasan tantito y
 *     regresan, el antebrazo llega después que el brazo, la cabeza se adelanta), y al acabar el movimiento el pelo, la
 *     melena y la falda se siguen meciendo y se asientan (`entre`, `asienta`). Cuántos cuadros de en medio depende de lo
 *     que tarde ese teléfono en dibujar uno (de 24 por segundo a ninguno): un teléfono lento se queda con las poses.
 *   · (Fase 126) MIRA lo que pasa (`mirar`: lo que tocaste, su amorcito, el gatito) y SIENTE (`siente`: una carita que
 *     dura un ratito y se quita sola). Quieto respira, se acomoda el pelo, se alisa la ropa, se balancea en los talones.
 *   · Los pies van en el piso en cada cuadro (o despegan lo que diga el brinco) y lo que trae en la mano va en su mano.
 *   · (Fase 127) TODO LO QUE HACE es ya de la malla: barrer, trapear, aspirar, sacudir, regar, cocinar, tocar, bañarse,
 *     que lo carguen y el trampolín (clips127.js), con sus herramientas de bulto en las manos (utiles3d.js) y capas que se
 *     suman a cualquier movimiento (capas.js: lo que carga, cansado, triste, contento, con frío). Primero voltean los ojos y
 *     luego la cabeza; al darse la vuelta da pasitos.
 * Sentado y acostado ya era el monito de bulto. En «Máximo rendimiento» se queda el dibujo de
 * antes. Los cuadros se dibujan una vez (se guardan) y los de caminar se adelantan cuando el teléfono no hace nada.
 */
import { clips127 } from "./clips127.js";
import { capaDe, conCapa, haceFrio, haceCalor } from "./capas.js";
import { resolver, emparejar } from "./utiles3d.js";
import { suaviza, arrastre, conArrastre, entre, conViento } from "./inercia.js";
import { modelo, pintar, carasExtra, CEL, mezclaPose, huesosEn } from "./monito3d.js";
import { cicloMarcha, frenar } from "./andar.js";
import { qPaso } from "./paso.js";
import { mismosOjos } from "./carita.js";
import { ELEV_GIRO } from "./girar.js";
import { enCuarto } from "./cuartos.js";
import { nivel } from "./graficos.js";
import { sinMovimiento as reducido } from "../transiciones.js";

/* ── Medidas: un pixel del dibujo de bulto mide lo mismo que uno del monito (2 de su dibujo de 100 × 170 en su caja de
   88 × 150: 1.76). El lienzo cubre de (-26.4, -29.92) a (114.4, 163.68) de la caja; los pies en 146.08. ── */
const CP = CEL / 2, LW = 80, LH = 110, X0 = -26.4, Y0 = 146.08 - 100 * CP, PISO = 100;
/** Hacia dónde ve en cada dirección (grados; 0 = de frente). De lado es de tres cuartos, como en el dibujo de siempre. */
const YAW = { S: 0, SE: 34, E: 68, NE: 124, N: 180, NW: -124, W: -68, SW: -34 };
const ANILLO = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"];
/* (Fase 115) De lado (E, W) va con su zancada; de frente, de espaldas y en diagonal, más larga: el dibujo aplana lo
   hondo (0.36) más que el cuarto (1/1.6), así que con la misma zancada el pie tendría que pisar rapidísimo. */
const ZANCADA = { lado: 1, frente: 1.2 };
const claseDir = (d) => (d === "E" || d === "W" ? "lado" : "frente");
/* Las piernas pisan hacia donde avanza en la pantalla (el cuerpo y la cabeza siguen viendo hacia su dirección): de lado
   el dibujo está de tres cuartos (68°) pero camina derechito, así que las piernas giran sobre la cadera (de 12° a 36°
   según la dirección); si no, el pie de apoyo se iba resbalando de lado. Es un giro fijo por dirección (el del centro
   de cada una): así los cuadros se dibujan una vez y se guardan (cada cuadro de bulto cuesta). */
const GIRO_MAX = 36, GIRO_PASO = 6;
const giroPiernas = (vx, vy, d) => {
  if (Math.hypot(vx, vy) < 1e-6) return 0;
  const psi = (Math.atan2(vx, vy / ELEV_GIRO) * 180) / Math.PI, g = ((psi - YAW[d] + 540) % 360) - 180;
  return Math.max(-GIRO_MAX, Math.min(GIRO_MAX, Math.round(g / GIRO_PASO) * GIRO_PASO));
};
const GIRO_CENTRO = Object.fromEntries(ANILLO.map((d, i) => [d, giroPiernas(Math.sin((i * Math.PI) / 4), Math.cos((i * Math.PI) / 4), d)]));
const dir8 = (ang) => ANILLO[((Math.round(ang / 45) % 8) + 8) % 8];

/* ── Las poses (en grados, del esqueleto de monito3d.js): muslo/musloD (adelante), rodilla/rodillaD (se dobla atrás),
   brazoI/brazoD (adelante), codoI/codoD, juntaI/juntaD (hacia adentro; negativo: se abre y sube), tronco (adelante),
   ladeo, cabezaY/cabezaX (en cuadritos), cabezaGiro (la cabeza voltea aparte). ── */
const BASE = { muslo: 0, musloD: 0, rodilla: 0, rodillaD: 0, brazoI: 0, brazoD: 0, codoI: 8, codoD: 8, juntaI: -3, juntaD: -3, tronco: 0, ladeo: 0 };
/* (Fase 114) En las poses de aquí, `tronco` positivo es inclinarse hacia ADELANTE (como se piensa una pose); en el
   esqueleto de monito3d.js es al revés (positivo = hacia atrás), así que aquí se voltea. Antes no se volteaba y, de
   lado, recoger, el tristecito, empujar, el besito y correr se echaban para atrás en vez de para adelante. */
const P = (o = {}) => ({ ...BASE, ...o, tronco: -(o.tronco || 0) });
/** Un cuadro: pose, milisegundos, carita, cuánto despega del piso (pixeles). */
const C = (p, ms, cara = null, alza = 0) => ({ p: P(p), ms, cara, alza });
const brazos = (I, D) => ({ ...(I ? { brazoI: I[0], codoI: I[1], juntaI: I[2] } : {}), ...(D ? { brazoD: D[0], codoD: D[1], juntaD: D[2] } : {}) });

/** Las animaciones: entrada (se toca una vez), ciclo (se repite mientras dure) y salida (al terminar). (Caminar y
 *  correr no van aquí: salen de andar.js.) */
const CLIPS = {
  quieto: { ciclo: [C({}, 1250), C({ ...brazos([0, 11, -6.5], [0, 11, -6.5]), cabezaY: -0.5, respira: 1 }, 1350)] },
  peso: { entrada: [C({ ladeo: 1, rodillaD: 4 }, 160)], ciclo: [C({ ladeo: 2, rodillaD: 9, musloD: 3, ...brazos([0, 10, -5], [2, 14, -2]) }, 2400)], salida: [C({ ladeo: 1, rodillaD: 4 }, 160)] },
  mira: { entrada: [C({ cabezaGiro: 20 }, 90)], ciclo: [C({ cabezaGiro: 42 }, 1100), C({ cabezaGiro: 42, cabezaY: -0.5 }, 500)], salida: [C({ cabezaGiro: 18 }, 90)] },
  // (Fase 126) Más cosas de estar quieto: se acomoda el pelo, se alisa la ropa, se balancea con las manos atrás y mira
  // para arriba suspirando.
  pelo: { entrada: [C(brazos(null, [26, 70, -46]), 170), C({ ...brazos(null, [12, 42, -160]), cabezaX: 0.5, ladeo: 1 }, 280, "feliz"), C({ ...brazos(null, [24, 58, -156]), cabezaX: -0.5, ladeo: -1, peloX: 1 }, 260, "feliz"), C({ ...brazos(null, [14, 48, -162]), cabezaX: 0.5 }, 260, "feliz")], ciclo: [C(brazos(null, [6, 34, -30]), 260)], salida: [C(brazos(null, [2, 14, -6]), 130)] },
  ropa: { entrada: [C({ ...brazos([24, 40, 14], [24, 40, 14]), tronco: 4, cabezaY: 0.5 }, 260), C({ ...brazos([12, 14, 8], [12, 14, 8]), tronco: 6, cabezaY: 0.5 }, 240), C({ ...brazos([22, 36, 12], [22, 36, 12]), tronco: 5, cabezaY: 0.5 }, 220), C({ ...brazos([10, 12, 4], [10, 12, 4]), tronco: 4, cabezaY: 0.5 }, 240)], ciclo: [C({ tronco: -1 }, 380, "feliz")] },
  balanceo: { entrada: [C(brazos([-14, 22, 6], [-14, 22, 6]), 200)], ciclo: [C({ ...brazos([-20, 30, 9], [-20, 30, 9]), tronco: 4, tobilloI: 6, tobilloD: 6 }, 620), C({ ...brazos([-20, 30, 9], [-20, 30, 9]), tronco: -3, cabezaY: -0.5, tobilloI: -4, tobilloD: -4 }, 620, "feliz")], salida: [C(brazos([-8, 24, 6], [-8, 24, 6]), 160)] },
  // Agacharse a acariciar al gatito (o a algo del piso): una rodilla doblada y la mano que va y viene.
  acaricia: { entrada: [C({ rodilla: 26, rodillaD: 20, muslo: 14, musloD: 10, tobilloI: -12, tobilloD: -10, tronco: 10 }, 130, "feliz"), C({ muslo: 62, rodilla: 104, tobilloI: -42, musloD: 40, rodillaD: 92, tobilloD: -52, tronco: 22, ...brazos([26, 40, 8], [48, 16, 0]) }, 220, "feliz")],
    ciclo: [C({ muslo: 62, rodilla: 104, tobilloI: -42, musloD: 40, rodillaD: 92, tobilloD: -52, tronco: 24, ...brazos([26, 40, 8], [62, 6, 6]) }, 330, "enamorado"), C({ muslo: 62, rodilla: 104, tobilloI: -42, musloD: 40, rodillaD: 92, tobilloD: -52, tronco: 21, cabezaX: 0.5, ...brazos([26, 40, 8], [44, 22, -6]) }, 330, "feliz")],
    salida: [C({ muslo: 30, rodilla: 50, tobilloI: -20, musloD: 20, rodillaD: 42, tobilloD: -22, tronco: 10, ...brazos([12, 20, 2], [18, 20, 0]) }, 150, "feliz")] },
  // Tocar algo de enfrente: estira la mano, lo toca y la regresa.
  toca: { entrada: [C(brazos(null, [28, 50, -6]), 90), C({ ...brazos(null, [72, 8, 2]), tronco: 5, cabezaY: 0.5 }, 200, "feliz")], salida: [C(brazos(null, [30, 30, -4]), 130)] },
  // Asomarse a ver algo de cerca, con las manos en las rodillas.
  asoma: { entrada: [C({ rodilla: 14, rodillaD: 14, tronco: 8 }, 130)], ciclo: [C({ muslo: 20, rodilla: 34, tobilloI: -14, musloD: 20, rodillaD: 34, tobilloD: -14, tronco: 20, ...brazos([30, 14, 4], [30, 14, 4]) }, 700, "sorpresa"), C({ muslo: 20, rodilla: 34, tobilloI: -14, musloD: 20, rodillaD: 34, tobilloD: -14, tronco: 22, cabezaX: 0.5, ...brazos([30, 14, 4], [30, 14, 4]) }, 600, "feliz")], salida: [C({ rodilla: 10, rodillaD: 10, tronco: 6 }, 140, "feliz")] },
  // Saluda: baja tantito el brazo (preparación), lo sube y mueve la mano de lado a lado, y lo baja con calma.
  saluda: { entrada: [C({ ...brazos(null, [-8, 4, 2]), rodilla: 4, rodillaD: 4 }, 80), C(brazos(null, [10, 40, -110]), 90, "feliz")],
    ciclo: [C({ ...brazos(null, [10, 24, -146]), ladeo: -1 }, 170, "feliz"), C({ ...brazos(null, [14, 66, -138]), cabezaX: 0.5, ladeo: 1 }, 170, "feliz")],
    salida: [C(brazos(null, [6, 30, -40]), 100), C(brazos(null, [2, 12, -8]), 110)] },
  // Baila: la cadera de lado a lado, los brazos arriba por turnos, rebotito en las rodillas.
  baila: { entrada: [C({ rodilla: 12, rodillaD: 12, ...brazos([10, 40, -30], [10, 40, -30]) }, 110, "feliz")],
    ciclo: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const s = i < 4 ? 1 : -1, abajo = i % 2 === 0; return C({ ladeo: s * (abajo ? 6 : 3), rodilla: abajo ? 14 : 2, rodillaD: abajo ? 14 : 2, ...brazos(s > 0 ? [14, 30, -150] : [8, 62, -24], s > 0 ? [8, 62, -24] : [14, 30, -150]), cabezaX: -s * 0.5 }, 140, i % 4 === 1 ? "habla" : "feliz", abajo ? 0 : 1); }),
    salida: [C({ rodilla: 6, rodillaD: 6, ...brazos([4, 16, -10], [4, 16, -10]) }, 120)] },
  // Brinca: se agacha (anticipación), despega con los brazos arriba, encoge las piernas arriba, cae y amortigua.
  brinca: { entrada: [
    C({ muslo: 34, rodilla: 64, musloD: 34, rodillaD: 64, tronco: 10, ...brazos([-30, 10, 0], [-30, 10, 0]) }, 130, "feliz"),
    C({ muslo: 4, rodilla: 4, musloD: 4, rodillaD: 4, ...brazos([20, 20, -140], [20, 20, -140]) }, 70, "feliz", 6),
    C({ muslo: 22, rodilla: 44, musloD: 22, rodillaD: 44, ...brazos([14, 30, -158], [14, 30, -158]) }, 110, "habla", 12),
    C({ muslo: 6, rodilla: 12, musloD: 6, rodillaD: 12, ...brazos([10, 24, -120], [10, 24, -120]) }, 70, "feliz", 6),
    C({ muslo: 30, rodilla: 56, musloD: 30, rodillaD: 56, tronco: 8, ...brazos([24, 30, -20], [24, 30, -20]) }, 120, "feliz"),
    C({ muslo: 12, rodilla: 22, musloD: 12, rodillaD: 22, tronco: 3, ...brazos([8, 16, -8], [8, 16, -8]) }, 90, "feliz")] },
  aplaude: { entrada: [C(brazos([40, 40, 10], [40, 40, 10]), 90, "feliz")],
    ciclo: [C(brazos([64, 46, 30], [64, 46, 30]), 85, "feliz"), C({ ...brazos([60, 52, 8], [60, 52, 8]), cabezaY: -0.5 }, 85, "habla")],
    salida: [C(brazos([20, 24, 0], [20, 24, 0]), 110)] },
  // Besito: la mano a la boca (ojos cerrados), y lo manda con la mano abierta y un guiño.
  besito: { entrada: [C(brazos(null, [40, 90, 18]), 90), C(brazos(null, [64, 135, 28]), 260, "besito"), C(brazos(null, [92, 60, -10]), 90, "besito")],
    ciclo: [C({ ...brazos(null, [104, 12, -24]), cabezaX: 0.5 }, 360, "guino")],
    salida: [C(brazos(null, [40, 20, -8]), 120)] },
  volado: { entrada: [C({ ...brazos(null, [64, 135, 28]), rodilla: 10, rodillaD: 10 }, 300, "besito"), C(brazos(null, [70, 50, -40]), 80, "besito", 3), C({ ...brazos(null, [50, 10, -110]), ...brazos([10, 20, -40], null) }, 120, "feliz", 4)],
    ciclo: [C(brazos(null, [46, 10, -112]), 400, "guino")],
    salida: [C(brazos(null, [40, 20, -8]), 130)] },
  // Corazón: los brazos suben y las manos se juntan arriba de la cabeza (un corazón), meciéndose.
  corazon: { entrada: [C(brazos([36, 70, -60], [36, 70, -60]), 120, "feliz")],
    ciclo: [C({ ...brazos([10, 72, -158], [10, 72, -158]), ladeo: 2 }, 300, "enamorado"), C({ ...brazos([10, 72, -158], [10, 72, -158]), ladeo: -2 }, 300, "enamorado", 1)],
    salida: [C(brazos([8, 30, -60], [8, 30, -60]), 120)] },
  // Ríe: las manos en la pancita y se sacude.
  rie: { entrada: [C({ ...brazos([24, 80, 32], [24, 80, 32]), tronco: 4 }, 90, "feliz")],
    ciclo: [C({ ...brazos([28, 86, 36], [28, 86, 36]), ladeo: 3, tronco: 6 }, 90, "sonriente"), C({ ...brazos([28, 86, 36], [28, 86, 36]), ladeo: -3, tronco: 2, cabezaY: 0.5 }, 90, "sonriente")],
    salida: [C(brazos([10, 30, 6], [10, 30, 6]), 110)] },
  // Guiña con su señal de paz junto a la carita.
  guino: { entrada: [C(brazos(null, [30, 90, 4]), 90), C({ ...brazos(null, [44, 128, -6]), cabezaX: 0.5 }, 110, "guino")],
    ciclo: [C({ ...brazos(null, [44, 128, -6]), cabezaX: 0.5 }, 600, "guino")],
    salida: [C(brazos(null, [14, 30, -6]), 110)] },
  // ¡Sorpresa!: un brinquito para atrás, las manos junto a la cara, ojos redondos.
  sorpresa: { entrada: [C({ ...brazos([20, 110, -50], [20, 110, -50]), tronco: -4 }, 90, "sorpresa", 3), C({ ...brazos([20, 120, -46], [20, 120, -46]), rodilla: 10, rodillaD: 10 }, 140, "sorpresa")],
    ciclo: [C(brazos([22, 124, -44], [22, 124, -44]), 600, "sorpresa")],
    salida: [C(brazos([8, 40, -10], [8, 40, -10]), 130)] },
  // Piensa: la mano en la barbilla, el otro brazo cruzado, mira hacia un lado y hacia arriba.
  piensa: { entrada: [C(brazos([26, 84, 46], [48, 132, 30]), 180)],
    ciclo: [C({ ...brazos([26, 84, 46], [48, 132, 30]), cabezaGiro: 26 }, 700), C({ ...brazos([26, 84, 46], [48, 132, 30]), cabezaGiro: 26, cabezaY: -0.5 }, 700)],
    salida: [C(brazos([10, 30, 10], [14, 40, 8]), 140)] },
  // Se estira (y bosteza): los brazos hasta arriba, de puntitas, se sacude tantito y los baja.
  estira: { entrada: [C(brazos([10, 40, -90], [10, 40, -90]), 150), C({ ...brazos([6, 0, -170], [6, 0, -170]), tronco: -4 }, 600, "bostezo", 2), C({ ...brazos([6, 0, -168], [6, 0, -168]), ladeo: 2 }, 120, "bostezo", 2), C({ ...brazos([6, 0, -168], [6, 0, -168]), ladeo: -2 }, 120, "bostezo", 2)],
    salida: [C(brazos([6, 30, -60], [6, 30, -60]), 160)] },
  // Tristecito: se encorva, la cabeza baja, los brazos cuelgan; se mece despacito.
  triste: { entrada: [C({ tronco: 10, cabezaY: 0.5, rodilla: 4, rodillaD: 4, ...brazos([6, 10, 8], [6, 10, 8]) }, 260, "triste")],
    // (Fase 116) Del tristecito al llanto (le salen lagrimitas) y vuelve, con la cabeza gacha.
    ciclo: [C({ tronco: 12, cabezaY: 1, rodilla: 6, rodillaD: 6, ...brazos([10, 30, 14], [10, 30, 14]) }, 900, "llorando"), C({ tronco: 13, cabezaY: 1.5, ladeo: -1, rodilla: 6, rodillaD: 6, ...brazos([10, 30, 14], [10, 30, 14]) }, 900, "triste")],
    salida: [C({ tronco: 4 }, 160)] },
  // Enojadito: cruza los brazos y da pisotones.
  enojado: { entrada: [C(brazos([42, 104, 72], [42, 104, 72]), 140, "enojado")],
    ciclo: [C({ ...brazos([42, 104, 72], [42, 104, 72]), muslo: 24, rodilla: 34 }, 140, "enojado"), C(brazos([42, 104, 72], [42, 104, 72]), 100, "enojado"), C({ ...brazos([42, 104, 72], [42, 104, 72]), musloD: 24, rodillaD: 34 }, 140, "enojado"), C(brazos([42, 104, 72], [42, 104, 72]), 100, "enojado")],
    salida: [C(brazos([10, 30, 10], [10, 30, 10]), 130)] },
  // (Fase 126) Abrazo: se le ilumina la cara, abre los brazos, da el paso, uno arriba y otro abajo, aprieta (hundiendo la
  // carita y cerrando los ojos), se mecen juntos, y se separan despacito mirándose.
  abrazo: { entrada: [C({ ...brazos([10, 14, -30], [10, 14, -30]), rodilla: 6, rodillaD: 6 }, 110, "sorpresa"), C({ ...brazos([34, 16, -74], [34, 16, -58]), tronco: -2, alza: 0 }, 190, "feliz"), C({ ...brazos([58, 34, -8], [54, 30, 2]), tronco: 6, muslo: 14, rodilla: 10 }, 150, "feliz")],
    ciclo: [C({ ...brazos([74, 62, 30], [56, 70, 40]), tronco: 7, cabezaY: 0.5, cabezaX: 0.5, ladeo: 2, rodilla: 5, rodillaD: 5 }, 620, "dormido"), C({ ...brazos([76, 66, 33], [58, 74, 43]), tronco: 8, cabezaY: 0.5, cabezaX: 0.5, ladeo: -2, rodilla: 3, rodillaD: 3 }, 620, "enamorado")],
    salida: [C({ ...brazos([46, 34, 6], [40, 34, 10]), tronco: 3 }, 200, "enamorado"), C({ ...brazos([16, 20, -6], [16, 20, -6]) }, 420, "avergonzado")] },
  // ¡Chócalas!: arma la mano y la sube.
  choca: { entrada: [C({ ...brazos(null, [30, 90, -70]), rodilla: 6, rodillaD: 6 }, 120), C(brazos(null, [20, 8, -152]), 90, "feliz", 2)],
    ciclo: [C(brazos(null, [20, 10, -148]), 400, "feliz")],
    salida: [C(brazos(null, [40, 20, -8]), 130)] },
  // De la manita: el brazo hacia su amorcito (ver _base: D o I).
  manitaD: { entrada: [C(brazos(null, [10, 14, -24]), 140)], ciclo: [C(brazos(null, [10, 12, -38]), 700, "feliz"), C({ ...brazos(null, [10, 12, -38]), cabezaGiro: 16 }, 700)] },
  manitaI: { entrada: [C(brazos([10, 14, -24], null), 140)], ciclo: [C(brazos([10, 12, -38], null), 700, "feliz"), C({ ...brazos([10, 12, -38], null), cabezaGiro: -16 }, 700)] },
  selfie: { entrada: [C(brazos(null, [30, 50, -90]), 120)], ciclo: [C({ ...brazos([44, 124, -6], [36, 40, -138]), cabezaX: -0.5 }, 600, "guino")], salida: [C(brazos([10, 30, -6], [40, 30, -8]), 140)] },
  // Recoger: se prepara, se agacha doblando rodillas, alcanza, agarra y se levanta.
  recoge: { entrada: [C({ rodilla: 20, rodillaD: 20, tronco: 8 }, 90), C({ muslo: 54, rodilla: 96, musloD: 54, rodillaD: 96, tronco: 28, ...brazos([20, 20, 0], [60, 10, 0]) }, 180), C({ muslo: 54, rodilla: 96, musloD: 54, rodillaD: 96, tronco: 28, ...brazos([20, 20, 0], [56, 30, 2]) }, 200, "habla"), C({ muslo: 26, rodilla: 40, musloD: 26, rodillaD: 40, tronco: 12, ...brazos([10, 20, 0], [30, 60, 6]) }, 120), C({ rodilla: 6, rodillaD: 6, ...brazos(null, [12, 40, 4]) }, 100)] },
  // Come: la mano a la boca, muerde y mastica.
  come: { ciclo: [C(brazos(null, [66, 128, 26]), 320, "come"), C(brazos(null, [60, 120, 24]), 160, "habla"), C(brazos(null, [40, 96, 18]), 300, "feliz"), C({ ...brazos(null, [40, 96, 18]), cabezaY: 0.5 }, 220)] },
  // Platica (mientras tiene un globito): la boca se mueve y la mano acompaña.
  platica: { ciclo: [C(brazos(null, [24, 50, -6]), 160, "habla"), C(brazos(null, [26, 60, -8]), 140), C({ ...brazos(null, [30, 70, -12]), cabezaX: 0.5 }, 160, "habla"), C(brazos(null, [26, 58, -8]), 200)] },
  // Lo de las necesidades: la pancita que suena, el suspiro y las ganas de ir al baño.
  panza: { entrada: [C({ ...brazos([24, 80, 32], [24, 80, 32]), tronco: 6 }, 500, "triste"), C(brazos([10, 30, 6], [10, 30, 6]), 140)] },
  suspiro: { entrada: [C({ cabezaY: -0.5, ...brazos([0, 10, -8], [0, 10, -8]) }, 500, "dormido"), C({ tronco: 6, cabezaY: 0.5 }, 700, "triste")] },
  apurado: { ciclo: [C({ muslo: 8, rodilla: 14, ...brazos([20, 60, 20], [20, 60, 20]) }, 120, "sorpresa"), C({ musloD: 8, rodillaD: 14, ...brazos([20, 60, 20], [20, 60, 20]) }, 120, "sorpresa", 1)] },
  aterriza: { entrada: [C({ muslo: 30, rodilla: 56, musloD: 30, rodillaD: 56, tronco: 8, ...brazos([20, 30, -30], [20, 30, -30]) }, 140, "sorpresa"), C({ rodilla: 12, rodillaD: 12 }, 120)] },
  // Cosquillas (quien las hace): se inclina hacia su amorcito con las dos manos y mueve los dedos rapidito.
  cosquillas: { entrada: [C({ ...brazos([30, 60, 10], [30, 60, 10]), tronco: 4 }, 100, "feliz")],
    ciclo: [C({ ...brazos([52, 40, 14], [44, 56, 10]), tronco: 8, rodilla: 6, rodillaD: 6 }, 75, "sonriente"), C({ ...brazos([44, 56, 10], [52, 40, 14]), tronco: 8, rodilla: 6, rodillaD: 6, cabezaY: 0.5 }, 75, "sonriente")],
    salida: [C(brazos([14, 30, 4], [14, 30, 4]), 120)] },
  // Empujar el columpio: se echa para atrás (prepara), empuja con los brazos estirados dando un paso, y regresa.
  empuja: { entrada: [C({ ...brazos([30, 100, 6], [30, 100, 6]), tronco: -3, rodilla: 8, rodillaD: 8 }, 160), C({ ...brazos([78, 8, 6], [78, 8, 6]), tronco: 14, muslo: 26, rodilla: 18, rodillaD: 10 }, 110, "feliz"), C({ ...brazos([82, 4, 6], [82, 4, 6]), tronco: 16, muslo: 28, rodilla: 20, rodillaD: 12 }, 500, "feliz")],
    salida: [C({ ...brazos([30, 40, 4], [30, 40, 4]), tronco: 4, muslo: 8, rodilla: 6 }, 140), C(brazos([8, 16, -4], [8, 16, -4]), 120)] },
  // El besito de los dos (de frente uno al otro): se inclinan, cierran los ojitos y se quedan tantito, meciéndose.
  beso: { entrada: [C({ tronco: 4, ...brazos([14, 30, 4], [14, 30, 4]) }, 120, "feliz"), C({ tronco: 9, rodilla: 4, rodillaD: 4, ...brazos([20, 40, 10], [20, 40, 10]) }, 160, "besito")],
    ciclo: [C({ tronco: 10, rodilla: 4, rodillaD: 4, ...brazos([20, 44, 12], [20, 44, 12]) }, 500, "besito"), C({ tronco: 10, rodilla: 4, rodillaD: 4, ladeo: 1, ...brazos([20, 44, 12], [20, 44, 12]) }, 400, "besito")],
    salida: [C({ tronco: 3, ...brazos([10, 20, 4], [10, 20, 4]) }, 140, "avergonzado"), C({ tronco: 1 }, 700, "avergonzado")] },
};
/** El mismo clip del otro lado del cuerpo (para usar la mano que queda del lado de su amorcito). */
const espejo = (clip) => {
  const sw = (p) => ({ ...p, brazoI: p.brazoD, brazoD: p.brazoI, codoI: p.codoD, codoD: p.codoI, juntaI: p.juntaD, juntaD: p.juntaI, muslo: p.musloD, musloD: p.muslo, rodilla: p.rodillaD, rodillaD: p.rodilla, ladeo: -p.ladeo || 0, ...(p.cabezaGiro ? { cabezaGiro: -p.cabezaGiro } : {}), ...(p.cabezaX ? { cabezaX: -p.cabezaX } : {}) });
  const f = (L) => L && L.map((c) => ({ ...c, p: sw(c.p) }));
  return { ...clip, entrada: f(clip.entrada), ciclo: f(clip.ciclo), salida: f(clip.salida) };
};
CLIPS.miraD = CLIPS.mira; CLIPS.miraI = espejo(CLIPS.mira); CLIPS.pesoI = espejo(CLIPS.peso); CLIPS.peloI = espejo(CLIPS.pelo); CLIPS.tocaI = espejo(CLIPS.toca);
Object.assign(CLIPS, clips127({ C, brazos }));   // (Fase 127)
CLIPS.chocaD = CLIPS.choca; CLIPS.chocaI = espejo(CLIPS.choca);
const GESTO = { saluda: "saluda", baila: "baila", brinca: "brinca", trampolin: "trampolin", patea: "patea", tropieza: "tropieza", estornuda: "estornuda", pica: "pica", tose: "tose", ritmo: "ritmo", celular: "celular", rasca: "rasca", emociona: "emociona", frio: "frio", valsa: "valsA", valsb: "valsB", vueltaa: "vueltaA", vueltab: "vueltaB", besito: "besito", beso: "besito", volado: "volado", corazon: "corazon", aplaude: "aplaude", rie: "rie", cosquillas: "cosquillas", guino: "guino", sorpresa: "sorpresa", piensa: "piensa", estira: "estira", triste: "triste", enojado: "enojado", abrazo: "abrazo", choca: "choca", manita: "manita", selfie: "selfie", come: "come", empuja: "empuja", acaricia: "acaricia", toca: "toca", asoma: "asoma" };
/** Cuántas vueltas dura una variante del reposo. */
const VUELTAS = { balanceo: 1.8, ritmo: 2.6, frio: 2.4, calor: 2, celular: 1.6, rasca: 1.7 };
/** Lo que sigue con el dibujo de antes (sentarse con su CSS y lo que ya va de bulto en un mueble). (Fase 127: lo de
 *  limpiar, cocinar, tocar, bañarse, que lo carguen y el trampolín ya son de la malla: clips127.js.) */
const CON_DIBUJO = /\b(empujado|sentandose|levantandose|comiendo|en3d|sentado|dormido|banando|columpio)\b/;
const LOCO = new Set(["camina", "corre"]);
const JUNTOS = new Set(["selfie", "abrazo", "manita", "choca", "besito"]);
/** La carita que pone su estado (como en el dibujo: enamorado, sorpresa, contento, con sueño, con hambre o sed). */
const caraEstado = (c) => (c.contains("enamorado") ? "enamorado" : c.contains("sorpresa") ? "sorpresa" : c.contains("contento") ? "feliz" : c.contains("n-sueno") ? "dormido"
  : (c.contains("n-hambre") || c.contains("n-sed") || c.contains("n-aburrido")) && !c.contains("g-rie") && !c.contains("g-baila") ? "triste" : null);

export class Animador {
  constructor(j) { this.j = j; this.raf = 0; this.t0 = 0; this.cola = []; this.idle = 0; this.costo = 6; this._idE = 0; }
  prender() {
    const paso = (t) => {
      this.raf = requestAnimationFrame(paso);
      if (document.hidden || t - this.t0 < 30) return;
      const dt = Math.min(120, t - (this.t0 || t)); this.t0 = t;
      this._dibujados = 0;
      for (const m of [this.j.yo, this.j.suyo]) if (m?._px) this._tic(m, dt, t);
    };
    this.raf = requestAnimationFrame(paso);
  }
  apagar() { cancelAnimationFrame(this.raf); if (this.idle) (window.cancelIdleCallback || clearTimeout)(this.idle); }
  /** Se llama cada vez que se viste un monito (o cambia su ropa): prepara su modelo y su lienzo. */
  vestir(m) {
    const clave = JSON.stringify(m.ropa);
    // El lienzo va adentro del cuerpo (así su reflejo y el cuarto en 3D lo copian) y se des-voltea hacia la izquierda.
    if (!m.cuerpo.querySelector(":scope > .ca-px")) m.cuerpo.insertAdjacentHTML("beforeend", `<div class="ca-px" aria-hidden="true"><canvas width="${LW}" height="${LH}"></canvas><i class="ca-px-cosa" hidden></i></div>`);
    if (m._px?.clave === clave) return;
    const S = (m._px = { clave, M: null, cache: new Map(), base: "", fase: "", fi: 0, t: 0, dir: "S", dirT: 0, cola: [], parpadeo: 0, variante: null, varAt: 0, ultimo: null });
    // (En su propia tarea: así no se suma a lo que tarda cambiarse de ropa; mientras, se ve el dibujo de antes.)
    setTimeout(() => {
      if (m._px !== S) return;
      modelo(m.ropa).then((M) => {
        if (m._px !== S) return;
        S.M = M; S.pierna = (M.pie - M.cadera) * CEL;
        S.ciclos = { lado: [0, 0.5, 1].map((e) => cicloMarcha(M, CEL, e, 16, ZANCADA.lado)), frente: [0, 0.5, 1].map((e) => cicloMarcha(M, CEL, e, 16, ZANCADA.frente)) };
        carasExtra(M, m.ropa).catch(() => {});
        this._adelantar(m);
      }, () => {});
    }, 0);
  }
  _quitar(m) { m._px = null; m.n.classList.remove("px"); m.cuerpo.querySelector(":scope > .ca-px")?.remove(); }
  /** ¿Puede ir de pixel ahorita? (no si hace algo que sigue con el dibujo, o en máximo rendimiento). */
  _activo(m) {
    const S = m._px;
    return !!(S?.M && nivel(this.j.gfx) >= 1 && !CON_DIBUJO.test(m.n.className));
  }
  /* ── Qué toca ── */
  _base(m) {
    // (Si trae dos gestos, el de juntos manda: la selfie lleva g-saluda y g-selfie.)
    const cl = m.n.className;
    // (Fase 127) Que lo cargues, el golpe contra la pared y limpiar mandan sobre los gestos.
    if (/\bcargado\b/.test(cl)) return ["cuelga", "cargado"];
    if (/(^|\s)choca\b/.test(cl) && !/\bcamina\b/.test(cl)) return [m._vidrio ? "vidrio" : "golpe", "choca" + (m._golpes | 0)];
    const lim = /\bl-(barrer|trapear|aspirar|sacudir|regar)\b/.exec(cl);
    if (lim) return [lim[1] === "barrer" && m.lleva === "rastrillo" ? "rastrillar" : lim[1], "l-" + lim[1]];
    const gs = [...cl.matchAll(/\bg-([a-z]+)\b/g)].map((x) => x[1]);
    const g = gs.find((x) => JUNTOS.has(x)) || gs.find((x) => GESTO[x] !== undefined);
    if (g && GESTO[g] !== undefined) {
      // De la manita y chócalas: con la mano del lado de su amorcito. El besito de los dos: se inclinan uno al otro.
      const otro = this._otro(m), der = otro ? otro.gx >= m.gx : true;
      if (GESTO[g] === "manita" || GESTO[g] === "choca") return [GESTO[g] + (der ? "D" : "I"), "g-" + g];
      if (g === "besito" && otro?.n.classList.contains("g-besito") && Math.abs(otro.gx - m.gx) < 160) return ["beso", "g-besito"];
      if (GESTO[g]) return [GESTO[g], "g-" + g];
    }
    for (const k of ["recoge", "aterriza", "panza", "suspiro", "apurado"]) if (new RegExp(`\\b${k}\\b`).test(cl)) return [k, k];
    if (/\bbostezo\b/.test(cl)) return ["bosteza", "bostezo"];
    if (/\btocando\b/.test(cl)) return ["teclas", "tocando"];
    if (/\bduchando\b/.test(cl)) return ["ducha", "duchando"];
    if (/\bcocinando\b/.test(cl)) return [this.j.objs?.get(String(m.mueble || "").split(":")[0])?.d.al === "parrilla" ? "asa" : "cocina", "cocinando"];
    if (/\b(mira-comida|muerde|mastica|saborea|con-bocado|come73)\b/.test(cl)) return ["come", "come"];
    if (/\bcorre\b/.test(cl)) return ["corre", ""];
    if (/\bcamina\b/.test(cl)) return ["camina", ""];
    if (m._dialogo) return ["platica", ""];   // (Fase 128: sólo mientras habla)
    return ["quieto", ""];
  }
  /** Su amorcito, si está a la vista en el mismo cuarto. */
  _otro(m) { const o = m === this.j.yo ? this.j.suyo : this.j.yo; return o && !o.n.hidden && o.n.isConnected ? o : null; }
  /** Si hace algo CON su amorcito (abrazo, besito, chócalas, cosquillas, empujar el columpio), lo ve de tres cuartos. */
  _haciaOtro(m) {
    const c = m.n.classList, o = this._otro(m);
    if (!o || Math.abs(o.gx - m.gx) > 160) return null;
    const oc = o.n.classList;
    const juntos = c.contains("g-abrazo") || c.contains("g-choca") || c.contains("g-cosquillas") || c.contains("g-empuja") || (c.contains("g-besito") && oc.contains("g-besito")) || (c.contains("g-rie") && oc.contains("g-cosquillas"));
    return juntos ? (o.gx >= m.gx ? "SE" : "SW") : null;
  }
  _dirMeta(m) {
    const c = m.n.classList, P2 = m._paso;
    if ((c.contains("camina") || c.contains("corre")) && P2 && performance.now() - P2.t0 < P2.ms + 60) {
      const dx = P2.gx1 - P2.gx0, dy = P2.y1 - P2.y0;
      if (Math.hypot(dx, dy) > 2) return dir8((Math.atan2(dx, dy) * 180) / Math.PI);
    }
    if (m._rumbo) return m._rumbo;   // (Fase 127: el vals, el golpe, la patada)
    const h = this._haciaOtro(m);
    if (h) return h;
    const izq = m.mira < 0;
    // (Fase 127) Limpiando: de tres cuartos o de lado, viendo a donde limpia.
    if (c.contains("limpiando")) return c.contains("l-barrer") || c.contains("l-trapear") ? (izq ? "SW" : "SE") : izq ? "W" : "E";
    // (Fase 126) Al acariciar, tocar o asomarse se pone de lado, viendo a eso.
    if (c.contains("g-acaricia") || c.contains("g-toca") || c.contains("g-asoma")) return c.contains("g-toca") ? (izq ? "SW" : "SE") : izq ? "W" : "E";
    if (c.contains("atras")) return c.contains("lado") ? (izq ? "NW" : "NE") : "N";
    if (c.contains("lado")) return izq ? "W" : "E";
    return "S";
  }
  /* ── Cada tic: estado, transiciones, giro, tiempo y dibujo ── */
  _tic(m, dt, ahora) {
    const S = m._px, activo = this._activo(m);
    if (m.n.classList.contains("px") !== activo) m.n.classList.toggle("px", activo);
    if (!activo) { S.base = ""; return; }
    const quieto = reducido();
    let [base, marca] = this._base(m);
    // Variantes del reposo: de vez en cuando pasa el peso a un pie o voltea a ver a un lado.
    if (base === "quieto") {
      if (!S.varAt) S.varAt = ahora + 7000 + Math.random() * 6000;
      if (S.variante && ahora > S.varFin) { S.variante = null; S.varAt = ahora + 8000 + Math.random() * 8000; }
      if (!S.variante && ahora > S.varAt && !quieto) {
        const frente = S.dir === "S" || S.dir === "SE" || S.dir === "SW", otro = this._otro(m), cerca = otro && Math.abs(otro.gx - m.gx) < 300 && Math.random() < 0.6 ? (otro.gx > m.gx ? "miraD" : "miraI") : null;
        const op = frente && !m.lleva ? [cerca || "mira", cerca || "miraI", "peso", "pesoI", "pelo", "peloI", "ropa", "balanceo", "rasca", ...this._ocio(m)] : frente ? [cerca || "mira", "miraI", "peso"] : ["peso", "pesoI"];
        S.variante = op.filter((x) => x !== S.varAnt)[Math.floor(Math.random() * (op.length - 1))] || "peso"; S.varAnt = S.variante;
        const v = CLIPS[S.variante]; S.varFin = ahora + [...(v.entrada || []), ...(v.ciclo || [])].reduce((a, f) => a + f.ms, 0) * (VUELTAS[S.variante] || 1);
      }
      if (S.variante) { base = S.variante; marca = "v"; }
      // (Fase 126) Algo le llamó la atención: lo voltea a ver (si está de espaldas o de lado de más, no se retuerce).
      const Q = S.interes;
      // (Fase 127) Primero van los ojos y un ratito después la cabeza, como uno.
      const v0 = Q && ahora < Q.hasta && Math.abs(Q.gx - m.gx) > 24;
      if (v0 && /^S/.test(S.dir) && ahora - Q.desde > 210) { base = Q.gx > m.gx ? "miraD" : "miraI"; marca = "i"; S.variante = null; }
      // Y de vez en cuando los ojos se van solos a un lado (sin mover la cabeza).
      if (!S.ojosAt) S.ojosAt = ahora + 2500 + Math.random() * 5000;
      if (ahora > S.ojosAt) { S.ojos = { lado: Math.random() < 0.5 ? "D" : "I", hasta: ahora + 380 + Math.random() * 900 }; S.ojosAt = S.ojos.hasta + (Math.random() < 0.3 ? 150 : 3500 + Math.random() * 6000); }
      S.mirada = S.dir !== "S" ? null : v0 ? (Q.gx > m.gx ? "D" : "I") : S.ojos && ahora < S.ojos.hasta && !S.variante ? S.ojos.lado : null;
      // Al darse la vuelta (de un cuarto de giro para arriba) da sus pasitos.
      const falta = (ANILLO.indexOf(this._dirMeta(m)) - ANILLO.indexOf(S.dir) + 8) % 8;
      if (!quieto && Math.min(falta, 8 - falta) >= 2) S.giraHasta = ahora + 270;
      if (S.giraHasta && ahora < S.giraHasta && !LOCO.has(S.base)) { base = "gira"; marca = "g"; S.variante = null; }
    } else { S.variante = null; S.varAt = 0; S.mirada = null; }
    S.capaK = capaDe(this.j, m, S, base, ahora);
    // Cambió de acción: transición (arrancar, frenar, la salida del gesto) y luego la entrada de la nueva.
    if (base !== S.base || marca !== S.marca) {
      const antes = S.base, clipAntes = CLIPS[antes];
      S.cola = [];
      if (LOCO.has(base) && !LOCO.has(antes)) {
        const kq = S.capaK; S.capaK = "";   // (la capa se le pone después, al cuadro ya mezclado)
        // Arrancar: pasa el peso a la pierna que se queda, se inclina y despega el talón de la otra; luego el paso.
        S.marcha = { u: 0.72, e: base === "corre" ? 0.5 : 0, pies: [true, true], giro: GIRO_CENTRO[S.dir] || 0 };
        const f0 = this._enMarcha(S, S.marcha);
        S.cola.push({ p: { ...mezclaPose(CLIPS.quieto.ciclo[0].p, f0.p, 0.4), tronco: (f0.p.tronco || 0) - 3, peloY: 0 }, ms: 90, cara: null, alza: 0 });
        S.capaK = kq;
      } else if (!LOCO.has(base) && LOCO.has(antes) && S.ultimoMarcha) {
        // Frenar: el último paso se completa, el cuerpo sigue tantito por inercia (corriendo, primero se frena) y se asienta.
        // (Las piernas, si iban giradas hacia donde avanzaba, regresan poco a poco con el cuerpo.) Sale del cuadro del paso
        // más cercano de cuatro (pisando, pasando, pisando, pasando): así los cuadros de frenar se repiten y se guardan.
        const kq = S.capaK; S.capaK = "";
        const G = S.marcha, q4 = G ? { ...G, u: Math.round(G.u * 4) / 4 } : null, ult = q4 ? this._enMarcha(S, q4, S.ultimoMarcha.dirGiro || S.dir) : S.ultimoMarcha;
        const gi = ult.giro || 0, fs = frenar(S.M, CEL, ult, CLIPS.quieto.ciclo[0].p, (G?.e ?? 0) > 0.6);
        S.cola.push(...fs.map((x, i) => ({ ...x, cara: null, alza: 0, giro: Math.round((gi * (1 - (i + 1) / fs.length)) / GIRO_PASO) * GIRO_PASO, dirGiro: ult.dirGiro })));
        S.capaK = kq;
      }
      else if (clipAntes?.salida && S.fase !== "fin" && !LOCO.has(base)) S.cola.push(...clipAntes.salida);
      // Entre caminar y correr (o al voltear) sigue en su paso.
      const sigue = LOCO.has(base) && LOCO.has(antes);
      S.base = base; S.marca = marca;
      if (!sigue) { S.fase = S.cola.length ? "cola" : "entrada"; S.fi = 0; S.t = 0; }
      if (S.fase === "entrada" && !CLIPS[base]?.entrada) S.fase = "ciclo";
    }
    // Voltear: pasa por las direcciones de en medio (un paso cada 55 ms), no de golpe.
    const meta = this._dirMeta(m);
    if (meta !== S.dir) {
      S.dirT += dt;
      if (S.dirT >= (S.base === "gira" ? 78 : 55) || quieto) {
        S.dirT = 0;
        const a = ANILLO.indexOf(S.dir), b = ANILLO.indexOf(meta), d = (b - a + 8) % 8;
        S.dir = quieto ? meta : ANILLO[(a + (d <= 4 ? 1 : 7)) % 8];
      }
    } else S.dirT = 0;
    // (Fase 115) Caminando o corriendo: la fase del paso avanza con lo que de veras avanzó EN LA PANTALLA (así el pie de
    // apoyo se queda quieto en el piso aunque vaya frenando), y entre caminar y correr pasa por el trote.
    if (LOCO.has(S.base) && S.fase !== "cola" && S.ciclos) {
      const G = S.marcha || (S.marcha = { u: 0.72, e: S.base === "corre" ? 1 : 0, pies: [true, true], giro: GIRO_CENTRO[S.dir] || 0 });
      const meta = S.base === "corre" ? 1 : 0;
      G.e += Math.sign(meta - G.e) * Math.min(Math.abs(meta - G.e), dt / 420);
      if (!quieto) {
        const cl = S.ciclos[claseDir(S.dir)], D = cl[0].D + (cl[2].D - cl[0].D) * G.e;
        G.u = (G.u + this._avance(m, G, S.dir) / D) % 1;
      }
      const fr = this._enMarcha(S, G);
      // Los pasos suenan cuando un pie toca el piso.
      if (!quieto && (m.quien === "yo" || this.j._visible?.(m))) for (const k of [0, 1]) if (fr.pies[k] && !G.pies[k]) { try { this.j.sonar(m._piso === "pasto" ? "pasto" : k ? "paso2" : "paso", { tono: m._piso === "pasto" ? 0.9 + Math.random() * 0.25 : 1, volumen: (m.quien === "yo" ? 0.9 : 0.5) * (G.e > 0.6 ? 1.1 : 1) }); } catch (e) { /* sin sonido */ } }
      G.pies = fr.pies;
      S.ultimoMarcha = fr;
      const caraM = this._carita(S, caraEstado(m.n.classList) || this._emo(S, ahora), ahora, quieto);
      this._mostrar(m, S, fr, caraM, S.dir);
      return;
    }
    // El tiempo: cada cuadro dura lo suyo.
    const clip = CLIPS[S.base] || CLIPS.quieto;
    const lista = () => (S.fase === "cola" ? S.cola : S.fase === "entrada" ? clip.entrada || [] : S.fase === "ciclo" ? clip.ciclo || [] : []);
    let L = lista();
    if (!quieto) {
      S.t += dt;
      for (let vueltas = 0; vueltas < 12; vueltas++) {
        L = lista();
        if (!L.length) { if (S.fase === "cola") { S.fase = clip.entrada ? "entrada" : clip.ciclo ? "ciclo" : "fin"; S.fi = 0; continue; } if (S.fase === "entrada") { S.fase = clip.ciclo ? "ciclo" : "fin"; S.fi = 0; continue; } break; }
        const dur = this._ms(m, clip, L[S.fi]);
        if (S.t < dur) break;
        S.t -= dur;
        if (S.fi < L.length - 1) S.fi++;
        else if (S.fase === "cola") { S.fase = clip.entrada ? "entrada" : "ciclo"; S.fi = 0; }
        else if (S.fase === "entrada") { if (clip.ciclo) { S.fase = "ciclo"; S.fi = 0; } else { S.fase = "fin"; S.t = 0; break; } }
        else if (S.fase === "ciclo") S.fi = 0;
        else break;
      }
      L = lista();
    } else if (S.fase !== "ciclo" && clip.ciclo) { S.fase = "ciclo"; S.fi = 0; L = clip.ciclo; }
    // Lo que se ve: el cuadro de ahora, o el último del gesto que ya terminó (se queda en su pose final).
    let fr = L[Math.min(S.fi, L.length - 1)];
    if (!fr) fr = clip.entrada ? clip.entrada[clip.entrada.length - 1] : CLIPS.quieto.ciclo[0];
    // Su carita: la del gesto, si no la de su estado (enamorado gana a la sonrisa, como en el dibujo), y si no, parpadea
    // a ratos distintos.
    let cara = fr.cara;
    const est = caraEstado(m.n.classList);
    if (est === "enamorado" && (!cara || cara === "feliz" || cara === "habla")) cara = est;
    else if (est && !cara) cara = est;
    cara = cara || this._emo(S, ahora);
    // (Fase 127) Lo que pasa justo en este cuadro (el polvo de la escoba, el golpe, la patada…): lo hace reacciones.js.
    const kEv = S.fase + S.fi + S.base + S.marca; if (S.evK !== kEv) { S.evK = kEv; if (fr.ev && !quieto) try { this.j.reacciones?.delClip(m, fr.ev); } catch (e) { /* sin su efecto */ } }
    fr = conCapa(S, fr);
    if (!quieto) fr = this._enMedio(S, fr, dt);
    this._mostrar(m, S, fr, m._habla && (!fr.cara || fr.cara === "habla") ? (S.caraAnt = m._habla) : this._carita(S, cara, ahora, quieto), S.dir);
  }
  /**
   * (Fase 116) La carita de ahorita, con vida: parpadea de verdad (a la mitad, cerrado, a la mitad: 45 + 75 + 45 ms, a
   * ratos distintos y a veces dos veces seguidas) y, al cambiar de emoción, los ojos pasan por la mitad (como cuando
   * uno parpadea al cambiar de cara) en vez de brincar de una forma a otra. Si cambia muy seguido (hablando, riendo) no.
   */
  _carita(S, cara, ahora, quieto) {
    const c = cara || "normal";
    if (quieto) { S.caraAnt = c; return c; }
    // El cambio de emoción.
    if (c !== S.caraAnt) {
      const antes = S.caraAnt, duro = ahora - (S.caraDesde || 0);
      S.caraAnt = c; S.caraDesde = ahora;
      if (antes && duro > 250 && !mismosOjos(antes, c)) S.caraPaso = ahora + 60;
    }
    if (S.caraPaso && ahora < S.caraPaso) return "medio";
    // El parpadeo (sólo con los ojos abiertos de siempre).
    if (cara) return c;
    if (!S.parpadeo) S.parpadeo = ahora + 1800 + Math.random() * 3500;
    const t = ahora - S.parpadeo;
    if (t >= 0) {
      if (t < 45) return "medio";
      if (t < 120) return "dormido";
      if (t < 165) return "medio";
      S.parpadeo = ahora + (Math.random() < 0.18 ? 140 : 2400 + Math.random() * 4200);
    }
    return S.mirada && S.M.cabezas.frente["ojos" + S.mirada] ? "ojos" + S.mirada : "normal";
  }
  /** (Fase 126) La carita que le dejó algo que pasó (si todavía le dura). */
  _emo(S, ahora) { return S.emo && ahora < S.emo.hasta ? S.emo.cara : null; }
  /** (Fase 126) Siente algo un ratito: "feliz", "sorpresa", "enamorado", "triste", "avergonzado"… */
  siente(m, cara, ms = 1500) { if (m?._px) m._px.emo = { cara, hasta: performance.now() + ms }; }
  /** (Fase 126) Voltea a ver hacia ese lugar del mundo un ratito (si está quieto). */
  mirar(m, gx, ms = 1600) { if (m?._px && !reducido()) m._px.interes = { gx, desde: performance.now(), hasta: performance.now() + ms }; }
  /** (Fase 127) Lo que se le antoja hacer parado según dónde está y qué pasa: con música lleva el ritmo, afuera de noche
   *  se abraza del frío, al sol se echa aire, con sueño bosteza tapándose la boca, y a ratos ve su celular. */
  _ocio(m) {
    const j = this.j, L = [], c = enCuarto(m.gx).c;
    if ([...(j.musicas?.keys?.() || [])].some((id) => j.objs.get(id)?.o.c === c)) L.push("ritmo", "ritmo", "ritmo", "ritmo");
    if (haceFrio(j, m)) L.push("frio", "frio", "frio"); else if (haceCalor(j, m)) L.push("calor", "calor");
    if (j.esNoche?.() || m.n.classList.contains("n-sueno")) L.push("bosteza", "bosteza");   // (Fase 128: estornudar ya no es al azar, es por el polvo: polvo.js)
    if (m !== j.yo || Math.random() < 0.6) L.push("celular");
    return L;
  }
  /**
   * (Fase 126) El cuadro de en medio que toca: del último cuadro clave a éste, y al llegar, tres cuadritos en que el pelo y
   * la falda se asientan. Son siempre los mismos para el mismo par de poses: se dibujan una vez y se guardan.
   */
  _enMedio(S, fr, dt) {
    let T = S.tw;
    if (!T || T.fr !== fr) {
      const antes = T?.visto || S.ultimoMarcha || null, limpio = T && T.listo ? T.fr : null, de = limpio || antes;
      T = S.tw = { fr, de, t: 0, listo: false, visto: fr };
      const paso = this.costo < 9 ? 42 : this.costo < 16 ? 62 : this.costo < 26 ? 90 : 0;
      T.dur = de && paso ? Math.min(fr.ms * 0.78, 230) : 0; T.n = paso ? Math.round(T.dur / paso) : 0;
      if (T.n < 1 || de?.suelo != null) T.n = 0;
      if (de) { const q = arrastre(de.p, fr.p, (fr.alza || 0) - (de.alza || 0)); T.peso = Math.max(Math.abs(q.lado), Math.abs(q.sube), Math.abs(q.frente)); T.q = q; }
      T.cu = [];
    } else T.t += dt;
    if (!T.n) { T.listo = true; return (T.visto = fr); }
    const u = T.t / T.dur;
    if (u < 1) {
      const i = Math.min(T.n, Math.floor(u * T.n) + 1); if (i >= T.n) { T.visto = fr; return fr; }
      const A = T.de, k = i / T.n, [pa, pb] = (T.par ||= emparejar(S.M, A.p, fr.p, huesosEn)); return (T.visto = T.cu[i] ||= { p: entre(pa, pb, k, (fr.alza || 0) - (A.alza || 0), fr.ms < 260), ms: 40, cara: fr.cara, alza: Math.round((A.alza || 0) + ((fr.alza || 0) - (A.alza || 0)) * suaviza(k)) });
    }
    T.listo = true;
    // Se asienta: el pelo y la falda siguen de largo, regresan y se quedan.
    const s = Math.floor((T.t - T.dur) / 85);
    if (T.peso > 0.45 && s < 3 && fr.ms - T.dur > (s + 1) * 85) return (T.visto = T.cu["a" + s] ||= { p: conArrastre(fr.p, T.q, [-1, 0.6, -0.3][s]), ms: 85, cara: fr.cara, alza: fr.alza });
    return (T.visto = fr);
  }
  /** Cuánto dura un cuadro. */
  _ms(m, clip, fr) { return fr.ms; }
  /**
   * (Fase 115) Cuánto avanzó el pie de apoyo desde el tic de antes, para que se quede FIJO en el piso. Se mide en la
   * pantalla: dónde se ve el monito ahorita (con la curva de verdad del tramo, parejo o frenando) contra dónde se veía,
   * pasado a pixeles de su dibujo (que va a la escala de su hondura), y se proyecta en hacia dónde pisan sus piernas
   * en el dibujo (la hondura del dibujo se aplana con ELEV).
   */
  _avance(m, G, dir) {
    const P = m._paso;
    if (!P || !(P.ms > 0)) { G.vAnt = null; return 0; }
    const q = qPaso(P, (performance.now() - P.t0) / P.ms);
    const gx = P.gx0 + (P.gx1 - P.gx0) * q, y = P.y0 + (P.y1 - P.y0) * q;
    const v = this.j._vista ? this.j._vista(gx, y, y) : { x: gx, y };
    const esc = (P.e0 != null ? P.e0 + (P.e1 - P.e0) * q : parseFloat(m.n.style.getPropertyValue("--prof")) || 1) * (m.alto || 1);
    const a = G.vAnt; G.vAnt = v;
    if (!a) return 0;
    const dx = (v.x - a.x) / esc, dy = (v.y - a.y) / esc;
    if (Math.hypot(dx, dy) > 60) return 0;   // (brincó: cambió de cuarto o lo pusieron en otro lado)
    // Hacia dónde pisan las piernas (por cada pixel que avanza el cuerpo en el dibujo) y cuánto giran.
    G.giro = GIRO_CENTRO[dir] || 0;
    const psi = ((YAW[dir] + G.giro) * Math.PI) / 180, fx = Math.sin(psi), fy = ELEV_GIRO * Math.cos(psi);
    return Math.max(0, (dx * fx + dy * fy) / (fx * fx + fy * fy));
  }
  /** (Fase 115) El cuadro del ciclo que toca: caminar, trotar o correr según la energía, en la fase de ahora (el más
   *  cercano: así lo que se adelanta o se atrasa el pie entre cuadro y cuadro queda repartido). */
  _enMarcha(S, G, dir = S.dir) {
    const cl = S.ciclos[claseDir(dir)], ci = cl[G.e < 0.25 ? 0 : G.e < 0.75 ? 1 : 2];
    const fr0 = ci.cuadros[Math.round((((G.u % 1) + 1) % 1) * ci.N) % ci.N], fr = conCapa(S, fr0);
    return G.giro ? { ...fr, giro: G.giro, dirGiro: dir } : fr;
  }
  /* ── Dibujar ── */
  _cuadro(m, S, fr, cara, dir, gb = false, ultimo = null) {
    // (Fase 115) El pelo se queda atrás de hacia donde avanza (en la pantalla: según hacia dónde ve).
    let pose = fr.pelo ? { ...fr.p, peloX: Math.round(-Math.sin((YAW[dir] * Math.PI) / 180) * fr.pelo) } : fr.p;
    // (Las piernas giradas hacia donde avanza, sólo en la dirección para la que se calculó: en el 3D se ve desde otro lado.)
    if (fr.giro && fr.dirGiro === dir) pose = { ...pose, pelvis: (pose.pelvis || 0) + fr.giro, torsion: (pose.torsion || 0) + Math.round(fr.giro * 0.3) };
    // (Fase 129) Afuera, el viento le mueve el pelo y la falda (viento.js dice cuánto le toca a cada quien).
    if (m._aire && !gb) pose = conViento(pose, m._aire, dir);
    const k = (gb ? "3|" : "") + dir + "|" + cara + "|" + (fr.suelo != null ? fr.suelo.toFixed(1) + "|" : "") + JSON.stringify(pose);
    let c = S.cache.get(k);
    if (c) return c;
    if (this._dibujados >= 1 && (ultimo || S.ultimo)) return null;   // (uno nuevo por tic; mientras, el de antes)
    this._dibujados++;
    const t0 = performance.now(), im = pintar(S.M, resolver(S.M, pose, huesosEn), { clave: "px" + S.clave, g: 0, yaw: YAW[dir], ancla: [0, 0, 0], ancla3d: "cadera", cel: CEL, cara, sinUrl: true, efimero: true, manos: true, pies: true, gb });
    this.costo = this.costo * 0.9 + (performance.now() - t0) * 0.1;   // (lo que tarda aquí un cuadro: de eso depende cuántos hay en medio)
    // (Fase 115) El piso: donde dice el paso (corriendo, en el aire, queda abajo) o, si no, la suela más baja. Antes era
    // el pixel más bajo del dibujo: de lado el pie de adelante y el de atrás quedan a distinta hondura, el «piso»
    // brincaba de uno al otro y el cuerpo subía y bajaba disparejo (parecía que renqueaba).
    const piso = fr.suelo != null ? fr.suelo : Math.max(im.pieI?.[2] ?? -1e9, im.pieD?.[2] ?? -1e9), fila = (piso - im.y) / CP;
    const pies = [im.pieI, im.pieD].map((P2, i) => (P2 ? { x: (P2[0] - im.x) / CP, y: (P2[1] - im.y) / CP, toca: fr.pies ? fr.pies[i] : P2[2] > piso - 0.6 * CEL } : null));
    c = { cv: im.cv, x: Math.round(im.x / CP), fila, y: im.y, manoD: im.manoD, pies, pbr: im.pbr };
    S.cache.set(k, c);
    if (S.cache.size > (gb ? 360 : 700)) S.cache.delete(S.cache.keys().next().value);
    return c;
  }
  /** (Fase 125) ¿El 3D puede usar su malla ahorita? (no si hace algo que sigue con el dibujo) */
  puede3d(m) { return !!(m._px?.M && m._px.ahora && m._px.base && this._activo(m)); }
  /** (Fase 125) El cuadro de ahorita visto desde la cámara del 3D (`psi`, grados), con sus mapas para la luz PBR. */
  cuadro3d(m, psi) {
    const S = m._px, A = S.ahora;
    this._dibujados = 0;
    const c = this._cuadro(m, S, A.fr, A.cara, dir8(psi), true, S.ultimo3) || S.ultimo3;
    if (!c) return null;
    S.ultimo3 = c;
    return { c, alza: A.fr.alza || 0, cp: CP };
  }
  /** (Fase 126) Hacia dónde ve ahorita, en grados (0: de frente, 90: a la derecha). */
  rumbo(m) { return ANILLO.indexOf(m._px.dir) * 45; }
  /** (Fase 126) Lo que se ve de él en un espejo (espejos.js): su cuadro de ahorita visto desde el otro lado, con su luz. */
  cuadroEspejo(m, psi = null) {
    const S = m._px, A = S?.ahora; if (!A || !S.M || !this._activo(m)) return null;
    if (psi != null) {   // (en el 3D: visto desde el otro lado de la cámara; la luz la pone el motor)
      const g = this._dibujados; this._dibujados = 0; const c = this._cuadro(m, S, A.fr, A.cara, dir8(psi + 180), true, S.ultimoE3) || S.ultimoE3; this._dibujados = g; if (!c) return null;
      S.ultimoE3 = c; return { im: c.cv, id: 0, sx: 0, sy: 0, sw: c.cv.width, sh: c.cv.height, x: c.x * CP, y: -(Math.round(c.fila) + (A.fr.alza || 0)) * CP, w: c.cv.width * CP, h: c.cv.height * CP };
    }
    const luz = this.j.luz2d?.on ? this.j.luz2d : null, g = this._dibujados; this._dibujados = 0;
    const c = this._cuadro(m, S, A.fr, A.cara, ANILLO[(ANILLO.indexOf(S.dir) + 4) % 8], !!luz, S.ultimoE) || S.ultimoE; this._dibujados = g;
    if (!c) return null;
    S.ultimoE = c;
    const id = (c.idE ||= ++this._idE) + "|" + (luz ? luz.claveMono(m) : "");
    if (S.idE !== id) {   // (alumbrado una sola vez: se queda en su lienzo)
      S.idE = id; const o = luz ? luz.mono(m, c, CP) : c.cv, z = (S.lzE ||= document.createElement("canvas")); z.width = o.width; z.height = o.height; z.getContext("2d").drawImage(o, 0, 0);
    }
    return { im: S.lzE, id, sx: 0, sy: 0, sw: S.lzE.width, sh: S.lzE.height, x: c.x * CP, y: -(Math.round(c.fila) + (A.fr.alza || 0)) * CP, w: S.lzE.width * CP, h: S.lzE.height * CP };
  }
  _mostrar(m, S, fr, cara, dir) {
    // (Fase 125) Con el 3D abierto y su motor PBR, el 3D pide el cuadro que toca (aquí sólo se le avisa si cambió).
    const v3 = this.j.vista3d;
    if (S.ahora?.fr !== fr || S.ahora.cara !== cara) { S.ahora = { fr, cara }; if (v3?.abierta && v3.motor) v3.sucio = true; }
    if (v3?.motor && this.puede3d(m) && this.j.raiz?.classList.contains("vista3d-quieta")) return;
    // (Fase 125) Alumbrado con sus mapas PBR donde va parado (de Equilibrado para arriba).
    const luz = this.j.luz2d?.on ? this.j.luz2d : null, kl = luz ? luz.claveMono(m) : "";
    const c = this._cuadro(m, S, fr, cara, dir, !!luz) || S.ultimo;
    if (!c) return;
    S.ultimo = c;
    const tx = 40 + c.x, ty = PISO - Math.round(c.fila) - (fr.alza || 0);
    const clave = c.cv === S.pintado?.cv && tx === S.pintado.tx && ty === S.pintado.ty && kl === S.pintado.kl;
    const lienzos = [...m.cuerpo.querySelectorAll(":scope > .ca-px > canvas")], propios = lienzos.length;
    if (m.reflejo) lienzos.push(...m.reflejo.querySelectorAll(":scope > .ca-px > canvas"));
    if (!clave || lienzos.some((l) => !l._px)) {
      const lit = luz ? luz.mono(m, c, CP) : c.cv;
      lienzos.forEach((l, i) => { const x = l.getContext("2d"); x.clearRect(0, 0, LW, LH); if (i < propios) this._sombras(x, c, tx, ty); x.drawImage(lit, tx, ty); l._px = 1; });
      // (Fase 115) La sombra del cuerpo se achica y se aclara cuando va en el aire (despega y aterriza). Se le pone sólo
      // a la sombra (en todo el monito, cada cambio recalculaba los estilos de todo su dibujo) y en pasitos de 0.04.
      const alto = fr.alto != null && S.ciclos ? Math.max(0, fr.alto - S.ciclos.lado[0].Gmed) : (fr.alza || 0) / 4;
      const ks = (Math.round((1 - Math.min(1, alto / 1.6) * 0.22) * 25) / 25).toFixed(2);
      const sb = m._pxsN?.isConnected ? m._pxsN : (m._pxsN = m.cuerpo.querySelector(".ca-sombra"));
      if (sb && sb._pxs !== ks) { sb._pxs = ks; sb.style.setProperty("--pxs", ks); }
      S.pintado = { cv: c.cv, tx, ty, kl };
      // Lo que trae en la mano, en su mano (si el dibujo de antes trae algo en .ca-mano-cosa).
      this._cosa(m, c, ty);
    }
    // En el cuarto en 3D: su dirección vista desde la cámara.
    const D = this.j.vista3d?.doms?.get(m), l3 = D?.n?.isConnected ? D.n.querySelector(".ca-px canvas") : null;
    if (l3 && D.psi != null) {
      const d3 = dir8(D.psi);
      const c3 = this._cuadro(m, S, fr, cara, d3) || c, t3x = 40 + c3.x, t3y = PISO - Math.round(c3.fila) - (fr.alza || 0);
      if (l3._cv !== c3.cv || l3._t !== t3x + "," + t3y) { const x = l3.getContext("2d"); x.clearRect(0, 0, LW, LH); this._sombras(x, c3, t3x, t3y); x.drawImage(c3.cv, t3x, t3y); l3._cv = c3.cv; l3._t = t3x + "," + t3y; }
    }
  }
  /** (Fase 115) La sombrita de cada pie que está pisando (la del que va en el aire no está): un óvalo de pixeles. */
  _sombras(x, c, tx, ty) {
    if (!c.pies) return;
    x.fillStyle = "rgba(52, 30, 64, .32)";
    for (const p of c.pies) {
      if (!p?.toca) continue;
      const px = Math.round(tx + p.x), py = Math.round(ty + p.y);
      x.fillRect(px - 3, py - 1, 7, 2); x.fillRect(px - 2, py + 1, 5, 1);
    }
  }
  _cosa(m, c, ty) {
    // (La de su reflejo en el piso brillante también: si no, se quedaba donde estaba al copiarse.)
    const ns = [m.cuerpo, m.reflejo].map((r) => r?.querySelector(":scope > .ca-px > .ca-px-cosa")).filter(Boolean), fuente = m.cuerpo.querySelector(".ca-mano-cosa");
    if (!ns.length) return;
    const html = m.lleva && fuente ? fuente.innerHTML : "";
    // De la posición de su manita (en el dibujo de bulto) a la caja del monito.
    const hx = c.manoD ? 44 + c.manoD[0] : 0, hy = c.manoD ? Y0 + (ty + (c.manoD[1] - c.y) / CP) * CP : 0;
    for (const n of ns) {
      if (!html || !c.manoD) { if (!n.hidden) n.hidden = true; continue; }
      if (n._html !== html) { n.innerHTML = html; n._html = html; const sv = n.querySelector("svg"); if (sv) { sv.removeAttribute("x"); sv.removeAttribute("y"); sv.setAttribute("width", "100%"); sv.setAttribute("height", "100%"); } }
      if (n.hidden) n.hidden = false;
      n.style.left = (hx - 12).toFixed(1) + "px"; n.style.top = (hy - 14).toFixed(1) + "px";
    }
  }
  /** Mientras el teléfono no hace nada, se adelantan los cuadros de caminar (las ocho direcciones) y de estar quieto. */
  _adelantar(m) {
    const S = m._px, lista = [];
    for (const fr of CLIPS.quieto.ciclo) lista.push([fr, "S"]);
    // (Fase 115) Caminar y correr en las ocho direcciones, con las piernas giradas como pisan en el centro de cada una.
    if (S.ciclos) for (const k of [0, 2]) for (const d of ANILLO) for (const fr of S.ciclos[claseDir(d)][k].cuadros) lista.push([GIRO_CENTRO[d] ? { ...fr, giro: GIRO_CENTRO[d], dirGiro: d } : fr, d]);
    for (const d of ["E", "W", "SE", "SW"]) lista.push([CLIPS.quieto.ciclo[0], d]);
    const pide = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 12 }), 60));
    const uno = (deadline) => {
      this.idle = 0;
      if (m._px !== S || !this.j.vivo) return;
      while (lista.length && deadline.timeRemaining() > 8) {
        const [fr, d] = lista.shift(), g = this._dibujados;
        this._dibujados = 0; this._cuadro(m, S, fr, "normal", d, !!this.j.luz2d?.on); this._dibujados = g;
      }
      if (lista.length) this.idle = pide(uno);
    };
    this.idle = pide(uno);
  }
}

/** (Para revisar las poses fuera del juego: herramientas y pruebas.) */
export { CLIPS, YAW, BASE };
