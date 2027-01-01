/**
 * (Fase 131) EL AGUA DEL MUNDO: el mar con sus olas que crecen, rompen y se barren en la arena con su espuma; el lago como espejo;
 * el río que corre; y la cascada. Refleja el cielo de esa hora y, en el lago, lo oscuro de los árboles de la orilla.
 */
import { THREE, U, GLSL, lim, mix, suave, viste } from "./base.js";
import { orilla, risco, LAGO, LAGOS, CASCADA, CUEVA, curva } from "./trazo.js";

/** Dos texturas hechas al cargar: el rizado del agua (normales) y la red de la espuma. */
function rizos() {
  const n = 256, H = new Float32Array(n * n), O = Array.from({ length: 46 }, (_, i) => { const k = 2 + ((i * 7) % 13), a = i * 2.399; return [Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), i * 1.7, 1 / (1 + k * 0.55)]; });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let s = 0; for (const [a, b, f, w] of O) s += w * Math.sin(((a * i + b * j) / n) * 6.2832 + f); H[j * n + i] = s; }
  const D = new Uint8Array(n * n * 4), P = Array.from({ length: 70 }, (_, i) => [((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1 * n, ((Math.sin(i * 47.3 + 1) * 24634.6) % 1 + 1) % 1 * n]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const g = (a, b) => H[((b + n) % n) * n + ((a + n) % n)], k = (j * n + i) * 4; D[k] = 127 + lim((g(i - 1, j) - g(i + 1, j)) * 1.6, -1, 1) * 127; D[k + 1] = 127 + lim((g(i, j - 1) - g(i, j + 1)) * 1.6, -1, 1) * 127; let a = 1e9, b = 1e9; for (const [x, y] of P) { let dx = Math.abs(x - i), dy = Math.abs(y - j); dx = Math.min(dx, n - dx); dy = Math.min(dy, n - dy); const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; } const e = Math.sqrt(b) - Math.sqrt(a); D[k + 2] = 255 * lim(1 - e / 9) ** 1.4; D[k + 3] = lim((H[j * n + i] + 3.4) / 6.8) * 255; }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const LEJOS = /* glsl */`
uniform sampler2D uRiz; varying vec3 vP; varying vec2 vUv; varying float vA, vE;
vec3 refleja(vec3 R, vec3 p){ R.y=abs(R.y)+.01; R=normalize(R); vec3 c=cieloDe(R); float k=texture2D(uCopa,(p.xz+R.xz/(R.y+.12)*7.)/1920.+.5).r; vec3 mo=uAmbA*vec3(.05,.08,.045)+uSolC*vec3(.012,.02,.008); return mix(c,mo,k*.85*(1.-smoothstep(.25,.75,R.y))); }
float gN(float x){ return x*x; }

#ifdef PIXEL
/* El agua del jardín: bandas de color según lo hondo, rayitas claras que se mueven y espuma a cuadritos. */
float rayita(vec2 p, vec2 ce, float gr, float t, float cu){ vec2 c=floor(p/ce), f=p-c*ce; float h=azar21(c*.317+.11), h2=azar21(c*.731+3.7), on=step(.1,sin(t*(.55+h*.8)+h*40.))*step(1.-cu,h2), x0=h*.5*ce.x, l=ce.x*(.18+.34*h2); return on*step(x0,f.x)*step(f.x,x0+l)*step(abs(f.y-ce.y*(.25+.5*h)),gr*.55); }
vec3 banda(float n){ return n<1.?vec3(.480,.790,.955):n<2.?vec3(.205,.565,.855):n<3.?vec3(.112,.452,.752):n<4.?vec3(.068,.328,.668):vec3(.040,.225,.545); }
const vec3 CLARA=vec3(.485,.79,.955), ESPUMA=vec3(.86,.955,1.);
float cuadrito(vec3 v, float b){ float pie=max(length(dFdx(v.xz)),length(dFdy(v.xz))); return b*exp2(clamp(floor(log2(max(pie*.6,.001)/b)+.5),0.,6.)); }
#endif
`;
// (En pixel art el agua sí tapa: así el contorno de lo que hay en el fondo no se asoma por encima.)
const base = (U2, fs, vs, o = {}) => viste(new THREE.ShaderMaterial({ userData: { tapa: true }, transparent: true, depthWrite: false, uniforms: { ...U, ...U2 }, vertexShader: GLSL.COMUN + GLSL.VIENTO + vs, fragmentShader: `#undef USE_SHADOWMAP\n${GLSL.COMUN}\nvarying vec3 vN; varying vec3 vP;\n${GLSL.VIENTO}${GLSL.LUZ}${LEJOS.replace("varying vec3 vP;", "")}${fs}`, ...o }));

export class Agua3D {
  constructor(escena, terreno, nivel) {
    this.t = terreno; const riz = (this.riz = rizos()), n = 961, L = new Uint16Array(n * 4); for (let i = 0; i < n; i++) { const x = i * 2 - 960; L[i * 4] = THREE.DataUtils.toHalfFloat(orilla(x)); L[i * 4 + 1] = THREE.DataUtils.toHalfFloat(risco(x)); L[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1); }
    const ori = new THREE.DataTexture(L, n, 1, THREE.RGBAFormat, THREE.HalfFloatType); ori.minFilter = ori.magFilter = THREE.LinearFilter; ori.needsUpdate = true; const un = { uRiz: { value: riz }, uOri: { value: ori } }; this.un = un;
    /* ── El mar ── */
    const OLAS = /* glsl */`uniform sampler2D uOri; uniform sampler2D uRiz;
/* La ola que entra a la playa: crece, se para, rompe y se barre. Devuelve (alto, espuma, pendiente). */
vec3 olaEn(vec2 p){ vec2 o=texture2D(uOri,vec2((p.x+960.)/1922.,.5)).rg; float dz=p.y-o.r; float la=sin(p.x*.031+uT*.05)*5.+sin(p.x*.083+1.7)*1.8; float f=(dz+la)*.17+uT*.92, s=fract(f/6.2832); float en=smoothstep(95.,20.,dz)*smoothstep(-7.,7.,dz), pl=1.-o.g*.6; float r=smoothstep(30.,6.,dz);
 float c=pow(.5+.5*cos(f-.45*r*sin(f)),mix(1.6,4.2,smoothstep(70.,14.,dz))); float A=(.34+.36*uViento.z)*en*pl; float barre=(1.-smoothstep(-2.,12.,dz))*(.16+.2*(.5+.5*sin(uT*.92-.9+la*.17)))*pl;
 float es=r*smoothstep(-9.,3.,dz)*(smoothstep(.5,.96,c)+.75*smoothstep(.55,.0,s)*smoothstep(0.,.06,s)*smoothstep(26.,8.,dz)); return vec3(c*A+barre,es,A); }
vec3 mar(vec2 p, float amp){ float w=.45+uViento.z*1.1; vec3 r=vec3(0.); vec2 D[4]; D[0]=vec2(.28,-.96); D[1]=vec2(-.42,-.9); D[2]=vec2(.75,-.66); D[3]=vec2(-.8,-.2); float K[4]; K[0]=.11; K[1]=.19; K[2]=.33; K[3]=.52; float a=.2*w*amp; for(int i=0;i<4;i++){ float k=K[i], f=dot(D[i],p)*k-uT*sqrt(9.8*k)*.62; r.x+=a*sin(f); r.yz+=a*k*cos(f)*D[i]; a*=.62; } return r; }`;
    const R = nivel > 0 ? 84 : 60, A = nivel > 0 ? 128 : 96, P = [], I = []; for (let i = 0; i <= R; i++) for (let j = 0; j < A; j++) { const t = i / R, r = 0.6 + t * 26 + t ** 5 * 1500, a = ((j + (i & 1) * 0.5) / A) * Math.PI * 2; P.push(Math.cos(a) * r, 0, Math.sin(a) * r); } for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + ((j + 1) % A), c = a + A, d = b + A; if (i & 1) I.push(a, b, d, a, d, c); else I.push(a, b, c, b, d, c); } P.push(0, 0, 0); for (let j = 0; j < A; j++) I.push((j + 1) % A, j, (R + 1) * A);   // (Fase 132: el centro también; antes quedaba un hoyito justo debajo de la cámara)
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
    this.mar = new THREE.Mesh(g, base({ ...un }, /* glsl */`${OLAS.replace("uniform sampler2D uRiz;", "")}
void main(){ float L=lejosDe(vP); vec3 V=haciaOjo(vP); float hs=texture2D(uAltL,(vP.xz+961.)/1922.).r; vec2 fu=abs(vP.xz)-958.; if(max(fu.x,fu.y)>0.) hs=-12.; float hondo=vP.y-hs; if(hondo<-.05) discard;
#ifdef PIXEL
 { float ts=cuadrito(vP,.078); vec2 q=(floor(vP.xz/ts)+.5)*ts; float h2=texture2D(uAltL,(q+961.)/1922.).r; if(max(fu.x,fu.y)>0.) h2=-12.; float hq=vP.y-h2; if(hq<0.) discard; vec3 o=olaEn(q), m=mar(q,smoothstep(.3,5.,-h2)); float ho=max(o.x*.35+m.x*.3-h2,0.), ru=texture2D(uRuido,q*.021+uT*.0016).r-.5, cr=texture2D(uRuido,q*.11-uT*.004).g-.5;
  float n=ho<.5?0.:ho<1.5?1.:ho<3.6?2.:ho<8.5?3.:4.; n+=step(.16,ru+cr*.5)-step(.14,-ru-cr*.4); float pen=o.x-olaEn(q+vec2(0.,.55)).x; if(o.z>.12&&pen>.05) n-=1.; if(o.z>.12&&pen<-.07) n+=1.; vec3 al=banda(clamp(n,0.,4.));
  if(ho<.30) al=vec3(.60,.86,.95); float gr=ts, ra=rayita(q+vec2(uT*.16,sin(uT*.35)*.3),vec2(3.1,.82),gr,uT,.34)+rayita(q*.5+vec2(-uT*.1,9.),vec2(4.7,1.3),gr*.5,uT*.8,.30); if(ra>.5&&L<170.) al=mix(al,CLARA,.72);
  float red=texture2D(uRiz,q*.15+vec2(uT*.012,-uT*.03)).b*.6+texture2D(uRiz,q.yx*.33-uT*.02).b*.5, bo=step(hq,.014+.01*sin(uT*.9+q.x*.25)+max(red-.5,0.)*.16), es=clamp(o.y*1.15+smoothstep(.17,.3,m.x)*(.2+uViento.z)*.6*smoothstep(3.,9.,ho),0.,1.5); float f=red+es*.9; if(bo>.5||f>1.18) al=ESPUMA; else if(f>.98) al=CLARA;
  vec3 V2=haciaOjo(vP), R=reflect(-V2,normalize(vec3(cr*.5,1.,ru*.6))); float sp=dot(R,uSolD); vec3 c=iluminar(al,vec3(0.,1.,0.),1.,0.,0.,0.); float fa=smoothstep(40.,420.,L); c=mix(c,mix(uCieH,uCieZ,.35),floor(fa*5.+.3+trama(gl_FragCoord.xy)*.4)/5.*.5); if(sp>.965&&rayita(q,vec2(1.3,.46),gr,uT*2.5,.6)>.5) c=min(uSolC*.35+.25,vec3(1.));
  gl_FragColor=vec4(acabar(c,vP),bo>.5?.92:ho<.12?.34:ho<.34?.52:ho<1.5?.78:.95); }
 #include <colorspace_fragment>
 return;
#endif
 vec3 m=mar(vP.xz,smoothstep(.3,5.,hondo)); float e=.6; vec3 o0=olaEn(vP.xz), o1=olaEn(vP.xz+vec2(0.,e)); float q=1.-smoothstep(60.,420.,L);
 vec2 n1=texture2D(uRiz,vP.xz*.071+uT*vec2(.011,-.017)).rg*2.-1., n2=texture2D(uRiz,vP.zx*.19+uT*vec2(-.019,.013)).rg*2.-1., n3=texture2D(uRiz,vP.xz*.013+uT*vec2(.003,-.004)).rg*2.-1.; vec2 pn=(m.yz+vec2(0.,(o1.x-o0.x)/e))*q+(n1*.13*q+n2.yx*.09*q+n3*.10)*(.55+uViento.z*.9);
 vec3 N=normalize(vec3(-pn.x,1.,-pn.y)); float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.); fr=mix(fr,.6*fr,.25);
 vec3 R=reflect(-V,N); vec3 cie=refleja(R,vP); float dn=clamp(uSolD.y*1.3,.05,1.); vec3 lz=uAmbA*.55+uSolC*.24*dn; vec3 hon=vec3(.008,.075,.115)*lz*2.3, baj=vec3(.05,.36,.36)*lz*1.45; float k=1.-exp(-max(hondo,0.)*.34); vec3 cu=mix(baj,hon,k); cu+=vec3(.03,.22,.19)*lz*o0.x*2.2*(1.-k*.5)*max(0.,.4+.6*dot(V.xz,-uSolD.xz));
 vec3 c=mix(cu,cie,fr); float sp=pow(max(dot(R,uSolD),0.),260.)*9.+pow(max(dot(R,uSolD),0.),34.)*.28; c+=uSolC*sp*(.4+.6*fr);
 float red=texture2D(uRiz,vP.xz*.16+vec2(uT*.012,-uT*.03)).b*.62+texture2D(uRiz,vP.zx*.37-uT*.021).b*.5; float bo=(1.-smoothstep(.0,.34,hondo))*step(-.1,hondo); float cr=smoothstep(.17,.3,m.x)*(.25+uViento.z)*.6*smoothstep(3.,9.,hondo)*q; float es=clamp(o0.y*1.15+bo*.95+cr,0.,1.5); float f=smoothstep(1.02-es*.92,1.38-es*.72,red+es*.32); vec3 esC=(uAmbA*.72+uSolC*.3*dn)*1.05; c=mix(c,esC,clamp(f,0.,1.)*.93);
 float al=mix(1.-exp(-max(hondo,0.)*1.5),1.,fr*.8); al=max(al,f*.95)*smoothstep(-.05,.05,hondo); gl_FragColor=vec4(acabar(c,vP),al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`, `${OLAS}varying vec3 vP,vN; varying vec2 vUv; varying float vA,vE; void main(){ vec3 p=position; vec2 c=floor((uFijo.w>.5?uYo.xz:cameraPosition.xz)*.5)*2.; vec3 w=vec3(p.x+c.x,0.,p.z+c.y); float l=length(p.xz); float hs=texture2D(uAltL,(w.xz+961.)/1922.).r; if(max(abs(w.x),abs(w.z))>958.) hs=-12.; float q=1.-smoothstep(120.,320.,l); w.y=(mar(w.xz,smoothstep(.3,5.,-hs)).x+olaEn(w.xz).x)*q; vP=w; vN=vec3(0.,1.,0.); vUv=vec2(0.); vA=0.; vE=0.; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`));
    this.mar.frustumCulled = false; this.mar.renderOrder = 10; escena.add(this.mar);
    /* ── El lago y el río: el mismo espejo, con o sin corriente ── */
    const quieta = base({ ...un }, /* glsl */`
void main(){ float L=lejosDe(vP); vec3 V=haciaOjo(vP); float hs=texture2D(uAltL,(vP.xz+961.)/1922.).r, hondo=vP.y-hs; float rap=vA; vec2 u=vUv;
#ifdef PIXEL
 { float ts=cuadrito(vP,.0625), t=uT; if(hondo<-.02) discard; vec2 q=(floor(vP.xz/ts)+.5)*ts, r=(floor(u/ts)+.5)*ts; float ho=max(vP.y-texture2D(uAltL,(q+961.)/1922.).r,0.), ru=texture2D(uRuido,q*.047+t*.002).r-.5, n=ho<.28?0.:ho<.7?1.:ho<1.5?2.:ho<3.2?3.:4.; n+=step(.17,ru)-step(.17,-ru); vec3 al=banda(clamp(n,0.,4.)); float co=texture2D(uCopa,q/1920.+.5).r;
  if(rap>.01){ vec2 p=vec2(r.y-t*(.7+rap*2.2),r.x); p.x=floor(p.x/ts)*ts; float a=rayita(p,vec2(1.9,.44),ts,t*.6,.42+.3*rap), b=rayita(p*.7+3.,vec2(2.6,.5),ts*.7,t*.5,.3); if(a>.5) al=mix(al,ESPUMA,.75); else if(b>.5) al=mix(al,CLARA,.6); float red=texture2D(uRiz,r*vec2(.24,.13)-vec2(0.,t*.16*rap)).b*.6+texture2D(uRiz,r*vec2(.5,.27)-vec2(.2,t*.23*rap)).b*.5; if(red+vE*.9>1.12) al=ESPUMA; else if(red+vE*.9>.95) al=CLARA; }
  else { float a=rayita(q+vec2(t*.07,0.),vec2(2.7,.7),ts,t*.7,.30); if(a>.5) al=mix(al,CLARA,.7); }
  if(ho<.10) al=ESPUMA; vec3 c=iluminar(al,vec3(0.,1.,0.),1.,co*.8,0.,0.); vec3 R=reflect(-V,normalize(vec3(ru*.3,1.,ru*.2))); float k=texture2D(uCopa,(q+R.xz/(abs(R.y)+.12)*7.)/1920.+.5).r, fr=pow(1.-max(V.y,0.),3.); c=mix(c,mix(mix(uCieH,uCieZ,.45),c*vec3(.55,.72,.66),step(.34+.1*ru,k)),floor(fr*5.+.3+trama(gl_FragCoord.xy)*.3)/5.*.5); if(dot(R,uSolD)>.97&&rayita(q,vec2(1.1,.42),ts,t*2.2,.6)>.5) c=min(uSolC*.35+.25,vec3(1.));
  gl_FragColor=vec4(acabar(c,vP),ho<.10?.85:ho<.28?.60:ho<.7?.80:.94); }
 #include <colorspace_fragment>
 return;
#endif
 vec2 n1,n2; float t=uT; if(rap>.01){ n1=texture2D(uRiz,u*vec2(.16,.09)-vec2(0.,t*.10*rap)).rg*2.-1.; n2=texture2D(uRiz,u*vec2(.31,.2)+vec2(.3,-t*.17*rap)).rg*2.-1.; } else { n1=texture2D(uRiz,vP.xz*.05+t*vec2(.006,.004)).rg*2.-1.; n2=texture2D(uRiz,vP.zx*.13-t*vec2(.009,.005)).rg*2.-1.; }
 float r=rap>.01?.10+rap*.16:(.018+.09*uViento.z*rafaga(vP.xz)); vec3 N=normalize(vec3(-(n1.x+n2.y)*r,1.,-(n1.y+n2.x)*r)); float fr=.025+.975*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); float som=1.-texture2D(uCopa,vP.xz/1920.+.5).r*.72; vec3 cie=refleja(R,vP)*(rap>.01?som:1.); float dn=clamp(uSolD.y*1.3,.05,1.)*som; vec3 lz=(uAmbA*.55*som+uSolC*.22*dn);
 vec3 cu=mix(vec3(.11,.17,.10),vec3(.012,.05,.05),1.-exp(-max(hondo,0.)*.75))*lz*2.1; vec3 c=mix(cu,cie,fr)+uSolC*pow(max(dot(R,uSolD),0.),240.)*6.*som;
 float red=texture2D(uRiz,rap>.01?u*vec2(.24,.13)-vec2(0.,t*.16*rap):vP.xz*.22).b*.65+texture2D(uRiz,rap>.01?u*vec2(.5,.27)-vec2(.2,t*.23*rap):vP.zx*.4).b*.5; float es=clamp(vE+(1.-smoothstep(.02,.22,hondo))*(.35+rap*.6),0.,1.3); float f=smoothstep(1.02-es*.9,1.4-es*.7,red+es*.3)*(rap>.01?1.:.35); c=mix(c,(uAmbA*.7*som+uSolC*.28*dn),f*.85);
 float al=max(mix(1.-exp(-max(hondo,0.)*1.7),1.,fr*.85),f*.8)*smoothstep(-.02,.06,hondo+.02); gl_FragColor=vec4(acabar(c,vP),al);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`, `attribute vec2 dato; varying vec3 vP,vN; varying vec2 vUv; varying float vA,vE; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=vec3(0.,1.,0.); vUv=uv; vA=dato.x; vE=dato.y; gl_Position=projectionMatrix*viewMatrix*w; }`, { side: THREE.DoubleSide });
    this.quieta = quieta; this.lagos = LAGOS.map((LAGO) => { const lago = new THREE.BufferGeometry(), LP = [LAGO.x, LAGO.y, LAGO.z], LU = [0, 0], LD = [0, 0], LI = []; for (let r = 1; r <= 3; r++) for (let a = 0; a < 48; a++) { const t = (a / 48) * Math.PI * 2, k = (r / 3) * 1.24; LP.push(LAGO.x + Math.cos(t) * LAGO.rx * k, LAGO.y, LAGO.z + Math.sin(t) * LAGO.rz * k); LU.push(0, 0); LD.push(0, 0); const v = 1 + (r - 1) * 48 + a, w = 1 + (r - 1) * 48 + ((a + 1) % 48); if (r === 1) LI.push(0, w, v); else LI.push(v - 48, w, v, v - 48, w - 48, w); }
    lago.setAttribute("position", new THREE.Float32BufferAttribute(LP, 3)); lago.setAttribute("uv", new THREE.Float32BufferAttribute(LU, 2)); lago.setAttribute("dato", new THREE.Float32BufferAttribute(LD, 2)); lago.setIndex(LI); const me = new THREE.Mesh(lago, quieta); me.renderOrder = 9; me.L = LAGO; escena.add(me); return me; }); this.lago = this.lagos[0];
    { const L2 = terreno.rio, P2 = [], U3 = [], D2 = [], I2 = [], w = 6; let n0 = 0; L2.forEach(([x, z, s, y, me], i) => { const a = L2[Math.max(0, i - 1)], b = L2[Math.min(L2.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, pend = Math.max(0, (a[3] - b[3]) / l), dentro = Math.hypot((x - LAGO.x) / (LAGO.rx * 0.93), (z - LAGO.z) / (LAGO.rz * 0.93)) < 1 || y < 0.05; for (let e = 0; e <= w; e++) { const q = ((e / w) * 2 - 1) * (me + 3.5); P2.push(x - (dz / l) * q, y - (dentro ? 3 : 0), z + (dx / l) * q); U3.push(q, s); D2.push(0.55 + pend * 7, lim((pend - 0.035) * 7) * 0.9 + (i < 3 ? 0.8 - i * 0.25 : 0)); } if (i) for (let e = 0; e < w; e++) { const v = i * (w + 1) + e, u = v - w - 1; I2.push(u, v, u + 1, u + 1, v, v + 1); } n0++; });
      const gr = new THREE.BufferGeometry(); gr.setAttribute("position", new THREE.Float32BufferAttribute(P2, 3)); gr.setAttribute("uv", new THREE.Float32BufferAttribute(U3, 2)); gr.setAttribute("dato", new THREE.Float32BufferAttribute(D2, 2)); gr.setIndex(I2); this.rio = new THREE.Mesh(gr, quieta); this.rio.renderOrder = 9; escena.add(this.rio); }
    this._cascada(escena, un); this._charcos(escena, un);
  }
  _cascada(escena, un) {
    const { x, z, arriba, abajo, ancho } = CASCADA, P = [], T = [], D = [], I = []; let v0 = 0; for (let c = 0; c < 3; c++) { const nx = 10, ny = 22, w = ancho * (1 - c * 0.12); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx - 0.5, k = j / ny, sal = Math.sqrt(k) * (3.4 + c * 0.7) - 1.6 + Math.cos(u * 5) * 0.4; P.push(x + u * w * (1 + k * 0.25), mix(arriba + 0.35, abajo - 0.3, k ** 1.5), z - 1 + sal); T.push(u * w, k * (arriba - abajo)); D.push(c, k); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = v0 + j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } v0 = P.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setAttribute("dato", new THREE.Float32BufferAttribute(D, 2)); g.setIndex(I);
    this.casc = new THREE.Mesh(g, base({ ...un }, /* glsl */`void main(){
#ifdef PIXEL
 { float ts=.11; vec2 u=(floor(vUv/ts)+.5)*ts; float t=uT*(1.05+vA*.2), a=texture2D(uRiz,vec2(u.x*.21+vA*.37,floor((u.y*.021-t*.42)*48.)/48.)).a, b=texture2D(uRiz,vec2(u.x*.47+vA*.71,u.y*.05-t*.75)).a, d=a*.6+b*.55; if(smoothstep(3.2,5.2,abs(u.x)+(b-.5)*2.5)>.5||d+vE*.16<.50+vA*.09) discard; vec3 al=d+vE*.22>.80?vec3(1.):d+vE*.2>.66?ESPUMA:d>.57?CLARA:banda(1.); gl_FragColor=vec4(acabar(iluminar(al,vec3(0.,.8,.6),1.,0.,0.,0.),vP),.95); }
 #include <colorspace_fragment>
 return;
#endif
 vec2 u=vUv; float t=uT*(1.05+vA*.2); float a=texture2D(uRiz,vec2(u.x*.21+vA*.37,u.y*.021-t*.42)).a, b=texture2D(uRiz,vec2(u.x*.47+vA*.71,u.y*.05-t*.75)).a, e=texture2D(uRiz,vec2(u.x*.9,u.y*.12-t*1.2)).b; float d=a*.6+b*.55; float bo=1.-smoothstep(3.2,5.2,abs(u.x)+(b-.5)*2.5); float al=smoothstep(.38+vA*.09,.74,d+vE*.16)*bo; float dn=clamp(uSolD.y*1.3,.05,1.); vec3 lz=uAmbA*.8+uSolC*.26*dn; vec3 c=mix(vec3(.30,.48,.52),vec3(1.),smoothstep(.45,.95,d+e*.3+vE*.25))*lz; gl_FragColor=vec4(acabar(c,vP),al*.92);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`, `attribute vec2 dato; varying vec3 vP,vN; varying vec2 vUv; varying float vA,vE; void main(){ vec3 p=position; p.x+=sin(uT*1.7+p.y*.6)*.06*dato.y; vP=p; vN=vec3(0.,0.,1.); vUv=uv; vA=dato.x; vE=dato.y; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, { side: THREE.DoubleSide })); this.casc.renderOrder = 11; escena.add(this.casc);
  }
  /** Las pozas de la cueva: agua negra y quieta que devuelve la luz de la antorcha. */
  _charcos(escena, un) {
    this.pozas = new THREE.Group(); for (const [x, z, rx, rz, y] of CUEVA.agua) { const g = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2).scale(rx * 1.35, 1, rz * 1.35).translate(x, y, z); const m = new THREE.Mesh(g, base({ ...un, uGota: { value: this.gota = this.gota || new THREE.Vector4(0, 0, 0, -9) } }, /* glsl */`uniform vec4 uGota; void main(){ vec3 V=haciaOjo(vP); vec2 n=(texture2D(uRiz,vP.xz*.11+uT*.004).rg*2.-1.)*.03; float te=uT-uGota.w; vec2 dg=vP.xz-uGota.xy; float r=length(dg), on=sin(r*7.-te*9.)*exp(-abs(r-te*1.25)*2.2)*exp(-te*.7)*step(0.,te); n+=normalize(dg+.001)*on*.22; vec3 N=normalize(vec3(-n.x,1.,-n.y)); float f=.03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N), D=uAnt.xyz-vP; float l=length(D); D/=l; float at=uAnt.w>0.?1./(1.+l*l*.05):0.; vec3 c=vec3(.004,.012,.014)+uAntC*(pow(max(dot(R,D),0.),180.)*7.+pow(max(dot(R,D),0.),14.)*.16)*at+uAntC*vec3(.16,.1,.05)*f*at*.8+vec3(.01,.05,.06)*.30;
 { vec2 g=(vP.xz+R.xz/max(R.y,.12)*8.5)*1.15, ce=floor(g), q=fract(g)-.5; float h=azar21(ce), h2=azar21(ce+7.3); q-=(vec2(h,h2)-.5)*.6; float gl=step(.62,h)*smoothstep(.13,.02,length(q))*(.45+.55*sin(uT*(.5+h2)+h*40.)); c+=vec3(.10,.42,.62)*gl*(.35+.65*f)*step(24.,vP.y); } for(int i=0;i<8;i++){ if(i>=uLuzN) break; vec3 d=uLuz[i].xyz-vP; float ll=length(d); c+=uLuzC[i]*pow(max(dot(R,d/ll),0.),90.)*.7*smoothstep(uLuz[i].w*1.6,0.,ll); }
 gl_FragColor=vec4(c,mix(.62,1.,f));
#ifdef PIXEL
 { vec3 k=pow(clamp(c,0.,1.),vec3(.4545)); gl_FragColor.rgb=pow(floor(k*9.+.2+trama(gl_FragCoord.xy)*.6)/9.,vec3(2.2)); }
#endif
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`, `varying vec3 vP,vN; varying vec2 vUv; varying float vA,vE; void main(){ vP=position; vN=vec3(0.,1.,0.); vUv=uv; vA=0.; vE=0.; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`)); m.renderOrder = 9; this.pozas.add(m); } this.pozas.visible = false; escena.add(this.pozas);
  }
  /** (Fase 132) Agua en algo redondo (la fuente de la plaza): la misma del lago, en chiquito. */
  espejo(x, y, z, r) {
    const P = [x, y, z], U2 = [0, 0], D = [0, 0], I = []; for (let a = 0; a < 28; a++) { const t = (a / 28) * Math.PI * 2; P.push(x + Math.cos(t) * r, y, z + Math.sin(t) * r); U2.push(Math.cos(t) * r, Math.sin(t) * r); D.push(0, 0); I.push(0, 1 + ((a + 1) % 28), 1 + a); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(U2, 2)); g.setAttribute("dato", new THREE.Float32BufferAttribute(D, 2)); g.setIndex(I); const m = new THREE.Mesh(g, this.quieta); m.renderOrder = 9; this.lago.parent.add(m); return m;
  }
  /** Sólo lo que puede verse. */
  ver(cam, cueva) { const p = cam.position; this.mar.visible = !cueva && p.z > 40; for (const l of this.lagos) l.visible = !cueva && Math.hypot(p.x - l.L.x, p.z - l.L.z) < 460; this.rio.visible = !cueva; this.casc.visible = Math.hypot(p.x - CASCADA.x, p.z - CASCADA.z) < 420 && !(cueva && p.x > -190); }
}
