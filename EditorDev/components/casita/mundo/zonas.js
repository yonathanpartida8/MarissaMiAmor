/**
 * (Fase 135) QUIÉN VIVE DÓNDE. Cada lugar tiene sus animales, cuántos caben a la vez y su gente; nada aparece amontonado ni donde no va.
 *   · El ganado (caballos, burros, vacas, borregos, cabras…) ya no sale al azar: vive en sus potreros y en los corrales de los ranchos.
 *   · Cada manada tiene horario: pasta en la mañana, se va a la sombra al mediodía, baja al bebedero en la tarde y duerme echada en la noche.
 *   · Alrededor de la casa hay calma: uno que otro pajarito, una ardilla, el gato de la vecina… y nadie haciendo bola en el portón.
 */
/** Hasta dónde llega «la casa» (metros desde el patio). */
export const HOGAR = 62;
/** Los potreros: k = quién, x, z, r = qué tan grande, n = cuántos, ag = dónde queda su bebedero (respecto al centro), nombre de la tabla. */
export const POTREROS = [
  { id: "mezquite", nombre: "Potrero El Mezquite", k: "caballo", x: 140, z: -20, r: 12, n: 3, ag: [7, -4] },
  { id: "yegua", nombre: "Potrero La Yegua", k: "caballo", x: 560, z: 140, r: 13, n: 3, ag: [-8, 5] },
  { id: "llano", nombre: "El llano", k: "caballo", x: -560, z: 420, r: 14, n: 3, ag: null },
  { id: "altos", nombre: "Los altos", k: "caballo", x: 740, z: -540, r: 13, n: 2, ag: null },
  { id: "burros", nombre: "Los burritos", k: "burro", x: 440, z: 160, r: 9, n: 2, ag: [5, 4] },
  { id: "burropto", nombre: "El burrito del puerto", k: "burro", x: 700, z: 320, r: 7, n: 1, ag: [4, 3] },
  { id: "establo", nombre: "Establo San Isidro", k: "vaca", x: 240, z: 200, r: 13, n: 4, ag: [-8, -5] },
  { id: "norte", nombre: "Potrero del norte", k: "vaca", x: 680, z: -120, r: 14, n: 5, ag: [9, 4] },
  { id: "poniente", nombre: "Potrero del poniente", k: "vaca", x: -500, z: 280, r: 13, n: 3, ag: [7, 6] },
  { id: "semental", nombre: "Cuidado con el toro", k: "toro", x: 760, z: 200, r: 10, n: 1, ag: [6, -4] },
  { id: "majada", nombre: "La majada", k: "borrego", x: 140, z: 100, r: 9, n: 4, ag: [5, 4] },
  { id: "lomas", nombre: "Borregos de las lomas", k: "borrego", x: -160, z: 180, r: 11, n: 5, ag: null },
  { id: "costa", nombre: "Borregos de la costa", k: "borrego", x: 580, z: 320, r: 10, n: 4, ag: [-6, 4] },
  { id: "cabras", nombre: "Las cabras de la sierra", k: "cabra", x: 540, z: -420, r: 11, n: 4, ag: null },
  { id: "cabras2", nombre: "Las cabras del cerro", k: "cabra", x: -440, z: -340, r: 11, n: 4, ag: null },
  { id: "cabras3", nombre: "Las cabras de don Chon", k: "cabra", x: -360, z: 260, r: 10, n: 3, ag: [5, 5] },
];
/** Los que sólo viven en potreros, corrales o con dueño: nunca salen sueltos al azar. */
export const GANADO = new Set(["vaca", "toro", "caballo", "yegua", "burro", "borrego", "cordero", "cerdo", "cabra", "gallina", "gallinaB", "gallo"]);
/** Cuántos a la vez (con la cámara a pie y de cerca): [de patas, aves, insectos, grupos de gente]. */
export const CUPO = {
  hogar: [1, 4, 4, 1], patio: [0, 2, 4, 0], camino: [1, 3, 4, 2], campo: [2, 4, 6, 1], rancho: [1, 3, 4, 2], pueblo: [3, 5, 2, 1], puerto: [2, 5, 1, 2], playa: [3, 5, 1, 2],
  bosque: [3, 4, 6, 1], viejo: [3, 4, 6, 1], sierra: [2, 3, 5, 1], agua: [3, 5, 6, 1], pantano: [4, 4, 7, 0], patos: [3, 6, 5, 1], cueva: [3, 5, 2, 0],
};
/** Lo que pesa cada quien en los lugares que cambiaron (lo que no está aquí, no sale; los demás lugares usan lo suyo de especies.js). */
export const PESOS = {
  hogar: { ardilla: 1.4, conejo: 0.5, gatoG: 0.5, lagartija: 0.6, gorrion: 3, cardenal: 1.4, azulejo: 1, canario: 1 },
  camino: { conejo: 0.8, liebre: 0.5, ardilla: 0.8, lagartija: 1.2, tlacuache: 0.8, sapo: 0.3, gorrion: 3, cardenal: 1, azulejo: 1, canario: 1 },
  campo: { conejo: 1.8, liebre: 1.6, armadillo: 0.7, tlacuache: 0.5, lagartija: 0.5, tortuga: 0.2, caracol: 0.3, vibora: 0.12, zorro: 0.25, gorrion: 2, cardenal: 0.6, azulejo: 1, canario: 1.6, cuervo: 0.4, zopilote: 0.25, buho: 0.2 },
  rancho: { perroN: 1.2, perro: 0.8, gato: 0.8, liebre: 0.3, gorrion: 2, paloma: 1, cuervo: 0.8 },
};
/** Qué tan cerca del monte se acerca cada quien a la gente: los que no se asustan pueden venir a curiosear. */
export const CURIOSO = /^(perro|gato|chihua)/;
/** El rato del día: qué hace una manada a esta hora. */
export const rato = (h) => (h < 5.5 || h >= 20.5 ? "duerme" : h < 11.2 ? "pasta" : h < 15 ? "sombra" : h < 16.8 ? "agua" : "pasta");
