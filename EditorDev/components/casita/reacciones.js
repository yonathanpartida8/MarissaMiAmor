/**
 * (Fase 126) EL MUNDO TE CONTESTA: lo que pasa alrededor cuando alguien toca, prende, abraza, pasa cerca…
 *
 *   · Las COSAS responden según de qué son (lo dicen sus mapas PBR, no una lista): lo blandito se hunde y regresa, las
 *     plantas se mecen, la madera da un golpecito, lo pulido (metal, vidrio, loza) suelta un destello que lo cruza. Lo
 *     mismo en el cuarto en 3D (`impulso`).
 *   · Los APARATOS prenden de verdad: la pantalla se abre desde una rayita (y se cierra en ella), el foco suelta un pulso
 *     de luz de su color.
 *   · Los MONITOS se dan cuenta: voltean a ver lo que tocaste, estiran la mano si les queda cerca, ponen la cara que les
 *     da eso, y a su amorcito también le llama la atención. Se voltean a ver cuando el otro habla o hace un gesto, y se
 *     les contagia lo que siente.
 *   · El GATITO también: se asoma a lo que tocaste, se acerca cuando se abrazan, brinca con los truenos (gatito.js).
 *   · Al pasar junto a una planta, se mece.
 *
 * Nada de esto se guarda ni cambia lo que hacen las cosas: es sólo cómo se ve. Con «menos movimiento» las cosas no se
 * mueven (las caritas sí). En Máximo rendimiento tampoco hay destellos ni pulsos.
 */
import { M } from "./acabado.js";
import { mapasDeVista } from "./pbr.js";
import { sinMovimiento as reducido } from "../transiciones.js";
import { enCuarto, cuarto } from "./cuartos.js";
import { nivel } from "./graficos.js";
import { detalleDe } from "./detalles.js";

/** Cómo responde cada clase: [cuadros (de 0 a 1): ancho, alto, giro (grados), sube (px)], ms, de dónde se mueve. */
const RESPUESTA = {
  blando: { ms: 560, pie: "50% 100%", c: [[0, 1, 1, 0, 0], [0.2, 1.035, 0.93, 0, 0], [0.45, 0.985, 1.03, 0, 0], [0.7, 1.008, 0.988, 0, 0], [1, 1, 1, 0, 0]] },
  planta: { ms: 900, pie: "50% 100%", c: [[0, 1, 1, 0, 0], [0.18, 1, 1, 2.4, 0], [0.42, 1, 1, -1.8, 0], [0.64, 1, 1, 1, 0], [0.83, 1, 1, -0.4, 0], [1, 1, 1, 0, 0]] },
  pulido: { ms: 300, pie: "50% 100%", c: [[0, 1, 1, 0, 0], [0.25, 1, 1, 0.45, 0], [0.55, 1, 1, -0.35, 0], [0.8, 1, 1, 0.15, 0], [1, 1, 1, 0, 0]] },
  duro: { ms: 280, pie: "50% 100%", c: [[0, 1, 1, 0, 0], [0.3, 1.006, 0.985, 0, 0], [0.62, 0.998, 1.008, 0, 0], [1, 1, 1, 0, 0]] },
  pared: { ms: 620, pie: "50% 0%", c: [[0, 1, 1, 0, 0], [0.2, 1, 1, 1.3, 0], [0.48, 1, 1, -0.9, 0], [0.75, 1, 1, 0.4, 0], [1, 1, 1, 0, 0]] },
};
/** La cara que pone según lo que tocó. */
const CARA_DE = [
  [/cactus|alacran/, "triste"], [/foto|cuadro|carta|corazon|regalo|cajita|ramo|rosa|peluche|osito/, "enamorado"], [/flor|planta|maceta|girasol|lavanda|vela|chimenea|luces|estrella|luna|medusa/, "sonriente"],
  [/cama|hamaca|almohada|cobija|puff/, "sonriente"], [/arcade|consola|tele|trampolin|bocina|karaoke|chicles|palomitas|pastel|dona|helado/, "feliz"], [/espejo|tocador/, "guino"], [/pecera|acuario|tortuga|ventana|telescopio/, "sorpresa"],
];
/** Lo que se le contagia al otro cuando uno hace un gesto. */
const CONTAGIO = { saluda: "sonriente", baila: "feliz", brinca: "feliz", besito: "avergonzado", volado: "enamorado", corazon: "enamorado", aplaude: "feliz", rie: "feliz", guino: "avergonzado", sorpresa: "sorpresa", piensa: null, estira: null, emociona: "feliz", ritmo: "sonriente", celular: null, triste: "triste", enojado: "sorpresa" };

