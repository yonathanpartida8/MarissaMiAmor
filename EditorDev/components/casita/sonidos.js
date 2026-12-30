/**
 * LOS SONIDOS DE LA CASITA: suavecitos y de juguete. Cada uno tiene su nombre y su carpeta en
 * `assets/sonidos-casita/<nombre>/`: si dejas ahí tu archivo (.mp3, .m4a, .ogg o .wav, con el nombre
 * que quieras; si dejas varios, se turnan), suena el tuyo; si no, suena el hecho aquí mismo.
 * (La lista de lo que hay en cada carpeta la escribe `node herramientas/sonidos-casita.mjs` en
 * `assets/sonidos-casita/indice.json`; la acción de GitHub lo hace sola en cada subida.)
 *
 * Tienen su propio interruptor y volumen (Ajustes de la casita): no dependen de los del editor.
 * Mientras la casita está abierta, la canción del editor se calla y el motor de audio no se duerme.
 *
 * Cada sonido hecho aquí es una lista de notas: [forma, de, a, duración, volumen, retraso]; la forma
 * «ruido» es un soplido filtrado (de / a = el filtro). Para agregar uno: una fila en SONIDOS (su nombre
 * y cuándo suena) y otra en SON (cómo suena).
 */
import { rutaAUrl } from "../../assets/biblioteca.js";
import { listar } from "../../componentes/catalogo.js";

/** Todos los sonidos: nombre (= su carpeta) y cuándo suena. */
export const SONIDOS = [
  ["paso", "Cada pasito al caminar"], ["correr", "Los pasitos cuando corre lejos"], ["brinco", "Brincar"],
  ["levantar", "Cargar a tu monito o levantar algo"], ["soltar", "Soltar algo"], ["boing", "El rebotito al caer"],
  ["sentar", "Sentarse"], ["dormir", "Acostarse a dormir"], ["saludo", "Saludar"], ["risa", "Reír y bailar"],
  ["aplauso", "Aplaudir"], ["beso", "Besito"], ["abrazo", "Abrazo"], ["chocalas", "Chócalas"], ["whoosh", "Columpio y cambiar de cuarto"],
  ["pop", "Poner algo y tocar cositas"], ["poof", "Quitar algo"], ["clic", "Prender o apagar una luz"], ["tele", "Cambiar de canal"],
  ["abrir", "Abrir puertas, refri y hojitas"], ["cerrar", "Cerrar hojitas"], ["cortina", "Abrir o cerrar las cortinas"],
  ["agua", "La llave del agua"], ["regadera", "Bañarse en la regadera"], ["burbujas", "La tina y la pecera"], ["descarga", "Jalarle al excusado"],
  ["sarten", "Cocinar en la estufa o el asador"], ["horno-listo", "El platillo está listo"], ["tostador", "El pan salta del tostador"], ["cafe", "La cafetera"],
  ["comer", "Morder algo de la mano"], ["cuchara", "Comer sentados en la mesa"], ["mesa", "Poner un plato en la mesa"], ["juntos", "Comer juntitos (¡los dos en la mesa!)"],
  ["campanita", "El buzón"], ["carta", "Mandar una cartita"], ["carta-llega", "Te llegó una cartita"], ["mensaje", "Mandar un mensajito"], ["mensaje-llega", "Te llegó un mensajito"],
  ["regalo", "Regalarle algo a tu amorcito"], ["regalito", "Abrir el regalito del día"], ["crecer", "Las flores crecen"], ["hoja", "Plantas y libros"],
  ["pez", "Los pececitos"], ["fuego", "La chimenea"], ["puerta", "Tocar la puerta"], ["tic", "El reloj"],
  ["miau", "El gatito"], ["guau", "El perrito"], ["cuac", "El patito"], ["chillido", "El osito"], ["ding", "Listo (al acomodar y más)"], ["nop", "Cuando algo no se puede"],
  ["lavadora", "La lavadora"], ["consola", "Jugar videojuegos"], ["guitarra", "La guitarra"], ["piano", "Cada tecla del piano (se afina sola: deja una nota Do)"],
  ["telescopio", "Mirar las estrellas"], ["alberca", "Echarse a la alberca"], ["hamaca", "Mecerse en la hamaca"],
  ["pio", "El pajarito"], ["lluvia", "La lluvia (se repite mientras llueve)"], ["trueno", "Truenos lejanos cuando llueve"], ["auto", "Un carro que pasa allá afuera"], ["claxon", "El claxon de un carro"], ["grillo", "Grillitos de noche afuera"], ["pajaritos", "Pajaritos de día afuera"], ["puerta-cuarto", "Las puertas entre los cuartos"], ["trampolin", "Brincar en el trampolín"], ["columpio", "Empujar el columpio"], ["bici", "El timbre de la bici"], ["pincel", "Pintar en el caballete"], ["micro", "El microondas"], ["licuadora", "La licuadora"],
  ["trueno-lejos", "Truenos lejanos (lluvia y tormenta)"], ["viento", "El viento de la tormentota"], ["interruptor", "El apagador de la luz y los aparatos"], ["refri", "Abrir el refri (su chuponcito y su zumbido)"],
  ["buzon", "La tapita de metal del buzón"], ["baul", "La tapa de madera del baúl"], ["ropero", "Las puertas del ropero"], ["tapa", "La tapa del bote de basura"], ["tirar", "Tirar algo al bote"],
  ["hielera", "Los hielitos de la hielera"], ["neon", "El zumbido del letrero de neón"], ["laptop", "Prender la compu"], ["auch", "¡Auch! (el cactus)"], ["fruta", "Agarrar fruta"],
  ["libro", "Hojear un libro"], ["hojas", "Las hojitas de las plantas"], ["regar", "Regar con la regadera"], ["frasco", "El frasco de galletas (tapa de vidrio)"], ["charco", "Brincar en un charquito"], ["vidrio", "Algo de vidrio que se rompe"], ["pum", "Chocar contra la pared"], ["tok", "Patear algo chiquito"], ["paso2", "El otro pasito (se turnan)"], ["bebida", "Tomar algo"], ["bostezo", "Bostezar con sueño"], ["panza", "La pancita que suena (hambre)"], ["suspiro", "Suspirar de aburrido"], ["traes", "¡Te atrapé! (las traes)"], ["necesidad", "Cuando algo ya se llenó"],
  ["voz", "La vocecita de los monitos al hablar (una sílaba: se afina con la voz de cada quien)"], ["toser", "Toser por el polvo"], ["cobija", "Jalar la cobija y acomodarse en la cama"], ["almohada", "Esponjar la almohada"], ["ronquido", "Dormir profundo (un ronquidito suave)"],
  ["pasto", "Los pasitos sobre el pasto"], ["aleteo", "Pajaritos que salen volando"], ["campanitas", "Las campanitas del viento"], ["brisa", "El viento entre las hojas del jardín (se repite)"], ["arroyo", "El río y la fuente de cerca (se repite)"],
  ["musica-baile", "Canción del tocadiscos (se repite)"], ["musica-cuna", "Canción de la cajita musical (se repite)"], ["musica-fiesta", "Canción de la bocina (se repite)"],
];

