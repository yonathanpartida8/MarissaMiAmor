/**
 * LAS PLÁTICAS (Fase 128): lo que se dicen los monitos cuando están juntos, según lo que de verdad está pasando.
 *
 *   · Si están cerquita y nadie está haciendo nada, de vez en cuando platican solitos: del cuarto donde están, de la hora,
 *     de la lluvia, de la chimenea, del polvo que ya se juntó, del gatito, o acostados, antes de dormir (susurrando).
 *   · Sale igual en los dos teléfonos sin mandar nada: cada turno (70 s) y quién empieza salen de la hora y de sus dos
 *     nombres. También con «Platicar» en el menú de tu amorcito (ésa sí se manda, para que la vean los dos a la vez).
 *   · A solas, piensan en voz alta (poquito).
 *   · Se puede apagar en Ajustes → «Que platiquen solitos».
 *
 * Una plática: [cuándo, renglones]. «Cuándo» son señas de `senas()` separadas por espacios (todas; con «!» = que no);
 * cada renglón es [quién (0 el que empieza, 1 el otro), qué dice, gesto (opcional)].
 */
import { cuarto, enCuarto } from "./cuartos.js";
import { hash } from "./exterior.js";

const elige = (l) => l[Math.floor(Math.random() * l.length)];

const PLATICAS = [
  // ── A cualquier hora ──
  ["", [[0, "¿En qué piensas?"], [1, "En ti… como siempre"], [0, "Te amo", "corazon"]]],
  ["", [[0, "¿Sabes qué es lo mejor de esta casa?"], [1, "¿El sillón?"], [0, "Que estás tú"]]],
  ["", [[0, "Oye…"], [1, "¿Mande?"], [0, "Nada, sólo quería oír tu voz"]]],
  ["", [[0, "¿Te acuerdas de nuestra primera foto?"], [1, "Claro, salí con los ojos cerrados"], [0, "Y aun así es mi favorita"]]],
  ["", [[0, "Algún día vamos a tener una casa así"], [1, "¿Con todo y gatito?"], [0, "Con todo y gatito"]]],
  ["", [[0, "¿Me das un besito?"], [1, "Los que quieras", "besito"]]],
  ["", [[0, "Hoy te ves muy guapo, ¿eh?"], [1, "¿Sólo hoy?"], [0, "Hoy también", "guino"]], "ella"],
  ["", [[0, "Hoy te ves preciosa"], [1, "Ay, me vas a chivear"], [0, "Ésa es la idea", "guino"]], "el"],
  ["", [[0, "¿Qué hacemos hoy?"], [1, "Lo que sea, pero juntos"]]],
  ["", [[0, "Cuéntame algo bonito"], [1, "Te conocí"], [0, "…", ""], [0, "Ganaste"]]],
  ["", [[0, "Te hice una canción"], [1, "¿A ver?"], [0, "Todavía no tiene letra… ni música"], [1, "Me encanta", "rie"]]],
  ["", [[0, "Quédate otro ratito"], [1, "No me pensaba ir"]]],
  ["", [[0, "Gracias por estar conmigo"], [1, "Gracias a ti por dejarme"]]],
  ["", [[0, "¿Quién ama más a quién?"], [1, "Yo a ti"], [0, "No, yo a ti"], [1, "Empate, pues", "rie"]]],
  ["", [[0, "Cierra los ojos"], [1, "¿Ya?"], [0, "Ya. Era para verte tantito más"]]],
  ["", [[0, "Contigo hasta el silencio se siente bonito"], [1, "Shh… entonces disfrútalo"]]],
  // ── La hora ──
  ["manana", [[0, "Buenos días, mi amor"], [1, "Buenos días. ¿Dormiste bien?"], [0, "Soñé contigo, así que sí"]]],
  ["manana cocina", [[0, "¿Café o chocolatito?"], [1, "Lo que tú tomes"], [0, "Entonces de los dos"]]],
  ["manana", [[0, "Mira qué luz tan bonita entra"], [1, "Hasta el sol te vino a saludar"]]],
  ["tarde", [[0, "Mira qué atardecer"], [1, "Está bonito…"], [0, "Sí, pero yo te estaba viendo a ti"]]],
  ["tarde", [[0, "Ya se está metiendo el sol"], [1, "Que se meta. Aquí adentro estás tú"]]],
  ["noche !cama", [[0, "¿Ya tienes sueño?"], [1, "Tantito"], [0, "Ven, vamos a acostarnos"]]],
  ["noche afuera", [[0, "Cuántas estrellas…"], [1, "Pide un deseo"], [0, "Ya se me cumplió"]]],
  ["noche afuera", [[0, "Está fresquito"], [1, "Ven, acércate"], [0, "Era justo lo que quería", "corazon"]]],
  ["noche !afuera !cama", [[0, "¿Prendemos las lamparitas?"], [1, "Así, bajito, se ve más bonito"]]],
  // ── El clima ──
  ["lluvia !afuera", [[0, "Escucha cómo llueve"], [1, "Días así son para abrazarse"], [0, "¿Y qué esperamos?"]]],
  ["lluvia !afuera", [[0, "Me gusta cuando llueve"], [1, "¿Por qué?"], [0, "Porque nos quedamos juntitos"]]],
  ["lluvia afuera", [[0, "¡Nos estamos mojando!"], [1, "¿Y qué? Baila conmigo", "rie"]]],
  ["tormenta !afuera", [[0, "¿Oíste ese trueno?"], [1, "Aquí estoy, no pasa nada"], [0, "Entonces que truene"]]],
  // ── Lo que hay ──
  ["fuego", [[0, "Qué rico se siente la chimenea"], [1, "Se siente más rico contigo aquí"]]],
  ["fuego noche", [[0, "Me podría quedar viendo el fuego toda la noche"], [1, "Yo también… pero viéndote a ti"]]],
  ["musica", [[0, "¡Esa canción me encanta!"], [1, "Es la nuestra, desde ahorita"]]],
  ["tele", [[0, "¿De qué va esto?"], [1, "No sé, te estaba viendo a ti", "rie"]]],
  ["tele sentados", [[0, "¿Otro capítulo?"], [1, "Uno y ya"], [0, "Eso dijiste hace tres", "rie"]]],
  ["gato", [[0, "Mira al gatito, qué a gusto"], [1, "Sabe que ésta es su casa"], [0, "Nuestra casa"]]],
  ["gato", [[0, "¿Quién es el consentido del gatito?"], [1, "Quien le da de comer"], [0, "Entonces yo", "guino"]]],
  // ── El polvo ──
  ["polvo", [[0, "Oye, ya se juntó polvo aquí"], [1, "¿Barremos juntos?"], [0, "Tú barres y yo te echo porras", "rie"]]],
  ["polvo", [[0, "Con razón ando estornudando"], [1, "Ahorita traigo la escoba, mi amor"]]],
  ["limpio", [[0, "Qué bonita quedó la casa"], [1, "La dejamos linda entre los dos"]]],
  // ── Cada cuarto ──
  ["cocina", [[0, "¿Qué se te antoja?"], [1, "Unos hot cakes… y tú"], [0, "Los hot cakes tardan más"]]],
  ["cocina", [[0, "Huele riquísimo"], [1, "Todavía no prendo nada"], [0, "Entonces eres tú", "guino"]]],
  ["cocina noche", [[0, "¿Un antojito de medianoche?"], [1, "Shh… que no nos oiga la báscula", "rie"]]],
  ["recamara !cama", [[0, "¿Qué lado de la cama quieres?"], [1, "El que esté más cerca de ti"]]],
  ["bano", [[0, "¿Me esperas afuera?"], [1, "Te canto desde la puerta", "rie"]]],
  ["estudio", [[0, "¿En qué trabajas?"], [1, "En no distraerme contigo"], [0, "¿Y cómo vas?"], [1, "Fatal", "rie"]]],
  ["terraza", [[0, "Qué rico airecito"], [1, "Quédate así tantito, déjame verte"]]],
  ["jardin", [[0, "¿Plantamos más flores?"], [1, "Una por cada mes juntos"]]],
  ["jardin !noche", [[0, "Mira esa mariposa"], [1, "Vino a ver por qué tanto amor"]]],
  // ── Sentados juntos ──
  ["sentados", [[0, "Recárgate en mí"], [1, "Así ya no me levanto nunca"]]],
  ["sentados", [[0, "¿Estás a gusto?"], [1, "Contigo, siempre"]]],
  ["sentados", [[0, "Se te durmió la pierna, ¿verdad?"], [1, "Hace rato, pero no te muevas"]]],
  // ── En la cama ──
  ["cama", [[0, "Buenas noches, mi amor"], [1, "Buenas noches, mi vida"], [0, "Te amo"], [1, "Yo te amo más"]]],
  ["cama", [[0, "¿Ya te dormiste?"], [1, "Mmm… casi"], [0, "Perdón… sueña bonito"]]],
  ["cama", [[0, "¿Me abrazas?"], [1, "Ya te estaba abrazando"]]],
  ["cama", [[0, "Tienes los pies helados"], [1, "Caliéntamelos"], [0, "Está bien… pero porque te amo"]]],
  ["cama", [[0, "¿Cabes bien?"], [1, "Si me acerco más, sí"]]],
  ["cama", [[0, "Hoy fue un día bonito"], [1, "Porque estuviste tú"]]],
  ["cama", [[0, "Me robaste la cobija"], [1, "Ven, te presto tantita"], [0, "Mejor abrázame y nos alcanza"]]],
  ["cama lluvia", [[0, "Oye la lluvia…"], [1, "Con ella se duerme más rico"]]],
  ["cama !noche", [[0, "Cinco minutitos más"], [1, "Los que quieras, amor"]]],
];
/** Pensando en voz alta. */
const A_SOLAS = [
  ["", ["Mmm… ¿qué estará haciendo?", "Aquí falta alguien…", "Le voy a guardar un lugarcito", "Qué calladito está todo", "Ojalá llegue pronto"]],
  ["manana", ["Buenos días, casita", "Hoy va a ser un día bonito"]], ["tarde", ["Qué bonita se pone la luz a esta hora"]],
  ["noche", ["Ya hace sueñito…", "Buenas noches, donde quiera que estés"]], ["lluvia !afuera", ["Qué rico suena la lluvia", "Hoy se antoja un chocolatito"]],
  ["lluvia afuera", ["¡Me estoy empapando!"]], ["fuego", ["Qué calientito se está aquí"]], ["polvo", ["Uy, ya hace falta barrer", "Mira nada más cuánto polvo"]],
  ["limpio", ["Qué limpiecito quedó todo"]], ["cocina", ["¿Qué cocinaré?", "Se me antoja algo rico"]], ["jardin", ["Qué rico huele el pasto"]], ["gato", ["Ven, gatito, gatito…"]], ["cama", ["Qué rica está la cama", "Mmm… cinco minutitos"]],
];

