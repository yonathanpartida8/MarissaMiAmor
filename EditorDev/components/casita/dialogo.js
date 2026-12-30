/**
 * LOS DIÁLOGOS (Fase 128): lo que dicen los monitos se ESCRIBE en su globito mientras lo dicen, con su propia voz.
 *
 *   · LA VOZ. Cada sílaba del texto suena (sonidos.js → silaba): su vocal con la forma de la boca de esa vocal y su
 *     consonante antes. Cada monito tiene la suya (grave, suave o agudita, más la de cada muñeco), se escoge en el
 *     Vestidor y la oyen los dos. Las preguntas suben al final, lo que se grita sube y va fuerte, lo triste baja, «te
 *     amo» va despacito, y en la cama (o si el otro está dormido) susurran: puro aire.
 *   · EL GLOBITO. Las letras salen al paso de la voz (se detiene en las comas y los puntos), sin que el globito cambie
 *     de tamaño, y su forma dice cómo lo dijo: normal, grito, susurro, pensamiento, triste o de amor.
 *   · LA BOCA. Se abre con cada sílaba, con la emoción de lo que dice; al terminar de hablar se queda quieto (antes
 *     seguía «hablando» mientras el globito estuviera ahí).
 *   · Lo mismo dicho muchas veces cansa: las frases de siempre tienen otras formas de decirse (VARIAS).
 *   · En el cuarto en 3D los globitos van arriba de su cabeza (vista3d.js les hace su lugar).
 *
 * Todo es TEXTO (textContent): lo que se escriba en un mensajito nunca se interpreta.
 */
import { el } from "../ui.js";
import { enCuarto, inicioDe } from "./cuartos.js";
import { sinMovimiento as reducido } from "../transiciones.js";

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), elige = (l) => l[Math.floor(Math.random() * l.length)];

/** Las voces que se pueden escoger (Vestidor → Voz). */
export const VOCES = [["auto", "La suya"], ["grave", "Grave"], ["suave", "Suave"], ["aguda", "Agudita"], ["calla", "Sin voz"]];
const TONO = { grave: [148, 0.94], suave: [208, 1.06], aguda: [272, 1.16] };
const DE_ESTILO = { muneco: [152, 0.95], muneca: [250, 1.14], florecita: [286, 1.2] };

/** Otras formas de decir lo de siempre (la primera es la original). */
const VARIAS = {
  "¡Qué rico!": ["¡Qué rico!", "Mmm… delicioso", "Esto sabe a gloria", "¡Te quedó buenísimo!"],
  "Está vacío": ["Está vacío", "Mmm… no hay nada", "Aquí no hay nada"],
  "Listo, ya está limpiecito": ["Listo, ya está limpiecito", "Así ya se ve más bonito", "Ya quedó, sin un polvito"],
  "¡Quedó rechinando de limpio!": ["¡Quedó rechinando de limpio!", "¡Mira nada más cómo brilla!", "Ahora sí se respira rico"],
  "Aquí no hay polvito": ["Aquí no hay polvito", "Aquí ya está limpio", "Ni una pelusita por aquí"],
  "¡Sin polvito!": ["¡Sin polvito!", "Como nuevo", "Ya brilla otra vez"],
  "¡Bailemos!": ["¡Bailemos!", "¿Me concedes esta pieza?", "Ven, baila conmigo"],
  "¡Salud!": ["¡Salud!", "¡Salud, mi amor!", "¡Salud, corazón!"],
  "¡Aquí la dejo!": ["¡Aquí la dejo!", "La dejo aquí tantito", "Aquí se queda"],
  "Ya está ocupado": ["Ya está ocupado", "Ese lugar ya tiene dueño"],
  "¡Provecho, amor!": ["¡Provecho, amor!", "Buen provecho, mi vida", "¡A comer, que se enfría!"],
  "¡Wiii!": ["¡Wiii!", "¡Más alto!", "¡Uy, qué rico airecito!"],
};

/** Cómo se dice algo, por lo que dice. */
export function emocionDe(t) {
  if (/^[\s.…]+$/.test(t) || /^(…|mmm+)/i.test(t)) return "piensa";
  if (/\bte amo\b|\bmi (amor|vida|cielo)\b|\bcorazón\b|besito|muak/i.test(t)) return "amor";
  if (/^¡?\s*(a+y|a+uch|u+y|cuidado|oye|e+y|wi+|a+h|achú|achís)/i.test(t) || /!{2,}|¡[^!]*!.*¡/.test(t)) return "grito";
  if (/perd[oó]n|triste|te extra[ñn]|l[áa]stima|me aburro|ya no hay|me duele/i.test(t)) return "triste";
  if (/\?\s*$/.test(t)) return "pregunta";
  return /!/.test(t) ? "feliz" : "normal";
}
/* La carita con la boca abierta y cerrada, según lo que siente al decirlo. */
const BOCAS = { normal: ["habla", "normal"], pregunta: ["habla", "normal"], feliz: ["feliz", "sonriente"], amor: ["enamorado", "sonriente"], grito: ["sorpresa", "habla"], triste: ["habla", "triste"], susurro: ["come", "medio"], piensa: ["come", "normal"] };
const RITMO = { normal: 36, pregunta: 37, feliz: 33, amor: 46, grito: 27, triste: 50, susurro: 48, piensa: 70 };