const SON = {
  pop: [["sine", 520, 1180, 0.09, 0.32], ["triangle", 1400, 1700, 0.05, 0.1, 0.03]],
  boing: [["sine", 220, 620, 0.12, 0.3], ["sine", 620, 330, 0.16, 0.22, 0.1]],
  levantar: [["triangle", 420, 980, 0.13, 0.22], ["sine", 1300, 1600, 0.06, 0.08, 0.06]],
  soltar: [["sine", 420, 180, 0.12, 0.32], ["ruido", 900, 400, 0.08, 0.12]],
  poof: [["ruido", 2600, 300, 0.32, 0.32], ["sine", 620, 120, 0.26, 0.2]],
  paso: [["ruido", 1300, 900, 0.035, 0.07]],
  paso2: [["ruido", 1100, 800, 0.035, 0.065]],
  correr: [["ruido", 1500, 1000, 0.03, 0.07]],
  sentar: [["ruido", 700, 260, 0.16, 0.2], ["sine", 300, 210, 0.12, 0.14]],
  dormir: [["sine", 784, 784, 0.45, 0.1], ["sine", 659, 659, 0.45, 0.1, 0.24], ["sine", 523, 523, 0.7, 0.1, 0.48]],
  burbujas: [["sine", 900, 1500, 0.05, 0.12], ["sine", 1200, 1900, 0.05, 0.1, 0.09], ["sine", 1000, 1700, 0.05, 0.1, 0.2], ["sine", 1400, 2100, 0.05, 0.08, 0.31]],
  comer: [["ruido", 1800, 1200, 0.05, 0.22], ["ruido", 1600, 1000, 0.05, 0.2, 0.14], ["ruido", 1900, 1300, 0.05, 0.2, 0.28], ["sine", 700, 900, 0.06, 0.08, 0.42]],
  cuchara: [["triangle", 2400, 2300, 0.04, 0.08], ["ruido", 1700, 1100, 0.05, 0.16, 0.12], ["ruido", 1500, 1000, 0.05, 0.14, 0.26]],
  mesa: [["sine", 320, 280, 0.08, 0.28], ["triangle", 1800, 1700, 0.06, 0.06, 0.02]],
  juntos: [["sine", 523, 523, 0.22, 0.13], ["sine", 659, 659, 0.22, 0.13, 0.12], ["sine", 784, 784, 0.22, 0.13, 0.24], ["sine", 1046, 1046, 0.5, 0.14, 0.36], ["sine", 1318, 1318, 0.6, 0.08, 0.48], ["sine", 2093, 2093, 0.4, 0.04, 0.5]],
  sarten: [["ruido", 5200, 3800, 1.4, 0.07], ["ruido", 4200, 3000, 1.4, 0.05, 0.3]],
  "horno-listo": [["sine", 1318, 1318, 0.5, 0.16], ["sine", 1760, 1760, 0.6, 0.12, 0.14]],
  whoosh: [["ruido", 500, 2200, 0.32, 0.16]],
  tele: [["square", 880, 880, 0.06, 0.05], ["square", 1320, 1320, 0.08, 0.05, 0.07]],
  clic: [["square", 1800, 1600, 0.02, 0.08], ["sine", 900, 700, 0.04, 0.1, 0.01]],
  cortina: [["ruido", 3400, 1400, 0.34, 0.13]],
  abrazo: [["sine", 523, 523, 0.3, 0.13], ["sine", 659, 659, 0.3, 0.13, 0.07], ["sine", 784, 784, 0.32, 0.13, 0.14], ["sine", 1046, 1046, 0.5, 0.12, 0.21], ["sine", 2093, 2093, 0.3, 0.04, 0.24]],
  beso: [["sine", 1500, 600, 0.11, 0.2], ["sine", 900, 1900, 0.09, 0.14, 0.1]],
  chocalas: [["ruido", 3000, 2600, 0.04, 0.32], ["sine", 1046, 1568, 0.18, 0.12, 0.04]],
  miau: [["triangle", 620, 1040, 0.16, 0.2], ["triangle", 1040, 560, 0.28, 0.18, 0.14]],
  guau: [["sawtooth", 320, 190, 0.11, 0.08], ["sawtooth", 300, 180, 0.12, 0.08, 0.17]],
  cuac: [["square", 950, 620, 0.12, 0.08], ["square", 900, 600, 0.12, 0.07, 0.14]],
  chillido: [["sine", 1300, 1900, 0.12, 0.16], ["sine", 1900, 1400, 0.1, 0.12, 0.1]],
  lluvia: [["ruido", 1500, 1300, 1.4, 0.07], ["ruido", 3000, 2800, 1.4, 0.04, 0.1]],
  trueno: [["ruido", 2600, 500, 0.22, 0.28], ["ruido", 300, 60, 3, 0.34, 0.04], ["ruido", 140, 45, 2.4, 0.28, 0.45], ["sine", 52, 34, 2.2, 0.16, 0.08]],
  auto: [["sawtooth", 62, 86, 1.1, 0.025], ["sawtooth", 86, 58, 1.1, 0.025, 1.1], ["ruido", 300, 1300, 1.1, 0.07], ["ruido", 1300, 280, 1.1, 0.07, 1.1]],
  claxon: [["square", 415, 415, 0.16, 0.025], ["square", 523, 523, 0.16, 0.02], ["square", 415, 415, 0.22, 0.025, 0.24], ["square", 523, 523, 0.22, 0.02, 0.24]],
  grillo: [["sine", 4300, 4300, 0.035, 0.025], ["sine", 4300, 4300, 0.035, 0.025, 0.07], ["sine", 4300, 4300, 0.035, 0.025, 0.14]],
  pajaritos: [["sine", 2800, 3700, 0.08, 0.045], ["sine", 3100, 2400, 0.1, 0.04, 0.13], ["sine", 3300, 4000, 0.06, 0.035, 0.3]],
  "puerta-cuarto": [["triangle", 240, 180, 0.16, 0.07], ["ruido", 900, 500, 0.12, 0.04, 0.04]],
  trampolin: [["sine", 180, 520, 0.22, 0.2], ["triangle", 360, 900, 0.18, 0.06, 0.02]],
  columpio: [["ruido", 400, 1800, 0.45, 0.14], ["triangle", 300, 420, 0.3, 0.04, 0.1]],
  pio: [["sine", 2200, 3300, 0.07, 0.12], ["sine", 2600, 3600, 0.06, 0.1, 0.11], ["sine", 2400, 3000, 0.05, 0.08, 0.2]],
  bici: [["sine", 2637, 2637, 0.32, 0.12], ["sine", 2637, 2637, 0.32, 0.1, 0.16]],
  pincel: [["ruido", 1800, 900, 0.18, 0.12], ["ruido", 1400, 700, 0.16, 0.1, 0.2]],
  micro: [["sine", 880, 880, 0.18, 0.12], ["sine", 880, 880, 0.18, 0.12, 0.26], ["sine", 1320, 1320, 0.3, 0.12, 0.52]],
  licuadora: [["sawtooth", 140, 220, 0.9, 0.05], ["ruido", 900, 1400, 0.9, 0.06]],
  campanita: [["sine", 1568, 1568, 0.6, 0.13], ["sine", 2093, 2093, 0.6, 0.1, 0.1], ["sine", 3136, 3136, 0.4, 0.04, 0.1]],
  agua: [["ruido", 1600, 1300, 1.3, 0.1], ["sine", 1200, 1700, 0.05, 0.06, 0.3], ["sine", 1100, 1600, 0.05, 0.06, 0.8]],
  regadera: [["ruido", 3800, 3200, 1.8, 0.09], ["ruido", 2200, 1900, 1.8, 0.05]],
  descarga: [["ruido", 900, 260, 1.3, 0.2], ["sine", 400, 900, 0.2, 0.06, 0.9]],
  brinco: [["sine", 300, 950, 0.14, 0.24]],
  aplauso: [["ruido", 2600, 2400, 0.03, 0.26], ["ruido", 2600, 2400, 0.03, 0.24, 0.16], ["ruido", 2600, 2400, 0.03, 0.26, 0.32], ["ruido", 2600, 2400, 0.03, 0.22, 0.48]],
  risa: [["sine", 760, 820, 0.08, 0.14], ["sine", 900, 960, 0.08, 0.14, 0.12], ["sine", 760, 820, 0.08, 0.13, 0.24], ["sine", 1000, 1060, 0.1, 0.12, 0.36]],
  saludo: [["sine", 660, 880, 0.12, 0.16], ["sine", 990, 1180, 0.14, 0.14, 0.12]],
  ding: [["sine", 1046, 1046, 0.25, 0.18], ["sine", 1568, 1568, 0.35, 0.14, 0.08]],
  nop: [["triangle", 320, 220, 0.18, 0.14]],
  fuego: [["ruido", 600, 400, 0.7, 0.1], ["ruido", 2400, 2000, 0.04, 0.08, 0.2], ["ruido", 2400, 2000, 0.04, 0.08, 0.45]],
  puerta: [["sine", 190, 170, 0.06, 0.32], ["sine", 190, 170, 0.06, 0.32, 0.16]],
  regalo: [["sine", 784, 784, 0.14, 0.14], ["sine", 988, 988, 0.14, 0.14, 0.08], ["sine", 1175, 1175, 0.14, 0.14, 0.16], ["sine", 1568, 1568, 0.4, 0.14, 0.24]],
  regalito: [["ruido", 2400, 900, 0.18, 0.16], ["sine", 784, 1568, 0.2, 0.14, 0.12], ["sine", 1046, 1046, 0.3, 0.12, 0.3], ["sine", 1318, 1318, 0.3, 0.12, 0.38], ["sine", 1568, 1568, 0.5, 0.12, 0.46]],
  crecer: [["sine", 400, 1200, 0.32, 0.14], ["sine", 2093, 2093, 0.3, 0.06, 0.28], ["sine", 2637, 2637, 0.3, 0.05, 0.36]],
  pez: [["sine", 1200, 1700, 0.06, 0.12], ["sine", 1500, 2000, 0.05, 0.08, 0.1]],
  tostador: [["triangle", 300, 900, 0.1, 0.24], ["square", 1800, 1600, 0.02, 0.06, 0.1]],
  cafe: [["ruido", 2000, 1700, 0.7, 0.08], ["sine", 500, 700, 0.06, 0.06, 0.2], ["sine", 520, 760, 0.06, 0.06, 0.5]],
  abrir: [["triangle", 360, 520, 0.12, 0.14], ["ruido", 1800, 1200, 0.1, 0.06]],
  hoja: [["sine", 700, 1100, 0.12, 0.16], ["sine", 1100, 1400, 0.1, 0.1, 0.08]],
  cerrar: [["sine", 900, 600, 0.12, 0.14]],
  tic: [["square", 2400, 2400, 0.015, 0.06], ["square", 1800, 1800, 0.015, 0.05, 0.25]],
  carta: [["ruido", 3000, 1800, 0.2, 0.1], ["sine", 1046, 1318, 0.2, 0.12, 0.16], ["sine", 1568, 1568, 0.3, 0.1, 0.3]],
  "carta-llega": [["sine", 1568, 1568, 0.4, 0.12], ["sine", 1318, 1318, 0.4, 0.12, 0.14], ["sine", 1760, 1760, 0.6, 0.12, 0.28]],
  mensaje: [["sine", 880, 1320, 0.1, 0.16], ["sine", 1320, 1760, 0.08, 0.1, 0.08]],
  "mensaje-llega": [["sine", 1320, 1320, 0.14, 0.14], ["sine", 1760, 1760, 0.22, 0.12, 0.1]],
  lavadora: [["ruido", 500, 700, 1.6, 0.12], ["sine", 90, 110, 1.6, 0.06]],
  consola: [["square", 660, 660, 0.06, 0.05], ["square", 880, 880, 0.06, 0.05, 0.08], ["square", 1320, 1320, 0.1, 0.05, 0.16], ["square", 1760, 1760, 0.12, 0.04, 0.26]],
  guitarra: [["triangle", 196, 196, 0.9, 0.12], ["triangle", 247, 247, 0.9, 0.1, 0.03], ["triangle", 294, 294, 0.9, 0.1, 0.06], ["triangle", 392, 392, 0.9, 0.08, 0.09]],
  piano: [["triangle", 262, 262, 0.9, 0.16], ["sine", 524, 524, 0.6, 0.06]],
  telescopio: [["sine", 2093, 2093, 0.4, 0.06], ["sine", 2637, 2637, 0.4, 0.05, 0.12], ["sine", 3136, 3136, 0.5, 0.04, 0.24]],
  alberca: [["ruido", 1400, 400, 0.5, 0.3], ["sine", 300, 900, 0.1, 0.06, 0.1], ["sine", 1200, 1800, 0.05, 0.06, 0.4]],
  // (Fase 56) Sonidos que sí suenan a lo que son.
  "trueno-lejos": [["ruido", 180, 55, 3.2, 0.22], ["ruido", 110, 45, 2.6, 0.18, 0.5], ["sine", 48, 36, 2.4, 0.12, 0.2]],
  viento: [["ruido", 380, 900, 1.6, 0.07], ["ruido", 900, 320, 2.2, 0.06, 1.1], ["ruido", 600, 1200, 1.2, 0.04, 0.4]],
  interruptor: [["square", 3400, 2600, 0.012, 0.09], ["triangle", 1500, 900, 0.03, 0.08, 0.006]],
  refri: [["ruido", 500, 220, 0.14, 0.22], ["triangle", 2600, 2100, 0.03, 0.05, 0.03], ["sine", 118, 118, 0.9, 0.035, 0.12], ["sine", 236, 236, 0.9, 0.015, 0.12]],
  buzon: [["triangle", 1180, 1130, 0.35, 0.09], ["triangle", 2470, 2420, 0.28, 0.06, 0.004], ["square", 620, 560, 0.04, 0.05], ["triangle", 1180, 1130, 0.2, 0.05, 0.22]],
  baul: [["sawtooth", 150, 96, 0.38, 0.04], ["ruido", 520, 260, 0.34, 0.08], ["sine", 170, 110, 0.12, 0.24, 0.36], ["ruido", 900, 400, 0.08, 0.1, 0.36]],
  ropero: [["sawtooth", 230, 170, 0.28, 0.035], ["ruido", 700, 400, 0.26, 0.05], ["sine", 190, 130, 0.1, 0.18, 0.28]],
  tapa: [["triangle", 880, 820, 0.1, 0.12], ["ruido", 2800, 1900, 0.09, 0.1], ["triangle", 640, 610, 0.14, 0.08, 0.14]],
  tirar: [["ruido", 1300, 500, 0.16, 0.18], ["sine", 240, 120, 0.12, 0.2, 0.06], ["ruido", 2400, 1600, 0.05, 0.06, 0.12]],
  hielera: [["ruido", 3200, 2600, 0.22, 0.07], ["triangle", 3300, 3200, 0.05, 0.06, 0.04], ["triangle", 2900, 2800, 0.05, 0.05, 0.11], ["triangle", 3600, 3500, 0.04, 0.05, 0.17], ["sine", 300, 200, 0.1, 0.1, 0.24]],
  neon: [["sawtooth", 120, 120, 0.45, 0.025], ["square", 240, 240, 0.45, 0.012], ["triangle", 2400, 2400, 0.03, 0.05], ["sawtooth", 120, 120, 0.12, 0.03, 0.55]],
  laptop: [["sine", 523, 523, 0.6, 0.07], ["sine", 784, 784, 0.6, 0.06, 0.03], ["sine", 1046, 1046, 0.7, 0.05, 0.06], ["sine", 1568, 1568, 0.6, 0.025, 0.09]],
  vidrio: [["ruido", 6200, 3800, 0.09, 0.3], ["triangle", 3135, 2900, 0.06, 0.1, 0.02], ["triangle", 4186, 3900, 0.05, 0.09, 0.07], ["ruido", 7000, 5200, 0.14, 0.16, 0.05], ["triangle", 2637, 2500, 0.07, 0.07, 0.13], ["sine", 3520, 3400, 0.05, 0.06, 0.2]],
  pum: [["sine", 140, 55, 0.22, 0.42], ["ruido", 700, 160, 0.16, 0.3], ["sine", 90, 60, 0.3, 0.2, 0.05]],
  tok: [["triangle", 900, 620, 0.05, 0.2], ["ruido", 2200, 1200, 0.04, 0.1]],
  // (Fase 128) Hablar, toser y la cama.
  voz: [["triangle", 236, 214, 0.1, 0.16], ["sine", 472, 430, 0.08, 0.07]],
  toser: [["ruido", 700, 420, 0.09, 0.2], ["triangle", 210, 130, 0.08, 0.1], ["ruido", 760, 400, 0.11, 0.17, 0.19], ["triangle", 200, 120, 0.09, 0.09, 0.19]],
  cobija: [["ruido", 900, 2100, 0.22, 0.17], ["ruido", 1800, 700, 0.34, 0.15, 0.18]],
  almohada: [["ruido", 420, 200, 0.12, 0.24], ["ruido", 520, 230, 0.12, 0.2, 0.2]],
  ronquido: [["ruido", 190, 260, 0.9, 0.07], ["ruido", 900, 420, 0.7, 0.03, 1.15]],
  achis: [["ruido", 900, 2600, 0.22, 0.07], ["ruido", 5200, 1400, 0.16, 0.26, 0.24], ["sine", 760, 380, 0.14, 0.1, 0.24]],
  auch: [["triangle", 920, 520, 0.16, 0.12], ["sine", 700, 420, 0.2, 0.1, 0.06]],
  fruta: [["ruido", 2600, 1900, 0.05, 0.12], ["sine", 520, 700, 0.06, 0.1, 0.02], ["ruido", 1800, 1400, 0.04, 0.06, 0.08]],
  libro: [["ruido", 4200, 2200, 0.09, 0.09], ["ruido", 3600, 1900, 0.09, 0.07, 0.11], ["ruido", 3000, 1700, 0.11, 0.06, 0.22]],
  pasto: [["ruido", 4600, 2900, 0.07, 0.05], ["ruido", 1500, 900, 0.04, 0.035, 0.01], ["ruido", 6200, 4400, 0.06, 0.022, 0.05]],
  aleteo: [0, 0.055, 0.11, 0.17, 0.235, 0.31, 0.4].flatMap((r, n) => [["ruido", 2300 + n * 90, 1200, 0.045, 0.16 - n * 0.018, r]]).concat([["sine", 3300, 4300, 0.05, 0.05, 0.03], ["sine", 3500, 4500, 0.05, 0.04, 0.12]]),
  campanitas: [["sine", 1760, 1757, 1.5, 0.1], ["sine", 4712, 4700, 0.7, 0.03, 0.002], ["sine", 2637, 2633, 1.2, 0.05, 0.09], ["triangle", 9100, 9000, 0.05, 0.012]],
  hojas: [["ruido", 5200, 3600, 0.3, 0.05], ["ruido", 4400, 3100, 0.26, 0.045, 0.12], ["ruido", 6000, 4200, 0.18, 0.03, 0.26]],
  regar: [["ruido", 2400, 2000, 0.9, 0.07], ["sine", 1400, 1800, 0.04, 0.04, 0.2], ["sine", 1300, 1700, 0.04, 0.04, 0.5], ["sine", 1500, 1900, 0.04, 0.03, 0.72]],
  charco: [["ruido", 2600, 700, 0.28, 0.26], ["sine", 320, 110, 0.16, 0.16, 0.02], ["ruido", 3400, 1500, 0.14, 0.12, 0.13], ["sine", 1400, 2200, 0.05, 0.05, 0.2]],
  bebida: [["sine", 500, 700, 0.06, 0.1], ["sine", 520, 720, 0.06, 0.1, 0.16], ["sine", 540, 760, 0.06, 0.1, 0.32], ["sine", 900, 1300, 0.12, 0.08, 0.5]],
  bostezo: [["triangle", 380, 520, 0.5, 0.07], ["triangle", 520, 300, 0.7, 0.07, 0.5]],
  panza: [["sine", 92, 58, 0.34, 0.1], ["sine", 74, 46, 0.42, 0.09, 0.28]],
  suspiro: [["sine", 320, 170, 0.8, 0.045]],
  traes: [["square", 784, 784, 0.08, 0.05], ["square", 1046, 1046, 0.08, 0.05, 0.08], ["square", 1568, 1568, 0.16, 0.05, 0.16], ["ruido", 3000, 1600, 0.08, 0.1]],
  necesidad: [["sine", 1046, 1046, 0.14, 0.12], ["sine", 1318, 1318, 0.14, 0.12, 0.09], ["sine", 1568, 1568, 0.3, 0.12, 0.18]],
  frasco: [["triangle", 2600, 2560, 0.18, 0.08], ["triangle", 3900, 3860, 0.14, 0.04, 0.004], ["ruido", 3000, 2000, 0.05, 0.05, 0.1]],
  hamaca: [["triangle", 180, 230, 0.4, 0.06], ["ruido", 900, 700, 0.3, 0.05, 0.1]],
};

