/**
 * BLOQUES — pedacitos de página ya armados, de amor (Fase 87): portada, cartita, polaroid, «tú y yo», su historia,
 * razones por las que te amo, cupones, días juntos, una pregunta especial, una sorpresa escondida… con los colores
 * del tema de tu librito, letra de carta en los títulos y textos que invitan a escribir algo lindo.
 *
 * Cada bloque es un grupo de elementos normales (textos, formas, fotos,
 * botones…): se mueve junto, y con doble toque se edita cada parte. Se pone
 * en el centro de lo que se ve, en un hueco libre.
 * Añadir uno es una sola acción en el historial (un «deshacer» lo quita).
 */
import { el, seccion, aviso } from "../ui.js";
import { ico } from "../iconos.js";
import { nuevoEl, uid } from "../../core/modelo.js";
import { DIBUJOS } from "../../assets/dibujos.js";

const I = (n, t) => `${ico(n)}<span>${t}</span>`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* Las miniaturas: una tarjetita rosita con su dibujito (de los adornos del editor) y unas rayitas de texto. */
const dib = (id) => (DIBUJOS.find((d) => d.id === id) || DIBUJOS[0]).svg;
const MAQ = (ico, ...partes) => `<i class="lv-ico">${dib(ico)}</i>${partes.map((p) => `<i class="lv-${p}"></i>`).join("")}`;
const MAQUETA = {
  portada: MAQ("corazon", "script", "l", "boton"),
  dedicatoria: MAQ("lazo", "l c", "raya", "l c", "raya"),
  cartita: MAQ("sobre", "script c", "l", "l", "l c"),
  polaroid: '<i class="lv-polaroid"><i></i></i><i class="lv-script c"></i>',
  tu_y_yo: '<i class="lv-dos"><i class="lv-av"></i><i class="lv-ico mini">' + dib("corazon") + '</i><i class="lv-av"></i></i><i class="lv-l c"></i>',
  galeria: '<i class="lv-script c"></i><i class="lv-fotos"><i></i><i></i><i></i><i></i></i>',
  historia: '<i class="lv-linea"><i></i><i></i><i></i></i>',
  video: MAQ("estrella", "script c", "vid"),
  razones: '<i class="lv-script"></i><i class="lv-lista"><i></i><i></i><i></i></i>',
  frase: '<b class="lv-com">“</b><i class="lv-script"></i><i class="lv-l c"></i>',
  contador: '<i class="lv-cifras"><b>365</b><b>1000</b><b>∞</b></i>',
  promesas: MAQ("infinito", "script c", "l", "l", "l c"),
  cupones: '<i class="lv-cupon"></i><i class="lv-cupon"></i>',
  pregunta: MAQ("anillo", "script", "dosb"),
  sorpresa: MAQ("candado", "boton", "l c"),
  canciones: MAQ("burbuja", "script c", "l", "l c"),
  separador: '<i class="lv-sep"><i class="lv-ico mini">' + dib("corazon") + "</i></i>",
  firma: '<i class="lv-l c"></i><i class="lv-script"></i>',
  navegacion: '<i class="lv-dosb"></i>',
  final: MAQ("brillos", "script", "l c"),
};

/** Por grupos, en el orden de una página de amor. [id, nombre, qué es] */
const GRUPOS = [
  ["Para empezar", [
    ["portada", "Portada de amor", "corazoncito, título bonito, una frase y un botón"],
    ["dedicatoria", "Dedicatoria", "para quién es y de parte de quién"],
    ["cartita", "Cartita", "una carta con su saludo, tu texto y tu firma"],
  ]],
  ["Nuestros recuerdos", [
    ["polaroid", "Foto polaroid", "una foto con marquito blanco y su frase"],
    ["tu_y_yo", "Tú y yo", "sus dos fotos con un corazón en medio"],
    ["historia", "Nuestra historia", "tres momentos con su fecha"],
    ["galeria", "Nuestras fotos", "título y álbum de fotos juntos"],
    ["video", "Nuestro video", "título y un video de los dos"],
    ["canciones", "Nuestra canción", "la canción que les recuerda a los dos"],
  ]],
  ["Lo que siento", [
    ["razones", "Razones por las que te amo", "tres razones bonitas, con corazón"],
    ["frase", "Frase bonita", "una frase grande entre comillas"],
    ["contador", "Días juntos", "días, besos y abrazos (para siempre)"],
    ["promesas", "Nuestras promesas", "tres promesas para los dos"],
    ["cupones", "Cupones de amor", "vales por abrazos, besos y citas"],
  ]],
  ["Sorpresas", [
    ["pregunta", "Pregunta especial", "una pregunta con «Sí» y «¡Claro que sí!»"],
    ["sorpresa", "Sorpresa escondida", "un botón que descubre un mensaje"],
  ]],
  ["Para cerrar", [
    ["firma", "Firma", "«Con todo mi amor» y tu nombre"],
    ["separador", "Separador de corazón", "una línea fina con un corazoncito"],
    ["navegacion", "Antes / Sigue", "dos botones para pasar de página"],
    ["final", "Final bonito", "un cierre con brillitos para la última página"],
  ]],
];

