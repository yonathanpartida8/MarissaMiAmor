/**
 * (Fase 103) LAS MEDIDAS DE LOS ASIENTOS: dónde está de veras lo que toca el monito al sentarse, medido en el dibujo
 * de frente de cada mueble (en pixeles del mundo, desde arriba de su dibujo):
 *   · `asiento`: lo de arriba del cojín (donde descansa la cadera).
 *   · `brazos`: lo ancho de cada descansabrazos (0 = no tiene) y `altoBrazos`: lo de arriba del descansabrazos.
 *   · `respaldo: false`: no tiene respaldo (un puff, una banca sin espalda).
 * Con esto su volumen (girar.js) tiene los brazos de enfrente hasta atrás —de lado, el brazo tapa la cadera y los
 * muslos de quien está sentado— y el monito (monito3d.js) se apoya en el cojín, en el respaldo y en los brazos.
 *   · `enElSuelo`: sus lugares son en el piso, recargado en él (el fuerte de cobijas: adentro es macizo).
 * Lo que no sale aquí se adivina de su dibujo y de sus lugares (girar.js).
 */
export const ASIENTOS = {
  sillon: { asiento: 60, brazos: 26, altoBrazos: 52 },
  silla: { asiento: 60, brazos: 0 },
  silla_madera: { asiento: 41, brazos: 0 },
  banca: { asiento: 46, brazos: 0 },
  puff: { asiento: 8, brazos: 0, respaldo: false },
  banco_tapizado: { asiento: 4, brazos: 0, respaldo: false },
  sillon_orejero: { asiento: 56, brazos: 16, altoBrazos: 42 },
  sofa_antiguo: { asiento: 52, brazos: 24, altoBrazos: 32 },
  mecedora: { asiento: 57, brazos: 12, altoBrazos: 44 },
  sillon_masaje: { asiento: 58, brazos: 20, altoBrazos: 52 },
  fuerte_cobijas: { enElSuelo: true },
};
