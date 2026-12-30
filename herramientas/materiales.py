"""
(Fase 126) Arma los materiales escaneados de la casita: EditorDev/assets/materiales/tono.webp y relieve.webp.

Las fotos son CC0 (libres): de Poly Haven (polyhaven.com) y de ambientCG (ambientcg.com). No van en el repo (pesan
mucho); si hay que rehacerlos, se bajan a dos carpetas, en 1K y JPG:

  <texturas>/<nombre>_diff.jpg, _nor_gl.jpg, _rough.jpg y _ao.jpg   (Poly Haven; los nombres están en L)
  <ambient>/<nombre>/<nombre>_1K-JPG_Color.jpg, _NormalGL.jpg y _Roughness.jpg   (ambientCG)

  python3 -I herramientas/materiales.py <texturas> <ambient> <salida>

De cada uno se toma un pedazo, se hace que se repita sin costura, se le quita su color propio (queda sólo cuánto aclara u
oscurece cada cuadrito, 128 = igual: así no cambia el color de ningún mueble) y se baja a 128 × 128. Pide numpy y Pillow.
"""
import sys,os
import numpy as np
from PIL import Image
T,A,OUT=sys.argv[1:4]
N=128
def ph(k): return (f'{T}/{k}_diff.jpg',f'{T}/{k}_nor_gl.jpg',f'{T}/{k}_rough.jpg',f'{T}/{k}_ao.jpg')
def am(k):
    b=f'{A}/{k}/{k}_1K-JPG_'; return (b+'Color.jpg',b+'NormalGL.jpg',b+'Roughness.jpg',None)
# nombre, archivos, recorte (x,y,lado), girar, contraste del tono, relieve, rugosidad, cuanto color propio
L=[('madera',ph('walnut_veneer_02'),(0,0,1024),0,.085,.16,.10,.5),
('roble',ph('oak_veneer_01'),(0,0,1024),1,.075,.14,.10,.5),
('lino',ph('rough_linen'),(100,100,420),0,.055,.24,.06,.3),
('terciopelo',ph('velour_velvet'),(0,0,700),0,.06,.20,.06,.25),
('rizo',ph('curly_teddy_natural'),(0,0,760),0,.085,.30,.05,.3),
('cuero',ph('leather_white'),(0,0,460),0,.04,.22,.10,.2),
('mezclilla',ph('denim_fabric'),(120,560,230),0,.085,.22,.05,.3),
('yeso',ph('white_plaster_02'),(0,0,1024),0,.045,.12,.10,.3),
('tosco',ph('sandstone_cracks'),(0,0,760),0,.085,.26,.08,.4),
('metal',am('Metal009'),(0,0,700),0,.05,.10,.16,.1),
('pasto',ph('leafy_grass'),(0,0,1024),0,.15,.34,.05,.55),
('corteza',ph('jolcham_oak_bark_01'),(0,0,1024),0,.16,.34,.06,.35),
('tejido',ph('knitted_fleece'),(0,0,420),0,.06,.26,.05,.2),
('marmol',am('Marble012'),(0,0,1024),0,.06,.04,.10,.4),
('espiga',ph('poly_wool_herringbone'),(0,0,460),0,.07,.24,.05,.2),
('papel',ph('beige_wall_001'),(0,0,520),0,.035,.20,.06,.2)]
def carga(f,caja,rot,modo='RGB'):
    im=Image.open(f).convert(modo); w=im.size[0]; x,y,l=[int(v*w/1024) for v in caja]
    im=im.crop((x,y,x+l,y+l)); 
    if rot: im=im.rotate(90)
    return im
def junta(a):  # que se repita sin costura: se mezcla con ella misma corrida media vuelta
    n=a.shape[0]; b=np.roll(np.roll(a,n//2,0),n//2,1)
    t=np.abs(np.arange(n)-(n-1)/2)/(n/2); m=np.maximum(t[:,None],t[None,:]); m=np.clip((m-.72)/.24,0,1); m=m*m*(3-2*m)
    # en la orilla se usa la copia corrida (que ahi no tiene costura)
    while m.ndim<a.ndim: m=m[...,None]
    r=a*(1-m)+b*m
    return r
G1=np.zeros((4*N,4*N,3),np.uint8); G2=np.zeros((4*N,4*N,3),np.uint8)
for i,(k,fs,caja,rot,ct,re,ru,cr) in enumerate(L):
    M=256
    c=np.asarray(carga(fs[0],caja,rot).resize((M,M),Image.LANCZOS),float)/255
    ao=np.asarray(carga(fs[3],caja,rot,'L').resize((M,M),Image.LANCZOS),float)/255 if fs[3] and os.path.exists(fs[3]) else np.ones((M,M))
    n=np.asarray(carga(fs[1],caja,rot).resize((M,M),Image.LANCZOS),float)/127.5-1
    r=np.asarray(carga(fs[2],caja,rot,'L').resize((M,M),Image.LANCZOS),float)/255
    c=c*(ao[...,None]**.8)
    completo=caja[2]==1024
    if not completo: c,n,r=junta(c),junta(n),junta(r)
    nx,ny=n[...,0],n[...,1]
    if rot: nx,ny=-ny,nx
    ny=-ny   # (hacia abajo, como en la casita)
    # sin lo grande: se le quita su promedio lento
    F=np.fft.fft2; I=lambda z:np.real(np.fft.ifft2(z)); fx=np.fft.fftfreq(M)*M; g=np.exp(-(fx[:,None]**2+fx[None,:]**2)/(2*2.2**2))
    lento=np.stack([I(F(c[...,q])*g) for q in range(3)],-1)
    m=c/np.maximum(lento*.75+c.mean((0,1))*.25,.02); m/=m.mean((0,1))
    y=m@np.array([.3,.59,.11]); m=y[...,None]+(m-y[...,None])*cr
    baja=lambda z:np.array(Image.fromarray(z.astype(np.float32)).resize((N,N),Image.BOX))
    m=np.stack([baja(m[...,q]) for q in range(3)],-1); y=m@np.array([.3,.59,.11]); s=y.std()
    m=1+(m-1)*min(ct/max(s,1e-3),6); m=np.clip(m,.45,1.6); m/=m.mean((0,1))
    nx,ny,r=baja(nx),baja(ny),baja(r)
    # el relieve de la luz del dibujo ayuda cuando el mapa quedo muy liso
    y=m@np.array([.3,.59,.11]); gx=(np.roll(y,1,1)-np.roll(y,-1,1)); gy=(np.roll(y,1,0)-np.roll(y,-1,0))
    nx-=nx.mean(); ny-=ny.mean(); e=np.sqrt((nx**2+ny**2).mean()); eg=np.sqrt((gx**2+gy**2).mean())
    nx=nx/max(e,1e-3)*re*.75+gx/max(eg,1e-3)*re*.45; ny=ny/max(e,1e-3)*re*.75+gy/max(eg,1e-3)*re*.45
    r=(r-r.mean())/max(r.std(),1e-3)*ru*.6
    X,Y=(i%4)*N,(i//4)*N
    G1[Y:Y+N,X:X+N]=np.clip(m*127.5+.5,0,255); G2[Y:Y+N,X:X+N]=np.clip(np.stack([nx,ny,r],-1)*127+128.5,0,255)
    print(k,round(float(s),3),round(float(e),3),'std',round(float((m@np.array([.3,.59,.11])).std()),3))
Image.fromarray(G1).save(OUT+'/tono.webp',quality=82,method=6); Image.fromarray(G2).save(OUT+'/relieve.webp',quality=84,method=6)