/** Pone un bloque en la página (como grupo) centrado en lo que se ve. */
export async function ponerBloque(app, tipo) {
  const E = app.estado, A = app.acciones, L = app.lienzo, P = E.proyecto;
  if (!E.pagina) A.nuevaPagina();
  const t = P.ajustes.tema || {};
  const W = P.ajustes.ancho, Hp = P.ajustes.alto;
  const g = uid("g");
  const T = (html, x, y, w, h, op = {}) => nuevoEl("texto", P, { grupo: g, x, y, w, h, rot: op.rot || 0, nombre: op.nombre || "Texto", texto: { html, fuente: op.fuente || t.fuente, tam: op.tam || 22, peso: op.peso || 500, cursiva: !!op.cursiva, alin: op.alin || "center", color: op.color || t.texto, interlinea: op.interlinea || 1.3, mayus: !!op.mayus, interletra: op.interletra || 0 } });
  const F = (x, y, w, h, op = {}) => nuevoEl("forma", P, { grupo: g, x, y, w, h, rot: op.rot || 0, nombre: op.nombre || "Fondo", caja: op.caja || {}, forma: { figura: op.figura || "rect", relleno: op.relleno, gradiente: op.gradiente || null, grosor: op.grosor || 0, trazo: op.trazo || "#111111" } });
  const B = (texto, x, y, w, accion, op = {}) => nuevoEl("boton", P, { grupo: g, x, y, w, h: op.h || 52, nombre: "Botón " + texto, accion: { tipo: accion, ...(op.destino ? { destino: op.destino } : {}) }, boton: { texto, estilo: op.estilo || "relleno", fuente: "Jost", tam: op.tam || 17, peso: op.peso || 500, color: op.color || "#ffffff", fondo: op.fondo || t.acento || "#d8397a", radio: op.radio ?? 999 } });
  const D = (id, x, y, w, h, color) => nuevoEl("dibujo", P, { grupo: g, nombre: "Adorno", x, y, w, h, dibujo: { svg: (DIBUJOS.find((d) => d.id === id) || DIBUJOS[0]).svg, color: color || t.acento } });
  const m = 28, an = W - m * 2;
  const ac = t.acento || "#d8397a", tinta = t.texto || "#3a2440";
  // Un tono más clarito del acento (mezclado con blanco, en hex: lo entiende cualquier teléfono).
  const suave = (c, k = 0.14) => {
    const m6 = /^#?([0-9a-f]{6})$/i.exec(String(c).trim());
    if (!m6) return c;
    return "#" + [0, 2, 4].map((i) => Math.round(parseInt(m6[1].slice(i, i + 2), 16) * k + 255 * (1 - k)).toString(16).padStart(2, "0")).join("");
  };
  /** Lo que empieza escondido (lo muestra un botón) entra con una animación. */
  const escondido = (e, anim = "rebote") => { e.inicioOculto = true; e.anim = { ...(e.anim || {}), entrada: { tipo: anim, dur: 700, retraso: 0 } }; return e; };
  // (De amor: los colores del tema, letra de carta para los títulos y redondita para lo demás.)
  const GRIS_ROSA = "#8c6b80", ROSA = suave(ac, 0.12), ROSA2 = suave(ac, 0.28), PAPEL = "#fffaf6", BONITA = "Dancing Script", LETRA = "Quicksand";
  const tt = (html, x, y, w, h, op = {}) => T(html, x, y, w, h, { fuente: LETRA, color: tinta, ...op });
  const ti = (html, x, y, w, h, op = {}) => T(html, x, y, w, h, { fuente: BONITA, color: ac, peso: 700, interlinea: 1.1, ...op });
  const btn = (txt, x, y, w, accion, lleno = true, op = {}) => B(txt, x, y, w, accion, { estilo: lleno ? "relleno" : "borde", fondo: ac, color: lleno ? "#ffffff" : ac, radio: 999, h: 48, tam: 16, peso: 600, fuente: LETRA, ...op });
  const tarjeta = (x, y, w, h, op = {}) => F(x, y, w, h, { nombre: op.nombre || "Tarjetita", relleno: op.relleno || ROSA, caja: { radio: op.radio ?? 22, borde: { ancho: op.borde ?? 0, color: op.colorBorde || ROSA2, estilo: op.estilo || "solid" } } });
  const recetas = {
    portada: () => [
      D("corazon", W / 2 - 26, 0, 52, 52),
      ti("Para ti, mi amor", m, 62, an, 70, { nombre: "Título", tam: 46 }),
      tt("Escribe algo lindo aquí, algo que le saque una sonrisa", m + 10, 138, an - 20, 56, { nombre: "Frase", tam: 17, interlinea: 1.45, color: tinta }),
      btn("Ábrelo", W / 2 - 80, 210, 160, "siguiente"),
    ],
    dedicatoria: () => [
      D("lazo", W / 2 - 30, 0, 60, 40),
      tt("Para:", m + 10, 56, 80, 30, { nombre: "Para", tam: 17, peso: 700, alin: "left", color: ac }),
      tt("el amor de mi vida", m + 86, 54, an - 96, 32, { nombre: "Nombre de tu amor", fuente: BONITA, tam: 26, alin: "left" }),
      F(m + 86, 88, an - 96, 1.5, { nombre: "Rayita", relleno: ROSA2 }),
      tt("De:", m + 10, 110, 80, 30, { nombre: "De", tam: 17, peso: 700, alin: "left", color: ac }),
      tt("quien más te ama", m + 86, 108, an - 96, 32, { nombre: "Tu nombre", fuente: BONITA, tam: 26, alin: "left" }),
      F(m + 86, 142, an - 96, 1.5, { nombre: "Rayita", relleno: ROSA2 }),
    ],
    cartita: () => [
      tarjeta(m, 0, an, 330, { nombre: "Papel", relleno: PAPEL, borde: 1.5, radio: 18 }),
      D("sobre", W - m - 58, 14, 40, 32),
      ti("Mi amor:", m + 22, 22, an - 90, 44, { nombre: "Saludo", tam: 32, alin: "left" }),
      tt("Escribe aquí algo bonito: lo que sientes, lo que extrañas, lo que sueñas con esa persona. No importa si es largo o cortito, lo importante es que salga del corazón.", m + 22, 78, an - 44, 170, { nombre: "Tu carta", tam: 16, alin: "left", interlinea: 1.6 }),
      tt("Con todo mi amor,", m + 22, 254, an - 44, 26, { nombre: "Despedida", tam: 15, alin: "right", color: ac }),
      ti("Tu nombre", m + 22, 280, an - 44, 40, { nombre: "Firma", tam: 30, alin: "right" }),
    ],
    polaroid: () => {
      const pw = Math.min(an - 40, 280), x = W / 2 - pw / 2;
      return [
        F(x, 0, pw, pw + 74, { nombre: "Marco polaroid", rot: -3, relleno: "#ffffff", caja: { radio: 4, sombra: { x: 0, y: 8, blur: 20, color: "rgba(120,40,80,.22)" }, borde: { ancho: 1, color: "#eee3e8", estilo: "solid" } } }),
        nuevoEl("imagen", P, { grupo: g, nombre: "Tu foto", x: x + 14, y: 14, w: pw - 28, h: pw - 28, rot: -3, caja: { radio: 2 } }),
        ti("nuestro día favorito", x + 6, pw - 4, pw - 12, 50, { nombre: "Frase de la foto", tam: 26, rot: -3, color: tinta }),
        D("corazon", x + pw - 30, pw + 30, 34, 34),
      ];
    },
    tu_y_yo: () => {
      const r = 100;
      return [
        nuevoEl("imagen", P, { grupo: g, nombre: "Tu foto", x: W / 2 - r - 46, y: 0, w: r, h: r, imagen: { forma: "circulo" } }),
        D("corazon", W / 2 - 22, r / 2 - 22, 44, 44),
        nuevoEl("imagen", P, { grupo: g, nombre: "Su foto", x: W / 2 + 46, y: 0, w: r, h: r, imagen: { forma: "circulo" } }),
        ti("Tú", W / 2 - r - 66, r + 10, r + 40, 40, { nombre: "Tu nombre", tam: 28 }),
        ti("Yo", W / 2 + 26, r + 10, r + 40, 40, { nombre: "Su nombre", tam: 28 }),
        tt("juntitos para siempre", m, r + 56, an, 26, { nombre: "Frase", tam: 15, color: ac, interletra: 1 }),
      ];
    },
    historia: () => {
      const r = [ti("Nuestra historia", m, 0, an, 52, { nombre: "Título", tam: 36 }), F(m + 26, 70, 2, 3 * 96 - 40, { nombre: "Hilito", relleno: ROSA2 })];
      [["El día que nos conocimos", "Escribe aquí cómo fue"], ["Nuestra primera cita", "Cuenta ese momento lindo"], ["Hoy", "Y lo que sigue, juntitos"]].forEach(([t1, t2], i) => {
        const y = 66 + i * 96;
        r.push(D("corazon", m + 12, y, 30, 30),
          tt("Fecha", m + 58, y - 2, an - 58, 22, { nombre: "Fecha " + (i + 1), tam: 13, peso: 700, alin: "left", color: ac, mayus: true, interletra: 1.5 }),
          tt(t1, m + 58, y + 20, an - 58, 28, { nombre: "Momento " + (i + 1), tam: 18, peso: 700, alin: "left" }),
          tt(t2, m + 58, y + 48, an - 58, 24, { nombre: "Detalle " + (i + 1), tam: 14.5, alin: "left", color: GRIS_ROSA }));
      });
      return r;
    },
    galeria: () => [
      ti("Nuestras fotos", m, 0, an, 52, { nombre: "Título", tam: 36 }),
      nuevoEl("album", P, { grupo: g, nombre: "Álbum", x: m, y: 64, w: an, h: an }),
    ],
    video: () => [
      ti("Nuestro video", m, 0, an, 52, { nombre: "Título", tam: 36 }),
      nuevoEl("video", P, { grupo: g, nombre: "Video", x: m, y: 64, w: an, h: Math.round(an * 0.5625), caja: { radio: 18 }, video: { asset: null, modo: "auto", auto: false, bucle: false, controles: true } }),
    ],
    canciones: () => [
      tarjeta(m, 0, an, 150, { nombre: "Tarjetita" }),
      D("burbuja", m + 18, 18, 46, 42),
      tt("NUESTRA CANCIÓN", m + 76, 20, an - 96, 22, { nombre: "Antetítulo", tam: 12, peso: 700, alin: "left", color: ac, interletra: 2 }),
      ti("Nombre de la canción", m + 76, 42, an - 96, 40, { nombre: "Canción", tam: 28, alin: "left", color: tinta }),
      tt("Escribe por qué te recuerda a esa persona", m + 22, 92, an - 44, 46, { nombre: "Por qué", tam: 14.5, alin: "left", interlinea: 1.4 }),
    ],
    razones: () => {
      const r = [ti("Razones por las que te amo", m, 0, an, 56, { nombre: "Título", tam: 34 })];
      ["Tu sonrisa, que me arregla el día", "Cómo me abrazas cuando más lo necesito", "Escribe aquí otra razón linda"].forEach((tx, i) => {
        const y = 70 + i * 74;
        r.push(tarjeta(m, y, an, 62, { nombre: "Razón " + (i + 1), radio: 999 }),
          D("corazon", m + 14, y + 14, 34, 34),
          tt(String(i + 1), m + 14, y + 19, 34, 24, { nombre: "Número " + (i + 1), tam: 13, peso: 700, color: "#ffffff" }),
          tt(tx, m + 60, y + 10, an - 76, 42, { nombre: "Razón " + (i + 1), tam: 15.5, alin: "left", interlinea: 1.3 }));
      });
      return r;
    },
    frase: () => [
      ti("“", m, 0, an, 80, { nombre: "Comillas", tam: 130, interlinea: 1, color: ROSA2, fuente: "Playfair Display" }),
      ti("Texto lindo aquí", m + 10, 64, an - 20, 90, { nombre: "Frase", tam: 40, color: tinta }),
      tt("— alguien que te ama", m, 160, an, 26, { nombre: "Quién lo dice", tam: 15, color: ac }),
    ],
    contador: () => {
      const cw = an / 3;
      return [
        ti("Lo nuestro en números", m, 0, an, 52, { nombre: "Título", tam: 32 }),
        tarjeta(m, 64, an, 120, { nombre: "Tarjetita" }),
        ...[["365", "días juntos"], ["1000", "besos"], ["∞", "abrazos"]].flatMap(([n, l], i) => [
          tt(n, m + i * cw, 84, cw, 48, { nombre: "Número " + (i + 1), fuente: BONITA, tam: 40, peso: 700, color: ac }),
          tt(l, m + i * cw, 134, cw, 24, { nombre: "Qué es " + (i + 1), tam: 13.5, peso: 600 }),
        ]),
      ];
    },
    promesas: () => {
      const r = [D("infinito", W / 2 - 34, 0, 68, 40), ti("Nuestras promesas", m, 44, an, 52, { nombre: "Título", tam: 34 })];
      ["Siempre escucharte, aunque sea de cosas chiquitas", "Cuidarte en tus días grises", "Escribe aquí tu promesa"].forEach((tx, i) => {
        const y = 108 + i * 56;
        r.push(D("brillo", m + 6, y + 6, 24, 24), tt(tx, m + 42, y, an - 42, 44, { nombre: "Promesa " + (i + 1), tam: 15.5, alin: "left", interlinea: 1.35 }));
      });
      return r;
    },
    cupones: () => {
      const r = [ti("Cupones de amor", m, 0, an, 52, { nombre: "Título", tam: 34 })];
      [["Vale por", "un abrazo de oso"], ["Vale por", "una cita sorpresa"], ["Vale por", "besitos ilimitados"]].forEach(([a, b], i) => {
        const y = 66 + i * 96;
        r.push(tarjeta(m, y, an, 82, { nombre: "Cupón " + (i + 1), relleno: PAPEL, borde: 2, estilo: "dashed", colorBorde: ac, radio: 16 }),
          D("corazon", m + 18, y + 24, 34, 34),
          tt(a.toUpperCase(), m + 68, y + 14, an - 84, 20, { nombre: "Vale por " + (i + 1), tam: 12, peso: 700, alin: "left", color: ac, interletra: 2 }),
          ti(b, m + 68, y + 34, an - 84, 40, { nombre: "Premio " + (i + 1), tam: 28, alin: "left", color: tinta }));
      });
      return r;
    },
    pregunta: () => {
      const si = escondido(ti("¡Sabía que dirías que sí!", m, 220, an, 50, { nombre: "Respuesta", tam: 32 }));
      return [
        D("anillo", W / 2 - 28, 0, 56, 56),
        ti("¿Quieres ser mi novia?", m, 66, an, 60, { nombre: "Pregunta", tam: 36, color: tinta }),
        tt("Escribe aquí tu pregunta especial", m, 128, an, 24, { nombre: "Detalle", tam: 14.5, color: ac }),
        btn("Sí", m + 10, 164, (an - 36) / 2, "alternar", true, { destino: si.id }),
        btn("¡Claro que sí!", m + 26 + (an - 36) / 2, 164, (an - 36) / 2, "alternar", false, { destino: si.id }),
        si,
      ];
    },
    sorpresa: () => {
      const txt = escondido(ti("Escribe aquí tu sorpresa: un «te amo», un secreto o un plan bonito", m + 18, 132, an - 36, 92, { nombre: "Mensaje escondido", tam: 26, color: tinta }), "rebote");
      return [
        D("candado", W / 2 - 22, 0, 44, 48),
        btn("Toca aquí, tengo una sorpresa", W / 2 - 140, 58, 280, "alternar", true, { destino: txt.id, h: 46 }),
        tarjeta(m, 118, an, 120, { nombre: "Donde aparece", relleno: PAPEL, borde: 2, estilo: "dashed", colorBorde: ROSA2 }),
        txt,
      ];
    },
    separador: () => [
      F(m, 18, an / 2 - 30, 1.5, { nombre: "Línea", relleno: ROSA2 }),
      D("corazon", W / 2 - 14, 4, 28, 28),
      F(W / 2 + 30, 18, an / 2 - 30, 1.5, { nombre: "Línea", relleno: ROSA2 }),
    ],
    firma: () => [
      tt("Con todo mi amor,", m, 0, an, 26, { nombre: "Despedida", tam: 16, color: ac }),
      ti("Tu nombre", m, 28, an, 56, { nombre: "Firma", tam: 42, color: tinta }),
      D("corazon", W / 2 + 70, 30, 22, 22),
    ],
    navegacion: () => [
      btn("← Antes", m, 0, (an - 16) / 2, "anterior", false),
      btn("Sigue →", m + (an - 16) / 2 + 16, 0, (an - 16) / 2, "siguiente"),
    ],
    final: () => [
      D("brillos", W / 2 - 30, 0, 60, 50),
      ti("Y esto apenas comienza", m, 58, an, 60, { nombre: "Título", tam: 38, color: tinta }),
      tt("Texto lindo aquí: lo que le quieres contar al final", m + 10, 124, an - 20, 48, { nombre: "Frase", tam: 15.5, interlinea: 1.45 }),
      tt("te amo", m, 182, an, 30, { nombre: "Cierre", fuente: BONITA, tam: 26, color: ac }),
    ],
  };
  const els = (recetas[tipo] || recetas.portada)();
  // Al centro de lo que se ve (sin salirse de la hoja).
  const alto = Math.max(...els.map((x) => x.y + x.h));
  let cy = Hp / 2;
  try { const r = L.vistaEl.getBoundingClientRect(); cy = L.aMundo(r.left + r.width / 2, r.top + r.height / 2).y; } catch (e) { /* nada */ }
  // Busca el hueco libre más cercano al centro (que no tape lo que ya hay).
  const otros = (E.pagina.els || []).filter((o) => !o.oculto && o.tipo !== "trazo" && o.tipo !== "pagina" && o.tipo !== "musica" && !(o.ancla && o.ancla.h === "estirar" && o.ancla.v === "estirar"));
  const tapa = (y) => otros.reduce((s, o) => s + Math.max(0, Math.min(y + alto, o.y + o.h) - Math.max(y, o.y)) * Math.max(0, Math.min(W, o.x + o.w) - Math.max(0, o.x)), 0);
  const ideal = tipo === "navegacion" || tipo === "firma" ? Hp - alto - 40 : cy - alto / 2;
  const tope = 12;
  let y0 = clamp(Math.round(ideal), tope, Math.max(tope, Hp - alto - 12)), mejor = Infinity;
  for (let y = tope; y <= Math.max(tope, Hp - alto - 12); y += 8) {
    const costo = tapa(y) + Math.abs(y - ideal) * 2;
    if (costo < mejor) { mejor = costo; y0 = y; }
  }
  for (const x of els) x.y += y0;
  E.transaccion("Añadir bloque", () => { for (const x of els) E.agregarEl(x, null, E.paginaId, false); });
  E.seleccionar(els.map((x) => x.id));
  app.alAnadir?.();
  app.sonidos?.sonar?.("soltar");
  aviso("¡Listo! Toca dos veces cualquier parte para escribir lo tuyo", 2400);
}

export const BLOQUES = {
  _bloques(c) {
    const app = this.app;
    c.append(el("p.ed-ayuda.ed-bq-intro", { text: "Pedacitos de página llenos de amor, con los colores de tu librito. Toca dos veces cualquier parte para escribir lo tuyo." }));
    for (const [titulo, lista] of GRUPOS) c.append(seccion(titulo, [el("div.ed-bq.amor", {}, lista.map(([k, n, d]) => el("button.ed-bq-t", { type: "button", dataset: { k }, title: d, "aria-label": `${n}: ${d}`, onClick: () => ponerBloque(app, k) }, [
      el("span.ed-bq-maq", { html: MAQUETA[k] }),
      el("b", { text: n }),
      el("small", { text: d }),
    ])))]));
    c.append(el("div.ed-botonera", {}, [
      el("button.ed-btn.chico", { type: "button", html: I("biblioteca", "Más en Recursos"), onClick: () => app.abrirSeccion("componentes") }),
      el("button.ed-btn.chico", { type: "button", html: I("paginas", "Plantillas de página"), onClick: () => app.abrirSeccion("paginas") }),
    ]));
  },
};
