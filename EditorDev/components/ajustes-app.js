/**
 * CONFIGURACIÓN DE LA APP (Fase 46) — el apartado del menú principal.
 *
 * Lo que más se usa, bonito y en grupitos: Rendimiento (Normal o Ultra Rendimiento), Sonidos,
 * Animaciones, Apariencia, Abejita, Idioma y Notificaciones. Todo es lo MISMO que ya usa la app
 * (config/preferencias.js, los sonidos, la música y las notificaciones): aquí no hay ajustes de
 * mentira; lo más fino del editor sigue en «Ajustes avanzados» (la ventana de Configuración).
 */
import { el, aviso } from "./ui.js";
import { ico } from "./iconos.js";
import { PREF, poner, alCambiar, VERSION } from "../config/preferencias.js";
import * as SRV from "../integraciones/servidor.js";
import * as PUSH from "../integraciones/avisos.js";
import { donde, puede, permisos, pedirPermiso, nativo, probarAvisoNativo } from "../integraciones/plataforma.js";

/** Un interruptor (role=switch): `leer()` dice si está prendido; `escribir(on)` lo cambia. */
function interruptor(etq, leer, escribir) {
  const b = el("button.mp-aj-sw", { type: "button", role: "switch", "aria-label": etq }, [el("i")]);
  const pintar = () => b.setAttribute("aria-checked", String(!!leer()));
  b.addEventListener("click", () => { const r = escribir(!leer()); if (r?.then) r.then(pintar, pintar); else pintar(); });
  pintar();
  b._pintar = pintar;
  return b;
}

/** Botoncitos de «uno de varios» (como pastillas). */
function segmentos(etq, opciones, leer, escribir) {
  const g = el("div.mp-aj-seg", { role: "radiogroup", "aria-label": etq });
  const pintar = () => { for (const b of g.children) { const on = String(leer()) === b.dataset.v; b.setAttribute("aria-checked", String(on)); b.classList.toggle("on", on); } };
  for (const [v, t] of opciones) g.append(el("button", { type: "button", role: "radio", dataset: { v: String(v) }, text: t, onClick: () => { escribir(v); pintar(); } }));
  pintar();
  g._pintar = pintar;
  return g;
}

const fila = (titulo, desc, control) => el("div.mp-aj-fila", {}, [el("div.mp-aj-t", {}, [el("b", { text: titulo }), desc ? el("small", { text: desc }) : null]), control]);
const grupo = (i, icono, titulo, hijos, clase = "") => el("section.mp-aj-grupo" + clase, { style: { "--i": i } }, [el("h3", {}, [el("i", { html: ico(icono) }), el("span", { text: titulo })]), ...hijos]);

