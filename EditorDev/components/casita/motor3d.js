/**
 * (Fase 125) EL MOTOR DE LUZ DEL CUARTO EN 3D (WebGL 2, hecho a mano: sin librerías).
 *
 * El cuarto se sigue pintando como siempre (vista3d.js: el mismo dibujo, los mismos colores); eso es el ALBEDO. Este
 * motor le pone la luz de verdad, en cinco pasadas («sombreado diferido»):
 *
 *   1. GEOMETRÍA  Por cada cuadrito de pixel art (2 del mundo) apunta qué hay ahí: su normal, su rugosidad, si es
 *                 metal, si da luz y su hondura (texturas PBR: pbr.js). El piso y las paredes, por cuenta; los muebles,
 *                 los cuadros, las puertas y los monitos, cada uno con sus mapas.
 *   2. LUZ        Con eso calcula la luz de cada cuadrito: el sol (o la luna) que entra por cada ventana con la sombra
 *                 de su cruz, la claridad del cielo, cada lámpara prendida con su color y su alcance, el rebote del
 *                 piso, las sombras que unas cosas les dan a otras (rayos por la hondura), la oclusión de los rincones
 *                 y el brillo según el material (modelo GGX, el de PBR).
 *   3. REFLEJOS   El piso pulido refleja lo que tiene detrás (los muebles, la pared, los monitos).
 *   4. RESPLANDOR Lo que da luz (focos, pantallas, la ventana) y lo muy alumbrado se desborda tantito.
 *   5. COLOR      Junta todo en alta resolución con el dibujo original, con su curva de tono y su gradación según la
 *                 hora (la mañana, la tarde dorada, la noche violeta).
 *
 * (Fase 126) Y ahora, además:
 *   · REBOTE: cada cuadrito junta la luz de color que le mandan los de alrededor (el piso de madera le pasa su calorcito al
 *     sillón, la cama rosa a la pared). A media medida y luego suavizado.
 *   · PENUMBRA: el sol y las lámparas ya no son un punto: la sombra sale nítida junto a la cosa y se va abriendo.
 *   · VIDRIOS, LOZA Y METAL: reflejan de veras lo que tienen enfrente (se sigue el rayo por el cuarto). A los espejos les
 *     pinta su reflejo espejos.js.
 *   · MATERIALES ESCANEADOS en el piso, las paredes y los muebles (materiales.js); su tono va en el alfa de la normal.
 *   · POLVO que flota adentro del rayo de sol: se repinta sólo la última pasada (`aire`), sin volver a calcular la luz.
 *   · RESPLANDOR en dos tamaños (el brillito y el halo ancho).
 *   · DETALLE SEGÚN HAGA FALTA: girando o caminando da menos pasos de sombra y de rebote; al quedarse quieto, todos.
 *
 * La luz se calcula en los mismos cuadritos del dibujo y en escalones tramados: sigue siendo pixel art, nada borroso.
 * Si el teléfono no tiene WebGL 2 o se pierde, vista3d.js pinta como antes.
 */
import { HONDURA_K } from "./pbr.js";
import { materiales, TAM } from "./materiales.js";

const CAB = "#version 300 es\nprecision highp float; precision highp int; precision highp sampler2D;\n";
const VS_TODO = CAB + "in vec2 p; void main() { gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }";
const COMUN = `
uniform vec4 rej;                       // (por qué cuadrito empieza la rejilla, su tamaño en el mundo, ·)
const float E = 0.36;
float bayer(vec2 p) { ivec2 q = ivec2(p) & 3; int a = (q.x ^ q.y), b = q.y; int v = ((a & 1) << 3) | ((b & 1) << 2) | (a & 2) | ((b & 2) >> 1); return (float(v) + 0.5) / 16.0; }
vec2 deD(float D) { float v = clamp(floor((D + 1024.0) * 16.0 + 0.5), 0.0, 65535.0); float a = floor(v / 256.0); return vec2(a, v - a * 256.0) / 255.0; }
float tonoA(float a) { return (a - 0.52) / 0.48 * 1.4 + 0.3; }      // (cuánto aclara u oscurece el material escaneado)
float aTono(float t) { return 0.52 + clamp((t - 0.3) / 1.4, 0.0, 1.0) * 0.48; }
float aD(vec2 c) { c = floor(c * 255.0 + 0.5); return (c.x * 256.0 + c.y) / 16.0 - 1024.0; }
`;

