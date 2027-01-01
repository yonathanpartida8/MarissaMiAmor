/**
 * LOS GRÁFICOS DE LA CASITA (Fase 56): cinco perfiles que de verdad cambian lo que se dibuja.
 *
 *   max   Máximo rendimiento — sin animaciones de adorno, sin filtros ni sombras, 1 partícula.
 *   rend  Rendimiento        — animaciones básicas (fx1), pocas partículas.
 *   equi  Equilibrado        — + pixel art, brillos, rayos de sol y sombritas de pared (fx2).
 *   cal   Calidad            — + pixel más fino, sombras en el piso, polvito de luz (fx3).
 *   ultra Ultra calidad      — + capa WebGL 2 (fx4): luces en tiempo real, lluvia y relámpagos
 *                              con sombreado, luciérnagas, viñeta. Si no hay WebGL 2, se queda en
 *                              lo de Calidad y lo avisa.
 *
 * Las clases fx1..fx4 son acumulativas y el CSS (casita.css) sólo prende lo de cada nivel. La capa
 * WebGL dibuja a media resolución, a 30 cuadros por segundo como mucho, y se detiene sola si la casita
 * se esconde, se sale o se pierde el contexto.
 */
import { latido } from "./vivas.js";
export const PERFILES = [
  ["max", "Máximo rendimiento", "Lo más ligero: sin efectos ni sombras, para que no se caliente"],
  ["rend", "Rendimiento", "Animaciones básicas, sin filtros"],
  ["equi", "Equilibrado", "Pixel art, muebles con luz por material (tela, madera, metal) y brillos de lámparas"],
  ["cal", "Calidad", "Pixel más fino, sombras de cada lámpara en el 3D, polvito de luz y más partículas"],
  ["ultra", "Ultra calidad", "Luces en tiempo real (WebGL 2), lluvia y relámpagos con sombreado y luciérnagas"],
];
const NIVEL = { max: 0, rend: 1, equi: 2, cal: 3, ultra: 4 };
const PARTES = { max: 1, rend: 2, equi: 4, cal: 8, ultra: 12 };
const GFX = "editordev:casita-gfx";
const DESDE_MODO = { ultra: "max", rendimiento: "rend", equilibrado: "equi", calidad: "cal" };

export function leerGfx() {
  try { const v = localStorage.getItem(GFX); if (v in NIVEL) return v; } catch (e) { /* nada */ }
  return DESDE_MODO[document.documentElement.dataset.modo] || "equi";
}
export function guardarGfx(k) { try { localStorage.setItem(GFX, k); } catch (e) { /* nada */ } }
export const nivel = (k) => NIVEL[k] ?? 2;
export const maxParticulas = (k) => PARTES[k] ?? 4;

/** El filtro pixel: más fino en Calidad y Ultra (cuadritos de 3), más grueso en Equilibrado (de 4). */
export function filtroPixel(k) {
  // (Fase 68) Mejor pixel: la misma rejilla que los muebles (4 del mundo, empezando en la orilla de cada dibujo, así
  // lo que se mueve cae justo en los cuadritos de lo quieto), un cuadrito por muestra sin encimarse (antes se
  // engordaban y se mezclaban los colores), los colores en escalones y la orilla sin medias transparencias.
  const n = nivel(k) >= 3 ? 10 : 8, esc = Array.from({ length: n }, (_, i) => (i / (n - 1)).toFixed(3)).join(" ");
  return `<svg class="ca-filtros" aria-hidden="true" width="0" height="0"><filter id="ca-pixel" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feFlood x="1" y="1" width="2" height="2"/><feComposite width="4" height="4"/><feTile result="t"/><feComposite in="SourceGraphic" in2="t" operator="in"/><feMorphology operator="dilate" radius="1"/><feComponentTransfer><feFuncR type="discrete" tableValues="${esc}"/><feFuncG type="discrete" tableValues="${esc}"/><feFuncB type="discrete" tableValues="${esc}"/><feFuncA type="discrete" tableValues="0 .55 1"/></feComponentTransfer></filter></svg>`;
}

