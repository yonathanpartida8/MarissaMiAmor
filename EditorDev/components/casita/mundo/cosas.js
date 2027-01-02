/** (Fase 131) LO QUE SE RECOGE Y LO QUE ARDE: la antorcha, las llamas y las páginas sueltas del diario. */
import { THREE, U, GLSL, malla, lim, viste, AL_SOLTAR } from "./base.js";
import { Obra, M } from "./obra.js";
let geoF = null, matF = null; AL_SOLTAR.add(() => { geoF?.dispose(); matF?.dispose(); geoF = matF = null; });
/** Una llama: lenguas de fuego que suben y se deshacen (viendo siempre a la cámara). */
function fuego(e = 1) {
  if (!geoF) { geoF = new THREE.PlaneGeometry(1, 1.5); geoF.translate(0, 0.62, 0); matF = viste(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: U, side: THREE.DoubleSide, vertexShader: "uniform vec4 uFijo; varying vec2 vU; varying float vS; void main(){ vU=uv; vec4 o=modelMatrix*vec4(0.,0.,0.,1.); vS=o.x*3.1+o.z*1.7; float e=length(modelMatrix[1].xyz); vec3 d=uFijo.w>.5?uFijo.xyz:cameraPosition-o.xyz; vec3 X=normalize(vec3(d.z,0.,-d.x)); gl_Position=projectionMatrix*viewMatrix*vec4(o.xyz+(X*position.x+vec3(0.,position.y,0.))*e,1.); }",
    fragmentShader: `${GLSL.COMUN} varying vec2 vU; varying float vS; void main(){ vec2 p=vec2(vU.x-.5,vU.y);
#ifdef PIXEL
 p=(floor(p*vec2(18.,26.))+.5)/vec2(18.,26.);
#endif
 float t=uT*1.7+vS; float n=texture2D(uRuido,vec2(p.x*.9+vS,p.y*.55-t*.42)).r, n2=texture2D(uRuido,vec2(p.x*1.9-vS,p.y*1.1-t*.8)).r; p.x+=(n-.5)*.42*p.y; float w=.30*(1.-pow(p.y,1.4))*smoothstep(-.02,.14,p.y); float f=smoothstep(w,w*.15,abs(p.x))*smoothstep(1.,.35,p.y+(n2-.45)*.9); if(f<.02) discard;
#ifdef PIXEL
 gl_FragColor=vec4(f>.72?vec3(1.,.93,.62):f>.38?vec3(1.,.66,.20):vec3(.86,.28,.08),1.); return;
#endif
 vec3 c=mix(vec3(1.,.20,.03),vec3(1.,.72,.24),smoothstep(.25,.8,f)); c=mix(c,vec3(1.,.95,.75),smoothstep(.75,1.,f)*(1.-p.y)); gl_FragColor=vec4(c*f*1.6,1.);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }` })); }
  const m = new THREE.Mesh(geoF, matF); m.scale.setScalar(e); m.renderOrder = 21; m.frustumCulled = false; return m;
}
/** La antorcha: palo, trapo amarrado y su llama. La punta queda en y = 0.62. */
export function antorcha3d(mat) { const o = new Obra(); o.tubo(0, -0.2, 0, 0.02, 0.027, 0.72, M.tablones, { t: [0.55, 0.4, 0.28], n: 7 }); o.tubo(0, 0.42, 0, 0.034, 0.055, 0.17, M.tela, { t: [0.35, 0.24, 0.16], n: 9 }); for (const y of [0.44, 0.5]) o.tubo(0, y, 0, 0.052, 0.054, 0.018, M.fierro, { t: [0.4, 0.34, 0.26], n: 9 }); const g = new THREE.Group(); g.add(o.malla(mat)); const f = fuego(0.34); f.position.y = 0.55; g.add(f); g.fuego = f; return g; }
function antorcha(m, mat, x, y, z, casa = null) {
  const g = antorcha3d(mat); g.position.set(x, y + 0.72, z); g.rotation.z = 0.16; m.E.add(g); const o = new Obra(); o.en(x, y, z); if (casa) o.caja(0.06, 0, 0, 0.3, 0.5, 0.3, M.tablas, {}); else { for (const [a, b, c] of [[0, 0, 0.3], [0.2, 0.14, 0.2], [-0.18, 0.12, 0.22], [0.02, -0.2, 0.2]]) o.caja(a, -0.1, b, c, c * 1.4, c, M.musgosa, { giro: a * 9 }); } o.fin(); const b = o.malla(mat); m.E.add(b); const l = m.luz(x, y + 1.4, z, { r: 9, c: [1, 0.55, 0.22], f: (t) => 1 + 0.18 * Math.sin(t * 13) * Math.sin(t * 7.1), noche: false, halo: 0.4, dentro: casa || false });
  m.cosa({ x, y, z, r: 1.7, txt: (w) => (w.sabe("antorcha") ? (w.antorcha ? "Guardar la antorcha" : "Prender tu antorcha") : "Tomar la antorcha"), hace: (w) => { if (!w.sabe("antorcha")) { w.m.gesto("recoge"); w.suena("mundo-prende", x, y + 1, z, { volumen: 0.8 }); w.descubierto.antorcha = 1; w.descubre("antorchaG", "Tienes una antorcha", true); w.p.guarda?.("antorcha", 1); w.btL.hidden = false; w.prendeAntorcha(true); w.pista(w.mando.tactil ? "Se prende y se guarda con el botón de la llama" : "Se prende y se guarda con F"); } else w.prendeAntorcha(); } }); (m.antorchas ||= []).push(g); return g;
}
/** Una hoja suelta del diario: papel que se mueve con el aire y brilla tantito. */
export function hoja3d() { const c = document.createElement("canvas"); c.width = 64; c.height = 84; const g = c.getContext("2d"); g.fillStyle = "#efe2c0"; g.fillRect(0, 0, 64, 84); g.fillStyle = "rgba(120,85,45,.25)"; for (let i = 0; i < 26; i++) g.fillRect(Math.random() * 64, Math.random() * 84, 3, 2); g.strokeStyle = "#5a4230"; g.lineWidth = 1.5; for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(8, 12 + i * 7); for (let x = 8; x < (i === 9 ? 34 : 56); x += 3) g.lineTo(x, 12 + i * 7 + Math.sin(x * 1.3 + i) * 1.1); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), viste(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }))); return m; }
export const recoge = { antorcha, fuego };