/* ── 1. La geometría: el cuarto (piso, pared de enfrente y la bajita de tu lado) ── */
const FS_CUARTO = CAB + COMUN + `
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1; layout(location=2) out vec4 g2;
uniform vec4 caja;                      // X0, X1, D0, D1
uniform vec4 giro;                      // co, si, cx, cz
uniform vec4 alto;                      // HW, lambrín, moldura, lo alto de la pared de tu lado
uniform float paso, grueso;             // 0: piso y pared del fondo; 1: la pared de tu lado
uniform sampler2D pa, pb, wa, wb, la, lb;
uniform vec4 esc;                       // medida de un cuadrito: piso, tapiz, lambrín, y dónde empieza el de afuera
uniform vec4 huecos[4];                 // (puertas de la pared de tu lado: de x a x)
uniform sampler2D mt, mr; uniform vec4 mP, mW, mL; uniform float tablas;   // materiales escaneados: cuál (−1: ninguno), cuánto se nota, ·, relieve
float azar(float n) { return fract(sin(n * 127.1) * 43758.5453); }
/** Le suma a un cuadrito el relieve y el tono de su material de verdad. */
float real(vec4 q4, vec2 q, inout vec2 n, inout vec3 m) {
  if (q4.x < 0.0) return 1.0;
  ivec2 t = ivec2(mod(floor(q), 128.0)) + ivec2(int(q4.x) % 4, int(q4.x) / 4) * 128;
  vec3 r = (texelFetch(mr, t, 0).xyz * 255.0 - 128.0) / 127.0, c = texelFetch(mt, t, 0).rgb; n += r.xy * q4.w; m.x = clamp(m.x + r.z * 0.3, 0.05, 1.0);
  return 1.0 + (dot(c, vec3(0.3, 0.59, 0.11)) * 255.0 / 128.0 - 1.0) * q4.y;
}
void tesela(sampler2D a, sampler2D b, vec2 q, out vec2 n, out vec3 m) { ivec2 s = textureSize(a, 0); ivec2 t = ivec2(mod(floor(q), vec2(s))); n = (texelFetch(a, t, 0).xy * 255.0 - 128.0) / 127.0; m = texelFetch(b, t, 0).xyz; }
void main() {
  vec2 p = (rej.xy + gl_FragCoord.xy) * rej.z;
  float X = p.x, Y = p.y;
  vec3 N; vec3 m; vec2 n; float D;
  if (paso > 0.5) {
    if (alto.w < 1.0 || X < caja.x - grueso || X > caja.y + grueso) discard;
    D = caja.z - grueso; float h = -Y - D * E;
    if (h < 0.0) discard;
    if (h > alto.w) { D = (-Y - alto.w) / E; if (D > caja.z) discard; N = vec3(0.0, -1.0, 0.0); g0 = vec4(N * 0.5 + 0.5, aTono(1.0)); g1 = vec4(0.6, 0.0, 0.0, 0.0); g2 = vec4(deD(D), 0.0, 0.02); return; }
    if (h < 184.0) for (int i = 0; i < 4; i++) if (X > huecos[i].x && X < huecos[i].y) discard;
    tesela(la, lb, vec2((X - caja.x) / 4.0, (alto.w - h - esc.w) / 4.0), n, m);
    N = normalize(vec3(n, -1.0));
    g0 = vec4(N * 0.5 + 0.5, aTono(1.0)); g1 = vec4(m.x, 0.0, 0.0, 1.0); g2 = vec4(deD(D), 0.0, 0.02); return;
  }
  if (X < caja.x || X > caja.y) discard;
  D = -Y / E;
  if (D < caja.z) discard;
  if (D <= caja.w) {
    // El piso.
    vec2 w = vec2(X * giro.x + D * giro.y + giro.z, -X * giro.y + D * giro.x + giro.w);
    tesela(pa, pb, w / esc.x, n, m);
    vec2 q = w * 0.5; if (tablas > 0.5) { float fi = floor(q.y / 8.0); q += vec2(azar(fi), azar(fi + 31.0)) * 128.0; }
    // (El piso se ve acostado: cada renglón abarca varios cuadritos del material, así que se juntan.)
    vec2 dq = vec2(giro.y, giro.x) / E * 0.25, n1 = n, n2 = n, n3 = n; vec3 m1 = m, m2 = m, m3 = m; float to = (real(mP, q, n1, m1) + real(mP, q + dq, n2, m2) + real(mP, q - dq, n3, m3) + real(mP, q + dq * 2.0, n, m)) * 0.25; n = (n1 + n2 + n3 + n) * 0.25; m = (m1 + m2 + m3 + m) * 0.25;
    N = normalize(vec3(n.x * giro.x - n.y * giro.y, -1.0, n.x * giro.y + n.y * giro.x));
    g0 = vec4(N * 0.5 + 0.5, aTono(to)); g1 = vec4(m.x, 0.0, 0.0, 0.5); g2 = vec4(deD(D), 0.0, 0.0);
    return;
  }
  D = caja.w; float h = -Y - D * E;
  if (h > alto.x) discard;
  float v = alto.x - h, u = X - caja.x;
  float to = 1.0; vec2 qp = vec2(u, v) * 0.5;
  if (alto.y > 0.0 && h < alto.y) { tesela(la, lb, vec2(u, alto.y - h) / esc.z, n, m); to = real(mL, qp, n, m); }
  else { tesela(wa, wb, vec2(u, v) / esc.y, n, m); to = real(mW, qp, n, m); }
  float z = alto.z;
  if (z > 0.0 && v < 14.0 * z) { n = vec2(0.0, v < 3.0 ? -0.5 : v < 9.0 * z ? 0.0 : 0.6); m = vec3(0.4, 0.0, 0.0); }
  if (alto.y <= 0.0 && h < 22.0) { n = vec2(0.0, h > 18.0 ? -0.6 : 0.0); m = vec3(0.4, 0.0, 0.0); }
  N = normalize(vec3(n, -1.0));
  g0 = vec4(N * 0.5 + 0.5, aTono(to)); g1 = vec4(m.x, 0.0, 0.0, 0.25); g2 = vec4(deD(D), 0.0, 0.0);
}`;
/* ── 1b. Lo demás: cada cosa con sus mapas, donde la pintó el lienzo ── */
const VS_COSA = CAB + `in vec2 p; out vec2 uv; uniform vec4 mt, re; uniform vec4 org; uniform vec4 rej; uniform vec2 tam;
void main() { uv = p; vec2 q = re.xy + p * re.zw; vec2 d = vec2(mt.x * q.x + mt.z * q.y, mt.y * q.x + mt.w * q.y) + org.xy; vec2 g = d / rej.z - rej.xy; gl_Position = vec4(g / tam * 2.0 - 1.0, 0.0, 1.0); }`;
const FS_COSA = CAB + COMUN + `
in vec2 uv;
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1; layout(location=2) out vec4 g2;
uniform sampler2D ma, mb, mc; uniform vec4 cosa;   // hondura, escala de la hondura, tipo (0 parada, 1 en el piso), prendida
uniform vec4 cosa2;                            // volteada, grueso, brillo propio, (1: trae su tono, 2: es un espejo)
uniform vec4 giro;
void main() {
  ivec2 s = textureSize(ma, 0), t = clamp(ivec2(uv * vec2(s)), ivec2(0), s - 1);
  vec4 b = texelFetch(mb, t, 0);
  if (b.a < 0.002) discard;
  vec4 a = texelFetch(ma, t, 0);
  vec2 n = (a.xy * 255.0 - 128.0) / 127.0; n.x *= cosa2.x;
  float D, em = b.z; vec3 N;
  if (cosa.z > 0.5) { D = -((rej.y + gl_FragCoord.y) * rej.z) / E; N = normalize(vec3(n.x * giro.x + n.y * giro.y, -1.4, n.x * giro.y - n.y * giro.x)); }
  else { D = cosa.x + ((floor(a.z * 255.0 + 0.5) * 256.0 + floor(a.w * 255.0 + 0.5)) - 32768.0) / ${HONDURA_K}.0 * cosa.y; N = vec3(n, -sqrt(max(0.03, 1.0 - dot(n, n)))); }
  // (Fase 126) En una ventana brilla su vidrio (el cielo); la cortina, tantito a contraluz; el marco, no.
  float mv = floor(b.a * 255.0 + 0.5);
  em = max(em * cosa.w, cosa2.z * (mv == 2.0 || mv == 14.0 || mv == 13.0 || mv == 5.0 || mv == 9.0 ? 0.0 : mv == 3.0 ? 0.3 : mv == 8.0 ? 0.12 : 1.0));
  float to = mod(cosa2.w, 2.0) > 0.5 ? texelFetch(mc, t, 0).r * 255.0 / 128.0 : 1.0;
  if (cosa2.w > 1.5 && b.a > 0.0216 && b.a < 0.0254) { b = vec4(0.03, 0.0, 0.0, 0.118); em = 0.0; N = normalize(vec3(N.xy * 0.05, -1.0)); }   // (el vidrio de un espejo)
  g0 = vec4(N * 0.5 + 0.5, aTono(to)); g1 = vec4(b.xy, em, b.a); g2 = vec4(deD(D), cosa.z > 0.5 ? 0.0 : 1.0, cosa2.y / 200.0);
}`;

