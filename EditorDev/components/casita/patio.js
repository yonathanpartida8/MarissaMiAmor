/**
 * EL PATIO EN LA PANTALLA (Fase 64): arma el exterior (exterior.js) dentro del mundo de la casita.
 *
 *   · Dentro del cuarto «jardín» (hasta atrás de todo): el paisaje, el terreno pixel, la fachada y, al acomodar,
 *     la máscara naranja de lo que no se puede acomodar.
 *   · En el mundo, con su hondura (como los muebles y los monitos): los árboles, arbustos, rocas, la fuente y los
 *     letreros. Los árboles se mecen (más con viento) y se pueden sacudir; los frutales te dan fruta.
 */
import { el, aviso } from "../ui.js";
import { inicioDe } from "./cuartos.js";
import { MAPA, FACHADA, ESCENARIO, MEDIDAS, ES_ARBOL, T, tipoEn, hash, spriteEsc, pintarTerreno, pintarPanorama, pintarFachada, pintarNoEditable, huellaEsc } from "./exterior.js";
import { Agua } from "./agua.js";
import { Pasto } from "./pasto.js";
import { Copas, troncoDe } from "./copas.js";
import { Hojas } from "./hojas.js";
import { Bichos } from "./bichos.js";
import { paredDe } from "./cuartos.js";
import { texFachadaR } from "./texturas.js";

const sinMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export class Patio {
  constructor(j) { this.j = j; this.esc = new Map(); this.hora = ""; }
  /** Los lienzos del fondo, dentro del cuarto (que ya está hasta atrás). */
  armar(n) {
    this.n = n;
    const x0 = (this.x0 = inicioDe("jardin")), yT = MAPA.fondo - 12;
    const cv = (cls, top, alto, z, left = 0, ancho = MAPA.w) => el("canvas." + cls, { "aria-hidden": "true", style: { left: left + "px", top: top + "px", width: ancho + "px", height: alto + "px", zIndex: z } });
    this.pan = cv("ca-panorama", -MAPA.arriba, MAPA.fondo + 6 + MAPA.arriba, 0);
    this.ter = cv("ca-terreno", yT, MAPA.alto - yT, 1);
    this.fach = cv("ca-fachada-px", 0, 0, 2);
    this.mask = cv("ca-noedit", yT, MAPA.alto - yT, 3);
    n.append(this.pan, this.ter, this.fach, this.mask);
    // (Fase 65) El agua viva (agua.js), encima del terreno: la mueve el ciclo del viento.
    this.agua = new Agua(n);
    this.agua._vista = () => { const j = this.j, v = j.vistaN, k = j.k, dx = inicioDe("jardin"); return { L: v.scrollLeft / k - dx, R: (v.scrollLeft + v.clientWidth) / k - dx, T: v.scrollTop / k - MAPA.arriba, B: (v.scrollTop + v.clientHeight) / k - MAPA.arriba }; };
    // (El terreno se dibuja en pedacitos, al rato de entrar o al ir al patio: nunca traba la pantalla.)
    this.ter.style.background = "#6dbb66";
    this._tTer = setTimeout(() => this.pintarTerreno(), 1500);
    this._mascaraLista = false;
    // El escenario, en el mundo (para que tenga hondura con los muebles y los monitos).
    for (const e of ESCENARIO) {
      const m = MEDIDAS[e.k], arbol = ES_ARBOL.has(e.k), copa = arbol || e.k === "arbusto";
      const nodo = el("div.ca-esc." + e.k, { dataset: { esc: e.id }, role: "button", "aria-label": this._nombre(e), style: { left: (x0 + e.x - m.w / 2) + "px", top: (e.y - m.h) + "px", width: m.w + "px", height: m.h + "px", zIndex: Math.round(e.y), "--d": -(hash(e.x, e.y, 2) * 5).toFixed(2) + "s", "--p": (4 + hash(e.x, e.y, 6) * 3).toFixed(2) + "s" } }, [
        el("i.esc-toque"),
        // (Fase 129) El tronco con su corteza y sus ramas (o la piedra, la fuente, el letrero), y la copa viva en su lienzo.
        e.k === "arbusto" ? null : el("i.esc-tronco", { style: { backgroundImage: `url(${arbol ? troncoDe(e.k, Math.floor(hash(e.x, e.y, 14) * 3)) : spriteEsc(e.k, e.v)})` } }),
        copa ? el("canvas.esc-copa", { "aria-hidden": "true", style: Copas.medida(e.k) }) : null,
      ].filter(Boolean));
      this.j.mundo.append(nodo);
      this.esc.set(e.id, { e, n: nodo });
    }
    // (Fase 129) Lo vivo del jardín; todo lo mueve el ciclo del viento (viento.js).
    this.pasto = new Pasto(this, n); this.copas = new Copas(this); this.hojas = new Hojas(this, n); this.bichos = new Bichos(this);
    this.pasto.semillas = (x, y, z) => { this.hojas.mota("semilla", x, y, z, 5); };
  }
  pintarTerreno() {
    clearTimeout(this._tTer);
    if (this._ter) return this._ter;
    this._ter = pintarTerreno(this.ter).then(() => { this.ter.style.background = ""; }).catch(() => { /* nada: se queda el pasto liso */ });
    return this._ter;
  }
  _nombre(e) { return { roble: "Roble", cerezo: "Cerezo en flor", frutal: e.v ? "Naranjo" : "Manzano", pino: "Pino", abedul: "Abedul", sauce: "Sauce", arbusto: "Arbusto", roca: "Roca", fuente: "Fuente de los deseos", letrero: "Letrero", porton: "El portón: salir a caminar" }[e.k] || "Escenario"; }
  /** El paisaje y la fachada cambian con la hora (las ventanas se prenden de noche). */
  pintarHora(hora, clima) {
    // (Fase 119) La fachada con el acabado de afuera que escogiste en el jardín (si no, sus tablitas rosas de siempre).
    const cfg = this.j.cfgCuarto?.("jardin") || {}, fa = cfg.xc || cfg.xt ? paredDe({ xc: cfg.xc || "#ffe1ec", xt: cfg.xt || "tablas" }, "fuera") : null;
    const clave = hora + "|" + clima + "|" + (fa ? fa.pared + fa.patron : "");
    if (clave === this.hora || !this.pan) return;
    this.hora = clave; this._hora = [hora, clima];
    try {
      this.agua?.ponHora(hora);
      const r = pintarPanorama(this.pan, hora, clima);
      let acabado = null;
      if (fa) {
        const t = texFachadaR(fa.pared, fa.patron), d = t.cv.getContext("2d").getImageData(0, 0, t.tw, t.th).data;
        acabado = (i, j) => { const o = ((j % t.th) * t.tw + (i % t.tw)) * 4; return [d[o], d[o + 1], d[o + 2]]; };
      }
      const f = pintarFachada(this.fach, hora, acabado);
      Object.assign(this.fach.style, { left: f.left + "px", top: f.top + "px", width: f.width + "px", height: f.height + "px" });
      this.n.querySelector(".ca-cielo")?.style.setProperty("background", r.arriba);
    } catch (e) { /* nada */ }
  }
  /** (Fase 119) Volver a pintar la fachada (cambió su acabado). */
  repintarFachada() { if (this._hora) this.pintarHora(...this._hora); }
  /** Al acomodar: la máscara naranja (se dibuja la primera vez que se necesita). */
  editando(on) {
    if (on && !this._mascaraLista) { this._mascaraLista = true; try { pintarNoEditable(this.mask); } catch (e) { /* nada */ } }
  }
  lejos(on) { for (const { n } of this.esc.values()) n.classList.toggle("lejos", on); }
  /** Lo que estorba en el piso (para la navegación). */
  /** (Fase 129) Para lo que vuela (vuelo.js): los troncos, arbustos, rocas y la fuente de por ahí, como cajas. */
  cajas(gx, lejos = 1100) {
    const x0 = inicioDe("jardin"), L = [];
    for (const [id, { e }] of this.esc) { if (Math.abs(x0 + e.x - gx) > lejos || e.k === "porton") continue; const h = huellaEsc(e), m = MEDIDAS[e.k]; L.push({ id: "esc:" + id, x0: x0 + h.x0, x1: x0 + h.x1, y0: h.y0, y1: h.y1, alto: ES_ARBOL.has(e.k) ? 1e5 : e.k === "fuente" ? 62 : m.h * 0.82, apoya: false, zi: Math.round(e.y) + 1 }); }
    return L;
  }
  /** Cuánto deja botar y rodar el suelo ahí: la piedra y la tierra todo; el pasto, menos; el agua, casi nada. */
  blando(gx, y) { const k = tipoEn(gx - inicioDe("jardin"), y); return k === T.AGUA ? 0.22 : k === T.PASTO || k === T.ESPINAS ? 0.72 : k === T.SURCOS ? 0.55 : 1; }
  /** Algo le pegó a un árbol, un arbusto, una roca o la fuente: cada quien responde a su modo. */
  golpe(id, f, z = 0) {
    const j = this.j, it = this.esc.get(id); if (!it) return; const { e } = it, m = MEDIDAS[e.k], x0 = inicioDe("jardin");
    if (ES_ARBOL.has(e.k)) { this.copas?.sacude(id, 0.35 + f); j.sonar("tok", { volumen: 0.2 + 0.4 * f }); j.sonar("hojas", { volumen: 0.2 + 0.5 * f }); if (!sinMov()) { this.hojas?.suelta(e.k, e.x, e.y, m.h, Math.round(2 + f * (e.k === "cerezo" ? 18 : 9)), m.w * 0.6); this.bichos?.espanta?.(e.x, e.y, 260); } }
    else if (e.k === "arbusto") { this.copas?.sacude(id, 0.4 + f); j.sonar("hojas", { volumen: 0.2 + 0.4 * f }); this.hojas?.mota("brizna", e.x, e.y, 34, Math.round(2 + f * 5), { c: 0xff63a85a }); }
    else if (e.k === "fuente" && z > 40) { j.sonar("charco", { volumen: 0.3 + 0.4 * f }); j.particulas("agua", { gx: x0 + e.x, y: e.y - 52 }, 0, 0, 4 + Math.round(f * 6)); }
    else j.sonar("tok", { volumen: 0.25 + 0.4 * f });
  }
  /** Algo cayó en el jardín: en el agua salpica y hace ondas; en el pasto, abre las matitas y levanta las hojas. */
  cae(gx, y, f, r = 40) {
    const j = this.j, x = gx - inicioDe("jardin"), k = tipoEn(x, y);
    if (k === T.AGUA) { j.sonar("charco", { volumen: 0.3 + 0.6 * f }); j.particulas("agua", { gx, y }, 0, 0, 4 + Math.round(f * 8)); if (!sinMov()) { this.hojas?.onda(x, y, 14 + f * 22, 1); this.hojas?.onda(x, y, 8 + f * 12, 1); } return true; }
    if (!sinMov()) { this.pasto?.soplo(x, y, r + f * 60, 0.35 + f); this.hojas?.avienta(x, y, r + f * 40, 0.5 + f); if (k === T.PASTO && f > 0.3) this.hojas?.mota("brizna", x, y, 4, Math.round(f * 6)); }
    if (k === T.PASTO) j.sonar("pasto", { volumen: 0.2 + 0.5 * f });
    return k === T.PASTO;
  }
  huellas() { return [...this.esc.values()].filter(({ e }) => e.k !== "porton").map(({ e }) => huellaEsc(e)); }
  /** Tocar algo del escenario: tu monito va y lo usa. */
  tocar(id) {
    const j = this.j, it = this.esc.get(id);
    if (!it) return;
    if (it.e.k === "porton") return j.afuera.ir();   // (Fase 131)
    const { e, n } = it, x0 = inicioDe("jardin"), m = MEDIDAS[e.k], yo = j.yo, orden = ++yo.orden;
    const lado = yo.gx < x0 + e.x ? -1 : 1, [gx, y] = j.nav.libre("jardin", x0 + e.x + lado * (m.hw + 30), e.y + 12);
    j._flecha(gx, y);
    j._caminar(yo, gx, y, () => {
      if (yo.orden !== orden || !j.vivo) return;
      j._mirar(yo, -lado);
      // (Fase 64) Con la escoba o el rastrillo, barre las hojitas de junto; con la regadera, riega el árbol.
      const h = j.herramienta();
      if (h === "barrer") { j._limpiar(); return; }
      if (h === "regar") { j.sonar("regar"); j.particulas("agua", { gx: x0 + e.x, y: e.y - 30 }, 0, 0, 6); yo.n.classList.add("limpiando", "l-regar"); setTimeout(() => yo.n.classList.remove("limpiando", "l-regar"), 1200); j._globo(yo, "Le di su agüita", 1800); return; }
      if (ES_ARBOL.has(e.k)) {
        // Sacudir el árbol: se mueve la copa y caen hojitas (o pétalos). Los frutales te dan una fruta.
        if (!sinMov()) n.querySelector(".esc-tronco")?.animate([{ transform: "rotate(0)" }, { transform: "rotate(-1.4deg)" }, { transform: "rotate(1.1deg)" }, { transform: "rotate(-.5deg)" }, { transform: "rotate(0)" }], { duration: 620, easing: "ease-out" });
        j.sonar("hojas", { volumen: 0.8 }); this.copas?.sacude(id); this.pasto?.soplo(e.x, e.y + 8, 90, 0.5);
        if (!sinMov() && j.viento?.activo) this.hojas?.suelta(e.k, e.x, e.y, m.h, e.k === "cerezo" ? 26 : e.k === "pino" ? 8 : 14, m.w * 0.7); else j.suciedad?.sacudir(x0 + e.x, e.y, m.h * 0.7, m.hojas, e.k === "cerezo" ? 7 : 4);
        if (e.k === "frutal") setTimeout(() => j.vivo && j.dar(e.v ? "naranja" : "manzana", { gx: x0 + e.x, y: e.y, def: { h: m.h } }), 380);
        j.necesidades?.sumar("diversion", 2);
      } else if (e.k === "fuente") {
        j.gesto(yo, "beso"); j.sonar("ding");
        setTimeout(() => j.particulas("corazon", { gx: x0 + e.x, y: e.y - 120 }, 0, 0, 6), 300);
        j._globo(yo, "Pedí un deseo para los dos", 3400);
        j.necesidades?.sumar("diversion", 3);
      } else if (e.k === "letrero") {
        aviso("Izquierda: jardín de flores y estanque · Derecha: huerto · Abajo: el río, el prado y el portón al camino", 4200);
        j.sonar("pop");
      } else if (e.k === "arbusto") { j.sonar("hojas", { volumen: 0.6 }); this.copas?.sacude(id, 0.8); this.hojas?.mota("brizna", e.x, e.y, 40, 5, { c: 0xff63a85a }); }
      else { n.animate([{ transform: "scale(1)" }, { transform: "scale(1.06, .94)" }, { transform: "scale(1)" }], { duration: 300 }); j.sonar("pop", { volumen: 0.6 }); }
    });
    j._mandarYo({ accion: "", mueble: "" });
  }
  /** La fachada con sus faroles: dos luces cálidas a los lados de la puerta (para la luz de noche). */
  luces() { const x0 = inicioDe("jardin"); return [...[[FACHADA.puerta - 79, 318], [FACHADA.puerta + 79, 318]].map(([x, y]) => ({ x, y, r: 170, k: [255, 214, 150], i: 0.9 })), ...[992, 1408].map((x) => ({ x, y: 310, r: 150, k: [255, 200, 120], i: 0.6 }))]; }
}
