/**
 * (Fase 131) LA OBRA: con esto se levantan las casas, los puentes, las bardas, el asfalto y todo lo de albañilería y carpintería.
 * Cada cara lleva su material escaneado (aplanado, teja, madera, piedra…) a su tamaño real, con relieve, tinte y su sombrita de
 * rincón. Los vidrios reflejan el cielo y de noche dejan ver que hay luz adentro.
 */
import { THREE, U, tela, malla, tira, lim, AL_SOLTAR } from "./base.js";
import { soloGPU } from "./ritmo.js";
/** Las capas de muro.webp, y los especiales. */
export const M = { blanco: 0, amarillo: 1, rojo: 2, azul: 3, viejo: 4, teja: 5, piso: 6, tablones: 7, barro: 8, piedra: 9, musgosa: 10, ladrillo: 11, lamina: 12, tablas: 13, palma: 14, concreto: 15, asfalto: 16, banqueta: 17, roca: 18, mosaico: 19, liso: 20, clara: 21, vidrio: 30, color: 31, brilla: 32, tela: 33, fierro: 34 };
/** Cada cuántos metros se repite cada capa. */
const ESC = [2.6, 2.6, 2.6, 2.6, 2.6, 2.2, 1.9, 1.8, 1.6, 2.4, 2.6, 1.8, 2, 2, 2, 2.6, 3.4, 2.2, 3, 1.5, 2.4, 1.6];
let _t = null; export const muros = () => (_t ||= Promise.all([tira("muro.webp"), tira("muroN.webp", { srgb: false })]).then(([a, n]) => ({ a, n }))); export const olvidaMuros = () => { _t?.then(({ a, n }) => { a.dispose(); n.dispose(); }); _t = null; }; AL_SOLTAR.add(olvidaMuros);