export function vistaAjustes(app, { alVolver }) {
  const SE = app.sonidos, AU = app.audio;
  const vivos = [];
  const con = (n) => { vivos.push(n); return n; };
  const sonar = () => SE?.sonar("seleccionar");

  // (Fase 52) Los cuatro modos: Ultra rendimiento, Rendimiento, Equilibrado y Calidad.
  const DESC = {
    ultra: "Ultra rendimiento: animaciones cortitas y sencillas, sin desenfoques, brillitos ni transparencias, y los adornos se quedan quietos casi de inmediato. Para teléfonos sencillos.",
    rendimiento: "Rendimiento: menos movimiento y sin brillitos; los adornos descansan pronto. Más batería.",
    equilibrado: "Equilibrado: todo bonito y fluido, cuidando la batería (lo recomendado).",
    calidad: "Calidad: todo al máximo (brillitos, efectos y adornos que se mueven más tiempo). Gasta un poco más.",
  };
  const descModo = el("small", { text: DESC[PREF.modo] || DESC.equilibrado });
  const modo = con(segmentos("Rendimiento", [["ultra", "Ultra rendimiento"], ["rendimiento", "Rendimiento"], ["equilibrado", "Equilibrado"], ["calidad", "Calidad"]], () => (DESC[PREF.modo] ? PREF.modo : "equilibrado"),
    (v) => { poner({ modo: v }); sonar(); descModo.textContent = DESC[v]; aviso({ ultra: "Ultra rendimiento prendido: todo más ligero", rendimiento: "Modo rendimiento: más batería", equilibrado: "Modo equilibrado", calidad: "Modo calidad: todo al máximo" }[v], 2400); }));
  modo.classList.add("cuatro");
  const mov = con(segmentos("Animaciones", [["completo", "Completas"], ["reducido", "Suaves"], ["nada", "Sin movimiento"]], () => PREF.movimiento, (v) => { poner({ movimiento: v }); sonar(); }));
  const tema = con(segmentos("Tema", [["auto", "Como el teléfono"], ["claro", "Claro"], ["oscuro", "Oscuro"]], () => PREF.tema, (v) => { poner({ tema: v }); sonar(); }));
  const tam = con(segmentos("Tamaño", [[0.9, "Chico"], [1, "Normal"], [1.12, "Grande"]], () => PREF.escala, (v) => { poner({ escala: v }); sonar(); }));
  const idioma = con(segmentos("Idioma", [["latam", "Latinoamérica"], ["mx", "México"]], () => (PREF.idioma === "mx" ? "mx" : "latam"), (v) => { poner({ idioma: v }); sonar(); }));

  // Notificaciones: lo que de verdad dice este aparato (y se prenden/apagan de verdad).
  const notiEst = el("small", { text: "Revisando…" });
  let prendidas = false;
  const noti = interruptor("Notificaciones", () => prendidas, async (on) => {
    if (!SRV.conectado()) { aviso("Entra a tu cuenta para recibir notificaciones", 3200); return; }
    try { if (on) await PUSH.prender(); else await PUSH.apagar(); prendidas = on; notiEst.textContent = on ? "Prendidas en este aparato" : "Apagadas en este aparato"; sonar(); }
    catch (e) { aviso(e.message || "No se pudieron cambiar las notificaciones", 4200, "error"); }
  });
  PUSH.estado().then((e) => {
    prendidas = !!e.prendidas;
    noti._pintar();
    notiEst.textContent = !e.soportado ? (e.necesitaInstalar ? "En iPhone: agrégala a tu pantalla de inicio y ábrela desde ahí." : "Este navegador no puede recibir notificaciones.") : !SRV.conectado() ? "Entra a tu cuenta para recibirlas." : prendidas ? "Prendidas en este aparato" : e.permiso === "denied" ? "Bloqueadas: permítelas en los ajustes del teléfono." : "Apagadas en este aparato";
    if (!e.soportado) noti.disabled = true;
  }).catch(() => { notiEst.textContent = "No se pudo revisar."; });

  // (Fase 95) La app de Android nativa: sus permisos, avisos al instante y la ubicación con la app cerrada.
  const permisosN = puede("permisos") ? grupoPermisos(con, sonar) : null;

  const v = el("div.mp-vista.mp-ajustes", {}, [
    el("div.mp-perfil-cab", { style: { "--i": 0 } }, [el("button.mp-volver", { type: "button", html: `${ico("izquierda")}<span>Volver</span>`, onClick: () => alVolver() }), el("h2", { text: "Configuración" })]),
    el("p.mp-aj-intro", { style: { "--i": 1 }, text: "Cómo se ve, se oye y se siente My Love Pages en este aparato." }),
    grupo(2, "rayo", "Rendimiento", [
      el("div.mp-aj-fila.modo", {}, [el("div.mp-aj-t", {}, [el("b", { text: "Modo" }), descModo]), modo]),
    ], ".destacado"),
    grupo(3, "sonido", "Sonidos", [
      fila("Sonidos de la app", "Toques, avisos y mensajitos", con(interruptor("Sonidos de la app", () => SE?.pref.on, (on) => { SE?.ponerPref({ on }); if (on) sonar(); }))),
      fila("Música del editor", "La canción de fondo mientras editas", con(interruptor("Música del editor", () => AU?.pref.on, (on) => AU?.ponerPref({ on })))),
      fila("Vibración", "Al tocar botones (Android)", con(interruptor("Vibración", () => PREF.haptic, (on) => poner({ haptic: on })))),
    ]),
    grupo(4, "animar", "Animaciones", [fila("Movimiento", "Suaves: menos movimiento. Sin movimiento: todo quieto.", mov)]),
    grupo(5, "diseno", "Apariencia", [fila("Tema", "", tema), fila("Tamaño de las letras y botones", "", tam)]),
    grupo(6, "foco", "Abejita y ayudas", [
      fila("Abejita", "Tu compañera en el editor", con(interruptor("Abejita", () => PREF.abeja, (on) => poner({ abeja: on })))),
      fila("Consejos (foquito)", "", con(interruptor("Consejos", () => PREF.ayudas, (on) => poner({ ayudas: on })))),
    ]),
    grupo(7, "texto", "Idioma", [fila("Español de", "", idioma)]),
    grupo(8, "campana", "Notificaciones", [fila("Avisos de tu amorcito", null, noti), notiEst]),
    permisosN,
    grupo(9, "tuerca", "Más", [
      el("button.mp-aj-mas", { type: "button", onClick: () => app.config?.abrir() }, [el("i", { html: ico("herramientas") }), el("span", {}, [el("b", { text: "Ajustes avanzados del editor" }), el("small", { text: "Refresco, calidad, estilo del editor y más" })]), el("i.mp-aj-f", { html: ico("derecha") })]),
      el("div.mp-aj-acerca", {}, [
        el("b", { text: `My Love Pages · versión ${VERSION} · beta · ${{ web: "en la web", apk: "app de Android", nativa: "app nativa" }[donde()]}` }),
        el("small", { text: "La hace una sola persona y todavía está en beta: puede haber errores. ¡Gracias por tu paciencia y tu cariño! ♡" }),
      ]),
    ]),
  ]);
  // Si algo cambia desde otro lado (la ventana avanzada, otro aparato), aquí se ve al momento.
  const quitar = alCambiar(() => { if (!v.isConnected) { quitar(); return; } for (const n of vivos) n._pintar?.(); });
  // (Fase 95) Al volver de los ajustes de Android, cómo quedaron los permisos (y si las notificaciones siguen).
  if (permisosN) {
    const alPermiso = (e) => {
      if (!v.isConnected) { removeEventListener("nativa-permisos", alPermiso); return; }
      permisosN._pintar(e.detail);
      PUSH.estado().then((x) => { prendidas = !!x.prendidas; noti._pintar(); notiEst.textContent = prendidas ? "Prendidas en este aparato" : "Apagadas en este aparato"; }).catch(() => {});
    };
    addEventListener("nativa-permisos", alPermiso);
  }
  return v;
}