/* ── 2. La luz ── */
const NL = 10, NV = 4;
const FS_LUZ = CAB + COMUN + `
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
uniform sampler2D t0, t1, t2;
uniform vec4 caja;
uniform vec3 cielo, suelo, rebote, sol, claro;   // ambiente de arriba y de abajo, rebote del piso, el sol (o la luna), la claridad de las ventanas
uniform vec4 solDir;                             // cuánto baja y cuánto se ladea por cada paso hacia adentro, rayos en el aire, oclusión
uniform int nl, nv, calidad; uniform float quieto, rebota;
uniform vec4 lp[${NL}], lc[${NL}];               // (x, −alto, hondura, alcance) (color, fuerza)
uniform vec4 vp[${NV}], vq[${NV}];               // (pared, centro, medio ancho, abierta) (abajo, arriba, ·, ·)
const vec3 V = vec3(0.0, -0.3387, -0.9409);
vec3 pos(ivec2 t, out vec4 c2) { c2 = texelFetch(t2, t, 0); vec2 p = (rej.xy + vec2(t) + 0.5) * rej.z; float D = aD(c2.xy); return vec3(p.x, p.y + D * E, D); }
/** ¿Algo le tapa la luz? Se camina hacia ella por la hondura de lo que se ve. */
float sombra(vec3 P, vec3 dir, float largo, int n, float jit) {
  float s = 1.0, pas = largo / float(n);
  ivec2 tam = textureSize(t2, 0);
  for (int i = 0; i < n; i++) {
    vec3 q = P + dir * (pas * (float(i) + jit) + 1.5);
    ivec2 t = ivec2(floor(vec2(q.x, q.y - q.z * E) / rej.z - rej.xy));
    if (t.x < 0 || t.y < 0 || t.x >= tam.x || t.y >= tam.y) break;
    vec4 c = texelFetch(t2, t, 0);
    if (c.z < 0.5) continue;
    float D = aD(c.xy), g = 4.0 + c.w * 200.0;
    if (q.z > D + 2.5 && q.z < D + g) { s = min(s, smoothstep(0.0, 1.0, float(i) / float(n) * 0.55)); if (i < n / 2) break; }
  }
  return s;
}
/** Cuánto sol le toca a un punto, por esa ventana (con la sombra de su cruz). */
float porVentana(int i, vec3 P, out float a) {
  vec4 v = vp[i], q = vq[i];
  float lado, s = solDir.y;
  if (v.x < 0.5) { a = caja.w - P.z; lado = P.x - s * a; }
  else if (v.x < 1.5) { a = P.x - caja.x; lado = P.z - s * a; }
  else if (v.x < 2.5) { a = caja.y - P.x; lado = P.z - s * a; }
  else { a = P.z - caja.z; lado = P.x - s * a; }
  if (a < 0.0) return 0.0;
  float h = -P.y + solDir.x * a, b = 1.5 + a * 0.022, dl = abs(lado - v.y), hm = (q.x + q.y) * 0.5;
  float d = (1.0 - smoothstep(v.z - b, v.z + b, dl)) * smoothstep(q.x - b, q.x + b, h) * (1.0 - smoothstep(q.y - b, q.y + b, h));
  float cruz = smoothstep(1.0, 3.0 + b * 0.7, dl) * smoothstep(1.0, 3.0 + b * 0.7, abs(h - hm));
  return d * mix(0.35, 1.0, cruz) * v.w;
}
vec3 haciaSol(int i) { float k = vp[i].x, s = solDir.y; vec3 d = k < 0.5 ? vec3(-s, 0.0, 1.0) : k < 1.5 ? vec3(-1.0, 0.0, -s) : k < 2.5 ? vec3(1.0, 0.0, -s) : vec3(-s, 0.0, -1.0); d.y = -solDir.x; return normalize(d); }
float ggx(vec3 N, vec3 L, float r) { vec3 H = normalize(L + V); float a = r * r, a2 = a * a, nh = max(dot(N, H), 0.0), nl = max(dot(N, L), 0.0), nv = max(dot(N, V), 0.08), d = nh * nh * (a2 - 1.0) + 1.0; float k = a * 0.5; return a2 / (3.1416 * d * d) / (4.0 * mix(nl, 1.0, k) * mix(nv, 1.0, k)) * nl; }
/** Un rayo hacia una luz con tamaño: cada cuadrito apunta a otro pedacito de ella (luego se suaviza: FS_SUAVE). */
vec3 ancho(vec3 L, float r, float a, float b) { vec3 u = normalize(cross(L, abs(L.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), v = cross(L, u); float g = a * 6.2832, k = sqrt(b) * r; return normalize(L + (u * cos(g) + v * sin(g)) * k); }
vec3 raiz(vec3 c) { return sqrt(clamp(c, 0.0, 4.0) / 4.0); }
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy);
  vec4 c0 = texelFetch(t0, t, 0), c1 = texelFetch(t1, t, 0), c2;
  vec2 pm = rej.xy + gl_FragCoord.xy;
  float jit = bayer(mod(pm, 4.0)), js = jit, j2 = fract(jit * 7.0 + 0.31), pq = quieto > 0.5 ? 1.0 : 0.65;
  vec3 P = pos(t, c2);
  if (c0.a < 0.5) { o0 = vec4(raiz(mix(cielo, suelo, 0.4)), 1.0); o1 = vec4(0.0); o2 = vec4(0.0); return; }
  vec3 N = normalize(c0.xyz * 2.0 - 1.0);
  bool fachada = c1.a > 0.99;
  float ru = clamp(c1.x, 0.17, 1.0), me = c1.y, cosa = c2.z, arriba = -N.y * 0.5 + 0.5, h = -P.y;
  // La oclusión de los rincones: lo que tiene cerca y le estorba al cielo.
  // (Para lo parado cuenta su cara, no su relieve: si no, lo redondo se taparía solito.)
  vec3 Na = cosa > 0.5 && N.y > -0.75 ? normalize(vec3(N.xy * 0.12, -1.0)) : N;
  float ao = 0.0, pesos = 0.0;
  // (Los puntos que mira son siempre los mismos: así sale parejita, sin tramado.)
  int na = int((calidad > 1 ? 20.0 : 12.0) * pq);
  for (int i = 0; i < na; i++) {
    float g = (float(i) + 0.5) * 2.39996, r = sqrt((float(i) + 0.6) / float(na)) * 26.0;
    ivec2 q = t + ivec2(round(vec2(cos(g), sin(g)) * r / rej.z));
    if (q.x < 0 || q.y < 0 || q.x >= textureSize(t2, 0).x || q.y >= textureSize(t2, 0).y) continue;
    vec4 cq; vec3 d = pos(q, cq) - P; if (texelFetch(t0, q, 0).a < 0.5) continue;
    float l = length(d);
    ao += max(0.0, dot(Na, d / max(l, 0.5)) - 0.12) * (1.0 - smoothstep(14.0, 46.0, l)); pesos += 1.0;
  }
  ao = 1.0 - clamp(ao / max(pesos, 1.0) * solDir.w, 0.0, 0.72);
  // El rincón entre el piso y la pared del fondo (más ancho que lo que alcanza a ver lo de arriba).
  float ri = smoothstep(0.0, 74.0, max(caja.w - P.z, N.z < -0.6 ? h : 74.0)); ao *= mix(0.86, 1.0, ri);
  vec3 dif = mix(suelo, cielo, arriba) * ao + rebote * (1.0 - smoothstep(0.0, 170.0, h)) * (0.35 + 0.65 * max(0.0, N.y + 0.4)) * ao * rebota;
  vec3 esp = vec3(0.0), aire = vec3(0.0);
  float env = max(0.05, 0.05 + 0.6 * me), piel = c1.a > 0.0765 && c1.a < 0.0805 ? 1.0 : 0.0, abre = 0.22 + 0.18 * piel;
  // El sol por las ventanas y la claridad del cielo que entra por ellas.
  for (int i = 0; i < nv; i++) {
    if (fachada) break;
    float a, s = porVentana(i, P + N * 1.5, a); vec3 L = haciaSol(i); float nl = dot(N, L);
    if (s > 0.01 && nl > -0.1) {
      float sm = calidad > 0 ? sombra(P + N * 2.5, ancho(L, 0.075, jit, j2), min(210.0, a * 1.25), int((calidad > 1 ? 22.0 : 14.0) * pq), js) : 1.0;
      s *= sm; dif += sol * s * clamp((nl + 0.1) / 1.1, 0.0, 1.0); esp += sol * s * min(ggx(N, L, ru), 6.0) * env * 1.2;
    }
    vec4 v = vp[i]; vec3 c = v.x < 0.5 ? vec3(v.y, 0.0, caja.w - 6.0) : v.x < 1.5 ? vec3(caja.x + 6.0, 0.0, v.y) : v.x < 2.5 ? vec3(caja.y - 6.0, 0.0, v.y) : vec3(v.y, 0.0, caja.z + 6.0);
    c.y = -(vq[i].x + vq[i].y) * 0.5; vec3 d = c - P; float l = length(d); d /= max(l, 1.0);
    float f = v.w * 1.0 / (1.0 + pow(l / 230.0, 2.0)) * clamp((dot(N, d) + 0.45) / 1.45, 0.0, 1.0);
    dif += claro * f * mix(1.0, ao, 0.5); esp += claro * f * ggx(N, d, max(ru, 0.22)) * env * 0.5;
    // Los rayos en el aire: se camina de tus ojos a la cosa y se junta el sol que cruza.
    if (solDir.z > 0.0 && calidad > 0) {
      float s2 = 0.0; int nr = calidad > 1 ? 16 : 11; vec3 o = vec3(P.x, P.y + (caja.z - P.z) * E, caja.z);
      for (int k = 0; k < nr; k++) { float b2; vec3 q = mix(o, P, (float(k) + 0.5 + (jit - 0.5) * 0.35) / float(nr)); s2 += porVentana(i, q, b2) * exp(-b2 / 260.0); }
      aire += sol * s2 / float(nr) * solDir.z;
    }
  }
  // Las lámparas.
  for (int i = 0; i < nl; i++) {
    vec3 d = lp[i].xyz - P; float l = length(d), r = lp[i].w; if (l > r || (fachada && lp[i].z > P.z)) continue; d /= max(l, 0.5);
    float at = pow(1.0 - pow(l / r, 2.0), 2.0) / (1.0 + pow(l / (r * 0.42), 2.0)) * lc[i].w, ab = r > 800.0 ? 0.6 : abre, nl2 = clamp((dot(N, d) + ab) / (1.0 + ab), 0.0, 1.0);
    float cerca = 1.0 - smoothstep(6.0, 34.0, l);
    nl2 = mix(nl2, 1.6, cerca * 0.85);
    if (at * nl2 < 0.004) continue;
    float s = calidad > 0 && i < (calidad > 1 ? 6 : 3) && l > 26.0 ? sombra(P + N * 2.5, ancho(d, min(0.35, 17.0 / l), fract(jit + float(i) * 0.37), j2), min(l - 20.0, 170.0), int((calidad > 1 ? 18.0 : 12.0) * pq), js) : 1.0;
    vec3 c = lc[i].rgb * at * mix(1.0, s, r > 800.0 ? 0.62 : 0.8);
    dif += c * nl2 * mix(1.0, ao, 0.6) + lc[i].rgb * at * (r > 800.0 ? 0.26 : 0.12) * ao; esp += c * min(ggx(N, d, ru), 5.0) * env * 1.3;
  }
  // Por fuera, el sol de la mañana (o la luna) le da de lado a la fachada.
  if (fachada) { vec3 F = vec3(-0.42, -0.62, -0.66); dif += (sol * 0.42 + claro * 0.4) * max(dot(N, F), 0.0); }
  // La orilla de tela y piel: un hilito de luz a contraluz (y a la piel, su calorcito).
  float bor = pow(1.0 - max(dot(N, V), 0.0), 3.0) * cosa; dif += (cielo * 0.35 + claro * 0.1) * bor * ao;
  dif *= mix(vec3(1.0), vec3(1.05, 0.985, 0.965), piel);
  o0 = vec4(raiz(dif), 1.0); o1 = vec4(raiz(min(esp, vec3(3.0))), 1.0);
  vec3 qa = sqrt(clamp(aire, 0.0, 1.0)); o2 = vec4(qa, 1.0);
}`;

