# Animación de los monitos de siempre (Fase 113)

Auditoría, reconstrucción y resultados del sistema de animación de **los personajes principales**: los dos monitos
clásicos (tu monito y el de tu amorcito, estilo «clásico», con cualquier ropa, peinado y colores). No se tocaron la
muñeca, el muñeco, Florecita, Lupita ni el gatito. No se tocó el editor (ni sus herramientas, su interfaz o su sistema
de crear animaciones).

## 1. Auditoría: cómo estaba

### Personajes y dibujo

| Pieza | Archivo | Qué es |
| --- | --- | --- |
| Dibujo del monito | `monito.js` + `cuerpo.js` | Un SVG de 100 × 170 en pixel art (cuadritos de 2) con partes separadas: cabeza (`ca-cabeza`), torso, brazos (`ca-bi`, `ca-bd`, con antebrazo), piernas (`ca-pi`, `ca-pd`, con canilla), sombra y caritas (ojos `ojo-n/f/z/c/g/s`, bocas `bo-n/a/o/t/b`, cejas de enojo). |
| Animación | `styles/casita.css` | Las partes se giraban y movían con CSS: **119 reglas con animación en 45 clases de estado** (`camina`, `corre`, `g-saluda`, `g-baila`, `g-brinca`, `recoge`, `aterriza`, `cocinando`, `limpiando`, `sentado`, etc.). |
| Monito de bulto | `monito3d.js` | El mismo monito hecho de cubitos (con su ropa y su cabeza en pixel), que ya se usaba para sentarse, acostarse, la tina, el columpio y la cama. |
| Movimiento | `index.js` | `_caminar` (a 168 px/s; trota a 246 px/s si va a más de 640 px), `_mirar`, `_orientar`, `gesto`, `juntos`. |

### Direcciones

Sólo había **tres vistas** (de frente, de lado y de espaldas); la izquierda era el dibujo de la derecha **en espejo**
(la luz y los detalles asimétricos —el peinado de lado, la cola, el moño— quedaban al revés). Voltear era
**instantáneo** (un cambio de clase, con un saltito de 3 px).

### Deficiencias encontradas

1. **Pixel art emborronado**: girar partes de un dibujo pixel con `transform: rotate` las suaviza (bordes borrosos,
   cuadritos torcidos) en cada pose intermedia.
2. **Pies que se resbalan**: el ciclo de caminar duraba 0.8 s fijos y el de correr 0.56 s, fuera cual fuera la
   velocidad real; la distancia que avanzaba un paso no coincidía con la que recorría el monito.
3. **Movimientos mecánicos**: casi todo eran senos de ida y vuelta (`alternate`), sin anticipación, sin recuperación y
   sin peso: el cuerpo no bajaba al apoyar ni subía al impulsarse, los brazos no tenían codo suelto.
4. **Sin transiciones**: de quieto a caminar, de caminar a quieto y de un gesto a otro se cortaba de golpe.
5. **Giros de golpe** y la izquierda en espejo (ver «Direcciones»).
6. **Estirar y aplastar con escala** (`caja.animate` al arrancar): deforma los pixeles.
7. **Reposo pobre**: una respiración igual siempre; el parpadeo cada 9.2 s exactos.
8. **Pasos que no suenan con el pie**: el sonido de los pasos iba con su propio reloj (cada 400 ms caminando y 300 ms
   corriendo), sin relación con el pie que toca el piso.
9. **Lo de juntos de frente a la cámara**: abrazo, besito y chócalas se hacían los dos viendo de frente (con el cuerpo
   ladeado con CSS), sin verse uno al otro.

## 2. Lo que se hizo

### El animador de pixel (`animador.js`, nuevo)

Cada cuadro del monito clásico ahora **se dibuja en pixel art** desde el esqueleto del monito de bulto (el mismo
modelo: su ropa, peinado, colores y caritas), con **poses diseñadas a mano** en grados por hueso (muslo, rodilla,
brazo, codo, apertura del brazo, tronco, ladeo, cabeza). Nada se gira con CSS: cada cuadro es pixel nítido, a la misma
escala que el dibujo de siempre (1.76 px por cuadrito) y con la misma paleta y contorno.

- **Ocho direcciones de verdad** (S, SE, E, NE, N, NW, W, SW), todas dibujadas desde el modelo: la luz siempre del
  mismo lado y el peinado del lado correcto (nada de espejos). Al voltear pasa por las direcciones de en medio (un paso
  cada 55 ms).
- **Máquina de estados**: cada acción tiene ENTRADA (preparación/anticipación), CICLO (se repite) y SALIDA
  (recuperación). Al cambiar de acción se pone la transición que toca: *arranque* (pasa el peso a un pie), *frena* (se
  asienta y los brazos siguen tantito) o la salida del gesto anterior. Un gesto que se interrumpe no se corta: termina
  su salida o entra directo la nueva acción si es caminar.
