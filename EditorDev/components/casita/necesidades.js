/**
 * LAS NECESIDADES DE TU MONITO (Fase 58): hambre, sed, baño, ducha, sueño y diversión (aburrimiento).
 *
 *   · Bajan poquito a poquito mientras juegan (y más despacito con la app cerrada).
 *   · Se llenan haciendo la acción: dormir en la cama, bañarse (regadera o tina) e ir al baño llenan del 0
 *     al 100 en un minuto; la comida llena según lo que comas (una galleta poquito, un platillo mucho) y
 *     las bebidas quitan la sed; jugar juntos (las traes, el columpio, el trampolín, brincar en charcos,
 *     abrazos y besitos…) quita el aburrimiento.
 *   · Cuando algo ya hace falta, tu monito lo dice. Se guardan en este teléfono (son de tu monito).
 */
import { el } from "../ui.js";
import * as SRV from "../../integraciones/servidor.js";
import { Vasito, dibujito, cuadrito } from "./barritas.js";

export const NECESIDADES = [
  ["hambre", "Hambre", "Come algo: del refri, el frutero o un platillo en la mesa", "#ff9e7a"],
  ["sed", "Sed", "Toma agua de la llave, una limonada, un café o un licuado", "#7ec8ff"],
  ["bano", "Baño", "Siéntate un ratito en el excusado", "#ffd36e"],
  ["ducha", "Ducha", "Métete a la regadera o a la tina", "#86e0d4"],
  ["sueno", "Sueño", "Duérmete en la cama o en la hamaca", "#b9a2ff"],
  ["diversion", "Diversión", "Jueguen juntos: las traes, columpio, trampolín, charcos…", "#ff8fb8"],
];
// Cuántos minutos tarda en vaciarse cada una mientras juegan (con la app cerrada, 4 veces más).
const VACIA_MIN = { hambre: 45, sed: 32, bano: 50, ducha: 90, sueno: 120, diversion: 28 };
/** Lo que llena la comida (del 0 al 100) y lo que quita la sed. */
const COMIDA = { manzana: 14, hotcakes: 34, tostada: 18, elote: 22, helado: 12, sandia: 16, galleta: 10, platano: 14, uvas: 12, paleta: 8, malvavisco: 8, cafe: 4, limonada: 4, dona: 16, cuernito: 18, leche_fresa: 10, leche_platano: 10, leche_choco: 10, leche: 8, refresco: 2 };
const BEBIDA = { cafe: 26, limonada: 40, licuado: 45, paleta: 16, helado: 8, sandia: 22, agua: 34, leche_fresa: 30, leche_platano: 30, leche_choco: 28, leche: 34, refresco: 30 };
const PLATILLO = 45;   // un platillo de las recetas (mesa)
const DICE = {
  hambre: "Tengo hambre… ¿y si comemos algo?", sed: "Tengo sed", bano: "¡Necesito ir al baño!", ducha: "Me hace falta un bañito",
  sueno: "Tengo sueñito…", diversion: "Me aburro… ¿jugamos a las traes?",
};
const lim = (v) => Math.max(0, Math.min(100, v));