export class Reacciones {
  constructor(j) { this.j = j; this.imp = new Map(); this.que = new WeakMap(); this.antes = new WeakMap(); this.t = 0; this.paso = new Map(); this.trueno = false; }
  prender() { clearInterval(this.t); this.t = setInterval(() => { try { this._tic(); } catch (e) { /* un detallito no tumba la casita */ } }, 260); }
  apagar() { clearInterval(this.t); this.t = 0; this.imp.clear(); }
  get _mueve() { return !reducido() && nivel(this.j.gfx) >= 1; }

  /* ── De qué es cada cosa (de sus mapas PBR) ── */
  _de(r) {
    const im = r.n?.querySelector(":scope > .ca-obj-arte > img.ca-plana, :scope > .ca-obj-arte > img.ca-girado"), v = r._pv;
    const nada = { clase: r.d.capa === "pared" ? "pared" : /planta|flor|arbol|arbusto|maceta/.test(r.d.k) ? "planta" : /sofa|cama|cojin|puff|sillon|peluche/.test(r.d.k) ? "blando" : "duro", brilla: false, pantalla: null, im: null };
    if (!im?.complete || !v || r.d.propio || r.d.mascota) return nada;
    const mp = mapasDeVista(v, im); if (!mp) return nada;
    let q = this.que.get(mp);
    if (!q) {
      const n = new Uint32Array(256); let tot = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, np = 0;
      for (let i = 3, k = 0; i < mp.b.length; i += 4, k++) {
        const m = mp.b[i]; if (!m) continue;
        n[m]++; tot++;
        if (m === M.PANTALLA) { const x = k % mp.W, y = (k / mp.W) | 0; np++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      const p = (...ms) => ms.reduce((a, m) => a + n[m], 0) / (tot || 1);
      const brilla = p(M.METAL, M.VIDRIO, M.CERAMICA, M.LATON) > 0.16;
      const clase = r.d.capa === "pared" ? "pared" : p(M.PLANTA) > 0.3 ? "planta" : p(M.TELA, M.CUERO) > 0.42 ? "blando" : brilla ? "pulido" : "duro";
      q = { clase, brilla, pantalla: np > 40 && np > (x1 - x0) * (y1 - y0) * 0.35 ? ((dx, dy) => [(x0 + dx) / mp.W, (y0 + dy) / mp.H, (x1 + 1 - x0 - 2 * dx) / mp.W, (y1 + 1 - y0 - 2 * dy) / mp.H])(Math.max(1, Math.round((x1 - x0) * 0.055)), Math.max(1, Math.round((y1 - y0) * 0.075))) : null };   // (sin tapar su marco)
      this.que.set(mp, q);
    }
    return { ...q, im };
  }

  /* ── Las cosas ── */
  /** La cosa responde (se hunde, se mece, da un golpecito) y, si es pulida, le corre un destello. `f`: qué tan fuerte. */
  responde(r, f = 1, suya = null) {
    if (!r?.n?.isConnected || !this._mueve || r.d.mascota) return;
    const q = this._de(r), R = suya || RESPUESTA[q.clase], lado = Math.random() < 0.5 ? -1 : 1, ya = r.d.capa === "techo" || r.d.techo;
    if (!ya) {
      this.imp.set(r.o.id, { R, f, lado, t0: performance.now() });
      const arte = r.n.querySelector(":scope > .ca-obj-arte");
      // (Si lo que hace esa cosa ya la mueve —la guitarra, el pan que brinca—, eso manda.)
      const suyo = (r.n.getAnimations?.() || []).some((a) => a.playState === "running" && a.animationName && !/caAparece/.test(a.animationName));
      if (arte?.animate && !suyo && !r.o.e?.dano) {
        const fr = R.c.map(([o, sx, sy, g, y, x = 0]) => ({ offset: o, scale: `${1 + (sx - 1) * f} ${1 + (sy - 1) * f}`, rotate: g * f * lado + "deg", translate: `${x * f * lado}px ${y * f}px`, transformOrigin: R.pie, easing: "ease-in-out" }));
        for (const n of [arte, r.fr?.querySelector(":scope > .ca-obj-arte")]) n?.animate(fr, { duration: R.ms });
      }
    }
    if (q.brilla && f >= 0.8) this._destello(r, q);
    if (this.j.vista3d?.abierta) this.j.vista3d.sucio = true;
  }
  /** (Para el 3D) Cómo va el empujoncito de esa cosa ahorita: [ancho, alto, giro en radianes, desde arriba], o null. */
  impulso(id, ahora) {
    const I = this.imp.get(id); if (!I) return null;
    const u = (ahora - I.t0) / I.R.ms;
    if (u >= 1) { this.imp.delete(id); return null; }
    const c = I.R.c; let i = 0; while (i < c.length - 2 && c[i + 1][0] <= u) i++;
    const a = c[i], b = c[i + 1], k = (u - a[0]) / (b[0] - a[0]), e = k * k * (3 - 2 * k), v = (n) => a[n] + (b[n] - a[n]) * e;
    return [1 + (v(1) - 1) * I.f, 1 + (v(2) - 1) * I.f, (v(3) * I.f * I.lado * Math.PI) / 180, { "50% 0%": 1, "50% 50%": 0.5 }[I.R.pie] || 0, v(4) * I.f, c[0].length > 5 ? v(5) * I.f * I.lado : 0];
  }
  get moviendo() { return this.imp.size > 0; }
  /** Donde va su dibujo dentro de la cosa (para poner algo encima, del mismo tamaño). */
  _encima(r, im, clase, caja = null) {
    const n = document.createElement("i"); n.className = clase; n.setAttribute("aria-hidden", "true");
    const [x, y, w, h] = caja || [0, 0, 1, 1];
    Object.assign(n.style, { left: im.offsetLeft + im.offsetWidth * x + "px", top: im.offsetTop + im.offsetHeight * y + "px", width: im.offsetWidth * w + "px", height: im.offsetHeight * h + "px" });
    im.parentElement.append(n);
    return n;
  }
  /** (Fase 127) El destello solo (al vibrar un vidrio). */
  brillito(r) { if (r?.n?.isConnected && this._mueve) this._destello(r, this._de(r)); }
  _destello(r, q) {
    if (!q.im || nivel(this.j.gfx) < 2 || r._dest) return;
    const n = (r._dest = this._encima(r, q.im, "ca-destello")), u = `url("${q.im.currentSrc || q.im.src}")`;
    n.style.maskImage = u; n.style.webkitMaskImage = u;
    const a = n.animate([{ backgroundPosition: "150% 0" }, { backgroundPosition: "-60% 0" }], { duration: 620, easing: "steps(22)" });
    a.onfinish = a.oncancel = () => { n.remove(); r._dest = null; };
  }
  /** Se prendió o se apagó (tuyo o de tu amorcito): la pantalla se abre desde una rayita; el foco suelta un pulso de luz. */
  estado(r) {
    const e = r.o.e || {}, ahora = { on: r.glow ? r.glow.classList.contains("on") : !!e.on, canal: e.canal ?? null }, antes = this.antes.get(r.o) || this.antes.get(r);
    this.antes.set(r, ahora);
    if (!antes || !this._mueve || r.o.c !== this.j.vistaCuarto || !this.j._yaPintada) return;
    if (antes.on === ahora.on && antes.canal === ahora.canal) return;
    requestAnimationFrame(() => {
      if (!r.n?.isConnected) return;
      const q = this._de(r);
      if (q.pantalla && q.im) {
        const n = this._encima(r, q.im, "ca-tele-abre" + (ahora.on ? "" : " cierra") + (antes.on === ahora.on ? " canal" : ""), q.pantalla);
        n.addEventListener("animationend", () => n.remove()); setTimeout(() => n.remove(), 900);
      } else if (ahora.on && !antes.on && r.d.brilla && !r.d.brilla.cuarto) this._pulso(r);
    });
  }
  _pulso(r) {
    const b = r.d.brilla, n = document.createElement("i"), R = Math.min(120, Math.max(36, (b.r || 60) * 0.8));
    n.className = "ca-pulso"; n.setAttribute("aria-hidden", "true"); n.style.setProperty("--c", b.c || "#ffd9a0");
    Object.assign(n.style, { left: b.x - R + "px", top: b.y - R + "px", width: R * 2 + "px", height: R * 2 + "px" });
    r.n.querySelector(":scope > .ca-obj-arte")?.append(n);
    n.addEventListener("animationend", () => n.remove()); setTimeout(() => n.remove(), 1000);
  }

  /* ── Los monitos ── */
  _otro(m) { const j = this.j, o = m === j.yo ? j.suyo : j.yo; return o && !(j.solo && o === j.suyo) && !o.n.hidden ? o : null; }
  _libre(m) { const c = m?.n?.classList; return !!m && !m.n.hidden && !m.mueble && !m._3d && !m._enRuta && !m.lleva && !c.contains("camina") && !c.contains("cargado") && !/\bg-[a-z]/.test(m.n.className); }
  _juntos(a, b, d) { return a && b && enCuarto(a.gx).c === enCuarto(b.gx).c && Math.hypot(a.gx - b.gx, (a.y - b.y) * 1.5) < d; }
  /** Tocaste algo: la cosa responde, tu monito lo ve (y estira la mano si le queda cerca), y a los demás les llama la atención. */
  toco(r) {
    const j = this.j, yo = j.yo, A = j.animador; if (!yo || !r?.d || r.d.mascota) return;
    if (!detalleDe(r.d.k) || r.d.al || r.d.lugares) this.responde(r);   // (si tiene su propio detalle, se mueve a su modo: detalles.js)
    if (enCuarto(yo.gx).c !== r.o.c || (r.o.e?.dano | 0) >= 2) return;
    const cara = detalleDe(r.d.k)?.cara || CARA_DE.find(([k]) => k.test(r.d.k))?.[1], dx = r.gx - yo.gx, cerca = Math.abs(dx) < r.d.w / 2 + 62 && Math.abs((r.d.capa === "pared" ? 470 : r.o.y) - yo.y) < 80;
    A?.mirar(yo, r.gx, 1700);
    if (cara) A?.siente(yo, cara, 1500);
    // La mano: un ratito después, sólo si sigue ahí parado sin hacer nada (si lo que tocaste lo pone a hacer algo, eso manda).
    clearTimeout(yo._tToca);
    if (cerca) yo._tToca = setTimeout(() => {
      if (!j.vivo || !this._libre(yo) || yo.accion) return;
      if (Math.abs(dx) > 14) j._mirar(yo, dx);
      this._haz(yo, "toca", 420);
    }, 60);
    const el2 = this._otro(yo);
    if (el2 && enCuarto(el2.gx).c === r.o.c && Math.abs(el2.gx - r.gx) < 420) setTimeout(() => { if (!j.vivo) return; A?.mirar(el2, r.gx, 1500); if (cara && Math.random() < 0.5) A?.siente(el2, cara === "triste" ? "sorpresa" : cara, 1300); }, 260);
    j.gatitos?.curioso(r.o.c, r.gx, r.o.y);
  }
  /** Un movimiento cortito que no es un gesto del menú (tocar, asomarse, acariciar). */
  _haz(m, k, ms) {
    this.j._limpiarGestos(m); void m.n.offsetWidth;
    m.n.classList.add("g-" + k); m.tgesto = setTimeout(() => m.n.classList.remove("g-" + k), ms);
  }
  /**
   * (Fase 127) Lo que pasa JUSTO en un cuadro de su animación (clips127.js, `ev`): el polvo sale cuando la escoba jala, el
   * golpe suena cuando pega, las estrellitas cuando se marea… en vez de por reloj.
   */
  delClip(m, ev) {
    const j = this.j; if (!j.vivo || !j._visible?.(m)) return;
    const cu = cuarto(enCuarto(m.gx).c), v = m === j.yo ? 1 : 0.6, S = m._px, lado = m.mira || 1, mejor = nivel(j.gfx) >= 2;
    const suena = (k, vol) => j.sonar(k, { volumen: vol * v, gx: m.gx });
    if (ev === "barre") { j.particulas(cu.afuera ? "hoja" : "polvo", { gx: m.gx + 24 * lado, y: m.y - 4 }, 0, 0, 2); suena("barrer", 0.8); if (!cu.afuera) j.polvo?.levanta(m); }
    else if (ev === "trapea") { j.particulas("burbuja", { gx: m.gx + 26 * lado, y: m.y - 4 }, 0, 0, 2); suena("trapear", 0.7); }
    else if (ev === "aspira") { if (mejor) j.particulas("polvo", { gx: m.gx + 44 * lado, y: m.y }, 0, 0, 1); }
    else if (ev === "sacude") { j.particulas("polvo", { gx: m.gx + 30 * lado, y: m.y - 84 }, 0, 0, 2); suena("sacudir", 0.8); j.polvo?.levanta(m); }
    else if (ev === "riega") { if (mejor) j.particulas("agua", { gx: m.gx + 38 * lado, y: m.y - 2 }, 0, 0, 1); }
    else if (ev === "revuelve") { if (Math.random() < 0.5) j.particulas("vapor", { gx: m.gx + 44 * lado, y: m.y - 84 }, 0, 0, 1); }
    else if (ev === "ritmo") { if (Math.random() < 0.3) j.particulas("nota", { gx: m.gx, y: m.y - 140 }, 0, 0, 1); }
    else if (ev === "bostezo") this.contagia(m);
    else if (ev === "achis") {
      suena("achis", 0.8); j.particulas("agua", { gx: m.gx + 16 * lado, y: m.y - 104 }, 0, 0, 1); j.polvo?.achis(m);   // (Fase 128)
    } else if (ev === "tose") { suena("toser", 0.7); j.particulas("polvo", { gx: m.gx + 20 * lado, y: m.y - 92 }, 0, 0, 1); if (!m._dialogo) j._globo(m, "Cof, cof…", 900, { tal: true, como: "susurro" });
    } else if (ev === "pum") {
      // El rebote lo echa para atrás de verdad (del lado contrario a la pared).
      const d = m._rumbo || "N", dx = /E/.test(d) ? -30 : /W/.test(d) ? 30 : 0, dy = /N/.test(d) ? 26 : /S/.test(d) ? -20 : 0, c = enCuarto(m.gx).c;
      const [gx, y] = j.nav.libre(c, m.gx + dx, m.y + dy); m.gx = gx; m.y = y;
      m.n.style.transitionDuration = ".5s"; j._ponerMono(m); m.n.style.zIndex = Math.round(y) + 2;
    } else if (ev === "cae") { suena("tok", 0.7); suena("sentar", 0.7); j.particulas("polvo", { gx: m.gx, y: m.y }, 0, 0, 4); m._rumbo = lado < 0 ? "SW" : "SE"; if (m === j.yo) { try { navigator.vibrate?.(18); } catch (e) { /* nada */ } } }
    else if (ev === "patea") { const f = m._pega; m._pega = null; f?.(); }
    else if (ev === "estrellas") this.marea(m);
    else if (ev === "vidrio") { if (S) j.particulas("vapor", { gx: m.gx, y: m.y - 96 }, 0, 0, 1); }
  }
  /** Las estrellitas que le dan vueltas a la cabeza (tres, en un óvalo: pasan por delante y por detrás). */
  marea(m, ms = 1250) {
    m.n.querySelector(":scope > .ca-mareo")?.remove();
    const n = document.createElement("i"); n.className = "ca-mareo"; n.setAttribute("aria-hidden", "true"); n.innerHTML = "<b></b><b></b><b></b>";
    m.n.append(n); setTimeout(() => n.remove(), ms);
  }
  /** Alguien hizo un gesto: su amorcito voltea y se le contagia. */
  gesto(m, k) {
    const o = this._otro(m), A = this.j.animador; if (!o || !(k in CONTAGIO) || !this._juntos(m, o, 420)) return;
    setTimeout(() => { if (!this.j.vivo) return; A?.mirar(o, m.gx, 1900); if (CONTAGIO[k]) A?.siente(o, CONTAGIO[k], 1800); }, 320);
  }
  /** Alguien dijo algo: el otro lo voltea a ver. */
  habla(m) { const o = this._otro(m); if (o && this._juntos(m, o, 460)) this.j.animador?.mirar(o, m.gx, 2200); }
  /** (Fase 128) Los bostezos se contagian: si el otro lo está viendo de cerquita, al ratito bosteza también. */
  contagia(m) {
    const j = this.j, o = this._otro(m), t = performance.now(); if (!o || t - (this._tBostezo || -1e9) < 45000 || Math.random() < 0.3 || !this._juntos(m, o, 330)) return;
    this._tBostezo = t;
    setTimeout(() => { if (!j.vivo || !this._libre(o) || o._dialogo) return; o.n.classList.add("bostezo"); j.sonar("bostezo", { volumen: 0.2, tono: 1.12 }); setTimeout(() => o.n.classList.remove("bostezo"), 2100); }, 1500 + Math.random() * 900);
  }
  /** Se abrazaron, se besaron, se tomaron de la mano…: al soltarse se quedan viéndose, y el gatito se acerca. */
  juntos(k, a, b) {
    const A = this.j.animador; if (k === "empujar") return;
    setTimeout(() => { if (!this.j.vivo) return; for (const [x, y] of [[a, b], [b, a]]) { A?.mirar(x, y.gx, 2600); A?.siente(x, k === "cosquillas" || k === "choca" ? "feliz" : Math.random() < 0.5 ? "enamorado" : "avergonzado", 2200); } }, k === "manita" ? 3650 : 2350);
    if (k !== "choca") this.j.gatitos?.acompana(enCuarto(a.gx).c, (a.gx + b.gx) / 2, Math.max(a.y, b.y));
  }
  /* ── Cada ratito ── */
  _tic() {
    const j = this.j; if (!j.vivo || document.hidden || j.editando) return;
    // Un trueno: los tres brincan del susto.
    const tr = !!j.mundo?.classList.contains("relampago");
    if (tr && !this.trueno) { for (const m of [j.yo, j.suyo]) if (this._libre(m)) j.animador?.siente(m, "sorpresa", 1100); setTimeout(() => j.vivo && j.gatitos?.susto(), 420); }
    this.trueno = tr;
    if (!this._mueve || j.vista3d?.abierta) return;
    // Pasar junto a una planta: se mece.
    const ahora = performance.now();
    for (const m of [j.yo, j.suyo]) {
      if (!m?.n?.classList.contains("camina") || m.n.hidden) continue;
      const q = j.luz2d?._donde(m) || m, c = enCuarto(q.gx).c;
      if (c !== j.vistaCuarto) continue;
      for (const r of j.objs.values()) {
        if (r.o.c !== c || r.d.capa !== "piso" || Math.abs(r.gx - q.gx) > r.d.w / 2 + 20 || Math.abs(r.o.y - q.y) > 26 || ahora - (this.paso.get(r.o.id) || 0) < 1600) continue;
        if (!/planta|flor|maceta|arbusto|monstera|girasol|lavanda|helecho|palm|bambu|pasto/.test(r.d.k) && this._de(r).clase !== "planta") continue;
        this.paso.set(r.o.id, ahora); this.responde(r, 0.7);
      }
    }
  }
}
