/**
 * (Fase 131) LO COMÚN DEL MUNDO: three.js, las cosas que comparten todos los materiales (sol, cielo, neblina, viento, copas,
 * faroles, antorcha) y la «tela»: el material con el que se pinta todo. La luz se calcula igual en todos lados, así el pasto,
 * los árboles, las casas, los coches y los monitos viven bajo el mismo cielo.
 */
import * as THREE from "../../../../vendor/three/three.module.min.js";
import { GLTFLoader, MeshoptDecoder } from "../../../../vendor/three/three.addons.min.js";
import { rutaAUrl } from "../../../assets/biblioteca.js";
export { THREE };
export const lim = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hacia = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const giroCorto = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

/* ═══════════ Lo que comparten todos ═══════════ */
/* ═══════════ El estilo ═══════════
 * El mundo se dibuja de dos maneras: «pixel» (pixel art, como la casita y el jardín) y «real» (la realista). Cada material trae las
 * dos en su programa (#ifdef PIXEL) y cada textura tiene su dibujo en px/: se cambia en vivo, sin volver a cargar el mundo. */
export const ESTILO = { v: "pixel" }, esPixel = () => ESTILO.v === "pixel";
const VISTAS = new Set(), TEX = new Set(), ponVista = (m) => { const d = m.defines || (m.defines = {}), px = esPixel(); if (!!d.PIXEL === px) return; if (px) d.PIXEL = 1; else delete d.PIXEL; if (m.userData.tapa) m.depthWrite = px; m.needsUpdate = true; };
/** Apunta un material para que cambie con el estilo. */
export function viste(m) { VISTAS.add(m); ponVista(m); return m; }
/** Cambia el estilo de todo lo que ya está armado: primero las texturas, luego los materiales. */
export async function ponEstilo(v, listo) { if (v !== "pixel" && v !== "real") return; const antes = ESTILO.v; ESTILO.v = v; try { await Promise.all([...[...TEX].map((t) => t.viste()), listo?.()]); } catch (e) { ESTILO.v = antes; await Promise.allSettled([...[...TEX].map((t) => t.viste()), listo?.()]); throw e; } finally { for (const m of VISTAS) ponVista(m); } }
export function olvidaEstilo() { VISTAS.clear(); TEX.clear(); }
// En pixel art se dibuja en un lienzo chiquito, ya con el color de la pantalla (sin curva de cine).
THREE.ShaderChunk.colorspace_fragment += "\n#ifdef PIXEL\n gl_FragColor.rgb=pow(clamp(gl_FragColor.rgb,0.,1.),vec3(.4545));\n#endif\n";

