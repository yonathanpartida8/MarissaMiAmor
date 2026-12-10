/**
 * LOS PANELES DE LA BARRA LATERAL — uno por categoría del riel.
 *
 *   Elementos     formas, dibujos y adornos, dibujar a mano, marcos, tarjetas
 *   Texto         estilos de texto y letras
 *   Imágenes      subir fotos, tu biblioteca y las fotos del librito
 *   GIFs          GIPHY (empieza con «Dragon Ball»), con quitar fondo
 *   Stickers      GIPHY (empieza con «love») y los tuyos de assets/stickers/
 *   Vídeo         subir vídeos y los del librito
 *   Audio         pistas de la página (con su onda), MusicaDev y la música del librito
 *   Efectos       filtros con miniatura y previsualización, y efectos animados
 *   Animar        integradas, mías (CSS/JSON/JS) y de assets/animaciones, con prueba
 *   Transiciones  con miniatura y previsualización; propias y de assets/transiciones
 * (cada sección grande vive en components/secciones/)
 *   Interactivo   botones, álbumes, carruseles y qué pasa al tocar
 *   Piezas        los componentes HTML de assets/
 *   HTML          páginas HTML completas (en un solo bloque) y bloques
 *   3D            escenas WebGL2: figuras y modelos .glb, .gltf, .obj
 *   Tema          colores y letras del librito
 *   Herramientas  tamaño de hoja (o Automática), lienzo, capas, guardar…
 */
import { el, seccion, fila, boton, control, Vinculos, aviso, confirmar, formatoBytes, debounce, modal } from "./ui.js";
import { GRUPOS_SONIDOS } from "../audio/sonidos-nombres.js";
import { elegirArchivos } from "../assets/biblioteca.js";
import { leerRuta } from "../core/estado.js";
import { FORMATOS, assetsUsados } from "../core/modelo.js";
import { DIBUJOS, FORMAS } from "../assets/dibujos.js";
import { elegir } from "../assets/selector.js";
import { catalogo } from "../componentes/catalogo.js";
import { rutaAUrl } from "../assets/biblioteca.js";
import { borrarArchivo, espacio } from "../storage/db.js";
import { paletas } from "../compartido/data/paletas.js";
import { mezclar } from "../compartido/utils/color.js";
import { ico } from "./iconos.js";
import { DISPOSITIVOS } from "../canvas/lienzo.js";
import { ANIMAR } from "./secciones/animar.js";
import { EFECTOS_SEC } from "./secciones/efectos.js";
import { TRANSICIONES } from "./secciones/transiciones.js";
import { GIPHY } from "./secciones/giphy.js";
import { AUDIO } from "./secciones/audio.js";
import { HTML } from "./secciones/html.js";
import { FONDO_HTML } from "./secciones/fondo.js";
import { NAVEGACION } from "./secciones/navegacion.js";
import { BIBLIOTECA } from "./secciones/biblioteca.js";
import { BLOQUES } from "./secciones/bloques.js";
import { TOQUES_SEC } from "./toques.js";
import { PUBLICADAS } from "./secciones/publicadas.js";
import { ESTILO } from "./secciones/estilo.js";
import * as GIF from "../integraciones/giphy.js";
import { miniatura } from "../assets/miniaturas.js";

const RT = window.LibritoRT;
const FUENTES = Object.keys(RT.FUENTES).map((f) => [f, f]);
const I = (n, t) => `${ico(n)}<span>${t}</span>`;

export class Paneles {
  constructor(app) {
    this.app = app;
    this.E = app.estado;
    this.v = new Vinculos();
    const pronto = () => { if (this._r) return; this._r = requestAnimationFrame(() => { this._r = null; this.v.refrescar(); }); };
    this.E.on("proyecto", ({ ruta }) => { if (/musica\.asset|transicion\.(tipo|sonido)|formato/.test(ruta) && /audio|transiciones|herramientas/.test(this.actual)) this.rehacer(); else pronto(); });
    this.E.on("pagina", ({ ruta }) => { if (/^musica|^transicion/.test(ruta) && /audio|transiciones/.test(this.actual)) this.rehacer(); else pronto(); });
    this.E.on("actual", () => { if (/audio|transiciones|html|diseno/.test(this.actual)) this.rehacer(); });
    this.E.on("els", () => { if (/html|3d|video/.test(this.actual)) this.rehacer(); });
    this.E.on("sel", () => { if (/efectos|interactivo|animar|toques/.test(this.actual)) this.rehacer(); });
    this.E.on("el", () => { if (this.actual === "toques") pronto(); });
    this.E.on("els", () => { if (this.actual === "navegacion") this.rehacer(); });
    this.E.on("pagina", ({ ruta }) => { if (/^audios/.test(ruta || "") && this.actual === "audio") this.rehacer(); if (/^fondo/.test(ruta || "") && this.actual === "diseno") this.rehacer(); });
    this.E.on("assets", () => { if (/imagenes|video|3d/.test(this.actual)) this.rehacer(); });
  }

  get P() { return this.E.proyecto; }

  abrir(nombre, cont) {
    this.actual = nombre;
    this.cont = cont;
    // (Fase 88: el contenedor sabe qué panel muestra, para su diseño.)
    if (cont) cont.dataset.panel = nombre;
    this.rehacer();
  }

  rehacer() {
    const cont = this.cont;
    if (!cont || !this.P) return;
    this._limpiar?.();
    this._limpiar = null;
    // Al repintar la misma sección se queda donde ibas; recién vaciada no hay nada que leer
    // (leer el desplazamiento ahí obligaría a recalcular el diseño en balde).
    const y = cont.firstChild ? cont.scrollTop : 0;
    this.v.vaciar();
    cont.textContent = "";
    this["_" + this.actual]?.(cont);
    this.v.refrescar();
    if (y) cont.scrollTop = y;
  }

  _proy() {
    const E = this.E;
    return (ruta, op = {}) => control(this.v, { ...op, leer: () => leerRuta(E.proyecto, ruta) ?? op.def, escribir: (x) => E.setProy({ [ruta]: x }, op.nombre || "Ajustes", ruta) });
  }

