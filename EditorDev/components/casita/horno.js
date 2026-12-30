/**
 * (Fase 126) EL HORNO DE LUZ: la luz de cine de los cuartos en la vista normal (la casita de siempre, sin girarla).
 *
 * Antes las paredes y el piso eran texturas parejas con un tinte encima. Ahora cada cuarto se «hornea» con WebGL 2: se
 * calcula, cuadrito por cuadrito, cuánta luz le llega de verdad a cada pedacito de pared, de piso y de techo:
 *
 *   · EL SOL (o la luna) entra por cada ventana según la hora (sol.js) y pinta en el piso y en las paredes su parche con
 *     la sombra de la cruz de la ventana; los muebles que estorban le hacen su sombra encima.
 *   · CADA LÁMPARA alumbra con su color y su alcance, y todo lo que hay en medio proyecta una SOMBRA SUAVE con la forma
 *     de su propio dibujo (nítida junto al mueble, difuminada mientras más lejos: la penumbra de una luz con tamaño).
 *   · LA LUZ INDIRECTA: el parche de sol rebota y calienta la pared y el techo; el piso de madera tiñe tantito los
 *     zoclos, y la pared rosa, el piso de junto.
 *   · LA OCLUSIÓN: los rincones, lo de debajo de los muebles y lo de atrás de los cuadros quedan en su sombrita.
 *   · EL REFLEJO: el piso pulido refleja los muebles, la pared y la ventana, más borroso mientras más mate.
 *   · LOS MATERIALES ESCANEADOS (materiales.js): la veta de la madera de verdad en cada tabla, el yeso, el azulejo.
 *
 * Se calcula UNA vez y se guarda en un lienzo; sólo se repite si algo cambia (una lámpara, un mueble, la hora), en
 * franjas repartidas en varios cuadros para que el teléfono nunca se trabe. Mientras juegas no cuesta nada.
 *
 * También guarda un mapita de cuánta luz hay en el piso: con él se alumbran las alfombras, los muebles y los monitos
 * (luz2d.js): si tu monito cruza el rayo de sol, se ilumina.
 *
 * Sin WebGL 2 (o en Máximo rendimiento) se queda el cuarto pintado de siempre: no se pierde nada.
 */
import { cuarto, inicioDe, paredDe, muroDeObj, H, PISO, FONDO_3D, FRENTE_3D, TECHO_ATRAS, TECHO_FRENTE, CUARTOS } from "./cuartos.js";
import { texParedR, texLambrin, LAMBRIN_ARRIBA, LAMBRIN_ALTO } from "./texturas.js";
import { hondura, ELEV_GIRO } from "./girar.js";
import { hondo, yDeHondo, DZ } from "./vista3d.js";
import { nivel } from "./graficos.js";
import { luzDe, horaSol, nubes } from "./sol.js";
import { vidaLuz } from "./vivas.js";
import { materiales, PISOS, TAPICES, TAPIZ_LISO, matLambrin, pedirMateriales, REAL } from "./materiales.js";

const ALTO = 760, NO = 30, NL = 8, NV = 4, LS = 64, HR = (PISO - TECHO_ATRAS) / FONDO_3D, KZ = DZ / Math.log(FRENTE_3D / FONDO_3D);
/** (El sol entra más acostado que en el 3D: así su parche cae enfrente de los muebles, donde se ve.) */
const BAJA = 0.68;
const lin = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""), n = m ? parseInt(m[1], 16) : 0xffd68c; return [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.pow(v / 255, 2.2)); };