export const LUCES = 8;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const U = {
  uT: { value: 0 }, uViento: { value: new THREE.Vector4(1, 0.3, 0.3, 0) }, uSolD: { value: V3(0.4, 0.8, 0.3) }, uSolC: { value: V3(1, 1, 1) }, uAmbA: { value: V3(0.5, 0.6, 0.8) }, uAmbB: { value: V3(0.3, 0.3, 0.25) },
  uCieZ: { value: V3(0.2, 0.4, 0.8) }, uCieH: { value: V3(0.6, 0.75, 0.9) }, uCieS: { value: V3(1, 0.8, 0.5) }, uNie: { value: new THREE.Vector4(0.0012, 0, 0.02, 0) }, uBruma: { value: new THREE.Vector4(0.6, 0.65, 0.7, 0) },
  uCopa: { value: null }, uAlt: { value: null }, uAltL: { value: null }, uPiso1: { value: null }, uPiso2: { value: null }, uRuido: { value: null }, uDentro: { value: 0 }, uMojado: { value: 0 }, uYo: { value: V3() }, uSomR: { value: 45 },
  uLuz: { value: Array.from({ length: LUCES }, () => new THREE.Vector4(0, -999, 0, 1)) }, uLuzC: { value: Array.from({ length: LUCES }, () => V3()) }, uLuzN: { value: 0 }, uAnt: { value: new THREE.Vector4(0, -999, 0, 0) }, uAntC: { value: V3(1, 0.55, 0.22) }, uAntS: { value: 0 },
  uNoche: { value: 0 }, uGris: { value: 0 }, uExpo: { value: 0.3 }, uCuad: { value: 0.003 },
  /* (Fase 132) La cámara de siempre: xyz = hacia dónde está (la misma dirección para todo), w = 1 si es la que se usa; uHoyo = lo que se vuelve transparente para que no se tape tu monito. */
  uFijo: { value: new THREE.Vector4(0, 0.5, 0.87, 0) }, uHoyo: { value: new THREE.Vector4(0, 0, 0, 0) }, uPar: { value: new THREE.Vector4(0, -999, 0, 0) },
  /* (Fase 135) El cuarto en el que estás (centro y giro; medio ancho, medio fondo, piso y techo) y hasta dónde se ha descubierto; y si vas manejando (los coches ya no se abren). */
  uCasa: { value: new THREE.Vector4(0, 0, 1, 0) }, uCasaT: { value: new THREE.Vector4(1, 1, 0, 1) }, uCorte: { value: 0 }, uCasaL: { value: new THREE.Vector3(0.46, 0.37, 0.27) }, uEnAuto: { value: 0 },
};
const COMUN = /* glsl */`
uniform float uT, uDentro, uMojado, uSomR, uNoche, uGris, uAntS, uExpo, uCuad; uniform vec4 uViento, uNie, uBruma, uAnt; uniform vec3 uSolD, uSolC, uAmbA, uAmbB, uCieZ, uCieH, uCieS, uYo, uAntC;
uniform sampler2D uCopa, uRuido; uniform highp sampler2D uAltL; uniform vec4 uFijo, uHoyo, uPar, uCasa, uCasaT; uniform float uCorte, uEnAuto; uniform vec3 uCasaL;
vec3 haciaOjo(vec3 p){ return uFijo.w>.5?uFijo.xyz:normalize(cameraPosition-p); }
float lejosDe(vec3 p){ return uFijo.w>.5?9.:length(p-cameraPosition); }
vec3 ojoC(){ return uFijo.w>.5?uYo+vec3(0.,2.,-1.5):cameraPosition; }
/* Lo que se recorre hasta p, para la neblina (en la cámara de siempre se cuenta desde tu monito). */
vec3 rumboA(vec3 p){ return uFijo.w>.5?-uFijo.xyz*(6.+length((p-uYo).xz)*.5):p-cameraPosition; }
float azar21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
#ifdef PIXEL
/* Lo que trae foto de muchos tonos se queda en unos cuantos. */
vec3 escalona(vec3 c){ vec3 g=pow(max(c,0.),vec3(.4545)); float l=max(g.r,max(g.g,g.b)); return l<.01?c:pow(g*(floor(l*9.+.5)/9./l),vec3(2.2)); }
#endif
/* El punteado de los degradados (tramado de 4 × 4, como el cielo del jardín). */
float trama(vec2 p){ vec2 a=mod(floor(p),4.); vec2 b=mod(a,2.), c=floor(a*.5); return ((b.x*2.+b.y*3.-4.*b.x*b.y)*4.+(c.x*2.+c.y*3.-4.*c.x*c.y))/16.+.03; }
`;
const VIENTO = /* glsl */`
/* El viento viaja por el mundo: ráfagas grandes que pasan, y el temblorcito de cada hoja. */
float rafaga(vec2 p){ vec2 q=p*.021-uViento.xy*uT*.33; float a=sin(q.x*2.1+sin(q.y*1.7)*1.3), b=sin(q.y*2.7+sin(q.x*1.3+1.)*1.7+uT*.21); return .5+.32*a+.18*b; }
vec3 mecer(vec3 w, vec3 o, float cuanto, float fase, float alto){ float g=rafaga(o.xz)*uViento.z, t=uT*1.3+fase*6.28+dot(o.xz,vec2(.37,.21));
 vec3 d=vec3(uViento.x,0.,uViento.y)*(g*1.25+.28*g*sin(t*1.1))*cuanto*cuanto*alto; d+=vec3(sin(t*2.7+w.y*1.3),.5*sin(t*3.9+w.x*2.),cos(t*2.3+w.z*1.7))*cuanto*(.018+.07*g); d.y-=dot(d.xz,d.xz)*.08; return w+d; }
`;
const LUZ = /* glsl */`
uniform vec4 uLuz[${LUCES}]; uniform vec3 uLuzC[${LUCES}]; uniform int uLuzN;
vec3 cieloDe(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uCieH,uCieZ,1.-exp(-h*3.4)); float s=max(dot(d,uSolD),0.); return c+uCieS*(pow(s,5.)*.22+pow(s,40.)*.4)*(1.-h*.5); }
float gDen=0.;
/* (Fase 132) ¿Este cuadrito está enfrente de un monito (c: donde pisa) y lo tapa? 0: no · 1: de lleno. R: qué tan grande se abre. */
float enfrente(vec3 p, vec3 c, float R){ float dz=p.z-c.z, h=p.y-c.y; if(dz<.38||h<.5) return 0.; vec2 e=vec2(p.x-c.x,h-dz*uHoyo.z-1.05)/(uHoyo.xy*R); return 1.-dot(e,e); }
// (El cerro sólo se abre donde de veras tapa: si detrás no hay aire, se quedaría un hueco negro.)
bool tapaSuelo(vec3 p){ vec3 c=uYo; if(uPar.w>.5&&enfrente(p,uPar.xyz,1.15)>enfrente(p,uYo,1.9)) c=uPar.xyz; float y=p.y-(p.z-c.z)*uHoyo.z, h=texture2D(uAltL,(vec2(p.x,c.z)+961.)/1922.).r, h2=texture2D(uAltL,(vec2(p.x,mix(c.z,p.z,.35))+961.)/1922.).r; return y>h-.05&&y+(p.z-c.z)*.35*uHoyo.z>h2-.05; }
bool abierto(vec3 p, float R){ if(uHoyo.w<.5) return false; float d=max(enfrente(p,uYo,R),uPar.w>.5?enfrente(p,uPar.xyz,min(R,1.15)):0.); return d>0.&&d>trama(gl_FragCoord.xy)*.42*uHoyo.w; }
/* (Fase 135) ¿Tapa el cuarto en el que estás? Se sigue la línea de la vista hacia el fondo: si por ahí entra al cuarto, este cuadrito estorba. */
uniform float uPegado;
bool corta(vec3 p){ if(uCorte<.05||uFijo.w<.5) return false; vec2 d=p.xz-uCasa.xy; vec3 o=vec3(d.x*uCasa.z-d.y*uCasa.w,p.y,d.x*uCasa.w+d.y*uCasa.z), v=vec3(uCasa.w,-uHoyo.z,-uCasa.z); v+=vec3(equal(v,vec3(0.)))*1e-4;
 vec3 a=(vec3(-uCasaT.x,uCasaT.z,-uCasaT.y)-o)/v, b=(vec3(uCasaT.x,uCasaT.w,uCasaT.y)-o)/v, n=min(a,b), f=max(a,b); float e=max(n.x,max(n.y,n.z)), s=min(f.x,min(f.y,f.z)); if(e<.04||s<=e) return uPegado>0.&&s>e&&e>-uPegado&&n.y<max(n.x,n.z)&&p.y>uCasaT.z+.4&&length((p.xz-uYo.xz)*vec2(1.,.8))<uCorte-trama(gl_FragCoord.xy)*1.3;
 return length(vec2(p.x-uYo.x,(p.z-e-uYo.z)*.8))<uCorte-trama(gl_FragCoord.xy)*1.3; }
float densidad(vec3 p, vec3 v, float L){ float b=uNie.z, y0=(uFijo.w>.5?uYo.y+4.:cameraPosition.y)-uNie.y, k=b*v.y; float q=abs(k)>.001?(1.-exp(-k))/k:1.; float f=uNie.x*L*.35+uNie.x*L*.65*min(exp(-b*y0)*q,4.); return f+uNie.w*L; }
vec3 niebla(vec3 c, vec3 p){ vec3 v=rumboA(p); float L=length(v); vec3 d=v/max(L,.001); float f=1.-exp(-densidad(p,v,L)); vec3 a=mix(uCieH,uCieZ,smoothstep(.0,.5,d.y)*.4); float s=max(dot(d,uSolD),0.); a+=uCieS*pow(s,5.)*.2; a=mix(a,uBruma.rgb,uBruma.w); return mix(c,a*(1.-gDen*.985),f); }
#include <common>
#include <packing>
#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
float muestraS(vec2 uv, float z){ return step(z, unpackRGBAToDepth(texture2D(directionalShadowMap[0], uv))); }
vec2 sombraSol(){ vec3 q=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w; vec2 l=abs(q.xy-.5); float borde=smoothstep(.4,.49,max(l.x,l.y)); if(borde>=1.||q.z>1.) return vec2(1.,1.); vec2 S=directionalLightShadows[0].shadowMapSize; q.z+=directionalLightShadows[0].shadowBias;
 vec2 g=q.xy*S-.5, f=fract(g), b=(floor(g)+.5)/S, e=1./S;
#ifdef SOMBRA_FINA
 float s=0.; for(int i=-1;i<=2;i++) for(int j=-1;j<=2;j++){ vec2 w=vec2(i==-1?1.-f.x:i==2?f.x:1.,j==-1?1.-f.y:j==2?f.y:1.); s+=w.x*w.y*muestraS(b+vec2(float(i),float(j))*e,q.z); } s/=9.;
#else
 float s=mix(mix(muestraS(b,q.z),muestraS(b+vec2(e.x,0.),q.z),f.x),mix(muestraS(b+vec2(0.,e.y),q.z),muestraS(b+e,q.z),f.x),f.y);
#endif
 return vec2(s,borde); }
#endif
float gSom=1., gRu=0.;
/* La luz de todo: el sol (o la luna) con su sombra, la penumbra bajo las copas, el cielo, los faroles y la antorcha. */
vec3 iluminar(vec3 alb, vec3 N, float ao, float copa, float trans, float dentro){
 float nl=dot(N,uSolD), dif=max(nl,0.), s=1.-copa*.9;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 vec2 m=sombraSol(); s=mix(m.x,s,m.y);
#endif
 if(trans>0.) dif=mix(dif,max((nl+.45)/1.45,0.),.75)+trans*pow(max(dot((-haciaOjo(vP)),uSolD),0.),3.)*.8;
 gSom=s; vec3 luz=uSolC*dif*s*(1.-dentro);
 vec3 am=mix(uAmbB,uAmbA,N.y*.5+.5)*(1.-copa*.42)*(1.-dentro*.985);
 am+=uSolC*.07*(1.-dentro)*(1.-copa*.3)*max(0.,.6-N.y*.4);
 am+=vec3(.017,.019,.026)*dentro; luz+=am*ao;
 for(int i=0;i<${LUCES};i++){ if(i>=uLuzN) break; vec3 d=uLuz[i].xyz-vP; float r=uLuz[i].w, q=dot(d,d); if(q<r*r){ float l=sqrt(q), a=1.-l/r; luz+=uLuzC[i]*(a*a/(1.+q*.12))*max(dot(N,d/l)*.8+.2,0.)*mix(1.,ao,.5); } }
 if(uAnt.w>0.){ vec3 d=uAnt.xyz-vP; float q=dot(d,d), l=sqrt(q), r=uAnt.w; if(l<r){ float a=1.-l/r, z=1.;
#if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 0
  if(uAntS>.5){ vec4 c=vPointShadowCoord[0]; float e=.05+l*.012; vec3 T=normalize(cross(d,vec3(.3,1.,.2))), B=normalize(cross(d,T)); PointLightShadow P=pointLightShadows[0]; z=0.;
   z+=getPointShadow(pointShadowMap[0],P.shadowMapSize,1.,P.shadowBias,P.shadowRadius,c+vec4(T*e,0.),P.shadowCameraNear,P.shadowCameraFar);
   z+=getPointShadow(pointShadowMap[0],P.shadowMapSize,1.,P.shadowBias,P.shadowRadius,c-vec4(T*e*.5-B*e*.86,0.),P.shadowCameraNear,P.shadowCameraFar);
   z+=getPointShadow(pointShadowMap[0],P.shadowMapSize,1.,P.shadowBias,P.shadowRadius,c-vec4(T*e*.5+B*e*.86,0.),P.shadowCameraNear,P.shadowCameraFar); z/=3.; }
#endif
  luz+=uAntC*(a*a/(1.+q*.045))*max(dot(N,d/l)*.85+.15,0.)*z*mix(1.,ao,.6); luz+=uAntC*(.05+.035*uDentro)*a*a*ao; } }
 #ifdef PIXEL
 { // La luz por tonos, como en el jardín: lo alumbrado trae su color, la sombra baja de escalón y se va al violeta.
  vec3 q=luz*uExpo; if(uCorte>.3&&uFijo.w>.5){ /* (Fase 135) La luz pareja del cuarto en el que estás: nada se queda en lo oscuro */ vec2 d=vP.xz-uCasa.xy, e=abs(vec2(d.x*uCasa.z-d.y*uCasa.w,d.x*uCasa.w+d.y*uCasa.z))-uCasaT.xy; if(max(e.x,e.y)<.06&&vP.y<uCasaT.w+.4) q=q*.75+uCasaL*mix(.7,1.,ao)*(.82+.18*N.y)*min(1.,uCorte*.25); } float l=dot(q,vec3(.34,.48,.18))+1e-5, k=pow(l,.19+.085*uNoche*(1.-dentro))*smoothstep(.0,.034,l); k=min(floor(k*11.+.43+trama(gl_FragCoord.xy)*.14+gRu)/11.,1.1); vec3 t=mix(vec3(1.),q/l,.55); t/=max(dot(t,vec3(.34,.48,.18)),.2); vec3 o=alb*pow(k,2.2)*t; float mx=max(o.r,max(o.g,o.b)); if(mx>.5) o*=(.5+(mx-.5)*.42)/mx; return o; }
 #endif
 return alb*luz; }
vec3 acabar(vec3 c, vec3 p){
#ifdef PIXEL
 if(uCorte>.3&&uFijo.w>.5){ /* (Fase 135) Adentro de una casa, lo de afuera baja de luz y el cuarto manda */ vec2 d=p.xz-uCasa.xy, q=abs(vec2(d.x*uCasa.z-d.y*uCasa.w,d.x*uCasa.w+d.y*uCasa.z))-uCasaT.xy; float k=smoothstep(.02,.8,max(q.x,q.y)+trama(gl_FragCoord.xy)*.35)*smoothstep(.5,5.,uCorte); c*=mix(vec3(1.),vec3(.36,.33,.47),k); }
 { vec3 v=rumboA(p); float L=length(v); vec3 d=v/max(L,.001); float f=1.-exp(-densidad(p,v,L)); f=clamp(floor(f*10.+.33+trama(gl_FragCoord.xy)*.34)/10.,0.,1.); vec3 a=mix(uCieH,uCieZ,smoothstep(.0,.5,d.y)*.4); a+=uCieS*pow(max(dot(d,uSolD),0.),5.)*.2; a=mix(a,uBruma.rgb,uBruma.w); c=mix(c,a*(1.-gDen*.985),f); float g=dot(c,vec3(.3,.59,.11)); return mix(c,vec3(g)*vec3(.92,.97,1.12),uGris); }
#endif
 c=niebla(c,p); float g=dot(c,vec3(.3,.59,.11)); return mix(c,vec3(g)*vec3(.92,.97,1.12),max(uGris,uNoche*.42*(1.-gDen)*smoothstep(.22,.02,g))); }
`;
export const GLSL = { COMUN, VIENTO, LUZ };