  _pag() {
    const E = this.E;
    return (ruta, op = {}) => control(this.v, { ...op, leer: () => leerRuta(E.pagina || {}, ruta) ?? op.def, escribir: (x) => E.setPag({ [ruta]: x }, op.nombre || "Página", ruta + E.paginaId) });
  }

  /* ── Piezas comunes ─────────────────────────────────────────────── */
  /** Fase 88: una frasecita linda arriba del panel, con su dibujito. */
  _intro(c, dibujo, texto) {
    const d = DIBUJOS.find((x) => x.id === dibujo) || DIBUJOS[0];
    c.append(el("div.ed-intro.ed-no-arrastra", {}, [el("i", { html: d.svg, "aria-hidden": "true" }), el("p", { text: texto })]));
  }

  /** Fase 88: cuando todavía no hay nada, un corazoncito y una frase en vez de un renglón gris. */
  _vacio(dibujo, titulo, texto) {
    const d = DIBUJOS.find((x) => x.id === dibujo) || DIBUJOS[0];
    return el("div.ed-vacio", {}, [el("i", { html: d.svg, "aria-hidden": "true" }), el("b", { text: titulo }), texto ? el("small", { text: texto }) : null].filter(Boolean));
  }

  /** Fase 88: una tarjeta con su icono, su nombre y qué hace (para «Añadir»). */
  _ficha(icono, nombre, desc, al, extra = "") {
    return el("button.ed-ficha" + extra, { type: "button", title: nombre, onClick: al }, [el("b", { html: icono }), el("span", {}, [el("strong", { text: nombre }), desc ? el("small", { text: desc }) : null].filter(Boolean))]);
  }

  _pieza(icono, nombre, al, titulo) {
    return el("button.ed-pieza", { type: "button", title: titulo || nombre, onClick: al }, [el("b", { html: icono }), el("span", { text: nombre })]);
  }

  _iconoForma(id) {
    if (id === "rect") return '<i class="ed-ico-forma" style="border-radius:3px"></i>';
    if (id === "circulo") return '<i class="ed-ico-forma" style="border-radius:50%"></i>';
    if (id === "linea") return '<i class="ed-ico-forma" style="height:3px"></i>';
    return `<svg viewBox="0 0 100 100" width="26" height="26"><path d="${RT.FIGURAS[id]}" fill="currentColor"/></svg>`;
  }

  /** Para lo elegido: un aviso si no hay nada elegido. */
  _paraLoElegido(c, titulo, fn) {
    const sel = this.E.seleccionados;
    if (!sel.length) { c.append(seccion(titulo, [el("p.ed-nota.suave.ed-guia-txt", { text: "Toca algo de la hoja para elegirlo y aquí aparecerán sus opciones." })])); return; }
    const n = c.children.length;
    fn(sel);
    // (Son botones que hacen algo con lo elegido: no se arrastran a la hoja como las cositas.)
    for (const s of [...c.children].slice(n)) s.classList.add("ed-no-arrastra");
  }

  /* ── Elementos ──────────────────────────────────────────────────── */
  _elementos(c) {
    const A = this.app.acciones;
    const pz = (...a) => this._pieza(...a);
    const ac = this.P.ajustes.tema.acento;
    this._intro(c, "flor", "Corazones, flores, marquitos y tarjetitas para decorar con amor.");
    // «Dibujar a mano»: una tarjeta que se prende y se apaga; el color y el grosor
    // salen en la barrita del lápiz (la misma de siempre, que recuerda tu color).
    const lapiz = el("button.ed-ficha.ed-ficha-lapiz.ed-no-arrastra", { type: "button", "aria-pressed": "false" }, [
      el("b", { html: ico("lapiz") }),
      el("span", {}, [el("strong", { text: "Dibujar a mano" }), el("small", { text: "Con el dedo o el ratón, sobre la hoja" })]),
      el("i.ed-ficha-estado", { text: "Usar" }),
    ]);
    const pintarLapiz = (on) => { lapiz.classList.toggle("on", on); lapiz.setAttribute("aria-pressed", String(on)); lapiz.querySelector(".ed-ficha-estado").textContent = on ? "Dibujando" : "Usar"; };
    lapiz.addEventListener("click", () => {
      const on = this.app.lienzo.herramienta !== "lapiz";
      if (this.app.herramientas) this.app.herramientas.usar(on ? "lapiz" : null);
      else this.app.lienzo.lapiz(on ? { color: ac, grosor: 5 } : null);
      pintarLapiz(on);
      if (on) { aviso("Dibuja con el dedo o el ratón sobre la hoja; el color y el grosor están en la barrita del lápiz"); this.app.alDibujar?.(); }
    });
    pintarLapiz(this.app.lienzo?.herramienta === "lapiz");
    const adornos = el("div.ed-rejilla-assets.adornos");
    c.append(seccion("Dibujos y adornos", [
      el("div.ed-dibujos", {}, DIBUJOS.map((d) => el("button", { type: "button", title: d.n, "aria-label": d.n, html: d.svg, style: { color: ac }, onClick: () => A.dibujo(d.id) }))),
      el("small.ed-ayuda", { text: "Toman el color de tu librito; luego lo cambias como quieras." }),
    ]));
    c.append(seccion("Stickers dibujados", [adornos]));
    catalogo().then((cat) => {
      for (const g of cat.categorias) for (const it of g.items) if (it.tipo === "imagen") adornos.append(el("button.ed-asset", { type: "button", title: `${it.nombre} · ${g.nombre}`, onClick: () => A.imagenCatalogo(it) }, [miniatura(rutaAUrl(it.ruta))]));
      if (!adornos.children.length) adornos.replaceWith(this._vacio("brillos", "Pronto habrá stickers aquí", "Deja imágenes en assets/decoraciones/ y aparecen solas."));
    });
    c.append(lapiz);
    const marcos = [["polaroid", "Polaroid"], ["cinta", "Con cinta"], ["washi", "Washi"], ["vintage", "Vintage"], ["sello", "Sello"], ["doble", "Doble"]];
    c.append(seccion("Marquitos para fotos", [
      el("div.ed-piezas", {}, [
        pz(ico("marco"), "Marco vacío", () => A.marcoFoto()),
        ...marcos.map(([m, n]) => pz(`<i class="ed-ico-marco m-${m}"></i>`, n, () => A.agregar("imagen", { nombre: "Marco " + n.toLowerCase(), imagen: { marco: m } }))),
      ]),
      el("small.ed-ayuda", { text: "Pon el marco y luego tócalo dos veces para elegir la foto. Hay más marcos en Recursos." }),
    ]));
    c.append(seccion("Tarjetitas", [el("div.ed-piezas", {}, [
      pz(ico("nota"), "Notita", () => A.tarjeta("nota")), pz(ico("tarjeta"), "Tarjeta de amor", () => A.tarjeta("romantica")),
      pz(ico("boleto"), "Boleto", () => A.tarjeta("boleto")), pz(ico("polaroid"), "Polaroid con frase", () => A.tarjeta("polaroid")),
      pz(ico("sobre"), "Sobre", () => A.tarjeta("sobre")),
    ])]));
    // Las formas básicas quedan al final y cerradas: siempre a mano, sin robar
    // el primer lugar (un toque en el título las abre).
    c.append(seccion("Formas básicas", [el("div.ed-piezas.chicas", {}, FORMAS.map((f) => pz(this._iconoForma(f.id), f.n, () => A.forma(f.id))))], { abierta: false, clase: "secundaria" }));
  }

