/**
 * (Fase 131) EL TRAZO DEL MUNDO: dónde va cada cosa. Lo usan el horno del mapa (herramientas/mundo/mapa.mjs) y el juego.
 * Metros: x hacia el este, z hacia el sur, y hacia arriba; tu casa está en (0, 0) viendo al sur y el mar es y = 0.
 * El mundo va de -960 a 960 (Fase 133: antes, de -600 a 600; lo de antes sigue exactamente donde estaba).
 */
export const LADO = 1920, MEDIO = 960, N = 961, PASO = 2;
const v = (...p) => { const L = []; for (let i = 0; i < p.length; i += 2) L.push([p[i], p[i + 1]]); return L; };

/** Las carreteras (asfalto). ancho en metros; cerrada: da la vuelta. */
export const CARRETERAS = [
  { id: "vuelta", ancho: 7, cerrada: true, p: v(0, 72, 70, 68, 140, 72, 215, 86, 300, 92, 380, 86, 440, 96, 490, 142, 504, 210, 482, 286, 440, 344, 370, 378, 280, 386, 200, 381, 130, 374, 40, 372, -60, 366, -140, 352, -215, 330, -275, 285, -300, 220, -285, 155, -235, 108, -175, 84, -112, 75, -50, 74) },
  { id: "cruce", ancho: 6.4, p: v(215, 86, 224, 140, 206, 200, 166, 250, 140, 310, 130, 374) },
  /* (Fase 133) Las nuevas: la de la sierra (sube al mirador y baja por el molino), la del puerto, y la del Bosque Viejo con su vuelta y su bajada al mar. */
  { id: "sierra", ancho: 6.6, p: v(504, 210, 560, 214, 630, 196, 700, 160, 752, 96, 772, 20, 756, -60, 778, -140, 750, -226, 690, -290, 640, -352, 566, -388, 484, -374, 412, -330, 356, -268, 330, -204, 296, -150, 246, -96, 222, -20, 218, 40, 215, 86) },
  { id: "puerto", ancho: 6.4, p: v(560, 214, 584, 262, 620, 316, 676, 352, 744, 362, 800, 332, 818, 268, 800, 200, 768, 150, 752, 96) },
  { id: "ramal", ancho: 6.4, p: v(-300, 220, -360, 204, -424, 192, -486, 172) },
  { id: "viejo", ancho: 6, cerrada: true, p: v(-486, 172, -518, 190, -570, 172, -638, 104, -692, 10, -714, -92, -690, -198, -624, -282, -550, -272, -506, -194, -512, -96, -536, -6, -522, 76, -494, 130) },
  { id: "poniente", ancho: 6, p: v(-570, 172, -612, 222, -674, 262, -728, 308, -752, 372) },
];
/** Los puentes de la carretera sobre el río: [x, z, largo] (el camino queda parejo y el terreno se abre abajo). */
export const PUENTES = [{ id: "puenteNorte", x: -112, z: 75, largo: 34, ancho: 9 }, { id: "puenteSur", x: -60, z: 366, largo: 44, ancho: 9 }];
/** Terracería y veredas (tierra). */
export const VEREDAS = [
  { id: "casa", ancho: 3.4, p: v(0, 25, 1, 40, -1, 56, 0, 70) },
  { id: "cueva", ancho: 2.4, p: v(-1, 50, -22, 38, -40, 8, -48, -32, -38, -88, -66, -148, -58, -218, -88, -286, -72, -345, -60, -396) },
  { id: "lago", ancho: 2, p: v(-66, -148, -112, -142, -170, -122, -222, -128, -272, -150, -264, -196, -258, -232, -286, -254, -336, -286, -378, -338, -426, -392) },
  { id: "brecha", ancho: 4.6, p: v(-262, 128, -268, 74, -258, 22) },
  { id: "lagoOeste", ancho: 2, p: v(-258, 22, -296, -34, -366, -64, -398, -130, -388, -200, -424, -268, -444, -330, -430, -396) },
  { id: "gigante", ancho: 1.6, p: v(-430, -430, -468, -462, -500, -498) },
  { id: "circulo", ancho: 1.6, p: v(-420, -440, -372, -452, -326, -470, -280, -456, -236, -436) },
  { id: "cascada", ancho: 1.8, p: v(-66, -384, -122, -402, -180, -424, -206, -434) },
  { id: "cabana", ancho: 1.8, p: v(-88, -286, -136, -270, -176, -254) },
  { id: "campamento", ancho: 2, p: v(-258, 22, -326, 42, -396, 74, -452, 96) },
  { id: "molino", ancho: 2.6, p: v(1, 40, 34, 30, 64, -4, 96, -66, 144, -122, 172, -140, 232, -108, 270, -66, 290, -42, 293.6, -28, 293.6, -11) },
  { id: "faro", ancho: 3, p: v(440, 344, 456, 380, 470, 412) },
  { id: "costa", ancho: 2, p: v(-140, 352, -150, 384, -220, 402, -318, 398, -386, 392, -408, 410) },
  { id: "playa", ancho: 3, p: v(130, 374, 132, 396) },
  /* (Fase 133) Las del Bosque Viejo, el rancho, el deshuesadero, el mirador y las playas nuevas. */
  { id: "casaArbol", ancho: 2, p: v(-512, -96, -548, -114, -584, -92, -606, -98, -640, -122, -676, -112, -714, -92) },
  { id: "torre", ancho: 2, p: v(-714, -92, -752, -112, -786, -160, -806, -226) },
  { id: "hongos", ancho: 1.7, p: v(-692, 10, -742, 24, -788, -4, -806, -44) },
  { id: "lenador", ancho: 3.4, p: v(-624, -282, -640, -316, -654, -344) },
  { id: "osera", ancho: 1.7, p: v(-654, -344, -700, -374, -746, -388) },
  { id: "pantano", ancho: 1.8, p: v(-536, -6, -572, 14, -598, 34) },
  { id: "lagoViejo", ancho: 2, p: v(-398, -130, -440, -150, -480, -178, -506, -194) },
  { id: "giganteViejo", ancho: 1.7, p: v(-500, -498, -556, -476, -612, -424, -654, -344) },
  { id: "salidaCueva", ancho: 1.7, p: v(-320, -500, -324, -490, -328, -478) },
  { id: "rancho", ancho: 4.4, p: v(772, 20, 724, 28, 684, 36, 652, 40) },
  { id: "deshuesadero", ancho: 4.2, p: v(778, -140, 736, -152, 690, -166, 640, -172, 606, -170) },
  { id: "mirador", ancho: 3.4, p: v(566, -388, 552, -402, 546, -416) },
  { id: "muellePuerto", ancho: 3.6, p: v(744, 362, 730, 378, 716, 394) },
  { id: "playaOriente", ancho: 2.6, p: v(800, 332, 838, 366, 862, 396) },
  { id: "playaPoniente", ancho: 3.4, p: v(-752, 372, -748, 396) },
];
/** Las calles del pueblo (empedrado). */
export const CALLES = [
  { id: "entrada", ancho: 7, recta: true, p: v(340, 90, 340, 16) }, { id: "norte", ancho: 7, recta: true, p: v(314, -36, 366, -36) }, { id: "sur", ancho: 7, recta: true, p: v(314, 16, 366, 16) },
  { id: "poniente", ancho: 7, recta: true, p: v(314, -36, 314, 16) }, { id: "oriente", ancho: 7, recta: true, p: v(366, -36, 366, 16) },
  { id: "callePon", ancho: 6, recta: true, p: v(314, -10, 256, -10) }, { id: "calleOri", ancho: 6, recta: true, p: v(366, -10, 424, -10) },
];
export const PLAZA = { x: 340, z: -10, mx: 23, mz: 23 };
/** El río: [x, z, nivel del agua, medio ancho]. */
export const RIO = [[-215, -454, 39.4, 7], [-233, -424, 37.6, 4.5], [-228, -372, 35, 4], [-255, -312, 32, 4.4], [-286, -254, 28.6, 4], [-314, -196, 25.4, 4.6], [-326, -165, 24.05, 9], [-300, -100, 24, 8], [-242, -62, 21.4, 4.6], [-186, -20, 17.4, 4.8], [-142, 28, 13.4, 5], [-112, 75, 10.4, 5.4], [-98, 130, 8.8, 5.4], [-118, 190, 7.2, 5.8], [-96, 250, 5.2, 6], [-70, 310, 3.2, 6.6], [-60, 366, 1.5, 8], [-57, 405, 0.4, 11], [-52, 446, 0.02, 20]];
export const LAGO = { x: -330, z: -130, rx: 50, rz: 40, y: 24, hondo: 5 };
/** (Fase 133) Las aguas quietas: el lago, el pantano del Bosque Viejo y la laguna de los patos del rancho. */
export const LAGOS = [LAGO, { id: "pantano", x: -618, z: 44, rx: 24, rz: 19, y: 22, hondo: 1.3 }, { id: "patos", x: 604, z: 92, rx: 25, rz: 18, y: 20, hondo: 2 }];
export const CASCADA = { x: -215, z: -468, arriba: 60, abajo: 39.4, ancho: 9 };
/** Lo que se empareja: [x, z, radio plano, radio de transición, altura]. */
export const PLANOS = [[0, 8, 30, 66, 14], [340, -10, 98, 150, 21], [340, 60, 30, 60, 20.4], [172, -152, 20, 52, 27], [-430, -414, 26, 48, 47], [-176, -254, 13, 28, 36], [-328, -478, 17, 34, 52], [-504, -504, 14, 30, 58], [-456, 100, 15, 34, 29], [-258, 12, 15, 32, 22.5], [470, 424, 13, 40, 15], [122, 48, 20, 36, 15], [-60, -392, 7, 20, 38],
  /* (Fase 133) */ [640, 36, 42, 84, 23], [592, -172, 26, 52, 34], [546, -420, 15, 36, 68], [700, 384, 62, 92, 3.4], [644, 172, 14, 34, 21.5], [-424, 172, 14, 32, 27.5], [-606, -98, 15, 34, 30], [-806, -232, 12, 30, 44], [-808, -50, 15, 34, 31], [-658, -350, 18, 38, 46], [-752, 380, 20, 40, 4]];
