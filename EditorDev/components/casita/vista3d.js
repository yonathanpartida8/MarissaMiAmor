/**
 * EL CUARTO EN 3D (Fase 80): darle la vuelta al cuarto para ver sus cuatro paredes, como una casita de muñecas que
 * giras en la mano.
 *
 *   (Fase 97) CON LOS GRÁFICOS DE SIEMPRE: tu monito y el de tu amorcito (de pie o caminando) son los MISMOS de la
 *   casita (su dibujo en pixel con todas sus animaciones), y tus objetos de código corren de verdad (su HTML vivo, con
 *   sus funciones: la tele se prende, la lavadora lava, el lavabo abre el agua), vistos desde el lado de la cámara. Para
 *   que lo de enfrente los tape bien, el cuarto se pinta en capas (lienzos uno encima de otro, ordenados por lo hondo)
 *   y cada monito u objeto vivo va entre sus dos capas.
 *   (Fase 94) El 3D de CUATRO DIRECCIONES: siempre se mira de frente, con la misma cámara de la casita de siempre, y
 *   sólo se cambia de pared (0, 90, 180 y 270 grados exactos), con un fundido suavecito; nunca en diagonal. Así cada
 *   mueble y cada objeto de código se ve exactamente de uno de sus cuatro lados. El 3D que se abría en diagonal y se
 *   giraba libre quedó guardado en archivo/3d-isometrico/ para una actualización futura.
 *
 *   · Todo se pinta en UN solo lienzo (nada de cientos de capas: así no parpadea ni se pone lento en el teléfono): el
 *     piso con su textura, las cuatro paredes con su tapiz y su lambrín, las puertas, lo colgado en la pared, las
 *     alfombras, los muebles y los dos monitos.
 *   · Las medidas son las de verdad: lo hondo del cuarto sale de la perspectiva de la cajita (lo de atrás se veía más
 *     chiquito), así que cada cosa queda donde está, con el espacio que de verdad ocupa.
 *   · Los muebles se ven de verdad desde cada ángulo: son las mismas vistas de volumen de siempre (girar.js), de 22.5
 *     en 22.5 grados, que se preparan de a poquito (primero las que se van a ver). Al soltar, el cuarto se acomoda
 *     suavecito en el ángulo más cercano, así que quieto todo está exacto.
 *   · Las paredes que quedan de tu lado se bajan (el corte de la casita de muñecas) y se vuelven a subir al pasar
 *     atrás, poco a poco, sin brincos. Las puertas se ven en su pared (y, en las bajitas, como un hueco para pasar).
 *   · Los monitos son los de bulto (monito3d.js): caminan moviendo piernas y brazos, miran hacia donde van, parpadean,
 *     y sentados o acostados se ven adentro de su mueble.
 *   · De noche el cuarto se oscurece y las lámparas prendidas alumbran a su alrededor.
 *   · Se gira deslizando (con su impulso), con los botones de los lados o con las flechas del teclado; se acerca con
 *     dos dedos, la ruedita o tocando dos veces. «Listo» (o atrás) regresa al cuarto de siempre, girando de vuelta.
 */
import { el, aviso } from "../ui.js";
import { sinMovimiento as reducido } from "../transiciones.js";
import { H, PISO, FONDO, FONDO_3D, FRENTE_3D, cuarto, inicioDe, enCuarto, frenteDe, paredDe, muroDeObj, letraMuro, TECHO_ATRAS } from "./cuartos.js";
import { vistaGirada, vistaFrenteYa, hondura, ELEV_GIRO as E } from "./girar.js";
import { modelo, pintar, POSES, CEL } from "./monito3d.js";
import { qPaso } from "./paso.js";
import { modeloBulto } from "./munecos.js";
import { colorDe } from "./catalogo/index.js";
import { texParedR, texPisoR, texLambrin, texPuerta, texTierra3d, texPasto3d, TIERRA3D_PX, texFachadaR } from "./texturas.js";
import { Espacio3d } from "./espacio3d.js";
import { friccionDe } from "./fisica.js";
import { hondoPuerta } from "./puertas.js";
import { crearMotor3d } from "./motor3d.js";
import { mapasDeVista, mapasDeImagen, mapasDeVentana, mapasSuperficie } from "./pbr.js";
import { M as MATE } from "./acabado.js";
import { ICO } from "./iconos.js";
import { nivel } from "./graficos.js";
import { luzDe, horaSol } from "./sol.js";
import { PISOS, TAPICES, TAPIZ_LISO, matLambrin } from "./materiales.js";
import { vidaLuz, latido } from "./vivas.js";

const HW = 498, T = 18, BASE = 30, CORTE = 44, PASO = 90, DW = 92, DH = 184, LAMB = 155, SP = 6;
// (Fase 86) El pedazo de tierra debajo de la casita: lo que sobresale alrededor de la base (con pasto) y su hondo.
const TT = T + 18, TIERRA = TIERRA3D_PX * 4;
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const norm = (g) => ((g % 360) + 360) % 360;
const rad = (g) => (g * Math.PI) / 180;
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const escalon = (t) => t * t * (3 - 2 * t);
const B3 = FRENTE_3D - FONDO_3D, KZ = (H - PISO) / (E * B3);
/** De la «y» del mundo (lo hondo en la cajita, con su perspectiva) a lo hondo de verdad, contado desde enfrente. */
export const hondo = (y) => KZ * Math.log(FRENTE_3D / (FONDO_3D + B3 * lim((y - PISO) / (H - PISO), 0, 1)));
export const DZ = hondo(PISO);
/** Al revés: de lo hondo de verdad (desde enfrente) a la «y» del mundo. */
export const yDeHondo = (z) => PISO + ((FRENTE_3D / Math.exp(z / KZ) - FONDO_3D) / B3) * (H - PISO);
const COL = { tapa: "#fff7f3", filo: "#cfa9bb", muro: "#f3e1e6", muroO: "#e5c9d3", base: "#e8cdd8", baseO: "#cfa7b9", umbral: "#d8ae8a", hueco: "#4b3047" };