const VOCAL = /[aeiouáéíóúü]/i, SIN_ACENTO = { á: "a", é: "e", í: "i", ó: "o", ú: "u", ü: "u" };
/** Las sílabas de un texto: { i: dónde empieza, v: su vocal, con: su consonante, fuerte: con acento }. */
export function silabas(t) {
  const L = []; let con = "", ini = -1;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i].toLowerCase();
    if (VOCAL.test(ch)) {
      let v = SIN_ACENTO[ch] || ch, fuerte = ch in SIN_ACENTO && ch !== "ü", n = 1;
      // («qu» y «gu» no suenan la u; los diptongos son una sola sílaba.)
      if (v === "u" && /[qg]$/.test(con) && /[eiéí]/i.test(t[i + 1] || "")) { con = con.slice(-1); continue; }
      while (VOCAL.test(t[i + n] || "") && n < 3) { const b = t[i + n].toLowerCase(), w = SIN_ACENTO[b] || b; if ("aeo".includes(v) && "aeo".includes(w)) break; if ("iu".includes(v)) v = w; if (b in SIN_ACENTO && b !== "ü") fuerte = true; n++; }
      L.push({ i: ini < 0 ? i : ini, v, con, fuerte }); con = ""; ini = -1; i += n - 1;
    } else if (/[a-zñ]/.test(ch)) { if (ini < 0) ini = i; con = (con + ch).slice(-2); if (/m{3}/i.test(t.slice(i - 2, i + 1))) { L.push({ i: ini, v: "m", con: "", fuerte: false, largo: true }); con = ""; ini = -1; } } else { con = ""; ini = -1; }
  }
  return L;
}