/* ── 2b. (Fase 126) El rebote: la luz de color que le mandan los cuadritos de alrededor (a media medida) ── */
const FS_REBOTE = CAB + COMUN + `
out vec4 o; uniform sampler2D t0, t1, t2, l0, alb; uniform vec4 org; uniform vec2 res; uniform int pasos;
vec3 pos(ivec2 t, out vec4 c2) { c2 = texelFetch(t2, t, 0); vec2 p = (rej.xy + vec2(t) + 0.5) * rej.z; float D = aD(c2.xy); return vec3(p.x, p.y + D * E, D); }
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy) * 2, tam = textureSize(t0, 0); vec4 c0 = texelFetch(t0, t, 0), c2; o = vec4(0.0);
  if (c0.a < 0.5 || texelFetch(t1, t, 0).a > 0.99) return;
  vec3 P = pos(t, c2), N = normalize(c0.xyz * 2.0 - 1.0), s = vec3(0.0); if (c2.z > 0.5) N = normalize(vec3(N.xy * 0.7, N.z));
  float j = bayer(mod(floor(rej.xy * 0.5) + gl_FragCoord.xy, 4.0)), R = 132.0, area = R * R / float(pasos);
  for (int i = 0; i < pasos; i++) {
    float g = (float(i) + j) * 2.39996, r = sqrt((float(i) + 0.4 + j * 0.6) / float(pasos)) * R; ivec2 q = t + ivec2(vec2(cos(g), sin(g)) * r / rej.z);
    if (q.x < 0 || q.y < 0 || q.x >= tam.x || q.y >= tam.y) continue;
    vec4 n1 = texelFetch(t0, q, 0); if (n1.a < 0.5) continue; vec4 cq; vec3 d = pos(q, cq) - P; float l2 = dot(d, d); d /= sqrt(max(l2, 1.0));
    vec3 Nq = normalize(n1.xyz * 2.0 - 1.0); float w = max(0.0, dot(N, d)) * max(0.0, 0.12 - dot(Nq, d)); if (w < 0.002) continue;
    vec4 a = textureLod(alb, ((rej.xy + vec2(q) + 0.5) * rej.z * org.z + org.xy) / res, 0.0); vec3 L = texelFetch(l0, q, 0).rgb; float em = texelFetch(t1, q, 0).z;
    s += pow(a.rgb / max(a.a, 0.01), vec3(2.2)) * mix(L * L * 4.0, vec3(2.6), em) * w * area / (l2 + 520.0);
  }
  o = vec4(sqrt(clamp(s * 0.95, 0.0, 2.0) / 2.0), 1.0);
}`;
/* ── 2c. (Fase 126) Se suaviza lo que quedó tramado (4 × 4), sin salirse de cada cosa, y se le suma el rebote ── */
const FS_SUAVE = CAB + COMUN + `
out vec4 o; uniform sampler2D t0, t1, t2, l0, gi; uniform int calidad, conGi;
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy), tam = textureSize(t0, 0); vec4 c0 = texelFetch(t0, t, 0); vec3 L = texelFetch(l0, t, 0).rgb;
  if (c0.a < 0.5) { o = vec4(L, 1.0); return; }
  vec3 N = c0.xyz * 2.0 - 1.0, s = L * L, G = vec3(0.0); float D = aD(texelFetch(t2, t, 0).xy), w = 1.0, wg = 0.0001; vec4 c1 = texelFetch(t1, t, 0);
  if (calidad > 0 && c1.a < 0.99) for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
    if (x == 0 && y == 0) continue; ivec2 q = t + ivec2(x, y); if (q.x < 0 || q.y < 0 || q.x >= tam.x || q.y >= tam.y) continue;
    vec4 n1 = texelFetch(t0, q, 0); if (n1.a < 0.5) continue; vec3 Nq = n1.xyz * 2.0 - 1.0;
    float k = exp(-abs(aD(texelFetch(t2, q, 0).xy) - D) * 0.11) * exp(-(1.0 - dot(N, Nq)) * 26.0); vec3 l = texelFetch(l0, q, 0).rgb; s += l * l * k; w += k;
  }
  if (conGi > 0 && c1.a < 0.99) {
    ivec2 h = t / 2, th = textureSize(gi, 0);
    for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) {
      ivec2 q = h + ivec2(x, y); if (q.x < 0 || q.y < 0 || q.x >= th.x || q.y >= th.y) continue; ivec2 q2 = min(q * 2, tam - 1); vec4 n1 = texelFetch(t0, q2, 0); if (n1.a < 0.5) continue;
      float k = exp(-abs(aD(texelFetch(t2, q2, 0).xy) - D) * 0.08) * (0.04 + pow(max(0.0, dot(N, n1.xyz * 2.0 - 1.0)), 4.0)); vec3 l = texelFetch(gi, q, 0).rgb; G += l * l * 2.0 * k; wg += k;
    }
  }
  vec3 dif = s / w * 4.0 + G / wg;
  // En escalones tramados (pixel art): más finos en lo oscuro.
  vec3 q0 = sqrt(clamp(dif, 0.0, 4.0) / 4.0); float jit = bayer(mod(rej.xy + gl_FragCoord.xy, 4.0)), L0 = max(max(q0.r, q0.g), q0.b), n0 = 58.0, e = (floor(L0 * n0 + 0.35 + jit * 0.3) / n0) / max(L0, 0.001);
  o = vec4(q0 * e, 1.0);
}`;

