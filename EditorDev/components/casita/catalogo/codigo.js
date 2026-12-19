/**
 * (Fase 90) TUS OBJETOS DE CÓDIGO EN LA CASITA: los .html y .svg de `assets/objetos-codigo/<lugar>/` salen en
 * «Acomodar» como objetos de verdad: se ponen, se mueven, se voltean, se tiran, se rompen según su material, se
 * levantan, brillan y se ven en el cuarto en 3D.
 *
 *   · La lista sale de `assets/objetos-codigo/indice.json` (la arma la acción de GitHub o
 *     `node herramientas/objetos-codigo.mjs`). Cómo se leen los nombres: codigo-nombres.js.
 *   · Un .html corre VIVO dentro del objeto, en un marco AISLADO (sandbox sin «allow-same-origin»: no puede tocar la
 *     casita, tus datos ni nada de la página), con el fondo transparente y del tamaño del objeto. Sólo corre mientras
 *     se ve (lo que sale de la pantalla se apaga) y en gráficos bajos se queda en su foto.
 *   · Su foto (para el cuarto en 3D, la miniatura de «Acomodar» y mientras carga) la saca el mismo objeto: un ayudante
 *     chiquito dentro del marco copia lo que dibujó (con sus <canvas>) y la manda como imagen. Nunca se mete como HTML
 *     en la casita: sólo como imagen.
 *   · Un .svg es su dibujo (con sus animaciones de CSS o SMIL).
 *   · La física según su material (vidrio, decoración, mueble) usa la de siempre (fisica.js): frágil, se patea, se
 *     vuelca, pesado…
 *   · Se entera de lo que pasa: <html data-on="si|no" data-noche="si|no" data-toque> y el evento «casita».
 */
import { CATALOGO } from "./index.js";
import { CARPETAS, claveCorta } from "./codigo-nombres.js";
import { rutaAUrl } from "../../../assets/biblioteca.js";

const MAX_OBJETOS = 80, MAX_VIVOS = 24, MAX_TEXTO = 2_000_000;
const sinMov = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── El ayudante que va dentro de cada marco ─────────────────────────────────────────────────────────────────
   Avisa cuando cargó, recibe el estado (prendido, noche, toque, giro) y saca la foto de lo que dibujó (un SVG con
   foreignObject, con los <canvas> convertidos en imagen). Todo por postMessage: no ve nada de afuera.
   (Fase 91) OBJETOS DE JUEGO: si el archivo trae su control (window.OBJETO, o cualquier objeto global con hideUI,
   setRotation, on, off, toggle, isOn, setSmooth…, como window.TV), arranca como «?game=1» (sin su interfaz y sin
   transiciones), se prende y se apaga con la casita (on/off) y gira con ella (setRotation). Además mide lo que de
   verdad dibuja (su caja) para que quepa en el objeto aunque esté hecho para una pantalla grande. */
