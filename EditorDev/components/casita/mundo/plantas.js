/**
 * (Fase 131) LO VERDE: los árboles (de cerca con todas sus ramas, de lejos una estampa que gira contigo), los arbustos, helechos y
 * flores según dónde crecen, y el pasto que te rodea y se aplasta cuando pasas. Todo se mece con las mismas ráfagas.
 */
import { THREE, U, tela, malla, modelo, textura, json, bin, Reparto, lim, mix, suave, respira, esPixel } from "./base.js";
import { ARBOLES, PIEDRAS, SIEMBRA, azar, MEDIO } from "./trazo.js";

export class Plantas {
  async cargar(nivel) {
    this.nivel = nivel; const [tm, si] = await Promise.all([textura("matas.webp"), bin("siembra.bin"), this._trae()]); this.tm = tm; const D = new DataView(si); this.siembra = []; for (let i = 0; i + 8 <= si.byteLength; i += 8) this.siembra.push([D.getInt16(i, true) / 32, D.getInt16(i + 2, true) / 32, D.getUint8(i + 4), (D.getUint8(i + 5) / 256) * Math.PI * 2, D.getUint16(i + 6, true) / 1024]);
    return this;
  }
  /** Lo que pide cada estilo: el realista, sus modelos; el de pixel art, sus dibujos. */
  async _trae() {
    if (esPixel()) { if (!this.jp) { const [j, t, m] = await Promise.all([json("px/arboles.json"), textura("px/arboles.webp", { mitad: false }), json("px/matas.json")]); t.magFilter = THREE.NearestFilter; this.tp = t; this.jmP = m; this.jp = j; } this.jm = this.jmP; }
    else { if (!this.ga) { const [g, t, m] = await Promise.all([modelo("arboles.glb"), textura("arboles.webp"), json("matas.json")]); this.ta = t; this.jmR = m; this.info = g._info; this.ga = g; } this.jm = this.jmR; }
  }
  /** Siembra los árboles del estilo que toca (los del otro, si ya se hicieron, sólo se esconden). */
  _siembra() { if (esPixel()) { if (!this.pxA) this._dibujos(this.escena); } else if (!this.bosque) this._modelos(this.escena, this.render); const p = esPixel(); if (this.pxA) this.pxA.visible = p; if (this.bosque) { this.bosque.visible = !p; this.est.visible = !p; if (p) for (const k in this.bosque.mallas) for (const m of this.bosque.mallas[k]) m.visible = false; } this._v = null; }
  /** Cambió el estilo. */
  async viste() { await this._trae(); if (!this.escena || !this.ultM) return; this._siembra(); this.cache.clear(); this.ultM.set(1e9, 0); }
  async armar(escena, T, render) {
    this.T = T; this.escena = escena; this.render = render; this.lista = []; this.piedras = []; this.choques = [];
    for (const [x, z, t, g, e] of this.siembra) { const k = SIEMBRA[t], y = T.alto(x, z); if (t < ARBOLES.length) { this.lista.push([x, y - 0.12, z, g, e, t]); this.choques.push([x, z, (/palma|seco/.test(k) ? 0.22 : /viejo/.test(k) ? 0.6 : 0.36) * e]); } else this.piedras.push([k, x, y, z, g, e]); }
    for (const q of this.extra || []) this.planta(...q); this.extra = null; this._pasto(escena); this._matas(escena); this._siembra(); this.siembra = null;
  }
  _modelos(escena, render) {
    const mat = (this.mat = tela({ nombre: "arbol", hoyo: 1.45, mapa: this.ta, alfa: 0.42, col: true, doble: true, hoja: true, vmun: "w.xyz=mecer(w.xyz,O,vC.r,vC.g,1.15);", falb: "float ho=smoothstep(.02,.16,vC.r)*smoothstep(-.01,.05,alb.g-alb.r*.92); alb.g=mix(alb.g,min(alb.g,max(alb.r,alb.b)*1.42+.012),ho); alb=mix(alb,alb*vec3(.92,1.12,.80),ho); ao=mix(.42,1.,vC.b); trans=ho*.55; copa*=1.-smoothstep(2.5,10.,vAlto); alb*=1.12; { float lc=lejosDe(vP); if(lc<3.2&&azar21(floor(gl_FragCoord.xy))>smoothstep(.9,3.2,lc)) discard; }" }));
    const tipos = {}; for (const k of ARBOLES) tipos[k] = { geos: [this.ga[k + "@0"], this.ga[k + "@1"]], lejos: [30, 74], radio: this.info[k].rad, alto: this.info[k].alto };
    this.bosque = new Reparto(escena, mat, tipos, { ama: 22 }); for (const [x, y, z, g, e, t] of this.lista) this.bosque.pon(ARBOLES[t], x, y, z, g, e); this.bosque.listo(); this._estampas(escena, render);
  }
  /** Una mata puesta a mano (setos, arriates, macetas del pueblo). */
  mata(k, x, z, tam = 1, y = null) { const c = Math.floor(x / 6) * 4096 + Math.floor(z / 6); this.fijas ||= new Map(); if (!this.fijas.has(c)) this.fijas.set(c, []); this.fijas.get(c).push([k, x, z, tam, y]); this.cache?.delete(c); this.ultM?.set(1e9, 0); }
  /** Un árbol que no viene en el mapa (los del patio, los del pueblo). `px`: el del jardín que le toca en pixel art y su tamaño. */
  planta(k, x, z, g = 0, e = 1, y = null, px = null) { if (!this.T) { (this.extra ||= []).push([k, x, z, g, e, y, px]); return; } const t = ARBOLES.indexOf(k), h = (y ?? this.T.alto(x, z)) - 0.1; this.bosque?.pon(k, x, h, z, g, e); this.lista.push([x, h, z, g, e, t, px]); this.choques.push([x, z, 0.34 * e]); }

