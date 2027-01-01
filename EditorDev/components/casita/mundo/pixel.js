/**
 * (Fase 131) LA PANTALLA EN PIXEL ART: el mundo se dibuja en un lienzo chiquito (un cuadrito del mundo = un cuadrito del jardín) y de ahí
 * pasa a la pantalla sin suavizar. En el camino se le pone el contorno a cada cosa —un tono hondo de su propio color, no negro, como
 * en los dibujos de la casita— y los colores se acomodan en escalones con su punteado.
 */
import { THREE, lim } from "./base.js";

export class Pantalla {
  constructor(R) {
    this.R = R; this.un = { tC: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uK: { value: new THREE.Vector2(1, 0.12) }, uPlana: { value: 0 }, uMas: { value: new THREE.Vector4(0, 0, 0, 0) }, uMasA: { value: 0 }, uVelo: { value: 0 } };
    const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: this.un, vertexShader: "in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }",
      fragmentShader: /* glsl */`precision highp float; precision highp sampler2D; uniform sampler2D tC,tD; uniform vec2 uRes,uK; uniform float uPlana,uMasA,uVelo; uniform vec4 uMas; out vec4 sale;
float ho(ivec2 p){ p=clamp(p,ivec2(0),ivec2(uRes)-1); return texelFetch(tD,p,0).r*uPlana; }   // (la cámara de siempre: la hondura va en metros)
float iz(ivec2 p){ p=clamp(p,ivec2(0),ivec2(uRes)-1); return 1.-texelFetch(tD,p,0).r*uK.x; }   // (1/z: crece parejo en la pantalla, así un piso de lado no se confunde con una orilla)
// (El umbral: lo que queda del portón para adentro es transparente y se ve el jardín de verdad. uMas: orillas, pendiente y cuánto.)
bool tras(ivec2 p){ if(uMas.w<=0.||float(p.x)+.5<uMas.x||float(p.x)+.5>uMas.y) return false; return ho(p)>uMasA+uMas.z*(float(p.y)+.5)-.02&&(uMas.w>=1.||fract(52.98*fract(.06711*float(p.x)+.00584*float(p.y)))<uMas.w); }
void main(){ ivec2 p=ivec2(gl_FragCoord.xy); bool tr=tras(p); vec3 c=texelFetch(tC,p,0).rgb; float w=iz(p), mw=0.; ivec2 de=ivec2(0);
 if(uPlana>0.){ float z=ho(p), mz=1e9; for(int k=0;k<4;k++){ ivec2 o=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1); float a=ho(p+o); if(a<z-.16&&a<mz){ float b=ho(p+o*2); if(z>2.*a-b+.16){ mz=a; de=o; } } }
  if(tr&&(mz>1e8||tras(p+de))){ sale=vec4(0.); return; } if(mz<1e8){ vec4 v=texelFetch(tC,clamp(p+de,ivec2(0),ivec2(uRes)-1),0); vec3 h=v.rgb*.40+vec3(.045,.02,.075)*smoothstep(.0,.25,max(v.r,max(v.g,v.b))); c=mix(c,h,step(.75,v.a)); } }
 else for(int k=0;k<4;k++){ ivec2 o=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1); float a=iz(p+o); if(a>w*1.035+1e-5&&a>mw){ float b=iz(p+o*2); if(w<2.*a-b-.03*w){ mw=a; de=o; } } }
 if(mw>0.){ vec4 v=texelFetch(tC,clamp(p+de,ivec2(0),ivec2(uRes)-1),0); float z=uK.y/mw; float f=step(.75,v.a)*(1.-smoothstep(26.,80.,z)); vec3 h=v.rgb*.40+vec3(.045,.02,.075)*smoothstep(.0,.25,max(v.r,max(v.g,v.b))); c=mix(c,h,f); if(z>420.&&w<2e-4) c=min(c*1.16+.05,vec3(1.)); }
 c+=vec3(.026,.0,.128)*uVelo*(1.-smoothstep(.25,.7,max(c.r,max(c.g,c.b))))*(1.-.85*smoothstep(-.02,.11,c.b-c.g));   // (De noche, la cámara de siempre trae el mismo velo morado del jardín.)
 float g=dot(c,vec3(.3,.59,.11)); c=mix(vec3(g),c,1.08); c=floor(c*44.+.5)/44.; sale=vec4(c,1.); }` });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.q = new THREE.Mesh(g, m); this.q.frustumCulled = false; this.E = new THREE.Scene(); this.E.add(this.q); this.cam = new THREE.Camera();
  }
  /** Cuántos cuadritos caben: devuelve { w, h, lado } (lado = lo que mide cada uno en la pantalla). */
  static cuadritos(w, h, dpr = 1) { const n = Math.max(1, Math.round(lim(Math.sqrt(w * h) / 430, 2, 4) * dpr)), lado = n / dpr; return { w: Math.ceil(w / lado), h: Math.ceil(h / lado), lado }; }
  mide(w, h) { if (this.rt && this.rt.width === w && this.rt.height === h) return; this.rt?.dispose(); this.rt?.depthTexture?.dispose(); const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.format = THREE.DepthFormat; d.minFilter = d.magFilter = THREE.NearestFilter; this.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, depthTexture: d }); this.un.tC.value = this.rt.texture; this.un.tD.value = d; this.un.uRes.value.set(w, h); }
  pinta(E, cam) { const R = this.R; this.un.uPlana.value = cam.isOrthographicCamera ? cam.far - cam.near : 0; this.un.uK.value.set(1 - cam.near / cam.far, cam.near); R.setRenderTarget(this.rt); R.render(E, cam); R.setRenderTarget(null); R.render(this.E, this.cam); }
  /** La foto: los mismos cuadritos, en grande. */
  foto(cv, px = 1600) { const k = Math.max(1, Math.round(px / Math.max(cv.width, cv.height))), c = document.createElement("canvas"); c.width = cv.width * k; c.height = cv.height * k; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, c.width, c.height); return c.toDataURL("image/png"); }
  soltar() { this.rt?.depthTexture?.dispose(); this.rt?.dispose(); this.q.geometry.dispose(); this.q.material.dispose(); }
}
