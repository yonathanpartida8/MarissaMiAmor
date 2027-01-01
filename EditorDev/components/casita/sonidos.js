/**
 * LOS SONIDOS DE LA CASITA (Fase 130: grabaciones reales). Cada uno tiene su nombre y su carpeta en
 * `assets/sonidos-casita/<nombre>/`: si dejas ahí tu archivo (.mp3, .m4a, .ogg o .wav, con el nombre que quieras; si dejas
 * varios, se turnan), suena el tuyo; si no, el de fábrica: `EditorDev/assets/sonidos/<nombre>.mp3`.
 * (La lista de lo que hay en tus carpetas la escribe `node herramientas/sonidos-casita.mjs`; la acción de GitHub lo hace sola.)
 *
 * Los de fábrica son grabaciones de verdad, de dominio público (quién las hizo: assets/sonidos/CREDITOS.md), preparadas con
 * `herramientas/sonidos-reales/`. Cada archivo trae varias tomas del mismo sonido y `indice.json` dice dónde está cada una:
 * se barajean para que dos pasos seguidos nunca suenen igual. Los avisos y las canciones los toca una orquestita de verdad.
 *
 * Tienen su propio interruptor y volumen (Ajustes de la casita): no dependen de los del editor.
 * Mientras la casita está abierta, la canción del editor se calla y el motor de audio no se duerme.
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
  // (Fase 130) Más precisos: cada golpe según de qué es, cada herramienta con su sonido y lo de la calle por separado.
  ["paso-duro", "Los pasitos sobre mosaico, barro o piedra"], ["paso-alfombra", "Los pasitos sobre la alfombra"], ["golpe-suave", "Algo suavecito que cae (cojines, peluches)"], ["golpe-madera", "Algo de madera que choca o cae"], ["golpe-metal", "Algo de metal que choca"], ["golpe-vidrio", "Vidrio o cerámica que choca sin romperse"], ["pelota", "El bote de la pelota"],
  ["aspirar", "La aspiradora"], ["barrer", "Barrer con la escoba o el rastrillo"], ["trapear", "Trapear el piso"], ["sacudir", "Sacudir con el plumero"], ["soplar", "Apagar las velitas"], ["teclado", "Escribir en la compu"], ["ronroneo", "El gatito contento"],
  ["perro-lejos", "Un perrito que ladra a lo lejos"], ["campana-lejos", "La campana de la iglesia, a lo lejos"], ["avion", "Un avión que pasa muy alto"], ["tren-lejos", "Un tren a lo lejos, de noche"], ["buho", "Un búho en la noche"], ["auto-mojado", "Un carro que pasa con la calle mojada"],
  ["ciudad", "La ciudad de día, a lo lejos (se repite)"], ["ciudad-noche", "La ciudad de noche (se repite)"], ["barrio", "El jardín de día con sus pajaritos (se repite)"], ["noche", "Los grillitos de la noche (se repite)"], ["lluvia-ventana", "La lluvia oída desde adentro (se repite)"], ["ventarron", "El viento fuerte de la tormenta (se repite)"], ["fuente", "El agüita de la fuente (se repite)"], ["fogata", "La leña que truena en la chimenea (se repite)"],
  // (Fase 131) El mundo de afuera (lo que se repite dice «se repite»).
  ["mundo-olas", "Las olas en la orilla (se repite)"], ["mundo-mar", "El mar, desde lejos (se repite)"], ["mundo-bosque", "El bosque de día (se repite)"], ["mundo-insectos", "Los insectos del bosque (se repite)"], ["mundo-ranas", "Las ranas del lago (se repite)"], ["mundo-cueva", "Adentro de la cueva (se repite)"], ["mundo-cascada", "La cascada (se repite)"], ["mundo-pueblo", "La gente del pueblo (se repite)"], ["mundo-motor", "El motor de un coche (se repite)"], ["mundo-antorcha", "La antorcha encendida (se repite)"], ["mundo-vals", "El vals de Lucía (se repite)"],
  ["mundo-gaviota", "Las gaviotas"], ["mundo-cuervo", "Los cuervos"], ["mundo-gallina", "Las gallinas"], ["mundo-cabra", "Las cabras"], ["mundo-vaca", "Las vacas del rancho"], ["mundo-caballo", "Los caballos"], ["mundo-resopla", "Un caballo que resopla"], ["mundo-borrego", "Los borregos"], ["mundo-cerdo", "Los cochinitos"], ["mundo-galope", "El galope (se repite)"], ["mundo-arranca", "Un coche que arranca"], ["mundo-alarma", "La alarma de un coche (se repite)"], ["mundo-sirena", "La sirena de la patrulla (se repite)"], ["mundo-choque", "Un choque fuerte"], ["golpe-puno", "Un puñetazo"], ["mundo-venado", "El resoplido del venado"], ["mundo-lobo", "Un aullido muy lejos"], ["mundo-aleteo", "Pájaros grandes que salen volando"],
  ["mundo-gota", "Una gota en la cueva"], ["mundo-campana", "La campana de Santa Lucía"], ["mundo-chirrido", "Un coche que frena de golpe"], ["mundo-frenoaire", "El aire de los frenos del camión"], ["mundo-porton", "El portón del jardín"], ["mundo-reja", "Una reja vieja"], ["mundo-cofre", "Abrir un cofre"], ["mundo-molino", "El molino que rechina"], ["mundo-rama", "Una rama que truena"], ["mundo-golpes", "Alguien toca la puerta"], ["mundo-susurro", "Susurros entre los árboles"], ["mundo-tarareo", "Alguien tararea"], ["mundo-lamento", "Un canto que nadie canta"], ["mundo-procesion", "Voces en el camino"], ["mundo-suspiro", "Un suspiro al oído"], ["mundo-radio", "Un radio sin señal"], ["mundo-papel", "Una hoja vieja"], ["mundo-chapuzon", "Echarse al agua"], ["mundo-cerillo", "Encender la llama"], ["mundo-concha", "Levantar una concha"], ["mundo-piedra", "Una piedra que suena"],
  ["paso-grava", "Los pasos en la grava"], ["paso-hojas", "Los pasos en las hojas secas"], ["paso-arena", "Los pasos en la arena"], ["paso-agua", "Los pasos en el agua"],
  // (Fase 134) La música del pueblo, las campanas, la calle y lo de la acción.
  ["mexico-son", "El son del mariachi en la plaza (se repite)"], ["mexico-bolero", "El bolero de la fonda (se repite)"], ["mexico-norteno", "La polka norteña del rancho (se repite)"], ["mexico-jarocho", "El son jarocho de la playa (se repite)"], ["mexico-marimba", "La marimba del mercado (se repite)"], ["mexico-cempasuchil", "Guitarra y violín del camposanto (se repite)"], ["mexico-organillo", "El organillero (se repite)"], ["mexico-banda", "La banda del pueblo (se repite)"], ["mexico-danzon", "El danzón del puerto (se repite)"],
  ["campana-hora", "La campana grande que da la hora"], ["campana-repique", "El repique de campanas (llaman a misa)"], ["campana-duelo", "La campana del camposanto"], ["campanilla", "La campanita del paletero"], ["pregon-gas", "El señor del gas"], ["silbato-camotes", "El silbato de los camotes"], ["afilador", "El silbato del afilador"], ["mercado", "La gente en el mercado (se repite)"], ["comal", "El comal de los tacos (se repite)"], ["taquero", "El taquero picando carne"],
  ["pistola", "Un balazo de pistola"], ["escopeta", "Un balazo de escopeta"], ["balazo-lejos", "Un balazo a lo lejos"], ["recarga", "Recargar"], ["casquillo", "El casquillo que cae"], ["bala-metal", "Una bala en lámina"], ["bala-pega", "Una bala que pega"], ["bala-zumba", "Una bala que pasa zumbando"], ["quejido-el", "Un quejido de él"], ["quejido-ella", "Un quejido de ella"], ["grito-el", "Un grito de él"], ["grito-ella", "Un grito de ella"], ["latido", "El corazón cuando queda poca vida"], ["jadeo", "Respirar muy cansado"],
  ["moto-motor", "El motor de la moto (se repite)"], ["moto-arranca", "La moto que arranca"], ["moto-acelera", "Una moto que pasa"], ["bocina-auto", "La bocina del coche (se repite)"], ["bocina-troca", "La bocina de la camioneta (se repite)"], ["bocina-moto", "La bocina de la moto (se repite)"], ["bocina-cucaracha", "La bocina que toca «La cucaracha»"],
  ["musica-baile", "Canción del tocadiscos (se repite)"], ["musica-cuna", "Canción de la cajita musical (se repite)"], ["musica-fiesta", "Canción de la bocina (se repite)"],
];

const NOMBRES_VIEJOS = { baile: "musica-baile", cuna: "musica-cuna" };
const AUD = /\.(mp3|m4a|ogg|wav|aac)$/i;
const PREF = "editordev:casita-sonido";
/** Dónde viven las grabaciones de fábrica y su lista: { nombre: { a: archivo, v: [[dónde empieza, cuánto dura]…], g, t, r } }. */
const FABRICA = "EditorDev/assets/sonidos/";
/** Los que se usan a cada rato: se traen en «Compilando las cositas»; los demás, en los ratos libres. */
const PRIMERO = ["voz-el", "voz-ella", "paso", "paso-duro", "paso-alfombra", "pasto", "pop", "clic", "ding", "nop", "abrir", "cerrar", "levantar", "soltar", "whoosh", "interruptor", "sentar", "cobija", "puerta-cuarto", "golpe-suave", "golpe-madera", "poof", "hojas", "tok", "mesa", "beso", "miau"];

