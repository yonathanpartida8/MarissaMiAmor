/**
 * (Fase 131) EL AIRE: polen y polvo en la luz, hojas que caen, luciérnagas que prenden y apagan, jirones de neblina entre los árboles,
 * el resplandor de faroles y faros, y las nubecitas (polvo al correr, agua al pisar, humo, chispas). Casi todo lo mueve la tarjeta gráfica.
 */
import { THREE, U, GLSL, lim, mix, suave, hacia, viste } from "./base.js";
const FIN = "\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n";
const mat = (o) => viste(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...o, uniforms: { ...U, ...(o.uniforms || {}) } }));
const cuadro = (n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = n; return g; };

/** Resplandores: el halo de lo que alumbra. Se ven a través de la neblina y crecen tantito a lo lejos. */
export class Halos {
  constructor(escena, n = 160) {
    this.n = n; this.A = new Float32Array(n * 4); this.B = new Float32Array(n * 4); const g = (this.g = cuadro(n)); this.a = new THREE.InstancedBufferAttribute(this.A, 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(this.B, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute("donde", this.a); g.setAttribute("tinte", this.b);
    this.m = new THREE.Mesh(g, mat({ blending: THREE.AdditiveBlending, vertexShader: `uniform vec4 uFijo; attribute vec4 donde, tinte; varying vec2 vE; varying vec3 vT; void main(){ vE=position.xy; vec4 v=viewMatrix*vec4(donde.xyz,1.); bool fi=uFijo.w>.5; float d=fi?9.:-v.z, s=donde.w*(1.+d*.012)*smoothstep(.3,3.4,d); if(fi) v.z+=.6; else v.xyz*=1.-min(.6,d*.2)/max(d,.01); v.xy+=position.xy*s; vT=tinte.rgb*tinte.a*smoothstep(.2,1.2,d); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vE; varying vec3 vT; void main(){ float r=length(vE); if(r>1.) discard;
#ifdef PIXEL
 { float l=r<.09?.55:r<.19?.28:r<.36?.13:r<.58?.05:0.; if(l<=0.) discard; gl_FragColor=vec4(pow(min(vT,vec3(1.)),vec3(.4545))*l,1.); return; }
#endif
 float a=pow(1.-r,3.2)*.55+pow(max(1.-r*3.4,0.),2.)*1.1; gl_FragColor=vec4(vT*a,1.);${FIN}}` })); this.m.frustumCulled = false; this.m.renderOrder = 20; escena.add(this.m); this.k = 0;
  }
  empieza() { this.k = 0; }
  pon(x, y, z, s, r, g, b, a) { if (this.k >= this.n || a < 0.01) return; const i = this.k++ * 4; this.A[i] = x; this.A[i + 1] = y; this.A[i + 2] = z; this.A[i + 3] = s; this.B[i] = r; this.B[i + 1] = g; this.B[i + 2] = b; this.B[i + 3] = a; }
  acaba() { this.g.instanceCount = this.k; this.m.visible = this.k > 0; this.a.needsUpdate = this.b.needsUpdate = true; }
}

/** Lo que flota alrededor de la cámara: polen, hojas y luciérnagas. */
export class Aire {
  constructor(escena, nivel, T) {
    this.T = T; const un = (this.u = { uPol: { value: 0 }, uHoj: { value: 0 }, uLuc: { value: 0 }, uCaja: { value: new THREE.Vector3(26, 9, 26) } }), n1 = nivel > 1 ? 420 : nivel > 0 ? 260 : 130, sem = (g, n) => { const A = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) A[i] = Math.random(); g.setAttribute("sem", new THREE.InstancedBufferAttribute(A, 4)); return g; };
    const env = "vec3 envuelve(vec3 p, vec3 B){ return mod(p-ojoC(),B)-B*.5+ojoC(); }";
    this.polen = new THREE.Mesh(sem(cuadro(n1), n1), mat({ uniforms: un, vertexShader: `${GLSL.COMUN}${GLSL.VIENTO} attribute vec4 sem; uniform float uPol; uniform vec3 uCaja; varying vec2 vE; varying float vF; ${env} void main(){ vE=position.xy; vec3 p=sem.xyz*uCaja*1.; p+=vec3(uViento.x,.0,uViento.y)*uViento.z*uT*.9+vec3(sin(uT*.4+sem.w*40.),sin(uT*.31+sem.x*50.)*.6,cos(uT*.37+sem.y*40.))*.5; p=envuelve(p,uCaja); float d=distance(p,ojoC()); float co=texture2D(uCopa,p.xz/1920.+.5).r; vF=uPol*smoothstep(.6,2.5,d)*smoothstep(13.,8.,d)*(.35+.65*sin(uT*1.7+sem.w*80.)*sin(uT*.9+sem.w*30.))*mix(.7,1.2,co); vec4 v=viewMatrix*vec4(p,1.); float s=.009+.012*sem.w;
#ifdef PIXEL
 s=max(s,d*uCuad*.55);
#endif
 v.xy+=position.xy*s; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform vec3 uSolC,uAmbA; varying vec2 vE; varying float vF; void main(){ float a=smoothstep(1.,.1,length(vE))*vF;
#ifdef PIXEL
 if(vF<.22) discard; a=.8;
#endif
 if(a<.01) discard; gl_FragColor=vec4(uSolC*.42+uAmbA*.5,a*.75);${FIN}}` }));
    const n2 = nivel > 1 ? 90 : nivel > 0 ? 60 : 26; this.hojas = new THREE.Mesh(sem(cuadro(n2), n2), mat({ uniforms: un, side: THREE.DoubleSide, transparent: false, depthWrite: true, vertexShader: `${GLSL.COMUN}${GLSL.VIENTO} attribute vec4 sem; uniform float uHoj; varying vec2 vE; varying float vS; varying vec3 vC; ${env} void main(){ vE=position.xy; vec3 B=vec3(24.,11.,24.); vec3 p=sem.xyz*B; float t=uT*(.55+.5*sem.w); p.y-=t*(.75+.4*sem.x); p.xz+=uViento.xy*uViento.z*t*2.4+vec2(sin(t*1.9+sem.w*30.),cos(t*1.6+sem.x*30.))*.7; p=envuelve(p,B); float d=distance(p,ojoC()); float co=texture2D(uCopa,p.xz/1920.+.5).r; float si=step(sem.w,uHoj*smoothstep(.12,.5,co)); float a=t*2.6+sem.x*20., b=t*1.9+sem.y*20.; vec3 X=vec3(cos(a),sin(a)*.6,sin(b)*.5), Y=vec3(-sin(a)*.5,.4+.5*sin(b),cos(b)); p+=(X*position.x*.035+Y*position.y*.055)*si; vS=.55+.45*normalize(cross(X,Y)).y; vC=mix(vec3(.36,.30,.08),mix(vec3(.45,.2,.05),vec3(.22,.33,.08),step(.6,sem.z)),step(.35,sem.x)); gl_Position=si>.5&&d>.8?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.); }`,
      fragmentShader: `uniform vec3 uSolC,uAmbA; varying vec2 vE; varying float vS; varying vec3 vC; void main(){ float w=(1.-vE.y*vE.y)*.8; if(abs(vE.x)>w) discard; vec3 c=vC*(1.-.35*smoothstep(.12,.0,abs(vE.x))); gl_FragColor=vec4(c*(uAmbA*.9+uSolC*.22*abs(vS)),1.);${FIN}}` }));
    const n3 = nivel > 1 ? 150 : nivel > 0 ? 100 : 50; this.luci = new THREE.Mesh(sem(cuadro(n3), n3), mat({ uniforms: un, blending: THREE.AdditiveBlending, vertexShader: `${GLSL.COMUN}${GLSL.VIENTO} attribute vec4 sem; uniform float uLuc; varying vec2 vE; varying float vF; ${env} void main(){ vE=position.xy; vec3 B=vec3(44.,4.,44.); vec3 p=vec3(sem.x*B.x,0.,sem.z*B.z); p.xz+=vec2(sin(uT*.23+sem.w*50.)+.6*sin(uT*.61+sem.x*30.),cos(uT*.19+sem.y*50.)+.6*cos(uT*.53+sem.z*30.))*1.6; p=envuelve(p,B); float h=texture2D(uAltL,(p.xz+961.)/1922.).r; p.y=h+.35+1.7*sem.y+.35*sin(uT*.7+sem.w*20.); float d=distance(p,ojoC()), s=fract(uT*(.13+.1*sem.z)+sem.w); vF=smoothstep(0.,.08,s)*smoothstep(.42,.12,s)*uLuc*step(sem.w,uLuc+.15)*smoothstep(22.,14.,d)*step(.3,h); vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*(.05+.05*vF+d*.002); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vE; varying float vF; void main(){ float r=length(vE); if(r>1.||vF<.01) discard;
#ifdef PIXEL
 gl_FragColor=vec4((r<.3?vec3(.95,1.,.55):r<.62?vec3(.26,.42,.06):vec3(.07,.12,.02))*vF*1.2,1.); return;
#endif
 float a=pow(1.-r,3.)*.5+pow(max(1.-r*3.2,0.),1.5)*2.2; gl_FragColor=vec4(vec3(.72,1.,.22)*a*vF,1.);${FIN}}` }));
    /* Los jirones de neblina: anchos, bajitos y suaves; aparecen cuando la región trae bruma. */
    const n4 = nivel > 1 ? 34 : nivel > 0 ? 22 : 12; this.jir = new THREE.Mesh(sem(cuadro(n4), n4), mat({ uniforms: un, vertexShader: `${GLSL.COMUN} attribute vec4 sem; varying vec2 vE; varying float vF,vS; void main(){ vE=position.xy; vec2 B=vec2(74.); vec2 q=sem.xz*B+uViento.xy*uT*(.35+uViento.z)*(.6+.8*sem.w); q=mod(q-ojoC().xz,B)-B*.5+ojoC().xz; float h=texture2D(uAltL,(q+961.)/1922.).r; vec3 p=vec3(q.x,h+.9+sem.y*1.3,q.y); float d=distance(p,ojoC()); vS=sem.w; vF=uBruma.w*smoothstep(3.,10.,d)*smoothstep(37.,24.,d)*(.45+.55*sin(uT*.17+sem.w*40.)); vec4 v=viewMatrix*vec4(p,1.); v.xy+=position.xy*vec2(7.+5.*sem.w,1.7+1.2*sem.y); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `uniform sampler2D uRuido; uniform float uT; uniform vec4 uBruma; varying vec2 vE; varying float vF,vS; void main(){ float r=length(vE); float n=texture2D(uRuido,vE*vec2(.13,.05)+vS*3.+uT*.004).r; float a=smoothstep(1.,.15,r)*smoothstep(.3,.72,n)*vF*.42;
#ifdef PIXEL
 a=floor(a*9.+.5)/9.;
#endif
 if(a<.004) discard; gl_FragColor=vec4(uBruma.rgb*1.12,a);${FIN}}` }));
    for (const m of [this.polen, this.hojas, this.luci, this.jir]) { m.frustumCulled = false; m.renderOrder = 18; escena.add(m); }
  }
  /** reg: { bosque 0..1, campo 0..1 }, noche 0..1 */
  paso(dt, reg, noche, lluvia, dentro) { const u = this.u, f = 1 - dentro; u.uPol.value = hacia(u.uPol.value, f * (1 - lluvia) * (1 - noche * 0.85) * (0.45 + 0.55 * reg.bosque), 1, dt); u.uHoj.value = hacia(u.uHoj.value, f * reg.bosque * (0.35 + U.uViento.value.z), 0.8, dt); u.uLuc.value = hacia(u.uLuc.value, f * noche * (1 - lluvia) * Math.min(1, reg.bosque * 0.9 + reg.campo * 0.45), 0.5, dt); this.polen.visible = u.uPol.value > 0.03; this.hojas.visible = u.uHoj.value > 0.03; this.luci.visible = u.uLuc.value > 0.02; this.jir.visible = f > 0.5 && U.uBruma.value.w > 0.03; }
}

/** Nubecitas que nacen y se van: polvo, gotas, humo, chispas, vapor, espuma, plumas. */
const CLASES = { sangre: { c: [0.56, 0.03, 0.05], a: 0.95, v: 0.75, s: [0.04, 0.03], g: 9, sube: 1.1, luz: 1 }, dulceA: { c: [0.95, 0.2, 0.45], a: 1, v: 1.6, s: [0.06, 0.06], g: 7, sube: 1.8, luz: 1 }, dulceB: { c: [1, 0.78, 0.15], a: 1, v: 1.6, s: [0.06, 0.06], g: 7, sube: 1.8, luz: 1 }, dulceC: { c: [0.15, 0.65, 0.85], a: 1, v: 1.6, s: [0.06, 0.06], g: 7, sube: 1.8, luz: 1 }, vidrio: { c: [0.78, 0.9, 0.95], a: 0.95, v: 1.1, s: [0.05, 0.04], g: 9, sube: 1.4, luz: 1 }, polvo: { c: [0.62, 0.54, 0.42], a: 0.34, v: 0.9, s: [0.12, 0.55], g: -0.1, sube: 0.35, luz: 1 }, gota: { c: [0.8, 0.92, 1], a: 0.75, v: 0.55, s: [0.035, 0.02], g: 9, sube: 2, luz: 1 }, humo: { c: [0.6, 0.6, 0.62], a: 0.2, v: 4.5, s: [0.25, 1.7], g: -0.25, sube: 0.7, luz: 1 }, chispa: { c: [1, 0.55, 0.16], a: 1, v: 0.9, s: [0.018, 0.006], g: -0.8, sube: 0.9, luz: 0, suma: 1 }, vaho: { c: [0.85, 0.9, 0.95], a: 0.13, v: 2.2, s: [0.3, 1.3], g: 0, sube: 0.15, luz: 1 }, arena: { c: [0.86, 0.76, 0.56], a: 0.55, v: 0.5, s: [0.05, 0.16], g: 3, sube: 0.7, luz: 1 }, hoja: { c: [0.42, 0.33, 0.12], a: 0.9, v: 1.1, s: [0.05, 0.045], g: 1.6, sube: 1, luz: 1 }, sombra: { c: [0.02, 0.02, 0.035], a: 0.55, v: 1.8, s: [0.2, 1.1], g: -0.1, sube: 0.25, luz: 0 }, luz: { c: [0.75, 0.88, 1], a: 0.8, v: 2, s: [0.03, 0.01], g: -0.15, sube: 0.3, luz: 0, suma: 1 }, estela: { c: [0.9, 0.95, 1], a: 0.4, v: 1.6, s: [0.25, 1.1], g: 0, sube: 0, luz: 1 } };
export class Nubecitas {
  constructor(escena, n = 220) {
    this.L = []; this.max = n; const g = (this.g = cuadro(0)); this.A = new Float32Array(n * 4); this.B = new Float32Array(n * 4); this.a = new THREE.InstancedBufferAttribute(this.A, 4).setUsage(THREE.DynamicDrawUsage); this.b = new THREE.InstancedBufferAttribute(this.B, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute("donde", this.a); g.setAttribute("tinte", this.b);
    this.m = new THREE.Mesh(g, mat({ premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: `uniform vec4 uFijo; uniform float uCuad; attribute vec4 donde, tinte; varying vec2 vE; varying vec4 vT; void main(){ vE=position.xy; vec4 v=viewMatrix*vec4(donde.xyz,1.); float s=donde.w;
#ifdef PIXEL
 s=max(s,(uFijo.w>.5?9.:-v.z)*uCuad*.6);
#endif
 v.xy+=position.xy*s; if(uFijo.w>.5) v.z+=s+.1; vT=tinte; gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 vE; varying vec4 vT; void main(){ float r=length(vE); if(r>1.) discard; float a=smoothstep(1.,.1,r)*abs(vT.a);
#ifdef PIXEL
 r*=1.+.15*sin(atan(vE.y,vE.x)*5.+vT.g*37.); if(r>1.) discard; a=(r<.6?1.:.55)*floor(min(abs(vT.a)*1.25,1.)*5.+.5)/5.; if(a<.05) discard;
#endif
 gl_FragColor=vec4(vT.rgb*(vT.a<0.?1.:vE.y>.15?1.06:vE.y<-.45?.8:.94),1.);${FIN} gl_FragColor=vec4(gl_FragColor.rgb*a,vT.a<0.?0.:a); }` })); this.m.frustumCulled = false; this.m.renderOrder = 19; escena.add(this.m);
  }
  suelta(clase, x, y, z, n = 1, { esp = 0.15, vx = 0, vy = 0, vz = 0, k = 1, osc = 0 } = {}) { const c = CLASES[clase]; if (!c) return; for (let i = 0; i < n; i++) { if (this.L.length >= this.max) this.L.shift(); const q = () => Math.random() - 0.5; this.L.push({ c, x: x + q() * esp * 2, y: y + Math.random() * esp * 0.5, z: z + q() * esp * 2, vx: vx + q() * c.sube * 1.2, vy: vy + c.sube * (0.4 + Math.random() * 0.8), vz: vz + q() * c.sube * 1.2, t: 0, v: c.v * (0.7 + Math.random() * 0.6), k: k * (0.75 + Math.random() * 0.5), osc }); } }
  paso(dt) {
    const V = U.uViento.value, so = U.uSolC.value, am = U.uAmbA.value; let k = 0; this.L = this.L.filter((p) => (p.t += dt / p.v) < 1); for (const p of this.L) { const c = p.c, t = p.t; p.vy -= c.g * dt; const a = c.luz && c.g < 1 ? 0.6 : 0.1; p.vx += (V.x * V.z * 1.6 - p.vx) * a * dt; p.vz += (V.y * V.z * 1.6 - p.vz) * a * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const i = k++ * 4, l = c.luz ? [am.x * 0.8 + so.x * 0.3, am.y * 0.8 + so.y * 0.3, am.z * 0.8 + so.z * 0.3].map((v) => v * (1 - p.osc)) : [1, 1, 1]; this.A[i] = p.x; this.A[i + 1] = p.y; this.A[i + 2] = p.z; this.A[i + 3] = mix(c.s[0], c.s[1], t) * p.k; const al = c.a * suave(0, 0.12, t) * (1 - t) ** 1.2; this.B[i] = c.c[0] * l[0]; this.B[i + 1] = c.c[1] * l[1]; this.B[i + 2] = c.c[2] * l[2]; this.B[i + 3] = c.suma ? -al : al; }
    this.g.instanceCount = k; this.m.visible = k > 0; if (k) this.a.needsUpdate = this.b.needsUpdate = true;
  }
}
