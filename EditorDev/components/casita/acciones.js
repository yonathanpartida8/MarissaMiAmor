/**
 * QUÉ PASA AL TOCAR CADA COSA. Cada objeto del catálogo dice su `al` y aquí está lo que hace.
 * `j` es el juego (index.js): caminar hasta algo, sentarse, dar algo en la mano, partículas, sonidos,
 * cambiar el estado del objeto (que se guarda y lo ve tu amorcito)…
 * Para agregar una interacción nueva: una función aquí y su nombre en el `al` del objeto.
 */
import * as P from "./paneles.js";
import { tocarMesa } from "./mesa.js";
import { cuarto } from "./cuartos.js";
import { mecerColgado } from "./fisica.js";

const azar = (xs) => xs[Math.floor(Math.random() * xs.length)];
// (Un poquito de «rebote» en el objeto que tocaste.)
export function rebote(n, clase = "toque") { if (!n) return; n.classList.remove(clase); void n.offsetWidth; n.classList.add(clase); }
const alternar = (j, o, k, si, no) => { const on = !o.e?.[k]; j.estado(o, { [k]: on }); j.sonar(on ? si : no); return on; };

/** (Fase 73) ¿Ya se está cocinando algo ahí (o ya está listo)? Entonces tocarla es cuidarlo o tomarlo. */
const ocupada = async (j, o) => { const r = j.objs.get(o.id); return !!(r && (r.o.e?.coc || r.o.e?.listo) && (await j.cocina.tocar(r))); };
export const ACCIONES = {
  luz(j, o) { j.cuartoLuz(o.c); j.sonar("interruptor"); },
  /** (Fase 71) Un foco del techo: se apaga o se prende solito (con el apagador del cuarto se apagan todos). */
  foco(j, o, n) { alternar(j, o, "apagado", "interruptor", "interruptor"); if (!mecerColgado(n, (Math.random() < 0.5 ? -1 : 1) * 5)) rebote(n, "columpia"); },
  tele(j, o) {
    const canal = ((o.e?.canal | 0) + 1) % 4;
    j.estado(o, { canal });
    j.sonar(canal ? "tele" : "interruptor");
    if (canal) j.particulas("estrella", o, 0, -110, 3);
  },
  // (Fase 76) El refri tiene su propia comida: se abre y sale su hojita (sacar, agregar, guardar lo que llevas).
  // La primera vez trae algo de súper para empezar; lo que se saca y se come, se acaba.
  async refri(j, o) {
    if (!(await j.irJunto(o))) return;
    const r = j.objs.get(o.id);
    if (!r) return;
    const e = r.o.e || {}, ini = e.lleno == null ? Object.fromEntries(["manzana", "leche", "helado", "uvas", "sandia", "leche_fresa", "galleta", "platano"].map((k, i) => ["g" + i, k])) : {};
    j.estado(r.o, { ...ini, lleno: 1, abierto: true }); j.sonar("refri");
    setTimeout(() => j.vivo && j.panelGuarda(o.id), 380);
  },
  // La cocina: se elige qué cocinar y se sirve en una mesa (mesa.js).
  // (Fase 73) Si ya hay algo cocinándose (o listo) ahí, tocarlo es ir a cuidarlo (o a tomarlo).
  async estufa(j, o) { if (await ocupada(j, o)) return; P.recetas(j, o, ["sarten", "olla", "horno"]); },
  async parrilla(j, o) { if (await ocupada(j, o)) return; P.recetas(j, o, "parrilla"); },
  micro(j, o) { j.cocinar(o, "palomitas"); },
  licuadora(j, o) { j.cocinar(o, "licuado"); },
  mesa(j, o, n) { return tocarMesa(j, o, n); },
  async frutero(j, o) {
    if (!(await j.irJunto(o))) return;
    j.sonar("fruta"); j.dar(azar(["manzana", "platano", "uvas"]), o);
  },
  async basura(j, o, n) {
    if (!j.yo.lleva) { rebote(n); j.sonar("tapa"); j.decir("Está limpiecito", false); return; }
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "abierto", 900); j.sonar("tapa"); j.soltar(true); setTimeout(() => j.sonar("tirar"), 180);
  },
  async agua(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "corre", 1700); j.sonar("agua");
    j.particulas("burbuja", o, 0, -90, 4);
    // (Fase 58) Un vasito de agua: quita la sed.
    setTimeout(() => { if (!j.vivo) return; j.sonar("bebida"); j.necesidades?.bebio("agua"); j._globo(j.yo, "¡Qué rica agüita!", 1600); }, 1200);
  },
  async cafe(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "on", 1400); j.sonar("cafe");
    setTimeout(() => j.dar("cafe", o), 1200);
  },
  async tostador(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "salta", 900); j.sonar("tostador");
    setTimeout(() => j.dar("tostada", o), 650);
  },
  async libro(j, o) {
    if (!(await j.irJunto(o))) return;
    // (Fase 104) Cada libro que sacas es de un color (al soltarlo es el libro de código: se cae, rebota y se abre).
    j.yo._libroCol = Math.floor(Math.random() * 10);
    j.sonar("libro"); j.dar("libro", o);
  },
  // El buzón: si tu amorcito te dejó una cartita, se abre y la lees; si no, te deja un recadito.
  async buzon(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "abierto", 1500); j.sonar("buzon");
    const nueva = j.mensajes.cartaNueva();
    if (nueva) { setTimeout(() => j.sonar("campanita"), 260); setTimeout(() => { if (!j.vivo) return; j.mensajes.carta(nueva); j.dar("carta", o); }, 600); return; }
    j.decir(azar([j.solo ? "Hoy va a ser un gran día" : `${j.pareja} te ama muchísimo`, "Hoy es un buen día para un abrazo", "Eres mi lugar favorito", "Te toca darle un besito", "Juntos todo es más bonito", "Alguien piensa en ti ahorita mismo", "Eres lo mejor que me pasó"]), false);
    setTimeout(() => j.dar("carta", o), 700);
  },
  async vestir(j, o) {
    j.mientras(o, "abierto", 1600); j.sonar("ropero");
    j.vestidor();
  },
  laptop(j, o) { if (alternar(j, o, "on", "laptop", "interruptor")) setTimeout(() => { if (j.vivo) j.sonar("teclado", { volumen: 0.8 }); }, 650); },
  fuego(j, o) { if (alternar(j, o, "on", "fuego", "poof")) j.particulas("chispa", o, 0, -60, 4); },
  musica(j, o) { if (alternar(j, o, "on", "interruptor", "interruptor")) { j.particulas("nota", o, 0, -o.def.h, 4); j.emote("baila"); } },
  pecera(j, o, n) { rebote(n, "susto"); j.sonar("pez"); j.particulas("burbuja", o, 0, -110, 5); },
  cortinas(j, o) { j.estado(o, { cerrada: !o.e?.cerrada }); j.sonar("cortina"); },
  /** (Fase 120) El letrero con tu texto: se abre su hojita para escribirle (sus letras siempre se dibujan en pixel). */
  letrero(j, o) { P.escribirLetrero(j, o); },
  /** (Fase 120) Lo que cuelga del techo (el móvil, las nubecitas…): se mece y suena una campanita. */
  mece(j, o, n) { if (!mecerColgado(n, (Math.random() < 0.5 ? -1 : 1) * 9)) rebote(n, "columpia"); j.sonar("campanita", { volumen: 0.5 }); },
  // El reloj cambia la hora del día en la casita: día, tarde, noche o la de verdad (lo ven los dos).
  reloj(j, o, n) { rebote(n); j.sonar("tic"); j.cambiarHora(); },
  recoger(j, o) { return j.recoger(o); },
  async galletas(j, o, n) { if (!(await j.irJunto(o))) return; rebote(n); j.sonar("frasco"); j.dar("galleta", o); },
  async trampolin(j, o, n) {
    if (!(await j.irJunto(o))) return;
    j.trampolin(o, n);
  },
  async florecer(j, o, n) {
    const etapa = o.e?.etapa | 0;
    if (etapa < 2) { j.estado(o, { etapa: etapa + 1 }); j.sonar("crecer"); j.particulas("chispa", o, 0, -50, 5); rebote(n, "crece"); return; }
    if (!(await j.irJunto(o))) return;
    j.sonar("crecer"); j.dar("flor", o);
  },
  fuente(j, o) { j.sonar("agua", { volumen: 0.7 }); j.particulas("agua", o, 0, -120, 6); },
  // (Fase 63) La puerta de la casa es una puerta de verdad: tu monito va, la abre y entra a donde lleva.
  puerta(j, o) { j.puertasN.tocar("o:" + o.id); },
  sacude(j, o, n) { rebote(n, "baila"); j.sonar("hojas"); j.particulas("hoja", o, 0, -o.def.h * 0.7, 3); if (o.def.hojas) j.suciedad?.sacudir(o.gx, o.y, o.def.h * 0.7, o.def.hojas, 4); },
  // (Fase 64) Agarrar una herramienta de limpieza (tu monito la trae en la mano y te dice cómo se usa).
  async herramienta(j, o, n) {
    const h = o.def.herramienta, ayuda = { escoba: "Toca donde quieras barrer", rastrillo: "Toca donde quieras juntar las hojitas", trapeador: "Toca el piso para trapear", aspiradora: "Toca el piso para aspirar", plumero: "Toca un mueble para sacudirle el polvito", regadera: "Toca una planta para regarla" }[h] || "";
    if (j.yo.lleva === h) { rebote(n); j._globo(j.yo, ayuda, 2600); return; }
    if (!(await j.irJunto(o))) return;
    if (j.yo.lleva) j.soltar();
    // (Fase 65) La escoba y el rastrillo son una sola cosa: al agarrarlos dejan de estar donde estaban.
    if (o.def.larga && j.objs.has(o.id)) { j.sync.op({ o: "quita", id: o.id }); j._pintarCasa(j.sync.casa()); }
    rebote(n); j.sonar("levantar"); j._ponerLleva(j.yo, h); j._mandarYo({ lleva: h });
    j._globo(j.yo, ayuda, 3200);
  },
  async frutal(j, o, n) {
    if (!(await j.irJunto(o))) return;
    rebote(n, "baila"); j.sonar("hojas"); j.suciedad?.sacudir(o.gx, o.y, o.def.h * 0.7, o.def.hojas, 4);
    setTimeout(() => j.vivo && j.dar(o.def.fruta || "manzana", o), 380);
  },
  burbujas(j, o, n) { rebote(n, "baila"); j.sonar("burbujas"); j.particulas("burbuja", o, 0, -50, 6); },
  boing(j, o, n) { rebote(n, "salta"); j.sonar("boing"); },
  cuac(j, o, n) { rebote(n, "salta"); j.sonar("cuac"); j.particulas("burbuja", o, 0, -40, 3); },
  chillido(j, o, n) { rebote(n, "salta"); j.sonar("chillido"); j.particulas("corazon", o, 0, -70, 3); },
  // (Fase 108) Lupita, la vecina: platica contigo (o brinca de gusto).
  vecina(j, o, n) { const r = j.objs?.get(o.id); if (r && j.vecinas?.tocar(r)) return; rebote(n, "salta"); j.sonar("pop"); },
  // (Fase 107) El gatito de pixel: despierta, te mira, maúlla o te da un zarpacito (gatito.js); los demás, como siempre.
  miau(j, o, n) { const r = j.objs?.get(o.id); if (r?.d.k === "gatito" && j.gatitos?.tocar(r)) return; rebote(n, "salta"); j.sonar("miau"); j.particulas("corazon", o, 0, -60, 4); },
  guau(j, o, n) { rebote(n, "salta"); j.sonar("guau"); j.particulas("corazon", o, 0, -70, 4); },
  pio(j, o, n) { rebote(n, "salta"); j.sonar("pio"); j.particulas("nota", o, 0, -o.def.h * 0.7, 3); },
  tortuga(j, o) { j.mientras(o, "esconde", 1600); j.sonar("pop", { volumen: 0.6 }); setTimeout(() => j.particulas("corazon", o, 0, -40, 2), 1400); },
  async inodoro(j, o) {
    if (!(await j.usarLugar(o, 0))) return;
    await j.esperar(2200);
    if (!j.sigueEn(o)) return;
    j.sonar("descarga"); j.particulas("burbuja", o, 0, -60, 4);
  },
  // (Fase 54) El estudio.
  async piano(j, o) { if (!(await j.irJunto(o))) return; j._mirar(j.yo, o.gx - j.yo.gx); P.piano(j, o); },
  guitarra(j, o, n) { rebote(n, "baila"); j.sonar("guitarra"); j.particulas("nota", o, 0, -o.def.h * 0.8, 4); j._mandarYo({ ev: { k: "toca", t: "guitarra" } }); },
  consola(j, o) { if (alternar(j, o, "on", "consola", "clic")) j.particulas("estrella", o, 0, -100, 3); },
  pintar(j, o, n) { j.estado(o, { etapa: ((o.e?.etapa | 0) + 1) % 4 }); j.sonar("pincel"); rebote(n, "toque"); j.particulas("chispa", o, 0, -o.def.h * 0.6, 4); },
  async telescopio(j, o) {
    if (!(await j.irJunto(o))) return;
    j.sonar("telescopio");
    const noche = j.esNoche();
    if (noche) { j.particulas("estrella", { gx: o.gx + 40, y: o.y - 200 }, 0, 0, 5); j.decir("¡Una estrella fugaz! Pide un deseo", false); }
    else j.decir("De día sólo se ven nubes… vuelvan de noche", false);
  },
  /** (Fase 127) Va por la pelota, le da la vuelta para quedar atrás de ella y la patea hacia donde hay más espacio. */
  async patear(j, o) { await j.fisica?.patearla(o.id); },
  gira(j, o, n) { if (!j.aire?.empuja(o.id, 1.4)) rebote(n, "gira"); j.sonar("whoosh"); },
  /* (Fase 129) Lo que vive del viento: tocarlo es soplarle. */
  campanitas(j, o, n) { if (!j.aire?.empuja(o.id, 1.1)) mecerColgado(n, (Math.random() < 0.5 ? -1 : 1) * 6); [0, 130, 250, 420, 640].forEach((ms, i) => setTimeout(() => j.vivo && j.sonar("campanitas", { volumen: 0.5 - i * 0.07, tono: azar([0.84, 1, 1.12, 1.26, 1.5]) }), ms)); },
  veleta(j, o, n) { if (!j.aire?.empuja(o.id, 1.2)) rebote(n); j.sonar("interruptor", { volumen: 0.4 }); const f = cuarto(o.c).afuera ? j.viento?.f || 0 : 0; j.decir(!cuarto(o.c).afuera ? "Aquí adentro no hay viento que la mueva" : f > 0.6 ? "Sopla fuerte, viene del oeste" : f > 0.25 ? "Hay brisa del oeste" : "Está casi en calma", false); },
  /** El montón de hojas: agarra vuelo, brinca y salen volando. (Si el otro anda cerca, se ríe con él.) */
  async hojarasca(j, o, n) {
    if (!(await j.irJunto(o))) return; const m = j.yo, r = j.objs.get(o.id); if (!r) return;
    j.gesto(m, "brinca"); await j.esperar(330); if (!j.vivo) return; const p = j.patio, x = r.gx - (p?.x0 || 0), cu = cuarto(o.c);
    n.animate?.([{ scale: "1 1", transformOrigin: "50% 100%" }, { scale: "1.16 .55", transformOrigin: "50% 100%", offset: 0.25 }, { scale: ".95 1.08", transformOrigin: "50% 100%", offset: 0.6 }, { scale: "1 1", transformOrigin: "50% 100%" }], { duration: 620, easing: "ease-out" });
    j.sonar("hojas", { volumen: 1 }); if (cu.mapa && j.viento?.activo && p?.hojas) { p.hojas.revienta(x, r.o.y + 4, 46); p.hojas.avienta(x, r.o.y, 90, 1); p.pasto?.soplo(x, r.o.y, 90, 0.8); } else j.suciedad?.sacudir?.(r.gx, r.o.y, 60, "#dc9a3a", 8);
    j.necesidades?.sumar("diversion", 5); await j.esperar(500); if (!j.vivo) return;
    j._globo?.(m, azar(["¡Otra vez!", "Traigo hojas hasta en el pelo", "Me sentí de diez años", "Ven, brinca conmigo"]), 2400, { como: "feliz" });
  },
  async tender(j, o, n) {
    if (!(await j.irJunto(o))) return;
    if (!j.aire?.empuja(o.id, 0.7)) rebote(n);
    j.sonar("cobija", { volumen: 0.7 }); const cl = j.climaActual(), fuera = cuarto(o.c).afuera;
    const l = !fuera ? ["Aquí adentro va a tardar en secarse"] : cl !== "sol" ? ["¡La ropa! Se está mojando", "Ay, no, y ya estaba seca"] : j.esNoche() ? ["Mañana la recogemos", "Huele a limpio"] : (j.viento?.f || 0) > 0.45 ? ["Con este viento se seca luego luego", "Agárrala, que se vuela"] : ["Ya casi está seca", "Huele a sol", "Me encanta cómo huele la ropa limpia"];
    j._globo?.(j.yo, azar(l), 2600);
  },
  neon(j, o) { const ap = !o.e?.apagado; j.estado(o, { apagado: ap }); j.sonar(ap ? "interruptor" : "neon"); },
  karaoke(j, o, n) { rebote(n, "baila"); j.probarMusica("musica-fiesta", 4200); j.emote("baila"); j.particulas("nota", o, 0, -120, 5); j.decir("¡A cantar!", false); },
  // El baño y la recámara.
  async ducha(j, o) {
    if (!(await j.usarLugar(o, 0))) return;
    j.sonar("regadera"); j.particulas("burbuja", { gx: j.yo.gx, y: j.yo.y - 80 }, 0, 0, 4);
  },
  async lavadora(j, o) { if (!(await j.irJunto(o))) return; j.mientras(o, "lava", 3200); j.sonar("lavadora"); j.particulas("burbuja", o, 0, -70, 4); },
  lava(j, o) { alternar(j, o, "on", "interruptor", "interruptor"); },
  /* ── (Fase 101) Lo útil (muebles101.js) ── */
  // La despensa: vas y sacas algo de comer (lo de sus repisas); al comértelo te baja el hambre.
  async despensa(j, o, n) {
    if (!(await j.irJunto(o))) return;
    rebote(n); j.sonar("abrir");
    const cosa = ["manzana", "platano", "galleta", "cuernito", "dona", "uvas"][Math.floor(Math.random() * 6)];
    setTimeout(() => { if (j.vivo) j.dar(cosa, o); }, 380);
  },
  // El garrafón: te sirves un vaso (el chorrito y las burbujas que suben) y te lo tomas: se te quita la sed.
  async garrafon(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "sirve", 1700); j.sonar("agua", { volumen: 0.7 });
    setTimeout(() => j.vivo && j.sonar("burbujas", { volumen: 0.5 }), 500);
    setTimeout(() => { if (!j.vivo) return; j.sonar("bebida"); j.necesidades?.bebio("agua"); j.particulas("burbuja", { gx: j.yo.gx, y: j.yo.y - 90 }, 0, 0, 3); j._globo(j.yo, "¡Agüita fresquita!", 1600); }, 1800);
  },
  // El robot aspiradora: recorre el cuarto (va y viene) y se lleva el polvito de todo el cuarto.
  robot(j, o) {
    const r = j.objs.get(o.id);
    if (!r || r.n.classList.contains("limpiando")) return;
    if (cuarto(o.c)?.afuera) { j._globo(j.yo, "El robot es para adentro de la casa", 2000); j.sonar("nop"); return; }
    j.mientras(o, "limpiando", 8200); j.sonar("interruptor");
    let k = 0;
    const t = setInterval(() => {
      if (!j.vivo || k++ > 4) return clearInterval(t);
      j.sonar("aspirar", { volumen: 0.45, gx: o.gx });
      j.particulas("polvo", o, (k % 2 ? -1 : 1) * 80, 0, 2);
    }, 1600);
    setTimeout(() => {
      if (!j.vivo) return;
      let n = 0;
      for (let dx = -420; dx <= 420; dx += 70) for (const dy of [-70, 0, 70]) n += j.suciedad?.limpiar(o.c, r.gx + dx, r.o.y + dy, 120) || 0;
      j.sonar("ding", { volumen: 0.6 });
      j.particulas("brillo", o, 0, -20, 5);
      j._globo(j.yo, n ? "¡El robot dejó el cuarto rechinando de limpio!" : "El robot no encontró polvito", 2400);
      if (n) j.necesidades?.sumar("diversion", 2);
    }, 8000);
  },
  /* ── (Fase 100) Los muebles nuevos (muebles100.js) ── */
  // La máquina de chicles: vas, le das vuelta a la manija (gira) y cae un chicle a tu mano.
  async chicles(j, o, n) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "gira", 900); j.sonar("clic");
    setTimeout(() => { if (!j.vivo) return; rebote(j.objs.get(o.id)?.n); j.sonar("pop"); j.particulas("estrella", o, 0, -30, 3); j.dar("chicle", o); }, 650);
  },
  // El carrito de palomitas: se prende (las palomitas brincan adentro, «pop pop») y al ratito te da tu bolsita.
  palomitas(j, o) {
    const on = alternar(j, o, "on", "interruptor", "interruptor");
    if (!on) return;
    let k = 0;
    const t = setInterval(() => { if (!j.vivo || k++ > 6 || !j.objs.get(o.id)?.o.e?.on) return clearInterval(t); j.sonar("pop", { volumen: 0.3 + Math.random() * 0.2 }); }, 330);
    setTimeout(async () => { if (!j.vivo || !j.objs.get(o.id)?.o.e?.on) return; if (await j.irJunto(o)) j.dar("palomitas", o); }, 2500);
  },
  // El acuario de medusas: tocándolo, las medusas brillan y suben burbujitas.
  medusas(j, o, n) { rebote(n); j.mientras(o, "brillan", 2600); j.sonar("burbujas"); j.particulas("burbuja", o, 0, -110, 5); },
  // El ventilador: apagado → 1 → 2 → 3 → apagado (las aspas giran más rápido y sale el airecito).
  ventilador(j, o) {
    const v = ((o.e?.vel | 0) + 1) % 4;
    j.estado(o, { vel: v, on: v > 0 }); j.sonar(v ? "interruptor" : "clic");
    if (v) j.particulas("polvo", o, 30, -140, 2 + v);
    j.decir(v ? `Ventilador: ${"●".repeat(v)}` : "Ventilador apagado", false);
  },
  // El proyector: prendido, el cuarto se llena de estrellitas.
  estrellas(j, o) { if (alternar(j, o, "on", "interruptor", "clic")) j.particulas("estrella", o, 0, -30, 6); },
  // El futbolito: vas y juegas una partida (la pelotita vuela, «tok tok»): ¡gol! (o casi).
  async futbolito(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "juega", 3200);
    let k = 0;
    const t = setInterval(() => { if (!j.vivo || k++ > 6) return clearInterval(t); j.sonar("tok", { volumen: 0.55 }); }, 420);
    setTimeout(() => {
      if (!j.vivo) return;
      const gol = Math.random() < 0.65;
      j.decir(gol ? "¡Gooool!" : "¡Uy, casi!", false);
      if (gol) { j.particulas("estrella", o, 0, -90, 6); j.sonar("aplauso"); j.emote("baila"); }
      j.necesidades?.sumar("diversion", 8);
    }, 3100);
  },
  // La fuente de chocolate: se prende; prendida te da una fresa con chocolate; el siguiente toque la apaga.
  async chocolate(j, o) {
    const e = o.e || {};
    if (!e.on) { j.estado(o, { on: true, dio: false }); j.sonar("agua"); return; }
    if (!e.dio) { if (!(await j.irJunto(o))) return; j.dar("fresa_choco", o); j.estado(o, { dio: true }); return; }
    j.estado(o, { on: false, dio: false }); j.sonar("clic");
  },
  // La lámpara de luna: apagada → llena → media → creciente → apagada.
  luna(j, o) {
    const f = ((o.e?.fase | 0) + 1) % 4;
    j.estado(o, { fase: f, on: f > 0 }); j.sonar(f ? "interruptor" : "clic");
    j.decir(["Lámpara apagada", "Luna llena", "Media luna", "Luna creciente"][f], false);
    if (f === 1) j.particulas("estrella", o, 0, -70, 4);
  },
  // (Fase 76) Tus objetos (assets/objetos-casita): se abren y se cierran, o se ponen a funcionar (su animación en
  // bucle) hasta que los vuelvas a tocar. Con los dos: cerrado → abierto → funcionando → cerrado.
  propio(j, o, n) {
    const d = o.def || j.objs.get(o.id)?.d, e = o.e || {};
    if (!d) return;
    rebote(n);
    let c;
    if (d.fAbierto && d.fAnim) c = e.anda ? { anda: false, abierto: false } : e.abierto ? { abierto: false, anda: true } : { abierto: true, anda: false };
    else if (d.fAnim) c = { anda: !e.anda };
    else c = { abierto: !e.abierto };
    j.estado(o, c);
    j.sonar(c.anda ? "interruptor" : c.abierto ? "abrir" : "cerrar");
  },
  // (Fase 90) Tus objetos de código: cada toque lo prende o lo apaga (su <html data-on>), con su brinquito, su
  // sonido según el material y, si brilla, unos brillitos. El objeto también se entera del toque (data-toque).
  codigo(j, o, n) {
    const r = j.objs.get(o.id), d = o.def || r?.d;
    if (!d?.codigo) return;
    const e0 = o.e || r?.o.e || {};
    // (Fase 104) La ventana: sus cortinas se cierran o se abren (con su propia física de tela).
    if (d.codigo.ventana) { j.estado(o, { cerrada: !e0.cerrada }); j.codigo?.avisar(o.id, true); j.sonar("cortina"); return; }
    // (Fase 104) Una mesa (o un mueble con su tapa): si traes un platillo se sirve ahí; si hay comida, a comer.
    // (Con cajoncitos, su menú: guardar, sacar, o dejar encima lo de comer.)
    if (d.codigo.cajones) return j.cajones(o);
    if (d.superficie && r) return tocarMesa(j, o, n);
    rebote(n);
    // (Fase 104) El libro: se abre (con sus chispitas) o se cierra.
    if (d.codigo.libro) {
      const ab = !e0.abierto;
      j.estado(o, { abierto: ab }); j.codigo?.avisar(o.id, true); j.sonar(ab ? "libro" : "hoja", { volumen: 0.7 });
      if (ab) j.particulas("brillo", o, 0, -Math.round(d.h * 0.7), 3);
      return;
    }
    // (Fase 93) Lo que se pone a funcionar (start/stop, como la lavadora): cada toque lo prende o lo detiene.
    if (d.codigo.ciclo) { j.codigo?.accion(o.id); j.sonar(d.codigo.material === "mueble" ? "lavadora" : "interruptor", { volumen: 0.7 }); return; }
    // (Fase 98) Lo que tiene modos (el aire acondicionado): cada toque cambia apagado → frío → calor → ventilador → apagado.
    if (d.codigo.modos) {
      const e0 = o.e || r?.o.e || {}, MODOS = ["cool", "heat", "fan"], NOM = { cool: "Frío", heat: "Calor", fan: "Ventilador" };
      const i = e0.apagado ? -1 : MODOS.indexOf(e0.modo || "cool"), sig = i + 1;
      const c = sig >= MODOS.length ? { apagado: true } : { apagado: false, modo: MODOS[sig] };
      j.estado(o, c);
      j.codigo?.avisar(o.id, true);
      j.sonar("interruptor", { volumen: 0.6 });
      j.decir?.(c.apagado ? "Aire apagado" : `Aire: ${NOM[c.modo]}`, false);
      return;
    }
    const on = !!(o.e || r?.o.e)?.apagado;
    j.estado(o, { apagado: !on });
    j.codigo?.avisar(o.id, true);
    const m = d.codigo.material;
    j.sonar(m === "vidrio" ? "campanita" : m === "mueble" ? "tok" : "pop", { volumen: 0.7 });
    if (on && d.codigo.brillo) j.particulas("brillo", o, 0, -Math.round(d.h * 0.6), 4);
    // (Fase 92) Al prender: un destello de luz que se abre (y luego su halo se queda mientras esté prendido).
    if (on && n) { n.classList.remove("cod-prende"); void n.offsetWidth; n.classList.add("cod-prende"); setTimeout(() => n.classList.remove("cod-prende"), 900); }
  },
  // (Fase 69) El organizador: al tocarlo se abren (o se cierran) sus puertitas; abierto, sale su hojita para sacar u ordenar.
  guarda(j, o) {
    const ab = !o.e?.abierto;
    j.estado(o, { abierto: ab });
    j.sonar(ab ? "abrir" : "cerrar");
    if (ab) setTimeout(() => j.vivo && j.panelGuarda(o.id), 380); else j.cerrarPanelGuarda();
  },
  async baul(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "abierto", 1500); j.sonar("baul");
    setTimeout(() => j.dar(azar(["pelotita", "osito", "estrellita"]), o), 500);
  },
  // La terraza.
  async alberca(j, o) {
    if (!(await j.usarLugar(o))) return;
    j.sonar("alberca"); j.particulas("agua", { gx: j.yo.gx, y: j.yo.y - 30 }, 0, 0, 6);
  },
  async regar(j, o, n) {
    rebote(n, "baila"); j.sonar("regar"); j.particulas("agua", o, 18, -30, 5);
    // Las flores de junto crecen.
    for (const r of j.objs.values()) if (r.d.al === "florecer" && r.o.c === o.c && Math.abs(r.gx - o.gx) < 170 && (r.o.e?.etapa | 0) < 2) { j.estado({ id: r.o.id }, { etapa: (r.o.e?.etapa | 0) + 1 }); rebote(r.n, "crece"); }
  },
  async hielera(j, o) {
    if (!(await j.irJunto(o))) return;
    j.mientras(o, "abierto", 1300); j.sonar("hielera");
    setTimeout(() => j.dar(azar(["paleta", "limonada", "helado", "sandia", "refresco", "leche_fresa"]), o), 450);
  },
  async fogata(j, o) {
    if (!o.e?.on) { j.estado(o, { on: true }); j.sonar("fuego"); j.particulas("chispa", o, 0, -60, 5); return; }
    if (!(await j.irJunto(o))) return;
    j.sonar("fuego"); j.dar("malvavisco", o);
  },
  bici(j, o, n) { rebote(n, "salta"); j.sonar("bici"); },
  cactus(j, o, n) { rebote(n, "susto"); j.sonar("auch"); j.decir("¡Auch! Pica tantito", false); },
};