  /* ── De lejos: una estampa por árbol, retratada al cargar desde tres lados ── */
  _estampas(escena, render) {
    const V = 3, CO = 9, w = 112, h = 168, FI = Math.ceil((ARBOLES.length * V) / CO), W = CO * w, Hh = FI * h, rt = new THREE.WebGLRenderTarget(W, Hh, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, depthBuffer: true }), es = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: this.ta } }, vertexShader: "attribute vec3 color; varying vec2 vU; varying vec3 vC; void main(){ vU=uv; vC=color; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "uniform sampler2D map; varying vec2 vU; varying vec3 vC; void main(){ vec4 t=texture2D(map,vU); if(t.a<.35) discard; vec3 a=t.rgb; float ho=smoothstep(.02,.16,vC.r)*smoothstep(-.01,.05,a.g-a.r*.92); a=mix(a,a*vec3(.92,1.12,.80),ho); gl_FragColor=vec4(sqrt(clamp(a*1.12*mix(.42,1.,vC.b),0.,1.)),1.); }" });
    const me = new THREE.Mesh(new THREE.BufferGeometry(), mat); me.frustumCulled = false; es.add(me); const vp = new THREE.Vector4(); render.getViewport(vp); const antes = render.getRenderTarget(), ac = render.autoClear, tone = render.toneMapping; render.toneMapping = THREE.NoToneMapping; render.setRenderTarget(rt); render.setClearColor(0x4a5230, 0); render.autoClear = true; rt.viewport.set(0, 0, W, Hh); rt.scissorTest = false; render.clear(); render.autoClear = false; const M = [];
    ARBOLES.forEach((k, t) => { const i = this.info[k], r = i.rad * 1.12, a = i.alto * 1.03; M.push(r, a); me.geometry = this.ga[k + "@0"]; cam.left = -r; cam.right = r; cam.top = a; cam.bottom = -0.02 * a; cam.updateProjectionMatrix(); for (let v = 0; v < V; v++) { const c = t * V + v, g = (v / V) * Math.PI * 2; rt.viewport.set((c % CO) * w, ((c / CO) | 0) * h, w, h); render.setRenderTarget(rt); cam.position.set(Math.sin(g) * 90, 0, Math.cos(g) * 90); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); render.render(es, cam); } });
    render.setRenderTarget(antes); render.setViewport(vp); render.autoClear = ac; render.toneMapping = tone; mat.dispose(); this.rt = rt;
    const n = this.lista.length, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), B = new Float32Array(n * 2); this.lista.forEach(([x, y, z, gi, e, t], i) => { A.set([x, y, z, e], i * 4); B.set([t, gi], i * 2); });
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute("donde", new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute("cual", new THREE.InstancedBufferAttribute(B, 2)); g.instanceCount = n;
    this.uE = { uMed: { value: Array.from({ length: ARBOLES.length }, (_, i) => new THREE.Vector2(M[i * 2], M[i * 2 + 1])) }, uDesde: { value: 70 }, uTex: { value: rt.texture } };
    const m = malla(g, tela({ nombre: "estampas", hoyo: 1.45, sinSombra: true, sombra: false, doble: true, hoja: true, uniforms: this.uE, vpre: `attribute vec4 donde; attribute vec2 cual; uniform vec2 uMed[${ARBOLES.length}]; uniform float uDesde; varying float vD; varying vec3 vR;`,
      vloc: `vec3 dv=uFijo.w>.5?vec3(0.,0.,-1.):donde.xyz-cameraPosition; float di=uFijo.w>.5?200.:length(dv); vec2 md=uMed[int(cual.x)]*donde.w; vD=di;`,
      vmun: `if(di<uDesde-9.){ w=vec4(0.,-9999.,0.,1.); } else { vec2 f=normalize(dv.xz); vec3 R=vec3(-f.y,0.,f.x); vR=R; float an=atan(-f.x,-f.y)-cual.y, vi=mod(floor(an/2.0944+.5),3.); float ce=cual.x*3.+vi, co=mod(ce,9.), fi=floor(ce/9.+.001); vUv=(vec2(co,fi)+vec2(uv.x*.96+.02,uv.y*.97+.015))/vec2(9.,${FI}.); w=vec4(donde.xyz+R*position.x*md.x+vec3(0.,(position.y*1.02-.02)*md.y,0.),1.); float g=rafaga(donde.xz)*uViento.z*position.y*position.y; w.xz+=uViento.xy*g*.5; N=normalize(-vec3(f.x,0.,f.y)+vec3(0.,.55,0.)+R*position.x*.9); vAlto=position.y; }`,
      fpre: "uniform sampler2D uTex; uniform float uDesde; varying float vD; varying vec3 vR;", falb: `vec4 e=texture2D(uTex,vUv); a=e.a; if(a<.4) discard; e.rgb/=a; float en=smoothstep(uDesde-9.,uDesde,vD); if(en<.999&&azar21(floor(gl_FragCoord.xy))>en) discard; alb=e.rgb*e.rgb*.8; trans=.2; copa*=1.-smoothstep(.15,.55,vAlto); ao=.55+.45*vAlto;` }), { sombra: false, recibe: false }); m.frustumCulled = false; m.renderOrder = 4; escena.add(m); this.est = m;
  }

  /* ── En pixel art: cada árbol es un dibujo (con la misma técnica y paleta que los del jardín) que siempre te da la cara ── */
  _dibujos(escena) {
    const J = this.jp, n = this.lista.length, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), B = new Float32Array(n * 4), C = new Float32Array(n * 4);
    this.lista.forEach(([x, y, z, gi, e, t, px], i) => { const q = J.t[px ? px[0] : ARBOLES[t]], es = px ? px[1] : e, v = q.v[Math.floor(azar(x * 3.1, z * 2.7, 5) * q.v.length)]; A.set([x, y, z, azar(x, z, 9)], i * 4); B.set(v, i * 4); C.set([q.w * es, q.h * es, azar(x * 1.7, z, 3) < 0.5 ? -1 : 1, px ? 1 : 0], i * 4); });
    g.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0], 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute("donde", new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute("celda", new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute("mide", new THREE.InstancedBufferAttribute(C, 4)); g.instanceCount = n;
    for (const k of ["donde", "celda", "mide"]) g.attributes[k].setUsage(THREE.DynamicDrawUsage); { /* (Fase 135) por cuadras de 32 m, para mandar sólo los que se alcanzan a ver */ const Q = new Map(); for (let i = 0; i < n; i++) { const c = Math.floor(A[i * 4] / 32) * 4096 + Math.floor(A[i * 4 + 2] / 32); let L = Q.get(c); if (!L) Q.set(c, (L = [])); L.push(i); } this.arD = { A: A.slice(), B: B.slice(), C: C.slice(), Q, n, todo: true }; }
    const m = malla(g, tela({ nombre: "dibujos", hoyo: 1.45, sinSombra: true, doble: true, hoja: true, uniforms: { uTex: { value: this.tp }, uTam: { value: new THREE.Vector2(J.w, J.h) } }, vpre: "attribute vec4 donde, celda, mide; varying vec4 vCel; varying vec3 vQ;",
      vmun: `vec2 f=uFijo.w>.5?vec2(0.,-1.):normalize(donde.xz-cameraPosition.xz+.0001); vec3 su=vec3(0.,1.,0.);
#ifdef SOMBRA
 f=-normalize(uSolD.xz+.0001); su=vec3(f.x,0.,f.y)*max(0.,uSolD.y-.5)*.9+vec3(0.,1.,0.);
#endif
 vec3 R=vec3(-f.y,0.,f.x); float an=1.+14./celda.z; vUv=vec2((uv.x-.5)*an+.5,uv.y); vCel=celda; vQ=vec3(mide.z,rafaga(donde.xz)*uViento.z*min(mide.y,12.)*.36+sin(uT*1.7+donde.w*40.)*.35*uViento.z,donde.w); w=vec4(donde.xyz+R*(position.x*mide.x*an)+su*(position.y*mide.y),1.); N=normalize(vec3(-f.x,0.,-f.y)*.35+vec3(0.,.75,0.)+uSolD*.35); vAlto=position.y;`,
      fpre: "uniform sampler2D uTex; uniform vec2 uTam; varying vec4 vCel; varying vec3 vQ;",
      /* (Fase 133) En la cámara de siempre la sombra es la silueta del árbol (antes era su recuadro completo). */
      fpreS: "uniform sampler2D uTex; uniform vec2 uTam; varying vec4 vCel; varying vec3 vQ;", fsom: "if(uFijo.w>.5){ vec2 te=vec2(vUv.x,1.-vUv.y)*vCel.zw; if(te.x<0.||te.x>=vCel.z||te.y<0.||te.y>=vCel.w) discard; if(vQ.x<0.) te.x=vCel.z-te.x; if(textureLod(uTex,(vCel.xy+te)/uTam,0.).a<.45) discard; }",
      falb: `vec2 te=vec2(vUv.x*vCel.z,(1.-vUv.y)*vCel.w); float lo=log2(max(length(dFdx(te)),length(dFdy(te)))*.8); float hh=floor((1.-te.y/vCel.w)*12.)/12.; te.x-=floor(vQ.y*hh*hh*1.6+.5); if(te.x<0.||te.x>=vCel.z||te.y<0.||te.y>=vCel.w) discard; if(vQ.x<0.) te.x=vCel.z-te.x;
 lo=clamp(floor(lo+.5),0.,3.); vec4 e=textureLod(uTex,(vCel.xy+te)/uTam,lo); a=e.a; if(a<.45) discard; alb=e.rgb/(lo>.5?a:1.); copa*=1.-smoothstep(.12,.4,vAlto); ao=1.; trans=.25;
#ifndef SOMBRA
 { float lc=lejosDe(vP); if(lc<4.5&&trama(gl_FragCoord.xy)>smoothstep(1.4,4.5,lc)) discard; }
#endif
` }), { recibe: false }); m.frustumCulled = false; m.renderOrder = 4; escena.add(m); this.pxA = m;
  }

  /* ── El pasto que te rodea ── */
  _pasto(escena) {
    const [K, s] = this.nivel > 1 ? [104, 0.5] : this.nivel > 0 ? [76, 0.56] : [46, 0.66], n = K * K, W = K * s, A = new Float32Array(n * 2); for (let i = 0; i < n; i++) { A[i * 2] = (i % K) * s; A[i * 2 + 1] = ((i / K) | 0) * s; }
    // (Cada mechón son varias hojitas de verdad: delgadas, curvas y cada una con su rumbo; sin transparencias, que en el teléfono cuestan más.)
    const g = new THREE.InstancedBufferGeometry(), P = [], T = [], I = [], NB = this.nivel > 0 ? 7 : 6; for (let h = 0; h < NB; h++) { const a = h * 2.399 + 0.4, r = 0.05 + 0.2 * Math.sqrt((h + 0.5) / NB), b = P.length / 3; for (const [x, y] of [[-1, 0], [1, 0], [-0.72, 0.5], [0.72, 0.5], [0, 1]]) { P.push(x, y, h); T.push(Math.cos(a) * r, Math.sin(a) * r); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4); } g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.setAttribute("celda", new THREE.InstancedBufferAttribute(A, 2)); g.instanceCount = n;
    this.uP = { uAncho: { value: W }, uPiso1: U.uPiso1, uPiso2: U.uPiso2, uCen: { value: new THREE.Vector2() } };
    const m = malla(g, tela({ nombre: "pasto", doble: true, hoja: true, uniforms: this.uP, vpre: `attribute vec2 celda; uniform float uAncho; uniform vec2 uCen; uniform sampler2D uPiso1,uPiso2; varying vec3 vTi;`,
      vloc: /* glsl */`vec2 q=celda+floor((uCen-celda)/uAncho+.5)*uAncho; float r1=azar21(q*.731+.37), r2=azar21(q*1.37+5.1), r3=azar21(q*.317+9.7); q+=(vec2(r1,r2)-.5)*${(s * 1.5).toFixed(2)}; vec2 uvm=q/1920.+.5; vec3 m1=texture2D(uPiso1,uvm).rgb, m2=texture2D(uPiso2,uvm).rgb; float h0=texture2D(uAltL,(q+961.)/1922.).r, hx=texture2D(uAltL,(q+vec2(962.,961.))/1922.).r, hz=texture2D(uAltL,(q+vec2(961.,962.))/1922.).r; float inc=1./length(vec3(hx-h0,1.,hz-h0));
 float va=texture2D(uRuido,q*.0061).r; float de=1.; de*=1.-smoothstep(.12,.42,m1.r); de*=1.-smoothstep(.1,.4,m1.b); de*=1.-smoothstep(.2,.5,m2.r); de*=1.-smoothstep(.15,.45,m2.g); de*=smoothstep(.74,.86,inc); de*=mix(1.,smoothstep(3.2,5.4,h0),smoothstep(330.,372.,q.y)); de*=mix(1.,.42*step(.45,r3),smoothstep(.3,.7,m1.g)); de*=smoothstep(.18,.5,va+r2*.35); { vec2 cb=vec2(q.x+59.6,min(q.y+398.,0.)*step(-418.,q.y)); de*=smoothstep(2.7,3.3,length(cb)+step(q.y,-418.)*9.); de*=smoothstep(2.4,3.,length(q-vec2(-209.,-465.))); de*=smoothstep(2.6,3.2,length(vec2(q.x+321.,max(0.,abs(q.y+507.)-5.)))); }
 float di=length(q-uCen); float fa=1.-smoothstep(uAncho*.34,uAncho*.49,di); float hh=fract(r1*7.3+position.z*.618), r4=fract(r2*5.1+position.z*.377); float al=(.17+.30*hh*hh+.16*smoothstep(.35,.8,va))*(.6+.5*r1)*mix(1.,.72,smoothstep(.3,.7,m1.g))*de*fa; vec2 of=uv; float rg=r3*6.283, cr=cos(rg), sr=sin(rg); of=vec2(of.x*cr-of.y*sr,of.x*sr+of.y*cr)*(1.+r2*.7); vec2 qb=q+of; vec3 bs=vec3(qb.x,h0+dot(of,vec2(hx-h0,hz-h0))-.015,qb.y); vec3 oo=bs;
 if(al<.05){ p=vec3(0.,-9999.,0.); } else { float g=r4*6.283+rg; vec2 F=vec2(cos(g),sin(g)), S=vec2(-F.y,F.x); float y=position.y, inc2=.25+.55*fract(r4*9.7); vec2 cv=uFijo.w>.5?vec2(0.,1.):normalize(cameraPosition.xz-qb); S=normalize(mix(S,vec2(-cv.y,cv.x)*sign(dot(S,vec2(-cv.y,cv.x))+.001),.45)); float gr=(.0065+.0055*r4)*(1.+di*.055);
#ifdef PIXEL
 gr=max(.014+.008*r4,lejosDe(bs)*uCuad*.62);
#endif
 p=bs+vec3(S.x*position.x*gr+F.x*y*y*al*inc2,y*al*(1.-.22*inc2*y),S.y*position.x*gr+F.y*y*y*al*inc2); vec2 ap=qb-uYo.xz; float ad=length(ap); float pi=(1.-smoothstep(.2,.7,ad))*step(abs(uYo.y-h0),1.); p.xz+=normalize(ap+.001)*pi*y*.2; p.y-=pi*y*al*.7; }
 n=normalize(vec3(h0-hx,1.2,h0-hz)+vec3(position.x*.25,0.,.12)); vTi=mix(vec3(.115,.185,.035),vec3(.30,.27,.075),smoothstep(.3,.85,m2.b*.75+r1*.35)); vTi=mix(vTi,vec3(.075,.125,.035),smoothstep(.3,.7,m1.g)); vTi*=.8+.45*r4;
#ifdef PIXEL
 vTi=vec3(r4,smoothstep(.3,.85,m2.b*.75+r1*.35),smoothstep(.3,.7,m1.g));
#endif
`,
      vmun: `w.xyz=mecer(w.xyz,oo,position.y*.62,r1,.8); vAlto=position.y;`, fpre: "varying vec3 vTi;", falb: `
#ifdef PIXEL
 { // Los verdes del jardín: raíz honda, cuerpo y puntita clara.
  float e=floor(vAlto*3.2+vTi.x*1.5); vec3 a0=vec3(.027,.118,.058), a1=vec3(.060,.220,.078), a2=vec3(.130,.345,.100), a3=vec3(.270,.520,.155), a4=vec3(.470,.690,.255); if(vTi.y>.5+.3*(vTi.x-.5)){ a0=vec3(.07,.12,.03); a1=vec3(.16,.23,.05); a2=vec3(.33,.38,.08); a3=vec3(.56,.57,.15); a4=vec3(.80,.77,.33); } if(vTi.z>.5){ a4=a3; a3=a2; a2=a1; a1=a0; }
  alb=e<1.?a0:e<2.?a1:e<3.?a2:e<4.?a3:a4; ao=1.; trans=.1; N=normalize(vec3(0.,1.,0.)+uSolD*.3); }
#else
 alb=vTi*mix(.55,1.5,vAlto); ao=mix(.35,1.,smoothstep(0.,.6,vAlto)); trans=.45;
#endif
`, sombra: false }), { sombra: false }); m.frustumCulled = false; m.renderOrder = 6; escena.add(m); this.pasto = m; g.attributes.celda.setUsage(THREE.DynamicDrawUsage); this.paD = { K, s, W, n, todo: true };
  }

  /* ── Helechos, flores, matas y arbustos: siempre en su mismo lugar, según el terreno ── */
  _matas(escena) {
    const n = this.nivel > 1 ? 2600 : this.nivel > 0 ? 1600 : 700, g = new THREE.InstancedBufferGeometry(), P = [], Tt = [], I = []; for (const a of [0, Math.PI / 2]) { const c = Math.cos(a), s = Math.sin(a), b = P.length / 3; for (let j = 0; j <= 2; j++) for (const x of [-0.5, 0.5]) { P.push(x * c, j / 2, x * s); Tt.push(x + 0.5, j / 2); } for (let j = 0; j < 2; j++) I.push(b + j * 2, b + j * 2 + 1, b + j * 2 + 2, b + j * 2 + 2, b + j * 2 + 1, b + j * 2 + 3); }
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(Tt, 2)); g.setIndex(I); this.aM = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.bM = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.aM.setUsage(THREE.DynamicDrawUsage); this.bM.setUsage(THREE.DynamicDrawUsage); g.setAttribute("donde", this.aM); g.setAttribute("dato", this.bM); g.instanceCount = 0; this.gM = g; this.nM = n; this.radM = this.nivel > 1 ? 58 : this.nivel > 0 ? 46 : 32;
    const m = malla(g, tela({ nombre: "matas", mapa: this.tm, alfa: 0.4, doble: true, hoja: true, uniforms: { uCen: this.uP.uCen, uRad: { value: this.radM } }, vpre: "attribute vec4 donde, dato; uniform vec2 uCen; uniform float uRad; varying float vTi;",
      vloc: `float c0=cos(dato.y), s0=sin(dato.y), fa=1.-smoothstep(uRad*.78,uRad,length(donde.xz-uCen)); vec3 r=vec3(position.x*c0-position.z*s0,position.y,position.x*s0+position.z*c0)*donde.w*fa; r.xz*=1.02;
#ifdef PIXEL
 { vec2 f=uFijo.w>.5?vec2(0.,-1.):normalize(donde.xz-cameraPosition.xz+.0001); if(abs(position.z)>.01||abs(normal.y)<.5) r*=0.; else r=vec3(-f.y*position.x,position.y,f.x*position.x)*donde.w*fa; }
#endif
 p=donde.xyz+r; vec2 ap=donde.xz-uYo.xz; float pi=(1.-smoothstep(.25,.8,length(ap)))*step(abs(uYo.y-donde.y),1.)*(1.-smoothstep(.7,1.2,donde.w)); p.xz+=normalize(ap+.001)*pi*position.y*.3*donde.w; p.y-=pi*position.y*donde.w*.4; vUv=vec2((mod(dato.x,8.)+mix(.015,.985,uv.x))/8.,(floor(dato.x/8.)+mix(.99,.01,uv.y))/4.); vTi=dato.w; n=normalize(vec3(r.x*.5,1.,r.z*.5));`,
      vmun: `w.xyz=mecer(w.xyz,donde.xyz,position.y*mix(.5,.24,smoothstep(.6,1.4,donde.w)),dato.z,donde.w*1.3); vAlto=position.y;`, fpre: "varying float vTi;", falb: `
#ifdef PIXEL
 alb/=max(a,.5); ao=1.; trans=.15; N=normalize(vec3(0.,1.,0.)+uSolD*.3);
#else
 alb*=mix(vec3(1.05,1.12,.82),vec3(1.3,1.2,1.),vTi)*1.16; ao=mix(.4,1.,vAlto); trans=.5;
#endif
 { float lc=lejosDe(vP); if(lc<2.2&&azar21(floor(gl_FragCoord.xy))>smoothstep(.6,2.2,lc)) discard; }` }), { sombra: this.nivel > 0 }); m.frustumCulled = false; m.renderOrder = 6; escena.add(m); this.matas = m; this.ultM = new THREE.Vector2(1e9, 0); this.cache = new Map();
    this.idx = Object.fromEntries(this.jm.map(([k], i) => [k, i]));
  }
  _celda(i, j) {
    const k = i * 4096 + j; let L = this.cache.get(k); if (L) return L; L = []; const S = 6, T = this.T, IX = this.idx, x0 = i * S, z0 = j * S, m = T.pinta(x0 + 3, z0 + 3), bos = m.bosque, cos = suave(335, 372, z0), va = m.varia;
    const nn = 1 + Math.floor((bos > 0.35 ? 6.5 : 4.2) * azar(i, j, 60) + (bos > 0.35 ? 2 : 0)); for (let e = 0; e < nn; e++) {
      const x = x0 + azar(i, j, 61 + e) * S, z = z0 + azar(i, j, 91 + e) * S, q = T.pinta(x, z); if (q.tierra > 0.3 || q.piedra > 0.2 || q.milpa > 0.35) continue; const y = T.alto(x, z), nr = T.normal(x, z).y; if (nr < 0.78 || (Math.abs(x + 59.6) < 3.4 && z < -396 && z > -420) || Math.hypot(x + 209, z + 465) < 3.2 || (Math.abs(x + 321) < 3.4 && z > -514 && z < -500)) continue; const ag = T.agua(x, z); if (ag > -90 || (Math.abs(x) < 17 && z > -4 && z < 27)) continue; const orillaA = T.agua(x + 3, z) > -90 || T.agua(x - 3, z) > -90 || T.agua(x, z + 3) > -90 || T.agua(x, z - 3) > -90, r = azar(i, j, 121 + e), f = azar(i, j, 151 + e); let c;
      if (cos > 0.5 && y < 4.4) { if (y < 1.9 || r > 0.3) continue; c = r < 0.14 ? "zacate1" : r < 0.24 ? "zacate2" : "gazania2"; }
      else if (orillaA && r < 0.7) c = r < 0.22 ? "zacate3" : r < 0.4 ? "espiga1" : r < 0.55 ? "zacate6" : "celi2";
      else if (bos > 0.42) c = r < 0.3 ? "helecho1" : r < 0.5 ? "helecho2" : r < 0.58 ? "hierba1" : r < 0.66 ? "ortiga1" : r < 0.72 ? "ortiga2" : r < 0.79 ? "abetito" : r < 0.84 ? "pinito" : r < 0.89 ? "mata1" : r < 0.93 ? "azul1" : r < 0.97 ? "arbusto3" : "mata2";
      else { const mancha = azar(Math.floor(x / 22), Math.floor(z / 22), 5), fl = ["gazania1", "teresita1", "ursinia1", "azul1", "celi1", "diente"][Math.floor(mancha * 6)]; c = r < 0.4 ? fl : r < 0.52 ? "diente" : r < 0.64 ? "zacate2" : r < 0.75 ? "zacate6" : r < 0.83 ? "espiga2" : r < 0.88 ? "mata3" : r < 0.94 ? "arbusto1" : r < 0.97 ? "arbusto2" : "hierba1"; }
      const id = IX[c], t = this.jm[id][1] * (0.75 + 0.6 * f) * (c === "hierba1" ? 2 : 1); L.push([x, y - 0.03, z, t, id, f * 6.28, azar(i, j, 181 + e), va]); }
    for (const [q, x, z, t, y] of this.fijas?.get(k) || []) { const id = IX[q]; if (id != null) L.push([x, (y ?? T.alto(x, z)) - 0.03, z, t, id, azar(x * 10, z * 10, 1) * 6.28, azar(x * 10, z * 10, 2), 0.5]); }
    if (this.cache.size > 1600) this.cache.clear(); this.cache.set(k, L); return L;
  }
  /* ── (Fase 135) La cámara de siempre ve un pedacito: sólo se manda a dibujar lo que cae ahí (con orilla de sobra, por las sombras) ── */
  olvida() { if (this.paD) this.paD.x = this.paD.todo = null; }
  _cercaPasto(c, yo) {
    const D = this.paD, g = this.pasto.geometry, a = g.attributes.celda, A = a.array, { K, s, W } = D; if (!c) { if (D.todo) return; for (let i = 0; i < D.n; i++) { A[i * 2] = (i % K) * s; A[i * 2 + 1] = ((i / K) | 0) * s; } a.clearUpdateRanges(); a.needsUpdate = true; g.instanceCount = D.n; D.todo = true; D.x = null; return; }
    const f = c.foco, v = f.y - f.z * c.K, X = (c.w * c.q) / 2, H = (c.h * c.q) / 2; if (D.x != null && Math.abs(D.x - f.x) < 0.5 && Math.abs(D.v - v) < 0.3 && Math.abs(D.X - X) < 0.2 && Math.abs(D.H - H) < 0.2 && Math.abs(D.cx - yo.x) + Math.abs(D.cz - yo.z) < 1) return;
    D.todo = false; D.x = f.x; D.v = v; D.X = X; D.H = H; D.cx = yo.x; D.cz = yo.z; const B = 4 * s, W2 = W / 2, ralo = this.ralo, i0 = Math.floor(Math.max(f.x - X - 1.2, yo.x - W2) / B), i1 = Math.floor(Math.min(f.x + X + 1.2, yo.x + W2) / B), j0 = Math.floor((yo.z - W2) / B), j1 = Math.floor((yo.z + W2) / B), T = this.T; let n = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + 0.5) * B, z = (j + 0.5) * B, w = T.alto(x, z) - z * c.K - v; if (w > H + 2.2 || w < -H - 3) continue; for (let b = 0; b < 4; b++) for (let e = 0; e < 4; e++) { const p = i * 4 + e, q = j * 4 + b; if (ralo && (p + q) & 1) continue; if (n >= D.n) break; A[n * 2] = (((p % K) + K) % K) * s; A[n * 2 + 1] = (((q % K) + K) % K) * s; n++; } }
    g.instanceCount = n; a.clearUpdateRanges(); a.addUpdateRange(0, n * 2); a.needsUpdate = true;
  }
  _cercaArboles(c) {
    const D = this.arD, g = this.pxA.geometry, L = [g.attributes.donde, g.attributes.celda, g.attributes.mide]; if (!c) { if (D.todo) return; [D.A, D.B, D.C].forEach((q, i) => { L[i].array.set(q); L[i].clearUpdateRanges(); L[i].needsUpdate = true; }); g.instanceCount = D.n; D.todo = true; D.x = null; return; }
    const f = c.foco, v = f.y - f.z * c.K, X = (c.w * c.q) / 2 + 24, H = (c.h * c.q) / 2 + 13; if (D.x != null && Math.abs(D.x - f.x) < 3 && Math.abs(D.v - v) < 1.7 && Math.abs(D.X - X) < 1.5 && Math.abs(D.H - H) < 1) return;
    D.todo = false; D.x = f.x; D.v = v; D.X = X; D.H = H; const [a, b, m] = L.map((q) => q.array), Z = H / c.K, i0 = Math.floor((f.x - X) / 32), i1 = Math.floor((f.x + X) / 32), j0 = Math.floor((f.z - Z - 40) / 32), j1 = Math.floor((f.z + Z + 60) / 32); let n = 0;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const q = D.Q.get(i * 4096 + j); if (q) for (const k of q) { const o = k * 4, w = D.A[o + 1] - D.A[o + 2] * c.K - v; if (Math.abs(D.A[o] - f.x) > X + D.C[o] || w > H || w + D.C[o + 1] < -H) continue; for (let e = 0; e < 4; e++) { a[n * 4 + e] = D.A[o + e]; b[n * 4 + e] = D.B[o + e]; m[n * 4 + e] = D.C[o + e]; } n++; } }
    g.instanceCount = n; for (const q of L) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true; }
  }
  _llena(x, z) {
    const c0 = this.mF; if (c0) { /* (igual las matas: las de lo que se ve) */ const S = 6, f = c0.foco, v = f.y - f.z * c0.K, X = (c0.w * c0.q) / 2 + 10, H = (c0.h * c0.q) / 2 + 6, Z = H / c0.K, A = this.aM.array, B = this.bM.array; let n = 0; for (let j = Math.floor((f.z - Z - 12) / S); j <= Math.floor((f.z + Z + 12) / S); j++) for (let i = Math.floor((f.x - X) / S); i <= Math.floor((f.x + X) / S); i++) { const w = this.T.alto((i + 0.5) * S, (j + 0.5) * S) - (j + 0.5) * S * c0.K - v; if (w > H + 2 || w < -H - 5) continue; for (const q of this._celda(i, j)) { if (n >= this.nM) break; for (let e = 0; e < 4; e++) { A[n * 4 + e] = q[e]; B[n * 4 + e] = q[e + 4]; } n++; } } this.gM.instanceCount = n; for (const q of [this.aM, this.bM]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * 4); q.needsUpdate = true; } return; } for (const q of [this.aM, this.bM]) q.clearUpdateRanges();
    const S = 6, R = this.radM, a = Math.floor((x - R) / S), b = Math.floor((x + R) / S), c = Math.floor((z - R) / S), d = Math.floor((z + R) / S), A = this.aM.array, B = this.bM.array, C = []; for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const q = Math.hypot((i + 0.5) * S - x, (j + 0.5) * S - z); if (q < R + 4) C.push([q, i, j]); } C.sort((p, q) => p[0] - q[0]);
    let n = 0; for (const [, i, j] of C) { for (const q of this._celda(i, j)) { if (n >= this.nM) break; A.set(q.slice(0, 4), n * 4); B.set(q.slice(4), n * 4); n++; } if (n >= this.nM) break; } this.gM.instanceCount = n; this.aM.needsUpdate = this.bM.needsUpdate = true;
  }
  ver(cam, yo, calidad, afuera) {
    const v = afuera, p = esPixel(); this.pasto.visible = this.matas.visible = v; if (p) { if (this.pxA) this.pxA.visible = v; this._v = v; if (!v) return; } else if (this.bosque) { this.est.visible = this.bosque.visible = v; this.bosque.ver(cam, calidad, v !== this._v); this._v = v; if (!v) return; this.uE.uDesde.value = 70 * calidad; } this.uP.uCen.value.set(yo.x, yo.z);
    const fi = cam.isOrthographicCamera && cam.foco ? cam : null; this._cercaPasto(fi, yo); if (p && this.pxA) this._cercaArboles(fi); if (!!fi !== !!this.mF) { this.mF = fi; this.ultM.x = 1e9; }
    if (this.ultM.distanceToSquared(this.uP.uCen.value) > 9) { this.ultM.copy(this.uP.uCen.value); this._llena(yo.x, yo.z); }
  }
}