const AYUDANTE = `<script>window.CASITA={juego:true,version:1};(function(){
var P=parent,H=document.documentElement,A=null,giro=null,prendido=null,t0=0,FN=["hideUI","setRotation","on","off","toggle","isOn","setSmooth","setScale","setPosition","start","stop","isRunning","setInteractive","setView","rotate","setColor","setPreset","sitAt","setOccupied","setPower","setMode","setFanSpeed","getState","getPillows","setPillowPos","getSeatAnchors","setUIHidden","open","close","nextPage","prevPage","throwBook","bounce","openDrawer","closeDrawer","toggleDrawer","openAllDrawers","closeAllDrawers","getSurfaceAnchors","setTime","setPhase","setWeather","triggerLightning","setCurtainsClosed","setWindowOpen","setCandleLit","setDecorPreview"];
var VISTA={0:"front",90:"right",180:"back",270:"left"},S=0,vista=null,color=null,ocup=[],almAp="",almG=null,modoAp=null,tAlm=0;
var abierto=null,cajAb=[],tiempo=null,clima=null,cort=null,hojas=null,vela=null,rayo=null;
function esLibro(a){return fn(a,"open")&&fn(a,"close")&&(fn(a,"nextPage")||fn(a,"throwBook"))}
function esVentana(a){return fn(a,"setWeather")&&(fn(a,"setTime")||fn(a,"setPhase"))}
function superficies(){var a=api(),cv=lienzo(a);if(!fn(a,"getSurfaceAnchors")||!cv)return null;try{var r=cv.getBoundingClientRect(),L=a.getSurfaceAnchors()||[],o=[];for(var i=0;i<L.length&&o.length<4;i++){var q=L[i];if(q.area&&q.area!=="top")continue;o.push({x:r.left+q.x/cv.width*r.width,y:r.top+q.y/cv.height*r.height})}return o.length?o:null}catch(e){return null}}
function capac(){var a=api(),o={};if(!a)return o;if(esLibro(a))o.libro=1;if(fn(a,"openDrawer")&&fn(a,"closeDrawer")){var n=4;try{var st=fn(a,"getState")?a.getState():null;if(st&&Array.isArray(st.drawers))n=st.drawers.length}catch(e){}o.cajones=Math.max(1,Math.min(8,n))}if(esVentana(a))o.ventana=1;var sp=superficies();if(sp)o.superficie=sp;return o}
function lienzo(a){return a&&a.canvas&&a.canvas.tagName==="CANVAS"?a.canvas:document.querySelector("canvas")}
function fn(a,k){return !!(a&&typeof a[k]==="function")}
function conVistas(a){return fn(a,"setView")&&!fn(a,"setRotation")}
function medirS(){var a=api(),cv=lienzo(a);if(!cv||!cv.width)return;var w=parseFloat(cv.style.width)||cv.getBoundingClientRect().width;if(w>0)S=w/cv.width}
function fijar(){var a=api(),cv=lienzo(a);if(!cv||!conVistas(a))return;if(!S)medirS();if(!S)return;cv.style.width=Math.round(cv.width*S)+"px";cv.style.height=Math.round(cv.height*S)+"px"}
function ponVista(g){var a=api();if(!conVistas(a))return false;var v=VISTA[((Math.round((+g||0)/90)*90)%360+360)%360]||"front";if(v!==vista){if(!S)medirS();try{a.setView(v)}catch(e){}vista=v;fijar();aplicarAlm(true)}try{a.render&&a.render()}catch(e){}return true}
function opaco(el,r){try{var c=el.width&&el.height&&el.getContext?el.getContext("2d"):null;if(!c)return r;var W=el.width,Hh=el.height,d=c.getImageData(0,0,W,Hh).data,x0=W,y0=Hh,x1=-1,y1=-1;for(var y=0;y<Hh;y++)for(var x=0;x<W;x++)if(d[(y*W+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return null;var sx=r.width/W,sy=r.height/Hh;return{left:r.left+x0*sx,top:r.top+y0*sy,right:r.left+(x1+1)*sx,bottom:r.top+(y1+1)*sy,width:(x1-x0+1)*sx,height:(y1-y0+1)*sy}}catch(e){return r}}
function asientos(){var a=api(),cv=lienzo(a);if(!fn(a,"getSeatAnchors")||!cv)return null;try{var r=cv.getBoundingClientRect(),L=a.getSeatAnchors()||[],o=[];for(var i=0;i<L.length&&i<6;i++){var q=L[i];o.push({slot:q.slot|0,x:r.left+q.x/cv.width*r.width,y:r.top+q.y/cv.height*r.height})}return o.length?o:null}catch(e){return null}}
function colores(){var a=api();if(!fn(a,"setColor"))return null;var o=[];if(typeof a.colorHex==="string"&&/^#[0-9a-f]{6}$/i.test(a.colorHex))o.push(a.colorHex.toLowerCase());var q=document.querySelectorAll("[data-hex]");for(var i=0;i<q.length&&o.length<10;i++){var h=String(q[i].getAttribute("data-hex")||"").toLowerCase();if(/^#[0-9a-f]{6}$/.test(h)&&o.indexOf(h)<0)o.push(h)}return o.length>1?o:null}
function almohadas(){var a=api(),cv=lienzo(a);if(!fn(a,"getPillows")||!cv)return null;try{var r=cv.getBoundingClientRect(),sx=r.width/cv.width,sy=r.height/cv.height;return a.getPillows().map(function(p){return{id:p.id,x:r.left+p.x*sx,y:r.top+p.y*sy,w:p.w*sx,h:p.h*sy,p:[p.id,Math.round(p.x),Math.round(p.y),p.zLayer||1]}})}catch(e){return null}}
function enviarAlm(fin){var L=almohadas();if(!L)return;var v=vista||"front",lista=L.map(function(q){return q.p});if(fin)almAp=v+JSON.stringify(lista);avisa({casitaAlm:1,vista:v,fin:!!fin,rects:L.map(function(q){return{id:q.id,x:q.x,y:q.y,w:q.w,h:q.h}}),lista:lista})}
function aplicarAlm(forzar){var a=api();if(!fn(a,"setPillowPos")||!almG)return;var v=vista||"front",L=almG[v];if(!Array.isArray(L))return;var k=v+JSON.stringify(L);if(k===almAp&&!forzar)return;almAp=k;for(var i=0;i<L.length&&i<12;i++){var q=L[i];if(Array.isArray(q))try{a.setPillowPos(+q[0],+q[1],+q[2],q[3]===2?2:1)}catch(e){}}clearTimeout(tAlm);tAlm=setTimeout(function(){enviarAlm(false)},900)}
function puntero(m){var a=api(),o={bubbles:true,cancelable:true,clientX:+m.x||0,clientY:+m.y||0,button:0,buttons:m.t==="up"?0:1,view:window};try{if(m.t==="down"){var el=document.elementFromPoint(o.clientX,o.clientY)||lienzo(a);if(el){try{el.dispatchEvent(new PointerEvent("pointerdown",o))}catch(e){}el.dispatchEvent(new MouseEvent("mousedown",o))}}else if(m.t==="move"){try{document.dispatchEvent(new PointerEvent("pointermove",o))}catch(e){}document.dispatchEvent(new MouseEvent("mousemove",o))}else{try{document.dispatchEvent(new PointerEvent("pointerup",o))}catch(e){}document.dispatchEvent(new MouseEvent("mouseup",o));clearTimeout(tAlm);tAlm=setTimeout(function(){enviarAlm(true)},900)}}catch(e){}}
function avisa(m){try{P.postMessage(m,"*")}catch(e){}}
function api(){if(A)return A;var c=window.OBJETO;if(c&&typeof c==="object")return A=c;var ks=Object.keys(window);for(var i=0;i<ks.length;i++){try{var v=window[ks[i]];if(!v||typeof v!=="object"||v===window||v===document||v.nodeType||v===window.CASITA)continue;var n=0;for(var j=0;j<FN.length;j++)if(typeof v[FN[j]]==="function")n++;if(n>=3)return A=v}catch(e){}}return null}
function limpiarUI(){var a=api(),cv=lienzo(a);if(!fn(a,"setUIHidden")||!cv||!document.body)return;var ver=function(n){for(var i=0;i<n.children.length;i++){var c=n.children[i],t=c.tagName.toLowerCase();if(c===cv||t==="script"||t==="style"||t==="link")continue;if(c.contains(cv))ver(c);else c.style.setProperty("display","none","important")}};ver(document.body);if(!limpiarUI.o&&typeof MutationObserver==="function"){limpiarUI.o=new MutationObserver(function(){ver(document.body)});limpiarUI.o.observe(document.body,{childList:true})}}
function preparar(){var a=api();if(!a)return;try{a.hideUI&&a.hideUI()}catch(e){}try{a.setUIHidden&&a.setUIHidden(true)}catch(e){}try{limpiarUI()}catch(e){}try{a.setSound&&a.setSound(false)}catch(e){}try{a.setSmooth&&a.setSmooth(false)}catch(e){}try{a.setInteractive&&a.setInteractive(false)}catch(e){}
try{a.setMuted&&a.setMuted(true)}catch(e){}try{a.setSoundEnabled&&a.setSoundEnabled(false)}catch(e){}try{a.setShowAnchors&&a.setShowAnchors(false)}catch(e){}try{a.setFloating&&a.setFloating(false)}catch(e){}try{a.setTransparentBackground&&a.setTransparentBackground(true)}catch(e){}try{if(esVentana(a)&&fn(a,"pause"))a.pause()}catch(e){}
var sin=["setDecorPreview","setDecor","setShowDecor","setShowItems","setShowProps","setProps"];for(var i=0;i<sin.length;i++){try{if(fn(a,sin[i]))a[sin[i]](false)}catch(e){}}try{if(fn(a,"setItems"))a.setItems([])}catch(e){}}
function ciclo(a){return !!(a&&typeof a.on!=="function"&&typeof a.toggle!=="function"&&typeof a.start==="function")}
function vivo(el){for(var x=el;x&&x.nodeType===1;x=x.parentElement){var s=getComputedStyle(x);if(s.display==="none"||s.visibility==="hidden"||+s.opacity<0.05)return false}return true}
function nada(c){return !c||c==="transparent"||c==="rgba(0, 0, 0, 0)"}
function pinta(el,s){var t=el.tagName.toLowerCase();if(t==="canvas"||t==="img"||t==="svg"||t==="video"||t==="picture")return true;if(s.backgroundImage!=="none"||!nada(s.backgroundColor)||s.boxShadow!=="none")return true;if(parseFloat(s.borderTopWidth)+parseFloat(s.borderLeftWidth)>0&&!nada(s.borderTopColor))return true;for(var c=el.firstChild;c;c=c.nextSibling)if(c.nodeType===3&&c.nodeValue.trim())return true;return false}
function caja(){var b=document.body;if(!b)return null;var L=1e9,T=1e9,R=-1e9,B=-1e9,els=b.getElementsByTagName("*");for(var i=0;i<els.length&&i<4000;i++){var el=els[i];if(el.tagName.toLowerCase()!=="svg"&&el.closest&&el.closest("svg"))continue;var s=getComputedStyle(el);if(!pinta(el,s)||!vivo(el))continue;if(String(s.filter).indexOf("blur(")>=0||/shadow|sombra/i.test(String(el.className&&el.className.baseVal!=null?el.className.baseVal:el.className)))continue;var r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;if(el.tagName.toLowerCase()==="canvas"){r=opaco(el,r);if(!r)continue}L=Math.min(L,r.left);T=Math.min(T,r.top);R=Math.max(R,r.right);B=Math.max(B,r.bottom)}return R>L&&B>T?{x:Math.max(0,L),y:Math.max(0,T),w:Math.min(innerWidth,R)-Math.max(0,L),h:Math.min(innerHeight,B)-Math.max(0,T)}:null}
function foto(id,g){var a=api();if(typeof g==="number"&&a&&typeof a.setRotation==="function"){try{a.setSmooth&&a.setSmooth(false);a.setRotation(g);giro=g}catch(e){}setTimeout(function(){foto1(id)},40)}else if(typeof g==="number"&&ponVista(g)){setTimeout(function(){foto1(id)},60)}else foto1(id)}
function ocultas(){var els=document.body?document.body.getElementsByTagName("*"):[],m=[];for(var i=0;i<els.length&&i<4000;i++){var el=els[i],s=getComputedStyle(el);if((s.backfaceVisibility!=="hidden"&&!/matrix3d/.test(s.transform))||s.position==="static"||s.transformStyle==="preserve-3d")continue;var p=[],cs=["left:0;top:0","right:0;top:0","left:0;bottom:0"];for(var k=0;k<3;k++){var d=document.createElement("i");d.style.cssText="position:absolute;display:block;width:0;height:0;margin:0;padding:0;border:0;"+cs[k];el.appendChild(d);p.push(d)}var a=p[0].getBoundingClientRect(),b=p[1].getBoundingClientRect(),c=p[2].getBoundingClientRect();for(var k2=0;k2<3;k2++)el.removeChild(p[k2]);var cr=(b.left-a.left)*(c.top-a.top)-(b.top-a.top)*(c.left-a.left);if(cr<=0.5){el.setAttribute("data-casita-oculta","");m.push(el)}}return m}
function foto1(id){try{
var mo=ocultas();
var W=innerWidth||300,Hh=innerHeight||300,cl=H.cloneNode(true),oc=document.querySelectorAll("canvas"),cc=cl.querySelectorAll("canvas");
for(var i=0;i<oc.length&&i<cc.length;i++){try{var r=oc[i].getBoundingClientRect(),im=document.createElement("img");im.src=oc[i].toDataURL("image/png");im.setAttribute("style",(cc[i].getAttribute("style")||"")+";width:"+r.width+"px;height:"+r.height+"px");if(cc[i].className)im.setAttribute("class",cc[i].className);if(cc[i].id)im.id=cc[i].id;cc[i].parentNode.replaceChild(im,cc[i]);}catch(e){}}
var q=cl.querySelectorAll("script,iframe,video,audio,object,embed,link[rel=stylesheet]");for(var j=0;j<q.length;j++)q[j].parentNode.removeChild(q[j]);
for(var z=0;z<mo.length;z++)mo[z].removeAttribute("data-casita-oculta");var oc2=cl.querySelectorAll("[data-casita-oculta]");for(var z2=0;z2<oc2.length;z2++)oc2[z2].parentNode.removeChild(oc2[z2]);
var tw=document.createTreeWalker(cl,128),cm=[];while(tw.nextNode())cm.push(tw.currentNode);for(var k=0;k<cm.length;k++)cm[k].parentNode.removeChild(cm[k]);
var x=new XMLSerializer().serializeToString(cl);
var an=false;try{var A2=api();an=!!(A2&&typeof A2.isRunning==="function"&&A2.isRunning())}catch(e){}
avisa({casitaFoto:id,anda:an,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+Hh+'"><foreignObject x="0" y="0" width="'+W+'" height="'+Hh+'">'+x+'</foreignObject></svg>',w:W,h:Hh});
}catch(e){avisa({casitaFoto:id,error:String(e)})}}
addEventListener("message",function(ev){var m=ev.data||{};if(ev.source!==P)return;
if(m.casita==="foto")foto(m.id,m.giro);
else if(m.casita==="puntero")puntero(m);
else if(m.casita==="accion"){var ac=api();if(ac&&ciclo(ac)){try{(typeof ac.isRunning==="function"&&ac.isRunning())?ac.stop():ac.start()}catch(e){}}}
else if(m.casita==="estado"){H.setAttribute("data-on",m.on?"si":"no");H.setAttribute("data-noche",m.noche?"si":"no");H.setAttribute("data-hora",m.hora==="noche"||m.hora==="tarde"?m.hora:"dia");if(m.toque){H.setAttribute("data-toque","");clearTimeout(t0);t0=setTimeout(function(){H.removeAttribute("data-toque")},450);if(!api())tocar();}
var a=api();if(a){
try{if(typeof m.abierto==="boolean"&&esLibro(a)&&m.abierto!==abierto){if(m.abierto)a.open();else a.close();abierto=m.abierto}}catch(e){}
try{if(m.cae&&fn(a,"bounce"))a.bounce()}catch(e){}
try{if(Array.isArray(m.cajones)&&fn(a,"openDrawer"))for(var ci=0;ci<m.cajones.length&&ci<8;ci++){var ab=!!m.cajones[ci];if(ab!==!!cajAb[ci]){if(ab)a.openDrawer(ci);else a.closeDrawer(ci);cajAb[ci]=ab}}}catch(e){}
try{if(esVentana(a)){if(typeof m.tiempo==="number"&&fn(a,"setTime")&&(tiempo===null||Math.abs(m.tiempo-tiempo)>0.001)){if(fn(a,"pause"))a.pause();a.setTime(m.tiempo);tiempo=m.tiempo}
if(typeof m.clima==="string"&&m.clima!==clima){a.setWeather(m.clima);clima=m.clima}
if(typeof m.cortinas==="number"&&m.cortinas!==cort&&fn(a,"setCurtainsClosed")){a.setCurtainsClosed(m.cortinas);cort=m.cortinas}
if(typeof m.hojas==="boolean"&&m.hojas!==hojas&&fn(a,"setWindowOpen")){a.setWindowOpen(m.hojas);hojas=m.hojas}
if(typeof m.vela==="boolean"&&m.vela!==vela&&fn(a,"setCandleLit")){a.setCandleLit(m.vela);vela=m.vela}
if(typeof m.rayo==="number"&&m.rayo!==rayo){if(rayo!==null&&fn(a,"triggerLightning"))a.triggerLightning(typeof m.fuerza==="number"?m.fuerza:1);rayo=m.rayo}}}catch(e){}
try{if(typeof m.on==="boolean"&&m.on!==prendido&&!esLibro(a)){if(fn(a,"setPower")&&!fn(a,"on")&&!fn(a,"toggle")){a.setPower(m.on)}else{var ya=typeof a.isOn==="function"?!!a.isOn():prendido;if(ya!==m.on){if(m.on&&typeof a.on==="function")a.on();else if(!m.on&&typeof a.off==="function")a.off();else if(typeof a.toggle==="function")a.toggle();}}prendido=m.on}}catch(e){}
try{if(typeof m.color==="string"&&/^#[0-9a-f]{6}$/i.test(m.color)&&m.color!==color&&fn(a,"setColor")){a.setColor(m.color);color=m.color}}catch(e){}
try{if(typeof m.modo==="string"&&m.modo!==modoAp&&fn(a,"setMode")){a.setMode(m.modo);modoAp=m.modo}}catch(e){}
try{if(Array.isArray(m.asientos)&&fn(a,"setOccupied"))for(var si=0;si<m.asientos.length&&si<6;si++){var oc=!!m.asientos[si];if(oc!==!!ocup[si]){a.setOccupied(si,oc);ocup[si]=oc}}}catch(e){}
try{if(m.alm&&typeof m.alm==="object"){almG=m.alm;aplicarAlm(false)}}catch(e){}
try{if(typeof m.giro==="number"&&!fn(a,"setRotation"))ponVista(m.giro)}catch(e){}
try{if(typeof m.giro==="number"&&m.giro!==giro&&typeof a.setRotation==="function"){var suave=giro!==null&&typeof a.setSmooth==="function";if(suave)a.setSmooth(true);a.setRotation(m.giro);giro=m.giro;if(suave)setTimeout(function(){try{a.setSmooth(false)}catch(e){}},900)}}catch(e){}}
try{dispatchEvent(new CustomEvent("casita",{detail:{on:!!m.on,noche:!!m.noche,toque:!!m.toque,giro:m.giro||0}}))}catch(e){}}});
H.setAttribute("data-on","si");
function listo(){preparar();setTimeout(function(){preparar();var a=api(),pw=null;
if(conVistas(a)){try{a.setView("front")}catch(e){}vista="front";medirS()}
if(fn(a,"setPower")){pw=a.power;try{a.setPower(false);a.render&&a.render()}catch(e){}}
var cj=caja(),as=asientos();if(pw!=null){try{a.setPower(pw);a.render&&a.render()}catch(e){}}
var cp=capac();
avisa({casitaListo:1,juego:!!a,gira:!!(a&&(typeof a.setRotation==="function"||typeof a.setView==="function")),enciende:!!(a&&!cp.libro&&(typeof a.on==="function"||typeof a.toggle==="function"||typeof a.setPower==="function")),libro:!!cp.libro,cajones:cp.cajones||0,ventana:!!cp.ventana,superficie:cp.superficie||null,modos:fn(a,"setMode"),ciclo:ciclo(a),caja:cj,asientos:as,colores:colores(),almohadas:fn(a,"getPillows")&&fn(a,"setPillowPos"),vw:innerWidth,vh:innerHeight});if(fn(a,"getPillows"))setTimeout(function(){enviarAlm(false)},700)},a0())}
function a0(){return api()?480:40}
function tocar(){try{var b=caja()||{x:0,y:0,w:innerWidth,h:innerHeight},x=b.x+b.w/2,y=b.y+b.h*0.55,el=document.elementFromPoint(x,y)||document.querySelector("canvas")||document.body;if(!el)return;var o={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,isPrimary:true,pointerType:"touch",button:0,buttons:1};try{el.dispatchEvent(new PointerEvent("pointerdown",o))}catch(e){}try{el.dispatchEvent(new PointerEvent("pointerup",o))}catch(e){}try{el.dispatchEvent(new MouseEvent("click",o))}catch(e){}}catch(e){}}
if(document.readyState==="complete")listo();else addEventListener("load",listo);
})();<\/script>`;