const TURNO = 70;

export class Platicas {
  constructor(j) { this.j = j; this.t = 0; this.turno = -1; this.activa = 0; this.recientes = []; this.sola = 0; }
  prender() { clearInterval(this.t); this.t = setInterval(() => { try { this._tic(); } catch (e) { /* nada */ } }, 4000); this.sola = performance.now(); }
  apagar() { clearInterval(this.t); this.activa++; }
  /** Lo que pasa ahorita alrededor (señas para escoger de qué hablan). */
  senas(c, a, b) {
    const j = this.j, S = new Set([c]), cu = cuarto(c), h = (j.horaDelDia?.() ?? 0.5) * 24, cl = j.climaActual?.() || "sol";
    if (cu.afuera) S.add("afuera");
    if (j.esNoche?.()) S.add("noche"); else if (j.mundo?.classList.contains("tarde")) S.add("tarde"); else S.add("dia");
    if (h >= 6 && h < 11.5 && !S.has("noche")) S.add("manana");
    if (cl !== "sol") S.add("lluvia"); if (cl === "tormenta" || cl === "extra") S.add("tormenta");
    if (!cu.afuera) { const n = j.suciedad?.todo(c).length || 0; if (n >= 4) S.add("polvo"); else if (!n) S.add("limpio"); }
    for (const r of j.objs.values()) {
      if (r.o.c !== c) continue; const k = r.d.k, e = r.o.e || {};
      if (/chimenea|fogata/.test(k) && (e.on || e.prendida || r.glow?.classList.contains("on"))) S.add("fuego");
      if (/^tele|television|pantalla/.test(k) && e.on) S.add("tele");
      if (r.d.musica && e.on) S.add("musica");
      if (r.d.mascota && /gat/.test(k)) S.add("gato");
    }
    const mu = (m) => String(m?.mueble || "").split(":")[0];
    if (a && a.accion === "dormido" && (!b || (b.accion === "dormido" && mu(a) === mu(b)))) S.add("cama");
    if (a && b && a.accion === "sentado" && b.accion === "sentado" && mu(a) === mu(b)) S.add("sentados");
    return S;
  }
  _sirve(cuando, S) { return !cuando || cuando.split(" ").every((x) => (x[0] === "!" ? !S.has(x.slice(1)) : S.has(x))); }
  /** Una plática de las que quedan con lo que pasa: lo especial (la lluvia, la cama…) sale más que lo de siempre. */
  _escoge(L, S, r, usa) {
    const l = []; L.forEach((p, i) => { if (!this._sirve(p[0], S) || (usa && this.recientes.includes(i)) || (S.has("cama") && !p[0].includes("cama"))) return; const n = p[0] ? 2 + p[0].split(" ").length : 1; for (let q = 0; q < n; q++) l.push(i); });
    return l.length ? l[Math.floor(r * l.length) % l.length] : -1;
  }
  /** ¿Se puede platicar ahorita? (nadie camina, ni juega, ni escribe, ni acomoda) */
  _puede(a, b) {
    const j = this.j;
    if (!j.vivo || document.hidden || j.editando || j.panel || j.menu || j.mensajes?.abierto?.() || j.traes?.activo || j.dialogo.ocupados() || j.son.pref.platican === false) return false;
    const c = enCuarto(a.gx).c; if (c !== j.vistaCuarto) return false;
    for (const m of [a, b]) if (m && (m.n.hidden || m.n.classList.contains("camina") || m.n.classList.contains("cargado") || m._3dOcupado || /\b(g-|limpiando|bailando|choca|comiendo|tocando)/.test(m.n.className) || ["banando", "duchando", "cocinando"].includes(m.accion))) return false;
    return !b || (enCuarto(b.gx).c === c && Math.hypot(a.gx - b.gx, (a.y - b.y) * 1.6) < 300);
  }
  _tic() {
    const j = this.j, yo = j.yo, el2 = j.suyo, turno = Math.floor(Date.now() / 1000 / TURNO), ahora = performance.now();
    if (turno === this.turno || !yo) return;
    if (!j.solo && el2 && this._puede(yo, el2)) {
      this.turno = turno; if (ahora - j.dialogo.ultimo < 9000) return;
      const r = hash(turno, 5, 77); if (r > 0.72) return;
      this.empezar(turno); return;
    }
    // A solas, muy de vez en cuando.
    const solita = j.solo || !el2 || el2.n.hidden || enCuarto(el2.gx).c !== enCuarto(yo.gx).c;
    if (solita && ahora - this.sola > 95000 && ahora - j.dialogo.ultimo > 25000 && this._puede(yo, null)) {
      this.sola = ahora; if (Math.random() < 0.45) return;
      const S = this.senas(enCuarto(yo.gx).c, yo, null), i = this._escoge(A_SOLAS, S, Math.random()); if (i >= 0) j._globo(yo, elige(A_SOLAS[i][1]), 3600, { como: "piensa" });
    }
  }
  /** Quién empieza (igual en los dos teléfonos): 0 = el primero por nombre. */
  _orden(n) { const j = this.j, a = String(j.yoUsuario || "a"), b = String(j.parejaUsuario || "b"), P = a <= b ? [j.yo, j.suyo] : [j.suyo, j.yo]; return hash(n, 9, 31) < 0.5 ? P : [P[1], P[0]]; }
  /** Empieza la plática número `n` (los dos teléfonos sacan la misma). `quien`: quién la empieza (si la pidió alguien). */
  async empezar(n, quien = null, cual = -1, avisa = false) {
    const j = this.j, P = quien ? [quien, quien === j.yo ? j.suyo : j.yo] : this._orden(n), S = this.senas(enCuarto(P[0].gx).c, P[0], P[1]);
    const es = (m) => (m.ropa?.estilo === "muneco" ? "el" : m.ropa?.estilo === "muneca" || m.ropa?.estilo === "florecita" ? "ella" : ""), L = PLATICAS.map((p) => (p[2] && (es(P[0]) !== p[2] || !es(P[1]) || es(P[1]) === p[2]) ? ["no-hay"] : p));
    let i = cual; if (!(i >= 0 && i < PLATICAS.length)) { i = this._escoge(L, S, hash(n, 3, 58), !!quien); if (i < 0) i = this._escoge(L, S, hash(n, 4, 58), false); } if (i < 0) return;
    this.recientes = [i, ...this.recientes].slice(0, 14); if (avisa) j._mandarYo({ ev: { k: "platica", t: n + "." + i } });
    const tk = ++this.activa, sigue = () => j.vivo && this.activa === tk && !j.editando && !j.mensajes?.abierto?.() && P.every((m) => !m.n.classList.contains("cargado")) && Math.abs(P[0].gx - P[1].gx) < 460;
    for (const m of P) { const o = P[0] === m ? P[1] : P[0]; if (!m.mueble && !m.n.classList.contains("camina")) j._mirar(m, o.gx < m.gx ? -1 : 1); }
    for (const [q, texto, gesto] of PLATICAS[i][1]) {
      if (!sigue()) return;
      const m = P[q]; j.animador?.mirar(m, P[1 - q].gx, 3200);
      await j._globo(m, texto, 3000, { tal: true, bajito: S.has("cama") || undefined });
      if (!sigue()) return;
      if (gesto && !(m.accion === "dormido")) j.gesto(m, gesto, false);
      await j.esperar(gesto ? 900 : 420 + Math.random() * 260);
    }
    if (sigue()) for (const m of P) j.animador?.siente(m, "sonriente", 2200);
  }
  /** «Platicar» (menú de tu amorcito): ahorita mismo, y también en su teléfono. */
  pedir() {
    const j = this.j, n = Math.floor(Math.random() * 90000) + 1000; if (j.solo) return;
    const va = () => { if (j.vivo) this.empezar(n, j.yo, -1, true); };
    if (Math.hypot(j.yo.gx - j.suyo.gx, (j.yo.y - j.suyo.y) * 1.6) < 230 || j.yo.mueble) { va(); return; }
    const c = enCuarto(j.suyo.gx).c, lado = j.yo.gx < j.suyo.gx ? -1 : 1, [gx, y] = j.nav.libre(c, j.suyo.gx + 78 * lado, j.suyo.y + 4), orden = ++j.yo.orden;
    j._mandarYo({ accion: "", mueble: "" }); j._caminar(j.yo, gx, y, () => { if (j.yo.orden === orden) va(); });
  }
}
