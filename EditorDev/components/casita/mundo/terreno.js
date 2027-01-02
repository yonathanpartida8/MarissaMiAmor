/**
 * (Fase 131) EL TERRENO: un solo relieve de 1920 × 1920 m, por pedazos (los de cerca con todo el detalle, los de lejos con
 * menos), pintado con doce materiales que se mezclan según las veredas, el bosque, la milpa, la costa y lo empinado.
 */
import { THREE, U, tela, malla, bin, textura, tira, lim, mix, suave, respira } from "./base.js";
import { N, PASO, MEDIO, LADO, RIO, LAGOS, CUEVA, PUENTES, CARRETERAS, SUELTOS, curva, cercaDe, azar } from "./trazo.js";

/* Las rejillas que no son el relieve: la copa (4 m), el nivel del agua (3 m), lo pintado y los pedazos (48 m). */
const NC = LADO / 4, NV = LADO / 3, NM = 820, NT = LADO / 48;
export class Terreno {
  async cargar(nivel) {
    const [r, p1, p2, c, s, sn] = await Promise.all([bin("relieve.bin"), textura("piso1.webp", { srgb: false, mitad: false }), textura("piso2.webp", { srgb: false, mitad: false }), bin("copa.bin"), tira("suelo.webp", { aniso: nivel > 1 ? 8 : 4 }), nivel > 0 ? tira("sueloN.webp", { srgb: false, aniso: 2 }) : null]);
    const q = new Uint16Array(r), H = (this.H = new Float32Array(N * N)); for (let i = 0; i < H.length; i++) H[i] = q[i] / 256 - 32;
    const t = new THREE.DataTexture(H, N, N, THREE.RedFormat, THREE.FloatType); t.needsUpdate = true; U.uAlt.value = t;
    const h2 = new Uint16Array(H.length); for (let i = 0; i < h2.length; i++) h2[i] = THREE.DataUtils.toHalfFloat(H[i]);
    const t2 = new THREE.DataTexture(h2, N, N, THREE.RedFormat, THREE.HalfFloatType); t2.minFilter = t2.magFilter = THREE.LinearFilter; t2.needsUpdate = true; U.uAltL.value = t2;
    const nn = new Uint8Array(N * N * 2); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = H[j * N + Math.max(0, i - 1)], b = H[j * N + Math.min(N - 1, i + 1)], d = H[Math.max(0, j - 1) * N + i], e = H[Math.min(N - 1, j + 1) * N + i], x = (a - b) / 4, z = (d - e) / 4, l = 1 / Math.hypot(x, 1, z); nn[(j * N + i) * 2] = (x * l * 0.5 + 0.5) * 255; nn[(j * N + i) * 2 + 1] = (z * l * 0.5 + 0.5) * 255; }
    const tn = new THREE.DataTexture(nn, N, N, THREE.RGFormat, THREE.UnsignedByteType); tn.minFilter = tn.magFilter = THREE.LinearFilter; tn.unpackAlignment = 1; tn.needsUpdate = true; this.tn = tn; await respira();
    const cp = new THREE.DataTexture(new Uint8Array(c), NC, NC, THREE.RedFormat, THREE.UnsignedByteType); cp.minFilter = cp.magFilter = THREE.LinearFilter; cp.unpackAlignment = 1; cp.needsUpdate = true; U.uCopa.value = cp; this.copa = new Uint8Array(c);
    { /* (Fase 135) Debajo de las casas de afuera no crece nada: ni pasto ni matas se meten al cuarto. */ const cv = document.createElement("canvas"), w = (cv.width = cv.height = p1.image.width), g = cv.getContext("2d"), e = w / LADO; g.drawImage(p1.image, 0, 0); g.globalCompositeOperation = "lighter"; g.fillStyle = "#f00"; for (const b of SUELTOS) { g.save(); g.translate((b.x + MEDIO) * e, (b.z + MEDIO) * e); g.rotate((-(b.giro || 0) * Math.PI) / 180); g.fillRect((-b.w / 2 - 0.7) * e, (-b.d / 2 - 0.7) * e, (b.w + 1.4) * e, (b.d + 1.4) * e); g.restore(); } try { const i = await createImageBitmap(cv, { premultiplyAlpha: "none", colorSpaceConversion: "none" }); p1.image.close?.(); p1.image = i; p1.onUpdate = () => { p1.onUpdate = null; i.close?.(); }; } catch (q) { p1.image = cv; p1.onUpdate = null; } p1.needsUpdate = true; }
    U.uPiso1.value = p1; U.uPiso2.value = p2; this.masc = [p1, p2].map((x) => { const cv = document.createElement("canvas"); cv.width = cv.height = NM; const g = cv.getContext("2d", { willReadFrequently: true }); g.drawImage(x.image, 0, 0, NM, NM); return g.getImageData(0, 0, NM, NM).data; });
    this.suelo = s; this.sueloN = sn; this._aguas(); return this;
  }
  /* ── Preguntas ── */
  /** La altura del piso en (x, z), igualita a los triángulos que se ven. */
  alto(x, z) { const H = this.H, u = lim((x + MEDIO) / PASO, 0, N - 1.001), v = lim((z + MEDIO) / PASO, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + N], h11 = H[k + N + 1]; return a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b); }
  normal(x, z, r = new THREE.Vector3()) { const e = 1; return r.set(this.alto(x - e, z) - this.alto(x + e, z), 2 * e, this.alto(x, z - e) - this.alto(x, z + e)).normalize(); }
  sombraCopa(x, z) { const i = lim(((x + MEDIO) / 4) | 0, 0, NC - 1), j = lim(((z + MEDIO) / 4) | 0, 0, NC - 1); return this.copa[j * NC + i] / 255; }
  /** Lo que hay pintado: { tierra, bosque, piedra, milpa, lodo } de 0 a 1. */
  pinta(x, z) { const i = lim((((x + MEDIO) / LADO) * NM) | 0, 0, NM - 1), j = lim((((z + MEDIO) / LADO) * NM) | 0, 0, NM - 1), k = (j * NM + i) * 4, [a, b] = this.masc; return { tierra: a[k] / 255, bosque: a[k + 1] / 255, piedra: a[k + 2] / 255, milpa: b[k] / 255, lodo: b[k + 1] / 255, varia: b[k + 2] / 255 }; }
  /** De qué está hecho el piso (para los pasos). */
  material(x, z) { const h = this.alto(x, z), p = this.pinta(x, z); if (p.piedra > 0.5) return "piedra"; if (z > 340 && h < 3.4 && this.normal(x, z).y > 0.8) return "arena"; if (this.normal(x, z).y < 0.74) return "piedra"; if (p.tierra > 0.45) return "tierra"; if (p.lodo > 0.5) return "grava"; return p.bosque > 0.45 ? "hojas" : "pasto"; }
  /** El nivel del agua en (x, z), o -99 si no hay. */
  agua(x, z) { const i = ((x + MEDIO) / 3) | 0, j = ((z + MEDIO) / 3) | 0; if (i < 0 || j < 0 || i >= NV || j >= NV) return 0; const n = this.niv[j * NV + i], h = this.alto(x, z); if (n > -90 && h < n) return n; return h < 0 ? 0 : -99; }
  _aguas() {
    const L = (this.niv = new Float32Array(NV * NV).fill(-99)), R = (this.rio = curva(RIO, { paso: 4 })), poner = (x, z, r, y) => { for (let j = Math.floor((z - r + MEDIO) / 3); j <= (z + r + MEDIO) / 3; j++) for (let i = Math.floor((x - r + MEDIO) / 3); i <= (x + r + MEDIO) / 3; i++) if (i >= 0 && j >= 0 && i < NV && j < NV) L[j * NV + i] = L[j * NV + i] < -90 ? y : Math.min(L[j * NV + i], Math.max(y, L[j * NV + i] - 0.4)); };
    for (const [x, z, , y, w] of R) poner(x, z, w + 4, y); for (const G of LAGOS) for (let j = Math.floor((G.z - G.rz - 9 + MEDIO) / 3); j <= (G.z + G.rz + 9 + MEDIO) / 3; j++) for (let i = Math.floor((G.x - G.rx - 9 + MEDIO) / 3); i <= (G.x + G.rx + 9 + MEDIO) / 3; i++) { const x = i * 3 - MEDIO, z = j * 3 - MEDIO; if (Math.hypot((x - G.x) / (G.rx + 8), (z - G.z) / (G.rz + 8)) < 1) L[j * NV + i] = G.y; }
  }

  /* ── En la pantalla ── */
  armar(escena, nivel) {
    this.escena = escena; this.g = []; const uni = { suelo: { value: this.suelo }, sueloN: { value: this.sueloN }, uNorT: { value: this.tn }, uPiso1: U.uPiso1, uPiso2: U.uPiso2, uAlt: U.uAlt };
    const B = CUEVA.tuneles[0].p, S = CUEVA.tuneles[2].p, O = CUEVA.tuneles[10].p, hoyo = (a, b, r, si) => `{ vec3 a=vec3(${a.map((v) => v.toFixed(2)).join()}), b=vec3(${b.map((v) => v.toFixed(2)).join()}), e=b-a; float k=clamp(dot(vP-a,e)/dot(e,e),0.,1.); vec3 q=vP-a-e*k; q.y*=.92; if(dot(q,q)<${(r * r).toFixed(2)}&&${si}) discard; }`, en = (p, r) => [p[0], p[2] + r * 0.62, p[1]];
    this.mat = tela({ nombre: "terreno", uv: false, sinFilo: true, hoyo: 1.9, suelo: true, uniforms: uni, defs: nivel > 0 ? { FINO: 1 } : {},
      vpre: `attribute vec3 trozo; uniform highp sampler2D uAlt, uPiso2; varying float vFal;`,
      vloc: `vec2 q=trozo.xy+p.xz*48.; ivec2 ix=ivec2(clamp(floor((q+960.)*.5+.5),0.,960.)); float h=texelFetch(uAlt,ix,0).r; p=vec3(q.x,h-p.y*(1.+trozo.z*2.5),q.y); n=vec3(0.,1.,0.); vFal=0.;`,
      fpre: /* glsl */`
uniform highp sampler2DArray suelo, sueloN; uniform sampler2D uPiso1, uPiso2, uNorT; varying float vFal;
vec3 gNor; float gW;
vec3 tx(float k, vec2 u, vec2 dx, vec2 dy, float e){ return textureGrad(suelo,vec3(u*e,k),dx*e,dy*e).rgb; }
void echa(inout vec3 c, float k, float w, vec2 u, vec2 dx, vec2 dy, float e){ if(w<.004) return; vec3 t=tx(k,u,dx,dy,e); float l=dot(t,vec3(.4,.5,.1)); w=smoothstep(.0,1.,clamp(w*1.6-.3+(l-.22)*.9*(1.-abs(w*2.-1.)),0.,1.)); c=mix(c,t,w);
#ifdef FINO
 vec3 n=textureGrad(sueloN,vec3(u*e,k),dx*e,dy*e).xyz; gNor=mix(gNor,vec3(n.xy*2.-1.,n.z),w);
#endif
}`,
      falb: /* glsl */`
 ${hoyo(en(B[0], 2.7), en(B[1], 2.7), 2.72, "vP.z<-398.")} ${hoyo(en(S[4], 2), en(S[5], 2), 2.05, "vP.x>-210.")} ${hoyo(en(O[6], 2.2), en(O[7], 2.2), 2.25, "vP.z<-502.")}
float moj=0., roca=0.;
#ifdef PIXEL
 { // En pixel art: un solo material por cuadrito, con las orillas picadas, como las losetas del jardín.
  vec2 q0=vP.xz; float pie=max(length(dFdx(q0)),length(dFdy(q0))), lo=clamp(floor(log2(max(pie*.55,.001)/.0390625)+.5),0.,6.), ts=.0390625*exp2(lo); vec2 q=(floor(q0/ts)+.5)*ts, uvm=q/1920.+.5; vec3 p1=texture2D(uPiso1,uvm).rgb, p2=texture2D(uPiso2,uvm).rgb; vec2 nt=texture2D(uNorT,(q+961.)/1922.).rg*2.-1.; N=normalize(vec3(nt.x,sqrt(max(1.-dot(nt,nt),.02)),nt.y));
  float r=azar21(mod(floor(q/ts),512.)*.137+.5)-.5, m2=texture2D(uRuido,q*.0061).r, m3=texture2D(uRuido,q*.027+.3).g*.6+texture2D(uRuido,q.yx*.09).b*.4, m4=texture2D(uRuido,q*.13).g; float e=r*.34+(m4-.5)*.5, costa=smoothstep(330.,372.,q.y), h=vP.y+(m3-.5)*2.4+r*.5;
  float bos=p1.g+(m3-.5)*.4+e*.5, ve=p1.r+e*.55, em=p1.b+r*.12, are=costa>.5&&h<3.6?1.:0., k=0.; bool gr=true;
  if(p2.b*.6+m2*.55+e*.35>.76) k=1.; if(bos>.4){ k=m2*.6+m3*.5+e*.5>.56?2.:3.; gr=false; } if(p2.r+e*.5>.5){ k=9.; gr=false; } if(p2.g+e*.6>.48&&are<.5){ k=11.; gr=false; } if(are>.5){ k=h-(m3-.5)*1.6<.62?7.:6.; gr=false; }
  float bo=0.; if(ve>.45&&!(are>.5&&ve<.8)){ k=4.; gr=false; } else if(ve>.36&&k<4.) bo=1.; if(em>.45){ k=8.; gr=false; bo=0.; } else if(em>.3&&k<4.) bo=1.;
  roca=N.y+(m3-.5)*.12+r*.06<.75?1.:0.; vec2 u=q; if(roca>.5){ k=5.; bo=0.; vec3 g=abs(N); vec3 P3=(floor(vP/ts)+.5)*ts; u=g.x>g.y&&g.x>g.z?vec2(P3.z,-P3.y):g.z>g.y?vec2(P3.x,-P3.y):q; }
  alb=textureLod(suelo,vec3(u*.2,k),lo).rgb; float va=p2.b*.5+m2*.5+r*.16; alb*=va>.62?vec3(1.1,1.07,.97):va<.4?vec3(.86,.93,.93):vec3(1.); if(bo>.5) alb*=vec3(.66,.74,.74); if(k>6.5&&k<7.5&&vP.y<-.05) alb*=vec3(.8,.86,.92);
  ao=1.; moj=max(uMojado*.75*step(.44,m4),k>6.5&&k<7.5?(1.-smoothstep(.1,.7,vP.y))*costa*step(-.2,vP.y)*.3:0.); alb*=1.-uMojado*.2; copa*=1.-roca*.5; }
#else
 vec2 q=vP.xz, uvm=q/1920.+.5, dx=dFdx(q), dy=dFdy(q); vec3 p1=texture2D(uPiso1,uvm).rgb, p2=texture2D(uPiso2,uvm).rgb; vec2 nt=texture2D(uNorT,(q+961.)/1922.).rg*2.-1.; N=normalize(vec3(nt.x,sqrt(max(1.-dot(nt,nt),.02)),nt.y));
 float L=lejosDe(vP), var=p2.b, m2=texture2D(uRuido,q*.0061).r, m3=texture2D(uRuido,q*.027+.3).g*.6+texture2D(uRuido,q.yx*.09).b*.4; gNor=vec3(0.,0.,1.);
 float costa=smoothstep(330.,372.,q.y), are=costa*(1.-smoothstep(2.6,4.6,vP.y+(m3-.5)*2.4)), roca_=smoothstep(.82,.68,N.y+(m3-.5)*.12), bos=smoothstep(.18,.6,p1.g+(m3-.5)*.4); roca=roca_;
 alb=tx(0.,q,dx,dy,.42); vec3 lejos=tx(0.,q.yx+7.,dx.yx,dy.yx,.071); alb=mix(alb,lejos*1.05,.38);
#ifdef FINO
 if(L<60.){ vec3 n=textureGrad(sueloN,vec3(q*.42,0.),dx*.42,dy*.42).xyz; gNor=vec3(n.xy*2.-1.,n.z); }
#endif
 alb*=mix(vec3(.86,.95,.8),vec3(1.08,1.04,.88),smoothstep(.3,.75,var));
 echa(alb,1.,smoothstep(.5,.85,var*.6+m2*.55)*.75*(1.-bos),q,dx,dy,.38);
 echa(alb,3.,bos,q,dx,dy,.34); echa(alb,2.,bos*smoothstep(.42,.62,m2*.6+m3*.5),q,dx,dy,.42);
 if(bos>.01) alb*=mix(vec3(1.),mix(vec3(.72,.78,.62),vec3(1.05,1.,.86),m3),bos);
 echa(alb,9.,smoothstep(.3,.7,p2.r),q,dx,dy,.3);
 echa(alb,11.,smoothstep(.25,.7,p2.g)*(1.-are),q,dx,dy,.45);
 echa(alb,6.,are,q,dx,dy,.36); if(are>.01){ float mo=1.-smoothstep(.25,.95,vP.y+(m3-.5)*.35); alb=mix(alb,tx(7.,q,dx,dy,.36)*.86,mo*are); alb=mix(alb,alb*alb*1.35,step(vP.y,-.05)*.6); }
 echa(alb,4.,smoothstep(.15,.75,p1.r)*(1.-are*.75),q,dx,dy,.4); echa(alb,8.,smoothstep(.3,.6,p1.b),q,dx,dy,.44);
 if(roca>.004){ vec3 g=abs(N); g=pow(g,vec3(4.)); g/=g.x+g.y+g.z; vec3 dX=dFdx(vP), dY=dFdy(vP); vec3 r=vec3(0.); if(g.x>.05) r+=g.x*textureGrad(suelo,vec3(vP.zy*vec2(1.,-1.)*.17,5.),dX.zy*.17,dY.zy*.17).rgb; if(g.z>.05) r+=g.z*textureGrad(suelo,vec3(vP.xy*vec2(1.,-1.)*.17,5.),dX.xy*.17,dY.xy*.17).rgb; if(g.y>.05) r+=g.y*tx(5.,q,dx,dy,.17); r/=max(.001,step(.05,g.x)*g.x+step(.05,g.y)*g.y+step(.05,g.z)*g.z);
  vec3 rl=tx(5.,vec2(q.x+q.y,vP.y),dX.xy,dY.xy,.031); r=mix(r,r*rl*3.4,.55); r*=mix(vec3(.82,.95,.74),vec3(1.12,1.05,.94),smoothstep(.2,.7,m2)); alb=mix(alb,r,roca); }
 gNor.xy*=1.-smoothstep(28.,60.,L); ao=mix(1.,gNor.z,1.-smoothstep(28.,60.,L)); N=normalize(N+vec3(gNor.x,0.,gNor.y)*.75);
 moj=max(uMojado*.75,(1.-smoothstep(.1,.7,vP.y))*costa*step(-.2,vP.y)); alb*=1.-moj*.32; copa*=1.-roca*.5;
#endif
`,
      ffin: /* glsl */`if(moj>.02){ vec3 V=haciaOjo(vP); vec3 R=reflect(-V,normalize(mix(N,vec3(0.,1.,0.),.5))); float f=.02+.5*pow(1.-max(dot(V,vec3(0.,1.,0.)),0.),4.); c+=(cieloDe(R)*f+uSolC*pow(max(dot(R,uSolD),0.),60.)*.35*gSom)*moj*(1.-copa*.7)*(1.-uDentro)*(1.-roca*.5); }`,
      sombra: false });
    for (const [l, n] of [24, 12, 6, 3].entries()) {
      const P = [], I = [], w = n + 1; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) P.push(i / n, 0, j / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
      // (Un faldoncito en la orilla tapa la rendija entre pedazos de distinto detalle.)
      const orilla = []; for (let i = 0; i < n; i++) orilla.push([i, i + 1]); for (let j = 0; j < n; j++) orilla.push([j * w + n, (j + 1) * w + n]); for (let i = n; i > 0; i--) orilla.push([n * w + i, n * w + i - 1]); for (let j = n; j > 0; j--) orilla.push([j * w, (j - 1) * w]);
      for (const [a, b] of orilla) { const k = P.length / 3; for (const v of [a, b]) P.push(P[v * 3], 1, P[v * 3 + 2]); I.push(a, b, k, b, k + 1, k); }
      const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(I); const at = new THREE.InstancedBufferAttribute(new Float32Array(NT * NT * 3), 3); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute("trozo", at); g.instanceCount = 0;
      const m = malla(g, this.mat, { sombra: false }); m.frustumCulled = false; m.renderOrder = 5; escena.add(m); this.g.push({ m, g, at });
    }
    this.cajas = []; for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) { let a = 1e9, b = -1e9; for (let v = 0; v <= 24; v++) for (let u = 0; u <= 24; u++) { const h = this.H[(j * 24 + v) * N + i * 24 + u]; if (h < a) a = h; if (h > b) b = h; } const x = i * 48 - MEDIO, z = j * 48 - MEDIO; this.cajas.push({ x, z, a, b, caja: new THREE.Box3(new THREE.Vector3(x, a - 3, z), new THREE.Vector3(x + 48, b, z + 48)) }); }
    this._horizonte(escena);
  }
  /** Las montañas de más allá (de donde ya no se pasa) y el mar que sigue. */
  _horizonte(escena) {
    const P = [], C = [], I = [], na = 160, R = [956, 1000, 1080, 1200, 1360, 1560, 1860], nr = R.length;
    for (let a = 0; a <= na; a++) for (let r = 0; r < nr; r++) { const t = (a / na) * Math.PI * 2, cx = Math.cos(t), cz = Math.sin(t), q = 1 / Math.max(Math.abs(cx), Math.abs(cz)), x = cx * q * R[r], z = cz * q * R[r], ex = lim(x, -958, 958), ez = lim(z, -958, 958), h0 = this.alto(ex, ez), sur = suave(300, 470, ez), k = r / (nr - 1); let m = 0; for (let o = 0, f = 0.004, w = 1; o < 4; o++, f *= 2.1, w *= 0.5) m += w * Math.abs(Math.sin(x * f + 1.7 * Math.sin(z * f * 0.8 + o)) * Math.cos(z * f * 1.1 + o * 2.3)); const y = mix(h0 + k ** 0.8 * (60 + m * 95) * (0.55 + 0.45 * azar(a, r, 7)), Math.min(h0, 2) - k * 60, sur); P.push(x, r === 0 ? h0 - 1 : y, z); const v = 0.8 + 0.4 * azar(a, r, 3); C.push(0.075 * v, 0.115 * v, 0.07 * v); }
    for (let a = 0; a < na; a++) for (let r = 0; r < nr - 1; r++) { const i = a * nr + r; I.push(i, i + 1, i + nr, i + nr, i + 1, i + nr + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const nm = g.attributes.normal; let s = 0; for (let i = 0; i < nm.count; i++) s += nm.getY(i); if (s < 0) { g.setIndex(I.map((v, i) => I[i - (i % 3) + [0, 2, 1][i % 3]])); g.computeVertexNormals(); }
    const m = malla(g, tela({ nombre: "horizonte", sinSombra: true, uv: false, col: true, sombra: false, falb: `
#ifdef PIXEL
 { vec2 q=floor(vP.xz/5.)*5.; float r=azar21(q*.013), h=vP.y+(r-.5)*26.+(texture2D(uRuido,q*.004).r-.5)*60.; alb=h<26.?vec3(.115,.235,.105):h<58.?vec3(.155,.265,.170):h<92.?vec3(.235,.290,.330):vec3(.360,.370,.520); copa=0.; }
#else
 alb=vC; alb*=.75+.6*texture2D(uCopa,vP.xz*.0041).r; copa=0.;
#endif
`, doble: true, hoja: true }), { sombra: false, recibe: false }); m.frustumCulled = false; escena.add(m); this.horiz = m;
  }
  /** Qué pedazos y con cuánto detalle. */
  ver(cam, fr, calidad = 1, lejos = 1500) {
    const L = [[], [], [], []], c = cam.position; if (this.visible !== false && lejos > 0) for (const q of this.cajas) { if (!fr.intersectsBox(q.caja)) continue; const dx = Math.max(q.x - c.x, 0, c.x - q.x - 48), dz = Math.max(q.z - c.z, 0, c.z - q.z - 48), d = Math.hypot(dx, dz); if (d > lejos) continue; const e = d < 60 * calidad ? 0 : d < 150 * calidad ? 1 : d < 330 * calidad ? 2 : 3; L[e].push([d, q.x, q.z, e]); }
    L.forEach((l, e) => { l.sort((a, b) => a[0] - b[0]); const { m, g, at } = this.g[e]; l.forEach((q, i) => at.array.set([q[1], q[2], e], i * 3)); at.needsUpdate = l.length > 0; g.instanceCount = l.length; m.visible = l.length > 0; }); this.n = L.map((l) => l.length); this.horiz.visible = this.visible !== false && lejos > 600;
  }
}