/** Las caritas y gestos de tu monito (al tocarlo) y lo que pueden hacer juntos (al tocar al de tu amorcito). */
export const GESTOS = [
  ["saluda", "Saludar", "saludo", 1300], ["baila", "Bailar", "risa", 3200], ["brinca", "Brincar", "brinco", 900],
  ["besito", "Besito", "beso", 1300], ["volado", "Beso volado", "beso", 1600], ["corazon", "Corazón", "regalito", 1900],
  ["aplaude", "Aplaudir", "aplauso", 1500], ["rie", "Reír", "risa", 1600], ["guino", "Guiñar", "pop", 1100],
  ["sorpresa", "¡Sorpresa!", "boing", 1300], ["piensa", "Pensar", "tic", 2200], ["estira", "Estirarse", "whoosh", 1700],
  ["triste", "Tristecito", "nop", 2200], ["enojado", "Enojadito", "nop", 1900],
  ["emociona", "Emocionarse", "brinco", 1500], ["ritmo", "Llevar el ritmo", "pop", 3800], ["celular", "Ver el celular", "tic", 5200],   // (Fase 127)
];
/** (Fase 126) Los que no salen en el menú: los hace solo, según lo que pasa (acariciar al gatito, asomarse, tocar algo). */
export const GESTOS_SOLOS = [["acaricia", "", "beso", 2900], ["asoma", "", "pop", 1700], ["toca", "", "pop", 420], ["patea", "", "tok", 680], ["estornuda", "", "", 1900], ["pica", "", "", 1500], ["tose", "", "", 1500]];
export const JUNTOS = [["abrazo", "Abrazar"], ["beso", "Besito"], ["manita", "De la mano"], ["choca", "Chócalas"], ["bailemos", "Bailar juntos"], ["cosquillas", "Cosquillas"], ["selfie", "Selfie"]];