/* ── 3. Los reflejos del piso y lo que brilla (para el resplandor) ── */
const FS_REFLEJO = CAB + COMUN + `
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform sampler2D t0, t1, t2, l0, l1, alb; uniform vec4 org; uniform vec2 res; uniform vec3 fondo; uniform int calidad;
vec3 color(ivec2 t) { vec4 a = textureLod(alb, ((rej.xy + vec2(t) + 0.5) * rej.z * org.z + org.xy) / res, 0.0); vec3 c = pow(a.rgb / max(a.a, 0.01), vec3(2.2)) * tonoA(texelFetch(t0, t, 0).a), L = texelFetch(l0, t, 0).rgb; float em = texelFetch(t1, t, 0).z; return c * mix(L * L * 4.0, vec3(1.15), em); }
/** Se sigue el rayo por el cuarto hasta que se topa con algo (lo que se ve en un espejo o en un vidrio). */
vec4 rayo(vec3 P, vec3 R, int n, float paso, float jit) {
  ivec2 tam = textureSize(t0, 0); float s = 3.0 + paso * jit;
  for (int i = 0; i < n; i++) {
    vec3 q = P + R * s; ivec2 t = ivec2(floor(vec2(q.x, q.y - q.z * E) / rej.z - rej.xy));
    if (t.x < 0 || t.y < 0 || t.x >= tam.x || t.y >= tam.y) break;
    vec4 a = texelFetch(t0, t, 0); if (a.a >= 0.5) { vec4 c = texelFetch(t2, t, 0); float D = aD(c.xy); if (c.z > 0.5 ? (q.z > D - 1.0 && q.z < D + 14.0 + c.w * 260.0 && i > 1) : (a.y < 0.2 ? q.y > -2.0 : q.z > D)) return vec4(color(t), 1.0); }
    s += paso; paso *= 1.05;
  }
  return vec4(0.0);
}
void main() {
  ivec2 t = ivec2(gl_FragCoord.xy), tam = textureSize(t0, 0); vec4 c0 = texelFetch(t0, t, 0), c1 = texelFetch(t1, t, 0), c2 = texelFetch(t2, t, 0);
  o0 = vec4(0.0); o1 = vec4(0.0);
  if (c0.a < 0.5) return;
  vec3 c = color(t); float lum = max(max(c.r, c.g), c.b), em = c1.z;
  o1 = vec4(sqrt(clamp(c * (em * 0.85 + smoothstep(0.95, 1.7, lum) * 0.4) / 2.0, 0.0, 1.0)), 1.0);
  vec3 N = normalize(c0.xyz * 2.0 - 1.0);
  float pul = pow(1.0 - c1.x, 2.0);
  // (Fase 126) Los vidrios, las pantallas apagadas, la loza y el metal parados: también reflejan.
  float mat = floor(c1.a * 255.0 + 0.5);
  if (mat == 30.0) return;   // (el espejo ya trae pintado quién está enfrente: espejos.js)
  if (calidad > 0 && c2.z > 0.5 && em < 0.3 && ( mat == 6.0 || mat == 10.0 || mat == 7.0 || mat == 5.0 || mat == 13.0)) {
    float D = aD(c2.xy); vec2 p2 = (rej.xy + gl_FragCoord.xy) * rej.z; vec3 P = vec3(p2.x, p2.y + D * E, D), I = vec3(0.0, 0.3387, 0.9409), Nn = N, R = reflect(I, Nn);
    float fr = 0.05 + 0.95 * pow(1.0 - max(0.0, dot(-I, Nn)), 5.0), k = mat == 6.0 || mat == 10.0 ? 0.15 + fr * 0.6 : mat == 7.0 ? 0.06 + fr * 0.4 : 0.2 + fr * 0.3;
    vec4 e = rayo(P + Nn * 2.0, R, calidad > 1 ? 44 : 28, calidad > 1 ? 6.0 : 9.0, bayer(mod(rej.xy + gl_FragCoord.xy, 4.0)));
    vec3 cu = mix(fondo * 0.62, e.rgb, e.a);
    o0 = vec4(sqrt(clamp(cu / 2.0, 0.0, 1.0)), k); return;
  }
  if (N.y > -0.7 || c2.z > 0.5 || pul < 0.12 || calidad < 1) return;
  // El rayo rebota hacia arriba y hacia atrás: en la pantalla sube derechito.
  float D = aD(c2.xy), Y = (rej.y + gl_FragCoord.y) * rej.z, jit = bayer(mod(rej.xy + gl_FragCoord.xy, 4.0));
  vec3 r = fondo * 0.5; float f = 0.35, x = N.x * 5.0;
  int n = calidad > 1 ? 26 : 16;
  for (int i = 1; i <= n; i++) {
    float s = (float(i) - jit * 0.8) * (calidad > 1 ? 9.0 : 13.0), y = Y - 2.0 * E * s;
    ivec2 q = t + ivec2(int(round(x * s * 0.02)), int(round((y - Y) / rej.z)));
    if (q.y < 0 || q.x < 0 || q.x >= tam.x) break;
    if (texelFetch(t0, q, 0).a < 0.5) break;
    vec4 cq = texelFetch(t2, q, 0); float Dq = aD(cq.xy), dq = D + s;
    if (dq > Dq - 1.0 && (cq.z > 0.5 ? dq < Dq + 12.0 + cq.w * 200.0 : texelFetch(t0, q, 0).y > 0.2)) { r = color(q); f = 1.0 - s / 420.0; break; }
  }
  float k = pul * 0.5 * max(f, 0.0);
  o0 = vec4(sqrt(clamp(r / 2.0, 0.0, 1.0)), k);
}`;
/* ── 4. El resplandor: dos desenfoques cruzados, en chiquito ── */
const FS_BORRA = CAB + `out vec4 o; uniform sampler2D t; uniform vec2 dir;
void main() { ivec2 tam = textureSize(t, 0); vec2 uv = gl_FragCoord.xy * dir.x / vec2(tam); vec2 d = (dir.y > 0.5 ? vec2(0.0, 1.0) : vec2(1.0, 0.0)) / vec2(tam) * dir.x; vec3 c = vec3(0.0); float w = 0.0;
  for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.0); vec3 s = texture(t, uv + d * float(i) * 1.0).rgb; c += s * s * g; w += g; } o = vec4(sqrt(c / w), 1.0); }`;