  /* ── Texto ──────────────────────────────────────────────────────── */
  _texto(c) {
    const A = this.app.acciones;
    const E = this.E;
    const t = this.P.ajustes.tema;
    this._intro(c, "corazon-linea", "Dile lo que sientes con la letra más bonita.");
    c.append(boton(I("mas", "Escribir algo lindo"), () => A.texto("parrafo"), "primario ancho"));
    // Cada muestra enseña EXACTAMENTE lo que se pone en la hoja.
    const muestra = (estilo, nombre, html, css) => el("button.ed-texto-muestra", { type: "button", title: "Poner «" + nombre + "»", onClick: () => A.texto(estilo) }, [el("small", { text: nombre }), el("span", { html, style: css })]);
    const F = (f) => RT.pilaFuente(f);
    c.append(seccion("Estilos lindos", [
      muestra("titulo", "Título", "Mi amor", { fontFamily: F(t.fuenteTitulos || t.fuente), fontSize: "30px", fontWeight: 600 }),
      muestra("romantico", "Romántico", "Te amo", { fontFamily: F("Great Vibes"), fontSize: "36px", color: t.acento }),
      muestra("subtitulo", "Subtítulo", "para ti, con todo mi corazón", { fontFamily: F(t.fuente), fontSize: "19px", fontStyle: "italic" }),
      muestra("parrafo", "Párrafo", "Escribe algo lindo aquí…", { fontFamily: F("Quicksand"), fontSize: "15px" }),
      muestra("mano", "Escrito a mano", "te amo muchísimo", { fontFamily: F("Caveat"), fontSize: "27px", color: t.acento }),
      muestra("cartita", "Cartita", "Mi amor:", { fontFamily: F("Dancing Script"), fontSize: "26px", fontWeight: 700 }),
      muestra("cita", "Frase", "«Contigo hasta lo pequeño se siente enorme»", { fontFamily: F("Cormorant Garamond"), fontSize: "20px", fontStyle: "italic" }),
      muestra("dulce", "Dulce", "mi persona favorita", { fontFamily: F("Pacifico"), fontSize: "21px", color: t.acento }),
      muestra("etiqueta", "Etiqueta", "NUESTRA HISTORIA", { fontFamily: F("Jost"), fontSize: "12px", letterSpacing: "3px", fontWeight: 500, color: t.acento }),
    ]));
    // Las letras se tocan: si hay textos elegidos les cambia la letra; si no, pone uno nuevo con ella.
    const textosElegidos = () => E.seleccionados.filter((x) => x.tipo === "texto");
    const pista = el("small.ed-ayuda");
    this.v.add(() => { const n = textosElegidos().length; pista.textContent = n ? `Toca una letra y se la pones ${n > 1 ? `a tus ${n} textos` : "a tu texto"}.` : "Toca una letra para escribir con ella (o elige un texto de la hoja y se la cambias)."; });
    const usarLetra = (f) => {
      const ts = textosElegidos();
      if (ts.length) { E.transaccion("Letra", () => { for (const x of ts) E.setEl(x.id, { "texto.fuente": f }, "Letra"); }); aviso("Letra: " + f, 1400); }
      else A.texto("parrafo", { fuente: f, html: "Texto lindo aquí", tam: 26, alin: "center" });
    };
    c.append(seccion("Letras", [
      pista,
      el("div.ed-letras", {}, Object.keys(RT.FUENTES).map((f) => el("button", { type: "button", text: f, title: f, style: { fontFamily: F(f) }, onClick: () => usarLetra(f) }))),
    ], { abierta: false }));
    RT.cargarFuentes(Object.keys(RT.FUENTES));
  }

  /* ── Imágenes ───────────────────────────────────────────────────── */
  _imagenes(c) {
    const A = this.app.acciones;
    this._intro(c, "corazones", "Sus fotos más bonitas, con marquitos y álbumes.");
    c.append(el("button.ed-subir", { type: "button", onClick: () => A.foto() }, [el("b", { html: ico("subir") }), el("span", { text: "Subir fotos" }), el("small", { text: "Elige una o varias · se optimizan solas" })]));
    c.append(el("div.ed-fichas.dos", {}, [
      this._ficha(ico("marco"), "Marco vacío", "Para poner la foto después", () => A.marcoFoto()),
      this._ficha(ico("polaroid"), "Polaroid", "Foto con su frase", () => A.tarjeta("polaroid")),
      this._ficha(ico("album"), "Álbum", "Varias fotos juntas", () => A.album()),
      this._ficha(ico("carrusel"), "Carrusel", "Se pasan deslizando", () => A.carrusel()),
    ]));
    c.append(this._biblioteca());
  }
  _fotos(c) { this._imagenes(c); }