const CAB = "#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D; precision mediump sampler2DArray;\n";
const VS = CAB + "in vec2 p; void main() { gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }";
const FS = CAB + `
out vec4 o;
uniform sampler2D base, tono, rel; uniform sampler2DArray sil;
uniform vec4 geo;                 // ancho del cuarto, KZ, hondo del cuarto, alto del cuarto
uniform vec4 px;                  // cuánto mide un cuadrito, alto del lienzo en cuadritos, ¿sólo la luz?, calidad
uniform vec4 mPiso, mPared, mLam; // material, cuánto se nota, rugosidad, relieve
uniform vec4 extra;               // ¿tablas?, alto del lambrín, ·, ·
uniform vec3 cielo, suelo, rebote, sol, claro, cPiso, cPared, sube, gana;
uniform vec4 solDir, tonoC;       // (baja, ladea, ·, oclusión) (saturación, contraste, ·, exposición)
uniform int no, nl, nv;
uniform vec4 ob[${NO}], oc[${NO}], os[${NO}]; // (x, hondura, medio ancho, capa) (h0, h1, grueso, su luz) (X, Y, escala, ¿refleja?)
uniform vec4 lp[${NL}], lc[${NL}], lx[${NL}]; // (x, −alto, hondura, alcance) (color, fuerza) (tipo, tamaño, ·, ·)
uniform vec4 vp[${NV}], vq[${NV}];
const float B = ${FONDO_3D.toFixed(4)}, F = ${FRENTE_3D.toFixed(4)}, PI0 = ${PISO.toFixed(1)}, HH = ${H.toFixed(1)}, TA = ${TECHO_ATRAS.toFixed(1)}, TF = ${TECHO_FRENTE.toFixed(1)};
float bayer(vec2 p) { ivec2 q = ivec2(p) & 3; int a = (q.x ^ q.y), b = q.y; int v = ((a & 1) << 3) | ((b & 1) << 2) | (a & 2) | ((b & 2) >> 1); return (float(v) + 0.5) / 16.0; }
float azar(float n) { return fract(sin(n * 91.345 + 4.17) * 47453.5453); }
float hondoDe(float t) { return geo.y * log(F / (B + (F - B) * clamp(t, 0.0, 1.0))); }
float lumi(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
ivec2 lugar(float m, vec2 q) { vec2 z = mod(floor(q), 128.0); return ivec2(vec2(mod(m, 4.0), floor(m / 4.0)) * 128.0 + z); }
/** Lo que deja pasar de luz lo que hay en medio: cada mueble es su propio dibujo de pie, y mientras más lejos de donde
 *  cae la sombra, más se difumina (se lee de una copia más borrosa de su silueta). */
float pasa(vec3 P, vec3 d, float R, float mia) {
  float t = 1.0; bool par = abs(d.z) < 0.5; if (par) return 1.0;
  for (int i = 0; i < no; i++) {
    vec4 a = ob[i], c = oc[i];
    if (c.w >= 0.0 && abs(c.w - mia) < 0.5) continue;
    float peor = 0.0;
    for (int k = 0; k < 2; k++) {
      float z = a.y + (k == 0 ? -0.32 : 0.32) * c.z, s = (z - P.z) / d.z;
      if (s <= 0.004 || s >= 0.985) continue;
      vec3 Q = P + d * s; float ph = max(2.5, R * s), an = a.z * 2.0, al = c.y - c.x;
      vec2 uv = vec2((Q.x - a.x) / an + 0.5, 1.0 - (-Q.y - c.x) / al), f = vec2(ph / an, ph / al);
      if (uv.x < -f.x || uv.x > 1.0 + f.x || uv.y < -f.y || uv.y > 1.0 + f.y) continue;
      vec2 b = smoothstep(-f, f * 0.6 + 0.001, uv) * smoothstep(-f, f * 0.6 + 0.001, 1.0 - uv);
      float al2 = textureLod(sil, vec3(uv, a.w), log2(max(1.0, max(f.x, f.y) * ${LS}.0))).a * b.x * b.y;
      peor = max(peor, al2);
    }
    t *= 1.0 - peor * 0.94;
    if (t < 0.03) break;
  }
  return t;
}
float porVentana(int i, vec3 P, out float a) {
  vec4 v = vp[i], q = vq[i]; float lado, s = solDir.y;
  if (v.x < 0.5) { a = geo.z - P.z; lado = P.x - s * a; }
  else if (v.x < 1.5) { a = P.x; lado = P.z - s * a; }
  else { a = geo.x - P.x; lado = P.z - s * a; }
  if (a < 0.5) return 0.0;
  float h = -P.y + solDir.x * a, b = 1.2 + a * 0.02, hm = (q.x + q.y) * 0.5, u = lado - v.y, w = h - hm;
  // (Si la ventana está chueca, su luz también.)
  float cs = cos(q.z), sn = sin(q.z); float u2 = u * cs - w * sn, w2 = u * sn + w * cs; float dl = abs(u2), dh = abs(w2), mh = (q.y - q.x) * 0.5;
  float d = (1.0 - smoothstep(v.z - b, v.z + b, dl)) * (1.0 - smoothstep(mh - b, mh + b, dh));
  float cruz = smoothstep(0.8, 2.6 + b * 0.8, dl) * smoothstep(0.8, 2.6 + b * 0.8, dh);
  return d * mix(0.3, 1.0, cruz) * v.w;
}
vec3 haciaSol(int i) { float k = vp[i].x, s = solDir.y; vec3 d = k < 0.5 ? vec3(-s, 0.0, 1.0) : k < 1.5 ? vec3(-1.0, 0.0, -s) : vec3(1.0, 0.0, -s); d.y = -solDir.x; return d; }
float ggx(vec3 N, vec3 L, vec3 V, float r) { vec3 Hh = normalize(L + V); float a = r * r, a2 = a * a, nh = max(dot(N, Hh), 0.0), nl1 = max(dot(N, L), 0.0), nv1 = max(dot(N, V), 0.1), d = nh * nh * (a2 - 1.0) + 1.0, k = a * 0.5; return a2 / (3.1416 * d * d) / (4.0 * mix(nl1, 1.0, k) * mix(nv1, 1.0, k)) * nl1; }
vec3 curva(vec3 c) { float m = max(max(c.r, c.g), c.b); if (m < 0.78) return c; float k = 0.78 + 0.22 * (1.0 - exp(-(m - 0.78) / 0.22)); vec3 r = c * (k / m); return mix(r, vec3(k), smoothstep(0.85, 2.4, m) * 0.62); }
void main() {
  vec2 t = vec2(gl_FragCoord.x, px.y - gl_FragCoord.y), M = t * px.x; float X = M.x, Y = M.y, w = geo.x, cx = w * 0.5, jit = bayer(floor(t));
  float se = abs(X - cx) / cx, u = clamp((se - B) / (F - B), 0.0, 1.0), yT = mix(TA, TF, u), yF = mix(PI0, HH, u), lado = X < cx ? -1.0 : 1.0;
  o = vec4(0.0);
  if (se > F + 0.002 || Y < TF) return;
  vec3 P, N, T1, T2; vec2 q; vec4 m; float esP = 0.0, esLam = 0.0, s0 = 1.0;
  if (Y < yT && se < B + (F - B) * clamp((TA - Y) / (TA - TF), 0.0, 1.0) + 0.001) {
    float a = clamp((TA - Y) / (TA - TF), 0.0, 1.0), sc = mix(B, F, a); P = vec3(cx + (X - cx) / sc, -geo.w, hondoDe(a)); N = vec3(0.0, 1.0, 0.0); T1 = vec3(1.0, 0.0, 0.0); T2 = vec3(0.0, 0.0, 1.0);
    q = vec2(P.x, P.z) * 0.5; m = vec4(${REAL.yeso}.0, 1.0, 0.9, 0.7);
  } else if (Y >= PI0 && abs(X - cx) <= cx * mix(B, F, min(1.0, (Y - PI0) / (HH - PI0)))) {
    float a = (Y - PI0) / (HH - PI0); s0 = mix(B, F, min(1.0, a)); P = vec3(cx + (X - cx) / s0, 0.0, hondoDe(a)); N = vec3(0.0, -1.0, 0.0); T1 = vec3(1.0, 0.0, 0.0); T2 = vec3(0.0, 0.0, -1.0);
    q = vec2(P.x, (Y - PI0) / s0) * 0.5; m = mPiso; esP = 1.0;
    // Cada tabla del piso, de su propio pedazo de madera.
    if (extra.x > 0.5) { float fi = floor(q.y / 8.0); q += vec2(azar(fi), azar(fi + 31.0)) * 128.0; }
  } else if (se <= B) {
    float h = (PI0 - Y) / B; P = vec3(cx + (X - cx) / B, -h, geo.z); N = vec3(0.0, 0.0, -1.0); T1 = vec3(1.0, 0.0, 0.0); T2 = vec3(0.0, 1.0, 0.0);
    q = M * 0.5; esLam = step(PI0 - Y, extra.y); m = esLam > 0.5 ? mLam : mPared;
  } else {
    float h = (yF - Y) / max(se, B); if (h < 0.0) return; P = vec3(lado < 0.0 ? 0.0 : w, -h, hondoDe(u)); N = vec3(-lado, 0.0, 0.0); T1 = vec3(0.0, 0.0, -1.0); T2 = vec3(0.0, 1.0, 0.0);
    q = vec2(u * 300.0, -h) * 0.5; esLam = step(h, extra.y); m = esLam > 0.5 ? mLam : mPared;
  }
  // El dibujo de siempre (el color) y su material de verdad (la veta, el yeso, el pelo de la alfombra).
  ivec2 it = ivec2(t), tb = textureSize(base, 0) - 1; float kb = 2.0 / px.x; // (la base va en cuadritos de 2)
  #define BA(d) pow(texelFetch(base, clamp(ivec2(t * px.x * 0.5) + d, ivec2(0), tb), 0).rgb, vec3(2.2))
  vec3 A = BA(ivec2(0));
  // (Las paredes de los lados se ven muy de lado: se junta su dibujo a lo largo para que no se vea granoso.)
  if (abs(N.x) > 0.5 && !(u > 0.22 && u < 0.6 && -P.y < 170.0)) {
    float hl = -P.y, k2 = lado * cx * (F - B); vec3 s2 = vec3(0.0); float n2 = 0.0;
    for (int i = -4; i <= 4; i++) { float du = float(i) * 2.0 / k2, u3 = clamp(u + du, 0.0, 1.0), y3 = mix(PI0, HH, u3) - hl * mix(B, F, u3); ivec2 t3 = ivec2(vec2(X + float(i) * 2.0, y3) * 0.5); if (abs(float(t3.x) * 2.0 - cx) / cx < B + 0.004) continue; s2 += pow(texelFetch(base, clamp(t3, ivec2(0), tb), 0).rgb, vec3(2.2)); n2 += 1.0; }
    if (n2 > 0.0) A = mix(A, s2 / n2, 0.8);
  }
  ivec2 lu = lugar(m.x, q); vec3 tn = texelFetch(tono, lu, 0).rgb * 2.0, rl = texelFetch(rel, lu, 0).rgb * 2.0 - 1.0;
  A *= mix(vec3(1.0), pow(tn, vec3(1.6)), m.y);
  vec2 g = vec2(lumi(sqrt(BA(ivec2(-2, 0)))) - lumi(sqrt(BA(ivec2(2, 0)))), lumi(sqrt(BA(ivec2(0, -2)))) - lumi(sqrt(BA(ivec2(0, 2)))));
  g = clamp(g, -0.3, 0.3) * 1.5 + rl.xy * m.w * 0.9; float ru = clamp(m.z + rl.z * 0.7 * (1.0 - m.z), 0.08, 1.0);
  vec3 G0 = N; N = normalize(N + T1 * g.x + T2 * g.y);
  vec3 ojo = vec3(cx, -330.0, -620.0), V = normalize(ojo - P); float h = -P.y;
  // ── La oclusión: los rincones del cuarto y lo que está junto o debajo de cada mueble ──
  float dA = geo.z - P.z, dL = min(P.x, w - P.x), dT = geo.w - h, ao = 1.0;
  #define RIN(d, f, l) (1.0 - f * exp(-max(d, 0.0) / l))
  if (abs(G0.z) < 0.5) ao *= RIN(dA, 0.3, 34.0); if (abs(G0.x) < 0.5) ao *= RIN(dL, 0.26, 36.0); if (abs(G0.y) < 0.5) ao *= RIN(h, 0.26, 26.0) * RIN(dT, 0.3, 46.0);
  float aoC = 1.0;
  for (int i = 0; i < no; i++) {
    vec4 a = ob[i], c = oc[i]; vec3 cc = vec3(a.x, -(c.x + c.y) * 0.5, a.y), md = vec3(a.z * 0.9, (c.y - c.x) * 0.5, c.z * 0.5), e = max(abs(P - cc) - md, 0.0); float l = length(e);
    if (l > 110.0) continue;
    if (esP > 0.5) {
      // En el piso: cuánto toca el piso ahí (sólo sus patas, o todo) y su sombrita ancha.
      float ux = clamp((P.x - a.x) / (a.z * 2.0) + 0.5, 0.02, 0.98), toca = textureLod(sil, vec3(ux, 0.955, a.w), 2.6).a, todo = textureLod(sil, vec3(ux, 0.8, a.w), 4.0).a;
      aoC *= 1.0 - (0.62 * toca * exp(-l / 7.0) + 0.36 * max(toca, todo) * exp(-l / 26.0)) * step(c.x, 24.0);
    } else if (abs(G0.z) > 0.5) {
      // En la pared del fondo: la silueta del mueble o del cuadro, corrida hacia abajo y borrosa según qué tan separado está.
      float ga = max(2.0, (geo.z - a.y - c.z * 0.5) * 0.3), ph = 9.0 + ga * 0.6; vec2 uv = vec2((P.x - a.x) / (a.z * 2.0) + 0.5, 1.0 - (h + ph * 0.55 - c.x) / (c.y - c.x)), f = vec2(ph / (a.z * 2.0), ph / (c.y - c.x));
      vec2 b = smoothstep(-f, f, uv) * smoothstep(-f, f, 1.0 - uv); aoC *= 1.0 - 0.6 * textureLod(sil, vec3(uv, a.w), log2(max(1.0, max(f.x, f.y) * ${LS}.0))).a * b.x * b.y * exp(-ga / 62.0);
    } else aoC *= 1.0 - 0.34 * exp(-l / 20.0);
  }
  float oc1 = clamp(solDir.w / 1.5, 0.8, 1.3); ao = pow(ao, oc1) * pow(aoC, oc1);
  float arriba = -N.y * 0.5 + 0.5;
  vec3 dif = mix(suelo, cielo, arriba) * mix(0.92, 1.05, clamp(1.0 - P.z / geo.z, 0.0, 1.0)) * ao, esp = vec3(0.0); float env = 0.05;
  // ── La luz que rebota: el piso tiñe lo de abajo de las paredes; las paredes, la orilla del piso ──
  vec3 am = mix(suelo, cielo, 0.5);
  if (esP > 0.5) dif += cPared * am * 0.2 * (exp(-dA / 90.0) + exp(-dL / 90.0)) * ao; else dif += (cPiso * am * 0.34 + rebote * 0.8) * exp(-h / 120.0) * ao;
  // ── El sol (o la luna) por cada ventana ──
  for (int i = 0; i < nv; i++) {
    float a, s = porVentana(i, P, a); vec3 L0 = haciaSol(i), L = normalize(L0); float n1 = dot(N, L);
    if (s > 0.01 && n1 > 0.0) {
      s *= pasa(P + G0 * 1.5, L0 * (vp[i].x < 0.5 ? a : 300.0), 9.0, -9.0); vec3 k = sol * s; dif += k * (0.4 + 0.6 * n1) * 2.7; esp += k * min(ggx(N, L, V, max(ru, 0.12)), 8.0) * env * 1.5;
    }
    vec4 v = vp[i], z = vq[i]; float hc = (z.x + z.y) * 0.5; vec3 c = v.x < 0.5 ? vec3(v.y, -hc, geo.z - 5.0) : vec3(v.x < 1.5 ? 5.0 : w - 5.0, -hc, v.y);
    // La claridad del cielo por la ventana (una luz grande y suave).
    vec3 d = c - P; float l = length(d); vec3 dn = d / max(l, 1.0); float f = v.w / (1.0 + pow(l / 210.0, 2.0)) * clamp((dot(N, dn) + 0.4) / 1.4, 0.0, 1.0);
    if (f > 0.02 && px.w > 0.5) f *= mix(0.35, 1.0, pasa(P + G0 * 2.0, d, 74.0, -9.0));
    dif += claro * f * 1.75 * mix(1.0, ao, 0.6); esp += claro * f * ggx(N, dn, V, max(ru, 0.24)) * env;
    // Su parche en el piso rebota: es otra luz, grande, calentita, que sube a la pared y al techo.
    float a0 = min(hc / max(solDir.x, 0.2), geo.z * 0.95); vec3 pc = v.x < 0.5 ? vec3(v.y + solDir.y * a0, -3.0, geo.z - a0) : vec3(v.x < 1.5 ? a0 : w - a0, -3.0, v.y + solDir.y * a0); d = pc - P; float l2 = dot(d, d), Ar = 2.0 * v.z * (z.y - z.x) / max(solDir.x, 0.4); dn = d / sqrt(max(l2, 1.0));
    dif += sol * cPiso * v.w * Ar / (3.1416 * (l2 + Ar)) * max(dn.y, 0.0) * clamp((dot(N, dn) + 0.25) / 1.25, 0.0, 1.0) * 1.9 * ao;
  }
  // ── Las lámparas ──
  for (int i = 0; i < nl; i++) {
    vec3 d = lp[i].xyz - P; float l = length(d), r = lp[i].w, ti = lx[i].x; if (l > r) continue; vec3 L = d / max(l, 0.5);
    float at = pow(1.0 - pow(l / r, 2.0), 2.0) / (1.0 + pow(l / (r * 0.4), 2.0)) * lc[i].w;
    // Cada una alumbra a su modo: 1, foco con campana (hacia abajo); 2, lámpara con pantalla (arriba y abajo, su
    // abanico en la pared); 3, pantalla (hacia enfrente).
    float haz = 1.0; if (ti > 0.5 && ti < 1.5) haz = mix(0.34, 1.12, smoothstep(-0.1, 0.62, -L.y)); else if (ti > 1.5 && ti < 2.5) haz = mix(0.32, 1.3, smoothstep(0.3, 0.68, abs(L.y))); else if (ti > 2.5) haz = mix(0.12, 1.25, smoothstep(-0.15, 0.55, L.z));
    float n1 = clamp((dot(N, L) + 0.12) / 1.12, 0.0, 1.0), k = at * haz; if (k * n1 < 0.003) { dif += lc[i].rgb * at * 0.08 * ao; continue; }
    float s = px.w > 0.5 || i < 3 ? pasa(P + G0 * 1.5, d, lx[i].y, float(i)) : 1.0;
    vec3 c = lc[i].rgb * k * mix(0.16, 1.0, s); dif += c * n1 * mix(1.0, ao, 0.45) + lc[i].rgb * at * (r > 800.0 ? 0.2 : 0.1) * ao; esp += c * min(ggx(N, L, V, max(ru, 0.16)), 5.0) * env * 1.4;
    // Lo que cae al piso, rebota tantito hacia arriba.
    if (esP < 0.5) dif += lc[i].rgb * cPiso * at * 0.16 * exp(-h / 210.0) * ao;
  }
  if (px.z > 0.5) { o = vec4(sqrt(clamp(dif / 4.0, 0.0, 1.0)), 1.0); return; }
  vec3 col = A * dif + esp;
  // ── El piso pulido refleja lo que tiene enfrente ──
  if (esP > 0.5 && ru < 0.8 && px.w > 0.5) {
    float pul = pow(1.0 - ru, 1.6), hp = (Y - PI0) / B, x2 = X + N.x * 9.0; vec3 R1 = cPared * am * mix(0.9, 0.55, clamp(hp / 260.0, 0.0, 1.0)); float fa = exp(-hp / 330.0) * 0.55;
    // la ventana, como una mancha de luz que baja hacia ti
    for (int i = 0; i < nv; i++) if (vp[i].x < 0.5) { float xv = cx + (vp[i].y - cx) * B, bo = 4.0 + ru * 60.0; vec2 dd = vec2(abs(x2 - xv) - vp[i].z * B, abs(hp - (vq[i].x + vq[i].y) * 0.5) - (vq[i].y - vq[i].x) * 0.5) / bo; R1 += (claro * 1.6 + sol * 0.3) * vp[i].w * (1.0 - smoothstep(-1.0, 1.0, dd.x)) * (1.0 - smoothstep(-1.0, 1.0, dd.y)); }
    for (int i = 0; i < no; i++) {
      vec4 a = ob[i], c = oc[i], z = os[i]; if (z.w < 0.5) continue; float hh = (Y - z.y) / z.z; if (hh < 0.0) continue;
      float bl = (0.02 + ru * 0.22) * hh + 1.0; vec2 uv = vec2((x2 - z.x) / (a.z * 2.0 * z.z) + 0.5, 1.0 - (hh - c.x) / (c.y - c.x)); if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0) continue;
      vec4 e = textureLod(sil, vec3(uv, a.w), log2(max(1.0, bl / (c.y - c.x) * ${LS}.0))); if (e.a < 0.03) continue;
      vec3 ce = pow(e.rgb / e.a, vec3(2.2)) * am * 0.95; float ff = exp(-hh / 130.0); R1 = mix(R1, ce, e.a); fa = mix(fa, ff, e.a);
    }
    col = mix(col, R1 * mix(vec3(1.0), A * 1.6, 0.4) + col * 0.35, clamp(pul * 0.62 * fa, 0.0, 0.8));
  }
  col *= tonoC.w; float L1 = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col + sube * (1.0 - smoothstep(0.0, 0.35, L1)) * 0.045, col * gana, smoothstep(0.05, 0.6, L1));
  col = max(vec3(0.0), mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, tonoC.x)); col = curva(col);
  vec3 s = pow(col, vec3(1.0 / 2.2)); s = mix(s, s * s * (3.0 - 2.0 * s), tonoC.y);
  // En escalones finitos tramados (pixel art), sin degradados borrosos.
  float m0 = max(max(s.r, s.g), s.b), e = floor(m0 * 72.0 + 0.3 + jit * 0.4) / 72.0; s *= e / max(m0, 0.001);
  o = vec4(clamp(s, 0.0, 1.0), 1.0);
}`;