export function leerPref() { try { return { on: true, vol: 0.85, musica: true, ...JSON.parse(localStorage.getItem(PREF) || "{}") }; } catch (e) { return { on: true, vol: 0.85, musica: true }; } }

/** Los archivos de cada carpeta: el índice (una sola petición) y, con un servidor de casa, lo recién dejado. */
let indice = null, fabrica = null;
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
const cargarFabrica = () => (fabrica ||= fetch(rutaAUrl(FABRICA + "indice.json"), { cache: "no-cache" }).then((r) => (r.ok ? r.json() : {})).catch(() => { fabrica = null; return {}; }));
const lim = (x, a, b) => Math.max(a, Math.min(b, x)), azar = (a, b) => a + Math.random() * (b - a);

/* ── LOS LUGARES ── Cómo rebota el sonido en cada uno: [segundos de eco, qué tan brillante (0 a 1), cuánto se oye]. */
const LUGARES = { sala: [0.42, 0.34, 0.16], cocina: [0.5, 0.62, 0.2], recamara: [0.3, 0.22, 0.12], bano: [0.95, 0.86, 0.36], estudio: [0.36, 0.3, 0.14], terraza: [0.5, 0.3, 0.05], jardin: [0.7, 0.25, 0.04], cueva: [2.6, 0.3, 0.42] };

