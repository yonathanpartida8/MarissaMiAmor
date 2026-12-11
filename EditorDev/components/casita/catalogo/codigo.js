/**
 * (Fase 90) TUS OBJETOS DE CÓDIGO EN LA CASITA: los .html y .svg de `assets/objetos-codigo/<lugar>/` salen en
 * «Acomodar» como objetos de verdad: se ponen, se mueven, se voltean, se tiran, se rompen según su material, se
 * levantan, brillan y se ven en el cuarto en 3D.
 *
 *   · La lista sale de `assets/objetos-codigo/indice.json` (la arma la acción de GitHub o
 *     `node herramientas/objetos-codigo.mjs`). Cómo se leen los nombres: codigo-nombres.js.
 *   · Un .html corre VIVO dentro del objeto, en un marco AISLADO (sandbox sin «allow-same-origin»: no puede tocar la
 *     casita, tus datos ni nada de la página), con el fondo transparente y del tamaño del objeto. Sólo corre mientras
 *     se ve (lo que sale de la pantalla se apaga) y en gráficos bajos se queda en su foto.
 *   · Su foto (para el cuarto en 3D, la miniatura de «Acomodar» y mientras carga) la saca el mismo objeto: un ayudante
 *     chiquito dentro del marco copia lo que dibujó (con sus <canvas>) y la manda como imagen. Nunca se mete como HTML
 *     en la casita: sólo como imagen.
 *   · Un .svg es su dibujo (con sus animaciones de CSS o SMIL).
 *   · La física según su material (vidrio, decoración, mueble) usa la de siempre (fisica.js): frágil, se patea, se
 *     vuelca, pesado…
 *   · Se entera de lo que pasa: <html data-on="si|no" data-noche="si|no" data-toque> y el evento «casita».
 */
import { CATALOGO } from "./index.js";
import { CARPETAS, claveCorta } from "./codigo-nombres.js";
import { rutaAUrl } from "../../../assets/biblioteca.js";

const MAX_OBJETOS = 80, MAX_VIVOS = 24, MAX_TEXTO = 2_000_000;
const sinMov = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── El ayudante que va dentro de cada marco ─────────────────────────────────────────────────────────────────
   Avisa cuando cargó, recibe el estado (prendido, noche, toque) y saca la foto de lo que dibujó (un SVG con
   foreignObject, con los <canvas> convertidos en imagen). Todo por postMessage: no ve nada de afuera. */
const AYUDANTE = `<script>(function(){
var P=parent,H=document.documentElement;
function avisa(m){try{P.postMessage(m,"*")}catch(e){}}
function foto(id){try{
var W=innerWidth||300,Hh=innerHeight||300,cl=H.cloneNode(true),oc=document.querySelectorAll("canvas"),cc=cl.querySelectorAll("canvas");
for(var i=0;i<oc.length&&i<cc.length;i++){try{var r=oc[i].getBoundingClientRect(),im=document.createElement("img");im.src=oc[i].toDataURL("image/png");im.setAttribute("style",(cc[i].getAttribute("style")||"")+";width:"+r.width+"px;height:"+r.height+"px");if(cc[i].className)im.setAttribute("class",cc[i].className);if(cc[i].id)im.id=cc[i].id;cc[i].parentNode.replaceChild(im,cc[i]);}catch(e){}}
var q=cl.querySelectorAll("script,iframe,video,audio,object,embed,link[rel=stylesheet]");for(var j=0;j<q.length;j++)q[j].parentNode.removeChild(q[j]);
var x=new XMLSerializer().serializeToString(cl);
avisa({casitaFoto:id,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+Hh+'"><foreignObject x="0" y="0" width="'+W+'" height="'+Hh+'">'+x+'</foreignObject></svg>',w:W,h:Hh});
}catch(e){avisa({casitaFoto:id,error:String(e)})}}
var t0=0;
addEventListener("message",function(ev){var m=ev.data||{};if(ev.source!==P)return;
if(m.casita==="foto")foto(m.id);
else if(m.casita==="estado"){H.setAttribute("data-on",m.on?"si":"no");H.setAttribute("data-noche",m.noche?"si":"no");if(m.toque){H.setAttribute("data-toque","");clearTimeout(t0);t0=setTimeout(function(){H.removeAttribute("data-toque")},450);}
try{dispatchEvent(new CustomEvent("casita",{detail:{on:!!m.on,noche:!!m.noche,toque:!!m.toque}}))}catch(e){}}});
H.setAttribute("data-on","si");
function listo(){setTimeout(function(){avisa({casitaListo:1})},40)}
if(document.readyState==="complete")listo();else addEventListener("load",listo);
})();<\/script>`;