/** El .html del objeto, listo para su marco: con su <base> (para sus imágenes), fondo transparente y el ayudante. */
function paginaDe(texto, ruta) {
  const base = new URL(rutaAUrl(ruta.replace(/[^/]+$/, "")), location.href).href;
  const cabeza = `<base href="${base.replace(/"/g, "%22")}"><meta name="color-scheme" content="light"><style>html,body{background:transparent;margin:0;width:100%;height:100%;overflow:hidden}html[data-hora="tarde"] body{filter:sepia(.12) saturate(1.06) brightness(.98)}html[data-hora="noche"] body{filter:brightness(.8) saturate(.88)}html[data-hora="noche"][data-on="no"] body{filter:brightness(.7) saturate(.8)}</style>${AYUDANTE}`;
  let t = String(texto || "");
  // (Fase 93) Lo que venga fuera de la página (una explicación pegada antes de <!DOCTYPE>, unas ``` al final) no se ve.
  const i0 = t.search(/<!doctype\b|<html\b/i), i1 = t.search(/<\/html>\s*[^]*$/i);
  if (i0 > 0) t = t.slice(i0);
  const fin = t.toLowerCase().lastIndexOf("</html>");
  if (fin >= 0) t = t.slice(0, fin + 7);
  void i1;
  if (/<head[^>]*>/i.test(t)) return t.replace(/<head[^>]*>/i, (m) => m + cabeza);
  if (/<html[^>]*>/i.test(t)) return t.replace(/<html[^>]*>/i, (m) => m + "<head>" + cabeza + "</head>");
  return `<!doctype html><html><head>${cabeza}</head><body>${t}</body></html>`;
}