/** La línea de la costa: z de la orilla en cada x. */
export const orilla = (x) => {
  const g = (c, s, a) => a * Math.exp(-(((x - c) / s) ** 2));
  return 436 + 11 * Math.sin(x / 84 + 0.6) + 6 * Math.sin(x / 37) + g(470, 62, 66) - g(-56, 34, 6) + g(-505, 60, 40) - g(-420, 34, 22) + g(-358, 24, 26) - g(718, 74, 20) + g(620, 34, 30) + g(-600, 40, 22) - g(-745, 70, 8) + g(905, 50, 34) + g(-905, 40, 26);
};
/** Lo alto de la orilla: 0 playa … 1 acantilado. */
export const risco = (x) => Math.min(1, Math.exp(-(((x - 478) / 60) ** 2)) * 1.25 + (x < -330 ? Math.min(1, (-330 - x) / 30) : 0) * (1 - Math.exp(-(((x + 416) / 24) ** 4))) * (x < -610 ? Math.max(0, 1 - (-610 - x) / 36) : 1) + Math.max(0, Math.min(1, (x - 540) / 40) * Math.min(1, Math.max(0, (656 - x) / 30))) + Math.max(0, Math.min(1, (Math.abs(x) - 872) / 26)));

/** Los edificios del pueblo: x, z del centro; giro: hacia dónde ve su puerta (0 sur, 90 este, 180 norte, -90 oeste). */
const E = (id, tipo, nombre, x, z, giro, w, d, color, extra = {}) => ({ id, tipo, nombre, x, z, giro, w, d, color, pisos: 1, ...extra });
export const EDIFICIOS = [
  E("iglesia", "iglesia", "Iglesia de Santa Lucía", 340, -60, 0, 15, 32, 0), E("libreria", "libreria", "Librería Entre Líneas", 317, -47.5, 0, 15, 13, 1, { pisos: 2 }), E("correos", "correos", "Correos", 363, -47.5, 0, 15, 13, 0, { pisos: 2 }),
  E("cafe", "cafe", "Café La Luciérnaga", 302.5, -25, 90, 15, 13, 2, { pisos: 2 }), E("panaderia", "panaderia", "Panadería La Espiga", 302.5, 5.5, 90, 14, 13, 1),
  E("floreria", "floreria", "Florería Jacaranda", 377.5, -25, -90, 15, 13, 3), E("abarrotes", "abarrotes", "Abarrotes Doña Chela", 377.5, 5.5, -90, 14, 13, 2, { pisos: 2 }),
  E("fonda", "fonda", "Fonda El Molino", 319, 27.5, 180, 16, 13, 1, { pisos: 2 }), E("antiguedades", "antiguedades", "Antigüedades", 361, 27.5, 180, 16, 13, 3),
  E("casa1", "casa", "Casa de la familia Robles", 285, -20, 0, 12, 11, 3), E("casa2", "casa", "Casa de don Beto", 271, -20, 0, 12, 11, 0), E("casa3", "casa", "Casa de Inés", 285, 0, 180, 12, 11, 1), E("casa4", "casa", "Casa de los abuelos", 271, 0, 180, 12, 11, 2),
  E("casa5", "casa", "Casa de Tomás", 395, -20, 0, 12, 11, 1), E("casa6", "casa", "Casa de la maestra Lupita", 409, -20, 0, 12, 11, 2), E("casa7", "casa", "Casa de Nico y Ana", 395, 0, 180, 12, 11, 0), E("casa8", "casa", "Casa azul", 409, 0, 180, 12, 11, 3),
  E("casa9", "casa", "Casa de doña Rosa", 329.5, 45, 90, 12, 11, 2), E("casa10", "casa", "Casa del relojero", 329.5, 59, 90, 12, 11, 0), E("casa11", "casa", "Casa de Julián", 350.5, 45, -90, 12, 11, 3), E("taller", "taller", "Taller mecánico", 353, 61, -90, 16, 14, 4),
];
/** Los de afuera del pueblo. */
export const SUELTOS = [
  E("cabana", "cabana", "Cabaña abandonada", -180, -258, 60, 8, 7, 5), E("gasolinera", "gasolinera", "Gasolinera", 122, 42, 0, 12, 8, 0), E("palapa", "palapa", "Mariscos El Faro", 92, 402, 0, 12, 9, 6), E("tunel", "casa", "Casa del farero", 452, 410, 0, 9, 8, 0),
  /* (Fase 133) */
  E("granero", "granero", "El granero", 622, 16, 0, 15, 12, 5), E("ranchoCasa", "casa", "Rancho El Encino", 662, 16, 0, 13, 11, 0), E("taquera", "fonda", "Mariscos La Ola", 760, 382, 180, 12, 9, 6), E("puerto1", "casa", "Casa de la capitana", 668, 378, 180, 11, 9, 3), E("puerto2", "casa", "Casa de los pescadores", 686, 381, 180, 11, 9, 1), E("bodega", "bodega", "Bodega del puerto", 702, 332, 0, 15, 11, 5), E("puerto3", "casa", "Casa del marinero", 730, 340, 0, 11, 9, 2),
  E("lenadores", "cabana", "Cabaña de los leñadores", -668, -358, 50, 9, 7.5, 5), E("taller2", "taller", "El deshuesadero", 580, -184, 0, 13, 9, 4),
];
/** (Fase 133) Las gasolineras: [x, z de las bombas, giro]. La primera es la de siempre. */
export const GASOLINERAS = [{ x: 122, z: 57, giro: 0 }, { x: 644, z: 174, giro: 20 }, { x: -424, z: 175, giro: 10 }];
/** Los sitios que se descubren al llegar (y quedan en el cuaderno). secreto: no sale pista hasta que lo encuentras. */
export const SITIOS = [
  ["casa", "Nuestra casa", 0, 10, 30], ["camino", "El camino de afuera", 0, 66, 16], ["pueblo", "Pueblo Luciérnaga", 340, 40, 34], ["plaza", "La plaza y su kiosco", 340, -10, 20], ["iglesia", "Santa Lucía", 340, -40, 9], ["molino", "El molino y los girasoles", 172, -148, 30], ["gasolinera", "La gasolinera", 122, 52, 16],
  ["puente", "El puente de piedra", -112, 75, 16], ["bosque", "El bosque", -48, -40, 26], ["lago", "El lago callado", -290, -140, 26], ["mirador", "La brecha", -258, 20, 18], ["cabana", "La cabaña", -178, -254, 14, 1], ["ruinas", "La iglesia sin nombre", -430, -408, 24], ["gigante", "El árbol que nació primero", -502, -500, 18, 1], ["circulo", "El círculo de piedras", -328, -478, 15, 1],
  ["cascada", "La cascada", -212, -440, 20], ["cueva", "La boca de la cueva", -60, -396, 12], ["campamento", "La combi del viajero", -456, 100, 18, 1], ["oxidados", "Los coches que se quedaron", -150, -60, 14, 1], ["columpio", "El columpio del bosque", -112, -196, 9, 1],
  ["playa", "La playa grande", 130, 414, 30], ["muelle", "El muelle", 160, 440, 16], ["faro", "El faro", 470, 424, 24], ["galeon", "El galeón", -250, 474, 26, 1], ["caleta", "La caleta escondida", -420, 420, 22, 1], ["estuario", "Donde el río llega al mar", -58, 420, 18], ["pozas", "Las pozas de marea", -314, 427, 14, 1],
  ["viejo", "El Bosque Viejo", -500, 60, 40], ["casaArbol", "La casa del árbol", -606, -98, 16, 1], ["torre", "La torre del vigía", -806, -230, 16], ["hongos", "El claro de los hongos", -808, -50, 16, 1], ["lenadores", "El campamento de los leñadores", -658, -348, 20], ["osera", "La osera", -752, -390, 12, 1], ["pantano", "El pantano", -612, 40, 26], ["tronco", "El gigante caído", -572, -206, 14, 1], ["tragada", "La troca que se tragó el bosque", -760, -286, 14, 1],
  ["rancho", "Rancho El Encino", 644, 38, 34], ["patos", "La laguna de los patos", 604, 90, 24], ["deshuesadero", "El deshuesadero", 596, -170, 26], ["sierra", "El mirador de la sierra", 546, -418, 18], ["puerto", "Puerto Farolito", 720, 374, 40], ["poniente", "La playa del poniente", -752, 396, 30], ["salida2", "La otra salida de la cueva", -320, -500, 12, 1],
];
/** LA CUEVA: cuartos [x, z, radio x, radio z, piso y, alto] y túneles [[x, z, piso y, radio]…]. */
export const CUEVA = {
  boca: { x: -60, z: -399, y: 38, giro: 0 }, salida: { x: -207, z: -466, y: 40.2, giro: 0 },
  cuartos: [["vestibulo", -62, -450, 12, 10, 34, 8.5], ["agua", -130, -455, 17, 12, 26, 11], ["catedral", -55, -528, 19, 16, 27, 17], ["manos", 14, -516, 8.5, 7.5, 29, 5.6], ["pozo", -128, -508, 13, 11, 20, 9], ["minero", -14, -457, 6.5, 5.5, 37, 4.6], ["cristales", -196, -528, 12, 10, 16, 8.5], ["rio", -258, -545, 16, 11, 22, 9.5]],
  tuneles: [
    { r: 2.7, p: [[-60, -394, 38], [-59, -412, 37], [-63, -430, 35.4], [-62, -450, 34]] }, { r: 2.2, p: [[-62, -450, 34], [-86, -456, 32], [-106, -447, 29], [-130, -455, 26]] }, { r: 2.0, p: [[-130, -455, 26], [-152, -464, 28.5], [-172, -458, 32], [-188, -470, 36.4], [-207, -466, 40.2], [-216, -462, 40.2]] },
    { r: 2.3, p: [[-62, -450, 34], [-52, -474, 32.5], [-60, -496, 29.6], [-55, -528, 27]] }, { r: 1.25, p: [[-55, -528, 27], [-30, -541, 28], [-10, -530, 28.8], [14, -516, 29]] }, { r: 1.9, p: [[-55, -528, 27], [-84, -540, 24.6], [-108, -526, 22], [-128, -508, 20]] },
    { r: 1.6, p: [[-128, -508, 20], [-140, -488, 22.6], [-130, -472, 25], [-130, -455, 26]] }, { r: 1.5, p: [[-62, -450, 34], [-40, -462, 35.4], [-26, -452, 36.4], [-14, -457, 37]] },
    /* (Fase 133) El poniente de la cueva: los cristales, el río de abajo, los murciélagos y otra salida, junto al círculo de piedras. */
    { r: 1.8, p: [[-128, -508, 20], [-150, -522, 18], [-172, -531, 16.5], [-196, -528, 16]] }, { r: 2, p: [[-196, -528, 16], [-214, -540, 17.4], [-236, -549, 20], [-258, -545, 22]] },
    { r: 2.2, p: [[-258, -545, 22], [-282, -560, 26], [-306, -566, 31], [-332, -562, 37], [-346, -546, 43], [-340, -527, 48], [-325, -513, 51.3], [-320, -500, 52.1]] },
  ],
  salida2: { x: -320, z: -503, y: 52 },
  agua: [[-134, -457, 9, 6.5, 25.72], [-128, -508, 8.5, 7, 19.7], [-262, -546, 10, 4.6, 21.6]],
};