// Las canciones (tocadiscos, cajita musical, bocina): [nota MIDI o 0 = silencio, duración en pasos].
const MELODIAS = {
  "musica-baile": { paso: 0.16, tipo: "triangle", vol: 0.07, notas: [[72, 1], [76, 1], [79, 1], [76, 1], [77, 2], [74, 2], [72, 1], [76, 1], [79, 2], [84, 2], [81, 1], [79, 1], [77, 1], [76, 1], [74, 2], [72, 2]], bajo: [48, 48, 53, 55] },
  "musica-cuna": { paso: 0.34, tipo: "sine", vol: 0.075, notas: [[76, 2], [79, 1], [84, 3], [83, 2], [79, 1], [76, 3], [74, 2], [76, 1], [79, 3], [72, 4]], bajo: null },
  "musica-fiesta": { paso: 0.13, tipo: "square", vol: 0.035, notas: [[69, 1], [0, 1], [72, 1], [76, 1], [74, 2], [72, 1], [69, 1], [67, 1], [0, 1], [69, 1], [72, 2], [76, 2], [74, 1], [72, 1], [69, 2]], bajo: [45, 45, 50, 52] },
};
const NOMBRES_VIEJOS = { baile: "musica-baile", cuna: "musica-cuna" };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const AUD = /\.(mp3|m4a|ogg|wav|aac)$/i;
const PREF = "editordev:casita-sonido";