- **Tiempo real, no por cuadros fijos**: cada cuadro dura sus milisegundos; al caminar o correr, la duración sale de la
  **velocidad real** (la vuelta de dos pasos = lo que avanza la zancada de la pierna ÷ la velocidad), así **los pies no
  se resbalan**. Si el teléfono va lento, se salta lo que toque sin acelerar ni frenar.
- **Los pasos suenan cuando el talón toca el piso** (cuadros de contacto del ciclo), caminando o corriendo. Con
  «reducir movimiento» del sistema el monito no cambia de cuadro, y ahí los pasos siguen con su reloj de antes.
- **Pies en el piso**: en cada cuadro se busca el pixel más bajo y se asienta en el suelo; sólo despega lo que diga la
  pose (brincos, fase de vuelo al correr).
- **Lo que trae en la mano** va en la mano del dibujo (el modelo dice dónde quedó la mano en cada cuadro).
- **Caritas**: las del gesto; si no, las de su estado como antes (enamorado = ojitos de corazón, sorpresa, contento,
  con sueño, con hambre/sed/aburrido = boquita triste); y si no, **parpadea a ratos distintos** (2 a 6 s).
- **Funciona en todas partes**: en la casita, en su reflejo del piso brillante y en el cuarto en 3D (ahí, la dirección
  se calcula desde la cámara).

### Animaciones (cuadros: entrada + ciclo + salida)

| Animación | Cuadros | Lo que tiene |
| --- | --- | --- |
| Quieto | 0+4+0 | Respira (hombros y brazos), parpadeo al azar; de vez en cuando **pasa el peso** a un pie (1+1+1) o **voltea a ver** a un lado (1+2+1, la cabeza aparte). |
| Arranque / frena | 1 / 2 | Transiciones de quieto a caminar y de caminar a quieto. |
| Caminar | 0+8+0 | Contacto, recibe el peso, paso, impulso… y lo mismo con el otro pie; brazos al revés de las piernas con el codo suelto; la cabeza llega medio cuadrito después. Ritmo por velocidad. |
| Correr | 0+8+0 | Inclinado, rodillas altas, codos a 90° que bombean, **dos cuadros en el aire**. Ritmo por velocidad. |
| Saludar | 2+2+2 | Baja tantito el brazo (anticipa), lo sube, mueve la mano y lo baja con calma. |
| Bailar | 1+8+1 | Cadera de lado a lado, brazos arriba por turnos, rebote en las rodillas. |
| Brincar | 6+0+0 | Se agacha, despega con los brazos arriba, encoge las piernas, cae y amortigua. |
| Aplaudir, reír, guiño, sorpresa, pensar, estirarse, tristecito, enojadito | 1–4 cada parte | Cada uno con su intención, su carita y su ritmo (ver comentarios en `animador.js`). |
| Besito / beso volado / corazón | 3+1+1 / 3+1+1 / 1+2+1 | La mano a la boca y lo manda; corazón con las manos arriba de la cabeza. |
| Recoger | 5+0+0 | Se prepara, se agacha doblando rodillas, alcanza, agarra y se levanta. |
| Comer, platicar | 0+4+0 | La mano a la boca y mastica; la boca y la mano acompañan el globito. |
| Pancita, suspiro, apurado, aterrizar | 2 / 2 / 2 / 2 | Lo de las necesidades y la caída. |
| **Juntos** | | |
| Abrazo | 1+2+1 | Se voltean a ver **de tres cuartos**, abren los brazos, aprietan (ojos cerrados) y sueltan. |
| Besito de los dos | 2+2+1 | Se voltean, se inclinan uno al otro con los ojos cerrados y se mecen. |
| Chócalas | 2+1+1 | Arma la mano y la sube; cada uno usa **la mano del lado del otro** (las de los dos lados se hacen en espejo del esqueleto, no de la imagen). |
| De la manita | 1+2+0 | De frente, el brazo hacia su amorcito, con ojitos de corazón. |
| Selfie | 1+1+1 | Uno con la señal de paz y el otro con el brazo arriba. |
| Cosquillas | 1+2+1 | Quien las hace se inclina con las dos manos; quien las recibe se ríe; se voltean a ver. |
| Empujar el columpio | 3+0+2 | Se echa para atrás, empuja con los brazos estirados dando un paso y regresa. |

### Lo que sigue con el dibujo de antes (a propósito)

Barrer, sacudir, aspirar, regar, cocinar, tocar instrumentos, bañarse, que lo carguen, comer en la mesa con cuchara y
el trampolín usan cosas largas o muebles especiales pegados al dibujo de antes; ahí se queda el dibujo SVG con sus
animaciones de siempre (nada se quitó). Sentado, acostado, en la tina y en el columpio ya eran del monito de bulto.
En gráficos «Máximo rendimiento» también se queda el dibujo de antes.