/** (Fase 99) Sin «lo de adentro» de los gabinetes (se ve sólo con las puertas abiertas). */
const SIN_ADENTRO = new Map();
function sinAdentro(svg) {
  if (!svg.includes('class="adentro"')) return svg;
  let r = SIN_ADENTRO.get(svg);
  if (r == null) { r = svg.replace(/<g class="adentro">(?:(?!<g[ >])[\s\S])*?<\/g>/g, ""); SIN_ADENTRO.set(svg, r); if (SIN_ADENTRO.size > 80) SIN_ADENTRO.delete(SIN_ADENTRO.keys().next().value); }
  return r;
}
/* ── Imágenes: las vistas traen su lienzo; lo demás (dibujos y vistas guardadas) se lee una vez ── */
const IMGS = new Map(), VIVOS = new Map();
function imagen(url, listo) {
  if (!url) return null;
  let it = IMGS.get(url);
  if (!it) {
    const im = new Image();
    it = { im, ok: false };
    im.onload = () => { it.ok = true; listo?.(); };
    im.onerror = () => { it.mal = true; };
    im.src = url;
    IMGS.set(url, it);
    if (IMGS.size > 500) IMGS.delete(IMGS.keys().next().value);
  }
  return it.ok ? it.im : null;
}
/** El dibujo de una cosa como imagen (con su medida; si ya traía `xmlns`, `width` o `height`, no se repiten). */
const conMedida = (svg, w, h) => String(svg).replace(/^\s*<svg\b([^>]*)>/, (m, at) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"${at.replace(/\s(?:xmlns|width|height)="[^"]*"/g, "")}>`);
const svgUrl = (svg, w, h) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(conMedida(svg, Math.max(1, Math.round(w)), Math.max(1, Math.round(h))));

/** (Fase 119) Cada pared de un cuarto de ancho w: su punta A, su punta B y hacia dónde mira por dentro. */
const geoMuro = (k, w) => ({ frente: [[w, 0], [0, 0], [0, 1]], izq: [[0, 0], [0, DZ], [1, 0]], der: [[w, DZ], [w, 0], [-1, 0]] })[k] || [[0, DZ], [w, DZ], [0, -1]];

export class Vista3D {
  constructor(j) {
    this.j = j; this.abierta = false; this.cerrando = false; this.n = null;
    this.th = 0; this.vel = 0; this.zoom = 1; this.foco = [0, 0]; this.libre = false; this.tw = null; this._hits = []; this._marca = null;
    this.vistas = new Map(); this.planos = new Set(); this.cola = new Map(); this.trabajando = false;
    this.modelos = new Map(); this.pats = new Map(); this.ptr = new Map(); this.vivas = new Map(); this._intentos = new Map();
    // (Fase 96) Acomodar en el 3D: lo elegido, lo que llevas con el dedo y dónde se vería.
    this.edita = false; this.selId = null; this.agarre = null; this.mueve = null;
    // (Fase 119) «Ver por fuera»: las paredes de tu lado se quedan enteras y se ve (y se decora) su cara de afuera.
    this.fuera = false;
    this.sucio = true; this._vol = []; this._faltan = 0;
    this._ciclo = this._ciclo.bind(this);
  }
  /** (Fase 117) La pared de este cuarto que tienes enfrente en el 3D (atras, izq, der o frente); fuera del 3D, null. */
  muroDeFrente() { return this.abierta && !this.cerrando ? this._frente || "atras" : null; }
  /** (Fase 119) Viendo por fuera: la pared cuya cara de afuera tienes enfrente (la que más te ve). */
  muroDeFuera() { return this._frenteF || "frente"; }
  /** La pared donde cuelga lo que pongas ahora: por fuera, la de afuera que ves; si no, la de adentro que ves. */
  _muroAhora() { return this.fuera ? this.muroDeFuera() : this._frente || "atras"; }
  /** (Fase 119) Ver por fuera (o volver a ver por dentro). */
  _verFuera(on, callado = false) {
    on = !!on;
    if (this.fuera === on) return;
    this.fuera = on;
    this.n?.classList.toggle("por-fuera", on);
    this.fueraB?.setAttribute("aria-pressed", String(on));
    if (this.fueraB) { const t = on ? "Ver por dentro" : "Ver por fuera"; this.fueraB.title = t; this.fueraB.setAttribute("aria-label", t); }
    // (Lo elegido que no se ve desde aquí se suelta.)
    const r = this.selId && this.j.objs.get(this.selId);
    if (r && r.d.capa === "pared" && !!r.o.e?.fu !== on) this._elegir(null, true);
    this.agarre = null; this.mueve = null;
    // (Por fuera la cámara se aleja un poco y mira la fachada que tienes enfrente; al volver, a tu monito como estaba.)
    if (on) { this._zoomAntes = this.zoom; this.zoom = 0.7; } else this.zoom = lim(this._zoomAntes || 1, 1, 2.4);
    this.libre = false;
    this._selAquiVer(); this._estAyuda = -1; this._ayuda(); this.sucio = true;
    if (!callado) this.j.sonar?.(on ? "abrir" : "ding", { volumen: 0.45 });
  }
  /** Sólo adentro (afuera no hay paredes que girar) y no mientras acomodas. */
  puede() { const j = this.j; return !!(j.vivo && j.vistaCuarto && !cuarto(j.vistaCuarto).afuera && !j.editando); }

  /* ═══ Abrir y cerrar ═══ */
  abrir() {
    if (this.abierta || !this.puede()) return;
    const j = this.j;
    j.cerrarMenu?.();
    if (!this.n) this._armar();
    this.abierta = true; this.cerrando = false;
    this.th = 0; this.vel = 0; this.zoom = 1; this.tw = null; this.sucio = true; this.c = j.vistaCuarto; this.libre = false; this._marca = null;
    j.escena.append(this.n);
    this.globos();
    this._ro.observe(this.n);
    this._medir();
    // (Fase 83) Para jugar: la cámara de cerca, en tu monito (o en medio del cuarto si no está aquí).
    this.foco = this._dondeYo() || [cuarto(this.c).w / 2, DZ * 0.55];
    this._titulo();
    this.n.classList.remove("ver");
    void this.n.offsetWidth;
    requestAnimationFrame(() => this.n?.classList.add("ver"));
    j.raiz.classList.add("vista3d");
    clearTimeout(this._tQuieto);
    // (Ya que se ve el 3D, la casita de abajo deja de pintarse: no se ve y así el teléfono descansa.)
    this._tQuieto = setTimeout(() => { if (this.abierta && !this.cerrando) j.raiz?.classList.add("vista3d-quieta"); }, 420);
    // (Fase 94) Se abre de frente, como la casita de siempre (nada de diagonal), y se preparan sus cuatro lados.
    this.vivas.clear(); this._intentos.clear();
    this._acomodar(false, true);
    this._preparar([0, 90, 270, 180]);
    this._tAnt = 0;
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(this._ciclo);
    try { this.n.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    j.sonar?.("whoosh", { volumen: 0.5 });
  }
  /** Regresa al cuarto de siempre: gira de vuelta hasta quedar de frente y se desvanece. */
  cerrar(rapido = false) {
    if (!this.abierta || this.cerrando) return;
    const j = this.j;
    this.cerrando = true; this.vel = 0; this.arr = null; this.pinza = null; this.ptr.clear();
    clearTimeout(this._tLargo); this.agarre = null; this.mueve = null; this._acomodar(false, true); this._verFuera(false, true);
    j.raiz?.classList.remove("vista3d-quieta");
    const fin = () => {
      this.n?.classList.remove("ver");
      setTimeout(() => {
        if (!this.cerrando) return;
        this.abierta = false; this.cerrando = false; this.tw = null; this._regresaGlobos();
        cancelAnimationFrame(this.raf); this.raf = 0;
        this._ro?.disconnect(); this.n?.remove(); this.cola.clear(); this._quitarDoms();
        j.raiz?.classList.remove("vista3d", "vista3d-quieta");
      }, rapido ? 0 : 250);
    };
    // (Fase 94) Los objetos de código que se miraron de otro lado regresan a su giro de siempre.
    try { j.codigo?.avisarTodos?.(); } catch (e) { /* nada */ }
    fin();
    if (!rapido) j.sonar?.("whoosh", { volumen: 0.35 });
  }
  /* ── (Fase 128) LO QUE DICEN, TAMBIÉN AQUÍ: los globitos de cada monito (los mismos de la casita) se pasan a una capa
     encima del cuarto y van arriba de su cabeza, de pie, sentado o acostado, desde cualquier lado. ── */
  globos() { if (!this.abierta || !this.capaG) return; for (const m of [this.j.yo, this.j.suyo]) if (m?.globos && m.globos.parentNode !== this.capaG) { m.globos.style.visibility = "hidden"; this.capaG.append(m.globos); } this.sucio = true; }
  _regresaGlobos() { for (const m of [this.j.yo, this.j.suyo]) if (m?.globos && m.globos.parentNode === this.capaG) { m.globos.removeAttribute("style"); m.n.append(m.globos); } }
  _ponGlobos() {
    for (const m of [this.j.yo, this.j.suyo]) {
      const g = m?.globos; if (!g?.childElementCount || g.parentNode !== this.capaG) continue;
      let h = null; for (let i = this._hits.length - 1; i >= 0; i--) if (this._hits[i].tipo === "mono" && this._hits[i].ref === m) { h = this._hits[i]; break; }
      if (!h) { g.style.visibility = "hidden"; continue; }
      const M = h.m.inverse(), a = M.transformPoint({ x: h.lx, y: h.ly }), b = M.transformPoint({ x: h.lx + h.lw, y: h.ly }), W = this.n.clientWidth, w2 = Math.min(118, W / 2 - 4);
      g.style.visibility = ""; g.style.left = lim((a.x + b.x) / 2 / this.dpr, w2, W - w2).toFixed(1) + "px"; g.style.top = Math.max(96, Math.min(a.y, b.y) / this.dpr - 4).toFixed(1) + "px";
    }
    // (Fase 128) Si hablan los dos y están pegaditos, los globitos de quien está más atrás suben para no taparse.
    const { yo, suyo } = this.j, l = [yo, suyo].filter((m) => m?.globos?.childElementCount && m.globos.parentNode === this.capaG && m.globos.style.visibility !== "hidden"); if (l.length < 2) return;
    const caja = (m) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const n of m.globos.children) { const q = n.getBoundingClientRect(); if (!q.width) continue; x0 = Math.min(x0, q.left); x1 = Math.max(x1, q.right); y0 = Math.min(y0, q.top); y1 = Math.max(y1, q.bottom); } return [x0, x1, y0, y1]; };
    const [at, ad] = yo.y <= suyo.y ? [yo, suyo] : [suyo, yo], A = caja(at), B = caja(ad); if (A[0] < B[1] + 3 && A[1] > B[0] - 3 && A[2] < B[3] + 4 && A[3] > B[2] - 4) at.globos.style.top = (parseFloat(at.globos.style.top) - (A[3] - B[2] + 7)).toFixed(1) + "px";
  }
  destruir() { this._regresaGlobos(); this.cerrando = true; this.abierta = false; cancelAnimationFrame(this.raf); this._ro?.disconnect(); this.n?.remove(); this.cola?.clear(); this.vistas?.clear(); this._quitarDoms(); this._apagarMotor(); }
  /** (Fase 97) Fuera los monitos y los objetos vivos del 3D. */
  // (Fase 123: si nunca se abrió el 3D, todavía no hay lista; antes salir de la casita sin haberlo abierto daba un error.)
  _quitarDoms() { for (const D of this.doms?.values() || []) D.n.remove(); this.doms?.clear(); this._codsDom?.clear(); try { this.j.codigo?.quitarTodo3d?.(); } catch (e) { /* nada */ } }
  /** (Fase 94) Mirar la pared de al lado: un cuarto de vuelta exacto, con un fundido (sin pasar por la diagonal). */
  girarPaso(dir) {
    if (!this.abierta || this.cerrando) return;
    const ahora = performance.now();
    if (ahora - (this._tPaso || 0) < 240) return;
    this._tPaso = ahora;
    this.vel = 0; this.tw = null;
    this._fundido(dir);
    this.th = norm(Math.round(this.th / 90) * 90 + dir * 90);
    this._preparar([0, 90, 270, 180]);
    this.sucio = true;
    try { this._dibujar(ahora); this._ultimo = ahora; this.sucio = false; } catch (e) { /* nada */ }
    this.j.sonar?.("clic", { volumen: 0.35 });
  }
  /** La vista de antes se desvanece (corriéndose un poquito hacia donde giras) encima de la nueva. */
  _fundido(dir) {
    const a = this.antes;
    if (!a || reducido()) return;
    try {
      a.width = this.cv.width; a.height = this.cv.height;
      const ac = a.getContext("2d");
      if (this.motor) { this._dibujar(performance.now()); ac.drawImage(this.motor.cv, 0, 0); } else for (const c of this.capasCv) if (!c.hidden) ac.drawImage(c, 0, 0);
      a.style.setProperty("--dir", String(dir));
      a.classList.remove("va"); void a.offsetWidth; a.classList.add("va");
    } catch (e) { /* nada */ }
  }

  /* ═══ Lo de la pantalla: el lienzo, el título, «Listo» y los botones para girar ═══ */
  _armar() {
    const b = (cls, t, al) => el("button.ca-3d-b." + cls, { type: "button", "aria-label": t, title: t, onClick: al }, [el("i", { html: ICO.girar })]);
    this.cv = el("canvas.ca-3d-lienzo", { "aria-hidden": "true" });
    // (Fase 97) La pila de capas: el lienzo de siempre abajo, y encima (por lo hondo) más lienzos con los monitos y los
    // objetos vivos entre ellos.
    this.pila = el("div.ca-3d-pila", {}, [this.cv]);
    this.capasCv = [this.cv]; this.doms = new Map(); this._codsDom = new Set();
    this.antes = el("canvas.ca-3d-antes", { "aria-hidden": "true" });
    this.espacio = new Espacio3d();
    this.tituloN = el("b", { text: "" });
    this.cargaN = el("small.ca-3d-ayuda", { role: "status", "aria-live": "polite", text: "Toca para caminar · las flechas cambian de pared" });
    this.n = el("div.ca-3d", { role: "dialog", "aria-label": "El cuarto en 3D", tabindex: "-1" }, [
      this.espacio.cv, this.pila, this.antes, this.capaG = el("div.ca-3d-globos"),
      el("div.ca-3d-arriba", {}, [
        el("div.ca-3d-t", {}, [this.tituloN, this.cargaN]),
        el("button.ca-3d-listo", { type: "button", onClick: () => this.cerrar() }, [el("span", { text: "Listo" })]),
      ]),
      // (Fase 96) Lo que elegiste para acomodar: girarlo, voltearlo, quitarlo o «Listo».
      this.selN = el("div.ca-3d-sel", { hidden: true, role: "toolbar", "aria-label": "Acomodar lo que elegiste" }, [
        this.selT = el("b.ca-3d-sel-t", { text: "" }),
        el("div.ca-3d-sel-bs", {}, [
          this.selGirarB = el("button.ca-3d-sb", { type: "button", onClick: () => this._selGirar() }, [el("i", { html: ICO.girar }), el("span", { text: "Girar" })]),
          el("button.ca-3d-sb", { type: "button", onClick: () => this._selVoltear() }, [el("i", { html: ICO.voltear }), el("span", { text: "Voltear" })]),
          // (Fase 118) Lo colgado en otra pared, a la que tienes enfrente.
          this.selAquiB = el("button.ca-3d-sb", { type: "button", hidden: true, onClick: () => this._selAqui() }, [el("i", { html: ICO.colgar || ICO.pared }), el("span", { text: "A esta pared" })]),
          // (Fase 120) Ayudas para lo colgado: escribirle al letrero, centrarlo en su pared, alinearlo con lo de junto y
          // ponerle otro igual al lado.
          this.selEscribirB = el("button.ca-3d-sb", { type: "button", hidden: true, onClick: () => { const r = this.j.objs.get(this.selId); if (r) import("./paneles.js").then((P) => P.escribirLetrero(this.j, r.o)); } }, [el("i", { html: ICO.escribir }), el("span", { text: "Escribir" })]),
          this.selCentrarB = el("button.ca-3d-sb", { type: "button", hidden: true, onClick: () => this._selCentrar() }, [el("i", { html: ICO.centrar }), el("span", { text: "Centrar" })]),
          this.selAlinearB = el("button.ca-3d-sb", { type: "button", hidden: true, onClick: () => this._selAlinear() }, [el("i", { html: ICO.alinear }), el("span", { text: "Alinear" })]),
          this.selDuplicarB = el("button.ca-3d-sb", { type: "button", hidden: true, onClick: () => this._selDuplicar() }, [el("i", { html: ICO.duplicar }), el("span", { text: "Otro igual" })]),
          el("button.ca-3d-sb.quita", { type: "button", onClick: () => this._selQuitar() }, [el("i", { html: ICO.borrar }), el("span", { text: "Quitar" })]),
          el("button.ca-3d-sb.listo", { type: "button", onClick: () => this._elegir(null) }, [el("i", { html: ICO.listo }), el("span", { text: "Listo" })]),
        ]),
      ]),
      el("div.ca-3d-abajo", {}, [
        b("izq", "Girar hacia la izquierda", () => this.girarPaso(-1)),
        el("div.ca-3d-medio", {}, [
          el("button.ca-3d-b.centro", { type: "button", "aria-label": "Ver a mi monito", title: "Ver a mi monito", onClick: () => this.centrar() }, [el("i", { html: ICO.enfocar || ICO.corazon })]),
          this.acomB = el("button.ca-3d-b.acomodar", { type: "button", "aria-label": "Acomodar en 3D", title: "Acomodar: mover, girar y quitar cosas", "aria-pressed": "false", onClick: () => this._acomodar(!this.edita) }, [el("i", { html: ICO.acomodar })]),
          // (Fase 118) Colgar algo en la pared que tienes enfrente.
          el("button.ca-3d-b.colgar", { type: "button", "aria-label": "Colgar en esta pared", title: "Colgar algo en la pared que tienes enfrente", onClick: () => this._colgarNuevo() }, [el("i", { html: ICO.colgar || ICO.pared })]),
          // (Fase 117) El estilo de la pared que tienes enfrente (y de las demás). (Fase 119: viendo por fuera, el de afuera.)
          el("button.ca-3d-b.paredes", { type: "button", "aria-label": "Paredes y piso", title: "Paredes y piso: el estilo de la pared que tienes enfrente", onClick: () => import("./paneles.js").then((P) => P.estiloCuarto(this.j, this.fuera ? "fuera" : this.muroDeFrente())) }, [el("i", { html: ICO.pared || ICO.acomodar })]),
          // (Fase 119) Ver la casita por fuera (y decorarla por fuera).
          this.fueraB = el("button.ca-3d-b.fuera", { type: "button", "aria-label": "Ver por fuera", title: "Ver por fuera", "aria-pressed": "false", onClick: () => this._verFuera(!this.fuera) }, [el("i", { html: ICO.fuera || ICO.pared })]),
        ]),
        b("der", "Girar hacia la derecha", () => this.girarPaso(1)),
      ]),
    ]);
    this.ctx = this.ctx0 = this.cv.getContext("2d");
    const cv = this.cv;
    cv.addEventListener("pointerdown", (e) => this._abajo(e));
    cv.addEventListener("pointermove", (e) => this._mover(e));
    cv.addEventListener("pointerup", (e) => this._arriba(e, false));
    cv.addEventListener("pointercancel", (e) => this._arriba(e, true));
    cv.addEventListener("lostpointercapture", (e) => this._arriba(e, true));
    cv.addEventListener("wheel", (e) => { e.preventDefault(); this._acercar(Math.exp(-e.deltaY * 0.0016)); }, { passive: false });
    cv.addEventListener("contextmenu", (e) => e.preventDefault());
    this.n.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); this.girarPaso(-1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); this.girarPaso(1); }
      else if (e.key === "+" || e.key === "=") { e.preventDefault(); this._acercar(1.15); }
      else if (e.key === "-") { e.preventDefault(); this._acercar(1 / 1.15); }
    });
    this._ro = new ResizeObserver(() => { if (this.abierta) { this._medir(); this.sucio = true; } });
  }
  _titulo() { const j = this.j; this.tituloN.textContent = j.nombreCuarto?.(j.vistaCuarto) || cuarto(j.vistaCuarto).n; }
  _medir() {
    const r = this.n.getBoundingClientRect();
    this.rect = r; this.vw = Math.max(1, r.width); this.vh = Math.max(1, r.height);
    const dpr = Math.min(2, window.devicePixelRatio || 1) * (nivel(this.j.gfx) < 1 ? 0.75 : 1);
    this.dpr = dpr;
    const W = Math.max(1, Math.round(this.vw * dpr)), Hc = Math.max(1, Math.round(this.vh * dpr));
    for (const c of this.capasCv) if (c.width !== W || c.height !== Hc) { c.width = W; c.height = Hc; }
    this.espacio?.medir(this.vw, this.vh, dpr, nivel(this.j.gfx) < 1);
    const ar = this.n.querySelector(".ca-3d-arriba"), ab = this.n.querySelector(".ca-3d-abajo");
    this.arriba = ar ? Math.max(40, ar.getBoundingClientRect().bottom - r.top) : 60;
    this.abajo = ab ? Math.max(40, r.bottom - ab.getBoundingClientRect().top) : 70;
  }
  /** La escala para que el cuarto quepa entero desde cualquier ángulo (así no se acerca y se aleja al girarlo). */
  _escala(w) {
    const Rd = Math.hypot(w / 2 + T, DZ / 2 + T), libre = Math.max(80, this.vh - this.arriba - this.abajo);
    return { Rd, k0: Math.min((this.vw * 0.97) / (2 * Rd), (libre * 0.97) / (HW + BASE + 2 * Rd * E)), libre };
  }
  /** (Fase 83) La escala para jugar: de cerca (como la casita de siempre); de ahí sólo se puede acercar más. */
  _kJuego(w) { const { k0 } = this._escala(w); return Math.max(k0 * 1.3, Math.min(1.05, this.j.k || 0.9) * 0.8); }
  /** Donde está tu monito en el cuarto que se ve (x, hondo desde enfrente), o null si no está aquí. */
  _dondeYo() {
    const j = this.j, m = j.yo;
    if (!m || m.n?.hidden || enCuarto(m.gx).c !== j.vistaCuarto) return null;
    const p = this._donde(m, performance.now());
    return [p.gx - inicioDe(j.vistaCuarto), hondo(p.y)];
  }
  _limitarFoco() { const w = cuarto(this.j.vistaCuarto).w; this.foco = [lim(this.foco[0], -40, w + 40), lim(this.foco[1], -60, DZ + 40)]; }
  /** Volver a ver a tu monito (y que la cámara lo siga otra vez). */
  centrar() { this.libre = false; this.sucio = true; this.j.sonar?.("clic", { volumen: 0.3 }); }
  /* ═══ (Fase 83) Los dedos: arrastrar mueve la vista; dos dedos acercan y giran; tocar juega (camina, usa las
     cosas, abre el menú de los monitos, cruza las puertas). Con el mouse: botón derecho (o Mayúsculas) gira. ═══ */
  _gpp() { return Math.max(0.2, 230 / Math.max(320, this.vw)); }
  _abajo(e) {
    if (this.cerrando) return;
    try { this.cv.setPointerCapture(e.pointerId); } catch (er) { /* nada */ }
    this.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.vel = 0;
    if (this.tw && !this.tw.fin) this.tw = null;
    const ahora = performance.now();
    clearTimeout(this._tLargo);
    if (this.ptr.size === 1) {
      // (Fase 96) Acomodando: lo elegido se lleva con el dedo. Jugando: dejar el dedo encima de una cosa la agarra.
      const h = this._objEn(e.clientX, e.clientY);
      if (this.edita && h && h.o.id === this.selId && this._movible(h)) { this._agarrar(h, e); return; }
      this.arr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: ahora, th0: this.th, gira: e.pointerType === "mouse" && (e.button === 2 || e.shiftKey), mov: false };
      if (h && this._movible(h) && !(e.pointerType === "mouse" && e.button !== 0)) {
        const A = this.arr;
        this._tLargo = setTimeout(() => {
          if (this.arr !== A || A.mov || this.ptr.size !== 1 || this.cerrando) return;
          const r = this.j.objs.get(h.o.id);
          if (!r) return;
          this.arr = null;
          if (!this.edita) this._acomodar(true);
          this._elegir(r);
          this._agarrar(r, { pointerId: A.id, clientX: this.ptr.get(A.id)?.x ?? A.x0, clientY: this.ptr.get(A.id)?.y ?? A.y0 });
          try { navigator.vibrate?.(14); } catch (er) { /* nada */ }
        }, 430);
      }
    }
    else if (this.ptr.size === 2) {
      if (this.agarre) { this.agarre = null; this.mueve = null; this.sucio = true; }
      const [a, b] = [...this.ptr.values()];
      this.pinza = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: this.zoom, a0: Math.atan2(b.y - a.y, b.x - a.x), th0: this.th, m: [(a.x + b.x) / 2, (a.y + b.y) / 2] };
      this.arr = null;
    }
  }
  /** Mover la vista: lo que arrastras en la pantalla, llevado al piso (con el giro de ahorita). */
  _arrastrarVista(dx, dy) {
    const k = this._kJuego(cuarto(this.j.vistaCuarto).w) * this.zoom, a = rad(this.th), co = Math.cos(a), si = Math.sin(a);
    const X = -dx / k, q = dy / k / E;
    this.foco = [this.foco[0] + X * co + q * si, this.foco[1] - X * si + q * co];
    this._limitarFoco(); this.libre = true; this.sucio = true;
  }
  _mover(e) {
    const p = this.ptr.get(e.pointerId);
    if (!p || this.cerrando) return;
    const px = p.x, py = p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (this.agarre && this.agarre.pid === e.pointerId) { this._llevar(e.clientX, e.clientY); return; }
    if (this.pinza && this.ptr.size >= 2) {
      const [a, b] = [...this.ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, m = [(a.x + b.x) / 2, (a.y + b.y) / 2], P0 = this.pinza;
      this.zoom = lim((P0.z0 * d) / P0.d0, 1, 2.4);
      // Girar con los dos dedos (como una perilla) y moverse con su punto de en medio.
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      let dA = ((ang - P0.a0) * 180) / Math.PI; dA = ((dA + 540) % 360) - 180;
      // (Fase 94) Girar los dos dedos como perilla cambia de pared (una vez por gesto), sin ángulos de en medio.
      if (!P0.gira && Math.abs(dA) > 32) { P0.gira = true; this.girarPaso(dA > 0 ? -1 : 1); }
      this._arrastrarVista(m[0] - P0.m[0], m[1] - P0.m[1]); P0.m = m;
      this.sucio = true;
      return;
    }
    const A = this.arr;
    if (!A || A.id !== e.pointerId) return;
    if (!A.mov && Math.hypot(e.clientX - A.x0, e.clientY - A.y0) > 8) { A.mov = true; clearTimeout(this._tLargo); }
    if (!A.mov) return;
    if (A.gira) { if (!A.giro && Math.abs(e.clientX - A.x0) > 60) { A.giro = true; this.girarPaso(e.clientX > A.x0 ? 1 : -1); } }
    else this._arrastrarVista(e.clientX - px, e.clientY - py);
    this.sucio = true;
  }
  _arriba(e, cancelado) {
    if (!this.ptr.has(e.pointerId)) return;
    this.ptr.delete(e.pointerId);
    clearTimeout(this._tLargo);
    if (this.agarre && this.agarre.pid === e.pointerId) { this._soltarAgarre(cancelado); return; }
    if (this.pinza) {
      if (this.ptr.size < 2) {
        this.pinza = null; this.arr = null;
        if (this.ptr.size === 1) { const [id, p] = [...this.ptr.entries()][0]; this.arr = { id, x0: p.x, y0: p.y, t0: performance.now(), th0: this.th, mov: true }; }
      }
      return;
    }
    const A = this.arr;
    this.arr = null;
    if (!A || A.id !== e.pointerId || A.mov || cancelado) return;
    if (performance.now() - A.t0 < 650) this._tocar(e.clientX, e.clientY);
  }
  _acercar(f) {
    if (!this.abierta || this.cerrando) return;
    this.zoom = lim(this.zoom * f, this.fuera ? 0.55 : 1, 2.4); this.sucio = true;
  }
  /** Un toque para jugar: lo de más enfrente que esté bajo el dedo; si no hay nada, el piso. */
  _tocar(cx, cy) {
    const j = this.j, x = (cx - this.rect.left) * this.dpr, y = (cy - this.rect.top) * this.dpr;
    if (j.cerrarMenu?.()) return;   // (si había un menú abierto, el toque sólo lo cierra)
    // (Fase 96) Acomodando: tocar una cosa la elige; tocar el piso suelta lo elegido.
    if (this.edita) {
      const h = this._objEn(cx, cy);
      if (h && this._movible(h)) this._elegir(h);
      else { if (h) j.sonar?.("nop", { volumen: 0.4 }); this._elegir(null); }
      return;
    }
    for (let i = this._hits.length - 1; i >= 0; i--) {
      const h = this._hits[i];
      if (!this._dentro(h, x, y)) continue;
      if (h.tipo === "mono") {
        j._puntoMenu = { x: cx, y: cy - 16 };
        if (h.ref === j.yo) j._menuYo(); else if (h.ref === j.suyo) j._menuSuyo();
        return;
      }
      if (h.tipo === "muro") return;   // (Fase 119: viendo por fuera, la pared tapa lo de adentro)
      if (h.tipo === "puerta") { this.libre = false; j.puertasN?.tocar(h.ref); return; }
      if (h.tipo === "obj" && j.objs.get(h.ref.o.id) === h.ref) { this.libre = false; j._toqueXY = null; this._tocado = { id: h.ref.o.id, t: performance.now() }; j._tocarObj(h.ref); return; }
    }
    const p = this._alPiso(x, y);
    if (!p) return;
    const [ax, ay] = j.irAlPiso(p[0], p[1]);
    this.libre = false;
    this._marca = { x: ax - inicioDe(j.vistaCuarto), z: hondo(ay), t: performance.now() };
    this.sucio = true;
  }
  /* ═══ (Fase 96) Acomodar en el 3D: elegir, llevar con el dedo, girar, voltear y quitar ═══ */
  /** La cosa de más enfrente bajo el dedo (o null). */
  _objEn(cx, cy) {
    if (!this.rect) return null;
    const x = (cx - this.rect.left) * this.dpr, y = (cy - this.rect.top) * this.dpr;
    for (let i = this._hits.length - 1; i >= 0; i--) {
      const h = this._hits[i];
      if (h.tipo === "puerta" || h.tipo === "mono" || h.tipo === "muro") { if (this._dentro(h, x, y)) return null; continue; }
      if (h.tipo === "obj" && this.j.objs.get(h.ref.o.id) === h.ref && this._dentro(h, x, y)) return h.ref;
    }
    return null;
  }
  /** Lo que se puede llevar por el piso (lo de la pared, el techo, las mascotas y lo que se recarga, no). */
  _movible(r) { const d = r?.d; return !!d && (d.capa === "piso" || d.capa === "alfombra" || d.capa === "pared") && !d.mascota && !d.techo && !d.larga && !r.o.e?.tirado; }
  _acomodar(on, callado = false) {
    on = !!on;
    if (!on) { this._elegir(null, true); this.agarre = null; this.mueve = null; }
    if (this.edita === on && callado) return;
    this.edita = on;
    this.n?.classList.toggle("acomoda", on);
    this.acomB?.setAttribute("aria-pressed", String(on));
    if (on) { this.libre = true; this.j.cerrarMenu?.(); }
    this._estAyuda = -1; this._ayuda(); this.sucio = true;
    if (!callado) this.j.sonar?.(on ? "abrir" : "ding", { volumen: 0.45 });
  }
  _elegir(r, callado = false) {
    this.selId = r ? r.o.id : null;
    if (this.selN) {
      this.selN.hidden = !r;
      if (r) { this.selT.textContent = r.d.n || "Lo que elegiste"; this.selGirarB.hidden = !this.j._girable(r.d); this._selAquiVer(); }
    }
    if (r && !callado) this.j.sonar?.("pop", { volumen: 0.45 });
    this.sucio = true;
  }
  /** Empieza a llevarlo: lo que se mueva el dedo en el piso es lo que se mueve la cosa. */
  _agarrar(r, e) {
    const x = (e.clientX - this.rect.left) * this.dpr, y = (e.clientY - this.rect.top) * this.dpr;
    // (Fase 118) Lo colgado se lleva sobre su pared (arriba, abajo y a lo largo), no por el piso.
    if (r.d.capa === "pared") {
      // (Fase 119) Lo de afuera, sobre la cara de afuera de su pared (que va al revés: lo que es izquierda adentro es
      // derecha afuera).
      const k = muroDeObj(r.o), fu = !!r.o.e?.fu, F = (fu ? this._carasF : this._caras)?.[k];
      if (!F || fu !== this.fuera) return;
      const q0 = F.inv.transformPoint(new DOMPoint(x, y)), p0 = this._enPared(r, { L: F.L });
      this.arr = null;
      this.agarre = { id: r.o.id, pid: e.pointerId, pared: k, fu, q0: [q0.x, q0.y], u0: p0.u, hb0: p0.hb, mov: false, x0: e.clientX, y0: e.clientY };
      this.mueve = null;
      this.j.sonar?.("levantar", { volumen: 0.5 });
      return;
    }
    const f0 = this._alPiso(x, y);
    if (!f0) return;
    this.arr = null;
    this.agarre = { id: r.o.id, pid: e.pointerId, f0, o0: [r.gx, r.o.y], mov: false, x0: e.clientX, y0: e.clientY, hs: null };
    this.mueve = null;
    this.j.sonar?.("levantar", { volumen: 0.5 });
  }
  _llevar(cx, cy) {
    const A = this.agarre, j = this.j, r = j.objs.get(A.id);
    if (!r) { this.agarre = null; this.mueve = null; return; }
    if (!A.mov && Math.hypot(cx - A.x0, cy - A.y0) < 6) return;
    A.mov = true;
    if (A.pared) {
      const F = (A.fu ? this._carasF : this._caras)?.[A.pared];
      if (!F) return;
      const q = F.inv.transformPoint(new DOMPoint((cx - this.rect.left) * this.dpr, (cy - this.rect.top) * this.dpr)), d = r.d;
      const u = lim(A.u0 + (A.fu ? -1 : 1) * (q.x - A.q0[0]), d.w / 2 + 4, Math.max(d.w / 2 + 4, F.L - d.w / 2 - 4));
      // (Ni más abajo que el lambrín de su pared ni más arriba que la moldura; por fuera, hasta el piso y hasta arriba.)
      const hb = lim(A.hb0 - (q.y - A.q0[1]), A.fu ? 0 : 6, HW - d.h - (A.fu ? 4 : 24));
      this.mueve = { id: A.id, pared: A.pared, fu: A.fu, u, hb, noCabe: false };
      this.sucio = true;
      return;
    }
    const p = this._alPiso((cx - this.rect.left) * this.dpr, (cy - this.rect.top) * this.dpr);
    if (!p) return;
    const d = r.d, c = r.o.c, x0 = inicioDe(c), cw = cuarto(c).w, fr = frenteDe(c);
    let gx = lim(A.o0[0] + (p[0] - A.f0[0]), x0 + d.w / 2 + 4, x0 + cw - d.w / 2 - 4);
    let y = lim(A.o0[1] + (p[1] - A.f0[1]), d.capa === "alfombra" ? FONDO + 24 : FONDO + 8, fr - 6), noCabe = false;
    // Un mueble no se mete en otro: se recorre al lugar libre más cercano (y si no hay, se ve en rojo).
    if (d.capa === "piso" && !d.portatil) {
      A.hs ||= j._huellasOtros(r);
      const L = j._libreCerca(r, gx, y, A.hs);
      if (L) { gx = L.x; y = L.y; } else noCabe = true;
    }
    this.mueve = { id: A.id, gx, y, noCabe };
    this.sucio = true;
  }
  _soltarAgarre(cancelado) {
    const A = this.agarre, M = this.mueve, j = this.j;
    this.agarre = null; this.mueve = null; this.sucio = true;
    const r = A && j.objs.get(A.id);
    if (!r || !A.mov || !M || cancelado) return;
    if (M.noCabe) { j.sonar?.("nop", { volumen: 0.5 }); aviso("Ahí no cabe: regresó a su lugar", 1800); return; }
    if (M.pared) {
      // (Fase 118) En la de atrás, su x de siempre; en las otras, su lugar a lo largo de la pared.
      const F = (M.fu ? this._carasF : this._caras)?.[M.pared], y = Math.round(PISO - M.hb * FONDO_3D);
      if (M.pared === "atras" && !M.fu) j._guardarObj(r, { x: Math.round(M.u), y }, "soltar");
      else j._guardarObj(r, { y, e: { ...(r.o.e || {}), u: +(M.u / (F?.L || 1)).toFixed(3) } }, "soltar");
      const rn = j.objs.get(A.id);
      if (rn) this._elegir(rn, true);
      return;
    }
    const c = r.o.c, x0 = inicioDe(c);
    j._guardarObj(r, { x: Math.round(M.gx - x0), y: Math.round(M.y) }, "soltar");
    const rn = j.objs.get(A.id);
    if (rn) this._elegir(rn, true);
  }
  _selGirar() {
    const j = this.j, r = j.objs.get(this.selId);
    if (!r || !j._girable(r.d)) return;
    j._guardarObj(r, { e: { ...(r.o.e || {}), giro: (j._giro(r.d, r.o) + 90) % 360 } }, "whoosh");
    this._preparar([0, 90, 270, 180]);
    this.sucio = true;
  }
  /** (Fase 118) «A esta pared»: sólo para lo colgado que está en otra pared que la que tienes enfrente. */
  _selAquiVer() {
    const r = this.selId && this.j.objs.get(this.selId);
    // (Fase 119) Por fuera, a la cara de afuera que tienes enfrente.
    if (this.selAquiB) this.selAquiB.hidden = !(r && r.d.capa === "pared" && !r.d.techo && (muroDeObj(r.o) !== this._muroAhora() || !!r.o.e?.fu !== this.fuera));
    const colgado = !!(r && r.d.capa === "pared" && !r.d.techo && !r.o.e?.tirado);
    if (this.selCentrarB) { this.selCentrarB.hidden = !colgado; this.selAlinearB.hidden = !colgado; this.selDuplicarB.hidden = !colgado; this.selEscribirB.hidden = !(r && r.d.texto); }
  }
  /** (Fase 120) Lo largo de la pared de lo colgado (la de atrás y la de enfrente miden lo ancho del cuarto). */
  _largoMuro(r) { const k = muroDeObj(r.o); return k === "izq" || k === "der" ? DZ : cuarto(r.o.c).w; }
  /** (Fase 120) Centrar lo colgado a lo largo de su pared. */
  _selCentrar() {
    const j = this.j, r = j.objs.get(this.selId);
    if (!r || r.d.capa !== "pared") return;
    if (muroDeObj(r.o) === "atras" && !r.o.e?.fu) j._guardarObj(r, { x: Math.round(cuarto(r.o.c).w / 2) }, "whoosh");
    else j._guardarObj(r, { e: { ...(r.o.e || {}), u: 0.5 } }, "whoosh");
    const rn = j.objs.get(r.o.id); if (rn) this._elegir(rn, true);
    this.sucio = true;
  }
  /** (Fase 120) Alinear: a la misma altura (por su centro) que lo más cercano colgado en su misma pared y lado. */
  _selAlinear() {
    const j = this.j, r = j.objs.get(this.selId);
    if (!r || r.d.capa !== "pared") return;
    const k = muroDeObj(r.o), fu = !!r.o.e?.fu, L = this._largoMuro(r), yo = this._enPared(r, { L });
    let otro = null, dm = Infinity;
    for (const q of j.objs.values()) {
      if (q === r || q.o.c !== r.o.c || q.d.capa !== "pared" || q.d.techo || q.o.e?.tirado || muroDeObj(q.o) !== k || !!q.o.e?.fu !== fu) continue;
      const d = Math.abs(this._enPared(q, { L }).u - yo.u);
      if (d < dm) { dm = d; otro = q; }
    }
    if (!otro) { j.sonar?.("nop", { volumen: 0.4 }); aviso("No hay nada más colgado en esta pared para alinear", 2200); return; }
    const hc = lim(this._enPared(otro, { L }).hb + otro.d.h / 2 - r.d.h / 2, fu ? 0 : 6, HW - r.d.h - (fu ? 4 : 24));
    j._guardarObj(r, { y: Math.round(PISO - hc * FONDO_3D) }, "whoosh");
    const rn = j.objs.get(r.o.id); if (rn) this._elegir(rn, true);
    this.sucio = true;
  }
  /** (Fase 120) Otro igual junto a lo colgado (en su misma pared y del mismo lado), y queda elegido el nuevo. */
  _selDuplicar() {
    const j = this.j, r = j.objs.get(this.selId);
    if (!r || r.d.capa !== "pared") return;
    const rn = j.duplicarColgado?.(r, this._largoMuro(r));
    if (rn) this._elegir(rn, true);
    this.sucio = true;
  }
  _selAqui() {
    const j = this.j, r = j.objs.get(this.selId), k = this._muroAhora();
    if (!r || r.d.capa !== "pared") return;
    const e = { ...(r.o.e || {}) }, L = letraMuro(k), cw = cuarto(r.o.c).w;
    if (this.fuera) { e.fu = 1; if (L) e.m = L; else delete e.m; e.u = 0.5; j._guardarObj(r, { x: Math.round(cw / 2), e }, "whoosh"); }
    else if (L) { delete e.fu; e.m = L; e.u = 0.5; j._guardarObj(r, { e }, "whoosh"); }
    else { delete e.fu; delete e.m; delete e.u; j._guardarObj(r, { x: Math.round(cw / 2), e }, "whoosh"); }
    const rn = j.objs.get(r.o.id);
    if (rn) this._elegir(rn, true);
    this._selAquiVer(); this.sucio = true;
  }
  /** (Fase 118) Colgar algo nuevo en la pared que tienes enfrente. */
  _colgarNuevo() {
    const muro = this._muroAhora(), fuera = this.fuera;
    import("./paneles.js").then((P) => P.colgarEnPared(this.j, muro, (k) => {
      const r = this.j.colgar(k, muro, fuera);
      if (!r) return;
      if (!this.edita) this._acomodar(true, true);
      this._elegir(r, true); this.sucio = true;
    }, fuera));
  }
  _selVoltear() {
    const j = this.j, r = j.objs.get(this.selId);
    if (!r) return;
    j._guardarObj(r, { f: !r.o.f }, "whoosh");
    this._preparar([0, 90, 270, 180]);
    this.sucio = true;
  }
  _selQuitar() {
    const j = this.j, r = j.objs.get(this.selId);
    if (!r) return;
    this._elegir(null, true);
    j._borrar(r);
    aviso("Quitado. Puedes deshacerlo en «Acomodar».", 2400);
    this.sucio = true;
  }
  /** ¿Dónde está (o se vería) esa cosa? (llevándola con el dedo, donde va) */
  _posDe(r) {
    const M = this.mueve, G = r._gatoPos; if (G) return { gx: G[0], x: G[0] - inicioDe(r.o.c), y: G[1], lleva: false, noCabe: false };   // (Fase 126: el gatito anda por el cuarto)
    if (M && M.id === r.o.id) return { gx: M.gx, x: M.gx - inicioDe(r.o.c), y: M.y, lleva: true, noCabe: M.noCabe };
    const V = r._vuelo && this.j.fisica?.donde(r); if (V) return { gx: V.x, x: V.x - inicioDe(r.o.c), y: V.y, h: V.z, rot: V.rot, lleva: true, vuela: true, noCabe: false };   // (Fase 127: volando, en su punto del vuelo)
    return { gx: r.gx, x: r.o.x, y: r.o.y, lleva: false, noCabe: false };
  }
  /** El aro de lo elegido, en el piso (rosa; rojo si ahí no cabe), latiendo. */
  _aro(ctx, plano, ahora) {
    const r = this.selId && this.j.objs.get(this.selId);
    if (!r || r.o.c !== this.c) return;
    const d = r.d, q = this._posDe(r), hd = d.capa === "alfombra" ? (d.h * 1) / E : hondura(d), g = this.j._giro(d, r.o) % 180;
    const ancho = (g ? hd : d.w) / 2 + 10, hondo2 = (g ? d.w : hd) / 2 + 10, zc = hondo(q.y) + hd / 2, t = (ahora % 1100) / 1100;
    plano(0.7);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(q.x, zc, ancho, hondo2, 0, 0, Math.PI * 2);
    ctx.fillStyle = q.noCabe ? "rgba(235,70,90,.22)" : "rgba(255,143,190,.18)"; ctx.fill();
    ctx.lineWidth = 4; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 48;
    ctx.strokeStyle = q.noCabe ? "rgba(225,50,75,.95)" : `rgba(229,103,154,${(0.75 + 0.25 * Math.sin(t * Math.PI * 2)).toFixed(3)})`; ctx.stroke();
    ctx.restore();
    this._caminan = true;   // (para que lata)
  }

  /** ¿El punto (en pixeles del lienzo) cae en lo pintado de esa cosa? (con su transparencia, si se puede saber) */
  _dentro(h, x, y) {
    const q = h.m.transformPoint(new DOMPoint(x, y));
    // ((Fase 119) Escrito al revés a propósito: si la cara está de canto, su inversa no existe (NaN) y no cuenta.)
    if (!(q.x >= h.lx && q.y >= h.ly && q.x <= h.lx + h.lw && q.y <= h.ly + h.lh)) return false;
    const im = h.img;
    if (!im) return true;
    try {
      const iw = im.width || im.naturalWidth, ih = im.height || im.naturalHeight, u = Math.floor(((q.x - h.lx) / h.lw) * iw), v = Math.floor(((q.y - h.ly) / h.lh) * ih);
      const c = this._tc || (this._tc = document.createElement("canvas"));
      c.width = 1; c.height = 1;
      const cx = c.getContext("2d", { willReadFrequently: true });
      cx.clearRect(0, 0, 1, 1); cx.drawImage(im, u, v, 1, 1, 0, 0, 1, 1);
      return cx.getImageData(0, 0, 1, 1).data[3] > 30;
    } catch (e) { this._tc = null; return true; }   // (Fase 90: si una imagen no deja leerse, el lienzo de prueba se hace nuevo)
  }
  /** Lo que se pinta y se puede tocar: guarda dónde quedó (con la transformación de ahorita). */
  _hit(tipo, ref, lx, ly, lw, lh, img = null) {
    try { this._hits.push({ tipo, ref, m: this.ctx.getTransform().inverse(), lx, ly, lw, lh, img }); } catch (e) { /* nada */ }
  }
  /** Del lienzo al piso del cuarto: (gx, y) del mundo de siempre. */
  _alPiso(x, y) {
    const C = this._cam;
    if (!C) return null;
    const X = (x - C.ox) / C.k, Y = (y - C.oy) / C.k, Zr = -Y / E, a = X * C.co + Zr * C.si, b = -X * C.si + Zr * C.co;
    const lx = lim(a + C.cx, 4, C.w - 4), z = lim(b + C.cz, 0, DZ);
    return [C.x0 + lx, yDeHondo(z)];
  }

  /* ═══ Las vistas de cada mueble (se hacen de a una, primero las que se van a ver) ═══ */
  _clave(r) { return r.o.id + "|" + r.o.t + "|" + JSON.stringify(r.o.e || {}); }
  /** La vista de una cosa a ese ángulo; si todavía no está, la más cercana que ya esté (y ésta se pide). */
  _vistaEn(r, g, g0, f) {
    const k = this._clave(r);
    let m = this.vistas.get(k);
    if (!m) { m = new Map(); this.vistas.set(k, m); if (this.vistas.size > 180) this.vistas.delete(this.vistas.keys().next().value); }
    if (!m.has(g)) { m.set(g, null); this.cola.set(k + "@" + g, { r, g, g0, f, m, k }); this._trabajar(); }
    const v = m.get(g);
    if (v) return [v, g];
    for (let i = 1; i <= 8; i++) for (const s of [1, -1]) { const g2 = norm(g + s * i * PASO), v2 = m.get(g2); if (v2) return [v2, g2]; }
    return [null, g];
  }
  _preparar(angulos) {
    const j = this.j, c = j.vistaCuarto;
    for (const r of j.objs.values()) {
      if (r.o.c !== c || !this._conVolumen(r)) continue;
      const g0 = j._giro(r.d, r.o), f = !!r.o.f;
      for (const a of angulos) { const q = norm(Math.round(a / PASO) * PASO); this._vistaEn(r, norm(f ? g0 - q : g0 + q), g0, f); }
    }
  }
  async _trabajar() {
    if (this.trabajando) return;
    this.trabajando = true;
    try {
      while (this.abierta && !this.cerrando && this.cola.size) {
        // La que más pronto se va a ver: la más cerca del ángulo de ahorita (y si va girando, hacia donde va).
        const tq = Math.round(this.th / PASO) * PASO, dir = Math.sign(this.vel || (this.tw ? this.tw.th1 - this.th : 0));
        let mejor = null, dm = 1e9;
        for (const [kk, t] of this.cola) {
          const quiere = norm(t.f ? t.g0 - tq : t.g0 + tq), d0 = norm(t.g - quiere), d = Math.min(d0, 360 - d0);
          const lado = (t.f ? -1 : 1) * (d0 <= 180 ? 1 : -1), pena = dir && lado !== dir ? PASO * 0.6 : 0;
          if (d + pena < dm) { dm = d + pena; mejor = [kk, t]; }
        }
        const [kk, t] = mejor;
        this.cola.delete(kk);
        const { r, g, m } = t;
        if (this.j.objs.get(r.o.id) !== r) { m.delete(g); continue; }
        let v = null;
        try { v = await vistaGirada(r.d, r.o.e, colorDe(r.d, r.o.e), g); } catch (e) { v = null; }
        if (v?.plano) this.planos.add(t.k);
        m.set(g, v && !v.plano && (v.cv || v.url) ? v : false);
        this.sucio = true;
        // (Mientras giras con el dedo, un respiro entre una y otra: así no da tirones.)
        await new Promise((ok) => setTimeout(ok, this.arr || Math.abs(this.vel) > 0.02 ? 70 : 0));
      }
    } finally { this.trabajando = false; }
  }
  /** Con calma, se van preparando las demás vueltas (para que girar después ya salga parejito). */
  _rellenar() {
    if (this.trabajando || this.cola.size || this.arr || this.tw) return;
    const tq = Math.round(this.th / PASO) * PASO;
    for (const { r, g0, f } of this._vol) {
      const m = this.vistas.get(this._clave(r));
      for (let i = 0; i < 4; i++) for (const s of [1, -1]) {
        const q = norm(tq + s * i * PASO), g = norm(f ? g0 - q : g0 + q);
        if (!m || !m.has(g)) { this._vistaEn(r, g, g0, f); return; }
      }
    }
  }
  /** Lo que se ve de bulto (y gira de verdad): los muebles; lo chiquito y lo redondo se ve igual desde todos lados. */
  _conVolumen(r) {
    const d = r.d;
    if (!this.j._girable(d) || d.propio || d.torno || this.planos.has(this._clave(r))) return false;
    return !!(d.lugares?.length || (d.w >= 44 && d.h >= 30));
  }

  /* ═══ El ciclo: se pinta cuando algo cambia (girando, monitos caminando) y si no, de vez en cuando ═══ */
  _ciclo(ms) {
    this.raf = 0;
    if (!this.abierta) return;
    this.raf = requestAnimationFrame(this._ciclo);
    if (document.hidden) return;
    const ahora = performance.now(), real = this._tAnt ? ahora - this._tAnt : 16, dt = Math.min(50, real);
    this._cuidar(real);
    this._tAnt = ahora;
    const j = this.j;
    if (!j.vivo || !j.vistaCuarto || cuarto(j.vistaCuarto).afuera) { this.cerrar(true); return; }
    if (j.vistaCuarto !== this.c) {
      // (Fase 83) Cambiaste de cuarto (cruzaste una puerta): la cámara va contigo al otro cuarto.
      this.c = j.vistaCuarto; this.cola.clear(); this._titulo(); this._preparar([this.th]); this.sucio = true; this._quitarDoms();
      this.libre = false; this._marca = null; this.foco = this._dondeYo() || [cuarto(this.c).w / 2, DZ * 0.55];
    }
    const mueve = this._avanzar(ahora, dt);
    if (this.espacio && ahora - (this._tEsp || 0) > (this.espacio.bajo ? 66 : 33)) { this._tEsp = ahora; this.espacio.pintar(ahora, this.th, this.foco?.[0] || 0); }
    // (Fase 114) Mientras alguien se sienta o se para (su pista), también a ~30 cuadros por segundo.
    const cada = this._caminan || this.j.fisica?.volando || this.j.reacciones?.moviendo || this.j.detalles?.moviendo || j.yo?._3dAnima || j.suyo?._3dAnima ? 33 : 120;
    if (mueve || this.sucio || ahora - (this._ultimo || 0) > cada) {
      this.sucio = false; this._ultimo = ahora; this._pintoAnt = true;
      try { this._dibujar(ahora); } catch (e) { try { console.debug("DBG 3d", e?.message); } catch (e2) { /* nada */ } }
      const est = (this._faltan > 0 ? 1 : 0) + (this.libre ? 2 : 0) + (this.edita ? 4 : 0) + (this.selId ? 8 : 0) + (this.agarre ? 16 : 0) + (this.fuera ? 32 : 0);
      if (est !== this._estAyuda) { this._estAyuda = est; this._ayuda(); }
    }
    // (Fase 126) Entre cuadro y cuadro, sólo se mueve el polvito del rayo (la última pasada del motor).
    else if (this.motor && !this._nCapa && this._polvo() && ahora - (this._tAire || 0) > 58) { this._tAire = ahora; this.motor.aire(ahora / 1000); }
    if (ahora - (this._tRell || 0) > 400) { this._tRell = ahora; this._rellenar(); this._ayuda(); }
    if (ahora - (this._tViva || 0) > 120) { this._tViva = ahora; this._vivas(ahora); }
  }
  _avanzar(ahora, dt) {
    if (this.tw) {
      const W = this.tw, f = lim((ahora - W.t0) / W.ms, 0, 1), q = W.curva ? W.curva(f) : suave(f);
      this.th = W.th0 + (W.th1 - W.th0) * q;
      if (f >= 1) { this.tw = null; W.fin?.(); }
      this._seguir(dt);
      return true;
    }
    const sigue = this._seguir(dt);
    if (this.arr || this.pinza || this.cerrando) return sigue;
    if (Math.abs(this.vel) > 0.004) { this.th += this.vel * dt; this.vel *= Math.pow(0.935, dt / 16); return true; }
    this.vel = 0;
    // Quieto: se acomoda suavecito en el ángulo más cercano (así cada mueble queda exacto).
    const meta = Math.round(this.th / PASO) * PASO;
    if (Math.abs(meta - this.th) > 0.05) { this.tw = { th0: this.th, th1: meta, t0: ahora, ms: 260, curva: (f) => 1 - (1 - f) * (1 - f) }; return true; }
    if (this.th !== meta) { this.th = meta; return true; }
    // (Ya acomodado: el ángulo se guarda entre 0 y 360.)
    if (this.th >= 360 || this.th < 0) this.th = norm(this.th);
    return sigue;
  }
  /** (Fase 83) La cámara sigue a tu monito (suavecito), a menos que estés mirando por tu cuenta. */
  _seguir(dt) {
    if (this.libre || this.arr || this.pinza) return false;
    const p = this.fuera ? this._dondeFuera() : this._dondeYo();
    if (!p) return false;
    // (Fase 123) Un resorte críticamente amortiguado (con su velocidad): sigue a tu monito sin tirones ni brincos, y al
    // pararse se asienta sin pasarse.
    const T = Math.min(0.05, Math.max(0.001, dt / 1000)), w = 5.2, dx = p[0] - this.foco[0], dz = p[1] - this.foco[1], V = (this._vfoco ||= [0, 0]);
    if (Math.abs(dx) + Math.abs(dz) < 0.3 && Math.abs(V[0]) + Math.abs(V[1]) < 2) { V[0] = V[1] = 0; return false; }
    V[0] += (w * w * dx - 2 * w * V[0]) * T; V[1] += (w * w * dz - 2 * w * V[1]) * T;
    this.foco = [this.foco[0] + V[0] * T, this.foco[1] + V[1] * T];
    return true;
  }
  /** (Fase 119) Viendo por fuera, la cámara mira a la mitad del alto de la fachada que tienes enfrente: el punto del
   *  piso que en la pantalla cae donde esa mitad (más hondo, en la dirección en que miras). */
  _dondeFuera() {
    const w = cuarto(this.j.vistaCuarto).w, [A, B] = geoMuro(this._frenteF || "frente", w), a = rad(this.th), d = (HW / 2 - 46) / E;
    return [(A[0] + B[0]) / 2 + Math.sin(a) * d, (A[1] + B[1]) / 2 + Math.cos(a) * d];
  }
  /** (Fase 94) El lado de un objeto de código que se ve desde la cámara (null si no gira). */
  _gCod(r) {
    const d = r.d;
    if (!(d.codigo?.juego || d.codigo?.vistas) || d.noGira) return null;   // (Fase 96: también las de varios archivos)
    const g0 = this.j._giro(d, r.o), TQ = Math.round(this.th / 90) * 90;
    return norm(Math.round((r.o.f ? g0 - TQ : g0 + TQ) / 90) * 90);
  }
  /** (Fase 94) Los objetos de código del cuarto se ven como están de verdad: se le pide su foto al objeto vivo (de a
   *  uno): al cambiar de pared, justo después de tocarlo, seguido mientras está funcionando y, si no, de vez en cuando. */
  _vivas(ahora) {
    const j = this.j, cod = j.codigo;
    if (!cod?.fotoViva || this._pidiendo || this.cerrando) return;
    let mejor = null, pm = 0;
    for (const r of j.objs.values()) {
      const d = r.d;
      if (r.o.c !== this.c || d.codigo?.tipo !== "html" || r.n?.hidden || this._codsDom.has(r.o.id)) continue;
      const id = r.o.id, g = this._gCod(r), v = this.vivas.get(id), it = this._intentos.get(id), desde = ahora - (it?.t || 0);
      const toque = this._tocado?.id === id ? ahora - this._tocado.t : 1e9;
      let p = 0;
      if (toque < 1600 && desde > 160) p = 5;
      else if ((!v || v.g !== g) && (!it || it.g !== g || desde > 2500)) p = 4;
      else if (cod.anda?.(id) && desde > 300) p = 3;
      else if (desde > 5000) p = 1;
      if (p > pm) { pm = p; mejor = [r, g]; }
    }
    if (!mejor) return;
    const [r, g] = mejor, id = r.o.id;
    this._pidiendo = true;
    this._intentos.set(id, { g, t: ahora });
    cod.fotoViva(id, g).then((url) => new Promise((ok) => {
      if (!url || !this.abierta) return ok();
      const im = new Image();
      im.onload = () => { if (this.abierta) { this.vivas.set(id, { g, im }); this.sucio = true; } ok(); };
      im.onerror = () => ok();
      im.src = url;
    })).catch(() => {}).finally(() => { this._pidiendo = false; });
  }
  _ayuda() {
    const t = this.edita ? (this.agarre ? "Suéltalo donde lo quieras" : this.selId ? "Arrástralo para moverlo · o usa los botones" : this.fuera ? "Por fuera: toca algo de la fachada para elegirlo" : "Acomodar: toca algo para elegirlo") : this.fuera ? "Por fuera · las flechas le dan la vuelta a la casita" : this._faltan > 0 ? "Preparando la vuelta…" : this.libre ? "Toca el botón de en medio para verte" : "Toca para caminar · deja el dedo en algo para moverlo";
    if (this.cargaN && this.cargaN.textContent !== t) this.cargaN.textContent = t;
    this.cargaN?.classList.toggle("cargando", this._faltan > 0);
  }

  /* ═══ Pintar ═══ */
  _pat(clave, cv, s, dx = 0, dy = 0) {
    const ctx = this.ctx, k = clave + "|" + s;
    let p = this.pats.get(k);
    if (!p) { p = ctx.createPattern(cv, "repeat"); this.pats.set(k, p); if (this.pats.size > 40) this.pats.delete(this.pats.keys().next().value); }
    try { p.setTransform(new DOMMatrix([s, 0, 0, s, dx, dy])); } catch (e) { /* nada */ }
    return p;
  }
  /* ═══ (Fase 125) LA LUZ PBR: el motor WebGL 2 (motor3d.js) y lo que necesita saber de cada cosa ═══ */
  /** El motor, si aquí se puede y el perfil de gráficos lo pide (si no, null y se pinta como antes). */
  _conMotor() {
    const n = nivel(this.j.gfx);
    if (n < 1 || !this.pila || this._sinMotor) return null;
    if (!this.motor) {
      this.motor = crearMotor3d();
      if (!this.motor) { this._sinMotor = true; return null; }
      this.motor.alPerder = () => { this._apagarMotor(); this._sinMotor = true; this.sucio = true; };
      this.motor.medir(this.cv.width, this.cv.height);
      this.pila.append(this.motor.cv); this.pila.classList.add("con-motor");
    }
    this.motor.calidad = n >= 3 ? 2 : n >= 2 ? 1 : 0;
    this.motor.calidad = Math.max(0, this.motor.calidad - (this._motorLento || 0));
    return this.motor;
  }
  /** (Fase 125) Si el teléfono no alcanza (muchos cuadros seguidos de más de 50 ms mientras algo se mueve), el motor baja un
   *  escalón: primero menos pasos de sombra, luego sin sombras de las lámparas. El color y la luz se quedan. */
  _cuidar(real) {
    if (!this.motor || real > 600) { this._lentos = 0; return; }
    if (this._pintoAnt && real > 50) this._lentos = (this._lentos || 0) + 1; else if (this._pintoAnt) this._lentos = Math.max(0, (this._lentos || 0) - 1);
    this._pintoAnt = false;
    if (this._lentos > 22 && (this._motorLento || 0) < 2) { this._motorLento = (this._motorLento || 0) + 1; this._lentos = 0; this.sucio = true; }
  }
  _apagarMotor() { this.pila?.classList.remove("con-motor"); this.motor?.destruir(); this.motor = null; for (const o of this._encimas || []) o?.remove(); this._encimas = []; }
  /** Apunta una cosa ya pintada para la luz: sus mapas y dónde quedó (con la posición que tiene el lienzo ahorita). */
  _luzDe(ctx, m, x, y, w, h, D, o) { if (this._est && m) this._est.push({ m, t: ctx.getTransform(), x, y, w, h, D, ...o }); }
  /** Los mapas de una vista (si trae su volumen) o de una imagen suelta. */
  _mapas(v, img, d, w, h) {
    if (!this._est || !img) return null;
    return v?.pbr ? mapasDeVista(v, img) : mapasDeImagen(img, d?.codigo || d?.propio ? MATE.PINTADO : MATE.PINTADO, w, h);
  }
  /** Un objeto de código cambia de foto a cada rato: sus mapas salen de la primera de ese lado. */
  _mapasCod(r, g, img, w, h, ventana = false) {
    if (!this._est || !img) return null;
    const k = r.o.id + "|" + g + "|" + Math.round(w) + "x" + Math.round(h), T = (this._mcod ||= new Map());
    if (!T.has(k)) { T.set(k, ventana ? mapasDeVentana(img, null, w, h) : mapasDeImagen(img, MATE.PINTADO, w, h)); if (T.size > 60) T.delete(T.keys().next().value); }
    return T.get(k);
  }
  /** ¿Está prendida? (un foco, una tele: lo que alumbra) */
  _prendida(r) { return !!(r.d.brilla && r.glow?.classList.contains("on")); }
  /** Las ventanas del cuarto, como las ve la cámara: en qué lado quedan, su centro, su medio ancho y su alto. */
  _ventanas(c, P, porK, ext) {
    const lista = [];
    for (const r of this.j.objs.values()) {
      if (r.o.c !== c || (r.d.k !== "ventana" && r.o.t !== "ventana" && !r.d.codigo?.ventana) || r.o.e?.tirado || r.o.e?.fu || r.n?.hidden) continue;
      const M = porK[muroDeObj(r.o)];
      if (!M) continue;
      const q = this._enPared(r, M), ux = (M.B[0] - M.A[0]) / M.L, uz = (M.B[1] - M.A[1]) / M.L, p = P(M.A[0] + ux * q.u, M.A[1] + uz * q.u, 0);
      const pared = M.nz < -0.5 ? 0 : M.nz > 0.5 ? 3 : Math.abs(p[0] - ext.X0) < 8 ? 1 : 2, d = r.d;
      lista.push({ pared, c: pared === 0 || pared === 3 ? p[0] : p[2], m: d.w * 0.42, h0: q.hb + d.h * 0.12, h1: q.hb + d.h * 0.92, abierta: r.o.e?.cerrada ? 0.1 : 1 });
    }
    return lista.sort((a, b) => b.abierta - a.abierta);
  }
  /** (Fase 126) ¿Se mueve el aire? (el polvo y las luces vivas; no con «menos movimiento» ni en teléfonos que ya batallan) */
  _polvo() { return nivel(this.j.gfx) >= 2 && !reducido() && (this._motorLento || 0) < 2; }
  /** Qué tanto alumbra en un punto (para lo que va como página encima del motor: un objeto de código vivo). */
  _luzEn(p, H, luces) {
    const h = -p[1] - p[2] * E + 60, v = [0, 1, 2].map((i) => H.cielo[i] * 0.55 + H.suelo[i] * 0.45);
    for (const L of luces) { const l = Math.hypot(L.X - p[0], L.h - h, L.D - p[2]); if (l < L.r) { const f = Math.pow(1 - (l / L.r) ** 2, 2) / (1 + (l / (L.r * 0.42)) ** 2) * L.i * 0.8; for (let i = 0; i < 3; i++) v[i] += L.c[i] * f; } }
    return Math.pow(lim((v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11) * H.exposicion, 0.05, 1), 1 / 2.2);
  }
  /** Con todo pintado, el motor le pone la luz. */
  _alumbrar(G, X) {
    const { c, P, k, ox, oy, co, si, cx, cz, w, porK, SUELO, noche, tarde, apagado, ll, fuera, tfu } = X, j = this.j;
    const esq = [[0, 0], [w, 0], [0, DZ], [w, DZ]].map(([x, z]) => P(x, z, 0)), ext = { X0: Math.min(...esq.map((q) => q[0])), X1: Math.max(...esq.map((q) => q[0])), D0: Math.min(...esq.map((q) => q[2])), D1: Math.max(...esq.map((q) => q[2])) };
    const lejos = Object.values(porK).find((M) => M.nz < -0.5) || porK.atras, cerca = Object.values(porK).find((M) => M.nz > 0.5), E2 = lejos.est;
    const seg = performance.now() / 1000, quieta = !this._polvo();
    const luces = this._luces(c, P).map((L) => {
      if (L.vivo && !quieta) { const q = latido(L.vivo, seg, L.n); L.i *= q.i; if (q.k) L.c = q.k; }   // (Fase 126: la vela tiembla, la tele cambia)
      const cuartoE = L.r > 800, cl = L.c.map((v) => Math.pow(v / 255, 2.2)), mx = Math.max(...cl, 0.01), col = cl.map((v) => (cuartoE ? 0.82 + 0.18 * (v / mx) : 0.16 + 0.84 * (v / mx)));
      const base = noche ? (cuartoE ? 0.92 : 2.7) : tarde ? (cuartoE ? 0.3 : 1.1) : apagado ? 0.55 : cuartoE ? 0.1 : 0.34;
      return { X: L.p[0], h: -L.p[1] - L.p[2] * E, D: cuartoE ? ext.D0 * 0.95 : L.p[2] - 8, r: cuartoE ? 1150 : L.r * 1.45, i: base * L.i, c: cuartoE ? [col[0], col[1] * 0.95, col[2] * 0.84] : col };
    }).sort((a, b) => b.i * b.r - a.i * a.r);
    const H = luzDe(horaSol(j), ll, apagado);   // (Fase 126: la de esa hora exacta, sol.js)
    // Lo que va encima de un objeto vivo (una página): lo pintado en capas se junta en una sola imagen.
    let albedo = this.cv;
    const n = this._nCapa;
    if (n) {
      const J = (this._junto ||= document.createElement("canvas"));
      if (J.width !== this.cv.width || J.height !== this.cv.height) { J.width = this.cv.width; J.height = this.cv.height; }
      const x = J.getContext("2d"); x.clearRect(0, 0, J.width, J.height);
      for (let i = 0; i <= n; i++) x.drawImage(this.capasCv[i], 0, 0);
      albedo = J;
    }
    G.medir(this.cv.width, this.cv.height);
    const ok = G.cuadro({
      albedo, k, ox, oy, cosas: this._est, luces, seg: performance.now() / 1000, polvo: this._polvo(), mueve: !!(this.tw || this.arr || this.pinza || Math.abs(this.vel) > 0.004), ventanas: this._ventanas(c, P, porK, ext), hora: H,
      cuarto: {
        ...ext, HW, T, LAMB, co, si, cx, cz, sPiso: SP, piso: mapasSuperficie("f" + SUELO.tipo, SUELO.cv, SUELO.tipo, "piso"),
        tapiz: mapasSuperficie("p" + E2.pared + E2.patron, lejos.tp.cv, E2.patron, "muro"), lambrin: lejos.tl ? mapasSuperficie("l" + E2.pared + E2.lambrin, lejos.tl.cv, "lambrin", "muro") : null, sLambrin: lejos.tl ? LAMB / lejos.tl.th : 0,
        mPiso: PISOS[SUELO.tipo] || PISOS.madera, mTapiz: TAPICES[E2.patron] || TAPIZ_LISO, mLambrin: matLambrin(E2.lambrin),
        moldura: E2.moldura === "no" ? 0 : E2.moldura === "ancha" ? 1.6 : 1, cerca: cerca ? cerca.h : 0, fachada: mapasSuperficie("x" + fuera.pared + fuera.patron, tfu.cv, "fachada", "muro"), fachadaDy: cerca ? cerca.h % (tfu.th * 4) : 0,
        huecos: (cerca?.puertas || []).map((p) => { const a = P(cerca.A[0] + ((cerca.B[0] - cerca.A[0]) / cerca.L) * p.u, cerca.A[1] + ((cerca.B[1] - cerca.A[1]) / cerca.L) * p.u, 0)[0]; return [a - DW / 2, a + DW / 2]; }),
      },
    });
    if (!ok) { this._apagarMotor(); this._sinMotor = true; this.sucio = true; return; }
    // Lo pintado enfrente de cada objeto vivo, ya con su luz, encima de él (sólo en su pedacito).
    const enc = (this._encimas ||= []);
    for (let i = 1; i <= n; i++) {
      const D = this._domsN[i];
      let o = enc[i];
      if (!o) { o = enc[i] = el("canvas.ca-3d-lienzo.capa.encima", { "aria-hidden": "true" }); this.pila.append(o); }
      if (o.width !== this.cv.width || o.height !== this.cv.height) { o.width = this.cv.width; o.height = this.cv.height; }
      o.hidden = false; o.style.zIndex = String(2 * i);
      const x = o.getContext("2d");
      x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, o.width, o.height);
      if (!D) continue;
      x.save(); x.beginPath(); x.rect(D.x, D.y, D.w, D.h); x.clip();
      for (let q = i; q <= n; q++) x.drawImage(this.capasCv[q], 0, 0);
      x.globalCompositeOperation = "source-in"; x.drawImage(G.cv, 0, 0);
      x.restore();
      const br = this._luzEn(D.p, H, luces).toFixed(2);
      const tono = D.el?.classList.contains("ca-monito") ? H.tonoDom || "" : "", fl = (br > 0.97 ? "" : `brightness(${br})`) + tono;
      if (D.el && D.el._br !== fl) { D.el._br = fl; D.el.style.filter = fl.trim(); }
    }
    for (let i = n + 1; i < enc.length; i++) if (enc[i]) enc[i].hidden = true;
  }
  _dibujar(ahora) {
    const j = this.j, cv = this.cv, c = j.vistaCuarto, cu = cuarto(c), cfg = j.cfgCuarto(c) || {}, w = cu.w, x0 = inicioDe(c);
    // (Fase 97) Se empieza en la capa de abajo; cada monito u objeto vivo abre la siguiente.
    let ctx = this.ctx = this.ctx0;
    const G = this._conMotor();
    this._est = G ? [] : null; this._domsN = [];
    this._nCapa = 0; this._usados = new Set(); this._capasOk = nivel(j.gfx) >= 1 && !!this.pila;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    const { Rd, libre } = this._escala(w), dpr = this.dpr, k = this._kJuego(w) * this.zoom * dpr;
    const th = this.th, a = rad(th), co = Math.cos(a), si = Math.sin(a), cx = w / 2, cz = DZ / 2, TQ = Math.round(th / PASO) * PASO;
    // (Fase 83) La cámara: el punto del piso que se mira (tu monito) queda en medio de la pantalla.
    const fA = this.foco[0] - cx, fB = this.foco[1] - cz, fX = fA * co - fB * si, fY = -46 - (fA * si + fB * co) * E;
    const ox = (this.vw / 2) * dpr - fX * k, oy = (this.arriba + libre * 0.56) * dpr - fY * k;
    this._cam = { k, ox, oy, co, si, cx, cz, w, x0 };
    this._hits = [];
    ctx.imageSmoothingEnabled = k < 0.95;
    const P = (x, z, h = 0) => { const A = x - cx, Bz = z - cz; return [A * co - Bz * si, -h - (A * si + Bz * co) * E, A * si + Bz * co]; };
    const base = () => ctx.setTransform(k, 0, 0, k, ox, oy);
    const plano = (h = 0) => { base(); const p = P(0, 0, h); ctx.transform(co, -si * E, -si, -co * E, p[0], p[1]); };
    /** Una cara de pie sobre la línea A→B: (u a lo largo, v hacia abajo desde la altura h). */
    const cara = (A, Bp, h) => {
      const L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) || 1e-6, ux = (Bp[0] - A[0]) / L, uz = (Bp[1] - A[1]) / L, p = P(A[0], A[1], h);
      base(); ctx.transform(ux * co - uz * si, -(ux * si + uz * co) * E, 0, 1, p[0], p[1]);
      return L;
    };
    const poli = (pts, h, fill) => { plano(h); ctx.beginPath(); pts.forEach(([x, z], i) => (i ? ctx.lineTo(x, z) : ctx.moveTo(x, z))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    const ve = (nx, nz) => nx * si + nz * co < -1e-6;                 // ¿esa cara te ve?
    const luzDe = (nx, nz) => nx * co - nz * si;                       // <0: mira a la izquierda (le da la luz)
    const noche = j.esNoche?.(), tarde = !noche && j.mundo?.classList.contains("tarde");
    this.n.classList.toggle("noche", !!noche);
    this._faltan = 0; this._caminan = false;

    // ── (Fase 86) El pedazo de tierra: sus costados son un corte con fósiles; lo hondo se pierde en lo negro ──
    {
      const xa = -TT, xb = w + TT, za = -TT, zb = DZ + TT, h1 = -BASE;
      for (const [A, Bp, nx, nz, eje] of [[[xa, za], [xb, za], 0, -1, "f"], [[xb, zb], [xa, zb], 0, 1, "a"], [[xa, zb], [xa, za], -1, 0, "i"], [[xb, za], [xb, zb], 1, 0, "d"]]) {
        if (!ve(nx, nz)) continue;
        const L = cara(A, Bp, h1), tt = texTierra3d(c + ":" + eje, L);
        ctx.fillStyle = this._pat("t3" + c + eje + tt.tw, tt.cv, 4); ctx.fillRect(0, 0, L, TIERRA);
        if (luzDe(nx, nz) >= 0) { ctx.fillStyle = "rgba(24,12,34,.24)"; ctx.fillRect(0, 0, L, TIERRA); }
        const g = ctx.createLinearGradient(0, 0, 0, TIERRA);
        g.addColorStop(0, "rgba(5,4,11,0)"); g.addColorStop(0.5, "rgba(5,4,11,0)"); g.addColorStop(0.8, "rgba(5,4,11,.62)"); g.addColorStop(1, "rgba(5,4,11,1)");
        ctx.fillStyle = g; ctx.fillRect(-1, 0, L + 2, TIERRA + 2);
        ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(0, 0, L, 2);
      }
      const ps = texPasto3d();
      poli([[xa, za], [xb, za], [xb, zb], [xa, zb]], h1, this._pat("pasto3d", ps.cv, 4));
    }

    // ── La sombra de la casita y su base ──
    plano(-BASE + 0.5);
    { const g = ctx.createRadialGradient(cx, cz, Rd * 0.2, cx, cz, Rd * 1.18); g.addColorStop(0, "rgba(100,44,84,.26)"); g.addColorStop(1, "rgba(100,44,84,0)"); ctx.fillStyle = g; ctx.fillRect(cx - Rd * 1.2, cz - Rd * 1.2, Rd * 2.4, Rd * 2.4); }
    const caja = (xa, xb, za, zb, h0, h1, col, colO, tapa) => {
      for (const [A, Bp, nx, nz] of [[[xa, za], [xb, za], 0, -1], [[xb, zb], [xa, zb], 0, 1], [[xa, zb], [xa, za], -1, 0], [[xb, za], [xb, zb], 1, 0]]) {
        if (!ve(nx, nz)) continue;
        const L = cara(A, Bp, h1);
        ctx.fillStyle = luzDe(nx, nz) < 0 ? col : colO; ctx.fillRect(0, 0, L, h1 - h0);
      }
      if (tapa) poli([[xa, za], [xb, za], [xb, zb], [xa, zb]], h1, tapa);
    };
    caja(-T, w + T, -T, DZ + T, -BASE, 0, COL.base, COL.baseO, null);
    // (Una rayita clara en la orilla de arriba de la base.)
    for (const [A, Bp, nx, nz] of [[[-T, -T], [w + T, -T], 0, -1], [[w + T, DZ + T], [-T, DZ + T], 0, 1], [[-T, DZ + T], [-T, -T], -1, 0], [[w + T, -T], [w + T, DZ + T], 1, 0]]) {
      if (!ve(nx, nz)) continue;
      const L = cara(A, Bp, 0); ctx.fillStyle = "rgba(255,248,244,.75)"; ctx.fillRect(0, 0, L, 3);
    }

    // ── El piso ──
    const tipoP = cfg.piso || cu.piso, tp = texPisoR(tipoP);
    plano(0);
    ctx.fillStyle = this._pat("f" + tipoP, tp.cv, SP); ctx.fillRect(0, 0, w, DZ);
    if (!G) { const g = ctx.createRadialGradient(cx, cz * 0.9, 20, cx, cz, Math.max(w, DZ) * 0.75); g.addColorStop(0, "rgba(255,250,240,.16)"); g.addColorStop(1, "rgba(80,30,60,.10)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, DZ); }

    // ── Las paredes: las de atrás altas con su tapiz; las de tu lado bajitas (el corte de la casita) ──
    const pared = cfg.pared || cu.pared, patron = cfg.patron || cu.patron;
    const MUROS = [
      { k: "atras", A: [0, DZ], B: [w, DZ], n: [0, -1], o: [0, 1] },
      { k: "frente", A: [w, 0], B: [0, 0], n: [0, 1], o: [0, -1] },
      { k: "izq", A: [0, 0], B: [0, DZ], n: [1, 0], o: [-1, 0] },
      { k: "der", A: [w, DZ], B: [w, 0], n: [-1, 0], o: [1, 0] },
    ];
    const porK = {};
    let nzF = -Infinity;
    for (const M of MUROS) {
      M.nz = M.n[0] * si + M.n[1] * co; M.lejos = M.nz < -1e-6;
      // (Fase 117) La pared que tienes enfrente (la que más te ve): para el panel de paredes y para colgar cosas.
      if (M === MUROS[0] || M.nz < this._frenteNz) { this._frenteNz = M.nz; this._frente = M.k; }
      // (Fase 119) Y la de tu lado cuya cara de afuera más te ve (para colgar por fuera).
      if (M.nz > nzF) { nzF = M.nz; this._frenteF = M.k; }
      // (Viendo por fuera, las de tu lado se quedan enteras: sin el corte de la casita de muñecas.)
      M.h = M.lejos || this.fuera ? HW : CORTE + (HW - CORTE) * (1 - escalon(lim(M.nz / 0.32, 0, 1)));
      M.L = Math.hypot(M.B[0] - M.A[0], M.B[1] - M.A[1]); M.puertas = []; porK[M.k] = M;
    }
    // Las puertas de cada pared (dónde quedan a lo largo de la pared, desde su punta A).
    const zp = hondo(hondoPuerta()), colorP = j.puertasN?.colorDe?.(c) || "#f2b1c6";
    for (const p of j.puertasN?.de(c) || []) {
      const ab = (j.puertasN.ap?.get(p.id) || 0) > 0.5;
      if (p.pared === "atras") porK.atras.puertas.push({ u: lim(p.x, DW / 2 + 6, w - DW / 2 - 6), ab, id: p.id });
      else if (p.pared === "izq") porK.izq.puertas.push({ u: zp, ab, id: p.id });
      else if (p.pared === "der") porK.der.puertas.push({ u: DZ - zp, ab, id: p.id });
    }
    const ESQ = [
      { x: [-T, 0], z: [DZ, DZ + T], a: "atras", b: "izq" }, { x: [w, w + T], z: [DZ, DZ + T], a: "atras", b: "der" },
      { x: [-T, 0], z: [-T, 0], a: "frente", b: "izq" }, { x: [w, w + T], z: [-T, 0], a: "frente", b: "der" },
    ];
    for (const q of ESQ) { const A = porK[q.a], Bm = porK[q.b], d = Bm.h > A.h + 0.5 ? Bm : A; q.h = d.h; q.lejos = d.lejos; }
    { const fk = this._frente + "|" + this._frenteF; if (this._frenteAnt !== fk) { this._frenteAnt = fk; this._selAquiVer(); } }
    const exterior = (M) => [[M.B[0] + M.o[0] * T, M.B[1] + M.o[1] * T], [M.A[0] + M.o[0] * T, M.A[1] + M.o[1] * T]];
    const tapaMuro = (M, h, u0 = 0, u1 = M.L) => {
      const ux = (M.B[0] - M.A[0]) / M.L, uz = (M.B[1] - M.A[1]) / M.L, p = (u, t) => [M.A[0] + ux * u + M.o[0] * t, M.A[1] + uz * u + M.o[1] * t];
      poli([p(u0, 0), p(u1, 0), p(u1, T), p(u0, T)], h, COL.tapa);
      plano(h); ctx.beginPath(); ctx.moveTo(...p(u0, 0)); ctx.lineTo(...p(u1, 0)); ctx.strokeStyle = COL.filo; ctx.lineWidth = 2.2; ctx.stroke();
    };
    const tpu = texPuerta(colorP);
    // (Fase 117) Cada pared con su estilo (color, tapiz, lambrín y moldura) y, por fuera, su acabado.
    for (const M of MUROS) { M.est = paredDe(cfg.pared ? cfg : { ...cfg, pared, patron }, M.k); M.tp = texParedR(M.est.pared, M.est.patron); M.tl = M.est.lambrin === "ninguno" ? null : texLambrin(M.est.pared, M.est.lambrin); }
    const fuera = paredDe(cfg, "fuera"), tfu = texFachadaR(fuera.pared, fuera.patron);
    const pilares = (lejos) => { for (const q of ESQ) if (q.lejos === lejos) caja(q.x[0], q.x[1], q.z[0], q.z[1], 0, q.h, COL.muro, COL.muroO, COL.tapa); };
    // Las de atrás (de su lado de adentro, con su tapiz).
    pilares(true);
    for (const M of MUROS) {
      if (!M.lejos) continue;
      const L = cara(M.A, M.B, HW), E2 = M.est;
      if (M.tl) {
        ctx.fillStyle = this._pat("p" + E2.pared + E2.patron, M.tp.cv, 4); ctx.fillRect(0, 0, L, HW - LAMB);
        ctx.fillStyle = this._pat("l" + E2.pared + E2.lambrin, M.tl.cv, LAMB / M.tl.th, 0, HW - LAMB); ctx.fillRect(0, HW - LAMB, L, LAMB);
      } else {
        // (Sin lambrín: el tapiz hasta abajo y su zoclo.)
        ctx.fillStyle = this._pat("p" + E2.pared + E2.patron, M.tp.cv, 4); ctx.fillRect(0, 0, L, HW);
        ctx.fillStyle = "#fffaf6"; ctx.fillRect(0, HW - 22, L, 4); ctx.fillStyle = "#f3e4ea"; ctx.fillRect(0, HW - 18, L, 14); ctx.fillStyle = "#cfb2c0"; ctx.fillRect(0, HW - 4, L, 4);
      }
      // (Fase 83) La moldura de arriba (cornisa): su filo claro, su cuerpo y su sombrita sobre el tapiz (Fase 117: fina,
      // ancha o sin moldura).
      if (E2.moldura !== "no") {
        const g = E2.moldura === "ancha" ? 1.6 : 1;
        ctx.fillStyle = "#fffaf6"; ctx.fillRect(0, 0, L, 9 * g); ctx.fillStyle = "#f1e1e6"; ctx.fillRect(0, 9 * g, L, 5 * g);
        if (g > 1) { ctx.fillStyle = "#fffaf6"; ctx.fillRect(0, 14 * g - 3, L, 2); }
        ctx.fillStyle = "rgba(110,50,90,.16)"; ctx.fillRect(0, 14 * g, L, 3);
      } else { ctx.fillStyle = "rgba(110,50,90,.14)"; ctx.fillRect(0, 0, L, 3); }
      // Su luz: la que mira a la izquierda, más clarita; arriba un poquito más clara; y las esquinas en su sombrita.
      const lz = luzDe(M.n[0], M.n[1]);
      if (!G) {   // (con el motor PBR, la luz y las sombras de las esquinas salen solas)
      ctx.fillStyle = lz < 0 ? `rgba(255,252,246,${(-lz * 0.1).toFixed(3)})` : `rgba(70,30,60,${(lz * 0.12).toFixed(3)})`; ctx.fillRect(0, 0, L, HW);
      { const g = ctx.createLinearGradient(0, 0, 0, HW); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(70,30,60,.06)"); ctx.fillStyle = g; ctx.fillRect(0, 0, L, HW); }
      for (const [u, s] of [[0, 1], [L, -1]]) { const g = ctx.createLinearGradient(u, 0, u + s * 34, 0); g.addColorStop(0, "rgba(70,30,60,.2)"); g.addColorStop(1, "rgba(70,30,60,0)"); ctx.fillStyle = g; ctx.fillRect(Math.min(u, u + s * 34), 0, 34, HW); }
      }
      // Las puertas.
      const Dm = M.nz < -0.5 ? P(M.A[0], M.A[1], 0)[2] : 0;
      for (const p of M.puertas) {
        const x = p.u - DW / 2, y = HW - DH, hx = x + (DW * 2) / 21, hy = y + (DH * 3) / 42, hw = (DW * 17) / 21, hh = (DH * 39) / 42;
        if (p.ab) { ctx.fillStyle = COL.hueco; ctx.fillRect(hx, hy, hw, hh); ctx.drawImage(tpu.hojaCv, hx, hy, hw * 0.3, hh); }
        else ctx.drawImage(tpu.hojaCv, hx, hy, hw, hh);
        ctx.drawImage(tpu.marcoCv, x, y, DW, DH);
        this._hit("puerta", p.id, x, y, DW, DH);
        if (G) { if (!p.ab) this._luzDe(ctx, mapasDeImagen(tpu.hojaCv, MATE.MADERA_PINTADA), hx, hy, hw, hh, Dm + 1, { grueso: 6 }); this._luzDe(ctx, mapasDeImagen(tpu.marcoCv, MATE.MADERA_PINTADA), x, y, DW, DH, Dm - 5, { grueso: 8 }); }
      }
      // Lo colgado en esa pared (Fase 118: en todas, no sólo en la de atrás). Su cara queda guardada para llevar con el
      // dedo lo colgado sobre ella.
      try { (this._caras ||= {})[M.k] = { inv: ctx.getTransform().inverse(), L: M.L, t: ahora }; } catch (er) { /* nada */ }
      this._enMuro(ctx, c, ahora, M);
      // Y la sombrita del piso junto a la pared.
      plano(0);
      if (!G) { const ux = (M.B[0] - M.A[0]) / M.L, uz = (M.B[1] - M.A[1]) / M.L, n = M.n, g = ctx.createLinearGradient(M.A[0], M.A[1], M.A[0] + n[0] * 44, M.A[1] + n[1] * 44); g.addColorStop(0, "rgba(70,30,60,.2)"); g.addColorStop(1, "rgba(70,30,60,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(M.A[0], M.A[1]); ctx.lineTo(M.B[0], M.B[1]); ctx.lineTo(M.B[0] + n[0] * 44, M.B[1] + n[1] * 44); ctx.lineTo(M.A[0] + n[0] * 44, M.A[1] + n[1] * 44); ctx.closePath(); ctx.fill(); void ux; void uz; }
    }
    for (const M of MUROS) if (M.lejos) tapaMuro(M, HW);

    // ── (Fase 83) De día, el sol entra por las ventanas y cae en el piso (si la cortina está abierta). (Fase 118) Por las
    // ventanas de cualquier pared (la que queda al fondo): el rayo sale de la pared hacia adentro, ladeado igual. ──
    if (!noche && !G) {
      for (const r of j.objs.values()) {
        if (r.o.c !== c || (r.d.k !== "ventana" && r.o.t !== "ventana" && !r.d.codigo?.ventana) || r.o.e?.cerrada || r.o.e?.tirado || r.o.e?.fu || r.n?.hidden) continue;
        const M = porK[muroDeObj(r.o)];
        if (!M?.lejos) continue;
        const ux = (M.B[0] - M.A[0]) / M.L, uz = (M.B[1] - M.A[1]) / M.L, n = M.n, um = this._enPared(r, M).u, ww = r.d.w * 0.72, largo = tarde ? 460 : 400, dx = tarde ? 150 : 90;
        const pt = (u, t, s2) => [M.A[0] + ux * u + n[0] * t + ux * s2, M.A[1] + uz * u + n[1] * t + uz * s2];
        const a0 = pt(um - ww / 2, 2, 0), a1 = pt(um + ww / 2, 2, 0), b1 = pt(um + ww / 2, largo, dx), b0 = pt(um - ww / 2, largo, dx);
        plano(0.3);
        const g = ctx.createLinearGradient(...pt(um, 0, 0), ...pt(um, largo, dx));
        g.addColorStop(0, tarde ? "rgba(255,206,160,.5)" : "rgba(255,248,214,.55)"); g.addColorStop(0.55, tarde ? "rgba(255,206,160,.3)" : "rgba(255,248,214,.32)"); g.addColorStop(1, "rgba(255,248,214,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(...a0); ctx.lineTo(...a1); ctx.lineTo(...b1); ctx.lineTo(...b0); ctx.closePath(); ctx.fill();
        // (Con la cruz de la ventana: una franjita de sombra a la mitad.)
        ctx.fillStyle = "rgba(120,70,60,.06)"; ctx.beginPath(); ctx.moveTo(...pt(um - 2, 2, 0)); ctx.lineTo(...pt(um + 2, 2, 0)); ctx.lineTo(...pt(um + 2, largo, dx)); ctx.lineTo(...pt(um - 2, largo, dx)); ctx.closePath(); ctx.fill();
      }
    }

    // ── Las alfombras (en el piso, debajo de todo lo demás) ──
    for (const r of j.objs.values()) if (r.o.c === c && r.d.capa === "alfombra" && !r.n?.hidden) this._alfombra(ctx, r, plano);
    // (Fase 96) Lo elegido para acomodar: su aro en el piso.
    if (this.edita) this._aro(ctx, plano, ahora);

    // ── (Fase 83) A dónde va tu monito: un circulito que late en el piso ──
    if (this._marca) {
      const t = (ahora - this._marca.t) / 1100;
      if (t >= 1 || !this.j.yo?._paso) this._marca = t >= 1 ? null : this._marca;
      if (this._marca && t < 1) {
        plano(0.6);
        const r0 = 14 + 10 * Math.sin(Math.min(1, t * 2) * Math.PI);
        ctx.beginPath(); ctx.ellipse(this._marca.x, this._marca.z, r0, r0, 0, 0, Math.PI * 2);
        ctx.lineWidth = 5; ctx.strokeStyle = `rgba(229,103,154,${(0.85 * (1 - t)).toFixed(3)})`; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(this._marca.x, this._marca.z, 5, 5, 0, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${(0.9 * (1 - t)).toFixed(3)})`; ctx.fill();
        this._caminan = true;
      }
    }

    // ── Lo de adentro, de lo más lejano a lo más cercano ──
    const cosas = this._cosas(c, x0, P, TQ, ahora);
    cosas.sort((p, q) => q.z - p.z);
    for (const it of cosas) {
      try {
        if (it.dom) { it.antes?.(ctx, base); ctx = this._ponerDom(it, TQ, ahora); }
        else it.pintar(ctx, base);
      } catch (e) { /* nada */ }
    }

    // ── Las paredes de tu lado (bajitas, con el hueco de sus puertas) ──
    pilares(false);
    for (const M of MUROS) {
      if (M.lejos) continue;
      const [Ao, Bo] = exterior(M), L = M.L, h = M.h;
      // Los huecos de las puertas (contados desde la punta B, porque por fuera se ve al revés).
      const huecos = M.puertas.map((p) => [L - p.u - DW / 2, L - p.u + DW / 2]).sort((x, y) => x[0] - y[0]);
      const tramos = []; let u = 0;
      for (const [g0, g1] of huecos) { if (g0 > u) tramos.push([u, g0]); u = Math.max(u, g1); }
      if (u < L) tramos.push([u, L]);
      const lz = luzDe(M.o[0], M.o[1]), col = lz < 0 ? COL.muro : COL.muroO;
      cara(Ao, Bo, h);
      // (Fase 117) Por fuera, su acabado (ladrillo, tablas, piedra, estuco o liso) del color que escogiste, con su luz.
      ctx.fillStyle = this._pat("x" + fuera.pared + fuera.patron, tfu.cv, 4, 0, h % (tfu.th * 4));
      for (const [u0, u1] of tramos) ctx.fillRect(u0, 0, u1 - u0, h);
      if (h > DH) for (const [g0, g1] of huecos) ctx.fillRect(g0, 0, g1 - g0, h - DH);
      ctx.fillStyle = lz < 0 ? "rgba(255,250,246,.08)" : "rgba(70,30,60,.12)"; void col;
      for (const [u0, u1] of tramos) ctx.fillRect(u0, 0, u1 - u0, h);
      { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(80,30,60,.1)"); ctx.fillStyle = g; for (const [u0, u1] of tramos) ctx.fillRect(u0, 0, u1 - u0, h); }
      // (Fase 119) Lo colgado por fuera (farolitos, macetitas, la corona…). Viendo por fuera, la pared tapa lo de adentro
      // (al tocarla no se elige lo que está detrás) y su cara queda guardada para llevar con el dedo lo de afuera.
      if (this.fuera && M.nz > 0.02) this._hit("muro", M.k, 0, 0, L, h);
      try { (this._carasF ||= {})[M.k] = { inv: ctx.getTransform().inverse(), L, h, t: ahora }; } catch (er) { /* nada */ }
      this._enMuro(ctx, c, ahora, M, h);
      // Los lados del hueco, el umbral y la tapa.
      for (const [g0, g1] of huecos) {
        const ux = (M.B[0] - M.A[0]) / L, uz = (M.B[1] - M.A[1]) / L, ui = (t) => L - t;   // de «desde B» a «desde A»
        const pA = (t, s) => [M.A[0] + ux * ui(t) + M.o[0] * s, M.A[1] + uz * ui(t) + M.o[1] * s];
        poli([pA(g0, 0), pA(g1, 0), pA(g1, T), pA(g0, T)], 0.5, COL.umbral);
        const hh = Math.min(h, DH);
        for (const [t, sgn] of [[g0, 1], [g1, -1]]) {
          const nx = -ux * sgn, nz = -uz * sgn;   // (el lado del hueco mira hacia adentro del hueco)
          if (!ve(nx, nz)) continue;
          const Lj = cara(pA(t, 0), pA(t, T), hh); ctx.fillStyle = COL.muroO; ctx.fillRect(0, 0, Lj, hh);
        }
      }
      for (const [u0, u1] of tramos) tapaMuro(M, h, L - u1, L - u0);
      if (h > DH) for (const [g0, g1] of huecos) tapaMuro(M, h, L - g1, L - g0);
    }

    // ── La noche (o la tarde): oscurito, y las lámparas prendidas alumbran ──
    const apagado = cfg.luz === false;
    const ll = { lluvia: 0.5, tormenta: 0.8, extra: 1 }[j.climaActual?.()] || 0;
    let oscuro = noche ? (apagado ? 0.72 : 0.5) : tarde ? 0.2 : apagado ? 0.36 : 0;
    oscuro = Math.min(0.8, oscuro + ll * 0.1);
    if (G) this._alumbrar(G, { c, P, k, ox, oy, co, si, cx, cz, w, porK, SUELO: { tipo: tipoP, cv: tp.cv }, noche, tarde, apagado, ll, fuera, tfu });
    else if (oscuro > 0.01) this._noche(ctx, oscuro, noche ? "18,12,46" : tarde ? "120,58,46" : "40,26,60", this._luces(c, P), k, ox, oy);
    this._limpiarCapas(); this._ponGlobos();
  }

  /** Lo colgado en una pared (cuadros, repisas, ventanas…), del tamaño de verdad. Ya está puesta su cara.
   *  (Fase 118) En la de atrás va donde siempre (su x); en las otras, en su lugar a lo largo de la pared (e.u). */
  _enMuro(ctx, c, ahora, M, fuera = 0) {
    const j = this.j;
    // (Fase 119) Por fuera (fuera = lo alto de la pared, que puede estar cortada): se ve de afuera, así que lo que en la
    // pared va en u (desde su punta A) en su cara de afuera va en L − u; y lo que no cabe en lo alto se corta.
    if (fuera) { ctx.save(); ctx.beginPath(); ctx.rect(-2, 0, M.L + 4, fuera); ctx.clip(); }
    for (const r of j.objs.values()) {
      const o = r.o, d = r.d, e = o.e || {};
      if (o.c !== c || d.capa !== "pared" || e.tirado || d.techo || r.n?.hidden || muroDeObj(o) !== M.k || !!e.fu !== !!fuera) continue;
      const C = colorDe(d, e), v = vistaFrenteYa(d, e, C);
      // (Fase 90) Lo tuyo (imagen o código) ya es su foto entera: sin orilla y sin dibujar encima otra vez.
      let img = v ? (v.cv || imagen(v.url, () => (this.sucio = true))) : null, iw = v?.w, ih = v?.h, pad = d.propio ? 0 : 4;
      if (!img) { img = imagen(svgUrl(d.arte(e, C), d.w, d.h), () => (this.sucio = true)); iw = d.w; ih = d.h; pad = 0; if (!img) continue; }
      const q = this._enPared(r, M), vb = (fuera || HW) - q.hb, u = fuera ? M.L - q.u : q.u, entero = !fuera || vb - d.h >= -1;
      ctx.save();
      ctx.translate(u, vb - d.h);
      if (+e.chueco) ctx.rotate(rad(+e.chueco));
      ctx.save();
      this._empuje(ctx, r, 0);
      if (o.f) ctx.scale(-1, 1);
      ctx.drawImage(img, -iw / 2, d.h - ih + pad, iw, ih);
      if (/espejo|tocador/.test(d.k) && !fuera && M.nz < -0.5 && v && !d.propio) {
        // (Fase 126) Quién está enfrente: a lo largo de la pared, y tan atrás del vidrio como está de él.
        const inv = this._caras?.[M.k]?.inv, C0 = this._cam;
        if (inv) this._refleja(ctx, r, v, img, -iw / 2, d.h - ih + pad, iw, ih, ahora, (p) => { const s = inv.transformPoint(new DOMPoint(C0.k * p[0] + C0.ox, C0.k * p[1] + C0.oy)); return [s.x - u, 2 * HW - s.y - (vb - d.h), HW * 2 - s.y < HW]; });
      }
      if (entero) this._hit("obj", r, -iw / 2, d.h - ih + pad, iw, ih, img);
      const _det = () => this.j.detalles?.dibuja3d(ctx, r, -iw / 2, d.h - ih + pad, iw, ih);   // (Fase 127)
      if (this._est) {
        const vent = d.k === "ventana" || o.t === "ventana" || d.codigo?.ventana, m = d.propio ? this._mapasCod(r, "m", img, iw, ih, vent) : vent && !v?.pbr && this._est ? mapasDeVentana(img, C, iw, ih) : this._mapas(v, img, d, iw, ih), pz = this._profMuro(M, !!fuera);
        this._luzDe(ctx, m, -iw / 2, d.h - ih + pad, iw, ih, pz, { grueso: 12, on: this._prendida(r), brilla: vent && !fuera && !e.cerrada ? 0.62 : 0, fuera: !!fuera, espejo: /espejo|tocador/.test(d.k) });
      }
      // (Y sus partes vivas encima —las hojas de la maceta, el neón, el cielo de la ventana—, como en la cajita.)
      if (pad) this._vivoPlano(ctx, r, -d.w / 2, 0);
      _det();
      ctx.restore();
      // (Lo que va encima en la página: las fotos o iniciales de los dos en «Nuestras fotos».)
      if (d.dom && !d.codigo) this._fotos(ctx, r, -d.w / 2, 0);
      // (Fase 118) Lo elegido para acomodar: su marquito que late (rojo si ahí no se puede).
      if (this.edita && this.selId === o.id) {
        const t = (ahora % 1100) / 1100;
        ctx.save(); ctx.lineWidth = 4; ctx.setLineDash([12, 9]); ctx.lineDashOffset = -t * 42;
        ctx.strokeStyle = q.noCabe ? "rgba(225,50,75,.95)" : `rgba(229,103,154,${(0.75 + 0.25 * Math.sin(t * Math.PI * 2)).toFixed(3)})`;
        ctx.strokeRect(-d.w / 2 - 8, -8, d.w + 16, d.h + 16); ctx.restore();
        this._caminan = true;
      }
      ctx.restore();
    }
    if (fuera) ctx.restore();
  }
  /** (Fase 125) Lo hondo (visto desde la cámara) de lo colgado en una pared. */
  _profMuro(M, fuera) { const C = this._cam, A = M.A[0] - C.cx, B = M.A[1] - C.cz, D = A * C.si + B * C.co; return Math.abs(M.nz) < 0.5 ? D : D + (M.nz < 0 ? -4 : fuera ? -T - 4 : 4); }
  /** (Fase 118) Dónde va en su pared: u (a lo largo, desde la punta A de la pared) y hb (lo alto de su orilla de abajo).
   *  Llevándolo con el dedo, donde va. */
  _enPared(r, M) {
    const mv = this.mueve;
    if (mv?.pared && mv.id === r.o.id) return { u: mv.u, hb: mv.hb, noCabe: mv.noCabe };
    const o = r.o, L = M?.L ?? this._caras?.[muroDeObj(o)]?.L ?? cuarto(o.c).w, d = r.d;
    // (Lo de afuera va siempre en su lugar a lo largo de la pared, también en la de atrás.)
    const u = muroDeObj(o) === "atras" && !o.e?.fu ? o.x : lim(+(o.e?.u ?? 0.5) * L, d.w / 2 + 4, Math.max(d.w / 2 + 4, L - d.w / 2 - 4));
    return { u, hb: (PISO - o.y) / FONDO_3D, noCabe: false };
  }
  /** Una alfombra: su dibujo acostado en el piso (lo que en la cajita se veía de lado, aquí mide lo hondo de verdad). */
  _alfombra(ctx, r, plano) {
    const q = this._posDe(r), o = q.lleva ? { ...r.o, x: q.x, y: q.y } : r.o, d = r.d, e = o.e || {}, C = colorDe(d, e), v = vistaFrenteYa(d, e, C);
    let img = v ? (v.cv || imagen(v.url, () => (this.sucio = true))) : null, iw = v?.w || d.w, ih = v?.h || d.h, pad = v ? 4 : 0;
    if (!img) { img = imagen(svgUrl(d.arte(e, C), d.w, d.h), () => (this.sucio = true)); iw = d.w; ih = d.h; pad = 0; }
    if (!img) return;
    const prof = (d.h * 1) / E, zf = hondo(o.y), zt = zf + prof, sc = prof / d.h;
    plano(0.2);
    ctx.translate(o.x, zt);
    ctx.scale(o.f ? -1 : 1, -sc);
    ctx.drawImage(img, -iw / 2, -pad, iw, ih);
    this._luzDe(ctx, this._mapas(v, img, d, iw, ih), -iw / 2, -pad, iw, ih, 0, { piso: true });
    this.j.detalles?.dibuja3d(ctx, r, -iw / 2, -pad, iw, ih);
  }

  /** La lista de lo que hay adentro (muebles, cositas, lo que cuelga del techo y los monitos), cada uno con lo hondo
   *  con que se ordena y cómo se pinta. */
  _cosas(c, x0, P, TQ, ahora) {
    const j = this.j, lista = [], vol = [];
    const sentados = new Map();
    for (const m of [j.yo, j.suyo]) if (m?._3d?.r && m._3dUlt && !m.n?.hidden) { const id = m._3d.r.o.id; if (!sentados.has(id)) sentados.set(id, []); sentados.get(id).push(m); }
    for (const r of j.objs.values()) {
      // (Fase 96) Lo que llevas con el dedo se pinta donde va (un poquito levantado).
      // (Fase 128: el gatito se pinta donde de verdad anda; antes, a lo ancho se quedaba en su lugar y sólo se movía hacia el fondo.)
      const q = this._posDe(r), d = r.d; let o = q.lleva || r._gatoPos ? { ...r.o, x: q.x, y: q.y } : r.o; const e = o.e || {};
      if (o.c !== c || r.n?.hidden || d.capa === "alfombra") continue;
      if (d.capa === "pared" && !e.tirado) {
        if (!d.techo) continue;
        // Lo que cuelga del techo: a media altura del cuarto, de frente (la cuerdita llega hasta arriba).
        const p = P(o.x, DZ * 0.5, HW);
        lista.push({ z: p[2], pintar: (ctx, base) => this._cartel(ctx, base, r, p, true) });
        continue;
      }
      // ¿Está encima de un mueble? Entonces va a la altura de su tapa y un poquito más adelante que el mueble.
      let h = 0, zc, zOrden = null;
      const a = !q.lleva && puedeSubirse(d) ? j._encima(r.gx, o.y, o.id) : null;
      if (a) {
        // (Fase 127) Si llevas el mueble con el dedo, lo de encima va con él.
        const s = a.r, S = this._posDe(s), dy = S.y - s.o.y;
        h = Math.max(0, s.o.y - a.y) + (S.lleva ? 10 : 0);
        zc = hondo(S.y) + lim((a.y - o.y) / E, 0, Math.max(0, hondura(s.d) - 8)) + 6;
        zOrden = P(S.x, hondo(S.y) + hondura(s.d) / 2)[2] - 0.5 - (a.y - o.y) * 0.001;
        if (S.lleva) o = { ...o, x: o.x + S.x - s.o.x, y: o.y + dy };
      } else zc = hondo(r._gatoPos ? r._gatoPos[1] : o.y) + hondura(d) / 2;
      // (Fase 128) El gatito, arriba de la cama con ustedes.
      const enC = d.mascota && !q.lleva ? j.gatitos?.sube3d(r) : null;
      if (enC) { const s = enC.r; h = Math.max(0, enC.alto - (s ? 20 * E : 0)); if (s) { const cz = hondo(s.o.y) + hondura(s.d) / 2; zc = hondo(s.o.y) + 20; zOrden = P(o.x, cz)[2] - hondura(s.d) / 2 - 0.5; } }
      if (q.vuela) h = q.h || 0; else if (q.lleva) h += 10;
      const p = P(o.x, zc, h), z = zOrden ?? p[2], monos = sentados.get(o.id) || [];
      if (!a && this._conVolumen(r)) {
        const g0 = j._giro(d, o), f = !!o.f, gq = norm(f ? g0 - TQ : g0 + TQ);
        vol.push({ r, g0, f });
        lista.push({ z, pintar: (ctx, base) => {
          const [v, gv] = this._vistaEn(r, gq, g0, f);
          if (gv !== gq || !v) this._faltan++;
          if (!v) { this._cartel(ctx, base, r, p, false, monos); return; }
          const img = v.cv || imagen(v.url, () => (this.sucio = true));
          if (!img) { this._faltan++; this._cartel(ctx, base, r, p, false, monos); return; }
          base(); ctx.translate(p[0], p[1]); if (f) ctx.scale(-1, 1);
          this._empuje(ctx, r, 0);
          this._vivo(ctx, r, v, false);
          ctx.drawImage(img, -v.ax, -v.ay, v.w, v.h);
          if (gv === 0 && /espejo|tocador/.test(d.k)) this._refleja(ctx, r, v, img, -v.ax, -v.ay, v.w, v.h, ahora, (q) => [q[0] - p[0], p[1] - q[1], q[2] < p[2]]);
          this._hit("obj", r, -v.ax, -v.ay, v.w, v.h, img);
          this._luzDe(ctx, this._mapas(v, img, d, v.w, v.h), -v.ax, -v.ay, v.w, v.h, p[2], { grueso: hondura(d) * 0.9, on: this._prendida(r), espejo: /espejo|tocador/.test(d.k) });
          this._vivo(ctx, r, v, true);
          this.j.detalles?.dibuja3d(ctx, r, -v.ax, -v.ay, v.w, v.h);
          this._zSent = p[2];
          // (Fase 128) La cama con alguien: su cobija de verdad (debajo de ellos, que ya saben qué les tapa).
          const tela = this._tela(ctx, r, v, gv, null);
          for (const m of monos.sort((x, y) => (y._3dUlt?.[1]?.[2] ?? 0) - (x._3dUlt?.[1]?.[2] ?? 0))) this._sentado(ctx, m, v, gv, null, tela);
          if (!tela && monos.length && gv === 0 && v.frente && v.matriz) { const M = v.matriz; this._encima(ctx, r, [M[0], M[1], M[2], M[3], M[4] - v.ax, M[5] - v.ay]); }
        } });
      } else {
        // (Fase 97) Un objeto de código: vivo (su HTML corriendo) entre sus capas, visto desde el lado de la cámara.
        const v3 = this._capasOk && !a && d.codigo?.tipo === "html" && !monos.length ? j.codigo?.marco3d?.(o.id, d, this._gCod(r) ?? 0) : null;
        if (v3) { this._codsDom.add(o.id); lista.push({ z, dom: { tipo: "cod", el: v3.caja, r, p }, antes: (ctx, base) => this._codDom(ctx, base, r, p, v3) }); }
        else lista.push({ z, pintar: (ctx, base) => this._cartel(ctx, base, r, p, false, monos) });
      }
    }
    this._vol = vol;
    // Los monitos (de pie o caminando; los sentados van con su mueble).
    for (const m of [j.yo, j.suyo]) {
      if (!m || m._3d || m.n?.hidden || !m.ropa) continue;
      const pos = this._donde(m, ahora);
      if (enCuarto(pos.gx).c !== c) continue;
      const x = pos.gx - x0, z = hondo(pos.y), p = P(x, z, 0);
      if (pos.mov) this._caminan = true;
      // (Fase 127) Bañándose de pie: va ADENTRO de la regadera (delante de su azulejo, detrás de su cortina y su vidrio).
      const dr = m.accion === "duchando" ? j.objs.get(String(m.mueble || "").split(":")[0]) : null;
      if (dr && this._conVolumen(dr)) {
        const g0 = j._giro(dr.d, dr.o), f = !!dr.o.f, gq = norm(f ? g0 - TQ : g0 + TQ), pr = P(dr.o.x, hondo(dr.o.y) + hondura(dr.d) / 2, 0);
        if (gq === 0) {
          p[2] = pr[2] - 0.5;
          lista.push({ z: pr[2] - 0.6, pintar: (ctx, base) => {
            const [v, gv] = this._vistaEn(dr, gq, g0, f); if (!v?.matriz || gv !== 0) return;
            const M = v.matriz; base(); ctx.translate(pr[0], pr[1]); if (f) ctx.scale(-1, 1); this._encima(ctx, dr, [M[0], M[1], M[2], M[3], M[4] - v.ax, M[5] - v.ay]);
          } });
        }
      }
      // (Fase 97) El monito de siempre (su dibujo con sus animaciones), entre sus capas.
      // (Fase 125) Con el motor PBR: su malla con huesos, en el mismo cuadro en que va su animación, con su luz.
      if (this._est && this.j.animador?.puede3d?.(m)) { lista.push({ z: p[2], pintar: (ctx, base) => this._malla(ctx, base, m, pos, p, TQ) }); continue; }
      if (this._capasOk) { const al = m.alto || 1; lista.push({ z: p[2], dom: { tipo: "mono", m, pos, p }, antes: (ctx, base) => { base(); this._hit("mono", m, p[0] - 20 * al, p[1] - 140 * al, 40 * al, 140 * al); } }); continue; }
      const M = this._modelo(m);
      if (!M) continue;
      lista.push({ z: p[2], pintar: (ctx, base) => this._monito(ctx, base, m, M, pos, p, TQ, ahora) });
    }
    return lista;
  }
  /** (Fase 126) El reflejo de quien está enfrente de un espejo. `donde(p)`: de su lugar en la pantalla a la caja del mueble:
   *  [x, y de sus pies reflejados, ¿está enfrente?]. */
  _refleja(ctx, r, v, img, x, y, w, h, ahora, donde) {
    const E3 = this.j.espejos, C = this._cam; if (!E3 || nivel(this.j.gfx) < 1) return;
    const TQ = Math.round(this.th / PASO) * PASO, gente = [];
    for (const m of [this.j.yo, this.j.suyo]) {
      if (!m || m._3d || m.n?.hidden || !m.ropa) continue;
      const pos = this._donde(m, ahora); if (enCuarto(pos.gx).c !== r.o.c) continue;
      const a = pos.gx - C.x0 - C.cx, b = hondo(pos.y) - C.cz, p = [a * C.co - b * C.si, -(a * C.si + b * C.co) * E, a * C.si + b * C.co], [gx, gy, si] = donde(p);
      if (!si || Math.abs(gx) > w / 2 + 40) continue;
      gente.push({ m, x: gx, y: gy, z: -p[2], psi: this._psi(m, pos, TQ) });
    }
    if (gente.length) { E3.en3d(ctx, r, v, img, x, y, w, h, !!r.o.f, gente); }
  }
  /** (Fase 126) La cosa que se acaba de tocar responde también aquí (se hunde, se mece, da un golpecito): reacciones.js. */
  _empuje(ctx, r, y0) {
    if (r._vuelo && r._bola) return;
    if (r._vuelo) { const V = this.j.fisica?.donde(r), a = V && friccionRedonda(r.d) ? r.d.h * 0.5 : 0; if (V) { ctx.translate(0, y0 - a); ctx.rotate((V.rot * Math.PI) / 180); ctx.translate(0, a - y0); } return; }
    const I = this.j.reacciones?.moviendo && this.j.reacciones.impulso(r.o.id, performance.now()); if (!I) return;
    const pv = y0 - (I[3] === 0.5 ? r.d.h / 2 : 0);   // (Fase 127: lo que se voltea gira por su centro; y brinca y camina)
    ctx.translate(I[5], pv + I[4]); ctx.rotate(I[2]); ctx.scale(I[0], I[1]); ctx.translate(0, -pv);
  }
  /** Lo que se ve de frente desde cualquier lado (lo chiquito, lo redondo, las mascotas, tus fotos…): su dibujo de
   *  siempre, parado en su lugar. */
  _cartel(ctx, base, r, p, colgado, monos = []) {
    const d = r.d, o = r.o, e = o.e || {}, C = colorDe(d, e), bajo = colgado ? 0 : (hondura(d) * E) / 2;
    // (ax, ay): el punto de la imagen que va en su lugar; (bx, by): dónde empieza el dibujo de siempre en la imagen.
    let v = null, ax = 0, ay = 0, bx = 0, by = 0, img = null, girada = false, gCam = null;
    // (Fase 92) Un objeto de juego que gira: el lado que se ve desde la cámara (su giro más el del cuarto).
    if (d.propio) {
      // (Fase 94) Un objeto de código vivo: su foto de ahorita (prendido, apagado, lavando…) del lado que se ve.
      const TQ = Math.round(this.th / PASO) * PASO, g0 = this.j._giro(d, o), vv = this.vivas.get(o.id);
      gCam = norm(o.f ? g0 - TQ : g0 + TQ);
      v = vv && vv.g === this._gCod(r) ? { cv: vv.im, w: d.w, h: d.h } : (d.vistaEn && d.vistaEn(gCam)) || d.vista?.();
      if (v) { ax = v.w / 2; ay = v.h - bajo; by = v.h - d.h; bx = (v.w - d.w) / 2; }
    }
    else if (r.vg && !colgado) { v = r.vg; ax = v.ax; ay = v.ay; girada = true; }
    else {
      // (Fase 125) Las mascotas, con su foto de ahorita y nada más: debajo se asomaba su imagen con contorno, más ancha, y
      // el gatito traía una silueta oscura atrás.
      v = d.mascota ? null : vistaFrenteYa(d, e, C);
      if (v && v.ax != null && v.fx != null) { ax = v.ax; ay = v.ay; bx = v.fx; by = v.fy; }
      else if (v) { ax = v.w / 2; ay = v.h - 4 - bajo; bx = 4; by = 4; }
    }
    if (v) img = v.cv || imagen(v.url, () => (this.sucio = true));
    let w = v?.w, h = v?.h;
    // (Fase 126) El gatito, vivo: su cuadro de ahorita visto desde la cámara. Las demás mascotas, con su foto de ahorita.
    // (En la Fase 125 esto quedó por error en lo de las paredes: el gatito salía siempre sentadito y quieto.)
    const gato = d.mascota ? this.j.gatitos?.cuadro3d(r, Math.round(this.th / PASO) * PASO) : null;
    if (gato) { img = gato; w = h = 64; ax = 32; ay = 58; }
    else if (d.mascota) { const u = this._foto(r); if (u) { img = imagen(u, () => (this.sucio = true)) || r._foto3 || null; if (img) { r._foto3 = img; w = d.w; h = d.h; ax = d.w / 2; ay = d.h - bajo; } } }
    if (!img) { img = imagen(svgUrl(d.arte(e, C), d.w, d.h), () => (this.sucio = true)); w = d.w; h = d.h; ax = d.w / 2; ay = d.h - bajo; bx = 0; by = 0; girada = false; }
    if (!img) return;
    base(); ctx.translate(p[0], p[1]);
    if (colgado) ctx.translate(0, d.h);   // (cuelga: lo de arriba del dibujo queda en el techo)
    if (o.f && !gato) ctx.scale(-1, 1);
    this._empuje(ctx, r, colgado ? -d.h : 0);
    // (Fase 99) Sentado en un objeto de código (el sofá): se ve desde donde está la cámara (de lado, de espaldas) y su
    // lugar gira con el mueble. Visto de lado o por detrás, el mueble va ENFRENTE (el respaldo y el descansabrazos lo
    // tapan); de frente, el monito va encima del asiento.
    this._zSent = p[2];
    const codSent = gCam != null && monos.length ? monos.filter((m) => m._3d) : [];
    const atras = codSent.length && gCam !== 0;
    // (Fase 115) Visto del mismo lado en que se midió (de frente), con su volumen: el cojín y los brazos le tapan lo que
    // queda adentro (la cadera hundida), como en la cajita.
    const volDe = (m) => (m._3d.v?.zb && gCam === m._3d.g ? m._3d.v : m._3d.v?.H ? { H: m._3d.v.H } : null);
    if (atras) for (const m of codSent) this._sentado(ctx, m, volDe(m), gCam, { x: -d.w / 2, y: -ay + (h - d.h) });
    ctx.drawImage((r._vuelo && r._bola?.cv) || img, -ax, -ay, w, h);   // (Fase 127: la pelota, rodando)
    this._hit("obj", r, -ax, -ay, w, h, img);
    if (this._est) this._luzDe(ctx, d.propio ? this._mapasCod(r, gCam, img, w, h) : this._mapas(v, img, d, w, h), -ax, -ay, w, h, p[2] - (v?.pbr && v.zb ? 0 : Math.min(18, bajo / E * 0.6)), { grueso: hondura(d) * 0.8, on: this._prendida(r), espejo: /espejo|tocador/.test(d.k) });
    this._zSent = p[2];
    // Sus partes vivas encima (la flamita, la pantalla, las hojas…): con la vista girada, en su plano; con la de frente,
    // en el dibujo de siempre.
    if (girada) { ctx.save(); ctx.translate(ax - v.ax, ay - v.ay); this._vivo(ctx, r, { ...v, ax: v.ax, ay: v.ay }, true); ctx.restore(); }
    else if (v && !d.propio) this._vivoPlano(ctx, r, bx - ax, by - ay);
    this.j.detalles?.dibuja3d(ctx, r, -ax, -ay, w, h);   // (Fase 127)
    // Si alguien está sentado aquí (una silla chiquita, la hamaca, o mientras se prepara la vista de este ángulo), con
    // la vista de siempre de ese mueble, igualito que en la cajita.
    if (codSent.length) { if (!atras) for (const m of codSent) this._sentado(ctx, m, volDe(m), gCam, { x: -d.w / 2, y: -ay + (h - d.h) }); return; }
    const S0 = monos.find((m) => m._3d)?._3d, plana = !(girada && S0?.v?.H), tela = this._tela(ctx, r, S0?.v || r._cob?.vol, S0?.g ?? 0, plana ? { x: bx - ax, y: by - ay } : null);
    for (const m of monos) {
      const S = m._3d;
      if (!S) continue;
      if (girada && S.v?.H) this._sentado(ctx, m, S.v, S.g, null, tela);
      else this._sentado(ctx, m, S.v, S.g, { x: bx - ax, y: by - ay }, tela);
    }
    if (!tela && !girada && monos.some((m) => m._3d)) this._encima(ctx, r, [1, 0, 0, 1, bx - ax, by - ay]);
  }
  /** (Fase 102) Lo que en la cajita va ENCIMA de quien está adentro (la cobija de la cama, la espuma de la tina), visto
   *  de frente, también aquí (antes en el 3D el monito dormía encima de la cobija). `m`: del dibujo a donde se pinta. */
  _encima(ctx, r, m) {
    const d = r.d, e = r.o.e || {};
    if (!d.frente || !m) return;
    const C = colorDe(d, e), k = "frente|" + d.k + "|" + C + "|" + JSON.stringify(e);
    let url = VIVOS.get(k);
    if (url == null) { url = svgUrl(d.frente(e, C), d.w, d.h); VIVOS.set(k, url); }
    const fi = imagen(url, () => (this.sucio = true));
    if (fi) { ctx.save(); ctx.transform(...m); ctx.drawImage(fi, 0, 0, d.w, d.h); ctx.restore(); }
  }
  /** Las partes vivas de una cosa vista de frente, encima de su dibujo de siempre (que empieza en x, y): una «foto» del
   *  dibujo tal como se ve ahorita en la cajita (la cortina abierta o cerrada, el cielo de la ventana según la hora, las
   *  letras del cuadro, la lámpara prendida…), con lo quieto transparente, igual que en la vista de siempre. */
  _vivoPlano(ctx, r, x, y) {
    const url = this._foto(r);
    if (!url) return;
    // (Fase 126) Mientras carga la foto nueva, se queda la de antes: ya no parpadean las flores, las hojas ni las cortinas.
    const img = imagen(url, () => (this.sucio = true)) || r._vivo3;
    if (img) { r._vivo3 = img; ctx.drawImage(img, x, y, r.d.w, r.d.h); }
  }
  /** Las fotitas (o iniciales) que van encima de un cuadro, donde están en la cajita. */
  _fotos(ctx, r, x0, y0) {
    const d = r.d, k = "fotos|" + r.o.id + "|" + JSON.stringify(r.o.e || {}) + "|" + (r.n?.querySelector(".ca-fotos-dentro")?.innerHTML.length || 0);
    let lista = VIVOS.get(k);
    if (lista == null) {
      lista = [];
      try {
        const A = r.n.querySelector(":scope > .ca-obj-arte")?.getBoundingClientRect(), sx = A ? A.width / d.w : 0, sy = A ? A.height / d.h : 0;
        if (sx > 0 && sy > 0) for (const f of r.n.querySelectorAll(".ca-foto")) {
          const R = f.getBoundingClientRect(), cs = getComputedStyle(f), im = f.querySelector("img");
          if (R.width < 1) continue;
          lista.push({ x: (R.left - A.left) / sx, y: (R.top - A.top) / sy, w: R.width / sx, h: R.height / sy, src: im?.currentSrc || im?.src || "", txt: (f.textContent || "").trim().slice(0, 3), bg: /rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor) ? (/rgba?\([^)]*\)|#[0-9a-f]{3,8}/i.exec(cs.backgroundImage || "")?.[0] || "#ff9cbf") : cs.backgroundColor, col: cs.color, fs: parseFloat(cs.fontSize) / sy, fw: cs.fontWeight, ff: cs.fontFamily, rad: parseFloat(cs.borderTopLeftRadius) / sx || 0 });
        }
      } catch (e) { lista = []; }
      VIVOS.set(k, lista);
    }
    for (const f of lista) {
      const x = x0 + f.x, y = y0 + f.y, rr = Math.min(f.rad, f.w / 2, f.h / 2);
      ctx.save();
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, f.w, f.h, rr) : ctx.rect(x, y, f.w, f.h); ctx.clip();
      ctx.fillStyle = f.bg; ctx.fillRect(x, y, f.w, f.h);
      const im = f.src ? imagen(f.src, () => (this.sucio = true)) : null;
      if (im) ctx.drawImage(im, x, y, f.w, f.h);
      else if (f.txt) { ctx.fillStyle = f.col; ctx.font = `${f.fw} ${f.fs.toFixed(1)}px ${f.ff}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(f.txt, x + f.w / 2, y + f.h / 2 + f.fs * 0.04); }
      ctx.restore();
    }
  }
  _foto(r) {
    const sv = r.n?.querySelector(":scope > .ca-obj-arte > svg");
    if (!sv) return "";
    const j = this.j, k = r.o.id + "|" + JSON.stringify(r.o.e || {}) + "|" + (j.mundo?.className || "") + "|" + r.n.className + "|" + sv.childElementCount + "|" + (r._vpx || 0);
    let url = VIVOS.get(k);
    if (url != null) return url;
    url = "";
    try {
      const copia = sv.cloneNode(true), de = [sv, ...sv.querySelectorAll("*")], a = [copia, ...copia.querySelectorAll("*")];
      let hay = false;
      for (let i = 0; i < de.length; i++) {
        const cs = getComputedStyle(de[i]), n = a[i];
        if (!n || n.nodeName === "style" || n.nodeName === "defs") continue;
        if (cs.display === "none") { n.setAttribute("style", "display:none"); continue; }
        let st = `opacity:${cs.opacity};fill:${cs.fill};fill-opacity:${cs.fillOpacity};stroke:${cs.stroke};stroke-opacity:${cs.strokeOpacity};`;
        if (cs.transform && cs.transform !== "none" && i) st += `transform:${cs.transform};transform-origin:${cs.transformOrigin};transform-box:${cs.transformBox};`;
        n.setAttribute("style", st);
        // (La visibilidad no se copia: mientras se ve el 3D, la cajita de abajo está escondida y todo saldría escondido.)
        if (i && +cs.opacity > 0.02) hay = true;
      }
      copia.removeAttribute("class");
      if (hay) url = svgUrl(new XMLSerializer().serializeToString(copia), r.d.w, r.d.h);
    } catch (e) { url = ""; }
    VIVOS.set(k, url);
    if (VIVOS.size > 300) VIVOS.delete(VIVOS.keys().next().value);
    return url;
  }
  /** (Fase 126) Las partes vivas como están ahorita en la cajita: el canal que está puesto (o la tele apagada), el foco
   *  verde o rosa… Antes en el 3D se veían todos los canales encimados y siempre ganaba la chimenea. */
  _vivoAhora(r, vivo) {
    const sv = r.n?.querySelector(":scope > .ca-obj-arte > svg"); if (!sv || !/class="/.test(vivo)) return vivo;
    const k = "ahora|" + r.o.id + "|" + JSON.stringify(r.o.e || {}) + "|" + (this.j.mundo?.className || "") + "|" + r.n.className + "|" + sv.childElementCount + "|" + (r._vpx || 0) + "|" + vivo.length;
    let ya = VIVOS.get(k); if (ya != null) return ya;
    ya = vivo;
    try {
      const T = document.createElement("template"); T.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg">${vivo}</svg>`;
      const S = T.content.firstElementChild, de = new Map(); let cambio = false;
      for (const n of sv.querySelectorAll("[class]")) { const c = n.getAttribute("class"); if (!de.has(c)) de.set(c, n); }
      for (const n of S.querySelectorAll("[class]")) {
        const o = de.get(n.getAttribute("class")); if (!o || !S.contains(n)) continue;
        const cs = getComputedStyle(o);
        if (cs.display === "none") { n.remove(); cambio = true; continue; }
        if (o.getAnimations?.().length) continue;   // (lo que se está moviendo, como está dibujado)
        if (+cs.opacity < 0.999 && cs.opacity !== (n.getAttribute("opacity") || "1")) { n.style.opacity = cs.opacity; cambio = true; }
        if (n.hasAttribute("fill") && !n.children.length && cs.fill) { n.style.fill = cs.fill; cambio = true; }
      }
      if (cambio) ya = S.firstElementChild ? [...S.childNodes].map((n) => new XMLSerializer().serializeToString(n)).join("") : "";
    } catch (e) { ya = vivo; }
    VIVOS.set(k, ya); if (VIVOS.size > 300) VIVOS.delete(VIVOS.keys().next().value);
    return ya;
  }
  /** Las partes vivas de un mueble girado (la pantalla, la flamita…): quietas aquí, en su lugar. */
  _vivo(ctx, r, v, enfrente) {
    if (!v.vivo || !v.matriz || !!v.frente !== enfrente) return;
    // (Fase 99) Lo de adentro de un gabinete (el hueco oscuro y su repisa) sólo se ve abierto, como en la cajita: antes
    // en el 3D el fregadero y las barras salían con las puertas «abiertas» (todo oscuro).
    const vivo = this._vivoAhora(r, r.o.e?.abierto ? v.vivo : sinAdentro(v.vivo));
    if (!vivo) return;
    const img = imagen(svgUrl(vivo, r.d.w, r.d.h), () => (this.sucio = true)) || (r._vivoAnt?.[0] === v ? r._vivoAnt[1] : null);
    if (!img) return;
    r._vivoAnt = [v, img];
    ctx.save(); ctx.translate(-v.ax, -v.ay); ctx.transform(...v.matriz); ctx.drawImage(img, 0, 0, r.d.w, r.d.h); ctx.restore();
  }
  /** Un monito sentado o acostado adentro de su mueble (con lo hondo del mueble, para que lo de enfrente lo tape).
   *  `arte`: dónde empieza el dibujo de siempre del mueble (cuando se ve de frente y no con su vista de volumen). */
  _tela(ctx, r, v, gv, arte) {
    if (!r._cob || !this.j.cama.es(r) || !v?.H) return null;
    const d = r.d, donde = (im) => (arte ? [arte.x + d.w / 2 + im.x, arte.y + im.y - v.H * 4 + d.h - (hondura(d) * E) / 2] : [im.x, im.y - v.H * 4]);
    return this.j.cama.pinta3d(ctx, r, gv, donde, this._est ? (im, x, y) => this._luzDe(ctx, im.pbr, x, y, im.w, im.h, this._zSent || 0, { grueso: 20 }) : null, v);
  }
  _sentado(ctx, m, v, gv, arte, tela = null) {
    const S = m._3d, U = m._3dUlt;
    if (!S || !U) return;
    const d = S.r.d, cara = m._cara3d || m._habla || (m.accion === "dormido" ? "dormido" : m.accion === "banando" || m.accion === "columpio" ? "feliz" : "normal");
    const im = pintar(S.M, U[0], { clave: S.clave, g: gv, yaw: U[3] ?? S.L.yaw, ancla: U[1], ancla3d: U[2], cel: S.cel, vg: v?.zb ? v : null, cara, sinUrl: true, sop: S.L?.sop, res: (S.Lv || S.L)?.res, sombra: !!S.L?.sop, efimero: !!m._3dAnima || (!!tela && !!m._3dOcupado), gb: !!this._est, tapas: tela ? [U[2] === "centro" || S.L.sentado ? tela.tapas : tela.frente] : null });
    const luz = (x, y) => this._luzDe(ctx, im.pbr, x, y, im.w, im.h, this._zSent || 0, { grueso: 20 });
    if (arte) { const x = arte.x + d.w / 2 + im.x, y = arte.y + im.y - (v?.H ? v.H * 4 : d.h) + d.h - (hondura(d) * E) / 2; ctx.drawImage(im.cv, x, y, im.w, im.h); luz(x, y); this._hit("mono", m, x, y, im.w, im.h, im.cv); }
    else if (v?.H) { ctx.drawImage(im.cv, im.x, im.y - v.H * 4, im.w, im.h); luz(im.x, im.y - v.H * 4); this._hit("mono", m, im.x, im.y - v.H * 4, im.w, im.h, im.cv); }
  }
  /** Dónde va ahorita un monito (a medio paso, sin tocar lo suyo) y si va caminando. */
  /* ═══ (Fase 97) Las capas: los monitos de siempre y los objetos vivos, a su hondura ═══ */
  /** La capa `n` (un lienzo más arriba); se hace la primera vez. */
  _capa(n) {
    let cv = this.capasCv[n];
    if (!cv) { cv = el("canvas.ca-3d-lienzo.capa", { "aria-hidden": "true" }); this.pila.append(cv); this.capasCv[n] = cv; }
    if (cv.width !== this.cv.width || cv.height !== this.cv.height) { cv.width = this.cv.width; cv.height = this.cv.height; }
    cv.hidden = false; cv.style.zIndex = String(2 * n);
    return cv;
  }
  /** Pone el monito u objeto vivo encima de lo pintado hasta ahora y sigue en la capa de arriba. */
  _ponerDom(it, TQ, ahora) {
    const n = ++this._nCapa;
    const elD = it.dom.tipo === "mono" ? this._monoDom(it.dom.m, it.dom.pos, it.dom.p, TQ) : it.dom.el;
    if (elD) { if (elD.parentNode !== this.pila) this.pila.append(elD); elD.style.zIndex = String(2 * n - 1); elD.style.display = ""; this._usados.add(elD); }
    if (this._est && elD) { const C = this._cam, p = it.dom.p, d = it.dom.r?.d, w2 = (d ? d.w : 120) * C.k, h2 = (d ? d.h : 170) * C.k; this._domsN[n] = { el: elD, p, x: C.ox + p[0] * C.k - w2 * 0.6, y: C.oy + p[1] * C.k - h2 * 1.1, w: w2 * 1.2, h: h2 * 1.35 }; }
    const ctx = this._capa(n).getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.cv.width, this.cv.height);
    ctx.imageSmoothingEnabled = this.ctx0.imageSmoothingEnabled;
    this.ctx = ctx;
    void ahora;
    return ctx;
  }
  /** Lo que sobra (capas y monitos u objetos que ya no tocan) se esconde. */
  _limpiarCapas() {
    for (let i = this._nCapa + 1; i < this.capasCv.length; i++) this.capasCv[i].hidden = true;
    for (const D of this.doms.values()) if (!this._usados.has(D.n)) D.n.style.display = "none";
    for (const elD of this.pila.querySelectorAll(":scope > .ca-3d-cod")) if (!this._usados.has(elD)) elD.style.display = "none";
  }
  /** El monito de siempre en el 3D: su mismo dibujo (con sus clases: camina, corre, sus gestos…), volteado según hacia
   *  dónde va visto desde la cámara (de frente, de lado o de espaldas), parado en su lugar y de su tamaño. */
  _monoDom(m, pos, p, TQ) {
    let D = this.doms.get(m);
    if (!D) {
      const cuerpo = el("div.ca-mono-cuerpo"), flip = el("div.ca-mono-flip", {}, [cuerpo]), caja = el("div.ca-mono-caja", {}, [flip]);
      const n = el("div.ca-monito.m3d", { "aria-hidden": "true" }, [caja]);
      D = { n, cuerpo, clave: "", cls: "" };
      this.doms.set(m, D);
    }
    const clave = JSON.stringify(m.ropa || {}) + "|" + (m.lleva || "");
    if (D.clave !== clave) { D.cuerpo.innerHTML = m.cuerpo?.innerHTML || ""; D.clave = clave; }
    // Hacia dónde ve (en el mundo) y cómo se ve desde la cámara.
    let yaw;
    if (pos.mov && Math.hypot(pos.dx, pos.dz) > 1) yaw = (Math.atan2(pos.dx, -pos.dz) * 180) / Math.PI;
    else if (m.n?.classList.contains("atras")) yaw = 180;
    else if (m.n?.classList.contains("lado")) yaw = (m.mira || 1) * 90;
    else yaw = 0;
    const psi = norm(yaw + TQ); D.psi = psi;
    const dir = psi < 45 || psi >= 315 ? "" : psi < 135 ? " lado" : psi < 225 ? " atras" : " lado izq";
    const cls = (m.n?.className || "ca-monito").replace(/\b(lado|izq|atras|entra|sel|refleja)\b/g, " ").replace(/\s+/g, " ").trim() + " m3d" + dir;
    if (cls !== D.cls) { D.n.className = cls; D.cls = cls; }
    const C = this._cam, kc = C.k / this.dpr;
    D.n.style.left = ((C.ox + p[0] * C.k) / this.dpr).toFixed(1) + "px";
    D.n.style.top = ((C.oy + p[1] * C.k) / this.dpr).toFixed(1) + "px";
    D.n.style.setProperty("--prof", kc.toFixed(4));
    D.n.style.setProperty("--alto", m.n?.style.getPropertyValue("--alto") || "1");
    return D.n;
  }
  /** Un objeto de código vivo: se toca donde se ve y su cajita va exactamente donde iba su foto. */
  _codDom(ctx, base, r, p, v3) {
    const d = r.d, o = r.o, bajo = (hondura(d) * E) / 2, ax = d.w / 2, ay = d.h - bajo;
    base(); ctx.translate(p[0], p[1]); if (o.f) ctx.scale(-1, 1);
    this._hit("obj", r, -ax, -ay, d.w, d.h);
    const C = this._cam, kc = C.k / this.dpr, X = (C.ox + p[0] * C.k) / this.dpr, Y = (C.oy + p[1] * C.k) / this.dpr, L = X - ax * kc, T = Y - ay * kc;
    v3.caja.style.transform = o.f ? `translate(${(L + d.w * kc).toFixed(1)}px, ${T.toFixed(1)}px) scale(${(-kc).toFixed(4)}, ${kc.toFixed(4)})` : `translate(${L.toFixed(1)}px, ${T.toFixed(1)}px) scale(${kc.toFixed(4)})`;
  }
  _donde(m, ahora) {
    const Q = m._paso;
    if (Q && Q.ms > 0) {
      const t = ahora - Q.t0;
      if (t >= 0 && t < Q.ms) {
        const q = qPaso(Q, t / Q.ms);
        return { gx: Q.gx0 + (Q.gx1 - Q.gx0) * q, y: Q.y0 + (Q.y1 - Q.y0) * q, mov: true, dx: Q.gx1 - Q.gx0, dz: hondo(Q.y1) - hondo(Q.y0) };
      }
    }
    return { gx: m.gx, y: m.y, mov: false };
  }
  _modelo(m) {
    const k = JSON.stringify(m.ropa || {});
    const ya = this.modelos.get(k);
    if (ya && ya !== "…") return ya;
    if (!ya) { this.modelos.set(k, "…"); modeloBulto(m.ropa).then((M) => { this.modelos.set(k, M); this.sucio = true; }, () => this.modelos.delete(k)); }
    return null;
  }
  /** Hacia dónde ve un monito de pie, visto desde la cámara (grados). */
  _psi(m, pos, TQ) {
    // (Fase 126) Con su malla: la dirección del animador (ocho, y voltea pasando por las de en medio).
    const dA = !m._mun && this.j.animador?.puede3d?.(m) ? this.j.animador.rumbo(m) : null; if (dA != null) return norm(dA + TQ);
    let yaw;
    if (pos.mov && Math.hypot(pos.dx, pos.dz) > 1) yaw = (Math.atan2(pos.dx, -pos.dz) * 180) / Math.PI;
    else if (m.n?.classList.contains("atras")) yaw = 180;
    else if (m.n?.classList.contains("lado")) yaw = (m.mira || 1) * 90;
    else yaw = 0;
    return norm(yaw + TQ);
  }
  /** (Fase 125) El monito de pie: el cuadro de su animación (animador.js), de su malla con huesos, visto desde aquí. */
  _malla(ctx, base, m, pos, p, TQ) {
    const al = m.alto || 1, q = this.j.animador.cuadro3d(m, this._psi(m, pos, TQ));
    if (!q) return;
    const { c, alza } = q, u = q.cp * al, x = p[0] + c.x * u, y = p[1] - (Math.round(c.fila) + alza) * u, W = c.cv.width * u, Hh = c.cv.height * u;
    base();
    // Su sombrita (la de la luz la pone el motor): se achica cuando va en el aire.
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, E); ctx.beginPath(); ctx.arc(0, 0, 15 * al * (1 - Math.min(0.4, alza * 0.02)), 0, Math.PI * 2); ctx.fillStyle = "rgba(70,28,60,.2)"; ctx.fill(); ctx.restore();
    ctx.fillStyle = "rgba(52, 30, 64, .3)";
    for (const f of c.pies || []) if (f?.toca && !alza) { const fx = x + Math.round(f.x) * u, fy = y + Math.round(f.y) * u; ctx.fillRect(fx - 3 * u, fy - u, 7 * u, 2 * u); ctx.fillRect(fx - 2 * u, fy + u, 5 * u, u); }
    ctx.drawImage(c.cv, x, y, W, Hh);
    this._luzDe(ctx, c.pbr, x, y, W, Hh, p[2], { grueso: 18, zk: al });
    // Lo que trae en la mano, en su mano.
    const fuente = m.lleva && c.manoD ? m.cuerpo?.querySelector(".ca-mano-cosa svg") : null;
    if (fuente) {
      const k = "mano|" + m.lleva + "|" + fuente.childElementCount + "|" + fuente.innerHTML.length;
      let url = VIVOS.get(k);
      if (url == null) { const cp2 = fuente.cloneNode(true); cp2.removeAttribute("x"); cp2.removeAttribute("y"); if (!cp2.getAttribute("viewBox")) cp2.setAttribute("viewBox", `0 0 ${fuente.getAttribute("width") || 24} ${fuente.getAttribute("height") || 24}`); url = svgUrl(cp2.outerHTML, 48, 48); VIVOS.set(k, url); }
      const im = imagen(url, () => (this.sucio = true)), hx = p[0] + c.manoD[0] * al, hy = y + ((c.manoD[1] - c.y) / q.cp) * u, l = 24 * al;
      if (im) { ctx.drawImage(im, hx - l / 2, hy - l * 0.58, l, l); this._luzDe(ctx, mapasDeImagen(im, MATE.PINTADO, 24, 24), hx - l / 2, hy - l * 0.58, l, l, p[2] - 8, { grueso: 6 }); }
    }
    this._hit("mono", m, p[0] - 20 * al, p[1] - 140 * al, 40 * al, 140 * al);
  }
  /** Un monito de pie: mira hacia donde camina (moviendo piernas y brazos) o hacia donde estaba viendo. */
  _monito(ctx, base, m, M, pos, p, TQ, ahora) {
    let yaw;
    if (pos.mov && Math.hypot(pos.dx, pos.dz) > 1) yaw = (Math.atan2(pos.dx, -pos.dz) * 180) / Math.PI;
    else if (m.n?.classList.contains("atras")) yaw = 180;
    else if (m.n?.classList.contains("lado")) yaw = (m.mira || 1) * 90;
    else yaw = (m.mira || 1) * 18;
    const yq = Math.round(yaw / PASO) * PASO, cel = CEL * (m.alto || 1);
    const paso = pos.mov ? [0, 1, 0, -1][Math.floor(ahora / 135) % 4] : 0;
    const pose = paso ? { ...POSES.parado, zancada: paso * 26 } : POSES.parado;
    // Parpadea cada ratito (cada quien a su ritmo).
    const ritmo = m === this.j.yo ? 4100 : 4700, cara = !pos.mov && ahora % ritmo < 140 ? "dormido" : "normal";
    const im = pintar(M, pose, { clave: JSON.stringify(m.ropa) + (m.alto || 1), g: TQ, yaw: yq, ancla: [0, 0, 0], ancla3d: "cadera", cel, cara, sinUrl: true });
    const cadera = (M.pie - M.cadera) * cel;
    // Su sombrita en el piso.
    base();
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(1, E); ctx.beginPath(); ctx.arc(0, 0, 17 * (m.alto || 1), 0, Math.PI * 2); ctx.fillStyle = "rgba(80,30,64,.22)"; ctx.fill(); ctx.restore();
    ctx.drawImage(im.cv, p[0] + im.x, p[1] - cadera + im.y + (paso ? -1.2 : 0), im.w, im.h);
    this._hit("mono", m, p[0] + im.x, p[1] - cadera + im.y, im.w, im.h, im.cv);
  }
  /** Las lámparas prendidas de este cuarto, en el 3D (dónde y qué tan lejos alumbran). */
  _luces(c, P) {
    const j = this.j, lista = [];
    for (const r of j.objs.values()) {
      if (r.o.c !== c || !r.glow || !r.glow.classList.contains("on") || !r.d.brilla) continue;
      const b = r.d.brilla, o = r.o, d = r.d, dx = (o.f ? d.w - b.x : b.x) - d.w / 2;
      let p;
      if (d.capa === "pared" && d.techo) p = P(o.x + dx, DZ * 0.5, HW - b.y);
      else if (d.capa === "pared" && muroDeObj(o) === "atras" && !o.e?.fu) p = P(o.x + dx, DZ - 4, (PISO - o.y) / FONDO_3D + d.h - b.y);
      else if (d.capa === "pared") {
        // (Fase 119) Lo colgado en otra pared, o por fuera (de afuera la pared se ve al revés y la luz queda afuera).
        const fu = !!o.e?.fu, [A, B, n] = geoMuro(muroDeObj(o), cuarto(c).w), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
        const ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, q = this._enPared(r, { L }), uu = q.u + (fu ? -dx : dx), t = fu ? -(T + 4) : 4;
        p = P(A[0] + ux * uu + n[0] * t, A[1] + uz * uu + n[1] * t, q.hb + d.h - b.y);
      }
      else p = P(o.x + dx, hondo(o.y) + hondura(d) / 2, d.h - b.y);
      const n = /^#?([0-9a-f]{6})$/i.exec(b.c || "") ? parseInt(b.c.replace("#", ""), 16) : 0xfff1d0;
      lista.push({ vivo: b.cuarto ? "" : vidaLuz(d), n: (o.id?.length || 0) * 3 + (o.x | 0) % 7, p, r: b.cuarto ? 1100 : Math.max(170, b.r * 2.2), i: b.cuarto ? 1 : 0.9, c: [n >> 16, (n >> 8) & 255, n & 255] });
    }
    return lista;
  }
  _noche(ctx, oscuro, tinta, luces, k, ox, oy) {
    const cv = this.cv, q = 0.34, W = Math.max(1, Math.round(cv.width * q)), Hh = Math.max(1, Math.round(cv.height * q));
    const mc = this._mc || (this._mc = document.createElement("canvas"));
    if (mc.width !== W || mc.height !== Hh) { mc.width = W; mc.height = Hh; }
    const m = mc.getContext("2d");
    m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = "source-over"; m.clearRect(0, 0, W, Hh);
    m.fillStyle = `rgba(${tinta},${oscuro.toFixed(3)})`; m.fillRect(0, 0, W, Hh);
    m.globalCompositeOperation = "destination-out";
    for (const L of luces) {
      const x = (ox + L.p[0] * k) * q, y = (oy + L.p[1] * k) * q, rr = L.r * k * q;
      const g = m.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(0,0,0,${(0.95 * L.i).toFixed(3)})`); g.addColorStop(0.42, `rgba(0,0,0,${(0.55 * L.i).toFixed(3)})`); g.addColorStop(1, "rgba(0,0,0,0)");
      m.fillStyle = g; m.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const suav = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(mc, 0, 0, cv.width, cv.height);
    // El brillito cálido alrededor de cada luz.
    ctx.globalCompositeOperation = "lighter";
    for (const L of luces) {
      const x = ox + L.p[0] * k, y = oy + L.p[1] * k, rr = Math.min(L.r, 230) * k, g = ctx.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, `rgba(${L.c.join(",")},${(0.2 * L.i * oscuro).toFixed(3)})`); g.addColorStop(1, `rgba(${L.c.join(",")},0)`);
      ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = suav;
  }
}
/** Lo que se puede poner encima de un mueble (lo mismo que en index.js). */
const puedeSubirse = (d) => d.capa === "piso" && d.h <= 120 && d.tope == null && !d.topes && !d.superficie;
const friccionRedonda = (d) => !!friccionDe(d).redondo;