function crearGL() {
  const cv = document.createElement("canvas"); let gl = null;
  try { gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: "low-power" }); } catch (e) { gl = null; }
  if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, VS), b = sh(gl.FRAGMENT_SHADER, FS);
  gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
  const U = {}, G = { cv, gl, p, listo: null, perdido: false, u: (n) => (n in U ? U[n] : (U[n] = gl.getUniformLocation(p, n))) };
  // (Se compila aparte, sin detener el juego; se pregunta hasta que ya casi está.)
  const par = gl.getExtension("KHR_parallel_shader_compile");
  G.preguntar = () => { if (G.listo != null) return G.listo; if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return null; G.listo = !!gl.getProgramParameter(p, gl.LINK_STATUS); if (!G.listo) try { console.warn("[casita] horno de luz:", gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p)); } catch (e) { /* nada */ } if (G.listo) G.armar(); return G.listo; };
  G.armar = () => {
    gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(p); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const tex = (tipo, u, n) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(tipo, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(tipo, k, v); gl.uniform1i(G.u(n), u); return t; };
    G.tBase = tex(gl.TEXTURE_2D, 0, "base"); G.tTono = tex(gl.TEXTURE_2D, 1, "tono"); G.tRel = tex(gl.TEXTURE_2D, 2, "rel"); G.tSil = tex(gl.TEXTURE_2D_ARRAY, 3, "sil");
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 7, gl.RGBA8, LS, LS, NO); G.capas = [];
    const liso = new Uint8Array([128, 128, 128, 255]); for (const u of [1, 2]) { gl.activeTexture(gl.TEXTURE0 + u); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, liso); }
    G.tLuz = gl.createTexture(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, G.tLuz); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 190, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    G.fLuz = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, G.fLuz); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, G.tLuz, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G.perdido = true; });
  return G;
}