/* ═════════════ La capa WebGL 2 (sólo Ultra) ═════════════ */
const VS = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform vec2 res; uniform float t, noche, lluvia, viento, flash, afuera, oscuro, efectos;
uniform vec3 ambiente;
uniform int n; uniform vec4 luz[16]; uniform vec3 tono[16];
// (Fase 125) El cuarto por dentro (x, y, ancho, alto), sus ventanas (x, y, alcance, cuánta luz), el color del sol o la luna,
// el de los rincones (y cuánto) y de qué tamaño para abajo una lámpara lleva su resplandor.
uniform vec4 sala, ventana[4], rincon; uniform int nv; uniform vec3 solc; uniform float halo;
// (Fase 126) Los rayos que entran por las ventanas (de dónde: x, y, medio ancho, medio alto; y dónde caen), su color y su
// fuerza, cuánto mide aquí un paso del mundo, y si una luz es una pantalla (alumbra ancho).
uniform vec4 campo; uniform vec4 hz0[4], hz1[4], solh; uniform int nh; uniform float esc; uniform float ancha[16];
float haz(vec2 p) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) { if (i >= nh) break;
    for (int k = 0; k < 9; k++) { float f = (float(k) + 0.5) / 9.0; vec2 c = mix(hz0[i].xy, hz1[i].xy, f), e = mix(hz0[i].zw, hz1[i].zw, f), q = abs(p - c) / max(e, vec2(1.0)); s += (1.0 - smoothstep(0.62, 1.02, q.x)) * (1.0 - smoothstep(0.35, 1.05, q.y)) * (1.0 - f * 0.6) * (0.82 + 0.18 * sin((p.x - c.x) / max(e.x, 1.0) * 7.0 + t * 0.25 + float(i))); } }
  return s / 4.5;
}
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float bayer(vec2 p) { vec2 q = mod(floor(p), 4.0); float a = mod(q.x + q.y * 2.0, 4.0); return (a * 4.0 + mod(q.x * 3.0 + q.y, 4.0)) / 16.0; }
void main() {
  vec2 px = vec2(uv.x, 1.0 - uv.y) * res;
  // (Fase 63) La luz ya no se SUMA encima (eso hacía manchas blancas): cada lámpara sólo abre la oscuridad a su alrededor,
  // con caída suave y en escalones de pixel, y deja un tinte cálido muy leve. De día, oscuro = 0: no pasa nada.
  float abre = 0.0; vec3 tinte = vec3(0.0), resp = vec3(0.0); float peso = 0.0, tr = bayer(gl_FragCoord.xy);
  for (int i = 0; i < 16; i++) {
    if (i >= n) break;
    vec4 L = luz[i];
    float d = length((px - L.xy) / vec2(1.0, 0.8)) / L.z;
    float f = L.w * pow(clamp(1.0 - d, 0.0, 1.0), 1.6);
    abre = 1.0 - (1.0 - abre) * (1.0 - f);
    tinte += tono[i] * f; peso += f;
    // (Fase 125) El resplandor junto a la lámpara, de su color y en escalones.
    if (ancha[i] > 0.5) { float q = pow(clamp(1.0 - d * 0.75, 0.0, 1.0), 2.2); resp += tono[i] * L.w * floor(q * 16.0 + tr * 0.9) / 16.0 * 1.15; }
    if (L.z < halo) { float q = pow(clamp(1.0 - d * 1.9, 0.0, 1.0), 2.0); resp += tono[i] * L.w * floor(q * 12.0 + tr * 0.8) / 12.0; }
  }
  // (Fase 72) Escalones más finos (menos puntitos) y, con el foco del techo prendido, el cuarto queda bien alumbrado.
  abre = min(1.0, floor(abre * 18.0 + bayer(gl_FragCoord.xy) * 0.9) / 18.0);
  float a = oscuro * (1.0 - abre * 0.93);
  vec3 c = ambiente * a;
  if (peso > 0.0) c += (tinte / peso) * 0.07 * abre * smoothstep(0.05, 0.4, oscuro);
  c += resp * mix(0.04, 0.13, smoothstep(0.05, 0.45, oscuro));
  // (Fase 125) La profundidad del cuarto: los rincones se van a una sombra de color (no gris) y la luz de la ventana baña la
  // pared y el piso de su lado, dorada de tarde y azulita de luna.
  if (sala.z > 1.0) {
    vec2 q = (px - sala.xy) / sala.zw;
    if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
      float e = smoothstep(0.0, 0.3, min(q.x, 1.0 - q.x)) * smoothstep(-0.02, 0.24, q.y) * mix(1.0, smoothstep(0.0, 0.12, 1.0 - q.y), 0.6);
      float r = floor((1.0 - e) * (1.0 - abre * 0.75) * 12.0 + tr * 0.9) / 12.0 * rincon.a * smoothstep(0.0, 0.07, q.y);
      c = c * (1.0 - r) + rincon.rgb * r; a = 1.0 - (1.0 - a) * (1.0 - r);
      float s = 0.0;
      for (int i = 0; i < 4; i++) { if (i >= nv) break; vec4 v = ventana[i]; vec2 dv = (px - v.xy) / v.z; dv.y *= dv.y > 0.0 ? 0.72 : 1.5; s += v.w * pow(clamp(1.0 - length(dv), 0.0, 1.0), 1.5); }
      c += solc * floor(min(s, 1.0) * 14.0 + tr * 0.9) / 14.0;
      // (Fase 126) El rayo de sol (o de luna) en el aire, y el polvito que flota y sólo se ve donde le pega la luz.
      if (efectos > 0.5) {
        float z = nh > 0 ? haz(px) : 0.0; c += solh.rgb * solh.a * 1.25 * floor(min(z, 1.4) * 16.0 + tr * 0.9) / 16.0;
        float cerca = min(1.0, dot(resp, vec3(0.33)) * 1.6); vec2 w = (px - sala.xy) / max(esc, 0.05);
        for (int l = 0; l < 2; l++) {
          float fl = float(l), ce = 30.0 - fl * 9.0; vec2 g = w / ce + vec2(sin(t * 0.07 + fl * 2.0) * 0.6 + fl * 7.3, t * (0.028 + fl * 0.017)), id = floor(g), f = fract(g);
          float h1 = h(id + fl * 17.0), h2 = h(id.yx + 3.7 + fl); if (h1 < 0.42) continue;
          vec2 o2 = vec2(0.5 + 0.34 * sin(t * (0.19 + h1 * 0.2) + h2 * 6.3), 0.5 + 0.34 * cos(t * (0.15 + h2 * 0.2) + h1 * 6.3)), dq = abs(f - o2) * ce * esc;
          float m = 1.0 - smoothstep(0.55, 0.85, max(dq.x, dq.y) / (h2 > 0.86 ? 1.1 : 0.62)), v = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(t * (0.5 + h1) + h2 * 20.0), 2.0);
          c += (solh.rgb * min(z, 1.0) * 1.5 * min(1.0, solh.a * 7.0) + (peso > 0.0 ? tinte / peso : vec3(0.0)) * cerca * 0.32) * m * v;
        }
      }
    }
  }
  // (Fase 129) El jardín: en sus mismos cuadritos (3 del mundo), la sombra de las nubes que cruza el pasto, los rayos del sol
  // entre las copas y la neblina que se queda sobre el agua. campo = (dónde empieza el mundo: x, y; cuánto sol; cuánta neblina).
  if (campo.z + campo.w > 0.0 && efectos > 0.5) {
    vec2 g = floor((px - campo.xy) / (esc * 3.0)), w = g * 3.0; float b = bayer(g + 0.5), suelo = smoothstep(452.0, 540.0, w.y);
    if (campo.z > 0.0) {
      vec2 q = vec2(w.x * 0.0021 - t * 0.021, w.y * 0.0038 - t * 0.004); float nu = vn(q) * 0.62 + vn(q * 2.3 + 7.1) * 0.28 + vn(q * 5.7 + 3.0) * 0.1;
      float so = floor(smoothstep(0.5, 0.66, nu) * 5.0 + b * 0.9) / 5.0 * 0.2 * campo.z * suelo; c = c * (1.0 - so) + vec3(0.07, 0.1, 0.26) * so; a = 1.0 - (1.0 - a) * (1.0 - so);
      float cl = 1.0 - smoothstep(0.42, 0.56, nu), u = (w.x + w.y * 0.62) * 0.0062, ra = smoothstep(0.52, 0.86, vn(vec2(u, t * 0.05)) * 0.7 + vn(vec2(u * 3.1 + 5.0, t * 0.08)) * 0.3);
      c += mix(vec3(1.0, 0.9, 0.62), vec3(1.0, 0.68, 0.38), step(0.05, noche)) * floor(ra * cl * 6.0 + b * 0.9) / 6.0 * 0.075 * campo.z * smoothstep(300.0, 620.0, w.y);
    }
    if (campo.w > 0.0) {
      float yr = 1205.0 + 28.0 * sin(w.x / 210.0), rio = exp(-abs(w.y - yr + 16.0) / 74.0) * step(w.x, 2290.0), poza = exp(-length((w - vec2(430.0, 690.0)) / vec2(150.0, 66.0)) * 1.1), hondo = smoothstep(2230.0, 2330.0, w.x) * 0.9;
      vec2 q = vec2(w.x * 0.0052 - t * 0.05, w.y * 0.016 + sin(t * 0.09) * 0.4); float ne = vn(q) * 0.6 + vn(q * 2.1 + 4.0) * 0.4;
      float m = floor(clamp((rio + poza + hondo + lluvia * 0.35 * suelo) * smoothstep(0.28, 0.78, ne), 0.0, 1.0) * 7.0 + b * 0.9) / 7.0 * campo.w * 0.3;
      vec3 cn = noche > 0.9 ? vec3(0.42, 0.5, 0.78) : noche > 0.1 ? vec3(1.0, 0.82, 0.72) : vec3(0.93, 0.97, 1.0); c = c * (1.0 - m) + cn * m; a = 1.0 - (1.0 - a) * (1.0 - m);
    }
  }
  // Luciérnagas chiquitas (afuera, de noche, sin lluvia; las del jardín son de verdad: hojas.js).
  if (campo.w <= 0.0 && efectos > 0.5 && afuera > 0.5 && noche > 0.5 && lluvia < 0.1) {
    for (int i = 0; i < 7; i++) {
      float fi = float(i);
      vec2 q = vec2(fract(h(vec2(fi, 1.0)) + sin(t * 0.13 + fi) * 0.08), 0.45 + 0.4 * fract(h(vec2(fi, 7.0)) + cos(t * 0.11 + fi * 2.0) * 0.06)) * res;
      float b = 0.5 + 0.5 * sin(t * (1.4 + fi * 0.2) + fi * 3.0);
      // (Fase 66) En pixel: un cuadrito brillante con su orilla tenue (no una bolita borrosa).
      vec2 dq = abs(floor(px) - floor(q)); float m = max(dq.x, dq.y);
      c += vec3(1.0, 0.94, 0.6) * (step(m, 0.5) + 0.35 * step(m, 1.5)) * b * 0.32;
    }
  }
  // (Fase 66) La lluvia ya no se dibuja aquí: son las gotitas pixel de lluvia.js (las rayitas lisas no eran pixel).
  // El relámpago: aclara un poquito desde arriba (sin pantalla blanca).
  c += vec3(0.8, 0.86, 1.0) * flash * (afuera > 0.5 ? 0.26 : 0.1) * (1.1 - uv.y * 0.5);
  // (Fase 66) Sin viñeta: era un degradado liso, no pixel.
  color = vec4(c, a);
}`;

/** Crea la capa; devuelve null si el teléfono no tiene WebGL 2 (entonces se usa lo de Calidad). */
export function crearCapaGL(j, nv = 4) {
  const cv = document.createElement("canvas");
  cv.className = "ca-gl";
  cv.setAttribute("aria-hidden", "true");
  let gl = null;
  try { gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader"); return s; };
  let pr;
  try {
    pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "link");
  } catch (e) { console.warn("[casita] WebGL 2:", e.message); return null; }
  gl.useProgram(pr);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const ap = gl.getAttribLocation(pr, "p");
  gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const U = {};
  for (const k of ["res", "t", "noche", "lluvia", "viento", "flash", "afuera", "ambiente", "campo", "n", "luz", "tono", "oscuro", "efectos", "sala", "ventana", "nv", "solc", "rincon", "halo", "hz0", "hz1", "solh", "nh", "esc", "ancha"]) U[k] = gl.getUniformLocation(pr, k);
  const luces = new Float32Array(64), tonos = new Float32Array(48), vents = new Float32Array(16), hz0 = new Float32Array(16), hz1 = new Float32Array(16), anchas = new Float32Array(16);
  // (Fase 126) Cada luz se prende y se apaga con su transición, y las que están vivas (la vela, la tele…) se mueven.
  const vivas = new Map(); let cuartoAnt = "", soloAire = false;
  // (Fase 63) En todos los modos: los ligeros dibujan más chiquito y menos seguido (y sin lluvia ni luciérnagas).
  let rq = 0, ult = 0, urgente = false, perdido = false, muerto = false, escala = 0.5, ultFirma = "", cada = 32, efectos = 1;
  const ajustar = (k) => { escala = [0.3, 0.36, 0.45, 0.55, 0.65][k] ?? 0.5; cada = k <= 1 ? 66 : 32; efectos = k >= 4 ? 2 : k >= 2 ? 1 : 0; ultFirma = ""; };
  ajustar(nv);
  const t0 = performance.now();
  const hex = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || "").trim()); const v = m ? parseInt(m[1], 16) : 0xffd68c; return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; };
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perdido = true; cancelAnimationFrame(rq); if (!muerto) j._sinGL?.("Se perdió la capa de luces"); });

  // (Fase 76) El tamaño del lienzo se sabe cuando cambia (no se pregunta en cada cuadro: preguntarlo obligaba al
  // teléfono a recalcular toda la casita en cada cuadro y daba tirones al deslizar y al hacer zoom).
  let cw = 0, ch = 0;
  try { new ResizeObserver((l) => { const r = l[l.length - 1].contentRect; cw = r.width; ch = r.height; urgente = true; }).observe(cv); } catch (e) { /* sin ResizeObserver: se pregunta */ }
  function medir() {
    const w = cw || cv.clientWidth, h = ch || cv.clientHeight;
    const W = Math.max(1, Math.round(w * escala)), H = Math.max(1, Math.round(h * escala));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H); }
    return [W, H];
  }
  // (Fase 77) Cuando nada cambia (de día, sin lluvia, mismas luces), la capa se duerme y se asoma cada ratito en vez de
  // despertar 60 veces por segundo; en cuanto algo se mueve (deslizar, zoom, noche, lluvia) vuelve a cuadro por cuadro.
  let quietos = 0, tq = 0;
  function cuadro(ahora) {
    rq = 0;
    if (perdido || !j.vivo || document.hidden) return;
    if (quietos > 12 && !urgente) { tq = setTimeout(() => { tq = 0; if (!rq) rq = requestAnimationFrame(cuadro); }, 180); }
    else rq = requestAnimationFrame(cuadro);
    if (j._pellizcando) return;   // (Fase 76: mientras pellizcas, la capa se escala igual que la casita)
    // 30 cuadros por segundo como mucho (15 en los modos ligeros)… salvo cuando la cámara se mueve o haces zoom: ahí
    // la luz se acomoda en el mismo cuadro, para que no se quede atrás (se veía temblar y parpadear). (Fase 76)
    if (!urgente && ahora - ult < (soloAire ? Math.max(cada, efectos > 1 ? 45 : 70) : cada)) return;
    urgente = false;
    // Si el teléfono va lento (más de 70 ms entre cuadros seguido), baja la resolución.
    const dt = ahora - ult; ult = ahora;
    if (dt > 70 && dt < 500) { escala = Math.max(0.33, escala - 0.02); }
    const [W, H] = medir(), s = W / Math.max(1, cw || cv.clientWidth);
    const e = j.estadoGL();
    let n = 0, mueve = false, late = false; const seg = (ahora - t0) / 1000, paso = Math.min(1, Math.min(dt, 120) / 130), igual = cuartoAnt === e.c;
    if (!igual) { vivas.clear(); cuartoAnt = e.c; }
    e.luces.forEach((L, i) => {
      const k = L.id || "f" + i; let v = vivas.get(k); if (!v) vivas.set(k, (v = { cur: igual ? 0 : L.i, t0: ahora, n: (k.length * 7 + (k.charCodeAt(k.length - 1) || 0)) % 13 }));
      v.L = L; v.vis = ahora; v.meta = L.i;
    });
    for (const [k, v] of vivas) {
      if (v.vis !== ahora) v.meta = 0;
      if (Math.abs(v.meta - v.cur) > 0.012) { v.cur += (v.meta - v.cur) * paso; mueve = true; } else v.cur = v.meta;
      if (v.meta === 0 && v.cur <= 0.012) { vivas.delete(k); continue; }
      const L = v.L; if (n >= 16) break;
      if (L.x < -L.r || L.x > (cw || cv.clientWidth) + L.r) continue;
      let i2 = v.cur, c2 = hex(L.c);
      if (L.vivo && efectos) { late = true; const q = latido(L.vivo, seg, v.n); i2 *= q.i; if (q.k) c2 = q.k.map((z) => z / 255); if (L.vivo === "neon" && ahora - v.t0 < 620 && igual) i2 *= ((ahora - v.t0) / 70 | 0) % 3 === 1 ? 0.2 : 1; }
      luces.set([L.x * s, L.y * s, L.r * s, i2], n * 4); tonos.set(c2, n * 3); anchas[n] = L.vivo === "tele" ? 1 : 0;
      n++;
    }
    const nh = efectos ? Math.min(4, e.haces?.length || 0) : 0;
    for (let i = 0; i < nh; i++) { const z = e.haces[i]; hz0.set(z.slice(0, 4).map((v) => v * s), i * 4); hz1.set(z.slice(4, 8).map((v) => v * s), i * 4); }
    // Si nada se mueve (sin lluvia, relámpago ni luciérnagas) y las luces siguen igual, no se vuelve a dibujar.
    // (Fase 125) El cuarto y sus ventanas.
    const S = e.sala, nve = Math.min(4, e.ventanas?.length || 0);
    for (let i = 0; i < nve; i++) { const v = e.ventanas[i]; vents.set([v.x * s, v.y * s, v.r * s, v.i], i * 4); }
    const anima = efectos && e.afuera && e.noche > 0.5 && e.lluvia < 0.1 || e.flash > 0 || mueve || late || (efectos && !!S && e.aire) || (efectos && !!e.campo);
    soloAire = anima && !mueve && !e.flash;
    const firma = anima ? "" : `${W}x${H}|${e.oscuro}|${n}|${luces.subarray(0, n * 4).join(",")}|${S ? S.join(",") : ""}|${nve}|${vents.subarray(0, nve * 4).join(",")}|${e.solc}|${e.rincon}`;
    if (firma && firma === ultFirma) { quietos++; return; }
    quietos = 0;
    ultFirma = firma;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.res, W, H);
    gl.uniform1f(U.t, (ahora - t0) / 1000);
    gl.uniform1f(U.noche, e.noche); gl.uniform1f(U.lluvia, e.lluvia); gl.uniform1f(U.viento, e.viento);
    gl.uniform1f(U.flash, e.flash); gl.uniform1f(U.afuera, e.afuera ? 1 : 0);
    gl.uniform1f(U.oscuro, e.oscuro); gl.uniform1f(U.efectos, efectos);
    gl.uniform3fv(U.ambiente, e.ambiente); if (e.campo) gl.uniform4f(U.campo, e.campo[0] * s, e.campo[1] * s, e.campo[2], e.campo[3]); else gl.uniform4f(U.campo, 0, 0, 0, 0);
    gl.uniform1i(U.n, n);
    if (S) gl.uniform4f(U.sala, S[0] * s, S[1] * s, S[2] * s, S[3] * s); else gl.uniform4f(U.sala, 0, 0, 0, 0);
    gl.uniform1i(U.nv, nve); gl.uniform4fv(U.ventana, vents); gl.uniform3fv(U.solc, e.solc || [0, 0, 0]); gl.uniform4fv(U.rincon, e.rincon || [0, 0, 0, 0]);
    gl.uniform1f(U.halo, (e.halo || 0) * s);
    gl.uniform1i(U.nh, nh); gl.uniform4fv(U.hz0, hz0); gl.uniform4fv(U.hz1, hz1); gl.uniform4fv(U.solh, e.solh || [0, 0, 0, 0]); gl.uniform1f(U.esc, (e.k || 1) * s); gl.uniform1fv(U.ancha, anchas);
    gl.uniform4fv(U.luz, luces); gl.uniform3fv(U.tono, tonos);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return {
    n: cv,
    prender() { if (!rq && !tq && !perdido) { ult = 0; ultFirma = ""; quietos = 0; rq = requestAnimationFrame(cuadro); } },
    parar() { cancelAnimationFrame(rq); rq = 0; clearTimeout(tq); tq = 0; },
    /** (Fase 76) La cámara se movió: en el siguiente cuadro se acomoda la luz, sin esperar su turno. */
    ya() { urgente = true; quietos = 0; clearTimeout(tq); tq = 0; if (!rq && !perdido && j.vivo) rq = requestAnimationFrame(cuadro); },
    /** (Fase 132) Pintar ahorita mismo, en este cuadro (la capa acaba de cambiar de lugar). */
    una() { if (perdido || !j.vivo) return; cancelAnimationFrame(rq); rq = 0; clearTimeout(tq); tq = 0; urgente = true; quietos = 0; ultFirma = ""; cuadro(performance.now()); },
    ajustar(k) { ajustar(k); this.nv = k; },
    destruir() { muerto = true; cancelAnimationFrame(rq); rq = 0; clearTimeout(tq); tq = 0; try { gl.deleteProgram(pr); gl.deleteBuffer(buf); gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) { /* nada */ } cv.remove(); },
  };
}
