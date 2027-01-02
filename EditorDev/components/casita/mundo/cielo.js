/**
 * (Fase 131) EL CIELO, LA HORA Y EL CLIMA del mundo: el sol y la luna dan la vuelta, el color del aire cambia con la hora,
 * las nubes pasan y se cargan cuando va a llover, y cada región trae su propia neblina.
 */
import { THREE, viste, U, GLSL, lim, mix, suave, hacia, esPixel, textura, json, malla } from "./base.js";
const C = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
/* Según lo alto del sol: [seno de la altura, cenit, horizonte, resplandor junto al sol, luz directa, fuerza, cielo que ilumina, piso que rebota] */
const T = [
  [-0.35, C("#0a1230"), C("#1d2a52"), C("#070a14"), C("#8fa6e6"), 0.62, C("#465a92"), C("#1c2236")],
  [-0.12, C("#142152"), C("#46466f"), C("#3a1f2c"), C("#93a4e2"), 0.55, C("#4a5a92"), C("#22243a")],
  [0.0, C("#2b4282"), C("#d99a7c"), C("#ff7a3c"), C("#ff9a5c"), 0.75, C("#6a6f9c"), C("#3a2f34")],
  [0.14, C("#3a68b4"), C("#efc79a"), C("#ffb066"), C("#ffc184"), 2.0, C("#8894bd"), C("#54483c")],
  [0.38, C("#3275cc"), C("#b9d3e8"), C("#ffe2b0"), C("#ffe6c2"), 3.0, C("#9db8dc"), C("#6a6450")],
  [1.0, C("#2567c4"), C("#a9cdea"), C("#fff0d0"), C("#fff4e2"), 3.4, C("#a9c4e6"), C("#6f6a55")],
];
/* En pixel art, el cielo es el mismo del jardín: [seno, cenit, horizonte] de noche, al atardecer y de día. */
const TP = [[-0.35, C("#1a1d48"), C("#45427e")], [-0.12, C("#2b2d62"), C("#7a5f96")], [0.0, C("#a583bd"), C("#ffbfa0")], [0.14, C("#7fa6e0"), C("#ffdcb4")], [0.34, C("#6fb8ef"), C("#cdeaff")], [1.0, C("#6fb8ef"), C("#d2efff")]];
const busca = (T, s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = lim((s - a[0]) / (b[0] - a[0])); return a.map((v, k) => (k === 0 ? s : Array.isArray(v) ? v.map((q, e) => mix(q, b[k][e], t)) : mix(v, b[k], t))); };
const tabla = (s) => { const q = busca(T, s); if (esPixel()) { const p = busca(TP, s); q[1] = p[1]; q[2] = p[2]; } return q; };