/** Cómo alumbra cada lámpara: 1 campana (hacia abajo), 2 con pantalla (arriba y abajo), 3 una pantalla, 0 pareja. */
const modoLuz = (d) => (vidaLuz(d) === "tele" ? 3 : d.techo ? (/papel|pelon|candil|esfera|plafon/.test(d.k) ? 0 : 1) : /lampara|buro|arco/.test(d.k) ? 2 : 0);

export class Horno {
  constructor(j) { this.j = j; this.v = 0; this.hechos = new Map(); this.G = null; this.fallo = false; this.rq = 0; this.tarea = null; }
  get on() { return !this.fallo && nivel(this.j.gfx) >= 1 && this.j.raiz?.classList.contains("pixel"); }
  /** ¿Ese cuarto ya está horneado (y se ve)? */
  esta(c) { return this.on && !!this.hechos.get(c)?.listo; }
  /** Algo cambió. `suave`: con su transición (al prender una lámpara); si no, de golpe (al mover un mueble). */
  pedir(ms = 60) {
    clearTimeout(this.t); this.t = setTimeout(() => this._revisar(), ms);
  }
  _gl() {
    if (this.fallo) return null;
    if (this.G?.perdido) { this.G = null; if ((this.veces = (this.veces || 0) + 1) > 3) { this._apagar(); return null; } }
    if (!this.G) { this.G = crearGL(); if (!this.G) { this._apagar(); return null; } }
    const ok = this.G.preguntar();
    if (ok === false) { this._apagar(); return null; }
    if (ok && materiales.imgs && this.matV !== this.G) { const { gl } = this.G; for (const [u, im] of [[1, materiales.imgs[0]], [2, materiales.imgs[1]]]) { gl.activeTexture(gl.TEXTURE0 + u); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } this.matV = this.G; }
    return ok ? this.G : null;
  }
  _apagar() { this.fallo = true; for (const q of this.hechos.values()) q.cv?.remove(); this.hechos.clear(); this.j.raiz?.classList.remove("horno"); this.j.luz2d?.pedir(30); }
  _revisar() {
    const j = this.j;
    if (!j.vivo || !j.objs || !j.cuartosN) return;
    j.raiz?.classList.toggle("horno", this.on && [...this.hechos.values()].some((q) => q.listo));
    if (!this.on) { for (const q of this.hechos.values()) q.cv.style.display = "none"; return; }
    if (!materiales.v) pedirMateriales().then((ok) => { if (ok) { this.hechos.forEach((q) => { q.clave = ""; }); this.pedir(10); } });
    const G = this._gl();
    if (!G) { if (!this.fallo) this.pedir(60); return; }
    const c = j.vistaCuarto;
    if (!cuarto(c).afuera) { const E = this._leer(c); if (!(this.tarea?.c === c && this.tarea.clave === E.clave) && this.hechos.get(c)?.clave !== E.clave) { this._empezar(E); return; } }
    if (!this.tarea) this._luego();
  }
  /** Los demás cuartos, cuando el teléfono descansa: al cruzar la puerta ya están. */
  _luego() {
    const j = this.j;
    if (this.ri || document.hidden || !this.on) return;
    const pide = window.requestIdleCallback || ((f) => setTimeout(f, 60));
    this.ri = pide(() => {
      this.ri = 0; if (!j.vivo || !this.on || this.tarea || !this._gl()) return;
      for (const cu of CUARTOS) { if (cu.afuera || cu.k === j.vistaCuarto || (cu.extra && !j.cfgCuarto(cu.k)?.tiene)) continue; const E = this._leer(cu.k); if (E.faltan || this.hechos.get(cu.k)?.clave === E.clave) continue; this._empezar(E); return; }
    });
  }
  /** Todo lo que hace falta saber de un cuarto: sus paredes, sus muebles con su silueta, sus luces y la hora. */
  _leer(c) {
    const j = this.j, cu = cuarto(c), cfg = j.cfgCuarto(c) || {}, x0 = inicioDe(c), nv = nivel(j.gfx), apagado = cfg.luz === false, hora = horaSol(j), ll = nubes(j.climaActual?.());
    const obs = [], luces = [], ventanas = [], partes = []; let faltan = false;
    const HL = luzDe(hora, ll, apagado);
    for (const r of j.objs.values()) {
      const o = r.o, d = r.d;
      if (o.c !== c || !r.v || r.n?.hidden || o.e?.fu || d.mascota) continue;
      const muro = d.capa === "pared" && !d.techo ? muroDeObj(o) : null;
      const vent = (d.k === "ventana" || o.t === "ventana" || d.codigo?.ventana) && !o.e?.tirado;
      if (vent) {
        const ab = o.e?.cerrada ? 0.1 : 1, hb = (PISO - o.y) / FONDO_3D;
        if (muro === "atras") ventanas.push([0, o.x, d.w * 0.4, ab, hb + d.h * 0.14, hb + d.h * 0.9, ((+o.e?.chueco || 0) * Math.PI) / 180]);
        else if (muro === "izq" || muro === "der") { const uc = +(o.e?.u ?? 0.5) * DZ; ventanas.push([muro === "izq" ? 1 : 2, muro === "izq" ? DZ - uc : uc, d.w * 0.4, ab, hb + d.h * 0.14, hb + d.h * 0.9, 0]); }
      }
      let mia = -5;
      if (r.d.brilla && r.glow?.classList.contains("on")) {
        const b = d.brilla, dx = (o.f ? d.w - b.x : b.x) - d.w / 2; let P = null;
        if (d.techo) P = [o.x + dx, HR - b.y * 0.9, DZ * 0.8];
        else if (muro === "atras") P = [o.x + dx, (PISO - o.y) / FONDO_3D + d.h - b.y, DZ - 10];
        else if (muro) { const uc = +(o.e?.u ?? 0.5) * DZ; P = [muro === "izq" ? 10 : cu.w - 10, (PISO - o.y) / FONDO_3D + d.h - b.y, muro === "izq" ? DZ - uc : uc]; }
        else P = [o.x + dx, d.h - b.y, hondo(o.y) + hondura(d) * 0.4];
        const k = lin(b.c), mx = Math.max(...k, 0.01), cu2 = !!b.cuarto, base = HL.noche ? (cu2 ? 1.4 : 2.9) : HL.tarde ? (cu2 ? 0.34 : 1.05) : apagado ? 0.6 : cu2 ? 0.12 : 0.36, col = k.map((v) => (cu2 ? 0.6 + 0.4 * (v / mx) : 0.18 + 0.82 * (v / mx)));
        mia = luces.length; luces.push({ P, r: cu2 ? 1150 : Math.max(230, b.r * 3.1), c: cu2 ? [col[0], col[1] * 0.96, col[2] * 0.88] : col, i: base * (cu2 ? 1 : 0.92), t: modoLuz(d), g: cu2 ? 15 : 9, cu2 });
      }
      if (d.capa === "alfombra" || d.techo || (muro && muro !== "atras") || r.enMano) continue;
      const S = this._silueta(r);
      if (S === null) { faltan = true; continue; } if (!S) continue;
      const fondoO = muro ? DZ - 5 : hondo(o.y) + hondura(d) * 0.5, sv = o.f ? -1 : 1, hb = muro ? (PISO - o.y) / FONDO_3D : 0;
      obs.push({ r, S, a: [o.x + S.cx * sv, fondoO, S.w / 2], b: [hb + S.h0, hb + S.h1, muro ? 5 : Math.min(130, hondura(d)), mia], s: [r.v.x - x0 + S.cx * sv * r.v.s, r.v.y, r.v.s, muro ? 0 : 1], area: S.w * (S.h1 - S.h0) });
      partes.push(`${o.id}${S.id}${o.x | 0},${o.y | 0}${o.f ? "f" : ""}`);
    }
    { const n = luces.filter((l) => l.cu2).length; if (n > 1) for (const l of luces) if (l.cu2) l.i /= Math.pow(n, 0.75); }
    if (obs.length > NO) { obs.sort((a, b) => b.area - a.area); obs.length = NO; }
    obs.sort((a, b) => b.a[1] - a.a[1]);
    luces.forEach((l, i) => { l.id = i; }); const ls = luces.slice().sort((a, b) => b.i * b.r - a.i * a.r).slice(0, nv >= 2 ? NL : 4);
    const cv = j.cuartosN.get(c)?.querySelector(":scope > .ca-caja-cv");
    const clave = [nv >= 2 ? 2 : 1, hora, ll, apagado ? 1 : 0, cv?._clave, cv?._base, cfg.piso, partes.join(";"), ls.map((l) => l.P.map((v) => v | 0) + "" + l.c.map((v) => (v * 50) | 0)).join(";"), ventanas.map((v) => v.map((x) => Math.round(x * 50)).join()).join(";"), materiales.v].join("|");
    return { c, clave, obs, luces: ls, ventanas: ventanas.slice(0, NV), HL, cfg, w: cu.w, caja: cv, px: nv >= 2 ? 2 : 4, faltan };
  }
  /** La silueta de un mueble (su dibujo de verdad, en chiquito, con su color): da la sombra y el reflejo. */
  _silueta(r) {
    const v = r._pv, im = r.n?.querySelector(":scope > .ca-obj-arte")?.querySelector(":scope > img.ca-plana, :scope > img.ca-girado");
    if (!v || !im) return undefined;
    if (!im.complete || !im.naturalWidth) { if (!im._hornoEspera) { im._hornoEspera = true; im.addEventListener("load", () => this.pedir(60), { once: true }); } return null; }
    const clave = (im.currentSrc || im.src).slice(-60) + v.w + (r.o.f ? 1 : 0);
    if (r._sil?.clave === clave && r._sil.im === im.src) return r._sil;
    const d = r.d, giro = !!r.vg, ox = giro ? -v.ax : (v.fx + v.fy > 0 ? -v.fx : -4) - d.w / 2, oy = giro ? -(hondura(d) * ELEV_GIRO) / 2 - v.ay : (v.fx + v.fy > 0 ? -v.fy : -4) - d.h;
    const cv = document.createElement("canvas"); cv.width = cv.height = LS; const x = cv.getContext("2d");
    x.imageSmoothingEnabled = true; if (r.o.f) { x.translate(LS, 0); x.scale(-1, 1); }
    try { x.drawImage(im, 1, 1, LS - 2, LS - 2); } catch (e) { return undefined; }
    return (r._sil = { clave, im: im.src, id: (this._n = (this._n || 0) + 1), cv, w: v.w, cx: ox + v.w / 2, h0: -(oy + v.h), h1: -oy });
  }
  /** El color de siempre del cuarto (tapiz, lambrín, y la cajita con piso, lados y techo), en cuadritos de 2. */
  _base(E) {
    const b = this._cvB || (this._cvB = document.createElement("canvas")), W = Math.ceil(E.w / 2), Hh = ALTO / 2;
    b.width = W; b.height = Hh; const x = b.getContext("2d", { willReadFrequently: true }); x.imageSmoothingEnabled = false;
    const A = paredDe(E.cfg, "atras"), tp = texParedR(A.pared, A.patron), pa = x.createPattern(tp.cv, "repeat");
    pa.setTransform(new DOMMatrix([2, 0, 0, 2, 0, -450 % (tp.th * 2)])); x.fillStyle = pa; x.fillRect(0, 0, W, Hh);
    if (A.lambrin !== "ninguno") { const tl = texLambrin(A.pared, A.lambrin), pl = x.createPattern(tl.cv, "repeat"); pl.setTransform(new DOMMatrix([2, 0, 0, 2, 0, LAMBRIN_ARRIBA / 2])); x.fillStyle = pl; x.fillRect(0, LAMBRIN_ARRIBA / 2, W, LAMBRIN_ALTO / 2); }
    if (E.caja?.width) x.drawImage(E.caja, 0, -165, E.caja.width * 2, E.caja.height * 2);
    const medio = (x0, y0, w, h) => { const d = x.getImageData(x0, y0, w, h).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 28) { for (let k = 0; k < 3; k++) s[k] += Math.pow(d[i + k] / 255, 2.2); n++; } return s.map((v) => v / n); };
    return { cv: b, piso: medio(W >> 2, 240, W >> 1, 60), pared: medio(W >> 2, 60, W >> 1, 60), A };
  }
  _empezar(E) {
    const G = this._gl(); if (!G) return;
    if (this.tarea) { cancelAnimationFrame(this.rq); this.tarea = null; }
    const { gl, u } = G, B = this._base(E), W = Math.ceil(E.w / E.px), Hh = Math.ceil(ALTO / E.px);
    if (G.cv.width !== W || G.cv.height !== Hh) { G.cv.width = W; G.cv.height = Hh; }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tBase); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, B.cv);
    // Las siluetas (sólo las que cambiaron).
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D_ARRAY, G.tSil); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); let nuevas = false;
    E.obs.forEach((q, i) => { if (G.capas[i] !== q.S.id) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LS, LS, 1, gl.RGBA, gl.UNSIGNED_BYTE, q.S.cv); G.capas[i] = q.S.id; nuevas = true; } });
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (nuevas) gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    const H1 = E.HL, tipo = E.cfg.piso || cuarto(E.c).piso, P = PISOS[tipo] || PISOS.madera, T = TAPICES[B.A.patron] || TAPIZ_LISO, f4 = (n, a) => gl.uniform4f(u(n), a[0], a[1], a[2], a[3]), f3 = (n, a) => gl.uniform3f(u(n), a[0], a[1], a[2]);
    f4("geo", [E.w, KZ, DZ, HR]); f4("mPiso", P); f4("mPared", T); f4("mLam", matLambrin(B.A.lambrin));
    f4("extra", [P[4], B.A.lambrin === "ninguno" ? 0 : LAMBRIN_ALTO, 0, 0]);
    const am = H1.noche ? 0.8 : 1; f3("cielo", H1.cielo.map((v) => v * am)); f3("suelo", H1.suelo.map((v) => v * am)); for (const k of ["rebote", "sol", "claro", "sube", "gana"]) f3(k, H1[k]); f3("cPiso", B.piso); f3("cPared", B.pared);
    f4("solDir", [H1.baja * BAJA, H1.ladea, 0, H1.oclusion]); f4("tonoC", [H1.saturacion + 0.04, H1.contraste, 0, H1.exposicion * (H1.noche ? 1.02 : 1.09)]);
    const lle = (n, L, f, t) => { const a = new Float32Array(t * 4); L.forEach((q, i) => a.set(f(q, i), i * 4)); gl.uniform4fv(u(n), a); };
    lle("ob", E.obs, (q, i) => [...q.a, i], NO); lle("oc", E.obs, (q) => { const i = q.b[3] < 0 ? -1 : E.luces.findIndex((l) => l.id === q.b[3]); return [q.b[0], q.b[1], q.b[2], i]; }, NO); lle("os", E.obs, (q) => q.s, NO);
    lle("lp", E.luces, (l) => [l.P[0], -l.P[1], l.P[2], l.r], NL); lle("lc", E.luces, (l) => [...l.c, l.i], NL); lle("lx", E.luces, (l) => [l.t, l.g, 0, 0], NL);
    lle("vp", E.ventanas, (v) => v.slice(0, 4), NV); lle("vq", E.ventanas, (v) => [v[4], v[5], v[6], 0], NV);
    gl.uniform1i(u("no"), E.obs.length); gl.uniform1i(u("nl"), E.luces.length); gl.uniform1i(u("nv"), E.ventanas.length);
    const cal = E.px === 2 ? 1 : 0, visible = E.c === this.j.vistaCuarto;
    this.tarea = { ...E, W, Hh, y: 0, cal, paso: 0, franja: Math.ceil(Hh / (visible ? 6 : 14)) };
    // Primero el mapita de luz (chiquito: con él se alumbra lo demás).
    gl.enable(gl.SCISSOR_TEST);
    this._seguir();
  }
  _seguir() {
    this.rq = requestAnimationFrame(() => {
      const T = this.tarea, G = this.G;
      if (!T || !G || G.perdido || !this.j.vivo) { this.tarea = null; return; }
      const { gl, u } = G;
      if (T.paso === 0) {
        const w = Math.ceil(T.w / 4), h = ALTO / 4;
        gl.bindFramebuffer(gl.FRAMEBUFFER, G.fLuz); gl.viewport(0, 0, w, h); gl.scissor(0, 0, w, h); gl.uniform4f(u("px"), 4, h, 1, T.cal); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        T.paso = 1; this._seguir(); return;
      }
      if (T.paso === 1) {   // (un cuadro después: leerlo ya no espera)
        const w = Math.ceil(T.w / 4), h = ALTO / 4, d = new Uint8Array(w * h * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, G.fLuz); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        T.luz = { w, h, d }; T.paso = 2;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, T.W, T.Hh); gl.scissor(0, T.Hh - T.y - T.franja, T.W, T.franja);
      gl.uniform4f(u("px"), T.px, T.Hh, 0, T.cal); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); T.y += T.franja;
      if (T.y < T.Hh) { this._seguir(); return; }
      this._poner(T, G.cv); this.tarea = null; this.j.vivo && this._revisar();
    });
  }
  /** Ya quedó: a su lienzo (con una transición suave si nada más cambió la luz). */
  _poner(T, de) {
    const j = this.j, n = j.cuartosN.get(T.c); if (!n) return;
    const ya = this.hechos.get(T.c), visible = T.c === j.vistaCuarto, luz = ya?.listo && visible && ya.obsK === T.obs.map((q) => q.a.map((v) => v | 0)).join() && nivel(j.gfx) >= 2;
    let cv = ya?.cv;
    if (!cv || luz) {
      const nu = document.createElement("canvas"); nu.className = "ca-horno" + (luz ? " entra" : ""); nu.setAttribute("aria-hidden", "true");
      if (luz) { const viejo = cv; viejo.after(nu); let ido = false; const fin = () => { if (ido) return; ido = true; viejo.remove(); nu.classList.remove("entra"); }; nu.addEventListener("animationend", fin, { once: true }); setTimeout(fin, 900); }
      else (n.querySelector(":scope > .ca-caja-cv") || n.lastElementChild).after(nu);
      cv = nu;
    }
    if (cv.width !== T.W || cv.height !== T.Hh) { cv.width = T.W; cv.height = T.Hh; }
    const x = cv.getContext("2d"); x.clearRect(0, 0, T.W, T.Hh); x.drawImage(de, 0, 0); cv.style.display = "";
    this.hechos.set(T.c, { cv, v: (ya?.v || 0) + 1, ref: T.HL.cielo.map((v, i) => (v + T.HL.suelo[i]) * 0.5 * (T.HL.noche ? 0.8 : 1)), clave: T.clave, listo: true, luz: T.luz, HL: T.HL, obsK: T.obs.map((q) => q.a.map((v) => v | 0)).join(), T: { luces: T.luces, ventanas: T.ventanas } });
    n.classList.add("horneado"); for (const q of T.obs) q.r.n?.classList.add("horneada");
    if (!j.raiz.classList.contains("horno")) j.raiz.classList.add("horno");
    j.luz2d?.pedir(20); if (visible) { j.capa?.ya?.(); }
  }
  /** Cuánta luz (lineal, r g b) cae en el piso o la pared en un punto de donde se dibuja (X dentro del cuarto). */
  luzEn(c, X, Y) {
    const q = this.hechos.get(c)?.luz; if (!q) return null;
    const i = Math.max(0, Math.min(q.w - 1, Math.floor(X / 4))), f = Math.max(0, Math.min(q.h - 1, q.h - 1 - Math.floor(Y / 4))), k = (f * q.w + i) * 4;
    if (!q.d[k + 3]) return null;
    const v = (b) => { const s = q.d[k + b] / 255; return s * s * 4; };
    return [v(0), v(1), v(2)];
  }
  /** Cuánto más (o menos) alumbrado está ese lugar que lo parejo del cuarto, por color (1 = igual). `r`: qué tan ancho se mira. */
  factor(c, X, Y, r = 0) {
    const q = this.hechos.get(c); if (!q?.luz) return null;
    const s = [0, 0, 0]; let n = 0;
    for (const dx of r ? [-r, -r * 0.4, r * 0.4, r] : [0]) { const l = this.luzEn(c, X + dx, Y); if (l) { for (let i = 0; i < 3; i++) s[i] += l[i]; n++; } }
    return n ? s.map((v, i) => v / n / q.ref[i]) : null;
  }
  /** La versión de la luz de un cuarto (cambia cada vez que se hornea). */
  version(c) { return this.on ? this.hechos.get(c)?.v || 0 : 0; }
  /** Los rayos de las ventanas de la pared del fondo (en el cuarto: centro y medio tamaño donde entran y donde caen) y su color. */
  rayos(c) {
    const q = this.hechos.get(c); if (!q) return { haces: [], color: [0, 0, 0, 0] };
    if (q.rayos) return q.rayos;
    const w = cuarto(c).w, cx = w / 2, H1 = q.HL, b = H1.baja * BAJA, haces = [], mx = Math.max(...H1.sol, 0.001);
    for (const v of q.T.ventanas) {
      if (v[0] !== 0 || v[3] < 0.3) continue;
      const [, x, m, , h0, h1] = v, hc = (h0 + h1) / 2, esc = (y) => FONDO_3D + (FRENTE_3D - FONDO_3D) * Math.max(0, Math.min(1, (y - PISO) / (H - PISO))), en = (a) => yDeHondo(Math.max(-60, DZ - a));
      const a = Math.min(DZ, hc / b), y = en(a), s = esc(y), ya = en(Math.min(DZ, h0 / b)), yb = en(Math.min(DZ * 1.05, h1 / b));
      haces.push([cx + (x - cx) * FONDO_3D, PISO - hc * FONDO_3D, m * FONDO_3D, ((h1 - h0) / 2) * FONDO_3D, cx + (x + H1.ladea * a - cx) * s, y, m * s * 1.04, Math.max(10, (yb - ya) / 2)]);
    }
    return (q.rayos = { haces, color: [...H1.sol.map((k) => Math.pow(k / mx, 0.6)), H1.rayos * (H1.noche ? 0.5 : 0.78) * Math.min(1, mx)] });
  }
  async listo(ms = 3500) { const t0 = performance.now(); this._revisar(); while (this.on && !this.esta(this.j.vistaCuarto) && !cuarto(this.j.vistaCuarto).afuera && performance.now() - t0 < ms) await new Promise((ok) => setTimeout(ok, 40)); }
  destruir() { this.fallo = true; clearTimeout(this.t); cancelAnimationFrame(this.rq); this.tarea = null; try { this.G?.gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) { /* nada */ } this.G = null; }
}