/**
 * (Fase 91) Lo que no dice su tamaño (sin <meta name="tamaño">) se dibuja en una pantalla grande (LIENZO×LIENZO) y se
 * achica para que su dibujo de verdad (la caja que mide el ayudante) quepa en el objeto, parado en su base.
 */
const LIENZO = 600;
const sinTamano = (texto) => !/<meta[^>]+name=["'](?:tama(?:ñ|n|&ntilde;)o|size|casita-tamano)["']/i.test(String(texto || "").slice(0, 20000));
function encajar(f, d) {
  const L = d.codigo.lienzo;
  // (Fase 116) El marco se ve sólo cuando su ayudante ya lo preparó (sin su interfaz, con su dibujo): antes, al volver a
  // prender un objeto que ya tenía su caja (al regresar al cuarto, al girarlo, en el 3D) se ponía visible de una vez y,
  // mientras su página cargaba, se veía su HTML con botones y todo, más grande que el objeto («deformado»).
  const ver = f._listo ? "1" : "0";
  if (!L) { f.style.opacity = ver; return; }
  const c = (f._ruta && d.codigo.cajas?.[f._ruta]) || d.codigo.caja || { x: 0, y: 0, w: L, h: L }, k = Math.min(d.w / c.w, d.h / c.h);
  const tx = d.w / 2 - (c.x + c.w / 2) * k, ty = d.h - (c.y + c.h) * k;
  // (Fase 96) Reflejada (la vista de un lado hace del otro): x → d.w − x.
  f.style.transform = f._espejo ? `translate(${(d.w - tx).toFixed(2)}px, ${ty.toFixed(2)}px) scale(${(-k).toFixed(5)}, ${k.toFixed(5)})` : `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${k.toFixed(5)})`;
  f.style.opacity = ver;
}
/** Lo que el ayudante contó al cargar: su caja (si se ajusta) y si es un objeto de juego que gira. */
/** La caja de lo que dibuja, con un margencito arriba y a los lados (lo de 3D se dibuja apenas distinto en la foto);
 *  abajo no: toca el piso. */
function cajaDe(m) {
  if (!m?.caja || m.caja.w <= 4 || m.caja.h <= 4) return null;
  const c = m.caja, mx = c.w * 0.04, my = c.h * 0.05;
  return { x: c.x - mx, y: c.y - my, w: c.w + mx * 2, h: c.h + my };
}
function aprender(d, m, ruta = null) {
  if (!m) return;
  // (Fase 96) Un objeto con sus vistas en varios archivos: cada una con su caja (de lado es más angosto).
  if (ruta && d.codigo.vistas && d.codigo.lienzo) { const cv = cajaDe(m); if (cv) (d.codigo.cajas ||= {})[ruta] = cv; }
  if (d.codigo.lienzo && m.caja && m.caja.w > 4 && m.caja.h > 4 && !d.codigo.caja && (!ruta || !d.codigo.vistas || ruta === d.codigo.ruta)) {
    d.codigo.caja = cajaDe(m);
    // (Fase 97) Si su dibujo es alto y delgado (un lavabo con su espejo encima), mide lo de todo junto.
    const cj = d.codigo.caja;
    if (d.codigo.altoConTodo && cj.h > cj.w * 1.2 && d.h < d.codigo.altoConTodo) { d.h = d.codigo.altoConTodo; if (d.brilla) d.brilla.y = Math.round(d.h * 0.45); d.codigo.otroTam = true; }
    // Su ancho, el de su forma de verdad (el alto se queda: el de su lugar o el que dijiste con @alto).
    const w = Math.max(16, Math.min(420, Math.round(d.h * (d.codigo.caja.w / d.codigo.caja.h))));
    if (w !== d.w) { d.w = w; if (d.brilla) d.brilla.x = w / 2; d.codigo.otroTam = true; }
  }
  if (m.juego) d.codigo.juego = true;
  // (Fase 98) Lo que su API sabe hacer: sus colores (de su paleta), sus asientos (getSeatAnchors: te sientas donde dice
  // el sofá), sus almohadas (se arrastran con su física) y sus modos (frío, calor, ventilador).
  if (Array.isArray(m.colores) && m.colores.length > 1 && !d.colores) d.colores = m.colores.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 10);
  if (m.modos) d.codigo.modos = true;
  if (m.almohadas) d.codigo.almohadas = true;
  if (Array.isArray(m.asientos) && m.asientos.length && d.codigo.caja && !d.lugares && (!ruta || ruta === d.codigo.ruta)) {
    const c = d.codigo.caja, k = Math.min(d.w / c.w, d.h / c.h), tx = d.w / 2 - (c.x + c.w / 2) * k, ty = d.h - (c.y + c.h) * k;
    d.lugares = m.asientos.slice(0, 6).map((a) => {
      const ox = +a.x * k + tx, oy = +a.y * k + ty;
      // (Como los sillones de siempre: `sentado(dx, asiento)` → los pies 34 abajo del asiento.)
      return { dx: Math.round(ox - d.w / 2), dy: Math.round(oy - d.h) + 34, pose: "sentado", z: 1, slot: a.slot | 0 };
    });
    d.codigo.asientos = true;
    if (d.al === "codigo") delete d.al;   // (tocarlo es sentarse, no prenderlo)
  }
  if (m.ciclo) d.codigo.ciclo = true;   // (Fase 93: se pone a funcionar con start()/stop(), como la lavadora)
  // (Fase 104) Un libro (open/close/nextPage): se abre y se cierra al tocarlo, de varios colores, y no se rompe al caer
  // (se patea, se avienta y rebota). Unos cajoncitos (openDrawer): guardan cositas. Una ventana (setWeather/setTime):
  // el cielo de la hora de la casita, su clima y sus relámpagos. Una superficie (getSurfaceAnchors): ahí se sirve.
  if (m.libro && !d.codigo.libro) { d.codigo.libro = true; delete d.fragil; d.colores ||= COLORES_LIBRO.slice(); }
  if (m.cajones > 0) d.codigo.cajones = Math.min(8, m.cajones | 0);
  if (m.ventana) d.codigo.ventana = true;
  if (Array.isArray(m.superficie) && m.superficie.length && d.codigo.caja && !d.superficie && d.capa === "piso" && (!ruta || ruta === d.codigo.ruta)) {
    const c = d.codigo.caja, k = Math.min(d.w / c.w, d.h / c.h), tx = d.w / 2 - (c.x + c.w / 2) * k, ty = d.h - (c.y + c.h) * k;
    let P = m.superficie.map((a) => [Math.round(+a.x * k + tx), Math.round(+a.y * k + ty)]).filter(([x, y]) => x >= 0 && x <= d.w && y >= 0 && y <= d.h).sort((a, b) => a[0] - b[0]);
    // (Los platitos miden 44: en un mueble angosto, sólo los de las orillas.)
    if (P.length > 2 && d.w < 44 * P.length) P = [P[0], P[P.length - 1]];
    if (P.length >= 2 && P[P.length - 1][0] - P[0][0] < 30) P = [P[0]];
    if (P.length) { d.superficie = P; if (d.tope == null) d.tope = Math.max(0, Math.min(...P.map((q) => q[1])) - 2); }
  }
  // (Fase 92) Lo que se prende: su luz (un halo de su color) y, de noche, alumbra alrededor mientras esté prendido.
  if (m.enciende && !d.codigo.enciende) {
    d.codigo.enciende = true;
    if (m.modos) return void (m.gira && d.capa === "piso" && (d.noGira = false));   // (el aire no alumbra: sopla)
    d.codigo.luz = d.codigo.brillo || "#9fd8ff";
    if (!d.brilla) d.brilla = { x: d.w / 2, y: Math.round(d.h * 0.45), r: Math.round(Math.max(110, Math.max(d.w, d.h) * 1.3)), c: d.codigo.luz, propio: "!apagado" };
  }
  if (m.gira && d.capa === "piso") d.noGira = false;
}

/** (Fase 104) Los colores de los libros (los de sus portadas y unos pastelitos de la casita). */
const COLORES_LIBRO = ["#8b1e3f", "#234b8e", "#1e664b", "#5c2d82", "#7a4928", "#d9ccb4", "#ff86b0", "#8fd0ff", "#c9a7ff", "#94dfbd"];
const TEXTOS = new Map();
function textoDe(ruta) {
  if (!TEXTOS.has(ruta)) TEXTOS.set(ruta, fetch(rutaAUrl(ruta), { cache: "no-cache" }).then((r) => (r.ok ? r.text() : "")).then((t) => (t.length > MAX_TEXTO ? "" : t)).catch(() => ""));
  return TEXTOS.get(ruta);
}