/** El .html del objeto, listo para su marco: con su <base> (para sus imágenes), fondo transparente y el ayudante. */
function paginaDe(texto, ruta) {
  const base = new URL(rutaAUrl(ruta.replace(/[^/]+$/, "")), location.href).href;
  const cabeza = `<base href="${base.replace(/"/g, "%22")}"><meta name="color-scheme" content="light"><style>html,body{background:transparent;margin:0;width:100%;height:100%;overflow:hidden}</style>${AYUDANTE}`;
  const t = String(texto || "");
  if (/<head[^>]*>/i.test(t)) return t.replace(/<head[^>]*>/i, (m) => m + cabeza);
  if (/<html[^>]*>/i.test(t)) return t.replace(/<html[^>]*>/i, (m) => m + "<head>" + cabeza + "</head>");
  return `<!doctype html><html><head>${cabeza}</head><body>${t}</body></html>`;
}

const TEXTOS = new Map();
function textoDe(ruta) {
  if (!TEXTOS.has(ruta)) TEXTOS.set(ruta, fetch(rutaAUrl(ruta), { cache: "no-cache" }).then((r) => (r.ok ? r.text() : "")).then((t) => (t.length > MAX_TEXTO ? "" : t)).catch(() => ""));
  return TEXTOS.get(ruta);
}

/** Un marco aislado (sólo scripts: sin acceso a la casita, sin ventanas nuevas, sin navegar la página). */
function marco(d, html, clase) {
  const f = document.createElement("iframe");
  f.className = clase;
  f.setAttribute("sandbox", "allow-scripts");
  f.setAttribute("title", d.n);
  f.setAttribute("aria-hidden", "true");
  f.setAttribute("tabindex", "-1");
  f.setAttribute("scrolling", "no");
  f.style.cssText = `width:${d.w}px;height:${d.h}px;border:0;background:transparent;color-scheme:light;pointer-events:none`;
  f.srcdoc = html;
  return f;
}

/* ── Mensajes de los marcos (sólo se escucha a los nuestros) ── */
const DE_MARCO = new Map();   // contentWindow → { listo(), foto(datos) }
let oyendo = false;
function oir() {
  if (oyendo) return;
  oyendo = true;
  addEventListener("message", (ev) => {
    const q = DE_MARCO.get(ev.source), m = ev.data;
    if (!q || !m || typeof m !== "object") return;
    if (m.casitaListo) q.listo?.();
    else if (m.casitaFoto != null) q.foto?.(m);
  });
}

/** De la foto (SVG con su dibujo) a una imagen PNG nítida. Si el navegador no deja, la foto tal cual (marcada). */
function aImagen(url, w, h) {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      try {
        const k = 2, cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        const cx = cv.getContext("2d");
        cx.drawImage(im, 0, 0, cv.width, cv.height);
        ok({ url: cv.toDataURL("image/png"), w, h });
      } catch (e) { ok({ url, w, h, sucia: true }); }
    };
    im.onerror = () => ok(null);
    im.src = url;
  });
}

/** Pide la foto a un marco (que ya cargó). */
function pedirFoto(f, espera = 0) {
  return new Promise((ok) => {
    const q = DE_MARCO.get(f.contentWindow) || {};
    const id = Math.random().toString(36).slice(2);
    const fin = setTimeout(() => ok(null), 3500);
    q.foto = (m) => {
      if (m.casitaFoto !== id) return;
      clearTimeout(fin);
      if (!m.svg || m.svg.length > 4_000_000) return ok(null);
      ok("data:image/svg+xml;charset=utf-8," + encodeURIComponent(m.svg));
    };
    DE_MARCO.set(f.contentWindow, q);
    setTimeout(() => { try { f.contentWindow.postMessage({ casita: "foto", id }, "*"); } catch (e) { ok(null); } }, espera);
  });
}