/* ── Curvas ── */
/** Catmull-Rom por los puntos, muestreada cada `paso` metros: [[x, z, s, …extra]] (los demás números del punto también se suavizan). */
export function curva(P, { cerrada = false, paso = 3, recta = false } = {}) {
  const n = P.length, k = P[0].length, L = [], en = (i) => (cerrada ? P[((i % n) + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), tramos = cerrada ? n : n - 1;
  let s = 0, u = null;
  for (let i = 0; i < tramos; i++) {
    const a = en(i - 1), b = en(i), c = en(i + 1), d = en(i + 2), largo = Math.hypot(c[0] - b[0], c[1] - b[1]), m = Math.max(1, Math.ceil(largo / paso));
    for (let j = 0; j < m + (i === tramos - 1 && !cerrada ? 1 : 0); j++) {
      const t = j / m, q = []; for (let e = 0; e < k; e++) q.push(recta ? b[e] + (c[e] - b[e]) * t : 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t));
      if (u) s += Math.hypot(q[0] - u[0], q[1] - u[1]); u = q; L.push([q[0], q[1], s, ...q.slice(2)]);
    }
  }
  L.largo = s + (cerrada ? Math.hypot(L[0][0] - u[0], L[0][1] - u[1]) : 0); L.cerrada = cerrada;
  return L;
}
/** Lo más cerca de una curva: { d, i, t, x, z } */
export function cercaDe(L, x, z) {
  let m = 1e18, r = { d: 1e9, i: 0, t: 0 }; const n = L.length, T = L.cerrada ? n : n - 1;
  for (let i = 0; i < T; i++) { const a = L[i], b = L[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), ex = a[0] + dx * t - x, ez = a[1] + dz * t - z, d = ex * ex + ez * ez; if (d < m) { m = d; r = { d: 0, i, t, x: a[0] + dx * t, z: a[1] + dz * t }; } }
  r.d = Math.sqrt(m); return r;
}
/** Número al azar siempre igual para el mismo lugar. */
export const azar = (a, b = 0, c = 0) => { let h = (Math.imul(a | 0, 0x9e3779b1) + Math.imul(b | 0, 0x85ebca77) + Math.imul((c | 0) + 1, 0xc2b2ae3d)) | 0; h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
/** Lo que se siembra en el mapa (el orden importa: es el número que se guarda en siembra.bin). */
export const ARBOLES = ["pino1", "pino2", "pino3", "abeto1", "abeto2", "abeto3", "viejo1", "viejo2", "viejo3", "fresno", "jacaranda", "palma1", "palma2", "seco1", "seco2"];
export const PIEDRAS = ["musgoA1", "musgoA2", "musgoA3", "musgoA4", "musgoA5", "musgoA6", "musgoB1", "musgoB2", "musgoB3", "musgoB4", "musgoB5", "musgoB6", "musgoB7", "bola", "nama2", "nama5", "playa1", "playa2", "risco1", "risco2", "risco3"];
export const SUELTAS = ["tronco1", "tronco2", "tocon1", "tocon2", "raices", "ramaS"];
export const SIEMBRA = [...ARBOLES, ...PIEDRAS, ...SUELTAS];

/** Los árboles puestos a mano: [cuál, x, z, giro, tamaño] (el resto los siembra el mapa). */
export const PLANTADOS = [
  ["viejo1", -504, -504, 0.6, 2.5], ["viejo2", -112, -199, 0.4, 1.1], ["seco1", -446, -400, 1, 0.9], ["seco2", -414, -396, 2, 1], ["seco1", -190, -248, 3, 0.8], ["viejo3", -449, 113, 0, 0.8], ["fresno", -470, 92, 1, 0.9],
  ["jacaranda", 326, -24, 0, 0.62], ["fresno", 354, -24, 1, 0.8], ["fresno", 326, 4, 2, 0.78], ["jacaranda", 354, 4, 3, 0.6], ["jacaranda", 333, 74, 1, 0.5], ["jacaranda", 333, 86, 2, 0.55], ["jacaranda", 347.5, 82, 4, 0.52], ["fresno", 324, -66, 0, 0.8], ["jacaranda", 357, -66, 2, 0.7], ["fresno", 300, -60, 2, 0.9], ["fresno", 384, -58, 1, 0.9], ["jacaranda", 250, 8, 1, 0.8], ["fresno", 430, 6, 1, 0.9], ["jacaranda", 428, -26, 2, 0.7],
  ["fresno", 192, -166, 1, 0.8], ["fresno", 154, -168, 2, 0.7], ["palma1", 78, 410, 0, 1], ["palma2", 106, 412, 1, 1], ["palma1", 60, 416, 2, 1.1], ["palma2", 112, 398, 3, 0.95], ["palma1", 148, 418, 4, 1], ["palma2", 176, 414, 1, 1.1], ["palma1", 204, 420, 5, 0.9], ["palma2", 30, 414, 3, 1], ["palma1", -414, 414, 1, 1], ["palma2", -428, 418, 2, 0.9],
  /* (Fase 133) */ ["viejo1", -606, -98.2, 1, 1.7], ["viejo3", -619.2, -98, 2, 1.4], ["fresno", 652, 30, 1, 1], ["fresno", 676, 40, 2, 0.9], ["jacaranda", 648, 4, 1, 0.7], ["fresno", 586, 74, 1, 0.8], ["jacaranda", 690, 372, 2, 0.5], ["palma1", 704, 392, 1, 1], ["palma2", 748, 392, 2, 1], ["palma1", 772, 396, 3, 1.05], ["palma2", 682, 398, 1, 0.95], ["palma1", 756, 404, 4, 1], ["palma2", 818, 402, 2, 1], ["palma1", 846, 404, 1, 1.1], ["palma1", -734, 392, 1, 1], ["palma2", -743, 395, 2, 1.05], ["palma1", -764, 393, 3, 1], ["palma2", -786, 398, 1, 1.1], ["palma1", -796, 392, 5, 1], ["palma2", -716, 400, 2, 0.95], ["palma1", -704, 397, 0, 1.05], ["palma2", -820, 400, 2, 1],
];