/** Un marco aislado (sólo scripts: sin acceso a la casita, sin ventanas nuevas, sin navegar la página). */
function marco(d, html, clase, lienzo = d.codigo.lienzo) {
  const f = document.createElement("iframe");
  f.className = clase;
  f.setAttribute("sandbox", "allow-scripts");
  f.setAttribute("title", d.n);
  f.setAttribute("aria-hidden", "true");
  f.setAttribute("tabindex", "-1");
  f.setAttribute("scrolling", "no");
  f.style.cssText = lienzo
    ? `width:${lienzo}px;height:${lienzo}px;border:0;background:transparent;color-scheme:light;pointer-events:none;transform-origin:0 0;opacity:0`
    : `width:${d.w}px;height:${d.h}px;border:0;background:transparent;color-scheme:light;pointer-events:none;opacity:0`;
  f.srcdoc = html;
  return f;
}

/* ── Mensajes de los marcos (sólo se escucha a los nuestros) ── */
const DE_MARCO = new Map();   // contentWindow → { listo(), foto(datos) }
let oyendo = false;
function oir() {
  if (oyendo) return;
  oyendo = true;
  addEventListener("message", (ev) => {
    const q = DE_MARCO.get(ev.source), m = ev.data;
    if (!q || !m || typeof m !== "object") return;
    if (m.casitaListo) q.listo?.(m);
    else if (m.casitaFoto != null) q.foto?.(m);
    else if (m.casitaAlm) q.alm?.(m);
  });
}

/** De la foto (SVG con su dibujo) a una imagen PNG nítida. Si el navegador no deja, la foto tal cual (marcada). */
function aImagen(url, w, h, c = null, espejo = false) {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      try {
        const k = 2, cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
        const cx = cv.getContext("2d");
        // (Fase 96) Una vista que no viene (su lado derecho): la del otro lado, reflejada.
        if (espejo) { cx.translate(cv.width, 0); cx.scale(-1, 1); }
        // (Fase 91) Con su caja: sólo lo que dibuja, del tamaño del objeto y parado en su base.
        if (c) { const q = Math.min(w / c.w, h / c.h) * k, dw = c.w * q, dh = c.h * q; cx.drawImage(im, c.x, c.y, c.w, c.h, (cv.width - dw) / 2, cv.height - dh, dw, dh); }
        else cx.drawImage(im, 0, 0, cv.width, cv.height);
        ok({ url: cv.toDataURL("image/png"), w, h });
      } catch (e) { ok({ url, w, h, sucia: true }); }
    };
    im.onerror = () => ok(null);
    im.src = url;
  });
}

/** Pide la foto a un marco (que ya cargó). */
function pedirFoto(f, espera = 0, giro = undefined, info = null) {
  return new Promise((ok) => {
    const q = DE_MARCO.get(f.contentWindow) || {};
    const id = Math.random().toString(36).slice(2);
    const fin = setTimeout(() => ok(null), 3500);
    q.foto = (m) => {
      if (m.casitaFoto !== id) return;
      clearTimeout(fin);
      if (info) info.anda = !!m.anda;
      if (!m.svg || m.svg.length > 4_000_000) return ok(null);
      ok("data:image/svg+xml;charset=utf-8," + encodeURIComponent(m.svg));
    };
    DE_MARCO.set(f.contentWindow, q);
    setTimeout(() => { try { f.contentWindow.postMessage({ casita: "foto", id, giro }, "*"); } catch (e) { ok(null); } }, espera);
  });
}

/* ── Las fotos: una por objeto (para el 3D, la miniatura y mientras carga lo vivo) ── */
const FOTOS = new Map();   // k → { url, w, h, sucia }
let alFoto = () => {}, alAlm = () => {};
const fila = [];
let sacando = 0;
function sacarFoto(d) {
  fila.push(d);
  bombear();
}
function bombear() {
  while (sacando < 2 && fila.length) {
    const d = fila.shift();
    sacando++;
    fotoDe(d).then((v) => { if (v) { FOTOS.set(d.k, v); alFoto(d.k); } }).finally(() => { sacando--; bombear(); });
  }
}
/** (Fase 96) El archivo de la vista que toca a ese giro, y si va reflejada (el lado derecho que no vino, con el
 *  izquierdo al revés). Sin vistas: el archivo de siempre. */
function vistaEn(d, g) {
  const V = d.codigo.vistas, ruta = d.codigo.ruta;
  if (!V) return { ruta, espejo: false };
  const a = ((Math.round((+g || 0) / 90) * 90) % 360 + 360) % 360;
  if (V[a]) return { ruta: V[a], espejo: false };
  if ((a === 90 || a === 270) && V[360 - a]) return { ruta: V[360 - a], espejo: true };
  return { ruta: V[0] || ruta, espejo: false };
}
async function fotoDe(d) {
  const c = d.codigo;
  if (c.tipo === "svg") return aImagen(rutaAUrl(c.ruta), d.w, d.h);
  // (Fase 96) Con sus vistas en varios archivos: la foto de cada una (la de frente primero: de ahí sale su tamaño).
  if (c.vistas) {
    const angulos = {};
    let base = null;
    for (const g of [0, 90, 180, 270]) {
      if (!c.vistas[g]) continue;
      const im = await fotoArchivo(d, c.vistas[g]);
      if (im) { angulos[g] = im.url; base ||= im; }
    }
    for (const g of [90, 270]) if (!angulos[g] && angulos[360 - g]) { const im = await aImagen(angulos[360 - g], d.w, d.h, null, true); if (im) angulos[g] = im.url; }
    return base ? { ...base, url: angulos[0] || base.url, angulos } : null;
  }
  return fotoArchivo(d, c.ruta);
}
async function fotoArchivo(d, ruta) {
  const c = d.codigo;
  const texto = await textoDe(ruta);
  if (!texto) return null;
  if (sinTamano(texto)) c.lienzo = LIENZO;
  oir();
  // Escondido pero dentro de la pantalla (fuera de ella, el navegador lo duerme y no dibuja).
  const caja = document.createElement("div");
  caja.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;overflow:visible;opacity:.001;pointer-events:none;z-index:-1";
  const f = marco(d, paginaDe(texto, ruta), "ca-codigo-foto");
  caja.append(f);
  document.body.append(caja);
  try {
    const cargo = await new Promise((ok) => {
      const fin = setTimeout(() => ok(false), 6000);
      DE_MARCO.set(f.contentWindow, { listo: (m) => { clearTimeout(fin); aprender(d, m, ruta); ok(true); } });
    });
    if (!cargo) return null;
    // Un ratito para que dibuje (su canvas, su primera animación).
    const cj = c.lienzo ? c.cajas?.[ruta] || c.caja || { x: 0, y: 0, w: LIENZO, h: LIENZO } : null, gira = c.juego && !d.noGira && !c.vistas;
    const svg = await pedirFoto(f, 650, gira ? 0 : undefined);
    const fr = svg ? await aImagen(svg, d.w, d.h, cj) : null;
    if (!fr) return null;
    // (Fase 92/93) Un objeto de juego que gira: su foto desde sus 4 lados exactos (como los demás muebles), para el 3D y
    // para cuando no está vivo. Nada de ángulos de en medio.
    if (gira) {
      fr.angulos = { 0: fr.url };
      for (const g of [90, 180, 270]) {
        const s2 = await pedirFoto(f, 30, g);
        const im = s2 ? await aImagen(s2, d.w, d.h, cj) : null;
        if (im) fr.angulos[g] = im.url;
      }
    }
    return fr;
  } finally { DE_MARCO.delete(f.contentWindow); caja.remove(); }
}