  /** Tus fotos: lo subido a este librito, con cuántas veces se usa. */
  _biblioteca() {
    const P = this.P;
    const A = this.app.acciones;
    const usados = assetsUsados(P);
    const fotos = Object.values(P.assets).filter((a) => a.tipo === "imagen").sort((a, b) => b.creado - a.creado);
    const rej = el("div.ed-rejilla-assets.ed-fotos", {}, fotos.map((a) => el("button.ed-asset" + (usados.has(a.id) ? ".usado" : ""), { type: "button", title: `${a.nombre}${a.tam ? " · " + formatoBytes(a.tam) : ""}\nToca para ponerla en la página`, onClick: () => A._poner(A._elFoto(a.id)) }, [
      el("img", { src: this.app.bib.miniUrl(a.id) || "", loading: "lazy", decoding: "async", alt: "", draggable: "false" }),
      usados.has(a.id) ? null : el("i.ed-borrar-asset", { html: ico("cerrar"), title: "Quitar de la biblioteca", onClick: (e) => { e.stopPropagation(); this._quitarAsset(a); } }),
    ])));
    return seccion("Tus fotos", [
      fotos.length ? rej : this._vacio("corazones", "Aquí aparecerán tus fotos", "Las que subas se quedan guardadas en este librito."),
      fotos.length ? el("small.ed-ayuda", { text: "Toca una para ponerla en la página. El puntito rosa = ya está en el librito." }) : null,
    ].filter(Boolean), { extra: fotos.length ? el("i.ed-cuenta", { text: String(fotos.length) }) : null });
  }

  async _quitarAsset(a) {
    if (!(await confirmar(`¿Quitar «${a.nombre}» de la biblioteca de este librito?`, "Quitar"))) return;
    if (a.fuente === "local") for (const k of [a.id, "orig:" + a.id, "mini:" + a.id]) borrarArchivo(k).catch(() => {});
    this.app.bib.olvidar?.(a.id);
    this.E.quitarAsset(a.id);
  }

  /* ── Vídeo ──────────────────────────────────────────────────────── */
  _video(c) {
    const A = this.app.acciones;
    const P = this.P;
    const usados = assetsUsados(P);
    this._intro(c, "estrella", "Momentos que se mueven: sus risas, un viaje, un baile.");
    c.append(el("button.ed-subir", { type: "button", onClick: () => A.video() }, [el("b", { html: ico("video") }), el("span", { text: "Añadir un video" }), el("small", { text: "Sube uno tuyo o elige uno del librito" })]));
    const vids = Object.values(P.assets).filter((a) => a.tipo === "video").sort((a, b) => b.creado - a.creado);
    const lista = el("div.ed-rejilla-assets.lista.ed-videos", {}, vids.map((a) => el("div.ed-asset", {}, [
      el("b", { html: ico("play") }), el("span", { text: a.nombre }),
      el("small", { text: usados.has(a.id) ? "en el librito" : a.tam ? formatoBytes(a.tam) : "" }),
      el("button.ed-btn.chico.primario", { type: "button", html: I("mas", "Poner"), onClick: () => A.videoDe(a.id) }),
      usados.has(a.id) ? null : el("button.ed-quitar", { type: "button", html: ico("cerrar"), title: "Quitar", "aria-label": "Quitar " + a.nombre, onClick: () => this._quitarAsset(a) }),
    ])));
    c.append(seccion("Tus videos", [vids.length ? lista : this._vacio("estrella", "Todavía no hay videos", "Los que subas se quedan aquí, listos para usarlos en cualquier página.")], { extra: vids.length ? el("i.ed-cuenta", { text: String(vids.length) }) : null }));
    c.append(seccion("Cómo se ven", [
      el("ul.ed-pasos", {}, [
        el("li", { text: "Toca el video en la hoja para decidir si empieza solo, si se repite y si lleva sonido." }),
        el("li", { text: "Ponle un marquito o esquinas redondas desde Estilo." }),
        el("li", { text: "En LovEdit eliges en qué momento aparece y empieza." }),
      ]),
    ], { abierta: false }));
  }

  /** Un botoncito para escuchar (sólo suena cuando se pide y para a los demás). */
  _botonEscuchar(url) {
    const b = el("button.ed-play", { type: "button", html: ico("play"), title: "Escuchar", "aria-label": "Escuchar" });
    b.addEventListener("click", () => {
      const AU = this.app.audio;
      const u = url();
      if (!AU || !u) return;
      document.querySelectorAll(".ed-play.on").forEach((x) => { x.classList.remove("on"); x.innerHTML = ico("play"); });
      const suena = AU.escuchar(u, () => { b.classList.remove("on"); b.innerHTML = ico("play"); });
      b.classList.toggle("on", suena);
      b.innerHTML = ico(suena ? "parar" : "play");
    });
    return b;
  }