export class Necesidades {
  constructor(j) {
    this.j = j;
    this.clave = `editordev:casita-necesidades:${String(j.yoUsuario || SRV.usuario?.() || "yo")}`;
    this.v = Object.fromEntries(NECESIDADES.map(([k]) => [k, 85]));
    try {
      const g = JSON.parse(localStorage.getItem(this.clave) || "null");
      if (g?.v) {
        // Lo que bajó mientras no estaban (4 veces más despacio; nunca menos de 15).
        const min = Math.min(60 * 24, Math.max(0, (Date.now() - (g.t || Date.now())) / 60000));
        for (const [k] of NECESIDADES) if (Number.isFinite(+g.v[k])) this.v[k] = Math.max(Math.min(15, +g.v[k]), lim(+g.v[k] - (100 / VACIA_MIN[k]) * min / 4));
      }
    } catch (e) { /* empieza llenito */ }
    this.ultDice = 0; this.llenando = "";
  }
  guardar() { try { localStorage.setItem(this.clave, JSON.stringify({ v: this.v, t: Date.now() })); } catch (e) { /* nada */ } }
  /** (Fase 135) Seis dibujitos que se llenan, sin recuadro. Tocar uno: a dónde ir por eso. La flechita abre la hoja con nombres, números y «todas». */
  armar() {
    this.filas = {}; const hoja = el("div.ca-nec-hoja", { hidden: "", role: "group", "aria-label": "Cómo está tu monito" }); this.hoja = hoja;
    this.n = el("div.ca-nec.ic", { role: "group", "aria-label": "Necesidades de tu monito" }, NECESIDADES.map(([k, t, ayuda, c]) => {
      const v = new Vasito(k, c), v2 = new Vasito(k, c), va = () => { this.abre(false); this.j.ayudaNecesidad?.(k); }, f = el("button.ca-nec-f", { type: "button", dataset: { k }, title: `${t}: ${ayuda}`, onClick: va }, [v.cv]), nu = el("b"), ba = el("i.ca-nec-t", { style: { "--c": c } }, [el("i")]);
      hoja.append(el("button.ca-nec-r", { type: "button", title: ayuda, onClick: va }, [v2.cv, el("span", { text: t }), ba, nu])); this.filas[k] = { f, v, v2, nu, ba: ba.firstChild, t }; return f;
    }));
    // (Fase 111) Llenar o bajar todas de una vez.
    hoja.append(el("div.ca-nec-todas", {}, [el("button", { type: "button", text: "Llenar todas", onClick: () => { this.todas(100); this.abre(false); } }), el("button", { type: "button", text: "Bajar todas", onClick: () => { this.todas(0); this.abre(false); } })]));
    this.abreB = el("button.ca-nec-f.abre", { type: "button", "aria-label": "Ver los indicadores con detalle", title: "Ver con detalle", "aria-expanded": "false", onClick: (e) => { e.stopPropagation(); this.abre(hoja.hidden); } }, [dibujito("abre")]); this.n.append(this.abreB, hoja);
    this.pintar(); return this.n;
  }
  abre(si) { const h = this.hoja; if (!h || h.hidden === !si) return; h.hidden = !si; this.n.classList.toggle("abierta", si); this.abreB.setAttribute("aria-expanded", String(si)); if (this._fuera) { document.removeEventListener("pointerdown", this._fuera, true); this._fuera = null; } if (si) { this.pintar(); document.addEventListener("pointerdown", (this._fuera = (e) => { if (!this.n.contains(e.target)) this.abre(false); }), true); } }
  pintar() {
    if (!this.filas) return; const q = cuadrito(), ab = !this.hoja.hidden; if (q !== this._q) { this._q = q; this.n.style.setProperty("--nq", q + "px"); }
    for (const [k] of NECESIDADES) {
      const x = this.filas[k], v = Math.round(this.v[k]), baja = v < 25, an = x.ant; if (ab) { x.v2.pon(v, { baja, ya: true }); x.nu.textContent = v; x.ba.style.width = v + "%"; } if (an === v && x.ll === (this.llenando === k)) continue; x.ant = v; x.ll = this.llenando === k; x.v.pon(v, { baja }); const c = x.f.classList;
      c.toggle("baja", baja); c.toggle("muy-baja", v < 12); c.toggle("bien", v >= 45 && !x.ll); c.toggle("llena", x.ll); x.f.setAttribute("aria-label", `${x.t}: ${v} de 100`);
      /* de golpe (comiste, tomaste…): brinca y dice cuánto */ if (an != null && v - an >= 3) { c.remove("sube"); void x.f.offsetWidth; c.add("sube"); x.f.dataset.mas = "+" + (v - an); clearTimeout(x.tm); x.tm = setTimeout(() => c.remove("sube"), 1100); }
    }
  }
  sumar(k, n) {
    if (!(k in this.v)) return;
    const antes = this.v[k];
    this.v[k] = lim(antes + n);
    if (antes < 99.5 && this.v[k] >= 99.5) { this.j.sonar("necesidad", { volumen: 0.6 }); this.j.particulas?.("estrella", { gx: this.j.yo.gx, y: this.j.yo.y - 150 }, 0, 0, 3); }
    this.pintar(); this.guardar();
  }
  /** (Fase 111) Todas las barritas al mismo valor (100: llenitas; 0: vacías). */
  todas(v) {
    for (const [k] of NECESIDADES) this.v[k] = lim(v);
    this._avisoLleno = ""; this.ultDice = v > 50 ? performance.now() : 0;
    this.pintar(); this.guardar(); this._consecuencias(0);
    this.j.sonar(v > 50 ? "necesidad" : "pop", { volumen: 0.6 });
    if (v > 50) this.j.particulas?.("estrella", { gx: this.j.yo.gx, y: this.j.yo.y - 150 }, 0, 0, 5);
  }
  /** Comiste algo de la mano (o un platillo de la mesa). */
  comio(cosa, platillo = false) {
    if (platillo) { this.sumar("hambre", PLATILLO); return; }
    if (COMIDA[cosa]) this.sumar("hambre", COMIDA[cosa]);
    if (BEBIDA[cosa]) this.sumar("sed", BEBIDA[cosa]);
    if (!COMIDA[cosa] && !BEBIDA[cosa]) this.sumar("hambre", 16);
  }
  /** (Fase 61) Lo que le hace falta se le NOTA a tu monito: con sueño, ojitos cansados, bostezos y camina más lento;
   *  sucio, manchitas y su olorcito; con hambre, la pancita suena; con sed, gotita; con ganas de ir al baño, no se está
   *  quieto; aburrido, suspira y se ve desganado. (Al llenarse, se le quita solito.) */
  _consecuencias(dt) {
    const j = this.j, m = j.yo, n = m?.n;
    if (!n) return;
    if (!this.estado?.isConnected) { this.estado = el("i.ca-estado", { "aria-hidden": "true" }, [el("i.mugre"), el("i.olor"), el("i.gota")]); n.append(this.estado); }
    const bajo = (k) => this.v[k] < 25, dormido = m.accion === "dormido";
    const marcas = { "n-sueno": bajo("sueno") && !dormido, "n-sucio": bajo("ducha"), "n-hambre": bajo("hambre"), "n-sed": bajo("sed"), "n-bano": bajo("bano"), "n-aburrido": bajo("diversion") && !dormido };
    for (const [c, on] of Object.entries(marcas)) n.classList.toggle(c, on);
    // De vez en cuando (no a cada rato, y nunca a medio camino ni haciendo algo): bostezo, pancita, suspiro o brinquito.
    if (m.accion || n.classList.contains("camina")) return;
    this._tc = (this._tc || 0) + dt;
    if (this._tc < 14) return;
    const op = [];
    if (marcas["n-sueno"]) op.push(["bostezo", "bostezo"]);
    if (marcas["n-hambre"]) op.push(["panza", "panza"]);
    if (marcas["n-aburrido"]) op.push(["suspiro", "suspiro"]);
    if (marcas["n-bano"]) op.push(["apurado", null]);
    if (!op.length) return;
    this._tc = -Math.random() * 8;
    const [cls, son] = op[Math.floor(Math.random() * op.length)];
    n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls);
    clearTimeout(this._tq); this._tq = setTimeout(() => n.classList.remove(cls), 1700);
    if (son && j._visible?.(m)) j.sonar(son, { volumen: 0.5 });
    if (cls === "bostezo") j.reacciones?.contagia(m);   // (Fase 128)
  }
  bebio(cosa = "agua") { this.sumar("sed", BEBIDA[cosa] || 30); }
  /** (Fase 132) Afuera: bajan igual, y suben con lo que hagas allá. sube: { necesidad: qué tan rápido (1 = un minuto) }. */
  ticAfuera(dt, sube, dice) {
    let ll = ""; for (const [k] of NECESIDADES) { const s = sube[k] || 0; if (s >= 0.3) ll = k; this.v[k] = lim(this.v[k] + (s ? (100 / 60) * dt * s : -(100 / (VACIA_MIN[k] * 60)) * dt)); } this.llenando = ll; this.pintar(); if ((this._g = (this._g || 0) + dt) > 10) { this._g = 0; this.guardar(); }
    const t = performance.now(); if (t - this.ultDice > 60000) { const peor = NECESIDADES.map(([k]) => k).sort((a, b) => this.v[a] - this.v[b])[0]; if (this.v[peor] < 22) { this.ultDice = t; dice({ ...DICE, sueno: "Tengo sueñito… ¿buscamos dónde descansar?", ducha: "Se me antoja un chapuzón", bano: "¡Necesito un baño! ¿Y si preguntamos en la fonda?", diversion: "¿Y si buscamos algo nuevo?" }[peor], peor); } }
  }
  /** Cada segundo: bajan, o suben si estás haciendo la acción (un minuto del 0 al 100). */
  tic(dt = 1) {
    const j = this.j, m = j.yo, mueble = j.objs.get(String(m.mueble || "").split(":")[0])?.d.k || "";
    // (Fase 101) En el sillón reclinable con masaje se descansa (sube el sueño, a la mitad que en la cama) y se relaja.
    const masaje = m.accion === "sentado" && !!j.objs.get(String(m.mueble || "").split(":")[0])?.d.descansa;
    const llena = m.accion === "dormido" || masaje ? "sueno" : m.accion === "duchando" || m.accion === "banando" ? "ducha" : m.accion === "sentado" && mueble === "inodoro" ? "bano" : "";
    this.llenando = llena;
    for (const [k] of NECESIDADES) {
      if (k === llena) this.v[k] = lim(this.v[k] + (100 / 60) * dt * (masaje ? 0.5 : 1));
      else this.v[k] = lim(this.v[k] - (100 / (VACIA_MIN[k] * 60)) * dt * (m.accion === "dormido" && k === "diversion" ? 0.3 : 1));
    }
    // Jugar quita el aburrimiento solito: columpio, trampolín y las traes.
    if (m.accion === "columpio" || j.traes?.activo) this.v.diversion = lim(this.v.diversion + 1.6 * dt);
    if (masaje) this.v.diversion = lim(this.v.diversion + 0.7 * dt);
    if (llena && this.v[llena] >= 99.5 && this._avisoLleno !== llena) { this._avisoLleno = llena; this.j.sonar("necesidad", { volumen: 0.6 }); }
    if (!llena) this._avisoLleno = "";
    this.pintar();
    this._consecuencias(dt);
    if ((this._g = (this._g || 0) + dt) > 10) { this._g = 0; this.guardar(); }
    // Si algo ya hace falta, tu monito lo dice (de vez en cuando, nunca a cada rato).
    const ahora = performance.now();
    if (ahora - this.ultDice > 45000 && !m.accion) {
      const peor = NECESIDADES.map(([k]) => k).sort((a, b) => this.v[a] - this.v[b])[0];
      if (this.v[peor] < 22) {
        this.ultDice = ahora;
        j._globo(m, j.solo && peor === "diversion" ? "Me aburro… ¿al columpio o al trampolín?" : DICE[peor].replace("las traes", `las traes con ${j.pareja}`), 4200);
        if (peor === "sueno") { j.gesto(m, "estira"); j.sonar("bostezo", { volumen: 0.6 }); }
      }
    }
  }
}