export class Cielo {
  constructor(escena, nivel) {
    this.nivel = nivel; this.hora = 12; this.clima = "sol"; this.nubes = 0.35; this.lluvia = 0; this.viento = 0.3; this.rayo = 0; this.bruma = 0; this.luna = new THREE.Vector3(); this.solReal = new THREE.Vector3();
    U.uRuido.value ||= ruidoNubes(); this.sol = new THREE.DirectionalLight(0xffffff, 1); this.sol.castShadow = true; const s = this.sol.shadow; s.mapSize.set(nivel > 1 ? 2048 : 1024, nivel > 1 ? 2048 : 1024); this.R = nivel > 1 ? 52 : nivel > 0 ? 42 : 30; U.uSomR.value = this.R; Object.assign(s.camera, { left: -this.R, right: this.R, top: this.R, bottom: -this.R, near: 1, far: 260 }); s.camera.updateProjectionMatrix(); s.bias = -0.0009; s.normalBias = 0.05; escena.add(this.sol, this.sol.target);
    this.u = { uNub: { value: new THREE.Vector4(0.4, 0, 0, 0) }, uLunaD: { value: this.luna }, uSolR: { value: this.solReal }, uEstr: { value: 0 }, uRayo: { value: 0 }, uRuido: U.uRuido, uLunaF: { value: 0.5 } };
    const g = new THREE.SphereGeometry(1, 32, 20), m = new THREE.ShaderMaterial({ name: "cielo", side: THREE.BackSide, depthWrite: false, uniforms: { ...U, ...this.u, ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights) }, lights: false,
      vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
      fragmentShader: /* glsl */`${GLSL.COMUN} varying vec3 vD; uniform vec4 uNub; uniform vec3 uLunaD, uSolR; uniform float uEstr, uRayo, uLunaF; 
vec3 cieloDe(vec3 d){ float h=max(d.y,0.); vec3 c=mix(uCieH,uCieZ,1.-exp(-h*3.4)); float s=max(dot(d,uSolD),0.); return c+uCieS*(pow(s,5.)*.22+pow(s,40.)*.4)*(1.-h*.5); }
float nub(vec2 p){ vec2 v=uNub.yz; return texture2D(uRuido,p*.5+v).r*.55+texture2D(uRuido,p*1.3+v*1.7+.3).g*.3+texture2D(uRuido,p*3.7+v*2.6).b*.15; }
#ifdef PIXEL
/* El cielo del jardín: franjas de color con su punteado, el sol y la luna a cuadritos, estrellas de un punto y nubes de orilla redonda con panza en sombra. */
float nubP(vec2 p){ vec2 v=uNub.yz; return texture2D(uRuido,p*.42+v).r*.66+texture2D(uRuido,p*1.5+v*1.7+.3).g*.24+texture2D(uRuido,p*5.+v*2.6).b*.10; }
void main(){ vec3 d0=normalize(vD); float pa=.011, az=atan(d0.x,d0.z), al=asin(clamp(d0.y,-1.,1.)); vec2 ce=floor(vec2(az,al)/pa); float az2=(ce.x+.5)*pa, al2=(ce.y+.5)*pa; vec3 d=vec3(sin(az2)*cos(al2),sin(al2),cos(az2)*cos(al2)); float tr=trama(gl_FragCoord.xy);
 float h=max(d0.y,0.), g=1.-exp(-h*3.4); g=min(floor(g*9.+tr)/9.,1.); vec3 c=mix(uCieH,uCieZ,g); float s=max(dot(d0,uSolD),0.), q=pow(s,5.)*.24+pow(s,40.)*.4; c+=uCieS*floor(q*12.+tr)/12.*(1.-h*.5);
 // El sol: un disco a cuadritos con dos halos.
 { vec3 X=normalize(cross(uSolR,vec3(0.,1.,.001))), Y=cross(X,uSolR); if(dot(d0,uSolR)>.9){ vec2 u=floor(vec2(dot(d0,X),dot(d0,Y))/.0085)+.5; float r=length(u); float si=step(-.03,uSolR.y)*(1.-smoothstep(.45,1.,uNub.x)); float al2=smoothstep(.0,.35,uSolR.y); vec3 di=vec3(1.,mix(.62,.97,al2),mix(.28,.80,al2)); if(r<6.4) c=mix(c,di,si); else if(r<9.) c=mix(c,di*vec3(1.,.92,.75),si*.55); else if(r<13.&&tr>.4) c=mix(c,di,si*.28); } }
 { float l=dot(d0,uLunaD); if(l>.97&&uLunaD.y>-.05){ vec3 X=normalize(cross(uLunaD,vec3(0.,1.,.001))), Y=cross(X,uLunaD); vec2 u=floor(vec2(dot(d0,X),dot(d0,Y))/.0078)+.5; float r=length(u), k=(1.-uNub.x*.7)*(.15+.85*uEstr); if(r<5.4){ vec2 o=u-vec2(cos(uLunaF*6.28)*4.2,1.2); float fa=step(length(o),5.2+abs(cos(uLunaF*3.14))*3.); float cr=step(.62,texture2D(uRuido,u*.043+.4).r); c=mix(c,mix(vec3(.34,.38,.62),mix(vec3(.98,.97,.86),vec3(.76,.78,.80),cr),max(fa,.35)),k); } else if(r<8.5&&tr>.45) c+=vec3(.10,.13,.24)*k*uEstr; } }
 if(uEstr>.01&&d.y>0.){ vec2 u=ce; float e=fract(sin(dot(u,vec2(12.99,78.23)))*43758.55), b=.5+.5*sin(uT*(1.+e*3.)+e*900.); if(e>.9945) c+=(e>.9985?vec3(1.,.95,.8):vec3(.62,.72,1.))*(e>.9985?1.:.35+.5*step(.35,b))*uEstr*smoothstep(0.,.2,d.y)*(1.-uNub.x); float via=texture2D(uRuido,d.xz*.35+.2).r*exp(-pow(dot(d,normalize(vec3(.6,.35,-.72)))*3.2,2.)); c+=vec3(.05,.055,.11)*floor(via*4.+tr)/4.*uEstr*(1.-uNub.x); }
 if(d.y>.02){ vec2 p=d.xz/(d.y+.2)*.2; float n=nubP(p), um=mix(1.2,.3,smoothstep(.5,.95,uNub.x)), k=n-um-.05*(1.-smoothstep(.02,.2,d.y)); if(k>0.){ vec2 sd=normalize(uSolD.xz+.0001)*.03; float lu=(n-nubP(p+sd))*3.4+.55+k*.9-uNub.w*.45; vec3 som=mix(uCieH,uCieZ,.45)*mix(.86,.46,uNub.w), me=mix(som,uSolC*.2+uCieH*.58,.62*(1.-uNub.w*.5)), cl=uSolC*.24+uCieH*.72; cl=min(cl,vec3(1.)); float t=lu+(tr-.5)*.28; vec3 n3=t>.72?cl:t>.38?me:som; n3+=uCieS*pow(s,7.)*.5+vec3(.75,.8,1.)*uRayo*n; if(k<.035&&tr>k/.035) n3=mix(c,n3,.35); c=n3; } }
 vec3 a=mix(uCieH,uCieZ,smoothstep(.0,.5,max(d0.y,0.))*.4)+uCieS*pow(s,5.)*.2; a=mix(a,uBruma.rgb,uBruma.w); float f=mix(smoothstep(.10,-.01,d0.y),1.,clamp(uNie.w*60.,0.,1.)*(1.-smoothstep(.1,.9,d0.y))); c=mix(c,a,floor(f*8.+tr)/8.); c*=1.-uDentro; c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),uGris); gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
#else
void main(){ vec3 d=normalize(vD); vec3 c=cieloDe(d); float s=dot(d,uSolR);
 c+=uCieS*smoothstep(.99955,.99985,s)*14.*(1.-uNub.x*.8)*step(-.03,uSolR.y); float l=dot(d,uLunaD); if(l>.9990&&uLunaD.y>-.05){ vec3 X=normalize(cross(uLunaD,vec3(0.,1.,0.))), Y=cross(X,uLunaD); vec2 q=vec2(dot(d,X),dot(d,Y))/.0345; float r=dot(q,q); if(r<1.){ vec3 n=vec3(q,sqrt(1.-r)); float f=smoothstep(-.1,.25,dot(n,normalize(vec3(cos(uLunaF*6.28),.15,sin(uLunaF*6.28))))); float cr=texture2D(uRuido,q*.21+.4).r; c+=vec3(.95,.97,1.05)*(.03+f*(.55+.75*cr))*(1.-uNub.x*.7)*(.15+uEstr); } } c+=vec3(.35,.42,.6)*pow(max(l,0.),260.)*uEstr*.5;
 if(uEstr>.01&&d.y>0.){ vec3 a=floor(d*170.); float h=fract(sin(dot(a,vec3(12.99,78.23,37.72)))*43758.55); if(h>.9955){ vec3 f=fract(d*170.)-.5; float b=smoothstep(.34,.0,length(f)); c+=vec3(.8,.88,1.)*b*b*(.55+.45*sin(uT*(2.+h*5.)+h*90.))*uEstr*smoothstep(0.,.25,d.y)*1.3*(1.-uNub.x); }
  float via=texture2D(uRuido,d.xz*.35+.2).r*exp(-pow(dot(d,normalize(vec3(.6,.35,-.72)))*3.2,2.)); c+=vec3(.10,.11,.17)*via*uEstr*(1.-uNub.x); }
 if(d.y>.012){ vec2 p=d.xz/(d.y+.16)*.21; float n=nub(p), um=1.-uNub.x, k=smoothstep(um*.78+.04,um*.78+.34,n)*smoothstep(.012,.13,d.y); if(k>.004){ vec2 sd=normalize(uSolD.xz+.0001)*.035; float n2=nub(p+sd); float luz=clamp(.62+(n-n2)*2.6,0.,1.4); vec3 som=mix(uCieH,uCieZ,.45)*mix(.78,.42,uNub.w), cl=mix(som,uSolC*.31+uCieH*.42,luz*mix(1.,.35,uNub.w)); cl+=uCieS*pow(max(dot(d,uSolD),0.),7.)*.6*(1.-k*.6); cl+=vec3(.75,.8,1.)*uRayo*n; c=mix(c,cl,k*.94); } }
 vec3 a=mix(uCieH,uCieZ,smoothstep(.0,.5,max(d.y,0.))*.4)+uCieS*pow(max(dot(d,uSolD),0.),5.)*.2; a=mix(a,uBruma.rgb,uBruma.w); float f=mix(smoothstep(.10,-.01,d.y),1.,clamp(uNie.w*60.,0.,1.)*(1.-smoothstep(.1,.9,d.y))); c=mix(c,a,f); c*=1.-uDentro;
 float gr=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(gr),uGris); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
#endif
` }); viste(m);
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 8; escena.add(this.m);
    this._lluvia(escena); this._nubes(escena);
  }
  /** Las nubes del jardín: dibujos gorditos que cruzan despacio (con sol); cuando se nubla, las tapa el manto gris. */
  async _nubes(escena) {
    const n = 30, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), az = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; for (let i = 0; i < n; i++) { const cer = az(i, 2); A.set([(i / n + az(i, 1) * 0.03) * Math.PI * 2, 0.085 + 0.52 * cer * cer, 0.5 + 0.62 * cer + 0.2 * az(i, 4), i], i * 4); }
    g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute("dato", new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
    const un = { uTex: { value: null } }, m = viste(new THREE.ShaderMaterial({ name: "nubes", side: THREE.DoubleSide, depthWrite: false, uniforms: { ...U, ...this.u, ...un }, vertexShader: `attribute vec4 dato; uniform float uT; uniform vec4 uNub; varying vec2 vU; varying float vC; varying vec3 vD; void main(){ float a=dato.x+uT*.00055*(.6+dato.z), e=dato.y; vec3 f=vec3(sin(a)*cos(e),sin(e),cos(a)*cos(e)), r=vec3(cos(a),0.,-sin(a)), u=cross(f,r); if(u.y<0.) u=-u; vec3 d=f+(r*position.x*144.+u*position.y*52.)*.0052*dato.z; vU=vec2(position.x+.5,position.y); vC=mod(dato.w*5.,8.); vD=d; float hay=step(fract(dato.w*.618),.2+uNub.x*.9); vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(d,1.); gl_Position=hay>.5?p.xyww:vec4(2.,2.,2.,1.); }`,
      fragmentShader: `${GLSL.COMUN} uniform sampler2D uTex; uniform vec4 uNub; varying vec2 vU; varying float vC; varying vec3 vD; void main(){ float q=floor(vC+.5); vec2 c=vec2(mod(q,2.),floor(q*.5)); vec2 u=(c+vec2(vU.x,1.-vU.y))/vec2(2.,4.); vec4 t=texture2D(uTex,u); if(t.a<.5) discard; vec3 d=normalize(vD); float l=t.r; vec3 som=mix(uCieH,uCieZ,.5)*.94, cl=min(uSolC*.30+uCieH*.80,vec3(1.)); vec3 k=l>.95?cl:l>.7?mix(som,cl,.62):l>.45?mix(som,cl,.28):som*.93; k+=uCieS*pow(max(dot(d,uSolD),0.),7.)*.35; vec3 a=mix(uCieH,uCieZ,.1); float f=smoothstep(.20,.03,d.y)*.55+clamp(uNie.w*60.,0.,1.)*.9; k=mix(k,mix(a,uBruma.rgb,uBruma.w),clamp(floor(f*6.+trama(gl_FragCoord.xy))/6.,0.,1.)); k=mix(k,vec3(dot(k,vec3(.3,.59,.11))),uGris)*(1.-uDentro); gl_FragColor=vec4(k,1.);
 #include <colorspace_fragment>
}` }));
    this.nub = new THREE.Mesh(g, m); this.nub.frustumCulled = false; this.nub.renderOrder = 8.5; this.nub.visible = false; escena.add(this.nub);
  }
  /** (Sólo en pixel art se dibujan.) */
  async _pideNubes() { if (this._pn) return; this._pn = 1; try { const t = await textura("px/nubes.webp", { mitad: false, mips: false }); t.magFilter = t.minFilter = THREE.NearestFilter; this.nub.material.uniforms.uTex.value = t; this._pn = 2; } catch (e) { this._pn = 0; } }
  /** Cada cuadro: `h` la hora, `reg` lo que pide la región { bruma 0..1, color, cerrado }. */
  paso(dt, h, yo, cam, reg = {}) {
    if (esPixel() && !this._pn) this._pideNubes(); this.nub.visible = esPixel() && this._pn === 2 && U.uDentro.value < 0.9; this.hora = h; const K = { sol: [0.32, 0, 0.3], nublado: [0.78, 0, 0.45], llovizna: [0.9, 0.35, 0.4], lluvia: [0.96, 0.75, 0.55], tormenta: [1, 1, 0.95], nieve: [0.88, 0, 0.35], niebla: [0.7, 0, 0.12], viento: [0.45, 0, 0.9] }[this.clima] || [0.35, 0, 0.3];
    this.nubes = hacia(this.nubes, K[0], 0.12, dt); this.lluvia = hacia(this.lluvia, K[1], 0.18, dt); this.viento = hacia(this.viento, K[2] + 0.08 * Math.sin(U.uT.value * 0.05), 0.2, dt);
    // El sol sale por el este (x+), cruza por el sur y se mete en el mar del oeste.
    const a = ((h - 6.4) / 13) * Math.PI, dia = h > 5.4 && h < 20.4; this.solReal.set(Math.cos(a), Math.sin(a) * 0.86, 0.42 + 0.2 * Math.sin(a)).normalize(); const b = (((h + 24 - 19.2) % 24) / 11.6) * Math.PI; this.luna.set(Math.cos(b), Math.sin(b) * 0.8, 0.5).normalize(); this.u.uLunaF.value = (Date.now() / 864e5 / 29.53) % 1;
    const se = dia ? this.solReal.y : Math.min(-0.12, this.solReal.y), q = tabla(se), cer = this.nubes > 0.6 ? (this.nubes - 0.6) / 0.4 : 0, osc = suave(0.2, 1, this.lluvia) * 0.45, gris = (c, k) => { const g = c[0] * 0.3 + c[1] * 0.5 + c[2] * 0.2; return c.map((v) => mix(v, g, k)); };
    const usaSol = se > -0.03, D = usaSol ? this.solReal : this.luna; U.uSolD.value.copy(D); if (U.uSolD.value.y < 0.1) { U.uSolD.value.y = 0.1; U.uSolD.value.normalize(); }
    const cruce = usaSol ? suave(-0.03, 0.06, se) : suave(-0.03, -0.12, se) * (0.35 + 0.65 * suave(-0.02, 0.25, this.luna.y)), F = q[5] * cruce * (1 - cer * 0.82), z = 1 - osc;
    U.uSolC.value.set(...gris(q[4], cer * 0.6).map((v) => v * F)); U.uCieZ.value.set(...gris(q[1], cer * 0.8).map((v) => v * z * (1 - cer * 0.12))); U.uCieH.value.set(...gris(q[2], cer * 0.75).map((v) => v * z * (1 - cer * 0.2))); U.uCieS.value.set(...q[3].map((v) => v * (1 - cer * 0.92)));
    const am = 1.3 + cer * 0.25 * suave(0, 0.3, se); U.uAmbA.value.set(...gris(q[6], cer * 0.7).map((v) => v * am * z)); U.uAmbB.value.set(...gris(q[7], cer * 0.5).map((v) => v * am * z));
    this.rayo = Math.max(0, this.rayo - dt * 5); if (this.rayo > 0) { const r = this.rayo * (0.6 + 0.4 * Math.sin(U.uT.value * 90)); U.uAmbA.value.addScalar(r * 1.1); U.uCieH.value.addScalar(r * 0.3); } this.u.uRayo.value = this.rayo;
    U.uNoche.value = 1 - suave(-0.1, 0.1, se); this.u.uEstr.value = suave(0.0, -0.22, dia ? this.solReal.y : -0.3) * (1 - cer);
    const t = U.uT.value; this.u.uNub.value.set(this.nubes, t * 0.0011, t * 0.0005, cer * suave(0.1, 0.9, this.lluvia + 0.35)); U.uViento.value.set(0.86, 0.5, this.viento, t); U.uMojado.value = hacia(U.uMojado.value, this.lluvia > 0.15 ? 1 : 0, this.lluvia > 0.15 ? 0.09 : 0.012, dt);
    // La neblina: la del aire (más al amanecer y con lluvia) y la de la región.
    const alba = Math.exp(-(((h - 6.8) / 1.1) ** 2)), nb = this.clima === "niebla" ? 1 : 0; this.bruma = hacia(this.bruma, Math.max(reg.bruma || 0, nb * 0.45, alba * 0.16), 0.5, dt); U.uNie.value.set(0.0011 + this.lluvia * 0.0032 + alba * 0.0012 + nb * 0.004, 4, 0.02, this.bruma ** 2 * 0.06); const bc = U.uBruma.value, H = U.uCieH.value, tc = reg.tono || [1, 1, 1]; bc.set(hacia(bc.x, H.x * 0.86 * tc[0], 2, dt), hacia(bc.y, H.y * 0.9 * tc[1], 2, dt), hacia(bc.z, H.z * 0.92 * tc[2], 2, dt), lim(this.bruma * 1.6));
    // La sombra acompaña a tu monito, de texel en texel (para que no tiemble).
    const s = this.sol, L = U.uSolD.value, fi = this.marco; let R = this.R; if (fi) { /* (Fase 135) La cámara de siempre ve un pedacito: la sombra cubre sólo eso, con el mismo detalle y la cuarta parte del trabajo. */ const ch = fi.r * 1.08 < this.R * (this.chica ? 0.5 : 0.46); if (ch !== !!this.chica) { this.chica = ch; this.Rf = 0; } R = ch ? this.R / 2 : Math.max(R, fi.r); if (!ch) R = this.Rf && R <= this.Rf && R > this.Rf * 0.66 ? this.Rf : R > this.R ? R * 1.12 : R; } else this.chica = false; { const q = s.shadow, l = (this.nivel > 1 ? 2048 : 1024) / (this.chica ? 2 : 1); if (q.mapSize.x !== l) { q.mapSize.set(l, l); q.map?.dispose(); q.map = null; q.needsUpdate = true; } } if (R !== this.Ra) { this.Ra = this.Rf = R; Object.assign(s.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); s.shadow.camera.updateProjectionMatrix(); U.uSomR.value = R; } const r = (R * 2) / s.shadow.mapSize.x; _x.crossVectors(L, _up).normalize(); _y.crossVectors(_x, L); cam.getWorldDirection(_d); _d.y = 0; _d.normalize(); if (fi) _c.set(fi.x, fi.y, fi.z); else _c.copy(yo).addScaledVector(_d, this.R * 0.42); /* (En la cámara de siempre: centrada en lo que se ve, y más grande cuando se abre.) */ const u = Math.round(_c.dot(_x) / r) * r - _c.dot(_x), v = Math.round(_c.dot(_y) / r) * r - _c.dot(_y); _c.addScaledVector(_x, u).addScaledVector(_y, v); s.target.position.copy(_c); s.position.copy(_c).addScaledVector(L, 130); s.target.updateMatrixWorld(); s.updateMatrixWorld();
    this._pasoLluvia(dt, cam);
  }
  /** Las gotas (y los copos): un cubo de aire alrededor de la cámara. */
  _lluvia(escena) {
    const n = this.nivel > 1 ? 2600 : this.nivel > 0 ? 1500 : 800, P = new Float32Array(n * 4 * 3), A = new Float32Array(n * 4 * 2), I = []; for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); for (let k = 0; k < 4; k++) { P.set([x, y, z], (i * 4 + k) * 3); A.set([k & 1 ? 1 : -1, k & 2 ? 1 : 0], (i * 4 + k) * 2); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("esq", new THREE.BufferAttribute(A, 2)); g.setIndex(I); this.uL = { ...U, uCae: { value: 0 }, uQue: { value: 1 }, uNieva: { value: 0 } };
    this.gotas = new THREE.Mesh(g, viste(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.uL, vertexShader: `uniform vec4 uFijo; uniform vec3 uYo; uniform float uCae,uNieva,uT,uCuad; uniform vec4 uViento; attribute vec2 esq; varying vec2 vE; varying float vF; void main(){ vec3 B=vec3(26.,16.,26.); vec3 p=position*B; vec3 cae=vec3(uViento.x*uViento.z*5.,-1.,uViento.y*uViento.z*5.); p.y-=uCae; p.xz+=cae.xz*uCae*mix(.12,.5,uNieva); if(uNieva>.5) p.xz+=vec2(sin(uT+position.y*40.),cos(uT*.8+position.x*40.))*.4; vec3 oc=uFijo.w>.5?uYo+vec3(0.,3.,-2.):cameraPosition; p=mod(p-oc,B)-B*.5+oc; vec3 d=normalize(vec3(cae.x*.12,-1.,cae.z*.12)), v=uFijo.w>.5?-uFijo.xyz:normalize(p-cameraPosition), s=normalize(cross(d,v)); float L=mix(.55,.05,uNieva), a=mix(.006,.03,uNieva);
#ifdef PIXEL
 a=max(a,(uFijo.w>.5?9.:length(p-cameraPosition))*uCuad*mix(.5,.9,uNieva)); L=mix(.42,a*2.,uNieva);
#endif
 vec3 q=p+s*esq.x*a+d*(esq.y-.5)*L*(uNieva>.5?1.2:1.); vE=esq; vF=uFijo.w>.5?1.:1.-smoothstep(9.,13.,length(p-cameraPosition)); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
      fragmentShader: `uniform float uQue,uNieva; uniform vec3 uAmbA,uCieH; varying vec2 vE; varying float vF; void main(){ float a=uNieva>.5?smoothstep(1.,.3,length(vec2(vE.x,vE.y*2.-1.)))*.85:.34*(1.-abs(vE.x))*vE.y;
#ifdef PIXEL
 a=uNieva>.5?.95:.46;
#endif
 gl_FragColor=vec4(mix(uCieH*1.15+.12,vec3(1.),uNieva*.6),a*vF*uQue); #include <colorspace_fragment>\n}`.replace("#include", "\n#include") })));
    this.gotas.frustumCulled = false; this.gotas.visible = false; this.gotas.renderOrder = 30; escena.add(this.gotas);
  }
  _pasoLluvia(dt, cam) { const ni = this.clima === "nieve"; this.nieva = hacia(this.nieva || 0, ni ? 1 : 0, 0.3, dt); const q = Math.max(this.lluvia, this.nieva) * (1 - U.uDentro.value) * (this.techo ? 0 : 1); this.gotas.visible = q > 0.03; this.uL.uCae.value = (this.uL.uCae.value + dt * (ni ? 1.3 : 13)) % 1600; this.uL.uQue.value = q; this.uL.uNieva.value = ni ? 1 : 0; }
}
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
/** Ruido que se repite sin costura, en tres tamaños. */
export function ruidoNubes() {
  const n = 256, D = new Uint8Array(n * n * 4), capa = (sem, base) => { const L = new Float32Array(n * n); let w = 1, s = 0; for (let f = base; f <= 64; f *= 2, w *= 0.55) { const G = Float32Array.from({ length: f * f }, (_, i) => { const x = Math.sin((i + 1) * 127.1 + sem * 311.7 + f * 7.3) * 43758.5453; return x - Math.floor(x); }); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i / n) * f, y = (j / n) * f, a = x | 0, b = y | 0, u = x - a, v = y - b, uu = u * u * (3 - 2 * u), vv = v * v * (3 - 2 * v), g = (p, q) => G[(q % f) * f + (p % f)]; L[j * n + i] += w * mix(mix(g(a, b), g(a + 1, b), uu), mix(g(a, b + 1), g(a + 1, b + 1), uu), vv); } s += w; } return L.map((v) => suave(0.2, 0.8, v / s)); };
  const A = capa(1, 4), B = capa(2, 4), E = capa(3, 8); for (let i = 0; i < n * n; i++) { D[i * 4] = A[i] * 255; D[i * 4 + 1] = B[i] * 255; D[i * 4 + 2] = E[i] * 255; D[i * 4 + 3] = 255; } const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