export class Dialogo {
  constructor(j) { this.j = j; this.ultimo = 0; }
  /** La voz de un monito: [tono, tamaño de la boca] o null si está sin voz. */
  vozDe(m) {
    const j = this.j, k = j.vozDe?.(m === j.yo ? j.yoUsuario : j.parejaUsuario) || "auto";
    if (k === "calla") return null;
    if (TONO[k]) return TONO[k];
    const e = m.ropa?.estilo;
    if (DE_ESTILO[e]) { const [hz, t] = DE_ESTILO[e], otro = m === j.yo ? j.suyo : j.yo; return otro?.ropa?.estilo === e && m === j.suyo ? [hz * 1.1, t * 1.03] : [hz, t]; }
    return m === j.yo ? [206, 1.05] : [236, 1.1];
  }
  /** ¿Se oye? (en el cuarto que se ve) y de qué lado de la pantalla. */
  _donde(m) {
    const j = this.j, c = enCuarto(m.gx).c;
    if (c !== j.vistaCuarto) return null;
    if (j.vista3d?.abierta) return 0;
    const v = j.vistaN; if (!v?.clientWidth) return 0;
    const px = ((m.gx - inicioDe(c)) * j.k - v.scrollLeft) / v.clientWidth;
    return px < -0.35 || px > 1.35 ? null : lim((px - 0.5) * 1.1, -0.6, 0.6);
  }
  /** ¿Susurra? En la cama, o si su amorcito duerme cerquita. */
  _bajito(m) { const j = this.j, o = m === j.yo ? j.suyo : j.yo; return m.accion === "dormido" || (o?.accion === "dormido" && !j.solo && enCuarto(o.gx).c === enCuarto(m.gx).c && Math.abs(o.gx - m.gx) < 420); }
  /**
   * `m` dice `texto`: sale su globito, se va escribiendo y se oye. `ms`: lo que se queda (cuando menos). `op.como`: cómo lo
   * dice (si no, sale del texto); `op.tal`: sin cambiarlo por otra forma de decirlo. Devuelve una promesa: cuando termina de hablar.
   */
  decir(m, texto, ms = 4200, op = {}) {
    const j = this.j;
    let t = String(texto ?? "");
    if (!m?.globos || !t.trim()) return Promise.resolve();
    if (!op.tal && VARIAS[t]) t = elige(VARIAS[t]);
    let como = op.como || emocionDe(t);
    const bajito = op.bajito ?? this._bajito(m); if (bajito && como !== "piensa" && como !== "grito") como = como === "amor" ? "amor" : "susurro";
    this.termina(m);
    // El globito: el texto entero desde el principio (lo que falta, invisible): así nunca cambia de tamaño al escribirse.
    const b = el("div.ca-globito.g-" + como + (bajito ? ".bajito" : ""), {}, [el("span.lee", { text: t })]), S = [];
    for (const p of t.split(/(te amo)/i)) { if (!p) continue; const dicho = el("span.dicho" + (/^te amo$/i.test(p) ? ".teamo" : ""), { "aria-hidden": "true" }), falta = el("span.falta", { "aria-hidden": "true", text: p }); b.append(dicho, falta); S.push([dicho, falta, p]); }
    if (como === "piensa") b.append(el("i.nubes", { "aria-hidden": "true" }));
    m.globos.append(b); this._lugar(m); this._sinEncimar(m, b);
    j.reacciones?.habla(m, t);
    while (m.globos.children.length > 3) m.globos.firstElementChild.remove();
    j.vista3d?.globos?.();
    const quieto = reducido(), sil = silabas(t), voz = this.vozDe(m), pan = this._donde(m);
    // Cuándo sale cada letra: parejo, con sus pausas en las comas y los puntos (y lo muy largo, más aprisa).
    const T = new Float32Array(t.length + 1), paso = RITMO[como] || 36; let a = 0;
    for (let i = 0; i < t.length; i++) { T[i] = a; a += paso; const c = t[i], sig = t[i + 1]; if (c === "…") a += 260; else if (sig === undefined || sig === " ") a += c === "," || c === ":" ? 110 : /[.!?]/.test(c) && sig ? 210 : 0; }
    const k = a > 3400 ? 3400 / a : 1, dura = a * k; T[t.length] = a;
    const H = { m, b, como, hasta: 0, fin: null }; m._dialogo = H; b.classList.add("hablando");
    const pon = (n) => { let q = n; for (const [d, f, p] of S) { const x = lim(q, 0, p.length); if (d.textContent.length !== x) { d.textContent = p.slice(0, x); f.textContent = p.slice(x); } q -= p.length; } };
    if (quieto) pon(t.length);
    const t0 = performance.now(); let is = 0, ib = 0, ultS = -1e9, ultB = 0, visto = -1, abre = false;
    const promesa = new Promise((ok) => {
      const acaba = () => {
        if (H.listo) return; H.listo = true; clearTimeout(H.t); pon(t.length); b.classList.remove("hablando"); if (m._dialogo === H) m._dialogo = null; this._boca(m, null);
        const queda = Math.max(ms - (performance.now() - t0), como === "piensa" ? 900 : 1500 + Math.min(2200, t.length * 22));
        setTimeout(() => { b.classList.add("se-va"); setTimeout(() => b.remove(), 320); }, queda);
        ok();
      };
      H.fin = acaba;
      const tic = () => {
        if (!j.vivo || !b.isConnected) { acaba(); return; }
        const x = performance.now() - t0; let n = 0; while (n < t.length && T[n] * k <= x) n++;
        if (n !== visto && !quieto) { visto = n; pon(n); }
        // La sílaba que toca (si va muy aprisa, se salta alguna: nunca se enciman).
        // (El sonido se deja apuntado un poquito antes, en el reloj del audio: así va parejo aunque el teléfono se atore.)
        while (is < sil.length && T[sil[is].i] * k <= x + 190) {
          const s = sil[is++], en = T[s.i] * k; if (en - ultS < 62 || x - en > 120) continue; ultS = en;
          if (voz && pan != null) this._suena(voz, s, is, sil.length, como, bajito, t, m === j.yo ? 1 : 0.85, pan, Math.max(0, en - x));
        }
        let toca = null; while (ib < sil.length && T[sil[ib].i] * k <= x) toca = sil[ib++];
        if (toca) { abre = true; ultB = x; this._boca(m, como, true, toca.v); } else if (abre && x - ultB > 66) { abre = false; this._boca(m, como, false); }
        if (x >= dura) { acaba(); return; }
        H.t = setTimeout(tic, 34);
      };
      tic();
    });
    if (!voz && pan != null) j.sonar("pop", { volumen: 0.4 });
    if (como === "amor") promesa.then(() => { if (j.vivo && b.isConnected && pan != null && Math.random() < 0.7) j.particulas?.("corazon", { gx: m.gx, y: m.y - (m.mueble ? 104 : 152) }, 0, -6, 1); });
    this.ultimo = t0; this.quien = m;
    return promesa;
  }
  /** Dónde va el globito: arriba de su cabeza de verdad. Sentado o acostado se mide su monito de bulto (acostado, del lado
   *  de la almohada); de pie, donde siempre. */
  _lugar(m) {
    const g = m.globos, j = this.j; if (g.parentNode !== m.n) return;
    const n = m._img3d; if (!m._3d || !n?.isConnected) { g.style.left = g.style.bottom = ""; return; }
    const A = m.n.getBoundingClientRect(), B = n.getBoundingClientRect(), s = (j.k || 1) * (parseFloat(m.n.style.getPropertyValue("--prof")) || 1) * (m.alto || 1); if (!B.width || !s) return;
    let x = B.left + B.width / 2; if (m.accion === "dormido") { const izq = (m._3dUlt?.[0]?.rodar || -90) < 0; x = B.left + B.width * ((izq !== !!m._3d.r.o.f) ? 0.2 : 0.8); }
    g.style.left = ((x - A.left - A.width / 2) / s).toFixed(1) + "px"; g.style.bottom = Math.max(40, (A.bottom - B.top) / s + 3).toFixed(1) + "px";
  }
  /** Si están pegaditos, el globito nuevo sube hasta no tapar el del otro. */
  _sinEncimar(m, b) {
    const o = m === this.j.yo ? this.j.suyo : this.j.yo, otros = [...(o?.globos?.children || [])].filter((x) => x.classList.contains("ca-globito")); if (!otros.length) return;
    const A = b.getBoundingClientRect(), e = A.height / (b.offsetHeight || 1) || 1; let sube = 0;
    for (const x of otros) { const B = x.getBoundingClientRect(); if (A.left < B.right + 3 && A.right > B.left - 3 && A.top - sube < B.bottom + 5 && A.bottom - sube > B.top - 5) sube = Math.max(sube, A.bottom - B.top + 7); }
    if (sube) b.style.marginBottom = (sube / e).toFixed(1) + "px";
  }
  /** Una sílaba, entonada: por dónde va la frase, si pregunta, si lleva acento y cómo lo dice. */
  _suena([hz0, timbre], s, i, n, como, bajito, t, vol, pan, en = 0) {
    const u = n > 1 ? (i - 1) / (n - 1) : 0, preg = /\?\s*$/.test(t), excl = /!/.test(t);
    let k = 1.07 - 0.15 * u, k2 = 0.965;
    if (preg && u > 0.66) { k += (u - 0.66) * 0.95; k2 = 1.12; }
    if (como === "grito") { k = 1.32 - 0.22 * u; k2 = 0.88; } else if (excl) k += 0.1 * Math.sin(Math.PI * Math.min(1, u * 1.3));
    if (como === "amor") { k = 0.96 + 0.07 * Math.sin(u * Math.PI * 1.6); k2 = 0.95; }
    if (como === "triste") { k = 0.93 - 0.14 * u; k2 = 0.92; }
    if (como === "piensa") { k = 0.9; k2 = 1.04; }
    if (s.fuerte) k *= 1.09;
    k *= 0.975 + Math.random() * 0.05;
    this.j.son.silaba?.({ v: s.v, con: s.con, hz: hz0 * k, hz2: hz0 * k * k2, timbre, ms: s.largo ? 260 : como === "amor" || bajito ? 118 : como === "grito" ? 84 : i === n ? 125 : 92, volumen: vol * (bajito ? 0.5 : como === "grito" ? 0.95 : 0.7) * (s.fuerte ? 1.12 : 1), aire: bajito ? 0.86 : como === "amor" ? 0.2 : 0.05, pan, en });
  }
  /** La boca: abierta con la sílaba, cerrada entre una y otra (de pie la pone animador.js; sentado se vuelve a dibujar). */
  _boca(m, como, abre = false, v = "a") {
    const par = como && BOCAS[como]; m._habla = par ? (abre ? (v === "o" || v === "u" ? "come" : par[0]) : par[1]) : null;
    const j = this.j; if (par && (como === "feliz" || como === "amor") && abre) m._habla = par[0];
    if (m._3d && !m._3dOcupado && m._3dUlt && (m.accion === "banando" || m.accion === "columpio")) { try { j._cuadro3d(m, ...m._3dUlt); } catch (e) { /* nada */ } }
  }
  /** Que termine de escribirse ya lo que estaba diciendo. */
  termina(m) { m?._dialogo?.fin?.(); }
  /** ¿Está hablando ahorita? */
  habla(m) { return !!m?._dialogo; }
  /** ¿Hay alguien hablando, o con su globito puesto? */
  ocupados() { const j = this.j; return [j.yo, j.suyo].some((m) => m?._dialogo || [...(m?.globos?.children || [])].some((b) => !b.classList.contains("se-va"))); }
  /** Probar una voz (el Vestidor). */
  prueba(m) { return this.decir(m, elige(["Hola, mi amor", "¿Así te gusta cómo hablo?", "Qué bonito es estar aquí contigo"]), 2600, { tal: true }); }
}
