/**
 * (Fase 131) EL CIELO, LA HORA Y EL CLIMA del mundo: el sol y la luna dan la vuelta, el color del aire cambia con la hora,
 * las nubes pasan y se cargan cuando va a llover, y cada región trae su propia neblina.
 */
import { THREE, U, GLSL, lim, mix, suave, hacia } from "./base.js";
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
const tabla = (s) => { let i = 0; while (i < T.length - 2 && s > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], t = lim((s - a[0]) / (b[0] - a[0])); return a.map((v, k) => (k === 0 ? s : Array.isArray(v) ? v.map((q, e) => mix(q, b[k][e], t)) : mix(v, b[k], t))); };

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
void main(){ vec3 d=normalize(vD); vec3 c=cieloDe(d); float s=dot(d,uSolR);
 c+=uCieS*smoothstep(.99955,.99985,s)*14.*(1.-uNub.x*.8)*step(-.03,uSolR.y); float l=dot(d,uLunaD); if(l>.9990&&uLunaD.y>-.05){ vec3 X=normalize(cross(uLunaD,vec3(0.,1.,0.))), Y=cross(X,uLunaD); vec2 q=vec2(dot(d,X),dot(d,Y))/.0345; float r=dot(q,q); if(r<1.){ vec3 n=vec3(q,sqrt(1.-r)); float f=smoothstep(-.1,.25,dot(n,normalize(vec3(cos(uLunaF*6.28),.15,sin(uLunaF*6.28))))); float cr=texture2D(uRuido,q*.21+.4).r; c+=vec3(.95,.97,1.05)*(.03+f*(.55+.75*cr))*(1.-uNub.x*.7)*(.15+uEstr); } } c+=vec3(.35,.42,.6)*pow(max(l,0.),260.)*uEstr*.5;
 if(uEstr>.01&&d.y>0.){ vec3 a=floor(d*170.); float h=fract(sin(dot(a,vec3(12.99,78.23,37.72)))*43758.55); if(h>.9955){ vec3 f=fract(d*170.)-.5; float b=smoothstep(.34,.0,length(f)); c+=vec3(.8,.88,1.)*b*b*(.55+.45*sin(uT*(2.+h*5.)+h*90.))*uEstr*smoothstep(0.,.25,d.y)*1.3*(1.-uNub.x); }
  float via=texture2D(uRuido,d.xz*.35+.2).r*exp(-pow(dot(d,normalize(vec3(.6,.35,-.72)))*3.2,2.)); c+=vec3(.10,.11,.17)*via*uEstr*(1.-uNub.x); }
 if(d.y>.012){ vec2 p=d.xz/(d.y+.16)*.21; float n=nub(p), um=1.-uNub.x, k=smoothstep(um*.78+.04,um*.78+.34,n)*smoothstep(.012,.13,d.y); if(k>.004){ vec2 sd=normalize(uSolD.xz+.0001)*.035; float n2=nub(p+sd); float luz=clamp(.62+(n-n2)*2.6,0.,1.4); vec3 som=mix(uCieH,uCieZ,.45)*mix(.78,.42,uNub.w), cl=mix(som,uSolC*.31+uCieH*.42,luz*mix(1.,.35,uNub.w)); cl+=uCieS*pow(max(dot(d,uSolD),0.),7.)*.6*(1.-k*.6); cl+=vec3(.75,.8,1.)*uRayo*n; c=mix(c,cl,k*.94); } }
 vec3 a=mix(uCieH,uCieZ,smoothstep(.0,.5,max(d.y,0.))*.4)+uCieS*pow(max(dot(d,uSolD),0.),5.)*.2; a=mix(a,uBruma.rgb,uBruma.w); float f=mix(smoothstep(.10,-.01,d.y),1.,clamp(uNie.w*60.,0.,1.)*(1.-smoothstep(.1,.9,d.y))); c=mix(c,a,f); c*=1.-uDentro;
 float gr=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(gr),uGris); gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
    this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 8; escena.add(this.m);
    this._lluvia(escena);
  }
  /** Cada cuadro: `h` la hora, `reg` lo que pide la región { bruma 0..1, color, cerrado }. */
  paso(dt, h, yo, cam, reg = {}) {
    this.hora = h; const K = { sol: [0.32, 0, 0.3], nublado: [0.78, 0, 0.45], llovizna: [0.9, 0.35, 0.4], lluvia: [0.96, 0.75, 0.55], tormenta: [1, 1, 0.95], nieve: [0.88, 0, 0.35], niebla: [0.7, 0, 0.12], viento: [0.45, 0, 0.9] }[this.clima] || [0.35, 0, 0.3];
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
    const s = this.sol, r = (this.R * 2) / s.shadow.mapSize.x, L = U.uSolD.value; _x.crossVectors(L, _up).normalize(); _y.crossVectors(_x, L); cam.getWorldDirection(_d); _d.y = 0; _d.normalize(); _c.copy(yo).addScaledVector(_d, this.R * 0.42); const u = Math.round(_c.dot(_x) / r) * r - _c.dot(_x), v = Math.round(_c.dot(_y) / r) * r - _c.dot(_y); _c.addScaledVector(_x, u).addScaledVector(_y, v); s.target.position.copy(_c); s.position.copy(_c).addScaledVector(L, 130); s.target.updateMatrixWorld(); s.updateMatrixWorld();
    this._pasoLluvia(dt, cam);
  }
  /** Las gotas (y los copos): un cubo de aire alrededor de la cámara. */
  _lluvia(escena) {
    const n = this.nivel > 1 ? 2600 : this.nivel > 0 ? 1500 : 800, P = new Float32Array(n * 4 * 3), A = new Float32Array(n * 4 * 2), I = []; for (let i = 0; i < n; i++) { const x = Math.random(), y = Math.random(), z = Math.random(); for (let k = 0; k < 4; k++) { P.set([x, y, z], (i * 4 + k) * 3); A.set([k & 1 ? 1 : -1, k & 2 ? 1 : 0], (i * 4 + k) * 2); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("esq", new THREE.BufferAttribute(A, 2)); g.setIndex(I); this.uL = { ...U, uCae: { value: 0 }, uQue: { value: 1 }, uNieva: { value: 0 } };
    this.gotas = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.uL, vertexShader: `uniform float uCae,uNieva,uT; uniform vec4 uViento; attribute vec2 esq; varying vec2 vE; varying float vF; void main(){ vec3 B=vec3(26.,16.,26.); vec3 p=position*B; vec3 cae=vec3(uViento.x*uViento.z*5.,-1.,uViento.y*uViento.z*5.); p.y-=uCae; p.xz+=cae.xz*uCae*mix(.12,.5,uNieva); if(uNieva>.5) p.xz+=vec2(sin(uT+position.y*40.),cos(uT*.8+position.x*40.))*.4; p=mod(p-cameraPosition,B)-B*.5+cameraPosition; vec3 d=normalize(vec3(cae.x*.12,-1.,cae.z*.12)), v=normalize(p-cameraPosition), s=normalize(cross(d,v)); float L=mix(.55,.05,uNieva), a=mix(.006,.03,uNieva); vec3 q=p+s*esq.x*a+d*(esq.y-.5)*L*(uNieva>.5?1.2:1.); vE=esq; vF=1.-smoothstep(9.,13.,length(p-cameraPosition)); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
      fragmentShader: `uniform float uQue,uNieva; uniform vec3 uAmbA,uCieH; varying vec2 vE; varying float vF; void main(){ float a=uNieva>.5?smoothstep(1.,.3,length(vec2(vE.x,vE.y*2.-1.)))*.85:.34*(1.-abs(vE.x))*vE.y; gl_FragColor=vec4(mix(uCieH*1.15+.12,vec3(1.),uNieva*.6),a*vF*uQue); #include <colorspace_fragment>\n}`.replace("#include", "\n#include") }));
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