/* ── Lo vivo: el marco con el .html dentro del objeto, sólo mientras se ve ── */
const VIVOS = new Map();   // id del objeto → { f, d, listo }
let vistos = null, estadoDe = () => ({}), bajos = () => false;
function observador() {
  if (vistos || typeof IntersectionObserver !== "function") return vistos;
  vistos = new IntersectionObserver((xs) => {
    for (const x of xs) {
      const caja = x.target, n = caja.parentElement, id = n?.dataset.id;
      if (!id) continue;
      if (x.isIntersecting) { clearTimeout(caja._apaga); encender(caja, n, id); }
      else { clearTimeout(caja._apaga); caja._apaga = setTimeout(() => apagar(caja, n, id), 1500); }
    }
  }, { rootMargin: "160px" });
  return vistos;
}
/** Lo vivo de un objeto que ya no está en la casa (se quitó, se rompió, se cerró la casita) se olvida. */
function podar() { for (const [id, v] of [...VIVOS]) if (!v.f.isConnected) { VIVOS.delete(id); DE_MARCO.delete(v.f.contentWindow); } }
async function encender(caja, n, id) {
  const d = caja._d;
  podar();
  if (!d || VIVOS.has(id) || VIVOS.size >= MAX_VIVOS || bajos()) return;
  // (Fase 96) Con sus vistas en varios archivos: el de su giro de ahorita.
  const vi = vistaEn(d, giroVivo(id));
  const texto = await textoDe(vi.ruta);
  if (!texto || !caja.isConnected || VIVOS.has(id)) return;
  if (sinTamano(texto)) d.codigo.lienzo = LIENZO;
  oir();
  const f = marco(d, paginaDe(texto, vi.ruta), "ca-codigo-vivo");
  f._ruta = vi.ruta; f._espejo = vi.espejo;
  if (d.codigo.caja) encajar(f, d);
  const v = { f, d, listo: false, ruta: vi.ruta, espejo: vi.espejo };
  VIVOS.set(id, v);
  caja.prepend(f);
  DE_MARCO.set(f.contentWindow, {
    alm: (m) => { v.alm = Array.isArray(m.rects) ? m.rects : null; if (m.fin && Array.isArray(m.lista)) alAlm(id, String(m.vista || "front"), m.lista); },
    listo: (m) => {
      v.listo = true; f._listo = true;
      aprender(d, m, vi.ruta);
      encajar(f, d);
      n.classList.add("codigo-vivo");
      mandar(id, false);
      // Su foto de verdad, ya en la pantalla (lo que dibuja con su tiempo): la del 3D y la miniatura se ponen al día.
      const cj = d.codigo.lienzo ? d.codigo.caja || { x: 0, y: 0, w: LIENZO, h: LIENZO } : null;
      if (!FOTOS.get(d.k)?.viva && !vi.espejo) setTimeout(() => { if (!f.isConnected) return; pedirFoto(f).then((s) => s && aImagen(s, d.w, d.h, cj)).then((im) => { if (im) { const ya = FOTOS.get(d.k); FOTOS.set(d.k, { ...im, viva: true, angulos: ya?.angulos ? { ...ya.angulos, [giroVivo(id)]: im.url } : null }); alFoto(d.k); } }); }, 1200);
    },
  });
}
function apagar(caja, n, id) {
  const v = VIVOS.get(id);
  if (!v || v.f.parentElement !== caja) return;
  VIVOS.delete(id);
  DE_MARCO.delete(v.f.contentWindow);
  v.f.remove();
  n?.classList.remove("codigo-vivo");
}
const giroVivo = (id) => { const g = +estadoDe(id)?.giro || 0; return ((Math.round(g / 90) * 90) % 360 + 360) % 360; };
/** Le cuenta al objeto vivo cómo está (prendido, de noche) y si lo acaban de tocar. */
function mandar(id, toque) {
  const v = VIVOS.get(id);
  if (!v?.listo) return;
  // (Fase 96) Lo giraron y esa vista es otro archivo: se cambia el marco por el de esa vista.
  if (v.d.codigo.vistas) {
    const vi = vistaEn(v.d, giroVivo(id));
    if (vi.ruta !== v.ruta || vi.espejo !== v.espejo) { const caja = v.f.parentElement, n = caja?.parentElement; if (caja) { apagar(caja, n, id); encender(caja, n, id); } return; }
  }
  try { v.f.contentWindow.postMessage({ casita: "estado", ...estadoDe(id), toque: !!toque }, "*"); } catch (e) { /* nada */ }
}

/* ── (Fase 97) Lo vivo EN EL 3D: el mismo objeto corriendo de verdad (su HTML, sus animaciones, sus funciones), en su
   propio marco encima del cuarto en 3D, visto desde el lado de la cámara (su archivo de ese lado, o setRotation). Se
   entera de lo mismo que el de la casita (prendido, noche, toques, acciones). ── */
const VIVOS3D = new Map();   // id → { caja, f, d, ruta, espejo, g, listo }
const MAX_3D = 3;
function estado3d(id, toque = false) {
  const v = VIVOS3D.get(id);
  if (!v?.listo) return;
  const e = { ...estadoDe(id), toque: !!toque };
  if (v.d.codigo.juego && !v.d.noGira && !v.d.codigo.vistas) e.giro = v.g;
  else e.giro = undefined;
  try { v.f.contentWindow.postMessage({ casita: "estado", ...e }, "*"); } catch (er) { /* nada */ }
}
async function encender3d(id, d, g) {
  const vi = vistaEn(d, g), caja = document.createElement("div");
  caja.className = "ca-3d-cod";
  caja.style.cssText = `position:absolute;left:0;top:0;width:${d.w}px;height:${d.h}px;transform-origin:0 0;pointer-events:none;overflow:visible`;
  const v = { caja, f: null, d, ruta: vi.ruta, espejo: vi.espejo, g, listo: false };
  VIVOS3D.set(id, v);
  const texto = await textoDe(vi.ruta);
  if (VIVOS3D.get(id) !== v || !texto) return;
  if (sinTamano(texto)) d.codigo.lienzo = LIENZO;
  oir();
  const f = marco(d, paginaDe(texto, vi.ruta), "ca-codigo-vivo");
  f._ruta = vi.ruta; f._espejo = vi.espejo;
  if (d.codigo.caja) encajar(f, d);
  v.f = f;
  caja.append(f);
  DE_MARCO.set(f.contentWindow, { listo: (m) => { v.listo = true; f._listo = true; aprender(d, m, vi.ruta); encajar(f, d); estado3d(id); } });
}
function quitar3d(id) {
  const v = VIVOS3D.get(id);
  if (!v) return;
  VIVOS3D.delete(id);
  if (v.f) DE_MARCO.delete(v.f.contentWindow);
  v.caja.remove();
}