## 3. Cambios técnicos

| Archivo | Cambio |
| --- | --- |
| `components/casita/animador.js` | Nuevo: clips, máquina de estados, giros, ritmo por velocidad, caché de cuadros, adelanto en tiempo libre. |
| `components/casita/monito3d.js` | Caritas extra para los gestos (`carasExtra`), la cabeza que voltea aparte (`cabezaGiro`) o se desfasa (`cabezaX`), dónde queda la mano (`manos`). El modelo se arma por pedacitos (cede el turno entre cada uno) para no congelar la pantalla. |
| `components/casita/index.js` | Conecta el animador (vestir, apagar); el aplastado con escala, el giro con escala y el saltito de voltear ya no se aplican al monito de pixel; sus pasos suenan desde el animador. |
| `styles/casita.css` | El lienzo del monito de pixel (`.ca-px`, `image-rendering: pixelated`, sin desenfoque); el dibujo SVG queda invisible pero tocable (para tocar al monito) y su sombra se ve. |

## 4. Pruebas (lo que sí se revisó)

- **Hojas de cuadros** de cada animación en S, E y N (y SE/SW para las de juntos), cuadro por cuadro, con el monito
  y la monita. Se rehicieron las poses que no se entendían de frente: chócalas, selfie, corazón, beso volado y
  tristecito.
- **En el juego** (Chromium como teléfono, 390 × 844): quieto, caminar a la derecha, izquierda y hacia atrás (pasa por
  las direcciones de en medio), correr, saludar, brincar, bailar, besito, enojado, con una flor en la mano, sentarse en
  el sofá y pararse; el cuarto en 3D desde cuatro ángulos (de frente, de lado, de espaldas, del otro lado), caminando
  y saludando en el 3D; el reflejo en el piso de madera (con lo que trae en la mano); con su amorcito: abrazo, besito,
  chócalas, manita, selfie y cosquillas (empujar el columpio, sólo en hojas de cuadros). Sin errores de JavaScript.
- **Los pasos**: caminando suenan en los cuadros de contacto (0, 4, 0, 4…), cada ~300 ms a la velocidad normal.
- **Rendimiento** (CPU 4 veces más lenta, como un teléfono sencillo): caminando, igual o mejor que antes (8 cuadros por
  segundo contra 9 sin el animador en esa prueba, con el peor cuadro en 250–600 ms en los dos casos: lo pesado es el
  resto de la casita). Armar el modelo al cambiarse de ropa bloqueaba la pantalla de un jalón (430 ms en compu, 3 s
  con la CPU lenta en la primera versión); ahora va en su propia tarea y por pedacitos (el más largo, 75 ms en compu), y
  cambiarse de ropa tarda lo mismo que antes de esta fase.
- **Regresiones** (todas sin errores): poses sentado y acostado, sentarse en cuatro direcciones, gatito, muñeco y
  muñeca (también sentados), Florecita, llenar/bajar barritas, jugar en el 3D, comer en el 3D y el recorrido.

## 5. Lo que queda pendiente (honesto)

- El pelo es parte del dibujo de la cabeza: no tiene su propio «follow-through»; sólo la cabeza llega un poco después.
- Las acciones de la lista «sigue con el dibujo de antes» no se rehicieron en pixel.
- La primera vez que aparece una pose nueva se dibuja en ese momento (8 a 25 ms); en teléfonos muy lentos puede
  notarse un tirón la primera vez. Caminar en las ocho direcciones y estar quieto se adelantan en tiempo libre.
- No se probó en teléfonos de verdad (sólo en Chromium simulando teléfono).

## 6. Fase 114: sentarse y acomodarse en el sillón

### Análisis (cómo estaba)

- **Quién dibuja al monito sentado**: el monito de bulto (`monito3d.js`): su esqueleto (cadera, muslo, rodilla,
  canilla, tronco, hombro, brazo, codo, antebrazo, cabeza) se dibuja en pixel adentro del dibujo del mueble, y el
  mueble lo tapa pixel por pixel donde queda enfrente (`vistaGirada` de `girar.js`: lo alto de cada columna y su
  hondura).
- **Dónde se sienta**: `lugarEn` → `sentarse` mide el mueble (el cojín, su orilla, el respaldo, los brazos) y busca
  las piernas que no se metan en él.
- **Por qué parecía «puesto encima»**: en un sofá hondo, el cálculo prefería **subir los pies al cojín con las
  rodillas hasta el pecho** (en cuclillas sobre el asiento). Además la cadera quedaba sobre la superficie, sin
  hundirse, y la secuencia de sentarse eran cuatro poses mezcladas con el mismo suavizado para todo el cuerpo, con la
  cadera viajando en línea recta hasta el asiento.