/* ── Las fotos: una por objeto (para el 3D, la miniatura y mientras carga lo vivo) ── */
const FOTOS = new Map();   // k → { url, w, h, sucia }
let alFoto = () => {};
const fila = [];
let sacando = 0;
function sacarFoto(d) {
  fila.push(d);
  bombear();
}
function bombear() {
  while (sacando < 2 && fila.length) {
    const d = fila.shift();
    sacando++;
    fotoDe(d).then((v) => { if (v) { FOTOS.set(d.k, v); alFoto(d.k); } }).finally(() => { sacando--; bombear(); });
  }
}
async function fotoDe(d) {
  const c = d.codigo;
  if (c.tipo === "svg") return aImagen(rutaAUrl(c.ruta), d.w, d.h);
  const texto = await textoDe(c.ruta);
  if (!texto) return null;
  oir();
  // Escondido pero dentro de la pantalla (fuera de ella, el navegador lo duerme y no dibuja).
  const caja = document.createElement("div");
  caja.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;overflow:visible;opacity:.001;pointer-events:none;z-index:-1";
  const f = marco(d, paginaDe(texto, c.ruta), "ca-codigo-foto");
  caja.append(f);
  document.body.append(caja);
  try {
    const cargo = await new Promise((ok) => {
      const fin = setTimeout(() => ok(false), 6000);
      DE_MARCO.set(f.contentWindow, { listo: () => { clearTimeout(fin); ok(true); } });
    });
    if (!cargo) return null;
    // Un ratito para que dibuje (su canvas, su primera animación).
    const svg = await pedirFoto(f, 650);
    return svg ? await aImagen(svg, d.w, d.h) : null;
  } finally { DE_MARCO.delete(f.contentWindow); caja.remove(); }
}

/* ── Lo vivo: el marco con el .html dentro del objeto, sólo mientras se ve ── */
const VIVOS = new Map();   // id del objeto → { f, d, listo }
let vistos = null, estadoDe = () => ({}), bajos = () => false;
function observador() {
  if (vistos || typeof IntersectionObserver !== "function") return vistos;
  vistos = new IntersectionObserver((xs) => {
    for (const x of xs) {
      const caja = x.target, n = caja.parentElement, id = n?.dataset.id;
      if (!id) continue;
      if (x.isIntersecting) { clearTimeout(caja._apaga); encender(caja, n, id); }
      else { clearTimeout(caja._apaga); caja._apaga = setTimeout(() => apagar(caja, n, id), 1500); }
    }
  }, { rootMargin: "160px" });
  return vistos;
}
/** Lo vivo de un objeto que ya no está en la casa (se quitó, se rompió, se cerró la casita) se olvida. */
function podar() { for (const [id, v] of [...VIVOS]) if (!v.f.isConnected) { VIVOS.delete(id); DE_MARCO.delete(v.f.contentWindow); } }
async function encender(caja, n, id) {
  const d = caja._d;
  podar();
  if (!d || VIVOS.has(id) || VIVOS.size >= MAX_VIVOS || bajos()) return;
  const texto = await textoDe(d.codigo.ruta);
  if (!texto || !caja.isConnected || VIVOS.has(id)) return;
  oir();
  const f = marco(d, paginaDe(texto, d.codigo.ruta), "ca-codigo-vivo");
  const v = { f, d, listo: false };
  VIVOS.set(id, v);
  caja.prepend(f);
  DE_MARCO.set(f.contentWindow, {
    listo: () => {
      v.listo = true;
      n.classList.add("codigo-vivo");
      mandar(id, false);
      // Su foto de verdad, ya en la pantalla (lo que dibuja con su tiempo): la del 3D y la miniatura se ponen al día.
      if (!FOTOS.get(d.k)?.viva) setTimeout(() => { if (!f.isConnected) return; pedirFoto(f).then((s) => s && aImagen(s, d.w, d.h)).then((im) => { if (im) { FOTOS.set(d.k, { ...im, viva: true }); alFoto(d.k); } }); }, 1200);
    },
  });
}
function apagar(caja, n, id) {
  const v = VIVOS.get(id);
  if (!v || v.f.parentElement !== caja) return;
  VIVOS.delete(id);
  DE_MARCO.delete(v.f.contentWindow);
  v.f.remove();
  n?.classList.remove("codigo-vivo");
}
/** Le cuenta al objeto vivo cómo está (prendido, de noche) y si lo acaban de tocar. */
function mandar(id, toque) {
  const v = VIVOS.get(id);
  if (!v?.listo) return;
  try { v.f.contentWindow.postMessage({ casita: "estado", ...estadoDe(id), toque: !!toque }, "*"); } catch (e) { /* nada */ }
}

/** La casita le avisa: cómo saber el estado de un objeto y si los gráficos van bajos. Regresa lo que se le puede pedir. */
export function conectarCodigo({ estado, graficosBajos, foto }) {
  if (estado) estadoDe = estado;
  if (graficosBajos) bajos = graficosBajos;
  if (foto) alFoto = foto;
  return {
    /** Lo tocaron (o cambió de estado): que se entere. */
    avisar: (id, toque = false) => mandar(id, toque),
    /** Cambió algo de todos (la noche): que todos se enteren. */
    avisarTodos: () => { for (const id of VIVOS.keys()) mandar(id, false); },
    /** Apagar todo lo vivo (al cerrar la casita). */
    apagarTodo: () => { for (const [id, v] of [...VIVOS]) { const caja = v.f.parentElement; if (caja) apagar(caja, caja.parentElement, id); else VIVOS.delete(id); } },
  };
}