/** La casita le avisa: cómo saber el estado de un objeto y si los gráficos van bajos. Regresa lo que se le puede pedir. */
export function conectarCodigo({ estado, graficosBajos, foto, almohadas }) {
  if (almohadas) alAlm = almohadas;
  if (estado) estadoDe = estado;
  if (graficosBajos) bajos = graficosBajos;
  if (foto) alFoto = foto;
  return {
    /** Lo tocaron (o cambió de estado): que se entere (el de la casita y, si está, el del 3D). */
    avisar: (id, toque = false) => { mandar(id, toque); estado3d(id, toque); },
    /** (Fase 98) ¿Hay una almohada de este objeto vivo bajo el dedo (en la pantalla)? */
    almohadaEn: (id, X, Y) => {
      const v = VIVOS.get(id);
      if (!v?.listo || !v.alm?.length || v.espejo || !v.f.isConnected) return false;
      const p = enMarco(v.f, X, Y, v.d);
      return !!p && v.alm.some((q) => p.x >= q.x - 3 && p.x <= q.x + q.w + 3 && p.y >= q.y - 3 && p.y <= q.y + q.h + 3);
    },
    /** (Fase 98) El dedo, adentro del objeto (para arrastrar sus almohadas con su propia física). */
    puntero: (id, t, X, Y) => {
      const v = VIVOS.get(id);
      if (!v?.listo) return;
      const p = enMarco(v.f, X, Y, v.d);
      if (p) try { v.f.contentWindow.postMessage({ casita: "puntero", t, x: p.x, y: p.y }, "*"); } catch (e) { /* nada */ }
    },
    /** (Fase 93) Que haga lo suyo (start/stop de una lavadora). */
    accion: (id) => { for (const v of [VIVOS.get(id), VIVOS3D.get(id)]) if (v?.listo) try { v.f.contentWindow.postMessage({ casita: "accion" }, "*"); } catch (e) { /* nada */ } },
    /**
     * (Fase 97) El objeto vivo para el 3D, visto desde el lado `g` (0, 90, 180, 270): su cajita (del tamaño del objeto,
     * para ponerla con transform). Si cambió de lado, se ajusta (otro archivo, o setRotation). null si ya hay muchos
     * o los gráficos van bajos.
     */
    marco3d: (id, d, g) => {
      if (bajos() || d?.codigo?.tipo !== "html") return null;
      g = ((Math.round((+g || 0) / 90) * 90) % 360 + 360) % 360;
      let v = VIVOS3D.get(id);
      if (v && v.d.codigo.vistas) { const vi = vistaEn(v.d, g); if (vi.ruta !== v.ruta || vi.espejo !== v.espejo) { quitar3d(id); v = null; } }
      if (!v) { if (VIVOS3D.size >= MAX_3D) return null; encender3d(id, d, g); v = VIVOS3D.get(id); }
      if (v.g !== g) { v.g = g; estado3d(id); }
      if (v.f && v.d.codigo.caja && v.caja.style.width !== d.w + "px") { v.caja.style.width = d.w + "px"; v.caja.style.height = d.h + "px"; encajar(v.f, d); }
      return v;
    },
    quitar3d,
    /** (Fase 97) Al cerrar el 3D (o los que ya no se ven): fuera sus marcos. */
    quitarTodo3d: (menos = null) => { for (const id of [...VIVOS3D.keys()]) if (!menos || !menos.has(id)) quitar3d(id); },
    /** (Fase 94) Para el 3D: la foto de ahorita del objeto vivo (desde el lado `g`, si gira). Al acabar, `avisarTodos`
     *  lo regresa a su giro de siempre. */
    fotoViva: async (id, g) => {
      const v = VIVOS.get(id);
      if (!v?.listo || !v.f.isConnected) return null;
      const d = v.d, info = {}, gira = typeof g === "number" && d.codigo.juego && !d.noGira && !d.codigo.vistas;
      // (Fase 96) Con sus vistas en archivos: sólo si lo vivo es la vista que se ve desde ahí (si no, su foto).
      if (d.codigo.vistas) { const vi = vistaEn(d, g); if (vi.ruta !== v.ruta || vi.espejo !== v.espejo) return null; }
      const s = await pedirFoto(v.f, 0, gira ? g : undefined, info);
      v.anda = !!info.anda;
      if (!s) return null;
      const cj = d.codigo.lienzo ? d.codigo.cajas?.[v.ruta] || d.codigo.caja || { x: 0, y: 0, w: LIENZO, h: LIENZO } : null;
      return (await aImagen(s, d.w, d.h, cj, v.espejo))?.url || null;
    },
    /** (Fase 94) ¿Está funcionando (la lavadora lavando)? Lo que dijo en su última foto. */
    anda: (id) => !!VIVOS.get(id)?.anda,
    /** (Fase 104) Que se enteren sólo los que cumplan (las ventanas: la hora, el clima, un relámpago). */
    avisarSi: (cumple) => { for (const [id, v] of VIVOS) if (cumple(v.d)) mandar(id, false); for (const [id, v] of VIVOS3D) if (cumple(v.d)) estado3d(id); },
    /** (Fase 104) Un recado de una vez (el libro que cae y rebota): va con el estado de ahorita. */
    recado: (id, extra) => { for (const v of [VIVOS.get(id), VIVOS3D.get(id)]) if (v?.listo) try { v.f.contentWindow.postMessage({ casita: "estado", ...estadoDe(id), ...extra }, "*"); } catch (e) { /* nada */ } },
    /** Cambió algo de todos (la noche): que todos se enteren. */
    avisarTodos: () => { for (const id of VIVOS.keys()) mandar(id, false); },
    /** Apagar todo lo vivo (al cerrar la casita). */
    apagarTodo: () => { for (const [id, v] of [...VIVOS]) { const caja = v.f.parentElement; if (caja) apagar(caja, caja.parentElement, id); else VIVOS.delete(id); } },
  };
}

/* ── El dibujo de siempre: su foto (o un cartelito lindo mientras sale) ── */
/** (Fase 92) La foto desde un ángulo (la más cercana que haya). */
function fotoEn(F, g) {
  if (!F) return null;
  if (!F.angulos) return F.url;
  const a = ((Math.round(g / 90) * 90) % 360 + 360) % 360;
  return F.angulos[a] || F.angulos[0] || F.url;
}
function arteDe(d, e) {
  const w = d.w, h = d.h, F = FOTOS.get(d.k);
  const url = d.codigo.tipo === "svg" ? rutaAUrl(d.codigo.ruta) : fotoEn(F, +e?.giro || 0);
  if (url) return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><image class="cod-foto" href="${url.replace(/"/g, "%22")}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/></svg>`;
  const r = Math.min(18, w / 5, h / 5), c = d.codigo.brillo || "#ff9ec7";
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="codg-${d.k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient></defs><rect class="cod-espera" x="2" y="2" width="${w - 4}" height="${h - 4}" rx="${r}" fill="url(#codg-${d.k})" stroke="${c}" stroke-width="2" stroke-dasharray="6 5"/><path d="M${w / 2} ${h / 2 - 12}c1.6 7 4 9.4 11 11-7 1.6-9.4 4-11 11-1.6-7-4-9.4-11-11 7-1.6 9.4-4 11-11z" fill="${c}"/></svg>`;
}

/* ── El catálogo ── */
let cargando = null;
/** Busca tus objetos de código (una sola vez) y los pone en el catálogo. Regresa cuántos hay. */
export function cargarCodigo() {
  return (cargando ||= (async () => {
    let objs = [];
    try { const r = await fetch(rutaAUrl("assets/objetos-codigo/indice.json"), { cache: "no-cache" }); if (r.ok) objs = (await r.json()).objetos || []; } catch (e) { /* sin lista */ }
    let n = 0;
    for (const o of objs.slice(0, MAX_OBJETOS)) { try { if (registrar(o)) n++; } catch (e) { /* ése no */ } }
    return n;
  })());
}