- **Un dato físico**: el asiento del sofá de la sala queda **más alto que la cadera del monito parado** (como un sofá
  grande para un niño): para sentarse tiene que subirse, no bajar. En la banca del jardín (más baja) sí baja.

### Lo que se hizo

- **La postura** (`sentarse` y `sentadoEnOrilla` en `monito3d.js`): la cadera se hunde en el cojín (0.8 cuadritos; el
  cojín la tapa como de verdad), el muslo va sobre el cojín siguiendo lo que hay debajo, la corva sale de la orilla y
  la canilla cuelga relajada (un poco al frente; o con el pie en el piso si alcanza), sin meterse en el frente del
  mueble. Lo que se recorrió hacia la orilla, la espalda lo busca para atrás hasta el respaldo (se recarga). Las
  manos, apoyadas en el cojín junto a la cadera.
- **La secuencia** (`sentarse.js`, nuevo): una pista por parte del cuerpo (cadera en tres ejes, cada pierna, cada
  brazo, tronco, ladeo, cabeza, carita y lo hundido), cada una con sus llaves y su suavizado, a destiempo:
  - **A. Prepararse**: voltea a ver el asiento por encima del hombro, se inclina, dobla las rodillas con los pies fijos
    (las piernas se calculan para que el pie no se resbale) y lleva las manos atrás, al cojín.
  - **B. Subir o bajar**: si el asiento queda alto, se impulsa y la cadera pasa en arco por encima de la orilla (sin
    atravesarla), los pies despegan cuando ya no alcanzan el piso y baja al cojín; si queda bajo, baja hacia atrás
    con los pies fijos, inclinado para no irse de espaldas.
  - **C. El contacto**: la cadera se hunde de más y rebota tantito; el tronco y la cabeza siguen por inercia; las
    piernas que cuelgan se columpian y se calman; los ojitos se aprietan del sentón; la sombra de contacto crece.
  - **D. Acomodarse**: se recorre para atrás en dos jalones (pasando el peso de un lado al otro), la espalda se recarga
    poco a poco, cada mano llega a su lugar a su tiempo, una pierna se reacomoda y luego la otra, voltea tantito.
  - **E. Final**: la postura de `lugarEn`.
- **Pararse** (no es lo mismo al revés): se recorre a la orilla en dos jalones, se inclina, se apoya en las manos y
  baja; al tocar el piso las rodillas amortiguan (pies fijos) y se endereza. Ahora también con el botón de pararse
  (antes sólo al irse caminando).
- **Sentado sigue vivo** (`vidaSentado`): respira con el pecho y los hombros (la cadera y las piernas no se mueven),
  voltea a ver a un lado y regresa, ladea la cabeza, mueve cada mano por su lado, columpia los pies (o les da un
  golpecito si llegan al piso), se ladea y se recorre tantito, parpadea (a veces dos veces) y le sonríe a su amorcito
  si está cerca. Cada cosa con su propio ritmo al azar; sólo se vuelve a dibujar cuando algo cambió.
- **Contacto y sombras** (`pintar`): la sombrita de contacto sale de la geometría en cada cuadro (cadera, muslos,
  pies y ahora también las manos en el cojín), más fuerte y ancha con el sentón; y una sombrita de la espalda y los
  brazos en el respaldo.
- **La ropa** (`pintar`, para todos los cuadros del monito de bulto, también caminando): pliegues donde se dobla
  (rodilla y codo: una arruga honda en el doblez y otra suave junto, según el ángulo), el pliegue del regazo y la
  cintura apachurrada sentado; oclusión ambiental (más oscuro donde una parte queda junto a otra más cercana: axilas,
  costados junto al brazo, entre las piernas), en dos tonos con tramado de ajedrez en la orilla y hacia el morado frío
  (nunca negro); y la sombra del fleco sobre la frente.
- **De paso, un error de la Fase 113**: en el animador de pixel el tronco se inclinaba al revés (recoger, correr, el
  tristecito, empujar y el besito se echaban para atrás). Ya se inclinan hacia adelante.

### Pruebas

- Cuadro por cuadro en el sofá real de la sala (sube) y en la banca del jardín (baja), sentarse y pararse; en tiempo
  real en el juego (sin huecos de más de 120 ms al sentarse; ~10 ms por cuadro en compu, ~40 ms con la CPU 4 veces
  más lenta); la vida sentado durante 10 s; en el cuarto en 3D.
- Lo que no se pudo: la compresión del cojín es por hundimiento y sombra (el dibujo del mueble es una imagen fija:
  no se deforma); las transiciones entre posturas ya sentado (cruzar la pierna, recargarse) siguen con su mezcla de
  antes; no se probó en teléfonos de verdad.