/** El relieve de una textura sobre cualquier cara (sin tangentes). */
export const RELIEVE = /* glsl */`
vec3 relieve(vec3 N, vec3 p, vec2 uv, vec3 m){ vec3 a=dFdx(p), b=dFdy(p); vec2 c=dFdx(uv), d=dFdy(uv); vec3 q=cross(b,N), r=cross(N,a); vec3 T=q*c.x+r*d.x, B=q*c.y+r*d.y; float k=inversesqrt(max(dot(T,T),dot(B,B))+1e-9); return normalize(T*k*m.x+B*k*m.y+N*m.z); }`;
/** El material de la obra. prende: qué tanto se ven prendidas las ventanas. */
export async function matObra({ doble = false, prende = 1, hoyo = 1.9 } = {}) {
  const { a, n } = await muros(); return tela({ nombre: "obra", uv: true, doble, hoyo, pegado: 0.42, uniforms: { muro: { value: a }, muroN: { value: n }, uPrende: { value: prende } },
    vpre: "attribute vec4 capa; attribute vec3 tinte; varying vec4 vK; varying vec3 vTi;", vloc: "vK=capa; vTi=tinte;",
    fpre: `uniform highp sampler2DArray muro, muroN; uniform float uPrende; varying vec4 vK; varying vec3 vTi; ${RELIEVE}`,
    falb: /* glsl */`float k=floor(vK.x+.5); dentro=vK.y; ao=vK.z; float L=lejosDe(vP), brillo=0.;
#ifdef PIXEL
 ao=mix(1.,ao,.55);
 float pk=vK.w; bool pap=pk>.5&&dentro>.505&&dentro<.548; if(pap&&uFijo.w<.5) pk=0.;
 if(pap&&uFijo.w>.5){ /* (Fase 135) Adentro: papel tapiz, lambrín o azulejo, su guarda y su cornisa, cuadrito por cuadrito. */
  float pa=floor((vK.y-.5)*100.+.5), h1=floor(vK.w/4096.+.0002), h2=mod(vK.w,4096.); dentro=.5; vec3 wa=pow(vec3(floor(h1/256.),mod(floor(h1/16.),16.),mod(h1,16.))/15.,vec3(2.2)), la=pow(vec3(floor(h2/256.),mod(floor(h2/16.),16.),mod(h2,16.))/15.,vec3(2.2)), cr=vec3(.86,.78,.62);
  vec2 g=floor(vec2(vUv.x,-vUv.y)*109.09+.01); float h=g.y-7., s=fract(sin(dot(floor(g/vec2(4.,2.)),vec2(12.99,78.2)))*437.5); alb=wa*(s<.07?.93:s>.95?1.05:1.);
  if(pa<1.5){ float q=mod(g.x,16.); alb*=q<8.?1.:.9; if(q<1.||q==8.) alb=mix(alb,la,.3); if(mod(q,8.)==4.&&mod(h,10.)<1.5) alb=mix(alb,cr,.55); }
  else if(pa<2.5){ vec2 c=mod(g+vec2(mod(floor(h/20.),2.)*10.,-7.),20.)-10., a=abs(c); float e=a.x+a.y; if(e<1.5) alb=mix(wa,cr,.8); else if(e<4.5&&(a.x<1.5&&a.y<3.5||a.y<1.5&&a.x<3.5)) alb=mix(wa,la,.55); else if(a.x<.5&&c.y<-3.) alb=mix(wa,la,.35); else if(c.y==-6.&&a.x<3.5) alb=mix(wa,la,.35); }
  if(pa>2.5&&pa<3.5&&h<58.){ vec2 q=mod(g,12.), a=abs(q-6.); float e=a.x+a.y; alb=cr*1.05; if(q.x<1.||q.y<1.) alb=cr*.72; else if(e<1.5) alb=vec3(.85,.45,.07); else if(e>2.5&&e<4.5) alb=la; else if(e>8.5) alb=la*.8; else if(q.x==1.||q.y==11.) alb=cr*1.18; if(h>=55.) alb=h>=57.?la*1.5:la; }
  else if(h<44.&&!(pa>2.5&&pa<3.5)){ float q=mod(g.x,13.); alb=la*(q<1.?.55:q<2.?1.25:s<.12?.9:1.); if(h>=41.) alb=la*(h>=43.?1.7:1.25); else if(h>=40.) alb=la*.5; else if(h<9.) alb=la*(h>=8.?1.35:.78); }
  if(h>=112.&&h<120.){ float q=mod(g.x,10.); alb=la*1.1; if(h<113.||h>=119.) alb=la*.65; else if(abs(q-5.)+abs(h-116.)<2.5) alb=cr; }
  if(h>=134.) alb=cr*(h<135.?.55:h<138.?1.15:1.); }
 else if(k<29.5){ // Lo pintado (rosa, blanco, azul…) se ve de su color, con las rayas y las juntas de su dibujo.
  vec3 t=texture(muro,vec3(vUv,k)).rgb, me=textureLod(muro,vec3(.5,.5,k),6.).rgb, ti=vTi; if(pk>.5){ float h=floor(pk+.5); ti=pow(vec3(floor(h/65536.),mod(floor(h/256.),256.),mod(h,256.))/255.,vec3(2.2)); }
  float mi=min(ti.r,min(ti.g,ti.b)), pinta=pk>.5?1.:(k==6.||k==7.||k==13.)&&mi<.995&&(mi>.78||(ti.b>=ti.g-.02&&ti.r>.6)||ti.b>ti.r+.03||ti.g>ti.r+.05)?1.:0.; alb=pinta>.5?ti*clamp(dot(t,vec3(.4))/max(dot(me,vec3(.4)),.01),.45,1.3)*.92:t*ti; if(k==16.||k==17.||k==8.||k==5.) alb*=mix(1.,.72,uMojado*(1.-dentro)); }
 else if(k<30.5){ vec2 q=vUv; float h=fract(sin(dot(floor(vTi.xy*255.+.5),vec2(12.99,78.2)))*437.5), on=step(h,.62)*uNoche*uPrende, di=fract(q.x*.9+q.y*1.1+h); vec3 v=q.y>.55?vec3(.27,.58,.80):vec3(.19,.46,.70); v=mix(v,vec3(.10,.15,.24),uNoche*.8); if(di>.42&&di<.54||di>.60&&di<.64) v=mix(v,vec3(.78,.92,1.),.75-.55*uNoche); alb=mix(v,vec3(.03),dentro); emi=mix(vec3(0.),q.y>.5?vec3(1.,.74,.30):vec3(1.,.60,.20),on)*.9; }
 else if(k<31.5) alb=vTi; else if(k<32.5){ alb=vTi*.6; emi=vTi*(.25+.75*max(uNoche,dentro*.7))*uPrende; } else if(k<33.5){ alb=vTi*(step(.5,fract(vUv.x*9.))*.12+.9); } else { alb=vTi*.5; brillo=.35; }
#else
 if(k<29.5){ vec4 t=texture(muro,vec3(vUv,k)); alb=t.rgb*vTi; if(L<45.){ vec3 m=texture(muroN,vec3(vUv,k)).xyz; m.xy=(m.xy*2.-1.)*mix(1.,0.,smoothstep(20.,45.,L)); m.z=max(m.z,.35); N=relieve(N,vP,vUv,normalize(m)); }
  if(k==16.||k==17.||k==8.||k==5.) { alb*=mix(1.,.62,uMojado*(1.-dentro)); brillo=uMojado*(1.-dentro)*(k==16.?.5:.2); } if(dentro<.1&&k<4.5) alb*=mix(1.,mix(.80,1.05,texture2D(uRuido,vP.xz*.11+vP.y*.07).r),.8); }
 else if(k<30.5){ alb=vec3(.02,.03,.035); vec3 V=(-haciaOjo(vP)), R=reflect(V,N); vec3 ci=mix(uCieH,uCieZ,clamp(R.y*2.,0.,1.)); float fr=.10+.75*pow(1.-abs(dot(V,N)),4.); float h=fract(sin(dot(floor(vTi.xy*255.+.5),vec2(12.99,78.2)))*437.5), on=step(h,.62)*uNoche*uPrende; vec2 q=vUv; emi=ci*fr*(1.-dentro)+vec3(1.,.62,.27)*on*(.62+.3*smoothstep(1.2,.0,length(q-.5)))*mix(1.,.72,step(.5,fract(q.x*2.))); }
 else if(k<31.5){ alb=vTi; } else if(k<32.5){ alb=vTi*.6; emi=vTi*(.35+2.*max(uNoche,dentro*.7))*uPrende; } else if(k<33.5){ alb=vTi*(.86+.14*sin(vUv.x*240.)*sin(vUv.y*240.)); trans=.35; } else { alb=vTi*.5; brillo=.35; }
#endif
`,
    ffin: "\n#ifndef PIXEL\n if(brillo>.01){ vec3 V=haciaOjo(vP), R=reflect(-V,N); float f=.03+.6*pow(1.-max(dot(N,V),0.),5.); c+=mix(uCieH,uCieZ,clamp(R.y,0.,1.))*f*brillo*(1.-dentro)+uSolC*pow(max(dot(R,uSolD),0.),60.)*brillo*.5*gSom*(1.-dentro); }\n#else\n if(brillo>.3){ vec3 V=haciaOjo(vP), R=reflect(-V,N); c+=mix(uCieH,uCieZ,.5)*step(.35,R.y)*step(R.y,.6)*.35*(1.-dentro); }\n#endif\n" });
}
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _q = new THREE.Matrix4(), _r = new THREE.Matrix4();
const BL = [1, 1, 1];
export class Obra {
  constructor() { this.P = []; this.N = []; this.T = []; this.C = []; this.K = []; this.I = []; this.M = new THREE.Matrix4(); this.pila = []; this.dentro = 0; this.px = 0; }
  en(x, y, z, giro = 0) { this.pila.push(this.M.clone()); this.M.multiply(_q.makeTranslation(x, y, z)); if (giro) this.M.multiply(_r.makeRotationY(giro)); return this; }
  con(m) { this.pila.push(this.M.clone()); this.M.multiply(m); return this; }
  fin() { this.M = this.pila.pop(); return this; }
  _v(x, y, z, nx, ny, nz, u, v, k, t, ao) { _v.set(x, y, z).applyMatrix4(this.M); _n.set(nx, ny, nz).transformDirection(this.M); this.P.push(_v.x, _v.y, _v.z); this.N.push(_n.x, _n.y, _n.z); this.T.push(u, v); this.C.push(t[0], t[1], t[2]); this.K.push(k, this.dentro, ao, (this.px && this.px[k]) || 0); return this.P.length / 3 - 1; }
  /** Una cara de cuatro esquinas (en orden, vista de frente al revés del reloj). uv en metros según su primer lado. */
  cara(a, b, c, d, k, { t = BL, ao = 1, uv = null, gira = false } = {}) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const e = ESC[k] || 1, lu = Math.hypot(ux, uy, uz) || 1, ex = [ux / lu, uy / lu, uz / lu], ey = [ny * ex[2] - nz * ex[1], nz * ex[0] - nx * ex[2], nx * ex[1] - ny * ex[0]], A = Array.isArray(ao) ? ao : [ao, ao, ao, ao];
    // (La base de cada cara se cuenta desde el origen: así las piezas vecinas casan.)
    const U2 = (p) => { if (uv) return null; const x = p[0] * ex[0] + p[1] * ex[1] + p[2] * ex[2], y = p[0] * ey[0] + p[1] * ey[1] + p[2] * ey[2]; return gira ? [y / e, x / e] : [x / e, -y / e]; }; const Q = [a, b, c, d].map((p, i) => { const [u, v] = uv ? uv[i] : U2(p); return this._v(p[0], p[1], p[2], nx, ny, nz, u, v, k, t, A[i]); }); this.I.push(Q[0], Q[1], Q[2], Q[0], Q[2], Q[3]); return this;
  }
  tri(a, b, c, k, o = {}) { const n = this.I.length; this.cara(a, b, c, c, k, o); this.I.length = n + 3; return this; }
  /** Una caja: centro de la base (x, y, z), ancho, alto, fondo. sin: caras que no se ven ("a" arriba, "b" abajo, n s e o). */
  caja(x, y, z, w, h, d, k, { t = BL, sin = "b", ao = 1, giro = 0, pie = 1, gira = false } = {}) {
    if (giro) { this.en(x, y, z, giro); this.caja(0, 0, 0, w, h, d, k, { t, sin, ao, pie, gira }); return this.fin(); } const a = x - w / 2, b = x + w / 2, c = y, e = y + h, f = z - d / 2, g = z + d / 2, L = [ao * pie, ao * pie, ao, ao], o = { t, ao: L, gira };
    if (!sin.includes("s")) this.cara([a, c, g], [b, c, g], [b, e, g], [a, e, g], k, o); if (!sin.includes("n")) this.cara([b, c, f], [a, c, f], [a, e, f], [b, e, f], k, o); if (!sin.includes("e")) this.cara([b, c, g], [b, c, f], [b, e, f], [b, e, g], k, o); if (!sin.includes("o")) this.cara([a, c, f], [a, c, g], [a, e, g], [a, e, f], k, o);
    if (!sin.includes("a")) this.cara([a, e, g], [b, e, g], [b, e, f], [a, e, f], k, { t, ao, gira: gira || d > w * 1.5 }); if (!sin.includes("b")) this.cara([a, c, f], [b, c, f], [b, c, g], [a, c, g], k, { t, ao: ao * 0.6 }); return this;
  }
  /** Una viga de un punto a otro. */
  viga(a, b, w, h, k, o = {}) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz), m = new THREE.Matrix4(), X = _v.set(dx / l, dy / l, dz / l).clone(), Up = Math.abs(X.y) > 0.98 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3().crossVectors(X, Up).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); m.makeBasis(X, Y, Z).setPosition(a[0], a[1], a[2]); this.con(m); this.caja(l / 2, -h / 2, 0, l, h, w, k, { sin: "", ...o }); return this.fin(); }
  /** Un tubo o columna. */
  tubo(x, y, z, r0, r1, h, k, { t = BL, n = 10, tapa = true, ao = 1, pie = 0.7 } = {}) { const e = ESC[k] || 1, L = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), u = (a * Math.max(r0, r1)) / e; L.push([this._v(x + c * r0, y, z + s * r0, c, (r0 - r1) / h, s, u, 0, k, t, ao * pie), this._v(x + c * r1, y + h, z + s * r1, c, (r0 - r1) / h, s, u, -h / e, k, t, ao)]); } for (let i = 0; i < n; i++) this.I.push(L[i][0], L[i][1], L[i + 1][1], L[i][0], L[i + 1][1], L[i + 1][0]); if (tapa) { const c = this._v(x, y + h, z, 0, 1, 0, 0, 0, k, t, ao), Q = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; Q.push(this._v(x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1, 0, 1, 0, (Math.cos(a) * r1) / e, (Math.sin(a) * r1) / e, k, t, ao)); } for (let i = 0; i < n; i++) this.I.push(c, Q[i + 1], Q[i]); } return this; }
  /** Un paño de pared de A a B ([x, z]) visto desde su derecha, con huecos [{ u, w, y, h }] (u: centro desde A). */
  pano(A, B, y0, y1, huecos, k, { t = BL, ao = 1, pie = 0.72, techo = 1 } = {}) {
    const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz), en = (u, y) => [A[0] + (dx * u) / l, y, A[1] + (dz * u) / l], U3 = [...new Set([0, l, ...huecos.flatMap((h) => [lim(h.u - h.w / 2, 0, l), lim(h.u + h.w / 2, 0, l)])])].sort((a, b) => a - b), so = (y) => ao * (y < y0 + 0.01 ? pie : y > y1 - 0.01 ? techo : 1);
    const rec = (a, b, c, d) => { if (b - a < 0.01 || d - c < 0.01) return; const corta = c < y0 + 0.01 && d > y0 + 0.75 ? y0 + 0.6 : null, T = corta ? [[c, corta], [corta, d]] : [[c, d]]; for (const [p, q] of T) this.cara(en(a, p), en(b, p), en(b, q), en(a, q), k, { t, ao: [so(p), so(p), so(q), so(q)] }); };
    for (let i = 0; i < U3.length - 1; i++) { const a = U3[i], b = U3[i + 1], m = (a + b) / 2, H = huecos.filter((h) => m > h.u - h.w / 2 && m < h.u + h.w / 2).sort((p, q) => p.y - q.y); let y = y0; for (const h of H) { rec(a, b, y, h.y); y = Math.max(y, h.y + h.h); } rec(a, b, y, y1); } return this;
  }
  get vacia() { return !this.hecha && !this.I.length; }
  geo() { const g = new THREE.BufferGeometry(), n = this.P.length / 3; g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); const N8 = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) N8[i * 4 + e] = this.N[i * 3 + e] * 127; g.setAttribute("normal", new THREE.BufferAttribute(N8, 4, true)); g.setAttribute("uv", new THREE.Float32BufferAttribute(this.T, 2)); const c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) c[i * 4 + e] = lim(this.C[i * 3 + e]) * 255; g.setAttribute("tinte", new THREE.BufferAttribute(c, 4, true)); g.setAttribute("capa", new THREE.Float32BufferAttribute(this.K, 4)); g.setIndex(this.I); g.computeBoundingSphere(); g.computeBoundingBox(); return g; }
  /** (Fase 135) Ya hecha, suelta sus listas (muchas se quedaban guardadas toda la partida). */
  malla(mat, o) { if (this.hecha) console.warn("cosa: obra repetida"); const g = soloGPU(this.geo()); this.hecha = true; this.P = []; this.N = []; this.T = []; this.C = []; this.K = []; this.I = []; return malla(g, mat, o); }
}
/** Un letrero pintado con sus letras (se dibuja al vuelo; el texto sólo se escribe en un lienzo). */
export function letrero(txt, w, h, { fondo = "#5b3a24", tinta = "#f6e7c8", borde = "#c99a5b", chico = "", fuente = "700 {} Georgia, 'Times New Roman', serif", alto = 128 } = {}) {
  const cv = document.createElement("canvas"); cv.height = alto; cv.width = Math.round((alto * w) / h); const g = cv.getContext("2d"), W = cv.width; g.fillStyle = fondo; g.fillRect(0, 0, W, alto); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i & 1 ? "255,240,210" : "0,0,0"},${0.02 + 0.03 * Math.random()})`; g.fillRect(0, Math.random() * alto, W, 1 + Math.random() * 2); } if (borde) { g.strokeStyle = borde; g.lineWidth = alto * 0.045; g.strokeRect(alto * 0.055, alto * 0.055, W - alto * 0.11, alto * 0.89); }
  let s = alto * (chico ? 0.42 : 0.52); g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = tinta; do { g.font = fuente.replace("{}", s + "px"); s *= 0.94; } while (g.measureText(txt).width > W * 0.88 && s > 8); g.fillText(txt, W / 2, alto * (chico ? 0.4 : 0.54)); if (chico) { g.font = fuente.replace("{}", alto * 0.2 + "px"); g.fillText(chico, W / 2, alto * 0.74); }
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = malla(new THREE.PlaneGeometry(w, h), tela({ nombre: "letrero", mapa: tx, falb: "ao=.95; emi=alb*uNoche*.10;" }), { sombra: false }); return m;
}