/** (Fase 95) «Permisos del teléfono»: cada permiso con su botón, y lo que la app hace con la pantalla apagada. */
function grupoPermisos(con, sonar) {
  let perm = permisos() || {};
  const LISTA = [
    ["notificaciones", "Notificaciones", "Para que te lleguen los avisos de tu amorcito", "notificaciones"],
    ["ubicacion", "Ubicación", "Para el mapa de Nuestros días", "ubicacion"],
    ["ubicacionFondo", "Ubicación todo el tiempo", "Para compartirla con la app cerrada (en Android: «Permitir todo el tiempo»)", "ubicacion-fondo"],
    ["bateria", "Sin límite de batería", "Que Android no duerma la app: los avisos y tu ubicación llegan a tiempo", "bateria"],
    ["camara", "Cámara", "Para tomar fotos en Mensajitos", "camara"],
    ["microfono", "Micrófono", "Para los mensajes de voz", "microfono"],
  ];
  const botones = new Map();
  const filas = LISTA.map(([k, t, d, pedir]) => {
    const b = el("button.mp-aj-permiso", { type: "button", onClick: async () => {
      b.disabled = true; b.textContent = "Pidiendo…";
      const r = await pedirPermiso(pedir);
      pintar(r);
      if (r && !r[k]) aviso(k === "bateria" ? "Puedes quitarle el límite en Ajustes del teléfono → Batería" : "Android no lo permitió: puedes darlo en Ajustes del teléfono", 3600);
      else sonar();
    } });
    botones.set(k, b);
    return fila(t, d, b);
  });
  const fresco = () => { const p = permisos(); if (p && Object.keys(p).length) perm = p; };
  const instante = con(interruptor("Avisos al instante", () => perm.instante, (on) => {
    fresco();
    if (on && !perm.avisos) { aviso("Primero prende «Avisos de tu amorcito» (arriba)", 3200); return; }
    if (nativo("instante", on)) { perm.instante = on; sonar(); }
  }));
  const compartir = con(interruptor("Compartir mi ubicación con la app cerrada", () => perm.compartiendo, async (on) => {
    fresco();
    if (on && !perm.ubicacionFondo) { const r = await pedirPermiso("ubicacion-fondo"); if (r) pintar(r); }
    if (on && !perm.ubicacion) { aviso("Sin permiso de ubicación no se puede compartir", 3200, "error"); return; }
    if (nativo("ubicacionFondo", on)) { perm.compartiendo = on; sonar(); if (on && !perm.ubicacionFondo) aviso("Se comparte mientras la app esté abierta o en segundo plano. Para que siga al reiniciar el teléfono, permite la ubicación «todo el tiempo».", 5200); }
  }));
  function pintar(p) {
    if (p && typeof p === "object" && Object.keys(p).length) perm = p;
    for (const [k, b] of botones) { const on = !!perm[k]; b.textContent = on ? "Permitido" : "Permitir"; b.classList.toggle("on", on); b.disabled = on; }
    instante._pintar(); compartir._pintar();
  }
  pintar();
  const g = grupo(9, "candado", "Permisos del teléfono", [
    ...filas,
    fila("Avisos al instante", "Te avisa en cuanto te escriben (deja una notificación fija). Usa un poquito más de batería.", instante),
    fila("Compartir mi ubicación con la app cerrada", "Para el mapa y los avisos de llegar y salir de un lugar. Deja una notificación fija.", compartir),
    el("div.mp-aj-botones", {}, [
      el("button.mp-aj-permiso", { type: "button", text: "Probar un aviso", onClick: () => { if (!perm.notificaciones) { aviso("Primero permite las notificaciones", 3000); return; } probarAvisoNativo(); sonar(); } }),
      el("button.mp-aj-permiso", { type: "button", text: "Ajustes del teléfono", onClick: () => pedirPermiso("ajustes").then(pintar) }),
    ]),
  ]);
  g._pintar = pintar;
  return g;
}