export function crearSonidos(app) {
  let pref = leerPref(), archivos = {}, F = {}, B = null, lugarK = "";
  const buffers = new Map(), cuando = {}, bolsa = {}, sonando = new Set(), mias = cargarIndice().then((r) => { archivos = r; }), suyas = cargarFabrica().then((r) => { F = r; if (!Object.keys(r).length) otra(4000); });
  // (Si la señal falló justo al abrir, se vuelve a pedir la lista: nunca se queda muda toda la visita.)
  function otra(ms) { fabrica = null; setTimeout(() => cargarFabrica().then((r) => { if (Object.keys(r).length) F = r; else if (ms < 60000) otra(ms * 2); }), ms); }
  const indice = Promise.all([mias, suyas]);
  const ac = () => app.audio?.ac;
  const vol = () => lim(+pref.vol || 0, 0, 1);
  const callado = () => !pref.on || !!app.sonidos?.callado;
  /** Que el motor esté despierto (se duerme para ahorrar pila) y luego sí, sonar. */
  function listo(cb) {
    if (!ac()) app.audio?._desbloquear?.();
    const c = ac();
    if (!c || document.hidden) return;
    if (c.state === "running") { cb(); return; }
    c.resume().then(() => { if (c.state === "running") cb(); }).catch(() => {});
  }

  /* ═════════════ La mesa de mezclas ═════════════
     Cuatro canales (efectos, ambiente, música y voz) → volumen → un compresor suave que los junta → un limitador que no deja
     que nada sature, aunque suene todo a la vez. El eco del cuarto va aparte y sólo le toca a lo que pasa adentro. */
  function mesa() {
    const c = ac(); if (B && B.c === c) return B;
    const g = (v) => { const x = c.createGain(); x.gain.value = v; return x; }, comp = (o) => { const x = c.createDynamicsCompressor(); for (const [k, v] of Object.entries(o)) x[k].value = v; return x; };
    const maestro = g(vol()), junta = comp({ threshold: -20, knee: 16, ratio: 2.2, attack: 0.012, release: 0.22 }), tope = comp({ threshold: -3, knee: 0, ratio: 20, attack: 0.002, release: 0.09 });
    // (Los picos cortitos que al limitador se le escapan se redondean: nunca truena la bocina.)
    const orilla = c.createWaveShaper(), N = 2049, cu = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1)) * 2 - 1, a = Math.abs(x); cu[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.22 * Math.tanh((a - 0.7) / 0.22)); } orilla.curve = cu;
    maestro.connect(junta); junta.connect(tope); tope.connect(orilla); orilla.connect(app.audio?.general || c.destination);
    B = { c, maestro, efectos: g(1), ambiente: g(1.45), musica: g(1), voz: g(1), manda: g(1), eco: c.createConvolver(), vuelve: g(0) };
    for (const k of ["efectos", "ambiente", "musica", "voz"]) B[k].connect(maestro);
    const seca = c.createBiquadFilter(); seca.type = "highpass"; seca.frequency.value = 340; seca.Q.value = 0.6; B.manda.connect(seca); seca.connect(B.eco);   // (El eco sin graves: con ellos, un pasito dejaba una cola como de cohete.)
     B.eco.connect(B.vuelve); B.vuelve.connect(maestro); lugarK = ""; return B;
  }
  /** En qué cuarto estás: cambia el eco (el baño rebota brillante, la recámara con cobijas casi no, afuera se va). */
  function lugar(k) {
    if (!ac() || ac().state !== "running" || k === lugarK) return; const b = mesa(), c = b.c, [seg, luz, cuanto] = LUGARES[k] || LUGARES.sala; lugarK = k;
    try {
      const n = Math.ceil(seg * 1.5 * c.sampleRate), ir = c.createBuffer(2, n, c.sampleRate);
      for (let q = 0; q < 2; q++) {
        const d = ir.getChannelData(q); let y = 0;
        // Los primeros rebotes (las paredes) y luego la cola, que se va apagando y oscureciendo.
        for (let i = 0; i < 9; i++) { const t = Math.floor(c.sampleRate * (0.004 + (i * 0.0053 + ((i * 7 + q * 3) % 5) * 0.0011) * (0.7 + seg))); if (t < n) d[t] += (i & 1 ? -1 : 1) * 0.5 * 0.8 ** i; }
        for (let i = Math.floor(c.sampleRate * 0.012); i < n; i++) { const t = i / c.sampleRate, k2 = lim(luz * (1 - t / (seg * 2)), 0.04, 0.95); y += k2 * (Math.random() * 2 - 1 - y); d[i] += y * Math.exp((-6.9 * t) / seg) * 0.5; }
      }
      b.eco.buffer = ir; b.vuelve.gain.setTargetAtTime(cuanto * 2.2, c.currentTime, 0.1);
    } catch (e) { /* sin eco */ }
  }

  /* ═════════════ Las grabaciones ═════════════ */
  /** Un archivo ya decodificado (se guarda; si se juntan demasiados, se sueltan los que hace más que no suenan). */
  function buffer(url) {
    let b = buffers.get(url);
    if (b) { buffers.delete(url); buffers.set(url, b); return b.p; }
    b = { n: 0, p: fetch(rutaAUrl(url)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("no")))).then((d) => new Promise((ok, mal) => { const p = ac().decodeAudioData(d, ok, mal); if (p?.then) p.then(ok, mal); })).then((x) => { b.n = x.length * x.numberOfChannels * 4; b.x = x; limpia(); return x; }).catch(() => { buffers.delete(url); return null; }) };
    buffers.set(url, b); return b.p;
  }
  const TOPE = (navigator.deviceMemory || 4) <= 3 ? 34e6 : 70e6;
  function limpia() { let t = 0; for (const b of buffers.values()) t += b.n; for (const [k, b] of buffers) { if (t <= TOPE) break; if (!b.n || b.fijo) continue; t -= b.n; buffers.delete(k); } }
  /** Cada decodificador deja un pelito distinto de silencio al principio: se mide para que cada golpecito entre justo a tiempo. */
  function corrido(x, f) {
    if (x._d != null) return x._d; const d = x.getChannelData(0), n = Math.min(d.length, Math.ceil(x.sampleRate * 0.4)); let i = 0; while (i < n && Math.abs(d[i]) < 0.012) i++;
    return (x._d = f.o != null && i < n ? lim(i / x.sampleRate - f.o, -0.06, 0.09) : 0);
  }
  /** Las variantes se barajean: no se repite ninguna hasta que ya salieron todas. */
  function sigue(n, cuantas) {
    if (cuantas < 2) return 0; let b = bolsa[n]; if (!b?.l.length) { const u = b?.u ?? -1, l = Array.from({ length: cuantas }, (_, i) => i).sort(() => Math.random() - 0.5); if (l[l.length - 1] === u) l.reverse(); b = bolsa[n] = { l, u }; }
    return (b.u = b.l.pop());
  }
  /** De dónde sale: los tuyos primero (tu carpeta), si no el de fábrica. */
  function fuente(n) {
    const l = archivos[n]; if (l?.length) return { url: l[sigue("m:" + n, l.length)], f: { v: null, g: 1, t: 0.02, r: 0.5 } };
    const f = F[n]; return f ? { url: FABRICA + f.a, f } : null;
  }
  /** Suena uno. `tono` lo hace más agudo o grave; `nota` (MIDI) afina el piano; `pan` (−1 a 1) y `lejos` (0 a 1) lo ponen en su lugar. */
  function sonar(n, { tono = 1, volumen = 1, nota: midi = null, pan = 0, pan2 = null, lejos = 0, canal = "efectos", eco = 1 } = {}) {
    n = NOMBRES_VIEJOS[n] || n;
    if (!n || callado() || volumen <= 0.004) return;
    const pedido = performance.now(); if (pedido - (cuando[n] || 0) < (midi != null ? 20 : 45)) return; cuando[n] = pedido;
    listo(() => indice.then(() => {
      const q = fuente(n); if (!q) return;
      buffer(q.url).then((x) => {
        // (Si el teléfono tardó en traerlo la primera vez, ya no viene al caso: un paso que suena tarde se oye mal.)
        if (!x || !ac() || performance.now() - pedido > 900) return;
        const { f } = q, b = mesa(), c = b.c, t = c.currentTime + 0.004, s = c.createBufferSource(), g = c.createGain(), vs = f.v, i = !vs ? 0 : midi != null && f.notas ? f.notas.reduce((a, m, q2) => (Math.abs(m - midi) < Math.abs(f.notas[a] - midi) ? q2 : a), 0) : sigue(n, vs.length);
        const k = (midi != null ? 2 ** ((midi - (f.notas ? f.notas[i] : 60)) / 12) : tono * (1 + azar(-1, 1) * (f.t ?? 0.04))), nivel = volumen * (f.g ?? 1) * (midi != null ? 1 : 10 ** (azar(-1.2, 0.6) / 20));
        s.buffer = x; s.playbackRate.value = lim(k, 0.25, 4); g.gain.value = nivel; let u = s.connect(g);
        // (Lejos o tras la pared se van los agudos… y también los graves: si no, un carro que pasa queda en puro retumbo y parece explosión.)
        if (lejos > 0.02) { const z = lim(lejos, 0, 1), l = c.createBiquadFilter(), h = c.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = 16000 * 0.085 ** z; l.Q.value = 0.3; h.type = "highpass"; h.frequency.value = 40 + (n.startsWith("trueno") ? 40 : 330) * z; h.Q.value = 0.5; u = u.connect(l).connect(h); }
        let p = null; if ((pan || pan2 != null) && c.createStereoPanner) { p = c.createStereoPanner(); p.pan.value = lim(pan, -0.9, 0.9); u = u.connect(p); }
        u.connect(b[canal] || b.efectos); const r = (f.r ?? 0.5) * eco; if (r > 0.01 && canal === "efectos") { const m = c.createGain(); m.gain.value = r * (1 + lejos); u.connect(m).connect(b.manda); }
        const d0 = vs ? Math.max(0, vs[i][0] + corrido(x, f)) : 0, dur = vs ? vs[i][1] + 0.02 : x.duration;
        if (pan2 != null && p) p.pan.linearRampToValueAtTime(lim(pan2, -0.9, 0.9), t + dur / k);
        // Nunca más de 26 a la vez: el más viejo se va suavecito.
        if (sonando.size > 26) { const v = sonando.values().next().value; sonando.delete(v); try { v.g.gain.setTargetAtTime(0, t, 0.02); v.s.stop(t + 0.12); } catch (e) { /* ya */ } }
        const yo = { s, g }; sonando.add(yo); s.onended = () => { sonando.delete(yo); try { u.disconnect(); g.disconnect(); } catch (e) { /* nada */ } }; s.start(t, d0, dur);
      });
    }));
  }

  /* ═════════════ Lo que se repite sin que se note ═════════════
     Los de fábrica ya vienen «redondos» (el final trae encima el principio) y con un pedacito de más en cada orilla, para que
     ningún teléfono les meta silencio al dar la vuelta. `nivel(v, brillo)` lo sube, lo baja o lo tapa (como tras una ventana). */
  function bucle(n, { volumen = 0, canal = "ambiente", brillo = 1, pan = 0, entra = 1.2, desde = null, espacio = false } = {}) {
    let vivo = true, sal = null, fil = null, bajo = null, pn = null, s = null, v = volumen, br = brillo, pide = false, gan = 1; const hz = (b) => 320 * 62 ** lim(b, 0, 1), piso = (b) => (canal === "ambiente" ? 70 + 230 * (1 - lim(b, 0, 1)) : 20);
    function arranca() {
      if (pide || !vivo) return; pide = true;
      listo(() => indice.then(() => { const q = fuente(n); if (!q || !vivo) return; return buffer(q.url).then((x) => {
        if (!x || !vivo || !ac()) { pide = false; return; } const m = mesa(), c = m.c, t = c.currentTime; gan = q.f.g ?? 1;
        sal = c.createGain(); fil = c.createBiquadFilter(); s = c.createBufferSource(); fil.type = "lowpass"; fil.Q.value = 0.2; fil.frequency.value = Math.min(hz(br), c.sampleRate * 0.45); sal.gain.setValueAtTime(0, t); sal.gain.setTargetAtTime(v * gan, t, entra / 3);
        s.buffer = x; s.loop = true; const b = q.f.b || [0, x.duration]; s.loopStart = b[0]; s.loopEnd = Math.min(b[1], x.duration); bajo = c.createBiquadFilter(); bajo.type = "highpass"; bajo.Q.value = 0.5; bajo.frequency.value = piso(br); let u = s.connect(fil).connect(bajo).connect(sal); if ((espacio || pan) && c.createStereoPanner) { pn = c.createStereoPanner(); pn.pan.value = pan; u = u.connect(pn); }
        u.connect(m[canal] || m.ambiente); s.start(t, desde ?? azar(b[0], b[1] * 0.9));
      }); }));
    }
    if (v > 0.003) arranca();
    return {
      nivel(a, b = br, seg = 0.6) { v = a; br = b; if (!sal) { if (v > 0.003) arranca(); return; } try { const t = ac().currentTime; sal.gain.setTargetAtTime(v * gan, t, seg); fil.frequency.setTargetAtTime(Math.min(hz(br), ac().sampleRate * 0.45), t, seg); bajo.frequency.setTargetAtTime(piso(br), t, seg); } catch (e) { /* nada */ } },
      /** (Fase 131) Más agudo o más grave (un motor que acelera). */
      tono(k, seg = 0.2) { try { s?.playbackRate.setTargetAtTime(lim(k, 0.3, 3), ac().currentTime, seg); } catch (e) { /* nada */ } },
      pan(p) { try { pn?.pan.setTargetAtTime(lim(p, -0.9, 0.9), ac().currentTime, 0.2); } catch (e) { /* nada */ } },
      parar(seg = 0.5) { vivo = false; if (!sal) return; const t = ac().currentTime, u = pn || sal; try { sal.gain.cancelScheduledValues(t); sal.gain.setTargetAtTime(0, t, seg / 3); s.stop(t + seg * 1.6); } catch (e) { /* nada */ } setTimeout(() => { try { u.disconnect(); } catch (e) { /* nada */ } }, seg * 1600 + 200); sal = null; },
    };
  }
  /** Una canción en bucle (tu archivo o la de fábrica, tocada con instrumentos de verdad); devuelve cómo pararla. */
  function musica(nombre) {
    nombre = NOMBRES_VIEJOS[nombre] || nombre; if (callado() || pref.musica === false) return () => {};
    const b = bucle(nombre, { volumen: 0.9, canal: "musica", desde: F[nombre]?.b?.[0] ?? 0, entra: 0.2 }); return () => b.parar(0.6);
  }

  /* ── LA VOZ: una sílaba hablada (Fase 128; en la 130, con garganta de verdad) ──
     Son vocales grabadas de personas (assets/sonidos/voz-el y voz-ella: herramientas/sonidos-reales/voces.py). Lo que las hace
     sonar a plática es la boca, que se MUEVE: cada consonante empieza con la boca en su lugar (cerrada en la «m» y la «b», más
     abierta en la «t» y la «k») y en unos milésimos llega a la vocal. */
  // (Fase 130) La garganta es de verdad: cinco vocales dichas por personas, en dos voces (la de él y la de ella) y también en secreto.
  let ruido = null;
  function soplo(c) { if (ruido?.sampleRate === c.sampleRate) return ruido; ruido = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return ruido; }
  /** Una sílaba: la vocal grabada con su entonación (de `hz` a `hz2`), la boca que se abre desde su consonante, y el soplido o golpecito de esa consonante. */
  function silaba({ v = "a", con = "", hz = 220, hz2 = hz, ms = 95, volumen = 1, timbre = 1, aire = 0.05, pan = 0, en = 0 } = {}) {
    if (callado() || pref.voces === false) return;
    if (archivos.voz?.length) { setTimeout(sonar, en, "voz", { tono: lim(hz / 220, 0.5, 2.4), volumen: volumen * 0.8, pan, canal: "voz" }); return; }
    const pedido = performance.now();
    listo(() => indice.then(() => {
      const f = F[timbre >= 1.05 ? "voz-ella" : "voz-el"]; if (!f) return;
      return buffer(FABRICA + f.a).then((x) => {
        const tarde = (performance.now() - pedido) / 1000; if (!x || !ac() || tarde > 0.4 + en / 1000) return;
        const b = mesa(), c = b.c, t = c.currentTime + 0.004 + Math.max(0, en / 1000 - tarde), d = Math.max(0.06, ms / 1000), mmm = v === "m", nasal = mmm || /[mnñ]/.test(con), suave = /[bdglrvywh]/.test(con);
        const sorda = /[sfjzxhptkcq]/.test(con), t1 = t + (/[sfjzx]/.test(con) || con === "ch" ? 0.045 : sorda ? 0.018 : 0), fin = t1 + d + 0.09, sal = c.createGain();
        let u = sal; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = lim(pan, -0.7, 0.7); u = sal.connect(p); }
        u.connect(b.voz); const m = c.createGain(); m.gain.value = 0.3; u.connect(m).connect(b.manda); sal.gain.value = volumen * 1.5;
        // La vocal: una de sus dos tomas (o la del secreto), subiendo o bajando con la frase.
        const i = Math.max(0, "aeiou".indexOf(mmm ? "u" : v)) * 3 + (aire > 0.6 ? 2 : Math.random() < 0.5 ? 0 : 1), s = c.createBufferSource(), g = c.createGain(), boca = c.createBiquadFilter(), k = lim(hz / f.hz, 0.72, 1.5), k2 = lim(hz2 / f.hz, 0.7, 1.6);
        s.buffer = x; s.playbackRate.setValueAtTime(k, t1); s.playbackRate.linearRampToValueAtTime(k2, t1 + d); boca.type = "lowpass"; boca.Q.value = 0.5;
        boca.frequency.setValueAtTime(nasal ? 420 : suave ? 700 : sorda ? 2600 : 1500, t1); boca.frequency.setTargetAtTime(mmm ? 480 : aire > 0.6 ? 9000 : 6200, t1 + (nasal ? 0.026 : 0.004), suave || nasal ? 0.017 : 0.008);
        g.gain.setValueAtTime(0.0001, t1); g.gain.linearRampToValueAtTime(f.g, t1 + (nasal ? 0.03 : 0.016)); g.gain.setTargetAtTime(f.g * 0.8, t1 + d * 0.4, d * 0.4); g.gain.setTargetAtTime(0, t1 + d * 0.84, 0.022);
        s.connect(boca).connect(g).connect(sal); s.start(t1, Math.max(0, f.v[i][0] + corrido(x, f) + Math.random() * 0.05), 0.42); s.stop(fin);
        // La consonante: el soplido de la «s», la «f», la «j» y la «ch», o el golpecito de la «p», la «t» y la «k».
        const cons = (hzC, q, seg, vol0, sube) => { const n = c.createBufferSource(), y = c.createBiquadFilter(), w = c.createGain(); n.buffer = soplo(c); y.type = "bandpass"; y.frequency.value = hzC; y.Q.value = q; w.gain.setValueAtTime(0.0001, t); w.gain.linearRampToValueAtTime(vol0 * 0.1, t + sube); w.gain.setTargetAtTime(0, t + seg * 0.6, seg * 0.25); n.connect(y).connect(w).connect(sal); n.start(t, Math.random()); n.stop(t + seg + 0.08); };
        if (con === "ch") cons(3300, 1.1, 0.05, 0.42, 0.004); else if (/[szx]/.test(con) || (con === "c" && /[ei]/.test(v))) cons(6100, 1.3, 0.06, 0.3, 0.02); else if (con.includes("f")) cons(4200, 0.5, 0.055, 0.14, 0.02); else if (con.includes("j") || con === "g" && /[ei]/.test(v)) cons(1700, 1.2, 0.055, 0.22, 0.016);
        else if (con.includes("p")) cons(1100, 0.7, 0.014, 0.3, 0.002); else if (con.includes("t")) cons(3600, 0.8, 0.016, 0.34, 0.001); else if (/[kqc]/.test(con)) cons(2100, 1.2, 0.02, 0.36, 0.002);
        agacha(d + en / 1000);
        setTimeout(() => { try { u.disconnect(); sal.disconnect(); } catch (e) { /* nada */ } }, en + ms + 480);
      });
    }).catch(() => {}));
  }
  /** La lluvia sola (para quien la pida aparte del ambiente). */
  function lluvia(n = 1) { const b = bucle("lluvia", { volumen: n * 0.6 }); return { nivel: (v) => b.nivel(v * 0.6), parar: () => b.parar() }; }
  /** El aire y el agua del patio: el viento, las hojas de los árboles y el río, según lo que tienes en la pantalla. */
  function aire() {
    const V = bucle("viento"), H = bucle("brisa"), A = bucle("arroyo"); let v = true;
    return { get mudo() { return !v; }, nivel(viento, follaje, agua) { const w = lim(viento, 0, 1); V.nivel(w * w * 0.8, 0.55 + w * 0.45, 0.5); H.nivel(w * follaje, 0.6 + w * 0.4, 0.4); A.nivel(lim(agua, 0, 1), 0.5 + agua * 0.5, 0.4); }, parar() { v = false; for (const b of [V, H, A]) b.parar(); } };
  }

  /** Mientras alguien habla, lo demás baja un poquito (como en las películas) y luego regresa. */
  let tBaja = 0;
  function agacha(seg = 0.5) { try { const b = mesa(), t = b.c.currentTime; for (const k of ["ambiente", "musica"]) b[k].gain.setTargetAtTime(0.62, t, 0.08); clearTimeout(tBaja); tBaja = setTimeout(() => { try { for (const k of ["ambiente", "musica"]) b[k].gain.setTargetAtTime(1, b.c.currentTime, 0.5); } catch (e) { /* nada */ } }, seg * 1000 + 250); } catch (e) { /* nada */ } }

  /** (Pantalla de carga) Trae los sonidos de a diario para que el primero no tarde; los demás llegan en los ratos libres. */
  function precargar() {
    return indice.then(() => {
      if (!ac()) return null;
      const de = (n) => (archivos[n]?.length ? archivos[n] : F[n] ? [FABRICA + F[n].a] : []), ya = [...Object.values(archivos).flat().slice(0, 48), ...PRIMERO.flatMap(de)];
      const poco = navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || "");
      if (!poco) setTimeout(() => {
        // (Sólo se bajan al guardadito del navegador; se decodifican cuando hagan falta. Los ambientes, cuando toquen.)
        const l = Object.keys(F).filter((n) => !F[n].l && !PRIMERO.includes(n)); let i = 0;
        const uno = () => { if (i >= l.length || document.hidden) return; fetch(rutaAUrl(FABRICA + F[l[i++]].a)).then((r) => r.arrayBuffer()).catch(() => {}).finally(() => (window.requestIdleCallback ? requestIdleCallback(uno, { timeout: 1500 }) : setTimeout(uno, 150))); };
        uno(); uno();
      }, 6000);
      return Promise.all([...new Set(ya)].map(buffer));
    });
  }
  return {
    sonar, bucle, musica, silaba, lluvia, aire, precargar, lugar, agacha,
    /** ¿Está todo callado? (para que el ambiente también se calle) */
    get callado() { return callado(); },
    /** ¿Es de los que se repiten? (los ambientes) */
    esLazo(n) { return !!F[n]?.b; },
    get pref() { return pref; },
    ponerPref(c) { pref = { ...pref, ...c }; try { localStorage.setItem(PREF, JSON.stringify(pref)); } catch (e) { /* nada */ } try { if (B) B.maestro.gain.setTargetAtTime(pref.on ? vol() : 0, B.c.currentTime, 0.05); } catch (e) { /* nada */ } },
    /** (Para Ajustes) qué sonidos tienen archivo tuyo. */
    tuyos() { return Object.keys(archivos).filter((k) => archivos[k]?.length); },
    /** (Para las pruebas) cuántos suenan y cuánta memoria llevan. */
    estado() { let n = 0; for (const b of buffers.values()) n += b.n; return { sonando: sonando.size, listos: buffers.size, mb: +(n / 1e6).toFixed(1), lugar: lugarK, fabrica: Object.keys(F).length }; },
  };
}