/** Un objeto de código en el catálogo, con la física de su material. */
function registrar(o) {
  const C = CARPETAS[o.carpeta];
  if (!C || !o.ruta || !/^assets\/objetos-codigo\//.test(o.ruta) || !/\.(html?|svg)$/i.test(o.ruta)) return false;
  const w = Math.max(12, Math.min(420, +o.ancho || 100)), h = Math.max(12, Math.min(320, +o.alto || 100));
  const capa = o.capa === "pared" || C.capa === "pared" ? "pared" : "piso";
  const k = claveCorta("cod", o.id);   // (corta: el servidor guarda hasta 24 letras del tipo)
  const material = ["vidrio", "decoracion", "mueble"].includes(o.material) ? o.material : "decoracion";
  const tipo = /\.svg$/i.test(o.ruta) ? "svg" : "html";
  const d = {
    k, n: String(o.nombre || "Mi objeto").slice(0, 40), cat: C.cat, capa, w, h, propio: true, ya34: true,
    codigo: { ruta: o.ruta, tipo, material, brillo: o.brillo || null, vistas: vistasOk(o.vistas, tipo), altoConTodo: o.altoConTodo > 0 && o.altoConTodo <= 320 ? +o.altoConTodo : null },
    y: capa === "pared" ? 300 : 505, al: "codigo", noGira: true,
  };
  // (Fase 96) Con sus vistas en varios archivos: gira como los muebles (de 90 en 90), cada lado con su archivo.
  if (d.codigo.vistas && capa === "piso") d.noGira = false;
  // (Fase 104) Fijo en la pared (una ventana): no se arrastra, no se cae ni se patea.
  if (o.fijo) { d.fijo = true; d.codigo.fijo = true; }
  // La física de su material (la de siempre: fisica.js e index.js).
  const chico = h <= 120 && w <= 100, alto = h > w * 1.25;
  if (material === "vidrio") { d.fragil = "vidrio"; if (chico) { d.portatil = true; d.noEstorba = true; } }
  else if (material === "decoracion") { d.fragil = "talavera"; if (chico) { d.portatil = true; d.noEstorba = true; } else if (alto) d.volcable = true; }
  else if (!o.fijo) { d.pesado = true; if (h > w * 1.6) d.volcable = true; if (o.encima != null) d.tope = Math.max(0, Math.min(h - 8, +o.encima)); }
  // Brilla: con su color (y de noche alumbra alrededor mientras esté prendido).
  if (o.brillo) d.brilla = { x: w / 2, y: Math.round(h * 0.45), r: Math.round(Math.max(90, Math.max(w, h) * 1.15)), c: o.brillo, propio: "!apagado" };
  d.arte = (e) => arteDe(d, e);
  // (Fase 92) En el 3D: la foto del lado que se ve desde la cámara.
  d.vistaEn = (g) => { const u = fotoEn(FOTOS.get(k), g); return u ? { url: u, w: d.w, h: d.h } : null; };
  d.vista = () => { const F = FOTOS.get(k); return F ? { url: F.url, w, h } : null; };
  // Lo vivo (sólo los .html): su marco va encima del dibujo; el brillito del vidrio, encima de todo.
  d.dom = () => {
    const caja = document.createElement("div");
    caja.className = "ca-codigo";
    caja._d = d;
    if (material === "vidrio") caja.append(Object.assign(document.createElement("i"), { className: "cod-destello" }));
    if (tipo === "html") requestAnimationFrame(() => { if (caja.isConnected) observador()?.observe(caja); });
    return caja;
  };
  CATALOGO[k] = d;
  // (Fase 104) La ventana fija (.fijo) reemplaza a la ventana de siempre en todos los cuartos, también las que ya estaban
  // puestas: el mismo lugar del catálogo («Ventana», en Decorar), su rayito de sol y sus cortinas (`e.cerrada`).
  if (o.fijo && capa === "pared" && /ventana|window/i.test(`${o.ruta} ${o.nombre}`) && CATALOGO.ventana && !CATALOGO.ventana.codigo) {
    const vieja = CATALOGO.ventana;
    Object.assign(d, { n: "Ventana", cat: vieja.cat, rayo: true, y: vieja.y ?? d.y });
    delete CATALOGO[k];
    Object.defineProperty(CATALOGO, k, { value: d, enumerable: false, configurable: true, writable: true });
    CATALOGO.ventana = d;
  }
  // (Fase 96) Sus vistas sueltas de antes (si ya estaban puestas en la casa) ahora son este mismo objeto.
  for (const a of Array.isArray(o.alias) ? o.alias.slice(0, 8) : []) {
    const k2 = claveCorta("cod", String(a));
    if (!(k2 in CATALOGO)) Object.defineProperty(CATALOGO, k2, { value: d, enumerable: false, configurable: true, writable: true });
  }
  sacarFoto(d);
  return true;
}
/** (Fase 96) Las vistas que vienen en la lista: sólo archivos de la carpeta de objetos y del mismo tipo. */
function vistasOk(V, tipo) {
  if (!V || typeof V !== "object" || tipo !== "html") return null;
  const r = {};
  for (const g of [0, 90, 180, 270]) { const x = V[g]; if (typeof x === "string" && /^assets\/objetos-codigo\//.test(x) && !/\.\./.test(x) && /\.html?$/i.test(x)) r[g] = x; }
  return Object.keys(r).length >= 2 ? r : null;
}

/**
 * (Fase 92) VER EN GRANDE: el objeto vivo en una ventanita, con lo que se le puede hacer (prender, girar, darle la
 * vuelta entera) antes de ponerlo en la casa. `poner` lo pone en el cuarto.
 */
export async function verCodigo(d, poner) {
  document.querySelector(".ca-ver-cod")?.remove();
  const c = d.codigo, B = Math.max(180, Math.min(300, innerWidth - 90, innerHeight - 320));
  const capa = Object.assign(document.createElement("div"), { className: "ca-ver-cod" });
  capa.setAttribute("role", "dialog"); capa.setAttribute("aria-modal", "true"); capa.setAttribute("aria-label", d.n);
  const tarjeta = Object.assign(document.createElement("div"), { className: "ca-ver-tarjeta" });
  const tit = Object.assign(document.createElement("b"), { className: "ca-ver-t", textContent: d.n });
  const sub = Object.assign(document.createElement("small"), { className: "ca-ver-sub", textContent: { vidrio: "Vidrio: se rompe si se cae", decoracion: "Decoración: se patea y se puede romper", mueble: "Mueble: pesado, no se rompe" }[c.material] || "" });
  const escena = Object.assign(document.createElement("div"), { className: "ca-ver-escena" });
  escena.style.width = escena.style.height = B + "px";
  const fila = Object.assign(document.createElement("div"), { className: "ca-ver-botones" });
  const boton = (t, al, clase = "") => { const x = Object.assign(document.createElement("button"), { type: "button", className: "ca-ver-b " + clase, textContent: t }); x.addEventListener("click", al); fila.append(x); return x; };
  tarjeta.append(tit, sub, escena, fila);
  capa.append(tarjeta);
  // Dentro de la casita (que va encima de todo lo demás); ya en la página, para que su marco tenga ventana.
  (document.querySelector(".jt-capa.ver") || document.querySelector(".ca") || document.body).append(capa);
  let f = null, on = true, giro = 0, vuelta = 0, tVuelta = 0, color;
  const cerrar = () => { clearInterval(tVuelta); if (f) DE_MARCO.delete(f.contentWindow); capa.remove(); removeEventListener("keydown", tecla, true); };
  const tecla = (e) => { if (e.key === "Escape") { e.stopPropagation(); cerrar(); } };
  addEventListener("keydown", tecla, true);
  capa.addEventListener("click", (e) => { if (e.target === capa) cerrar(); });
  const mandarVer = () => { try { f?.contentWindow.postMessage({ casita: "estado", on, noche: false, giro, color }, "*"); } catch (e) { /* nada */ } };
  // El objeto: un .svg es su dibujo; un .html, vivo en su marco aislado, del tamaño de la escena.
  if (c.tipo === "svg") {
    const im = Object.assign(document.createElement("img"), { src: rutaAUrl(c.ruta), alt: "" });
    escena.append(im);
  } else {
    const texto = await textoDe(c.ruta);
    if (sinTamano(texto)) c.lienzo = LIENZO;
    oir();
    const k = Math.min(B / d.w, B / d.h), cara = { ...d, w: Math.round(d.w * k), h: Math.round(d.h * k) };
    f = marco(cara, paginaDe(texto, c.ruta), "ca-ver-marco", c.lienzo);
    const caja = Object.assign(document.createElement("div"), { className: "ca-ver-objeto" });
    caja.style.width = cara.w + "px"; caja.style.height = cara.h + "px";
    caja.append(f);
    escena.append(caja);
    if (!c.lienzo) { f.style.width = d.w + "px"; f.style.height = d.h + "px"; f.style.transformOrigin = "0 0"; f.style.transform = `scale(${k})`; }
    // (Fase 98) Aquí sí lo tocas tú directo (arrastrar las almohadas del sofá, por ejemplo).
    f.style.pointerEvents = "auto";
    DE_MARCO.set(f.contentWindow, { listo: (m) => {
      f._listo = true; aprender(d, m); encajar(f, { ...cara, codigo: c }); mandarVer();
      // (Fase 98) Sus colores (los de su paleta), para probarlos antes de ponerlo.
      if (d.colores && !tarjeta.querySelector(".ca-ver-colores")) {
        const cs = Object.assign(document.createElement("div"), { className: "ca-ver-colores" });
        cs.setAttribute("role", "radiogroup"); cs.setAttribute("aria-label", "Colores");
        d.colores.forEach((h, i) => { const b = Object.assign(document.createElement("button"), { type: "button", className: "ca-sel-col" + (i ? "" : " on") }); b.style.setProperty("--c", h); b.setAttribute("aria-label", `Color ${i + 1}`); b.addEventListener("click", () => { color = h; cs.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); mandarVer(); }); cs.append(b); });
        tarjeta.insertBefore(cs, fila);
      }
    } });
  }
  if (c.ciclo) { let anda = false; const b = boton("Encender", () => { anda = !anda; b.textContent = anda ? "Detener" : "Encender"; try { f?.contentWindow.postMessage({ casita: "accion" }, "*"); } catch (e) { /* nada */ } }); }
  else if (c.enciende) { const b = boton("Apagar", () => { on = !on; b.textContent = on ? "Apagar" : "Prender"; mandarVer(); }); }
  if (c.juego && !d.noGira) {
    boton("Girar", () => { giro = (giro + 90) % 360; mandarVer(); });
    const v = boton("Dar la vuelta", () => {
      if (tVuelta) { clearInterval(tVuelta); tVuelta = 0; v.textContent = "Dar la vuelta"; return; }
      v.textContent = "Parar";
      tVuelta = setInterval(() => { vuelta = (vuelta + 3) % 360; giro = vuelta; mandarVer(); }, 33);
    });
  }
  boton("Ponerlo aquí", () => { cerrar(); poner?.(); }, "primario");
  boton("Cerrar", cerrar);
  fila.querySelector(".primario")?.focus();
}

/** (Fase 98) De la pantalla a adentro del marco (su ventanita de LIENZO × LIENZO, o del tamaño del objeto). */
function enMarco(f, X, Y, d) {
  const r = f.getBoundingClientRect(), L = d.codigo.lienzo, W = L || d.w, H = L || d.h;
  if (!r.width || !r.height) return null;
  return { x: ((X - r.left) / r.width) * W, y: ((Y - r.top) / r.height) * H };
}
/** (Fase 91) Lo vivo dentro de un objeto, otra vez a su medida (cuando cambió su tamaño). */
export function reencajar(n) { for (const v of VIVOS.values()) if (n?.contains(v.f)) encajar(v.f, v.d); }

/** La foto de un objeto de código (para quien la necesite: los pedacitos al romperse, por ejemplo). */
export const fotoCodigo = (k) => FOTOS.get(k) || null;
export const sinMovimiento = sinMov;
