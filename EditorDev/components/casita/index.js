/**
 * NUESTRA CASITA (Fase 53) — el jueguito de los dos, estilo casita de muñecas en 2D.
 *
 * El mundo es una tira de cuartos (cuartos.js) llena de cosas del catálogo (catalogo/) que se usan,
 * se acomodan, se voltean, se pintan de otro color y se quitan. Hay profundidad: lo que está más
 * adelante tapa a lo de atrás (los monitos también). Cada quien tiene su monito (monito.js) que camina,
 * se sienta, se acuesta, se baña, cocina, trae cosas en la mano, hace gestos y, con el de su amorcito,
 * se abrazan, se dan besitos, chocan las manos, bailan y se regalan cosas. Todo se ve en el teléfono del
 * otro al momento y se guarda solo (sincro.js). Los sonidos son de juguete (sonidos.js).
 *
 * Módulos: cuartos.js (cuartos y acomodo de entrada) · catalogo/ (las cosas, una categoría por archivo, y
 * las recetas) · monito.js (dibujo y ropa) · acciones.js (qué pasa al tocar) · mesa.js (cocinar, servir y
 * comer juntos) · mensajes.js (mensajitos y cartitas) · paneles.js (hojitas) · sonidos.js · sincro.js
 * (servidor) · iconos.js · graficos.js (los 5 perfiles y la capa WebGL 2) · fondo.js (el fondo pixel de
 * afuera) · exterior.js y patio.js (el patio grande, Fase 64) · suciedad.js (hojitas y polvito) · girar.js (girar
 * las cosas con perspectiva) · ruta.js y puertas.js (caminos y puertas, Fase 63). Para crecer, casi siempre basta con
 * agregar en uno de ellos.
 *
 * Fase 54: cuartos Estudio y Terraza, muchas cosas nuevas, cocinar con recetas y comer juntos en la mesa,
 * mensajes y cartitas, monitos 2.0, cosas que se llevan con el dedo, regalito del día, mascotas que pasean,
 * luz suave (rayos de sol, lámparas que alumbran de noche, fiesta) y la canción del editor callada aquí.
 *
 * Fase 56: fondo pixel de atardecer, clima (lluvia, tormenta, tormentota con relámpagos y truenos), cinco
 * perfiles de gráficos (Ultra con WebGL 2), mensajes dentro de la burbujita, vaciar, «Compilando las
 * cositas» al entrar y todo cerrado al salir.
 */
import { el, aviso } from "../ui.js";
import * as PF from "../perfil.js";
import { vibrar } from "../../integraciones/plataforma.js";
import { sinMovimiento as reducido } from "../transiciones.js";
import { H, PISO, TECHO_FRENTE, FONDO, FRENTE, SUELO, CUARTOS, CUARTOS_NUEVOS, ANCHO, inicioDe, cuarto, enCuarto, global, casaInicial, opsCuartoNuevo, proyectar, desproyectar, escala3d, corteDe, COLOR_PUERTA, LIMITE_EDIT, frenteDe, opsMudanza, FRENTE_3D, FONDO_3D, opsTecho, TECHO_ATRAS, paredDe, muroDeObj, letraMuro } from "./cuartos.js";
import { MAPA, FACHADA, MUDANZA, editable as editableMapa } from "./exterior.js";
import { Patio } from "./patio.js";
import { Suciedad } from "./suciedad.js";
import { Viento } from "./viento.js";
import { Aire } from "./aire.js";
import { Recolectar, FORRAJE, imagenForraje } from "./recolectar.js";
import { Vida } from "./vida.js";
import { Fisica, trayecto, cuadrosDe, firme, sanar, girarCon } from "./fisica.js";
import { cargaDe, llevar, soltarCarga, tambalea, cae, pesoDe } from "./carga.js";
import { LINEAL, perfilPaso, qPaso, ARRANQUE, FRENADA } from "./paso.js";
/** (Fase 68) El paso de los monitos (del mundo por segundo): caminando, trotando (viajes de más de TROTE_DESDE). */
const VEL_PASO = 168, VEL_TROTE = 246, TROTE_DESDE = 640;
/** (Fase 123) Marca la continuación de una caminata que sigue en otro tramo (ver `_caminar`). */
const sigueTramo = (fn) => ((fn.sigue = true), fn);
import { guisoDe } from "./catalogo/cocina75.js";
import { cargarPropios } from "./catalogo/propios.js";
import { cargarCodigo, conectarCodigo, reencajar } from "./catalogo/codigo.js";
import { vivoPx, vivoPxYa, ponerVivoPx } from "./girar.js";
import { giroDe, vistaGirada, vistaFrente, vistaFrenteYa, vistasListas, lugarGirado, hondura, ELEV_GIRO, NOMBRE_VISTA, soloFrenteAtras, pausarVistas } from "./girar.js";
import { modelo as modelo3d, pintar as pintar3d, lugarEn as lugar3d, POSES as POSES3D, CEL as CEL3D, POSTURAS, mezclaPose } from "./monito3d.js";
import { CATALOGO, COSAS_MANO, RECETAS, colorDe } from "./catalogo/index.js";
import { Gatitos } from "./gatito.js";
import { Vecinas } from "./vecina.js";
import { monitoSVG, ropaDe } from "./monito.js";
import { Animador } from "./animador.js";
import { Andar } from "./mover.js";   // (Fase 135) cómo mueves a tu monito
import { pistaSentarse, pistaPararse, vidaSentado } from "./sentarse.js";
import { crearSonidos } from "./sonidos.js";
import { Ambiente, panDe } from "./ambiente.js";
import { Vals } from "./vals.js";
import { ACCIONES, GESTOS, GESTOS_SOLOS, JUNTOS, rebote } from "./acciones.js";
import { Sincro } from "./sincro.js";
import { ICO } from "./iconos.js";
import * as P from "./paneles.js";
import { cocinar, pintarPlatos, laPareja, tocarMesa } from "./mesa.js";
import { Cocina } from "./cocina.js";
import { bocadosPlanos, mordida } from "./comer.js";
import { Mensajes } from "./mensajes.js";
import { leerGfx, guardarGfx, nivel, maxParticulas, filtroPixel, crearCapaGL } from "./graficos.js";
import { pintarFondo } from "./fondo.js";
import { LluviaFisica, charcoEn } from "./lluvia.js";
import { Necesidades, NECESIDADES } from "./necesidades.js";
import { LasTraes, VEL_TRAES } from "./traes.js";
import { VozEnVivo, puedeVoz } from "./voz.js";
import { Espacio3d } from "./espacio3d.js";
import { CieloVivo } from "./cielo.js";
import { texPared, texPiso, texLambrin, texLluvia, texCharcos, pintarFrente, texAuto, texSol, texLuna, texRayos, pintarCaja, claveTapiz, clavePiso, claveLambrin, sombraPx, conoLuzPx, texSubsuelo, texTierra3d, rayoVentana, pintarColgadoLado, pintarPenumbra } from "./texturas.js";
import { Luces } from "./luces.js";
import { Luz2D } from "./luz2d.js";
import { Reacciones } from "./reacciones.js";
import { Detalles } from "./detalles.js";
import { Dialogo } from "./dialogo.js";
import { Platicas } from "./platicas.js";
import { Polvo } from "./polvo.js";
import { Cama } from "./cama.js";
import { Espejos } from "./espejos.js";
import { conArrastre, arrastre } from "./inercia.js";
import { Horno } from "./horno.js";
import { pedirMateriales } from "./materiales.js";
import { Puertas, hondoPuerta } from "./puertas.js";
import { Navegacion } from "./ruta.js";
import { Vista3D, DZ as DZ3D, yDeHondo } from "./vista3d.js";
import { Afuera } from "./afuera.js";   // (Fase 131) el mundo del otro lado del portón

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const MAX_OBJETOS = 300;
/** (Fase 66) Las poses que hace el monito de bulto (en cualquier ángulo del mueble). */
const POSE_3D = new Set(["sentado", "dormido", "banando", "columpio"]);
const PUERTA_T = 0.41;
const x0Cuarto = (gx) => inicioDe(enCuarto(gx).c);   // (Fase 71) dónde empieza el cuarto de esa x   // (Fase 60) a qué hondura del piso está la puerta de cada pared (0 = al fondo, 1 = enfrente)
const RECIENTES = "editordev:casita-recientes";
const POSES = ["sentado", "dormido", "banando", "columpio", "cocinando", "duchando"];
const nuevoId = () => Math.random().toString(36).slice(2, 10);
const REGALITO = "editordev:casita-regalito";
const PLEGADO = "editordev:casita-cuartos-plegados";
const PIXEL = "editordev:casita-pixel";
// Los monitos van siempre enfrente de los muebles (y las mascotas, enfrente de los muebles pero detrás de ellos).
/** (Fase 127) Lo que tarda en limpiar con cada cosa (su animación completa). */
const T_LIMPIA = { barrer: 2400, trapear: 2300, aspirar: 2200, sacudir: 1900, regar: 2300 };
const zMono = (y) => Math.round(y) + 2;     // (detrás del sillón, el sillón lo tapa; enfrente, se ve encima)
const zMascota = (y) => Math.round(y) + 1;   // (Fase 61: por hondura, como todo; ya no siempre encima de los muebles)
/** (Fase 75) Qué tan honda es la tapa de un mueble con volumen: la cara de arriba que se ve en su dibujo 3/4 (sin su orillita). */
const hondoTapa = (r) => (r.n?.classList.contains("v34") ? Math.max(0, (r.tapa34 || hondura(r.d) * ELEV_GIRO) - 6) : 0);
const puedeSubir = (d) => d.capa === "piso" && d.h <= 120 && d.tope == null && !d.topes && !d.superficie;
// (Fase 64) Lo que no se rompe al caer (es suavecito o está vivo) y qué tanto se daña según de qué tan alto cayó.
/** (Fase 97) Lo que tiene vidrio (y dónde está su vidrio en el dibujo: arriba, a los lados, abajo). */
const VIDRIOS = { ventana: "27% 30% 32%", espejo: "10% 14% 16%", espejo_redondo: "16%", espejo_sol: "26%", tele: "12% 10% 36%", pecera: "20% 10% 14%" };
const d0Mascota = (d) => !!d.mascota || /gatito|vecina/.test(d.k);
/** (Fase 130) ¿A qué suena cuando cae o choca? Según de qué está hecho. */
const deMetal = (d) => /sarten|olla|tetera|cafetera|licuadora|tostador|microondas|refri|estufa|lavadora|lampara|farol|candel|bici|asador|regadera|cubeta|trofeo|hielera|candil|perchero|buzon|robot/.test(d.k);
const golpeDe = (d) => (blando(d) ? "golpe-suave" : d.fragil === "vidrio" ? "golpe-vidrio" : deMetal(d) ? "golpe-metal" : "golpe-madera");
const blando = (d) => !!d.mascota || d.capa === "alfombra" || /cojin|peluche|puff|osito|almohada|globo|cobija|fuerte|flores|arbusto|arbol|tapete|hamaca|cama|pasto/.test(d.k);
const danoPor = (alto) => (alto > 400 ? 3 : alto > 210 ? 2 : alto > 90 ? 1 : 0);
const enPared = (o, d) => d.capa === "pared" && !o.e?.tirado;
export const CLIMAS = ["sol", "lluvia", "tormenta", "extra"];
/** (Fase 122) Las casas de campaña (el fuerte de cobijas y el tipi) ya no están en la casita: si quedó alguna en una casa guardada, se quita. */
const QUITADOS = new Set(["fuerte_cobijas", "tipi"]);
const hoy = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

/** (Fase 69) Lo quieto del dibujo que va DEBAJO de todo lo vivo se marca (data-q) para volverse transparente y que se vea
 *  la imagen pixel de abajo. Lo que va después de algo vivo (los barrotes de la ventana sobre el cielo) se queda en el
 *  dibujo para no quedar tapado. Se hace una sola vez por dibujo (con CSS :has() costaba muchísimo en cada cambio). */
function marcarQuieto(svg) {
  if (!svg) return;
  let vivoAntes = false;
  const visita = (n) => {
    for (const h of n.children) {
      if (h.hasAttribute("class")) { vivoAntes = true; continue; }
      if (h.querySelector("[class]")) { visita(h); continue; }
      if (!vivoAntes) h.setAttribute("data-q", "");
    }
  };
  visita(svg);
}

/** Los que son de la pantalla (botones y avisos): suenan al centro, no en un lugar del cuarto. */
const DE_LA_PANTALLA = new Set(["nop", "pop", "ding", "mensaje", "mensaje-llega", "carta-llega", "necesidad", "juntos", "crecer", "regalito", "tele"]);
export class Casita {
  constructor(app, { pareja = "tu amorcito", volver = null } = {}) {
    this.app = app; this.pareja = pareja; this.volver = volver;
    this.vivo = false; this.objs = new Map(); this.musicas = new Map();
    this.editando = false; this.pila = []; this.cuartoActual = "sala"; this.k = 1; this.offY = 0;
    this.son = crearSonidos(app);
    this.mensajes = new Mensajes(this);
    this.gfx = leerGfx();
  }

  /* ═════════════ Armar ═════════════ */
  montar(cont) {
    this.vivo = true;
    // (Fase 79) Mientras juegas, lo que queda atrás de la casita (el mapa de «Nuestros días», el menú principal, el
    // editor) no se pinta: antes seguía vivo detrás (36 cuadros del mapa y sus animaciones) y en el teléfono se acababa
    // la memoria de video; entonces se dejaban de pintar pedazos de la casita (cosas y monitos que desaparecían).
    document.documentElement.classList.add("ca-abierta");
    // Aquí suenan los sonidos de la casita, pero no la canción del editor (vuelve sola al salir).
    this.app.audio?.pausarParaVista?.(true, "casita");
    this.app.audio?.mantenerDespierto?.("casita", true);
    const d = PF.datos();
    this.yoUsuario = d.yo?.usuario || ""; this.parejaUsuario = d.pareja?.usuario || "";
    // (Fase 58) Las necesidades de tu monito, las traes y la voz en vivo.
    this.necesidades = new Necesidades(this);
    this.cocina = new Cocina(this);   // (Fase 73) cocinar de verdad: sigue sola, x2 si estás junto
    this.traes = new LasTraes(this);
    this.voz = new VozEnVivo(this);
    this.mundo = el("div.ca-mundo");
    this.lienzo = el("div.ca-lienzo", {}, [this.mundo]);
    this.vistaN = el("div.ca-vista", {}, [this.lienzo]);
    this._pellizco();   // (Fase 72) acercar y alejar con dos dedos (regresa sola)
    this._armarCuartos();
    this.luz2d = new Luz2D(this);   // (Fase 125) la luz PBR de cada cosa
    this.horno = new Horno(this);   // (Fase 126) la luz de cine del cuarto (sol, sombras suaves, rebotes y reflejos)
    pedirMateriales();              // (Fase 126) los materiales escaneados (madera, tela, yeso…)
    this.luces = new Luces(this); this.luces.armar();   // (Fase 61) la luz de verdad
    // (Fase 63) Las puertas de verdad, la navegación que rodea los muebles y el cuarto que se ve (uno a la vez).
    this.puertasN = new Puertas(this); this.nav = new Navegacion(this); this.vistaCuarto = "sala";
    // (Fase 64) El patio grande (su terreno, la fachada y el escenario) y las hojitas y el polvito.
    this.patio = new Patio(this); this.patio.armar(this.cuartosN.get("jardin")); this.afuera = new Afuera(this);
    this.suciedad = new Suciedad(this); this.suciedad.prender();
    this.aire = new Aire(this); this.viento = new Viento(this); this.viento.prender();
    // (Fase 67) Lo que se recoge en el patio (bayas, hongos, flores, piñas) y la canasta de los dos.
    this.recolectar = new Recolectar(this); this.recolectar.armar();
    this.vida = new Vida(this); this.vida.prender();
    // (Fase 107) El gatito de pixel vive solito (pasea, se sienta, duerme…).
    this.gatitos = new Gatitos(this); this.gatitos.prender();
    this.dialogo = new Dialogo(this);   // (Fase 128) hablan con su voz y el globito se va escribiendo
    this.platicas = new Platicas(this); this.platicas.prender(); this.polvo = new Polvo(this); this.polvo.prender();
    this.cama = new Cama(this);   // (Fase 128) la cobija de verdad y cómo se acomodan
    this.detalles = new Detalles(this); this.detalles.prender();   // (Fase 127) cada cosita con su detalle propio
    this.reacciones = new Reacciones(this); this.reacciones.prender();   // (Fase 126) las cosas, los monitos y el gatito se dan cuenta de lo que pasa
    this.espejos = new Espejos(this); this.espejos.prender();
    // (Fase 108) Lupita, la vecina jardinera (si la pusieron en algún cuarto).
    this.vecinas = new Vecinas(this); this.vecinas.prender();
    // (Fase 113) El animador de pixel de los monitos de siempre (cada cuadro dibujado desde su esqueleto).
    this.animador = new Animador(this); this.animador.prender();
    this.fisica = new Fisica(this);
    this.vals = new Vals(this);
    this._tReco = setInterval(() => { if (this.vivo && !document.hidden && this.vistaCuarto === "jardin") this.recolectar.pintar(); }, 30000);
    this.cielo = new CieloVivo(this);
    this.cielo.armar();
    // Los monitos (la primera vez, cada quien de un lado de la sala: igual en los dos teléfonos).
    const izq = String(d.yo?.usuario || "") <= String(d.pareja?.usuario || "");
    this.yo = this._monito("yo", ropaDe(d.yo?.genero), "Tú", global("sala", izq ? 130 : 520));
    this.suyo = this._monito("pareja", ropaDe(d.pareja?.genero), PF.nombreDe(d.pareja) || this.pareja, global("sala", izq ? 520 : 130));
    this.yo.genero = d.yo?.genero || ""; this.suyo.genero = d.pareja?.genero || "";   // (Fase 129: su voz y a quién le dicen «guapo» o «preciosa»)
    this.mundo.append(this.yo.n, this.suyo.n);
    this.animador.vestir(this.yo); this.animador.vestir(this.suyo);
    // (Fase 85) Sin pareja vinculada también se juega: la casita es tuya y el monito de tu amorcito no sale.
    this.solo = !d.pareja;
    if (this.solo) this.suyo.n.hidden = true;
    this.escena = el("div.ca-escena", {}, [this.vistaN]);
    // (Fase 86) Detrás de la casita, el espacio (negro con estrellas) y, debajo del cuarto, la tierra con fósiles:
    // así a los lados, arriba y al alejar con los dedos nunca se ve un recorte.
    this.espacio = new Espacio3d();
    this.espacio.cv.classList.add("ca-espacio");
    this.escena.prepend(this.espacio.cv);
    this._tEspacio = setInterval(() => this._pintarEspacio(), nivel(this.gfx) < 1 ? 100 : 50);
    this.raiz = el("div.ca", { dataset: { sinOnda: "" } }, [this.escena]);
    try { this.raiz.style.setProperty("--cono-px", conoLuzPx().url); } catch (e) { /* nada */ }
    // Estilo pixel (se puede quitar en Ajustes): un filtro que cuadricula cada cosa y a los monitos
    // (lo pone graficos(), más fino o más grueso según el perfil).
    this.pixel(this.leerPixel());
    this._armarHud();
    this._primera = new Promise((ok) => { this._yaLlego = ok; });
    cont.replaceChildren(this.raiz);
    this.lluviaF = new LluviaFisica(this);
    this.escena.insertBefore(this.lluviaF.cv, this.flashN);
    this.graficos(this.gfx, false);
    this._compilar();
    cargarPropios().then((n) => { if (n > 0 && this.vivo && this.casa) this._pintarCasa(this.casa); }, () => {});
    // (Fase 90) Tus objetos de código (assets/objetos-codigo): vivos, con su foto para el 3D y su física.
    this.codigo = conectarCodigo({
      estado: (id) => {
        const r = this.objs.get(id);
        if (!r) return { on: true, noche: this.esNoche(), giro: 0 };
        // (Fase 98) Lo que su API entiende: su color (el que escogiste al acomodar), quién está sentado en cada plaza,
        // dónde quedaron sus almohadas y su modo (frío, calor, ventilador).
        const e = r.o.e || {}, asientos = r.d.codigo?.asientos ? this._plazasDe(r) : undefined;
        // (Fase 99) La hora (su tono de tarde o de noche va adentro de su página: un filtro afuera lo dejaba opaco). Lo
        // que alumbra y está prendido no se oscurece.
        const mu = this.mundo?.classList, luz = r.d.codigo?.enciende && !e.apagado && !r.d.codigo?.modos;
        const hora = luz ? "dia" : mu?.contains("noche") ? "noche" : mu?.contains("tarde") ? "tarde" : "dia";
        const c = r.d.codigo || {}, extra = {};
        // (Fase 104) El libro abierto o cerrado; los cajoncitos abiertos ahorita; la ventana con la hora de la casita, su
        // clima, sus cortinas, sus hojas abiertas (cerradas tapan el cielo con su vidrio) y su velita (de tarde y noche).
        if (c.libro) extra.abierto = !!e.abierto;
        if (c.cajones) extra.cajones = Array.from({ length: c.cajones }, (_, i) => !!r._cajAb?.[i]);
        if (c.ventana) {
          const cl = { sol: "clear", lluvia: "rain", tormenta: "storm", extra: "thunderstorm" }[this.climaActual()] || "clear", noche = this.esNoche(), tarde = !noche && !!mu?.contains("tarde");
          Object.assign(extra, { tiempo: this.horaDelDia(), clima: cl, cortinas: e.cerrada ? 1 : 0, hojas: true, vela: noche || tarde, rayo: this._nRayo | 0, fuerza: this._fuerzaRayo ?? 1 });
        }
        return { on: !e.apagado, noche: this.esNoche(), hora, giro: giroDe(r.o), color: r.d.colores ? colorDe(r.d, e) : undefined, asientos, alm: e.alm || undefined, modo: e.modo || undefined, ...extra };
      },
      almohadas: (id, vista, lista) => {
        const r = this.objs.get(id);
        if (!r || !Array.isArray(lista) || !/^(front|right|left|back)$/.test(vista)) return;
        const L = lista.slice(0, 8).map((q) => (Array.isArray(q) ? q.slice(0, 4).map((x) => Math.round(+x || 0)) : null)).filter(Boolean);
        if (JSON.stringify(r.o.e?.alm?.[vista]) === JSON.stringify(L)) return;
        this.estado(r.o, { alm: { ...(r.o.e?.alm || {}), [vista]: L } });
      },
      graficosBajos: () => nivel(this.gfx) < 1,
      foto: (k) => {
        if (!this.vivo) return;
        for (const r of this.objs.values()) {
          if (r.d.k !== k) continue;
          this._codigoClases(r);
          // (Fase 91) Si ya se supo su forma de verdad, toma su tamaño.
          if (parseFloat(r.n.style.width) !== r.d.w || parseFloat(r.n.style.height) !== r.d.h) { r.n.style.width = r.d.w + "px"; r.n.style.height = r.d.h + "px"; reencajar(r.n); this._colocar(r); }
          this._dibujarObj(r, r.o);
        }
        if (this.vista3d) this.vista3d.sucio = true;
      },
    });
    cargarCodigo().then((n) => { if (n > 0 && this.vivo && this.casa) this._pintarCasa(this.casa); }, () => {});
    this._enlazar(); this.andar = new Andar(this);
    this._medir();
    this._ro = new ResizeObserver(() => { this._medir(); this._ajustaNombre(); });
    this._ro.observe(this.vistaN);
    // (Fase 77) Escribiendo en un campo de la casita (buscar en Acomodar, el nombre de un cuarto…), el teclado achica la
    // pantalla: la casita NO cambia de tamaño (antes se encogía y, al cerrarlo, quedaba más grande que antes). Al
    // terminar, se mide una sola vez, cuando el teclado ya se fue. (La barra de mensajes tiene su propio cuidado.)
    const campo = (n) => n && /^(INPUT|TEXTAREA)$/.test(n.tagName) && !/^(button|checkbox|radio|range|color|file)$/.test(n.type || "") && !n.closest?.(".ca-chat");
    this.raiz.addEventListener("focusin", (e) => { if (campo(e.target)) { clearTimeout(this._tTecla); this._tecleando = true; } });
    // (Fase 120) Al escribir, el navegador puede recorrer la casita entera para enseñar el campo (aunque no tenga barra):
    // al terminar se regresa a su lugar (si no, el cuarto en 3D se quedaba subido).
    this._sinCorrer = () => { const R = this.raiz; if (R && (R.scrollTop || R.scrollLeft)) { R.scrollTop = 0; R.scrollLeft = 0; } };
    this.raiz.addEventListener("focusout", (e) => {
      if (!campo(e.target)) return;
      clearTimeout(this._tTecla);
      this._tTecla = setTimeout(() => { if (campo(document.activeElement) && this.raiz?.contains(document.activeElement)) return; this._tecleando = false; this._sinCorrer(); if (this.vivo) this._medir(); }, 450);
    });
    // (Fase 76) Mientras mueves la cámara, haces zoom o arrastras, no se preparan vistas (eso daba tirones y parpadeos).
    for (const ev of ["touchstart", "touchmove", "wheel", "pointerdown"]) this.vistaN.addEventListener(ev, () => pausarVistas(1500), { passive: true });
    this.vistaN.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") pausarVistas(1500); }, { passive: true });
    this.vistaN.addEventListener("scroll", () => {
      pausarVistas(1200);
      this._sx = this.vistaN.scrollLeft; this._sy = this.vistaN.scrollTop;
      this.capa?.ya?.();
      if (this.vistaN.scrollTop && !this._hondo) this.vistaN.scrollTop = 0;
      cancelAnimationFrame(this._rqS); this._rqS = requestAnimationFrame(() => this._alDeslizar());
    }, { passive: true });
    // Pantalla completa, girar el teléfono o volver de otra app: medir y repintar (sin pantalla negra).
    this._fs = () => { if (!document.fullscreenElement && !document.webkitFullscreenElement && this._pedida) { this._pedida = false; this._completa(false); } this._reparar(); };
    document.addEventListener("fullscreenchange", this._fs);
    document.addEventListener("webkitfullscreenchange", this._fs);
    // (Fase 72) En la compu, Esc hace lo mismo que el botón de atrás del teléfono (dos veces: salir del juego).
    this._esc = (e) => { if (e.key === "Escape" && this.vivo && !this.afuera?.ab && !e.target?.closest?.("input, textarea, [contenteditable]")) { e.preventDefault(); try { history.back(); } catch (er) { /* nada */ } } };
    addEventListener("keydown", this._esc);
    this._gira = () => this._reparar();
    window.addEventListener("orientationchange", this._gira);
    this._vis = () => { if (this.afuera?.ab) return; if (document.hidden) { this.capa?.parar(); clearTimeout(this._tRayo); return; } this._reparar(); this.capa?.prender(); if (cuarto(this.vistaCuarto || "sala").afuera) this.viento?.prender(); this._programarRayo(); if (this.raiz.classList.contains("lluvia-cv")) this.lluviaF?.prender(); };
    document.addEventListener("visibilitychange", this._vis);
    this._toque = (e) => this._alToque(e.detail || {});
    addEventListener("ed-toque-llega", this._toque);
    requestAnimationFrame(() => this.irCuarto("sala", false));
    this._tiempo();
    this._reloj = setInterval(() => this._tiempo(), 30000);
    this._amb = setInterval(() => this._ambienteTic(), 3500); this.ambiente = new Ambiente(this);
    this._tNec = setInterval(() => { if (this.vivo && !document.hidden && !this.afuera?.ab) this.necesidades.tic(1); }, 1000);
    this.sync = new Sincro({ alRecibir: (r, p) => { this._yaLlego?.(); return r ? this._recibir(r, p) : this._pintarCasa(this.sync.casa()); }, alEstado: (t, k) => this._guardado(t, k) });
    this.sync.iniciar();
  }

  limpiar() {
    document.documentElement.classList.remove("ca-abierta");   // (Fase 79: lo de atrás vuelve a pintarse)
    this.suciedad?.limpiarTodo();
    this.viento?.apagar();
    clearInterval(this._tReco); clearInterval(this._tEspacio); this.detalles?.apagar(); this.platicas?.apagar(); this.polvo?.apagar(); this.luz2d?.destruir(); this.horno?.destruir(); this.recolectar?.limpiar(); this.vida?.apagar(); this.gatitos?.apagar(); this.reacciones?.apagar(); this.espejos?.apagar(); this.vecinas?.apagar(); this.animador?.apagar(); this.fisica?.apagar(); this.cocina?.limpiar();
    this.vivo = false;
    this.vista3d?.destruir();   // (Fase 80)
    this.afuera?.soltar();   // (Fase 131)
    this.codigo?.apagarTodo();   // (Fase 90)
    this.sync?.parar();
    this._ro?.disconnect();
    clearInterval(this._reloj); clearInterval(this._amb);
    this.ambiente?.apagar(); this.ambiente = null;
    clearInterval(this._tNotas);
    for (const m of [this.yo, this.suyo]) if (m) { clearTimeout(m.tc); clearTimeout(m.tg); clearInterval(m.tp); clearTimeout(m.tgesto); clearTimeout(m.tcome); }
    for (const parar of this.musicas.values()) parar();
    this.musicas.clear();
    this._paraPrueba?.();
    this.app.audio?.mantenerDespierto?.("casita", false);
    this.app.audio?.pausarParaVista?.(false, "casita");
    document.removeEventListener("fullscreenchange", this._fs);
    removeEventListener("keydown", this._esc); this.andar?.soltar();
    document.removeEventListener("webkitfullscreenchange", this._fs);
    window.removeEventListener("orientationchange", this._gira);
    document.removeEventListener("visibilitychange", this._vis);
    removeEventListener("ed-toque-llega", this._toque);
    if (this.raiz?.classList.contains("completa")) this._completa(false);
    cancelAnimationFrame(this._rqAuto);
    // (Fase 56) Al salir se cierra todo de verdad: la capa de luces, los rayos, el teclado y la casita.
    clearTimeout(this._tRayo); clearTimeout(this._tRep); clearTimeout(this._tRel);
    this.mensajes.cerrarTodo();
    clearInterval(this._tNec); this.necesidades?.guardar();
    this.traes?.limpiar();
    this.voz?.apagar(true);
    this.capa?.destruir(); this.capa = null;
    this.lluviaF?.destruir();
    this.cielo?.limpiar();
    this.raiz?.remove();
  }

  /** El botón de la voz: apagado, llamando (late) o en vivo (verde); el de silenciar sólo en vivo. */
  alCambiarVoz(estado, mudo) {
    if (!this.vozB) return;
    this.vozB.classList.toggle("llamando", estado === "llamando");
    this.vozB.classList.toggle("en-vivo", estado === "en-vivo");
    this.vozB.setAttribute("aria-label", estado === "apagada" ? "Voz en vivo" : "Colgar la voz");
    this.mudoB.hidden = estado !== "en-vivo";
    this.mudoB.classList.toggle("on", !!mudo);
    this.raiz?.classList.toggle("con-voz", estado === "en-vivo");
  }
  /** (Fase 58) Tocar una necesidad: tu monito va solito a lo que la llena (la cama, la regadera, el refri…). */
  ayudaNecesidad(k) {
    if (this.afuera?.ab) return this.afuera.ayuda(k);   // (Fase 132)
    const QUE = { sueno: ["cama", "hamaca", "camastro"], ducha: ["ducha", "tina"], bano: ["inodoro"], hambre: ["refri", "frutero", "galletas", "hielera"], sed: ["lavabo", "refri", "hielera", "cafetera"], diversion: ["columpio", "trampolin", "arcade", "consola"] };
    const nom = NECESIDADES.find((x) => x[0] === k);
    if (k === "diversion" && this.suyo && !this.solo && !this.traes.activo && this.estadoN?.classList.contains("aqui")) { aviso(`¡Jueguen a las traes! (o toca a ${this.pareja})`, 2600); this._menuSuyo(); return; }
    let mejor = null, dist = Infinity;
    for (const r of this.objs.values()) {
      if (!(QUE[k] || []).includes(r.d.k)) continue;   // (exacto: la «regadera» del baño no es la del jardín)
      const dd = Math.abs(r.gx - this.yo.gx);
      if (dd < dist) { dist = dd; mejor = r; }
    }
    if (!mejor) { aviso(nom ? nom[2] : "", 3200); return; }
    aviso(`${nom[1]}: ${nom[2].split(":")[0].toLowerCase()}`, 2200);
    this._tocarObj(mejor);   // (Fase 63: si está en otro cuarto, tu monito va por las puertas)
  }
  /** Un ratito en el que «Atrás» y «Volver atrás» no sacan del juego (al abrir/cerrar el teclado o mandar un mensaje). */
  protegerSalida(ms = 1400) { this._sinSalirHasta = performance.now() + ms; }
  _protegido() { return performance.now() < (this._sinSalirHasta || 0) || !!this._congelado; }
  /** Atrás: primero lo que esté abierto (menú, hojita, selección, Acomodar, pantalla completa). */
  atras() {
    if (this.afuera?.ab) return this.afuera.atras();   // (Fase 131)
    if (this._protegido()) { if (this.mensajes.abierto()) this.mensajes.barra(false); return true; }
    if (this.cerrarMenu()) return true;
    if (this.cerrarHoja()) return true;
    if (this.vista3d?.abierta) { this.vista3d.cerrar(); return true; }   // (Fase 80)
    if (this.mensajes.abierto()) { this.mensajes.barra(false); return true; }
    if (this.sel) { this._seleccionar(null); return true; }
    if (this.editando) { this._editar(false); return true; }
    if (this.raiz?.classList.contains("completa")) { this._completa(false); return true; }
    // (Fase 72) Para salir del juego: atrás dos veces. La primera sale un avisito; si vuelves a tocar atrás pronto, sales.
    if (Date.now() > (this._salirHasta || 0)) {
      this._salirHasta = Date.now() + 2400;
      this.salirN?.classList.remove("ver"); void this.salirN?.offsetWidth; this.salirN?.classList.add("ver");
      clearTimeout(this._tSalir); this._tSalir = setTimeout(() => this.salirN?.classList.remove("ver"), 2400);
      this.sonar("pop", { volumen: 0.4 });
      return true;
    }
    this._salirHasta = 0; this.salirN?.classList.remove("ver");
    if (this.editando) this._editar(false);
    this.sonar("cerrar");
    return false;
  }
  /** (Fase 72) El nombre de un cuarto (el que le pusieron, o el de siempre). */
  nombreCuarto(k) { const n = this.cfgCuarto(k).nombre; return typeof n === "string" && n.trim() ? n.trim().slice(0, 24) : cuarto(k).n; }
  /** (Fase 72) El mapita de la casa (mapa.js). */
  mapaCasa() { if (this.afuera?.ab) return this.afuera.cuaderno(); import("./mapa.js").then((M) => M.abrirMapa(this)).catch(() => aviso("No se pudo abrir el mapita", 2000)); }
  /** (Fase 72) «Más»: clima y hora, voz en vivo, sonido y ajustes, pantalla completa, el mapita y salir del juego. */
  _menuMas() {
    const eraMas = this.menu?.classList.contains("ca-menu-mas");
    this.cerrarMenu();
    if (eraMas) return;
    const completa = this.raiz.classList.contains("completa"), cl = this.climaB?.dataset.k || "sol";
    const fuera = !!this.afuera?.ab, ops = [   // (Fase 132: afuera, lo de allá)
      ...(fuera ? this.afuera.opciones() : [["mapa", "El mapita de la casa", () => this.mapaCasa()]]),
      !fuera && this.vista3d?.puede() ? ["girar", "Darle la vuelta al cuarto (3D)", () => this.vista3d.abrir()] : null,
      [{ sol: "sol", lluvia: "lluvia", tormenta: "rayo", extra: "extra" }[cl] || "sol", "El clima y la hora", () => P.clima(this)],
      puedeVoz() && !this.solo ? ["mic", this.vozB.classList.contains("en-vivo") || this.vozB.classList.contains("llamando") ? "Colgar la voz" : "Hablar en vivo", () => this.voz.alternar()] : null,
      ["mover", "Cómo te mueves", () => P.mover(this)],
      ["sonido", "Sonido y ajustes", () => P.ajustes(this)],
      [completa ? "salirCompleta" : "completa", completa ? "Salir de pantalla completa" : "Pantalla completa", () => this._completa()],
      ["salir", "Salir del juego", () => this._volver()],
    ].filter(Boolean);
    const B = this.masB.getBoundingClientRect(), R = this.raiz.getBoundingClientRect();
    const menu = el("div.ca-menu.ca-menu-mas", { role: "menu", "aria-label": "Más" }, [
      el("div.ca-menu-lista", {}, ops.map(([k, t, al]) => el("button.ca-menu-b", { type: "button", role: "menuitem", dataset: { k }, onClick: () => { this.cerrarMenu(); al(); } }, [el("i", { html: ICO[k] || ICO.corazon }), el("span", { text: t })]))),
    ]);
    this.raiz.append(menu);
    menu.style.right = Math.max(8, R.right - B.right) + "px"; menu.style.top = (B.bottom - R.top + 6) + "px";
    requestAnimationFrame(() => menu.classList.add("ver"));
    this.menu = menu;
    this.sonar("pop", { volumen: 0.5 });
  }

  _armarCuartos() {
    this.cuartosN = new Map();
    this.oscuroN = new Map(); this.cieloN = new Map();
    for (const c of CUARTOS) {
      const n = el("div.ca-cuarto." + c.k + (c.afuera ? ".afuera" : ""), { dataset: { k: c.k }, style: { left: inicioDe(c.k) + "px", width: c.w + "px" } }, [
        el("div.ca-pared"), el("div.ca-lambrin"), el("div.ca-zoclo"), el("div.ca-piso"),
      ]);
      const cielo = () => el("div.ca-cielo", {}, [el("i.ca-sol"), el("i.ca-nube.n1"), el("i.ca-nube.n2"), el("i.ca-nube.n3"), el("i.ca-estrellas"), el("i.ca-mariposa.m1"), el("i.ca-mariposa.m2"), el("i.ca-luciernagas")]);
      // La terraza: cielo, la ciudad a lo lejos y su barandal (sin la cerca ni la fachada del jardín).
      // (Fase 56: el fondo de afuera es pixel art dibujado una vez en un lienzo chiquito, fondo.js.)
      if (c.mapa) n.classList.add("px", "mapa");   // (Fase 64: el patio grande lo arma patio.js)
      else if (c.terraza) n.append(cielo(), el("canvas.ca-fondo-px", { "aria-hidden": "true" }), el("div.ca-lomas"), el("div.ca-ciudad"), el("div.ca-baranda"), el("canvas.ca-frente-px", { "aria-hidden": "true" }));
      else if (c.afuera) n.append(
        cielo(), el("canvas.ca-fondo-px", { "aria-hidden": "true" }),
        el("div.ca-lomas"), el("div.ca-cerca"), el("div.ca-camino"),
        el("div.ca-fachada", {}, [el("i.ca-techo"), el("i.ca-fachada-ventana"), el("i.ca-fachada-ventana.v2")]),
        el("canvas.ca-frente-px", { "aria-hidden": "true" }),
      );
      // (Fase 61) Adentro, cada cuarto es una cajita 3D: piso y paredes de los lados en perspectiva (un lienzo pixel).
      // (Fase 71) El foco de siempre ya no viene pintado: ahora son focos de verdad colgados del techo (catalogo/techo.js).
      else n.append(el("canvas.ca-caja-cv", { "aria-hidden": "true" }), el("i.ca-columna"), el("i.ca-techo-r"));
      this.mundo.append(n);
      this.cuartosN.set(c.k, n);
      // (Fase 70) Adentro, lo de enfrente (donde ya no se acomoda) es la pared de enfrente cortada bajito, como en una
      // casita de muñecas: su tapa clara y su cara del color de la pared. Así no parece piso. Va encima de las cosas.
      if (!c.afuera) { n._muro = el("i.ca-frente-muro", { "aria-hidden": "true", style: { left: inicioDe(c.k) + "px", width: c.w + "px" } }); this.mundo.append(n._muro); }
      // (Fase 71) …y abajo del piso, la tierra: un subterráneo con su cráneo de dinosaurio, piedras y un gnomo enterrado.
      if (!c.afuera) try { const t = texSubsuelo(c.k, c.w); n._muro.style.setProperty("--subsuelo", t.url); n._muro.style.setProperty("--sub-w", t.tw * 4 + "px"); } catch (e) { /* nada: se queda el color de tierra */ }
      // (Fase 71) Y arriba, la orilla de enfrente del techo (el corte de la casita de muñecas, como el de los lados).
      if (!c.afuera) { n._techo = el("i.ca-techo-corte", { "aria-hidden": "true", style: { left: inicioDe(c.k) + "px", width: c.w + "px" } }); this.mundo.append(n._techo); }
      const o = el("i.ca-oscuro." + c.k, { style: { left: inicioDe(c.k) + "px", width: c.w + "px" } });
      this.oscuroN.set(c.k, o);
      // (Fase 100) El cielo de estrellas del proyector (adentro: paredes y techo del cuarto).
      if (!c.afuera) { const ci = el("i.ca-estrellas-cuarto", { "aria-hidden": "true", style: { left: inicioDe(c.k) + "px", width: c.w + "px" } }); this.cieloN.set(c.k, ci); this.mundo.append(ci); }
      // (Fase 60) La luz ambiental de cada cuarto (cálida en la cocina, lila en la recámara, fresca en el baño…).
      // (Fase 79: se guardan para no pintarlas en los cuartos que no se ven.)
      n._amb = el("i.ca-ambiente." + c.k, { "aria-hidden": "true", style: { left: inicioDe(c.k) + "px", width: c.w + "px" } });
      // (Fase 122) La penumbra de los rincones (adentro): el cuarto se siente íntimo, con la luz juntándose en medio.
      if (!c.afuera) { const pe = el("canvas.ca-penumbra", { "aria-hidden": "true", style: { left: inicioDe(c.k) + "px", width: c.w + "px" } }); try { pintarPenumbra(pe, c.w); } catch (e) { /* nada */ } this.mundo.append(pe); }
      n._osc = o;
      this.mundo.append(n._amb);
      this.mundo.append(o);
      if (c.afuera) {
        const ch = el("i.ca-charcos");
        try { const t = texCharcos(c.w); ch.style.setProperty("--charcos", t.url); } catch (e) { /* nada */ }
        // (En el patio grande la lluvia sencilla cubre todo lo hondo del mapa.)
        n.append(el("i.ca-lluvia", c.mapa ? { style: { height: MAPA.alto + MAPA.arriba + 900 + "px" } } : {}), ch);
      }
      if (c.afuera) {
        // (Fase 58) El sol y la luna en pixel, con su brillo; se mueven y cambian con la hora.
        const fp = n.querySelector(".ca-fondo-px");
        const sol = el("i.ca-astro.sol", { "aria-hidden": "true" }), luna = el("i.ca-astro.luna", { "aria-hidden": "true" });
        try { luna.style.backgroundImage = texLuna().url; } catch (e) { /* nada */ }
        if (fp) fp.after(sol, luna); else n.append(sol, luna);
      }
      // (Fase 69) Ya no hay franja de «sólo para caminar»: todo el piso se puede acomodar.
      if (c.k === "jardin" && !c.mapa) {
        // El carrito pasa por la calle, DETRÁS de la cerca (antes pasaba por dentro).
        const auto = el("i.ca-auto");
        try { auto.style.backgroundImage = texAuto().url; } catch (e) { /* nada */ }
        const fp = n.querySelector(".ca-fondo-px");
        if (fp) fp.after(auto); else n.append(auto);
      }
    }
    // Entre cuarto y cuarto (adentro), una pared con su puerta que se abre sola al pasar.
    this.puertas = [];   // (Fase 63: ya no hay paredes que se crucen por la orilla; las puertas son de cada cuarto)
    for (let i = 1; i < CUARTOS.length; i++) {
      const a = CUARTOS[i - 1], b = CUARTOS[i];
      const ext = !!(a.afuera || b.afuera);   // (Fase 60) también la pared de la casa con su puerta (antes no había: se atravesaba)
      // (Fase 59) Con su base en perspectiva sobre el piso (2.5D), que se acomoda según dónde mires.
      const x = inicioDe(b.k);
      // (Fase 62) El corte de la pared entre los dos cuartos (como en una casita de muñecas): de arriba abajo, encima de
      // los monitos (al cruzar la puerta pasan por detrás de él) y sin la V de antes.
      const ca = corteDe(a.k), cb = corteDe(b.k);
      if (ca + cb > 0) this.mundo.append(el("i.ca-tabique" + (ext ? ".exterior" : ""), { "aria-hidden": "true", style: { left: (x - ca).toFixed(1) + "px", width: (ca + cb).toFixed(1) + "px" } }));
      // (Fase 63: ya no se cruza de un cuarto al de al lado por la orilla: se pasa por las puertas de verdad.)
    }
  }
  _armarHud() {
    const boton = (k, t, al, extra = "") => el("button.ca-r." + k + extra, { type: "button", "aria-label": t, title: t, onClick: al }, [el("i", { html: ICO[k] }), el("span", { text: t })]);
    this.nombreN = el("b.ca-hud-cuarto", { text: "Sala" });
    this.estadoN = el("small.ca-hud-estado", { text: "Entrando a su casita…" });
    this.guardadoN = el("small.ca-hud-guardado", { text: "Todo guardado", dataset: { k: "listo" } });
    this.completaB = boton("completa", "Pantalla completa", () => this._completa());
    this.completaB.querySelector("span").textContent = "Completa";
    // (Fase 72) La barra de arriba ya no tapa el cuarto: la casita se acomoda debajo de ella (ver _medir). A la
    // izquierda, el cuarto donde estás (al tocarlo se abre el mapita de la casa); a la derecha, lo de siempre y «Más»
    // (clima, voz, sonido, pantalla completa y salir). Ya no hay barra de «Volver atrás»: se sale con el botón de atrás
    // del teléfono (dos veces).
    this.mudoB = el("button.ca-r.mudo", { type: "button", "aria-label": "Silenciar mi micrófono", title: "Silenciar mi micrófono", hidden: "", onClick: () => this.voz.silenciar() }, [el("i", { html: ICO.mudo }), el("span", { text: "Micro" })]);
    this.masB = boton("puntos", "Más", () => this._menuMas());
    this.hudN = el("div.ca-hud.v72", {}, [
      el("button.ca-hud-izq", { type: "button", title: "El mapita de la casa", "aria-label": "Abrir el mapita de la casa", onClick: () => this.mapaCasa() }, [el("i.ca-hud-mapa", { html: ICO.mapa }), el("span.ca-hud-txt", {}, [this.nombreN, el("span.ca-hud-linea", {}, [this.estadoN, this.guardadoN])])]),
      el("div.ca-hud-der", {}, [this.mudoB, this.mensajesB = boton("mensajes", "Mensajes", () => this.mensajes.barra()), boton("vestir", "Vestir", () => this.vestidor()), boton("acomodar", "Acomodar", () => this._editar(true)), this.masB]),
    ]);
    this.badgeN = el("b.ca-badge", { hidden: "", "aria-label": "Sin leer" });
    this.mensajesB.append(this.badgeN);
    if (this.solo) { this.mensajesB.hidden = true; this.raiz.classList.add("solo"); }
    this.plegarB = el("button.ca-cuarto-b.plegar", { type: "button", "aria-label": "Esconder los cuartos", title: "Esconder los cuartos", html: ICO.plegar, onClick: () => this._plegar() });
    this.cuartosB = el("div.ca-hud-cuartos", { role: "tablist", "aria-label": "Cuartos" }, CUARTOS.map((c) => el("button.ca-cuarto-b", { type: "button", role: "tab", "aria-label": c.n, title: c.n, dataset: { k: c.k }, html: ICO[c.k] || ICO.corazon, onClick: () => { this.irCuarto(c.k); this.sonar("whoosh", { volumen: 0.5 }); } })));
    this.cuartosB.prepend(this.plegarB);
    try { if (localStorage.getItem(PLEGADO) === "1") this._plegar(true); } catch (e) { /* nada */ }
    this.edCuartoN = el("small");
    this.deshacerB = boton("deshacer", "Deshacer", () => this._deshacer());
    this.edicionN = el("div.ca-edicion", {}, [
      el("div.ca-ed-arriba", {}, [el("div.ca-ed-t", {}, [el("b", { text: "Acomodando" }), this.edCuartoN]), el("span.ca-hueco"), boton("vaciar", "Vaciar", () => P.vaciar(this)), this.deshacerB, boton("listo", "Listo", () => this._editar(false), ".primario")]),
      this.cajonN = P.cajonCatalogo(this),
    ]);
    this.basuraN = el("div.ca-basura", { "aria-hidden": "true" }, [el("i", { html: ICO.borrar }), el("span", { text: "Suelta aquí para quitar" })]);
    this.selN = el("div.ca-sel", { hidden: "" }, [
      el("button.ca-sel-b", { type: "button", "aria-label": "Voltear", title: "Voltear", html: ICO.voltear, onClick: () => this._voltear() }),
      this.selGirarB = el("button.ca-sel-b.girar", { type: "button", "aria-label": "Girar: de frente, de lado o de espaldas", title: "Girar: de frente, de lado o de espaldas", html: ICO.girar }),
      this.selArreglarB = el("button.ca-sel-b", { type: "button", "aria-label": "Arreglar", title: "Arreglar", html: ICO.arreglar, hidden: "", onClick: () => this._arreglar() }),
      this.selColorB = el("button.ca-sel-b", { type: "button", "aria-label": "Otro color", title: "Otro color", html: ICO.color, onClick: () => this._otroColor() }),
      this.selPuertaB = el("button.ca-sel-b", { type: "button", "aria-label": "A dónde lleva", title: "A dónde lleva", html: ICO.cuartos, hidden: "", onClick: () => { const r = this.sel; if (r) this.puertasN.tocar("o:" + r.o.id); } }),
      this.selColoresN = el("div.ca-sel-colores", { role: "radiogroup", "aria-label": "Colores" }),
      el("button.ca-sel-b", { type: "button", "aria-label": "Duplicar", title: "Duplicar", html: ICO.duplicar, onClick: () => this._duplicar() }),
      el("button.ca-sel-b.peligro", { type: "button", "aria-label": "Quitar", title: "Quitar", html: ICO.borrar, onClick: () => { const r = this.sel; if (r) this._borrar(r); } }),
    ]);
    {
      const gb = this.selGirarB; let gi = null;
      gb.addEventListener("pointerdown", (e) => { const r = this.sel; if (!r) return; e.preventDefault(); gi = { id: e.pointerId, x: e.clientX, g0: this._giro(r.d, r.o), g: this._giro(r.d, r.o), paso: soloFrenteAtras(r.d) ? 180 : 90, mov: false }; try { gb.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } });
      gb.addEventListener("pointermove", (e) => {
        if (!gi || e.pointerId !== gi.id) return;
        const dx = e.clientX - gi.x;
        if (Math.abs(dx) > 6) gi.mov = true;
        if (!gi.mov || !this.sel) return;
        // (Fase 71) Cuatro vistas: arrastrando, cada tantito cambia a la siguiente (frente, lado, espaldas, lado).
        const g = (((gi.g0 + Math.round(dx / 40) * gi.paso) % 360) + 360) % 360;
        if (g !== gi.g) { gi.g = g; this._dibujarObj(this.sel, { ...this.sel.o, e: { ...(this.sel.o.e || {}), giro: g } }); this.sonar("clic", { volumen: 0.3 }); }
      });
      const fin = (e) => { if (!gi || e.pointerId !== gi.id) return; const G = gi; gi = null; if (this.sel) this._girar(this.sel, G.mov ? G.g : (G.g0 + G.paso) % 360); };
      gb.addEventListener("pointerup", fin);
      gb.addEventListener("pointercancel", (e) => { if (gi && e.pointerId === gi.id) { gi = null; if (this.sel) this._dibujarObj(this.sel, this.sel.o); } });
      gb.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && this.sel) { e.preventDefault(); this._girar(this.sel, (this._giro(this.sel.d, this.sel.o) + (soloFrenteAtras(this.sel.d) ? 180 : 90)) % 360); } });
    }
    // (Fase 72) Lo de la barra de abajo ahora vive en «Más» (estos botones guardan su estado: clima, voz).
    this.climaB = el("i", { html: ICO.sol });
    this.vozB = el("i", { html: ICO.mic });
    // (Fase 80) Darle la vuelta al cuarto en 3D (sólo adentro): un botoncito redondo abajo a la derecha.
    this.vista3d = new Vista3D(this);
    this.girar3dB = el("button.ca-girar3d", { type: "button", "aria-label": "Darle la vuelta al cuarto en 3D", title: "Darle la vuelta al cuarto (3D)", onClick: () => this.vista3d.abrir() }, [el("i", { html: ICO.girar }), el("span", { text: "3D" })]);
    this.salirN = el("div.ca-salir-aviso", { role: "status", "aria-live": "polite" }, [el("i", { html: ICO.corazon }), el("span", { text: "¿Quieres salir del juego? Toca atrás otra vez" })]);
    this.flashN = el("i.ca-flash", { "aria-hidden": "true" });
    // (Fase 64) Volver a ver a tu monito (si moviste la cámara): chiquito y discreto.
    this._enfocarB = el("button.ca-enfocar", { type: "button", "aria-label": "Ver a mi monito", title: "Ver a mi monito", html: ICO.enfocar, onClick: () => this.enfocar() });
    // (Fase 67) La canasta de lo que recogen en el patio (con cuántas cosas trae).
    this.canastaB = el("button.ca-canasta-b", { type: "button", "aria-label": "La canasta", title: "La canasta", hidden: "", onClick: () => this._abrirCanasta() }, [el("i.ca-canasta-ico"), el("b.ca-canasta-n")]);
    this.escena.append(this.flashN, this.hudN, this.necesidades.armar(), this.cuartosB, this.edicionN, this.basuraN, this._enfocarB, this.girar3dB, this.canastaB);
    this.raiz.append(this.selN, this.salirN);
  }

  /** (Fase 67) La canasta: el botoncito (en el patio, o donde sea si trae algo) y su panel. */
  _pintarCanasta() {
    const b = this.canastaB;
    if (!b || !this.recolectar) return;
    const c = this.recolectar.canasta(), n = Object.values(c).reduce((a, x) => a + x, 0);
    b.hidden = this.editando || (!n && this.vistaCuarto !== "jardin");
    b.querySelector(".ca-canasta-n").textContent = n ? String(n) : "";
    if (this._canastaN?.isConnected) this._abrirCanasta(true);
  }
  _abrirCanasta(refrescar = false) {
    this._canastaN?.remove();
    if (refrescar && !this._canastaAbierta) return;
    this._canastaAbierta = true;
    const c = this.recolectar.canasta(), cerrar = () => { this._canastaAbierta = false; p.remove(); };
    const filas = Object.keys(FORRAJE).filter((k) => c[k]).map((k) => el("div.ca-canasta-fila", {}, [
      el("img", { src: imagenForraje(k, 4), alt: "" }), el("span", { text: `${FORRAJE[k].n} ×${c[k]}` }),
      FORRAJE[k].come ? el("button.ca-canasta-acc", { type: "button", text: "Comer", onClick: () => { this.recolectar.sacar(k, true); } }) : null,
      el("button.ca-canasta-acc", { type: "button", text: "A la mano", onClick: () => { this.recolectar.sacar(k); cerrar(); } }),
    ].filter(Boolean)));
    const p = (this._canastaN = el("div.ca-canasta", { role: "dialog", "aria-label": "La canasta" }, [
      el("div.ca-canasta-tit", {}, [el("b", { text: "La canasta de los dos" }), el("button.ca-canasta-x", { type: "button", "aria-label": "Cerrar", text: "×", onClick: cerrar })]),
      filas.length ? el("div.ca-canasta-lista", {}, filas) : el("p.ca-canasta-vacia", { text: "Todavía no recogen nada. En el patio hay zarzas con bayas, hongos bajo los árboles, flores en el pasto y piñas bajo los pinos." }),
    ]));
    this.escena.append(p);
  }
  /** Esconder (o mostrar) los botones de los cuartos: queda sólo su botoncito. */
  _plegar(on = !this.cuartosB.classList.contains("plegado")) {
    this.cuartosB.classList.toggle("plegado", on);
    this.plegarB.innerHTML = on ? ICO.cuartos : ICO.plegar;
    this.plegarB.setAttribute("aria-label", on ? "Mostrar los cuartos" : "Esconder los cuartos");
    try { localStorage.setItem(PLEGADO, on ? "1" : "0"); } catch (e) { /* nada */ }
  }
  leerPixel() { try { return localStorage.getItem(PIXEL) !== "0"; } catch (e) { return true; } }
  pixel(on) {
    this.raiz.classList.toggle("pixel", !!on);
    try { localStorage.setItem(PIXEL, on ? "1" : "0"); } catch (e) { /* nada */ }
    if (this.casa) for (const c of CUARTOS) this._texturas(c.k, this.cfgCuarto(c.k));
  }
  /** (Fase 61) La cajita 3D de un cuarto de adentro: su piso y sus paredes de los lados con su tapiz, en perspectiva,
   *  y las puertas en la pared de su lado (abiertas o cerradas). Se repinta sólo si cambia algo. */
  _caja(k, cfg = this.cfgCuarto(k), soloPuertas = false) {
    const cu = cuarto(k), n = this.cuartosN?.get(k), cv = n?.querySelector(":scope > .ca-caja-cv");
    if (!cv || cu.afuera) return;
    try {
      // (Fase 117) Cada pared con su estilo: los cuadritos del tapiz y del lambrín de cada lado, y el piso.
      const pI = paredDe(cfg, "izq"), pD = paredDe(cfg, "der"), pA = paredDe(cfg, "atras");
      for (const q of [pI, pD]) { texPared(q.pared, q.patron); if (q.lambrin !== "ninguno") texLambrin(q.pared, q.lambrin); }
      texPiso(cfg.piso);
      // (Fase 63) Las puertas de los lados de ESTE cuarto (si las hay), qué tan abiertas y de qué color.
      const lado = (pared) => { const q = this.puertasN?.de(k).find((x) => x.pared === pared); return q && { puerta: true, ap: Math.round((this.puertasN.ap.get(q.id) || 0) * 4) / 4, exterior: !!cuarto(q.va).afuera, color: COLOR_PUERTA[k] }; };
      const izq = lado("izq"), der = lado("der");
      const lam = (q) => (q.lambrin === "ninguno" ? "" : claveLambrin(q.pared, q.lambrin));
      // (Fase 118) Lo colgado en las paredes de los lados (en perspectiva, encima de su tapiz).
      const lados = this._colgadoLados(k);
      const c = { w: cu.w, pared: claveTapiz(pI.pared, pI.patron), paredI: claveTapiz(pI.pared, pI.patron), paredD: claveTapiz(pD.pared, pD.patron), piso: clavePiso(cfg.piso), lambrinI: lam(pI), lambrinD: lam(pD), moldura: pA.moldura, izq, der, lados: lados.clave };
      const clave = JSON.stringify(c), base = JSON.stringify([c.paredI, c.paredD, c.piso, c.lambrinI, c.lambrinD, c.moldura]);
      if (cv._clave === clave) return;
      const soloP = soloPuertas && cv._base === base;
      cv._clave = clave; cv._base = base;
      pintarCaja(cv, c, soloP);
      if (lados.cosas.length) pintarColgadoLado(cv, cu.w, lados.cosas);
      this.horno?.pedir(soloP ? 0 : 40);   // (Fase 126: con su luz)
    } catch (e) { /* nada: se queda la pared de siempre */ }
  }
  /** (Fase 118) Lo colgado en la pared de la izquierda y en la de la derecha de un cuarto: dónde va a lo hondo (de la
   *  cajita) y su dibujo (si aún no está hecho, se pide y la cajita se vuelve a pintar cuando esté). */
  _colgadoLados(k) {
    const cosas = [], partes = [];
    for (const r of this.objs?.values() || []) {
      const o = r.o, d = r.d, muro = muroDeObj(o);
      if (o.c !== k || d.capa !== "pared" || d.techo || o.e?.tirado || o.e?.fu || (muro !== "izq" && muro !== "der")) continue;
      const C = colorDe(d, o.e || {}), v = vistaFrenteYa(d, o.e || {}, C);
      if (!v) { if (!r._pidiendoVista) { r._pidiendoVista = true; vistaFrente(d, o.e || {}, C).then(() => { r._pidiendoVista = false; this._caja(k); }).catch(() => { r._pidiendoVista = false; }); } partes.push(o.id + ":…"); continue; }
      // Del lugar a lo largo de su pared (e.u: en la de la izquierda desde enfrente; en la derecha desde el fondo) a lo
      // hondo de la cajita (0 al fondo … 1 enfrente).
      const L = DZ3D, uc = +(o.e?.u ?? 0.5) * L, z0 = uc - d.w / 2, z1 = uc + d.w / 2;
      const aCajita = (z) => { const zz = muro === "izq" ? z : L - z; return Math.max(0, Math.min(1, (yDeHondo(Math.max(0, Math.min(L, zz))) - PISO) / (H - PISO))); };
      let img = v.cv;
      if (!img) { const im = (this._imgsLado ||= new Map()).get(v.url) || new Image(); if (!im.src) { im.onload = () => this._caja(k); im.src = v.url; this._imgsLado.set(v.url, im); } if (!im.complete) { partes.push(o.id + ":…"); continue; } img = im; }
      const hb = (PISO - o.y) / FONDO_3D;
      cosas.push({ img, lado: muro === "izq" ? -1 : 1, u0: Math.min(aCajita(z0), aCajita(z1)), u1: Math.max(aCajita(z0), aCajita(z1)), hb, h: d.h, f: !!o.f });
      partes.push(`${o.id}:${o.t}:${o.e?.u}:${o.y}:${o.f ? 1 : 0}:${o.e?.col || 0}`);
    }
    return { cosas, clave: partes.join("|") };
  }
  /** (Fase 57) Paredes y pisos en pixel art: su tapiz y su piso como texturas chiquitas agrandadas sin suavizar. */
  _texturas(k, cfg) {
    const n = this.cuartosN?.get(k);
    if (!n) return;
    // (Fase 117) La de atrás con su estilo; la de enfrente (jugando) con el suyo.
    const A = paredDe(cfg, "atras"), Fr = paredDe(cfg, "frente");
    const on = this.raiz.classList.contains("pixel"), clave = on ? JSON.stringify([A, Fr, cfg.piso]) : "";
    this._caja(k, cfg);
    if (n._tex === clave) return;
    n._tex = clave;
    const pared = n.querySelector(":scope > .ca-pared"), piso = n.querySelector(":scope > .ca-piso");
    const limpiar = (x) => Object.assign(x.style, { backgroundImage: "", backgroundSize: "", backgroundRepeat: "" });
    if (!on) { limpiar(pared); limpiar(piso); return; }
    try {
      const tp = texPared(A.pared, A.patron);
      Object.assign(pared.style, tp); Object.assign(piso.style, texPiso(cfg.piso));
      // (Fase 73) La pared de enfrente (jugando) con su tapiz (Fase 117: el suyo, si tiene).
      const tpF = texPared(Fr.pared, Fr.patron);
      n._muro?.style.setProperty("--tapiz", tpF.backgroundImage); n._muro?.style.setProperty("--tapiz-tam", tpF.backgroundSize); n._muro?.style.setProperty("--pared", Fr.pared);
      // (Fase 74) El lambrín de la pared de atrás (con su zoclo), del mismo color que la pared (Fase 117: su estilo, o sin él).
      const lam = n.querySelector(":scope > .ca-lambrin");
      if (lam) { if (A.lambrin === "ninguno") lam.style.display = "none"; else { const tl = texLambrin(A.pared, A.lambrin); Object.assign(lam.style, { display: "", backgroundImage: tl.url, backgroundSize: `${tl.w}px ${tl.h}px` }); } }
    }
    catch (e) { limpiar(pared); limpiar(piso); }
  }

  /* ═════════════ Gráficos (Fase 56): cinco perfiles que de verdad cambian lo que se dibuja ═════════════ */
  graficos(k, avisar = true) {
    this.gfx = k; guardarGfx(k);
    const nv = nivel(k), R = this.raiz;
    R.dataset.gfx = k;
    for (let i = 1; i <= 4; i++) R.classList.toggle("fx" + i, nv >= i);
    R.querySelector(".ca-filtros")?.remove();
    R.insertAdjacentHTML("afterbegin", filtroPixel(k));
    this._fondoClave = ""; this._pintarFondos();
    // (Fase 63) La luz con WebGL 2 en TODOS los modos (los ligeros, a menos resolución y menos cuadros). Si el teléfono
    // no tiene WebGL 2, se queda el mapa de luz en lienzo (lo mismo, más sencillo).
    if (this.capa) this.capa.ajustar(nivel(k));
    if (cuarto(this.vistaCuarto || "sala").afuera) this.viento?.prender();   // (Fase 77: de «sin efectos» a otro, el viento vuelve)
    if (!this.capa) {
      this.capa = crearCapaGL(this, nivel(k)); this._geo = null;
      if (this.capa) { this.capa.nv = nivel(k); this.escena.insertBefore(this.capa.n, this.hudN); }
      else if (avisar && k === "ultra") aviso("Tu teléfono no tiene WebGL 2: la luz va en modo sencillo", 3200);
    }
    this.capa?.prender();
    R.classList.toggle("gl", !!this.capa); this.luz2d?.pedir(30);
    if (this.casa) this._clima();
  }
  _sinGL(t) { this.capa?.destruir(); this.capa = null; this.raiz?.classList.remove("gl"); if (t) aviso(t + ": la luz sigue en modo sencillo", 2600); }
  /** Lo que la capa WebGL necesita en cada cuadro: las luces prendidas (en la pantalla), la hora y el clima. */
  estadoGL() {
    // (Fase 63) Las luces del cuarto que se ve (las mismas del mapa de luz), en el lienzo de la capa; y qué tan oscuro.
    const c = this.vistaCuarto, cu = cuarto(c), k = this.k, luces = [], noche = this.esNoche(), tarde = !noche && this.mundo.classList.contains("tarde");
    const x0 = inicioDe(c);
    const cl = this.climaActual(), ll = { sol: 0, lluvia: 0.5, tormenta: 0.8, extra: 1 }[cl] || 0;
    const apagado = !cu.afuera && this.cfgCuarto(c).luz === false;
    // (Fase 126) Con el cuarto horneado, lo oscuro ya está en las paredes, el piso y los muebles: aquí queda un velo ligero.
    const hr = !cu.afuera && this.horno?.esta(c) ? this.horno : null;
    let oscuro = noche ? (cu.afuera ? 0.42 : apagado ? 0.72 : 0.5) : tarde ? 0.2 : apagado ? 0.36 : 0;
    oscuro = Math.min(0.8, oscuro + ll * 0.1); if (hr) oscuro *= 0.42;
    // (Fase 76) Dónde está el mundo en la pantalla sólo se pregunta si hay luces que dibujar (preguntarlo cuesta), y con
    // la escala que de verdad se ve (con el pellizco incluido): así la luz no se despega al hacer zoom.
    let ox = 0, oy = 0, kv = k; const dentro = !cu.afuera;
    if (oscuro > 0 || dentro || cu.mapa) {
      // (Fase 76) Con lo que ya se sabe (dónde está la vista y la capa, cuánto se deslizó): sin preguntarle a la página
      // en cada cuadro (eso la obligaba a recalcular todo y daba tirones). La primera vez sí se mide.
      const g = this._geo || (this._geo = this._medirGeo());
      if (g) { ox = g.V.left + g.L - (this._sx ?? this.vistaN.scrollLeft) - x0 * k - g.G.left; oy = g.V.top + this.offY - (this._subir || 0) - (this._sy ?? this.vistaN.scrollTop) - g.G.top; }
    }
    if (oscuro > 0 || dentro) for (const f of this.luces?._fuentes(c) || []) if (oscuro > 0 || f.vivo) luces.push({ id: f.id, vivo: f.vivo, x: ox + (x0 + f.x) * kv, y: oy + f.y * kv, r: f.r * kv, i: Math.min(1, f.i) * (oscuro > 0 ? 1 : 0.6), c: "#" + f.k.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("") });
    // (Fase 129) Las luciérnagas de más cerca alumbran tantito el pasto por donde pasan.
    if (cu.mapa && noche) (this.patio?.hojas?.luces || []).slice(0, 6).forEach((g, n) => { const b = Math.max(0, Math.sin(g.r * 6.283) + 0.25) / 1.25; luces.push({ id: "lucierna" + n, x: ox + (x0 + g.x) * kv, y: oy + (g.y - g.z * 0.6) * kv, r: 82 * kv, i: b * 0.5, c: "#d6ff7a" }); });
    // (Fase 125) El cuarto por dentro y sus ventanas, para la luz que entra y los rincones (graficos.js).
    let sala = null; const ventanas = [];
    if (dentro && nivel(this.gfx) >= 1) {
      sala = [ox + x0 * kv, oy + TECHO_FRENTE * kv, cu.w * kv, (H - TECHO_FRENTE) * kv];
      for (const r of this.objs?.values() || []) if (r.o.c === c && r.d.rayo && r.v && ventanas.length < 4) ventanas.push({ x: ox + (r.v.x + (r.o.f ? -20 : 20)) * kv, y: oy + (r.v.y - r.d.h * r.v.s * 0.3) * kv, r: 330 * kv, i: r.o.e?.cerrada ? 0.25 : 1 });
      // (Sin ventanas, de día: la claridad pareja del cuarto, desde arriba.)
      if (!ventanas.length && !noche) ventanas.push({ x: ox + (x0 + cu.w / 2) * kv, y: oy + 250 * kv, r: 420 * kv, i: 0.6 });
    }
    // (Fase 126) Los rayos de cada ventana, de donde entran a donde caen (horno.js), y el color del sol de esta hora.
    let haces = null, solh = null;
    if (hr) { const q = hr.rayos(c), px = (X) => ox + (x0 + X) * kv, py = (Y) => oy + Y * kv; haces = q.haces.map((z) => [px(z[0]), py(z[1]), z[2] * kv, z[3] * kv, px(z[4]), py(z[5]), z[6] * kv, z[7] * kv]); solh = q.color; ventanas.length = 0; }
    const solc = ll ? [0.02, 0.025, 0.035] : noche ? [0.02, 0.032, 0.08] : tarde ? [0.15, 0.072, 0.02] : [0.08, 0.064, 0.03];
    const rincon = noche ? [0.06, 0.02, 0.16, 0.3] : tarde ? [0.3, 0.08, 0.26, 0.2] : [0.4, 0.22, 0.44, 0.12];
    if (hr) rincon[3] *= 0.3;
    // (Fase 129) El jardín en la pantalla: sombras de nubes, rayos entre las copas y neblina sobre el agua (graficos.js).
    const campo = cu.mapa && nivel(this.gfx) >= 1 && !reducido() ? [ox + x0 * kv, oy, noche ? 0 : ll ? 0 : tarde ? 0.7 : 1, ll ? 0.75 : noche ? 0.8 : tarde ? 0.3 : 0.12] : null;
    return { c, k: kv, campo, haces, solh, aire: !!hr, sala, ventanas, solc, rincon, halo: 520 * kv, luces, noche: noche ? 1 : tarde ? 0.45 : 0, oscuro, lluvia: ll, viento: cl === "extra" ? 1.6 : cl === "tormenta" ? 0.9 : 0.35, flash: Math.min(1, this._flash || 0), afuera: !!cu.afuera, ambiente: noche ? [0.075, 0.03, 0.2] : ll ? [0.1, 0.12, 0.18] : [0.22, 0.1, 0.16] };
  }
  /** El fondo pixel de afuera (jardín y terraza): se dibuja sólo cuando cambia la hora, el clima o el perfil. */
  _pintarFondos() {
    if (!this.cuartosN || !this.mundo) return;
    const hora = this.esNoche() ? "noche" : this.mundo.classList.contains("tarde") ? "tarde" : "dia", clima = this.climaActual();
    const clave = `${hora}|${clima}|${this.gfx}`;
    if (clave === this._fondoClave) return;
    this._fondoClave = clave;
    for (const c of CUARTOS) {
      // (Fase 69) El sol (con sus rayos que destellan) y la luna con la fase de hoy, también en el patio grande.
      if (c.afuera) {
        const na = this.cuartosN.get(c.k), sol = na?.querySelector(".ca-astro.sol"), luna = na?.querySelector(".ca-astro.luna");
        try {
          if (sol) { const t = hora === "tarde"; sol.style.backgroundImage = texSol(t).url; sol.style.setProperty("--rayos-a", texRayos(t, 0).url); sol.style.setProperty("--rayos-b", texRayos(t, 1).url); }
          if (luna) luna.style.backgroundImage = texLuna().url;
        } catch (e) { /* nada */ }
      }
      if (c.mapa) { this.patio?.pintarHora(hora, clima); continue; }
      const n = c.afuera && this.cuartosN.get(c.k), cv = n?.querySelector(".ca-fondo-px");
      if (!cv) continue;
      const cielo = n.querySelector(".ca-cielo");
      try {
        const r = pintarFondo(cv, { ancho: c.w + 300, hora, clima, tipo: c.terraza ? "ciudad" : "barrio", semilla: c.terraza ? 7 : 3 });
        n.classList.add("px");
        if (cielo) cielo.style.background = r.arriba;   // arriba del dibujo, el mismo color del cielo
        const fr = n.querySelector(".ca-frente-px");
        if (fr) pintarFrente(fr, { tipo: c.terraza ? "terraza" : "jardin", ancho: c.w, hora });
      } catch (e) { n.classList.remove("px"); if (cielo) cielo.style.background = ""; }
    }
  }
  /** «Compilando las cositas»: prepara todo antes de jugar (dibujos, fondo, sonidos, luces y la casa) para que luego vaya fluido. */
  async _compilar() {
    const barra = el("i.ca-carga-barra"), txt = el("small", { text: "Preparando…" });
    const n = el("div.ca-carga", { role: "status", "aria-live": "polite" }, [el("div.ca-carga-caja", {}, [
      el("i.ca-carga-ico", { html: ICO.cuartos }), el("b", { text: "Compilando las cositas" }), el("div.ca-carga-pista", {}, [barra]), txt,
    ])]);
    this.raiz.append(n);
    this.cargaN = n;
    const pasos = [
      ["Dibujando los muebles", () => { for (const d of Object.values(CATALOGO)) { try { d.arte({}, colorDe(d, {})); } catch (e) { /* nada */ } } }],
      ["Pintando el cielo y la ciudad", () => this._pintarFondos()],
      ["Afinando los sonidos", () => this.son.precargar()],
      ["Prendiendo las luces", () => this.capa?.prender()],
      // (Fase 76) Tus objetos (assets/objetos-casita): ya listos antes de abrir, para que no aparezcan de a poquito.
      ["Trayendo tus objetos", async () => { const n = await Promise.race([Promise.all([cargarPropios(), cargarCodigo()]).then(([a, b]) => a + b), new Promise((ok) => setTimeout(() => ok(-1), 5000))]); if (n > 0 && this.casa) this._pintarCasa(this.casa); }],
      ["Abriendo la puerta", () => this._primera],
      // (Fase 75) Que todos los muebles ya tengan su imagen (con volumen) antes de enseñar la casa: así no aparecen de a
      // poquito ni cambian de dibujo. La segunda vez salen de la memoria del teléfono, al instante.
      ["Dando volumen a los muebles", async () => { await vistasListas; await Promise.all([...(this.objs?.values() || [])].map((r) => r._listo).filter(Boolean)); }],
      ["Prendiéndoles su luz", async () => { await Promise.race([pedirMateriales(), new Promise((ok) => setTimeout(ok, 2500))]); await this.luz2d?.listo(); await this.horno?.listo(); }],
    ];
    for (let i = 0; i < pasos.length; i++) {
      if (!this.vivo) return;
      txt.textContent = pasos[i][0] + "…";
      barra.style.transform = `scaleX(${((i + 0.4) / pasos.length).toFixed(2)})`;
      await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 0)));
      try { await Promise.race([pasos[i][1](), new Promise((ok) => setTimeout(ok, 4000))]); } catch (e) { /* sigue */ }
    }
    barra.style.transform = "scaleX(1)";
    n.classList.add("fuera");
    this._prepararCatalogo();
    setTimeout(() => { n.remove(); if (this.cargaN === n) this.cargaN = null; }, 380);
  }

  /** (Fase 75) En los ratos libres, deja listas (y guardadas) las imágenes de todo el catálogo: así el cajón de
   *  «Acomodar» ya no muestra tarjetas vacías que se van llenando. De una en una, sin estorbarle al juego. */
  _prepararCatalogo() {
    const ds = Object.values(CATALOGO).filter((d) => d.k !== "cosita");
    const uno = () => {
      if (!this.vivo || !ds.length) return;
      const d = ds.shift(), C = colorDe(d, {});
      if (vistaFrenteYa(d, {}, C)) { setTimeout(uno, 0); return; }
      vistaFrente(d, {}, C).catch(() => {}).finally(() => (window.requestIdleCallback ? requestIdleCallback(uno, { timeout: 600 }) : setTimeout(uno, 60)));
    };
    setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(uno, { timeout: 1500 }) : setTimeout(uno, 400)), 1200);
  }

  /* ═════════════ Cámara y medidas ═════════════ */
  _medir() {
    // (Mientras escribes, la casita no cambia de tamaño aunque el teclado achique la pantalla.)
    if (this._congelado || this._tecleando) { this._moverMundo(); return; }
    const vh = this.vistaN.clientHeight, vw = this.vistaN.clientWidth;
    if (!vh || !vw) return;
    // El alto manda, pero en un teléfono parado no se agranda tanto que no quepa casi nada de un cuarto.
    // (Abajo se deja lugar para los cuartitos (o, al acomodar, para el cajón): ahí se ve el piso, que sigue.)
    const abajo = this.editando ? Math.min(vh * 0.45, (this.cajonN?._altoChico || this.cajonN?.offsetHeight || 150) + 18) : 0;
    // (Fase 72) Arriba se deja libre lo que ocupa la barra (o la de Acomodar): el techo y los focos ya no quedan tapados.
    this._ubicarNec();
    const arriba = this.afuera?.pasa && this._med0 ? this._med0.arriba : this._arribaLibre();
    // (Fase 73) Jugando, el cuarto llena el alto (en un teléfono parado se deja ver un poquito menos de ancho).
    this.k = lim(Math.min((vh - abajo - arriba) / H, vw / (this.editando ? 400 : 350)), 0.42, 1.45);
    // (Fase 135) Con el teléfono acostado el cuarto entero salía chiquito: jugando se ve más de cerca y la cámara también sigue para
    // arriba y para abajo (como en el jardín). Al acomodar, cabe completo como siempre.
    const cv = cuarto(this.vistaCuarto || "sala"), acostado = !this.editando && vw > vh * 1.2 && vh < 560; if (acostado) this.k = lim(Math.max(this.k, Math.min(this.k * (cv.mapa ? 1.12 : 1.2), cv.mapa ? 1.45 : (vw * 0.86) / cv.w)), 0.42, 1.45);
    // (Fase 70) Pixel parejo: que cada cuadrito (4 del mundo) mida un número ENTERO de pixeles de la pantalla. Si no,
    // unos cuadritos salen de 2 y otros de 3 pixeles y las cosas se ven chuecas. Se ajusta poquito (a lo más 12 %),
    // primero para abajo (para que quepa).
    {
      const dpr = window.devicePixelRatio || 1, n = 4 * this.k * dpr, abajoN = Math.floor(n), arribaN = Math.round(n);
      const kA = abajoN / (4 * dpr), kR = arribaN / (4 * dpr);
      if (abajoN >= 2 && (this.k - kA) / this.k <= 0.12) this.k = Math.max(0.42, kA);
      // (En pantallas de poca densidad, como la compu, cada escalón es grande: se deja subir un poco más.)
      // (Fase 77: jugando, sin que se corte abajo más de un poquito: con el teléfono acostado se comía el frente del piso.)
      else if (arribaN >= 2 && Math.abs(kR - this.k) / this.k <= (n < 5 ? 0.1 : 0.06) && (acostado || (kR * H <= vh + 12 && (this.editando || kR * H - (vh - arriba) <= kR * H * 0.04)))) this.k = kR;
      // (Fase 72) Si ninguno queda cerca (en la compu, con la barra de arriba y el cajón), al escalón entero de abajo:
      // un poquito más chiquito, pero nítido y sin que nada lo tape.
      else if (abajoN >= 2 && kA >= 0.42) this.k = kA;
    }
    // (Fase 76) Si la pantalla sólo cambió poquito de alto (la barra del navegador que se esconde o aparece al deslizar),
    // la casita no cambia de tamaño: antes todo se agrandaba y achicaba de golpe y se veía como un parpadeo.
    {
      const m = this._med0, igual = m && m.vw === vw && m.ed === this.editando && Math.abs(m.abajo - abajo) < 2 && Math.abs(m.arriba - arriba) < 2;
      if (igual && Math.abs(m.vh - vh) < 72 && m.ac === acostado && m.cu === (acostado && cv.w) && (acostado || m.k * H <= vh - abajo - arriba + 72)) this.k = m.k;
      else this._med0 = { vw, vh, ed: this.editando, abajo, arriba, k: this.k, ac: acostado, cu: acostado && cv.w };
    }
    // (Fase 64) En el patio grande el mundo es más hondo: se desliza también para abajo (y se ve un poquito de cielo).
    const mapa = !!cuarto(this.vistaCuarto || "sala").mapa;
    // (Fase 72) Pegadita debajo de la barra: lo que sobre abajo es el subterráneo (antes sobraba arriba, junto al techo).
    this.offY = mapa ? MAPA.arriba * this.k : arriba; const hondo = mapa || acostado, cambioH = hondo !== this._hondo || (acostado && this._altoK !== this.k); this._hondo = hondo; this._altoK = this.k; this.raiz?.classList.toggle("hondo", hondo && !mapa);
    this._moverMundo();
    this.mundo.style.setProperty("--techo", (-this.offY / this.k).toFixed(1) + "px");
    // (Fase 63) El lienzo mide sólo el cuarto que se ve: no se puede deslizar a los otros (y quedan ocultos).
    this.lienzo.style.width = Math.round(cuarto(this.vistaCuarto || "sala").w * this.k) + "px";
    this.lienzo.style.height = (mapa ? Math.round((MAPA.alto + MAPA.arriba) * this.k) : acostado ? Math.round(H * this.k + arriba) : vh) + "px";
    if (cambioH && !mapa) this.vistaN.scrollTop = hondo && this.yo ? Math.max(0, this._pyDe(this.yo.y || FONDO + 60) - vh / 2) : 0;
    this._ubicarSel();
    this._profundidad();
    this._geo = null;
  }
  /** (Fase 86) El espacio de atrás y la tierra de abajo (siguen al cuarto, también mientras lo acercas o alejas). */
  _pintarEspacio() {
    const E = this.espacio;
    if (!E || !this.vivo || document.hidden || this.afuera?.ab || this.raiz?.classList.contains("vista3d-quieta") || !this.escena?.isConnected) return;
    const R = this.escena.getBoundingClientRect(), L = this.lienzo.getBoundingClientRect();
    if (!R.width || !R.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1) * (nivel(this.gfx) < 1 ? 0.75 : 1);
    E.medir(R.width, R.height, dpr, nivel(this.gfx) < 1);
    const c = this.vistaCuarto || "sala", cu = cuarto(c);
    let tierra = null;
    if (!cu.mapa && L.width > 0) {
      const tt = texTierra3d(c + ":2d", cu.w);
      tierra = { x: L.left - R.left, y: L.bottom - R.top, w: L.width, s: L.width / cu.w, cv: tt.cv };
    }
    E.pintar(performance.now(), 0, 0, tierra);
  }
  /** (Fase 76) Dónde están la vista, el lienzo y la capa de luces (se mide al cambiar de tamaño, no en cada cuadro). */
  /** (Fase 132) El pedazo del cuarto que se alcanza a ver, en px de la vista (al alejar con dos dedos, es más). */
  _visto() {
    const v = this.vistaN, z = this._pelZ, x = v.scrollLeft, y = v.scrollTop;
    return z ? { L: x + z.x, T: y + z.y, R: x + z.x + z.W, B: y + z.y + z.H } : { L: x, T: y, R: x + v.clientWidth, B: y + v.clientHeight };
  }
  _medirGeo() {
    const c = this.capa?.n;
    if (!c || !this.vistaN) return null;
    return { V: this.vistaN.getBoundingClientRect(), G: c.getBoundingClientRect(), L: this.lienzo.offsetLeft };
  }
  /** (Fase 72) Cuánto mide lo de arriba (la barra con las necesidades, o la de Acomodar): ahí no se pone la casita. */
  _arribaLibre() {
    const V = this.vistaN.getBoundingClientRect(), b = this.editando ? this.edicionN?.querySelector(".ca-ed-arriba") : this.necesidades?.n;
    if (!b || !V.height) return 0;
    // (Si viene entrando deslizada, se cuenta ya puesta en su lugar.)
    let ty = 0; try { const m = getComputedStyle(b).transform; if (m && m !== "none") ty = new DOMMatrixReadOnly(m).m42; } catch (e) { /* nada */ }
    let fondo = b.getBoundingClientRect().bottom - ty;
    // (Fase 77) Con las necesidades en la fila de la barra (teléfono acostado), lo que manda es lo más bajo de la barra.
    if (!this.editando) for (const s of [".ca-hud-izq", ".ca-hud-der"]) { const h = this.raiz.querySelector(s); if (h) fondo = Math.max(fondo, h.getBoundingClientRect().bottom); }
    return Math.max(0, Math.min(V.height * 0.3, fondo - V.top + 6));
  }
  /** (Fase 77, 135) Donde haya ancho (teléfono acostado, tableta, compu), los indicadores van en la misma fila que la barra, entre el
   *  nombre del cuarto y los botones; si no, en su renglón, a la izquierda. */
  _ubicarNec() {
    const n = this.necesidades?.n, h = this.hudN, R = this.raiz.getBoundingClientRect(); if (!n || !h || !R.height) return;
    const fila = R.width >= 640; this.raiz.classList.toggle("nec-fila", fila); if (fila === (n.parentNode === h)) return; if (fila) h.insertBefore(n, h.querySelector(".ca-hud-der")); else h.after(n);
  }
  /** `_subir`: cuánto se sube la casita para que tu monito y su burbujita se vean arriba del teclado. */
  _moverMundo() { this.mundo.style.transform = `translate(${(-inicioDe(this.vistaCuarto || "sala") * this.k).toFixed(1)}px, ${(this.offY - (this._subir || 0)).toFixed(1)}px) scale(${this.k.toFixed(4)})`; }
  /** Después de pantalla completa, girar el teléfono o volver de otra app: medir de nuevo y repintar las capas
   *  (algunos teléfonos se quedaban con la pantalla negra). */
  _reparar() {
    if (!this.vivo) return;
    clearTimeout(this._tRep);
    const una = () => {
      if (!this.vivo || !this.mundo.isConnected) return;
      this.mensajes._sinDesplazar();
      this.mundo.style.display = "none"; void this.mundo.offsetHeight; this.mundo.style.display = "";
      this._medir(); this._seguir(this.yo.gx);
    };
    requestAnimationFrame(() => requestAnimationFrame(una));
    this._tRep = setTimeout(una, 450);
  }
  /** Un punto del mundo en la pantalla. */
  /** (Fase 61) Dónde se ve un punto del mundo: adentro, con la perspectiva de la cajita (prof = qué tan hondo está en el piso). */
  /** De lo que se ve (X) al mundo, a la hondura `y`. */
  desdeVista(X, y) { return desproyectar(X, y); }
  _vista(gx, y, prof = y) { const P = proyectar(gx, prof); return { x: P.x, y: prof - (prof - y) * P.s, s: P.s }; }
  /** (Fase 61) Qué tan hondo está un punto que no está en el piso: si cae sobre un monito o un mueble, a la hondura de su base. */
  _profDe(gx, y) {
    let mejor = null;
    const ver = (base, cerca) => { if (cerca && y <= base + 4 && (mejor == null || base < mejor)) mejor = base; };
    for (const m of [this.yo, this.suyo]) { const b = m?.prof ?? m?.y; if (m) ver(b, Math.abs(m.gx - gx) < 50 && y >= b - 190); }
    for (const r of this.objs?.values() || []) if (r.d.capa !== "pared" && r.d.capa !== "alfombra") ver(r.o.y, Math.abs(r.gx - gx) <= r.d.w / 2 && y >= r.o.y - r.d.h - 10);
    return lim(mejor ?? y, PISO, H);
  }
  enPantalla(gx, y, prof = this._profDe(gx, y)) { const r = this.mundo.getBoundingClientRect(), v = this._vista(gx, y, prof); return { x: r.left + v.x * this.k, y: r.top + v.y * this.k }; }
  /** Del dedo al mundo: X es lo que se ve; x es dónde queda en el piso (sin la perspectiva), según lo hondo de y. */
  _xy(e) { const r = this.mundo.getBoundingClientRect(), X = (e.clientX - r.left) / this.k, y = (e.clientY - r.top) / this.k; return { X, x: desproyectar(X, lim(y, PISO, H)), y }; }
  /** (Fase 123) El nombre del cuarto cabe completo: se mide y se achica la letra (de 21 a 13) sólo lo necesario. */
  _ajustaNombre() {
    const n = this.nombreN; if (!n?.isConnected) return;
    /* (Fase 135) Medir obliga a acomodar toda la pantalla (unos 30 ms de tirón al cambiar de lugar): se calcula de una vez el tamaño y se recuerda. */
    const ll = n.textContent + "|" + n.parentElement.clientWidth + "|" + innerWidth + "x" + innerHeight, ya = (this._nomT ||= new Map()).get(ll); if (ya) { n.classList.toggle("dos", ya.dos); n.style.setProperty("--hud-letra", ya.t + "px"); return; }
    n.classList.remove("dos"); n.style.setProperty("--hud-letra", "21px"); const cab = n.clientWidth, anc = n.scrollWidth; let t = anc <= cab ? 21 : Math.min(20, Math.floor((21 * cab) / anc) + 1); for (; t >= 13; t--) { n.style.setProperty("--hud-letra", t + "px"); if (n.scrollWidth <= n.clientWidth) break; }
    if (t < 13) { n.classList.add("dos"); for (t = 14; t >= 11; t--) { n.style.setProperty("--hud-letra", t + "px"); if (n.scrollWidth <= n.clientWidth && n.getBoundingClientRect().height <= t * 2.3) break; } }
    if (document.fonts?.status !== "loading") { if (this._nomT.size > 60) this._nomT.clear(); this._nomT.set(ll, { t, dos: n.classList.contains("dos") }); }   // (Fase 132: los nombres largos, en dos renglones)
  }
  irCuarto(k, suave = true) {
    // (Fase 63: cada cuarto se ve solito; esto muestra uno, centrado. Tu monito se mueve de cuarto por las puertas.)
    this._camPausa = performance.now() + 3500; cancelAnimationFrame(this._rqCam); this._rqCam = 0;
    this._mostrarCuarto(cuarto(k).k);
  }
  /** (Fase 60) Cámara suave: mientras tu monito camina, la vista lo va siguiendo despacito (sin brincos);
   *  si tú mueves la vista con el dedo, la cámara te deja. */
  _seguir(gx) {
    if (this.afuera?.pasa) return;   // (Fase 132)
    // (Fase 64) Si moviste la cámara con el dedo, ya no lo sigue (hasta que tocas «Ver a mi monito»).
    if (this._camLibre) { this._verEnfocar(); return; }
    const v = this.vistaN, mapa = !!this._hondo, k = this.k;
    const px = (gx - inicioDe(this.vistaCuarto)) * k, py = mapa ? this._pyDe(this.yo.y || 0) : 0;
    const mx = Math.min(90, v.clientWidth * 0.2), my = Math.min(130, v.clientHeight * 0.22);
    const fuera = () => px < v.scrollLeft + mx || px > v.scrollLeft + v.clientWidth - mx || (mapa && (py < v.scrollTop + my || py > v.scrollTop + v.clientHeight - my));
    if (reducido()) { if (fuera()) { v.scrollLeft = px - v.clientWidth / 2; if (mapa) v.scrollTop = py - v.clientHeight / 2; } return; }
    // Quieto (abrir la burbujita, sentarse…): sólo se asegura de que se vea, con un deslizamiento suave.
    if (!this.yo.n.classList.contains("camina") && !this.yo._enRuta) { if (fuera()) v.scrollTo({ left: px - v.clientWidth / 2, top: mapa ? py - v.clientHeight / 2 : 0, behavior: "smooth" }); return; }
    if (this._rqCam) return;
    // (Fase 72) Cámara suave de verdad: sigue una posición con decimales (no salta de pixel en pixel), sin zona muerta
    // que la haga arrancar y frenar a tirones, con un acercamiento exponencial que no depende de los cuadros por segundo
    // y que, al llegar, se asienta despacito en lugar de pararse en seco.
    // (Fase 123) Un resorte críticamente amortiguado (con su velocidad: no arranca ni frena en seco y no se pasa) y una
    // mirada adelante: mientras caminas, la cámara deja un poco más de lugar hacia donde vas (y lo hace suavecito).
    let cx = v.scrollLeft, cy = v.scrollTop, vx = 0, vy = 0, ade = 0, t0 = performance.now(), quieto = 0;
    const paso = (ahora) => {
      this._rqCam = 0;
      if (!this.vivo || this._dedoAbajo || this._congelado || this._camLibre || this._pellizcando || performance.now() < (this._camPausa || 0)) return;
      const anda = this.yo.n.classList.contains("camina") || this.yo._enRuta;
      const R = this.yo.n.getBoundingClientRect(), V = v.getBoundingClientRect();
      // (Si alguien más movió la vista —el dedo, otro cuarto—, se parte de donde está.)
      if (Math.abs(v.scrollLeft - Math.round(cx)) > 2) cx = v.scrollLeft;
      if (Math.abs(v.scrollTop - Math.round(cy)) > 2) cy = v.scrollTop;
      const dt = Math.min(0.05, Math.max(0.001, (ahora - t0) / 1000)); t0 = ahora;
      const P = this.yo._paso, dir = anda && P ? Math.sign(P.gx1 - P.gx0) : 0;
      ade += (dir * Math.min(70, v.clientWidth * 0.14) - ade) * (1 - Math.exp(-dt * 2.2));
      const metaX = lim(v.scrollLeft + (R.left + R.width / 2 - V.left - v.clientWidth / 2) + ade, 0, Math.max(0, v.scrollWidth - v.clientWidth));
      const metaY = lim(v.scrollTop + (R.top + R.height * 0.5 - V.top - v.clientHeight / 2), 0, Math.max(0, v.scrollHeight - v.clientHeight));
      const w = anda ? 5.6 : 4, kk = w * w, cc = 2 * w;
      vx += (kk * (metaX - cx) - cc * vx) * dt; cx += vx * dt;
      if (mapa) { vy += (kk * (metaY - cy) - cc * vy) * dt; cy += vy * dt; }
      cx = lim(cx, 0, Math.max(0, v.scrollWidth - v.clientWidth)); if (mapa) cy = lim(cy, 0, Math.max(0, v.scrollHeight - v.clientHeight));
      pausarVistas(500);
      v.scrollLeft = cx; if (mapa) v.scrollTop = cy;
      quieto = !anda && Math.abs(metaX - cx) < 0.8 && Math.abs(vx) < 4 && (!mapa || (Math.abs(metaY - cy) < 0.8 && Math.abs(vy) < 4)) ? quieto + 1 : 0;
      if (quieto < 3) this._rqCam = requestAnimationFrame(paso);
    };
    this._rqCam = requestAnimationFrame(paso);
  }
  /** (Fase 72) PELLIZCAR para acercar o alejar (dos dedos; en la compu, la rueda con Ctrl o el pellizco del touchpad):
   *  la casita se agranda o se achica desde donde están tus dedos y, al soltar, regresa sola a como estaba, suavecito. */
  _pellizco() {
    const v = this.vistaN, L = this.lienzo;
    let p0 = null, tw = 0, C = [0, 0], Z = null;
    // (Fase 132) Al alejar se ve más de lo que cabe: aquí se sabe desde antes qué pedazo se va a alcanzar a ver (sin
    // pasarse de la orilla del mapa), para que el pasto, el agua y la luz lo cubran completo. Antes quedaba una franja clara.
    const zona = (x, y) => {
      const w = v.clientWidth, h = v.clientHeight, W = w / 0.62, H = h / 0.62, en = (p, t, T, s, todo) => todo >= T ? lim(p - p / 0.62, -s, todo - s - T) : -s + (todo - T) / 2;
      return { x: en(x, w, W, v.scrollLeft, v.scrollWidth), y: en(y, h, H, v.scrollTop, v.scrollHeight), W, H, w, h };
    };
    const dentro = (tx, ty, s) => [lim(tx, Z.w - C[0] - s * (Z.x + Z.W - C[0]), s * (C[0] - Z.x) - C[0]), lim(ty, Z.h - C[1] - s * (Z.y + Z.H - C[1]), s * (C[1] - Z.y) - C[1])];
    const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const centro = (t) => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
    // (Fase 76) La capa de luces se agranda y se achica igualito que la casita mientras pellizcas (sin volver a
    // calcularla en cada cuadro, que daba tirones), y regresa junto con ella.
    const luz = () => this.capa?.n;
    const empezar = (c) => {
      this._cancelarGesto?.();
      // (Fase 79) La capa propia del lienzo sólo mientras pellizcas: si se queda siempre, el teléfono guarda todo lo
      // dibujado al tamaño más grande al que llegó (al acercar) y al alejar o al entrar a Acomodar se acaba la memoria.
      L.classList.add("pellizco"); clearTimeout(this._tPel); for (const n of [L, luz()]) if (n) { n.style.transition = "none"; n.style.transform = ""; }
      const R = L.getBoundingClientRect();
      L.style.transformOrigin = `${(c[0] - R.left).toFixed(0)}px ${(c[1] - R.top).toFixed(0)}px`;
      L.style.transition = "none"; this._pellizcando = true; cancelAnimationFrame(this._rqCam); this._rqCam = 0;
      const V = v.getBoundingClientRect(); C = [c[0] - V.left, c[1] - V.top]; Z = zona(C[0], C[1]);
      const g = luz(); if (g && !this.afuera?.ab) { const P = g.parentNode.getBoundingClientRect(); g.style.left = (V.left - P.left + Z.x - (P.width * 1.64 - Z.W) / 2).toFixed(1) + "px"; g.style.top = (V.top - P.top + Z.y - (P.height * 1.64 - Z.H) / 2).toFixed(1) + "px"; this._geo = null; this._pellizcando = false; this.capa.una?.(); this._pellizcando = true; }
      if (g) { const G = g.getBoundingClientRect(); g.style.transformOrigin = `${(c[0] - G.left).toFixed(0)}px ${(c[1] - G.top).toFixed(0)}px`; g.style.transition = "none"; }
    };
    const mover = (tx, ty, s) => { [tx, ty] = dentro(tx, ty, s); if (s < 0.985) this._pelZ = Z; const t = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(3)})`; L.style.transform = t; const g = luz(); if (g) g.style.transform = t; pausarVistas(1500); };
    const soltar = () => {
      const g = luz();
      for (const n of [L, g]) if (n) { n.style.transition = "transform .48s cubic-bezier(.22, .9, .3, 1.12)"; n.style.transform = ""; }
      clearTimeout(this._tPel); this._tPel = setTimeout(() => { this._pellizcando = false; L.classList.remove("pellizco"); this._pelZ = null; for (const n of [L, luz()]) if (n) { n.style.transition = ""; n.style.transformOrigin = ""; } const q = luz(); if (q) { q.style.left = q.style.top = ""; this._geo = null; this.capa.una?.(); } }, 500);
    };
    v.addEventListener("touchstart", (e) => { if (e.touches.length === 2 && !this.arrastrandoId && !this.yo.n.classList.contains("cargado")) { p0 = { d: dist(e.touches) || 1, c: centro(e.touches) }; empezar(p0.c); } }, { passive: true });
    v.addEventListener("touchmove", (e) => {
      if (!p0 || e.touches.length !== 2) return;
      e.preventDefault();
      const s = lim(dist(e.touches) / p0.d, 0.62, 2.4), c = centro(e.touches);
      mover(c[0] - p0.c[0], c[1] - p0.c[1], s);
    }, { passive: false });
    const fin = (e) => { if (!p0 || e.touches.length >= 2) return; p0 = null; soltar(); };
    v.addEventListener("touchend", fin); v.addEventListener("touchcancel", fin);
    // En la compu: Ctrl + rueda (o el pellizco del touchpad) acerca o aleja; al dejar de moverla, regresa sola.
    let s = 1;
    v.addEventListener("wheel", (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      if (!this._pellizcando) { empezar([e.clientX, e.clientY]); s = 1; }
      s = lim(s * Math.exp(-e.deltaY * 0.004), 0.62, 2.4);
      mover(0, 0, s);
      clearTimeout(tw); tw = setTimeout(soltar, 420);
    }, { passive: false });
  }
  /** (Fase 72) Al mandar un mensaje: la cámara se acerca suavecito a tu monito (con su burbujita) y regresa sola. */
  zoomMensaje() {
    if (this.afuera?.ab || reducido() || this._pellizcando || !this.vivo) return;
    const L = this.lienzo, C = this.yo.caja?.getBoundingClientRect(), R = L.getBoundingClientRect();
    if (!C || !C.width) return;
    const px = C.left + C.width / 2, py = C.top + C.height * 0.3;
    L.style.transformOrigin = `${(px - R.left).toFixed(0)}px ${(py - R.top).toFixed(0)}px`;
    // (Fase 76) La capa de luces hace el mismo zoom (si no, de noche la luz se despegaba).
    const g = this.capa?.n, G = g?.getBoundingClientRect();
    if (g) g.style.transformOrigin = `${(px - G.left).toFixed(0)}px ${(py - G.top).toFixed(0)}px`;
    const pasos = [{ transform: "scale(1)" }, { transform: "scale(1.22)", offset: 0.28 }, { transform: "scale(1.22)", offset: 0.72 }, { transform: "scale(1)" }], como = { duration: 2600, easing: "cubic-bezier(.45, 0, .25, 1)" };
    try {
      g?.animate(pasos, como);
      L.animate(pasos, como).onfinish = () => { if (!this._pellizcando) { L.style.transformOrigin = ""; if (g) g.style.transformOrigin = ""; } };
    } catch (e) { /* nada */ }
  }
  /** (Fase 135) A qué altura del lienzo (en px) queda la cintura de quien está parado en lo hondo `y`. */
  _pyDe(y) { return (y - 70) * this.k + this.offY; }
  /** (Fase 64) El botoncito para volver a ver a tu monito: sale si moviste la cámara o si tu monito no se ve. */
  _verEnfocar() {
    const b = this._enfocarB; if (this.afuera?._bar) return;   // (Fase 132: afuera lo lleva la cámara del mundo)
    if (!b) return;
    const ver = !this.editando && (this._camLibre || !this._visible(this.yo, 0.02));
    b.classList.toggle("ver", ver);
  }
  /** Volver a ver a tu monito (y que la cámara lo siga otra vez). */
  enfocar() {
    if (this.afuera?.ab) return this.afuera.enfoca();   // (Fase 132)
    this._camLibre = false;
    const m = this.yo, c = enCuarto(m.gx).c;
    if (c !== this.vistaCuarto) { this._mostrarCuarto(c, m.gx, m.y); this._verEnfocar(); return; }
    const v = this.vistaN, k = this.k;
    v.scrollTo({ left: (m.gx - inicioDe(c)) * k - v.clientWidth / 2, top: this._hondo ? this._pyDe(m.y) - v.clientHeight / 2 : 0, behavior: reducido() ? "auto" : "smooth" });
    this._enfocarB?.classList.remove("ver");
    this.sonar("whoosh", { volumen: 0.4 });
    if (m.n.classList.contains("camina") || m._enRuta) setTimeout(() => this.vivo && this._seguir(m.gx), 400);
  }
  /** (Fase 60) La flechita en el piso: dónde vas a llegar y hacia dónde. */
  _flecha(gx, y) {
    if (!this._flechaN) { this._flechaN = el("i.ca-flecha", { "aria-hidden": "true", html: '<svg viewBox="0 0 9 7" shape-rendering="crispEdges"><path d="M0 2h4V0h1v1h1v1h1v1h1v1H7v1H6v1H5v1H4V5H0z" fill="#fff"/><path d="M1 3h4V2h1v1h1v1H6v1H5V4H1z" fill="#ff6fa5"/></svg>' }); this.mundo.append(this._flechaN); }
    const f = this._flechaN, m = this.yo, a = Math.atan2((y - m.y) * 0.6, gx - m.gx) * 180 / Math.PI;
    const v = this._vista(gx, y);
    f.style.left = v.x.toFixed(1) + "px"; f.style.top = y + "px"; f.style.scale = v.s.toFixed(3); f.style.setProperty("--a", a.toFixed(0) + "deg");
    f.classList.remove("ver"); void f.offsetWidth; f.classList.add("ver");
  }
  /** (Fase 60) La sombra del monito: sale del lado contrario a la luz más cercana (lámpara prendida, o el sol afuera)
   *  y se alarga mientras más de lado le pegue. */
  _sombra(m) {
    if (!m?.n || !this.cuartosN) return;
    const { c } = enCuarto(m.gx), cu = cuarto(c), mx = proyectar(m.gx, m.prof ?? m.y).x;
    let lx = null, fuerza = 0.6;
    for (const r of this.objs.values()) {
      if (!r.glow || r.o.c !== c || !r.glow.classList.contains("on")) continue;
      const x = parseFloat(r.glow.style.left) + r.d.brilla.r;
      if (lx == null || Math.abs(x - mx) < Math.abs(lx - mx)) { lx = x; fuerza = 1; }
    }
    // (Con la luz del cuarto prendida y sin lámparas, el foco del techo.)
    if (lx == null && !cu.afuera && cu.foco && this.cfgCuarto(c).luz !== false && this.esNoche()) { lx = inicioDe(c) + cu.foco; fuerza = 0.8; }
    if (lx == null && cu.afuera && !this.esNoche()) lx = inicioDe(c) + cu.w * 0.86;   // el sol
    let sx = 0, ss = 1, so = 0.85;
    if (lx != null) {
      const dx = mx - lx, largo = lim(Math.abs(dx) / 240, 0.15, 1.4);
      sx = Math.sign(dx || 1) * largo * 13 * (m.mira < 0 ? -1 : 1); ss = 1 + largo * 0.9; so = lim(1.05 - Math.abs(dx) / 900, 0.5, 1) * fuerza + (1 - fuerza) * 0.7;
    }
    m.n.style.setProperty("--sx", sx.toFixed(1) + "px"); m.n.style.setProperty("--ss", ss.toFixed(2)); m.n.style.setProperty("--so", so.toFixed(2));
  }
  /** (Fase 60) Tu monito voltea la cabecita hacia tu dedo (y al soltarlo vuelve a verte de frente). */
  _mirarDedo(x, y) {
    const m = this.yo, cab = m?.n.querySelector(".ca-cabeza");
    if (!cab) return;
    if (x == null) { m.n.classList.remove("siguiendo"); for (const k of ["--hx", "--hr", "--ox", "--oy"]) m.n.style.removeProperty(k); return; }
    const R = cab.getBoundingClientRect(), vx0 = lim((x - (R.left + R.width / 2)) / 150, -1, 1) * (m.mira < 0 ? -1 : 1), vy = lim((y - (R.top + R.height / 2)) / 220, -1, 1);
    m.n.classList.add("siguiendo");
    m.n.style.setProperty("--hx", Math.round(vx0 * 1.2) * 4 + "px");
    m.n.style.setProperty("--hr", (vx0 * 7).toFixed(1) + "deg");
    m.n.style.setProperty("--ox", Math.round(vx0 * 1.3) * 4 + "px");
    m.n.style.setProperty("--oy", Math.round(vy * 1.2) * 4 + "px");
  }
  /** (Fase 59) 2.5D: la ciudad y el cielo se mueven más despacio que la casa (están lejos) y la base de las
   *  paredes entre cuartos se ve en perspectiva según dónde esté la cámara. */
  _profundidad() {
    // (Fase 64) El fondo ya no se recorre con el dedo (eso daba tironcitos): se queda fijo y estable.
    if (this.vivo) return;
    const v = this.vistaN, k = this.k || 1;
    if (!v || !this.cuartosN) return;
    const centro = (v.scrollLeft + v.clientWidth / 2) / k + inicioDe(this.vistaCuarto), vista = v.clientWidth / k;
    for (const c of CUARTOS) {
      if (!c.afuera) continue;
      const n = this.cuartosN.get(c.k), dx = centro - (inicioDe(c.k) + c.w / 2);
      if (Math.abs(dx) > c.w / 2 + vista) continue;
      n.style.setProperty("--px-ciudad", lim(dx * 0.2, -150, 150).toFixed(1) + "px");
      n.style.setProperty("--px-cielo", lim(dx * 0.35, -260, 260).toFixed(1) + "px");
    }
  }
  /** (Fase 63) El monito camina a una puerta (rodeando lo que haya) y la cruza; luego `luego` en el otro cuarto. */
  _caminarAPuerta(m, p, luego = null, viaje = null) {
    const pi = this.puertasN.pie(p);
    this._caminar(m, pi.gx, pi.y, () => this.puertasN.cruzar(m, p, luego), false, false, viaje, true);
  }
  /** (Fase 63) La transición de cuarto: un iris que se cierra sobre la puerta y se abre en la del otro lado. */
  _iris(cerrar, pt) {
    if (!this.irisN) { this.irisN = el("i.ca-iris", { "aria-hidden": "true", hidden: "" }); this.escena.append(this.irisN); }
    const n = this.irisN, R = this.escena.getBoundingClientRect(), x = (pt?.x ?? R.left + R.width / 2) - R.left, y = (pt?.y ?? R.top + R.height / 2) - R.top;
    const max = Math.hypot(Math.max(x, R.width - x), Math.max(y, R.height - y)) + 24, ms = reducido() ? 1 : cerrar ? 320 : 420, t0 = performance.now();
    n.hidden = false;
    const pinta = (f) => { const e = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2, r = (cerrar ? 1 - e : e) * max; n.style.background = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, transparent ${r.toFixed(1)}px, rgba(38, 25, 48, .97) ${(r + 2).toFixed(1)}px)`; };
    return new Promise((ok) => {
      let listo = false;
      const fin = () => { if (listo) return; listo = true; pinta(1); if (!cerrar) n.hidden = true; ok(); };
      const paso = (t) => { if (listo) return; const f = Math.min(1, (t - t0) / ms); pinta(f); if (f < 1) requestAnimationFrame(paso); else fin(); };
      requestAnimationFrame(paso); setTimeout(fin, ms + 220);   // (si la pestaña se esconde, igual termina)
    });
  }
  /** (Fase 63) Qué cuarto se ve: uno a la vez (los demás quedan fuera del lienzo, ocultos, y no se pueden deslizar). */
  _mostrarCuarto(k, gx = null, gy = null) {
    if (!this.cuartosN || !CUARTOS.some((c) => c.k === k)) return;
    const cambio = k !== this.vistaCuarto;
    this.vistaCuarto = k;
    this.raiz.dataset.cuarto = k;
    this._medir();
    const v = this.vistaN, cu = cuarto(k), x = (gx ?? inicioDe(k) + cu.w / 2) - inicioDe(k);
    v.scrollLeft = Math.max(0, x * this.k - v.clientWidth / 2);
    // (Fase 64) En el patio, también a la altura de tu monito (o de la puerta).
    if (cu.mapa) this.patio?.pintarTerreno();
    if (cu.mapa) { const y = gy ?? (enCuarto(this.yo.gx).c === k ? this.yo.y : MAPA.fondo + 160); v.scrollTop = Math.max(0, (y + MAPA.arriba - 70) * this.k - v.clientHeight / 2); }
    else v.scrollTop = this._hondo ? Math.max(0, this._pyDe(gy ?? (enCuarto(this.yo.gx).c === k ? this.yo.y : FONDO + 60)) - v.clientHeight / 2) : 0;
    this.girar3dB?.classList.toggle("ver", !cu.afuera);   // (Fase 80: el 3D sólo adentro)
    if (cambio) { this._camLibre = false; this._pintado = false; this.puertasN.pintar(); this.suciedad?.pintar(); try { this.luces?.pintar(); } catch (e) { /* nada */ } }
    if (cu.afuera) this.viento?.prender();   // (Fase 77: afuera se prende; adentro se apaga solo)
    if (cu.afuera && this.raiz.classList.contains("lluvia-cv")) this.lluviaF?.prender();   // (Fase 79: igual la lluvia)
    this._alDeslizar();
  }
  /** Lo que dice el HUD de tu amorcito (Fase 63: en qué cuarto anda, si no está contigo). */
  _estado() {
    if (!this.estadoN) return;
    if (this.solo) { this.estadoN.textContent = "Tu casita"; return; }
    const c = enCuarto(this.suyo?.gx || 0).c;
    if (this._parejaAqui && this.suyo?.fuera) { this.estadoN.textContent = `${this.pareja} anda afuera, caminando`; return; }
    this.estadoN.textContent = !this._parejaAqui ? `${this.pareja} no está ahorita` : c === this.vistaCuarto ? `${this.pareja} está aquí` : `${this.pareja} está en ${this.nombreCuarto(c)}`;
  }
  /** Ver un punto del mundo (cambia al cuarto donde está). */
  verX(gx, gy = null) { this._mostrarCuarto(enCuarto(gx).c, gx, gy); }
  _alDeslizar() {
    if (this.afuera?.pasa) return;   // (Fase 132: desde afuera, la vista del jardín la lleva la cámara del mundo)
    this._profundidad();
    this._verEnfocar();
    const c = this.vistaCuarto;
    this._ubicarSel();
    if (c === this.cuartoActual && this._pintado) return;
    this._pintado = true;
    this.cuartoActual = c;
    this.nombreN.textContent = this.nombreCuarto(c); this._ajustaNombre(); this._estado();
    this.edCuartoN.textContent = this.nombreCuarto(c);
    for (const b of this.cuartosB.children) { const on = b.dataset.k === c; b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on)); }
    this._musicas();
    this._lejos();
  }
  /** Lo que queda a más de un cuarto de distancia no se dibuja ni se anima (menos trabajo, menos calor). */
  _lejos() {
    if (!this.vistaN || !this.k) return;
    // (Lo que se ve, más casi un cuarto de cada lado: así nunca se nota al deslizar.)
    // (Fase 63: sólo el cuarto que se ve.)
    const cerca = new Set([this.vistaCuarto]);
    // (Fase 79) Los cuartos que no se ven ya no se pintan (antes sólo se pausaban: seguían ocupando memoria de video).
    for (const c of CUARTOS) { const n = this.cuartosN.get(c.k), lejos = !cerca.has(c.k); for (const x of [n, n?._muro, n?._techo, n?._amb, n?._osc]) x?.classList.toggle("lejos", lejos); }
    this.patio?.lejos(!cerca.has("jardin"));
    for (const { n } of this.recolectar?.nodos.values() || []) n.classList.toggle("lejos", !cerca.has("jardin"));
    this._pintarCanasta?.();
    for (const r of this.objs.values()) { const lejos = !cerca.has(r.o.c) && r.o.id !== this.arrastrandoId; r.n.classList.toggle("lejos", lejos); r.fr?.classList.toggle("lejos", lejos); if (r.glow) r.glow.classList.toggle("lejos", lejos); }
  }

  /* ═════════════ La casa: cuartos y objetos ═════════════ */
  cfgCuarto(k) { const c = cuarto(k); return { pared: c.pared, patron: c.patron, piso: c.piso, luz: true, ...(this.casa?.cuartos?.[k] || {}) }; }
  ponerCuarto(k, v) {
    const antes = this.cfgCuarto(k);
    // ((Fase 117) Lo que no tenía (el estilo de una pared, por ejemplo) se deshace con "": vuelve a usar el de todo el cuarto.)
    this.pila.push([{ o: "cuarto", k, v: Object.fromEntries(Object.keys(v).map((x) => [x, antes[x] ?? ""])) }]);
    this.sync.op({ o: "cuarto", k, v });
    this._pintarCasa(this.sync.casa());
  }
  cuartoLuz(k) { const on = this.cfgCuarto(k).luz === false; this.sync.op({ o: "cuarto", k, v: { luz: on } }); this._pintarCasa(this.sync.casa()); }

  _pintarCasa(casa) {
    if (!casa) return;
    this.casa = casa;
    for (const c of CUARTOS) {
      const n = this.cuartosN.get(c.k), cfg = this.cfgCuarto(c.k), A = paredDe(cfg, "atras");
      n.style.setProperty("--pared", A.pared);
      n._muro?.style.setProperty("--pared", paredDe(cfg, "frente").pared);
      n.dataset.patron = A.patron; n.dataset.piso = cfg.piso;
      this._texturas(c.k, cfg);
      // (Fase 119) La fachada del patio con su acabado de afuera (también cuando lo cambia tu amorcito).
      if (c.mapa) { const xk = (cfg.xc || "") + "|" + (cfg.xt || ""); if (this._fachK !== xk) { const antes = this._fachK; this._fachK = xk; if (antes != null) this.patio?.repintarFachada?.(); } }
      // (Fase 62: afuera manda el sol: apagar el interruptor de afuera sólo apaga los faroles, nunca oscurece de día.)
      const oscuro = !c.afuera && cfg.luz === false;
      this.oscuroN.get(c.k).classList.toggle("apagado", oscuro);
      n.classList.toggle("apagado", oscuro);
    }
    const vistos = new Set();
    // (Fase 122) Lo que ya no existe en la casita (la casa de campaña) se quita también de la casa guardada, una vez.
    for (const o of casa.objetos || []) if (QUITADOS.has(o.t) && !this._quitados?.has(o.id)) { (this._quitados ||= new Set()).add(o.id); try { this.sync.op({ o: "quita", id: o.id }); } catch (e) { /* nada */ } }
    for (const o of casa.objetos || []) {
      const d = CATALOGO[o.t];
      if (!d || !CUARTOS.some((c) => c.k === o.c)) continue;
      // (Fase 127) Una ventana que se había enchuecado, caído o dañado con los golpes de antes: queda como nueva.
      const sana = sanar(o, d);
      if (sana) { Object.assign(o, sana); if (!this._sanas?.has(o.id)) { (this._sanas ||= new Set()).add(o.id); try { this.sync.op({ o: "pon", obj: sana }); } catch (e) { /* nada */ } } }
      vistos.add(o.id);
      let r = this.objs.get(o.id);
      const nuevo = !r || r.d !== d;
      // (Fase 104) Si su definición cambió (la ventana de siempre ahora es la ventana de código), se hace de nuevo.
      if (r && r.d !== d) { this.objs.delete(o.id); if (this.sel === r) this._seleccionar(null); this._quitarNodo(r); r = null; }
      if (!r) { r = this._crearObj(o, d); this.objs.set(o.id, r); }
      else if ((r.o.e?.col | 0) !== (o.e?.col | 0) || giroDe(r.o) !== giroDe(o) || (r.o.e?.dano | 0) !== (o.e?.dano | 0) || r.d.redibuja?.some((k) => r.o.e?.[k] !== o.e?.[k])) this._dibujarObj(r, o);
      const movio = !nuevo && (r.o.x !== o.x || r.o.y !== o.y || r.o.c !== o.c);
      if (movio) r._antes = { gx: r.gx, y: r.o.y, c: r.o.c, t: performance.now() };   // (Fase 127: de dónde venía, para verlo volar)
      r.o = JSON.parse(JSON.stringify(o));
      if (o.id === this.arrastrandoId) continue;
      if (movio && !reducido()) { r.n.classList.add("se-mueve"); r.fr?.classList.add("se-mueve"); clearTimeout(r.tm); r.tm = setTimeout(() => { r.n.classList.remove("se-mueve"); r.fr?.classList.remove("se-mueve"); }, 520); }
      this._colocar(r);
      this._estadoClases(r);
      // (Fase 118) Lo colgado en otra pared (izquierda, derecha o enfrente) no va en la de atrás de la casita: se ve en el
      // cuarto en 3D (y las de los lados, en perspectiva en la cajita).
      // (Fase 119) Y lo colgado por fuera de la casa (se ve en el 3D, viendo por fuera).
      const otro = d.capa === "pared" && (muroDeObj(o) !== "atras" || !!o.e?.fu) && !o.e?.tirado;
      r.n.classList.toggle("otro-muro", otro); r.fr?.classList.toggle("otro-muro", otro); r.glow?.classList.toggle("otro-muro", otro);
      if (nuevo && this._yaPintada && !reducido()) { r.n.classList.add("aparece"); setTimeout(() => r.n.classList.remove("aparece"), 600); }
    }
    for (const [id, r] of this.objs) {
      if (vistos.has(id)) continue;
      this.objs.delete(id);
      if (this.sel === r) this._seleccionar(null);
      for (const m of [this.yo, this.suyo]) if (m.mueble.startsWith(id + ":")) { this._pose(m, ""); m.y = lim((m.prof ?? m.y) + 10, FONDO, frenteDe(enCuarto(m.gx).c)); this._ponerMono(m); }
      this._quitarNodo(r);
    }
    this._yaPintada = true;
    // (Fase 118) Lo colgado en las paredes de los lados va pintado en la cajita (se repinta sólo si cambió).
    for (const c of CUARTOS) if (!c.afuera) this._caja(c.k);
    this.nav?.invalidar(); this.puertasN?.pintar();   // (Fase 63)
    this.suciedad?.pintar();   // (Fase 64)
    this.recolectar?.pintar();   // (Fase 67)
    this._alturas();   // (Fase 65)
    this._lejos();
    for (const mm of [this.yo, this.suyo]) this._sombra(mm);
    this._marcarOcupados();
    this._musicas();
    this.mensajes.marcas();
    this._tiempo();
    this._clima();
  }
  _crearObj(o, d) {
    const n = el("div.ca-obj." + d.k + ".capa-" + d.capa + (d.mascota ? ".mascota" : "") + (d.portatil ? ".portatil" : "") + (d.pixel ? ".ya-pixel" : "") + (d.propio ? ".propio" : ""), { dataset: { id: o.id }, role: d.al || d.lugares || d.portatil ? "button" : null, "aria-label": d.n, style: { width: d.w + "px", height: d.h + "px" } });
    const r = { o, d, n, fr: null, gx: 0 };
    if (d.frente) { r.fr = el("div.ca-obj-frente." + d.k, { style: { width: d.w + "px", height: d.h + "px" } }); this.mundo.append(r.fr); }
    this._dibujarObj(r, o);
    if (d.dom) n.append(d.dom());
    // (Fase 90) Lo de código: su material (vidrio, decoración, mueble) y su brillo se notan.
    if (d.codigo) { n.classList.add("codigo", "cod-" + d.codigo.material); if (d.codigo.brillo) { n.classList.add("cod-brilla"); n.style.setProperty("--cod-brillo", d.codigo.brillo); } }
    if (d.codigo) queueMicrotask(() => this._codigoClases(r));
    // La luz del sol que entra por la ventana (con su polvito) y el brillo de las lámparas de noche.
    if (d.rayo) n.prepend(el("i.ca-rayo", {}, [el("i.ca-polvito")]));
    // (Fase 97) Los reflejos del vidrio: un destello que cruza de vez en cuando (ventana, espejos, tele, pecera).
    if (VIDRIOS[d.k]) n.append(el("i.ca-vidrio", { style: { "--vi": VIDRIOS[d.k], "--vd": (-Math.random() * 9).toFixed(2) + "s", "--vt": (8 + Math.random() * 5).toFixed(1) + "s" } }));
    if (d.brilla) { r.glow = el("i.ca-brillo", { style: { width: d.brilla.r * 2 + "px", height: d.brilla.r * 2 + "px", "--c": d.brilla.c || "#ffd68c" } }); this.mundo.append(r.glow); }
    this.mundo.append(n);
    if (d.k === "reloj") this._ponerReloj(n);
    return r;
  }
  /** (Fase 92) Un objeto de código que se prende (como la tele): su halo de luz y su brillo de noche (si aún no lo tenía). */
  _codigoClases(r) {
    const c = r.d.codigo;
    if (!c || !r.n) return;
    r.n.classList.toggle("cod-juego", !!c.juego);
    r.n.classList.toggle("cod-enciende", !!c.enciende);
    if (c.luz) r.n.style.setProperty("--cod-luz", c.luz);
    if (r.d.brilla && !r.glow && this.mundo) {
      r.glow = el("i.ca-brillo", { style: { width: r.d.brilla.r * 2 + "px", height: r.d.brilla.r * 2 + "px", "--c": r.d.brilla.c || "#ffd68c" } });
      this.mundo.append(r.glow);
      if (r.n.isConnected) { this._colocar(r); this._estadoClases(r); }
    }
  }
  /** (Fase 121) Lo vivo del dibujo (las hojas, la copa, lo que flota…) también en pixel, dentro de su misma parte. */
  _ponerVivoPx(r, o, C, arte, t) {
    if ((r.d.pixel && !r.d.vivoFino) || r.d.mascota) return;
    const svg = () => arte.querySelector(":scope > svg"), ya = vivoPxYa(r.d, o.e, C);
    if (ya) { if (ponerVivoPx(svg(), ya)) r._vpx = 1; return; }
    vivoPx(r.d, o.e, C).then((l) => { if (r._tg === t && r.n.isConnected && ponerVivoPx(svg(), l)) { r._vpx = 1; if (this.vista3d) this.vista3d.sucio = true; } }, () => {});
  }
  _dibujarObj(r, o) {
    const C = colorDe(r.d, o.e);
    const arte = r.n.querySelector(":scope > .ca-obj-arte") || r.n.appendChild(el("div.ca-obj-arte"));
    // (Fase 64) Girado: se ve desde ese ángulo (se prepara un ratito; mientras, el dibujo de siempre).
    const g = r.d.propio ? 0 : this._giro(r.d, o), t = (r._tg = (r._tg || 0) + 1);
    // (Fase 67) De frente también es pixel de verdad: la imagen en cuadritos abajo y el dibujo encima con lo quieto
    // transparente (así se sigue tocando donde tiene forma y lo que se mueve se sigue moviendo).
    // (Fase 73) Sin parpadeos: si su imagen pixel ya está hecha se pinta todo de una vez; si no, se queda lo que se veía
    // hasta que esté lista (y si es nueva, no se asoma el dibujo liso mientras se prepara).
    if (!g && !r.d.mascota && !r.d.propio) {
      const frente = (v) => {
        arte.innerHTML = r.d.arte(o.e || {}, C); r.n.classList.remove("plana", "preparando");
        if (r.d.guiso) { r._guiso = null; this._pintarGuiso(r); }
        if (r.d.guarda) this._pintarGuardado(r);   // (Fase 76: lo guardado se vuelve a poner tras repintar)
        if (r.vg) { r.vg = null; this._colocar(r); }
        // (Fase 74) Con volumen: la imagen trae la tapa arriba y su sombra; su frente cae justo en el dibujo (fx, fy).
        const v34 = !!(v && v.fx != null && v.fy != null && v.fx + v.fy > 0);
        r.n.classList.toggle("v34", v34);
        // (Fase 75) La tapa también se toca (para agarrar el mueble por arriba, donde se ve).
        r.tapa34 = v34 ? Math.max(0, v.fy - 4) : 0;
        if (v34) r.n.style.setProperty("--tapa34", v.fy - 4 + "px"); else r.n.style.removeProperty("--tapa34");
        if (v) { arte.insertAdjacentHTML("afterbegin", `<img class="ca-plana${v34 ? " ca-34" : ""}" alt="" draggable="false" decoding="sync" src="${v.url}" style="width:${v.w}px;height:${v.h}px${v34 ? `;left:${-v.fx}px;top:${-v.fy}px` : ""}">`); marcarQuieto(arte.querySelector(":scope > svg")); r.n.classList.add("plana"); this._ponerVivoPx(r, o, C, arte, t); }
        this._reponer3d(r); this.luz2d?.pinto(r, v);
      };
      const ya = vistaFrenteYa(r.d, o.e, C), vacio = !arte.firstChild;
      if (ya) { frente(ya); r._listo = null; }
      else {
        // (Fase 75) Sin parpadeos: lo nuevo se queda escondido hasta que su imagen pixel esté lista (ya no se asoma el
        // dibujo liso y luego cambia); si algo falla, después de un buen rato se muestra el dibujo de siempre.
        if (vacio) { frente(null); r.n.classList.add("preparando"); setTimeout(() => { if (r._tg === t) r.n.classList.remove("preparando"); }, 2500); }
        r._listo = vistaFrente(r.d, o.e, C).then((v) => { if (r._tg === t && r.n.isConnected) frente(v); }, () => { if (r._tg === t) frente(null); });
      }
    } else if (!g || !r.vg) { arte.innerHTML = r.d.arte(o.e || {}, C); r.n.classList.remove("plana", "v34"); if (r.vg) { r.vg = null; this._colocar(r); } this._reponer3d(r); }
    r.n.classList.toggle("girado", !!g);
    // (Fase 66) Su sombrita en pixel, del ancho de su base (girado, la sombra ya viene dibujada con su vista).
    if (r.d.capa === "piso") { try { const c = (r.d.w * 0.84) / 4; r.n.style.setProperty("--sombra", sombraPx(c).url); r.n.style.setProperty("--sombra-sol", sombraPx(c, true).url); } catch (e) { /* nada */ } }
    // (Fase 65) Lo largo (la escoba) se dibuja recargado o acostado, girando sobre su base.
    // (Fase 68) Y lo que se cayó de lado (una silla, una lámpara, un jarrón) también: se acuesta sobre su orilla.
    const pose = r.d.larga || r.d.capa === "piso" ? o.e?.pose || "" : "";
    r.n.classList.toggle("recargada", !!pose); r.n.classList.toggle("en-suelo", pose === "suelo"); r.n.classList.toggle("hacia-izq", pose === "suelo" && +o.e.ang < 0);
    r.n.classList.toggle("tumbado", pose === "suelo" && !r.d.larga);
    if (pose) r.n.style.setProperty("--ang", (+o.e.ang || 0) + "deg"); else r.n.style.removeProperty("--ang");
    if (r.fr) { r.fr.innerHTML = `<div class="ca-obj-arte">${r.d.frente(o.e || {}, C)}</div>`; r.fr.hidden = !!g; }
    if (r.d.guarda) this._pintarGuardado(r);
    if (g) vistaGirada(r.d, o.e, C, g).then((v) => {
      if (r._tg !== t || !r.n.isConnected) return;
      // (Fase 65) Lo que se mueve casi entero no se gira: se queda de frente, con todas sus animaciones.
      if (!v || v.plano) { arte.innerHTML = r.d.arte(o.e || {}, C); r.vg = null; r.n.classList.remove("girado"); if (v?.plano && this.sel === r) aviso("Esta cosa se mueve toda: se queda de frente para no perder su animación", 2600); this._colocar(r); this._reponer3d(r); return; }
      r.vg = v;
      // El cuerpo girado (pixel) y, encima, sus partes vivas (con sus animaciones) alineadas con el frente girado.
      const m = v.matriz.map((x) => +x.toFixed(4));
      arte.innerHTML = `<img class="ca-girado" alt="" draggable="false" src="${v.url}">` + (v.vivo ? `<div class="ca-vivo${v.frente ? "" : " tras"}" style="width:${r.d.w}px;height:${r.d.h}px;transform:matrix(${m.join(",")})">${v.vivo}</div>` : "");
      if (this.arrastrandoId !== r.o.id) this._colocar(r);
      this._reponer3d(r); this.luz2d?.pinto(r, v);
    });
  }
  /** (Fase 64) Lo que se puede girar: lo del piso (las mascotas no, ellas solitas se voltean). */
  /** (Fase 72) La vista con que se dibuja una cosa: lo plano sólo de frente o de espaldas (lo guardado de lado cae ahí). */
  _giro(d, o) { if (!this._girable(d)) return 0; const g = giroDe(o); return soloFrenteAtras(d) && g % 180 ? (g === 90 ? 0 : 180) : g; }
  _girable(d) { return d.capa === "piso" && !d.mascota && !d.noGira && d.k !== "cosita"; }
  /** (Fase 64) Qué herramienta de limpieza trae tu monito (barrer, trapear, aspirar, sacudir, regar) o "". */
  herramienta() { return COSAS_MANO[this.yo.lleva]?.herramienta || ""; }
  /** Limpiar donde está tu monito con lo que trae (las hojitas, el polvito): unos segunditos barriendo y listo. */
  async _limpiar() {
    const m = this.yo, k = m.lleva, h = this.herramienta(), c = enCuarto(m.gx).c, cu = cuarto(c);
    if (!this.vivo || !["barrer", "trapear", "aspirar"].includes(h)) return;
    if (h !== "barrer" && cu.afuera) { this._globo(m, h === "aspirar" ? "La aspiradora es para adentro de la casa" : "El trapeador es para adentro de la casa", 2400); this.sonar("nop"); return; }
    const orden = m.orden;
    m.n.classList.add("limpiando", "l-" + h);
    if (h === "aspirar" || !m.n.classList.contains("px")) this.sonar(h, { volumen: 0.9, gx: m.gx });
    // (Fase 127) De la malla: el polvito y los sonidos salen justo cuando la herramienta jala (reacciones.js).
    if (!m.n.classList.contains("px")) for (let i = 0; i < 3; i++) setTimeout(() => this.vivo && this.particulas(h === "trapear" ? "burbuja" : "polvo", { gx: m.gx + 26 * m.mira, y: m.y - 4 }, 0, 0, 3), i * 420);
    this._mandarYo({ ev: { k: "limpia", t: h } });
    await this.esperar(T_LIMPIA[h]);
    m.n.classList.remove("limpiando", "l-" + h);
    if (m.orden !== orden || m.lleva !== k) return;
    const n = this.suciedad.limpiar(c, m.gx, m.y, h === "aspirar" ? 130 : 100);
    if (n) { this.particulas("brillo", { gx: m.gx, y: m.y - 30 }, 0, 0, 5); this.necesidades?.sumar("diversion", 2); this.sonar("ding", { volumen: 0.5 }); }
    this._globo(m, n ? (n > 3 ? "¡Quedó rechinando de limpio!" : "Listo, ya está limpiecito") : cu.afuera ? "Aquí no hay hojitas" : "Aquí no hay polvito", 2200);
    this.polvo.termino(m, c, n);
  }
  /** Sacudirle el polvo a un mueble con el plumero. */
  async _sacudirObj(r) {
    if (!(await this.irJunto({ id: r.o.id }))) return;
    const m = this.yo;
    m.n.classList.add("limpiando", "l-sacudir"); r.n.classList.add("reluce");
    this.sonar("hojas", { volumen: 0.6 }); this.particulas("polvo", { gx: r.gx, y: r.o.y - r.d.h * 0.6 }, 0, 0, 5);
    this._mandarYo({ ev: { k: "limpia", t: "sacudir" } });
    await this.esperar(T_LIMPIA.sacudir);
    m.n.classList.remove("limpiando", "l-sacudir"); setTimeout(() => r.n.classList.remove("reluce"), 1800);
    this.particulas("brillo", { gx: r.gx, y: r.o.y - r.d.h * 0.7 }, 0, 0, 5);
    const idas = this.suciedad.limpiar(r.o.c, r.gx, r.o.y + 10, 90);
    this._globo(m, "¡Sin polvito!", 1800); this.polvo.termino(m, r.o.c, idas); this.necesidades?.sumar("diversion", 1);
  }
  /** Regar una planta (las flores crecen). */
  async _regarObj(r) {
    if (!(await this.irJunto({ id: r.o.id }))) return;
    ACCIONES.regar(this, { ...r.o, def: r.d, gx: r.gx }, r.n);
    this._mandarYo({ ev: { k: "limpia", t: "regar" } });
    this.yo.n.classList.add("limpiando", "l-regar"); setTimeout(() => this.yo.n.classList.remove("limpiando", "l-regar"), T_LIMPIA.regar);
    this.necesidades?.sumar("diversion", 1);
  }
  _colocar(r) {
    // (Fase 107) El gatito anda paseando: se queda donde va (no se regresa a su lugar a cada rato).
    const vivo = r.d.k === "gatito" ? r._gatoPos : r.d.k === "vecina" ? r._vecinaPos : null;
    if (vivo) { const [gx, y] = vivo; r.gx = gx; r.n.style.zIndex = Math.round(y) + 1; this._ponerObj(r, gx, y); return; }
    const { o, d } = r, gx = global(o.c, o.x);
    r.gx = gx;
    let z = d.capa === "alfombra" ? (d.zAlf ?? 3) : enPared(o, d) ? 10 + Math.round(o.y / 60) : Math.round(o.y);
    if (d.mascota) z = zMascota(o.y);
    // (Encima de un mueble: justo enfrente de él.)
    else if (puedeSubir(d)) { const a = this._encima(gx, o.y, o.id); if (a) z = (parseInt(a.r.n.style.zIndex, 10) || 0) + 1; }
    r.n.style.zIndex = z;
    if (r.fr) r.fr.style.zIndex = z + 2;
    this._ponerObj(r, gx, o.y);
  }
  /** (Fase 61) Dibuja una cosa en (gx, y) con la perspectiva de la cajita: más al fondo, más chiquita y hacia el centro.
   *  (Lo de la pared, en la pared de atrás; lo que está encima de un mueble, a la hondura de ese mueble.) */
  _ponerObj(r, gx, y, prof = null) {
    const { o, d } = r;
    const pared = enPared(o, d) && !(prof != null && prof > PISO);
    if (prof == null) prof = pared ? PISO : (puedeSubir(d) && this._encima(gx, y, o.id)?.r.o.y) || y;
    const P = proyectar(gx, Math.max(PISO, Math.min(H, prof))), s = P.s, yv = pared ? y : prof - (prof - y) * s;
    r.v = { x: P.x, y: yv, s };
    for (const n of [r.n, r.fr]) {
      if (!n) continue;
      if (r.vg && n === r.n) {
        // (Fase 64) Girado: del tamaño de su vista, anclado al centro de su base (gira en su lugar).
        const ya = yv - (hondura(d) * ELEV_GIRO * s) / 2;
        Object.assign(n.style, { left: (P.x - r.vg.ax).toFixed(1) + "px", top: (ya - r.vg.ay).toFixed(1) + "px", width: r.vg.w + "px", height: r.vg.h + "px", transformOrigin: `${r.vg.ax.toFixed(1)}px ${r.vg.ay.toFixed(1)}px` });
        // (Fase 65) Volteado: se voltea sobre el centro de su base, no sobre el centro de la vista.
        n.style.setProperty("--ax", r.vg.ax.toFixed(1) + "px");
      } else {
        n.style.left = (P.x - d.w / 2).toFixed(1) + "px"; n.style.top = (yv - d.h).toFixed(1) + "px";
        if (n === r.n && n.style.transformOrigin) { Object.assign(n.style, { width: d.w + "px", height: d.h + "px", transformOrigin: "" }); n.style.removeProperty("--ax"); }
      }
      if (s < 0.999) n.style.setProperty("--s3", s.toFixed(3)); else n.style.removeProperty("--s3");
      n.classList.toggle("f", !!o.f);
    }
    // (Fase 96) El sol de la ventana, en pixel: el charco cae donde de verdad empieza el piso.
    if (d.rayo) this._rayo(r, s);
    if (r.glow) {
      const b = d.brilla, x = P.x + ((o.f ? d.w - b.x : b.x) - d.w / 2) * s, yy = yv - (d.h - b.y) * s;
      r.glow.style.left = (x - b.r).toFixed(1) + "px"; r.glow.style.top = (yy - b.r).toFixed(1) + "px";
    }
  }
  /** (Fase 96) La luz de una ventana (de día, de tarde y de luna), hecha a su medida y a su altura en la pared. */
  _rayo(r, s = 0.75) {
    const n = r.n?.querySelector(":scope > .ca-rayo");
    if (!n) return;
    const d = r.d, yf = 0.28 * d.h + Math.max(0, PISO - r.o.y) / Math.max(0.3, s), k = Math.round(d.w) + "|" + Math.round(yf / 4);
    if (n._k === k) return;
    n._k = k;
    const R = rayoVentana(d.w, yf);
    n.style.setProperty("--rayo-dia", R.dia); n.style.setProperty("--rayo-tarde", R.tarde); n.style.setProperty("--rayo-noche", R.noche);
    n.style.clipPath = R.forma;
    n.classList.add("px");
  }
  /** La superficie de un mueble justo debajo de (gx, y): para que lo que sueltas se quede encima. */
  /** ¿Está encima de un mueble (sobre su tablero)? Con el piso hondo, una mesa de adelante tiene su tablero más abajo que el fondo. */
  _encima(gx, y, sinId) {
    const a = this._apoyo(gx, y, sinId);
    return a && y >= a.yb - 3 && y <= a.y + 3 && (y < FONDO || a.r.o.y > y + 4) ? a : null;
  }
  /** (Fase 75) La tapa de un mueble con volumen tiene hondura: de su orilla de enfrente (`y`) a la de atrás (`yb`). Lo
   *  que pongas encima se queda a la hondura donde lo soltaste (adelante o atrás de la tapa), no siempre en la orilla. */
  _apoyo(gx, y, sinId) {
    let mejor = null, dentro = null;
    for (const r of this.objs.values()) {
      if (r.o.id === sinId || (r.d.tope == null && !r.d.topes) || Math.abs(gx - r.gx) > r.d.w / 2 - 4) continue;
      // (Fase 68) Un estante tiene varios niveles: se queda en el de abajo de donde lo sueltas.
      const ts = r.d.topes || [r.d.tope], arriba = Math.min(...ts);
      for (const t of ts) {
        const tope = r.o.y - r.d.h + t, hondo = t === arriba ? hondoTapa(r) : 0;
        if (tope < y - 16 - hondo) continue;
        const a = { y: tope, yb: tope - hondo, r };
        // (Fase 75) Si ya está sobre esta tapa (entre su orilla de enfrente y la de atrás), es ésta; si dos se enciman, la de más adelante.
        if (y >= a.yb - 3 && y <= a.y + 3 && (!dentro || r.o.y > dentro.r.o.y)) dentro = a;
        if (!mejor || tope < mejor.y) mejor = a;
      }
    }
    return dentro || mejor;
  }
  /** (Fase 75) Arrastrando una cosita: ¿qué tapa está debajo de lo que ves? Los muebles de atrás se ven más chicos (la
   *  perspectiva del cuarto), así que el dedo se lleva a la escala de cada mueble; si cae en su tapa (entre la orilla de
   *  enfrente y la de atrás), ahí se posa, a esa hondura. Si hay dos, el de más adelante (el que se ve encima). */
  _posar(r, X, yv) {
    const c = this.vistaCuarto, afuera = cuarto(c).afuera;
    let mejor = null;
    for (const q of this.objs.values()) {
      if (q === r || q.o.c !== c || (q.d.tope == null && !q.d.topes)) continue;
      const prof = Math.max(PISO, Math.min(H, q.o.y)), s = afuera ? 1 : escala3d(c, prof), gx = desproyectar(X, prof);
      if (Math.abs(gx - q.gx) > q.d.w / 2 - 4) continue;
      const yw = q.o.y - (q.o.y - yv) / s, ts = q.d.topes || [q.d.tope], arriba = Math.min(...ts);
      for (const t of ts) {
        const tope = q.o.y - q.d.h + t, hondo = t === arriba ? hondoTapa(q) : 0, yb = tope - hondo;
        if (yw < yb - 12 || yw > tope + 8) continue;
        if (!mejor || q.o.y > mejor.q.o.y) mejor = { q, x: gx, y: Math.max(yb, Math.min(tope, yw)), prof: q.o.y };
      }
    }
    return mejor;
  }
  /** Cae desde `alto` (con sus rebotes, su polvito y su sonido al tocar). (Fase 96) Con la física simulada de
   *  fisica.js: rebota según su material, se aplasta al pegar y se asienta tambaleándose. */
  _caer(r, alto, golpe = 0, luego = null) {
    if (reducido() || Math.abs(alto) < 6) { luego?.(); return; }
    const d = r.d, pesado = !!d.pesado || (d.capa === "piso" && !d.portatil && !d.mascota && !blando(d) && d.w * d.h > 11000);
    const material = pesado ? "pesado" : blando(d) ? "blando" : d.fragil === "vidrio" ? "vidrio" : "normal";
    const redondo = !!d.torno || /pelota|bola|naranja|globo|dona|rueda|manzana|balon/.test(d.k);
    const tr = trayecto({ alto, material, redondo, ancho: d.w, giro: pesado ? (Math.random() - 0.5) * 30 : (Math.random() - 0.5) * 90 });
    const t1 = (tr.golpes[0]?.t || tr.dur * 0.6) * 1000, dur = Math.max(t1 + 40, tr.dur * 1000);
    // (Fase 64) Al pegar en el piso: si se dañó, tiembla, suena y suelta astillitas.
    if (golpe) setTimeout(() => { if (!this.vivo) return; r.n.classList.remove("crac"); void r.n.offsetWidth; r.n.classList.add("crac"); setTimeout(() => r.n.classList.remove("crac"), 420); this.particulas("migaja", { gx: r.gx, y: r.o.y - 8 }, 0, 0, 3 + golpe * 2); this.sonar(golpe >= 2 ? "poof" : "nop", { volumen: 0.8 }); vibrar(golpe * 12); if (golpe === 1) aviso("Se despostilló un poquito", 1800); else if (golpe === 2) aviso("Se rompió: se queda de adorno (lo puedes arreglar)", 2600); }, t1);
    if (luego) setTimeout(() => this.vivo && luego(), t1 + 12);
    const K = cuadrosDe(tr, { y0: 0, redondo, s: r.v?.s || 1 });
    try {
      r.n.animate(K.mov, { duration: dur, easing: "linear" });
      girarCon(r.n.querySelector(":scope > .ca-obj-arte"), K.giro, dur, redondo ? "50% 50%" : "50% 100%");
    } catch (e) { /* sin animación: ya quedó en su lugar */ }
    // Cada rebote suena (más quedito cada vez); el primero levanta polvito (y lo pesado retumba).
    tr.golpes.forEach((g, i) => setTimeout(() => {
      if (!this.vivo) return;
      const f = Math.min(1, g.fuerza / 900);
      if (i === 0 && pesado) {
        this.particulas("polvo", { gx: r.gx, y: r.o.y }, 0, 0, 5);
        this.sonar("pum", { volumen: Math.min(0.75, 0.35 + alto / 600) });
        if (r.o.c === enCuarto(this.yo.gx).c) vibrar(16);
        if (!reducido() && alto > 40) this.mundo.animate([{ translate: "0 0" }, { translate: "0 2px" }, { translate: "0 -1px" }, { translate: "0 0" }], { duration: 220, easing: "ease-out", composite: "add" });
      } else if (f > 0.12) {
        if (i === 0) this.particulas("polvo", { gx: r.gx, y: r.o.y }, 0, 0, 2);
        this.sonar(golpeDe(d), { gx: r.gx, volumen: Math.max(0.12, 0.45 * f) });
      }
    }, g.t * 1000));
  }
  _estadoClases(r) {
    const e = r.o.e || {}, n = r.n;
    for (const c of [...n.classList]) if (c.startsWith("e-") && !e[c.slice(2)]) n.classList.remove(c);
    for (const [k, v] of Object.entries(e)) {
      if (k === "col" || (r.d.superficie && /^p\d+$/.test(k))) continue;
      if (typeof v === "boolean") { n.classList.toggle("e-" + k, v); r.fr?.classList.toggle("e-" + k, v); }
      else n.dataset[k] = String(v);
    }
    const apagado = this.cfgCuarto(r.o.c).luz === false;
    if (r.d.codigo) this.codigo?.avisar(r.o.id);   // (Fase 90: que tu objeto de código sepa cómo quedó)
    // (Fase 68) Lo colgado puede quedar chueco (después de un golpe en la pared).
    if (+e.chueco) n.style.setProperty("--chueco", +e.chueco + "deg"); else n.style.removeProperty("--chueco");
    if (r.d.luz) n.classList.toggle("apagada", apagado);
    if (e.receta && RECETAS[e.receta]) n.style.setProperty("--comida", RECETAS[e.receta].color);
    if (r.d.guiso) this._pintarGuiso(r);
    if (r.d.superficie) pintarPlatos(r);
    if (r.d.guarda) this._pintarGuardado(r);
    if (r.glow) {
      const b = r.d.brilla, p = b.propio;
      // (Fase 71) Un foco del techo: prende con el apagador del cuarto, y cada uno se puede apagar solito.
      const on = (e.dano | 0) < 2 && (b.siempre ? true : b.cuarto ? !apagado && !e.apagado : p ? (p[0] === "!" ? !e[p.slice(1)] : !!e[p]) : !apagado);
      r.glow.classList.toggle("on", on);
      n.classList.toggle("foco-on", on);
      r.glow.classList.toggle("cuarto-oscuro", apagado);
    }
    this.reacciones?.estado(r);   // (Fase 126: la pantalla que se abre, el pulso del foco)
  }
  /** (Fase 76) Lo que se está cocinando se ve adentro del sartén o de la olla (el platillo de la receta, en pixel). */
  _pintarGuiso(r) {
    const e = r.o.e || {}, k = e.on || e.listo ? e.receta || "" : "";
    if (r._guiso === k) return;
    r._guiso = k;
    const R = RECETAS[k];
    for (const g of r.n.querySelectorAll("g.guiso")) g.innerHTML = guisoDe(R, !!g.closest(".olla"));
    r.n.classList.toggle("guiso-liso", !R || R.base === "nada");
  }
  _quitarNodo(r) {
    r.glow?.remove();
    const fuera = () => { r.n.remove(); r.fr?.remove(); };
    if (reducido()) return fuera();
    r.n.classList.add("se-va"); r.fr?.classList.add("se-va");
    setTimeout(fuera, 420);
  }
  _marcarOcupados() {
    const oc = new Set([this.yo.mueble, this.suyo.mueble].filter(Boolean).map((m) => m.split(":")[0]));
    for (const [id, r] of this.objs) { r.n.classList.toggle("ocupado", oc.has(id)); r.fr?.classList.toggle("ocupado", oc.has(id)); }
  }
  /** Un estado del objeto que se guarda y ve tu amorcito (prendido, canal, cortinas…). */
  estado(o, cambios) {
    const r = this.objs.get(o.id);
    if (!r) return;
    r.o.e = { ...(r.o.e || {}), ...cambios };
    o.e = r.o.e;
    // (Fase 120) Lo que cambia su dibujo con su estado (lo que dice el letrero, la cortina abierta o cerrada).
    if (r.d.redibuja?.some((k) => k in cambios)) { this._dibujarObj(r, r.o); if (this.vista3d) this.vista3d.sucio = true; }
    this._estadoClases(r);
    this.sync.op({ o: "estado", id: o.id, e: cambios });
    this._musicas();
  }
  /** Algo que pasa un ratito sólo aquí (la puerta del refri abierta, el agua corriendo…). */
  mientras(o, clase, ms) { const r = this.objs.get(o.id); if (!r) return; r.n.classList.add(clase); r.fr?.classList.add(clase); setTimeout(() => { r.n.classList.remove(clase); r.fr?.classList.remove(clase); }, ms); }

  /** La música (tocadiscos, cajita, bocina): suena si está prendida y estás viendo ese cuarto. Con la
   *  bocina de fiesta prendida, su cuarto se llena de lucecitas de colores. */
  _musicas() {
    let quiere = null;
    const fiesta = new Set();
    for (const r of this.objs.values()) {
      if (!r.d.musica || !r.o.e?.on) continue;
      if (r.d.fiesta) fiesta.add(r.o.c);
      if (!quiere && r.o.c === this.cuartoActual && !this.editando && this.son.pref.musica !== false) quiere = r;
    }
    for (const [k, o] of this.oscuroN) o.classList.toggle("fiesta", fiesta.has(k));
    // (Fase 100) Con el proyector de estrellas prendido, su cuarto se llena de estrellitas.
    const cielo = new Set();
    for (const r of this.objs.values()) if (r.d.cielo && r.o.e?.on && !(r.o.e?.dano >= 2)) cielo.add(r.o.c);
    for (const [k, ci] of this.cieloN) ci.classList.toggle("on", cielo.has(k));
    for (const [id, parar] of this.musicas) if (id !== quiere?.o.id) { parar(); this.musicas.delete(id); }
    if (quiere && !this.musicas.has(quiere.o.id)) this.musicas.set(quiere.o.id, this.son.musica(quiere.d.musica));
  }
  /** (Ajustes) Al prender o apagar la música de los aparatos. */
  alCambiarMusica() { for (const parar of this.musicas.values()) parar(); this.musicas.clear(); this._musicas(); }
  /** Una canción un ratito (karaoke y para escucharla en Ajustes). */
  probarMusica(nombre, ms = 3500) {
    this._paraPrueba?.();
    const parar = this.son.musica(nombre);
    const t = setTimeout(() => this._paraPrueba?.(), ms);
    this._paraPrueba = () => { clearTimeout(t); parar?.(); this._paraPrueba = null; };
  }
  /** Un ambiente un ratito, solo y de cerca (para escucharlo en Ajustes). */
  probarAmbiente(n, ms = 5000) { this._paraPrueba?.(); const b = this.son.bucle(n, { volumen: 2.2, entra: 0.3 }), t = setTimeout(() => this._paraPrueba?.(), ms); this._paraPrueba = () => { clearTimeout(t); b.parar(0.8); this._paraPrueba = null; }; }
  esNoche() { return this.mundo.classList.contains("noche"); }
  /** El reloj: día → tarde → noche → la hora de verdad (lo ven los dos). */
  cambiarHora() {
    const orden = ["dia", "tarde", "noche", "real"], ahora = this.casa?.cuartos?.jardin?.hora || "real";
    const sig = orden[(orden.indexOf(ahora) + 1) % orden.length];
    this.sync.op({ o: "cuarto", k: "jardin", v: { hora: sig } });
    this._pintarCasa(this.sync.casa());
    this.decir({ dia: "¡Ya es de día!", tarde: "Ya es de tarde", noche: "Ya es de noche", real: "Como la hora de verdad" }[sig], false);
  }
  /** La hora elegida (dia, tarde, noche o la de verdad). */
  ponerHora(k) {
    if ((this.casa?.cuartos?.jardin?.hora || "real") === k) return;
    this.sync.op({ o: "cuarto", k: "jardin", v: { hora: k } });
    if (this.afuera?.ab) { this.casa = this.sync.casa(); this.afuera.ponHora(k); return; }   // (Fase 132)
    this._pintarCasa(this.sync.casa());
  }
  /** El clima (lo ven los dos): sol, lluvia, tormenta o tormentota. Con lluvia, el perrito se mete a su casita. */
  climaActual() { const j = this.casa?.cuartos?.jardin; return CLIMAS.includes(j?.clima) ? j.clima : j?.lluvia ? "lluvia" : "sol"; }
  ponerClima(k) {
    if (!CLIMAS.includes(k) || k === this.climaActual()) return;
    this.sync.op({ o: "cuarto", k: "jardin", v: { clima: k, lluvia: k !== "sol" } });
    const fuera = !!this.afuera?.ab; if (fuera) { this.casa = this.sync.casa(); if (this.afuera.m) this.afuera.m._tc = 0; } else this._pintarCasa(this.sync.casa());
    if (k === "sol") this.sonar("pajaritos");
    if (!fuera && (k === "tormenta" || k === "extra")) setTimeout(() => this._relampago(true), 500);
    aviso({ sol: "Salió el sol", lluvia: "Empezó a llover", tormenta: "Se soltó una tormenta", extra: "¡Tormentota! Con viento y muchos rayos" }[k], 2000);
  }
  _clima() {
    const cl = this.climaActual(), lluvia = cl !== "sol";
    this.mundo.classList.toggle("lluvia", lluvia);
    this.mundo.classList.toggle("tormenta", cl === "tormenta" || cl === "extra");
    this.mundo.classList.toggle("extra", cl === "extra");
    if (lluvia) { try { this.mundo.style.setProperty("--lluvia-px", texLluvia(cl).url); } catch (e) { /* nada */ } }
    // (Fase 58) La lluvia con física (gotas, salpicaduras y ondas en los charcos); en Máximo rendimiento, la sencilla.
    const fisica = lluvia && this.gfx !== "max" && !reducido();
    this.raiz.classList.toggle("lluvia-cv", fisica);
    if (fisica) this.lluviaF?.prender();
    this.climaB?.classList.toggle("on", lluvia);
    if (this.climaB && this.climaB.dataset.k !== cl) { this.climaB.dataset.k = cl; this.climaB.innerHTML = ICO[{ sol: "sol", lluvia: "lluvia", tormenta: "rayo", extra: "extra" }[cl]]; }
    for (const r of this.objs.values()) {
      if (r.d.k !== "perrito") continue;
      const casa = cuarto(r.o.c).afuera ? [...this.objs.values()].find((x) => x.d.k === "casita_perro" && x.o.c === r.o.c) : null;
      const dentro = lluvia && !!casa;
      if (casa) { r.n.style.setProperty("--a-x", (casa.gx - r.gx).toFixed(0) + "px"); r.n.style.setProperty("--a-y", (casa.o.y - r.o.y).toFixed(0) + "px"); casa.n.classList.toggle("con-perro", dentro); }
      r.n.classList.toggle("refugiado", dentro);
    }
    if (cl !== this._climaVisto) { this._climaVisto = cl; this._ambienteTic(true); this._programarRayo(); }
    this._pintarFondos();
    try { this.luces?.pintar(); } catch (e) { /* nada */ }   // (las sombras del sol se van si se nubla)
  }
  /** Con tormenta, un relámpago cada tantito (con tormentota, más seguido y más cerca). */
  _programarRayo() {
    clearTimeout(this._tRayo);
    const cl = this.climaActual();
    if (!this.vivo || document.hidden || (cl !== "tormenta" && cl !== "extra")) return;
    const espera = cl === "extra" ? 3500 + Math.random() * 5500 : 7000 + Math.random() * 9000;
    this._tRayo = setTimeout(() => { this._relampago(Math.random() < (cl === "extra" ? 0.6 : 0.35)); this._programarRayo(); }, espera);
  }
  /** Un relámpago: destella (más afuera), lo de enfrente echa sombra y el trueno llega después, según qué tan lejos cayó. */
  _relampago(cerca = false, lejos = false) {
    if (!this.vivo || document.hidden) return;
    const afuera = !!cuarto(this.cuartoActual).afuera, dist = lejos ? 0.95 : cerca ? 0.1 + Math.random() * 0.2 : 0.35 + Math.random() * 0.4;
    const F = (1 - dist) * (afuera ? 1 : 0.45);
    // (Fase 104) Las ventanas de código también relampaguean (con su trueno callado: el de la casita suena).
    this._nRayo = (this._nRayo | 0) + 1; this._fuerzaRayo = Math.max(0.35, 1 - dist);
    this.codigo?.avisarSi?.((d) => d.codigo?.ventana);
    if (!reducido()) {
      this.flashN.style.setProperty("--fuerza", F.toFixed(2));
      this.flashN.classList.remove("ver"); void this.flashN.offsetWidth; this.flashN.classList.add("ver");
      this.mundo.classList.add("relampago"); clearTimeout(this._tRel);
      this._tRel = setTimeout(() => { this.mundo.classList.remove("relampago"); this.flashN.classList.remove("ver"); }, 720);
      // (En Ultra lo dibuja también la capa WebGL: un destello doble que se apaga.)
      if (this.capa) {
        const t0 = performance.now();
        const paso = () => { const t = performance.now() - t0; this._flash = t < 90 ? F : t < 160 ? F * 0.25 : t < 260 ? F * 0.8 : Math.max(0, F * 0.8 * (1 - (t - 260) / 440)); if (t < 700 && this.vivo) requestAnimationFrame(paso); else this._flash = 0; };
        paso();
      }
    }
    // La luz llega antes que el sonido: mientras más lejos, más tarda y más bajito.
    setTimeout(() => { if (!this.vivo) return; this.sonar(dist < 0.33 ? "trueno" : "trueno-lejos", { volumen: (afuera ? 1 : 0.62) * (1.1 - dist * 0.55), lejos: (afuera ? 0 : 0.4) + dist * 0.3, pan: Math.random() * 1.2 - 0.6, canal: "ambiente" }); if (dist < 0.3) vibrar(20); }, 120 + dist * 2600);
  }
  /** El clima de afuera: los relámpagos sueltos y quién se moja. (Lo que se oye lo lleva ambiente.js.) */
  /** (Fase 131) Al volver de afuera, el ambiente de la casita otra vez. */
  reviveAmbiente() { this.ambiente?.apagar(); this.ambiente = new Ambiente(this); }
  _ambienteTic(soloLluvia = false) {
    if (this.vistaCuarto === "jardin" && this.yo?.y > 1050) this.afuera?.prepara(); // (Fase 131) Cerca del portón se va trayendo el mundo.
    if (this.afuera?.ab) return;
    if (!this.vivo || document.hidden) return;
    const cl = this.climaActual();
    // (Para los reflejos de Ultra en el piso mojado: quién anda afuera.)
    for (const m of [this.yo, this.suyo]) m?.n.classList.toggle("fuera", !!cuarto(enCuarto(m.gx).c).afuera);
    if (soloLluvia) { this.ambiente?.tic(); return; }
    if (!this.editando && cl === "lluvia" && Math.random() < 0.05) this._relampago(false, true);
  }
  /** (Fase 104) La hora de la casita como parte del día (0 medianoche, .25 amanece, .5 mediodía, .76 atardece): la de
   *  verdad, o la que escogieron (de día, de tarde, de noche). */
  horaDelDia() {
    if (this._horaFuera != null) return this._horaFuera / 24;   // (Fase 132: mientras se ve desde afuera, la hora de allá)
    const modo = this.casa?.cuartos?.jardin?.hora || "real", d = new Date();
    return modo === "dia" ? 0.5 : modo === "tarde" ? 0.77 : modo === "noche" ? 0.93 : (d.getHours() + d.getMinutes() / 60) / 24;
  }
  _tiempo() {
    this.codigo?.avisarSi?.((d) => d.codigo?.ventana);
    const fu = this._horaFuera, modo = fu != null ? "real" : this.casa?.cuartos?.jardin?.hora || "real", h = fu != null ? Math.floor(fu) : new Date().getHours();
    const noche = modo === "noche" || (modo === "real" && (h >= 20 || h < 7)), tarde = modo === "tarde" || (modo === "real" && h >= 18 && h < 20);
    const eraNoche = this.mundo.classList.contains("noche"), eraTarde = this.mundo.classList.contains("tarde");
    this.mundo.classList.toggle("noche", noche);
    this.mundo.classList.toggle("tarde", !noche && tarde);
    if (eraNoche !== noche || eraTarde !== this.mundo.classList.contains("tarde")) this.codigo?.avisarTodos();   // (Fase 90: tus objetos de código saben que ya es de noche)
    for (const mm of [this.yo, this.suyo]) this._sombra(mm);
    this.raiz?.classList.toggle("es-noche", noche);
    for (const r of this.objs.values()) if (r.d.k === "reloj") this._ponerReloj(r.n);
    this._pintarFondos();
    try { this.luces?.pintar(); } catch (e) { /* nada */ }
  }
  _ponerReloj(n) {
    const d = new Date(), m = d.getMinutes(), h = (d.getHours() % 12) + m / 60;
    n.style.setProperty("--h", h * 30 + "deg"); n.style.setProperty("--m", m * 6 + "deg");
  }

  /* ═════════════ Los monitos ═════════════ */
  _monito(quien, ropa, nombre, gx) {
    const cuerpo = el("div.ca-mono-cuerpo", { html: monitoSVG(ropa) });
    const llevaN = el("i.ca-lleva", { hidden: "" });
    // (Fase 97) Su reflejo en el piso brillante (madera, mosaico): el mismo dibujo de cabeza, con sus mismas animaciones.
    const reflejo = el("div.ca-mono-reflejo", { "aria-hidden": "true", html: cuerpo.innerHTML });
    const flip = el("div.ca-mono-flip", {}, [reflejo, cuerpo, llevaN]);
    const caja = el("div.ca-mono-caja", {}, [flip]);
    const globo = el("div.ca-globo", { hidden: "" });
    const globos = el("div.ca-globos", { "aria-live": "polite" });
    const nombreN = el("span.ca-mono-nombre", { text: nombre });
    const n = el("div.ca-monito." + quien, { role: "img", "aria-label": nombre, style: { left: gx + "px", top: SUELO + "px", zIndex: zMono(SUELO) } }, [caja, globo, globos, nombreN]);
    n.style.left = proyectar(gx, SUELO).x.toFixed(1) + "px";
    return { quien, n, caja, cuerpo, reflejo, llevaN, globo, globos, nombreN, gx, y: SUELO, prof: SUELO, ropa: { ...ropa }, accion: "", mueble: "", lleva: "", mira: 1, orden: 0, t: 0, evAt: 0, dt: 0 };
  }
  _vestirMono(m, ropa) { m.ropa = { ...m.ropa, ...ropa }; delete m.ropa.estilo;   /* (Fase 129) Sólo hay monitos originales: quien traía otro estilo regresa con su ropa de siempre. */ m.cuerpo.innerHTML = monitoSVG(m.ropa); this.animador?.vestir(m); if (m.lleva) this._ponerLleva(m, m.lleva); this._reflejar(m); if (m._3d && !m._levantando) this._sentar3d(m, m._3d.r, m._3d.jx, true); }
  /** (Fase 97) El reflejo se pone al día (ropa nueva o lo que trae en la mano). */
  _reflejar(m) { if (m?.reflejo && m.cuerpo) m.reflejo.innerHTML = m.cuerpo.innerHTML; }
  /** 2.5D: más atrás (y chica) se ve un poquito más chiquito; adelante, normal. */
  _prof(m, y = m.y, gx = m.gx) {
    const c = enCuarto(gx).c;
    m.n.style.setProperty("--prof", (cuarto(c).afuera ? 0.9 + 0.1 * lim((y - FONDO) / (FRENTE - FONDO), 0, 1) : escala3d(c, y)).toFixed(3));
  }
  /** (Fase 61) Pone al monito donde se ve: (gx, y) en el mundo, prof = lo hondo del piso donde está parado (o su mueble). */
  _ponerMono(m, gx = m.gx, y = m.y, prof = y) {
    const v = this._vista(gx, y, lim(prof, PISO, H));
    m.n.style.left = v.x.toFixed(1) + "px"; m.n.style.top = v.y.toFixed(1) + "px";
    m.prof = prof; this._prof(m, prof, gx);
    // (Fase 97) En piso brillante (madera, mosaico, duela) se refleja.
    const cR = enCuarto(gx).c, cuR = cuarto(cR), pisoR = this.cfgCuarto?.(cR)?.piso || cuR.piso || "";
    m.n.classList.toggle("refleja", !cuR.afuera && /madera|clara|mosaico|duela/.test(pisoR));
  }
  /** Voltear: al instante, con un saltito (antes giraba como hoja de papel). */
  _mirar(m, lado) {
    const antes = m.mira;
    m.mira = lado < 0 ? -1 : 1; m.n.classList.toggle("izq", m.mira < 0);
    if (antes !== m.mira) this._sombra(m);
    if (antes !== m.mira && !reducido() && nivel(this.gfx) >= 1 && !m.n.classList.contains("px")) m.caja.animate([{ translate: "0 0" }, { translate: "0 -3px" }, { translate: "0 0" }], { duration: 150, easing: "ease-out" });
  }
  _visible(m, dentro = 0) {
    if (enCuarto(m.gx).c !== this.vistaCuarto) return false;
    const v = this.vistaN, px = (m.gx - inicioDe(this.vistaCuarto)) * this.k, mx = dentro ? v.clientWidth * dentro : -40;
    if (px < v.scrollLeft + mx || px > v.scrollLeft + v.clientWidth - mx) return false;
    if (!this._hondo) return true;
    const py = this._pyDe(m.y + 70), my = dentro ? v.clientHeight * dentro : -40;
    return py > v.scrollTop + my && py - 140 * this.k < v.scrollTop + v.clientHeight - my;
  }
  /** Caminar hasta (gx, y) (y es lo hondo del piso) y luego `luego()`. */
  /**
   * (Fase 123) Redondea las vueltas de una ruta: cada esquina se cambia por un arquito de tres puntos (antes de la
   * esquina, su punto medio jalado hacia ella y después), sólo si esos puntos están libres (nunca se mete a un mueble).
   */
  _suavizarRuta(c, x0, y0, ruta) {
    if (!ruta || ruta.length < 2 || reducido()) return ruta;
    const pts = [[x0, y0], ...ruta], out = [];
    for (let i = 1; i < pts.length; i++) {
      const P = pts[i];
      if (i === pts.length - 1) { out.push(P); break; }
      const A = pts[i - 1], B = pts[i + 1], l1 = Math.hypot(P[0] - A[0], (P[1] - A[1]) * 1.6), l2 = Math.hypot(B[0] - P[0], (B[1] - P[1]) * 1.6);
      const cr = Math.min(30, l1 * 0.45, l2 * 0.45);
      if (cr < 8) { out.push(P); continue; }
      const a = [P[0] + ((A[0] - P[0]) * cr) / l1, P[1] + ((A[1] - P[1]) * cr) / l1], b = [P[0] + ((B[0] - P[0]) * cr) / l2, P[1] + ((B[1] - P[1]) * cr) / l2];
      const mid = [(a[0] + b[0]) / 4 + P[0] / 2, (a[1] + b[1]) / 4 + P[1] / 2];
      const libre = [a, mid, b].every(([x, y]) => { try { return this.nav.libreEn(c, x, y); } catch (e) { return false; } });
      if (libre) out.push(a, mid, b); else out.push(P);
    }
    return out;
  }
  _caminar(m, gx, y, luego = null, ya = false, tramo = false, viaje = null, ultimo = true) {
    // (Fase 80) Si estaba sentado o acostado (de bulto), primero se para de verdad (y da sus pasitos para enfrente);
    // luego sí camina. Si mientras le das otra orden, al terminar de pararse va a la última.
    if (!ya && !tramo && m._3d && m.mueble && !m._3dLevantado && !reducido() && nivel(this.gfx) >= 1 && POSE_3D.has(m.accion) && (m.accion === "sentado" || m.accion === "dormido")) {
      m._trasLevantar = () => this._caminar(m, gx, y, luego, ya, tramo, viaje, ultimo);
      if (m._levantando) return;
      m._levantando = true;
      const S = m._3d;
      this._levantar3d(m).finally(() => {
        m._levantando = false;
        const sigue = m._trasLevantar; m._trasLevantar = null;
        if (!this.vivo || !sigue) return;
        // El de siempre aparece justo donde terminó de pararse (sin resbalarse desde el asiento).
        if (m._3d === S && m._lugarDe) { m._3dLevantado = true; this._deGolpe(m); m.gx = m._lugarDe.lx; m.y = m._lugarDe.ly; m.n.style.transitionDuration = "0s"; this._ponerMono(m, m.gx, m.y); void m.n.offsetWidth; }
        sigue();
      });
      return;
    }
    if (m._levantando) { m._trasLevantar = null; m._levantando = false; m._t3 = (m._t3 || 0) + 1; }
    clearTimeout(m.tc); clearInterval(m.tp); clearTimeout(m.tGiro);
    // (Fase 65) Si estaba sentado, primero baja del asiento por el lado por donde llegó (no lo atraviesa).
    if (m.mueble && m._lugarDe && !ya && !tramo) { m.gx = m._lugarDe.lx; m.y = m._lugarDe.ly; }
    if (!tramo) m._lugarDe = m.mueble ? m._lugarDe : null;
    this._pose(m, "");
    m.n.classList.remove("entra");
    gx = lim(gx, 24, ANCHO - 24); y = lim(y, FONDO, m._cruza ? MAPA.alto + 30 : frenteDe(enCuarto(gx).c));
    // (Fase 77) Si iba a medio paso y le das otra orden, parte de donde DE VERDAD está (lo que se ve), no de la meta
    // a la que iba: antes la ruta y la velocidad se calculaban desde la meta vieja y se veía un jalón.
    if (!tramo && !ya) this._dondeVa(m);
    const ci = enCuarto(m.gx).c, cf = enCuarto(gx).c;
    if (!tramo && !ya) {
      m.tkPuerta = (m.tkPuerta || 0) + 1; m._cruzando = false;   // (si iba cruzando una puerta, se cancela)
      // (Todo el viaje decide una vez si va corriendo: no cambia de caminar a correr en cada tramo.)
      // (Fase 68) Sólo trota en los viajes largos de verdad (cambiar de cuarto ya no lo hace correr).
      if (!viaje) { viaje = { corre: !!m._trote || Math.hypot(gx - m.gx, (y - m.y) * 1.6) > TROTE_DESDE, pasos: 0, embiste: !!m._embiste }; m.meta = { gx, y }; m._trote = false; m._embiste = false; }
      viaje.pasos++;
      // (Fase 63) A otro cuarto: camina a la primera puerta del camino, la cruza y del otro lado sigue.
      if (ci !== cf) {
        m._enRuta = true;   // (a tu amorcito le llega a DÓNDE vas, no la puerta por la que pasas)
        const p = viaje.pasos <= 10 ? this.puertasN.siguiente(ci, cf) : null;
        if (p) return this._caminarAPuerta(m, p, () => this._caminar(m, gx, y, luego, false, false, viaje), viaje);
        return this._caminar(m, gx, y, luego, true, false, viaje);   // (no hay puerta hacia allá: aparece de una vez)
      }
      // (Fase 63) En el mismo cuarto: la ruta que rodea los muebles (nunca los atraviesa ni se sube), tramo por tramo.
      // (Fase 123) Las esquinas de la ruta, redondeadas (cuando hay lugar): ya no gira de golpe en cada vuelta.
      const ruta = this._suavizarRuta(ci, m.gx, m.y, this.nav.ruta(ci, m.gx, m.y, gx, y));
      // (Fase 68) Cuándo llega al final de TODO el camino (no sólo del primer tramo): así lo que hace al llegar (empujar
      // el columpio, abrazar…) se ve a su tiempo en el teléfono de tu amorcito.
      {
        const v0 = (this.traes?.activo ? VEL_TRAES : viaje.corre ? VEL_TROTE : VEL_PASO) * (!this.traes?.activo && m.n.classList.contains("n-sueno") ? 0.7 : 1);
        let tot = 0, px = m.gx, py = m.y;
        for (const [rx, ry] of ruta.length ? ruta : [[gx, y]]) { tot += Math.max(0.18, Math.hypot(rx - px, (ry - py) * 1.6) / v0) + 0.03; px = rx; py = ry; }
        m.llegaFin = performance.now() + (tot + (FRENADA + (m.n.classList.contains("camina") ? 0 : ARRANQUE)) / v0) * 1000;   // (frenar y arrancar cuestan un trechito más)
      }
      if (ruta.length > 1) {
        m._enRuta = true;
        const ir = (i) => { const fin = i === ruta.length - 1; this._caminar(m, ruta[i][0], ruta[i][1], fin ? () => { m._enRuta = false; luego?.(); } : sigueTramo(() => ir(i + 1)), false, true, viaje, fin); };
        return ir(0);
      }
      [gx, y] = ruta[0] || [gx, y];
      m._enRuta = false;
    }
    if (ya && m === this.yo && cf !== this.vistaCuarto) this._mostrarCuarto(cf, gx);
    // (Al caminar se sueltan los gestos y lo que hacía con las manos: así los brazos nunca se quedan en un loop raro.)
    this._limpiarGestos(m); clearTimeout(m.ttoca);
    const dx = gx - m.gx, dy = y - m.y, d = Math.hypot(dx, dy * 1.6);
    // (Fase 63) De lado si va más de lado; hacia el fondo, de espaldas; hacia ti, de frente.
    const deLado = Math.abs(dx) >= Math.abs(dy) * 1.1, atras = !deLado && dy < -2;
    if (deLado && Math.abs(dx) > 2) this._mirar(m, dx);
    // (Cerquita camina; lejos, corre. Jugando a las traes, los dos igual de rápido. Con sueño, más lento.)
    // (Fase 68) A paso de verdad: caminando siempre igual (no más rápido mientras más lejos) y, en los viajes largos,
    // un trotecito; nunca a toda velocidad. Así el jardín se siente grande.
    const corre = !this.traes?.activo && (viaje ? viaje.corre : d > TROTE_DESDE);
    const lento = !this.traes?.activo && m.n.classList.contains("n-sueno") ? 0.7 : 1;
    const vel = (this.traes?.activo ? VEL_TRAES : corre ? VEL_TROTE : VEL_PASO) * lento;
    // (Fase 68) Frenar de verdad: llega a su paso parejo y sólo en los últimos pasitos frena suave (antes la curva de
    // frenado aceleraba a la mitad para llegar a tiempo y se veía un jaloncito).
    // (Fase 123) Arrancar de verdad: si estaba quieto, los primeros pasitos aceleran (de cero a su paso, con la curva de
    // una aceleración pareja) en lugar de salir ya a toda su velocidad.
    // (Fase 123) Donde se puede, el tramo entero es UNA transición con su perfil de verdad (paso.js): arranca desde
    // quieto acelerando parejo, sigue a su paso y, si es el último, frena parejo. Sin relojes de por medio, así no se
    // queda parado entre el arranque, el camino y el frenado aunque el teléfono vaya ocupado.
    const debeArrancar = !ya && !reducido() && !this.traes?.activo && !m.n.classList.contains("camina") && !!viaje && !viaje.arranco;
    let perfil = null;
    if (LINEAL) {
      const arr = debeArrancar && d > 8, fre = ultimo && !ya && !reducido() && d > 8;
      if (arr) viaje.arranco = true;
      if (arr || fre) perfil = perfilPaso(d, vel, arr, fre);
    } else {
      if (debeArrancar && d > 70) {
        viaje.arranco = true;
        const q = ARRANQUE / d, px = m.gx + (gx - m.gx) * q, py = m.y + (y - m.y) * q;
        m._arranca = true;
        return this._caminar(m, px, py, sigueTramo(() => this._caminar(m, gx, y, luego, false, true, viaje, ultimo)), false, true, viaje, false);
      }
      if (ultimo && !ya && !reducido() && !this.traes?.activo && d > 96) {
        const q = FRENADA / d, px = gx - (gx - m.gx) * q, py = y - (y - m.y) * q;
        return this._caminar(m, px, py, sigueTramo(() => this._caminar(m, gx, y, luego, false, true, viaje, true)), false, true, viaje, false);
      }
    }
    const frena = !perfil && ultimo && !ya && !reducido() && d > 8, arranca = !perfil && !frena && !!m._arranca && !ya && !reducido();
    m._arranca = false;
    const s = ya || reducido() ? 0 : perfil ? Math.max(0.12, perfil.T) : frena || arranca ? Math.max(arranca ? 0.12 : 0.3, (2 * d) / vel) : Math.max(0.18, d / vel);
    m.n.classList.toggle("corre", corre && s > 0.2);
    m.n.style.transitionDuration = s + "s";
    // (La curva de frenar es 1 − (1 − t)²; la de arrancar, t²: las dos exactas, así los pies no se resbalan.)
    m.n.style.transitionTimingFunction = perfil ? perfil.css : frena ? "cubic-bezier(.33, .67, .67, 1)" : arranca ? "cubic-bezier(.33, 0, .67, .33)" : "linear";
    m.n.style.zIndex = zMono(Math.max(m.y, y));
    // (Fase 68) Lo chiquito del piso por donde pasa se patea.
    if (m === this.yo && s > 0.15 && !ya) this.fisica?.tramo(m, m.gx, m.y, gx, y, s, corre);
    // ((Fase 115) Con la escala de su hondura al salir y al llegar: su dibujo se achica o crece en el camino y el paso
    // del pie se mide en pixeles de su dibujo.)
    m._paso = { gx0: m.gx, y0: m.y, gx1: gx, y1: y, t0: performance.now(), ms: s * 1000, frena, arranca, curva: perfil && s > 0 ? perfil.pts : null, e0: parseFloat(m.n.style.getPropertyValue("--prof")) || 1 };
    this._ponerMono(m, gx, y);
    m._paso.e1 = parseFloat(m.n.style.getPropertyValue("--prof")) || 1;
    m.gx = gx; m.y = y;
    m.llega = performance.now() + s * 1000;
    if (ultimo) m.llegaFin = m.llega;
    m.n.classList.toggle("lado", s > 0.2 && deLado);
    m.n.classList.toggle("atras", s > 0.2 && atras);
    if (s > 0.2) {
      // (Fase 64) Al arrancar, un apachurradito de impulso (sin brincos).
      if (!m.n.classList.contains("camina") && !m.n.classList.contains("px") && !reducido() && nivel(this.gfx) >= 1) m.caja.animate([{ scale: "1 1" }, { scale: "1.05 .94", offset: 0.45 }, { scale: "1 1" }], { duration: 200, easing: "ease-out" });
      m.n.classList.add("camina");
      // (Fase 113) Al monito de pixel le suenan los pasos desde su animación (cuando el pie toca el piso).
      if ((!m.n.classList.contains("px") || reducido()) && (m.quien === "yo" || this._visible(m))) { let i = 0; clearInterval(m.tp); m.tp = setInterval(() => this.sonar(this.pisada(m, i++ % 2), { volumen: m.quien === "yo" ? 0.9 : 0.5, gx: m.gx }), corre ? 300 : 400); }
    }
    // (Fase 123) Si el camino sigue en otro tramo, el que sigue sale tantito ANTES de que éste acabe (desde donde va de
    // verdad): antes se quedaba parado un ratito entre tramo y tramo (los 30 ms de margen más lo que se atrasa el reloj)
    // y, con las esquinas redondeadas y el arranque, se veían jaloncitos.
    const encadena = !!luego?.sigue && s > 0.1;
    m.tc = setTimeout(() => {
      if (encadena) { this._dondeVa(m); this._sombra(m); return luego(); }
      const iba = m.n.classList.contains("camina");
      clearInterval(m.tp); m.n.style.zIndex = zMono(y);
      if (ultimo) {
        m.n.classList.remove("camina", "corre");
        // Al llegar: un rebotito de frenar y, tantito después, voltea suave a verte de frente.
        if (iba && !reducido()) { m.n.classList.remove("llega"); void m.n.offsetWidth; m.n.classList.add("llega"); setTimeout(() => m.n.classList.remove("llega"), 380); }
        m.tGiro = setTimeout(() => this._orientar(m, "frente"), 160);
        if (m.quien === "yo") this._flechaN?.classList.remove("ver");
        // (Fase 68) Si iba corriendo contra la pared: ¡pum!; si hay vidrios cerquita, avisa.
        if (m === this.yo) this.fisica?.llegar(m, !!viaje?.embiste && corre && iba);
      }
      this._sombra(m);
      luego?.();
    }, encadena ? Math.max(0, s * 1000 - 24) : s * 1000 + 30);
    if (m.quien === "yo" && !ya) this._seguir(gx);
  }
  /** (Fase 77) Dónde está el monito ahorita mismo si va a medio paso (el paso es una transición de CSS: su posición
   *  guardada ya es la meta). Se deja `m.gx`/`m.y` en lo que se ve, para que la siguiente orden salga de ahí. */
  _dondeVa(m) {
    const P = m._paso;
    if (!P) return;
    const t = performance.now() - P.t0;
    if (t >= P.ms || P.ms <= 0) { m._paso = null; return; }
    const q = qPaso(P, t / P.ms);   // (con la curva del tramo: parejo, arrancando, frenando o las tres)
    m.gx = P.gx0 + (P.gx1 - P.gx0) * q; m.y = P.y0 + (P.y1 - P.y0) * q;
    m._paso = null;
  }
  /** (Fase 63) Voltear con un giro suavecito (no de golpe): de frente, de espaldas o de lado. */
  _orientar(m, hacia) {
    clearTimeout(m.tGiro);
    const antes = m.n.classList.contains("atras") ? "atras" : m.n.classList.contains("lado") ? "lado" : "frente";
    if (antes === hacia) return;
    m.n.classList.toggle("atras", hacia === "atras"); m.n.classList.toggle("lado", hacia === "lado");
    if (!reducido() && nivel(this.gfx) >= 1 && !m.n.classList.contains("px")) m.caja.animate([{ scale: "0.86 1" }, { scale: "1 1" }], { duration: 170, easing: "cubic-bezier(.3,.8,.4,1)" });
  }
  /** Lo que está encima de una mesa (no estorba en el piso). */
  _esEncima(r) { return puedeSubir(r.d) && !!this._encima(r.gx, r.o.y, r.o.id); }
  /** (Fase 98) Qué plazas de un mueble de código están ocupadas (para que se hundan y empujen sus almohadas). */
  _plazasDe(r) {
    const o = [];
    for (const m of [this.yo, this.suyo]) {
      // (Fase 115) Mientras todavía no se sienta de veras (va llegando) o ya se bajó, el cojín no lleva su peso.
      if (!m?.mueble || m.accion !== "sentado" || m._apoyado === false) continue;
      const [id, jx] = m.mueble.split(":");
      const l = id === r.o.id ? r.d.lugares?.[+jx] : null;
      if (l) o[l.slot ?? +jx] = true;
    }
    for (let i = 0; i < 3; i++) o[i] = !!o[i];
    return o;
  }
  _pose(m, pose, mueble = "", z = null) {
    if (m._3d && (pose !== m.accion || mueble !== m.mueble)) this._quitar3d(m, !!pose === false);
    const antes = m.mueble;
    m.accion = pose; m.mueble = mueble;
    // (Fase 103) Al pararse, la próxima vez se sienta normal (y ya no se acomoda solito aquí).
    if (!pose) { m._postura = "normal"; m._posturaElegida = false; clearTimeout(m._tAcomodo); }
    // (Fase 98) Un mueble de código (el sofá) se entera de que te sentaste o te paraste.
    if (antes !== mueble) for (const mb of [antes, mueble]) { const r = mb ? this.objs.get(mb.split(":")[0]) : null; if (r?.d?.codigo?.asientos) this.codigo?.avisar(r.o.id); }
    m.n.classList.remove(...POSES); if (!pose) m.n.classList.remove("por-acostarse");
    if (pose) m.n.classList.add(pose);
    if (z != null) m.n.style.zIndex = z;
    // (En la hamaca se acomoda en la curva de la tela, más chiquito y meciéndose.)
    m.n.classList.toggle("en-hamaca", pose === "dormido" && this.objs.get(mueble.split(":")[0])?.d.k === "hamaca");
    if (pose === "dormido") { m.globo.hidden = false; m.globo.textContent = "z z z"; m.globo.classList.add("zzz"); }
    else if (m.globo.classList.contains("zzz")) { m.globo.classList.remove("zzz"); m.globo.hidden = true; }
    this._marcarOcupados?.();
  }
  /** Llevar a un monito a un lugar de un mueble (caminando, o de una vez). */
  _irLugar(m, r, jx, ya = false) {
    const l = r.d.lugares?.[jx];
    if (!l) return Promise.resolve(false);
    // (Fase 64) Si la cosa está girada, el asiento gira con ella y el monito mira hacia donde mira el mueble.
    // (Fase 65) Llega por el lado hacia donde mira el asiento, se voltea de espaldas a él y se sienta (bajando, con su
    // apachurradito); con más estatura, la cadera queda igual en el asiento y las piernas cuelgan más.
    const sx = r.o.f ? -1 : 1, G = lugarGirado(l, this._giro(r.d, r.o), sx), gx = r.gx + G.dx;
    const esc = cuarto(r.o.c).afuera ? 1 : escala3d(r.o.c, r.o.y), ySit = r.o.y + G.dy + ((m.alto || 1) - 1) * 47 * esc;
    const sienta = l.pose === "sentado", orden = ++m.orden;
    // (Fase 128) Mientras camina se va preparando su cuerpo de bulto y el mueble: así al llegar se acomoda sin esperas.
    if (!ya && POSE_3D.has(l.pose)) Promise.all([modelo3d(m.ropa), vistaGirada(this._dMedible(r), r.o.e, colorDe(r.d, r.o.e), this._giro(r.d, r.o))]).catch(() => {});
    const [lx, ly] = this.nav.libre(r.o.c, gx + (sienta ? G.llega[0] : 0), lim(r.o.y + (sienta ? G.llega[1] : 22), FONDO, frenteDe(r.o.c)));
    return new Promise((ok) => {
      this._caminar(m, lx, ly, () => {
        if (m.orden !== orden || !this.vivo || !this.objs.has(r.o.id)) return ok(false);
        clearTimeout(m.tGiro);
        // (Fase 65) Con la escoba en la mano no se sienta nadie: la deja recargada junto (y luego la vuelve a agarrar).
        if (m === this.yo && !ya && COSAS_MANO[m.lleva]?.larga && l.pose !== "cocinando") this.soltar(false, r);
        m._lugarDe = { lx, ly };
        m.n.classList.toggle("atras", sienta && G.cara === "atras"); m.n.classList.toggle("lado", sienta && (G.cara === "der" || G.cara === "izq"));
        if (G.mira) this._mirar(m, G.mira);
        // (Fase 66) Cocinando en una estufa girada: de cara a la estufa (de lado, o del otro lado viéndote a ti).
        if (l.pose === "cocinando" && G.cara !== "frente") { m.n.classList.toggle("lado", G.cara !== "atras"); if (G.cara !== "atras") this._mirar(m, G.cara === "der" ? -1 : 1); }
        // (Fase 73) De frente, quien cocina se para a un ladito de la estufa, de perfil y mirándola: así se ven la
        // lumbre, el humo y lo que se está cocinando (antes se paraba enfrente y lo tapaba todo).
        else if (l.pose === "cocinando" && l.lado) { m.n.classList.add("lado"); this._mirar(m, G.dx < 0 ? 1 : -1); }
        m.n.style.transitionDuration = ya || reducido() ? "0s" : ".42s";
        if (!ya && !reducido() && sienta) { m.n.classList.remove("sentandose"); void m.n.offsetWidth; m.n.classList.add("sentandose"); setTimeout(() => m.n.classList.remove("sentandose"), 500); }
        m.y = ySit; this._ponerMono(m, gx, ySit, r.o.y);
        const zo = parseInt(r.n.style.zIndex, 10) || 0, z = (sienta || l.pose === "cocinando") && G.cara === "atras" ? zo - 1 : sienta && G.cara !== "frente" ? zo + 1 : l.z != null ? zo + l.z : Math.round(ySit);
        m._apoyado = !(sienta && !ya && !reducido() && nivel(this.gfx) >= 1);
        // (Fase 128) Y si todavía falta tantito, espera de pie (antes aparecía de golpe ya acostado, y luego se levantaba a acostarse).
        m.n.classList.toggle("por-acostarse", !ya && !reducido() && l.pose === "dormido" && nivel(this.gfx) >= 1);
        this._pose(m, l.pose, `${r.o.id}:${jx}`, z);
        // (Fase 66) Sentado, acostado, en la tina o en el columpio: el monito de bulto, adentro del mueble.
        // (Fase 129) Ya estaba ahí al abrir: mientras se arma, no se asoma el monito plano (antes parpadeaba).
        if (POSE_3D.has(l.pose) && ya && !m.n.classList.contains("en3d")) { m.n.classList.add("armando3d"); clearTimeout(m._tArma); m._tArma = setTimeout(() => m.n.classList.remove("armando3d"), 2600); }
        if (POSE_3D.has(l.pose)) this._sentar3d(m, r, jx, ya);
        ok(true);
      }, ya);
    });
  }
  /* ── (Fase 66) El monito de bulto (monito3d.js): se sienta, se acuesta o se baña en el mueble, con el ángulo del
     mueble, y va ADENTRO de su dibujo (lo de enfrente del mueble lo tapa pixel por pixel). Al llegar, unos cuadritos
     de transición (se agacha y se sienta; se sienta en la orilla y se acuesta); al pararse, al revés. ── */
  async _sentar3d(m, r, jx, ya = false) {
    const l = r.d.lugares?.[jx], tk = (m._t3 = (m._t3 || 0) + 1), clave = `${r.o.id}:${jx}`;
    if (!l) return;
    try {
      const g = this._giro(r.d, r.o);
      const [M, vg] = await Promise.all([modelo3d(m.ropa), vistaGirada(this._dMedible(r), r.o.e, colorDe(r.d, r.o.e), g)]);
      if (m._t3 !== tk || m.mueble !== clave || !this.objs.has(r.o.id) || !this.vivo) return;
      const v = vg && !vg.plano ? vg : null, cel = CEL3D * (m.alto || 1), enCama = this.cama.es(r) && !!v; let L = lugar3d(M, r.d, l, jx, v, cel);
      // (Fase 103) Su postura (piernas cruzadas, recargado en el brazo…): se sienta normal y luego se acomoda así.
      // (Fase 103) Si el otro estaba acostado a lo largo (o de lado) en este mueble, se acomoda para hacerle lugar.
      const otro = m === this.yo ? this.suyo : this.yo;
      if (otro?._3d?.r?.o.id === r.o.id && ["acostado", "lado"].includes(otro._postura) && (r.d.lugares?.length || 0) >= 2) this.postura(otro, "normal", otro._posturaElegida);
      if (m._posturaRemota) { m._postura = m._posturaRemota; m._posturaElegida = m._postura !== "normal"; m._posturaRemota = null; }
      const Lv = !enCama && m._postura && m._postura !== "normal" ? lugar3d(M, r.d, l, jx, v, cel, m._postura, this._libreJunto(m, r, jx)) : L;
      m._3d = { r, jx, M, v, g, cel, L, Lv, clave: JSON.stringify(m.ropa) + (m.alto || 1) };
      if (enCama) { const S = m._3d, antes = ya ? S.r && m._carril : null; L = S.L = S.Lv = this.cama.lugar(S, L, antes || this.cama.carrilDe(m, r, ya), m._postura || "ladito"); m._carril = L.carril; }
      m.n.classList.add("en3d"); m.n.classList.remove("por-acostarse", "armando3d");
      // (Fase 80) Sentarse o acostarse de verdad: se da la vuelta donde llegó, da pasitos para atrás hasta la orilla,
      // se agacha y baja hasta el asiento (y en la cama, se acuesta de ladito), y se acomoda.
      const sigue = () => m._t3 === tk && m.mueble === clave, anima = !ya && !reducido() && nivel(this.gfx) >= 1;
      const sec = anima ? this._secuencia3d(m, m._3d) : null;
      const conPose = (P) => (L.geo && m.accion === "sentado" ? { ...P, hunde: 0.6 } : P);
      m._3dOcupado = true;
      if (enCama) {
        // (Fase 128) A la cama se mete de verdad: destapa, se sienta, se acuesta, se tapa y se acurruca (cama.js).
        if (sec) { if (!(await this.cama.entrar(m, sec, sigue))) return; L = m._3d.L; }
        else { const o = this.cama.junto(m, r); this.cama.abrir(r, L.carril === "solo" ? 2 : L.carril === "atras" ? 1 : 0, L.orilla, 0); if (o && o._3d.L.carril === "solo") this.cama.recorrer(o, L.carril === "atras" ? "delante" : "atras", true); m._despierto = 0; }
        if (!sigue()) return;
        this._cuadro3d(m, L.pose, L.ancla, L.ancla3d, L.yaw); m._3dOcupado = false; m._3dBase = [L.pose, L.ancla, L.ancla3d, L.yaw];
        if (!reducido() && nivel(this.gfx) >= 1) this._sueno3d(m, tk); else this._parpadeo3d(m, tk);
        return;
      }
      if (sec?.cerca) {
        // (Fase 114) Camina hasta la orilla, se voltea y se sienta con su pista (sentarse.js): preparación, impulso o
        // bajada, el sentón, acomodarse y la postura final; luego, si escogió otra postura, se pasa a ella.
        if (!(await this._reproducir3d(m, [...sec.aSilla, [POSES3D.parado, sec.S1, "cadera", L.yaw, 0]], sigue))) return;
        const pi = pistaSentarse(M, L, cel, sec.S1);
        // (Al caer en el cojín, el sofá de código hunde su cojín: ahí empieza a pesar.)
        pi.marcas = [[pi.tContacto, () => { m._apoyado = true; this._avisarAsiento(r); }]];
        if (!(await this._pista3d(m, pi, sigue))) return;
        if (Lv !== L && !(await this._reproducir3d(m, [[conPose(L.pose), L.ancla, L.ancla3d, L.yaw, 200], ...this._entre3d(m._3d, L, Lv), [conPose(Lv.pose), Lv.ancla, Lv.ancla3d, Lv.yaw, 0]], sigue))) return;
      } else {
        const cuadros = sec ? sec.llegar : [];
        if (Lv !== L && cuadros.length) cuadros.push([L.pose, L.ancla, L.ancla3d, L.yaw, 260], ...this._entre3d(m._3d, L, Lv));
        cuadros.push([conPose(Lv.pose), Lv.ancla, Lv.ancla3d, Lv.yaw, 0]);
        if (cuadros.length) cuadros[cuadros.length - 1] = [...cuadros[cuadros.length - 1].slice(0, 4), 0];
        if (!(await this._reproducir3d(m, cuadros, sigue))) return;
      }
      m._3dOcupado = false; m._3dBase = [conPose(Lv.pose), Lv.ancla, Lv.ancla3d, Lv.yaw]; if (m.accion === "dormido") m._despierto = ya ? 0 : performance.now() + 4600;
      if (m._apoyado === false) { m._apoyado = true; this._avisarAsiento(r); }
      if (m.accion === "sentado" && L.geo && !reducido() && nivel(this.gfx) >= 1) this._vida3d(m, tk);
      else if (m.accion === "dormido" && !reducido() && nivel(this.gfx) >= 1) this._sueno3d(m, tk);
      else this._parpadeo3d(m, tk);
      this._acomodo3d(m, tk);
    } catch (e) { if (m._t3 === tk) { m.n.classList.remove("en3d", "por-acostarse", "armando3d"); m._3d = null; m._img3d?.remove(); } }
  }
  /** (Fase 115) Un asiento de código (el sofá esmeralda) también se mide: su foto como dibujo quieto (la foto lleva una
   *  clase y se tomaba por «viva», así que su volumen salía plano: el monito no se podía apoyar y quedaba flotando
   *  encima, en la orilla), con forma de asiento y la altura del cojín que dice el mismo sofá (getSeatAnchors). Si
   *  todavía no hay foto, como antes. */
  _dMedible(r) {
    const d = r.d;
    if (!d.codigo?.asientos || !d.lugares?.length) return d;
    const arte = (e, C) => d.arte({ ...(e || {}), giro: 0 }, C).replace(/ class="cod-foto"/, "");
    if (!/<image/.test(arte(r.o.e))) return d;
    return { ...d, k: d.k + "~asiento", forma: "asiento", asiento: Math.min(...d.lugares.map((l) => d.h + (l.dy || 0) - 34)), arte };
  }
  /** (Fase 103) ¿Ese punto de la pantalla cae en el monito de bulto (en un pixel suyo, no en lo transparente)? */
  _tocaBulto(m, x, y) {
    const n = m._img3d, cv = m._img3dCv;
    if (!n?.isConnected || !cv) return false;
    const R = n.getBoundingClientRect();
    if (x < R.left || y < R.top || x > R.right || y > R.bottom || !R.width) return false;
    try {
      const i = Math.floor(((x - R.left) / R.width) * cv.width), j = Math.floor(((y - R.top) / R.height) * cv.height);
      for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2]]) { const px = cv.getContext("2d").getImageData(Math.max(0, Math.min(cv.width - 1, i + a)), Math.max(0, Math.min(cv.height - 1, j + b)), 1, 1).data; if (px[3] > 200) return true; }
    } catch (e) { return false; }
    return false;
  }
  /** (Fase 103) ¿Está libre el otro lugar de este mueble (para acostarse a lo largo del sofá)? */
  _libreJunto(m, r, jx) {
    const otro = m === this.yo ? this.suyo : this.yo;
    return !(otro?.mueble?.startsWith(r.o.id + ":") || otro?.destino?.startsWith(r.o.id + ":")) || otro?.mueble === `${r.o.id}:${jx}`;
  }
  /** (Fase 103) Los cuadritos para pasar de una postura a otra, ya sentado: se mueve poquito a poco (si cambia hacia
   *  dónde ve o se acuesta, primero se endereza). [pose, ancla, tipo de ancla, hacia dónde ve, ms] */
  _entre3d(S, de, a) {
    const { M, cel } = S, o = [], lerp = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t);
    const enCadera = (L) => (L.ancla3d === "centro" ? [L.ancla[0], L.ancla[1] + (M.cadera - M.centro) * cel, L.ancla[2]] : L.ancla);
    if (de.ancla3d !== a.ancla3d) {
      // Acostarse a lo largo (o levantarse de ahí): se va recostando de ladito, como en la cama.
      const baja = a.ancla3d === "centro", L1 = baja ? de : a, L2 = baja ? a : de, R = L2.pose.rodar || 90;
      const C0 = [L1.ancla[0], L1.ancla[1] - (M.cadera - M.centro) * cel, L1.ancla[2]], hacia = (t) => lerp(C0, L2.ancla, t);
      const f = [[{ ...POSES3D.medio, rodar: R * 0.25, tronco: 12 }, hacia(0.3), "centro", 0, 90], [{ ...POSES3D.medio, rodar: R * 0.55 }, hacia(0.62), "centro", 0, 90], [{ ...L2.pose, rodar: R * 0.85 }, hacia(0.9), "centro", 0, 80]];
      return baja ? f : f.reverse();
    }
    const A0 = enCadera(de), A1 = enCadera(a), y0 = de.yaw || 0, y1 = a.yaw || 0;
    for (const t of [0.2, 0.45, 0.7, 0.9]) {
      const e = t * t * (3 - 2 * t), alza = Math.sin(Math.PI * t) * (y0 !== y1 ? 1.6 : 0.5) * cel;
      const p = lerp(A0, A1, e); p[1] -= alza;
      o.push([mezclaPose(de.pose, a.pose, e), p, de.ancla3d, y0 + (y1 - y0) * e, 75]);
    }
    return o;
  }
  /** (Fase 103) Cambiar de postura ya sentado (desde su menú, o solito de vez en cuando). */
  async postura(m, k, elegida = false) {
    if (m._3d && this.cama.es(m._3d.r) && m.accion === "dormido") {   // (Fase 128) en la cama
      if (elegida) m._posturaElegida = true; const o = this.cama.junto(m, m._3d.r);
      if (k === "abraza" && o && o._postura !== "abraza") this.cama.postura(o, "abraza"); else if (k !== "abraza" && o?._postura === "abraza") this.cama.postura(o, "ladito");
      const p = this.cama.postura(m, k); if (m === this.yo && elegida) this._mandarYo({ postura: m._postura }); return p;
    }
    m._postura = k; if (elegida) m._posturaElegida = k !== "normal";
    if (m === this.yo && elegida) this._mandarYo({ postura: k });
    const S = m._3d;
    if (!S || !m._3dUlt || m.accion !== "sentado") return;
    const l = S.r.d.lugares?.[S.jx];
    const Lv = k === "normal" ? S.L : lugar3d(S.M, S.r.d, l, S.jx, S.v, S.cel, k, this._libreJunto(m, S.r, S.jx));
    const de = { pose: m._3dUlt[0], ancla: m._3dUlt[1], ancla3d: m._3dUlt[2], yaw: m._3dUlt[3] };
    S.Lv = Lv; m._postura = Lv.postura || k;
    const tk = m._t3, cuadros = reducido() ? [] : this._entre3d(S, de, Lv);
    // (Fase 114) Con su sentón (si es un asiento medido): la sombrita de contacto y lo hundido siguen igual.
    const fin = S.L.geo ? { ...Lv.pose, hunde: 0.6 } : Lv.pose;
    // (Fase 107) Desde donde estaba (ese también es un cuadro: así el primer paso no brinca).
    cuadros.unshift([de.pose, de.ancla, de.ancla3d, de.yaw, 60]);
    cuadros.push([fin, Lv.ancla, Lv.ancla3d, Lv.yaw, 0]);
    // (Mientras cambia de postura, su «vida» de sentado espera; al terminar, sigue desde la postura nueva.)
    m._3dOcupado = true;
    try { await this._reproducir3d(m, cuadros, () => m._t3 === tk && m._3d === S && this.vivo); }
    finally { if (m._3d === S) { m._3dOcupado = false; m._3dBase = [fin, Lv.ancla, Lv.ancla3d, Lv.yaw]; } }
  }
  /** (Fase 103) Las posturas que se pueden en el lugar donde está sentado (para su menú). */
  posturasDe(m) {
    if (m.accion === "dormido") return this.cama.posturasDe(m);
    const S = m._3d;
    if (!S || m.accion !== "sentado") return [];
    const L = S.Lv || S.L;
    const ocupa = (k) => k === "acostado" || (k === "lado" && (S.r.d.lugares?.length || 0) >= 2);
    return (L.posturas || S.L.posturas || []).filter((k) => k !== (m._postura || "normal") && (!ocupa(k) || this._libreJunto(m, S.r, S.jx)));
  }
  /** (Fase 103) Sentado un ratito, se acomoda solito (cruza la pierna, se recarga, se estira…) y luego vuelve; si tú
   *  escogiste la postura, ésa se queda. */
  _acomodo3d(m, tk) {
    clearTimeout(m._tAcomodo);
    m._tAcomodo = setTimeout(() => {
      if (!this.vivo || m._t3 !== tk || !m._3d || m.accion !== "sentado" || reducido()) return;
      if (!m._posturaElegida) {
        const ops = (m._3d.L.posturas || []).filter((k) => !["lado", "acostado", m._postura || "normal"].includes(k));
        const k = (m._postura || "normal") !== "normal" || !ops.length ? "normal" : ops[Math.floor(Math.random() * ops.length)];
        this.postura(m, k).then(() => this._acomodo3d(m, m._t3));
      } else this._acomodo3d(m, tk);
    }, 12000 + Math.random() * 14000);
  }
  /**
   * (Fase 107) Reproduce los cuadros clave del monito de bulto CON todo lo de en medio: entre un cuadro y el siguiente
   * se mezclan la pose, el lugar y hacia dónde ve (con su suavizado: arranca y llega despacito), a lo que dé el
   * teléfono. Antes se veían sólo los cuadros clave, como diapositivas. En «Máximo rendimiento» (o con menos
   * movimiento), cuadro por cuadro como antes. Devuelve false si se interrumpió.
   */
  async _reproducir3d(m, cuadros, sigue) {
    const n = cuadros.length;
    if (!n) return true;
    const suave = nivel(this.gfx) >= 1 && !reducido();
    if (!suave || n === 1) {
      for (const c of cuadros) { if (!sigue()) return false; const t0 = performance.now(); this._cuadro3d(m, ...c); if (c[4]) await this.esperar(Math.max(16, c[4] - (performance.now() - t0))); }
      return true;
    }
    const T = [0];
    for (let i = 0; i < n - 1; i++) T.push(T[i] + Math.max(24, cuadros[i][4] || 62));
    const total = T[n - 1], t0 = performance.now(), cuadro = () => new Promise((ok) => requestAnimationFrame(ok));
    for (;;) {
      if (!sigue()) return false;
      const t = performance.now() - t0;
      if (t >= total) break;
      let i = 0;
      while (i < n - 2 && T[i + 1] <= t) i++;
      const a = cuadros[i], b = cuadros[i + 1], u = Math.min(1, (t - T[i]) / (T[i + 1] - T[i])), e = u * u * (3 - 2 * u);
      const mismo = a[2] === b[2], ancla = mismo ? a[1].map((x, k) => x + (b[1][k] - x) * e) : e < 0.5 ? a[1] : b[1];
      const ya = a[3] ?? m._3d?.L.yaw ?? 0, yb = b[3] ?? ya, dif = ((((yb - ya) % 360) + 540) % 360) - 180;
      m._entreCuadros = true;
      // (Fase 126) El pelo y la falda se quedan atrás de lo que se mueve (también al sentarse, girar y acostarse).
      const qa = arrastre(a[0], b[0], mismo ? (a[1][1] - b[1][1]) * 0.12 : 0); qa.lado = lim(qa.lado + dif * 0.012, -1.6, 1.6);
      try { this._cuadro3d(m, conArrastre(mezclaPose(a[0], b[0], e), qa, Math.sin(Math.PI * Math.min(1, u * 1.05))), ancla, mismo || e < 0.5 ? a[2] : b[2], ya + dif * e); } finally { m._entreCuadros = false; }
      await cuadro();
    }
    if (!sigue()) return false;
    this._cuadro3d(m, ...cuadros[n - 1]);
    if (cuadros[n - 1][4]) await this.esperar(cuadros[n - 1][4]);
    return true;
  }
  /** (Fase 114) Reproduce una pista de sentarse.js al tiempo real: cada cuadro se calcula entero (cada parte con su ritmo)
   *  y se dibuja hasta ~30 veces por segundo. Devuelve false si se interrumpió. */
  async _pista3d(m, pista, sigue) {
    m._3dAnima = true;
    try { return await this._pista3dCorre(m, pista, sigue); } finally { m._3dAnima = false; }
  }
  /** (Fase 115) El sofá de código se entera de quién pesa en él (hunde o suelta su cojín). */
  _avisarAsiento(r) { if (r?.d?.codigo?.asientos) this.codigo?.avisar(r.o.id); }
  async _pista3dCorre(m, pista, sigue) {
    const t0 = performance.now(), cuadro = () => new Promise((ok) => requestAnimationFrame(ok)), marcas = [...(pista.marcas || [])];
    let antes = -1e9;
    for (;;) {
      if (!sigue()) return false;
      const t = performance.now() - t0;
      for (let i = marcas.length - 1; i >= 0; i--) if (t >= marcas[i][0]) { try { marcas[i][1](); } catch (e) { /* nada */ } marcas.splice(i, 1); }
      if (t >= pista.dur) break;
      if (t - antes >= 33) {
        antes = t;
        const [p, a, a3, yw, cara] = pista.en(t);
        m._entreCuadros = true; m._cara3d = cara;
        try { this._cuadro3d(m, p, a, a3, yw); } finally { m._entreCuadros = false; m._cara3d = null; }
      }
      await cuadro();
    }
    if (!sigue()) return false;
    const [p, a, a3, yw] = pista.en(pista.dur);
    this._cuadro3d(m, p, a, a3, yw);
    return true;
  }
  /** (Fase 114) Sentado sigue vivo (sentarse.js: vidaSentado): respira con el pecho y los hombros, voltea, mueve las
   *  manos, columpia los pies, se ladea y se recorre tantito, parpadea (y si su amorcito está cerquita, a veces le
   *  sonríe). Sólo se vuelve a dibujar cuando algo cambió de verdad (y lo repetido sale de lo ya dibujado). */
  _vida3d(m, tk) {
    clearTimeout(m._tVida); clearTimeout(m._tParp);
    const S = m._3d;
    if (!S) return;
    const vida = vidaSentado((S.Lv || S.L).apoyo === "cuelga", S.cel), t0 = performance.now();
    let clave = "", sonrie = 0, parpAntes = false;
    const paso = () => {
      if (!this.vivo || m._t3 !== tk || !m._3d || m.accion !== "sentado") return;
      m._tVida = setTimeout(paso, document.hidden ? 700 : 80);
      if (document.hidden || m._3dOcupado || !m._3dBase || reducido()) return;
      const ahora = performance.now(), o = vida(ahora - t0), [P, A0, a3, yw] = m._3dBase, b = (k, d) => P[k] ?? P[d] ?? 0;
      // Al empezar un parpadeo, a veces mejor le sonríe a su amorcito (si está cerquita).
      if (o.cara && !parpAntes) { const otro = m === this.yo ? this.suyo : this.yo; if (otro && !otro.n.hidden && Math.hypot(otro.gx - m.gx, (otro.y - m.y) * 1.6) < 170 && Math.random() < 0.3) sonrie = ahora + 1600; }
      parpAntes = !!o.cara;
      const cara = m._habla || (ahora < sonrie ? "feliz" : o.cara);
      const p = {
        ...P, respira: o.respira, cabezaGiro: b("cabezaGiro") + o.cabezaGiro, cabezaX: b("cabezaX") + o.cabezaX, cabezaY: b("cabezaY") + o.cabezaY,
        brazoI: b("brazoI", "brazo") + o.brazoI, codoI: b("codoI", "codo") + o.codoI, brazoD: b("brazoD", "brazo") + o.brazoD, codoD: b("codoD", "codo") + o.codoD,
        rodilla: b("rodilla") + o.rodillaI, rodillaD: b("rodillaD", "rodilla") + o.rodillaD, ladeo: b("ladeo") + o.ladeo, tronco: b("tronco") + o.tronco,
      };
      const A = [A0[0] + o.x, A0[1], A0[2]], k = JSON.stringify(p) + "|" + cara + "|" + A[0];
      if (k === clave) return;
      clave = k; m._cara3d = cara;
      try { this._cuadro3d(m, p, A, a3, yw); } finally { m._cara3d = null; }
    };
    paso();
  }
  /** Un cuadrito del monito de bulto en su mueble. */
  _cuadro3d(m, pose, ancla, ancla3d, yaw = null) {
    const S = m._3d;
    if (!S) return;
    const { r, M, v, g, cel, L } = S, d = r.d;
    m._3dUlt = [pose, ancla, ancla3d, yaw ?? L.yaw];
    // La carita: dormido con los ojitos cerrados; en la tina y el columpio, feliz; si no, la de siempre (o la que toque
    // ahorita: un parpadeo, una sonrisa).
    // (Fase 80: mientras llega a la cama y se sienta en la orilla, todavía con los ojitos abiertos.)
    const cara = m._cara3d || m._habla || (m.accion === "dormido" ? (ancla3d === "centro" ? "dormido" : "normal") : m.accion === "banando" || m.accion === "columpio" ? "feliz" : "normal");
    const enCama = !!v && L.carril && this.cama.es(r), im = pintar3d(M, pose, { clave: S.clave, g, yaw: yaw ?? L.yaw, ancla, ancla3d, cel, vg: v, cara, tapas: enCama ? this.cama.tapasDe(m, r, g) : null, sop: L.sop, res: (S.Lv || L).res, sombra: !!L.sop, sinUrl: true, efimero: !!m._entreCuadros, gb: !!this.luz2d?.on });
    // (Fase 80) Parado enfrente del mueble (llegando o yéndose), va encima de lo de enfrente del mueble (la cobija de la
    // cama, la orilla de la tina): si no, la cobija le tapaba medio cuerpo aunque estuviera afuera.
    const frA = r.fr && !r.fr.hidden ? r.fr.querySelector(":scope > .ca-obj-arte") : null;
    const delante = !!frA && ancla3d === "cadera" && ancla[2] < -((v?.D ?? 20) * 4) / 2 + 1;
    const arte = delante ? frA : r.n.querySelector(":scope > .ca-obj-arte");
    if (!arte) return;
    let n = m._img3d;
    // (Fase 107) Un lienzo (se copia el cuadro directo, sin convertirlo en imagen a cada rato: así cabe ir cuadro por cuadro).
    if (!n) n = m._img3d = el("canvas.ca-mono-3d", { "aria-hidden": "true" });
    if (n.parentNode !== arte) arte.append(n);
    // (Fase 99) En un mueble de código vivo (el sofá): de frente el monito va encima de su marco; girado (de lado o de
    // espaldas), el marco va enfrente y su respaldo y descansabrazos lo tapan.
    if (d.codigo) r.n.classList.toggle("mono-enfrente", (((Math.round((g || 0) / 90) * 90) % 360) + 360) % 360 === 0);
    // De la vista del mueble (girada, o el dibujo de siempre) a la cajita del dibujo.
    const left = r.vg ? im.x + r.vg.ax : im.x + d.w / 2, top = r.vg ? im.y - r.vg.H * 4 + r.vg.ay : im.y - (v ? v.H * 4 : d.h) + d.h - (hondura(d) * ELEV_GIRO) / 2;
    if (n.width !== im.cv.width || n.height !== im.cv.height) { n.width = im.cv.width; n.height = im.cv.height; } else n.getContext("2d").clearRect(0, 0, n.width, n.height);
    n.getContext("2d").drawImage(this.luz2d?.on ? this.luz2d.sentado(m, im, r) : im.cv, 0, 0); m._img3dCv = im.cv;
    Object.assign(n.style, { left: left.toFixed(1) + "px", top: top.toFixed(1) + "px", width: im.w.toFixed(1) + "px", height: im.h.toFixed(1) + "px" });
    n.dataset.z = ancla[2].toFixed(1);
    // (Dos en el mismo mueble: el de más adelante va encima.)
    const otros = [...arte.querySelectorAll(":scope > .ca-mono-3d")];
    if (otros.length > 1) otros.sort((a, b) => +b.dataset.z - +a.dataset.z).forEach((x) => arte.append(x));
  }
  /** (Fase 67) Sentado parpadea cada ratito, y si su amorcito está cerquita a veces le sonríe. */
  /** (Fase 126) Dormido también está vivo: respira hondo y despacio (se le infla el pecho), de vez en cuando se acomoda
   *  (encoge o estira las piernas, mueve el brazo, se gira tantito) y a veces sonríe soñando. */
  _sueno3d(m, tk) {
    clearTimeout(m._tVida); clearTimeout(m._tParp);
    const t0 = performance.now(), dur = 4300 + Math.random() * 900, D = { muslo: 0, rodilla: 0, brazo: 0, codo: 0, rodar: 0, cabezaY: 0, voltea: 0 };
    let clave = "", zeta = 0, ronca = Math.random() < 0.4 ? t0 + 30000 : Infinity, parp = t0 + 2600, giro = 0, giroA = 0, giroT = 0, de = { ...D }, a = { ...D }, tA = 0, prox = t0 + 9000 + Math.random() * 9000, sonrie = 0;
    const paso = () => {
      if (!this.vivo || m._t3 !== tk || !m._3d || m.accion !== "dormido") return;
      m._tVida = setTimeout(paso, document.hidden ? 900 : 110);
      if (document.hidden || m._3dOcupado || !m._3dBase || reducido()) return;
      const ahora = performance.now(), u = ((ahora - t0) % dur) / dur, resp = u < 0.4 ? Math.sin((u / 0.4) * Math.PI * 0.5) : Math.pow(Math.cos(((u - 0.4) / 0.6) * Math.PI * 0.5), 1.4);
      if (ahora > prox) {
        prox = ahora + 14000 + Math.random() * 20000; de = { ...a }; tA = ahora;
        a = Math.random() < 0.35 ? { ...D } : { muslo: (Math.random() - 0.4) * 18, rodilla: (Math.random() - 0.3) * 22, brazo: (Math.random() - 0.5) * 16, codo: Math.random() * 18, rodar: (Math.random() - 0.5) * 7, cabezaY: Math.random() < 0.5 ? 0 : 0.5, voltea: m._3d.L.carril ? (Math.random() - 0.4) * 16 : 0 };
        if (m._3d.L.carril && enCuarto(m.gx).c === this.vistaCuarto) this.sonar("cobija", { volumen: 0.1 });
        if (Math.random() < 0.4) sonrie = ahora + 2600;
      }
      const k = Math.min(1, (ahora - tA) / 1300), e = k * k * (3 - 2 * k), [P, A, a3, yw] = m._3dBase, p = { ...P, respira: Math.round(resp * 4) / 4 };
      for (const x in D) { const v = Math.round((de[x] + (a[x] - de[x]) * e) * 2) / 2; if (v) p[x] = (P[x] ?? 0) + v; }
      // (Fase 128) Primero sigue despierto un ratito (parpadea, se le van cerrando los ojos); sentado en la cama, no se duerme.
      const sentado = !!m._3d.L.sentado, falta = sentado ? 1e9 : (m._despierto || 0) - ahora, platica = m._habla || m._dialogo;
      if (platica && falta < 4000 && !sentado) m._despierto = ahora + 4000;
      if (ahora > parp + 150) parp = ahora + 2200 + Math.random() * 3600;
      let cara = falta > 0 || platica ? (ahora > parp ? "dormido" : falta > 3000 || platica ? "normal" : "medio") : ahora < sonrie ? "sonando" : null;
      if (falta > 0) { if (ahora > giroT) { giroT = ahora + 2600 + Math.random() * 4200; giroA = [0, 0, 8, -8, 14][Math.floor(Math.random() * 5)]; } giro += (giroA - giro) * 0.25; p.cabezaGiro = (P.cabezaGiro || 0) + Math.round(giro); }
      else if (!m._3dOcupado) {
        if (ahora > zeta) { zeta = ahora + 2300; this._zeta(m); }
        if (ahora > ronca) { ronca = ahora + 7000 + Math.random() * 9000; if (enCuarto(m.gx).c === this.vistaCuarto) this.sonar("ronquido", { volumen: 0.32 }); }
      }
      const kk = JSON.stringify(p) + cara; if (kk === clave) return;
      clave = kk; m._cara3d = cara;
      try { this._cuadro3d(m, p, A, a3, yw); } finally { m._cara3d = null; }
    };
    paso();
  }
  /** (Fase 128) Una «z» que sube despacito desde su cabeza (también en el cuarto en 3D: va con sus globitos). */
  _zeta(m) {
    if (enCuarto(m.gx).c !== this.vistaCuarto || document.hidden) return;
    this.dialogo._lugar(m); const z = el("i.ca-zeta", { "aria-hidden": "true" }, "z"); m.globos.append(z); setTimeout(() => z.remove(), 2700);
  }
  _parpadeo3d(m, tk) {
    clearTimeout(m._tParp);
    m._tParp = setTimeout(() => {
      if (!this.vivo || m._t3 !== tk || !m._3d || !m._3dUlt || m.accion === "dormido") return;
      const otro = m === this.yo ? this.suyo : this.yo, cerca = otro && Math.hypot(otro.gx - m.gx, (otro.y - m.y) * 1.6) < 170;
      const sonrie = cerca && Math.random() < 0.35;
      m._cara3d = sonrie ? "feliz" : "dormido"; this._cuadro3d(m, ...m._3dUlt);
      setTimeout(() => { if (m._t3 !== tk || !m._3d) return; m._cara3d = null; this._cuadro3d(m, ...m._3dUlt); this._parpadeo3d(m, tk); }, sonrie ? 1600 : 140);
    }, 2400 + Math.random() * 3200);
  }
  /** (Fase 128) El monito de siempre aparece ya derechito donde terminó de pararse (antes se le veía enderezarse de lado). */
  _deGolpe(m) { const n = m.caja; if (!n) return; n.style.transition = "none"; n.style.animation = "none"; setTimeout(() => { n.style.transition = n.style.animation = ""; }, 90); }
  /** Quitar el monito de bulto (al pararse: un cuadrito agachándose y vuelve el de siempre). */
  _quitar3d(m, animar = true) {
    const S = m._3d, n = m._img3d; m._despierto = 0; m._carril = null;
    // (Fase 128) La cobija se vuelve a tender; y si el otro sigue acostado, se acomoda a sus anchas (aunque quien se fue no se haya parado con calma).
    if (S?.L.carril && S.r._cob && this.cama.es(S.r)) { const id0 = S.r.o.id; setTimeout(() => { const r0 = this.objs.get(id0); if (!this.vivo || !r0?._cob) return; if (this.cama.dentro(r0).length) this.cama.tender(r0); else if (!(Math.abs(r0._cob.a[0] + 18) < 1 && Math.abs(r0._cob.a[1] + 18) < 1)) this.cama.abrir(r0, 2, -18, 700); }, 60); }
    m._3d = null; m._t3 = (m._t3 || 0) + 1; clearTimeout(m._tParp); clearTimeout(m._tVida); m._cara3d = null; m._3dOcupado = false; m._3dBase = null; m._apoyado = undefined;
    // (Fase 77) Si en ese ratito ya se volvió a sentar (la misma imagen se reusa), no se quita: antes desaparecía
    // sentado hasta su siguiente parpadeo.
    const fin = () => { if (m._3d) return; n?.remove(); m.n.classList.remove("en3d"); };
    // (Fase 80) Si ya se paró (con su animación completa, al irse caminando), sólo se quita: el de siempre sigue de ahí.
    if (m._3dLevantado) { m._3dLevantado = false; fin(); return; }
    if (!S || !n || !animar || reducido() || !n.isConnected) { fin(); return; }
    const [x, y, z] = S.L.ancla;
    m._3d = S; this._cuadro3d(m, S.L.ancla3d === "centro" ? { ...POSES3D.sentado } : POSES3D.agachado, S.L.ancla3d === "centro" ? [x, y, z] : [x, y - 4 * S.cel, z - 4 * S.cel], "cadera"); m._3d = null;
    setTimeout(fin, 140);
  }
  /** (Fase 80) Un punto del cuarto (gx, y) en las medidas del mueble de bulto (x desde su centro, z hacia atrás desde la
   *  mitad de lo hondo), con su giro y volteado: para que el monito empiece (y termine) justo donde estaba parado. */
  _local3d(S, gx, y) {
    const r = S.r, d = r.d, c = r.o.c, s = cuarto(c).afuera ? 1 : escala3d(c, r.o.y);
    const X = r.o.f ? r.gx - gx : gx - r.gx, Z = (r.o.y - (hondura(d) * ELEV_GIRO * s) / 2 - y) / (ELEV_GIRO * s);
    const a = (S.g * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
    return [X * co + Z * si, -X * si + Z * co];
  }
  /** (Fase 80) Los cuadritos para sentarse o acostarse (`llegar`) y para pararse e irse (`pararse`):
   *  [pose, ancla, tipo de ancla, hacia dónde ve, ms]. */
  _secuencia3d(m, S) {
    const P = POSES3D, { M, L, cel, v, r } = S, d = r.d, l = d.lugares?.[S.jx] || {}, mez = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + ((b[k] ?? 0) - a[k]) * t]));
    const yF = v?.H ? v.H * 4 : d.h, alto = (M.pie - M.cadera) * cel, D4 = (v?.D ?? 20) * 4, sube = (t) => 1 - (1 - t) * (1 - t), lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
    const dormir = l.pose === "dormido", silla = l.pose === "sentado" || dormir;
    if (!silla) {
      // (En la tina o el columpio, como antes: se agacha, va bajando y se acomoda.)
      const [x, y, z] = L.ancla, mitad = mez(P.agachado, L.pose, 0.55);
      return { llegar: [[P.agachado, [x, y - 4 * cel, z - 4 * cel], "cadera", L.yaw, 105], [mitad, [x, y - 1.8 * cel, z - 1.8 * cel], "cadera", L.yaw, 105]], pararse: [] };
    }
    // Donde termina sentado: en la cama, primero en la orilla de enfrente (sentado, viendo hacia afuera).
    const yaw = dormir ? 0 : L.yaw, [ex, ey, ez] = L.ancla;
    const E = dormir ? [ex, ey + (M.medio - 2.4) * cel - 1.4 * cel, -D4 / 2 + 3 * cel] : [ex, ey, ez];
    const fr = [Math.sin((yaw * Math.PI) / 180), -Math.cos((yaw * Math.PI) / 180)];   // hacia enfrente del asiento
    const dist = Math.abs(yaw) < 1 ? Math.max(12, E[2] + D4 / 2 + 8) : 26;
    // (Fase 114) En un asiento medido (de frente), se para justo junto a la orilla, de espaldas a ella: de ahí se sienta
    // con su pista (sentarse.js).
    const cerca = !dormir && !!L.geo && Math.abs(yaw) < 1;
    const S1 = cerca ? [E[0], L.geo.piso - alto, L.geo.frontal - 2.4 * cel] : [E[0] + fr[0] * dist, yF - alto, E[2] + fr[1] * dist];
    const ll = m._lugarDe ? this._local3d(S, m._lugarDe.lx, m._lugarDe.ly) : [S1[0] + fr[0] * 30, S1[2] + fr[1] * 30];
    const p0 = [ll[0], yF - alto, ll[1]];
    const pasos = (de, a, n, yw) => { const o = []; for (let i = 1; i <= n; i++) o.push([{ ...P.parado, zancada: i % 2 ? 22 : -22 }, lerp(de, a, i / (n + 1)), "cadera", yw, 75]); return o; };
    const dx = S1[0] - p0[0], dz = S1[2] - p0[2], lejos = Math.hypot(dx, dz), nPasos = Math.max(0, Math.min(6, Math.round(lejos / 14)));
    const haciaS1 = lejos > 6 ? (Math.atan2(dx, -dz) * 180) / Math.PI : yaw + 180;
    /** Darse la vuelta de un lado a otro (por el lado más corto), en 1 a 3 cuadritos. */
    const girar = (de, a, donde) => {
      const dif = ((((a - de) % 360) + 540) % 360) - 180, n = Math.abs(dif) > 100 ? 3 : Math.abs(dif) > 30 ? 2 : Math.abs(dif) > 4 ? 1 : 0, o = [];
      for (let i = 1; i <= n; i++) o.push([P.parado, donde, "cadera", de + (dif * i) / (n + 1), 62]);
      return o;
    };
    // Camina (viendo hacia donde va) hasta enfrente del asiento, ahí se da la vuelta y baja hasta el asiento.
    const camina = [[P.parado, p0, "cadera", haciaS1, 60], ...pasos(p0, S1, nPasos, haciaS1)];
    const vuelta = [[P.parado, S1, "cadera", haciaS1, 60], ...girar(haciaS1, yaw, S1)];
    const sentado = dormir ? P.sentado : L.pose, baja = [];
    for (const t of [0.22, 0.45, 0.66, 0.84]) {
      const pose = t <= 0.5 ? mez(P.parado, P.agachado, t / 0.5) : mez(P.agachado, sentado, (t - 0.5) / 0.5);
      const xz = lerp(S1, E, t * t * (3 - 2 * t)), y = S1[1] + (E[1] - S1[1]) * sube(t);
      baja.push([pose, [xz[0], y, xz[2]], "cadera", yaw, 64]);
    }
    const acomoda = [[sentado, [E[0], E[1] + 0.7 * cel, E[2]], "cadera", yaw, 70]];
    // En la cama: de sentado en la orilla se va recostando de ladito hasta quedar a lo largo.
    const acuesta = [];
    if (dormir) {
      const C0 = [E[0], E[1] - (M.cadera - M.centro) * cel, E[2]], R = L.pose.rodar || 90;
      // (Las piernas se van estirando mientras se recuesta: así no se salen por enfrente de la cama.)
      // (Y baja al colchón y se mete hacia adentro más pronto de lo que gira.)
      const hacia = (t, tz) => [C0[0] + (L.ancla[0] - C0[0]) * t, C0[1] + (L.ancla[1] - C0[1]) * Math.sqrt(t), C0[2] + (L.ancla[2] - C0[2]) * tz];
      acuesta.push([{ muslo: 62, rodilla: 58, brazo: 22, tronco: 10, rodar: R * 0.2 }, hacia(0.3, 0.45), "centro", 0, 80]);
      acuesta.push([{ muslo: 36, rodilla: 44, brazo: 22, tronco: 8, rodar: R * 0.5 }, hacia(0.6, 0.8), "centro", 0, 80]);
      acuesta.push([{ muslo: 28, rodilla: 40, brazo: 24, tronco: 2, rodar: R * 0.82 }, hacia(0.88, 1), "centro", 0, 80]);
      acuesta.push([L.pose, [L.ancla[0], L.ancla[1] + 0.6 * cel, L.ancla[2]], "centro", 0, 170]);
      // (Fase 128) Se menea tantito hasta quedar a gusto (en la hamaca, el camastro y lo tuyo; la cama tiene lo suyo: cama.js).
      for (const [a, x] of [[6, 0.5], [-5, -0.4], [2, 0.2]]) acuesta.push([{ ...L.pose, rodar: R + a, rodilla: L.pose.rodilla + Math.abs(a) * 2 }, [L.ancla[0] + x * cel, L.ancla[1], L.ancla[2]], "centro", 0, 190]);
    }
    const llegar = [...camina, ...vuelta, ...baja, ...(dormir ? [[P.sentado, E, "cadera", 0, 90], ...acuesta] : acomoda)];
    // Pararse: al revés (se incorpora, se levanta), voltea hacia donde había llegado y camina hasta ahí.
    const deS1 = lejos > 6 ? haciaS1 + 180 : yaw;
    // (Fase 103) Para pararse primero se echa para adelante (el peso sobre los pies) y bajan los pies del cojín.
    const impulso = dormir ? [] : [[{ ...mez(L.pose, P.agachado, 0.35), tronco: -18 }, [E[0] + fr[0] * 1.2 * cel, E[1] - 0.4 * cel, E[2] + fr[1] * 1.2 * cel], "cadera", yaw, 120]];
    const pararse = [...(dormir ? [...acuesta.slice(0, 3).reverse(), [P.sentado, E, "cadera", 0, 80]] : []), ...impulso, ...baja.slice(0, 3).reverse(), [P.parado, S1, "cadera", yaw, 70], ...girar(yaw, deS1, S1), ...pasos(S1, p0, nPasos, deS1), [P.parado, p0, "cadera", deS1, 40]];
    // (Fase 114) Las partes de caminar (para usarlas con la pista de sentarse y la de pararse).
    const aSilla = [...camina, ...vuelta], deSilla = [...girar(yaw, deS1, S1), ...pasos(S1, p0, nPasos, deS1), [P.parado, p0, "cadera", deS1, 40]];
    return { llegar, pararse, cerca, S1, aSilla, deSilla, camina, baja, Eo: E };
  }
  /** (Fase 80) Pararse del mueble con su animación (antes de irse caminando). */
  async _levantar3d(m) {
    const S = m._3d;
    if (!S || !m._3dUlt) return;
    const tk = m._t3, Ult = m._3dUlt, de = { pose: Ult[0], ancla: Ult[1], ancla3d: Ult[2], yaw: Ult[3] };
    const sigue = () => m._t3 === tk && m._3d === S && this.vivo;
    const previo = S.Lv && S.Lv !== S.L && m.accion === "sentado" ? [...this._entre3d(S, de, S.L), [S.L.pose, S.L.ancla, S.L.ancla3d, S.L.yaw, 70]] : [];
    clearTimeout(m._tParp); clearTimeout(m._tAcomodo); clearTimeout(m._tVida); m._cara3d = null; m._3dOcupado = true;
    const sec = this._secuencia3d(m, S);
    if (S.L.carril && this.cama.es(S.r) && !reducido() && nivel(this.gfx) >= 1) { await this.cama.salir(m, sec, sigue); return; }   // (Fase 128)
    if (sec.cerca && m.accion === "sentado" && !reducido() && nivel(this.gfx) >= 1) {
      // (Fase 114) Pararse con su pista (no es sentarse al revés): se recorre a la orilla, se impulsa y baja, amortigua
      // y se endereza; luego voltea y camina.
      if (previo.length && !(await this._reproducir3d(m, [[de.pose, de.ancla, de.ancla3d, de.yaw, 70], ...previo], sigue))) return;
      const U = m._3dUlt;
      const pp = pistaPararse(S.M, S.L, S.cel, sec.S1, U[0], U[1]);
      pp.marcas = [[pp.tDespega, () => { m._apoyado = false; this._avisarAsiento(S.r); }]];
      if (!(await this._pista3d(m, pp, sigue))) return;
      await this._reproducir3d(m, [[POSES3D.parado, sec.S1, "cadera", S.L.yaw, 60], ...sec.deSilla], sigue);
      return;
    }
    const cuadros = [...previo, ...sec.pararse];
    cuadros.unshift([de.pose, de.ancla, de.ancla3d, de.yaw, 70]);
    await this._reproducir3d(m, cuadros, sigue);
  }
  /** Al redibujar un mueble (se giró, se movió, cambió de color): sus monitos de bulto vuelven a su lugar. */
  _reponer3d(r) {
    for (const m of [this.yo, this.suyo]) if (m?._3d?.r === r || (m?._3d && m._3d.r.o.id === r.o.id)) { m._3d.r = r; this._sentar3d(m, r, m._3d.jx, true); }
  }
  _posYo() { const m = this.yo, gx = m._enRuta ? m.meta.gx : m.gx, y = m._enRuta ? m.meta.y : m.y, { c, x } = enCuarto(gx); return { c, x: Math.round(x), y: Math.round(y), mira: m.mira }; }
  _mandarYo(d = {}) { if (this.afuera?.ab) return this.afuera.manda(d); this.sync?.yo({ ...this._posYo(), accion: this.yo.accion, mueble: this.yo.mueble, postura: this.yo.mueble && this.yo._posturaElegida ? this.yo._postura : "normal", ...d }); }

  // ── Lo que usan las acciones (acciones.js) ──
  /** Suena de donde pasa: con `gx` (dónde está) se oye de ese lado de la pantalla; sin él, de donde está lo que acabas de tocar o de tu monito. */
  sonar(n, op = {}) {
    if (this.afuera?.ab) return;   // (Fase 131: lo de la casita no se oye desde allá)
    if (op.pan == null && !DE_LA_PANTALLA.has(n)) { const f = this._foco, gx = op.gx ?? (f && performance.now() - f.t < 1600 ? f.gx : this.yo?.gx), p = gx == null ? 0 : this.panDe(gx); if (p == null) op = { ...op, lejos: 0.7, volumen: (op.volumen ?? 1) * 0.35 }; else if (p) op = { ...op, pan: p }; }
    this.son.sonar(n, op);
  }
  panDe(gx) { return panDe(this, gx); }
  /** Cómo suena el paso según lo que pisa: madera, mosaico, alfombra (el piso o un tapete) o pasto. */
  pisada(m, par) {
    const { c, x } = enCuarto(m.gx), cu = cuarto(c); if (m._piso === "pasto") return "pasto";
    if (cu.mapa) return "paso-duro";
    for (const r of this.objs.values()) if (r.o.c === c && /tapete|alfombra/.test(r.o.t) && Math.abs(r.o.x - x) < r.d.w * 0.46 && m.y < r.o.y + 6 && m.y > r.o.y - r.d.h * 0.9) return "paso-alfombra";
    const p = this.casa?.cuartos?.[c]?.piso || cu.piso; return /mosaico|barro/.test(p) ? "paso-duro" : /alfombra/.test(p) ? "paso-alfombra" : /pasto/.test(p) ? "pasto" : par ? "paso2" : "paso";
  }
  esperar(ms) { return new Promise((r) => setTimeout(r, ms)); }
  sigueEn(o) { return this.yo.mueble.startsWith(o.id + ":"); }
  /** ¿Ese lugar lo tiene (o va hacia él) ese monito? (Lo de tu amorcito llega antes de que termine de caminar.) */
  ocupado(m, lugar) { return m.mueble === lugar || m.destino === lugar; }
  async usarLugar(o, jx = null) {
    { const r0 = this.objs.get(o.id); if (r0 && r0.o.e?.pose === "suelo" && this.fisica) return this.fisica.levantar(r0); }
    const r = this.objs.get(o.id);
    if (!r?.d.lugares) return false;
    if (this.sigueEn(o) && jx == null) { this.pararse(); return false; }
    const libres = r.d.lugares.map((_, i) => i).filter((i) => !this.ocupado(this.suyo, `${o.id}:${i}`));
    const j = jx != null && libres.includes(jx) ? jx : libres[0];
    if (j == null) { this.decir("Ya está ocupado", false); this.sonar("nop"); return false; }
    const l = r.d.lugares[j], sx = r.o.f ? -1 : 1, G = lugarGirado(l, this._giro(r.d, r.o), sx);
    const { c, x } = enCuarto(r.gx + G.dx);
    this.sync.yo({ c, x: Math.round(x), y: Math.round(r.o.y + G.dy), mira: G.mira || this.yo.mira, accion: l.pose, mueble: `${o.id}:${j}` });
    const ok = await this._irLugar(this.yo, r, j);
    if (ok && l.pose === "columpio" && !this.solo) setTimeout(() => this.vivo && this.sigueEn(o) && this._globo(this.yo, `Pídele a ${this.pareja} que te empuje`, 4600), 400);
    if (ok) { vibrar(8); this.sonar({ dormido: "dormir", banando: "burbujas", columpio: "whoosh" }[l.pose] || "sentar"); if (l.pose === "banando") this.particulas("burbuja", { gx: this.yo.gx, y: this.yo.y - 60 }, 0, 0, 5); }
    return ok;
  }
  pararse() {
    const m = this.yo;
    if (!m.mueble) return;
    // (Fase 114) Sentado de bulto: se para con su animación completa (se recorre a la orilla, baja, amortigua y se
    // endereza) y se queda parado donde terminó. Si mientras le das otra orden (caminar), al terminar va a ésa.
    const dormia = m.accion === "dormido";
    if (m._3d && (m.accion === "sentado" || dormia) && !m._3dLevantado && !reducido() && nivel(this.gfx) >= 1 && m._lugarDe) {
      if (m._levantando) return;
      m._levantando = true; m._trasLevantar = null;
      const S = m._3d, Lg = m._lugarDe;
      this._levantar3d(m).finally(() => {
        m._levantando = false;
        if (!this.vivo || m._3d !== S) return;
        m._3dLevantado = true; this._deGolpe(m); m.n.style.transitionDuration = "0s";
        this._pose(m, ""); clearTimeout(m.tc); m.orden++;
        m.gx = Lg.lx; m.y = Lg.ly; this._ponerMono(m, Lg.lx, Lg.ly); m.n.style.zIndex = zMono(Lg.ly); void m.n.offsetWidth;
        m._lugarDe = null;
        this._orientar(m, "frente");
        const sigue = m._trasLevantar; m._trasLevantar = null; sigue?.();
        // (Fase 126) Recién despierto: se estira y bosteza.
        if (dormia && !sigue && !this.herramienta?.()) setTimeout(() => { if (this.vivo && !m.mueble && !m.n.classList.contains("camina") && !/\bg-/.test(m.n.className)) this.gesto(m, "estira"); }, 260);
      });
      this._mandarYo({ accion: "", mueble: "" });
      return;
    }
    const r = this.objs.get(m.mueble.split(":")[0]);
    // (Fase 65) Se levanta estirándose y baja del asiento por el lado por donde llegó (sin atravesar el mueble).
    const L = m._lugarDe || { lx: m.gx, ly: lim((r?.o.y ?? m.y) + 26, FONDO, frenteDe(enCuarto(m.gx).c)) };
    this._pose(m, ""); clearTimeout(m.tc); m.orden++;
    if (!reducido()) { m.n.classList.remove("levantandose"); void m.n.offsetWidth; m.n.classList.add("levantandose"); setTimeout(() => m.n.classList.remove("levantandose"), 420); }
    m.n.style.transitionDuration = reducido() ? "0s" : ".36s"; m.n.style.transitionTimingFunction = "ease-out";
    m.gx = L.lx; m.y = L.ly; this._ponerMono(m, L.lx, L.ly); m.n.style.zIndex = zMono(L.ly);
    m._lugarDe = null;
    m.tGiro = setTimeout(() => this._orientar(m, "frente"), 380);
    this._mandarYo({ accion: "", mueble: "" });
  }
  /* ── (Fase 65) La estatura de cada monito: se guarda en la casa (la eligen los dos) y lo hace más alto o más bajito
     parejo (cabeza, cuerpo, brazos y piernas en su proporción); al sentarse, la cadera queda en el asiento. ── */
  _claveAlto(u) { let h = 7; for (const ch of String(u || "")) h = (Math.imul(h, 31) + ch.charCodeAt(0)) | 0; return "al:" + (h >>> 0).toString(36).slice(0, 8); }
  estaturaDe(u) { const v = +this.casa?.cuartos?.monos?.[this._claveAlto(u)]; return v >= 0.8 && v <= 1.2 ? v : 1; }
  ponerEstatura(u, v) { this.sync.op({ o: "cuarto", k: "monos", v: { [this._claveAlto(u)]: v } }); this._pintarCasa(this.sync.casa()); this.sonar("pop", { volumen: 0.6 }); }
  _alturas() {
    for (const [m, u] of [[this.yo, this.yoUsuario], [this.suyo, this.parejaUsuario]]) {
      const a = this.estaturaDe(u);
      if (!m || m.alto === a) continue;
      m.alto = a; m.n.style.setProperty("--alto", String(a));
      if (m.mueble) { const [id, jx] = m.mueble.split(":"), ro = this.objs.get(id); if (ro?.d.lugares?.[+jx]) { m._3d = null; this._irLugar(m, ro, +jx, true); } }
    }
  }
  irJunto(o) {
    const r = this.objs.get(o.id);
    if (!r) return Promise.resolve(false);
    const j = r.d.junto || { dx: 0, dy: 24 }, sx = r.o.f ? -1 : 1;
    const gx = r.gx + j.dx * sx, y = lim(r.o.y + j.dy, FONDO, frenteDe(r.o.c)), m = this.yo, orden = ++m.orden;
    return new Promise((ok) => {
      this._caminar(m, gx, y, () => { if (m.orden !== orden || !this.vivo) return ok(false); this._mirar(m, j.dx ? -j.dx * sx : m.mira); ok(true); });
      this._mandarYo({ accion: "", mueble: "" });
    });
  }
  /** Entrar a un cuarto caminando (la puerta del jardín lleva a la sala). */
  entrarA(k) {
    const gx = global(k, 90);
    this.yo.orden++;
    this._caminar(this.yo, gx, SUELO);
    this._mandarYo({ accion: "", mueble: "" });
  }
  /** Algo a la mano de tu monito (vuela desde donde salió). */
  dar(cosa, desde = null) {
    if (!COSAS_MANO[cosa]) return;
    const m = this.yo;
    if (desde) this._volar(cosa, desde.gx ?? m.gx, (desde.y ?? m.y) - (desde.def?.h || 80) * 0.6, m.gx + 22 * m.mira, m.y - 60);
    setTimeout(() => { if (!this.vivo) return; this._ponerLleva(m, cosa); this.sonar("pop"); this._mandarYo({ lleva: cosa }); }, desde ? 520 : 0);
  }
  /** (Fase 104) Lo que es algo que se carga en la mano (o null). */
  cosaMano(k) { return (k && COSAS_MANO[k]) || null; }
  /** (Fase 104) Poner encima de una mesa lo de comer que traes en la mano: tu monito va, lo deja sobre la tapa (en un
   *  lugar libre) y ahí se queda, como cualquier cosita encima de un mueble. */
  async ponerEncima(r) {
    const m = this.yo, k = m.lleva;
    if (!k || !r?.d || r.d.tope == null) return false;
    if (!(await this.irJunto({ id: r.o.id })) || m.lleva !== k || !this.objs.has(r.o.id)) return false;
    r = this.objs.get(r.o.id);
    const tope = r.o.y - r.d.h + r.d.tope, ya = [...this.objs.values()].filter((q) => q !== r && q.o.c === r.o.c && Math.abs(q.o.y - tope) < 14 && Math.abs(q.gx - r.gx) < r.d.w / 2);
    const lugares = [-0.3, 0.3, 0, -0.15, 0.15].map((f) => r.gx + f * (r.d.w - 30) * (m.gx < r.gx ? 1 : -1) * -1), x = lugares.find((gx) => !ya.some((q) => Math.abs(q.gx - gx) < 18)) ?? r.gx;
    const { c, x: lx } = enCuarto(x);
    const o = { id: nuevoId(), t: "cosita", c, x: Math.round(lx), y: Math.round(tope - 2), f: false, e: { k } };
    this._ponerLleva(m, ""); this._mandarYo({ lleva: "" });
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    const q = this.objs.get(o.id);
    if (q) this._caer(q, 18);
    this.sonar("mesa", { volumen: 0.6 });
    this._globo(m, "¡Aquí la dejo!", 1600);
    return true;
  }
  /** (Fase 104) Los cajoncitos de un mueble de código: cada cajón guarda una cosita (la que traes en la mano) y la
   *  sacas cuando quieras. Lo guardado vive en el mueble (`e.caj`) y tu amorcito lo ve igual. */
  cajones(o) {
    const r = this.objs.get(o.id);
    if (!r?.d.codigo?.cajones) return;
    const m = this.yo, N = r.d.codigo.cajones, caj = this._cajDe(r), traes = this.cosaMano(m.lleva), nom = (k) => COSAS_MANO[k]?.n?.toLowerCase() || "una cosita";
    const ops = [];
    for (let i = 0; i < N; i++) {
      if (caj[i]) ops.push(["regalo", `Sacar ${nom(caj[i])} (cajón ${i + 1})`, () => this._cajon(r, i, "sacar")]);
      else if (traes && !traes.larga) ops.push(["soltar", `Guardar ${nom(m.lleva)} en el cajón ${i + 1}`, () => this._cajon(r, i, "guardar")]);
      else ops.push(["mas", `Abrir el cajón ${i + 1} (vacío)`, () => this._cajon(r, i, "ver")]);
    }
    // Lo de comer también se puede dejar encima (o servir, si es un platillo).
    if (r.d.superficie && traes?.plato) ops.unshift(["comer", `Servir ${nom(m.lleva)} aquí`, () => tocarMesa(this, { id: r.o.id }, r.n)]);
    else if (r.d.superficie && traes?.comible) ops.unshift(["comer", `Dejar ${nom(m.lleva)} encima`, () => this.ponerEncima(r)]);
    const R = r.n.getBoundingClientRect();
    this._puntoMenu = { x: R.left + R.width / 2, y: R.top + 6 };
    P.menuMonito(this, m, ops, r.d.n);
  }
  _cajDe(r) { const N = r.d.codigo?.cajones || 0, c = r.o.e?.caj; return Array.from({ length: N }, (_, i) => (Array.isArray(c) && typeof c[i] === "string" && COSAS_MANO[c[i]] ? c[i] : "")); }
  async _cajon(r, i, que) {
    const id = r.o.id, m = this.yo;
    if (!(await this.irJunto({ id })) || !this.objs.has(id)) return;
    r = this.objs.get(id);
    (r._cajAb ||= [])[i] = true; this.codigo?.avisar(id, false); this.sonar("abrir", { volumen: 0.6 });
    await this.esperar(420);
    if (!this.vivo || !this.objs.has(id)) return;
    r = this.objs.get(id);
    const caj = this._cajDe(r);
    if (que === "guardar") {
      const k = m.lleva;
      if (k && !caj[i] && !COSAS_MANO[k]?.larga) { caj[i] = k; this._ponerLleva(m, ""); this._mandarYo({ lleva: "" }); this.estado({ id }, { caj }); this.sonar("soltar", { volumen: 0.6 }); this._globo(m, "Guardadito", 1400); }
    } else if (que === "sacar") {
      const k = caj[i];
      if (k && m.lleva) { this.decir(`Primero suelta lo que traes para sacar ${COSAS_MANO[k].n.toLowerCase()}`, false); this.sonar("nop"); }
      else if (k) { caj[i] = ""; this.estado({ id }, { caj }); this.dar(k, { gx: r.gx, y: r.o.y, def: r.d }); }
    } else this._globo(m, "Está vacío", 1300);
    setTimeout(() => { const q = this.objs.get(id); if (!q || !this.vivo) return; (q._cajAb ||= [])[i] = false; this.codigo?.avisar(id, false); this.sonar("tapa", { volumen: 0.5 }); }, 1300);
  }
  /** (Fase 104) El libro de código (el que sale del librero): su clave en el catálogo, o null. */
  _libroCodigo() { for (const [k, d] of Object.entries(CATALOGO)) if (d?.codigo && (d.codigo.libro || /libro|book/i.test(d.codigo.ruta))) return k; return null; }
  _volar(cosa, gx0, y0, gx1, y1) {
    if (reducido()) return;
    const a = this.enPantalla(gx0, y0), b = this.enPantalla(gx1, y1), R = this.raiz.getBoundingClientRect();
    const s = el("i.ca-vuela", { html: COSAS_MANO[cosa].arte, style: { left: a.x - R.left - 18 + "px", top: a.y - R.top - 18 + "px" } });
    this.raiz.append(s);
    s.animate([{ transform: "translate(0,0) scale(.6)" }, { transform: `translate(${(b.x - a.x) / 2}px, ${(b.y - a.y) / 2 - 60}px) scale(1.15)`, offset: 0.5 }, { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(.9)` }], { duration: 520, easing: "cubic-bezier(.3,.7,.4,1)" }).onfinish = () => s.remove();
  }
  /** (Fase 58) Lo que carga va dentro de su mano (en el brazo del dibujo), así se mueve con él. */
  _ponerLleva(m, cosa) {
    queueMicrotask(() => this._reflejar(m));
    m.lleva = COSAS_MANO[cosa] ? cosa : "";
    m.llevaN.hidden = true;
    const mano = m.cuerpo.querySelector(".ca-mano-cosa"), largo = m.cuerpo.querySelector(".ca-mano-larga"), L = COSAS_MANO[m.lleva]?.larga, dL = CATALOGO[L];
    largo?.replaceChildren();
    // (Fase 65) La escoba y el rastrillo de su tamaño: el palo pasa por la mano y las cerdas llegan al piso.
    if (largo && dL) {
      const t = document.createElement("template"); t.innerHTML = dL.arte({}, dL.colores?.[0] || null);
      // (Fase 106) La mano quedó un poquito más afuera y más abajo (el brazo nuevo): la escoba pasa por ella.
      const sv = t.content.querySelector("svg"), [x0, y] = COSAS_MANO[m.lleva].mano || [72 - dL.w / 2, 166 - dL.h], x = x0 + 6;
      if (sv) { for (const [k, v] of [["x", x], ["y", y], ["width", dL.w], ["height", dL.h]]) sv.setAttribute(k, v); largo.append(sv); }
      // (El brazo se abre un poquito, -14°, y la escoba va al revés: así queda derechita, el palo por fuera del brazo
      // y agarrado por la mano.)
      largo.setAttribute("transform", "rotate(14 78 108)");
      mano?.replaceChildren();
    } else if (mano) {
      mano.replaceChildren();
      if (m.lleva) {
        const t = document.createElement("template"); t.innerHTML = COSAS_MANO[cosa].arte;
        const sv = t.content.querySelector("svg");
        if (sv) { for (const [k, v] of [["x", 64], ["y", 95], ["width", 27], ["height", 27]]) sv.setAttribute(k, v); mano.append(sv); }
      }
    } else { m.llevaN.hidden = !m.lleva; m.llevaN.innerHTML = m.lleva ? COSAS_MANO[cosa].arte : ""; }
    m.n.classList.toggle("con-cosa", !!m.lleva);
    m.n.classList.toggle("con-larga", !!(largo && dL));
  }
  decir(t, mandar = true) {
    this._globo(this.yo, t);
    if (mandar) this._mandarYo({ dice: String(t).slice(0, 60) });
  }
  /** Un globito arriba del monito (como en Roblox: hasta 3 seguidos; al llegar otro, se va el más viejo). */
  /** (Fase 128) Lo dice con su voz, y su globito se va escribiendo (dialogo.js). */
  _globo(m, t, ms = 4200, op) { if (this.afuera?.ab) return this.afuera.dice(m, t); return this.dialogo.decir(m, t, ms, op); }
  /** (Fase 128) La voz de cada quien (se guarda en la casa, como la estatura: la oyen igual los dos). */
  vozDe(u) { return String(this.casa?.cuartos?.monos?.[this._claveAlto(u).replace("al:", "vz:")] || "auto"); }
  ponerVoz(u, k) { this.sync.op({ o: "cuarto", k: "monos", v: { [this._claveAlto(u).replace("al:", "vz:")]: k } }); this.casa = this.sync.casa(); this.dialogo.prueba(u === this.yoUsuario ? this.yo : this.suyo); }
  vestidor() { P.vestidor(this); }
  vestir(r) { this._vestirMono(this.yo, r); if (this._visible(this.yo)) this.particulas("chispa", { gx: this.yo.gx, y: this.yo.y - 80 }, 0, 0, 3); clearTimeout(this._tRopa); this._tRopa = setTimeout(() => this._mandarYo({ ropa: { ...this.yo.ropa } }), 500); }
  /** Un gesto (saludar, bailar, brincar, besito, aplaudir, reír). */
  /** (Fase 61) Suelta TODO gesto que tenga puesto (los de uno y los de juntos: manita, abrazo, selfie…): así las manos
   *  nunca se quedan pegadas ni en un loop raro cuando un gesto interrumpe a otro. */
  _limpiarGestos(m) {
    clearTimeout(m.tgesto);
    const quitar = [...m.n.classList].filter((c) => c.startsWith("g-") || c === "enamorado" || c === "tocando" || c === "comiendo");
    if (quitar.length) m.n.classList.remove(...quitar);
  }
  gesto(m, k, mandar = true) {
    const g = GESTOS.find((x) => x[0] === k) || GESTOS_SOLOS.find((x) => x[0] === k);
    if (!g) return;
    if (k === "estornuda" && m.accion) { this.polvo.sentado(m); return; }   // (Fase 128: sentado o acostado, sin pararse)
    if (m.accion && !["saluda", "besito", "rie", "volado", "corazon", "guino", "sorpresa", "piensa", "triste", "enojado"].includes(k)) { if (m === this.yo) this.pararse(); else this._pose(m, ""); }
    this._limpiarGestos(m);
    void m.n.offsetWidth;
    m.n.classList.add("g-" + k);
    m.tgesto = setTimeout(() => m.n.classList.remove("g-" + k), g[3]);
    if (m === this.yo || this._visible(m)) this.sonar(g[2], { volumen: m === this.yo ? 1 : 0.6 });
    const sobre = { gx: m.gx, y: m.y - 130 };
    if ((k === "estornuda" || k === "tose") && !m.n.classList.contains("px")) for (const t of k === "tose" ? [150, 620] : [760]) setTimeout(() => this.vivo && m.n.classList.contains("g-" + k) && this.reacciones?.delClip(m, k === "tose" ? "tose" : "achis"), t);
    if (k === "besito") this.particulas("corazon", sobre, 10 * m.mira, 30, 5);
    if (k === "volado") setTimeout(() => this.vivo && this.particulas("corazon", sobre, 50 * m.mira, 20, 6), 500);
    if (k === "corazon") this.particulas("corazon", sobre, 0, -10, 7);
    if (k === "triste") this.particulas("agua", { gx: m.gx, y: m.y - 100 }, 0, 0, 3);
    if (k === "enojado") this.particulas("vapor", sobre, 0, 10, 3);
    if (k === "piensa") this._globo(m, "…", 2000);
    if (k === "baila") this.particulas("nota", sobre, 0, 0, 4);
    if (k === "aplaude") this.particulas("chispa", sobre, 0, 40, 5);
    this.reacciones?.gesto(m, k);
    if (mandar) this._mandarYo({ ev: { k: "gesto", t: k } });
  }
  emote(k) { this.gesto(this.yo, k); }
  /** (Fase 73) Comer lo que traes: tres mordidas de verdad (mira, acerca, muerde, mastica, saborea) y a lo que traes
   *  le van faltando pedacitos (comer.js). */
  comer() {
    const m = this.yo, k = m.lleva, c = COSAS_MANO[k];
    if (!c?.comible || m._comiendo) return;
    this.necesidades?.comio(k, !!c.plato);
    this._limpiarGestos(m);
    m._comiendo = true;
    this._mandarYo({ ev: { k: "come", t: k } });
    bocadosPlanos(this, m, { n: 3, lleva: true, color: RECETAS[k]?.color, sigue: () => this.vivo && m.lleva === k, alBocado: (i) => mordida(m.cuerpo.querySelector(".ca-mano-cosa svg"), i) }).then(() => {
      m._comiendo = false;
      if (!this.vivo || m.lleva !== k) return;
      this._ponerLleva(m, ""); this._mandarYo({ lleva: "" });
      this._globo(m, "¡Qué rico!", 1800);
      this.particulas("corazon", { gx: m.gx, y: m.y - 130 }, 0, 0, 2);
    });
  }
  /** Soltar lo que traes: se queda tirado en el piso (cae con su rebotito) y se recoge al tocarlo. */
  soltar(alBote = false, junto = null) {
    const m = this.yo, k = m.lleva;
    if (!k) return;
    this._ponerLleva(m, ""); this._mandarYo({ lleva: "" });
    if (alBote || this.objs.size >= MAX_OBJETOS) return;
    this.sonar("soltar");
    // (Fase 65) La escoba (o el rastrillo) se vuelve un objeto de verdad: se recarga en el mueble o la pared de junto,
    // o se cae al piso; ahí se queda hasta que la vuelvas a agarrar.
    const L = COSAS_MANO[k]?.larga;
    if (L && CATALOGO[L]) {
      const c0 = enCuarto(m.gx).c, A = this._recargar(CATALOGO[L], c0, m.gx + 30 * m.mira, lim(m.y + 6, FONDO + 6, frenteDe(c0) - 6), "", m.mira, junto);
      const o = { id: nuevoId(), t: L, c: c0, x: Math.round(A.gx - inicioDe(c0)), y: Math.round(A.y), f: false, e: { pose: A.pose, ang: A.ang } };
      this.sync.op({ o: "pon", obj: o });
      this._pintarCasa(this.sync.casa());
      const r = this.objs.get(o.id);
      if (r) { this._caer(r, 26); this._volcar(r); }
      return;
    }
    const gx = lim(m.gx + 28 * m.mira, 24, ANCHO - 24), { c, x } = enCuarto(gx);
    // (Fase 104) Un libro del librero se vuelve el libro de código (de su color): se cae, rebota, se patea, se carga y
    // se abre al tocarlo.
    const lib = k === "libro" ? this._libroCodigo() : null;
    if (lib) {
      const o = { id: nuevoId(), t: lib, c, x: Math.round(x), y: Math.round(lim(m.y + 8, FONDO, frenteDe(c))), f: m.mira < 0, e: { col: m._libroCol ?? Math.floor(Math.random() * 10) } };
      m._libroCol = null;
      this.sync.op({ o: "pon", obj: o });
      this._pintarCasa(this.sync.casa());
      const r = this.objs.get(o.id);
      if (r) this._caer(r, 70, 0, () => { this.sonar("tok", { volumen: 0.5 }); setTimeout(() => this.codigo?.recado(o.id, { cae: true }), 60); });
      return;
    }
    const o = { id: nuevoId(), t: "cosita", c, x: Math.round(x), y: Math.round(lim(m.y + 8, FONDO, frenteDe(c))), f: false, e: { k } };
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    const r = this.objs.get(o.id);
    if (r) this._caer(r, 70);
  }
  /** (Fase 65) Dónde y cómo queda algo largo que sueltas (una escoba): recargado en el mueble de junto (inclinado lo
   *  justo para que la punta toque su orilla), en la pared de atrás, o tirado en el piso (hacia donde caiga).
   *  Nunca atraviesa: se queda fuera de la huella del mueble y dentro del cuarto. Devuelve { gx, y, pose, ang }. */
  _recargar(d, c, gx, y, id = "", dir = 1, junto = null) {
    const cu = cuarto(c), x0 = inicioDe(c), a = x0 + 20, b = x0 + cu.w - 20, hueco = 22;
    let mejor = null;
    // (Con `junto`, se recarga en ese mueble, del lado que le quede más cerca: así se deja junto al asiento.)
    for (const q of junto ? [junto] : this.objs.values()) {
      if (q.o.id === id || q.o.c !== c || q.d.capa !== "piso" || q.d.mascota || q.d.portatil || q.d.larga) continue;
      const h = this.nav.huella(q);
      if (!h || (!junto && (y < h.y0 - 18 || y > h.y1 + 18)) || q.d.h < 50) continue;
      let izq = gx < (h.x0 + h.x1) / 2, bx = izq ? h.x0 - hueco : h.x1 + hueco;
      if (bx < a || bx > b) { izq = !izq; bx = izq ? h.x0 - hueco : h.x1 + hueco; }
      const dist = Math.abs(gx - bx);
      if ((junto || dist <= 60) && bx >= a && bx <= b && (!mejor || dist < mejor.dist)) mejor = { q, h, izq, bx, dist };
    }
    if (mejor) {
      const { q, h, izq, bx } = mejor, alto = Math.min(q.d.h * 0.9, d.h - 8), ang = (Math.atan2(hueco - 4, alto) * 180) / Math.PI;
      return { gx: bx, y: lim(y, h.y0 + 6, h.y1 - 4), pose: "mueble", ang: Math.round(izq ? ang : -ang) };
    }
    // La pared de atrás (adentro) o la fachada (en el patio): casi derechita, recargada hacia atrás.
    const enFachada = cu.mapa && gx - x0 > FACHADA.x0 + 20 && gx - x0 < FACHADA.x1 - 20 && Math.abs(gx - x0 - FACHADA.puerta) > 70 && y <= MAPA.fondo + 44;
    if ((!cu.afuera && y <= FONDO + 44) || enFachada) return { gx: lim(gx, a, b), y: enFachada ? MAPA.fondo + 10 : FONDO + 8, pose: "pared", ang: dir < 0 ? -5 : 5 };
    // Al piso: cae acostada; si del lado que cae no cabe (la orilla del cuarto, el agua), cae para el otro.
    let lado = dir < 0 ? -1 : 1;
    const cabe = (s) => { const fin = gx + s * (d.h - 10); return fin >= a && fin <= b && (!cu.mapa || this.nav.libreEn(c, fin, y)); };
    if (!cabe(lado) && cabe(-lado)) lado = -lado;
    return { gx: lim(gx, a, b), y, pose: "suelo", ang: 90 * lado };
  }
  /** Cómo cae algo largo: si se recarga, se inclina hasta tocar; si se cae al piso, se va de lado y rebota. */
  _volcar(r) {
    const a = r.n.querySelector(":scope > .ca-obj-arte"), ang = +r.o.e?.ang || 0;
    if (!a || reducido() || !ang) return;
    const tumba = Math.abs(ang) > 45;
    a.animate(tumba
      ? [{ rotate: "0deg", easing: "cubic-bezier(.55,0,1,.6)" }, { rotate: ang * 1.04 + "deg", offset: 0.72, easing: "ease-out" }, { rotate: ang * 0.95 + "deg", offset: 0.86 }, { rotate: ang + "deg" }]
      : [{ rotate: "0deg", easing: "ease-in" }, { rotate: ang * 1.18 + "deg", offset: 0.7, easing: "ease-out" }, { rotate: ang + "deg" }], { duration: tumba ? 620 : 420 });
    if (tumba) setTimeout(() => { if (!this.vivo) return; this.sonar("soltar", { volumen: 0.6 }); this.particulas("polvo", { gx: r.gx + (ang > 0 ? 50 : -50), y: r.o.y }, 0, 0, 3); }, 440);
  }
  /** Recoger algo del piso (si traías otra cosa, la deja ahí). */
  async recoger(o) {
    const r = this.objs.get(o.id), k = r?.o.e?.k;
    if (!r || !COSAS_MANO[k]) return;
    if (!(await this.irJunto({ id: o.id }))) return;
    if (!this.objs.has(o.id)) return;
    if (this.yo.lleva) this.soltar();
    this.sync.op({ o: "quita", id: o.id });
    this._pintarCasa(this.sync.casa());
    this._ponerLleva(this.yo, k); this.sonar("levantar"); this._mandarYo({ lleva: k });
  }
  /** Brincar en el trampolín un ratito (rebota y suena). */
  trampolin(o, n) {
    const m = this.yo, y0 = m.y, orden = ++m.orden;
    m.n.style.transitionDuration = ".25s"; this._ponerMono(m, m.gx, o.y - 20, o.y); m.n.style.zIndex = zMono(o.y + 40);
    m.n.classList.add("g-trampolin");
    this._mandarYo({ ev: { k: "gesto", t: "brinca" } });
    let i = 0;
    const t = setInterval(() => { if (!this.vivo || m.orden !== orden || i++ > 5) { clearInterval(t); m.n.classList.remove("g-trampolin"); if (this.vivo && m.orden === orden) { this._ponerMono(m, m.gx, y0); m.n.style.zIndex = zMono(y0); } return; } this.sonar("trampolin"); rebote(n, "salta"); }, 560);
  }
  /** Cocinar algo (mesa.js): desde «¿Qué cocinamos?», el micro o la licuadora. */
  cocinar(o, k) { return cocinar(this, o, k); }
  /** Una tecla del piano: su nota, notitas que salen y tu monito tocando (tu amorcito lo ve). */
  tocarNota(o, midi) {
    const m = this.yo;
    this.sonar("piano", { nota: midi });
    this.mientras(o, "suena", 800);
    this.particulas("nota", { gx: o.gx + (Math.random() * 60 - 30), y: o.y - (o.def?.h || 140) - 10 }, 0, 0, 1);
    clearTimeout(m.ttoca);
    m.n.classList.add("tocando");
    m.ttoca = setTimeout(() => m.n.classList.remove("tocando"), 700);
    // Las notas viajan en grupitos para que tu amorcito las oiga si está cerca.
    (this._notas ||= []).push(midi);
    if (!this._tNotas) this._tNotas = setInterval(() => {
      const ns = (this._notas || []).splice(0, 8);
      if (!ns.length) { clearInterval(this._tNotas); this._tNotas = null; return; }
      this._mandarYo({ ev: { k: "notas", t: ns.join(".") } });
    }, 380);
  }

  /** Lo que hacen juntos: tu monito va con el de tu amorcito y lo hacen los dos. */
  juntos(k) {
    this.necesidades?.sumar("diversion", 6);
    const yo = this.yo, el2 = this.suyo;
    if (k === "regalo") {
      if (!yo.lleva) return;
      const cosa = yo.lleva;
      this._volar(cosa, yo.gx + 20 * yo.mira, yo.y - 60, el2.gx, el2.y - 60);
      this._ponerLleva(yo, "");
      this.sonar("regalo");
      setTimeout(() => this.particulas("corazon", { gx: el2.gx, y: el2.y - 130 }, 0, 0, 5), 500);
      this._mandarYo({ lleva: "", ev: { k: "regalo", t: cosa } });
      return;
    }
    // (Fase 127) De malla los dos y en el mismo cuarto: se acerca y bailan un vals agarrados (vals.js).
    if (k === "bailemos" && this.vals.puede(yo, el2) && !reducido()) {
      const lado = yo.gx < el2.gx ? -1 : 1, orden = ++yo.orden, gx = el2.gx + lado * 50;
      this._mandarYo({ accion: "", mueble: "", ...enCuartoXY(gx, el2.y), mira: -lado, ev: { k: "bailemos" } });
      this._caminar(yo, gx, el2.y, () => { if (yo.orden !== orden || !this.vivo) return; this._mirar(yo, -lado); this._mirar(el2, lado); if (this.vals.puede(yo, el2)) this.vals.empezar(yo, el2); });
      return;
    }
    if (k === "bailemos") { this.gesto(yo, "baila", false); this.gesto(el2, "baila", false); this._mandarYo({ ev: { k: "bailemos" } }); return; }
    // Abrazo, besito, chócalas, de la mano, cosquillas, selfie o empujar el columpio: primero se acerca.
    const lado = yo.gx < el2.gx ? -1 : 1, enPiso = !el2.mueble;
    const gx = el2.gx + lado * ({ choca: 58, manita: 52, selfie: 50, empujar: 62 }[k] || 44), y = enPiso ? el2.y : lim(el2.y + 30, FONDO, frenteDe(enCuarto(el2.gx).c));
    if (yo.mueble) this._pose(yo, "");
    const orden = ++yo.orden;
    this._caminar(yo, gx, y, () => {
      if (yo.orden !== orden || !this.vivo) return;
      this._mirar(yo, -lado);
      this._juntosHacer(k, yo, el2);
    });
    this._mandarYo({ accion: "", mueble: "", ...enCuartoXY(gx, y), mira: -lado, ev: { k, t: "" } });
  }
  /** `a` hace la cosa con `b` (en los dos teléfonos se ve igual). */
  _juntosHacer(k, a, b) {
    this.ultimoJuntos = k;
    const poner = (m, clases, ms = 2300) => { this._limpiarGestos(m); void m.n.offsetWidth; m.n.classList.add(...clases); m.tgesto = setTimeout(() => m.n.classList.remove(...clases), ms); };
    // Empujar el columpio: quien empuja estira los brazos y quien va sentado vuela alto un ratito.
    if (k === "empujar") {
      poner(a, ["g-empuja"], 1200);
      b.n.classList.add("empujado"); clearTimeout(b.tEmpuje);
      const arbol = this.objs.get(String(b.mueble).split(":")[0]);
      arbol?.n.classList.add("empujado");
      b.tEmpuje = setTimeout(() => { b.n.classList.remove("empujado"); arbol?.n.classList.remove("empujado"); }, 4600);
      this.sonar("columpio"); setTimeout(() => this.vivo && this.sonar("columpio", { volumen: 0.6 }), 1300);
      this._globo(b, "¡Wiii!", 1800);
      vibrar(10);
      return;
    }
    const clase = { abrazo: ["g-abrazo", "enamorado"], beso: ["g-besito", "enamorado"], choca: ["g-choca"], manita: ["g-manita", "enamorado"], selfie: ["g-saluda", "g-selfie"] }[k];
    for (const m of [a, b]) {
      if (m.accion && m.accion !== "sentado") continue;
      if (k === "cosquillas") poner(m, m === a ? ["g-cosquillas"] : ["g-rie"], 2000);
      else if (clase) poner(m, clase, k === "manita" ? 3600 : 2300);
    }
    if (!b.mueble) this._mirar(b, a.gx < b.gx ? -1 : 1);
    this.reacciones?.juntos(k, a, b);
    const medio = { gx: (a.gx + b.gx) / 2, y: Math.min(a.y, b.y) - 120 };
    if (k === "abrazo") { this.sonar("abrazo"); this.particulas("corazon", medio, 0, 0, 7); vibrar(14); }
    if (k === "beso") { this.sonar("beso"); this.particulas("corazon", medio, 0, 10, 9); vibrar(12); }
    if (k === "choca") { this.sonar("aplauso", { volumen: 0.8 }); this.particulas("chispa", medio, 0, 0, 7); vibrar(10); }
    if (k === "manita") { this.sonar("beso", { volumen: 0.6 }); this.particulas("corazon", medio, 0, 30, 4); }
    if (k === "cosquillas") { this.sonar("risa"); this.particulas("chispa", { gx: b.gx, y: b.y - 90 }, 0, 0, 5); }
    if (k === "selfie") { this.sonar("clic"); this.raiz.classList.remove("flash"); void this.raiz.offsetWidth; this.raiz.classList.add("flash"); this.particulas("estrella", medio, 0, 0, 5); if (a === this.yo) aviso("¡Qué bonita foto de los dos!", 2200); }
  }

  /** (Fase 58) Brincar en un charquito: camina, brinca, salpica (con su sonido) y tu amorcito lo ve. */
  brincarCharco(ch, m = this.yo, mandar = true) {
    const orden = ++m.orden;
    const brinca = () => {
      if (m.orden !== orden || !this.vivo) return;
      this.gesto(m, "brinca", false);
      setTimeout(() => {
        if (!this.vivo) return;
        this.lluviaF?.chapoteo(ch.gx, ch.y);
        this.particulas("agua", { gx: ch.gx, y: ch.y }, 0, -6, 6);
        if (m === this.yo || this._visible(m)) this.sonar("charco", { volumen: m === this.yo ? 1 : 0.6, gx: m.gx });
        if (m === this.yo) { vibrar(18); this.necesidades?.sumar("diversion", 6); }
      }, 260);
    };
    this._caminar(m, ch.gx, ch.y, brinca);
    if (mandar) this._mandarYo({ accion: "", mueble: "", ev: { k: "charco", t: `${Math.round(ch.gx)},${Math.round(ch.y)}` } });
  }

  /** (Fase 57) Si tu amorcito te manda un mensajito rápido mientras están en la casita, su monito te lo dice. */
  _alToque({ tipo, texto }) {
    if (!this.vivo) return;
    const m = this.suyo;
    this.gesto(m, { besitos: "volado", teamo: "corazon", cuidate: "saluda" }[tipo] || "saluda", false);
    this._globo(m, texto || { besitos: "¡Muak, muak!", teamo: "¡Te amo!", cuidate: "¡Cuídate mucho!" }[tipo] || "", 5200);
    if (this._visible(m)) this.particulas("corazon", { gx: m.gx, y: m.y - 120 }, 0, 0, 6);
  }

  /** Partículas (corazones, burbujas, chispas, notas, vapor, agua, hojas, polvo, migajas…). */
  particulas(tipo, ref, dx = 0, dy = 0, n = 4) {
    if (!this.vivo) return;
    // (Cuántas, según el perfil de gráficos: de 1 en Máximo rendimiento a más en Ultra.)
    n = reducido() ? Math.min(n, 1) : Math.min(this.gfx === "ultra" ? Math.ceil(n * 1.4) : n, maxParticulas(this.gfx));
    const gx0 = (ref.gx ?? 0) + dx, y0 = (ref.y ?? ref.o?.y ?? SUELO) + dy;
    // (Fase 61: a la hondura de quien las suelta, con la perspectiva de la cajita.)
    const quien = [this.yo, this.suyo].find((m) => m && Math.abs(m.gx - (ref.gx ?? 0)) < 90 && (m.prof ?? m.y) >= y0 - 4);
    const v = this._vista(gx0, y0, lim(ref.prof ?? quien?.prof ?? quien?.y ?? y0, PISO, H)), gx = v.x, y = v.y;
    for (let i = 0; i < n; i++) {
      const p = el("i.ca-part." + tipo, { style: { left: gx + (Math.random() * 44 - 22) * v.s + "px", top: y + (Math.random() * 16 - 8) + "px", animationDelay: (i * 0.09).toFixed(2) + "s", "--dx": (Math.random() * 60 - 30).toFixed(0) + "px", "--rot": (Math.random() * 60 - 30).toFixed(0) + "deg" } });
      this.mundo.append(p);
      setTimeout(() => p.remove(), 1700 + i * 90);
    }
  }

  /* ═════════════ Tocar, cargar y acomodar ═════════════ */
  _enlazar() {
    let g = null;
    const m = this.mundo;
    // (Fase 79) EL DEDO ES TUYO MIENTRAS ARRASTRAS: en el teléfono, si el dedo se movía tantito de lado, el navegador
    // creía que querías deslizar (la vista o la tira de cositas del cajón), cancelaba el arrastre y la cosa se quedaba
    // «puesta donde sea». Este escucha está desde que se abre la casita (si se pusiera al empezar a arrastrar, el
    // teléfono ya no lo dejaría cancelar nada) y sólo frena el deslizar cuando de verdad llevas algo.
    this.raiz.addEventListener("touchmove", (e) => {
      if (e.cancelable && (this.arrastrandoId || this._levantando || this._agarrando || this._llevaNuevo || this.yo?.n.classList.contains("cargado"))) e.preventDefault();
    }, { passive: false });
    // (Fase 77) Un menú abierto se cierra al tocar cualquier otra cosa (botones del HUD incluidos): nunca se queda
    // detrás de una hojita. El botón «Más» lo abre y lo cierra.
    this.raiz.addEventListener("pointerdown", (e) => { if (this.menu && !e.target.closest?.(".ca-menu") && !this.masB?.contains(e.target)) this.cerrarMenu(); }, true);
    m.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      // (Fase 77) Un segundo dedo no empieza otro gesto encima del primero (antes lo reemplazaba y lo que ibas
      // arrastrando o cargando se quedaba levantado para siempre): si ya llevas algo, se ignora; si no, es un pellizco.
      if (g && g.id !== e.pointerId) { if (!g.arrastra && !g.cargando) { clearTimeout(g.tl); g.espera = false; g.deslizo = true; } return; }
      if (g) this._cancelarGesto();   // (un gesto viejo sin soltar —el mouse se soltó fuera de la ventana—)
      this.cerrarMenu();
      const t = e.target, mono = t.closest(".ca-monito"), on = t.closest(".ca-obj");
      const p = this._xy(e);
      // (Fase 103) Sentado de bulto, el monito va dentro del dibujo del mueble: tocarlo a él (no al mueble) abre su
      // menú (para cambiar de postura); tocar el mueble fuera de él sigue siendo pararse.
      const sentadoAqui = !mono ? [this.yo, this.suyo].find((q) => q?._3d && this._tocaBulto(q, e.clientX, e.clientY)) : null;
      g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), mov: 0, blanco: t, mono: sentadoAqui || (mono === this.yo.n ? this.yo : mono === this.suyo.n ? this.suyo : null), obj: on && !sentadoAqui ? this.objs.get(on.dataset.id) : null, p0: p };
      // Al acomodar todo se agarra; jugando, tu monito y las cosas portátiles (mascotas, osito, cojín…).
      g.jugando = !this.editando && !g.mono && !!g.obj?.d.portatil;
      // (Fase 98) Jugando, si el dedo cae en una almohada de un mueble de código (el sofá), la arrastras tú (con su física).
      if (!this.editando && !g.mono && g.obj?.d.codigo?.almohadas && this.codigo?.almohadaEn(g.obj.o.id, e.clientX, e.clientY)) { g.alm = true; this._agarrando = true; try { m.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
      // (Fase 64) Con el mouse, arrastrar el piso mueve la cámara (como deslizar con el dedo).
      /* (Fase 135) «Seguir tu dedo»: lo que arrastras en el piso no mueve la vista, lleva a tu monito. */ g.sigue = !this.editando && !g.mono && !g.jugando && !g.alm && this.andar?.k === "arrastra";
      if (e.pointerType === "mouse" && !this.editando && !g.mono && !g.obj && !g.sigue) g.pan = { sl: this.vistaN.scrollLeft, st: this.vistaN.scrollTop };
      // (Fase 79) Si este dedo va a arrastrar algo (lo elegido al acomodar, una cosa portátil jugando) o a cargar a tu
      // monito, el navegador ya no puede usarlo para deslizar la vista (el escucha de touchmove al principio de _enlazar).
      this._agarrando = g.sigue || !!(g.obj && (g.jugando || (this.editando && (e.pointerType === "mouse" || this.sel === g.obj)))) || (!this.editando && g.mono === this.yo);
      if (this.editando || g.jugando) {
        if (g.obj) g.off = { dx: (g.obj.v?.x ?? g.obj.gx) - p.X, dy: (g.obj.v?.y ?? g.obj.o.y) - p.y };   // (Fase 75: desde el pie que se ve)
        // (Fase 73) Acomodando con el dedo, lo que NO está elegido no se mueve al deslizar (deslizar mueve la vista):
        // para moverlo, tócalo primero, o déjalo presionado un ratito (se elige, vibra y ya lo llevas).
        if (g.obj && this.editando && e.pointerType !== "mouse" && this.sel !== g.obj) {
          g.espera = true;
          const G0 = g;
          g.tl = setTimeout(() => {
            if (g !== G0 || G0.mov > 9) return;
            G0.espera = false; this._levantando = true;
            this._seleccionar(G0.obj); try { navigator.vibrate?.(12); } catch (er) { /* nada */ }
            try { m.setPointerCapture(G0.id); } catch (er) { /* nada */ }
          }, 330);
        } else if (g.obj) { try { m.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
      } else if (g.mono === this.yo) { try { m.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } }
    });
    // (Fase 77) Si empieza un pellizco (dos dedos), el gesto del primer dedo se cancela: lo que iba arrastrando regresa a
    // su lugar y tu monito se queda donde estaba (antes el primer dedo seguía arrastrando o cargando mientras hacías zoom).
    this._cancelarGesto = () => {
      const G = g; if (!G) return; if (G.sigue) this.andar?.dedo(null);
      g = null; clearTimeout(G.tl); this._levantando = false; this._agarrando = false;
      if (G.arrastra && G.obj) this._cancelarArrastre(G);
      if (G.cargando) { const mo = this.yo; mo.n.classList.remove("cargado"); mo.n.style.transitionDuration = "0s"; this._ponerMono(mo); }
      cancelAnimationFrame(this._rqAuto);
    };
    m.addEventListener("pointermove", (e) => {
      if (!g || e.pointerId !== g.id) return;
      if (this._pellizcando) { if (g.arrastra || g.cargando || g.sigue) this._cancelarGesto(); else g.deslizo = true; return; }
      g.mov = Math.max(g.mov, Math.hypot(e.clientX - g.x0, e.clientY - g.y0));
      if (g.espera) { if (g.mov > 9) { clearTimeout(g.tl); g.espera = false; g.obj = null; g.deslizo = true; } return; }
      if (g.mov < 7) return;
      g.ultimo = e;
      if (g.sigue) { g.deslizo = true; this.andar.dedo(e.clientX, e.clientY); if (e.cancelable) e.preventDefault(); return; }
      if (g.alm) { if (!g.almIba) { g.almIba = true; this.codigo?.puntero(g.obj.o.id, "down", g.x0, g.y0); this.sonar("pop", { volumen: 0.4 }); } this.codigo?.puntero(g.obj.o.id, "move", e.clientX, e.clientY); e.preventDefault(); return; }
      if (g.pan) { this.vistaN.scrollLeft = g.pan.sl - (e.clientX - g.x0); this.vistaN.scrollTop = g.pan.st - (e.clientY - g.y0); this._libreCam?.(); return; }
      if ((this.editando || g.jugando) && g.obj) { this._arrastrarObj(g, e); e.preventDefault(); }
      else if (!this.editando && g.mono === this.yo) { this._cargar(g, e); e.preventDefault(); }
    });
    const fin = (e, cancelado = false) => {
      if (!g || e.pointerId !== g.id) return;
      const G = g; g = null; clearTimeout(G.tl); this._levantando = false; this._agarrando = false;
      // (Fase 79) Si el navegador canceló el dedo a medio arrastre (en el teléfono pasa cuando cree que quieres deslizar),
      // NO se suelta ahí donde iba: se sigue con el toque hasta que de verdad levantes el dedo.
      if (cancelado && e.pointerType === "touch" && (G.arrastra || G.cargando)) {
        const u = G.ultimo || e;
        this._seguirToque(u.clientX, u.clientY,
          (ev) => { if (G.arrastra) this._arrastrarObj(G, ev); else this._cargar(G, ev); },
          (ev) => { cancelAnimationFrame(this._rqAuto); if (G.arrastra) this._soltarObj(G, ev); else this._soltarMono(G, ev); });
        return;
      }
      if (G.sigue) this.andar?.dedo(null);
      if (G.almIba) { this.codigo?.puntero(G.obj.o.id, "up", e.clientX, e.clientY); return; }
      if (G.deslizo) return;
      cancelAnimationFrame(this._rqAuto);
      if (G.arrastra) { this._soltarObj(G, e); return; }
      if (G.cargando) { this._soltarMono(G, e); return; }
      if (cancelado || G.mov > 10 || performance.now() - G.t0 > 700 || this._mirando || this._pellizcando) return;   // (dedo presionado = sólo mirar; pellizco = zoom)
      // (Fase 63) Una puerta: tu monito va, la abre y entra (al acomodar: eliges a dónde lleva).
      const pu = G.blanco?.closest?.(".ca-puerta");
      if (pu && !G.mono) return this.puertasN.tocar(pu.dataset.puerta);
      if (this.editando) { this._seleccionar(G.obj || null); return; }
      // (Fase 64) Algo del escenario del patio (un árbol, la fuente, un letrero…).
      // (Fase 67) Algo para recoger (una zarza con bayas, un hongo, una flor, una piña).
      const fo = !G.mono && !G.obj && G.blanco?.closest?.(".ca-forraje");
      if (fo) return this.recolectar.tocar(fo.dataset.forraje);
      const es = !G.mono && !G.obj && G.blanco?.closest?.(".ca-esc");
      if (es) return this.patio.tocar(es.dataset.esc);
      if (G.mono === this.yo) return this._menuYo();
      if (G.mono === this.suyo) return this._menuSuyo();
      if (G.obj) { this._toqueXY = { x: e.clientX, y: e.clientY }; return this._tocarObj(G.obj); }
      // El piso (o la pared): camina hasta ahí. (Lloviendo, si tocas un charco, ¡brincas en él!)
      const p = this._xy(e);
      const ch = this.climaActual() !== "sol" ? charcoEn(p.x, p.y) : null;
      if (ch) { this.brincarCharco(ch); return; }
      const ay0 = lim(p.y >= PISO - 10 ? p.y : this.yo.mueble ? SUELO : this.yo.y, FONDO, frenteDe(this.vistaCuarto)), x0 = inicioDe(this.vistaCuarto);
      // (Fase 63: si tocaste encima de un mueble, la flechita sale en el lugar libre más cercano, a donde de verdad llega.)
      let [ax, ay] = this.nav.libre(this.vistaCuarto, lim(desproyectar(p.X, ay0), x0 + 20, x0 + cuarto(this.vistaCuarto).w - 20), ay0);
      // (Fase 68) Si tocas la pared desde lejos, tu monito se avienta corriendo contra ella (¡pum!).
      const cuV = cuarto(this.vistaCuarto);
      this.yo._trote = this.yo._embiste = false;
      if (p.y < PISO - 10 && !cuV.afuera && !this.yo.mueble && !this.herramienta()) {
        const bx = lim(desproyectar(p.X, FONDO), x0 + 30, x0 + cuV.w - 30), [px, py] = this.nav.libre(this.vistaCuarto, bx, FONDO + 2);
        if (Math.hypot(px - this.yo.gx, (py - this.yo.y) * 1.6) > 300 && Math.abs(py - FONDO) < 30) { ax = px; ay = py; this.yo._trote = true; this.yo._embiste = true; }
      }
      this._flecha(ax, ay);
      // (Fase 64) Con la escoba (o el trapeador, la aspiradora…) en la mano: va y limpia ahí.
      if (["barrer", "trapear", "aspirar"].includes(this.herramienta())) this._caminar(this.yo, ax, ay, () => this._limpiar());
      else this._caminar(this.yo, ax, ay);
      this.yo.orden++;
      this._mandarYo({ accion: "", mueble: "" });
    };
    // (Fase 77) En toda la casita (no sólo en el mundo): si el dedo o el mouse se suelta encima de un botón, el gesto
    // también termina (antes se quedaba a medias).
    this.raiz.addEventListener("pointerup", (e) => fin(e));
    this.raiz.addEventListener("pointercancel", (e) => fin(e, true));
    m.addEventListener("contextmenu", (e) => e.preventDefault());
    // (Fase 60) Mientras tu dedo está en la pantalla: la cámara no te pelea y tu monito voltea a verlo.
    const v = this.vistaN;
    let rqMira = 0, ult = null;
    const mira = (x, y) => { ult = [x, y]; if (!rqMira) rqMira = requestAnimationFrame(() => { rqMira = 0; if (ult) this._mirarDedo(...ult); }); };
    const suelta = () => { this._dedoAbajo = false; ult = null; cancelAnimationFrame(rqMira); rqMira = 0; this._mirarDedo(null); };
    v.addEventListener("pointerdown", (e) => { this._dedoAbajo = true; this._dedo0 = [e.clientX, e.clientY]; cancelAnimationFrame(this._rqCam); this._rqCam = 0; mira(e.clientX, e.clientY); }, { passive: true });
    // (Fase 64) Si deslizas la vista con el dedo (o la rueda del mouse), la cámara te deja explorar: ya no regresa sola.
    const libre = () => { if (this._agarrando || this.arrastrandoId || this.yo.n.classList.contains("cargado") || this._mirando || this.editando) return; if (!this._camLibre) { this._camLibre = true; cancelAnimationFrame(this._rqCam); this._rqCam = 0; } this._verEnfocar(); };
    v.addEventListener("touchmove", (e) => { const t = e.touches[0], d0 = this._dedo0; if (t && d0 && Math.hypot(t.clientX - d0[0], t.clientY - d0[1]) > 14) libre(); }, { passive: true });
    v.addEventListener("wheel", () => libre(), { passive: true });
    this._libreCam = libre;
    v.addEventListener("pointermove", (e) => { if (this._dedoAbajo) mira(e.clientX, e.clientY); }, { passive: true });
    v.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) { this._dedoAbajo = true; mira(t.clientX, t.clientY); } }, { passive: true });
    for (const ev of ["pointerup", "pointercancel", "touchend", "touchcancel"]) v.addEventListener(ev, (e) => { if (e.type === "pointercancel" && e.pointerType === "touch") return; if (e.touches?.length) return; suelta(); }, { passive: true });
    // (Fase 62) Dedo PRESIONADO (quieto un ratito): la cámara ya no se mueve y tu monito te sigue con la cabecita y los
    // ojitos a donde muevas el dedo; al soltarlo vuelve a verte de frente (y no camina).
    let tMira = 0, x0 = 0, y0 = 0;
    const quitarMira = () => { clearTimeout(tMira); tMira = 0; if (this._mirando) { this._mirando = false; this.raiz?.classList.remove("mirando"); } };
    v.addEventListener("pointerdown", (e) => {
      quitarMira();
      if (this.editando || e.button > 0 || e.target.closest?.(".ca-monito, button, .ca-menu")) return;
      const o = e.target.closest?.(".ca-obj");
      if (o && this.objs.get(o.dataset.id)?.d.portatil) return;
      x0 = e.clientX; y0 = e.clientY;
      if (this.andar?.k === "arrastra") return;
      tMira = setTimeout(() => { tMira = 0; this._mirando = true; this.raiz?.classList.add("mirando"); vibrar(6); }, 320);
    }, { passive: true });
    const movio = (x, y) => { if (tMira && Math.hypot(x - x0, y - y0) > 10) { clearTimeout(tMira); tMira = 0; } };
    v.addEventListener("pointermove", (e) => movio(e.clientX, e.clientY), { passive: true });
    v.addEventListener("touchmove", (e) => { if ((this._mirando || this._levantando || this.arrastrandoId) && e.cancelable) e.preventDefault(); const t = e.touches[0]; if (t) movio(t.clientX, t.clientY); }, { passive: false });
    for (const ev of ["pointerup", "pointercancel", "touchend", "touchcancel"]) v.addEventListener(ev, (e) => { if (e.touches?.length) return; setTimeout(quitarMira, 0); }, { passive: true });
    // Con el teclado (Enter sobre una cosa), lo mismo que tocarla.
    m.addEventListener("keydown", (e) => { const pu = (e.key === "Enter" || e.key === " ") && e.target.closest?.(".ca-puerta"); if (pu) { e.preventDefault(); this.puertasN.tocar(pu.dataset.puerta); return; } if ((e.key === "Enter" || e.key === " ") && e.target.closest?.(".ca-obj")) { e.preventDefault(); const r = this.objs.get(e.target.closest(".ca-obj").dataset.id); if (r) this._tocarObj(r); } });
  }
  _tocarObj(r) {
    const d = r.d, o = { ...r.o, def: d, gx: r.gx };
    // (Fase 68) Lo que se cayó (o se chueó) se levanta: tu monito va y lo pone en su lugar.
    if (!this.herramienta() && this.fisica?.levantable(r)) return this.fisica.levantar(r);
    // (Fase 64) Lo que se rompió se queda de adorno: ya no se usa (se arregla al acomodar).
    if ((r.o.e?.dano | 0) >= 2) { rebote(r.n); this.sonar("nop"); this._globo(this.yo, "Está roto: lo puedes arreglar al acomodar", 2800); return; }
    // (Fase 64) Con una herramienta en la mano: el plumero sacude, la regadera riega y la escoba barre junto a lo que tocaste.
    const h = this.herramienta();
    if (h === "sacudir" && !d.mascota && d.al !== "herramienta") return this._sacudirObj(r);
    if (h === "regar" && /flor|planta|maceta|arbol|arbusto|cactus|jardinera|monstera|huerto|colgante|rosita|arbolito/.test(d.k)) return this._regarObj(r);
    if (["barrer", "trapear", "aspirar"].includes(h) && d.al !== "herramienta" && d.al !== "basura" && !d.lugares) { this.irJunto({ id: r.o.id }).then((ok) => ok && this._limpiar()); return; }
    if (["trampolin", "consola", "arcade", "guitarra", "pintar", "telescopio", "bici", "musica", "boing"].includes(d.al)) this.necesidades?.sumar("diversion", 5);
    // (Fase 76) Un gabinete con puertas (las barras, el fregadero): tocar sus puertas las abre (y ahí guardas cosas);
    // tocar lo de arriba hace lo de siempre (el café, el tostador…). Abierto, cualquier toque lo cierra.
    const T = this._toqueXY; this._toqueXY = null;
    if (d.guarda?.abrirDesde != null && d.al !== "guarda" && T) {
      const B = r.n.getBoundingClientRect(), fy = B.height ? (T.y - B.top) / B.height : 0;
      if (r.o.e?.abierto || fy >= d.guarda.abrirDesde) { ACCIONES.guarda(this, o, r.n); return; }
    }
    this._foco = { gx: r.gx, t: performance.now() };
    this.reacciones?.toco(r);   // (Fase 126) la cosa responde y todos se dan cuenta
    if (d.al && ACCIONES[d.al]) { ACCIONES[d.al](this, o, r.n); return; }
    if (d.lugares) { this.usarLugar(o); return; }
    if (this.detalles?.toca(r, true, T)) return;   // (Fase 127) nieva, rocía, se voltea, suelta mariposas…
    this.sonar("pop", { volumen: 0.6 });
  }
  /** (Fase 83) Caminar a un punto del piso (desde el 3D): a lo libre más cercano, con la flechita y avisándole a tu amorcito. */
  irAlPiso(gx, y) {
    const c = this.vistaCuarto, x0 = inicioDe(c);
    this.cerrarMenu();
    if (c === "jardin" && this.afuera?.enPorton(gx - x0, y)) { this.afuera.ir(); return [gx, y]; }   // (Fase 131)
    const [ax, ay] = this.nav.libre(c, lim(gx, x0 + 20, x0 + cuarto(c).w - 20), lim(y, FONDO, frenteDe(c)));
    this.yo._trote = this.yo._embiste = false;
    this._flecha(ax, ay);
    if (["barrer", "trapear", "aspirar"].includes(this.herramienta())) this._caminar(this.yo, ax, ay, () => this._limpiar());
    else this._caminar(this.yo, ax, ay);
    this.yo.orden++;
    this._mandarYo({ accion: "", mueble: "" });
    return [ax, ay];
  }
  _menuYo() {
    const m = this.yo, ops = GESTOS.map(([k, t]) => [k, t, () => this.gesto(m, k)]);
    ops.unshift(["decir", "Decir algo", () => this.mensajes.barra(true)]);   // (lo más fácil: tocarte y escribir; lo del momento va antes)
    if (m.accion === "columpio" && !this.solo) ops.unshift(["empujar", "Pedir que me empuje", () => { this._globo(m, `${this.pareja}, ¡empújame!`, 3800); this._mandarYo({ dice: "¡Empújame!" }); }]);
    const c = COSAS_MANO[m.lleva];
    if (c?.comible) ops.unshift(["comer", `Comer ${c.n.toLowerCase()}`, () => this.comer()]);
    if (m.lleva) ops.push(["soltar", "Soltar", () => this.soltar()]);
    const h = this.herramienta();
    if (["barrer", "trapear", "aspirar"].includes(h)) ops.unshift(["escoba", { barrer: "Barrer aquí", trapear: "Trapear aquí", aspirar: "Aspirar aquí" }[h], () => this._limpiar()]);
    // (Fase 103) Sentado: cambiar de postura (las que se pueden en ese mueble).
    if (m.mueble && (m.accion === "sentado" || m.accion === "dormido")) {
      const ICO_P = { ladito: "noche", boca: "sol", ovillo: "plegar", cabecera: "sentarse", abraza: "abrazo", normal: "sentarse", abiertas: "estira", cruzadas: "plegar", estiradas: "estira", brazo: "manita", atras: "sol", adelante: "piensa", lado: "girar", acostado: "noche" };
      ops.unshift(...this.posturasDe(m).map((k) => [ICO_P[k] || "sentarse", POSTURAS[k], () => this.postura(m, k, true)]));
    }
    if (m.mueble) ops.unshift(["brinca", "Pararme", () => this.pararse()]);
    P.menuMonito(this, m, ops, "Tú");
  }
  _menuSuyo() {
    const ops = JUNTOS.map(([k, t]) => [k, t, () => this.juntos(k)]);
    ops.unshift(["decir", "Platicar", () => this.platicas.pedir()]);   // (Fase 128)
    ops.unshift(this.traes.activo ? ["traes", "Terminar las traes", () => this.traes.terminar(true)] : ["traes", "Jugar a las traes", () => this.traes.empezar()]);
    if (this.yo.lleva) ops.unshift(["regalo", `Regalarle ${COSAS_MANO[this.yo.lleva].n.toLowerCase()}`, () => this.juntos("regalo")]);
    if (this.suyo.accion === "columpio") ops.unshift(["empujar", "Empujar el columpio", () => this.juntos("empujar")]);
    P.menuMonito(this, this.suyo, ops, `Con ${this.pareja}`);
  }
  cerrarMenu() { const n = this.menu; if (!n) return false; this.menu = null; n.classList.remove("ver"); setTimeout(() => n.remove(), 180); return true; }
  cerrarHoja() { const h = this.panel; if (!h) return false; this.panel = null; try { h._alCerrar?.(); } catch (e) { /* nada */ } h.classList.remove("ver"); h.style.transform = ""; setTimeout(() => h.remove(), 260); this.sonar("cerrar", { volumen: 0.5 }); return true; }

  // ── Cargar a tu monito con el dedo ──
  _cargar(g, e) {
    const m = this.yo, p = this._xy(e);
    if (!g.cargando) { g.cargando = true; m.orden++; m._enRuta = false; clearTimeout(m.tc); clearInterval(m.tp); this._pose(m, ""); m.n.classList.remove("camina"); m.n.classList.add("cargado"); m.n.style.transitionDuration = "0s"; vibrar(10); this.sonar("levantar"); this._colgar(m); }
    const x0 = inicioDe(this.vistaCuarto);
    m.y = Math.min(frenteDe(this.vistaCuarto), p.y + 74); m.gx = lim(desproyectar(p.X, lim(m.y, PISO, H)), x0 + 20, x0 + cuarto(this.vistaCuarto).w - 20);
    m.n.style.left = p.X.toFixed(1) + "px"; m.n.style.top = m.y.toFixed(1) + "px";
    this._autoDeslizar(e);
  }
  /**
   * (Fase 127) Cuelga de tu dedo como péndulo de verdad: al moverlo se queda atrás, se pasa, se mece y se calma solo
   * (θ'' = −(g/L)·sen θ − (a/L)·cos θ − roce, con `a` lo que acelera tu dedo).
   */
  _colgar(m) {
    if (reducido()) return;
    const caja = m.caja, L = 120, g = 2300; let th = 0, w = 0, x0 = null, v0 = 0, t0 = performance.now();
    m.n.classList.add("pendulo");
    const paso = () => {
      if (!this.vivo || !m.n.classList.contains("cargado")) {   // (al soltarlo se endereza en lo que cae)
        m.n.classList.remove("pendulo"); if (Math.abs(th) > 0.02) caja.animate([{ rotate: th + "rad" }, { rotate: -th * 0.35 + "rad" }, { rotate: "0rad" }], { duration: 380, easing: "ease-out" });
        caja.style.rotate = ""; return;
      }
      const t = performance.now(), dt = Math.min(0.05, Math.max(0.001, (t - t0) / 1000)), x = parseFloat(m.n.style.left) || 0; t0 = t;
      const v = x0 == null ? 0 : (x - x0) / dt, a = lim((v - v0) / dt, -9000, 9000); x0 = x; v0 = v0 + (v - v0) * 0.5;
      for (let i = 0; i < 4; i++) { w += (-(g / L) * Math.sin(th) + (a / L) * 0.55 * Math.cos(th) - 2.1 * w) * (dt / 4); th = lim(th + w * (dt / 4), -1.1, 1.1); }
      caja.style.rotate = th.toFixed(3) + "rad";
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
  _soltarMono(g, e) {
    const m = this.yo, p = this._xy(e);
    m.n.classList.remove("cargado");
    // ¿Lo soltaste encima de algo para sentarse o acostarse? Lo usa.
    for (const r of [...this.objs.values()].reverse()) {
      if (!r.d.lugares || r.d.al === "estufa" || r.d.al === "parrilla") continue;
      const v = r.v || { x: r.gx, y: r.o.y, s: 1 }, w = r.d.w * v.s, x0 = v.x - w / 2, y0 = v.y - r.d.h * v.s;
      if (p.X >= x0 && p.X <= x0 + w && p.y + 40 >= y0 && p.y + 40 <= v.y + 20) { this.usarLugar({ id: r.o.id }); return; }
    }
    m.y = lim(m.y, FONDO, frenteDe(this.vistaCuarto));
    // (Fase 64) Si lo soltaste en el agua, las espinas o encima de algo, cae en el lugar libre más cercano.
    [m.gx, m.y] = this.nav.libre(this.vistaCuarto, m.gx, m.y);
    m.n.style.transitionDuration = ".34s"; this._ponerMono(m); m.n.style.zIndex = zMono(m.y);
    m.n.classList.add("aterriza"); setTimeout(() => m.n.classList.remove("aterriza"), 480);
    this.sonar("golpe-suave", { gx: m.gx }); this.particulas("polvo", { gx: m.gx, y: m.y }, 0, 0, 3);
    this._mandarYo({ accion: "", mueble: "" });
  }
  /** Si arrastras cerca de la orilla, la casita se desliza sola hacia ese lado. */
  _autoDeslizar(e) {
    cancelAnimationFrame(this._rqAuto);
    const v = this.vistaN, R = v.getBoundingClientRect(), borde = Math.min(60, R.width * 0.12), mapa = !!this._hondo;
    const dir = e.clientX < R.left + borde ? -1 : e.clientX > R.right - borde ? 1 : 0;
    // (Fase 64) En el patio, también para arriba y para abajo.
    const fondoV = R.bottom - (this.editando ? (this.cajonN?.offsetHeight || 0) + 12 : 0);
    const dirY = !mapa ? 0 : e.clientY < R.top + borde * 1.4 ? -1 : e.clientY > fondoV - borde * 1.6 && e.clientY < fondoV ? 1 : 0;
    if (!dir && !dirY) return;
    const paso = () => { v.scrollLeft += dir * 9; v.scrollTop += dirY * 9; this._rqAuto = requestAnimationFrame(paso); };
    this._rqAuto = requestAnimationFrame(paso);
  }

  /* ═════════════ Acomodar (editar la casa) ═════════════ */
  _editar(on) {
    if (on && this.afuera?.ab) return this.afuera.acomodar();   // (Fase 132)
    if (on === this.editando) return;
    if (on) this.vista3d?.cerrar(true);   // (Fase 80: para acomodar, de vuelta al cuarto de siempre)
    this.editando = on;
    this.cerrarMenu(); this.cerrarHoja();
    this.raiz.classList.toggle("editando", on);
    if (!on) { this._seleccionar(null); this.sonar("ding"); }
    else { this.sonar("abrir"); vibrar(8); this.cajonN.ponerCat(this.cuartoActual); }
    this.deshacerB.disabled = !this.pila.length;
    this._musicas();
    // La casita se aleja un poquito (o regresa) sin perder lo que estabas viendo.
    // (Fase 79) De golpe, sin la animación de antes: mientras duraba, el teléfono tenía que volver a dibujar toda la
    // casita dos veces (al empezar y al terminar) y en ese ratito se veían parpadeos y cosas que desaparecían.
    const centro = (this.vistaN.scrollLeft + this.vistaN.clientWidth / 2) / this.k;
    // (Y acomodando los árboles no se mecen: menos que volver a dibujar mientras arrastras.)
    if (on) this.viento?.apagar(); else if (cuarto(this.vistaCuarto || "sala").afuera) this.viento?.prender();
    this._medir();
    this.vistaN.scrollLeft = Math.max(0, centro * this.k - this.vistaN.clientWidth / 2);
    this.puertasN.pintar();   // (al acomodar se ven también los lugares de las puertas que quitaste, para volver a ponerlas)
  }
  /** Lo último que pusiste (para la pestaña «Recientes» del cajón). */
  recientes() { try { const v = JSON.parse(localStorage.getItem(RECIENTES) || "[]"); return Array.isArray(v) ? v.filter((k) => CATALOGO[k]).slice(0, 12) : []; } catch (e) { return []; } }
  _recordar(t) { try { localStorage.setItem(RECIENTES, JSON.stringify([t, ...this.recientes().filter((k) => k !== t)].slice(0, 12))); } catch (e) { /* nada */ } }
  /** (Fase 79) Sigue un arrastre con los eventos de toque cuando el navegador ya canceló el puntero (pointercancel):
   *  los toques siguen llegando hasta que levantas el dedo. Así lo que llevas nunca se queda «puesto donde sea». */
  _seguirToque(x, y, mover, soltar) {
    let id = null;
    const busca = (l) => {
      let t = null, d = 1e9;
      for (const q of l) { if (id != null) { if (q.identifier === id) return q; continue; } const dd = Math.hypot(q.clientX - x, q.clientY - y); if (dd < d) { d = dd; t = q; } }
      return t;
    };
    const como = () => ({ clientX: x, clientY: y, pointerId: -1, pointerType: "touch", preventDefault() {} });
    const tm = (e) => { const t = busca(e.touches); if (!t) return; id = t.identifier; x = t.clientX; y = t.clientY; if (e.cancelable) e.preventDefault(); mover(como()); };
    const te = (e) => { if (id != null && [...e.touches].some((q) => q.identifier === id)) return; quitar(); soltar(como()); };
    const quitar = () => { removeEventListener("touchmove", tm); removeEventListener("touchend", te); removeEventListener("touchcancel", te); };
    addEventListener("touchmove", tm, { passive: false }); addEventListener("touchend", te); addEventListener("touchcancel", te);
  }
  /** Arrastrar una cosa del cajón: aparece bajo tu dedo y la sueltas donde la quieras (o en la basura).
   *  (Fase 79) `alSoltar`: lo que hace el cajón cuando sueltas (si estaba grande, se hace chiquito). */
  arrastrarNuevo(t, ev, alSoltar = null) {
    const d = CATALOGO[t];
    if (!d || !this.editando) return;
    if (this.objs.size >= MAX_OBJETOS) { aviso("Ya hay muchísimas cosas: quita alguna para poner otra", 2800); this.sonar("nop"); return; }
    const p = this._xy(ev), y = d.capa === "pared" ? d.y : lim(p.y + d.h / 2, FONDO, frenteDe(this.vistaCuarto));
    const x0 = inicioDe(this.vistaCuarto), gx = lim(desproyectar(p.X, d.capa === "pared" ? PISO : y), x0 + d.w * 0.3, x0 + cuarto(this.vistaCuarto).w - d.w * 0.3), { c, x } = enCuarto(gx);
    const o = { id: nuevoId(), t, c, x: Math.round(lim(x, d.w / 2 + 4, cuarto(c).w - d.w / 2 - 4)), y: Math.round(y), f: false, e: {} };
    const base = this.pila.length;
    this.pila.push([{ o: "quita", id: o.id }]);
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    const r = this.objs.get(o.id);
    if (!r) return;
    this._recordar(t);
    this._seleccionar(null);
    const g = { id: ev.pointerId, obj: r, off: { dx: 0, dy: d.h / 2 }, mov: 99, ux: ev.clientX, uy: ev.clientY, nuevo: true };
    this._llevaNuevo = true;
    this._arrastrarObj(g, ev);
    const mover = (e) => { if (e.pointerId === g.id) { e.preventDefault(); g.ux = e.clientX; g.uy = e.clientY; this._arrastrarObj(g, e); } };
    const terminar = (e) => {
      this._llevaNuevo = false;
      cancelAnimationFrame(this._rqAuto);
      if (this.objs.has(o.id)) {
        this._soltarObj(g, e);
        // «Deshacer» la quita de una vez (y si fue a dar a la basura, ni cuenta).
        this.pila.length = Math.min(this.pila.length, base + (g.basura ? 0 : 1));
        this.deshacerB.disabled = !this.pila.length;
      }
      try { alSoltar?.(); } catch (er) { /* nada */ }
    };
    const soltar = (e) => {
      if (e.pointerId !== g.id) return;
      removeEventListener("pointermove", mover); removeEventListener("pointerup", soltar); removeEventListener("pointercancel", soltar);
      // (Fase 79) Si el navegador canceló el dedo (creyó que deslizabas), se sigue con el toque hasta que lo levantes.
      if (e.type === "pointercancel" && e.pointerType === "touch" && this.objs.has(o.id)) { this._seguirToque(g.ux, g.uy, (ev2) => this._arrastrarObj(g, ev2), terminar); return; }
      terminar(e);
    };
    addEventListener("pointermove", mover, { passive: false }); addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
    this.deshacerB.disabled = false;
  }
  /**
   * (Fase 118) Colgar algo en una pared del cuarto en el que estás (la que tienes enfrente en el 3D): al centro y a su
   * altura de siempre. Devuelve lo que se puso. (Fase 119) `fuera`: en la cara de afuera de esa pared.
   */
  colgar(t, muro = "atras", fuera = false) {
    const d = CATALOGO[t], c = this.vistaCuarto, cu = cuarto(c);
    if (!d || d.capa !== "pared" || d.techo || cu.afuera) return null;
    this._recordar(t);
    if (this.objs.size >= MAX_OBJETOS) { aviso("Ya hay muchísimas cosas: quita alguna para poner otra", 2800); this.sonar("nop"); return null; }
    const e = {}, L = letraMuro(muro);
    if (L || fuera) { if (L) e.m = L; e.u = +(0.5 + (Math.random() - 0.5) * 0.12).toFixed(3); }
    if (fuera) e.fu = 1;
    const x = L || fuera ? cu.w / 2 : lim(cu.w / 2 + (Math.random() * 80 - 40), d.w / 2 + 4, cu.w - d.w / 2 - 4);
    const o = { id: nuevoId(), t, c, x: Math.round(x), y: Math.round(lim(d.y, TECHO_ATRAS + 10 + d.h * 0.75, PISO - 6)), f: false, e };
    this.pila.push([{ o: "quita", id: o.id }]);
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    this.sonar("pop"); vibrar(8);
    this.deshacerB.disabled = false;
    return this.objs.get(o.id) || null;
  }
  /** (Fase 120) Otro igual junto a lo colgado `r` (en su misma pared y del mismo lado; `L`: lo largo de esa pared). */
  duplicarColgado(r, L) {
    if (!r || r.d.capa !== "pared" || r.d.techo) return null;
    if (this.objs.size >= MAX_OBJETOS) { aviso("Ya hay muchísimas cosas: quita alguna para poner otra", 2800); this.sonar("nop"); return null; }
    const o = JSON.parse(JSON.stringify(r.o)), d = r.d, e = (o.e ||= {}), paso = d.w + 16;
    o.id = nuevoId(); delete e.tirado; delete e.chueco;
    if (muroDeObj(o) === "atras" && !e.fu) {
      const w = cuarto(o.c).w; let x = o.x + paso;
      if (x > w - d.w / 2 - 4) x = o.x - paso;
      o.x = Math.round(lim(x, d.w / 2 + 4, w - d.w / 2 - 4));
    } else {
      const u = +(e.u ?? 0.5) * L; let u2 = u + paso;
      if (u2 > L - d.w / 2 - 4) u2 = u - paso;
      e.u = +(lim(u2, d.w / 2 + 4, Math.max(d.w / 2 + 4, L - d.w / 2 - 4)) / L).toFixed(3);
    }
    this.pila.push([{ o: "quita", id: o.id }]);
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    this.sonar("pop"); vibrar(8);
    this.deshacerB.disabled = false;
    return this.objs.get(o.id) || null;
  }
  agregar(t) {
    const d = CATALOGO[t];
    if (!d) return;
    this._recordar(t);
    if (this.objs.size >= MAX_OBJETOS) { aviso("Ya hay muchísimas cosas: quita alguna para poner otra", 2800); this.sonar("nop"); return; }
    const v = this.vistaN, c = this.vistaCuarto, cu = cuarto(c), w = cu.w, x0 = inicioDe(c);
    let gx = (v.scrollLeft + v.clientWidth / 2) / this.k + x0 + (Math.random() * 60 - 30), y = d.y;
    const e = {};
    // (Fase 64) Lo nuevo cae en un lugar donde sí se puede acomodar (y que se ve): lo de la pared, en una pared de verdad.
    if (d.capa === "pared") {
      if (cu.mapa) { gx = x0 + FACHADA.puerta + (gx > x0 + FACHADA.puerta ? 1 : -1) * 230; y = Math.min(FACHADA.base - 20, FACHADA.pared + d.h + 30); }
      if (!this._enPared(c, gx, y, d)) { e.tirado = true; y = cu.mapa ? 560 : 560; }
    } else if (cu.mapa) {
      const cy = (v.scrollTop + v.clientHeight * 0.62) / this.k - MAPA.arriba, L = this._lugarEditable(c, gx, lim(cy, FONDO + 40, frenteDe(c) - 40));
      if (L) { gx = L.x; y = L.y; } else y = 600;
    } else if (d.capa !== "alfombra") y = lim(LIMITE_EDIT - 6 - Math.random() * 26, FONDO, LIMITE_EDIT);
    if (e.tirado && cu.mapa) { const L = this._lugarEditable(c, gx, y); if (L) { gx = L.x; y = L.y; } }
    // (Fase 65) Una escoba nueva tampoco se para solita: se recarga en lo de junto o en la pared, o cae acostada.
    if (d.larga) { const A = this._recargar(d, c, gx, y, "", Math.random() < 0.5 ? -1 : 1); gx = A.gx; y = A.y; e.pose = A.pose; e.ang = A.ang; }
    // (Fase 72) Una tira de río o de camino sale ya pegadita a la que elegiste (o a la última que pusiste ahí).
    let f = false;
    if (d.tira) { const B = this._siguienteTira(d, c); if (B) { gx = B.x; y = B.y; f = B.f; } }
    const x = lim(gx - x0, d.w / 2 + 4, w - d.w / 2 - 4);
    const o = { id: nuevoId(), t, c, x: Math.round(x), y: Math.round(y), f, e };
    this.pila.push([{ o: "quita", id: o.id }]);
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    const r = this.objs.get(o.id);
    if (r && !reducido()) { r.n.classList.remove("aparece"); r.n.classList.add("cae"); setTimeout(() => { r.n.classList.remove("cae"); this.particulas("polvo", { gx: r.gx, y: r.o.y }, 0, 0, 3); this.sonar(golpeDe(r.d), { gx: r.gx, volumen: 0.7 }); if (d.larga) this._volcar(r); }, 430); }
    this.sonar("pop"); vibrar(8);
    this._seleccionar(r);
    this.deshacerB.disabled = false;
  }
  _seleccionar(r) {
    if (this.sel?.n) this.sel.n.classList.remove("sel");
    this.sel = r || null;
    if (r) { r.n.classList.add("sel"); rebote(r.n, "toque"); this.selColorB.hidden = !r.d.colores; this.selPuertaB.hidden = r.d.al !== "puerta"; this.selArreglarB.hidden = !(r.o.e?.dano > 0) || firme(r.d); this.selGirarB.hidden = !this._girable(r.d); this._pintarColores(); this.sonar("pop", { volumen: 0.5 }); }
    this.selN.hidden = !r;
    this._ubicarSel();
  }
  _ubicarSel() {
    const r = this.sel;
    if (!r || this.selN.hidden) return;
    // (Fase 71) La barrita (girar, color…) nunca tapa lo que elegiste: va arriba si cabe; si no, abajo; si tampoco, a un
    // lado; y si de plano no cabe (algo muy grande), donde menos lo tape y transparentita. Cuenta su alto de verdad
    // (con los colores puede ser de dos renglones), la barra de arriba y el cajón de abajo.
    const B = r.n.getBoundingClientRect(), R = this.raiz.getBoundingClientRect(), n = this.selN;
    const w = n.offsetWidth || 150, h = n.offsetHeight || 50, cx = (B.left + B.right) / 2 - R.left;
    const caj = this.cajonN && !this.cajonN.hidden ? this.cajonN.getBoundingClientRect() : null;
    const arriba0 = Math.max(64, (this.hudN?.getBoundingClientRect().bottom || R.top) - R.top + 6), abajo0 = (caj && caj.top < R.bottom ? caj.top : R.bottom) - R.top - 8;
    const top = B.top - R.top, bot = B.bottom - R.top, izq = B.left - R.left, der = B.right - R.left;
    let x = lim(cx - w / 2, 8, R.width - w - 8), y, encima = false;
    if (top - h - 10 >= arriba0) y = top - h - 10;
    else if (bot + 10 + h <= abajo0) y = bot + 10;
    else if (der + 10 + w <= R.width - 8 || izq - 10 - w >= 8) { x = der + 10 + w <= R.width - 8 ? der + 10 : izq - 10 - w; y = lim((top + bot) / 2 - h / 2, arriba0, abajo0 - h); }
    else { y = top - arriba0 > abajo0 - bot ? arriba0 : abajo0 - h; encima = true; }
    n.style.left = Math.round(x) + "px";
    n.style.top = Math.round(lim(y, arriba0, Math.max(arriba0, abajo0 - h))) + "px";
    n.classList.toggle("encima", encima);
  }
  _guardarObj(r, cambios, sonido = "pop") {
    const antes = JSON.parse(JSON.stringify(r.o));
    const o = { ...antes, ...cambios };
    // (Fase 127) Lo que tiene encima se va con el mueble.
    const dx = o.x - antes.x, dy = o.y - antes.y, L = (dx || dy) && o.c === antes.c ? cargaDe(this, r) : [];
    this.pila.push([{ o: "pon", obj: antes }, ...L.map((q) => ({ o: "pon", obj: JSON.parse(JSON.stringify(q.o)) }))]);
    this.sync.op({ o: "pon", obj: o });
    for (const q of L) this.sync.op({ o: "pon", obj: { ...JSON.parse(JSON.stringify(q.o)), x: q.o.x + dx, y: q.o.y + dy } });
    this._pintarCasa(this.sync.casa());
    if (L.length) tambalea(this, L.map((q) => q.o.id), lim(Math.hypot(dx, dy) / 160, 0.45, 1.2));
    if (sonido) this.sonar(sonido);
    this.deshacerB.disabled = false;
  }
  _voltear() { const r = this.sel; if (!r) return; this._guardarObj(r, { f: !r.o.f }, "whoosh"); rebote(r.n, "gira"); }
  /** (Fase 64) Girar lo elegido a ese ángulo (se guarda y lo ve tu amorcito). */
  _girar(r, g) {
    if (!r || !this._girable(r.d)) return;
    const id = r.o.id;
    if (this._giro(r.d, r.o) !== g) { this._guardarObj(r, { e: { ...(r.o.e || {}), giro: g } }, "whoosh"); aviso(NOMBRE_VISTA[giroDe({ e: { giro: g } })], 900); }
    else this._dibujarObj(r, r.o);
    const n = this.objs.get(id);
    if (n) { this.sel = null; this._seleccionar(n); }
  }
  _otroColor() { const r = this.sel; if (!r?.d.colores) return; this._ponerColor(((r.o.e?.col | 0) + 1) % r.d.colores.length); }
  /** Los colorcitos de la cosa elegida, para escoger uno de un toque. */
  _pintarColores() {
    const r = this.sel, cols = r?.d.colores || [], act = Math.abs(r?.o.e?.col | 0) % (cols.length || 1);
    this.selColoresN.hidden = !cols.length;
    this.selColoresN.replaceChildren(...cols.map((c, i) => el("button.ca-sel-col" + (i === act ? ".on" : ""), { type: "button", role: "radio", "aria-checked": String(i === act), "aria-label": `Color ${i + 1}`, style: { "--c": c }, onClick: () => this._ponerColor(i) })));
  }
  _ponerColor(i) {
    const r = this.sel;
    if (!r?.d.colores || (r.o.e?.col | 0) === i) return;
    this._guardarObj(r, { e: { ...(r.o.e || {}), col: i } }, "pop");
    // (Al repintar, la cosa es otro nodo: se vuelve a elegir para que la barrita siga ahí.)
    const n = this.objs.get(r.o.id);
    if (n) { this.sel = null; this._seleccionar(n); rebote(n.n, "toque"); this.particulas("brillo", { gx: n.gx, y: n.o.y - n.d.h / 2 }, 0, 0, 3); }
  }
  /** Otra igualita, junto a la elegida (con su color y volteada igual). */
  _duplicar() {
    const r = this.sel;
    if (!r) return;
    if (this.objs.size >= MAX_OBJETOS) { aviso("Ya hay muchísimas cosas: quita alguna para poner otra", 2800); this.sonar("nop"); return; }
    const w = cuarto(r.o.c).w, d = r.d;
    let x = r.o.x + d.w * 0.6 + 10;
    if (x > w - d.w / 2 - 4) x = r.o.x - d.w * 0.6 - 10;
    const o = { ...JSON.parse(JSON.stringify(r.o)), id: nuevoId(), x: Math.round(lim(x, d.w / 2 + 4, w - d.w / 2 - 4)), y: enPared(r.o, d) ? r.o.y : Math.round(lim(r.o.y + 8, FONDO, cuarto(r.o.c).mapa ? frenteDe(r.o.c) : LIMITE_EDIT)) };
    // (Fase 64) La copia también en un lugar permitido.
    if (!enPared(o, d) && !this._editableEn(o.c, global(o.c, o.x), o.y)) { const L = this._lugarEditable(o.c, global(o.c, o.x), o.y); if (L) { o.x = Math.round(L.x - inicioDe(o.c)); o.y = Math.round(L.y); } }
    this.pila.push([{ o: "quita", id: o.id }]);
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    const n = this.objs.get(o.id);
    if (n && !reducido()) { n.n.classList.remove("aparece"); n.n.classList.add("cae"); setTimeout(() => n.n.classList.remove("cae"), 430); }
    this.sonar("pop"); vibrar(8);
    this._seleccionar(n);
    this.deshacerB.disabled = false;
  }
  _borrar(r) {
    const cayo = cae(this, r, cargaDe(this, r));   // (Fase 127: lo que tenía encima se cae)
    this.pila.push([{ o: "pon", obj: JSON.parse(JSON.stringify(r.o)) }, ...cayo.antes]);
    this._seleccionar(null);
    this.sonar("poof"); vibrar(14);
    this.particulas("polvo", { gx: r.gx, y: r.o.y - r.d.h / 2 }, 0, 0, 6);
    this.sync.op({ o: "quita", id: r.o.id });
    this._pintarCasa(this.sync.casa());
    cayo.luego();
    this.deshacerB.disabled = false;
  }
  /** Vaciar este cuarto (o toda la casa, aunque quede vacía de verdad): se puede deshacer con «Deshacer». */
  vaciar(todo = false) {
    const quitar = [...this.objs.values()].filter((r) => todo || r.o.c === this.cuartoActual);
    if (!quitar.length) { aviso(todo ? "La casita ya está vacía" : "Este cuarto ya está vacío", 2000); this.sonar("nop"); return; }
    this._seleccionar(null);
    const inv = quitar.map((r) => ({ o: "pon", obj: JSON.parse(JSON.stringify(r.o)) }));
    const ops = quitar.map((r) => ({ o: "quita", id: r.o.id }));
    if (todo) ops.push({ o: "cuarto", k: "jardin", v: { vacia: true } });
    this.pila.push(inv);
    this.sync.ops(ops);
    this._pintarCasa(this.sync.casa());
    this.sonar("poof"); vibrar(16);
    this.deshacerB.disabled = false;
    aviso(`${todo ? "La casita quedó vacía" : `${cuarto(this.cuartoActual).n}: vacío`}. Puedes deshacerlo.`, 2600);
  }
  _deshacer() {
    const inv = this.pila.pop();
    this.deshacerB.disabled = !this.pila.length;
    if (!inv) return;
    this._seleccionar(null);
    this.sync.ops(inv);
    this._pintarCasa(this.sync.casa());
    this.sonar("whoosh");
  }
  _arrastrarObj(g, e) {
    const r = g.obj, d = r.d, p = this._xy(e);
    // (Fase 104) Lo que va fijo en la pared (la ventana) no se mueve.
    if (d.fijo) { if (!g.avisoFijo) { g.avisoFijo = true; aviso(`${d.n}: va fija en la pared`, 1600); this.sonar("nop", { volumen: 0.5 }); } return; }
    if (!g.arrastra) {
      g.arrastra = true; this.arrastrandoId = r.o.id; this.raiz.classList.add("arrastrando");
      if (!g.jugando) { this._seleccionar(null); this.basuraN.classList.add("ver"); }
      r.n.classList.add("levantado"); r.fr?.classList.add("levantado");
      if (r.glow) r.glow.hidden = true;
      // (Fase 127) Lo pesado se levanta menos, casi no se ladea y suena más grave.
      g.peso = pesoDe(d); for (const n of [r.n, r.fr]) n?.style.setProperty("--sube", (-14 / Math.sqrt(g.peso)).toFixed(1) + "px");
      this.sonar("levantar", { volumen: 0.8, tono: 1.1 / Math.sqrt(g.peso) }); vibrar(Math.round(8 * g.peso));
      g.vx = 0;
    }
    let y = p.y + g.off.dy;
    // (Fase 64) Se puede levantar a donde sea (si no hay de qué sostenerse, al soltarlo se cae) y lo de la pared también
    // se puede bajar al piso. Lo alfombrado sólo va en el piso.
    const cu0 = cuarto(this.vistaCuarto), techo = cu0.mapa ? -MAPA.arriba + 10 : -this.offY / this.k + 6, fr = frenteDe(this.vistaCuarto);
    // (Fase 75) Acomodando, un mueble del piso se queda en el piso (antes se podía subir a la pared y al soltarlo caía
    // hasta atrás: parecía que se iba a un lugar cualquiera). Lo chiquito sí se levanta, para ponerlo encima de algo.
    const muebleDePiso = !g.jugando && d.capa === "piso" && !d.mascota && !puedeSubir(d) && !d.techo;
    if (d.capa === "alfombra") y = lim(y, FONDO + 24, fr);
    else if (muebleDePiso) y = lim(y, FONDO + 8, fr - 4);
    else y = lim(y, techo + d.h, fr + 4);
    // (Fase 71) Un foco del techo sólo se recorre de lado (sigue colgado). Jugando sí se puede jalar… y se cae.
    if (d.techo && !g.jugando) y = d.y;
    // (Y lo demás de la pared no se mete en el techo.)
    else if (d.capa === "pared" && !cu0.afuera && !g.jugando) y = Math.max(y, TECHO_ATRAS + 10 + d.h * 0.75);
    // (Fase 61: el dedo está en lo que se ve; se regresa al mundo según la hondura a la que va.)
    const x0 = inicioDe(this.vistaCuarto), x1 = x0 + cuarto(this.vistaCuarto).w;   // (Fase 63: dentro del cuarto que se ve)
    const enAire = d.capa === "pared" ? y < PISO : false;
    const gx = lim(desproyectar(p.X + g.off.dx, enAire ? PISO : lim(y, PISO, H)), x0 + d.w * 0.3, x1 - d.w * 0.3);
    g.vx = 0.7 * g.vx + 0.3 * (gx - (g.gx ?? gx));
    g.gx = gx; g.y = y;
    // (Fase 127) La velocidad de tu dedo, en px por segundo (de los últimos instantes): con esa sale volando.
    { const t = performance.now(), L = (g.rastro ||= []); L.push([t, p.X, y]); while (L.length > 2 && t - L[0][0] > 110) L.shift(); }
    // (Fase 75) LO QUE VES ES DONDE QUEDA: si encima de otro mueble no cabe, se recorre poquito (lo más cerca libre) y
    // así se ve mientras lo arrastras; si cerca no hay lugar, se pinta en rojo y al soltarlo regresa a donde estaba.
    let px = gx, py = y, pf = enAire ? PISO : py, pos = null;
    if (muebleDePiso && d.capa === "piso" && !d.portatil) {
      g.hs ||= this._huellasOtros(r);
      const L = this._libreCerca(r, gx, y, g.hs);
      g.dest = L; if (L) { px = L.x; py = L.y; }
    } else if (!g.jugando && puedeSubir(d) && (pos = this._posar(r, p.X + g.off.dx, y))) {
      // (Fase 75) Sobre la tapa de un mueble: se ve posada justo donde se va a quedar (con su escala y su hondura).
      g.dest = { x: pos.x, y: pos.y }; px = pos.x; py = pos.y; pf = pos.prof;
    } else g.dest = undefined;
    r.n.classList.toggle("posado", !!pos);
    this._ponerObj(r, px, py, pf);
    // (Al pasar por donde no se puede acomodar, se nota.)
    if (!g.jugando) r.n.classList.toggle("no-cabe", g.dest === null || !this._sePuede(r, px, py));
    for (const n of [r.n, r.fr]) n?.style.setProperty("--incl", lim((g.vx * 1.4) / g.peso ** 1.6, -9 / g.peso, 9 / g.peso).toFixed(1) + "deg");
    llevar(this, g, px, py, g.vx);
    r.n.style.zIndex = 9000; if (r.fr) r.fr.style.zIndex = 9001;
    if (!g.jugando) {
      const B = this.basuraN.getBoundingClientRect();
      g.basura = e.clientX >= B.left - 10 && e.clientX <= B.right + 10 && e.clientY >= B.top - 14 && e.clientY <= B.bottom + 10;
      this.basuraN.classList.toggle("encima", g.basura);
      r.n.classList.toggle("a-la-basura", g.basura);
    }
    this._autoDeslizar(e);
  }
  /** (Fase 61) El lugar libre más cercano para un mueble del piso: sin encimarse en otro ni salirse del cuarto.
   *  Se recorre poquito de lado (nunca brinca lejos); si ahí no cabe, un pasito al frente; si tampoco, se queda donde lo soltaste. */
  /** (Fase 75) Las huellas en el piso de los demás muebles del cuarto (para no encimarse), una vez por arrastre. */
  _huellasOtros(r) {
    const c = r.o.c;
    return [...this.objs.values()].filter((q) => q !== r && q.o.c === c && q.d.capa === "piso" && !q.d.mascota && !q.d.portatil && !(puedeSubir(q.d) && this._encima(q.gx, q.o.y, q.o.id))).map((q) => this.nav.huella(q)).filter(Boolean);
  }
  /** (Fase 75) El lugar libre MÁS CERCANO a donde lo llevas, sin irse lejos (a lo más ~60): si no hay, null (no cabe). */
  _libreCerca(r, gx, y, hs, radio = 60) {
    const { c } = enCuarto(gx), x0 = inicioDe(c), cw = cuarto(c).w, w2 = r.d.w / 2, a = x0 + w2 + 4, b = x0 + cw - w2 - 4, fr = frenteDe(c);
    const libre = (x, yy) => {
      if (x < a || x > b || yy < FONDO + 4 || yy > fr - 4) return false;
      const h = this.nav.huella({ d: r.d, o: { ...r.o, id: "", y: yy }, gx: x });
      return !h || !hs.some((q) => h.x0 < q.x1 - 2 && h.x1 > q.x0 + 2 && h.y0 < q.y1 - 2 && h.y1 > q.y0 + 2);
    };
    const xx = lim(gx, a, b);
    if (libre(xx, y)) return { x: xx, y };
    let mejor = null, dm = 1e9;
    const paso = radio > 60 ? 12 : 6, dys = radio > 60 ? [0, 10, -10, 20, -20, 30, -30, 45, -45, 60, -60, 80, -80] : [0, 10, -10, 20, -20, 30, -30];
    for (let dx = -radio; dx <= radio; dx += paso) for (const dy of dys) {
      const dd = Math.hypot(dx, dy * 1.6);
      if (dd < dm && libre(xx + dx, y + dy)) { dm = dd; mejor = { x: xx + dx, y: y + dy }; }
    }
    return mejor;
  }
  _libre(r, gx, y) {
    const { c } = enCuarto(gx), x0 = inicioDe(c), cw = cuarto(c).w, w2 = r.d.w / 2, a = x0 + w2 + 4, b = x0 + cw - w2 - 4;
    const todos = [...this.objs.values()].filter((q) => q !== r && q.o.c === c && q.d.capa === "piso" && !q.d.mascota && !q.d.portatil && !(puedeSubir(q.d) && this._encima(q.gx, q.o.y, q.o.id)));
    // (Fase 65) Se compara lo que de verdad toca el piso (las huellas medidas), no el ancho de los dibujos: una
    // maceta cabe junto al sillón y debajo de lo que cuelga, y dos cosas nunca se enciman.
    const hs = todos.map((q) => this.nav.huella(q)).filter(Boolean);
    const libre = (x, yy) => {
      const h = this.nav.huella({ d: r.d, o: { ...r.o, id: "", y: yy }, gx: x });
      if (!h) return true;
      return !hs.some((q) => h.x0 < q.x1 - 2 && h.x1 > q.x0 + 2 && h.y0 < q.y1 - 2 && h.y1 > q.y0 + 2);
    };
    if (libre(gx, y)) return { x: gx, y };
    for (let dx = 12; dx <= 170; dx += 12) for (const x of [gx - dx, gx + dx]) if (x >= a && x <= b && libre(x, y)) return { x, y };
    for (const yy of [y + 30, y + 60]) if (yy <= frenteDe(c) && libre(gx, yy)) return { x: gx, y: yy };
    return { x: gx, y };
  }
  /** (Fase 72) Las bocas de una tira (río o camino) en el mundo, ya volteadas si está volteada. */
  _bocas(d, f, gx, y) {
    const VUELTA = { E: "W", W: "E" };
    return (d.bocas || []).map(([bx, by, v]) => ({ x: gx + (f ? -bx : bx), y: y + by, v: f ? VUELTA[v] || v : v }));
  }
  /** (Fase 72) ¿Cerca de otra tira de su familia? A dónde moverla para que sus bocas se junten (la más cercana). */
  _pegarTira(d, f, gx, y, c, id, cerca = 46) {
    const OPUESTA = { E: "W", W: "E", N: "S", S: "N" };
    let mejor = null;
    for (const q of this.objs.values()) {
      if (q.o.id === id || q.o.c !== c || q.d.tira !== d.tira) continue;
      for (const B of this._bocas(q.d, q.o.f, q.gx, q.o.y)) for (const A of this._bocas(d, f, gx, y)) {
        if (A.v !== OPUESTA[B.v]) continue;
        const dx = B.x - A.x, dy = B.y - A.y, dd = Math.hypot(dx, dy);
        if (dd < cerca && (!mejor || dd < mejor.dd)) mejor = { dd, x: gx + dx, y: y + dy };
      }
    }
    return mejor;
  }
  /** (Fase 72) Dónde va una tira nueva: en la boca libre de la elegida (o de la última de su familia en ese cuarto). */
  _siguienteTira(d, c) {
    const OPUESTA = { E: "W", W: "E", N: "S", S: "N" };
    const fam = [...this.objs.values()].filter((q) => q.o.c === c && q.d.tira === d.tira);
    if (!fam.length) return null;
    const base = this.sel && fam.includes(this.sel) ? this.sel : fam[fam.length - 1];
    const ocupada = (B) => fam.some((q) => q !== base && this._bocas(q.d, q.o.f, q.gx, q.o.y).some((Q) => Math.hypot(Q.x - B.x, Q.y - B.y) < 8));
    const x0 = inicioDe(c), x1 = x0 + cuarto(c).w, fr = frenteDe(c);
    // (Primero hacia la derecha y hacia adelante: así el río «sigue» naturalmente.)
    const bocas = this._bocas(base.d, base.o.f, base.gx, base.o.y).filter((B) => !ocupada(B)).sort((a, b) => "ESWN".indexOf(a.v) - "ESWN".indexOf(b.v));
    // (Una vuelta del río se voltea sola si así es como embona: de la izquierda hacia abajo, por ejemplo.)
    for (const B of bocas) for (const f of [false, true]) for (const A of this._bocas(d, f, 0, 0)) {
      if (A.v !== OPUESTA[B.v]) continue;
      const x = B.x - A.x, y = B.y - A.y;
      if (x - d.w / 2 >= x0 && x + d.w / 2 <= x1 && y - d.h >= FONDO - 10 && y <= fr) return { x, y, f };
    }
    return null;
  }
  /** (Fase 77) Un arrastre que se cancela (empezó un pellizco): todo regresa a como estaba, sin guardar nada. */
  _cancelarArrastre(g) {
    const r = g.obj;
    this.arrastrandoId = null;
    this.raiz.classList.remove("arrastrando");
    this.basuraN.classList.remove("ver", "encima");
    for (const n of [r.n, r.fr]) { if (!n) continue; n.classList.remove("levantado", "a-la-basura", "posado", "no-cabe"); n.style.removeProperty("--incl"); }
    if (r.glow) r.glow.hidden = false;
    this._colocar(r); soltarCarga(this, g);
  }
  _soltarObj(g) {
    const r = g.obj; soltarCarga(this, g);
    this.arrastrandoId = null;
    this.raiz.classList.remove("arrastrando");
    this.basuraN.classList.remove("ver", "encima");
    for (const n of [r.n, r.fr]) { if (!n) continue; n.classList.remove("levantado", "a-la-basura", "posado"); n.style.removeProperty("--incl"); }
    if (r.glow) r.glow.hidden = false;
    if (g.basura) { this._colocar(r); this._borrar(r); return; }
    if (g.gx == null) { this._colocar(r); return; }
    // (Fase 75) Acomodando: donde no cabe (se veía en rojo), regresa a su lugar; si cabe, queda justo donde se veía.
    if (!g.jugando && g.dest === null) {
      r.n.classList.remove("no-cabe");
      // (Fase 79) Lo nuevo del cajón todavía no tiene «su lugar» (antes regresaba a donde nació, junto al cajón, y
      // parecía puesto en cualquier lado): busca el lugar libre más cercano a donde lo soltaste; si no hay, no se pone.
      const L = g.nuevo ? this._libreCerca(r, g.gx, g.y, g.hs || this._huellasOtros(r), 320) : null;
      if (L) g.dest = L;
      else if (g.nuevo) { g.basura = true; this._colocar(r); this._borrar(r); aviso("Ahí no cabe: no se puso", 1800); return; }
      else { this._colocar(r); this._noAqui(); aviso("Ahí no cabe: regresó a su lugar", 1800); this._seleccionar(r); return; }
    }
    if (!g.jugando && g.dest) { g.gx = g.dest.x; g.y = g.dest.y; }
    // (Fase 69) Una cosita soltada encima de un organizador se guarda adentro, en el siguiente hueco libre.
    { const q = this._guardaEn(r, g.gx, g.y); if (q) { this._guardar(q, r); return; } }
    // Física: si lo aventaste, vuela según qué tan fuerte (y lo redondo rueda más); si quedó en el aire, cae al mueble
    // de abajo o al piso. (Fase 71: con vuelo en arco, rebote y rodada; antes sólo se resbalaba un poquito.)
    if (g.jugando && !d0Mascota(r.d) && g.rastro?.length > 1) {
      const L = g.rastro, a = L[0], b = L[L.length - 1], T = (b[0] - a[0]) / 1000;
      r.n.classList.remove("no-cabe");
      if (performance.now() - b[0] < 90 && T > 0.012 && this.fisica?.aventar(r, [(b[1] - a[1]) / T, (b[2] - a[2]) / T])) return;
    }
    const desde = g.jugando && r.v ? { x: r.v.x, y: r.v.y } : null, vx0 = g.vx || 0, redondo = !!r.d.torno || /pelota|bola|naranja|globo|dona|rueda|manzana|balon/.test(r.d.k);
    if (g.jugando) g.gx = lim(g.gx + lim(vx0 * (redondo ? 14 : 9), redondo ? -260 : -170, redondo ? 260 : 170), x0Cuarto(g.gx) + r.d.w * 0.3, x0Cuarto(g.gx) + cuarto(enCuarto(g.gx).c).w - r.d.w * 0.3);
    r.n.classList.remove("no-cabe");
    const d = r.d, soltadoEn = g.y, c0 = enCuarto(g.gx).c, e0 = { ...(r.o.e || {}) };
    let tirado = false;
    if (d.techo && !g.jugando) g.y = d.y;
    if (d.capa === "pared") {
      // (Fase 64) Lo de la pared sólo se cuelga donde de verdad hay pared (adentro, la de atrás; en el patio, la fachada).
      // En el cielo o en el piso no se sostiene: se cae y queda tirado en el piso.
      if (!this._enPared(c0, g.gx, g.y, d)) { tirado = true; if (g.y < FONDO + 6) g.y = cuarto(c0).mapa ? MAPA.fondo + 34 : FONDO + 10; }
    } else if (puedeSubir(d)) {
      const a = this._apoyo(g.gx, g.y, r.o.id);
      // En el aire: cae al mueble de abajo o al piso. En el piso, pero sobre el tablero de un mueble de más adelante: se queda encima.
      // (Fase 75) Sobre la tapa se queda a la hondura donde lo soltaste (entre la orilla de enfrente y la de atrás).
      const sobre = (yy) => (a && yy >= a.yb - 16 && yy <= a.y ? Math.max(a.yb, yy) : a ? a.y : yy);
      if (g.y < FONDO) g.y = a ? sobre(g.y) : FONDO + 8;
      else if (a && a.r.o.y > g.y + 4 && a.y <= g.y + 30) g.y = sobre(g.y);
    } else if (g.y < FONDO) g.y = cuarto(c0).mapa ? MAPA.fondo + 34 : FONDO + 8;
    const cayo = Math.max(0, g.y - soltadoEn), encima = puedeSubir(d) && !!this._encima(g.gx, g.y, r.o.id);
    // (Fase 64) Donde no se puede acomodar (lo naranja): se recorre al lugar permitido más cercano. Jugando, al piso libre.
    if ((d.capa !== "pared" || tirado) && !encima) {
      if (g.jugando) { if (cuarto(c0).mapa) [g.gx, g.y] = this.nav.libre(c0, g.gx, g.y); }
      else if (!this._editableEn(c0, g.gx, g.y)) { const L = this._lugarEditable(c0, g.gx, g.y); if (L) { g.gx = L.x; g.y = L.y; } this._noAqui(); }
    }
    // (Fase 61) Colisiones al acomodar: un mueble del piso no se mete dentro de otro; se recorre al lugar libre más cercano.
    if (d.capa === "piso" && !d.mascota && !d.portatil && !encima && !(!g.jugando && g.dest)) { const L = this._libre(r, g.gx, g.y); g.gx = L.x; g.y = L.y; }
    // (Fase 72) Una tira de río o de camino soltada junto a otra se pega sola, boca con boca.
    if (d.tira) { const B = this._pegarTira(r.d, r.o.f, g.gx, g.y, c0, r.o.id); if (B) { g.gx = B.x; g.y = B.y; this.sonar("clic", { volumen: 0.4 }); } }
    // (Fase 65) Una escoba no se para solita: se recarga en lo de junto o en la pared, o se cae al piso.
    if (d.larga) { const A = this._recargar(d, c0, g.gx, g.y, r.o.id, g.gx >= r.gx ? 1 : -1); g.gx = A.gx; g.y = A.y; e0.pose = A.pose; e0.ang = A.ang; }
    // (Fase 127) Una ventana no se queda en el piso ni se rompe: si la sueltas donde no hay pared, regresa a donde estaba.
    if (firme(d) && tirado) { this._colocar(r); this.sonar("nop", { volumen: 0.6 }); aviso("Las ventanas van en la pared", 1800); this._seleccionar(r); return; }
    const { c, x } = enCuarto(g.gx);
    // (Fase 64) Si cayó de alto, se daña: poquito (despostillado), roto (de adorno) o hecho pedacitos (se quita; se puede deshacer).
    // (Fase 68) Lo de vidrio o talavera se rompe (con sus pedacitos en el piso).
    if (this.fisica?.seRompe(d, cayo, !!g.jugando)) { this._ponerObj(r, g.gx, g.y); this._caer(r, cayo, 3, () => this.fisica.romper(r, g.gx, g.y)); return; }
    const golpe = blando(d) || firme(d) ? 0 : danoPor(cayo), dano = Math.max(e0.dano | 0, golpe);
    if (d.capa === "pared") { if (tirado) e0.tirado = true; else delete e0.tirado; }
    if (dano) e0.dano = dano;
    if (golpe >= 3) { this._ponerObj(r, g.gx, g.y); this._caer(r, cayo, 3, () => this._hechoPedazos(r)); return; }
    const nuevo = { c, x: Math.round(x), y: Math.round(g.y), e: e0 };
    // Jugando (una mascota, el osito…): se queda donde lo soltaste, rebota y hace su ruidito.
    if (g.jugando) {
      this.sync.op({ o: "pon", obj: { ...JSON.parse(JSON.stringify(r.o)), ...nuevo } });
      this._pintarCasa(this.sync.casa());
      const rv = this.objs.get(r.o.id) || r;
      if (desde && Math.abs(vx0) > 1.2 && !reducido()) this._vuelo(rv, desde, vx0, redondo, blando(d));
      else if (cayo > 8) this._caer(rv, cayo, golpe);
      if (r.d.k === "gatito" && (cayo > 8 || (desde && Math.abs(vx0) > 1.2))) this.gatitos?.caido(rv);
      else if (!reducido()) { r.n.classList.add("aterriza"); setTimeout(() => r.n.classList.remove("aterriza"), 480); }
      this.particulas("polvo", { gx: g.gx, y: g.y }, 0, 0, 3);
      this.sonar({ miau: "miau", guau: "guau", chillido: "chillido", cuac: "cuac" }[r.d.al] || golpeDe(d), { volumen: 0.8, gx: g.gx });
      return;
    }
    this._guardarObj(r, nuevo, "soltar");
    const rn = this.objs.get(r.o.id) || r;
    if (cayo > 8) this._caer(rn, cayo, golpe);
    if (d.larga) this._volcar(rn);
    if (!reducido()) { rn.n.classList.add("aterriza"); setTimeout(() => rn.n.classList.remove("aterriza"), 480); }
    if (!enPared(rn.o, d)) this.particulas("polvo", { gx: g.gx, y: g.y }, 0, 0, 3);
    this._seleccionar(rn);
  }
  /** (Fase 71) EL VUELO de algo que aventaste: sale de donde lo soltaste, sube en arco, cae, rebota (dos veces si es
   *  duro, una blandita y aplastándose si es suave) y, si es redondo, rueda girando. Sólo es la animación: ya quedó
   *  guardado donde cae (así los dos teléfonos lo ven igual). */
  _vuelo(r, desde, vx, redondo, suave) {
    const v = r.v; if (!v || !r.n?.animate) return;
    // (Fase 96) Con la física simulada: sube según qué tan fuerte lo aventaste, cae con su peso, rebota según su material
    // (lo blandito se aplasta), y lo redondo rueda girando hasta quedarse donde ya quedó guardado.
    const dx = desde.x - v.x, dy = desde.y - v.y, d = r.d;
    const tr = trayecto({ vx: (dx > 0 ? -1 : 1) * (260 + Math.min(520, Math.abs(vx) * 34)), toss: 360 + Math.min(440, Math.abs(vx) * 22), material: suave ? "blando" : d.fragil === "vidrio" ? "vidrio" : "normal", redondo, ancho: d.w });
    const K = cuadrosDe(tr, { x0: dx, y0: dy, redondo, s: v.s || 1 }), dur = tr.dur * 1000;
    try {
      r.n.animate(K.mov, { duration: dur, easing: "linear" });
      girarCon(r.n.querySelector(":scope > .ca-obj-arte"), K.giro, dur, redondo ? "50% 50%" : "50% 100%");
    } catch (e) { /* sin animación: ya quedó en su lugar */ }
    tr.golpes.forEach((g, i) => setTimeout(() => {
      if (!this.vivo) return;
      const f = Math.min(1, g.fuerza / 900);
      if (f > 0.1) this.sonar(suave ? "golpe-suave" : golpeDe(r.d), { gx: r.gx, volumen: Math.max(0.12, 0.5 * f) });
      if (i === 0) { this.particulas("polvo", { gx: r.gx, y: r.o.y }, 0, 0, 2); this.fisica?.aterrizo(r); }
    }, g.t * 1000));
  }
  /** (Fase 64) ¿Se puede acomodar algo del piso aquí? (en el patio, sólo en el pasto libre; adentro, no en lo de enfrente) */
  _editableEn(c, gx, y) { return cuarto(c).mapa ? editableMapa(gx - inicioDe(c), y) : y <= frenteDe(c) - 4; }
  /** ¿Hay pared para colgar algo aquí? (adentro, la de atrás; en el patio, la fachada fuera de la puerta; en la terraza no hay) */
  _enPared(c, gx, y, d) {
    const cu = cuarto(c), x = gx - inicioDe(c);
    if (cu.mapa) return x - d.w / 2 >= FACHADA.x0 + 12 && x + d.w / 2 <= FACHADA.x1 - 12 && y - d.h >= FACHADA.pared - 6 && y <= FACHADA.base - 20 && Math.abs(x - FACHADA.puerta) > d.w / 2 + 64;
    if (cu.afuera) return false;
    return y <= PISO - 6;
  }
  /** ¿Se queda donde está? (para el aviso naranja mientras lo arrastras) */
  _sePuede(r, gx, y) {
    const c = enCuarto(gx).c, d = r.d;
    if (d.capa === "pared" && (y < PISO || cuarto(c).mapa) && this._enPared(c, gx, y, d)) return true;
    if (y < FONDO) return true;   // (en el aire: se va a caer, eso sí se puede)
    return (puedeSubir(d) && !!this._encima(gx, y, r.o.id)) || this._editableEn(c, gx, y);
  }
  /** El lugar para acomodar más cercano (si lo soltaste donde no se puede). */
  _lugarEditable(c, gx, y) {
    const cu = cuarto(c), x0 = inicioDe(c), fr = frenteDe(c);
    if (!cu.mapa) return { x: gx, y: Math.min(y, fr - 4) };
    for (let rr = 14; rr <= 700; rr += 14) for (let a = 0; a < 24; a++) {
      const x = gx + Math.cos((a / 24) * Math.PI * 2) * rr, yy = y + Math.sin((a / 24) * Math.PI * 2) * rr * 0.7;
      if (x > x0 + 40 && x < x0 + cu.w - 40 && yy > FONDO && yy < fr && this._editableEn(c, x, yy)) return { x, y: yy };
    }
    return null;
  }
  _noAqui() {
    const R = this.raiz;
    R.classList.remove("no-aqui"); void R.offsetWidth; R.classList.add("no-aqui");
    clearTimeout(this._tNoAqui); this._tNoAqui = setTimeout(() => R.classList.remove("no-aqui"), 1200);
    this.sonar("nop"); vibrar(12);
    if (performance.now() - (this._avNoAqui || 0) > 6000) { this._avNoAqui = performance.now(); aviso("Ahí no se puede acomodar (lo naranja es para caminar): quedó en el lugar libre más cercano", 2600); }
  }
  /** Se rompió en pedacitos (cayó de muy alto): se quita, con sus astillitas. Se puede deshacer. */
  /* ── (Fase 69) El organizador ── */
  /** El organizador donde cae lo que sueltas (sólo cositas chiquitas), si hay uno ahí. */
  _guardaEn(r, gx, y) {
    const d = r.d;
    if (!d.portatil || d.mascota || d.guarda || d.h > 120 || d.capa !== "piso") return null;
    for (const q of this.objs.values()) {
      if (!q.d.guarda || q.d.guarda.comida || q.o.id === r.o.id || enCuarto(gx).c !== q.o.c) continue;
      // (Fase 76) Un gabinete guarda sólo con las puertas abiertas y si lo sueltas en sus puertas (en la cubierta se queda encima).
      const arriba = q.d.guarda.soloAbierto ? q.o.y - q.d.h + (q.d.tope || 0) + 8 : q.o.y - q.d.h - 10;
      if (q.d.guarda.soloAbierto && !q.o.e?.abierto) continue;
      if (Math.abs(gx - q.gx) <= q.d.w / 2 && y >= arriba && y <= q.o.y + 14) return q;
    }
    return null;
  }
  /** Lo guarda en el primer hueco libre (y se abre tantito para que lo veas entrar). */
  _guardar(q, r) {
    const n = q.d.guarda.huecos.length, e = q.o.e || {}, i = [...Array(n).keys()].find((k) => !e["g" + k]);
    if (i == null) { this._colocar(r); aviso(`${q.d.guarda.nombre ? q.d.guarda.nombre[0].toUpperCase() + q.d.guarda.nombre.slice(1) : "El organizador"} ya está lleno: saca algo primero`, 2400); this.sonar("nop"); return; }
    const col = r.o.e?.col | 0;
    this.sync.op({ o: "quita", id: r.o.id });
    this._pintarCasa(this.sync.casa());
    this.estado(q.o, { ["g" + i]: col ? `${r.o.t}:${col}` : r.o.t, abierto: true });
    this.sonar("pop"); setTimeout(() => this.vivo && this.sonar("ding", { volumen: 0.4 }), 200);
    const qn = this.objs.get(q.o.id);
    if (qn) { rebote(qn.n); this.particulas("brillo", { gx: qn.gx, y: qn.o.y - qn.d.h / 2 }, 0, 0, 4); }
    aviso(`${r.d.n} quedó guardado en ${q.d.guarda.nombre || "el organizador"}`, 2000);
  }
  /** Saca lo del hueco i y lo pone en el piso, enfrentito. */
  _sacarGuardado(q, i) {
    const e = q.o.e || {}, v = String(e["g" + i] || "");
    if (!v) return;
    const [t, col] = v.split(":"), d = CATALOGO[t];
    if (!d) { this.estado(q.o, { ["g" + i]: "" }); return; }
    const c = q.o.c, x0 = inicioDe(c), lado = (i % 2 ? 1 : -1) * (24 + Math.random() * 30);
    const o = { id: nuevoId(), t, c, x: Math.round(lim(q.gx - x0 + lado, 30, cuarto(c).w - 30)), y: Math.round(lim(q.o.y + 22 + Math.random() * 16, FONDO + 8, frenteDe(c) - 8)), f: false, e: col ? { col: +col } : {} };
    this.estado(q.o, { ["g" + i]: "" });
    this.sync.op({ o: "pon", obj: o });
    this._pintarCasa(this.sync.casa());
    this.sonar("levantar");
    const rn = this.objs.get(o.id);
    if (rn && !reducido()) { rn.n.classList.add("aterriza"); setTimeout(() => rn.n.classList.remove("aterriza"), 480); }
  }
  /** Ordena lo guardado (por tipo y nombre), sin huecos en medio. */
  _ordenarGuardado(q) {
    const n = q.d.guarda.huecos.length, e = q.o.e || {}, l = [];
    for (let i = 0; i < n; i++) if (e["g" + i]) l.push(String(e["g" + i]));
    const cat = (v) => CATALOGO[v.split(":")[0]] || {};
    l.sort((a, b) => String(cat(a).cat).localeCompare(String(cat(b).cat)) || String(cat(a).n).localeCompare(String(cat(b).n), "es"));
    const c = {};
    for (let i = 0; i < n; i++) c["g" + i] = l[i] || "";
    this.estado(q.o, c);
    this.sonar("hoja");
  }
  /** Lo guardado se ve adentro, cada cosa en su hueco (paradita en su repisa). */
  _pintarGuardado(r) {
    const arte = r.n.querySelector(":scope > .ca-obj-arte");
    if (!arte) return;
    let capa = arte.querySelector(":scope > .ca-guardado");
    if (!capa) { capa = el("div.ca-guardado", { "aria-hidden": "true" }); arte.append(capa); }
    const e = r.o.e || {}, huecos = r.d.guarda.huecos, firma = huecos.map((_, i) => e["g" + i] || "").join("|");
    if (capa.dataset.firma === firma) return;
    capa.dataset.firma = firma;
    capa.replaceChildren();
    r.n.classList.toggle("con-puertas", !!(r.d.guarda.soloAbierto || r.d.guarda.comida));
    if (r.d.guarda.comida) {
      // (Fase 76) La comida del refri: su dibujito pixel (el mismo de la mano), parado en su repisa.
      huecos.forEach(([x, y, w, h], i) => {
        const c = COSAS_MANO[String(e["g" + i] || "")];
        if (!c) return;
        const t = Math.min(w, h);
        capa.append(el("i.ca-guardado-comida", { html: c.arte, style: { left: (x + (w - t) / 2).toFixed(1) + "px", top: (y + h - t).toFixed(1) + "px", width: t + "px", height: t + "px" } }));
      });
      return;
    }
    huecos.forEach(([x, y, w, h], i) => {
      const v = String(e["g" + i] || ""), [t, col] = v.split(":"), d = CATALOGO[t];
      if (!d) return;
      const ee = col ? { col: +col } : {};
      vistaFrente(d, ee, colorDe(d, ee)).then((p) => {
        if (!p || capa.dataset.firma !== firma) return;
        const s = Math.min(1, (w - 4) / p.w, (h - 2) / p.h), iw = p.w * s, ih = p.h * s;
        capa.append(el("img", { src: p.url, alt: "", draggable: "false", style: { left: (x + (w - iw) / 2).toFixed(1) + "px", top: (y + h - ih + 3 * s).toFixed(1) + "px", width: iw.toFixed(1) + "px", height: ih.toFixed(1) + "px" } }));
      });
    });
  }
  /** La hojita del organizador abierto: sus huecos (toca uno para sacarlo), ordenar y cerrar. */
  panelGuarda(id) {
    const q = this.objs.get(id);
    if (!q?.d.guarda) return;
    if (!q.o.e?.abierto) this.estado(q.o, { abierto: true });
    if (q.d.guarda.comida) return this._panelRefri(id);
    const pintar = () => {
      const r = this.objs.get(id);
      if (!r) return;
      const e = r.o.e || {};
      const huecos = r.d.guarda.huecos.map((_, i) => {
        const v = String(e["g" + i] || ""), [t, col] = v.split(":"), d = CATALOGO[t];
        const b = el("button.ca-guarda-h" + (d ? "" : ".vacio"), { type: "button", "aria-label": d ? `Sacar ${d.n}` : "Hueco vacío", disabled: d ? null : "", onClick: () => { this._sacarGuardado(this.objs.get(id), i); setTimeout(pintar, 60); } }, [el("i"), el("small", { text: d ? d.n : "Libre" })]);
        if (d) { const ee = col ? { col: +col } : {}; vistaFrente(d, ee, colorDe(d, ee)).then((p) => { if (p) b.querySelector("i").style.backgroundImage = `url("${p.url}")`; }); }
        return b;
      });
      cuerpo.replaceChildren(
        el("div.ca-guarda-huecos", {}, huecos),
        el("p.ca-guarda-pista", { text: Object.keys(e).some((k) => /^g\d+$/.test(k) && e[k]) ? "Toca una cosa para sacarla. Para guardar: «Guardar una cosita», o en «Acomodar» suéltala encima con las puertitas abiertas." : "Está vacío. Para guardar: «Guardar una cosita», o en «Acomodar» suelta una cosita encima con las puertitas abiertas." }),
        el("div.ca-guarda-botones", {}, [
          el("button.ca-chip", { type: "button", onClick: () => this._elegirParaGuardar(id, pintar) }, [el("span", { text: "Guardar una cosita" })]),
          el("button.ca-chip", { type: "button", onClick: () => { this._ordenarGuardado(this.objs.get(id)); setTimeout(pintar, 60); } }, [el("span", { text: "Ordenar" })]),
          el("button.ca-chip.primario", { type: "button", onClick: () => { const r2 = this.objs.get(id); if (r2) { this.estado(r2.o, { abierto: false }); this.sonar("cerrar"); } this.cerrarPanelGuarda(); } }, [el("span", { text: "Cerrar puertitas" })]),
        ]),
      );
    };
    const cuerpo = el("div.ca-guarda");
    this._hojaGuarda = P.hoja(this, q.d.n, cuerpo, "guarda");
    // (Fase 76) Al cerrar la hojita de un gabinete, se cierran sus puertas (el organizador se queda como lo dejes).
    if (q.d.guarda.soloAbierto) this._hojaGuarda._alCerrar = () => { const r2 = this.objs.get(id); if (r2?.o.e?.abierto) this.estado(r2.o, { abierto: false }); };
    pintar();
  }
  /** (Fase 76) Elegir una cosita (de las chiquitas que se pueden guardar) y guardarla directo, sin ir a «Acomodar». */
  _elegirParaGuardar(id, luego) {
    const q = this.objs.get(id);
    if (!q?.d.guarda) return;
    const libres = q.d.guarda.huecos.filter((_, i) => !(q.o.e || {})["g" + i]).length;
    if (!libres) { aviso(`Ya está lleno: saca algo primero`, 2200); this.sonar("nop"); return; }
    const lista = Object.values(CATALOGO).filter((d) => d.portatil && !d.mascota && !d.guarda && d.capa === "piso" && d.h <= 120 && d.k !== "cosita").sort((a, b) => String(a.n).localeCompare(String(b.n), "es"));
    const cuerpo = el("div.ca-guarda");
    const botones = lista.map((d) => {
      const b = el("button.ca-guarda-h", { type: "button", "aria-label": `Guardar ${d.n}`, onClick: () => {
        const r = this.objs.get(id), e = r?.o.e || {}, n = r?.d.guarda.huecos.length || 0, i = [...Array(n).keys()].find((k) => !e["g" + k]);
        if (!r || i == null) { aviso("Ya está lleno", 1800); this.sonar("nop"); return; }
        this.estado(r.o, { ["g" + i]: d.k, abierto: true });
        this.sonar("pop"); rebote(r.n);
        aviso(`${d.n} quedó guardado en ${r.d.guarda.nombre || "el organizador"}`, 1600);
        setTimeout(() => this.panelGuarda(id), 120);
      } }, [el("i"), el("small", { text: d.n })]);
      vistaFrente(d, {}, colorDe(d, {})).then((p) => { if (p) b.querySelector("i").style.backgroundImage = `url("${p.url}")`; });
      return b;
    });
    cuerpo.append(el("p.ca-guarda-pista", { text: `Hay ${libres} lugar${libres === 1 ? "" : "es"} libre${libres === 1 ? "" : "s"}. Toca lo que quieras guardar.` }), el("div.ca-guarda-huecos.muchos", {}, botones));
    P.hoja(this, "Guardar una cosita", cuerpo, "guarda");
  }
  /** (Fase 76) EL REFRI: su comida es de verdad. Lo que guardas se ve en sus repisas; lo que sacas se va a tu mano y,
   *  al comértelo, se acaba. Se llena con «Agregar comida» o guardando lo que llevas en la mano (un platillo, fruta…). */
  _panelRefri(id) {
    const q = this.objs.get(id);
    if (!q) return;
    const n = q.d.guarda.huecos.length;
    const pintar = () => {
      const r = this.objs.get(id);
      if (!r || this._hojaGuarda !== this.panel) return;
      const e = r.o.e || {}, hay = [...Array(n).keys()].filter((i) => COSAS_MANO[e["g" + i]]).length, lleva = COSAS_MANO[this.yo.lleva];
      const huecos = [...Array(n).keys()].map((i) => {
        const k = String(e["g" + i] || ""), c = COSAS_MANO[k];
        const b = el("button.ca-guarda-h" + (c ? "" : ".vacio"), { type: "button", "aria-label": c ? `Sacar ${c.n}` : "Lugar vacío", disabled: c ? null : "", onClick: () => this._sacarComida(id, i).then(pintar) }, [el("i.comida", { html: c ? c.arte : "" }), el("small", { text: c ? c.n : "Libre" })]);
        return b;
      });
      cuerpo.replaceChildren(
        el("div.ca-guarda-huecos.cuatro", {}, huecos),
        el("p.ca-guarda-pista", { text: hay ? "Toca algo para sacarlo (se va a tu mano y, si te lo comes, se acaba)." : "El refri está vacío: agrega comida o guarda lo que llevas en la mano." }),
        el("div.ca-guarda-botones", {}, [
          lleva?.comible ? el("button.ca-chip", { type: "button", onClick: () => { this._guardarComida(id, this.yo.lleva, true); pintar(); } }, [el("span", { text: `Guardar ${lleva.n.toLowerCase()}` })]) : null,
          el("button.ca-chip", { type: "button", onClick: () => this._elegirComida(id) }, [el("span", { text: "Agregar comida" })]),
          el("button.ca-chip.primario", { type: "button", onClick: () => this.cerrarPanelGuarda() }, [el("span", { text: "Cerrar el refri" })]),
        ].filter(Boolean)),
      );
    };
    const cuerpo = el("div.ca-guarda");
    this._hojaGuarda = P.hoja(this, "El refri", cuerpo, "guarda");
    this._hojaGuarda._alCerrar = () => { const r2 = this.objs.get(id); if (r2?.o.e?.abierto) { this.estado(r2.o, { abierto: false }); this.sonar("refri", { volumen: 0.5 }); } };
    this._pintarRefri = pintar;
    pintar();
  }
  /** Guarda comida en el primer lugar libre del refri (si es lo que llevas, sale de tu mano). */
  _guardarComida(id, k, deLaMano = false) {
    const r = this.objs.get(id), c = COSAS_MANO[k];
    if (!r || !c?.comible) return false;
    const e = r.o.e || {}, i = [...Array(r.d.guarda.huecos.length).keys()].find((x) => !COSAS_MANO[e["g" + x]]);
    if (i == null) { aviso("El refri ya está lleno: saca algo primero", 2200); this.sonar("nop"); return false; }
    this.estado(r.o, { ["g" + i]: k, lleno: 1 });
    if (deLaMano && this.yo.lleva === k) { this._ponerLleva(this.yo, ""); this._mandarYo({ lleva: "" }); }
    this.sonar("pop"); rebote(r.n);
    return true;
  }
  /** Saca la comida del lugar i: tu monito va al refri y se la lleva en la mano. */
  async _sacarComida(id, i) {
    const r = this.objs.get(id), k = String(r?.o.e?.["g" + i] || "");
    if (!r || !COSAS_MANO[k]) return;
    if (COSAS_MANO[this.yo.lleva]?.comible) { aviso("Ya llevas comida en la mano: cómetela o guárdala primero", 2400); this.sonar("nop"); return; }
    if (!(await this.irJunto({ id }))) return;
    const r2 = this.objs.get(id);
    if (!r2 || String(r2.o.e?.["g" + i] || "") !== k) return;
    this.estado(r2.o, { ["g" + i]: "" });
    this.sonar("refri", { volumen: 0.6 });
    this.dar(k, { ...r2.o, def: r2.d, gx: r2.gx });
  }
  /** La lista de comida para llenar el refri (fruta, lácteos, panecitos, bebidas…). */
  _elegirComida(id) {
    const cuerpo = el("div.ca-guarda");
    const lista = Object.entries(COSAS_MANO).filter(([, c]) => c.comible && !c.plato);
    const pintar = () => {
      const r = this.objs.get(id);
      if (!r) return;
      const e = r.o.e || {}, libres = r.d.guarda.huecos.filter((_, i) => !COSAS_MANO[e["g" + i]]).length;
      cuerpo.replaceChildren(
        el("p.ca-guarda-pista", { text: libres ? `Toca para agregar (quedan ${libres} lugar${libres === 1 ? "" : "es"}).` : "¡Ya está lleno!" }),
        el("div.ca-guarda-huecos.cuatro", {}, lista.map(([k, c]) => el("button.ca-guarda-h", { type: "button", disabled: libres ? null : "", "aria-label": `Agregar ${c.n}`, onClick: () => { if (this._guardarComida(id, k)) pintar(); } }, [el("i.comida", { html: c.arte }), el("small", { text: c.n })]))),
        el("div.ca-guarda-botones", {}, [el("button.ca-chip.primario", { type: "button", onClick: () => this.panelGuarda(id) }, [el("span", { text: "Listo" })])]),
      );
    };
    this._hojaGuarda = P.hoja(this, "Agregar comida", cuerpo, "guarda");
    pintar();
  }
  cerrarPanelGuarda() { const h = this._hojaGuarda; this._hojaGuarda = null; if (h && this.panel === h) this.cerrarHoja(); }
  _hechoPedazos(r) {
    if (!this.objs.has(r.o.id)) return;
    this.fisica?.pedazos(r);   // (Fase 90: se parte de verdad, en pedacitos de su propio dibujo)
    this.particulas("polvo", { gx: r.gx, y: r.o.y - 10 }, 0, 0, 8);
    this.particulas("chispa", { gx: r.gx, y: r.o.y - 20 }, 0, 0, 5);
    vibrar([20, 30, 20]);
    this._borrar(r);
    aviso("¡Cayó de muy alto y se hizo pedacitos! Puedes deshacerlo.", 2800);
  }
  /** (Fase 64) Arreglar algo dañado (al acomodar). */
  _arreglar() {
    const r = this.sel;
    if (!r || !(r.o.e?.dano > 0)) return;
    this._guardarObj(r, { e: { ...(r.o.e || {}), dano: 0 } }, "ding");
    const n = this.objs.get(r.o.id);
    if (n) { this.sel = null; this._seleccionar(n); this.particulas("brillo", { gx: n.gx, y: n.o.y - n.d.h / 2 }, 0, 0, 6); }
  }

  /* ═════════════ Pantalla completa y volver ═════════════ */
  _completa(on = !this.raiz.classList.contains("completa")) {
    this.raiz.classList.toggle("completa", on);
    document.body.classList.toggle("ca-en-completa", on);
    if (on) {
      const pedir = document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
      if (pedir?.then) pedir.then(() => { this._pedida = true; }).catch(() => {});
    } else if (document.fullscreenElement) { this._pedida = false; document.exitFullscreen?.().catch(() => {}); }
    this.completaB.querySelector("i").innerHTML = on ? ICO.salirCompleta : ICO.completa;
    this.completaB.querySelector("span").textContent = on ? "Salir" : "Completa";
    this.completaB.setAttribute("aria-label", on ? "Salir de pantalla completa" : "Pantalla completa");
    this.sonar(on ? "abrir" : "cerrar");
    requestAnimationFrame(() => requestAnimationFrame(() => { this._medir(); this._seguir(this.yo.gx); }));
  }
  _volver() {
    if (this._protegido()) return;
    if (this.editando) this._editar(false);
    if (this.raiz.classList.contains("completa")) this._completa(false);
    this.sonar("cerrar");
    this.volver?.();
  }
  _guardado(t, k) {
    this.guardadoN.textContent = k === "listo" ? "Todo guardado" : t;
    this.guardadoN.dataset.k = k;
  }

  /* ═════════════ En tiempo real ═════════════ */
  _recibir(r, primera) {
    if (this.afuera?.ab) return this.afuera.recibir(r);   // (Fase 131)
    if (r.voz?.length) this.voz.recibir(r.voz);
    // La casa: la primera vez (o si era la de antes), se arma la de entrada.
    if (!r.casa?.objetos?.length && !r.casa?.cuartos?.jardin?.vacia && !this._iniciada) { this._iniciada = true; this.sync.op({ o: "iniciar", casa: casaInicial(r.casa) }); }
    // Una casita de antes también estrena los cuartos nuevos (con su acomodo de entrada), una sola vez.
    else if (r.casa?.objetos?.length && !this._estrenados) {
      this._estrenados = true;
      const ops = CUARTOS_NUEVOS.filter((k) => !r.casa.cuartos?.[k]).flatMap(opsCuartoNuevo);
      // (Fase 55: el perrito necesita su casita para cuando llueve.)
      if (!r.casa.cuartos?.jardin?.v55) {
        if (!r.casa.objetos.some((o) => o.t === "casita_perro" && o.c === "jardin")) ops.push({ o: "pon", obj: { id: "ja8", t: "casita_perro", c: "jardin", x: 1530, y: 600, f: false, e: {} } });
        ops.push({ o: "cuarto", k: "jardin", v: { v55: true } });
      }
      // (Fase 64) El jardín chiquito de antes se muda al patio grande (una sola vez).
      if (!r.casa.cuartos?.jardin?.mapa) ops.push(...opsMudanza(r.casa, MUDANZA, editableMapa, (t) => CATALOGO[t]?.capa));
      // (Fase 71) Los cuartos de antes estrenan su foco colgado del techo (donde estaba el de siempre).
      ops.push(...opsTecho(r.casa));
      if (ops.length) this.sync.ops(ops);
    }
    this._pintarCasa(this.sync.casa());
    this.mensajes.recibir(r.msgs, primera);
    this._parejaAqui = !!r.pareja_aqui; this._estado();
    this.estadoN.classList.toggle("aqui", !!r.pareja_aqui);
    this.suyo.n.classList.toggle("ausente", !r.pareja_aqui);
    if (primera) {
      const y = r.yo;
      if (y?.ropa) { this._vestirMono(this.yo, y.ropa); if (y.ropa.estilo) this._mandarYo({ ropa: { ...this.yo.ropa } }); }
      if (y?.c && CUARTOS.some((c) => c.k === y.c)) {
        if (y.mira) this._mirar(this.yo, y.mira);
        const [id, jx] = String(y.mueble || "").split(":");
        const ro = this.objs.get(id);
        if (ro?.d.lugares?.[+jx]) { this.yo._posturaRemota = y.postura || null; this._irLugar(this.yo, ro, +jx, true); }
        else this._caminar(this.yo, global(y.c, y.x), y.y ?? SUELO, null, true);
        if (y.lleva) this._ponerLleva(this.yo, y.lleva);
        this.yo.evAt = y.ev?.at || 0;
      } else this._mandarYo({ ropa: this.yo.ropa });
      requestAnimationFrame(() => this._mostrarCuarto(enCuarto(this.yo.gx).c, this.yo.gx));
      setTimeout(() => this._regalito(), 1400);
    }
    const p = r.pareja, m = this.suyo;
    if (!p) return;
    const ropa = JSON.stringify(p.ropa || null);
    if (p.ropa && ropa !== m._ropaVista) { m._ropaVista = ropa; this._vestirMono(m, p.ropa); }
    if (this.afuera?.pareja(p, primera)) return;   // (Fase 131: anda del otro lado del portón)
    this._mueveSuyo(p, primera);
  }
  /** El monito de tu pareja va a donde dice el servidor (también mientras tú lo ves desde afuera, por el portón). */
  _mueveSuyo(p, primera) {
    const m = this.suyo;
    if (p.t !== m.t && p.c && CUARTOS.some((c) => c.k === p.c)) {
      m.t = p.t;
      m.destino = String(p.mueble || "");
      const [id, jx] = String(p.mueble || "").split(":");
      const ro = this.objs.get(id);
      // (Fase 103) Su postura (si la escogió): al sentarse, o ya sentado, se acomoda así.
      const pp = p.postura || "normal";
      if (ro?.d.lugares?.[+jx]) {
        if (m.mueble !== p.mueble) { m._posturaRemota = pp; this._irLugar(m, ro, +jx, primera); }
        else if (pp !== (m._postura || "normal") && pp !== m._posturaVista) this.postura(m, pp, true);
        m._posturaVista = pp;
      }
      else {
        const gx = global(p.c, p.x), y = p.y ?? SUELO;
        if (Math.abs(gx - m.gx) > 1 || Math.abs(y - m.y) > 1 || m.mueble) this._caminar(m, gx, y, () => { if (p.mira) this._mirar(m, p.mira); }, primera);
        else if (p.mira) this._mirar(m, p.mira);
      }
      if ((p.lleva || "") !== m.lleva) this._ponerLleva(m, p.lleva || "");
    }
    // Lo que acaba de hacer (sólo si es nuevo).
    if (p.ev?.at && p.ev.at !== m.evAt) { m.evAt = p.ev.at; if (!primera) this._evento(p.ev); }
    if (p.dt && p.dt !== m.dt) { if (!primera && p.dice) this._globo(m, p.dice); m.dt = p.dt; }
  }
  _evento(ev) {
    const m = this.suyo, yo = this.yo, espera = Math.max(0, Math.max(m.llega || 0, m.llegaFin || 0) - performance.now()) + 40;
    if (ev.k === "comemesa") laPareja(this, ev, espera);
    else if (ev.k === "rompe") { if (enCuarto(m.gx).c === this.vistaCuarto) this.sonar("vidrio", { volumen: 0.7 }); }
    else if (ev.k === "vuela") this.fisica?.vueloDe(ev.t);
    else if (ev.k === "detalle") setTimeout(() => this.vivo && this.detalles?.toca(this.objs.get(ev.t), false), espera);
    else if (ev.k === "choca" && ev.t === "pared") setTimeout(() => this.vivo && this.fisica?.chocar(m), espera);
    else if (ev.k === "platica") { const [n, i] = String(ev.t).split(".").map(Number); if (Number.isFinite(n)) setTimeout(() => this.vivo && this.platicas.empezar(n, m, Number.isFinite(i) ? i : -1), espera); }
    else if (ev.k === "sirve" && RECETAS[ev.t]) { aviso(`${this.pareja} sirvió ${RECETAS[ev.t].n.toLowerCase()} en la mesa`, 2800); this.sonar("mesa", { volumen: 0.7 }); }
    else if (ev.k === "cocina" && RECETAS[ev.t]) { if (this._visible(m)) this._globo(m, `Cocinando ${RECETAS[ev.t].n.toLowerCase()}…`, 2600); }
    else if (ev.k === "notas") this._notasDeElla(ev.t, espera);
    else if (ev.k === "toca") setTimeout(() => {
      m.n.classList.add("tocando"); setTimeout(() => m.n.classList.remove("tocando"), 2400);
      this.particulas("nota", { gx: m.gx, y: m.y - 140 }, 0, 0, 3);
      if (this._visible(m)) this.sonar(ev.t === "guitarra" ? "guitarra" : "piano", { volumen: 0.5 });
    }, espera);
    else if (ev.k === "gesto") setTimeout(() => this.gesto(m, ev.t, false), espera);
    else if (ev.k === "limpia") setTimeout(() => { m.n.classList.add("limpiando", "l-" + ev.t); setTimeout(() => m.n.classList.remove("limpiando", "l-" + ev.t), T_LIMPIA[ev.t] || 1400); if (this._visible(m) && !m.n.classList.contains("px")) { this.particulas(ev.t === "trapear" ? "burbuja" : "polvo", { gx: m.gx + 26 * m.mira, y: m.y - 4 }, 0, 0, 4); this.sonar(ev.t, { volumen: 0.5, gx: m.gx }); } }, espera);
    else if (ev.k === "traes") this.traes.evento(ev.t);
    else if (ev.k === "charco") { const [gx, y] = String(ev.t).split(",").map(Number); if (Number.isFinite(gx) && Number.isFinite(y)) setTimeout(() => { this.lluviaF?.chapoteo(gx, y); this.particulas("agua", { gx, y }, 0, -6, 4); if (this._visible(m)) this.sonar("charco", { volumen: 0.6 }); }, espera + 260); }
    else if (ev.k === "come") { if (!m._comiendo && this._visible(m)) { m._comiendo = true; bocadosPlanos(this, m, { n: 3, lleva: true, color: RECETAS[ev.t]?.color, sigue: () => this.vivo, alBocado: (i) => mordida(m.cuerpo.querySelector(".ca-mano-cosa svg"), i) }).finally(() => { m._comiendo = false; }); } }
    else if (ev.k === "bailemos" && !reducido() && this.vals.puede(m, yo)) setTimeout(() => { if (!this.vivo) return; this._globo(m, "¡Bailemos!", 1800); if (this.vals.puede(m, yo)) this.vals.empezar(m, yo); }, espera);
    else if (ev.k === "bailemos") { this.gesto(m, "baila", false); if (!yo.mueble) this.gesto(yo, "baila", false); this._globo(m, "¡Bailemos!", 1800); }
    else if (["abrazo", "beso", "choca", "manita", "cosquillas", "selfie", "empujar"].includes(ev.k)) setTimeout(() => { if (ev.k !== "empujar") this._mirar(m, yo.gx < m.gx ? -1 : 1); this._juntosHacer(ev.k, m, yo); }, espera);
    else if (ev.k === "regalo" && COSAS_MANO[ev.t]) {
      this._volar(ev.t, m.gx, m.y - 60, yo.gx, yo.y - 60);
      setTimeout(() => {
        if (!this.vivo) return;
        this.sonar("regalo"); this.particulas("corazon", { gx: yo.gx, y: yo.y - 130 }, 0, 0, 6);
        aviso(`${this.pareja} te regaló ${COSAS_MANO[ev.t].n.toLowerCase()}`, 3000);
        yo.n.classList.add("sorpresa"); setTimeout(() => yo.n.classList.remove("sorpresa"), 1400);
        if (!yo.lleva) { this._ponerLleva(yo, ev.t); this._mandarYo({ lleva: ev.t }); }
      }, 520);
    }
  }

  /** El piano de tu amorcito: lo oyes si estás cerquita (más bajito entre más lejos). */
  _notasDeElla(t, espera) {
    const m = this.suyo, notas = String(t || "").split(".").map(Number).filter((n) => n >= 36 && n <= 96).slice(0, 8);
    const d = Math.abs(m.gx - this.yo.gx), mismo = enCuarto(m.gx).c === enCuarto(this.yo.gx).c;
    setTimeout(() => {
      if (!this.vivo) return;
      m.n.classList.add("tocando"); clearTimeout(m.ttoca); m.ttoca = setTimeout(() => m.n.classList.remove("tocando"), notas.length * 120 + 500);
      this.particulas("nota", { gx: m.gx, y: m.y - 140 }, 0, 0, Math.min(3, notas.length));
      if (!mismo && d > 520) return;
      const v = lim(1 - d / 800, 0.25, 1);
      notas.forEach((n, i) => setTimeout(() => this.vivo && this.sonar("piano", { nota: n, volumen: v }), i * 120));
    }, espera);
  }

  /* ═════════════ El regalito del día (sólo tuyo: uno cada día) ═════════════ */
  _regalito() {
    if (!this.vivo || this.regaloN) return;
    try { if (localStorage.getItem(REGALITO) === hoy()) return; } catch (e) { /* sin memoria: igual sale */ }
    const gx = global("sala", 400), y = 552;
    const n = el("button.ca-regalito", { type: "button", "aria-label": "Regalito del día", style: { left: this._vista(gx, y).x - 26 + "px", top: y - 54 + "px", zIndex: y } }, [
      el("i.ca-regalito-tapa"), el("i.ca-regalito-caja"), el("i.ca-regalito-lazo"),
    ]);
    n.addEventListener("pointerdown", (e) => e.stopPropagation());
    n.addEventListener("click", () => this._abrirRegalito());
    this.regaloN = n;
    this.mundo.append(n);
  }
  async _abrirRegalito() {
    const n = this.regaloN;
    if (!n || n.classList.contains("abierto")) return;
    n.classList.add("abierto");
    try { localStorage.setItem(REGALITO, hoy()); } catch (e) { /* nada */ }
    const gx = global("sala", 400), m = this.yo, orden = ++m.orden;
    await new Promise((ok) => this._caminar(m, gx + 46 * (m.gx < gx ? -1 : 1), 548, ok));
    if (!this.vivo || m.orden !== orden) { n.classList.remove("abierto"); return; }
    this._mandarYo({ accion: "", mueble: "" });
    this._mirar(m, gx - m.gx);
    this.sonar("regalito"); vibrar(14);
    this.particulas("chispa", { gx, y: 500 }, 0, 0, 8); this.particulas("corazon", { gx, y: 480 }, 0, 0, 4);
    const cosa = ["estrellita", "flor", "helado", "galleta", "carta", "osito", "pelotita", "paleta"][Math.floor(Math.random() * 8)];
    setTimeout(() => { if (!this.vivo) return; this.dar(cosa, { gx, y: 548, def: { h: 50 } }); aviso(`Regalito del día: ${COSAS_MANO[cosa].n.toLowerCase()}`, 2800); }, 400);
    setTimeout(() => { n.remove(); this.regaloN = null; }, 1300);
  }
}

const enCuartoXY = (gx, y) => { const { c, x } = enCuarto(gx); return { c, x: Math.round(x), y: Math.round(y) }; };