/* ═══════════ La tela: el material de todo ═══════════ */
const luces0 = () => THREE.UniformsUtils.clone(THREE.UniformsLib.lights);
let FINA = false; export const ponFina = (v) => { FINA = v; };
/**
 * @param o vpre (declaraciones), vloc (cambia p y n, en lo propio), vmun (cambia w y N, en el mundo), fpre, falb (de `alb`, `a`, `N`, `ao`, `copa`, `trans`, `emi`),
 *          ffin (cambia `c` ya iluminado), col (trae color por vértice), mapa, alfa, doble, transparente, uniforms, defs
 */
export function tela(o) {
  const defs = { ...(o.defs || {}), ...(o.col ? { CON_COL: 1 } : {}), ...(o.mapa ? { CON_MAPA: 1 } : {}), ...(o.alfa ? { ALFA: o.alfa.toFixed(2) } : {}), ...(o.uv === false ? {} : { CON_UV: 1 }), ...(FINA ? { SOMBRA_FINA: 1 } : {}) };
  const un = { ...luces0(), ...U, ...(o.mapa ? { map: { value: o.mapa } } : {}), ...(o.uniforms || {}), uPegado: { value: o.pegado || 0 } };
  const vs = /* glsl */`${o.sinSombra ? "#undef USE_SHADOWMAP\n" : ""}
${COMUN}${VIENTO}
varying vec3 vN, vP; varying float vAlto;
#ifdef CON_UV
varying vec2 vUv;
#endif
#ifdef CON_COL
attribute vec3 color; varying vec3 vC;
#endif
#include <common>
#ifndef SOMBRA
#include <shadowmap_pars_vertex>
#endif
${o.vpre || ""}
void main(){ vec3 p=position, n=normal; vAlto=position.y;
#ifdef CON_UV
 vUv=uv;
#endif
#ifdef CON_COL
 vC=color;
#endif
 mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 ${o.vloc || ""}
 vec4 w=M*vec4(p,1.); vec3 N=normalize(mat3(M)*n), O=M[3].xyz;
 ${o.vmun || ""}
 vP=w.xyz; vN=N; gl_Position=projectionMatrix*viewMatrix*w;
#ifndef SOMBRA
 vec4 worldPosition=w; vec3 transformedNormal=(viewMatrix*vec4(N,0.)).xyz;
 #include <shadowmap_vertex>
#endif
}`;
  const cabeza = /* glsl */`
${COMUN}
varying vec3 vN, vP; varying float vAlto;
#ifdef CON_UV
varying vec2 vUv;
#endif
#ifdef CON_COL
varying vec3 vC;
#endif
#ifdef CON_MAPA
uniform sampler2D map;
#endif
`;
  const fs = `${o.sinSombra ? "#undef USE_SHADOWMAP\n" : ""}${cabeza}${LUZ}${o.fpre || ""}
void main(){ ${o.corte === 0 ? "" : "if(corta(vP)) discard;"} ${o.hoyo === 0 ? "" : `if(${o.coche ? "uEnAuto<.5&&" : ""}abierto(vP,${(o.hoyo || 1).toFixed(2)})${o.suelo ? "&&tapaSuelo(vP)" : ""}) discard;`} vec3 alb=vec3(1.), N=normalize(vN), emi=vec3(0.); float a=1., ao=1., trans=0., dentro=0., copa=texture2D(uCopa,vP.xz/1920.+.5).r;
${o.suelo ? `#ifdef PIXEL
 if(uFijo.w>.5){ vec2 g=floor(vP.xz*11.)/11.; copa=texture2D(uCopa,(vP.xz+(vec2(texture2D(uRuido,g*.13).r+texture2D(uRuido,g*.41).r*.6,texture2D(uRuido,g*.13+.37).r+texture2D(uRuido,g*.41+.61).r*.6)-.8)*7.)/1920.+.5).r; gRu=(texture2D(uRuido,g*.13).r*.55+texture2D(uRuido,g*.61).r*.45-.5)*1.1+(azar21(g)-.5)*.34; } // Orilla de hojas, no de regla; y el escalón de luz del relieve, también.
#endif` : ""}
#ifdef DOBLE
 if(!gl_FrontFacing) N=-N;
#endif
#ifdef CON_MAPA
 vec4 t=texture2D(map,vUv); alb=t.rgb; a=t.a;
#endif
 ${o.falb || ""}
#ifdef ALFA
 if(a<ALFA) discard;
#endif
 vec3 c=iluminar(alb,N,ao,copa,trans,dentro)+emi;
 gDen=dentro; ${o.ffin || ""}
#ifdef PIXEL
 gl_FragColor=vec4(acabar(c,vP),${o.transparente ? "a" : o.hoja || o.sinFilo ? ".5" : "1."});
#else
 gl_FragColor=vec4(acabar(c,vP),${o.transparente ? "a" : "1."});
#endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
  const m = new THREE.ShaderMaterial({ name: o.nombre || "tela", uniforms: un, defines: { ...defs, ...(o.doble && !o.hoja ? { DOBLE: 1 } : {}) }, vertexShader: vs, fragmentShader: fs, lights: true, side: o.doble ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.transparente, depthWrite: o.transparente ? !!o.escribe : true }); viste(m);
  if (o.sombra !== false) m.sombra = new THREE.ShaderMaterial({ name: (o.nombre || "tela") + "-s", uniforms: un, defines: { ...defs, SOMBRA: 1 }, vertexShader: vs, side: o.doble ? THREE.DoubleSide : THREE.FrontSide,
    fragmentShader: `${cabeza}${o.fpreS || ""}
#include <packing>
void main(){
#if defined(ALFA) && defined(CON_MAPA)
 if(texture2D(map,vUv).a<ALFA*.8) discard;
#endif
 ${o.fsom || ""}
 gl_FragColor=packDepthToRGBA(gl_FragCoord.z); }` }); if (m.sombra) viste(m.sombra);
  return m;
}
/** Una malla con su sombra (la sombra también se mece y respeta los huecos de las hojas). */
export function malla(geo, mat, { sombra = true, recibe = true, n = 0 } = {}) {
  const m = n ? new THREE.InstancedMesh(geo, mat, n) : new THREE.Mesh(geo, mat);
  m.castShadow = sombra; m.receiveShadow = recibe; if (mat.sombra) m.customDepthMaterial = mat.sombra; if (n) { m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); }
  return m;
}