/* ── 5. El color final, en la resolución de la pantalla ── */
const FS_FINAL = CAB + COMUN + `
out vec4 o; uniform sampler2D alb, t0, t1, l0, l1, l2, rf, br, br2; uniform float seg, polvo; uniform vec4 org; uniform vec2 res;
uniform vec3 sube, gana; uniform vec4 tono;    // (gradación) · saturación, contraste, resplandor, exposición
vec3 dec(sampler2D s, ivec2 t, float k) { vec3 c = texelFetch(s, t, 0).rgb; return c * c * k; }
/** La curva de tono: deja igual lo de en medio y acuesta lo muy brillante, sin quemarlo ni desteñirlo. */
vec3 curva(vec3 c) { float m = max(max(c.r, c.g), c.b); if (m < 0.76) return c; float k = 0.76 + 0.24 * (1.0 - exp(-(m - 0.76) / 0.24)); vec3 r = c * (k / m); return mix(r, vec3(k), smoothstep(1.0, 3.6, m) * 0.5); }
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec4 A = texture(alb, px / res);
  vec2 g = (px - org.xy) / (org.z * rej.z) - rej.xy; ivec2 t = clamp(ivec2(floor(g)), ivec2(0), textureSize(t0, 0) - 1);
  vec2 ub = g / vec2(textureSize(t0, 0)); vec3 bl = texture(br, ub).rgb, b2 = texture(br2, ub).rgb; bl = (bl * bl * 1.5 + b2 * b2 * 1.5) * tono.z;
  float j = bayer(mod(floor(g) + rej.xy, 4.0));
  bl = floor(bl * 140.0 + j) / 140.0;
  if (A.a < 0.004) { o = vec4(sqrt(bl) * 0.5, 0.0); return; }
  vec4 c0 = texelFetch(t0, t, 0), c1 = texelFetch(t1, t, 0);
  vec3 c = pow(A.rgb / A.a, vec3(2.2)) * (c0.a < 0.5 ? 1.0 : tonoA(c0.a));
  vec3 L = dec(l0, t, 4.0), S = dec(l1, t, 4.0), ai = dec(l2, t, 1.0);
  float me = c1.y, em = c1.z;
  vec3 col = c * L * (1.0 - me * 0.35) + S * mix(vec3(1.0), c * 2.2 + 0.05, me);
  vec4 r = texelFetch(rf, t, 0); vec3 rr = r.rgb * r.rgb * 2.0; col = mix(col, rr * mix(vec3(1.0), c * 1.2, 0.35) + col * 0.25, r.a);
  col = mix(col, c * 1.18, em);
  // (Fase 126) El polvito que flota: sólo se ve donde lo cruza un rayo de luz (o cerca de una lámpara).
  if (polvo > 0.5) {
    vec2 w = (floor(g) + rej.xy) * rej.z; float luzA = dot(ai, vec3(0.33)); vec3 cp = ai * 5.0 + bl * 0.9;
    if (luzA > 0.004 || dot(bl, vec3(0.33)) > 0.03) for (int l = 0; l < 2; l++) {
      float fl = float(l), ce = 34.0 - fl * 10.0; vec2 k = w / ce + vec2(sin(seg * 0.07 + fl * 2.0) * 0.6 + fl * 7.3, seg * (0.028 + fl * 0.017)), id = floor(k), f = fract(k); float a = h1(id + fl * 17.0), b = h1(id.yx + 3.7 + fl); if (a < 0.4) continue;
      vec2 o2 = vec2(0.5 + 0.34 * sin(seg * (0.19 + a * 0.2) + b * 6.3), 0.5 + 0.34 * cos(seg * (0.15 + b * 0.2) + a * 6.3)), dq = abs(f - o2) * ce;
      col += min(cp, vec3(0.5)) * step(max(dq.x, dq.y), b > 0.86 ? 2.0 : 1.0) * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(seg * (0.5 + a) + b * 20.0), 2.0));
    }
  }
  col += ai * (1.0 - em) + bl;
  col *= tono.w;
  // La gradación: las sombras hacia su color, las luces hacia el suyo, y un poquito más de vida.
  float lu = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col + sube * (1.0 - smoothstep(0.0, 0.35, lu)) * 0.06, col * gana, smoothstep(0.05, 0.6, lu));
  col = max(vec3(0.0), mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, tono.x));
  col = curva(col);
  vec3 s = pow(col, vec3(1.0 / 2.2)); s = mix(s, s * s * (3.0 - 2.0 * s), tono.y);
  o = vec4(clamp(s, 0.0, 1.0) * A.a, A.a);
}`;