/* ── El dibujo de siempre: su foto (o un cartelito lindo mientras sale) ── */
function arteDe(d) {
  const w = d.w, h = d.h, F = FOTOS.get(d.k);
  const url = d.codigo.tipo === "svg" ? rutaAUrl(d.codigo.ruta) : F?.url;
  if (url) return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><image class="cod-foto" href="${url.replace(/"/g, "%22")}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/></svg>`;
  const r = Math.min(18, w / 5, h / 5), c = d.codigo.brillo || "#ff9ec7";
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="codg-${d.k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient></defs><rect class="cod-espera" x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${r}" fill="url(#codg-${d.k})" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/><path d="M${w / 2} ${h / 2 - 12}c1.6 7 4 9.4 11 11-7 1.6-9.4 4-11 11-1.6-7-4-9.4-11-11 7-1.6 9.4-4 11-11z" fill="${c}"/></svg>`;
}

/* ── El catálogo ── */
let cargando = null;
/** Busca tus objetos de código (una sola vez) y los pone en el catálogo. Regresa cuántos hay. */
export function cargarCodigo() {
  return (cargando ||= (async () => {
    let objs = [];
    try { const r = await fetch(rutaAUrl("assets/objetos-codigo/indice.json"), { cache: "no-cache" }); if (r.ok) objs = (await r.json()).objetos || []; } catch (e) { /* sin lista */ }
    let n = 0;
    for (const o of objs.slice(0, MAX_OBJETOS)) { try { if (registrar(o)) n++; } catch (e) { /* ése no */ } }
    return n;
  })());
}

/** Un objeto de código en el catálogo, con la física de su material. */
function registrar(o) {
  const C = CARPETAS[o.carpeta];
  if (!C || !o.ruta || !/^assets\/objetos-codigo\//.test(o.ruta) || !/\.(html?|svg)$/i.test(o.ruta)) return false;
  const w = Math.max(12, Math.min(420, +o.ancho || 100)), h = Math.max(12, Math.min(320, +o.alto || 100));
  const capa = o.capa === "pared" || C.capa === "pared" ? "pared" : "piso";
  const k = claveCorta("cod", o.id);   // (corta: el servidor guarda hasta 24 letras del tipo)
  const material = ["vidrio", "decoracion", "mueble"].includes(o.material) ? o.material : "decoracion";
  const tipo = /\.svg$/i.test(o.ruta) ? "svg" : "html";
  const d = {
    k, n: String(o.nombre || "Mi objeto").slice(0, 40), cat: C.cat, capa, w, h, propio: true, ya34: true,
    codigo: { ruta: o.ruta, tipo, material, brillo: o.brillo || null },
    y: capa === "pared" ? 300 : 505, al: "codigo", noGira: true,
  };
  // La física de su material (la de siempre: fisica.js e index.js).
  const chico = h <= 120 && w <= 100, alto = h > w * 1.25;
  if (material === "vidrio") { d.fragil = "vidrio"; if (chico) { d.portatil = true; d.noEstorba = true; } }
  else if (material === "decoracion") { d.fragil = "talavera"; if (chico) { d.portatil = true; d.noEstorba = true; } else if (alto) d.volcable = true; }
  else { d.pesado = true; if (h > w * 1.6) d.volcable = true; if (o.encima != null) d.tope = Math.max(0, Math.min(h - 8, +o.encima)); }
  // Brilla: con su color (y de noche alumbra alrededor mientras esté prendido).
  if (o.brillo) d.brilla = { x: w / 2, y: Math.round(h * 0.45), r: Math.round(Math.max(90, Math.max(w, h) * 1.15)), c: o.brillo, propio: "!apagado" };
  d.arte = () => arteDe(d);
  d.vista = () => { const F = FOTOS.get(k); return F ? { url: F.url, w, h } : null; };
  // Lo vivo (sólo los .html): su marco va encima del dibujo; el brillito del vidrio, encima de todo.
  d.dom = () => {
    const caja = document.createElement("div");
    caja.className = "ca-codigo";
    caja._d = d;
    if (material === "vidrio") caja.append(Object.assign(document.createElement("i"), { className: "cod-destello" }));
    if (tipo === "html") requestAnimationFrame(() => { if (caja.isConnected) observador()?.observe(caja); });
    return caja;
  };
  CATALOGO[k] = d;
  sacarFoto(d);
  return true;
}

/** La foto de un objeto de código (para quien la necesite: los pedacitos al romperse, por ejemplo). */
export const fotoCodigo = (k) => FOTOS.get(k) || null;
export const sinMovimiento = sinMov;