/* ═══════════ Traer cosas ═══════════ */
export const DIR = "EditorDev/assets/mundo/";
export const url = (n) => rutaAUrl(DIR + n);
export async function bin(n) { const r = await fetch(url(n)); if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); }
export async function json(n) { const r = await fetch(url(n)); if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.json(); }
const bajo = { v: 1 }; export const ponEscala = (v) => { bajo.v = v; };
export async function imagen(n) { const r = await fetch(url(n)); if (!r.ok) throw new Error(`${n}: ${r.status}`); const b = await r.blob(); try { return await createImageBitmap(b, { premultiplyAlpha: "none", colorSpaceConversion: "none" }); } catch (e) { const i = new Image(); i.src = URL.createObjectURL(b); await i.decode(); return i; } }
/** Las que tienen su dibujo en pixel art (px/…); las demás son las mismas en los dos estilos. */
const PX = new Set(["suelo.webp", "muro.webp", "matas.webp", "rocas.webp", "bosque.webp", "pueblo.webp", "interior.webp", "costa.webp", "coches.webp"]), enPx = (n) => esPixel() && PX.has(n);
/** Una textura (en los teléfonos sencillos, a la mitad). */
export async function textura(n, { srgb = true, repite = false, mips = true, aniso = 4, mitad = true } = {}) {
  const t = new THREE.Texture(); let hay = null; t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = repite ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = aniso; t.premultiplyAlpha = false;
  const viste = async () => { const px = enPx(n); if (hay === px) return; hay = px; let i; try { i = await imagen((px ? "px/" : "") + n); } catch (e) { hay = null; throw e; } if (!px && bajo.v < 1 && mitad && i.width > 512) { try { const j = await createImageBitmap(i, { resizeWidth: i.width >> 1, resizeHeight: i.height >> 1, resizeQuality: "high", premultiplyAlpha: "none" }); i.close?.(); i = j; } catch (e) { /* se queda entera */ } } if (hay !== px) return i.close?.(); t.dispose(); t.image = i; t.magFilter = px ? THREE.NearestFilter : THREE.LinearFilter; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; i.close?.(); }; };
  await viste(); if (PX.has(n)) { TEX.add({ viste }); await viste(); } return t;
}
/** Una tira de texturas cuadradas (una bajo la otra) como arreglo. Los relieves (…N) sólo los usa el estilo realista. */
export async function tira(n, { srgb = true, lado = 0, aniso = 4 } = {}) {
  const t = new THREE.DataArrayTexture(new Uint8Array(4), 1, 1, 1); let hay = null; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso;
  const viste = async () => {
    const px = esPixel(); if (hay === px) return; hay = px; if (px && !PX.has(n)) { t.dispose(); t.image = { data: new Uint8Array([128, 128, 255, 255]), width: 1, height: 1, depth: 1 }; t.needsUpdate = true; return; }
    let i; try { i = await imagen((px ? "px/" : "") + n); } catch (e) { hay = null; throw e; } const w0 = i.width, k = Math.round(i.height / w0), w = px ? w0 : Math.round((lado || w0) * (bajo.v < 1 ? 0.5 : 1)), cv = document.createElement("canvas"); cv.width = cv.height = w; const g = cv.getContext("2d", { willReadFrequently: true }), D = new Uint8Array(w * w * 4 * k); g.imageSmoothingQuality = "high"; g.imageSmoothingEnabled = !px; g.globalCompositeOperation = "copy";
    for (let e = 0; e < k; e++) { g.drawImage(i, 0, e * w0, w0, w0, 0, 0, w, w); D.set(g.getImageData(0, 0, w, w).data, e * w * w * 4); if (e % 5 === 4) await respira(); } i.close?.(); if (hay !== px) return;
    t.dispose(); t.image = { data: D, width: w, height: w, depth: k }; t.magFilter = px ? THREE.NearestFilter : THREE.LinearFilter; t.needsUpdate = true;
  };
  await viste(); TEX.add({ viste }); await viste(); return t;
}
export const respira = () => new Promise((r) => setTimeout(r, 0));
/** (Fase 135) Lo que cada archivo tiene guardado y hay que soltar cuando se cierra el mundo. */
export const AL_SOLTAR = new Set();
let carg = null;
/** Un glb: { nombreDeMalla: geometría } con sus medidas reales (sin nodos), más lo que trae anotado y sus animaciones. */
export async function modelo(n, { crudo = false } = {}) {
  if (!carg) { carg = new GLTFLoader(); carg.setMeshoptDecoder(MeshoptDecoder); }
  const g = await carg.parseAsync(await bin(n), ""); g.scene.updateMatrixWorld(true); if (crudo) return g;
  const M = {}; g.scene.traverse((o) => { if (!o.isMesh) return; const k = o.userData.n || o.name; M[k] = plana(o.geometry, o.matrixWorld); }); M._info = g.scene.userData?.info || g.userData?.info || g.asset?.extras?.info || {}; M._ex = g.scene.userData || {};
  return M;
}
/** Una geometría comprimida, ya en metros: posición en decimales, normal y color en bytes. */
function plana(g, mw) {
  const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.uv, C = g.attributes.color, n = P.count, r = new THREE.BufferGeometry(), v = V3(), nm = new THREE.Matrix3().getNormalMatrix(mw);
  const p = new Float32Array(n * 3), q = new Int8Array(n * 4); for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(mw); p[i * 3] = v.x; p[i * 3 + 1] = v.y; p[i * 3 + 2] = v.z; if (N) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); q[i * 4] = v.x * 127; q[i * 4 + 1] = v.y * 127; q[i * 4 + 2] = v.z * 127; } }
  r.setAttribute("position", new THREE.BufferAttribute(p, 3)); r.setAttribute("normal", new THREE.BufferAttribute(q, 4, true));
  if (T) { const u = new Uint16Array(n * 2); for (let i = 0; i < n; i++) { u[i * 2] = lim(T.getX(i)) * 65535; u[i * 2 + 1] = lim(T.getY(i)) * 65535; } r.setAttribute("uv", new THREE.BufferAttribute(u, 2, true)); }
  const c = new Uint8Array(n * 4).fill(255); if (C) for (let i = 0; i < n; i++) { c[i * 4] = C.getX(i) * 255; c[i * 4 + 1] = C.getY(i) * 255; c[i * 4 + 2] = C.getZ(i) * 255; } r.setAttribute("color", new THREE.BufferAttribute(c, 4, true));
  r.setIndex(g.index); r.computeBoundingSphere(); r.computeBoundingBox(); return r;
}