/** Prepara el motor (o null si aquí no se puede). */
export function crearMotor3d() {
  const cv = document.createElement("canvas");
  cv.className = "ca-3d-lienzo ca-3d-motor"; cv.setAttribute("aria-hidden", "true");
  let gl = null;
  try { gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
  if (!gl) return null;
  const M = { cv, perdido: false, calidad: 2 };
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); M.perdido = true; M.alPerder?.(); });
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const PROG = [];
  const prog = (vs, fs) => {
    const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p);
    const U = {}, r = { p, a, b, u: (n) => (n in U ? U[n] : (U[n] = gl.getUniformLocation(p, n))) };
    PROG.push(r);
    return r;
  };
  let P;
  try {
    P = { cuarto: prog(VS_TODO, FS_CUARTO), cosa: prog(VS_COSA, FS_COSA), luz: prog(VS_TODO, FS_LUZ), refl: prog(VS_TODO, FS_REFLEJO), rebote: prog(VS_TODO, FS_REBOTE), suave: prog(VS_TODO, FS_SUAVE), borra: prog(VS_TODO, FS_BORRA), fin: prog(VS_TODO, FS_FINAL) };
    // (Se revisan hasta el final: así el teléfono los compila a la vez.)
    for (const r of PROG) if (!gl.getProgramParameter(r.p, gl.LINK_STATUS)) throw new Error((gl.getShaderInfoLog(r.a) || "") + (gl.getShaderInfoLog(r.b) || "") + (gl.getProgramInfoLog(r.p) || "link"));
  } catch (e) { try { console.warn("[casita] motor 3D:", e.message); } catch (e2) { /* nada */ } return null; }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const tex = (w, h, filtro = gl.NEAREST, datos = null) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, filtro], [gl.TEXTURE_MAG_FILTER, filtro], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, datos);
    return t;
  };
  const fbo = (ts) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; };
  let B = null;
  const bufers = (W, H) => {
    if (B && B.W === W && B.H === H) return B;
    if (B) { for (const t of B.ts) gl.deleteTexture(t); for (const f of B.fs) gl.deleteFramebuffer(f); }
    const w2 = Math.max(1, W >> 1), h2 = Math.max(1, H >> 1);
    const g = [tex(W, H), tex(W, H), tex(W, H)], l = [tex(W, H), tex(W, H), tex(W, H)], r = [tex(W, H), tex(W, H, gl.LINEAR)], b = [tex(w2, h2, gl.LINEAR), tex(w2, h2, gl.LINEAR)];
    const w8 = Math.max(1, W >> 3), h8 = Math.max(1, H >> 3), b2 = [tex(w8, h8, gl.LINEAR), tex(w8, h8, gl.LINEAR)], gi = tex(w2, h2), ls = tex(W, H);
    B = { W, H, w2, h2, w8, h8, g, l, r, b, b2, gi, ls, ts: [...g, ...l, ...r, ...b, ...b2, gi, ls] };
    B.fg = fbo(g); B.fl = fbo(l); B.fr = fbo(r); B.fb = b.map((t) => fbo([t])); B.fb2 = b2.map((t) => fbo([t])); B.fgi = fbo([gi]); B.fls = fbo([ls]); B.fs = [B.fg, B.fl, B.fr, ...B.fb, ...B.fb2, B.fgi, B.fls];
    return B;
  };
  // (Fase 126) Los materiales escaneados (se suben una vez, cuando ya bajaron) y un cuadrito gris por si algo no trae tono.
  let reales = null, vReal = -1; const nada = tex(1, 1, gl.NEAREST, new Uint8Array([128, 128, 128, 255]));
  const subirReales = () => {
    if (vReal === materiales.v || !materiales.tono) return;
    vReal = materiales.v; if (reales) reales.forEach((t) => gl.deleteTexture(t));
    reales = [materiales.tono, materiales.relieve].map((d) => tex(TAM, TAM, gl.NEAREST, new Uint8Array(d.buffer, d.byteOffset, d.length)));
  };
  const alb = tex(0, 0, gl.NEAREST); let albW = 0, albH = 0;
  // Los mapas de cada cosa se suben una vez (y los que ya no se usan se sueltan).
  const MAPAS = new Map(); let turno = 0;
  const mapas = (m) => {
    let t = MAPAS.get(m);
    if (!t) { t = { a: tex(m.W, m.H, gl.NEAREST, m.a), b: tex(m.W, m.H, gl.NEAREST, m.b), c: null, u: 0 }; if (m.t) { t.c = tex(0, 0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, m.W, m.H, 0, gl.RED, gl.UNSIGNED_BYTE, m.t); } MAPAS.set(m, t); }
    t.u = turno;
    return t;
  };
  const podar = () => { if (MAPAS.size < 420) return; for (const [m, t] of MAPAS) if (turno - t.u > 240) { gl.deleteTexture(t.a); gl.deleteTexture(t.b); if (t.c) gl.deleteTexture(t.c); MAPAS.delete(m); } };
  const en = (u, t, pr, n) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(pr.u(n), u); };
  const usa = (pr) => { gl.useProgram(pr.p); return pr; };
  const todo = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  const LP = new Float32Array(NL * 4), LC = new Float32Array(NL * 4), VP = new Float32Array(NV * 4), VQ = new Float32Array(NV * 4), HU = new Float32Array(16);

  M.medir = (W, H) => { if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };
  /**
   * Un cuadro. `e`: albedo (el lienzo ya pintado), k, ox, oy (del mundo a la pantalla), cuarto, cosas, luces, ventanas y
   * la luz de la hora (vista3d.js → _alumbrar).
   */
  M.cuadro = (e) => {
    if (M.perdido || gl.isContextLost()) return false;
    turno++; subirReales();
    const W = cv.width, H = cv.height, q = M.calidad;
    // La rejilla de la luz: los cuadritos del dibujo (2 del mundo), fijos al cuarto aunque la cámara se mueva.
    let S = 2;
    const tope = [110000, 400000, 520000][q] || 400000;
    while ((W / (e.k * S)) * (H / (e.k * S)) > tope && S < 6) S += 1;
    const i0 = Math.floor(-e.ox / (e.k * S)) - 1, j0 = Math.floor(-e.oy / (e.k * S)) - 1, w = Math.ceil(W / (e.k * S)) + 3, h = Math.ceil(H / (e.k * S)) + 3, b = bufers(w, h);
    const rejilla = (pr) => gl.uniform4f(pr.u("rej"), i0, j0, S, 0), org = (pr) => { gl.uniform4f(pr.u("org"), e.ox, e.oy, e.k, 0); gl.uniform2f(pr.u("res"), W, H); };
    // El dibujo de siempre (el albedo).
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, alb);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    if (albW !== W || albH !== H) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, e.albedo); albW = W; albH = H; }
    else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, e.albedo);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);

    // 1. La geometría.
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fg); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const C = e.cuarto, pc = P.cuarto;
    const cuarto = (paso) => {
      usa(pc); rejilla(pc);
      gl.uniform4f(pc.u("caja"), C.X0, C.X1, C.D0, C.D1); gl.uniform4f(pc.u("giro"), C.co, C.si, C.cx, C.cz);
      gl.uniform4f(pc.u("alto"), C.HW, C.lambrin ? C.LAMB : 0, C.moldura, C.cerca); gl.uniform1f(pc.u("paso"), paso); gl.uniform1f(pc.u("grueso"), C.T);
      const p = mapas(C.piso), t = mapas(C.tapiz), l = mapas(paso ? C.fachada : C.lambrin || C.tapiz);
      en(0, p.a, pc, "pa"); en(1, p.b, pc, "pb"); en(2, t.a, pc, "wa"); en(3, t.b, pc, "wb"); en(4, l.a, pc, "la"); en(5, l.b, pc, "lb");
      gl.uniform4f(pc.u("esc"), C.sPiso, 4, C.sLambrin || 4, C.fachadaDy || 0);
      const rl = (n, q) => gl.uniform4f(pc.u(n), reales && q ? q[0] : -1, q?.[1] || 0, 0, q?.[3] || 0);
      rl("mP", C.mPiso); rl("mW", C.mTapiz); rl("mL", C.mLambrin); gl.uniform1f(pc.u("tablas"), C.mPiso?.[4] || 0); en(6, reales?.[0] || nada, pc, "mt"); en(7, reales?.[1] || nada, pc, "mr");
      HU.fill(1e6); (C.huecos || []).slice(0, 4).forEach((x, i) => { HU[i * 4] = x[0]; HU[i * 4 + 1] = x[1]; }); gl.uniform4fv(pc.u("huecos"), HU);
      todo();
    };
    cuarto(0);
    const cosas = (lista) => {
      if (!lista.length) return;
      const po = usa(P.cosa); rejilla(po); gl.uniform2f(po.u("tam"), w, h); gl.uniform4f(po.u("giro"), C.co, C.si, 0, 0);
      for (const x of lista) {
        const t = mapas(x.m), m = x.t, kk = e.k;
        en(0, t.a, po, "ma"); en(1, t.b, po, "mb"); en(2, t.c || nada, po, "mc");
        gl.uniform4f(po.u("mt"), m.a / kk, m.b / kk, m.c / kk, m.d / kk); gl.uniform4f(po.u("org"), (m.e - e.ox) / kk, (m.f - e.oy) / kk, 0, 0); gl.uniform4f(po.u("re"), x.x, x.y, x.w, x.h);
        gl.uniform4f(po.u("cosa"), x.D, x.zk ?? 1, x.piso ? 1 : 0, x.on ? 1 : 0); gl.uniform4f(po.u("cosa2"), m.a * m.d < 0 && !x.piso ? -1 : 1, x.grueso ?? 24, x.brilla || 0, (t.c ? 1 : 0) + (x.espejo ? 2 : 0));
        todo();
      }
    };
    cosas(e.cosas.filter((x) => !x.fuera));
    if (C.cerca > 0) cuarto(1);
    cosas(e.cosas.filter((x) => x.fuera));

    ULT = { e, W, H, w, h, S, i0, j0, b, C, q };
    iluminar(e);
    podar();
    M.rej = [w, h, S];
    return true;
  };
  let ULT = null;
  /** Las pasadas de la luz (2 a 5) con la geometría ya apuntada. */
  const iluminar = (e) => {
    const { W, H, w, h, S, i0, j0, b, C, q } = ULT, A = e.hora, quieto = !e.mueve;
    const rejilla = (pr) => gl.uniform4f(pr.u("rej"), i0, j0, S, 0), org = (pr) => { gl.uniform4f(pr.u("org"), e.ox, e.oy, e.k, 0); gl.uniform2f(pr.u("res"), W, H); };
    // 2. La luz.
    gl.viewport(0, 0, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fl);
    const pl = usa(P.luz); rejilla(pl);
    en(0, b.g[0], pl, "t0"); en(1, b.g[1], pl, "t1"); en(2, b.g[2], pl, "t2");
    gl.uniform4f(pl.u("caja"), C.X0, C.X1, C.D0, C.D1);
    for (const k of ["cielo", "suelo", "rebote", "sol", "claro"]) gl.uniform3fv(pl.u(k), A[k]);
    gl.uniform4f(pl.u("solDir"), A.baja * 0.74, A.ladea, q > 0 ? A.rayos : 0, A.oclusion);
    LP.fill(0); LC.fill(0); VP.fill(0); VQ.fill(0);
    const ls = e.luces.slice(0, q ? NL : 5), vs = e.ventanas.slice(0, q ? NV : 2);
    ls.forEach((l, i) => { LP.set([l.X, -l.h, l.D, l.r], i * 4); LC.set([...l.c, l.i], i * 4); }); vs.forEach((v, i) => { VP.set([v.pared, v.c, v.m, v.abierta], i * 4); VQ.set([v.h0, v.h1, 0, 0], i * 4); });
    gl.uniform4fv(pl.u("lp"), LP); gl.uniform4fv(pl.u("lc"), LC); gl.uniform4fv(pl.u("vp"), VP); gl.uniform4fv(pl.u("vq"), VQ);
    gl.uniform1i(pl.u("nl"), ls.length); gl.uniform1i(pl.u("nv"), vs.length); gl.uniform1i(pl.u("calidad"), q); gl.uniform1f(pl.u("quieto"), quieto ? 1 : 0); gl.uniform1f(pl.u("rebota"), q > 0 ? 0.55 : 1);
    todo();
    // 2b. El rebote (a media medida) y 2c. lo suave.
    if (q > 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b.fgi); gl.viewport(0, 0, b.w2, b.h2);
      const pg = usa(P.rebote); rejilla(pg); org(pg); en(0, b.g[0], pg, "t0"); en(1, b.g[1], pg, "t1"); en(2, b.g[2], pg, "t2"); en(3, b.l[0], pg, "l0"); en(4, alb, pg, "alb");
      gl.uniform1i(pg.u("pasos"), (q > 1 ? 26 : 14) - (quieto ? 0 : 4)); todo(); gl.viewport(0, 0, w, h);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fls);
    const ps = usa(P.suave); rejilla(ps); en(0, b.g[0], ps, "t0"); en(1, b.g[1], ps, "t1"); en(2, b.g[2], ps, "t2"); en(3, b.l[0], ps, "l0"); en(4, b.gi, ps, "gi"); gl.uniform1i(ps.u("calidad"), q); gl.uniform1i(ps.u("conGi"), q > 0 ? 1 : 0); todo();

    // 3. Los reflejos y lo que brilla.
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.fr);
    const pr = usa(P.refl); rejilla(pr); org(pr);
    en(0, b.g[0], pr, "t0"); en(1, b.g[1], pr, "t1"); en(2, b.g[2], pr, "t2"); en(3, b.ls, pr, "l0"); en(4, alb, pr, "alb");
    gl.uniform3fv(pr.u("fondo"), A.cielo); gl.uniform1i(pr.u("calidad"), q); todo();
    // 4. El resplandor: el chiquito y, de él, el ancho.
    const pb = usa(P.borra), borra = (a, f, x, y) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); en(0, a, pb, "t"); gl.uniform2f(pb.u("dir"), x, y); todo(); };
    gl.viewport(0, 0, b.w2, b.h2); borra(b.r[1], b.fb[0], 2, 0); borra(b.b[0], b.fb[1], 1, 1);
    gl.viewport(0, 0, b.w8, b.h8); borra(b.b[1], b.fb2[0], 4, 0); borra(b.b2[0], b.fb2[1], 1, 1);
    final(e);
  };
  // 5. El color final.
  const final = (e) => {
    const { W, H, S, i0, j0, b } = ULT, A = e.hora;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const pf = usa(P.fin); gl.uniform4f(pf.u("rej"), i0, j0, S, 0); gl.uniform4f(pf.u("org"), e.ox, e.oy, e.k, 0); gl.uniform2f(pf.u("res"), W, H);
    en(0, alb, pf, "alb"); en(1, b.g[0], pf, "t0"); en(2, b.g[1], pf, "t1"); en(3, b.ls, pf, "l0"); en(4, b.l[1], pf, "l1"); en(5, b.l[2], pf, "l2"); en(6, b.r[0], pf, "rf"); en(7, b.b[1], pf, "br"); en(8, b.b2[1], pf, "br2");
    gl.uniform3fv(pf.u("sube"), A.sube); gl.uniform3fv(pf.u("gana"), A.gana); gl.uniform4f(pf.u("tono"), A.saturacion, A.contraste, A.resplandor, A.exposicion);
    gl.uniform1f(pf.u("seg"), e.seg || 0); gl.uniform1f(pf.u("polvo"), e.polvo ? 1 : 0);
    todo();
  };
  const sirve = () => ULT && !M.perdido && !gl.isContextLost() && ULT.W === cv.width && ULT.H === cv.height;
  /** (Fase 126) Sólo se mueve el aire (el polvo): se repinta la última pasada. */
  M.aire = (seg) => { if (!sirve()) return false; ULT.e.seg = seg; final(ULT.e); return true; };
  M.gl = gl;
  M.destruir = () => { M.perdido = true; M.alPerder = null; try { gl.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) { /* nada */ } cv.remove(); };
  return M;
}