export function leerPref() { try { return { on: true, vol: 0.85, musica: true, ...JSON.parse(localStorage.getItem(PREF) || "{}") }; } catch (e) { return { on: true, vol: 0.85, musica: true }; } }

/** Los archivos de cada carpeta: el índice (una sola petición) y, con un servidor de casa, lo recién dejado. */
let indice = null;
function cargarIndice() {
  return (indice ||= (async () => {
    const r = {};
    try { const x = await fetch(rutaAUrl("assets/sonidos-casita/indice.json"), { cache: "no-cache" }); if (x.ok) Object.assign(r, await x.json()); } catch (e) { /* nada */ }
    try {
      const dirs = await listar("assets/sonidos-casita/");
      if (dirs) for (const d of dirs.filter((h) => h.endsWith("/"))) {
        const n = d.slice(0, -1).toLowerCase();
        const fs = ((await listar(`assets/sonidos-casita/${d}`)) || []).filter((f) => AUD.test(f));
        if (fs.length) r[n] = fs.map((f) => `assets/sonidos-casita/${d}${f}`);
      }
    } catch (e) { /* nada */ }
    for (const [k, l] of Object.entries(r)) if (!Array.isArray(l) || !l.length) delete r[k];
    return r;
  })());
}

export function crearSonidos(app) {
  let ruido = null, pref = leerPref(), archivos = {};
  const buffers = new Map(), cuando = {}, ultimo = {};
  const indice = cargarIndice().then((r) => { archivos = r; });
  const ac = () => app.audio?.ac;
  const salida = () => app.audio?.general || ac().destination;
  const vol = () => Math.max(0, Math.min(1, +pref.vol || 0));
  const callado = () => !pref.on || !!app.sonidos?.callado;
  /** Que el motor esté despierto (se duerme para ahorrar pila) y luego sí, sonar. */
  function listo(cb) {
    if (!ac()) app.audio?._desbloquear?.();
    const c = ac();
    if (!c || document.hidden) return;
    if (c.state === "running") { cb(); return; }
    c.resume().then(() => { if (c.state === "running") cb(); }).catch(() => {});
  }
  function bufRuido() {
    if (ruido && ruido.sampleRate === ac().sampleRate) return ruido;
    const b = ac().createBuffer(1, ac().sampleRate * 1.5, ac().sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (ruido = b);
  }
  function nota([forma, de, a, dur, g, retraso = 0], t0, k, v, destino = salida()) {
    const c = ac(), t = t0 + retraso, gan = c.createGain();
    gan.gain.setValueAtTime(0.0001, t);
    gan.gain.exponentialRampToValueAtTime(Math.max(0.0002, g * v), t + Math.min(0.02, dur / 3));
    gan.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    gan.connect(destino);
    if (forma === "ruido") {
      const s = c.createBufferSource(), f = c.createBiquadFilter();
      s.buffer = bufRuido(); f.type = "bandpass"; f.Q.value = 1.4;
      f.frequency.setValueAtTime(de * k, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, a * k), t + dur);
      s.connect(f); f.connect(gan); s.start(t, Math.random()); s.stop(t + dur + 0.02);
    } else {
      const o = c.createOscillator();
      o.type = forma; o.frequency.setValueAtTime(de * k, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, a * k), t + dur);
      o.connect(gan); o.start(t); o.stop(t + dur + 0.02);
    }
  }
  /** Tu archivo decodificado (se guarda para la próxima). */
  function buffer(url) {
    let b = buffers.get(url);
    if (!b) {
      b = fetch(rutaAUrl(url)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("no")))).then((d) => new Promise((ok, mal) => { const p = ac().decodeAudioData(d, ok, mal); if (p?.then) p.then(ok, mal); })).catch(() => null);
      buffers.set(url, b);
    }
    return b;
  }
  /** Uno de tus archivos (si hay varios, se turnan sin repetir el último). */
  function deCarpeta(n) {
    const l = archivos[n];
    if (!l?.length) return null;
    let i = Math.floor(Math.random() * l.length);
    if (l.length > 1 && i === ultimo[n]) i = (i + 1) % l.length;
    ultimo[n] = i;
    return l[i];
  }
  function tocarArchivo(url, { tono = 1, volumen = 1, lazo = false } = {}) {
    return buffer(url).then((b) => {
      if (!b || !ac()) return null;
      const c = ac(), s = c.createBufferSource(), g = c.createGain();
      s.buffer = b; s.loop = lazo; s.playbackRate.value = tono;
      g.gain.value = vol() * volumen;
      s.connect(g).connect(salida());
      s.start();
      return { s, g };
    });
  }
  /** Suena uno (con un pelín de tono distinto cada vez, para que no canse). `nota` (MIDI) afina el piano. */
  function sonar(n, { tono = 1, volumen = 1, nota: midi = null } = {}) {
    n = NOMBRES_VIEJOS[n] || n;
    if (callado() || (!SON[n] && !archivos[n])) return;
    const ahora = performance.now();
    if (ahora - (cuando[n] || 0) < (midi != null ? 20 : 45)) return;
    cuando[n] = ahora;
    listo(() => {
      const mio = deCarpeta(n);
      const afinar = midi != null ? Math.pow(2, (midi - 60) / 12) : 1;
      if (mio) { tocarArchivo(mio, { tono: afinar * (midi != null ? 1 : tono * (0.98 + Math.random() * 0.04)), volumen }); return; }
      const k = (midi != null ? afinar : tono * (0.97 + Math.random() * 0.06));
      try { for (const x of SON[n]) nota(x, ac().currentTime + 0.005, k, vol() * volumen); } catch (e) { /* nada */ }
    });
  }
  /* ── (Fase 128) LA VOZ: una sílaba hablada ──
     Como una garganta de verdad en chiquito: una fuente (el zumbido de las cuerdas, o puro aire si susurra) que pasa por
     las resonancias de la boca (los formantes de cada vocal: por eso la «a» suena a «a» y la «i» a «i»), con el soplido
     o el golpecito de su consonante antes. `hz` a `hz2`: cómo sube o baja; `timbre`: qué tan grande es quien habla. */
  const FORMANTES = { a: [820, 1260, 2550], e: [470, 1880, 2500], i: [310, 2250, 2950], o: [480, 880, 2450], u: [340, 760, 2300], m: [250, 900, 2100] };
  function silaba({ v = "a", con = "", hz = 220, hz2 = hz, ms = 95, volumen = 1, timbre = 1, aire = 0.05, pan = 0, en = 0 } = {}) {
    if (callado() || pref.voces === false) return;
    listo(() => {
      const mio = deCarpeta("voz");
      if (mio) { setTimeout(tocarArchivo, en, mio, { tono: Math.max(0.5, Math.min(2.4, hz / 220)), volumen: volumen * 0.8 }); return; }
      try {
        const c = ac(), t = c.currentTime + 0.004 + en / 1000, d = Math.max(0.045, ms / 1000), F = FORMANTES[v] || FORMANTES.a, nivel = vol() * volumen;
        const sal = c.createGain(), suave = c.createBiquadFilter(); suave.type = "lowpass"; suave.frequency.value = 4200 * Math.min(1.2, timbre);
        let fin = sal; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.7, Math.min(0.7, pan)); sal.connect(p); fin = p; }
        fin.connect(salida()); suave.connect(sal);
        const t1 = t + (/[sfjzgxh]/.test(con) ? 0.03 : /[ptkcqbd]/.test(con) ? 0.012 : 0);
        sal.gain.setValueAtTime(0.0001, t); sal.gain.exponentialRampToValueAtTime(Math.max(0.0002, nivel), t1 + 0.014);
        sal.gain.setValueAtTime(Math.max(0.0002, nivel), t1 + d * 0.45); sal.gain.exponentialRampToValueAtTime(0.0001, t1 + d + 0.03);
        // Las cuerdas (y su octava, para que tenga cuerpo).
        const fuente = c.createGain(); fuente.gain.value = 1;
        if (aire < 0.95) for (const [forma, k, g] of [["sawtooth", 1, 0.62], ["triangle", 1, 0.5]]) {
          const o = c.createOscillator(), g0 = c.createGain(); o.type = forma; g0.gain.value = g * (1 - aire);
          o.frequency.setValueAtTime(hz * k, t); o.frequency.exponentialRampToValueAtTime(Math.max(40, hz2 * k), t1 + d); o.connect(g0).connect(fuente); o.start(t1); o.stop(t1 + d + 0.05);
        }
        if (aire > 0) { const s = c.createBufferSource(), g0 = c.createGain(); s.buffer = bufRuido(); g0.gain.value = aire * 1.5; s.connect(g0).connect(fuente); s.start(t1, Math.random()); s.stop(t1 + d + 0.05); }
        // La boca.
        F.forEach((f, i) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = "bandpass"; b.frequency.value = f * timbre; b.Q.value = [5, 8, 9][i]; g.gain.value = [0.95, 0.6, 0.22][i]; fuente.connect(b).connect(g).connect(suave); });
        { const g = c.createGain(), l = c.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 420 * timbre; g.gain.value = 0.22; fuente.connect(l).connect(g).connect(suave); }
        // La consonante: el soplido (s, f, j, ch) o el golpecito (p, t, k).
        if (/[sfjzxh]/.test(con)) nota(["ruido", con.includes("j") || con === "h" ? 1500 : 5200, con.includes("j") ? 1200 : 4300, 0.045, 0.05], t, 1, nivel, fin);
        else if (/[ptkcq]/.test(con)) nota(["ruido", 2600, 1500, 0.018, 0.08], t, 1, nivel, fin);
        else if (/[bdg]/.test(con)) nota(["sine", hz * 0.8, hz, 0.03, 0.1], t, 1, nivel, fin);
        setTimeout(() => { try { fin.disconnect(); sal.disconnect(); } catch (e) { /* nada */ } }, en + ms + 260);
      } catch (e) { /* nada */ }
    });
  }
  /** Una canción en bucle (tu archivo o la hecha aquí); devuelve cómo pararla. */
  function musica(nombre) {
    nombre = NOMBRES_VIEJOS[nombre] || nombre;
    const m = MELODIAS[nombre];
    let vivo = true, pararArchivo = null, id = 0;
    if (callado() || pref.musica === false) return () => {};
    const mio = deCarpeta(nombre);
    if (mio) {
      listo(() => tocarArchivo(mio, { lazo: true, volumen: 0.8 }).then((r) => {
        if (!r) return;
        if (!vivo) { try { r.s.stop(); } catch (e) { /* nada */ } return; }
        pararArchivo = () => { try { r.g.gain.setTargetAtTime(0, ac().currentTime, 0.12); r.s.stop(ac().currentTime + 0.5); } catch (e) { /* nada */ } };
      }));
      return () => { vivo = false; pararArchivo?.(); };
    }
    if (!m) return () => {};
    let i = 0, t = 0, bajo = 0;
    const tic = () => {
      if (!vivo || callado()) return;
      listo(() => {
        const c = ac(), ahora = c.currentTime;
        if (t < ahora) t = ahora + 0.05;
        while (t < ahora + 0.4) {
          const [n, d] = m.notas[i % m.notas.length];
          if (n) nota([m.tipo, hz(n), hz(n), m.paso * d * 0.95, m.vol], t, 1, vol());
          if (m.bajo && i % 4 === 0) { const b = m.bajo[bajo++ % m.bajo.length]; nota(["sine", hz(b), hz(b), m.paso * 3.5, m.vol * 0.8], t, 1, vol()); }
          t += m.paso * d; i++;
        }
      });
    };
    tic();
    id = setInterval(tic, 150);
    return () => { vivo = false; clearInterval(id); };
  }
  /** La lluvia en bucle (tu archivo o un soplido suave); devuelve cómo cambiar su volumen y pararla. */
  function lluvia(nivel = 1) {
    let vivo = true, nodos = null;
    const mio = deCarpeta("lluvia"), base = () => (mio ? 0.9 : 0.1) * vol() * nivel;
    if (callado()) return { nivel() {}, parar() {} };
    listo(() => {
      if (!vivo) return;
      if (mio) { tocarArchivo(mio, { lazo: true, volumen: nivel }).then((r) => { if (!r) return; nodos = { g: r.g, s: [r.s] }; if (!vivo) cortar(); }); return; }
      const c = ac(), s = c.createBufferSource(), h = c.createBiquadFilter(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = bufRuido(); s.loop = true; h.type = "highpass"; h.frequency.value = 500; f.type = "lowpass"; f.frequency.value = 2600;
      g.gain.value = 0.0001; g.gain.setTargetAtTime(base(), c.currentTime, 0.8);
      s.connect(h).connect(f).connect(g).connect(salida()); s.start();
      nodos = { g, s: [s] };
    });
    function cortar() { try { if (nodos) { nodos.g.gain.setTargetAtTime(0.0001, ac().currentTime, 0.4); for (const x of nodos.s) x.stop(ac().currentTime + 1.6); } } catch (e) { /* nada */ } }
    return {
      nivel(n) { nivel = n; try { nodos?.g.gain.setTargetAtTime(base(), ac().currentTime, 0.5); } catch (e) { /* nada */ } },
      parar() { vivo = false; cortar(); },
    };
  }
  /** (Fase 129) EL AIRE DEL JARDÍN: un soplido hondo, las hojas que se tallan y el agua de cerca, siempre andando y siguiendo
   *  lo que se ve: `nivel(viento, follaje, agua)`, de 0 a 1. Con tus archivos en «brisa» y «arroyo», suenan los tuyos. */
  function aire() {
    let vivo = true, V = null; const ult = [0, 0, 0];
    if (callado()) return { nivel() {}, parar() {}, mudo: true };
    listo(() => {
      if (!vivo) return; const c = ac(), b = bufRuido(), n = [], capa = (filtros, vel) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = vel; let u = s; for (const [t, f, q] of filtros) { const x = c.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; u.connect(x); u = x; } g.gain.value = 0.0001; u.connect(g).connect(salida()); s.start(0, Math.random()); n.push(s); return { g, f: filtros.length ? u : null }; };
      V = { n, soplo: capa([["lowpass", 520, 0.6], ["bandpass", 260, 0.7]], 0.5), hojas: capa([["highpass", 2600, 0.5], ["lowpass", 7200, 0.4]], 0.9), agua: capa([["highpass", 420, 0.5], ["bandpass", 1250, 0.8]], 0.72), m: {} };
      for (const [k, d] of [["brisa", "hojas"], ["arroyo", "agua"]]) { const f = deCarpeta(k); if (f) tocarArchivo(f, { lazo: true, volumen: 0 }).then((r) => { if (!r || !V) return; if (!vivo) { r.s.stop(); return; } V.m[d] = r.g; V.n.push(r.s); }); }
      if (!vivo) cortar(); else poner(...ult);
    });
    function a(g, v, s) { try { g.gain.setTargetAtTime(Math.max(0.0001, v * vol()), ac().currentTime, s); } catch (e) { /* nada */ } }
    function poner(w, h, q) { if (!V) return; a(V.soplo.g, w * w * 0.62, 0.35); a(V.hojas.g, V.m.hojas ? 0 : h * w * 0.085, 0.22); a(V.agua.g, V.m.agua ? 0 : q * 0.11, 0.5); if (V.m.hojas) a(V.m.hojas, w * 0.9, 0.3); if (V.m.agua) a(V.m.agua, q * 0.8, 0.5); try { V.soplo.f.frequency.setTargetAtTime(200 + w * 380, ac().currentTime, 0.4); } catch (e) { /* nada */ } }
    function cortar() { if (!V) return; const c = ac(), q = V; V = null; for (const g of [q.soplo.g, q.hojas.g, q.agua.g, ...Object.values(q.m)]) try { g.gain.setTargetAtTime(0.0001, c.currentTime, 0.35); } catch (e) { /* nada */ } for (const s of q.n) try { s.stop(c.currentTime + 1.5); } catch (e) { /* nada */ } }
    return { nivel(w, h, q) { ult[0] = w; ult[1] = h; ult[2] = q; if (callado() || document.hidden) poner(0, 0, 0); else poner(w, h, q); }, parar() { vivo = false; cortar(); } };
  }
  /** (Pantalla de carga) Deja listos tus archivos y el ruido base, para que el primer sonido no tarde. */
  function precargar() {
    return indice.then(() => {
      if (!ac()) return null;
      bufRuido();
      return Promise.all(Object.values(archivos).flat().slice(0, 48).map(buffer));
    });
  }
  return {
    lluvia, aire, precargar,
    sonar, musica, silaba,
    get pref() { return pref; },
    ponerPref(c) { pref = { ...pref, ...c }; try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch (e) { /* nada */ } },
    /** (Para Ajustes) qué sonidos tienen archivo tuyo. */
    tuyos() { return Object.keys(archivos).filter((k) => archivos[k]?.length); },
  };
}