  /* ── Tema ───────────────────────────────────────────────────────── */
  _diseno(c) {
    const E = this.E;
    const t = () => this.P.ajustes.tema;
    const igual = (a, b) => !!a && !!b && String(a).toLowerCase() === String(b).toLowerCase();
    /**
     * Un tema se aplica DE VERDAD (Fase 38): cambia los colores del librito y lo que ya está hecho con
     * ellos se pinta con los nuevos — el fondo de color de cada página, los textos que usaban el color
     * de texto o el de acento, y las formas, botones y botones de música con el acento. Lo que tú
     * pintaste de otro color se respeta. Todo en un solo paso (se deshace de un jalón).
     */
    const usarTema = (nuevo, nombre = "Tema del librito") => E.transaccion(nombre, () => {
      const v = { ...t() }, n = { ...v, ...nuevo };
      E.setProy({ "ajustes.tema.fondo": n.fondo, "ajustes.tema.texto": n.texto, "ajustes.tema.acento": n.acento }, nombre);
      const color = (c) => (igual(c, v.texto) ? n.texto : igual(c, v.acento) ? n.acento : igual(c, v.fondo) ? n.fondo : null);
      for (const pid of this.P.orden) {
        const pg = this.P.paginas[pid];
        // El fondo: el color liso pasa al del tema; un degradado toma el fondo y un toque del acento (sigue siendo degradado).
        if (!pg.fondo || pg.fondo.tipo === "color") E.setPag({ fondo: { ...(pg.fondo || {}), tipo: "color", color: n.fondo } }, "Fondo", null, pid);
        else if (pg.fondo.tipo === "gradiente" && !pg.fondo.css) E.setPag({ fondo: { ...pg.fondo, color: n.fondo, gradiente: { ...(pg.fondo.gradiente || {}), a: n.fondo, b: mezclar(n.acento, n.fondo, 0.72) } } }, "Fondo", null, pid);
        for (const x of pg.els) {
          const cambios = {};
          for (const ruta of ["texto.color", "forma.relleno", "boton.fondo", "boton.color", "musica.fondo", "musica.color", "dibujo.color"]) {
            const [a, b] = ruta.split(".");
            const c2 = x[a] && color(x[a][b]);
            if (c2) cambios[ruta] = c2;
          }
          if (x.tipo === "texto" && !x.texto?.color) cambios["texto.color"] = n.texto;
          if (Object.keys(cambios).length) E.setEl(x.id, cambios, nombre, null, pid);
        }
      }
    });
    /** Las letras también: títulos (los textos grandes) y textos, en todo el librito. */
    const usarLetras = (cambio) => E.transaccion("Letras del librito", () => {
      E.setProy(cambio, "Letras");
      for (const pid of this.P.orden) for (const x of this.P.paginas[pid].els) if (x.tipo === "texto") E.setEl(x.id, { "texto.fuente": x.texto.tam >= 32 ? t().fuenteTitulos : t().fuente }, "Letra", null, pid);
      RT.cargarFuentes([t().fuente, t().fuenteTitulos]);
    });
    const temas = Object.entries(paletas).flatMap(([nombre, q]) => [
      { n: nombre, fondo: mezclar(q.a, "#ffffff", 0.84), texto: q.deep, acento: q.b },
      { n: nombre + " · noche", fondo: q.deep, texto: mezclar(q.a, "#ffffff", 0.55), acento: q.a },
    ]);
    const rej = el("div.ed-paletas", { role: "radiogroup", "aria-label": "Temas" }, temas.map((x) => {
      const b = el("button", { type: "button", role: "radio", title: x.n, "aria-label": x.n, style: { background: x.fondo }, onClick: () => { usarTema(x, "Tema: " + x.n); aviso(`Tema «${x.n}» en todo el librito`, 1800); } }, [el("i", { style: { background: x.acento } }), el("i", { style: { background: x.texto } })]);
      this.v.add(() => { const on = igual(t().fondo, x.fondo) && igual(t().acento, x.acento); b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); });
      return b;
    }));
    const colorTema = (k) => control(this.v, { tipo: "color", leer: () => t()[k], escribir: (c) => usarTema({ [k]: c }) });
    c.append(seccion("Colores del librito", [
      el("p.ed-ayuda", { text: "Toca un tema y se aplica a todo el librito: fondos, textos y adornos. Lo que pintaste de otro color se queda como está." }),
      rej,
      fila("Fondo", colorTema("fondo")),
      fila("Texto", colorTema("texto")),
      fila("Acento", colorTema("acento")),
    ]));
    c.append(seccion("Letras", [
      fila("Títulos", control(this.v, { tipo: "select", opciones: FUENTES, leer: () => t().fuenteTitulos, escribir: (f) => usarLetras({ "ajustes.tema.fuenteTitulos": f }) })),
      fila("Textos", control(this.v, { tipo: "select", opciones: FUENTES, leer: () => t().fuente, escribir: (f) => usarLetras({ "ajustes.tema.fuente": f }) })),
      el("div.ed-muestras", {}, ["Cormorant Garamond", "Caveat", "Jost", "Playfair Display", "Dancing Script", "Great Vibes", "Quicksand"].map((f) => el("button", { type: "button", text: f, title: "Usarla en los textos", style: { fontFamily: RT.pilaFuente(f) }, onClick: () => usarLetras({ "ajustes.tema.fuente": f }) }))),
    ]));
    c.append(seccion("Esta página", [
      boton(I("fondo", "Estilo de esta página (color, degradado, hoja, foto)"), () => this.app.abrirSeccion("estilo"), "chico"),
    ]));
    this._fondoHtml(c);
    RT.cargarFuentes(["Playfair Display", "Dancing Script", "Great Vibes", "Quicksand"]);
  }

  _sonidoFila(leer, escribir, etiqueta) {
    const nombre = () => { const id = leer(); return id ? this.P.assets[id]?.nombre || "sonido" : "ninguno"; };
    const b = boton(I("sonido", nombre()), async () => { const [id] = await elegir(this.app, "audio", { titulo: etiqueta }); if (id) escribir(id); }, "chico");
    this.v.add(() => { b.innerHTML = I("sonido", nombre()); });
    return fila(etiqueta, el("div.ed-botonera", {}, [b, boton(ico("play"), () => { const id = leer(); if (id) RT.sonar(this.app.bib.url(id)); }, "chico ico", "Escuchar"), boton(ico("cerrar"), () => escribir(null), "chico ico", "Quitar")]));
  }

  _transPropia(ctl, base) {
    return [
      el("small.ed-ayuda", { text: "Cómo entra la página nueva (la que se va hace lo contrario):" }),
      el("div.ed-rejilla2", {}, [
        fila("Mover a lo ancho", ctl(base + ".x", { min: -120, max: 120, unidad: "%", def: 30 })),
        fila("Mover a lo alto", ctl(base + ".y", { min: -120, max: 120, unidad: "%", def: 0 })),
        fila("Escala", ctl(base + ".escala", { min: 0, max: 2, paso: 0.05, def: 0.95 })),
        fila("Giro", ctl(base + ".rot", { min: -180, max: 180, unidad: "°", def: 0 })),
        fila("Opacidad", ctl(base + ".opacidad", { min: 0, max: 1, paso: 0.05, def: 0 })),
        fila("Desenfoque", ctl(base + ".desenfoque", { min: 0, max: 40, unidad: "px", def: 0 })),
      ]),
    ];
  }

  /* ── Interactivo ────────────────────────────────────────────────── */
  _interactivo(c) {
    const A = this.app.acciones;
    const fi = (...a) => this._ficha(...a);
    const bloque = (tipo) => import("./secciones/bloques.js").then((m) => m.ponerBloque(this.app, tipo));
    this._intro(c, "brillos", "Cositas que se tocan: botones, sorpresas y preguntas especiales.");
    c.append(seccion("Añadir", [el("div.ed-fichas", {}, [
      fi(ico("anillos"), "Pregunta especial", "«¿Quieres…?» con su «sí» escondido", () => bloque("pregunta")),
      fi(ico("regalo"), "Sorpresa escondida", "Un botón que muestra un mensaje", () => bloque("sorpresa")),
      fi(ico("boton"), "Botón", "Pasa la página, abre un enlace o muestra algo", () => A.boton()),
      fi(ico("album"), "Álbum", "Fotos que se abren en grande", () => A.album()),
      fi(ico("carrusel"), "Carrusel", "Fotos que se pasan deslizando", () => A.carrusel()),
      fi(ico("musica"), "Botón de música", "Para pausar o poner la canción", () => A.botonMusica()),
    ])]));
    this._paraLoElegido(c, "Lo elegido", (sel) => {
      const ins = this.app.insp;
      c.append(seccion(sel.length === 1 ? "«" + sel[0].nombre + "»" : `${sel.length} elementos`, [el("div.ed-fichas", {}, [
        fi(ico("toque"), "Qué hace al tocarlo", "Pasar página, mostrar o esconder algo…", () => ins.abrir("diseno", "Qué hace al tocarlo")),
        fi(ico("efectos"), "Efectos al tocar", "Corazones, brillos, besitos…", () => this.app.abrirSeccion("toques")),
        fi(ico("tiempo"), "Cuándo aparece", "En LovEdit, con su animación", () => this.app.tiempo.alternar(true)),
      ])]));
    });
    c.append(seccion("Cómo hacer una sorpresa", [el("ol.ed-pasos", {}, [
      el("li", { text: "Pon lo que quieres esconder (un texto, una foto…) y en sus opciones activa «Empieza escondido»." }),
      el("li", { text: "Elige un botón o una foto y en «Qué hace al tocarlo» escoge «Mostrar…» y lo escondido." }),
      el("li", { text: "En el librito, cuando lo toque, aparece con su animación de entrada." }),
    ])], { abierta: false }));
  }

  /* ── 3D (WebGL2) ────────────────────────────────────────────────── */
  _3d(c) {
    const A = this.app.acciones;
    if (!RT.hayWebGL2?.()) c.append(el("p.ed-nota", { html: `${ico("aviso")} Este navegador no tiene WebGL2: las escenas 3D no se verán aquí (en otros aparatos sí).` }));
    c.append(seccion("Figuras", [
      el("div.ed-piezas", {}, Object.entries(RT.FIGURAS3D || {}).map(([k, n]) => this._pieza(ico(k === "esfera" ? "esfera" : k === "corazon" ? "corazon" : k === "estrella" ? "estrella" : "cubo"), n, () => A.escena3d({ figura: k })))),
      el("small.ed-ayuda", { text: "Con su material, su luz y una cámara que se gira con el dedo (en el librito) y se acerca con dos." }),
    ]));
    const mios = Object.values(this.P.assets).filter((a) => a.tipo === "modelo");
    const cat = el("div.ed-rejilla-assets.lista");
    c.append(seccion("Modelos", [
      el("button.ed-subir", { type: "button", onClick: () => A.modelo3d() }, [el("b", { html: ico("cubo") }), el("span", { text: "Subir un modelo 3D" }), el("small", { text: ".glb, .gltf (con todo dentro) u .obj · con sus colores y animaciones" })]),
      mios.length ? el("div.ed-rejilla-assets.lista", {}, mios.map((a) => el("div.ed-asset", {}, [el("b", { html: ico("cubo") }), el("span", { text: a.nombre }), el("small", { text: formatoBytes(a.tam) }), el("button.ed-btn.chico", { type: "button", html: I("mas", "Poner"), onClick: () => A.escena3d({ fuente: "archivo", asset: a.id, formato: (a.archivo || "").split(".").pop() }) })]))) : null,
      cat,
    ].filter(Boolean)));
    catalogo().then((k) => {
      for (const g of k.categorias) for (const it of g.items) if (it.tipo === "modelo") cat.append(el("div.ed-asset", {}, [el("b", { html: ico("cubo") }), el("span", { text: `${it.nombre} · ${g.nombre.toLowerCase()}` }), el("button.ed-btn.chico", { type: "button", html: I("mas", "Poner"), onClick: () => { const a = this.app.bib.delLibrito(it.ruta, "modelo", it.nombre, { tam: it.peso }); A.escena3d({ fuente: "archivo", asset: a.id, formato: it.ruta.split(".").pop() }); } })]));
    });
    c.append(seccion("Más sobre 3D", [el("p.ed-ayuda", { text: "Deja modelos en assets/3d/ y aparecen aquí solos. Para escenas 3D más grandes (con tu propio código de three.js o WebGL2), pega su página completa en HTML: corre aislada dentro del librito." })], { abierta: false }));
  }

  /* ── Herramientas ───────────────────────────────────────────────── */
  _herramientas(c) {
    const p = this._proy();
    const E = this.E;
    const app = this.app;
    const auto = this.P.ajustes.formato === "auto";
    const formatos = Object.entries(FORMATOS).map(([k, f]) => [k, f.auto ? f.n : `${f.n} · ${f.w}×${f.h}`]);
    c.append(seccion("La hoja", [
      fila("Nombre", p("nombre", { tipo: "texto", alcambiar: true, nombre: "Nombre" })),
      fila("Tamaño", control(this.v, {
        tipo: "select", opciones: [...formatos, ["propio", "A mi medida…"]],
        leer: () => this.P.ajustes.formato,
        escribir: (k) => {
          if (k === "propio") { E.setProy({ "ajustes.formato": "propio" }, "Tamaño"); this.rehacer(); return; }
          app.cambiarTamano(FORMATOS[k].w, FORMATOS[k].h, k);
        },
      })),
      auto ? el("p.ed-nota", { text: `Automática: la zona segura es de ${this.P.ajustes.ancho}×${this.P.ajustes.alto} y en cada pantalla la hoja crece por un lado; cada cosa se queda pegada a su borde (elígelo en el inspector → Posición → Ancla). Nada se corta.` }) : null,
      auto ? fila("Ver como", control(this.v, { tipo: "select", opciones: Object.entries(DISPOSITIVOS).map(([k, d]) => [k, d.n + (d.w ? ` · ${d.w}×${d.h}` : "")]), leer: () => app.lienzo.ver, escribir: (k) => app.lienzo.verComo(k) })) : null,
      this.P.ajustes.formato === "propio" ? el("div.ed-rejilla2", {}, [
        fila("Ancho", control(this.v, { tipo: "numero", min: 200, max: 2000, leer: () => this.P.ajustes.ancho, escribir: (w) => { if (w >= 200) app.cambiarTamano(w, this.P.ajustes.alto, "propio"); } })),
        fila("Alto", control(this.v, { tipo: "numero", min: 200, max: 3000, leer: () => this.P.ajustes.alto, escribir: (h) => { if (h >= 200) app.cambiarTamano(this.P.ajustes.ancho, h, "propio"); } })),
      ]) : null,
      fila("Portada", control(this.v, {
        tipo: "select", opciones: this.P.orden.map((pid, i) => [pid, `${i + 1}. ${this.P.paginas[pid].nombre}`]),
        leer: () => this.P.ajustes.portada || this.P.orden[0],
        escribir: (pid) => app.acciones.ponerPortada(pid),
      }), "la primera hoja que se ve"),
    ].filter(Boolean)));
    c.append(seccion("Ver y ordenar", [el("div.ed-piezas.ed-no-arrastra", {}, [
      this._pieza(ico("capas"), "Capas", () => app.insp.abrir("capas")),
      this._pieza(ico("tiempo"), "LovEdit", () => app.tiempo.alternar(true)),
      this._pieza(ico("ajustar"), "Ver la hoja entera", () => { app.lienzo.ajustar(); app.lateral?.cerrar(); }),
      this._pieza(ico("recuperar"), "Traer lo perdido", () => { const ids = (E.pagina?.els || []).map((x) => x.id); app.lienzo.traerALaHoja(ids); }, "Mete en la hoja todo lo que se salió"),
      this._pieza(ico("play"), "Vista previa", () => app.vista.abrir(Math.max(0, this.P.orden.indexOf(E.paginaId)))),
    ])]));
    c.append(seccion("Lienzo", [
      fila("Imán", p("editor.iman", { tipo: "toggle", nombre: "Imán" }), "se pega a bordes, centros y guías"),
      fila("Cuadrícula", p("editor.cuadricula", { tipo: "toggle", nombre: "Cuadrícula" })),
      fila("Paso", p("editor.paso", { tipo: "rango", min: 4, max: 50, unidad: "px", nombre: "Cuadrícula" })),
      fila("Reglas", p("editor.reglas", { tipo: "toggle", nombre: "Reglas" }), "arrastra desde ellas para poner guías (en la computadora)"),
      fila("Márgenes seguros", p("editor.margenes", { tipo: "toggle", nombre: "Márgenes" })),
      fila("Margen", p("editor.margen", { tipo: "rango", min: 0, max: 80, unidad: "px", nombre: "Margen" })),
      (this.P.editor.guias || []).length ? boton("Quitar todas las guías", () => E.setProy({ "editor.guias": [] }, "Quitar guías"), "chico") : null,
    ].filter(Boolean), { abierta: false }));
    c.append(el("div.ed-botonera", {}, [boton(I("pasar", "Pasar página y cómo se lee →"), () => app.abrirSeccion("navegacion"), "chico")]));
    const SE = app.sonidos;
    if (SE) c.append(seccion("Sonidos del editor", [
      fila("Encendidos", control(this.v, { tipo: "toggle", leer: () => SE.pref.on, escribir: (on) => SE.ponerPref({ on }) })),
      fila("Volumen", control(this.v, { tipo: "rango", min: 0, max: 1, paso: 0.05, leer: () => SE.pref.vol, escribir: (vol) => SE.ponerPref({ vol }) })),
      fila("A la vez, como mucho", control(this.v, { tipo: "segmento", opciones: [[1, "1"], [2, "2"], [3, "3"], [5, "5"]], leer: () => SE.pref.max, escribir: (max) => SE.ponerPref({ max }) })),
      boton(I("sonido", "Escuchar y cambiar cada sonido"), () => this._listaSonidos(), "primario ancho"),
      el("small.ed-ayuda", { text: SE.hay ? `Cada interacción tiene su archivo en assets/sonidos-editor/ (${SE.momentos.length}), con el nombre de lo que hace: seleccionar-elemento, soltar-objeto, zoom-acercar… Para cambiar uno, pon otro con el mismo nombre.` : "Deja sonidos en assets/sonidos-editor/ con el nombre de su interacción (seleccionar-elemento.wav, soltar-objeto.wav, zoom-acercar.wav…)." }),
    ], { abierta: false }));
    const giphy = el("div.ed-botonera");
    const pintarGiphy = async () => {
      const k = await GIF.como();
      giphy.textContent = "";
      giphy.append(el("small.ed-ayuda.ed-estado", { text: k === "proxy" ? "Conectado por tu proxy (la clave no está en el navegador)." : k === "local" ? "Conectado por el servidor local (la clave no sale de tu computadora)." : k === "clave" ? `Conectado con tu clave (guardada sólo en este aparato) · ${GIF.USUARIO}` : "Sin conectar: ábrelo en GIFs o Stickers." }));
      if (k === "clave" || k === "proxy") giphy.append(boton(I("borrar", "Olvidar la clave"), () => { GIF.olvidar(); pintarGiphy(); aviso("GIPHY desconectado en este aparato"); }, "chico"));
    };
    pintarGiphy();
    c.append(seccion("GIPHY", [giphy], { abierta: false }));
    const usados = assetsUsados(this.P);
    c.append(seccion("Guardar y exportar", [
      fila("Guardar solo", control(this.v, { tipo: "toggle", leer: () => app.auto.activo, escribir: (on) => app.auto.ponerActivo(on) }), "apagado: sólo se guarda al pedirlo y al salir pregunta"),
      el("p.ed-ayuda", { text: "Se guarda solo mientras editas (en este navegador). Para llevártelo, exporta el .zip: trae sólo lo que de verdad se usa." }),
      el("div.ed-botonera", {}, [
        boton(I("exportar", "Exportar ZIP"), () => app.exportar(), "primario"),
        boton(I("compartir", "Compartir por WhatsApp…"), () => app.compartir(), "chico"),
        boton(I("rayo", "Revisar recursos…"), () => app.revisarRecursos(), "chico"),
        boton(I("guardar", "Guardar ya"), () => app.guardarYa(), "chico"),
      ]),
      el("small.ed-ayuda.ed-estado", { text: `${this.P.orden.length} páginas · ${usados.size} archivos en uso de ${Object.keys(this.P.assets).length} en la biblioteca` }),
    ]));
    const esp = el("small.ed-ayuda");
    espacio().then((e) => { if (e) esp.textContent = `Espacio usado por el navegador: ${formatoBytes(e.usage)} de ${formatoBytes(e.quota)}`; });
    c.append(seccion("Borradores", [
      el("div.ed-botonera", {}, [
        boton(I("carpeta", "Abrir otro"), () => app.inicio(), "chico"),
        boton(I("nuevo", "Empezar uno nuevo"), () => app.nuevo(), "chico"),
        boton(I("duplicar", "Duplicar este"), () => app.duplicarProyecto(), "chico"),
        boton(I("subir", "Abrir archivo (.zip / .json)"), () => app.abrirArchivo(), "chico"),
      ]),
      boton(I("borrar", "Borrar este borrador"), async () => {
        const enNube = !!app.nube?.base(this.P.id);
        if (await confirmar(enNube ? `Se borrará «${this.P.nombre}» de este aparato. En tu nube sigue guardado: lo vuelves a abrir desde «Tus borradores» (o lo borras de ahí también).` : `Se borrará «${this.P.nombre}» de este navegador, con sus fotos subidas. Si no lo exportaste, se pierde.`, "Borrar borrador")) app.borrarProyecto();
      }, "chico peligro"),
      esp,
    ], { abierta: false }));
  }
  _ajustes(c) { this._herramientas(c); }

  /**
   * Fase 89: TODOS los sonidos, cada uno con su nombre, agrupados: escucharlo, cambiarlo por un
   * archivo tuyo (sólo en este aparato) o volver al de siempre. Para todos los aparatos: un
   * archivo con ese nombre en assets/sonidos-editor/.
   */
  _listaSonidos() {
    const SE = this.app.sonidos;
    if (!SE) return;
    const filas = [];
    const fila_ = (nombre, cuando, que) => {
      const est = el("small");
      const volver = el("button.ed-btn.chico", { type: "button", html: I("deshacer", "De siempre"), title: "Volver al sonido de siempre" });
      const pintar = () => { const p = SE.esPropio(nombre); est.textContent = p ? "el tuyo · " + nombre : que + " · " + nombre; volver.hidden = !p; f.classList.toggle("propio", p); };
      const escuchar = el("button.ed-play", { type: "button", html: ico("play"), title: "Escuchar «" + cuando + "»", "aria-label": "Escuchar " + cuando });
      escuchar.addEventListener("click", async () => { if (!(await SE.escucharNombre(nombre))) aviso("Ese sonido todavía no tiene archivo"); });
      const cambiar = el("button.ed-btn.chico", { type: "button", html: I("cambiar", "Cambiar"), title: "Poner un sonido tuyo" });
      cambiar.addEventListener("click", async () => {
        const [a] = await elegirArchivos({ accept: "audio/*,.mp3,.m4a,.ogg,.wav,.aac", multiple: false });
        if (!a) return;
        try { await SE.ponerPropio(nombre, a); pintar(); SE.escucharNombre(nombre); aviso("Listo: «" + cuando + "» suena con el tuyo", 2000); }
        catch (e) { aviso(e.message || "No se pudo usar ese sonido", 3200, "error"); }
      });
      volver.addEventListener("click", async () => { await SE.quitarPropio(nombre); pintar(); SE.escucharNombre(nombre); aviso("Volvió el de siempre", 1600); });
      const f = el("div.ed-son-fila", { dataset: { n: (cuando + " " + nombre + " " + que).toLowerCase() } }, [escuchar, el("span", {}, [el("b", { text: cuando }), est]), cambiar, volver]);
      pintar();
      filas.push(f);
      return f;
    };
    const buscar = el("input.ed-txt.ed-buscar", { type: "search", placeholder: "Buscar un sonido…", enterkeyhint: "search" });
    const grupos = GRUPOS_SONIDOS.map(([g, l]) => el("section.ed-son-grupo", {}, [el("h4", { text: g }), ...l.map(([n, cuando, que]) => fila_(n, cuando, que))]));
    buscar.addEventListener("input", () => {
      const q = buscar.value.trim().toLowerCase();
      for (const f of filas) f.hidden = !!q && !f.dataset.n.includes(q);
      for (const g of grupos) g.hidden = ![...g.querySelectorAll(".ed-son-fila")].some((f) => !f.hidden);
    });
    modal({
      titulo: "Cada sonido, con su nombre", ancho: 560, clase: "ed-modal-sonidos",
      contenido: [
        el("p.ed-ayuda", { text: "Toca el botón redondo para escucharlo. «Cambiar» pone un sonido tuyo (mp3, m4a, ogg o wav, de hasta 8 segundos) sólo en este aparato. Para cambiarlo en todos, pon un archivo con el mismo nombre en assets/sonidos-editor/." }),
        buscar,
        el("div.ed-son-lista", {}, grupos),
      ],
      acciones: [["Listo", "ok", "primario"]],
    });
  }
}

// Las secciones grandes viven cada una en su archivo (components/secciones/).
Object.assign(Paneles.prototype, ANIMAR, EFECTOS_SEC, TRANSICIONES, GIPHY, AUDIO, HTML, FONDO_HTML, NAVEGACION, BIBLIOTECA, BLOQUES, TOQUES_SEC, PUBLICADAS, ESTILO);