/* ═══════════ El reparto: muchas cosas iguales, cada una con el detalle que le toca ═══════════ */
const CASILLA = 48, _f = new THREE.Frustum(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V3(), _s = V3(), _esf = new THREE.Sphere();
/** Cosas repetidas por el mapa. `tipos`: { nombre: { geos: [cerca, media…], lejos: [hasta dónde se usa cada una], radio, alto, sombra } } */
export class Reparto {
  constructor(escena, mat, tipos, { sombraHasta = 34, ama = 26, recibe = true } = {}) {
    Object.assign(this, { escena, mat, tipos, sombraHasta, ama, K: new Map(), n: 0, ult: V3(1e9), dir: V3() }); this.mallas = {}; this.recibe = recibe; this.visible = true; this.total = 0;
  }
  /** Pone una cosa: x, y, z, giro, escala (y, si acaso, su matriz completa). */
  pon(k, x, y, z, giro = 0, esc = 1, M = null) {
    if (!this.tipos[k]) return null; const T = this.tipos[k], c = Math.floor(x / CASILLA) + "," + Math.floor(z / CASILLA), m = M || new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, giro, 0)), _s.setScalar(esc));
    const o = { k, x, y, z, esc, r: (T.radio || 1) * esc, h: (T.alto || 1) * esc, m: m.elements.slice ? Float32Array.from(m.elements) : m, on: true }; if (!this.K.has(c)) this.K.set(c, []); this.K.get(c).push(o); this.total++; T.n = (T.n || 0) + 1; this.ult.set(1e9, 0, 0); return o;
  }
  listo() { for (const k in this.tipos) { const T = this.tipos[k]; if (!T.n || this.mallas[k]) continue; this.mallas[k] = T.geos.map((g, i) => { const me = malla(g, T.mat || this.mat, { n: Math.min(T.n, T.max?.[i] || 4000), sombra: T.sombra !== false && i < 2, recibe: this.recibe && i < 2 }); me.name = k + "@" + i; me.visible = false; this.escena.add(me); return me; }); } return this; }
  /** Reparte según dónde está la cámara (sólo si se movió algo). `calidad` acerca o aleja los cambios de detalle. */
  ver(cam, calidad = 1, forzar = false) {
    cam.getWorldDirection(_p); if (!forzar && this.ult.distanceToSquared(cam.position) < 1.4 && _p.dot(this.dir) > 0.9985) return; this.ult.copy(cam.position); this.dir.copy(_p);
    const fov = cam.fov; cam.fov = Math.min(fov + 14, 120); cam.updateProjectionMatrix(); _f.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); cam.fov = fov; cam.updateProjectionMatrix();
    const { x: cx, y: cy, z: cz } = cam.foco || cam.position; /* (Fase 135) en la cámara de siempre la distancia se mide desde lo que mira: de cerca, todo con su detalle completo */ let far = 0; for (const k in this.mallas) { const L = this.tipos[k].lejos; far = Math.max(far, L[L.length - 1]); for (const m of this.mallas[k]) m.count = 0; } far *= Math.max(1, calidad);
    const R = Math.ceil(far / CASILLA), a = Math.floor(cx / CASILLA), b = Math.floor(cz / CASILLA); if (this.visible) for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const L = this.K.get(a + i + "," + (b + j)); if (!L) continue; for (const o of L) { if (!o.on) continue; const dx = o.x - cx, dz = o.z - cz, dy = o.y - cy, d = Math.sqrt(dx * dx + dz * dz + dy * dy * 0.5) - o.r * 0.4, T = this.tipos[o.k], Z = T.lejos; let e = 0; while (e < Z.length && d > Z[e] * calidad) e++; if (e >= Z.length) continue;
        if (d > this.ama) { _esf.center.set(o.x, o.y + o.h * 0.5, o.z); _esf.radius = Math.max(o.r, o.h * 0.5); if (!_f.intersectsSphere(_esf)) continue; } const me = this.mallas[o.k][e]; if (!me || me.count >= me.instanceMatrix.count) continue; me.instanceMatrix.array.set(o.m, me.count++ * 16); } }
    let n = 0; for (const k in this.mallas) for (const m of this.mallas[k]) { m.visible = m.count > 0; if (m.visible) { n += m.count; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true; } } this.n = n;
  }
  soltar() { for (const k in this.mallas) for (const m of this.mallas[k]) { this.escena.remove(m); m.dispose(); } this.mallas = {}; }
}
